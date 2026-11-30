#!/usr/bin/env python3
"""knight_builder_b: halo width against the robe, and outline IoU at one height (alpha > 127).
usage: python3 r6/code/kbb_halo2.py CUTOUT [OTHER ...] [--h 178]
Halo: rows from the top of the figure down to the first row whose extent is under 0.25 of the
widest row met so far (the post or gap between the halo and the helm). Robe: the widest row below that.
IoU: each figure cropped to its alpha box, scaled to height H (178 = 1.85 L at 96.4 px per L, upright
phone), set bottom-centre on one anchor, intersection over union of the two masks."""
import sys
import numpy as np
from PIL import Image
a = sys.argv[1:]; H = 178
if '--h' in a: i = a.index('--h'); H = int(a[i + 1]); del a[i:i + 2]
def m(p):
    im = Image.open(p).convert('RGBA'); return np.array(im)[..., 3] > 127
def ext(r):
    x = np.nonzero(r)[0]; return 0 if len(x) == 0 else x.max() - x.min() + 1
A = m(a[0]); ys = np.nonzero(A.any(1))[0]; y0 = ys[0]; best = 0; y = y0
while y <= ys[-1]:
    e = ext(A[y]); best = max(best, e)
    if best > 0 and e < 0.25 * best: break
    y += 1
hx = np.nonzero(A[y0:y].any(0))[0]; hw = hx.max() - hx.min() + 1
rw = max(ext(r) for r in A[y:])
print(f"halo rows {y0}-{y}; halo outer width {hw}; robe widest row {rw}; ratio {hw/rw:.3f} (needs >= 1.1)")
def sc(M):
    yy, xx = np.nonzero(M); M = M[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
    w = max(1, round(M.shape[1] * H / M.shape[0]))
    return np.array(Image.fromarray(M.astype(np.uint8) * 255).resize((w, H), Image.LANCZOS)) > 127
SA = sc(A)
for p in a[1:]:
    SB = sc(m(p)); W = max(SA.shape[1], SB.shape[1]) + 4
    ca = np.zeros((H, W), bool); cb = np.zeros((H, W), bool)
    ox = (W - SA.shape[1]) // 2; ca[:, ox:ox + SA.shape[1]] = SA
    ox = (W - SB.shape[1]) // 2; cb[:, ox:ox + SB.shape[1]] = SB
    print(f"IoU at height {H} px, bottom-centre: {(ca & cb).sum() / (ca | cb).sum():.3f}  vs {p}")
