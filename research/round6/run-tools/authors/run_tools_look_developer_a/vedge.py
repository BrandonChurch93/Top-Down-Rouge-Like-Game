#!/usr/bin/env python3
"""Outer edges of a framed button along one column (or row with --h):
vedge.py PIC x a b [T] [--h]  -> in the window a..b (exclusive end) the first and last px whose 5-px mean is above T
(default: 18 above the darker of the window's two end samples). Prints first, last+1 (exclusive end) and the length."""
import sys, numpy as np
from PIL import Image
a = [s for s in sys.argv[1:] if s != "--h"]; hz = "--h" in sys.argv
g = np.asarray(Image.open(a[0]).convert("L")).astype(float)
x, lo, hi = map(int, a[1:4])
p = g[x - 2:x + 3, lo:hi].mean(axis=0) if hz else g[lo:hi, x - 2:x + 3].mean(axis=1)
T = float(a[4]) if len(a) > 4 else min(p[:3].mean(), p[-3:].mean()) + 18
idx = np.nonzero(p > T)[0]
print(lo + idx[0], lo + idx[-1] + 1, "len", idx[-1] - idx[0] + 1, "T", round(T, 1))
