#!/usr/bin/env python3
"""AT93-1 m6 test D: the cleaver head sits below the Boar Raider's shoulder line.
Steel mask = pixels with saturation < 0.22 and value > 0.62 (bright, grey steel) in two boxes set by the author on the full-size picture:
the cleaver box (left of the body) and the shoulder box (the near pauldron). Shoulder line = top row of the pauldron steel;
cleaver head = top row of the blade steel. Pass if the blade's top row is below (greater y than) the shoulder line.
usage: python3 r6/code/AT93-1_test.py [picture]"""
import sys, numpy as np
from PIL import Image
p = sys.argv[1] if len(sys.argv) > 1 else "/home/user/workspace/r6/gen/AT93-1_m6_t1.png"
a = np.asarray(Image.open(p).convert("HSV")).astype(float) / 255
def steel(box):
    x0, y0, x1, y1 = box; s = a[y0:y1, x0:x1]
    m = (s[..., 1] < 0.22) & (s[..., 2] > 0.62)
    ys, xs = np.nonzero(m); return m.sum(), (ys.min() + y0 if len(ys) else None), (ys.max() + y0 if len(ys) else None)
BLADE = (400, 470, 520, 580); SHOULDER = (560, 320, 700, 430)
nb, bt, bb = steel(BLADE); ns, st, sb = steel(SHOULDER)
print(f"blade steel px {nb}, top row {bt}, bottom row {bb}; shoulder steel px {ns}, top row {st}")
print("PASS" if bt is not None and st is not None and bt > st else "FAIL", f"blade top {bt} vs shoulder line {st}: {bt - st} px below")
