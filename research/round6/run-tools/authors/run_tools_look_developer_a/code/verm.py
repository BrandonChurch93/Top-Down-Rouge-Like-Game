#!/usr/bin/env python3
"""DELETE SAVE fill test: verm.py PIC fx0 fy0 fx1 fy1 lx0 ly0 lx1 ly1 (--seal R,G,B | --sealbox x0 y0 x1 y1) [--light]
fill = median RGB of the fill box (a strip of the button with no letters); label = median RGB of the 12% darkest
(or lightest with --light) pixels of the label box; seal = given RGB or the median of the seal box's red pixels.
Prints fill, seal, CIE76 dE (sRGB D65 -> Lab) and the WCAG contrast of label against fill."""
import sys, json, numpy as np
from PIL import Image
a = sys.argv[1:]
im = np.asarray(Image.open(a[0]).convert("RGB")).astype(float)
f = list(map(int, a[1:5])); l = list(map(int, a[5:9]))
def lab(c):
    c = np.array(c) / 255; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]); xyz = M @ c / np.array([0.95047, 1.0, 1.08883])
    t = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.array([116 * t[1] - 16, 500 * (t[0] - t[1]), 200 * (t[1] - t[2])])
def rl(c):
    c = np.array(c) / 255; c = np.where(c > 0.03928, ((c + 0.055) / 1.055) ** 2.4, c / 12.92); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
fill = np.median(im[f[1]:f[3], f[0]:f[2]].reshape(-1, 3), axis=0)
L = im[l[1]:l[3], l[0]:l[2]].reshape(-1, 3); lum = L @ [0.299, 0.587, 0.114]; n = max(1, int(len(L) * 0.12))
lab_px = L[np.argsort(lum)[-n:]] if "--light" in a else L[np.argsort(lum)[:n]]; label = np.median(lab_px, axis=0)
if "--seal" in a: seal = np.array(list(map(float, a[a.index("--seal") + 1].split(","))))
else:
    s = list(map(int, a[a.index("--sealbox") + 1:a.index("--sealbox") + 5])); S = im[s[1]:s[3], s[0]:s[2]].reshape(-1, 3)
    red = S[(S[:, 0] > S[:, 1] * 1.8) & (S[:, 0] > 60)]; seal = np.median(red, axis=0)
dE = float(np.linalg.norm(lab(fill) - lab(seal))); L1, L2 = sorted([rl(fill), rl(label)]); cr = float((L2 + 0.05) / (L1 + 0.05))
print(json.dumps({"fill_rgb": [int(round(x)) for x in fill], "seal_rgb": [int(round(x)) for x in seal], "dE76": round(dE, 1), "dE_pass": bool(dE >= 28),
                  "label_rgb": [int(round(x)) for x in label], "contrast": round(cr, 2), "contrast_pass": bool(cr >= 4.5)}))
