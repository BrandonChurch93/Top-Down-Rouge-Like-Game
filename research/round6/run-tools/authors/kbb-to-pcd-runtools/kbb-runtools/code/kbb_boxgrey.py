#!/usr/bin/env python3
"""knight_builder_b: mean grey (body_value.py's scale: (0.2126 R + 0.7152 G + 0.0722 B) / 255) of the body
pixels (alpha > 127) inside boxes of a cut-out. usage: python3 r6/code/kbb_boxgrey.py CUTOUT "x0,y0,x1,y1;..." """
import sys
import numpy as np
from PIL import Image
a = np.array(Image.open(sys.argv[1]).convert('RGBA')).astype(float)
m = np.zeros(a.shape[:2], bool)
for b in sys.argv[2].split(';'):
    x0, y0, x1, y1 = map(int, b.split(',')); m[y0:y1, x0:x1] = True
m &= a[..., 3] > 127
g = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]) / 255
print(f"box grey {g[m].mean():.3f} over {m.sum()} body px")
