#!/usr/bin/env python3
"""The approved figure EN9-3 (the stronger Powder-Badger, the great barrel on its back) cut off the approved sheet EN9 by the sheet's own alpha.

Run: python3 assets-src/body-la1-great-barrel/cut-approved.py <the approved sheet EN9>

Writes passed-in/EN9-3-crop.png (the figure on white with a margin: the first picture passed in to a take) and
passed-in/EN9-3-crop-alpha.png (the same cut on nothing, for the proofs). The figure is the third from the left
of the sheet's figures (its pieces of paint that are no speck), with every smaller piece of paint whose middle
stands in its columns (a flame that left its fuse); nothing is typed but the margin, a picture's own layout. The way of the cut is /root/bodies_builder's (assets-src/body-la1-ogre-knight/cut-approved.py).
"""
import os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24
SPECK = 0.1   # a piece smaller than this share of the largest is no figure
NTH = 2       # the third from the left, counted from 0: EN9-3

a = np.asarray(Image.open(sys.argv[1]).convert('RGBA'))
lab, n = nd.label(a[..., 3] > 8)
boxes = nd.find_objects(lab)
sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
figures = sorted((i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)), key=lambda i: boxes[i][1].start)
i = figures[NTH]
ys, xs = boxes[i]
mine = [i] + [j for j, s in enumerate(boxes) if j not in figures and xs.start <= (s[1].start + s[1].stop) / 2 < xs.stop]
ys = slice(min(boxes[j][0].start for j in mine), max(boxes[j][0].stop for j in mine))
xs = slice(min(boxes[j][1].start for j in mine), max(boxes[j][1].stop for j in mine))
cut = a[ys, xs].copy()
cut[~np.isin(lab[ys, xs], [j + 1 for j in mine])] = 0
fig = Image.fromarray(cut, 'RGBA')
os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
fig.save(os.path.join(HERE, 'passed-in', 'EN9-3-crop-alpha.png'))
white = Image.new('RGB', (fig.width + 2 * MARGIN, fig.height + 2 * MARGIN), (255, 255, 255))
white.paste(fig, (MARGIN, MARGIN), fig)
white.save(os.path.join(HERE, 'passed-in', 'EN9-3-crop.png'))
print(f'EN9-3: {len(mine)} pieces; the paint is {fig.width}x{fig.height} at ({xs.start}, {ys.start}) of the sheet; on white {white.width}x{white.height}; {len(figures)} figures on the sheet')
