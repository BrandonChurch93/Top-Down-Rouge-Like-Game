"""Marks of the game beside their approved moments (Q6's proof).

    python3 src/world/marks/dev/pairs.py --out <out.png> <still.png> <approved.png> <marked.png> <bare.png> [...]

Four files a row; a sheet may hold several rows (the moments of one mark). `--same-fixture`: every row's
approved picture is a moment of one family, so one box (the middle one by size) places the mark in all. In a row, left: the game's still,
cut about its mark; right: the approved moment, scaled so that its mark is as long as the game's (the longer
side of each: the approved pictures draw their bodies larger than the game's view does, so the size is
matched on the mark and not on the L), cut to the same size about its mark. Under each, the middle third of
the same cut at 300%. Every row of a sheet is cut to one size: 640 x 400, or the largest mark of the sheet
and 80 px of room where that is larger.

Where the game's mark lies is found from two stills of the same step and window (still.mjs): `marked`, with
the marks painted, and `bare`, the same floor with no mark. It is the largest joined patch of the pixels the
marks turned redder; the boss's ring, which is neutral, is so left out. `still` is `marked` itself, or the
same step on another ground (the stand-ins'), where the camera stands at the same place. The approved mark is
found by its colour (the magenta crimson of the danger palette) as the largest joined patch.
No letter and no number is drawn on the picture. Reads PIL, numpy and cv2, as
research/round6/tools/mark_paint.py does.
"""
import sys

import cv2
import numpy as np
from PIL import Image

from differ import refuse_equal

CUT = (640, 400)
ROOM = 80
ZOOM = 3


def largest_mask(mask, close):
    """The largest joined patch of a mask: its box and the patch itself (differ.py reads its outline)."""
    mask = cv2.morphologyEx(mask.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((close, close), np.uint8))
    count, labels, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    if count < 2:
        raise SystemExit("no mark was found")
    k = 1 + int(np.argmax(stats[1:, 4]))
    x, y, w, h, _ = stats[k]
    return (int(x), int(y), int(w), int(h)), labels == k


def largest(mask, close):
    return largest_mask(mask, close)[0]


def approved_patch(im):
    hsv = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2HSV)
    h, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    # OpenCV's hue runs 0 to 179: magenta crimson lies from 160 up and round to 4.
    return largest(((h >= 160) | (h <= 4)) & (s >= 70) & (v >= 60), 9)


def game_patch_mask(marked, bare):
    a = np.array(marked).astype(np.int16)
    b = np.array(bare).astype(np.int16)
    redder = (a[..., 0] - a[..., 1]) - (b[..., 0] - b[..., 1])
    return largest_mask((redder > 10) & np.any(np.abs(a - b) > 8, axis=-1), 15)


def game_patch(marked, bare):
    return game_patch_mask(marked, bare)[0]


def cut(im, box, size):
    cx, cy = box[0] + box[2] / 2, box[1] + box[3] / 2
    x0, y0 = int(round(cx - size[0] / 2)), int(round(cy - size[1] / 2))
    out = Image.new("RGB", size, (0, 0, 0))
    out.paste(im.crop((x0, y0, x0 + size[0], y0 + size[1])), (0, 0))
    return out


def main():
    argv = sys.argv[1:]
    i = argv.index("--out")
    out = argv[i + 1]
    del argv[i:i + 2]
    same = "--same-fixture" in argv
    if same:
        argv.remove("--same-fixture")
    if not argv or len(argv) % 4:
        raise SystemExit(__doc__)
    fixture = None
    if same:
        # The moments of one approved family show one fixture: its mark lies at one place in all of them. A
        # faint first moment can be missed by its colour, so the box of the middle size is taken for every row.
        boxes = sorted((approved_patch(Image.open(argv[k + 1]).convert("RGB")) for k in range(0, len(argv), 4)), key=lambda b: b[2] * b[3])
        fixture = boxes[len(boxes) // 2]
    # The lead's rule of Dec 3, 2026, 11:33 PM MT: the rows of a sheet are not one and the same still.
    # Row against row the game's stills; in a row the game's still against its approved moment.
    shown = [(argv[k], np.array(Image.open(argv[k]).convert("RGB"))) for k in range(0, len(argv), 4)]
    for line in refuse_equal(shown, "pairs"):
        print(line)
    for k, still in enumerate(shown):
        for line in refuse_equal([still, (argv[4 * k + 1], np.array(Image.open(argv[4 * k + 1]).convert("RGB")))], "pairs"):
            print(line)
    rows = []
    for k in range(0, len(argv), 4):
        still, approved, marked, bare = (Image.open(p).convert("RGB") for p in argv[k:k + 4])
        own = game_patch(marked, bare)
        box = fixture or approved_patch(approved)
        scale = max(own[2], own[3]) / max(box[2], box[3])
        approved = approved.resize((round(approved.width * scale), round(approved.height * scale)), Image.Resampling.LANCZOS)
        rows.append((still, own, approved, tuple(round(v * scale) for v in box), scale, argv[k]))
    size = (max([CUT[0]] + [r[1][2] + ROOM for r in rows]), max([CUT[1]] + [r[1][3] + ROOM for r in rows]))
    size = (size[0] - size[0] % ZOOM, size[1] - size[1] % ZOOM)
    small = (size[0] // ZOOM, size[1] // ZOOM)
    sheet = Image.new("RGB", (size[0] * 2, size[1] * 2 * len(rows)), (0, 0, 0))
    for n, (still, own, approved, box, scale, name) in enumerate(rows):
        for i, im in enumerate((cut(still, own, size), cut(approved, box, size))):
            sheet.paste(im, (i * size[0], n * 2 * size[1]))
            mid = im.crop(((size[0] - small[0]) // 2, (size[1] - small[1]) // 2, (size[0] + small[0]) // 2, (size[1] + small[1]) // 2))
            sheet.paste(mid.resize((small[0] * ZOOM, small[1] * ZOOM), Image.Resampling.NEAREST), (i * size[0], (n * 2 + 1) * size[1]))
        print(f"pairs: row {n + 1}: {name}: the game's mark {own[2]} x {own[3]} px at ({own[0]}, {own[1]}); the approved moment scaled by {scale:.4f}")
    sheet.save(out)
    print(f"pairs: {out}: {sheet.width} x {sheet.height}, {len(rows)} row(s), each cut {size[0]} x {size[1]}")


if __name__ == "__main__":
    main()
