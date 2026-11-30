#!/usr/bin/env python3
"""Found-weapon badge contrast (LR126): badge.py PIC x0 y0 x1 y1 [--inner F]
In the badge box: the badge disc colour = median RGB of the 35% lightest pixels inside the inner circle
(radius F x half the box, default 0.75, so the dark rim and the seal round it are left out); the silhouette
= median RGB of the 15% darkest pixels inside the same circle. Prints both and the WCAG contrast (limit 3:1)."""
import sys, json, numpy as np
from PIL import Image
a = sys.argv[1:]; x0, y0, x1, y1 = map(int, a[1:5]); F = float(a[a.index("--inner") + 1]) if "--inner" in a else 0.75
im = np.asarray(Image.open(a[0]).convert("RGB")).astype(float)[y0:y1, x0:x1]
h, w = im.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; r = F * min(w, h) / 2
m = ((xx - (w - 1) / 2) ** 2 + (yy - (h - 1) / 2) ** 2) <= r * r
px = im[m]
def lum(c):
    c = c / 255.0; c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
L = lum(px); o = np.argsort(L); n = len(L)
dark = np.median(px[o[:max(1, int(0.15 * n))]], axis=0); light = np.median(px[o[int(0.65 * n):]], axis=0)
l1, l2 = float(lum(light)), float(lum(dark)); cr = (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)
print(json.dumps({"badge_rgb": [int(v) for v in light], "silhouette_rgb": [int(v) for v in dark], "contrast": round(cr, 2), "pass_3to1": cr >= 3.0, "inner": F, "px": n}))
