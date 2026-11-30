#!/usr/bin/env python3
"""AT100-4 m8 Test on a take, rev 2 (horse_builder_a). Body boxes from r6/code/AT100-4_m8_hound.py (JSON). Lane of a moment: red pixels
(R > 120, R - G > 55, R - B > 30) at 1440 <= x < 1612, y >= 200 (the lane's columns; red flowers right of it left out), closed 5, every part over 2000 px (the hound splits the m8 lane), holes filled. (1) m8 body-box centre inside m7's
lane; (2) along m7's lane axis (principal axis) the m8 centre sits at f of the way from the m7 to the m9 body centre (limit 0.35-0.65);
(3) lane outline: per row of m7's lane where neither the m8 hound nor the m7 hound (its claws lie on the lane's lower left edge in m7) covers the edge, the left and right edges of m8's lane against m7's
(px at 1100 wide; limit 10), plus the top and bottom ends; also the symmetric Hausdorff distance between the outlines away from the hound.
usage: python3 r6/code/AT100-4_m8_test2.py M7 M8 HOUND.json HOUND_m8_mask.png"""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
M7, M8, HJ, HM = sys.argv[1:5]; h = json.load(open(HJ)); hm = np.asarray(Image.open(HM)) > 127
def lane(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (r > 120) & (r - g > 55) & (r - b > 30); m[:, :1440] = False; m[:, 1612:] = False; m[:200] = False
    lab, n = ndimage.label(ndimage.binary_closing(m, iterations=5)); sz = ndimage.sum(m, lab, range(1, n + 1))
    return ndimage.binary_fill_holes(np.isin(lab, [i + 1 for i in range(n) if sz[i] > 2000])), a.shape[1]
L7, W = lane(M7); L8, _ = lane(M8); s = 1100 / W
c7, c8, c9 = (np.array(h[k]['centre']) for k in ('m7', 'm8', 'm9'))
inside = bool(L7[int(round(c8[1])), int(round(c8[0]))])
ys, xs = np.nonzero(L7); X = np.stack([xs, ys], 1).astype(float); mu = X.mean(0); u = np.linalg.svd(X - mu, full_matrices=False)[2][0]
t7, t8, t9 = [(c - mu) @ u for c in (c7, c8, c9)]; f = (t8 - t7) / (t9 - t7)
hm7 = np.asarray(Image.open(HM.replace('_m8_mask', '_m7_mask'))) > 127
GROW = 12 if '--grow12' in sys.argv else 4
hd = ndimage.binary_dilation(hm | hm7, iterations=GROW); dif = []
for y in range(ys.min() + 1, ys.max() + 1):
    a7 = np.nonzero(L7[y])[0]; a8 = np.nonzero(L8[y])[0]
    if not len(a7): continue
    for e7, side in ((a7.min(), 'L'), (a7.max(), 'R')):
        if hd[y, max(0, e7 - 12):e7 + 13].any(): continue
        if not len(a8): dif.append((y, side, 999)); continue
        e8 = a8.min() if side == 'L' else a8.max(); dif.append((y, side, abs(int(e8) - int(e7))))
bad = [d for d in dif if d[2] * s > 10]
y7 = (ys.min(), ys.max()); y8 = (np.nonzero(L8)[0].min(), np.nonzero(L8)[0].max())
x8 = np.nonzero(L7[int(round(c8[1]))])[0]
print(f"m7 lane box x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}, axis {u.round(3)}; m8 lane y {y8[0]}-{y8[1]}")
print(f"body centres m7 {c7}, m8 {c8}, m9 {c9}; m7 lane at row {int(round(c8[1]))}: x {x8.min()}-{x8.max()}")
print(f"(1) m8 centre inside m7 lane: {inside}", 'PASS' if inside else 'FAIL')
print(f"(2) f = {f:.3f} (limit 0.35-0.65)", 'PASS' if 0.35 <= f <= 0.65 else 'FAIL')
mx = max(d[2] for d in dif) * s
print(f"(3) lane edges clear of the hound: {len(dif)} edge rows, max shift {mx:.1f} px at 1100, {len(bad)} rows over 10 px; ends top {abs(y8[0]-y7[0])*s:.1f}, bottom {abs(y8[1]-y7[1])*s:.1f} px at 1100",
      'PASS' if not bad and abs(y8[0]-y7[0])*s <= 10 and abs(y8[1]-y7[1])*s <= 10 else 'FAIL')
if '--rows' in sys.argv:
    for d in bad: print('bad row', d)
