#!/usr/bin/env python3
"""knight_builder_b: check a back_plate.py plate. usage: kbb_plate_check.py PLATE.png [STORED.png]
Prints mode, size, body rows from the PNG text (body_top_row, body_ground_row) and the body height,
whether the RGB channels agree (when converted to RGB), and whether it is pixel-identical to STORED."""
import sys, numpy as np
from PIL import Image
p = Image.open(sys.argv[1]); t = p.text if hasattr(p, 'text') else {}
top, gr = int(t.get('body_top_row', -1)), int(t.get('body_ground_row', -1))
rgb = np.asarray(p.convert('RGB')).astype(int); agree = bool((rgb[..., 0] == rgb[..., 1]).all() and (rgb[..., 1] == rgb[..., 2]).all())
out = f"mode {p.mode} size {p.size} body rows {top}-{gr} = {gr-top} px; RGB channels agree {agree}"
if len(sys.argv) > 2:
    s = Image.open(sys.argv[2]); same = s.size == p.size and (np.asarray(s.convert('L')) == np.asarray(p.convert('L'))).all()
    out += f"; identical to stored {bool(same)}"
print(out); print({k: v for k, v in t.items()})
