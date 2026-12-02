#!/usr/bin/env python3
"""Draw trigger_cap_run_silhouette_guide_1536x1024.png (exact script from LDB-REDRAW-33).

Produces a 1536x1024 RGB PNG: solid flat #FF00FF magenta ground with a centered
1400x460 RGB(36,34,32) silhouette (upper quarter-round radius 184 px = 0.400*H,
lower corner radius 24 px = 0.052*H, 4x supersampled LANCZOS thresholded at 128).
"""

import hashlib
import sys
import numpy as np
from PIL import Image, ImageDraw

W, H = 1536, 1024
CW, CH = 1400, 460
X0 = (W - CW) // 2   # 68 px (>= 48 px)
Y0 = (H - CH) // 2   # 282 px (>= 48 px)
X1 = X0 + CW         # 1468
Y1 = Y0 + CH         # 742

R_TOP = 184          # 0.400 * CH
R_BOT = 24           # 0.052 * CH

im = Image.new("RGB", (W, H), (255, 0, 255))
S = 4
mask_hi = Image.new("L", (W * S, H * S), 0)
d = ImageDraw.Draw(mask_hi)
x0, y0, x1, y1 = X0 * S, Y0 * S, X1 * S, Y1 * S
rt, rb = R_TOP * S, R_BOT * S

d.rectangle([x0 + rt, y0, x1 - rt, y1], fill=255)
d.rectangle([x0, y0 + rt, x1, y1 - rb], fill=255)
d.rectangle([x0 + rb, y1 - rb, x1 - rb, y1], fill=255)
d.ellipse([x0, y0, x0 + 2 * rt, y0 + 2 * rt], fill=255)
d.ellipse([x1 - 2 * rt, y0, x1, y0 + 2 * rt], fill=255)
d.ellipse([x0, y1 - 2 * rb, x0 + 2 * rb, y1], fill=255)
d.ellipse([x1 - 2 * rb, y1 - 2 * rb, x1, y1], fill=255)

mask = mask_hi.resize((W, H), Image.Resampling.LANCZOS)
arr = np.array(im)
m = np.array(mask) >= 128
arr[m] = [36, 34, 32]

out_path = sys.argv[1] if len(sys.argv) > 1 else "trigger_cap_run_silhouette_guide_1536x1024.png"
Image.fromarray(arr).save(out_path, format="PNG")
data = open(out_path, "rb").read()
print("Saved:", out_path, len(data), "B, sha256:", hashlib.sha256(data).hexdigest())
