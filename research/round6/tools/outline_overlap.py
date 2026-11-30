#!/usr/bin/env python3
"""Outline overlap of two figures, each in its own tight box. PIL, numpy and scipy.

  python3 research/round6/tools/outline_overlap.py A B
  python3 research/round6/tools/outline_overlap.py A B --ignore 0.55 0.00 1.00 0.60
  python3 research/round6/tools/outline_overlap.py A B --cut-band

A and B are pictures of one figure each: a cut-out (RGBA with a transparent ground) or a
picture on a flat ground. For a flat ground the figure is every pixel whose red, green and
blue differ from the ground by more than 30 in sum; the ground is the median colour of the
four 12 px corners. Specks under 1% of the largest piece are dropped.

Each figure's mask is cut to its own tight box and stretched to 96 by 96, so size and place
in the picture do not count, only the outline's shape. The score is intersection over union,
printed plain and with B mirrored left to right. 1.00 is the same outline.

--ignore x0 y0 x1 y1  leaves a box out of both masks before scoring, in shares of the 96 by 96
                      box (0 to 1, x from the left, y from the top). Use it for the one part an
                      entry says has changed, so the score tests that nothing else moved.
--cut-band            cuts the dark stamped band off the bottom of a review tile first. Do not
                      use it on a clean original.

It also prints each figure's height over width in its tight box.
How the Round 6 entries use it: `at least 0.90` means an edit moved nothing but the named
part; `at most 0.65` means a back view is not the front view with the face hidden.
"""
import argparse
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SIDE = 96


def load(path, cut_band):
    im = Image.open(path)
    rgba = np.asarray(im.convert('RGBA'))
    if cut_band:
        rows = rgba[..., :3].mean(axis=(1, 2))
        cut = len(rows)
        for i in range(len(rows) - 1, max(len(rows) - 200, 0), -1):
            if rows[i] < 60:
                cut = i
        rgba = rgba[:max(cut - 2, 1)]
    return rgba


def figure(rgba):
    alpha = rgba[..., 3]
    if (alpha < 250).mean() > 0.01:
        m = alpha > 127
    else:
        rgb = rgba[..., :3].astype(int)
        k = 12
        corners = np.concatenate([rgb[:k, :k].reshape(-1, 3), rgb[:k, -k:].reshape(-1, 3),
                                  rgb[-k:, :k].reshape(-1, 3), rgb[-k:, -k:].reshape(-1, 3)])
        ground = np.median(corners, axis=0)
        m = np.abs(rgb - ground).sum(axis=2) > 30
        m = ndi.binary_opening(m, iterations=2)
    lab, n = ndi.label(m)
    if n == 0:
        raise SystemExit('no figure found')
    sizes = ndi.sum(m, lab, range(1, n + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s > 0.01 * sizes.max()]
    return np.isin(lab, keep)


def tight(m):
    ys, xs = np.where(m)
    return m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def norm(m):
    t = tight(m)
    im = Image.fromarray((t * 255).astype('uint8')).resize((SIDE, SIDE))
    return np.asarray(im) > 127, t.shape[0] / t.shape[1]


def iou(a, b):
    return (a & b).sum() / max((a | b).sum(), 1)


def main():
    p = argparse.ArgumentParser(description='Outline overlap of two figures in their own tight boxes.')
    p.add_argument('a')
    p.add_argument('b')
    p.add_argument('--ignore', nargs=4, type=float, metavar=('X0', 'Y0', 'X1', 'Y1'))
    p.add_argument('--cut-band', action='store_true')
    g = p.parse_args()
    a, ha = norm(figure(load(g.a, g.cut_band)))
    b, hb = norm(figure(load(g.b, g.cut_band)))
    bm = b[:, ::-1]
    if g.ignore:
        x0, y0, x1, y1 = [int(round(v * SIDE)) for v in g.ignore]
        a, b, bm = a.copy(), b.copy(), bm.copy()
        for m in (a, b, bm):
            m[y0:y1, x0:x1] = False   # the same box is left out of all three
    print(f'overlap plain {iou(a, b):.2f}  mirrored {iou(a, bm):.2f}')
    print(f'height over width  A {ha:.2f}  B {hb:.2f}')


if __name__ == '__main__':
    main()
