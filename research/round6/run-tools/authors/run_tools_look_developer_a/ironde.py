#!/usr/bin/env python3
"""Lock plate interior against UI17-1 dark iron, CIE76 dE (UI70 entries).
usage: ironde.py PIC x0 y0 x1 y1 [--ref REFPIC rx0 ry0 rx1 ry1]
Plate colour = median RGB of the darker 60% of pixels inside the plate box (so the cream letters and gold rim are left out);
reference = median RGB of a box on UI17-1's dark-iron panel (default: r6/refs/UI17-1.png 70 560 170 640, the left panel's margin beside Armoury)."""
import sys, json, numpy as np
from PIL import Image
def rgb2lab(x):
    # sRGB (0..1) -> CIE Lab, D65; same formulas as skimage.color.rgb2lab
    x = np.asarray(x, float)
    x = np.where(x > 0.04045, ((x + 0.055) / 1.055) ** 2.4, x / 12.92)
    M = np.array([[0.412453, 0.357580, 0.180423], [0.212671, 0.715160, 0.072169], [0.019334, 0.119193, 0.950227]])
    xyz = x @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
a = sys.argv[1:]
def med(p, b, dark=0.6):
    im = np.asarray(Image.open(p).convert("RGB")).astype(float)[b[1]:b[3], b[0]:b[2]].reshape(-1, 3)
    L = im @ [0.2126, 0.7152, 0.0722]; o = np.argsort(L); return np.median(im[o[:int(dark * len(o))]], axis=0)
pb = list(map(int, a[1:5]))
if "--ref" in a: i = a.index("--ref"); rp, rb = a[i + 1], list(map(int, a[i + 2:i + 6]))
else: rp, rb = "/home/user/workspace/r6/refs/UI17-1.png", [70, 560, 170, 640]
c1, c2 = med(a[0], pb), med(rp, rb, 1.0)
l1, l2 = rgb2lab(np.array([[c1 / 255]]))[0, 0], rgb2lab(np.array([[c2 / 255]]))[0, 0]
dE = float(np.sqrt(((l1 - l2) ** 2).sum()))
print(json.dumps({"plate_rgb": [int(v) for v in c1], "ref_rgb": [int(v) for v in c2], "ref": f"{rp} {rb}", "dE76": round(dE, 1), "pass_15": dE <= 15}))
