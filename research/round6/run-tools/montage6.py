#!/usr/bin/env python3
"""Several pictures on one sheet for a quick look. usage: python3 r6/tools/montage6.py OUT.jpg COLS CELLW <paths...>"""
import sys, os
from PIL import Image, ImageDraw
out, cols, cw, paths = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = []
for p in paths:
    im = Image.open(p)
    if im.mode == "RGBA":
        bg = Image.new("RGBA", im.size, (150, 152, 150, 255)); bg.alpha_composite(im); im = bg
    im = im.convert("RGB"); h = round(im.height * cw / im.width); ims.append((os.path.basename(p), im.resize((cw, h), Image.LANCZOS)))
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
H = sum(max(i.height for _, i in r) + 22 for r in rows); sheet = Image.new("RGB", (cols * (cw + 6) + 6, H + 6), (40, 40, 44)); d = ImageDraw.Draw(sheet); y = 6
for r in rows:
    rh = max(i.height for _, i in r)
    for k, (n, i) in enumerate(r):
        x = 6 + k * (cw + 6); sheet.paste(i, (x, y + 16)); d.text((x + 2, y + 2), n[:60], fill=(235, 235, 235))
    y += rh + 22
sheet.save(out, quality=85); print(out, sheet.size)
