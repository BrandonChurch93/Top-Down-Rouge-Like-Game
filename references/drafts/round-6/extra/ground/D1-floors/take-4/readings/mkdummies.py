"""Code-made paving dummies for the D1 blind sheet, 1179x2556, slab side 40 px at the bottom, slabs on the diagonal,
paving in large patches on a green ground. conv = fraction by which the slab side at the top is smaller than at the bottom
(perspective-like: u=(x-cx)/s(y), v=integral dy/s(y), s(y)=1-conv*(1-y/H)); theta = corner angle between the two joint families."""
import cv2, numpy as np
W, H, P = 1179, 2556, 40.0
def make(conv, theta, seed):
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:H, 0:W].astype(np.float64)
    s = 1 - conv * (1 - y / H)
    if conv: v = (H / conv) * np.log(s / (1 - conv))    # integral of dy/s from 0
    else: v = y
    u = (x - W / 2) / s
    out = []
    t = []
    for d in (90 - theta / 2, 90 + theta / 2):
        a = np.radians(d + 90); t.append((u * np.cos(a) + v * np.sin(a)) / P)
    f1, f2 = t
    i1, i2 = np.floor(f1), np.floor(f2)
    # antialiased joints, 2.5 px wide: coverage from the distance to the nearest joint line in screen px
    d1 = np.minimum(f1 - i1, 1 - (f1 - i1)) * P * s; d2 = np.minimum(f2 - i2, 1 - (f2 - i2)) * P * s
    joint = np.clip(1.25 - np.minimum(d1, d2) + 0.5, 0, 1)
    # per-slab tone, fine texture
    h = np.sin(i1 * 12.9898 + i2 * 78.233 + seed) * 43758.5453; tone = cv2.GaussianBlur((h - np.floor(h) - 0.5) * 14, (0, 0), 0.7)
    Lst = 66 + tone + cv2.GaussianBlur(rng.normal(0, 6, (H, W)), (0, 0), 0.8)
    stone = np.dstack([Lst, np.full((H, W), 10.0), np.full((H, W), 26.0)])
    jcol = np.dstack([np.full((H, W), 38.0), np.full((H, W), 4.0), np.full((H, W), 20.0)])
    g = cv2.GaussianBlur(rng.normal(0, 7, (H, W)), (0, 0), 0.9) + cv2.GaussianBlur(rng.normal(0, 40, (H, W)), (0, 0), 25)
    grass = np.dstack([52 + g, np.full((H, W), -28.0), 48 + 0.5 * g])
    blob = cv2.GaussianBlur(rng.normal(0, 1, (H // 8, W // 8)), (0, 0), 9); blob = cv2.GaussianBlur((cv2.resize(blob, (W, H)) > np.quantile(blob, 0.55)).astype(np.float64), (0, 0), 1.0)
    # paving cells whole: a slab is paved when its centre lies in the blob
    cy = np.clip(y, 0, H - 1).astype(int)
    lab = jcol * joint[..., None] + stone * (1 - joint[..., None])
    lab = lab * blob[..., None] + grass * (1 - blob[..., None])
    lab = lab.astype(np.float32); lab[..., 0] = np.clip(lab[..., 0], 0, 100)
    bgr = cv2.cvtColor(lab, cv2.COLOR_Lab2BGR)
    return np.clip(bgr * 255, 0, 255).astype(np.uint8)
if __name__ == '__main__':
    for nm, c, th, sd in (('D_none_90', 0, 90, 11), ('D_conv05_90', 0.05, 90, 12), ('D_conv10_90', 0.10, 90, 13), ('D_none_86', 0, 86, 14), ('D_none_82', 0, 82, 15)):
        cv2.imwrite(f'blind/{nm}.png', make(c, th, sd)); print(nm)
