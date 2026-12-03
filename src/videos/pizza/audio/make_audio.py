"""Synthesize SFX + upbeat music, duck the music under the voice, mix to mix.wav (48 kHz mono).
Voice is unchanged. Music +3 dB, SFX -6 dB relative to their base levels."""
import sys, wave
import numpy as np


import re as _re, pathlib as _pl
_t=open(_pl.Path(__file__).resolve().parents[1]/"timing.generated.ts").read()
TT={k:float(v) for k,v in _re.findall(r"^\s+(\w+): ([\d.]+),$",_t,_re.M)}
SR = 48000
ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
DUR = 59.0
N = int(DUR * SR)

def read_wav(path):
    with wave.open(path, "rb") as w:
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    return data

def t_axis(n):
    return np.arange(n) / SR

def env_exp(n, decay):
    return np.exp(-np.arange(n) / SR * decay)

def place(buf, sig, at):
    i = int(at * SR)
    j = min(len(buf), i + len(sig))
    if i < len(buf) and j > i:
        buf[i:j] += sig[: j - i]

def tone(freq, dur, amp=1.0, shape="sine", decay=0.0):
    t = np.arange(int(dur * SR)) / SR
    if shape == "square":
        s = np.sign(np.sin(2 * np.pi * freq * t))
    elif shape == "saw":
        s = 2 * (t * freq % 1) - 1
    else:
        s = np.sin(2 * np.pi * freq * t)
    if decay:
        s = s * np.exp(-t * decay)
    return s * amp

def noise(dur, seed=1):
    rng = np.random.default_rng(seed)
    return rng.uniform(-1, 1, int(dur * SR)).astype(np.float32)

def lowpass(x, k=0.05):
    out = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc)
        out[i] = acc
    return out

def fade(x, a=0.01, b=0.05):
    n = len(x); f = np.ones(n, dtype=np.float32)
    na = min(n, int(a * SR)); nb = min(n, int(b * SR))
    f[:na] = np.linspace(0, 1, na)
    if nb: f[-nb:] *= np.linspace(1, 0, nb)
    return x * f

# ---------- SFX ----------
sfx = np.zeros(N, dtype=np.float32)
# car engine idle + rev (0-4 s, car scenes)
for start, dur in [(TT['address'], 2.0), (TT['floating'], 2.0)]:
    e = tone(55, dur, 0.10, "saw") + tone(110, dur, 0.05, "square")
    e = e * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t_axis(len(e))))
    place(sfx, fade(e, 0.2, 0.2), start)
# door slam
place(sfx, fade(lowpass(noise(0.35, 2), 0.2) * env_exp(int(0.35 * SR), 14) * 1.2, 0, 0.1), TT['nodrop'])
# GPS beeps
place(sfx, fade(tone(1250, 0.10, 0.18)), TT['gps'] + 0.4)
place(sfx, fade(tone(1250, 0.10, 0.18)), TT['gps'] + 0.85)
# beam hum 17.4-19.1 (sweep + tremolo)
bh = int(1.7 * SR); tt = t_axis(bh)
hum = np.sin(2 * np.pi * (120 + 60 * tt / 1.7) * tt) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * tt))
place(sfx, fade(hum * 0.18, 0.3, 0.3), TT['beam'])
# whoosh to space / door open
place(sfx, fade(lowpass(noise(0.9, 3), 0.08) * np.linspace(0.0, 0.7, int(0.9 * SR)), 0.05, 0.2), TT['moon'])
place(sfx, fade(lowpass(noise(0.6, 4), 0.1) * np.linspace(0.1, 0.5, int(0.6 * SR)), 0.05, 0.2), TT['aliens'])
# honk 25.4 (two blasts) + honk puff
for at in (TT['honk'], TT['honk'] + 0.35):
    place(sfx, fade(tone(420, 0.22, 0.22, "square") + tone(523, 0.22, 0.12, "square"), 0.005, 0.03), at)
# landing thud 26.0 and 29.4 (low kick)
for at in (TT['landed'], TT['bell']):
    kt = np.arange(int(0.6 * SR)) / SR
    kick = np.sin(2 * np.pi * (90 * np.exp(-kt * 6) + 35) * kt) * np.exp(-kt * 6)
    place(sfx, kick * 0.8, at)
# doorbell 30.1 (ding-dong)
place(sfx, fade(tone(988, 0.6, 0.2, decay=4)), TT['bell'] + 0.6)
place(sfx, fade(tone(784, 0.7, 0.2, decay=4)), TT['bell'] + 1.0)
# alien murmurs 34.5-37
murm = lowpass(noise(2.4, 7), 0.02) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.5 * t_axis(int(2.4 * SR))))
place(sfx, fade(murm * 0.18, 0.2, 0.4), TT['aliens'] + 1.0)
# crowd gasp 38.5 (noise swell)
place(sfx, fade(lowpass(noise(0.8, 8), 0.2) * np.hanning(int(0.8 * SR)) * 0.5, 0.05, 0.3), TT['unluckily'])
# phone dings 47.1, 52.6
for at in (TT['app'], TT['ding']):
    place(sfx, fade(tone(1568, 0.5, 0.2, decay=6) + tone(2093, 0.5, 0.1, decay=7)), at)
# eye twitch boing 49.5 (descending spring)
bt = np.arange(int(0.4 * SR)) / SR
place(sfx, fade(np.sin(2 * np.pi * (520 - 380 * bt / 0.4) * bt) * np.exp(-bt * 9) * 0.3), TT['star'] + 1.0)
# steam hiss 42.5-44 (luckily)
place(sfx, fade(lowpass(noise(1.4, 9), 0.3) * 0.12, 0.2, 0.5), TT['luckily'])

# ---------- Music (upbeat bouncy, comedic) ----------
BPM = 124
beat = 60 / BPM
mus = np.zeros(N, dtype=np.float32)
bass_notes = [55.0, 55.0, 65.4, 73.4]  # A1 A1 C2 D2 pattern
chords = [[220, 277, 330], [196, 247, 294], [175, 220, 262], [196, 247, 294]]
bar = 4 * beat
nbars = int(DUR / bar) + 2
for b in range(nbars):
    for k in range(8):  # eighth-note bass pluck
        at = b * bar + k * beat / 2
        f = bass_notes[(b + k) % 4] if k % 2 == 0 else bass_notes[(b + k) % 4] * 2
        place(mus, fade(tone(f, 0.22, 0.13, "saw", decay=10), 0.002, 0.05), at)
    # pizzicato chord stabs on beats 1 and 3
    for off in (0, 2):
        at = b * bar + off * beat
        for f in chords[b % 4]:
            place(mus, fade(tone(f, 0.3, 0.05, "sine", decay=9), 0.002, 0.05), at)
    # hi-hat tick
    for k in range(8):
        place(mus, fade(noise(0.03, 100 + b * 8 + k) * 0.05, 0.001, 0.02), b * bar + k * beat / 2)
# light synth pad in space (21-26 s)
s0, s1 = int(21 * SR), int(26 * SR)
pad_t = np.arange(s1 - s0) / SR
pad = (np.sin(2 * np.pi * 330 * pad_t) + np.sin(2 * np.pi * 415 * pad_t)) * 0.03 * np.minimum(1, pad_t / 1.0)
mus[s0:s1] += pad.astype(np.float32)

# ---------- Voice + ducking ----------
voice = read_wav(f"{ROOT}/public/voice.wav")
vfull = np.zeros(N, dtype=np.float32)
vfull[: min(N, len(voice))] = voice[: min(N, len(voice))]
env = np.abs(vfull)
# smooth envelope ~ 60 ms
k = int(0.06 * SR)
env_s = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1.0 - 0.7 * np.clip(env_s / (np.percentile(env_s, 99) + 1e-6), 0, 1)
mus = mus * duck.astype(np.float32)

# Levels: music +3 dB (x1.41), SFX -6 dB (x0.50) relative to base mix
mix = vfull + mus * 0.12 * 1.41 + sfx * 0.5
peak = np.max(np.abs(mix))
if peak > 0.97:
    mix = mix * (0.97 / peak)
print("peak", float(np.max(np.abs(mix))), "voice peak", float(np.max(np.abs(vfull))))

with wave.open(f"{ROOT}/public/audio/pizza/mix.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("wrote", f"{ROOT}/public/audio/pizza/mix.wav", N / SR, "s")
