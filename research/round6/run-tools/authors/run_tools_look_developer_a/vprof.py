#!/usr/bin/env python3
"""Print bright-edge rows (or columns) along a line: vprof.py PIC x y0 y1 [--h y x0 x1]. Rows whose luminance (mean over 5 px) exceeds the 80th pct are grouped into runs."""
import sys, numpy as np
from PIL import Image
g = np.asarray(Image.open(sys.argv[1]).convert("L")).astype(float)
if sys.argv[2] == "--h":
    y, a, b = map(int, sys.argv[3:6]); p = g[y - 2:y + 3, a:b].mean(axis=0); off = a
else:
    x, a, b = map(int, sys.argv[2:5]); p = g[a:b, x - 2:x + 3].mean(axis=1); off = a
t = max(np.percentile(p, 75), 120); runs = []; s = None
for i, v in enumerate(p):
    if v > t and s is None: s = i
    if v <= t and s is not None: runs.append((s + off, i - 1 + off, int(p[s:i].max()))); s = None
if s is not None: runs.append((s + off, len(p) - 1 + off, int(p[s:].max())))
print("thr", int(t), runs)
