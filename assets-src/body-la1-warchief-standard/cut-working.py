#!/usr/bin/env python3
"""Two figures of the kept WORKING sheet original/t1_standard.png cut off it by the sheet's own alpha, to be passed
in to the take of the toppled standard painted at the length it stands (original/t2_standard.png).

Run: python3 assets-src/body-la1-warchief-standard/cut-working.py

Writes passed-in/working-planted.png (the second figure from the left: the standard planted, the banner still) and
passed-in/working-toppled.png (the last figure: the standard toppled, as the tool painted it, shorter than it
stands), each on white with a margin, at the sheet's own px. They are cuts of a WORKING picture, not of an approved
one, and are named so. Nothing is typed but the margin and which figure. The way of the cut is
assets-src/body-la1-skull-banner-warchief/cut-approved.py.
"""
import os
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24
SPECK = 0.1   # a piece smaller than this share of the largest is no figure
WHICH = {'working-planted': 1, 'working-toppled': -1}   # counted from the left, from 0; -1 the last

a = np.asarray(Image.open(os.path.join(HERE, 'original', 't1_standard.png')).convert('RGBA'))
lab, n = nd.label(a[..., 3] > 8)
boxes = nd.find_objects(lab)
sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
figures = sorted((i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)), key=lambda i: boxes[i][1].start)
os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
for name, nth in WHICH.items():
    i = figures[nth]
    ys, xs = boxes[i]
    cut = a[ys, xs].copy()
    cut[lab[ys, xs] != i + 1] = 0
    fig = Image.fromarray(cut, 'RGBA')
    white = Image.new('RGB', (fig.width + 2 * MARGIN, fig.height + 2 * MARGIN), (255, 255, 255))
    white.paste(fig, (MARGIN, MARGIN), fig)
    white.save(os.path.join(HERE, 'passed-in', name + '.png'))
    print(f'{name}: the paint is {fig.width}x{fig.height} at ({xs.start}, {ys.start}) of the sheet; on white {white.width}x{white.height}; {len(figures)} figures on the sheet')
