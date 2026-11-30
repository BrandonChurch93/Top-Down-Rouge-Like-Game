"""JOIN by code (root's ruling, AT173-2 m1): paste the generator's inside-mask patch over the untouched Round 5 clean moment.
Usage: python3 r6/code/kbb_join.py OLD_CLEAN GEN_T1 OUT_PNG OUT_WEBP MASK_PNG [--grow 14 --feather 8 --search 8]
Mask: the painted danger lane pieces in OLD (pixels with R-G > 50 and B > G+10 and R > 110, i.e. the pink lane tint and its rim),
closed and hole-filled, then grown by grow px. The feather (feather px) lies INSIDE the mask: alpha 1 in the core, ramping to 0 at the mask edge,
so outside the mask the result is OLD pixel for pixel. GEN is resized to OLD's size and shifted by the integer (dx,dy) within +-search px that
gives the smallest mean absolute difference to OLD outside the mask.
"""
import sys, json, argparse, numpy as np
from PIL import Image
from scipy import ndimage as nd
ap = argparse.ArgumentParser(); ap.add_argument("old"); ap.add_argument("gen"); ap.add_argument("out_png"); ap.add_argument("out_webp"); ap.add_argument("mask_png")
ap.add_argument("--grow", type=int, default=14); ap.add_argument("--feather", type=int, default=8); ap.add_argument("--search", type=int, default=8)
a = ap.parse_args()
O = np.asarray(Image.open(a.old).convert("RGB")).astype(np.int16)
G0 = Image.open(a.gen).convert("RGB")
H, W = O.shape[:2]; G = np.asarray(G0.resize((W, H), Image.LANCZOS)).astype(np.int16)
r, g, b = O[..., 0], O[..., 1], O[..., 2]
pink = (r - g > 50) & (b > g + 10) & (r > 110)
pink = nd.binary_opening(pink, iterations=1)
lab, n = nd.label(pink); sizes = nd.sum(pink, lab, range(1, n + 1)); keep = np.isin(lab, 1 + np.nonzero(sizes >= 2000)[0])
core = nd.binary_fill_holes(nd.binary_closing(keep, iterations=6))
mask = nd.binary_dilation(core, iterations=a.grow)
dist = nd.distance_transform_edt(mask)  # distance to the outside
alpha = np.clip(dist / a.feather, 0, 1)[..., None]  # 0 at the edge, 1 a feather inside
out_m = ~mask
best = None
for dy in range(-a.search, a.search + 1):
    for dx in range(-a.search, a.search + 1):
        S = np.roll(np.roll(G, dy, 0), dx, 1)
        v = float(np.abs(S - O)[out_m].mean())
        if best is None or v < best[0]: best = (v, dx, dy)
v0 = float(np.abs(G - O)[out_m].mean())
S = np.roll(np.roll(G, best[2], 0), best[1], 1)
J = np.where(mask[..., None], np.rint(O * (1 - alpha) + S * alpha), O).astype(np.uint8)
Image.fromarray(J).save(a.out_png); Image.fromarray(J).save(a.out_webp, lossless=True)
Image.fromarray((mask * 255).astype(np.uint8)).save(a.mask_png)
JW = np.asarray(Image.open(a.out_webp).convert("RGB")).astype(np.int16)
ring = nd.binary_dilation(mask, iterations=8) & ~mask
ys, xs = np.nonzero(mask)
res = {"mask_px": int(mask.sum()), "mask_bbox": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], "components": int(nd.label(mask)[1]),
       "grow_px": a.grow, "feather_px_inside": a.feather,
       "t1_outside_MAD_unshifted": round(v0, 3), "shift_dx_dy": [best[1], best[2]], "t1_outside_MAD_at_shift (registration residual)": round(best[0], 3),
       "t2_outside_MAD": float(np.abs(JW - O)[out_m].mean()), "t2_outside_max": int(np.abs(JW - O)[out_m].max()),
       "seam_ring8_MAD": float(np.abs(JW - O)[ring].mean()), "seam_ring8_max": int(np.abs(JW - O)[ring].max())}
print(json.dumps(res, indent=1))
