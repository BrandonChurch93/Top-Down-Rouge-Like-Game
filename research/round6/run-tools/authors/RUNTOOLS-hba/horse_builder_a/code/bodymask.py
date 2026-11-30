#!/usr/bin/env python3
"""Body mask of a strip moment, so a mark laid by code can go UNDER the body (the body's own pixels are put back after the lay;
code never changes a body pixel). Body = pixels that differ from a body-free floor picture of the same strip (same camera) by more
than T (default 45) on the channel mean after a 2 px box blur of both, outside the drawn-lane pink (R > 150, R - G > 55, R - B > 15,
B > 50), inside the author's body box; closed 3, holes filled, opened 2, parts under 400 px dropped.
usage: python3 r6/code/bodymask.py PIC FLOOR x0,y0,x1,y1 OUT_MASK.png [T]"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
def L(p, blur=True):
    im = Image.open(p).convert('RGB')
    if im.size != (1672, 941): im = im.resize((1672, 941), Image.LANCZOS)
    return np.asarray(im.filter(ImageFilter.BoxBlur(2)) if blur else im).astype(float)
def body_mask(pic, floor, box, T=45):
    A, B, R = L(pic), L(floor), L(pic, False); x0, y0, x1, y1 = box
    r, g, b = R[..., 0], R[..., 1], R[..., 2]; pink = (r > 150) & (r - g > 55) & (r - b > 15) & (b > 50)
    m = (np.abs(A - B).mean(-1) > T) & ~pink; k = np.zeros_like(m); k[y0:y1, x0:x1] = m[y0:y1, x0:x1]
    k = ndimage.binary_opening(ndimage.binary_fill_holes(ndimage.binary_closing(k, iterations=3)), iterations=2)
    lab, n = ndimage.label(k); s = ndimage.sum(k, lab, range(1, n + 1)); keep = np.isin(lab, 1 + np.nonzero(s >= 400)[0]); return keep
if __name__ == '__main__':
    T = float(sys.argv[5]) if len(sys.argv) > 5 else 45
    m = body_mask(sys.argv[1], sys.argv[2], tuple(map(int, sys.argv[3].split(','))), T)
    Image.fromarray((m * 255).astype(np.uint8)).save(sys.argv[4]); print(sys.argv[1], 'body px', int(m.sum()))
