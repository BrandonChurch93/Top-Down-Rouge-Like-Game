"""knight_builder_b, Round 6: AT151-2 (follows AT61-2 m2, Iron Thurible, card A2) camera from the Round 5 AT61-2 m1/m2 cleans.
The painted old fan (card: 120 deg, radius 3.0 L) is found by the pink mask; its two straight edges are fitted by line on the
mask boundary; apex = their crossing.  Ground model as ground6: x / ppl, y / (ppl * squash) after a heading rotation.
Solve heading h and squash q from the two edge slopes: tan(h -/+ 60) * q = slope; ppl from the arc's far point = 3.0 L.
Independent check: the Monarch's long side over LORD_L 2.20 L."""
import json, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
from scipy.optimize import brentq
R5 = "game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT61-2_"
def pink(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    p = (r - g > 35) & (b - g > 0) & (r > 90)
    p = cv2.morphologyEx(p.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)) > 0
    p = ndi.binary_fill_holes(p); lab, n = ndi.label(p); sz = ndi.sum(p, lab, range(1, n + 1))
    return lab == 1 + int(np.argmax(sz))
out = {}
for m in ("m1", "m2"):
    a = np.asarray(Image.open(R5 + m + " - Clean - 1672x941.webp").convert("RGB")); p = pink(a)
    ys, xs = np.nonzero(p)
    # upper edge = topmost pink px per column, lower edge = bottommost, over the straight run west of the arc
    x0 = xs.min(); cols = range(x0 + 40, x0 + 420, 4)
    up = [(x, np.nonzero(p[:, x])[0].min()) for x in cols]; lo = [(x, np.nonzero(p[:, x])[0].max()) for x in cols]
    fu = np.polyfit(*zip(*up), 1); fl = np.polyfit(*zip(*lo), 1)
    ax_ = (fl[1] - fu[1]) / (fu[0] - fl[0]); ay_ = fu[0] * ax_ + fu[1]
    su, sl = fu[0], fl[0]
    # tan(h+60)*q = sl (lower edge, +y down), tan(h-60)*q = su
    f = lambda h: np.tan(np.radians(h + 60)) * su - np.tan(np.radians(h - 60)) * sl
    h = brentq(f, -25, 25); q = sl / np.tan(np.radians(h + 60))
    # ppl: farthest mask px in ground units from apex, using q and h
    gx = (xs - ax_); gy = (ys - ay_) / q; rpx = np.hypot(gx, gy).max(); ppl = rpx / 3.0
    out[m] = dict(apex_px=[round(float(ax_), 1), round(float(ay_), 1)], edge_slopes=[round(float(su), 4), round(float(sl), 4)],
                  heading_deg=round(float(h), 2), squash=round(float(q), 4), far_radius_px=round(float(rpx), 1), ppl_from_fan=round(float(ppl), 1),
                  mask_px=int(p.sum()), bbox=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())])
json.dump(out, open("r6/tests/boxes/AT151-2_geometry.json", "w"), indent=1)
print(json.dumps(out, indent=1))
