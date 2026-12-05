#!/usr/bin/env python3
"""The carried block of the approved figure EN5-1, cut off the figure's own cut (passed-in/EN5-1-crop-alpha.png).

Run: python3 assets-src/body-la1-battlement-gargoyle/cut-block.py

Why: the lead's ruling of Dec 5, 2026, 1:52 PM MT, C (3): "THE BLOCK IS PAINTED APART, as the card says
(boss-cards/LA1-borderland-keep.md l.106): ONE block picture"; and C (2): "THE BLOCK keeps the approved proportion
of EN5-1 ... measure it by script, not by eye".

No place is typed. The figure's largest piece of paint (the beast with its block; the falling rubble lies loose
and is left out) is read upward from its lowest row, a row at a time, keeping in each row only the runs of paint
that stand on paint kept in the row below (so the tail, which hangs beside the leg and joins the beast higher up,
is not counted): the kept width grows over the block, then falls to the one hind leg that reaches down to it.
THE WAIST is the narrowest row of that leg: of the rows, above the block's widest, whose kept width is under half
of the block's widest, up to the first row that is wider again (the body). From the waist down the kept paint is
the foot and the block. Within that, THE BLOCK'S OWN WIDTH is the widest row and its HEIGHT runs from
the first row at least half as wide as that to the bottom (the foot above it is narrower than that).
Writes passed-in/EN5-1-block-crop.png (the foot and the block on white with a margin, enlarged by ENLARGE with
Lanczos so the picture tool reads the small stones; a crop of an approved picture, not a made one) and
passed-in/EN5-1-block.json (the measures, in px of the approved sheet and as shares of the figure's width;
`blockBox` is the block's box, left, top, right, bottom, in px of passed-in/EN5-1-crop-alpha.png; `waistCols` the
leg's own columns at its waist, from which grip.py reads where along the block's width the claws hold it).
"""
import json, os
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24
ENLARGE = 3   # a picture's own layout: the crop passed in is this many times the approved sheet's size

fig = Image.open(os.path.join(HERE, 'passed-in', 'EN5-1-crop-alpha.png')).convert('RGBA')
a = np.asarray(fig)
lab, n = nd.label(a[..., 3] > 8)
sizes = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
main = lab == int(np.argmax(sizes)) + 1
allx = np.where((a[..., 3] > 8).any(0))[0]
fig_w = int(allx[-1] + 1 - allx[0])
rows = np.where(main.any(1))[0]
bottom = int(rows[-1]) + 1
kept = np.zeros_like(main)
kept[bottom - 1] = main[bottom - 1]
for y in range(bottom - 2, int(rows[0]) - 1, -1):
    runs, k = nd.label(main[y])
    on = np.unique(runs[kept[y + 1] & (runs > 0)])
    kept[y] = np.isin(runs, on[on > 0])
width = kept.sum(1)
widest_so_far, waist, leg = 0, None, []
for y in range(bottom - 1, int(rows[0]) - 1, -1):
    if not leg and width[y] >= widest_so_far / 2:
        widest_so_far = max(widest_so_far, int(width[y]))
        continue
    if width[y] < widest_so_far / 2:
        leg.append(y)
    else:
        break
waist = min(leg, key=lambda y: (width[y], y))
wx = np.where(kept[waist])[0]
waist_cols = [int(wx[0]), int(wx[-1]) + 1]   # the leg that reaches the block, at its waist
main = kept
part = main[waist:bottom]
w2 = part.sum(1)
widest = int(w2.max())
first = int(np.where(w2 >= widest / 2)[0][0])
block = part[first:]
bx = np.where(block.any(0))[0]
block_w, block_h = int(bx[-1] + 1 - bx[0]), int(block.shape[0])
xs = np.where(part.any(0))[0]
x0, x1 = int(xs[0]), int(xs[-1]) + 1
cut = a[waist:bottom, x0:x1].copy()
cut[~part[:, x0:x1]] = 0
img = Image.fromarray(cut, 'RGBA')
white = Image.new('RGB', (img.width + 2 * MARGIN, img.height + 2 * MARGIN), (255, 255, 255))
white.paste(img, (MARGIN, MARGIN), img)
white = white.resize((white.width * ENLARGE, white.height * ENLARGE), Image.LANCZOS)
white.save(os.path.join(HERE, 'passed-in', 'EN5-1-block-crop.png'))
out = {'made_by': 'cut-block.py', 'figureWidthPx': fig_w, 'figureLeftPx': int(allx[0]),
       'blockBox': [int(bx[0]), waist + first, int(bx[-1]) + 1, bottom], 'waistRow': waist, 'waistCols': waist_cols, 'blockTopRow': waist + first, 'bottomRow': bottom,
       'blockWidthPx': block_w, 'blockHeightPx': block_h,
       'blockWidthOfFigureWidth': round(block_w / fig_w, 4), 'blockHeightOfBlockWidth': round(block_h / block_w, 4)}
json.dump(out, open(os.path.join(HERE, 'passed-in', 'EN5-1-block.json'), 'w'), indent=1)
print(out, white.size)
