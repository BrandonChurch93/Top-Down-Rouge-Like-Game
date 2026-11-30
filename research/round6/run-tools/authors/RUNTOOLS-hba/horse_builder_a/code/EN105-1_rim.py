#!/usr/bin/env python3
"""EN105-1 by code: pad the drawn take into a clean frame and lay the LR202 elite rim round the worm body only.
usage: python3 r6/code/EN105-1_rim.py IN.png OUT.png [--soil]
- The worm mask: foreground less the dark earth of the lowest 45% (same rule as r6/code/EN105-1_test.py), kept where it joins
  the worm's main parts; --soil switches that rule on (EN105-1); without it the whole foreground is the body (EN105-2).
- Scale s = foreground width / 130 px (1.35 L at 96.4 px/L); EN105-2 passes --long to use the long side instead.
- Rim, from the body outward: gold #D9A441 round(2 s) px, then dark #1A1410 round(1 s) px, laid only on empty canvas
  (never over the soil or over the body). Where the worm meets the soil there is no rim.
- Pad: the cut-out is cropped to its foreground and set on a clear canvas with a margin of rim + 4% of the long side.
Marks only, no body pixel changes (CONTRACT: code lays marks, never bodies)."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
args = sys.argv[1:]; soil_on = '--soil' in args; long_side = '--long' in args; args = [a for a in args if not a.startswith('--')]
src, out = args
im = Image.open(src).convert('RGBA'); A = np.asarray(im); fg = A[..., 3] > 127
ys, xs = np.nonzero(fg); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
if soil_on:
    hsv = np.asarray(im.convert('RGB').convert('HSV')).astype(float); h = hsv[..., 0] * 360 / 255; s = hsv[..., 1] / 255; v = hsv[..., 2] / 255
    low = np.zeros_like(fg); low[int(y1 - 1 - 0.45 * (y1 - 1 - y0)):] = True
    soil = fg & low & (((h < 45) & (v < 0.42) & (s > 0.25)) | (v < 0.22)); soil = ndimage.binary_opening(soil, iterations=2)
    core = ndimage.binary_opening(fg & ~soil, iterations=3)
    lab, n = ndimage.label(core); sz = ndimage.sum(core, lab, range(1, n + 1)); core = np.isin(lab, 1 + np.nonzero(sz >= 0.02 * sz.max())[0])
    worm = ndimage.binary_propagation(core, mask=fg & ~soil)
else:
    worm = fg.copy()
ref = max(x1 - x0, y1 - y0) if long_side else (x1 - x0); sc = ref / 130.0
g, k = max(1, round(2 * sc)), max(1, round(1 * sc))
P = g + k + round(0.04 * max(x1 - x0, y1 - y0))
H, W = (y1 - y0) + 2 * P, (x1 - x0) + 2 * P
canvas = np.zeros((H, W, 4), np.uint8); canvas[P:P + y1 - y0, P:P + x1 - x0] = A[y0:y1, x0:x1]
F = np.zeros((H, W), bool); F[P:P + y1 - y0, P:P + x1 - x0] = fg[y0:y1, x0:x1]
Wm = np.zeros((H, W), bool); Wm[P:P + y1 - y0, P:P + x1 - x0] = worm[y0:y1, x0:x1]
d = ndimage.distance_transform_edt(~Wm)
# empty canvas only: alpha below 128 (soft anti-aliased edge pixels of the body are covered as in veteran_cue.py's composite)
empty = canvas[..., 3] < 128
# the rim must not wrap round the soil: drop rim pixels nearer the soil than the worm
if soil_on:
    S = F & ~Wm; ds = ndimage.distance_transform_edt(~S); empty &= ~(ds < d)
gold = empty & (d > 0) & (d <= g); dark = empty & (d > g) & (d <= g + k)
rim = np.zeros_like(canvas); rim[gold, :3] = (0xD9, 0xA4, 0x41); rim[dark, :3] = (0x1A, 0x14, 0x10); rim[gold | dark, 3] = 255
o = Image.fromarray(rim); o.alpha_composite(Image.fromarray(canvas)); o.save(out)
print(f'wrote {out} {W}x{H}; scale {sc:.2f} full px per game px; gold {g} px, dark {k} px; pad {P}; gold px {int(gold.sum())}, dark px {int(dark.sum())}')
