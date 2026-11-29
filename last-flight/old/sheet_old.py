#!/usr/bin/env python3
"""Контакт-лист части: кадр каждые 2 с с подписью времени (сетка 8 в ряд)."""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

src, out = Path(sys.argv[1]), Path(sys.argv[2])
tmp = out.parent / (out.stem + '_frames')
tmp.mkdir(parents=True, exist_ok=True)
for f in tmp.glob('*.png'):
    f.unlink()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-vf', 'fps=1/2,scale=216:384', '-f', 'image2',
                str(tmp / '%03d.png')], check=True)
frames = sorted(tmp.glob('*.png'))
cols, W, H, pad = 8, 216, 384, 6
rows = (len(frames) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (W + pad) + pad, rows * (H + pad) + pad), (20, 20, 20))
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
except OSError:
    font = ImageFont.load_default()
draw = ImageDraw.Draw(sheet)
for i, fp in enumerate(frames):
    x, y = pad + (i % cols) * (W + pad), pad + (i // cols) * (H + pad)
    sheet.paste(Image.open(fp).convert('RGB'), (x, y))
    draw.rectangle([x, y, x + 84, y + 36], fill=(0, 0, 0))
    draw.text((x + 6, y + 4), f'{2 * i} с', font=font, fill=(255, 214, 10))
sheet.save(out, quality=90)
print(out, len(frames), 'кадров')
