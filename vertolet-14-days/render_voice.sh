#!/bin/bash
cd /home/user/YouTube-videos/vertolet-14-days
R="npx remotion render src/index.ts --browser-executable=/opt/pw-browsers/chromium --log=error --concurrency=4"
$R Part1 out/part1_video_only.mp4
$R Part2 out/part2_video_only.mp4
$R Part3 out/part3_video_only.mp4
echo RENDERS_DONE
