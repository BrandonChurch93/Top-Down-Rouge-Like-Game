#!/usr/bin/env python3
"""The sheet of a holed mark's pale line (kit/addenda/029-the-pale-line-of-a-danger-mark.md rule 7: "a holed
mark wears the line on its outer edge and on the hole's edge alike: one sheet of it with your hand-in, and I
look before it lands"; the lead's ruling of Dec 4, 2026, 9:01 PM MT: "above the bodies each edge wears what
it wears under them, part for part: the outer edge the palettes pale colour, a holes sides the strips thin
ivory line"; "no holed mark wears the line in the game until the makers naming; the sheet of rule 7 is the
dev pages stand-in and says so").

  python3 src/world/marks/dev/line-holed.py --dir <stills of dev/pack-still.mjs --lay holed --lines pale> --window <name>
      [--land LA1] --out "<path with <W>x<H>>"

THE STILLS (dev/pack-still.mjs, the page dev/pack.ts): a ring with a strip cut out of it (the rules' own
holed shape, laid by the page: no attack of the game lays it on a land with a pack), four Gargoyle Hounds on
its outer line and one on each long side of the strip. `<land>-<window>-<tell|live>-<free|held>.png` is the
picture as built, `...-rim-pale.png` the same with the line laid by the game's own painter (paint.ts, an
item with `line`, no maker: the line whole), `<land>-<window>-<tell|live>-none.png` the mark with no body.

WHAT IS MEASURED, on the drawn stills alone:
  the line        the pixels in which the still of the line differs from the picture as built;
  its colours     the two colours those pixels wear most; each pixel is told to the nearer of the two;
  part for part   of the line's pixels, how many wear the very colour the mark's own edge wears at that
                  pixel on the still with no body (the edge under the bodies, seen bare): the line above the
                  bodies is the edge under them where that holds;
  where           the pale pixels' distance from the ring's middle (the middle of the mark's own reach on
                  the still with no body), and the ivory pixels' distance from the straight line fitted
                  through each of their two sides.
The tool REFUSES a sheet where the line changed nothing, where it wears one colour alone, where a pixel of
it wears a colour the bare mark's edge does not wear within NEAR px, or where two pictures set side by side
are one (dev/differ.py).

THE SHEET: a row a state (the tell on a free pack, the strike on a free pack, the strike on a pack held
under ice); left to right the picture as built and the line at 100 percent, then a body on the outer edge
and a body on the hole's side, each as built and with the line, at CLOSE_BIG times. The columns' names
stand in a band on top and each row's name above it; no word is laid on a picture.

The numbers here are the measure's own and none is a number of the game.
"""
import importlib.util
import os
import sys

import cv2
import numpy as np

from differ import refuse_equal

_spec = importlib.util.spec_from_file_location("cure_sheet", os.path.join(os.path.dirname(os.path.abspath(__file__)), "cure-sheet.py"))
sheet = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(sheet)

WHO = "line holed"
# The cut about the mark: this many px about the mark's own reach, each way.
ABOUT = 40
# A close cut: this many px across, and each pixel this many across on the sheet.
CLOSE = 64
CLOSE_BIG = 3
# A pixel of the line must find its colour on the bare mark's still within this many px.
NEAR = 1
# A row: the page's word for the mark's state, the pack's, and the row's name.
ROWS = (
    ("tell", "free", "the tell, the pack free"),
    ("live", "free", "the strike, the pack free"),
    ("live", "held", "the strike, the pack held under ice (the line lies above the ice)"),
)
COLUMNS = ("as built", "the line above the bodies", "outer edge, as built", "outer edge, the line", "hole's side, as built", "hole's side, the line")
SAYS = "DEV PAGE'S STAND-IN: a ring with a strip cut out, no maker; no holed mark wears the line in the game yet. At 100 percent; the four close cuts, each on a body, at 300"


def fault(words):
    raise SystemExit(f"{WHO}: {words}")


def colours_of(pixels):
    """The two colours these pixels wear most."""
    found, counts = np.unique(pixels.reshape(-1, 3), axis=0, return_counts=True)
    order = np.argsort(-counts)
    first = tuple(int(c) for c in found[order[0]])
    for i in order[1:]:
        c = tuple(int(v) for v in found[i])
        if max(abs(a - b) for a, b in zip(c, first)) > sheet.WITHIN:
            return first, c
    return first, None


def biggest(mask):
    """The middle of the biggest joined patch of a mask."""
    count, _, stats, mids = cv2.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=8)
    if count < 2:
        return None
    i = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    return int(round(mids[i][0])), int(round(mids[i][1]))


def close(still, mid):
    box = sheet.clamp((mid[0] - CLOSE // 2, mid[1] - CLOSE // 2, mid[0] + CLOSE // 2, mid[1] + CLOSE // 2), still.shape)
    return cv2.resize(sheet.cut(still, box), None, fx=CLOSE_BIG, fy=CLOSE_BIG, interpolation=cv2.INTER_NEAREST)


def row(directory, land, window, marks, pack, name):
    who = f"{land} {window} {marks} {pack}"
    stem = os.path.join(directory, f"{land}-{window}-{marks}")
    built, lined, bare, floor = (sheet.load(p) for p in (f"{stem}-{pack}.png", f"{stem}-{pack}-rim-pale.png", f"{stem}-none.png", os.path.join(directory, f"{land}-{window}-none-none.png")))
    line = sheet.changed(built, lined)
    if not line.any():
        fault(f"{who}: the line changed no pixel of the picture as built: no line was laid over a body")
    pale, ivory = colours_of(lined[line])
    if ivory is None:
        fault(f"{who}: the line wears one colour alone, {pale}: a holed mark's line wears two")
    # The redder of the two is the palette's pale, the other the hole's ivory: told by the still, said in the print.
    if pale[1] > ivory[1]:
        pale, ivory = ivory, pale
    d_pale = np.abs(lined.astype(int) - np.array(pale)).max(axis=-1)
    d_ivory = np.abs(lined.astype(int) - np.array(ivory)).max(axis=-1)
    is_pale = line & (d_pale <= d_ivory)
    is_ivory = line & ~is_pale
    exact = int(np.count_nonzero(line & np.all(lined == bare, axis=-1)))
    # Each pixel of the line finds its colour on the bare mark's still within NEAR px.
    grow = np.ones((2 * NEAR + 1, 2 * NEAR + 1), np.uint8)
    lost = 0
    for mask, colour in ((is_pale, pale), (is_ivory, ivory)):
        there = cv2.dilate(sheet.near(bare, colour).astype(np.uint8), grow) > 0
        lost += int(np.count_nonzero(mask & sheet.near(lined, colour) & ~there))
    # Where: the ring's middle is the middle of the mark's own reach on the still with no body.
    mark = sheet.changed(bare, floor)
    ys, xs = np.nonzero(mark)
    mid = ((xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2)
    py, px = np.nonzero(is_pale)
    far = np.hypot(px + 0.5 - mid[0], py + 0.5 - mid[1])
    outer = (xs.max() + 1 - xs.min()) / 2
    on_outer = far > outer / 2
    iy, ix = np.nonzero(is_ivory)
    pts = np.column_stack([ix + 0.5, iy + 0.5]).astype(np.float32)
    # The two sides: the ivory pixels told into two heaps, a straight line fitted through each.
    _, heap, _ = cv2.kmeans(pts, 2, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 50, 0.1), 5, cv2.KMEANS_PP_CENTERS)
    heap = heap.ravel()
    fits, sides, spread = [], [], []
    for k in (0, 1):
        own = pts[heap == k]
        sides.append(own)
        if len(own) < 2:
            continue
        vx, vy, x0, y0 = (float(v) for v in cv2.fitLine(own, cv2.DIST_L2, 0, 0.01, 0.01).ravel())
        off = (own[:, 0] - x0) * -vy + (own[:, 1] - y0) * vx
        fits.append((vx, vy, x0, y0))
        spread.append(float(off.max() - off.min()))
    if len(fits) < 2:
        fault(f"{who}: the ivory lies on one side of the hole alone: no body stands on the other")
    turn = float(np.degrees(np.arccos(min(1.0, abs(fits[0][0] * fits[1][0] + fits[0][1] * fits[1][1])))))
    apart = abs((fits[1][2] - fits[0][2]) * -fits[0][1] + (fits[1][3] - fits[0][3]) * fits[0][0])
    print(f"{WHO}: {who}: the line changed {int(line.sum())} px of the picture as built; its colours as drawn: {pale} on {int(is_pale.sum())} px (the palette's pale) and {ivory} on {int(is_ivory.sum())} px (the hole's ivory); "
          f"PART FOR PART: {exact} of {int(line.sum())} px wear the very colour the mark's own edge wears at that pixel on the still with no body ({100 * exact / line.sum():.1f}%); "
          f"{lost} px in one of the two colours find it nowhere within {NEAR} px on that still")
    print(f"{WHO}: {who}: WHERE: the mark's reach on the still with no body ({xs.min()}, {ys.min()}) to ({xs.max()}, {ys.max()}), its middle ({mid[0]:.1f}, {mid[1]:.1f}); "
          f"the pale pixels lie {far[on_outer].min():.1f} to {far[on_outer].max():.1f} px from it on the outer edge ({int(on_outer.sum())} px; the reach's half width {outer:.1f} px)"
          + (f" and {far[~on_outer].min():.1f} to {far[~on_outer].max():.1f} px on the inner ({int((~on_outer).sum())} px)" if (~on_outer).any() else " and none on the inner (no body lies on it)")
          + f"; the ivory pixels lie in two straight lines ({len(sides[0])} and {len(sides[1])} px), {apart:.1f} px apart, {turn:.1f} degrees off each other, each {max(spread) + 1:.0f} px or fewer across")
    if lost:
        fault(f"{who}: {lost} px of the line wear a colour the bare mark's edge does not wear within {NEAR} px: the line is not the mark's own edge there")
    box = sheet.fit(sheet.clamp((xs.min() - ABOUT, ys.min() - ABOUT, xs.max() + 1 + ABOUT, ys.max() + 1 + ABOUT), built.shape), built.shape, "the mark")
    at_outer = biggest(is_pale)
    at_hole = biggest(is_ivory)
    cells = [sheet.cut(built, box), sheet.cut(lined, box), close(built, at_outer), close(lined, at_outer), close(built, at_hole), close(lined, at_hole)]
    print(f"{WHO}: {who}: the cut ({box[0]}, {box[1]}) to ({box[2]}, {box[3]}) at 100 percent; the close cuts {CLOSE} x {CLOSE} px at {CLOSE_BIG * 100} percent about ({at_outer[0]}, {at_outer[1]}) on the outer edge and ({at_hole[0]}, {at_hole[1]}) on the hole's side")
    for a, b in ((0, 1), (2, 3), (4, 5)):
        for words in refuse_equal([(f"{who}, {COLUMNS[a]}", cells[a]), (f"{who}, {COLUMNS[b]} ({b})", cells[b])], WHO):
            print(words)
    return cells, name


def main(argv):
    directory, window, out = sheet.arg("--dir", argv), sheet.arg("--window", argv), sheet.arg("--out", argv)
    land = sheet.arg("--land", argv, "LA1")
    rows, names = [], []
    for i, (marks, pack, name) in enumerate(ROWS):
        cells, said = row(directory, land, window, marks, pack, name)
        rows.append(cells)
        names.append(f"{said}. {SAYS}" if i == 0 else said)
    # No two rows are one state: the pictures as built differ, and the lines.
    for col in (0, 1):
        if len({r[col].shape for r in rows}) == 1:
            for words in refuse_equal([(f"{n}, {COLUMNS[col]}", r[col]) for r, n in zip(rows, names)], WHO):
                print(words)
    sheet.lay_sheet(rows, out, COLUMNS, names)


if __name__ == "__main__":
    main(sys.argv[1:])
