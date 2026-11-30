#!/usr/bin/env python3
"""AT93-3 m5-m8 test D: claw tips below the hip line, torso tilt within 10 degrees of AT1-3 m4.
Body mask: pale tan bark and amber leaves (hue 15-65 deg, saturation > 0.12, value > 0.33) inside the body box BOX (set by the author on the
full-size picture, around the Thrall, clear of the corner roots), less the ring corner RING; parts of 400 px or more kept.
Hip line: the row at 55% of the body's height from its top (the Thrall's hips, read on m4).
Claw tips: the lowest mask row within the outermost 12% of the body's width on each side (the hanging hands).
Torso tilt: angle from upright of the line from the pelvis centre to the head centre (see the comments in measure()).
usage: python3 r6/code/AT93-3_test.py [pictures...]  (default: Round 5 m4 then Round 6 m5-m8 take 1)"""
import sys, math, numpy as np
from PIL import Image
from scipy import ndimage
W = "/home/user/workspace/"
BOX = (300, 40, 900, 700); RING = (740, 430)  # the ring area of m4 (x > 740 and y > 430) is left out
def measure(p):
    im = Image.open(p).convert("RGB")
    a = np.asarray(im.convert("HSV")).astype(float); h = a[..., 0] * 360 / 255; s = a[..., 1] / 255; v = a[..., 2] / 255
    m = (h > 15) & (h < 65) & (s > 0.12) & (v > 0.33)
    box = np.zeros_like(m); x0, y0, x1, y1 = BOX; box[y0:y1, x0:x1] = True; box[RING[1]:, RING[0]:] = False; m &= box
    m = ndimage.binary_opening(m, iterations=1); m = ndimage.binary_closing(m, iterations=3)
    lab, n = ndimage.label(m); sizes = ndimage.sum(m, lab, range(1, n + 1)); m = np.isin(lab, 1 + np.nonzero(sizes >= 400)[0])
    ys, xs = np.nonzero(m); top, bot, left, right = ys.min(), ys.max(), xs.min(), xs.max(); H = bot - top; Wd = right - left
    hip = top + 0.55 * H
    edge = int(0.12 * Wd)
    lclaw = ys[xs <= left + edge].max(); rclaw = ys[xs >= right - edge].max()
    # torso line: from the pelvis centre to the head centre. Head = mask pixels in the top 12% of the height.
    # Pelvis = mask pixels in rows 48% to 58% of the height, within 0.18 of the body's width either side of the feet's centre
    # (the bottom 8% of rows), so hands hanging beside the hips are left out.
    hx = xs[ys <= top + 0.12 * H].mean(); hy = ys[ys <= top + 0.12 * H].mean()
    fx = xs[ys >= bot - 0.08 * H].mean()
    sel = (ys >= top + 0.48 * H) & (ys <= top + 0.58 * H) & (abs(xs - fx) <= 0.18 * Wd)
    px, py = xs[sel].mean(), ys[sel].mean(); tilt = math.degrees(math.atan2(hx - px, py - hy))
    return dict(top=int(top), bottom=int(bot), left=int(left), right=int(right), hip=round(hip), lclaw=int(lclaw), rclaw=int(rclaw), tilt=round(tilt, 1))
args = sys.argv[1:] or [W + "r6/refs/r5c/AT1-3/m4.jpg"] + [W + f"r6/gen/AT93-3_m{k}_t1.png" for k in (5, 6, 7, 8)]
ref = measure(args[0]); print("m4", ref)
for p in args[1:]:
    r = measure(p); ok_claw = r["lclaw"] > r["hip"] and r["rclaw"] > r["hip"]; dt = abs(r["tilt"] - ref["tilt"])
    print(p.split("/")[-1], r, "| claws below hip:", ok_claw, "| tilt diff %.1f deg" % dt, "|", "PASS" if ok_claw and dt <= 10 else "FAIL")
