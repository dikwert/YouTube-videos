"""Frame and audio QA for a finished short.

usage: python scripts/short_qa.py final.mp4 <outdir>

Checks every frame (low-res luma via ffmpeg pipe):
  - black frames      : mean luma < 12 outside the intended fade-to-black (none expected)
  - frozen spans      : >= 12 consecutive near-identical frames (the brief allows none)
  - pop frames        : single-frame luma jumps > 35 that revert the next frame (flash/glitch)
Audio: integrated loudness and true peak via ebur128.
Writes a JSON report and a contact sheet of sampled frames.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image

video = Path(sys.argv[1])
outdir = Path(sys.argv[2])
outdir.mkdir(parents=True, exist_ok=True)
W, H = 108, 192
cmd = ["ffmpeg", "-v", "error", "-i", str(video), "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"]
raw = subprocess.run(cmd, capture_output=True, check=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
n = len(frames)
luma = frames.mean(axis=(1, 2))

report = {"frames": n, "fps": 30, "duration_s": round(n / 30, 2)}
report["black_frames"] = [i for i in range(n) if luma[i] < 12][:50]
diff = np.array([0.0] + [np.mean(np.abs(frames[i] - frames[i - 1])) for i in range(1, n)])
frozen, run_start = [], None
for i in range(1, n):
    if diff[i] < 0.6:
        run_start = i - 1 if run_start is None else run_start
    else:
        if run_start is not None and i - run_start >= 12:
            frozen.append([run_start, i - 1])
        run_start = None
if run_start is not None and n - run_start >= 12:
    frozen.append([run_start, n - 1])
report["frozen_spans"] = frozen
pops = []
for i in range(1, n - 1):
    jump = abs(luma[i] - luma[i - 1])
    back = abs(luma[i + 1] - luma[i - 1])
    if jump > 35 and back < jump * 0.35:
        pops.append(i)
report["pop_frames"] = pops

# audio
ff = subprocess.run(["ffmpeg", "-nostats", "-i", str(video), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
text = ff.stderr
I = re.findall(r"I:\s+(-?[\d.]+) LUFS", text)
TP = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", text)
report["loudness_LUFS"] = float(I[-1]) if I else None
report["true_peak_dBFS"] = float(TP[-1]) if TP else None

# contact sheet every 2 s
step = 60
idx = list(range(0, n, step))
cols = 6
th = 192
tw = 108
rows = (len(idx) + cols - 1) // cols
sheet = Image.new("L", (cols * tw, rows * th), 0)
for k, i in enumerate(idx):
    im = Image.fromarray(frames[i].astype(np.uint8))
    sheet.paste(im, ((k % cols) * tw, (k // cols) * th))
sheet.save(outdir / "contact_2s.png")
(outdir / "qa.json").write_text(json.dumps(report, indent=1))
print(json.dumps(report, indent=1))
