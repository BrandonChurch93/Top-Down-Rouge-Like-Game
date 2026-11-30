#!/usr/bin/env python3
"""UI60-1 (follows UI25-3 m1): crop 794x1981 upright phone to y 0..1722 (794x1722, 0.4611)."""
import json, os
import numpy as np
from PIL import Image

W = "/home/user/workspace"
SRC = f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI25-3_m1 take 2 - Clean - 794x1981.webp"
DST = f"{W}/r6/gen/UI60-1_m1_c_t1.png"

im = Image.open(SRC).convert("RGB")
assert im.size == (794, 1981), im.size
crop = im.crop((0, 0, 794, 1722))
os.makedirs(os.path.dirname(DST), exist_ok=True)
crop.save(DST)

# Pixel-for-pixel check of rows 0..1722
a0 = np.array(im)[:1722]
a1 = np.array(Image.open(DST).convert("RGB"))
max_diff = int(np.abs(a0.astype(int) - a1.astype(int)).max())
ratio = crop.size[0] / crop.size[1]
print(json.dumps({
    "src": os.path.relpath(SRC, W),
    "dst": os.path.relpath(DST, W),
    "size": list(crop.size),
    "ratio": round(ratio, 4),
    "shape_pass": abs(ratio - 0.461) <= 0.005,
    "rows_0_1722_max_diff": max_diff,
    "pixel_exact_pass": max_diff == 0,
}, indent=2))
