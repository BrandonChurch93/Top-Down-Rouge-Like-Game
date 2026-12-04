#!/usr/bin/env python3
"""Cuts figures of the Breaker Charge's own kept sheets for the picture tool, each by the sheet's own alpha on white
with a margin. A figure is a body of connected picture of the sheet, counted from the left. No picture tool is used;
the sheets keep their bytes.

  passed-in/t1-chargestrike-run-crop.png        the travel pose of original/t1_chargestrike.png (its second figure,
                                                the key in use until the run was painted): image 3 of takes 2 to 4
  passed-in/t4-chargestrike-nearstep-crop.png   the near step of original/t4_chargestrike.png (its second figure,
                                                the key charge-strike-1): image 3 of take 5
  passed-in/t4-chargestrike-drop-crop.png       the drop of original/t4_chargestrike.png (its fifth figure, the key
                                                charge-strike-4): image 4 of take 5
  passed-in/t6-chargestrike-farstep-crop.png    the far step of original/t6_chargestrike.png (its second figure, the
                                                key charge-strike-3): image 3 of takes 7, 8 and 10
  passed-in/t7-chargestrike-rise-crop.png       the rise of original/t7_chargestrike.png (its second figure, the key
                                                charge-strike-2): image 3 of take 9
  passed-in/t8-chargestrike-nearstep-crop.png   the near step of original/t8_chargestrike.png (its second figure, the
                                                key charge-strike-1): image 3 of take 11

Run: python3 assets-src/body-la1-siege-breaker-ogre/crop-run.py
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
MARGIN = 24
CUTS = [('original/t1_chargestrike.png', 1, 'passed-in/t1-chargestrike-run-crop.png'),
        ('original/t4_chargestrike.png', 1, 'passed-in/t4-chargestrike-nearstep-crop.png'),
        ('original/t4_chargestrike.png', 4, 'passed-in/t4-chargestrike-drop-crop.png'),
        ('original/t6_chargestrike.png', 1, 'passed-in/t6-chargestrike-farstep-crop.png'),
        ('original/t7_chargestrike.png', 1, 'passed-in/t7-chargestrike-rise-crop.png'),
        ('original/t8_chargestrike.png', 1, 'passed-in/t8-chargestrike-nearstep-crop.png')]


def cut(name, which, to):
    sheet = Image.open(os.path.join(HERE, name)).convert('RGBA')
    a = np.array(sheet)[..., 3] > 40
    lab, n = ndimage.label(a)
    boxes = ndimage.find_objects(lab)
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    # the bodies: the pieces of picture that are a figure (the largest), from the left
    big = sorted((i for i in range(n) if sizes[i] > sizes.max() / 4), key=lambda i: boxes[i][1].start)
    k = big[which]
    ys, xs = boxes[k]
    cut = np.array(sheet)[ys, xs].copy()
    cut[..., 3] = np.where(lab[ys, xs] == k + 1, cut[..., 3], 0)
    fig = Image.fromarray(cut)
    out = Image.new('RGBA', (fig.width + MARGIN * 2, fig.height + MARGIN * 2), (255, 255, 255, 255))
    out.alpha_composite(fig, (MARGIN, MARGIN))
    path = os.path.join(HERE, to)
    out.convert('RGB').save(path)
    print(path, out.size, 'figures found:', len(big))


def main():
    for name, which, to in CUTS:
        cut(name, which, to)


if __name__ == '__main__':
    main()
