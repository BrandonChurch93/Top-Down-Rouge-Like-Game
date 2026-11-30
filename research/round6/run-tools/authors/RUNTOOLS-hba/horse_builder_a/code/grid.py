#!/usr/bin/env python3
"""Grid overlay for tests read by eye on a picture: draws lines every STEP full-size px with their coordinates on a copy.
usage: python3 r6/code/grid.py IN OUT x0 y0 x1 y1 [STEP=50] [SCALE=1.0]"""
import sys
from PIL import Image, ImageDraw
a = sys.argv; im = Image.open(a[1]).convert("RGB"); x0, y0, x1, y1 = map(int, a[3:7]); st = int(a[7]) if len(a) > 7 else 50; sc = float(a[8]) if len(a) > 8 else 1.0
c = im.crop((x0, y0, x1, y1)); d = ImageDraw.Draw(c)
for x in range((x0 // st + 1) * st, x1, st): d.line([(x - x0, 0), (x - x0, y1 - y0)], fill=(0, 255, 255) if x % (2*st) == 0 else (255, 255, 0), width=1); d.text((x - x0 + 2, 2), str(x), fill=(255, 255, 255))
for y in range((y0 // st + 1) * st, y1, st): d.line([(0, y - y0), (x1 - x0, y - y0)], fill=(0, 255, 255) if y % (2*st) == 0 else (255, 255, 0), width=1); d.text((2, y - y0 + 2), str(y), fill=(255, 255, 255))
if sc != 1.0: c = c.resize((int(c.width * sc), int(c.height * sc)))
c.save(a[2])
