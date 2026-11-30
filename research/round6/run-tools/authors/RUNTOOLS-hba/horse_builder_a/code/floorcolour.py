#!/usr/bin/env python3
"""Floor-colour test for a body mask (horse_builder_a): a pixel is NOT floor when its colour (RGB in 16-level bins, 2 px box blur)
is rare on the body-free floor picture (bin share < RARE of the floor pixels in the window). Used beside bodymask.py's difference
test where the floor picture is a fill (the knight's static zone) and the difference test misses grey armour.
usage: python3 r6/code/floorcolour.py PIC FLOOR x0,y0,x1,y1 OUT.png [RARE]"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
def L(p): return np.asarray(Image.open(p).convert('RGB').filter(ImageFilter.BoxBlur(2))).astype(int)
def rare_mask(pic, floor, box, rare=2e-5, bins=16):
    A, F = L(pic), L(floor); x0, y0, x1, y1 = box; q = 256 // bins
    def idx(X): X = X // q; return (X[..., 0] * bins + X[..., 1]) * bins + X[..., 2]
    h = np.bincount(idx(F[y0:y1, x0:x1]).ravel(), minlength=bins ** 3).astype(float); h /= h.sum()
    m = np.zeros(A.shape[:2], bool); m[y0:y1, x0:x1] = h[idx(A[y0:y1, x0:x1])] < rare; return m
if __name__ == '__main__':
    r = float(sys.argv[5]) if len(sys.argv) > 5 else 2e-5
    m = rare_mask(sys.argv[1], sys.argv[2], tuple(map(int, sys.argv[3].split(','))), r)
    Image.fromarray((m * 255).astype(np.uint8)).save(sys.argv[4]); print('rare px', int(m.sum()))
