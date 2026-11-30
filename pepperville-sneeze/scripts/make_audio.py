"""Synthesize SFX + a light synthesized march, then mix with the voice.

Event times are looked up from audio/timing.json (word-level), so the sound
stays locked to the voiceover. Outputs (48 kHz mono WAV):
  audio/music.wav, audio/sfx.wav, audio/mix.wav (voice + music + sfx)
"""
import json, os, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
T = json.load(open(os.path.join(ROOT, "audio/timing.json")))
DUR = T["duration"]
N = int(round(DUR * SR))
rng = np.random.default_rng(7)
L = {l["i"]: l for l in T["lines"]}

def wt(line, word):
    for w in L[line]["words"]:
        if w["w"].lower().startswith(word.lower()):
            return w["s"]
    raise KeyError((line, word))

def end_of(line): return L[line]["e"]

def biquad(x, kind, f, q=0.7):
    """RBJ biquad, direct form, vectorised via scipy-free loop over samples."""
    w0 = 2 * np.pi * min(f, SR * 0.45) / SR
    alpha = np.sin(w0) / (2 * q)
    cosw = np.cos(w0)
    if kind == "lp":
        b = np.array([(1 - cosw) / 2, 1 - cosw, (1 - cosw) / 2])
    elif kind == "hp":
        b = np.array([(1 + cosw) / 2, -(1 + cosw), (1 + cosw) / 2])
    else:  # bp
        b = np.array([alpha, 0, -alpha])
    a = np.array([1 + alpha, -2 * cosw, 1 - alpha])
    b, a = b / a[0], a / a[0]
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for n in range(len(x)):
        xn = x[n]
        yn = b[0] * xn + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2
        y[n] = yn
        x2, x1, y2, y1 = x1, xn, y1, yn
    return y

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR)
    if i >= len(buf) or i < 0:
        return
    s = sig[: len(buf) - i] * gain
    buf[i:i + len(s)] += s

def env_exp(n, decay):
    return np.exp(-np.arange(n) / SR * decay)

def sneeze(strength=1.0):
    """Inhale (rising noise) -> pause -> 'CHOO' (noise burst + falling voiced tone)."""
    inh_n = int(0.38 * SR)
    t = np.arange(inh_n) / SR
    inh = whoosh(inh_n / SR, 1400, 3200, 0.6)[:inh_n]
    inh *= np.linspace(0, 1, inh_n) ** 1.5 * 0.5
    gap = np.zeros(int(0.12 * SR))
    n = int(0.55 * SR * strength)
    t = np.arange(n) / SR
    noise = biquad(rng.standard_normal(n), "bp", 2300 - 500 * strength, 2.2)
    f0 = (230 - 90 * strength) * (1 - 0.35 * t / t[-1])
    phase = 2 * np.pi * np.cumsum(f0) / SR
    voiced = sum(np.sin(k * phase) / k for k in range(1, 9)) * 0.7
    voiced = biquad(voiced, "lp", 1400, 0.8)
    body = (noise * 0.9 + voiced * 0.6) * np.exp(-t * 7 / strength) * np.minimum(1, t * 120)
    return np.concatenate([inh, gap, body * 0.9])

def tick(n_ms=25):
    n = int(n_ms / 1000 * SR)
    return biquad(rng.standard_normal(n), "bp", 3200, 1.5) * env_exp(n, 170) * 0.5

def bell():
    n = int(3.2 * SR)
    t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d)
            for f, a, d in [(523, 0.5, 1.2), (1046, 0.25, 1.7), (1571, 0.15, 2.3), (2093, 0.08, 3.0)])
    return s * 0.7

def whoosh(dur, lo, hi, amp=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    fc = lo + (hi - lo) * t / dur
    out = np.zeros(n)
    for k in range(0, n, 512):  # crude sweep: filter in chunks
        seg = slice(k, min(k + 512, n))
        out[seg] = biquad(rng.standard_normal(len(out[seg])), "bp", float(fc[k]), 1.3)
    return out * np.sin(np.pi * t / dur) ** 1.2 * amp

def wind(dur, amp=0.25):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return biquad(rng.standard_normal(n), "lp", 500, 0.7) * (0.4 + 0.6 * np.sin(np.pi * t / dur)) * amp * 3

def meow(dur=0.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 520 + 260 * np.sin(np.pi * t / dur) - 160 * t / dur + 12 * np.sin(2 * np.pi * 6 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 10))
    s = biquad(s, "bp", 1100, 0.9)
    return s * np.sin(np.pi * t / dur) ** 0.6 * 0.45

def sniff(dur=0.28, f=2600):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return biquad(rng.standard_normal(n), "bp", f, 2.0) * np.sin(np.pi * t / dur) ** 2 * 0.55

def swish(dur=0.3):
    return whoosh(dur, 900, 4200, 0.45)

def woof(f0=260):
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    f = f0 * (1 - 0.4 * t / t[-1])
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return biquad(s, "lp", 900, 0.8) * np.exp(-t * 12) * 0.5

# ---------- SFX bus -------------------------------------------------------------
sfx = np.zeros(N)
# clock ticks: 1 s spacing all along, 0.5 s from the 11:59 shot, reversed fast after the spin
for t0 in np.arange(0.5, DUR - 0.5, 1.0):
    place(sfx, tick(), t0, 0.35)
for t0 in np.arange(wt(11, "Eleven"), wt(14, "Noon") - 0.5, 0.5):
    place(sfx, tick(), t0, 0.55)
spin0 = wt(15, "clock")
for k, t0 in enumerate(np.linspace(spin0, spin0 + 2.4, 22)):
    place(sfx, tick(), t0, 0.5 + 0.5 * (k / 22))

# founder + tornado history
place(sfx, sneeze(1.1), wt(3, "sneezed") - 0.05, 0.85)
place(sfx, wind(2.0, 0.6), wt(3, "tornado") - 0.6, 1.0)
# montage sneezes
place(sfx, sneeze(0.9), wt(5, "Bakers") + 0.25, 0.7)
place(sfx, sneeze(0.85), wt(5, "Mailmen") - 0.05, 0.7)
place(sfx, sneeze(0.95), wt(5, "Grandmas") + 0.05, 0.7)
place(sfx, woof(300), wt(5, "dogs") + 0.1, 0.6)
place(sfx, woof(240), wt(5, "dogs") + 0.42, 0.5)
# Gary: sniff, feather, sun squint
place(sfx, sniff(0.3, 2400), wt(8, "pepper") - 0.1, 0.7)
place(sfx, sniff(0.22, 2100), wt(8, "Nothing") - 0.05, 0.4)
place(sfx, swish(0.32), wt(9, "feather") - 0.05, 0.55)
place(sfx, sniff(0.2, 2000), wt(9, "Still") - 0.05, 0.4)
# cat, nose twitch
place(sfx, meow(0.9), wt(12, "cat") - 0.05, 0.8)
place(sfx, sniff(0.15, 2800), wt(12, "allergic") + 0.15, 0.35)
# the AH AH build-up: rising inhale across the whole line
ah0, ah1 = L[13]["s"], L[13]["e"]
place(sfx, np.clip(biquad(rng.standard_normal(int((ah1 - ah0 + 0.3) * SR)), "bp", 1200, 1.0), -1, 1) * np.linspace(0.05, 0.35, int((ah1 - ah0 + 0.3) * SR)), ah0, 0.9)
# noon: the whole town sneezes in a ragged chorus, then the silence on Gary
noon = wt(14, "Noon")
for k, (dt, st) in enumerate([(0.0, 0.9), (0.12, 1.0), (0.3, 0.8), (0.42, 1.05), (0.7, 0.9), (0.85, 0.75)]):
    place(sfx, sneeze(st), noon + dt, 0.45)
# Gary's big one: the hats whoosh, then the clock spins backwards
ach = wt(15, "ACHOOOOO")
place(sfx, sneeze(1.9), ach, 1.25)
place(sfx, whoosh(1.6, 300, 2400, 0.8), ach + 0.35, 1.0)
place(sfx, wind(2.8, 0.45), spin0 - 0.2, 0.9)
# mayor's bell at 11:59 again
place(sfx, bell(), wt(16, "Again") - 0.05, 0.55)

# ---------- music: a light march in C, 120 bpm, cut out for the tension ----------
bpm = 120
beat = 60 / bpm
music = np.zeros(N)
bass_notes = [48, 48, 43, 43, 45, 45, 43, 43]   # C3 C3 G2 G2 A2 A2 G2 G2
mel = [60, 64, 67, 72, 71, 67, 64, 60, 62, 65, 69, 74, 72, 69, 65, 62]
t = 0.0
bar = 0
while t < DUR:
    for b in range(4):
        tb = t + b * beat
        if tb >= DUR: break
        # kick and snare
        n = int(0.22 * SR); tt = np.arange(n) / SR
        kick = np.sin(2 * np.pi * (120 * np.exp(-tt * 18) + 45) * tt) * np.exp(-tt * 9)
        place(music, kick, tb, 0.9 if b in (0, 2) else 0.5)
        if b in (1, 3):
            sn = biquad(rng.standard_normal(int(0.12 * SR)), "hp", 1800, 0.7) * env_exp(int(0.12 * SR), 35)
            place(music, sn, tb, 0.35)
        # oom-pah bass on every beat
        bn = bass_notes[bar % 8]
        n = int(beat * 0.9 * SR); tt = np.arange(n) / SR
        bass = np.sign(np.sin(2 * np.pi * (2 ** ((bn - 69) / 12) * 440) * tt)) * 0.5 + np.sin(2 * np.pi * (2 ** ((bn - 69) / 12) * 440) * tt) * 0.5
        place(music, biquad(bass, "lp", 600, 0.7) * np.exp(-tt * 3) * 0.35, tb, 1.0)
    # melody: 8 eighth-notes per bar in brass-like saw
    for k in range(8):
        midi = mel[(bar * 8 + k) % len(mel)]
        tn = t + k * beat / 2
        n = int(beat / 2 * 0.95 * SR); tt = np.arange(n) / SR
        f = 2 ** ((midi - 69) / 12) * 440
        saw = sum(np.sin(2 * np.pi * h * f * tt) / h for h in range(1, 8))
        place(music, biquad(saw, "lp", 2600, 0.7) * np.minimum(1, tt * 60) * np.exp(-tt * 2.5) * 0.12, tn, 1.0)
    t += beat * 4
    bar += 1

# gate: silence during the tension, fades at each edge
gate = np.ones(N)
g0, g1 = int(wt(11, "Eleven") * SR), int((L[15]["e"] + 0.2) * SR)
gate[g0:g1] = 0.0
fade = int(0.04 * SR)
gate[g0:g0 + fade] *= np.linspace(1, 0, fade)
gate[g1:g1 + fade] *= np.linspace(0, 1, fade)
end_fade = int(0.6 * SR)
gate[-end_fade:] *= np.linspace(1, 0, end_fade)
music *= gate

# ---------- voice ---------------------------------------------------------------
def read_wav(p):
    with wave.open(p, "rb") as w:
        assert w.getframerate() == SR and w.getnchannels() == 1
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768.0
vo = read_wav(os.path.join(ROOT, "audio/vo.wav"))
voice = np.zeros(N)
voice[: min(N, len(vo))] = vo[: min(N, len(vo))]

# ---------- mix -----------------------------------------------------------------
music_g, sfx_g = 0.55, 0.9
mix = voice + music * music_g + sfx * sfx_g
peak = np.max(np.abs(mix))
mix *= 0.89 / peak   # -1 dBFS peak
music_out = music * music_g * (0.89 / peak)
sfx_out = sfx * sfx_g * (0.89 / peak)

def write(name, x):
    p = os.path.join(ROOT, "audio", name)
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    with wave.open(p, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm)
    print("wrote", p, round(len(x) / SR, 2), "s, peak", round(float(np.max(np.abs(x))), 3))
write("music.wav", music_out)
write("sfx.wav", sfx_out)
write("mix.wav", mix)
