#!/usr/bin/env python3
"""EN105-2 by code: pad the drawn take and lay the LR202 elite rim round the caster's body only.
usage: python3 r6/code/EN105-2_rim.py IN.png OUT.png [MASK.png]
Body mask (author's pick): foreground opened with a disk of radius 6 px (drops the fine silver strands, which are thinner), parts
of 2% of the largest or more, less any part that starts above y 120 (only the hoop reaches up there), then grown back 6 px inside the foreground.
Scale s = foreground height / 130 px (1.35 L at 96.4 px/L). Rim, body outward: gold #D9A441 round(2 s) px, dark #1A1410
round(1 s) px, laid only on empty canvas. The strands and hoop get no rim so they stay silver at game size.
Pad: crop to the foreground, margin of rim + 4% of the long side. Marks only; no body pixel is changed."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, out = sys.argv[1:3]; mk = sys.argv[3] if len(sys.argv) > 3 else None
im = Image.open(src).convert('RGBA'); A = np.asarray(im); fg = A[..., 3] > 127
r = 6; yy, xx = np.mgrid[-r:r + 1, -r:r + 1]; disk = xx * xx + yy * yy <= r * r
core = ndimage.binary_opening(fg, structure=disk)
lab, n = ndimage.label(core); sz = ndimage.sum(core, lab, range(1, n + 1)); sl = ndimage.find_objects(lab)
keep = [i + 1 for i in range(n) if sz[i] >= 0.02 * sz.max() and sl[i][0].start > 120]
body = fg & ndimage.binary_dilation(np.isin(lab, keep), structure=disk)
ys, xs = np.nonzero(fg); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
sc = (y1 - y0) / 130.0; g, k = max(1, round(2 * sc)), max(1, round(1 * sc)); P = g + k + round(0.04 * max(x1 - x0, y1 - y0))
H, W = (y1 - y0) + 2 * P, (x1 - x0) + 2 * P
canvas = np.zeros((H, W, 4), np.uint8); canvas[P:P + y1 - y0, P:P + x1 - x0] = A[y0:y1, x0:x1]
Bm = np.zeros((H, W), bool); Bm[P:P + y1 - y0, P:P + x1 - x0] = body[y0:y1, x0:x1]
F = np.zeros((H, W), bool); F[P:P + y1 - y0, P:P + x1 - x0] = fg[y0:y1, x0:x1]
d = ndimage.distance_transform_edt(~Bm); empty = canvas[..., 3] < 128
gold = empty & (d > 0) & (d <= g); dark = empty & (d > g) & (d <= g + k)
rim = np.zeros_like(canvas); rim[gold, :3] = (0xD9, 0xA4, 0x41); rim[dark, :3] = (0x1A, 0x14, 0x10); rim[gold | dark, 3] = 255
o = Image.fromarray(rim); o.alpha_composite(Image.fromarray(canvas)); o.save(out)
if mk: m = np.zeros((H, W, 3), np.uint8); m[F] = 90; m[Bm] = 255; Image.fromarray(m).save(mk)
print(f'wrote {out} {W}x{H}; offset dx {P - x0}, dy {P - y0}; scale {sc:.2f}; gold {g} px, dark {k} px; pad {P}; body px {int(Bm.sum())} of {int(F.sum())}')
