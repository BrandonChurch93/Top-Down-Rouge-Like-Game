#!/usr/bin/env python3
"""The approved figure EN2-4 (the Carrion Crow-Swarm, one flock of nine crows) cut off the approved sheet EN2 by the sheet's own alpha.

Run: python3 assets-src/body-la1-carrion-crow-swarm/cut-approved.py <the approved sheet EN2>

Writes passed-in/EN2-4-crop.png (the flock on white with a margin: the first picture passed in to a take) and
passed-in/EN2-4-crop-alpha.png (the same cut on nothing, for the proofs). A flock is many pieces of paint (a
bird apart from its neighbours, the loose feathers behind it), so the sheet's figures are found on its alpha
grown by REACH pixels: what the growth joins is one figure. The figure is the fourth in reading order (the rows
of the sheet from the top, each from the left), as the plan numbers the sheet's figures
(game-plan/ENEMIES-rosters.md l.108, `Look (MEASURED, EN2-4)`); nothing is typed but the margin and the reach,
a picture's own layout, and the figure's place in that order, which is the plan's own number.
"""
import os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24
REACH = 14    # pieces of paint nearer than twice this are one figure
SPECK = 0.1   # a grown piece smaller than this share of the largest is no figure
NUMBER = 4    # EN2-4: the plan's number of the figure on its sheet

a = np.asarray(Image.open(sys.argv[1]).convert('RGBA'))
paint = a[..., 3] > 8
lab, n = nd.label(nd.binary_dilation(paint, iterations=REACH))
boxes = nd.find_objects(lab)
sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
figs = [i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)]
mid = lambda i: ((boxes[i][0].start + boxes[i][0].stop) / 2, (boxes[i][1].start + boxes[i][1].stop) / 2)
rows = sorted(figs, key=lambda i: (mid(i)[0] > a.shape[0] / 2, mid(i)[1]))
if len(rows) < NUMBER:
    raise SystemExit(f'the sheet holds {len(rows)} figures, fewer than {NUMBER}')
i = rows[NUMBER - 1]
keep = (lab == i + 1) & paint
pieces = nd.label(keep)[1]
ys, xs = np.where(keep.any(1))[0], np.where(keep.any(0))[0]
y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
cut = a[y0:y1, x0:x1].copy()
cut[~keep[y0:y1, x0:x1]] = 0
fig = Image.fromarray(cut, 'RGBA')
os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
fig.save(os.path.join(HERE, 'passed-in', 'EN2-4-crop-alpha.png'))
white = Image.new('RGB', (fig.width + 2 * MARGIN, fig.height + 2 * MARGIN), (255, 255, 255))
white.paste(fig, (MARGIN, MARGIN), fig)
white.save(os.path.join(HERE, 'passed-in', 'EN2-4-crop.png'))
print(f'EN2-4: the sheet holds {len(rows)} figures; the paint is {fig.width}x{fig.height} at ({x0}, {y0}) of the sheet, in {pieces} piece(s); on white {white.width}x{white.height}')
