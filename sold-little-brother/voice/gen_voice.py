import json, base64, re, urllib.request, sys
VOICE = sys.argv[2]
text = open(sys.argv[1], encoding="utf-8").read().replace("\n", " ").strip()
text = re.sub(r"\s+", " ", text)
body = json.dumps({
    "text": text,
    "model_id": "eleven_v3",
    "voice_settings": {"stability": 0.35, "similarity_boost": 0.80, "style": 0.30, "use_speaker_boost": True, "speed": float(sys.argv[3])},
}).encode()
req = urllib.request.Request(
    f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
    data=body, headers={"Content-Type": "application/json"}, method="POST")
with urllib.request.urlopen(req, timeout=300) as r:
    d = json.loads(r.read())
open("voice/voice_raw.mp3", "wb").write(base64.b64decode(d["audio_base64"]))
al = d["alignment"]
chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
words, cur, cs, ce = [], "", None, None
for c, s, e in zip(chars, st, en):
    if c.isspace():
        if cur: words.append({"w": cur, "s": round(cs, 3), "e": round(ce, 3)}); cur = ""
    else:
        if not cur: cs = s
        cur += c; ce = e
if cur: words.append({"w": cur, "s": round(cs, 3), "e": round(ce, 3)})
json.dump(words, open("voice/words.json", "w"), indent=1, ensure_ascii=False)
print("words:", len(words), "end:", words[-1]["e"])
