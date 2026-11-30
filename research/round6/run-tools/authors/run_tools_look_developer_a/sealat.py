#!/usr/bin/env python3
"""Measure one seal around a given centre: largest near-round dark (iron) or crimson blob whose box holds the centre.
usage: sealat.py PIC cx cy [r=90] [iron|crimson]"""
import sys, cv2, numpy as np
p = sys.argv[1]; cx, cy = int(sys.argv[2]), int(sys.argv[3]); r = int(sys.argv[4]) if len(sys.argv) > 4 else 90; kind = sys.argv[5] if len(sys.argv) > 5 else "iron"
I = cv2.imread(p); H, W = I.shape[:2]; x0, y0 = max(0, cx - r), max(0, cy - r); im = I[y0:min(H, cy + r), x0:min(W, cx + r)]
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); L = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
if kind == "crimson": m = (((hsv[..., 0] < 10) | (hsv[..., 0] > 170)) & (hsv[..., 1] > 120) & (hsv[..., 2] > 60))
else: m = (L < 85) | ((hsv[..., 1] > 60) & (L < 120) & (hsv[..., 0] > 8) & (hsv[..., 0] < 30))  # dark iron plus its warm bronze rim
m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m)
best = None
for i in range(1, n):
    x, y, w, h, a = st[i]
    if x <= cx - x0 <= x + w and y <= cy - y0 <= y + h and (best is None or a > best[4]): best = (x, y, w, h, a)
x, y, w, h, a = best; print(x + x0, y + y0, x + x0 + w, y + y0 + h, "w", w, "h", h)
