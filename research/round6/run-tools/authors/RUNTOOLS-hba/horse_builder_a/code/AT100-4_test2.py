#!/usr/bin/env python3
"""AT100-4 m8 test, rev 2 (the entry's Test, by code). Written for take 2 because rev 1's masks fail on this strip: its lane colour rule
caught only the lane's bright rim near the bottom (lane box y 506-642 of a lane that runs about y 215-640), and its three-way hound mask
kept only part of the m8 hound. Rev 2:
- Lane (m7 and m8): pixels with R > 120, R - G > 55, R - B > 30 (the lane's red fill and pink rim) inside the right-hand area x >= 1380,
  closed 5, largest part, holes filled. Its outline is the mask's boundary.
- m8 hound: pixels inside x 1380-1672, y 150-760 where m8 differs from m7 by more than 30 on the channel mean AND the pixel is not red
  (not R - G > 55 and R - B > 30), opened 2, closed 6, largest part. Its body box is that part's bounding box.
- m7 and m9 hounds: the same rule over the whole frame, each against the other moment with the hound elsewhere (m7 against m9,
  m9 against m7), minus red, largest part; m7 also minus nothing else (the lane is in both m7 and m9? no: m9 has no lane, so red is removed).
Checks: (1) m8 body-box centre inside m7's lane mask; (2) along the lane axis (principal axis of m7's lane mask), the m8 centre sits within
15% of halfway between the m7 and m9 body centres (f in 0.35-0.65); (3) m8 lane outline within 10 px of m7's at 1100 px width
(symmetric Hausdorff distance between the outlines), also given as the share of outline rows of m7 beyond 10 px.
usage: python3 r6/code/AT100-4_test2.py M7 M8 M9 [OVERLAY.png]"""
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.spatial import cKDTree
P = [np.asarray(Image.open(p).convert('RGB')).astype(float) for p in sys.argv[1:4]]
H, W = P[0].shape[:2]; s = 1100 / W
def red(A): r, g, b = A[..., 0], A[..., 1], A[..., 2]; return (r > 120) & (r - g > 55) & (r - b > 30)
def big(m):
    lab, n = ndimage.label(m); k = 1 + np.argmax(ndimage.sum(m, lab, range(1, n + 1))); return lab == k
def lane(A):
    m = red(A); m[:, :1380] = False; return ndimage.binary_fill_holes(big(ndimage.binary_closing(m, iterations=5)))
def hound(A, B, box=None):
    m = (np.abs(A - B).mean(-1) > 30) & ~red(A)
    if box: x0, y0, x1, y1 = box; z = np.zeros_like(m); z[y0:y1, x0:x1] = True; m &= z
    m = big(ndimage.binary_closing(ndimage.binary_opening(m, iterations=2), iterations=6)); ys, xs = np.nonzero(m)
    return m, (xs.min(), ys.min(), xs.max(), ys.max()), np.array([(xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2])
h8 = hound(P[1], P[0], (1380, 150, W, 760)); h7 = hound(P[0], P[2], (0, 300, 1460, H)); h9 = hound(P[2], P[0], (900, 0, 1460, 420))
L7, L8 = lane(P[0]), lane(P[1]); c7, c8, c9 = h7[2], h8[2], h9[2]
inside = bool(L7[int(round(c8[1])), int(round(c8[0]))])
ys, xs = np.nonzero(L7); X = np.stack([xs, ys], 1).astype(float); mu = X.mean(0); u = np.linalg.svd(X - mu, full_matrices=False)[2][0]
t7, t8, t9 = [(c - mu) @ u for c in (c7, c8, c9)]; f = (t8 - t7) / (t9 - t7)
def edge(m): return np.stack(np.nonzero(m & ~ndimage.binary_erosion(m)), 1)
e7, e8 = edge(L7), edge(L8); d78 = cKDTree(e8).query(e7)[0]; d87 = cKDTree(e7).query(e8)[0]; hd = max(d78.max(), d87.max())
# outline rows of m7 whose left or right edge moved more than 10 px (at 1100) in m8, rows not covered by the m8 hound
rows = [y for y in range(ys.min(), ys.max() + 1) if L7[y].any() and L8[y].any() and not h8[0][y].any()]
bad = [y for y in rows if max(abs(np.nonzero(L7[y])[0].min() - np.nonzero(L8[y])[0].min()), abs(np.nonzero(L7[y])[0].max() - np.nonzero(L8[y])[0].max())) * s > 10]
print(f"body boxes m7 {tuple(map(int, h7[1]))}, m8 {tuple(map(int, h8[1]))}, m9 {tuple(map(int, h9[1]))}; centres m7 {c7}, m8 {c8}, m9 {c9}")
x8 = np.nonzero(L7[int(round(c8[1]))])[0]
print(f"lane m7 box x {xs.min()}-{xs.max()}, y {ys.min()}-{ys.max()}; axis {u.round(3)}; m7 lane at the m8 centre row: x {x8.min()}-{x8.max()}")
print(f"(1) m8 centre inside m7 lane: {inside}", 'PASS' if inside else 'FAIL')
print(f"(2) along the lane m8 sits at {f:.2f} of the way from m7 to m9 (limit 0.35 to 0.65)", 'PASS' if 0.35 <= f <= 0.65 else 'FAIL')
print(f"(3) lane outline m8 vs m7: Hausdorff {hd:.1f} px full, {hd * s:.1f} px at 1100 (limit 10)", 'PASS' if hd * s <= 10 else 'FAIL',
      f"; rows clear of the m8 hound with an edge moved > 10 px at 1100: {len(bad)}/{len(rows)}")
if len(sys.argv) > 4:
    o = Image.fromarray(P[1].astype(np.uint8)); d = ImageDraw.Draw(o)
    for (m, b, c), col in zip((h7, h8, h9), ((0, 255, 255), (255, 255, 0), (0, 255, 0))): d.rectangle(b, outline=col, width=3); d.ellipse((c[0] - 8, c[1] - 8, c[0] + 8, c[1] + 8), fill=col)
    for y, x in e7[::2]: d.point((x, y), fill=(255, 255, 255))
    for y, x in e8[::2]: d.point((x, y), fill=(0, 0, 255))
    o.save(sys.argv[4])
