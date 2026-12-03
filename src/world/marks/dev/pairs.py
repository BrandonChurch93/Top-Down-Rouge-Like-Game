"""A mark of the game beside its approved moment (Q6's proof).

    python3 src/world/marks/dev/pairs.py <still.png> <approved.png> <out.png> [--at x,y]

Left: the game's still, cut about its mark. Right: the approved moment, scaled so that its mark is as long
as the game's (the longer side of each patch: the approved pictures draw their bodies larger than the
game's view does, so the size is matched on the mark and not on the L), cut to the same size about its
mark (640 x 400, or the game's mark and 80 px of room where that is larger). Under each, the middle third of
the same cut at 300%.
The mark is found by its colour (the magenta crimson of the danger palette) as the largest joined patch;
--at x,y names the still's mark by a place on it where the picture holds several. No letter and no number
is drawn on the picture. Reads PIL, numpy and cv2, as research/round6/tools/mark_paint.py does.
"""
import sys

import cv2
import numpy as np
from PIL import Image

CUT = (640, 400)
ROOM = 80
ZOOM = 3


def patch(im, at=None):
    hsv = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2HSV)
    h, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    # OpenCV's hue runs 0 to 179: magenta crimson lies from 160 up and round to 4.
    mask = (((h >= 160) | (h <= 4)) & (s >= 70) & (v >= 60)).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    count, labels, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    if count < 2:
        raise SystemExit("no patch of the danger colour was found")
    if at is not None:
        best = None
        for k in range(1, count):
            x, y, w, hh, area = stats[k]
            if x - 4 <= at[0] <= x + w + 4 and y - 4 <= at[1] <= y + hh + 4 and (best is None or area > stats[best][4]):
                best = k
        if best is None:
            raise SystemExit("no patch of the danger colour lies at the place named")
    else:
        best = 1 + int(np.argmax(stats[1:, 4]))
    x, y, w, hh, _ = stats[best]
    return x, y, w, hh


def cut(im, box, size):
    cx, cy = box[0] + box[2] / 2, box[1] + box[3] / 2
    x0, y0 = int(round(cx - size[0] / 2)), int(round(cy - size[1] / 2))
    out = Image.new("RGB", size, (0, 0, 0))
    out.paste(im.crop((x0, y0, x0 + size[0], y0 + size[1])), (0, 0))
    return out


def main():
    argv = sys.argv[1:]
    at = None
    if "--at" in argv:
        i = argv.index("--at")
        at = tuple(int(n) for n in argv[i + 1].split(","))
        del argv[i:i + 2]
    still, approved, out = argv
    mine = Image.open(still).convert("RGB")
    ref = Image.open(approved).convert("RGB")
    box = patch(ref)
    own = patch(mine, at)
    scale = max(own[2], own[3]) / max(box[2], box[3])
    size = (max(CUT[0], own[2] + ROOM), max(CUT[1], own[3] + ROOM))
    size = (size[0] - size[0] % ZOOM, size[1] - size[1] % ZOOM)
    ref = ref.resize((round(ref.width * scale), round(ref.height * scale)), Image.Resampling.LANCZOS)
    pair = [cut(mine, own, size), cut(ref, patch(ref), size)]
    sheet = Image.new("RGB", (size[0] * 2, size[1] * 2), (0, 0, 0))
    small = (size[0] // ZOOM, size[1] // ZOOM)
    for i, im in enumerate(pair):
        sheet.paste(im, (i * size[0], 0))
        mid = im.crop(((size[0] - small[0]) // 2, (size[1] - small[1]) // 2, (size[0] + small[0]) // 2, (size[1] + small[1]) // 2))
        sheet.paste(mid.resize((small[0] * ZOOM, small[1] * ZOOM), Image.Resampling.NEAREST), (i * size[0], size[1]))
    sheet.save(out)
    print(f"pairs: {out}: {sheet.width} x {sheet.height}; the approved moment scaled by {scale:.4f} (its mark {box[2]} x {box[3]} px, the game's {own[2]} x {own[3]} px)")


main()
