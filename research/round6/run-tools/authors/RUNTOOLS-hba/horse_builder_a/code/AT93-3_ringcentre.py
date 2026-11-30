#!/usr/bin/env python3
"""AT93-3: centre of the harmless broken root ring on AT1-3 m5 (Round 5 clean original), the place the FX15-1 mark is laid in m5-m8.
Ring mask: amber root fibre (HSV hue 20-50 deg, S > 0.35, V > 0.30) inside the box x 740-1340, y 320-700 (clear of the Thrall,
whose claw ends at about x 740 on m5); opened 1, parts of 60 px or more. Centre = the centre of the mask's bounding box and the
centroid; size = bbox width and height (the ring is squashed by the floor's view).
usage: python3 r6/code/AT93-3_ringcentre.py PIC"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
a = np.asarray(Image.open(sys.argv[1]).convert('RGB').convert('HSV')).astype(float); h = a[..., 0] * 360 / 255; s = a[..., 1] / 255; v = a[..., 2] / 255
m = (h > 20) & (h < 50) & (s > 0.35) & (v > 0.30); k = np.zeros_like(m); k[320:700, 740:1340] = m[320:700, 740:1340]
k = ndimage.binary_opening(k, iterations=1); lab, n = ndimage.label(k); sz = ndimage.sum(k, lab, range(1, n + 1)); k = np.isin(lab, 1 + np.nonzero(sz >= 60)[0])
ys, xs = np.nonzero(k)
print(f"{sys.argv[1]}: ring px {k.sum()}, bbox x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()} (w {xs.max()-xs.min()+1}, h {ys.max()-ys.min()+1}); bbox centre ({(xs.min()+xs.max())/2:.1f}, {(ys.min()+ys.max())/2:.1f}); centroid ({xs.mean():.1f}, {ys.mean():.1f})")
