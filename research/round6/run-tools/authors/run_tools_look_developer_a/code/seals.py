#!/usr/bin/env python3
"""Find the numbered route seals by colour (dark iron discs and crimson wax discs) inside a region.
usage: seals.py PIC x0 y0 x1 y1 [minpx]  -> prints boxes 'x0 y0 x1 y1 w h' of near-round blobs. Finder only; every box is checked on an overlay."""
import sys, cv2, numpy as np
p = sys.argv[1]; x0, y0, x1, y1 = map(int, sys.argv[2:6]); mn = int(sys.argv[6]) if len(sys.argv) > 6 else 40
im = cv2.imread(p)[y0:y1, x0:x1]; hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); L = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
red = (((hsv[..., 0] < 10) | (hsv[..., 0] > 170)) & (hsv[..., 1] > 120) & (hsv[..., 2] > 60)).astype(np.uint8)
dark = (L < 70).astype(np.uint8)
out = []
for nm, m in (("crimson", red), ("iron", dark)):
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if w >= mn and h >= mn and 0.75 < w / h < 1.33 and a > 0.55 * w * h: out.append((nm, x + x0, y + y0, x + x0 + w, y + y0 + h, w, h))
for o in sorted(out, key=lambda o: (o[2], o[1])): print(*o)
