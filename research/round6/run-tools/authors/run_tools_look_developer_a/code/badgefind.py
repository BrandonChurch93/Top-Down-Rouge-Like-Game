# look_developer_a, Round 6: find the found-weapon badge disc beside seals 5 and 8 (light cream blob up-right of the seal box), for r6/badge.py.
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage
def find(img, seal):
    a = np.asarray(Image.open(img).convert("RGB")).astype(int); x0, y0, x1, y1 = seal; w, h = x1 - x0, y1 - y0
    X0, Y0, X1, Y1 = int(x0 + 0.3 * w), max(0, int(y0 - 0.45 * h)), min(a.shape[1], int(x1 + 0.45 * w)), int(y0 + 0.7 * h)
    s = a[Y0:Y1, X0:X1]; m = (s[..., 0] > 190) & (s[..., 1] > 160) & (s[..., 2] > 90)
    m = ndimage.binary_closing(m, iterations=3); m = ndimage.binary_fill_holes(m); lab, n = ndimage.label(m)
    if n == 0: return None
    sz = ndimage.sum(m, lab, range(1, n + 1)); k = int(np.argmax(sz)) + 1; ys, xs = np.where(lab == k)
    return [int(X0 + xs.min()), int(Y0 + ys.min()), int(X0 + xs.max() + 1), int(Y0 + ys.max() + 1)]
if __name__ == "__main__":
    out = {}
    for pic, img in [("UI71-1_m3", "r6/clean/UI71-1_m3_t2.webp"), ("UI71-2_m2", "r6/clean/UI71-2_m2_t2.webp"), ("UI71-2_m3", "r6/clean/UI71-2_m3_t2.webp"),
                     ("UI71-3_m1", "r6/clean/UI71-3_m1_c_t2.webp"), ("UI71-3_m2", "r6/clean/UI71-3_m2_c_t2.webp"), ("UI71-3_m3", "r6/clean/UI71-3_m3_c_t2.webp"),
                     ("UI71-4_m1", "r6/clean/UI71-4_m1_t2.webp"), ("UI71-4_m2", "r6/clean/UI71-4_m2_t2.webp"), ("UI71-4_m3", "r6/clean/UI71-4_m3_t2.webp")]:
        B = {c["name"]: c["box"] for c in json.load(open(f"r6/tests/boxes/{pic}_t2.json"))["controls"]}
        out[pic] = {s: find(img, B[f"Seal {s}"]) for s in (5, 8)}; print(pic, img, out[pic])
    json.dump(out, open("r6/tmp/badgeboxes.json", "w"))
