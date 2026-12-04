"""The proof that the pictures a sheet sets side by side are not one and the same (Q6's proof).

    python3 src/world/marks/dev/differ.py stills [--box <x0>,<y0>,<x1>,<y1>] <a.png> <b.png> [...]
    python3 src/world/marks/dev/differ.py shape <marked.png> <bare.png>
    python3 src/world/marks/dev/differ.py colour <RRGGBB> [--within <n>] [--box <x0>,<y0>,<x1>,<y1>] <still.png> [...]

The lead's rule of Dec 3, 2026, 11:33 PM MT: "every sheet that sets two states side by side (before and
after, on and off, two ranks, two windows, two cures) is made by a script that PROVES the stills differ
before the sheet is mailed (not equal pixel for pixel, and where the sheet claims a size or a place, that
size or place measured on the still itself)". pairs.py, sheet.py and rows.py call `refuse_equal` on what they
lay side by side and write no sheet where two of them are one picture; this tool measures by hand.

`stills`: every two of the pictures differ (in their size, or in so many pixels of the whole or of the box);
it ends with a fault where two are equal. `shape`: the mark of a still (the patch the marks turned redder
against `bare`, the same step with no mark: pairs.py's finder) read as a rectangle: its long way is the
patch's main axis, its two sides the median of the patch's reach across at each place along it, its two ends
the median of its reach along at each place across (a median: a body's outline that turned redder moves
neither); then, for each corner of that rectangle, how far the nearest pixel of the patch lies. A square
corner has its pixel at the corner; a round one stands back from it. `colour`: how many pixels of each
still are of a colour (each channel within <n> of it, 0 where no word is given) and the box they span.
Every number is read from the pictures; none is a number of the game. Reads PIL and numpy; `shape` cv2 too.
"""
import itertools
import sys

import numpy as np
from PIL import Image

# The share of the patch's length (and of its width) over which a side's (an end's) reach is read: its
# middle half, so that neither the ends nor the corners weigh on the median.
MIDDLE = (25, 75)


def load(path, box=None):
    im = Image.open(path).convert("RGB")
    return np.array(im.crop(box) if box else im)


def unlike(a, b):
    """How two pictures differ, in words; None where they are one and the same, pixel for pixel."""
    if a.shape != b.shape:
        return f"two sizes, {a.shape[1]} x {a.shape[0]} and {b.shape[1]} x {b.shape[0]}"
    n = int(np.count_nonzero(np.any(a != b, axis=-1)))
    return None if n == 0 else f"{n} of {a.shape[0] * a.shape[1]} px differ"


def refuse_equal(named, who):
    """`named`: (name, pixels) of each picture a sheet sets side by side. Ends the tool where two of them are
    one and the same picture; else hands back a line for each two, the proof that they differ."""
    lines = []
    for (na, a), (nb, b) in itertools.combinations(named, 2):
        how = unlike(a, b)
        if how is None:
            raise SystemExit(f"{who}: REFUSED: {na} and {nb} are one and the same picture, pixel for pixel: the sheet would show one state twice")
        lines.append(f"{who}: differ: {na} and {nb}: {how}")
    return lines


def box_of(argv):
    if "--box" not in argv:
        return None
    i = argv.index("--box")
    box = tuple(int(v) for v in argv[i + 1].split(","))
    del argv[i:i + 2]
    if len(box) != 4 or box[2] <= box[0] or box[3] <= box[1]:
        raise SystemExit(__doc__)
    return box


def stills(argv):
    box = box_of(argv)
    if len(argv) < 2:
        raise SystemExit(__doc__)
    for line in refuse_equal([(p, load(p, box)) for p in argv], "differ"):
        print(line)


def shape(argv):
    if len(argv) != 2:
        raise SystemExit(__doc__)
    from pairs import game_patch_mask
    box, mask = game_patch_mask(Image.open(argv[0]).convert("RGB"), Image.open(argv[1]).convert("RGB"))
    ys, xs = np.nonzero(mask)
    pts = np.stack([xs, ys], 1).astype(np.float64)
    mid = pts.mean(0)
    _, _, vt = np.linalg.svd(pts - mid, full_matrices=False)
    u, v = (pts - mid) @ vt[0], (pts - mid) @ vt[1]

    def reach(along, across):
        bins = np.round(along).astype(int)
        lows, highs = [], []
        for k in range(int(np.percentile(along, MIDDLE[0])), int(np.percentile(along, MIDDLE[1]))):
            sel = across[bins == k]
            if sel.size:
                lows.append(sel.min())
                highs.append(sel.max())
        return float(np.median(lows)), float(np.median(highs))

    v0, v1 = reach(u, v)
    u0, u1 = reach(v, u)
    gaps = sorted(float(np.sqrt((u - cu) ** 2 + (v - cv) ** 2).min()) for cu in (u0, u1) for cv in (v0, v1))
    print(f"differ: shape: {argv[0]}: the mark {box[2]} x {box[3]} px at ({box[0]}, {box[1]}); its own rectangle {u1 - u0:.1f} x {v1 - v0:.1f} px; "
          f"from each corner of that rectangle to the nearest pixel of the mark: {', '.join(f'{g:.1f}' for g in gaps)} px")


def colour(argv):
    box = box_of(argv)
    within = 0
    if "--within" in argv:
        i = argv.index("--within")
        within = int(argv[i + 1])
        del argv[i:i + 2]
    if len(argv) < 2 or len(argv[0]) != 6:
        raise SystemExit(__doc__)
    want = np.array([int(argv[0][k:k + 2], 16) for k in (0, 2, 4)], dtype=np.int16)
    x0, y0 = (box[0], box[1]) if box else (0, 0)
    for p in argv[1:]:
        m = np.all(np.abs(load(p, box).astype(np.int16) - want) <= within, axis=-1)
        ys, xs = np.nonzero(m)
        span = f"; they span x {int(xs.min()) + x0} to {int(xs.max()) + x0}, y {int(ys.min()) + y0} to {int(ys.max()) + y0}" if xs.size else ""
        print(f"differ: colour: {p}: {xs.size} px of #{argv[0].upper()} (each channel within {within}){span}")


def main():
    argv = sys.argv[1:]
    ways = {"stills": stills, "shape": shape, "colour": colour}
    if not argv or argv[0] not in ways:
        raise SystemExit(__doc__)
    ways[argv[0]](argv[1:])


if __name__ == "__main__":
    main()
