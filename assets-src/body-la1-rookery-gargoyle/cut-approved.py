#!/usr/bin/env python3
"""The approved figure EN2-3 (the Rookery Gargoyle) cut off the approved sheet EN2 by the sheet's own alpha.

Run: python3 assets-src/body-la1-rookery-gargoyle/cut-approved.py <the approved sheet EN2>

Writes passed-in/EN2-3-crop.png (the figure on white with a margin: the first picture passed in to a take) and
passed-in/EN2-3-crop-alpha.png (the same cut on nothing, for the proofs). The figure is the third piece of paint
in reading order (the rows of the sheet from the top, each from the left), as the plan numbers the sheet's
figures (game-plan/ENEMIES-rosters.md, Land 1, 8. Rookery Gargoyle, `EN2-3`); nothing is typed but the margin, a
picture's own layout, and the figure's place in that order, which is the plan's own number. A piece of paint
that touches no figure and is small (a chip of stone beside a talon) is laid back onto the figure it stands nearest to.
"""
import os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24
SPECK = 0.1   # a piece smaller than this share of the largest is no figure
NUMBER = 3    # EN2-3: the plan's number of the figure on its sheet

a = np.asarray(Image.open(sys.argv[1]).convert('RGBA'))
lab, n = nd.label(a[..., 3] > 8)
boxes = nd.find_objects(lab)
sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
figs = [i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)]
mid = lambda i: ((boxes[i][0].start + boxes[i][0].stop) / 2, (boxes[i][1].start + boxes[i][1].stop) / 2)
# rows: a figure whose middle lies above the sheet's middle line stands in the upper row
rows = sorted(figs, key=lambda i: (mid(i)[0] > a.shape[0] / 2, mid(i)[1]))
if len(rows) < NUMBER:
    raise SystemExit(f'the sheet holds {len(rows)} figures, fewer than {NUMBER}')
i = rows[NUMBER - 1]
keep = lab == i + 1
loose = 0
for j, s in enumerate(boxes):
    if j in figs:
        continue
    my, mx = (s[0].start + s[0].stop) / 2, (s[1].start + s[1].stop) / 2
    near = min(figs, key=lambda f: max(boxes[f][1].start - mx, mx - boxes[f][1].stop, 0) + max(boxes[f][0].start - my, my - boxes[f][0].stop, 0))
    if near == i:
        keep |= lab == j + 1
        loose += 1
ys, xs = np.where(keep.any(1))[0], np.where(keep.any(0))[0]
y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
cut = a[y0:y1, x0:x1].copy()
cut[~keep[y0:y1, x0:x1]] = 0
fig = Image.fromarray(cut, 'RGBA')
os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
fig.save(os.path.join(HERE, 'passed-in', 'EN2-3-crop-alpha.png'))
white = Image.new('RGB', (fig.width + 2 * MARGIN, fig.height + 2 * MARGIN), (255, 255, 255))
white.paste(fig, (MARGIN, MARGIN), fig)
white.save(os.path.join(HERE, 'passed-in', 'EN2-3-crop.png'))
print(f'EN2-3: the paint is {fig.width}x{fig.height} at ({x0}, {y0}) of the sheet, {loose} loose piece(s) laid back; on white {white.width}x{white.height}')
