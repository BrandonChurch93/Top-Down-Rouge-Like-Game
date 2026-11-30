#!/usr/bin/env python3
"""UI55-1 square master by code: the UI9-4 clean original inside r 490 px of (627, 627), unchanged, joined to the generated
corner paint-out (r6/gen/UI55-1_t1.png) outside it, with a soft seam from r 490 to r 540. Writes r6/gen/UI55-1_master_t1.png.
usage: python3 r6/code/UI55-1_master.py"""
import os, numpy as np
from PIL import Image
W = "/home/user/workspace"; out = f"{W}/r6/gen/UI55-1_master_t1.png"; assert not os.path.exists(out)
o = np.asarray(Image.open(f"{W}/r6/refs/UI9-4_clean.png").convert("RGB")).astype(float)
g = np.asarray(Image.open(f"{W}/r6/gen/UI55-1_t1.png").convert("RGB")).astype(float)
yy, xx = np.mgrid[:1254, :1254]; r = np.hypot(xx - 627, yy - 627)
t = np.clip((r - 490) / 50, 0, 1); t = t * t * (3 - 2 * t)
m = o * (1 - t[..., None]) + g * t[..., None]
Image.fromarray(np.round(m).clip(0, 255).astype(np.uint8), "RGB").save(out)
print(out)
