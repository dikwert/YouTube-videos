"""Build the full mix for the waiter short.

Inputs : audio/voice.wav (narrator, 48 kHz mono), audio/words.json (word timings),
         voice-tests/barry_<name>.mp3 (Barry's line, chosen with BARRY env, default Liam).
Output : audio/mix.wav (48 kHz stereo, exactly the video length), audio/stems/*.wav

Levels (per brief): voice unchanged, music +3 dB over its base bed and ducked under speech,
SFX -6 dB relative to the voice. Final loudness is set in mux.sh (loudnorm -14 LUFS).
Everything is synthesised here; no samples are downloaded.
"""
import json, os, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

HERE = Path(__file__).parent
SR = 48000
DUR = 66.0
N = int(DUR * SR)
rng = np.random.default_rng(7)

words = json.loads((HERE / "words.json").read_text())


def wt(word, after=0.0):
    """Start time of the first word matching `word` at or after `after` seconds."""
    for w in words:
        if w["w"].lower().strip(".,!?\"'") == word.lower() and w["s"] >= after:
            return w["s"]
    raise KeyError(f"{word} after {after}")


def load_mono(path):
    sr, x = wavfile.read(path)
    if x.dtype == np.int16:
        x = x.astype(np.float32) / 32768.0
    elif x.dtype == np.int32:
        x = x.astype(np.float32) / 2147483648.0
    else:
        x = x.astype(np.float32)
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != SR:
        raise SystemExit(f"{path}: expected {SR} Hz, got {sr}")
    return x


# ---------- voice: narrator with Barry's line swapped in ----------
voice = load_mono(HERE / "voice.wav")
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N].copy()

BARRY = os.environ.get("BARRY", "Liam")
barry_mp3 = HERE.parent.parent.parent.parent / "voice-tests" / f"barry_{BARRY}.mp3"
barry_wav = HERE / "barry_line.wav"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(barry_mp3), "-ac", "1", "-ar", str(SR), str(barry_wav)], check=True)
barry = load_mono(barry_wav)

# The narrator's "Great job, buddy!" is 58.50 - 59.44 s. Replace the whole window up to the
# next word ("One", 59.66 s) so nothing after it moves, and fit Barry inside that window.
b0 = wt("Great", 58.0)
b1 = wt("One", b0) - 0.0
s0, s1 = int(b0 * SR), int(b1 * SR)
voice[s0:s1] = 0.0
room = s1 - s0
if len(barry) > room:
    raise SystemExit(f"Barry line {len(barry)/SR:.2f}s does not fit {room/SR:.2f}s window")
voice[s0:s0 + len(barry)] = barry * 1.0
barry_voice = np.zeros(N, np.float32)
barry_voice[s0:s0 + len(barry)] = barry


# ---------- synth helpers ----------
def env_exp(n, rate):
    return np.exp(-np.arange(n) / SR * rate).astype(np.float32)


def tone(freq, dur, rate=8.0, kind="sine", amp=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    if kind == "saw":
        x = 2 * (t * freq - np.floor(0.5 + t * freq))
    elif kind == "tri":
        x = 2 * np.abs(2 * (t * freq - np.floor(t * freq + 0.5))) - 1
    else:
        x = np.sin(2 * np.pi * freq * t)
    return (amp * x * env_exp(n, rate)).astype(np.float32)


def noise(dur):
    return rng.standard_normal(int(dur * SR)).astype(np.float32)


def bp(x, lo, hi):
    b, a = signal.butter(2, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return signal.lfilter(b, a, x).astype(np.float32)


def lp(x, hi):
    b, a = signal.butter(2, hi / (SR / 2), btype="low")
    return signal.lfilter(b, a, x).astype(np.float32)


def hp(x, hi):
    b, a = signal.butter(2, hi / (SR / 2), btype="high")
    return signal.lfilter(b, a, x).astype(np.float32)


def sweep_env(n, a=0.02, d=0.2):
    e = np.ones(n, np.float32)
    na = int(a * SR)
    e[:na] = np.linspace(0, 1, na)
    e *= np.exp(-np.arange(n) / SR / d)
    return e


SFX = {}


def sfx_clink(amp=0.5):
    n = int(0.42 * SR)
    x = sum(tone(f, 0.42, rate=18, amp=a) for f, a in [(2600, 0.5), (3900, 0.35), (5200, 0.25)])
    return (x * amp).astype(np.float32)


def sfx_whoosh(dur=0.5, up=True, amp=0.5):
    n = int(dur * SR)
    x = bp(noise(dur), 500, 4000 if up else 2500)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2 if True else 1
    e = e * (np.linspace(0.2, 1.0, n) if up else np.linspace(1.0, 0.2, n))
    return (x * e * amp).astype(np.float32)


def sfx_thud(amp=0.8):
    dur = 0.35
    x = padadd(tone(90, dur, rate=10, amp=1.0), tone(60, dur, rate=8, amp=0.6))
    click = lp(noise(0.02), 3000) * env_exp(int(0.02 * SR), 80)
    x[: len(click)] += click * 0.5
    return (x * amp).astype(np.float32)


def sfx_doorbell():
    x = tone(1318, 1.2, rate=3.5, amp=0.6) + tone(1760, 1.2, rate=3.5, amp=0.4)
    x2 = tone(1318, 1.0, rate=4, amp=0.5) + tone(1760, 1.0, rate=4, amp=0.35)
    out = np.zeros(int(1.6 * SR), np.float32)
    out[: len(x)] += x
    out[int(0.55 * SR): int(0.55 * SR) + len(x2)] += x2
    return (out * 0.4).astype(np.float32)


def sfx_creak(dur=0.9, amp=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 180 + 120 * np.sin(2 * np.pi * 2.5 * t)
    x = bp(noise(dur), 300, 1400) * (0.5 + 0.5 * np.sin(2 * np.pi * (f / 50) * t))
    return (x * np.sin(np.linspace(0, np.pi, n)) * amp).astype(np.float32)


def sfx_sneeze(amp=0.7):
    n = int(0.8 * SR)
    t = np.arange(n) / SR
    x = bp(noise(0.8), 900, 3200) * np.exp(-t * 6) * (1 + 0.8 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 3))
    build = bp(noise(0.5), 500, 2000) * np.linspace(0, 0.6, int(0.5 * SR))
    out = np.zeros(n, np.float32)
    out[: len(build)] += build * 0.4
    out += x.astype(np.float32)
    return (out * amp).astype(np.float32)


def sfx_crash(amp=0.9):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    x = hp(noise(1.6), 2500) * np.exp(-t * 4.5) * 0.9
    x += bp(noise(1.6), 900, 2600) * np.exp(-t * 2.5) * 0.4
    x += sum(tone(f, 1.6, rate=3, amp=a) for f, a in [(180, 0.25), (420, 0.1)])
    tink = np.zeros(n, np.float32)
    for k in range(9):
        st = int((0.05 + k * 0.07) * SR)
        c = sfx_clink(0.35)
        tink[st: st + len(c)] += c[: n - st]
    return ((x + tink) * amp).astype(np.float32)


def sfx_scrape(dur=0.6, amp=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = bp(noise(dur), 1400, 4200) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    return (x * sweep_env(n, 0.05, dur / 2) * amp).astype(np.float32)


def sfx_cheer(dur=1.8, amp=0.45):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = bp(noise(dur), 700, 3200) * np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.5) * 1.6)
    return (x * amp).astype(np.float32)


def sfx_slap(amp=0.9):
    x = bp(noise(0.14), 1800, 5200) * env_exp(int(0.14 * SR), 30)
    x = np.concatenate([x, np.zeros(0, np.float32)])
    thump = tone(140, 0.3, rate=14, amp=0.9)
    out = np.zeros(int(0.35 * SR), np.float32)
    out[: len(x)] += x
    out[: len(thump)] += thump
    return (out * amp).astype(np.float32)


def sfx_fanfare(amp=0.35):
    notes = [(523.25, 0.18), (659.25, 0.18), (783.99, 0.18), (1046.5, 0.7)]
    out = np.zeros(int(1.3 * SR), np.float32)
    t0 = 0.0
    for f, d in notes:
        n = int(d * SR)
        x = lp(tone(f, d, rate=2.5, kind="saw", amp=1.0), 2200)
        out[int(t0 * SR): int(t0 * SR) + n] += x[:n] * 0.5
        t0 += d * 0.9
    return (out * amp).astype(np.float32)


def sfx_wahwah(amp=0.35):
    out = np.zeros(int(2.4 * SR), np.float32)
    for i, (f, d) in enumerate([(392, 0.6), (370, 0.6), (349, 1.2)]):
        n = int(d * SR)
        t = np.arange(n) / SR
        vib = 1 + 0.02 * np.sin(2 * np.pi * 5 * t)
        x = lp(2 * (np.cumsum(f * vib / SR) % 1) - 1, 1500)
        x = x * np.exp(-t * 1.2)
        st = int(i * 0.62 * SR)
        out[st: st + n] += x.astype(np.float32)[: len(out) - st] * 0.6
    return (out * amp).astype(np.float32)


def sfx_rumble(dur=1.6, amp=0.55):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = lp(noise(dur), 140) * (np.sin(np.pi * np.minimum(1, t / dur)) ** 0.5)
    return (x * amp * (1 + 0.1 * np.sin(2 * np.pi * 3 * t))).astype(np.float32)


def padadd(a, b):
    n = max(len(a), len(b))
    out = np.zeros(n, np.float32)
    out[: len(a)] += a
    out[: len(b)] += b
    return out


def sfx_pop(amp=0.4):
    x = padadd(tone(900, 0.12, rate=40, amp=1), bp(noise(0.05), 1500, 4000) * 0.5)
    return (x * amp).astype(np.float32)


def sfx_ding(amp=0.5):
    return (padadd(tone(2093, 0.9, rate=4.5, amp=0.7), tone(3136, 0.6, rate=7, amp=0.3)) * amp).astype(np.float32)


def sfx_tap(amp=0.5):
    return (padadd(tone(1200, 0.2, rate=30, amp=0.6), bp(noise(0.02), 1500, 4000) * 0.6) * amp).astype(np.float32)


# ---------- event table: (time_s, sfx name, gain_db) ----------
events = []
def ev(t, name, db=0.0):
    events.append((float(t), name, db))

ev(0.35, "clink", -3); ev(0.75, "clink", -3); ev(1.20, "clink", -3)
ev(2.52, "whoosh_up", 0)
ev(2.74, "doorbell", 0)
ev(wt("door", 14.0) - 0.04, "creak", -4)
ev(14.22, "doorbell", -3)
ev(wt("phone", 16.0) + 0.1, "whoosh_down", -4)
ev(17.95, "whoosh_down", -2)
ev(18.35, "thud", 0)
ev(wt("ordered", 18.0), "creak", -8)
ev(wt("sneezed", 19.0) - 0.35, "sneeze", 0)
ev(wt("flew", 19.0), "whoosh_up", -2)
ev(wt("caught", 22.0), "clink", -2)
ev(wt("elbow", 25.0) + 0.15, "thud", -3)
ev(wt("launched", 29.0), "whoosh_up", -4)
for i in range(6):
    ev(wt("launched", 29.0) + 0.1 + i * 0.09, "clink", -2)
ev(wt("chair", 34.0), "scrape", -4)
ev(wt("cart", 36.0), "thud", -2)
ev(wt("rolled", 37.0), "rumble", -2)
ev(wt("slid", 40.0), "scrape", -1)
ev(wt("finger", 41.0), "tap", -2)
ev(wt("exploded", 43.0), "cheer", -2)
ev(wt("exploded", 43.0) + 0.02, "pop", -4)
ev(wt("brought", 46.0), "fanfare", -2)
ev(wt("Unluckily", 49.0), "wahwah", 0)
ev(wt("tripped", 52.0), "thud", -1)
ev(wt("flew", 52.5), "whoosh_up", -1)
ev(wt("dove", 53.0), "whoosh_up", -3)
ev(wt("caught", 56.0), "clink", -2)
ev(wt("hugged", 57.0), "thud", -12)
ev(wt("slap", 60.0), "slap", 0)
ev(wt("back", 60.5), "thud", -10)
ev(61.95, "crash", 0)
ev(62.30, "clink", -6)
ev(62.45, "clink", -8)

def place(out, clip, t, gain_db):
    g = 10 ** (gain_db / 20)
    s = int(t * SR)
    e = min(N, s + len(clip))
    if s < 0 or s >= N:
        return
    out[s:e] += clip[: e - s] * g

SFX_BANK = {
    "clink": sfx_clink(), "whoosh_up": sfx_whoosh(0.5, True), "whoosh_down": sfx_whoosh(0.6, False),
    "doorbell": sfx_doorbell(), "creak": sfx_creak(), "sneeze": sfx_sneeze(), "thud": sfx_thud(),
    "scrape": sfx_scrape(), "rumble": sfx_rumble(), "cheer": sfx_cheer(), "slap": sfx_slap(),
    "fanfare": sfx_fanfare(), "wahwah": sfx_wahwah(), "pop": sfx_pop(), "tap": sfx_tap(),
    "crash": sfx_crash(), "crash_small": sfx_crash(0.4), "ding": sfx_ding(),
}

sfx = np.zeros(N, np.float32)
for t, name, db in events:
    if name is None:
        continue
    place(sfx, SFX_BANK[name], t, db)
# SFX bed level: -6 dB relative to the voice reference (applied below).
SFX_DB = -6.0

# ---------- crowd murmur under the diner scene (8.6 - 43.6 s) ----------
crowd = np.zeros(N, np.float32)
c0, c1 = int(8.6 * SR), int(43.6 * SR)
murmur = lp(noise((c1 - c0) / SR), 900)
murmur = murmur * (0.55 + 0.45 * np.sin(2 * np.pi * 0.31 * np.arange(len(murmur)) / SR))
fade = np.minimum(1, np.minimum(np.arange(len(murmur)) / (0.5 * SR), (len(murmur) - np.arange(len(murmur))) / (0.5 * SR)))
crowd[c0:c1] = murmur * fade * 0.12

# ---------- music: original upbeat jazz-diner loop, 116 BPM, I-vi-ii-V ----------
BPM = 116
beat = 60 / BPM
bar = 4 * beat
chords = [
    ([60, 64, 67, 71], 48),   # Cmaj7
    ([57, 60, 64, 67], 45),   # Am7
    ([62, 65, 69, 72], 50),   # Dm7
    ([55, 59, 62, 65], 43),   # G7
]
music = np.zeros(N, np.float32)
def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)
t = 0.0
bar_i = 0
while t < DUR - 0.2:
    ch, root = chords[bar_i % len(chords)]
    for b in range(4):
        bt = t + b * beat
        # walking bass on each beat
        bass_m = [root, root + 4, root + 7, root + 9][b] if b != 3 else root + 5
        s = int(bt * SR)
        bass = tone(mtof(bass_m), beat * 0.9, rate=5, kind="tri", amp=0.22)
        place(music, bass, bt, 0)
        # piano comping on off-beats
        if b in (1, 3):
            for m in ch:
                place(music, tone(mtof(m + 12), beat * 0.6, rate=7, amp=0.05), bt + beat * 0.5, 0)
        # brushed snare on 2 and 4
        if b in (1, 3):
            place(music, bp(noise(0.12), 2000, 7000) * env_exp(int(0.12 * SR), 25) * 0.35, bt, 0)
        # ride tick each beat
        place(music, hp(noise(0.05), 6000) * env_exp(int(0.05 * SR), 60) * 0.25, bt, 0)
    # melody: a short motif over each chord (triad tone with swing)
    mel = [ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[1] + 12]
    for k, m in enumerate(mel):
        place(music, tone(mtof(m), beat * 0.9, rate=4, amp=0.10), t + k * beat + 0.02, 0)
    t += bar
    bar_i += 1

# ---------- ducking under the narrator (music -6 dB while speaking) ----------
frame = int(0.01 * SR)
rms = np.sqrt(np.convolve(voice ** 2, np.ones(frame) / frame, mode="same") + 1e-12)
env = np.convolve((rms > 0.01).astype(np.float32), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
duck = 1.0 - 0.5 * np.clip(env, 0, 1)
music = music * duck

# ---------- levels and mix ----------
def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)

music_g = 10 ** ((-29 + 3 - rms_db(music)) / 20)  # music base ~-26 dBFS RMS (+3 dB over -29)
music *= music_g
# SFX at -6 dB relative to the voice: normalise the SFX peak to 6 dB under the voice peak.
sfx = sfx / (np.max(np.abs(sfx)) + 1e-9) * (np.max(np.abs(voice)) * 10 ** (SFX_DB / 20))

# stereo: voice, SFX and crowd centred; music spread with a short inter-channel delay
mus_l = np.roll(music, 220)
mus_r = np.roll(music, -220)
L = voice + sfx + crowd * 0.5 + mus_l * 0.9
R = voice + sfx + crowd * 0.5 + mus_r * 0.9
stereo = np.stack([L, R], axis=1)
peak = np.max(np.abs(stereo))
if peak > 0.97:
    stereo *= 0.97 / peak
(HERE / "stems").mkdir(exist_ok=True)
for name, x in [("voice", voice), ("music", music), ("sfx", sfx), ("crowd", crowd)]:
    wavfile.write(HERE / "stems" / f"{name}.wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
wavfile.write(HERE / "mix.wav", SR, (np.clip(stereo, -1, 1) * 32767).astype(np.int16))
print(f"mix.wav written: {len(stereo)/SR:.2f}s, peak {peak:.3f}, Barry={BARRY}")
