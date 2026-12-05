#!/bin/bash
# Очередь рендера: Часть 1 (уже идёт), затем Часть 2, Часть 3, обложки
cd /home/user/YouTube-videos/vertolet-14-days
while pgrep -f "remotion render src/index.ts Part1" >/dev/null; do sleep 5; done
R="npx remotion render src/index.ts --browser-executable=/opt/pw-browsers/chromium --log=error --concurrency=4"
$R Part2 out/part2_video_only.mp4
$R Part3 out/part3_video_only.mp4
for n in 1 2 3; do npx remotion still src/index.ts Cover$n out/cover_part$n.png --browser-executable=/opt/pw-browsers/chromium --log=error; done
echo ALL_DONE
