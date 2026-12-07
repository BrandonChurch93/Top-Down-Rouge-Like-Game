#!/usr/bin/env python3
"""SHEETS LAID UNDER EACH OTHER AS ONE (Q6's proofs): python3 -B src/world/marks/dev/stack-sheets.py --out <png> <sheet> <sheet> ...

Each part is a sheet whose own script proved its stills to differ before it was written; nothing of a part is
scaled or cut here (TRUE SIZE stays true size): the parts are pasted whole, left edge to left edge, on the
ground colour of the first part's corner px. Two parts that are the same picture are refused, and a sheet of
3,000,000 B or more is not kept.
"""
import argparse, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

WHO = 'stack sheets'
ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--cols', type=int, default=1, help='so many parts side by side in a row')
ap.add_argument('parts', nargs='+')
a = ap.parse_args()
parts = [Image.open(p).convert('RGB') for p in a.parts]
if len(parts) < 2:
    raise SystemExit(f'{WHO}: REFUSED: fewer than two parts')
for line in refuse_equal([(os.path.basename(p), np.asarray(im)) for p, im in zip(a.parts, parts)], WHO):
    print(line)
rows = [parts[i:i + a.cols] for i in range(0, len(parts), a.cols)]
col_w = [max(r[c].width for r in rows if c < len(r)) for c in range(a.cols)]
row_h = [max(im.height for im in r) for r in rows]
sheet = Image.new('RGB', (sum(col_w), sum(row_h)), parts[0].getpixel((0, 0)))
y = 0
for r, h in zip(rows, row_h):
    x = 0
    for c, im in enumerate(r):
        sheet.paste(im, (x, y))
        x += col_w[c]
    y += h
sheet.save(a.out, optimize=True)
size = os.path.getsize(a.out)
if size >= 3_000_000:
    os.remove(a.out)
    raise SystemExit(f'{WHO}: REFUSED: {size} B is 3,000,000 B or more: not kept')
print(f'{WHO}: {a.out}  {sheet.width}x{sheet.height}  {size} B, {len(parts)} parts')
