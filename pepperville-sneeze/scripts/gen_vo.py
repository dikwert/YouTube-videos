"""Generate the voiceover with ElevenLabs /with-timestamps.

Writes:
  audio/vo_raw.mp3   raw ElevenLabs output
  audio/vo.wav       48 kHz mono, time-compressed by TEMPO (pitch kept)
  audio/timing.json  per-line and per-word times in the FINAL (sped-up) timeline

The API key is never read or written here: the network proxy injects it.
VOICE_ID defaults to Callum (premade). The library voice Mike is blocked on
the free plan (402 paid_plan_required); swap VOICE_ID once it is available.
"""
import base64, json, os, subprocess, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")
VOICE_ID = os.environ.get("VOICE_ID", "N2lVS1w4EtoT3dr4eOWO")
MODEL = os.environ.get("VO_MODEL", "eleven_v3")
TEMPO = float(os.environ.get("VO_TEMPO", "1.3"))
lines = [l.strip() for l in open(os.path.join(ROOT, "script/lines.txt"), encoding="utf-8") if l.strip()]
text = "\n".join(lines)

body = {"text": text, "model_id": MODEL,
        "voice_settings": {"stability": 0.35, "similarity_boost": 0.80, "style": 0.30, "use_speaker_boost": True}}
url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps?output_format=mp3_44100_128"
req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"}, method="POST")
with urllib.request.urlopen(req, timeout=300) as r:
    data = json.loads(r.read())

raw = os.path.join(AUDIO, "vo_raw.mp3")
open(raw, "wb").write(base64.b64decode(data["audio_base64"]))
al = data["alignment"]
chars, starts, ends = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
assert len(chars) == len(text), f"alignment length {len(chars)} != text length {len(text)}"

# final timeline: every time divided by TEMPO
def t(x): return round(x / TEMPO, 3)

out, pos = [], 0
for i, line in enumerate(lines):
    idxs = [pos + k for k, c in enumerate(line) if not c.isspace()]
    pos += len(line) + 1  # +1 for the joining newline
    words, j = [], 0
    for w in line.split():
        ks = [k for k in idxs if chars[k] == "" or True][j:j + len(w)]
        j += len(w)
        words.append({"w": w, "s": t(starts[ks[0]]), "e": t(ends[ks[-1]])})
    out.append({"i": i, "text": line, "s": words[0]["s"], "e": words[-1]["e"], "words": words})

subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-filter:a", f"atempo={TEMPO}",
                "-ar", "48000", "-ac", "1", os.path.join(AUDIO, "vo.wav")], check=True)
dur = round(ends[-1] / TEMPO + 0.4, 3)
json.dump({"voice_id": VOICE_ID, "model": MODEL, "tempo": TEMPO, "duration": dur, "lines": out},
          open(os.path.join(AUDIO, "timing.json"), "w"), indent=1, ensure_ascii=False)
for l in out:
    print(f"{l['i']:2d} {l['s']:6.2f}-{l['e']:6.2f}  {l['text']}")
print("total", dur)
