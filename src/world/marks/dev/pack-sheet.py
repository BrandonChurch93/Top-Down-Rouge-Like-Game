"""A mark between the bodies of a pack, free and held under ice: the measure and the sheet (Q6's proof; BUILD-56 point 2).

    python3 src/world/marks/dev/pack-sheet.py --dir <stills> --window <wide|phoneUpright> --marks <tell|live>
        --lands <palest>,<darkest> --out <out.png>

`<stills>` holds pack-still.mjs's files and its FACTS.json: for each land the same moment with the marks and
with none, with no body, with the free pack and with the held one.

The sheet, for each land a pair of rows: the ring's pack and the lane's pack, each free (left) and held under
ice (right), at the page's own size (100%); under them the middle of each at 200%, each pixel two across. No
letter and no number is drawn on the picture.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT), for each
land and each of the two packs:
  - the stills set side by side differ, each from each (differ.py, `refuse_equal`): no sheet where two are one;
  - the floor: the median colour of the still with no body and no mark, and its luminance;
  - the pack: the bodies of the free pack are the joined patches the still with the free pack differs in from
    the bare floor, inside the pack's cut; they are counted; the pack's box is what they span;
  - the mark: the pixels of that box the marked still with no body differs in from the bare floor;
  - BETWEEN THE BODIES: the mark's pixels on which nothing of the free pack lies (no body, no shadow);
  - held: of those pixels, how many lie under nothing of the held pack (the mark there is the mark as built:
    counted, pixel for pixel), how many under ice where the mark still changes the picture, and how many where
    it changes nothing; and how much of the mark's own change is left over them all (the sum of what the mark
    changes with the held pack over the sum of what it changes on the bare floor);
  - the same two sums over the whole mark in the pack's box, free and held.
  - the three tests of the manager's BUILD-57, point 7 (ice_tests.py): (b) gap by gap between two neighbours
    of the free pack, whether a gap that shows the mark free still shows some of it held; (c) along the
    mark's edge and the edge of a hole inside it, where the edge is still told under each pack. `--judge`
    ends with a fault where a gap that shows the mark free shows none of it held (the sheet is written).
A pixel "differs" where a channel is NEAR or more levels of 255 apart: the measure's own, no number of the
game. It ends with a fault, and writes no sheet, where two stills are one, where a pack is not twelve
bodies, where a mark is not found in its pack, or where the sheet is 3,000,000 B or more.
Reads PIL, numpy and cv2.
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

from differ import refuse_equal
from ice_tests import bodies_of, edge_lines, edge_test, gaps_line, gaps_test

GROUND = (38, 38, 42)
GUTTER = 12
BIG = 2
# A channel this many levels of 255 apart, or more, and a pixel differs.
NEAR = 8
# The least a joined patch must hold to be a body (px): a speck of an antialiased edge is none.
SPECK = 40
# The cut about a pack, as a share of the still's shorter side: wide and high; and the cut at 200%.
CUT = (0.46, 0.36)
BODIES = 12
MOST = 3_000_000


def arg(name, default=None):
    if name not in sys.argv:
        if default is None:
            raise SystemExit(__doc__)
        return default
    return sys.argv[sys.argv.index(name) + 1]


def lum(rgb):
    c = np.asarray(rgb, dtype=np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float(0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2])


def change(a, b):
    """What differs between two cuts, pixel by pixel: the most a channel is apart."""
    return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=-1)


def main():
    folder = arg("--dir")
    window = arg("--window")
    marks = arg("--marks")
    lands = arg("--lands").split(",")
    out = arg("--out")
    facts = json.load(open(os.path.join(folder, "FACTS.json")))["stills"]
    lines = []
    tiles = []
    fails = 0
    for land in lands:
        def still(m, p):
            return np.array(Image.open(os.path.join(folder, f"{land}-{window}-{m}-{p}.png")).convert("RGB"))
        E, F = still(marks, "none"), still("none", "none")
        A, B = still(marks, "free"), still("none", "free")
        C, D = still(marks, "held"), still("none", "held")
        named = [(f"{land} {marks} no body", E), (f"{land} bare floor", F), (f"{land} {marks} free", A), (f"{land} no mark free", B), (f"{land} {marks} held", C), (f"{land} no mark held", D)]
        lines += refuse_equal(named, "pack sheet")
        med = np.median(F.reshape(-1, 3), axis=0)
        lines.append(f"pack sheet: {land} {window}: the bare floor's median colour #{int(med[0]):02X}{int(med[1]):02X}{int(med[2]):02X}, luminance {lum(med):.3f}")
        fact = next(f for f in facts if f["land"] == land and f["window"] == window and f["marks"] == marks and f["pack"] == "free")
        h, w = F.shape[:2]
        short = min(w, h)
        cw, ch = int(short * CUT[0]), int(short * CUT[1])
        row100, row200 = [], []
        for which, at in zip(("ring", "lane"), fact["packs"]):
            x0 = int(round(at["x"])) - cw // 2
            y0 = int(round(at["y"])) - ch // 2
            if x0 < 0 or y0 < 0 or x0 + cw > w or y0 + ch > h:
                raise SystemExit(f"pack sheet: the cut about the {which}'s pack leaves the still {land} {window}")
            cut = (slice(y0, y0 + ch), slice(x0, x0 + cw))
            e, f, a, b, c, d = (s[cut] for s in (E, F, A, B, C, D))
            lines += refuse_equal([(f"{land} {which} free cut", a), (f"{land} {which} held cut", c)], "pack sheet")
            free = change(b, f) >= NEAR
            held = change(d, f) >= NEAR
            n, _, stats, _ = cv2.connectedComponentsWithStats(free.astype(np.uint8), connectivity=8)
            bodies = [s for s in stats[1:] if s[cv2.CC_STAT_AREA] >= SPECK]
            if len(bodies) != BODIES:
                raise SystemExit(f"pack sheet: REFUSED: {land} {window} {which}: {len(bodies)} joined bodies in the free pack's cut, not {BODIES}")
            bx0 = min(s[cv2.CC_STAT_LEFT] for s in bodies)
            by0 = min(s[cv2.CC_STAT_TOP] for s in bodies)
            bx1 = max(s[cv2.CC_STAT_LEFT] + s[cv2.CC_STAT_WIDTH] for s in bodies)
            by1 = max(s[cv2.CC_STAT_TOP] + s[cv2.CC_STAT_HEIGHT] for s in bodies)
            box = np.zeros_like(free)
            box[by0:by1, bx0:bx1] = True
            whole = change(e, f)
            mark = (whole >= NEAR) & box
            if not mark.any():
                raise SystemExit(f"pack sheet: REFUSED: {land} {window} {which}: no mark is found in the pack's box")
            between = mark & ~free
            inFree = change(a, b)
            inHeld = change(c, d)
            clear = between & ~held
            same = int(np.count_nonzero(clear & np.all(c == e, axis=-1)))
            under = between & held
            veiled = under & (inHeld >= NEAR)
            hidden = under & (inHeld < NEAR)
            nb = int(between.sum())
            kept = float(inHeld[between].sum()) / float(whole[between].sum())
            keptUnder = float(inHeld[under].sum()) / float(whole[under].sum()) if under.any() else 1.0
            allFree = float(inFree[mark].sum()) / float(whole[mark].sum())
            allHeld = float(inHeld[mark].sum()) / float(whole[mark].sum())
            wide = [int(s[cv2.CC_STAT_WIDTH]) for s in bodies]
            lines.append(
                f"pack sheet: {land} {window} {marks} {which}: {len(bodies)} bodies in the free pack (each {min(wide)} to {max(wide)} px wide with its shadow), the pack's box {bx1 - bx0} x {by1 - by0} px; "
                f"the pack covers {int(free.sum())} px free and {int(held.sum())} px held ({held.sum() / free.sum():.2f} times); "
                f"the mark holds {int(mark.sum())} px of the box, {nb} of them between the free bodies ({nb / mark.sum():.1%}); "
                f"HELD, of those {nb}: {int(clear.sum())} under nothing ({clear.sum() / nb:.1%}; {same} of them the mark as built, pixel for pixel), "
                f"{int(veiled.sum())} under ice with the mark still changing the picture ({veiled.sum() / nb:.1%}), {int(hidden.sum())} with the mark changing nothing ({hidden.sum() / nb:.1%}); "
                f"under the ice the mark keeps {keptUnder:.1%} of its change, over all {nb} it keeps {kept:.1%}; "
                f"over the whole mark in the box: {allFree:.1%} of its change with the free pack, {allHeld:.1%} with the held one")
            # The three tests of BUILD-57, 7: (b) gap by gap, (c) along the mark's edge and its hole's (ice_tests.py).
            said, holds = gaps_line(gaps_test(bodies_of(free), between, inHeld))
            lines.append(f"pack sheet: {land} {window} {marks} {which}: {said}")
            fails += 0 if holds else 1
            for said in edge_lines(edge_test(whole >= NEAR, free, held, inFree, inHeld)):
                lines.append(f"pack sheet: {land} {window} {marks} {which}: {said}")
            row100 += [a, c]
            qx, qy = cw // (2 * BIG), ch // (2 * BIG)
            mid = (slice(ch // 2 - qy, ch // 2 + qy), slice(cw // 2 - qx, cw // 2 + qx))
            row200 += [np.kron(a[mid], np.ones((BIG, BIG, 1), dtype=np.uint8)), np.kron(c[mid], np.ones((BIG, BIG, 1), dtype=np.uint8))]
        tiles += [row100, row200]
    tw = max(t.shape[1] for row in tiles for t in row)
    th = max(t.shape[0] for row in tiles for t in row)
    cols = len(tiles[0])
    sheet = Image.new("RGB", (cols * tw + (cols + 1) * GUTTER, len(tiles) * th + (len(tiles) + 1) * GUTTER), GROUND)
    for j, row in enumerate(tiles):
        for i, t in enumerate(row):
            sheet.paste(Image.fromarray(t), (GUTTER + i * (tw + GUTTER), GUTTER + j * (th + GUTTER)))
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    if size >= MOST:
        os.remove(out)
        raise SystemExit(f"pack sheet: REFUSED: the sheet is {size} B, {MOST} B or more")
    for line in lines:
        print(line)
    print(f"pack sheet: {out}: {sheet.size[0]} x {sheet.size[1]} px, {size} B")
    print(f"pack sheet: TEST (b) fails in {fails} of {2 * len(lands)} packs" if fails else f"pack sheet: TEST (b) holds in all {2 * len(lands)} packs")
    if fails and "--judge" in sys.argv:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
