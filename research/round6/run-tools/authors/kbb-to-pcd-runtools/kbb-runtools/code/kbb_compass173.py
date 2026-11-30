"""knight_builder_b, Round 6: px per L and squash for AT83-1's camera (AT173-1 m2a, registered to AT83-1 m1), from the floor's Dawn
Compass (LA8 card: gold circle of radius 3.5 L round the ring's centre). Its six stars on the inner gold circle (W, E and the four
between) are found as bright-gold blob centroids near author-marked guesses; an axis-aligned ellipse is fitted through them.
usage: python3 r6/code/kbb_compass173.py IMG"""
import sys, json, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float)
G = {"W": (435, 472), "E": (1235, 472), "NW": (580, 322), "NE": (1088, 322), "SW": (568, 625), "SE": (1100, 625)}
gold = (a[..., 0] > 225) & (a[..., 1] > 190) & (a[..., 2] > 110) & (a[..., 0] - a[..., 2] > 60)
P = {}
for k, (x, y) in G.items():
    w = gold[y - 30:y + 31, x - 30:x + 31]; ys, xs = np.nonzero(w); P[k] = (x - 30 + xs.mean(), y - 30 + ys.mean(), int(w.sum()))
X = np.array([[p[0], p[1]] for p in P.values()])
# ellipse x^2 A + y^2 B + x C + y D = 1 (axis-aligned)
M = np.c_[X[:, 0] ** 2, X[:, 1] ** 2, X[:, 0], X[:, 1]]; A, B, C, D = np.linalg.lstsq(M, np.ones(len(X)), rcond=None)[0]
cx, cy = -C / (2 * A), -D / (2 * B); k = 1 + A * cx * cx + B * cy * cy; rx, ry = np.sqrt(k / A), np.sqrt(k / B)
res = [float(((p[0] - cx) / rx) ** 2 + ((p[1] - cy) / ry) ** 2 - 1) for p in X]
out = dict(stars={k: [round(v[0], 1), round(v[1], 1), v[2]] for k, v in P.items()}, centre=[round(cx, 1), round(cy, 1)], rx=round(rx, 1), ry=round(ry, 1),
           ppl=round(rx / 3.5, 2), squash=round(ry / rx, 3), residuals=[round(r, 4) for r in res],
           how="Dawn Compass radius 3.5 L (game-plan/boss-cards/LA8-dawnreach-terrace.md, The arena floor); px per L = horizontal radius / 3.5; squash = vertical / horizontal radius")
print(json.dumps(out))
