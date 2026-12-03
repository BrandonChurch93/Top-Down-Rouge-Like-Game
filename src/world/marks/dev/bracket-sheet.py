"""The two forms of the solid's bracket (bracket-forms.ts) on floor pictures, at 100 and 400 percent, one sheet.

    python3 src/world/marks/dev/bracket-sheet.py <forms prefix> <out.png> <name>=<floor picture> ...

For every floor: the grid of bracket-forms.ts (a column an angle, a row a form) laid on a cut from the middle
of the floor picture at the picture's own pixels, shown four times as large (nearest pixel) and, beside it, as
it is. The words on the sheet are the tool's; nothing of the mark is drawn here.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

prefix, out, *floors = sys.argv[1:]
meta = json.load(open(prefix + ".json"))
w, h = meta["w"], meta["h"]
mark = np.fromfile(prefix + ".bin", dtype=np.float32).reshape(h, w, 4)
BIG = 4
PAD, HEAD = 16, 44
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
block_h = HEAD + h * BIG + PAD
sheet = Image.new("RGB", (PAD + w * BIG + PAD + w + PAD, PAD + block_h * len(floors)), (24, 24, 28))
draw = ImageDraw.Draw(sheet)
for n, spec in enumerate(floors):
    name, path = spec.split("=", 1)
    im = Image.open(path).convert("RGB")
    if im.width < w or im.height < h:
        raise SystemExit(f"the floor picture ({im.width} x {im.height}) is smaller than the grid ({w} x {h})")
    x0, y0 = (im.width - w) // 2, (im.height - h) // 2
    base = np.asarray(im.crop((x0, y0, x0 + w, y0 + h)), dtype=np.float32)
    cut = Image.fromarray(np.uint8(np.rint(np.clip(base * mark[..., :1] + mark[..., 1:] * 255, 0, 255))))
    top = PAD + block_h * n
    draw.text((PAD, top + 8), f"{name}: 400 percent. Columns: " + ", ".join(f"{a:g} degrees" for a in meta["angles"]) + ". Upper row A, lower row B.", font=font, fill=(235, 235, 235))
    draw.text((PAD + w * BIG + PAD, top + 8), f"{name}: 100 percent", font=font, fill=(235, 235, 235))
    sheet.paste(cut.resize((w * BIG, h * BIG), Image.NEAREST), (PAD, top + HEAD))
    sheet.paste(cut, (PAD + w * BIG + PAD, top + HEAD))
    for i, row in enumerate(meta["rows"]):
        draw.text((PAD + w * BIG + PAD, top + HEAD + h + 10 + i * 22), row, font=small, fill=(200, 200, 200))
    cut.save(f"{out[:-4]}.{name.replace(' ', '-')}.100.png")
sheet.save(out)
print(f"bracket-sheet: {out}: {sheet.width} x {sheet.height}; {meta['attack']}, {meta['px']} px a L; line {meta['lineL']:.3f} L, edge {meta['edgeL']:.3f} L, "
      f"gap {meta['gapL']:.3f} L, dash {meta['dashL']:.3f} L, bare middle {meta['bareMiddleL']:.3f} L; grid {w} x {h}, {meta['parts']} parts")
