"""The land's smallest mark under the densest pack the cap allows, free and held: the measure and the sheet.

    python3 src/world/marks/dev/dense-sheet.py --dir <stills> --window <wide|phoneUpright> --marks <tell|live>
        --lands <palest>,<darkest> --out <out.png> [--judge]

The manager's BUILD-57, point 7 (a) (work/manager/BUILD-57.md l.43): "No mark is hidden whole by held bodies:
the smallest mark of the land under the densest pack the cap allows is on the sheet." `<stills>` holds
pack-still.mjs's files of `--lay dense` and its FACTS.json: for each land the same moment with the mark and
with none, with no body, with the free pack and with the held one. What the pack and the mark are is said
in dev/pack-places.ts.

The sheet, for each land a pair of rows. Above, at the page's own size (100%): the mark on the bare floor,
under the free pack and under the held one, cut about the mark so wide that the pack is seen to stand all
about it. Under it the mark's own box at 200%, each pixel two across, the same three. No letter and no
number is drawn on the picture.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the stills set side by side differ, each from each (differ.py, `refuse_equal`): no sheet where two are one;
  - the floor: the median colour of the still with no body and no mark, and its luminance;
  - the mark: the largest joined patch the marked still with no body differs in from the bare floor, its
    box and its pixels;
  - the pack: what the still with each pack differs in from the bare floor inside the 100% cut, as a share
    of that cut (the bodies of a pack this dense are one patch and are not counted on the picture: how many
    were laid is STATED by the page, in FACTS.json);
  - TEST (a) (ice_tests.py): how many of the mark's pixels still differ with the free pack and with the held
    one, and how much of the mark's own change is left; the test FAILS where fewer than SPECK of them
    differ with the held one (a few pixels of a rim are no sight of a mark);
  - TEST (c): along the mark's edge, where it is still told under each pack.
`--judge` ends with a fault where test (a) fails (the sheet is written). It ends with a fault, and writes no
sheet, where two stills are one, where no mark is found, where the cut leaves the still, or where the sheet
is 3,000,000 B or more.
Reads PIL, numpy and cv2.
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

from differ import refuse_equal
from ice_tests import NEAR, SPECK, change, edge_lines, edge_test, whole_test

GROUND = (38, 38, 42)
GUTTER = 12
BIG = 2
# The 100% cut: this many times the longer side of the mark's box, wide and high; the 200% cut: the mark's
# box and this many px about it.
ABOUT = 2.6
MARGIN = 12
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
        lines += refuse_equal(named, "dense sheet")
        med = np.median(F.reshape(-1, 3), axis=0)
        lines.append(f"dense sheet: {land} {window}: the bare floor's median colour #{int(med[0]):02X}{int(med[1]):02X}{int(med[2]):02X}, luminance {lum(med):.3f}")
        fact = next(f for f in facts if f["land"] == land and f["window"] == window and f["marks"] == marks and f["pack"] == "free")
        h, w = F.shape[:2]
        # The mark, found on the picture: the largest joined patch the mark alone changes.
        n, label, stats, _ = cv2.connectedComponentsWithStats((change(E, F) >= NEAR).astype(np.uint8), connectivity=8)
        if n < 2:
            raise SystemExit(f"dense sheet: REFUSED: {land} {window}: no mark is found on the bare floor")
        big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        if stats[big, cv2.CC_STAT_AREA] < SPECK:
            raise SystemExit(f"dense sheet: REFUSED: {land} {window}: no mark is found on the bare floor")
        mx, my, mw, mh = (int(stats[big, k]) for k in (cv2.CC_STAT_LEFT, cv2.CC_STAT_TOP, cv2.CC_STAT_WIDTH, cv2.CC_STAT_HEIGHT))
        side = int(round(max(mw, mh) * ABOUT))
        x0 = mx + mw // 2 - side // 2
        y0 = my + mh // 2 - side // 2
        if x0 < 0 or y0 < 0 or x0 + side > w or y0 + side > h:
            raise SystemExit(f"dense sheet: REFUSED: the cut about the mark leaves the still {land} {window}")
        cut = (slice(y0, y0 + side), slice(x0, x0 + side))
        e, f, a, b, c, d = (s[cut] for s in (E, F, A, B, C, D))
        lines += refuse_equal([(f"{land} mark alone cut", e), (f"{land} free cut", a), (f"{land} held cut", c)], "dense sheet")
        mark = label[cut] == big
        whole = change(e, f)
        free = change(b, f) >= NEAR
        held = change(d, f) >= NEAR
        inFree = change(a, b)
        inHeld = change(c, d)
        t = whole_test(mark, inFree, inHeld, whole)
        fails += 1 if t["hiddenWhole"] else 0
        lines.append(
            f"dense sheet: {land} {window} {marks}: the pack as laid, STATED by the page: {fact['enemies']} bodies (the setting {fact.get('cap', '?')}); "
            f"MEASURED in the cut of {side} x {side} px about the mark: the free pack covers {free.mean():.1%} of it, the held one {held.mean():.1%}; "
            f"the mark's box {mw} x {mh} px, {t['px']} px of mark; "
            f"TEST (a): with the free pack {t['seenFree']} of them still differ ({t['seenFree'] / t['px']:.1%}) and the mark keeps {t['keptFree']:.1%} of its change; "
            f"with the held pack {t['seenHeld']} still differ ({t['seenHeld'] / t['px']:.1%}) and it keeps {t['keptHeld']:.1%}"
            + (f": FAILS, the held pack hides the mark whole (fewer than {SPECK} px of it differ)" if t["hiddenWhole"] else ": HOLDS, the mark is not hidden whole")
            + (f"; the FREE pack hides it whole too" if t["hiddenFree"] else ""))
        for said in edge_lines(edge_test(mark, free, held, inFree, inHeld)):
            lines.append(f"dense sheet: {land} {window} {marks}: {said}")
        bx0, by0 = max(mx - x0 - MARGIN, 0), max(my - y0 - MARGIN, 0)
        box = (slice(by0, min(my - y0 + mh + MARGIN, side)), slice(bx0, min(mx - x0 + mw + MARGIN, side)))
        tiles.append([e, a, c])
        tiles.append([np.kron(s[box], np.ones((BIG, BIG, 1), dtype=np.uint8)) for s in (e, a, c)])
    tw = max(t.shape[1] for row in tiles for t in row)
    th = [max(t.shape[0] for t in row) for row in tiles]
    cols = len(tiles[0])
    sheet = Image.new("RGB", (cols * tw + (cols + 1) * GUTTER, sum(th) + (len(tiles) + 1) * GUTTER), GROUND)
    y = GUTTER
    for j, row in enumerate(tiles):
        for i, t in enumerate(row):
            sheet.paste(Image.fromarray(t), (GUTTER + i * (tw + GUTTER) + (tw - t.shape[1]) // 2, y))
        y += th[j] + GUTTER
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    if size >= MOST:
        os.remove(out)
        raise SystemExit(f"dense sheet: REFUSED: the sheet is {size} B, {MOST} B or more")
    for line in lines:
        print(line)
    print(f"dense sheet: {out}: {sheet.size[0]} x {sheet.size[1]} px, {size} B")
    print(f"dense sheet: TEST (a) fails on {fails} of {len(lands)} floors" if fails else f"dense sheet: TEST (a) holds on all {len(lands)} floors")
    if fails and "--judge" in sys.argv:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
