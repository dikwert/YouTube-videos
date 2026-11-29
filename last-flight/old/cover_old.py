#!/usr/bin/env python3
"""Обложка 1080x1920: кадр части, затемнение, название и «ЧАСТЬ N» в центральной безопасной зоне.

  python3 last-flight/old/cover_old.py last-flight/old/out/part1.mp4 36.5 1 last-flight/old/out/cover_part1.jpg
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def main():
    video, t, part, out = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), Path(sys.argv[4])
    raw = out.with_name(out.stem + '_frame.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t}', '-i', str(video), '-frames:v', '1',
                    '-vf', f'scale={W}:{H}', str(raw)], check=True)
    im = Image.open(raw).convert('RGB')
    im = Image.blend(im, Image.new('RGB', (W, H), (0, 0, 0)), 0.25)  # лёгкое затемнение всего кадра
    im = im.convert('RGBA')
    im.alpha_composite(Image.new('RGBA', (W, 500), (0, 0, 0, 185)), (0, 710))  # плашка в центре
    im = im.convert('RGB')
    d = ImageDraw.Draw(im)
    title_font, part_font = ImageFont.truetype(BOLD, 92), ImageFont.truetype(BOLD, 150)
    y = 770
    for line in ('ПОСЛЕДНИЙ РЕЙС', 'НА СЕВЕР'):
        w = d.textlength(line, font=title_font)
        d.text(((W - w) / 2, y), line, font=title_font, fill=(255, 255, 255), stroke_width=6, stroke_fill=(0, 0, 0))
        y += 112
    text = f'ЧАСТЬ {part}'
    w = d.textlength(text, font=part_font)
    d.text(((W - w) / 2, y + 16), text, font=part_font, fill=(255, 214, 10), stroke_width=8, stroke_fill=(0, 0, 0))
    im.save(out, quality=92)
    raw.unlink()
    print(out)


if __name__ == '__main__':
    main()
