#!/usr/bin/env python3
"""The approved figure EN5-2 (the Skull-Banner Warchief) cut off the approved sheet EN5 by the sheet's own alpha.

Run: python3 assets-src/body-la1-skull-banner-warchief/cut-approved.py <the approved sheet EN5>
     python3 assets-src/body-la1-skull-banner-warchief/cut-approved.py <the approved sheet EN10> EN10-2

Writes passed-in/EN5-2-crop.png (the figure on white with a margin: the first picture passed in to a take) and
passed-in/EN5-2-crop-alpha.png (the same cut on nothing, for the proofs). The figure is the second from the left
of the sheet's figures (its pieces of paint that are no speck); nothing is typed but the margin, a picture's own
layout. The way of the cut is /root/bodies_builder's (assets-src/body-la1-ogre-knight/cut-approved.py).

With EN10-2 as its second word it cuts his STRONGER FORM the same way off the approved sheet EN10 (the second of that
sheet's figures from the left too): passed-in/EN10-2-crop.png and passed-in/EN10-2-crop-alpha.png.
"""
import os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24
SPECK = 0.1   # a piece smaller than this share of the largest is no figure
NTH = 1       # the second from the left, counted from 0: EN5-2 on the sheet EN5, EN10-2 on the sheet EN10
NAME = sys.argv[2] if len(sys.argv) > 2 else 'EN5-2'
if NAME not in ('EN5-2', 'EN10-2'):
    sys.exit('cut-approved: the second word is EN5-2 or EN10-2')

a = np.asarray(Image.open(sys.argv[1]).convert('RGBA'))
lab, n = nd.label(a[..., 3] > 8)
boxes = nd.find_objects(lab)
sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
figures = sorted((i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)), key=lambda i: boxes[i][1].start)
i = figures[NTH]
ys, xs = boxes[i]
cut = a[ys, xs].copy()
cut[lab[ys, xs] != i + 1] = 0
fig = Image.fromarray(cut, 'RGBA')
os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
fig.save(os.path.join(HERE, 'passed-in', NAME + '-crop-alpha.png'))
white = Image.new('RGB', (fig.width + 2 * MARGIN, fig.height + 2 * MARGIN), (255, 255, 255))
white.paste(fig, (MARGIN, MARGIN), fig)
white.save(os.path.join(HERE, 'passed-in', NAME + '-crop.png'))
print(f'{NAME}: the paint is {fig.width}x{fig.height} at ({xs.start}, {ys.start}) of the sheet; on white {white.width}x{white.height}; {len(figures)} figures on the sheet')
