#!/usr/bin/env python3
"""AT93-4 tests on the drawn entries (full-size pictures).
m7 (entry 3, D): shaft angle from upright, and hip height against m6.
  Shaft: in each row of the shaft band, the brown wood pixels (hue 15-45 deg, saturation > 0.35, value 0.18-0.60) inside the
  column window XWIN set by the author around the shaft; their mean x per row is fitted against y; angle = atan(slope).
  Hip height: read by the author on the 25 px grid overlay (r6/code/grid.py), top of the thigh below the faulds to the sole under it;
  given here as constants, with the reading's uncertainty.
m10-m12 (entry 4, A and B): the halberd head on the lane side (right) of the body, as in m9: head x and body centre x read by the
  author on the 100 px grid overlay, given as constants.
Strike keys (entry 2, D): the four strike key times from the notes, summed against 0.30 s.
usage: python3 r6/code/AT93-4_test.py"""
import math, json, numpy as np
from PIL import Image
W = "/home/user/workspace/"
def shaft(p, xwin, y0, y1):
    a = np.asarray(Image.open(p).convert("HSV")).astype(float); h = a[..., 0] * 360 / 255; s = a[..., 1] / 255; v = a[..., 2] / 255
    m = (h > 15) & (h < 45) & (s > 0.35) & (v > 0.18) & (v < 0.60)
    ys, xs = [], []
    for y in range(y0, y1):
        row = np.nonzero(m[y, xwin[0]:xwin[1]])[0]
        if 2 <= len(row) <= 14: ys.append(y); xs.append(row.mean() + xwin[0])
    k = np.polyfit(ys, xs, 1)[0]; return round(math.degrees(math.atan(abs(k))), 1), len(ys)
out = {}
ang7, n7 = shaft(W + "r6/gen/AT93-4_m7_t1.png", (350, 410), 300, 640)
HIP = {"m6": (470, 662), "m7": (478, 650)}  # (hip row, sole row), read on the grid, about +-8 px each
h6 = HIP["m6"][1] - HIP["m6"][0]; h7 = HIP["m7"][1] - HIP["m7"][0]
out["m7"] = {"shaft_deg_from_upright": ang7, "rows": n7, "hip_height_px": {"m6": h6, "m7": h7}, "hip_diff_pct": round(100 * (h7 - h6) / h6, 1),
             "shaft_pass": ang7 <= 20, "hip_pass": abs(h7 - h6) / h6 <= 0.10}
HEAD = {"m9": (633, 333), "m10": (667, 400), "m11": (700, 433), "m12": (658, 400)}  # (halberd head x, body centre x), grid reading, about +-15 px
out["m10_m12"] = {k: {"head_x": v[0], "body_x": v[1], "lane_side": v[0] > v[1]} for k, v in HEAD.items()}
n = json.load(open(W + "r6/notes/AT93.json"))["tiles"]["AT93-4"]["moments"]
keys = [m for m in n if m["k"] in ("4a", "4b", "5", "5a")]
tot = sum(float(m["time"].split("(")[1].split(" s")[0]) for m in keys)
out["strike_keys"] = {"order": [m["k"] + " " + m["name"].split(": ")[1] for m in keys], "sum_s": round(tot, 3), "pass": abs(tot - 0.30) < 1e-6}
print(json.dumps(out, indent=1))
