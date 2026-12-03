"""Generate narration + word timings via ElevenLabs /with-timestamps.
API key is injected by the network proxy; no key is written here."""
import base64, json, subprocess, sys, urllib.request, re
from pathlib import Path

HERE = Path(__file__).parent
import os
VOICE = os.environ.get("VOICE_ID", "iP95p4xoKVk53GoZ742B")  # default: Chris (free-tier stand-in for Mike)
MODEL = sys.argv[1] if len(sys.argv) > 1 else "eleven_v3"
text = " ".join(l.strip() for l in (HERE.parent / "script.txt").read_text().splitlines() if l.strip())

body = json.dumps({
    "text": text,
    "model_id": MODEL,
    "voice_settings": {"stability": 0.35, "similarity_boost": 0.80, "style": 0.30, "use_speaker_boost": True},
}).encode()
req = urllib.request.Request(
    f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
    data=body, headers={"Content-Type": "application/json"}, method="POST")
with urllib.request.urlopen(req, timeout=300) as r:
    data = json.load(r)

mp3 = HERE / "voice_raw.mp3"
mp3.write_bytes(base64.b64decode(data["audio_base64"]))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3), "-ac", "1", "-ar", "48000", str(HERE / "voice.wav")], check=True)

al = data["alignment"]
chars, starts, ends = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
words, cur, s, e = [], "", None, None
for ch, st, en in zip(chars, starts, ends):
    if ch.isspace():
        if cur:
            words.append({"w": cur, "s": round(s, 3), "e": round(e, 3)}); cur = ""; s = None
    else:
        if s is None: s = st
        cur += ch; e = en
if cur: words.append({"w": cur, "s": round(s, 3), "e": round(e, 3)})
(HERE / "words.json").write_text(json.dumps(words, indent=1))
print(f"model={MODEL} words={len(words)} duration={words[-1]['e']:.2f}s")
