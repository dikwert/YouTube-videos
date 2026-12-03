#!/usr/bin/env bash
# Mux the silent Remotion render with the mixed audio and normalise to YouTube loudness.
# usage: scripts/mux_waiter.sh out/waiter/video_silent.mp4 src/videos/waiter/audio/mix.wav out/waiter/final.mp4
set -euo pipefail
V="$1"; A="$2"; OUT="$3"
ffmpeg -y -loglevel error -i "$V" -i "$A" \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" \
  -c:a aac -b:a 192k -ar 48000 -ac 2 \
  -movflags +faststart -shortest "$OUT"
echo "muxed -> $OUT"
