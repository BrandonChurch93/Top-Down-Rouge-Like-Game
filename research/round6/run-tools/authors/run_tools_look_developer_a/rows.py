#!/usr/bin/env python3
"""Text-line bands: rows.py PIC x0 x1 y0 y1 [thr] [--dark]. Rows with >=3 px brighter than thr (or darker with --dark) in the x span, grouped into runs."""
import sys, numpy as np
from PIL import Image
a = sys.argv; g = np.asarray(Image.open(a[1]).convert("L")).astype(float)
x0, x1, y0, y1 = map(int, a[2:6]); thr = int(a[6]) if len(a) > 6 and a[6].isdigit() else 215
sub = g[y0:y1, x0:x1]; m = (sub < 60) if "--dark" in a else (sub > thr)
c = m.sum(axis=1); runs = []; s = None
for i, v in enumerate(c):
    if v >= 3 and s is None: s = i
    if v < 3 and s is not None: runs.append((s + y0, i - 1 + y0)); s = None
if s is not None: runs.append((s + y0, y1 - 1))
for r in runs:
    cols = np.nonzero(m[r[0] - y0:r[1] - y0 + 1].any(axis=0))[0]
    print(r, "h", r[1] - r[0] + 1, "x", cols.min() + x0, cols.max() + x0)
