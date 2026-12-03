# The Waiter Who Never Dropped a Plate: build notes

Composition `WaiterShort` (1080x1920, 30 fps, 66.0 s). Still `WaiterCover` (1080x1920).
Final export: 1440x2560 (`--scale 1.3333333333333333`, exact 4/3; the rounded 1.3333 gives a
fractional height and the encoder refuses it).

## Pipeline
1. `audio/gen_voice.py`: narration via ElevenLabs `/with-timestamps` (eleven_v3, stability .35,
   similarity .80, style .30) -> `audio/voice.wav` (48 kHz mono) + `audio/words.json`.
   `audio/lines.json` maps script lines to times.
2. `audio/build_audio.py`: swaps Barry's "Great job, buddy!" into his own voice (window 58.50-59.66 s),
   synthesises all SFX from word times, a crowd murmur, and an original jazz score ducked under speech.
   Output `audio/mix.wav` (48 kHz stereo, 66.00 s). `BARRY=<Liam|Will|Callum>` picks Barry's voice.
3. `npx remotion render src/index.ts WaiterShort out/waiter/video_silent.mp4 --codec h264 --crf 16 --scale 1.3333333333333333 --concurrency=1`
4. `scripts/mux_waiter.sh out/waiter/video_silent.mp4 src/videos/waiter/audio/mix.wav out/waiter/final.mp4`
   (`-map 0:v:0 -map 1:a:0`, loudnorm to -14 LUFS, TP -1.5).
5. `scripts/short_qa.py out/waiter/final.mp4 out/waiter/qa`: black, frozen and pop frames, loudness.

## Choices and deviations (read these)
- **Narrator voice is a stand-in.** "Mike - Animation, Explainers & Gaming" returns HTTP 402
  ("Free users cannot use library voices via the API") on this account. The narration uses
  "Chris - Charming, Down-to-Earth" (premade, American male), the closest free voice. Swap it with
  `VOICE_ID=cBTYF7NiJbR8Bvmdeuse python3 audio/gen_voice.py` once the plan allows library voices,
  then rerun build_audio.py and the render.
- **Barry's voice:** default Liam (1.07 s, fits the window without speed-up). Options to compare are
  in `/voice-tests/barry_Liam.mp3`, `barry_Will.mp3`, `barry_Callum.mp3`.
- **Art:** 2D SVG bean-head characters with plum ink and perspective floors, animated with Remotion.
  The brief's three.js 3D world, Kenney CC0 kit and ink post-pass are NOT in this build: the
  template in the brief (`templates/bridge/`) is not in the repo, and kenney.nl is unreachable.
- **Subtitles:** Montserrat is not loaded (no Google Fonts access); falls back to Arial Black / Arial.
- **Red subtitle words:** clumsiest, flew, slap, four, minutes.
- **Cover:** Gus mid-dive (shot 23, frame 44), Barry mid-trip behind, title in the central zone.
- **Render glitch:** the default concurrency produced 7 partial frames (missing layers). Rendering with
  `--concurrency=1` removed them; QA reports zero pop, black or frozen frames.
