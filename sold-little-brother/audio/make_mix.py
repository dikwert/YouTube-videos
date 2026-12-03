import json, wave, numpy as np
SR = 48000
DUR = 64.0
N = int(DUR * SR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def add(buf, start, sig, gain=1.0):
    i = int(start * SR)
    if i >= len(buf) or i < 0: return
    n = min(len(sig), len(buf) - i)
    buf[i:i+n] += sig[:n] * gain

def midi(m): return 440.0 * 2 ** ((m - 69) / 12)

def pluck(f, dur=0.35, amp=0.5):
    t = np.arange(int(dur * SR)) / SR
    s = sum(np.sin(2*np.pi*f*k*t) * (0.6**(k-1)) * np.exp(-t * (5 + 3*k)) for k in (1, 2, 3))
    s = s + rng.standard_normal(len(t)) * np.exp(-t * 200) * 0.25  # pick click
    return s * amp / 1.8

def click(dur=0.02, amp=0.5):
    t = np.arange(int(dur * SR)) / SR
    return (rng.standard_normal(len(t)) * np.exp(-t * 400)) * amp

def ding(f=1320, dur=0.9, amp=0.5):
    t = np.arange(int(dur * SR)) / SR
    return (np.sin(2*np.pi*f*t) + 0.4*np.sin(2*np.pi*f*2.76*t)) * np.exp(-t*4.5) * amp

def beep(f=880, dur=0.25, amp=0.45):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t*200) * np.exp(-t*6)
    return np.sin(2*np.pi*f*t) * env * amp

def thud(dur=0.5, amp=0.9):
    t = np.arange(int(dur * SR)) / SR
    f = 90 * np.exp(-t * 6) + 40
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*7) * amp

def noise_swell(dur, amp, lo=400, hi=3000):
    n = rng.standard_normal(int(dur*SR))
    # crude band-pass via one-pole filters
    a = np.exp(-2*np.pi*lo/SR); b = np.exp(-2*np.pi*hi/SR)
    y = np.zeros_like(n); p = 0.0
    for i in range(len(n)):
        p = a*p + (1-a)*n[i]; y[i] = p
    env = np.sin(np.pi*np.linspace(0,1,len(n)))**2
    return (n - y) * env * amp  # high-passed-ish texture

music = np.zeros(N)
SEMI = [0, 3, 7, 8, 7, 3, 0, -2]   # sneaky minor motif (A minor)
def bpm_at(t):
    if t < 20: return 112
    if t < 43: return 124
    if t < 48: return 150
    return 132
def in_silence(t):
    return 48.4 <= t < 52.0 or 53.9 <= t < 55.2
t = 1.0; i = 0
while t < DUR - 1.2:
    step = 60.0 / bpm_at(t) / 2
    if not in_silence(t):
        m = 57 + SEMI[i % 8] + (12 if (t > 55.2 and i % 16 >= 8) else 0)
        vol = 0.55 if t < 48 else 0.4
        add(music, t, pluck(midi(m), amp=vol))
        if i % 4 == 0:  # bass on beats
            add(music, t, pluck(midi(45 + (0 if (i//8) % 2 == 0 else 5)), 0.5, amp=0.45))
    t += step; i += 1

# epic chord hit at SOLD + reveal sting at Max on bed
for start, notes in [(48.3, [45, 52, 57, 60]), (55.2, [57, 60, 64, 69])]:
    for m in notes:
        add(music, start, pluck(midi(m), 1.4, amp=0.5))
# light ending bed under the last 8 s
for k in range(16):
    tt = 56.0 + k * 0.5
    add(music, tt, pluck(midi(57 + [0,4,7,4][k % 4]), 0.4, amp=0.28))

sfx = np.zeros(N)
# hook: typing on the laptop
for tt in np.arange(0.4, 3.6, 0.09): add(sfx, tt, click(amp=0.35))
# pizza munch
for tt in (10.9, 11.2, 11.5): add(sfx, tt, thud(0.15, 0.3))
# camera flash
add(sfx, 13.55, click(0.03, 1.0)); add(sfx, 13.56, ding(2400, 0.25, 0.25))
# typing listing + quote
for tt in np.arange(14.8, 17.6, 0.09): add(sfx, tt, click(amp=0.3))
# cash dings
add(sfx, 20.8, ding(1320)); add(sfx, 23.2, ding(1320)); add(sfx, 24.85, ding(1320))
# counter explodes to one million
add(sfx, 27.4, thud(0.8, 1.0)); add(sfx, 27.4, ding(1760, 1.4, 0.6))
add(sfx, 27.4, noise_swell(0.9, 0.25))
# helicopter rumble (pulsing low noise) 29.4 - 36
heli = noise_swell(6.6, 0.22, lo=60, hi=700)
pulse = 0.55 + 0.45*np.sin(2*np.pi*11*np.arange(len(heli))/SR)
add(sfx, 29.4, heli * pulse)
# astronaut knock and doorbell
for tt in (34.3, 34.6, 34.9): add(sfx, tt, thud(0.12, 0.6))
add(sfx, 36.6, beep(988, 0.35, 0.35)); add(sfx, 36.95, beep(784, 0.5, 0.35))
# keyboard typing for the suit man
for tt in np.arange(37.9, 40.6, 0.11): add(sfx, tt, click(amp=0.3))
# phone notification ping
add(sfx, 42.5, beep(1900, 0.12, 0.5)); add(sfx, 42.66, beep(2400, 0.12, 0.5))
# countdown beeps + SOLD stamp + crowd gasp
for tt, f in [(43.7, 660), (45.9, 660), (46.9, 660), (47.8, 660)]: add(sfx, tt, beep(f, 0.2, 0.5))
add(sfx, 48.3, thud(0.6, 1.0)); add(sfx, 48.3, noise_swell(2.0, 0.35, lo=500, hi=4000))
# whoosh on the turn
add(sfx, 52.6, noise_swell(1.0, 0.18, lo=200, hi=2500))
# credit card swipe + twist sting
add(sfx, 58.6, click(0.05, 0.6))
add(sfx, 62.9, ding(988, 1.2, 0.4))

# voice
vw = wave.open('voice/voice.wav', 'rb'); vb = vw.readframes(vw.getnframes()); vw.close()
voice = np.frombuffer(vb, dtype=np.int16).astype(np.float64) / 32768.0
vo = np.zeros(N); vo[:min(N, len(voice))] = voice[:N]

# levels: voice unchanged; music and SFX sit under it (sidechain-ish duck while voice speaks)
env = np.convolve(np.abs(vo), np.ones(int(0.05*SR))/int(0.05*SR), mode='same')
duck = 1 - 0.55 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + (music * 0.22 * duck) + (sfx * 0.30)
peak = np.max(np.abs(mix))
if peak > 0.89: mix = mix * (0.89 / peak)
out = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
w = wave.open('audio/mix.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes()); w.close()
for name, arr in [('music', music*0.22), ('sfx', sfx*0.30)]:
    a = np.clip(arr, -1, 1); a = (a * 32767).astype(np.int16)
    w = wave.open(f'audio/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes()); w.close()
print('mix peak', round(float(peak),3), 'duration', DUR, 'voice samples', len(voice))
