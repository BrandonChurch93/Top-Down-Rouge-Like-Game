#!/usr/bin/env python3
"""Draw a labelled coordinate grid on a picture (author's measuring aid). usage: grid6.py SRC OUT [step] [x0 y0 x1 y1] [scale]"""
import sys
from PIL import Image, ImageDraw
a = sys.argv; src, out = a[1], a[2]; step = int(a[3]) if len(a) > 3 else 100
im = Image.open(src).convert("RGB")
box = tuple(map(int, a[4:8])) if len(a) > 7 else (0, 0) + im.size
sc = float(a[8]) if len(a) > 8 else 1.0
d = ImageDraw.Draw(im)
for x in range((box[0] // step) * step, box[2] + 1, step):
    d.line([(x, box[1]), (x, box[3])], fill=(0, 255, 255) if x % (step * 5) else (255, 255, 0), width=1); d.text((x + 2, box[1] + 2), str(x), fill=(0, 255, 255))
for y in range((box[1] // step) * step, box[3] + 1, step):
    d.line([(box[0], y), (box[2], y)], fill=(0, 255, 255) if y % (step * 5) else (255, 255, 0), width=1); d.text((box[0] + 2, y + 2), str(y), fill=(0, 255, 255))
c = im.crop(box)
if sc != 1: c = c.resize((int(c.width * sc), int(c.height * sc)))
c.save(out); print(out, c.size)
