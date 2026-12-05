#!/usr/bin/env python3
"""The pale line beside its maker's box, tick by tick: one strip and its measure.

The lead's word of Dec 4, 2026, 6:52 PM MT, fault (4), the shimmer: "one strip of the worst tell tick by tick
(8 ticks or more) at 100 percent with the box at 300 under, and the count of line pixels beside the box that
change place from tick to tick while the maker stands still. If the line's ends jump with the box, say so and
I rule then." Owed with the hand-in by kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 10.

  python3 src/world/marks/dev/line-strip.py --dir <stills of dev/still.mjs> --window <name> --from <step> --to <step>
      --cover <json of dev/rides-cover.mjs --out, the same ride and steps> --what <tell|strike> --out "<path with <W>x<H>>"

THE STILLS, five of each step, all of dev/still.mjs on one stored ride: the picture as built (`--painted`),
the pale line cut by its maker's box (`--rim pale`), the line whole (`--rim pale --rim-show nomaker`), the
maker's box shown in the page's green (`--rim-show box`) and the picture bare of the maker (`--rim-show
bare`). The line here is the game's own painter (paint.ts, an item with `line`), laid by the dev page's
stand-in (dev/rim-over.ts): the scene lists no second item yet (R123).
WITH --game, once the scene lists the second item (R123): the line is in the picture as built, laid by the
game and cut by the view's own box, and the five are the picture with no line (`--line off`), the picture as
built (`--painted`), the line whole (`--line whole`), the box as the view says it (`--line box`) and the
picture bare of the maker and of the line (`--line bare`), by dev/line-game.ts. All is read as before, each
still held against the picture with no line.

WHAT IS READ FROM THE DRAWN PICTURES, never from the state: the box (the pixels the still of the box differs
in from the picture as built), the line (the pixels the still of the line differs in from the picture as
built), the line's ends (the line's pixels that touch the box from outside, each run of them along the box's
side one end).
WHAT IS READ FROM THE RULES (the json of dev/rides-cover.mjs, the ride played headless): where the maker
stands and where the camera looks on each tick, in L. A tick's picture pans with the camera; the pan in px is
the camera's step by the still's px per L.

THE COUNT. Tick t and tick t+1 are laid on each other by the pan, rounded to whole px (the ground then lies
on the ground to within half a px). BESIDE THE BOX is the band of BESIDE px about the box of tick t, outside
both ticks' boxes. A line pixel CHANGES PLACE where one tick has the line on it and the other has not. The
same is counted on the whole line (no maker's cut) in the same band: what the pan's own part of a pixel does
to a thin line with no box at all; the cut's own share is the first less the second.

THE STRIP: a column a tick; above, the line at 100 percent, the cut following the box; under it the box and
BESIDE px about it at CLOSE_BIG times. The columns' names are the steps; no word is laid on a picture. No two
columns are one picture (dev/differ.py refuses that).

The numbers here are the measure's own and none is a number of the game.
"""
import importlib.util
import json
import os
import sys

import cv2
import numpy as np

from differ import refuse_equal

_spec = importlib.util.spec_from_file_location("cure_sheet", os.path.join(os.path.dirname(os.path.abspath(__file__)), "cure-sheet.py"))
sheet = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(sheet)

WHO = "line strip"
# The five stills of a step by the end of their names: the picture with no line, the line cut, the line whole,
# the maker's box, the picture bare of the maker. PAGE: the line laid by the page's stand-in. GAME (--game):
# the line listed by the scene, shown the page's way (dev/line-game.ts).
PAGE = ("-painted", "-rim-pale", "-rim-pale-nomaker", "-rim-pale-box", "-rim-pale-bare")
GAME = ("-line-off", "-painted", "-line-whole", "-line-box", "-line-bare")
# Beside the box: this many px about it, each way.
BESIDE = 14
# The box shown close: each pixel this many across.
CLOSE_BIG = 3
# The cut at 100 percent: this many px about the reach of the line and the box over all the strip's ticks.
ABOUT = 24
# The line's end may wear this many px of the box's outermost rows and columns as the page draws it.
RIM = 1
# The maker stands still where its place in the rules moves less than this between two ticks, in L.
STILL = 1e-9


def fault(words):
    raise SystemExit(f"{WHO}: {words}")


def box_of(mask, who):
    count, _, stats, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=8)
    if count != 2:
        fault(f"{who}: {count - 1} boxes are drawn on the still of the maker's box: one is asked (a mark with one maker)")
    x, y, w, h = (int(stats[1, v]) for v in (cv2.CC_STAT_LEFT, cv2.CC_STAT_TOP, cv2.CC_STAT_WIDTH, cv2.CC_STAT_HEIGHT))
    return x, y, x + w, y + h


def band(box, shape, by):
    m = np.zeros(shape[:2], dtype=bool)
    x0, y0, x1, y1 = box
    m[max(0, y0 - by):y1 + by, max(0, x0 - by):x1 + by] = True
    return m


def moved(mask, dx, dy):
    """The mask slid by (dx, dy) px; what slides in from outside is empty."""
    out = np.zeros_like(mask)
    h, w = mask.shape
    xs0, xs1 = max(0, -dx), min(w, w - dx)
    ys0, ys1 = max(0, -dy), min(h, h - dy)
    out[ys0 + dy:ys1 + dy, xs0 + dx:xs1 + dx] = mask[ys0:ys1, xs0:xs1]
    return out


def ends_of(line, box):
    """The line's ends against the box: each run of line pixels on the one-px frame about the box, as
    (side, from, to) with the place along the side counted from the box's lesser corner."""
    x0, y0, x1, y1 = box
    h, w = line.shape
    out = []
    sides = (("top", y0 - 1, None), ("bottom", y1, None), ("left", None, x0 - 1), ("right", None, x1))
    for side, row, col in sides:
        if row is not None:
            if not 0 <= row < h:
                continue
            strip = line[row, max(0, x0 - 1):min(w, x1 + 1)]
        else:
            if not 0 <= col < w:
                continue
            strip = line[max(0, y0 - 1):min(h, y1 + 1), col]
        on = np.flatnonzero(strip)
        if len(on) == 0:
            continue
        runs = np.split(on, np.flatnonzero(np.diff(on) > 1) + 1)
        out += [(side, int(r[0]) - 1, int(r[-1]) - 1) for r in runs]
    return out


def main(argv):
    arg = sheet.arg
    directory, window, out, what = arg("--dir", argv), arg("--window", argv), arg("--out", argv), arg("--what", argv)
    first, last = int(arg("--from", argv)), int(arg("--to", argv))
    game = "--game" in argv
    steps = list(range(first, last + 1))
    cover = json.load(open(arg("--cover", argv)))["rides"][0]
    if cover["window"] != window:
        fault(f"the cover's ride is of the window {cover['window']}, the stills of {window}")
    cams = {t["step"]: t["cam"] for phase in ("live", "tell") for t in cover["ticks"][phase]}
    makers = {}
    for attack in cover["attacks"]:
        for row in attack["rows"]:
            if row["maker"] is not None:
                makers.setdefault(row["step"], []).append((attack["key"], row))
    ticks = []
    for s in steps:
        if s not in cams or s not in makers:
            fault(f"step {s}: the cover json names no camera or no mark with a maker for it")
        if len(makers[s]) != 1:
            fault(f"step {s}: {len(makers[s])} marks with a maker are judged on it: one is asked")
        key, row = makers[s][0]
        stem = os.path.join(directory, f"marks-s{s}-{window}")
        built, cure, whole, boxed, bare = (sheet.load(f"{stem}{v}.png") for v in (GAME if game else PAGE))
        box = box_of(sheet.changed(built, boxed), f"step {s}")
        line, full = sheet.changed(built, cure), sheet.changed(built, whole)
        if not full.any():
            fault(f"step {s}: the whole line changed no pixel of the picture as built: no line was laid")
        # The page lays its green on whole px; the line is cut at the box's own edge, which lies inside a pixel:
        # the line's end may wear the box's outermost row or column of px. Deeper, or on the maker, it may not.
        within = line & band(box, line.shape, 0)
        deep = int(np.count_nonzero(within & band((box[0] + RIM, box[1] + RIM, box[2] - RIM, box[3] - RIM), line.shape, 0)))
        on_maker = int(np.count_nonzero(within & sheet.changed(built, bare)))
        if deep:
            fault(f"step {s}: {deep} px of the cut line lie more than {RIM} px inside its maker's box as drawn")
        if on_maker:
            fault(f"step {s}: {on_maker} px of the cut line lie on a pixel of the maker as drawn")
        ticks.append({"step": s, "tick": row["tick"], "key": key, "maker": row["maker"], "cam": cams[s], "built": built, "cure": cure, "box": box, "line": line & ~within, "full": full,
                      "ends": ends_of(line & ~within, box), "rim": int(within.sum())})
    ppl = ticks[0]["built"].shape[1] / ticks[0]["cam"]["w"]
    print(f"{WHO}: {what}, the window {window}, steps {first} to {last} ({len(ticks)} ticks {ticks[0]['tick']} to {ticks[-1]['tick']}), the mark of {ticks[0]['key']}; "
          f"the still is {ticks[0]['built'].shape[1]} px wide, the camera sees {ticks[0]['cam']['w']} L: {ppl:g} px to the L")
    for t in ticks:
        x0, y0, x1, y1 = t["box"]
        near = t["line"] & band(t["box"], t["line"].shape, BESIDE)
        t["near"] = int(near.sum())
        print(f"{WHO}: step {t['step']}: the maker ({t['maker']['body']}) stands at ({t['maker']['x']:.4f}, {t['maker']['y']:.4f}) L by the rules; its box as drawn ({x0}, {y0}) to ({x1 - 1}, {y1 - 1}), {x1 - x0} x {y1 - y0} px; "
              f"the cut line {int(t['line'].sum()) + t['rim']} px, {t['near']} of them within {BESIDE} px of the box and outside it, {t['rim']} on the box's outermost row of px as drawn (none deeper, none on a pixel of the maker as drawn); the line's ends against the box: "
              + ("none" if not t["ends"] else "; ".join(f"{side} side, {a} to {b} px from the box's lesser corner" for side, a, b in t["ends"])))
    still_pairs, counts, jumps, end_jumps = 0, [], [], []
    for p, q in zip(ticks, ticks[1:]):
        step_l = max(abs(q["maker"]["x"] - p["maker"]["x"]), abs(q["maker"]["y"] - p["maker"]["y"]))
        stands = step_l < STILL
        pan = (-(q["cam"]["x"] - p["cam"]["x"]) * ppl, -(q["cam"]["y"] - p["cam"]["y"]) * ppl)
        dx, dy = int(round(pan[0])), int(round(pan[1]))
        # Tick q laid back on tick p by the pan.
        back = tuple(v - d for v, d in zip(q["box"], (dx, dy, dx, dy)))
        jump = tuple(b - a for a, b in zip(p["box"], back))
        zone = band(p["box"], p["line"].shape, BESIDE) & ~band(p["box"], p["line"].shape, 0) & ~band(back, p["line"].shape, 0)
        cut_n = int(np.count_nonzero((p["line"] ^ moved(q["line"], -dx, -dy)) & zone))
        full_n = int(np.count_nonzero((p["full"] ^ moved(q["full"], -dx, -dy)) & zone))
        there = int(np.count_nonzero(p["line"] & zone))
        same_ends = len(p["ends"]) == len(q["ends"]) and all(a[0] == b[0] for a, b in zip(p["ends"], q["ends"]))
        # An end's place on the ground: its place along the box's side and the box's own jump along that side.
        along = {"top": 0, "bottom": 0, "left": 1, "right": 1}
        end_step = [max(abs(b[1] + jump[along[b[0]]] - a[1]), abs(b[2] + jump[along[b[0]]] - a[2])) for a, b in zip(p["ends"], q["ends"])] if same_ends else None
        print(f"{WHO}: step {p['step']} to {q['step']}: the maker {'STANDS STILL' if stands else f'moves {step_l:.4f} L'} by the rules; the pan ({pan[0]:+.2f}, {pan[1]:+.2f}) px, laid back by ({dx:+d}, {dy:+d}); "
              f"the box against the ground: its sides move ({jump[0]:+d}, {jump[1]:+d}, {jump[2]:+d}, {jump[3]:+d}) px (left, top, right, bottom); "
              f"LINE PIXELS BESIDE THE BOX THAT CHANGE PLACE: {cut_n} (of {there} line px there on the first tick); the whole line in the same band, no box cutting it: {full_n}; the cut's own share {cut_n - full_n:+d}; "
              + ("the ends' count or sides change" if end_step is None else f"the ends move on the ground by at most {max(end_step) if end_step else 0} px"))
        if stands:
            still_pairs += 1
            counts.append((cut_n, full_n, there))
            jumps.append(max(abs(v) for v in jump))
            if end_step is not None and end_step:
                end_jumps.append(max(end_step))
            elif end_step is None:
                end_jumps.append(None)
    if still_pairs:
        cuts = [c[0] for c in counts]
        fulls = [c[1] for c in counts]
        unsure = sum(1 for e in end_jumps if e is None)
        known = [e for e in end_jumps if e is not None]
        print(f"{WHO}: WHILE THE MAKER STANDS STILL ({still_pairs} of {len(ticks) - 1} steps from tick to tick): line pixels beside the box that change place: the least {min(cuts)}, the median {int(np.median(cuts))}, the most {max(cuts)} a tick; "
              f"the whole line in the same band: the least {min(fulls)}, the median {int(np.median(fulls))}, the most {max(fulls)}; the cut's own share: {min(c - f for c, f in zip(cuts, fulls)):+d} to {max(c - f for c, f in zip(cuts, fulls)):+d}; "
              f"the box's sides move against the ground by at most {max(jumps)} px; the line's ends by at most {max(known) if known else 0} px"
              + (f" ({unsure} steps on which the ends' count or sides change)" if unsure else ""))
    else:
        print(f"{WHO}: the maker stands still on no step of these: it moves on every one")
    rims = [t["rim"] for t in ticks]
    print(f"{WHO}: ON THE BOX'S OUTERMOST ROW OF PX AS THE PAGE DRAWS IT: the line's end wears {sum(rims)} px on {sum(1 for r in rims if r)} of {len(ticks)} ticks (the most {max(rims)} on one), none deeper than {RIM} px, "
          f"none on a pixel of the maker as drawn (the page lays its green on whole px; the line is cut at the box's own edge, inside a pixel)")
    # The strip.
    reach = [np.nonzero(t["full"] | band(t["box"], t["full"].shape, 0)) for t in ticks]
    left = max(t["box"][0] - xs.min() for t, (ys, xs) in zip(ticks, reach)) + ABOUT
    up = max(t["box"][1] - ys.min() for t, (ys, xs) in zip(ticks, reach)) + ABOUT
    right = max(xs.max() + 1 - t["box"][0] for t, (ys, xs) in zip(ticks, reach)) + ABOUT
    down = max(ys.max() + 1 - t["box"][1] for t, (ys, xs) in zip(ticks, reach)) + ABOUT
    bw = max(t["box"][2] - t["box"][0] for t in ticks) + 2 * BESIDE
    bh = max(t["box"][3] - t["box"][1] for t in ticks) + 2 * BESIDE
    top, under = [], []
    for t in ticks:
        x0, y0 = t["box"][0], t["box"][1]
        whole_cut = sheet.fit((x0 - left, y0 - up, x0 + right, y0 + down), t["cure"].shape, f"step {t['step']}")
        top.append(sheet.cut(t["cure"], whole_cut))
        close = sheet.fit((x0 - BESIDE, y0 - BESIDE, x0 - BESIDE + bw, y0 - BESIDE + bh), t["cure"].shape, f"step {t['step']}, the box")
        under.append(cv2.resize(sheet.cut(t["cure"], close), None, fx=CLOSE_BIG, fy=CLOSE_BIG, interpolation=cv2.INTER_NEAREST))
    for words in refuse_equal([(f"step {t['step']} at 100 percent", c) for t, c in zip(ticks, top)], WHO) + refuse_equal([(f"step {t['step']}, the box", c) for t, c in zip(ticks, under)], WHO):
        print(words)
    wide = max(top[0].shape[1], under[0].shape[1])

    def padded(cells):
        out_cells = []
        for g in cells:
            cell = np.full((g.shape[0], wide, 3), sheet.GROUND, dtype=np.uint8)
            cell[:, :g.shape[1]] = g
            out_cells.append(cell)
        return out_cells

    print(f"{WHO}: the cut at 100 percent {top[0].shape[1]} x {top[0].shape[0]} px, the box's lesser corner at ({left}, {up}) of it on every tick; the box close {bw} x {bh} px at {CLOSE_BIG * 100} percent")
    sheet.lay_sheet([padded(top), padded(under)], out, [f"step {t['step']} (tick {t['tick']})" for t in ticks],
                    [f"the {what}: the pale line cut by its maker's box, at 100 percent, the cut following the box ({'the game lays it: the scene lists the second item' if game else 'the dev page' + chr(39) + 's stand-in lays the game' + chr(39) + 's own painter'})",
                     f"the maker's box and {BESIDE} px about it, at {CLOSE_BIG * 100} percent"])


if __name__ == "__main__":
    main(sys.argv[1:])
