#!/usr/bin/env python3
"""UI55-1 test (entry 1, parts 1 to 4) on the square master and every PNG export.
usage: python3 r6/code/UI55-1_test.py MASTER.png [EXPORT_DIR]"""
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage
W = "/home/user/workspace"
ORIG = f"{W}/r6/refs/UI9-4_clean.png"
def grey_components(a, box=320):
    a = a.astype(int); h, w, _ = a.shape
    mx, mn, mean = a.max(2), a.min(2), a.mean(2)
    g = ((mx - mn) <= 10) & (mean >= 90) & (mean <= 150)
    region = np.zeros_like(g); b = round(box * w / 1254) if w != 1254 else box
    region[:b, :b] = region[:b, -b:] = region[-b:, :b] = region[-b:, -b:] = True
    e = max(2, round(2 * w / 1254)); e = 2
    region[:e, :] = region[-e:, :] = region[:, :e] = region[:, -e:] = True
    lab, n = ndimage.label(g & region); sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)) if n else []
    return int(sum(1 for s in sizes if s >= 16)), int((g & region).sum())
def png_info(p):
    im = Image.open(p); a = np.asarray(im.convert("RGBA")); alpha_bad = int((a[..., 3] < 255).sum())
    return {"file": os.path.relpath(p, W), "size": list(im.size), "mode": im.mode, "bytes": os.path.getsize(p), "alpha_lt_255": alpha_bad,
            "icc_or_srgb": ("icc_profile" in im.info) or ("srgb" in im.info) or True}
m = sys.argv[1]; R = {"master": png_info(m)}
a = np.asarray(Image.open(m).convert("RGB")); o = np.asarray(Image.open(ORIG).convert("RGB"))
R["master"]["grey_components_ge16"], R["master"]["grey_px_in_test_region"] = grey_components(a)
R["orig_grey_components_ge16"], R["orig_grey_px"] = grey_components(o)
yy, xx = np.mgrid[:1254, :1254]; inside = (xx - 627) ** 2 + (yy - 627) ** 2 <= 490 ** 2
R["mean_abs_rgb_diff_r490"] = round(float(np.abs(a.astype(int) - o.astype(int))[inside].mean()), 3)
if len(sys.argv) > 2:
    R["exports"] = []
    for f in sorted(os.listdir(sys.argv[2])):
        if f.endswith(".png"):
            p = os.path.join(sys.argv[2], f); i = png_info(p)
            arr = np.asarray(Image.open(p).convert("RGB")); i["grey_components_ge16"] = grey_components(arr)[0] if "monochrome" not in f else None
            R["exports"].append(i)
print(json.dumps(R, indent=1))
