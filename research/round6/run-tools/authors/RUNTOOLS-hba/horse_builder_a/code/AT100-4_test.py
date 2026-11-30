#!/usr/bin/env python3
"""AT100-4 m8 test (the entry's Test, by code).
Hound masks: a pixel is the hound of moment X if X differs from BOTH other moments by more than 40 on the channel mean (m7 take 2,
the new m8, m9 have the hound in three places on one floor), opened 3 and closed 6, largest part. Body box = that part's bounding box.
Lane: the danger-pink pixels (CIELAB dE76 < 30 of #CD2449 or #E63962, or R > 170, G < 120, B > 90) of m7 take 2 and of m8, closed 4,
largest part; its outline = the mask's boundary. Checks: (1) m8 body-box centre inside m7's lane mask; (2) along the lane axis
(principal axis of m7's lane), the m8 centre sits within 15% of the halfway point between the m7 and m9 body centres (as a share of
that m7 to m9 distance); (3) the m8 lane outline lies within 10 px of m7's (at 1100 px width): the larger of the two directed
Hausdorff distances between outlines.
usage: python3 r6/code/AT100-4_test.py M7 M8 M9 [OVERLAY.png]"""
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
P = [np.asarray(Image.open(p).convert('RGB')).astype(float) for p in sys.argv[1:4]]
H, W = P[0].shape[:2]; s = 1100 / W
def hound(i):
    o = [j for j in range(3) if j != i]; m = (np.abs(P[i] - P[o[0]]).mean(-1) > 40) & (np.abs(P[i] - P[o[1]]).mean(-1) > 40)
    m = ndimage.binary_closing(ndimage.binary_opening(m, iterations=3), iterations=6); lab, n = ndimage.label(m)
    k = 1 + np.argmax(ndimage.sum(m, lab, range(1, n + 1))); m = lab == k; ys, xs = np.nonzero(m)
    return m, (xs.min(), ys.min(), xs.max(), ys.max()), np.array([(xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2])
def lane(A):
    r, g, b = A[..., 0], A[..., 1], A[..., 2]; m = (r > 170) & (g < 120) & (b > 90) & (r - g > 80)
    m = ndimage.binary_closing(m, iterations=4); lab, n = ndimage.label(m); k = 1 + np.argmax(ndimage.sum(m, lab, range(1, n + 1))); return ndimage.binary_fill_holes(lab == k)
h = [hound(i) for i in range(3)]; L7, L8 = lane(P[0]), lane(P[1])
c7, c8, c9 = h[0][2], h[1][2], h[2][2]
inside = bool(L7[int(round(c8[1])), int(round(c8[0]))])
ys, xs = np.nonzero(L7); X = np.stack([xs, ys], 1).astype(float); mu = X.mean(0); u = np.linalg.svd(X - mu, full_matrices=False)[2][0]
t7, t8, t9 = [(c - mu) @ u for c in (c7, c8, c9)]; f = (t8 - t7) / (t9 - t7)
def edge(m): return np.stack(np.nonzero(m & ~ndimage.binary_erosion(m)), 1)
from scipy.spatial import cKDTree
e7, e8 = edge(L7), edge(L8); hd = max(cKDTree(e7).query(e8)[0].max(), cKDTree(e8).query(e7)[0].max())
print(f"body boxes m7 {h[0][1]}, m8 {h[1][1]}, m9 {h[2][1]}; centres m7 {c7.round()}, m8 {c8.round()}, m9 {c9.round()}")
print(f"lane m7 box x {xs.min()}-{xs.max()}, y {ys.min()}-{ys.max()}; axis {u.round(3)}")
print(f"(1) m8 centre inside m7 lane: {inside}", 'PASS' if inside else 'FAIL')
print(f"(2) along the lane m8 sits at {f:.2f} of the way from m7 to m9 (halfway 0.50, limit 0.35 to 0.65)", 'PASS' if 0.35 <= f <= 0.65 else 'FAIL')
print(f"(3) lane outline m8 vs m7: {hd:.1f} px full size, {hd * s:.1f} px at 1100 (limit 10)", 'PASS' if hd * s <= 10 else 'FAIL')
if len(sys.argv) > 4:
    o = Image.fromarray(P[1].astype(np.uint8)); d = ImageDraw.Draw(o)
    for (m, b, c), col in zip(h, ((0, 255, 255), (255, 255, 0), (0, 255, 0))): d.rectangle(b, outline=col, width=3); d.ellipse((c[0] - 8, c[1] - 8, c[0] + 8, c[1] + 8), fill=col)
    for y, x in e7[::3]: d.point((x, y), fill=(255, 255, 255))
    o.resize((W // 2, H // 2)).save(sys.argv[4])
