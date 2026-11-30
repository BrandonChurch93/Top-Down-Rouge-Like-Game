#!/usr/bin/env python3
"""Measure UI56-1_t1 layout geometry against UI56-1 Test limits (scaled to 1179-wide phone)."""
import json, sys
import numpy as np
from PIL import Image

W = "/home/user/workspace"
pic = sys.argv[1] if len(sys.argv) > 1 else f"{W}/r6/clean/UI56-1_t1.webp"
im = Image.open(pic).convert("RGB")
arr = np.array(im)
w, h = im.size
s = 1179.0 / w

def edge_x(y, x0, x1):
    row = arr[y, x0:x1].astype(int)
    m = ((row.max(axis=1) < 42) | ((row[:,0] > 140) & (row[:,1] > 100) & (row[:,2] < 110)) | (row.mean(axis=1) > 170))
    xs = np.where(m)[0] + x0
    return int(xs.min()), int(xs.max())

def edge_y(x, y0, y1):
    col = arr[y0:y1, x].astype(int)
    m = ((col.max(axis=1) < 42) | ((col[:,0] > 140) & (col[:,1] > 100) & (col[:,2] < 110)) | (col.mean(axis=1) > 170))
    ys = np.where(m)[0] + y0
    return int(ys.min()), int(ys.max())

np_x0, np_x1 = edge_x(188, 445, 745)
bb_x0, bb_x1 = edge_x(230, 342, 850)
ph_x0, ph_x1 = edge_x(273, 625, 850)
ps_x0, ps_x1 = edge_x(110, 710, 850)
ps_y0, ps_y1 = edge_y(780, 40, 180)
bb_y0, bb_y1 = edge_y(730, 210, 250)
ph_y0, ph_y1 = edge_y(730, 252, 300)

np_cx = ((np_x0 + np_x1) / 2.0) * s
ph_rx = ph_x1 * s
ps_w = (ps_x1 - ps_x0) * s
ps_h = (ps_y1 - ps_y0) * s
gap_bar = (ph_y0 - bb_y1) * s
ratio = w / h

out = {
    "size": [w, h],
    "ratio": round(ratio, 4),
    "shape_pass": abs(ratio - 0.461) <= 0.005,
    "nameplate_cx_1179": round(np_cx, 1),
    "nameplate_cx_pass": abs(np_cx - 824.0) <= 6.0,
    "phase_right_x_1179": round(ph_rx, 1),
    "phase_right_x_pass": abs(ph_rx - 1161.0) <= 6.0,
    "phase_bar_gap_1179": round(gap_bar, 1),
    "phase_bar_gap_pass": gap_bar >= 8.0,
    "pause_px_1179": [round(ps_w, 1), round(ps_h, 1)],
    "pause_pass": ps_w >= 144.0 and ps_h >= 144.0,
}
print(json.dumps(out, indent=2))
