"""The cure's one sheet: a danger mark's pale edge laid again above the bodies, LESS ITS MAKER.

    python3 src/world/marks/dev/cure-one.py --window <wide|phoneUpright>
        --dense <stills of pack-still.mjs --lay dense --lines pale,pale-nomaker,pale-box,pale-bare> --land <LA1>
        --rides <stills of still.mjs --painted and --rim pale [--rim-show nomaker|box|bare]> --strike <step> --tell <step>
        --out <out.png>

The lead's ruling of Dec 4, 2026, 4:34 PM MT: "THE PALE LINE ALONE, the mark's own pale edge at its own width
..., drawn once more above the bodies, their status marks and their ice, under the health marks, the take
rings and the knight; NEVER THE WHOLE RIM; NEVER ACROSS THE MARK'S OWN MAKER. ... no line at all is laid on a
mark's tick where the mark lies whole inside its maker's box ..., so the hoop never shows. ... ONE SHEET FIRST
on those bodies, the densest pack and the stored ride's two worst ticks, wide and upright phone, before the
hand-in." And of 4:56 PM MT: "the pale edge cut by that box with your own hole's cut ... The fault you name
(the cut is the picture's box, so the line stops a few px short of the silhouette at its clear corners) is
judged on the one sheet".

The sheet has three columns, left to right: the picture AS BUILT; THE CURE, the pale line less its maker;
the pale line WHOLE, as if nobody had made the mark (the earlier sheet's line, to hold the cut against).
No letter and no number is drawn on a picture: the three columns' names stand in a band on top and each of the
four rows' names in a band above it (the lead's word of Dec 4, 2026, 6:52 PM MT). The rows, a pair each: the cut about the mark at the page's
own size (100%); under it the maker's box with CLOSE_ABOUT px about it, each pixel CLOSE_BIG across.
  dense   the smallest mark under the densest pack: its strike under the free pack, its strike under the
          held pack (the ice).
  rides   a ride's worst strike tick and its worst tell tick (the steps the caller names, found by
          dev/rides-cover.mjs on the replay the stills were made from).

THE MEASURE. Every line is read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT: "a
stand-in laid on a dev page is read back from the DRAWN picture, never from the state it was laid into"),
from five stills of the one moment: as built; the cure; the line whole; the page's still of the maker's BOX
(dev/rim-over.ts, `box`: the box the line was cut by, laid flat in the page's own green in the line's place);
the page's still BARE of the maker (`bare`: the maker's pictures not laid). So:
  - the box as drawn: the joined patches of the pixels the box's still differs in from the picture as built,
    each one's own box in pixels; how many of them wear that green whole and how many a share of it (the
    page lays the box where the line lies, so what the game lays over the line lies over the box too); no
    sheet where no pixel wears that green;
  - the maker as drawn: the pixels the still as built differs in from the still bare of the maker; no sheet
    where one of them lies outside every box (the box would not hold its maker);
  - the cure's line: the pixels the cure changed against the picture as built; NO SHEET WHERE ONE OF THEM LIES
    INSIDE A BOX;
  - the whole line: the pixels it changed; how many of them lie inside a box (what the cut takes away), how
    many of those on a pixel of the maker as drawn and how many beside it (the fault the lead judges: the
    line lost where the maker is not);
  - outside the boxes the two lines are held against each other, pixel by pixel. The piece of the mark's
    side that the box cuts is laid as a cut piece, whose rim lies a share of the line's width off the whole
    side's (paint.ts, STRIP.rimOff): so the two are not one picture there, and the tool COUNTS what differs
    and says where. The pixels of the whole line the cure lacks, and the pixels the cure changed and the
    whole line did not, are counted, with how far from a box the farthest lies. NO SHEET WHERE ONE OF THE
    FIRST LIES MORE THAN NEAR px FROM A PIXEL IN THE LINE'S COLOUR ON THE CURE'S STILL (the line would be
    broken there), NOR WHERE ONE OF THE SECOND LIES MORE THAN NEAR px FROM A PIXEL IN THE LINE'S COLOUR ON
    THE WHOLE LINE'S STILL (the cure would lay a line where the mark has none; the line's colour there is
    the line laid again or the mark's own edge showing on the ground);
  - the three cuts of a row differ, each from each (differ.py, `refuse_equal`). But one case, which is the
    ruling's own: where the cure is the picture as built, pixel for pixel over the WHOLE still, the tool
    says so and holds that every pixel of the whole line lies inside a box (the mark lies whole inside its
    maker's box: no line at all); where one lies outside it ends with a fault. The whole line must differ
    from the picture as built on every row.
The tool ends with a fault, and writes no sheet, where any of that does not hold, where a cut leaves the
still, or where the sheet is 3,000,000 B or more.
The cuts' sizes, CLOSE_ABOUT, CLOSE_BIG and NEAR are the sheet's own; no number here is a number of the game.
Reads PIL, numpy and cv2.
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

WHO = "cure one"
# The page's green of a shown box (dev/rim-over.ts, BOX_COLOUR), as a still holds it.
GREEN = (0, 255, 0)
# The cut about a mark: this many px about the line's own reach, each way.
ABOUT = 70
# The maker's box: this many px about it, and each pixel this many across.
CLOSE_ABOUT = 14
CLOSE_BIG = 3
# Outside the box: how far a pixel in which the two lines differ may lie from the other line as drawn, in px.
NEAR = 1
COLUMNS = ("as built", "the pale line less its maker", "the pale line whole")
SHOWS = ("", "-rim-pale", "-rim-pale-nomaker", "-rim-pale-box", "-rim-pale-bare")


def fault(words):
    raise SystemExit(f"{WHO}: {words}")


def boxes_of(green):
    """The joined patches of the page's green: each one's box, lesser corner and one past the greater."""
    count, _, stats, _ = cv2.connectedComponentsWithStats(green.astype(np.uint8), connectivity=8)
    out = []
    for i in range(1, count):
        x, y, w, h = (int(stats[i, v]) for v in (cv2.CC_STAT_LEFT, cv2.CC_STAT_TOP, cv2.CC_STAT_WIDTH, cv2.CC_STAT_HEIGHT))
        out.append((x, y, x + w, y + h, int(stats[i, cv2.CC_STAT_AREA])))
    return out


def inside(boxes, shape, by=0):
    m = np.zeros(shape[:2], dtype=bool)
    for x0, y0, x1, y1, _ in boxes:
        m[max(0, y0 - by):y1 + by, max(0, x0 - by):x1 + by] = True
    return m


def case(who, five):
    """One moment: its five stills measured. Hands back the three of the sheet, the cut about the mark, the box shown close."""
    built, cure, whole, boxed, bare = five
    changed = sheet.changed
    line = changed(built, whole)
    if not line.any():
        fault(f"{who}: the whole line changed no pixel of the picture as built: no line was laid")
    # The box as drawn.
    drawn = changed(built, boxed)
    green = np.all(boxed == np.array(GREEN, dtype=boxed.dtype), axis=-1) & drawn
    if not green.any():
        fault(f"{who}: no box is drawn on the page's still of the maker's box: the mark has no maker in this picture")
    boxes = boxes_of(drawn)
    print(f"{WHO}: {who}: the maker's box as drawn, read from the page's still of it: {len(boxes)} box{'es' if len(boxes) > 1 else ''}: "
          + "; ".join(f"({x0}, {y0}) to ({x1 - 1}, {y1 - 1}), {x1 - x0} x {y1 - y0} px, {n} px of it changed by the box" for x0, y0, x1, y1, n in boxes)
          + f"; {int(green.sum())} px wear the page's green whole, {int(np.count_nonzero(drawn & ~green))} a share of it (under what the game lays over the line)")
    within = inside(boxes, built.shape)
    # The maker as drawn.
    maker = changed(built, bare)
    if not maker.any():
        fault(f"{who}: the still bare of the maker is the picture as built: the maker laid no picture to be seen")
    out = int(np.count_nonzero(maker & ~within))
    ys, xs = np.nonzero(maker)
    print(f"{WHO}: {who}: the maker as drawn (the pixels the picture as built differs in from the still bare of the maker): {int(maker.sum())} px, "
          f"from ({xs.min()}, {ys.min()}) to ({xs.max()}, {ys.max()}); outside every box {out} px; of the boxes' {int(within.sum())} px the maker fills {100 * np.count_nonzero(maker & within) / within.sum():.0f}%")
    if out:
        fault(f"{who}: {out} px of the maker as drawn lie outside the box the line is cut by: the box does not hold its maker")
    # The cure's line and the whole one.
    laid = changed(built, cure)
    crossing = int(np.count_nonzero(laid & within))
    taken = line & within
    on_maker = int(np.count_nonzero(taken & maker))
    print(f"{WHO}: {who}: the whole line changed {int(line.sum())} px of the picture as built, the cure {int(laid.sum())} px; "
          f"INSIDE THE BOX: the cure {crossing} px, the whole line {int(taken.sum())} px, of which {on_maker} on a pixel of the maker as drawn and {int(taken.sum()) - on_maker} beside it "
          f"(the line the cut takes away where the maker is not)")
    if crossing:
        fault(f"{who}: the cure's line changed {crossing} px inside its maker's box: the line crosses the maker's picture")
    # Outside the box: the two lines held against each other, pixel by pixel.
    pale = sheet.most(whole[line])
    grow = np.ones((2 * NEAR + 1, 2 * NEAR + 1), np.uint8)
    by_cure = cv2.dilate(sheet.near(cure, pale).astype(np.uint8), grow) > 0
    by_whole = cv2.dilate(sheet.near(whole, pale).astype(np.uint8), grow) > 0
    lost = line & ~laid & ~within
    more = laid & ~line & ~within
    other = changed(cure, whole) & ~within & ~lost & ~more

    def farthest(mask):
        ys, xs = np.nonzero(mask)
        return max(min(max(x0 - x, x - (x1 - 1), y0 - y, y - (y1 - 1), 0) for x0, y0, x1, y1, _ in boxes) for x, y in zip(xs, ys)) if len(xs) else 0

    broken = int(np.count_nonzero(lost & ~by_cure))
    stray = int(np.count_nonzero(more & ~by_whole))
    print(f"{WHO}: {who}: OUTSIDE THE BOX: of the whole line the cure lacks {int(lost.sum())} px"
          + (f" (the farthest {farthest(lost)} px from the box; {broken} of them more than {NEAR} px from a pixel in the line's colour on the cure's still)" if lost.any() else "")
          + f"; the cure changed {int(more.sum())} px the whole line did not"
          + (f" (the farthest {farthest(more)} px from the box; {stray} of them more than {NEAR} px from a pixel in the line's colour on the whole line's still)" if more.any() else "")
          + f"; {int(other.sum())} px both changed, to two colours. The side the box cuts is laid as a cut piece, whose rim lies a share of the line's width off the whole side's (paint.ts, STRIP.rimOff)")
    if broken:
        fault(f"{who}: {broken} px of the whole line outside the maker's box are not laid by the cure and lie more than {NEAR} px from its line: the cut took more than the box")
    if stray:
        fault(f"{who}: the cure changed {stray} px outside the maker's box that lie more than {NEAR} px from the whole line and the mark's own edge: a line where the mark has none")
    # The cut about the mark: the whole line's reach and the boxes.
    ys, xs = np.nonzero(line | within)
    about = sheet.clamp((xs.min() - ABOUT, ys.min() - ABOUT, xs.max() + 1 + ABOUT, ys.max() + 1 + ABOUT), built.shape)
    about = sheet.fit(about, built.shape, "the mark")
    three = [built, cure, whole]
    cuts = [sheet.cut(a, about) for a in three]
    shown = [int(np.count_nonzero(sheet.near(c, pale))) for c in cuts]
    print(f"{WHO}: {who}: the cut ({about[0]}, {about[1]}) to ({about[2]}, {about[3]}), {about[2] - about[0]} x {about[3] - about[1]} px; the line's colour as drawn {pale}; "
          f"pixels of the cut in that colour: as built {shown[0]}, with the cure {shown[1]}, with the whole line {shown[2]}")
    none = not laid.any()
    if none:
        # The ruling's own case: no line at all, since the mark lies whole inside its maker's box.
        beside = int(np.count_nonzero(line & ~within))
        if beside:
            fault(f"{who}: the cure laid no line, yet {beside} px of the whole line lie outside the maker's box: a line was owed there")
        print(f"{WHO}: {who}: NO LINE AT ALL IS LAID: the cure's still is the picture as built, pixel for pixel over the whole still, and every one of the {int(line.sum())} px "
              f"the whole line changes lies inside the maker's box (the mark lies whole inside it). The two left cuts of this row are ONE picture, and are meant to be.")
        for words in refuse_equal([(f"{who}, {COLUMNS[0]}", cuts[0]), (f"{who}, {COLUMNS[2]}", cuts[2])], WHO):
            print(words)
    else:
        for words in refuse_equal(list(zip([f"{who}, {c}" for c in COLUMNS], cuts)), WHO):
            print(words)
    # The box shown close: the one the whole line crosses most.
    x0, y0, x1, y1, _ = max(boxes, key=lambda b: int(np.count_nonzero(line[b[1]:b[3], b[0]:b[2]])))
    close = sheet.clamp((x0 - CLOSE_ABOUT, y0 - CLOSE_ABOUT, x1 + CLOSE_ABOUT, y1 + CLOSE_ABOUT), built.shape)
    big = [cv2.resize(sheet.cut(a, close), None, fx=CLOSE_BIG, fy=CLOSE_BIG, interpolation=cv2.INTER_NEAREST) for a in three]
    if not none:
        for words in refuse_equal(list(zip([f"{who}, the maker's box, {c}" for c in COLUMNS], big)), WHO):
            print(words)
    wide = max(cuts[0].shape[1], big[0].shape[1])
    rows = []
    for group in (cuts, big):
        padded = []
        for g in group:
            cell = np.full((g.shape[0], wide, 3), sheet.GROUND, dtype=np.uint8)
            cell[:, :g.shape[1]] = g
            padded.append(cell)
        rows.append(padded)
    return rows


def main(argv):
    window = sheet.arg("--window", argv)
    out = sheet.arg("--out", argv)
    land = sheet.arg("--land", argv, "LA1")
    rows = []
    said = []
    under = f"; under it the maker's box at {CLOSE_BIG * 100} percent (the dev page's stand-in lays the game's own painter)"
    if "--dense" in argv:
        directory = sheet.arg("--dense", argv)
        for marks, pack in (("live", "free"), ("live", "held")):
            five = [sheet.load(os.path.join(directory, f"{land}-{window}-{marks}-{pack}{s}.png")) for s in SHOWS]
            rows += case(f"dense {land} {window} {marks} {pack}", five)
            said += [f"the densest pack, {'free' if pack == 'free' else 'held under ice'}, the strike, at 100 percent{under}", None]
    if "--rides" in argv:
        directory = sheet.arg("--rides", argv)
        for phase, step in (("strike", sheet.arg("--strike", argv)), ("tell", sheet.arg("--tell", argv))):
            names = [f"marks-s{step}-{window}-painted.png"] + [f"marks-s{step}-{window}{s}.png" for s in ("-rim-pale", "-rim-pale-nomaker", "-rim-pale-box", "-rim-pale-bare")]
            five = [sheet.load(os.path.join(directory, n)) for n in names]
            rows += case(f"ride {window} after {step} steps ({phase})", five)
            said += [f"the ride's worst {phase} tick (step {step}), at 100 percent{under}", None]
    if not rows:
        fault("--dense or --rides is asked")
    sheet.lay_sheet(rows, out, COLUMNS, said)


if __name__ == "__main__":
    main(sys.argv[1:])
