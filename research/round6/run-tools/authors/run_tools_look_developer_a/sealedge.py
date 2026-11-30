#!/usr/bin/env python3
"""Seal box on bright fog by scanning inward from outside along the centre row and column (3-row band median) until 3 dark px (L < thr).
usage: sealedge.py PIC cx cy [R=80] [thr=100]  -> x0 y0 x1 y1 w h. A dark drop shadow under a seal can add to the bottom; checked on the overlay."""
import sys, cv2, numpy as np
p = sys.argv[1]; cx, cy = int(sys.argv[2]), int(sys.argv[3]); R = int(sys.argv[4]) if len(sys.argv) > 4 else 80; thr = int(sys.argv[5]) if len(sys.argv) > 5 else 100
I = cv2.imread(p, 0).astype(float); H, W = I.shape
row = np.median(I[cy - 1:cy + 2, :], axis=0); col = np.median(I[:, cx - 1:cx + 2], axis=1)
def inward(a, c, d):
    pos = c + d * R
    while (pos - c) * d > 0:
        if all(0 <= pos - d * k < len(a) and a[pos - d * k] < thr for k in range(3)): return pos
        pos -= d
    return c
x0, x1, y0, y1 = inward(row, cx, -1), inward(row, cx, 1), inward(col, cy, -1), inward(col, cy, 1)
print(x0, y0, x1, y1, "w", x1 - x0, "h", y1 - y0)
