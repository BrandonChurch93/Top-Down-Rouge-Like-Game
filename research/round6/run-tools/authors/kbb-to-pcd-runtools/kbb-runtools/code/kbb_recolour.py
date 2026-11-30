#!/usr/bin/env python3
"""knight_builder_b: danger_check.py's own --recolour, run with a wider target so the quality-92 WebP
the clean folder keeps still measures outside the window (the plain --recolour lands pixels on the
window's edge, and WebP rounding pulls some back in).
usage (from game/): python3 ../r6/code/kbb_recolour.py CUTOUT OUT.png [--target 28]"""
import sys, importlib.util
import numpy as np
from PIL import Image
a = sys.argv[1:]; T = 28.0
if '--target' in a: i = a.index('--target'); T = float(a[i + 1]); del a[i:i + 2]
spec = importlib.util.spec_from_file_location('dc', 'research/round6/tools/danger_check.py')
dc = importlib.util.module_from_spec(spec); spec.loader.exec_module(dc)
dc.DE_TARGET = T
out = dc.recolour(dc.load(a[0]), [])
Image.fromarray(np.clip(np.round(out), 0, 255).astype(np.uint8), 'RGBA').save(a[1])
print('wrote', a[1], 'target dE', T)
