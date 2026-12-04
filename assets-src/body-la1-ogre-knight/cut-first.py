#!/usr/bin/env python3
"""The first figure of a take's sheet (the working look) cut off the sheet by the sheet's own alpha.

Run: python3 assets-src/body-la1-ogre-knight/cut-first.py original/t2_move.png

Writes passed-in/<take>-first.png (the figure on white with a margin: the second picture passed in to a take
of a sheet of keys, after the approved figure) and passed-in/<take>-first-alpha.png (the same cut on nothing).
The figure is the piece of paint whose box lies farthest to the left; it is a crop of a working picture, not a
made one, and not approved. Nothing is typed but the margin, a picture's own layout (as cut-approved.py).
"""
import os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24
SPECK = 0.1   # a piece smaller than this share of the largest is no figure

src = sys.argv[1] if os.path.isabs(sys.argv[1]) else os.path.join(HERE, sys.argv[1])
take = os.path.splitext(os.path.basename(src))[0]
a = np.asarray(Image.open(src).convert('RGBA'))
lab, n = nd.label(a[..., 3] > 8)
boxes = nd.find_objects(lab)
sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
i = min((i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)), key=lambda i: boxes[i][1].start)
ys, xs = boxes[i]
cut = a[ys, xs].copy()
cut[lab[ys, xs] != i + 1] = 0
fig = Image.fromarray(cut, 'RGBA')
fig.save(os.path.join(HERE, 'passed-in', f'{take}-first-alpha.png'))
white = Image.new('RGB', (fig.width + 2 * MARGIN, fig.height + 2 * MARGIN), (255, 255, 255))
white.paste(fig, (MARGIN, MARGIN), fig)
white.save(os.path.join(HERE, 'passed-in', f'{take}-first.png'))
print(f'{take}: the first figure\'s paint is {fig.width}x{fig.height} at ({xs.start}, {ys.start}) of the sheet; on white {white.width}x{white.height}')
