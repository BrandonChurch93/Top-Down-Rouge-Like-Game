"""knight_builder_b, Round 6: AT151-1 (AT61-1) camera numbers from the locked m1 warning geometry (Round 5 AT61-1 m1 take 2 clean).
Pink-mark mask (R-G>35, B-G>0, R>90), closed 9 px; the rear cone's two straight edges are fitted near the apex (top and bottom
boundary of the mark, columns apex-300..apex-40), the lane band from columns 700..900 (clear of the body and cone).
px per L: (a) the cone's horizontal radius (apex to the arc's leftmost point) = 1.65 L (card A1); (b) the Monarch's long side
(cape tip to lance tip) in m1, the same wide lance stance as the passed EN26-4 cut-out, = 2.20 L (ENEMIES-lords.md Phase outlines,
research/round6/tools/lord_phase_check.py LORD_L). squash: cone edge slope = tan(55 deg) x squash.
usage: python3 r6/code/kbb_s151meas.py"""
import json, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
D = "/home/user/workspace/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT61-1_m"
a = np.asarray(Image.open(D + "1 take 2 - Clean - 1672x941.webp").convert("RGB")).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
pink = (r - g > 35) & (b - g > 0) & (r > 90)
pink = cv2.morphologyEx(pink.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0
lab, n = ndi.label(pink); sz = ndi.sum(pink, lab, range(1, n + 1)); m = lab == (1 + int(np.argmax(sz))); m = ndi.binary_fill_holes(m)
ys, xs = np.nonzero(m); apx = xs.max(); apy = ys[xs == apx].mean()
top, bot, cols = [], [], range(apx - 300, apx - 40, 4)
for x in cols:
    c = np.nonzero(m[:, x])[0]; top.append(c.min()); bot.append(c.max())
cols = np.array(list(cols)); kt = np.polyfit(cols, top, 1); kb = np.polyfit(cols, bot, 1)
# apex = intersection of the two edges
ax_ = (kb[1] - kt[1]) / (kt[0] - kb[0]); ay_ = kt[0] * ax_ + kt[1]
slope = (abs(kt[0]) + abs(kb[0])) / 2; squash = slope / math.tan(math.radians(55))
# arc leftmost: the cone region is columns right of the lane's top edge; the leftmost x of mask rows well above the lane band
lane_rows = [np.nonzero(m[:, x])[0] for x in range(700, 901, 10)]
lane_top = float(np.median([c.min() for c in lane_rows])); lane_bot = float(np.median([c.max() for c in lane_rows]))
above = [np.nonzero(m[y, :])[0].min() for y in range(int(ys.min()) + 5, int(lane_top) - 5) if m[y].any()]
arc_left = min(above); R = ax_ - arc_left
# body long side in m1 (grabCut, pink marks as sure background)
img = cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2BGR); gm = np.full(m.shape, cv2.GC_BGD, np.uint8)
x0, y0, x1, y1 = 20, 240, 900, 640; gm[y0:y1, x0:x1] = cv2.GC_PR_FGD; gm[m] = cv2.GC_BGD
bg = np.zeros((1, 65)); fg = np.zeros((1, 65)); cv2.grabCut(img, gm, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
body = (gm == 1) | (gm == 3); lb, nb = ndi.label(body); bs = ndi.sum(body, lb, range(1, nb + 1)); body = lb == (1 + int(np.argmax(bs)))
bys, bxs = np.nonzero(body); long_side = int(bxs.max() - bxs.min() + 1)
Image.fromarray((body * 255).astype(np.uint8)).save("/home/user/workspace/r6/tmp/s151/m1_body.png")
out = dict(apex_px=[round(float(ax_), 1), round(float(ay_), 1)], apex_tip_px=[int(apx), round(float(apy), 1)], edge_slopes=[round(kt[0], 4), round(kb[0], 4)],
           squash=round(squash, 3), cone_radius_px=round(float(R), 1), ppl_from_cone=round(float(R) / 1.65, 1),
           body_bbox=[int(bxs.min()), int(bys.min()), int(bxs.max()), int(bys.max())], body_long_side_px=long_side, ppl_from_body=round(long_side / 2.20, 1),
           lane_band_px=[lane_top, lane_bot], lane_axis_y=round((lane_top + lane_bot) / 2, 1), lane_left_x=int(xs.min()),
           lane_length_px=round(float(ax_ - xs.min()), 1))
print(json.dumps(out))
json.dump(out, open("/home/user/workspace/r6/tests/boxes/AT151-1_m1_geometry.json", "w"), indent=1)
