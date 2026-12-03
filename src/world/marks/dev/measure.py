"""What the approved lane (FX6-3, the sweeping band) is painted in, measured off its three moments (Q6).

    python3 src/world/marks/dev/measure.py <FX6-3_m1.png> <FX6-3_m2.png> <FX6-3_m3.png>

kit/00-README.md l.46: "Words and an approved picture disagree: the picture wins." The plan writes the fill of
a front as `Core stroke` at 0.82 (GAME-PLAN-settings.md l.137); the approved moments show the ground through
it. This reads, in the part of the lane no body stands on (from 0.28 to 0.66 of its length, the middle
six tenths of its width):
  - the wash ahead of the head (moment 1) against the floor beside the lane, as a strength of `Translucent fill`;
  - the fill behind the head at its tail (moment 3, where the head is far) against the floor beside the lane
    and against the wash of moment 1 at the same place, as a strength of `Core stroke`;
  - the brightening toward the head (moment 2 against moment 3 at the same place), as a strength of
    `Bright interior motion` laid over the fill, by the distance behind the head in shares of the lane's length;
  - the colour of the outer edge line and of the line inside it (the medians over the long sides).
A strength is the least-squares share a of `colour` in `seen = under + a x (colour - under)` over the three
channels. The palette is read from the plan's own table. The floor beside the lane is the median of the two
strips just above and just below it at the same place along it.
"""
import re
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
SPAN = (0.28, 0.66)
STEP = 10


def palette(name="default"):
    lines = (ROOT / "game-plan" / "GAME-PLAN-settings.md").read_text().splitlines()
    for i, line in enumerate(lines):
        if line.startswith("| Palette (`danger_mark_palette`)"):
            heads = [c.strip() for c in line.strip("|").split("|")]
            for row in lines[i + 2:]:
                cells = [c.strip() for c in row.strip("|").split("|")]
                if cells[0].startswith(f"`{name}`"):
                    def colour(head):
                        k = next(n for n, h in enumerate(heads) if h.startswith(head))
                        value = re.search(r"#([0-9A-Fa-f]{6})", cells[k]).group(1)
                        return np.array([int(value[j:j + 2], 16) for j in (0, 2, 4)], dtype=float)
                    return {w: colour(w) for w in ("Dark outer rim", "Core stroke", "Translucent fill", "Bright interior motion")}
    raise SystemExit("the plan's table of palettes was not found")


def lane(im):
    """The lane's box. Along it: the largest joined patch of the danger colour (a body in a red cloak may
    widen it across, so the across is read again). Across it: from the first to the last row that is an
    edge line (the full crimson) over most of the part no body stands on."""
    hsv = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_RGB2HSV)
    h, s, v = (hsv[..., i].astype(int) for i in range(3))
    red = (h >= 160) | (h <= 4)
    mask = (red & (s >= 70) & (v >= 60)).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    _, _, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    x, y, w, hh, _ = stats[1 + int(np.argmax(stats[1:, 4]))]
    cols = slice(x + round(w * SPAN[0]), x + round(w * SPAN[1]))
    line = (red & (s >= 190) & (v >= 150))[y - 8:y + hh + 8, cols].mean(axis=1) > 0.6
    rows = np.nonzero(line)[0]
    return int(x), int(y - 8 + rows[0]), int(w), int(rows[-1] - rows[0] + 1)


def profile(im, box):
    """share along the lane -> (inside, floor beside)"""
    x, y, w, hh = box
    out = {}
    for k in range(int(SPAN[0] * 100), int(SPAN[1] * 100) + 1, 2):
        cx = x + round(w * k / 100)
        cols = slice(cx - STEP // 2, cx + STEP // 2 + 1)
        inside = np.median(im[y + round(hh * .2):y + round(hh * .8), cols].reshape(-1, 3), axis=0)
        beside = np.median(np.concatenate([im[y - 26:y - 8, cols].reshape(-1, 3), im[y + hh + 8:y + hh + 26, cols].reshape(-1, 3)]), axis=0)
        out[k] = (inside, beside)
    return out


def strength(seen, under, colour):
    d, c = seen - under, colour - under
    return float(np.sum(d * c) / np.sum(c * c))


def head(im, box):
    """The head's place as a share of the lane's length: the brightest column of the span."""
    x, y, w, hh = box
    rows = slice(y + round(hh * .2), y + round(hh * .8))
    best = max(range(x + round(w * .05), x + round(w * .98)), key=lambda cx: float(np.median(im[rows, cx].min(axis=-1))))
    return (best - x) / w


def hexa(c):
    return "#" + "".join(f"{int(round(v)):02X}" for v in c)


def main():
    files = sys.argv[1:4]
    if len(files) != 3:
        raise SystemExit(__doc__)
    pal = palette()
    ims = [np.array(Image.open(f).convert("RGB")).astype(float) for f in files]
    boxes = [lane(im) for im in ims]
    heads = [head(im, b) for im, b in zip(ims, boxes)]
    prof = [profile(im, b) for im, b in zip(ims, boxes)]
    for n, (b, h) in enumerate(zip(boxes, heads)):
        print(f"measure: moment {n + 1}: the lane {b[2]} x {b[3]} px at ({b[0]}, {b[1]}); the head at {h:.2f} of its length")
    ahead = [k for k in prof[0] if k / 100 > heads[0] + 0.04]
    wash = np.median([strength(prof[0][k][0], prof[0][k][1], pal["Translucent fill"]) for k in ahead])
    print(f"measure: the wash ahead of the head (moment 1, {len(ahead)} places): `Translucent fill` at {wash:.2f} against the floor beside")
    tail = [k for k in prof[2] if k / 100 < heads[2] - 0.30]
    over_floor = np.median([strength(prof[2][k][0], prof[2][k][1], pal["Core stroke"]) for k in tail])
    both = [k for k in tail if k in ahead]
    over_wash = np.median([strength(prof[2][k][0], prof[0][k][0], pal["Core stroke"]) for k in both])
    print(f"measure: the fill at its tail (moment 3, {len(tail)} places): `Core stroke` at {over_floor:.2f} against the floor beside; at {over_wash:.2f} against the wash of moment 1 at the same place ({len(both)} places)")
    print("measure: the brightening to the head (moment 2 against moment 3 at the same place): `Bright interior motion` over the fill, by the distance behind the head in shares of the lane's length:")
    for k in sorted(prof[1]):
        behind = heads[1] - k / 100
        if behind < 0.015 or k not in prof[2] or k / 100 > heads[2] - 0.30:
            continue
        print(f"measure:   {behind:.2f} behind: {strength(prof[1][k][0], prof[2][k][0], pal['Bright interior motion']):.2f}")
    for n, (im, b) in enumerate(zip(ims, boxes)):
        x, y, w, hh = b
        cols = slice(x + round(w * SPAN[0]), x + round(w * SPAN[1]))
        # The two lines of a long side, on the medians of the rows at the upper rim: the outer edge line is
        # the row that is reddest (red less green), the line inside it the lightest row under that one.
        rows = np.array([np.median(im[r, cols], axis=0) for r in range(y - 6, y + round(hh * .3))])
        red = rows[:, 0] - rows[:, 1]
        e = int(np.argmax(red))
        wide = int(np.count_nonzero(red > red[e] * .75))
        i = e + int(np.argmax(rows[e:, :].min(axis=1)))
        print(f"measure: moment {n + 1}: the outer edge line {hexa(rows[e])}, {wide} px wide of the lane's {hh} px across; the line inside it {hexa(rows[i])}; "
              f"the plan's `Dark outer rim` is {hexa(pal['Dark outer rim'])}, its `Core stroke` {hexa(pal['Core stroke'])}, its `Bright interior motion` {hexa(pal['Bright interior motion'])}")


main()
