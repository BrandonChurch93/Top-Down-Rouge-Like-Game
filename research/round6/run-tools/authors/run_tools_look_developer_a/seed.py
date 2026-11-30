#!/usr/bin/env python3
"""Box from a seed inside a framed button: seed.py PIC x y [dark=55] [run=4] [max=400] [x2 y2 ...].
From the seed walk out in 4 directions (5-px-wide band); the edge is the last pixel before `run` consecutive
pixels darker than `dark`, after the walk has passed at least one bright rim pixel (>dark+45). Prints x0 y0 x1 y1."""
import sys, numpy as np
from PIL import Image
a = sys.argv[1:]
g = np.asarray(Image.open(a[0]).convert("L")).astype(float); H, W = g.shape
pts = []
dark, run, mx, FR = 55, 4, 400, 0.2
rest = [x for x in a[1:] if "=" in x]
for r in rest:
    k, v = r.split("="); v = int(v)
    if k == "dark": dark = v
    if k == "run": run = v
    if k == "max": mx = v
    if k == "fr": FR = v / 100
nums = [int(x) for x in a[1:] if "=" not in x]
def walk(x, y, dx, dy):
    seen = False; cnt = 0; last = None; i = 0
    while True:
        i += 1; xx, yy = x + dx * i, y + dy * i
        if not (0 <= xx < W and 0 <= yy < H) or i > mx: return (xx - dx, yy - dy)
        if dx: v = g[max(0, yy - 2):yy + 3, xx].mean()
        else: v = g[yy, max(0, xx - 2):xx + 3].mean()
        if v > dark + 45: seen = True
        if seen and v < dark:
            cnt += 1
            if cnt >= run: return (xx - dx * run, yy - dy * run)
        else: cnt = 0
for j in range(0, len(nums), 2):
    x, y = nums[j], nums[j + 1]
    y0 = walk(x, y, 0, -1)[1]; y1 = walk(x, y, 0, 1)[1]; yr = int(y0 + FR * (y1 - y0))
    x0 = walk(x, yr, -1, 0)[0]; x1 = walk(x, yr, 1, 0)[0]
    print(x0, y0, x1, y1, " w", x1 - x0 + 1, "h", y1 - y0 + 1)
