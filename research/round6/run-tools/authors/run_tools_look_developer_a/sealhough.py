#!/usr/bin/env python3
"""Seal finder: OpenCV Hough circles on the blurred luma inside a region; prints the circle's bounding box (2r square).
usage: sealhough.py PIC x0 y0 x1 y1 rmin rmax [param2=30]"""
import sys, cv2, numpy as np
p = sys.argv[1]; x0, y0, x1, y1, rmin, rmax = map(int, sys.argv[2:8]); p2 = int(sys.argv[8]) if len(sys.argv) > 8 else 30
g = cv2.medianBlur(cv2.imread(p, 0)[y0:y1, x0:x1], 5)
c = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, dp=1, minDist=2 * rmin, param1=100, param2=p2, minRadius=rmin, maxRadius=rmax)
for x, y, r in sorted(np.round(c[0]).astype(int).tolist(), key=lambda t: (t[1], t[0])) if c is not None else []:
    print(x + x0 - r, y + y0 - r, x + x0 + r, y + y0 + r, "d", 2 * r, "centre", x + x0, y + y0)
