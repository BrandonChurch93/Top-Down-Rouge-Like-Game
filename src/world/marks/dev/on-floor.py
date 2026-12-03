"""A mark of the game laid on a floor picture (Q6's proof on a floor the game has no painted level of).

    python3 src/world/marks/dev/on-floor.py <mark prefix> <floor picture> <marked.png> <bare.png>

`<mark prefix>.bin` and `.json` are written by on-floor.ts: for every pixel, the share of the floor the mark
lets through and the colour it adds, as the painter's own parts lay them. The floor is cut from the middle of
the floor picture at the picture's own pixels (nothing is scaled). `bare` is the same cut with no mark, so
that pairs.py and screen.py read the two as they read two stills of the game.
"""
import json
import sys

import numpy as np
from PIL import Image

prefix, floor, marked, bare = sys.argv[1:]
meta = json.load(open(prefix + ".json"))
w, h = meta["w"], meta["h"]
mark = np.fromfile(prefix + ".bin", dtype=np.float32).reshape(h, w, 4)
im = Image.open(floor).convert("RGB")
if im.width < w or im.height < h:
    raise SystemExit(f"the floor picture ({im.width} x {im.height}) is smaller than the mark ({w} x {h})")
x0, y0 = (im.width - w) // 2, (im.height - h) // 2
base = np.asarray(im.crop((x0, y0, x0 + w, y0 + h)), dtype=np.float32)
out = base * mark[..., :1] + mark[..., 1:] * 255
Image.fromarray(np.uint8(np.rint(np.clip(out, 0, 255)))).save(marked)
Image.fromarray(np.uint8(base)).save(bare)
print(f"on-floor: {marked}: {w} x {h}; {meta['attack']} at {meta['t']} of its tell, look {meta['look']}, {meta['px']} px a L, "
      f"lane {meta['lengthL']:.2f} L long, radius {meta['radiusL']:.2f} L, {meta['parts']} parts; floor {floor} cut at ({x0}, {y0})")
