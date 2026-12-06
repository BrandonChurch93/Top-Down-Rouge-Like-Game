"""A SWEPT CONE'S EDGE: the bare pixels in its fill, counted on the drawn stills (the lead's cure (b) of Dec 6,
2026, 3:15 AM MT: "the single pixels along the entering side's join: none").

    python3 src/world/marks/dev/sweep-holes.py --stills out/work/marks/sweep [--windows wide,phoneUpright] [--cards V1,V5]

Reads the stills of dev/sweep-still.mjs: at each share shot, the still with the edge and its fill against the
still with the edge alone. A px of the fill is one the two differ in. A HOLE is a px the two do not differ
in while at least 20 of the 25 px about it are of the fill: a place inside the fill no piece was cut to. A
DOUBLE is a px of the fill that lies off what one laying owes it by over 0.4 of that laying's step (a
second laying lies off by about 0.7 of it at the fill's strength): the one colour and share of the fill are
read from the stills themselves, a line a channel, and a px whose step is under 12 is not asked. WHAT STANDS OVER THE MARKS (the
rider, a body, a pointer) is no place of the fill: a px that today's cone at the same share leaves as the
bare floor's still has it, though the cone's wash lies there, is of such a thing, and no px within 5 px of
one is asked; nor is a box about the rider's feet (the rider's shadow lets the marks through). Says each hole and double with its place, and ends with the sums; it leaves with 1 where
either is not 0.
Reads PIL and numpy. Every number is read from the pictures; the three above are the tool's own.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image

ABOUT, MOST_OF, OVER, LEAST, NEAR = 2, 20, 0.4, 12, 5
# The box about the rider's feet that is not asked, in L: to each side, above, below.
RIDER = (0.7, 0.4, 0.35)


def window_sum(a, k):
    """The sum of each px's (2k+1) square, by a summed table."""
    p = np.pad(a, k + 1, mode="constant")[:-1, :-1].cumsum(0).cumsum(1)
    n = 2 * k + 1
    return p[n:, n:] - p[:-n, n:] - p[n:, :-n] + p[:-n, :-n]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stills", required=True)
    ap.add_argument("--windows", default="")
    ap.add_argument("--cards", default="")
    a = ap.parse_args()
    facts = json.load(open(os.path.join(a.stills, "FACTS.json")))["stills"]
    windows = [w for w in a.windows.split(",") if w]
    cards = [c for c in a.cards.split(",") if c]
    filled = [s for s in facts if s.get("edge") == "filled" and not s.get("live") and (not windows or s["window"] in windows) and (not cards or s["card"] in cards)]
    if not filled:
        sys.exit("no still of the edge with its fill among the facts")
    holes = doubles = masked = 0
    worst = 0.0
    for s in filled:
        bare = s["file"].replace("-filled-", "-bare-")
        if not os.path.exists(bare):
            sys.exit(f"no still of the edge alone beside {s['file']}")
        f = np.asarray(Image.open(s["file"]).convert("RGB")).astype(np.int64)
        b = np.asarray(Image.open(bare).convert("RGB")).astype(np.int64)
        step = np.abs(f - b).sum(2)
        of_fill = (step > 0).astype(np.int64)
        about = window_sum(of_fill, ABOUT)
        today = s["file"].replace("-filled-", "-today-")
        floor = s["file"][: s["file"].rindex("-filled-")] + "-floor.png"
        for need in (today, floor):
            if not os.path.exists(need):
                sys.exit(f"no still {need}")
        t = np.asarray(Image.open(today).convert("RGB")).astype(np.int64)
        g = np.asarray(Image.open(floor).convert("RGB")).astype(np.int64)
        washed = (np.abs(t - g).sum(2) > 0).astype(np.int64)
        # Over the marks: not washed, in the midst of the wash; and all within NEAR px of such a px.
        over = ((washed == 0) & (window_sum(washed, 6) >= 40)).astype(np.int64)
        # And the rider with the shadow under it, which lets the marks through: a box about the rider's feet.
        rx, ry, L = s["rider"]["x"], s["rider"]["y"], s["pxPerL"]
        x0, x1 = max(0, int(rx - RIDER[0] * L)), int(rx + RIDER[0] * L) + 1
        y0, y1 = max(0, int(ry - RIDER[1] * L)), int(ry + RIDER[2] * L) + 1
        over[y0:y1, x0:x1] = 1
        kept = window_sum(over, NEAR) == 0
        masked += int((of_fill == 1).sum() - ((of_fill == 1) & kept).sum())
        hole = (of_fill == 0) & (about >= MOST_OF) & kept
        # The fill's colour and strength, read from the px well inside it: a px of the fill is the px without
        # it drawn toward one colour by one share, so each channel lies on one line over the px without it.
        inside = (of_fill == 1) & (about == (2 * ABOUT + 1) ** 2) & (window_sum(over, NEAR + ABOUT) == 0)
        ys, xs = np.nonzero(inside)
        dbl = []
        if len(ys) > 100:
            was = b[ys, xs].astype(float)
            got = f[ys, xs].astype(float)
            owed = np.zeros_like(got)
            once = np.zeros(len(ys))
            for ch in range(3):
                keep, colour = np.polyfit(was[:, ch], got[:, ch], 1)
                owed[:, ch] = keep * was[:, ch] + colour
                once += np.abs(owed[:, ch] - was[:, ch])
            off = np.abs(got - owed).sum(1)
            hit = (once >= LEAST) & (off > OVER * once)
            dbl = list(zip(xs[hit].tolist(), ys[hit].tolist()))
            worst = max(worst, float((off[once >= LEAST] / once[once >= LEAST]).max()) if (once >= LEAST).any() else 0.0)
        hy, hx = np.nonzero(hole)
        hs = list(zip(hx.tolist(), hy.tolist()))
        holes += len(hs)
        doubles += len(dbl)
        print(f"{s['window']} {s['card']} share {s['share']}: px of the fill {int(of_fill.sum())}, holes {len(hs)} {hs[:8]}, doubles {len(dbl)} {dbl[:8]}")
    print(f"SUM: {len(filled)} stills, holes {holes}, doubles {doubles}; px of the fill not asked (a thing stands over the marks there): {masked}; the px farthest off one laying lies off by {worst:.2f} of its step")
    sys.exit(1 if holes or doubles else 0)


if __name__ == "__main__":
    main()
