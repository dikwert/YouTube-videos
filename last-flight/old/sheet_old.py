#!/usr/bin/env python3
"""Контакт-лист части: кадр каждые 2 с с подписью времени (сетка 8 в ряд).

Кадры берутся по точному времени (-ss), подпись совпадает с таймкодом кадра.

  python3 last-flight/old/sheet_old.py last-flight/old/out/part1.mp4 last-flight/old/out/sheet_part1.jpg
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

src, out = Path(sys.argv[1]), Path(sys.argv[2])
tmp = out.parent / (out.stem + '_frames')
tmp.mkdir(parents=True, exist_ok=True)
for f in tmp.glob('*.png'):
    f.unlink()
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(src)],
                           capture_output=True, text=True, check=True).stdout)
times = [2 * i for i in range(int(dur // 2) + 1) if 2 * i < dur]
frames = []
for i, t in enumerate(times):
    fp = tmp / f'{i:03d}.png'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', str(src), '-frames:v', '1',
                    '-vf', 'scale=216:384', str(fp)], check=True)
    frames.append((t, fp))
cols, W, H, pad = 8, 216, 384, 6
rows = (len(frames) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (W + pad) + pad, rows * (H + pad) + pad), (20, 20, 20))
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
except OSError:
    font = ImageFont.load_default()
draw = ImageDraw.Draw(sheet)
for i, (t, fp) in enumerate(frames):
    x, y = pad + (i % cols) * (W + pad), pad + (i // cols) * (H + pad)
    sheet.paste(Image.open(fp).convert('RGB'), (x, y))
    draw.rectangle([x, y, x + 84, y + 36], fill=(0, 0, 0))
    draw.text((x + 6, y + 4), f'{t} с', font=font, fill=(255, 214, 10))
sheet.save(out, quality=90)
print(out, len(frames), 'кадров')
