"""Dry run, provisional cut: knight_builder_b's own key cut for the Round 7 compose dry run.
Used because cutter rev 2 will not run here (its --controls needs a K15 take 1 raw that is not in the pack,
and its cut needs the calibration.json that --controls writes). Code removes the key; it paints nothing.

Key: the median of the 16 px frame of the raw. Alpha: from the RGB distance to the key, 0 at <= D0, 255 at >= D1.
Despill (key band only: alpha < 255, or within 4 px of the clear key): for a magenta key, the part of min(R, B) above G is taken off R and B.
Pieces: alpha >= 128 components of >= 5000 px; everything else is set clear. Trimmed to the pieces' box.
Floors (no key) are copied whole.
Usage: python3 kbb_keycut.py RAW OUT.png [--floor]
"""
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd

D0, D1 = 60.0, 150.0
MIN_PIECE = 5000


def cut(raw):
    rgb = np.asarray(Image.open(raw).convert("RGB")).astype(np.float64)
    h, w = rgb.shape[:2]
    fr = np.concatenate([rgb[:16].reshape(-1, 3), rgb[-16:].reshape(-1, 3), rgb[:, :16].reshape(-1, 3), rgb[:, -16:].reshape(-1, 3)])
    key = np.median(fr, 0)
    d = np.sqrt(((rgb - key) ** 2).sum(-1))
    a = np.clip((d - D0) / (D1 - D0), 0, 1)
    lab, n = nd.label(a >= 0.5, structure=np.ones((3, 3)))
    areas = nd.sum(np.ones((h, w)), lab, range(1, n + 1))
    keep = [i + 1 for i in range(n) if areas[i] >= MIN_PIECE]
    solid = np.isin(lab, keep)
    near = nd.distance_transform_edt(~solid) <= 3
    a = np.where(solid | near, a, 0.0)
    out = rgb.copy()
    soft = (a > 0) & (a < 1)
    rim = (a > 0) & (nd.distance_transform_edt(a > 0) <= 4)  # within 4 px of the clear key
    if key[0] > 200 and key[2] > 200 and key[1] < 60:  # magenta
        ex = np.clip(np.minimum(out[..., 0], out[..., 2]) - out[..., 1], 0, None)
        for c in (0, 2):
            out[..., c] = np.where(soft | rim, out[..., c] - ex, out[..., c])
    A = (a * 255).round().astype(np.uint8)
    o = np.dstack([out.clip(0, 255).round().astype(np.uint8), A])
    o[A == 0] = 0
    ys, xs = np.where(A > 0)
    box = [int(xs.min()), int(ys.min()), int(xs.max() + 1), int(ys.max() + 1)]
    o = o[box[1]:box[3], box[0]:box[2]]
    info = dict(key_rgb=[float(round(v, 1)) for v in key], pieces=len(keep), piece_px=[int(areas[k - 1]) for k in keep],
                box_xyxy=box, size=[int(o.shape[1]), int(o.shape[0])], soft_px=int(soft.sum()), despill_band_px=int((soft | rim).sum()), d0=D0, d1=D1)
    return o, info


if __name__ == "__main__":
    raw, dst = sys.argv[1], sys.argv[2]
    if "--floor" in sys.argv:
        im = Image.open(raw).convert("RGB"); im.save(dst)
        info = dict(floor=True, size=list(im.size))
    else:
        o, info = cut(raw)
        Image.fromarray(o, "RGBA").save(dst)
    info["raw"] = raw.split("/")[-1]
    print(json.dumps(info))
