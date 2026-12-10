#!/usr/bin/env python3
"""The approved figure EN2-2 (the Battering Rammer) cut off the approved sheet EN2 by the sheet's own alpha.

Run: python3 assets-src/body-la1-battering-rammer/cut-approved.py <the approved sheet EN2>

Writes passed-in/EN2-2-crop.png (the figure on white with a margin: the first picture passed in to a take) and
passed-in/EN2-2-crop-alpha.png (the same cut on nothing, for the proofs). The figure is the second from the left
of the pieces of paint that begin in the sheet's upper quarter; nothing is typed but the margin, a picture's own
layout. The way of the cut is /root/bodies_builder's (assets-src/body-la1-ogre-knight/cut-approved.py).
"""
import os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24
SPECK = 0.1   # a piece smaller than this share of the largest is no figure
NTH = 1       # the second from the left, counted from 0: EN2-2

a = np.asarray(Image.open(sys.argv[1]).convert('RGBA'))
lab, n = nd.label(a[..., 3] > 8)
boxes = nd.find_objects(lab)
sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
upper = sorted((i for i, c in enumerate(sizes) if c >= SPECK * max(sizes) and boxes[i][0].start < a.shape[0] / 4), key=lambda i: boxes[i][1].start)
i = upper[NTH]
ys, xs = boxes[i]
cut = a[ys, xs].copy()
cut[lab[ys, xs] != i + 1] = 0
fig = Image.fromarray(cut, 'RGBA')
os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
fig.save(os.path.join(HERE, 'passed-in', 'EN2-2-crop-alpha.png'))
white = Image.new('RGB', (fig.width + 2 * MARGIN, fig.height + 2 * MARGIN), (255, 255, 255))
white.paste(fig, (MARGIN, MARGIN), fig)
white.save(os.path.join(HERE, 'passed-in', 'EN2-2-crop.png'))
print(f'EN2-2: the paint is {fig.width}x{fig.height} at ({xs.start}, {ys.start}) of the sheet; on white {white.width}x{white.height}; {len(upper)} figures begin in the upper quarter')
