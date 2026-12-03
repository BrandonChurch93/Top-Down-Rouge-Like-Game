#!/usr/bin/env python3
"""Makes shadow.png: the soft contact shadow every body stands on, a white ellipse whose alpha falls to zero
at its rim (the code tints it and sets its strength). Made by code; no picture tool, nothing passed in.

Run: python3 assets-src/body-common/make-shadow.py

No number is typed: the ellipse and its soft rim are the plan's (game-plan/BALANCE-feel.md, Contact shadow,
and Enemy body edge and contact shadow), read from src/world/bodies/plan-lines.json; the pixels a L are the
pack's working size, part.json `size` (px over L).
"""
import json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
V = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
PART = json.load(open(os.path.join(HERE, 'part.json')))
px_per_l = PART['size']['px'] / PART['size']['L']
w_l, h_l, feather_l = V['enemy_contact_shadow_w_L']['value'], V['contact_shadow_h_L']['value'], V['contact_shadow_feather_L']['value']
w, h = round(w_l * px_per_l), round(h_l * px_per_l)
ys, xs = np.mgrid[0:h, 0:w]
r = np.sqrt(((xs + 0.5 - w / 2) / (w / 2)) ** 2 + ((ys + 0.5 - h / 2) / (h / 2)) ** 2)
# from the rim inward the alpha climbs to full over the feather, measured on the short axis
alpha = np.clip((1 - r) * (h_l / 2) / feather_l, 0, 1)
out = np.zeros((h, w, 4), np.uint8)
out[..., :3] = 255
out[..., 3] = np.round(alpha * 255)
out[out[..., 3] == 0] = 0
Image.fromarray(out, 'RGBA').save(os.path.join(HERE, 'shadow.png'), optimize=True)
print(f'shadow.png {w}x{h} ({w_l} L by {h_l} L at {px_per_l:.0f} px a L, soft over {feather_l} L)')
