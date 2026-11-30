#!/usr/bin/env python3
"""Danger-colour mask of the DRAWN (Round 5) lane on a strip moment: R > 150, R - G > 55, R - B > 15, B > 50 (the drawn pink lanes,
their chevrons and rims), kept inside the box the lane runs in, closed by 2 px. Prints bbox (full px), length, width (rows with
at least 40% of the peak row count), the centre line y and the start x.
usage: python3 r6/code/PILOT_oldlane.py PIC x0,y0,x1,y1 [MASK_OUT.png]"""
import sys, numpy as np
from PIL import Image
A = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); x0, y0, x1, y1 = map(int, sys.argv[2].split(','))
r, g, b = A[..., 0], A[..., 1], A[..., 2]; m = (r > 150) & (r - g > 55) & (r - b > 15) & (b > 50)
k = np.zeros_like(m); k[y0:y1, x0:x1] = m[y0:y1, x0:x1]
ys, xs = np.nonzero(k); rows = k.sum(1); cols = k.sum(0)
ry = np.nonzero(rows >= 0.4 * rows.max())[0]; cx = np.nonzero(cols >= 0.4 * cols.max())[0]
print(f"{sys.argv[1]}: px {k.sum()} bbox x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}; core rows y {ry.min()}-{ry.max()} ({ry.max()-ry.min()+1} px), core cols x {cx.min()}-{cx.max()} ({cx.max()-cx.min()+1} px); centre y {(ry.min()+ry.max())/2:.1f}")
if len(sys.argv) > 3: Image.fromarray((k * 255).astype(np.uint8)).save(sys.argv[3])
