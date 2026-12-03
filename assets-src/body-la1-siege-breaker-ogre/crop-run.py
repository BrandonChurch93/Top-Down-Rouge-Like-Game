#!/usr/bin/env python3
"""Cuts the travel pose of the Breaker Charge (the second figure of original/t1_chargestrike.png, the key in use
until the run was painted) for the picture tool: passed-in/t1-chargestrike-run-crop.png, by the sheet's own alpha
on white with a margin. The figure is the sheet's second body of connected picture from the left. No picture tool
is used; the sheet keeps its bytes.

Run: python3 assets-src/body-la1-siege-breaker-ogre/crop-run.py
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24


def main():
    sheet = Image.open(os.path.join(HERE, 'original/t1_chargestrike.png')).convert('RGBA')
    a = np.array(sheet)[..., 3] > 40
    lab, n = ndimage.label(a)
    boxes = ndimage.find_objects(lab)
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    # the bodies: the pieces of picture that are a figure (the largest), from the left
    big = sorted((i for i in range(n) if sizes[i] > sizes.max() / 4), key=lambda i: boxes[i][1].start)
    k = big[1]
    ys, xs = boxes[k]
    cut = np.array(sheet)[ys, xs].copy()
    cut[..., 3] = np.where(lab[ys, xs] == k + 1, cut[..., 3], 0)
    fig = Image.fromarray(cut)
    out = Image.new('RGBA', (fig.width + MARGIN * 2, fig.height + MARGIN * 2), (255, 255, 255, 255))
    out.alpha_composite(fig, (MARGIN, MARGIN))
    path = os.path.join(HERE, 'passed-in/t1-chargestrike-run-crop.png')
    out.convert('RGB').save(path)
    print(path, out.size, 'figures found:', len(big))


if __name__ == '__main__':
    main()
