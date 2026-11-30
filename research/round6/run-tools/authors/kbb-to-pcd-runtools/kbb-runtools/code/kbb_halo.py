#!/usr/bin/env python3
"""knight_builder_b: halo outer width over the robe's widest row, from the alpha mask (alpha > 127).
The halo is every row above the first fully empty row below the top of the figure (the halo floats clear).
usage: python3 r6/code/kbb_halo.py CUTOUT"""
import sys
import numpy as np
from PIL import Image
a = np.array(Image.open(sys.argv[1]).convert('RGBA'))[..., 3] > 127
rows = a.any(1); y = np.nonzero(rows)[0][0]
while rows[y]: y += 1
hx = np.nonzero(a[:y].any(0))[0]; hw = hx.max() - hx.min() + 1
rw = max(np.nonzero(r)[0].max() - np.nonzero(r)[0].min() + 1 for r in a[y:] if r.any())
print(f"halo rows to {y}; halo width {hw}; robe widest row {rw}; ratio {hw/rw:.3f}")
