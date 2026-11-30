"""Gridded crop for reading pixel coordinates by eye: kbb_grid.py SRC OUT x0 y0 x1 y1 [step]"""
import sys
from PIL import Image, ImageDraw
s, o, x0, y0, x1, y1 = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7]); st = int(sys.argv[7]) if len(sys.argv) > 7 else 50
im = Image.open(s).convert("RGB").crop((x0, y0, x1, y1)); d = ImageDraw.Draw(im)
for x in range((x0 // st + 1) * st, x1, st): d.line([(x - x0, 0), (x - x0, y1 - y0)], fill=(0, 255, 255) if x % 100 == 0 else (0, 120, 120)); d.text((x - x0 + 2, 2), str(x), fill=(255, 255, 0)) if x % 100 == 0 else None
for y in range((y0 // st + 1) * st, y1, st): d.line([(0, y - y0), (x1 - x0, y - y0)], fill=(0, 255, 255) if y % 100 == 0 else (0, 120, 120)); d.text((2, y - y0 + 2), str(y), fill=(255, 255, 0)) if y % 100 == 0 else None
im.save(o)
