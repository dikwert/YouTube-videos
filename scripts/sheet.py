"""Contact sheet: python scripts/sheet.py out.jpg img1 img2 ... (labels = file names)."""
import sys
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
cols = min(5, len(files))
tw = 270
th = int(tw * 16 / 9)
rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * (th + 26)), (20, 20, 20))
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB').resize((tw, th))
    x, y = (i % cols) * tw, (i // cols) * (th + 26)
    sheet.paste(im, (x, y + 26))
    d.text((x + 6, y + 6), f.split('/')[-1], fill=(255, 255, 255))
sheet.save(out, quality=88)
print(out)
