# THE PLACES OF A ROW UNDER A BOSS'S BAR ON WHOLE PIXELS: ONE SHEET, THE ROW AT TRUE SIZE AND LARGER, HELD
# (MARKS 153, the painter's own next row, named to the lead in the mail of MARKS 152 and said YES by the lead,
# Dec 8, 2026, 3:31 AM MT, point 5: "the places on whole pixels: YES"). Found in MARKS 152: a mark is not drawn
# as broad in every row (a place across is no whole pixel, so the picture is drawn anew between two pixels and
# reads softer in one row than in another).
#   AS NOW  the working way (dev/status-bar.ts, `level` unless another is asked): each mark where the way lays it;
#   WHOLE   the same way with `whole`: each mark the nearest whole number of pixels from where it stands as a
#           row of one, so it is the very picture in every row.
# THE ROWS are the sheet's own: rows of the rides without Chill, handed by hand, and the lay's own rows with
# Chill at two stacks (the lead's ruling of the same mail, point 2: Chill never stands without a stack).
#   python3 -B src/world/marks/dev/status-bar-whole-sheet.py --rows
# says the rows to hand, and the stills are made by
#   dev/status-still.mjs --windows <window> --floors LA1.1 --pictures --bar --bar-rows 0,1,3,5
#       --bar-chips <chip> --bar-chips-rows --bar-shown <the rows> --bar-flush --bar-even --bar-level
#       --bar-whole --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-whole-sheet.py --facts <FACTS.json> --window <window>
#       --chip <chip> [--way <way>] --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark and no bar: every picture on the sheet is
# a cut of a still, the larger ones each pixel made a square.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES, in every way of the three (flush, the gaps
# even, the gaps even and the tops level), not only in the way drawn:
#   1 every still is HELD, of the window and the chip asked, from the pictures (look B), in one look of the
#     pips, with no strip, in no order asked and with one bar; the facts name the way of each and whether its
#     places are whole;
#   2 each row is as many marks apart as its words, every pixel of it under the bar and within its breadth;
#   3 WHICH MARK STANDS WHERE is read from the picture: WITH WHOLE each drawn mark is told by its own pixels,
#     held to the stills alone of the marks of its row, and the places the page says it laid name the same
#     marks in the same order; AS NOW a mark may stand so far from itself alone that its pixels do not tell
#     it (counted and said, no stop): it is held to the mark told with whole, in the same order, within a
#     pixel of whose edges it stands (6);
#   4 WHOLE, the page's places: each mark a whole number of pixels from where it stands alone, the first where
#     it stands alone, none moved more than half a pixel from its place as now;
#   5 WHOLE, the picture: each mark is drawn as broad and as high as alone, in the very rows of pixels, so
#     many columns off as the page says, to the pixel; and so many of its pixels are THE VERY PIXELS of the
#     mark alone (those the ground does not show through), no fewer than a share of them and more than as now;
#   6 AS NOW, the picture: each edge of each mark within a pixel of the page's place, and within a pixel of
#     its edge with whole; in the way drawn some mark is NOT as broad as alone (else the sheet would show no
#     difference);
#   7 the stills DIFFER: a row whose places differ is two pictures as now and whole; a row of one is ONE
#     picture; the first mark of every row is the same pixels in both.
# Else no sheet is written. The numbers here are the sheet's own.
# WITH --steps (MARKS 154, the painter's own next row, named in the mail of MARKS 153): a third row beside the
# two, WHOLE BY STEPS (dev/status-bar.ts, `whole` handed as the word `steps`; the stills by --bar-steps too):
# the step from each mark to the next the nearest whole number of pixels to the way's own. The same proofs
# hold of it but for the half pixel of 4, in whose place:
#   4s each step from a mark to the next is within half a pixel of the step as now, and a mark stands no
#      farther from its place as now than half a pixel for each mark before it;
#   7s a row whose places differ by places and by steps is two pictures, else ONE; and some row drawn on the
#      sheet is two.
# THE GAPS DRAWN are read from the pictures and said, as they are: no gap is proved even.
# WITH --proofs the proofs are run and their figures said, and no sheet is written (so where by places and by
# steps are ONE picture in every row drawn, and a sheet would show no difference, the figures are still read).
import argparse
import importlib.util
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))


def _load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


S = _load("stretch_sheet", "status-bar-stretch-sheet.py")
F = _load("flush_sheet", "status-bar-flush-sheet.py")

WAYS = {"flush": "FLUSH", "even": "THE GAPS EVEN", "level": "THE GAPS EVEN AND THE TOPS LEVEL (C, the working way)"}
WINDOWS = F.WINDOWS
CHIPS = F.CHIPS
# The rows handed by hand (no stacks: none with Chill), and the lay's own rows (Chill at the lay's stacks), by their count.
SHOWN = ("bleed+rot", "bleed+burn+rot", "bleed+rot+shock", "bleed+burn+rot+shock")
LAY = (3, 5)
# The words of the lay's own rows (dev/status-lay.ts STATUS_BAR.order, laid in the contract's order), by their count.
LAY_WORDS = {1: ("chill",), 3: ("chill", "rot", "shock"), 5: ("bleed", "burn", "chill", "rot", "shock")}
# The rows drawn on the sheet, of those proved: a handed row by its words, a row of the lay by its count.
DRAWN = ("bleed+rot", "bleed+burn+rot+shock", 3, 5)
# The marks alone: the lay's row of one is its first word's, with its stacks.
LAY_ONE = "chill"
ALONE = ("bleed", "burn", "chill", "rot", "shock")
TAILS = ("", "-whole")
STEPS = "-steps"
# What the facts say of a still's whole, by its tail.
WANT = {"": False, "-whole": True, STEPS: "steps"}
# A drawn mark is told as in the sheet of MARKS 149, but by its colours (the sheet of MARKS 149 by how far it
# stands from the ground alone): how far a drawn mark is from a mark alone, 0 the very picture, 1 nothing alike.
CLEAR, OWN, SHIFT = F.CLEAR, F.OWN, F.SHIFT
# A place is whole within so much of a pixel; whole moves a mark at most half a pixel.
WHOLE_PX, HALF_PX = 1e-6, 0.5
# The allowance of a drawn edge from the page's place, in px: an edge is read to a whole pixel.
EDGE_PX = 1.0
# With whole, no fewer than this share of a mark's pixels are the very pixels of the mark alone.
VERY = 0.2
# The cut at true size, in points: left of the bar, right of the farthest mark, over the bar, under the lowest pixel of a row.
SIDE, PAST, OVER, UNDER = 8, 8, 3, 3
# The larger cut: each pixel so many times as broad and as high, with so many pixels of the ground about the row.
LARGER, ABOUT = 5, 2
LABEL = 150
GUTTER = 8
PAD = S.PAD


def stop(why):
    sys.exit(f"bar whole sheet: {why}: no sheet is written")


def far_of(p, q):
    h, w = max(p.shape[0], q.shape[0]) + 2 * SHIFT, max(p.shape[1], q.shape[1]) + 2 * SHIFT
    on = np.zeros((h, w, p.shape[2]))
    on[SHIFT:SHIFT + p.shape[0], SHIFT:SHIFT + p.shape[1]] = p
    best = 0.0
    for dy in range(2 * SHIFT + 1):
        for dx in range(2 * SHIFT + 1):
            if dy + q.shape[0] > h or dx + q.shape[1] > w:
                continue
            over = np.zeros((h, w, p.shape[2]))
            over[dy:dy + q.shape[0], dx:dx + q.shape[1]] = q
            best = max(best, float((on * over).sum() / np.sqrt((on * on).sum() * (over * over).sum())))
    return 1 - best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts")
    ap.add_argument("--window", choices=sorted(WINDOWS))
    ap.add_argument("--chip", choices=sorted(CHIPS))
    ap.add_argument("--way", choices=sorted(WAYS), default="level")
    ap.add_argument("--out-dir")
    ap.add_argument("--faults")
    ap.add_argument("--rows", action="store_true")
    ap.add_argument("--steps", action="store_true")
    ap.add_argument("--proofs", action="store_true")
    a = ap.parse_args()
    if a.rows:
        print(",".join([m for m in ALONE if m != LAY_ONE] + list(SHOWN)))
        return
    if not (a.facts and a.window and a.chip and a.out_dir):
        stop("--facts, --window, --chip and --out-dir are asked")
    tails = TAILS + ((STEPS,) if a.steps else ())
    mends = tails[1:]
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == a.window and s.get("view") == "widest" and s["floor"] == S.FLOOR}
    if "pictures-bar-0" not in stills:
        stop("the still of no row is not there")
    f0 = stills["pictures-bar-0"]

    def shot(row, way, tail):
        if isinstance(row, int):
            return f"pictures-bar-{row}-chip-{a.chip}-{way}{tail}"
        return f"pictures-shown-{row}-bar-{len(row.split('+'))}-chip-{a.chip}-{way}{tail}"

    one_of = {m: (1 if m == LAY_ONE else m) for m in ALONE}
    rows = list(SHOWN) + list(LAY)
    asked = list(one_of.values()) + rows
    words = {r: (tuple(r.split("+")) if isinstance(r, str) else LAY_WORDS[r]) for r in asked}
    words_of = lambda row: len(words[row])
    keys = ["pictures-bar-0"] + [shot(r, w, t) for r in asked for w in WAYS for t in tails]
    if not set(keys) <= set(stills):
        stop(f"the stills asked are not all there; missing {sorted(set(keys) - set(stills))[:3]}")
    # 1
    if not all(stills[k].get("held") is True for k in keys):
        stop("a still is not HELD")
    if any(stills[k].get("barStrip") or stills[k].get("barLow") or stills[k].get("barFoes") or stills[k].get("barOrder") for k in keys):
        stop("a still bears a strip, a low bar, an order asked or looks at the foes")
    looks = {stills[k].get("pipLook") for k in keys}
    if len(looks) != 1:
        stop(f"the stills are of more pips' looks than one: {sorted(str(l) for l in looks)}")
    for r in asked:
        for w in WAYS:
            for t in tails:
                s = stills[shot(r, w, t)]
                if s.get("barWay") != w or s.get("barChip") != a.chip or s.get("barWhole") != WANT[t] or s.get("barRow") != words_of(r):
                    stop(f"{shot(r, w, t)}: the facts say the way {s.get('barWay')}, the chip {s.get('barChip')}, whole {s.get('barWhole')}, a row of {s.get('barRow')}")
                if isinstance(r, str) and sorted(s.get("barShown") or []) != sorted(r.split("+")):
                    stop(f"{shot(r, w, t)}: the facts say the words {s.get('barShown')}")
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in keys}
    bar, px, pt = f0["bar"], f0["pxPerL"], f0["pxPerPt"]
    if not bar or any(stills[k]["bar"] != bar for k in keys):
        stop("the stand-in of the bar is not one in every still")
    b = bar["bar"]
    left, right, bottom = b["x"], b["x"] + b["w"], b["y"] + b["h"]
    chips = {stills[k]["chipSizeL"] for k in keys[1:]}
    if len(chips) != 1:
        stop("the stills are of more chips than one")
    chip = chips.pop() * px
    p0 = pics["pictures-bar-0"]

    # 2
    def read(k, n):
        d = np.abs(pics[k] - p0).max(axis=2) > 0
        if not d.any():
            stop(f"{k}: no row is drawn")
        if d[:int(bottom), :].any():
            stop(f"{k}: a pixel on or over the bar differs from the still of no row")
        cols = np.nonzero(d.any(axis=0))[0]
        if cols.min() + 1 <= left or cols.max() >= right:
            stop(f"{k}: the row leaves the bar's breadth ({cols.min()} to {cols.max() + 1} px, the bar {left} to {right})")
        runs = S.runs_of(d.any(axis=0))
        if len(runs) != n:
            stop(f"{k}: the drawn row is {len(runs)} runs of columns, not {n} marks apart")
        tall, cuts = [], []
        for x0, x1 in runs:
            rs = np.nonzero(d[:, x0:x1 + 1].any(axis=1))[0]
            tall.append((int(rs.min()), int(rs.max())))
            # The mark's own colours where the still differs from the still of no row, nothing elsewhere.
            cuts.append((pics[k][rs.min():rs.max() + 1, x0:x1 + 1] * d[rs.min():rs.max() + 1, x0:x1 + 1, None]).astype(float))
        return {"runs": runs, "tall": tall, "cuts": cuts, "mask": d}

    drawn = {(r, w, t): read(shot(r, w, t), words_of(r)) for r in asked for w in WAYS for t in tails}
    # 3
    least, nearest, untold, marks_now = [None], {t: 0.0 for t in tails}, [], [0]
    for w in WAYS:
        for t in tails:
            own = {m: drawn[(one_of[m], w, t)]["cuts"][0] for m in ALONE}
            for r in asked:
                k, v, told = shot(r, w, t), drawn[(r, w, t)], []
                said = stills[k].get("barPlaces")
                if not said or len(said) != len(v["cuts"]):
                    stop(f"{k}: the page says it laid {[m['look'] for m in said or []]}, the picture shows {len(v['cuts'])} marks")
                for cut_, laid in zip(v["cuts"], said):
                    far = sorted((far_of(cut_, own[m]), m) for m in words[r])
                    clear = far[1][0] / max(far[0][0], 1e-9) if len(far) > 1 else None
                    if t == "" and len(far) > 1:
                        # AS NOW a mark may stand so far from itself alone that its pixels do not tell it: counted, and
                        # the mark is held to the one told with whole, within a pixel of whose edges it stands (6).
                        marks_now[0] += 1
                        if laid["look"] in words[r]:
                            nearest[t] = max(nearest[t], far_of(cut_, own[laid["look"]]))
                        if far[0][1] != laid["look"] or far[0][0] > OWN or clear < CLEAR:
                            untold.append((w, r, laid["look"]))
                        told.append(laid["look"])
                        continue
                    if far[0][0] > OWN:
                        stop(f"{k}: a drawn mark is {far[0][0]:.2f} far from the nearest mark, {far[0][1]}: none of them")
                    if clear is not None:
                        if clear < CLEAR:
                            stop(f"{k}: a drawn mark is not clearly {far[0][1]}'s (the next, {far[1][1]}, {clear:.1f} times as far)")
                        nearest[t] = max(nearest[t], far[0][0])
                        least[0] = clear if least[0] is None else min(least[0], clear)
                    told.append(far[0][1])
                if len(set(told)) != len(told) or sorted(told) != sorted(words[r]):
                    stop(f"{k}: the marks told are {told}, the words {sorted(words[r])}")
                if [m["look"] for m in said] != told:
                    stop(f"{k}: the page says it laid {[m['look'] for m in said]}, the picture shows {told}")
                v["looks"], v["at"] = told, [m["px"] for m in said]
    for m in ALONE:
        for w in WAYS:
            if drawn[(one_of[m], w, "")]["looks"] != [m]:
                stop(f"the still of {m} alone shows {drawn[(one_of[m], w, '')]['looks']}")
    # 4 to 7
    got, soft, step_most = {}, {w: [] for w in WAYS}, [0.0]
    moved_most, very_least, very_now_most = {t: 0.0 for t in mends}, {t: None for t in mends}, {t: 0.0 for t in mends}
    for w in WAYS:
        for m in ALONE:
            for t in mends:
                ka, kb = shot(one_of[m], w, ""), shot(one_of[m], w, t)
                if (pics[ka] != pics[kb]).any():
                    stop(f"{m} alone, {w}: as now and whole{t} are two pictures; a row of one is moved by nothing")
        for r in rows:
            now = drawn[(r, w, "")]
            for t in mends:
                whole = drawn[(r, w, t)]
                if now["looks"] != whole["looks"]:
                    stop(f"{r}, {w}: the order as now is {now['looks']}, with whole{t} {whole['looks']}")
                marks, was = [], (0.0, 0.0)
                for i, m in enumerate(now["looks"]):
                    al = drawn[(one_of[m], w, "")]
                    a0, a1 = al["runs"][0]
                    t0, t1 = al["tall"][0]
                    at0 = al["at"][0]
                    off_now, off_whole = now["at"][i] - at0, whole["at"][i] - at0
                    # 4
                    if abs(off_whole - round(off_whole)) > WHOLE_PX:
                        stop(f"{r}, {w}: with whole{t} the page lays {m} {off_whole:.4f} px from where it stands alone, no whole number")
                    if i == 0 and (abs(off_whole) > WHOLE_PX or abs(off_now) > WHOLE_PX):
                        stop(f"{r}, {w}: the first mark, {m}, does not stand where it stands alone")
                    if t != STEPS and abs(off_whole - off_now) > HALF_PX + WHOLE_PX:
                        stop(f"{r}, {w}: whole moves {m} {abs(off_whole - off_now):.3f} px, more than half a pixel")
                    # 4s
                    if t == STEPS and i > 0:
                        step = abs((off_whole - was[1]) - (off_now - was[0]))
                        if step > HALF_PX + WHOLE_PX:
                            stop(f"{r}, {w}: by steps the step to {m} is {step:.3f} px off the step as now, more than half a pixel")
                        if abs(off_whole - off_now) > i * HALF_PX + WHOLE_PX:
                            stop(f"{r}, {w}: by steps {m} stands {abs(off_whole - off_now):.3f} px from its place as now, more than half a pixel for each of the {i} marks before it")
                        step_most[0] = max(step_most[0], step)
                    was = (off_now, off_whole)
                    moved_most[t] = max(moved_most[t], abs(off_whole - off_now))
                    dx = int(round(off_whole))
                    # 5
                    x0, x1 = whole["runs"][i]
                    if (x0 - a0, x1 - a1) != (dx, dx):
                        stop(f"{r}, {w}: with whole{t} {m} is drawn {x0 - a0} and {x1 - a1} columns from alone, the page says {dx}")
                    if whole["tall"][i] != (t0, t1):
                        stop(f"{r}, {w}: with whole{t} {m} is drawn in the rows {whole['tall'][i]}, alone in {(t0, t1)}")
                    mask = al["mask"][t0:t1 + 1, a0:a1 + 1]

                    def very(k, at):
                        if at < 0 or at + (a1 - a0 + 1) > pics[k].shape[1]:
                            return 0
                        same = (pics[k][t0:t1 + 1, at:at + a1 - a0 + 1] == pics[shot(one_of[m], w, "")][t0:t1 + 1, a0:a1 + 1]).all(axis=2)
                        return int((same & mask).sum())

                    n, v_whole, v_now = int(mask.sum()), very(shot(r, w, t), a0 + dx), very(shot(r, w, ""), a0 + dx)
                    if v_whole < VERY * n:
                        stop(f"{r}, {w}: with whole{t} {v_whole} of the {n} pixels of {m} are the very pixels of {m} alone, fewer than {VERY} of them")
                    # 6
                    n0, n1 = now["runs"][i]
                    if abs(n0 - a0 - off_now) > EDGE_PX or abs(n1 - a1 - off_now) > EDGE_PX:
                        stop(f"{r}, {w}: as now the edges of {m} are drawn {n0 - a0} and {n1 - a1} px from alone, the page says {off_now:.2f}")
                    reach_ = EDGE_PX + (i * HALF_PX if t == STEPS else 0)
                    if abs(n0 - x0) > reach_ or abs(n1 - x1) > reach_:
                        stop(f"{r}, {w}: an edge of {m} stands more than {reach_} px from its edge with whole{t}")
                    if i > 0 and abs(off_whole - off_now) > WHOLE_PX:
                        if v_whole <= v_now:
                            stop(f"{r}, {w}: {m} is no more the mark alone with whole{t} ({v_whole} very pixels) than as now ({v_now})")
                        very_now_most[t] = max(very_now_most[t], v_now / n)
                    if i > 0:
                        very_least[t] = v_whole / n if very_least[t] is None else min(very_least[t], v_whole / n)
                    if t == mends[0] and (n1 - n0 != a1 - a0 or now["tall"][i] != (t0, t1)):
                        soft[w].append((r, m, n1 - n0 + 1, a1 - a0 + 1))
                    marks.append({"look": m, "off_now": off_now, "off": off_whole, "n": n, "very_now": v_now, "very": v_whole, "broad_now": n1 - n0 + 1, "broad": a1 - a0 + 1})
                # 7
                differ = (pics[shot(r, w, "")] != pics[shot(r, w, t)]).any()
                apart = any(abs(g["off"] - g["off_now"]) > WHOLE_PX for g in marks)
                if apart != bool(differ):
                    stop(f"{r}, {w}: the places {'differ' if apart else 'are one'} and the two stills, as now and whole{t}, are {'two pictures' if differ else 'ONE picture'}")
                f0_, f1_ = now["runs"][0]
                if (pics[shot(r, w, "")][:, f0_:f1_ + 1] != pics[shot(r, w, t)][:, f0_:f1_ + 1]).any():
                    stop(f"{r}, {w}: the first mark is not the same pixels as now and with whole{t}")
                got[(r, w, t)] = marks
            # 7s
            if a.steps:
                differ = (pics[shot(r, w, "-whole")] != pics[shot(r, w, STEPS)]).any()
                apart = any(abs(g["off"] - h["off"]) > WHOLE_PX for g, h in zip(got[(r, w, "-whole")], got[(r, w, STEPS)]))
                if apart != bool(differ):
                    stop(f"{r}, {w}: by places and by steps the places {'differ' if apart else 'are one'} and the two stills are {'two pictures' if differ else 'ONE picture'}")
    if not soft[a.way]:
        stop(f"in the way {a.way} every mark is drawn as broad and as high as alone as now: the sheet would show no difference")
    if not all(any(abs(g["off"] - g["off_now"]) > WHOLE_PX for g in got[(r, a.way, "-whole")]) for r in DRAWN):
        stop("a row drawn on the sheet is ONE picture as now and with whole")
    two = [r for r in rows if a.steps and any(abs(g["off"] - h["off"]) > WHOLE_PX for g, h in zip(got[(r, a.way, "-whole")], got[(r, a.way, STEPS)]))]
    if a.steps and not a.proofs and not set(two) & set(DRAWN):
        stop("no row drawn on the sheet is two pictures by places and by steps: the sheet would show no difference")
    # The gaps drawn, read from the pictures, of the rows of three marks and more in the way drawn: said, not proved even.
    gaps_of = lambda r, t: [q[0] - p_[1] - 1 for p_, q in zip(drawn[(r, a.way, t)]["runs"], drawn[(r, a.way, t)]["runs"][1:])]
    many = [r for r in rows if words_of(r) > 2]
    even_rows = {t: sum(1 for r in many if len(set(gaps_of(r, t))) == 1) for t in tails}
    spread = {t: max(max(gaps_of(r, t)) - min(gaps_of(r, t)) for r in many) for t in tails}
    seen = {t: sorted({g for r in rows for g in gaps_of(r, t)}) for t in tails}

    way = a.way
    name_of = lambda r: ", ".join(S.NAMES[m] for m in drawn[(r, way, "")]["looks"])
    foot = max(max(t[1] for t in v["tall"]) for v in drawn.values()) + 1
    reach = max(v["runs"][-1][1] for v in drawn.values()) + 1
    box = (int(left - SIDE * pt), int(b["y"] - OVER * pt), int(reach + PAST * pt), int(foot + UNDER * pt))
    cut_w, cut_h = box[2] - box[0], box[3] - box[1]
    top = min(min(t[0] for t in v["tall"]) for v in drawn.values())
    first = min(v["runs"][0][0] for v in drawn.values())
    big = (first - ABOUT, top - ABOUT, reach + ABOUT, foot + ABOUT)
    big_w, big_h = (big[2] - big[0]) * LARGER, (big[3] - big[1]) * LARGER
    fb_, fs, ft, fl = S.font(13, True), S.font(12), S.font(16, True), S.font(12, True)
    said_alone = {m: f"{S.NAMES[m]}, {drawn[(one_of[m], way, '')]['runs'][0][1] - drawn[(one_of[m], way, '')]['runs'][0][0] + 1} px broad" for m in ALONE}
    alone_w = PAD + LABEL + sum(max((drawn[(one_of[m], way, "")]["runs"][0][1] - drawn[(one_of[m], way, "")]["runs"][0][0] + 1 + 2 * ABOUT) * LARGER, int(fs.getlength(said_alone[m]))) + 3 * GUTTER for m in ALONE)
    broad = max(PAD + LABEL + len(tails) * (cut_w + GUTTER) + big_w + PAD, alone_w)

    def larger(k, x0, x1):
        cut_ = Image.fromarray(pics[k][big[1]:big[3], x0:x1].astype(np.uint8))
        return cut_.resize((cut_.width * LARGER, cut_.height * LARGER), Image.NEAREST)

    soft_said = "; ".join(f"{S.NAMES[m]} in the row {name_of(r)}, {w0} px broad and {w1} alone" for r, m, w0, w1 in soft[way][:3]) + (f"; and {len(soft[way]) - 3} more" if len(soft[way]) > 3 else "")
    counts = ", ".join(f"{WAYS[w].split(' (')[0].lower()} {len(soft[w])}" for w in WAYS)
    def say():
        print(f"bar whole sheet: PROVED before it wrote, read back from the drawn pictures of {WINDOWS[a.window]} at {CHIPS[a.chip]} ({chip:.0f} px, {pt} px a point), in the ways {', '.join(WAYS)}: {len(keys)} stills HELD, one bar; {len(rows)} rows and the five marks alone; with whole each mark told by its pixels (the next mark no nearer than {least[0]:.1f} times as far); the farthest from itself alone: as now {nearest['']:.3f}, with whole {nearest['-whole']:.3f}, 0 the very picture; as now {len(untold)} of {marks_now[0]} marks NOT clearly told from another by their pixels{(': ' + '; '.join(f'{m} in {r} [{w}]' for w, r, m in untold[:6])) if untold else ''}; with whole every mark as broad and as high as alone, a whole number of columns off to the pixel, the very pixels of the mark alone no fewer than {very_least['-whole']:.3f} of its pixels; as now at most {very_now_most['-whole']:.3f} of a mark whose place is not whole; whole moves a mark at most {moved_most['-whole']:.3f} px; marks not as broad or as high as alone as now: {counts}; the stills differ where the places differ, a row of one is one picture, the first mark the same pixels")
        if a.steps:
            print(f"bar whole sheet: BY STEPS, PROVED of the same stills: each mark told by its pixels, as broad and as high as alone, a whole number of columns off to the pixel, the very pixels no fewer than {very_least[STEPS]:.3f} of its pixels, the farthest from itself alone {nearest[STEPS]:.3f}; each step within {step_most[0]:.3f} px of the step as now (half a pixel the most allowed); a mark at most {moved_most[STEPS]:.3f} px from its place as now; {len(two)} of {len(rows)} rows two pictures by places and by steps in the way {way}, the others ONE: {', '.join(str(r) for r in two)}")
            print(f"bar whole sheet: THE GAPS DRAWN [{way}], of the {len(many)} rows of three marks and more: every gap of a row one number in {even_rows['']} as now, {even_rows['-whole']} by places, {even_rows[STEPS]} by steps; the most between the least and the greatest of a row, px: as now {spread['']}, places {spread['-whole']}, steps {spread[STEPS]}; seen, px: as now {seen['']}, places {seen['-whole']}, steps {seen[STEPS]}")
        for r in rows:
            gaps = [",".join(str(g) for g in gaps_of(r, t)) for t in tails]
            print(f"bar whole sheet: {r} [{way}]: gaps drawn now {gaps[0]} whole {gaps[1]}" + (f" steps {gaps[2]}" if a.steps else "") + "; " + "; ".join(f"{g['look']} now {g['off_now']:.2f} whole {g['off']:.0f}" + (f" steps {h['off']:.0f}" if a.steps else "") + f", broad {g['broad_now']}/{g['broad']}, very {g['very_now']}>{g['very']} of {g['n']}" for g, h in zip(got[(r, way, "-whole")], got[(r, way, mends[-1])])))

    if a.proofs:
        say()
        print("bar whole sheet: --proofs: the proofs alone; no sheet is written")
        return
    head = [
        (ft, f"THE PLACES OF A ROW UNDER A BOSS'S BAR ON WHOLE PIXELS: {WINDOWS[a.window]}, {CHIPS[a.chip]} ({chip:.0f} px), look B, the grass, way {WAYS[way]}. HELD."),
        (fs, "Every picture is a cut of a still the game's own drawer drew on the dev page, HELD (no time passes), the row handed by hand: a stand-in of the bar, with no strip, nothing of it in the game. At the left the row at TRUE SIZE as now and on whole pixels; at the right the same two rows with each pixel made a square " + f"{LARGER} times as broad, the row as now over the row on whole pixels. Under the head, the five marks alone, as large: what each mark is when it is a row of one. The rows with Chill bear its two stacks as blue pips."),
        (fs, f"THE FAULT, found in MARKS 152: a place across is no whole pixel, so a mark is drawn anew between two pixels in every row it stands in and reads softer in one row than in another. As now, in this way: {soft_said}. Marks not as broad or as high as alone, of the rows proved: {counts}."),
        (fs, f"THE MEND: each mark stands the nearest whole number of pixels from where it stands as a row of one, so it is the very picture in every row. No mark is moved more than half a pixel (the most here: {moved_most['-whole']:.2f} px); the first mark is moved by nothing; a gap between two marks changes by a pixel at most, and the gaps drawn are said under each row."),
        (fs, f"PROVED by the script before it wrote, read back from the drawn pictures, in all three ways ({len(keys)} stills, every one HELD, of one bar): with whole each drawn mark is told by its own pixels (the next mark no nearer than {least[0]:.1f} times as far), in the order the page says; as now {len(untold)} of {marks_now[0]} marks are so far from themselves alone that their pixels do not clearly tell them from another mark; WITH WHOLE every mark of every row is drawn as broad and as high as alone, in the very rows of pixels, a whole number of columns off, to the pixel, and no fewer than {very_least['-whole'] * 100:.0f} in 100 of its pixels are the very pixels of the mark alone (the others stand over another piece of ground, which shows through them); AS NOW at most {very_now_most['-whole'] * 100:.0f} in 100 are, of a mark whose place is not whole. By the sheet's own measure of how far a drawn mark is from itself alone (0 the very picture, 1 nothing alike), the farthest mark as now stands at {nearest['']:.3f}, with whole at {nearest['-whole']:.3f}. A row whose places differ is two pictures, a row of one is ONE picture, the first mark is the same pixels in both."),
    ]
    if a.steps:
        m_ = len(many)
        head[0] = (ft, f"A ROW UNDER A BOSS'S BAR ON WHOLE PIXELS, BY PLACES AND BY STEPS: {WINDOWS[a.window]}, {CHIPS[a.chip]} ({chip:.0f} px), look B, the grass, way {WAYS[way]}. HELD.")
        head[1] = (fs, "Every picture is a cut of a still the game's own drawer drew on the dev page, HELD (no time passes), the row handed by hand: a stand-in of the bar, with no strip, nothing of it in the game. At the left the row at TRUE SIZE three times: as now, whole by places (MARKS 153) and whole by steps (MARKS 154); at the right the same three with each pixel made a square " + f"{LARGER} times as broad, as now over by places over by steps. Under the head, the five marks alone, as large. The rows with Chill bear its two stacks as blue pips.")
        head[3] = (fs, f"BY PLACES (MARKS 153): each mark stands the nearest whole number of pixels from where it stands as a row of one, each by itself, so it is the very picture in every row; no mark is moved more than half a pixel (the most here: {moved_most['-whole']:.2f} px), but two neighbours may go half a pixel each, one to the left and one to the right, and the gap between them is as much as a pixel off the way's. BY STEPS (MARKS 154, an offer): the STEP from each mark to the next is the nearest whole number of pixels to the way's own step, so each mark is still the very picture and each gap is within half a pixel of the way's (the most here: {step_most[0]:.2f} px). THE PRICE: the roundings add up along the row, so a mark may stand half a pixel from its place as now for each mark before it (the most here: {moved_most[STEPS]:.2f} px).")
        head.insert(4, (fs, f"THE GAPS DRAWN, read from the pictures and said under each row (NOT proved even), of the {m_} rows of three marks and more in this way: every gap of a row one number in {even_rows['']} of {m_} as now, {even_rows['-whole']} by places, {even_rows[STEPS]} by steps; the most between the least and the greatest gap of one row, px: as now {spread['']}, by places {spread['-whole']}, by steps {spread[STEPS]}; the gaps seen, px: as now {', '.join(map(str, seen['']))}; by places {', '.join(map(str, seen['-whole']))}; by steps {', '.join(map(str, seen[STEPS]))}. The way's own gap is no whole number of pixels, so on whole pixels a gap of one number and a gap of the next stand in one row: no rounding that keeps each gap within half a pixel of the way's makes every drawn gap alike."))
        head[5] = (fs, head[5][1] + f" BY STEPS the same holds of every mark of every row (the very pixels no fewer than {very_least[STEPS] * 100:.0f} in 100, the farthest from itself alone at {nearest[STEPS]:.3f}); each step is within half a pixel of the step as now and no mark farther from its place as now than half a pixel for each mark before it; a row whose places differ by places and by steps is two pictures, else ONE ({len(two)} of the {len(rows)} rows are two in this way).")
    faults = []
    if a.faults:
        for line in open(a.faults, encoding="utf-8").read().splitlines():
            for tag in (f"[{a.window}] ", "[all] "):
                if line.startswith(tag):
                    faults += S.wrap(line[len(tag):], fs, broad - PAD * 2)
    wrapped, head_h = [], PAD
    for f, words in head:
        ls = S.wrap(words, f, broad - PAD * 2)
        wrapped.append((f, ls))
        head_h += len(ls) * (22 if f is ft else 16) + 6
    alone_h = 20 + big_h + 22
    xs = tuple(PAD + LABEL + j * (cut_w + GUTTER) for j in range(len(tails) + 1))
    said = ("AS NOW, at true size", "ON WHOLE PIXELS, at true size", f"THE ROW {LARGER} TIMES LARGER: as now over on whole pixels. A mark's count, 4/342: 4 of its 342 pixels are the very pixels of the mark alone.")
    if a.steps:
        said = ("AS NOW, at true size", "WHOLE BY PLACES (MARKS 153), at true size", "WHOLE BY STEPS (MARKS 154), at true size", f"THE ROW {LARGER} TIMES LARGER: as now over whole by places over whole by steps. A mark's count, 4/342: 4 of its 342 pixels are the very pixels of the mark alone.")
    titles = [S.wrap(words, fl, cut_w if x != xs[-1] else big_w) for x, words in zip(xs, said)]
    title_h = 6 + 15 * max(len(t) for t in titles)
    def words_under(r, t):
        marks = got[(r, way, t or mends[0])]
        what = "AS NOW" if not t else "ON WHOLE PIXELS" if not a.steps else "WHOLE BY PLACES" if t != STEPS else "WHOLE BY STEPS"
        off = "off" if t else "off_now"
        very_ = "very" if t else "very_now"
        lines = [
            f"{what}: px from where each stands alone: " + ", ".join(f"{S.NAMES[g['look']]} {g[off]:.2f}" for g in marks),
            "the very pixels of the mark alone: " + ", ".join(f"{S.NAMES[g['look']]} {g[very_]}/{g['n']}" for g in marks),
        ]
        runs = drawn[(r, way, t)]["runs"]
        gaps = "; the gaps drawn, px: " + ", ".join(str(q[0] - p_[1] - 1) for p_, q in zip(runs, runs[1:]))
        if not t:
            lines.append("px broad (alone): " + ", ".join(f"{S.NAMES[g['look']]} {g['broad_now']} ({g['broad']})" for g in marks) + gaps)
        else:
            lines.append("every mark as broad as alone" + gaps)
        lines = [l for words in lines for l in S.wrap(words, fs, big_w)]
        return lines

    words_h = 4 + 14 * max(len(words_under(r, t)) for r in DRAWN for t in tails)
    row_h = 6 + len(tails) * (big_h + words_h) + 6
    tall = head_h + alone_h + title_h + len(DRAWN) * row_h + (26 + len(faults) * 16 + PAD if faults else 0) + PAD
    sheet = Image.new("RGB", (broad, tall), S.PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for f, ls in wrapped:
        for l in ls:
            d.text((PAD, y), l, font=f, fill=S.INK)
            y += 22 if f is ft else 16
        y += 6
    # The five marks alone, larger.
    d.line([(PAD, y), (broad - PAD, y)], fill=S.RULE, width=1)
    d.text((PAD, y + 4), f"THE FIVE MARKS ALONE, each a row of one, {LARGER} times larger (as now and on whole pixels they are one picture):", font=fb_, fill=S.INK)
    x = PAD + LABEL
    for m in ALONE:
        v = drawn[(one_of[m], way, "")]
        x0, x1 = v["runs"][0]
        cut_ = larger(shot(one_of[m], way, ""), x0 - ABOUT, x1 + 1 + ABOUT)
        sheet.paste(cut_, (x, y + 20))
        d.text((x, y + 20 + big_h + 3), said_alone[m], font=fs, fill=S.INK)
        x += max(cut_.width, int(fs.getlength(said_alone[m]))) + 3 * GUTTER
    if x > broad:
        stop("the five marks alone are broader than the sheet")
    y += alone_h
    for x, ls in zip(xs, titles):
        for i, l in enumerate(ls):
            d.text((x, y + 4 + i * 15), l, font=fl, fill=S.INK)
    y += title_h
    for r in DRAWN:
        d.line([(PAD, y), (broad - PAD, y)], fill=S.RULE, width=1)
        ty = y + 6
        stacks = "the lay's own row, Chill at two stacks" if isinstance(r, int) else "handed by hand, no stacks"
        for f, w in [(fb_, name_of(r)), (fs, stacks)]:
            for l in S.wrap(w, f, LABEL - PAD):
                d.text((PAD, ty), l, font=f, fill=S.INK)
                ty += 15
        if ty > y + row_h:
            stop("the words beside a row are taller than its place")
        for j, t in enumerate(tails):
            k = shot(r, way, t)
            sheet.paste(Image.fromarray(pics[k][box[1]:box[3], box[0]:box[2]].astype(np.uint8)), (xs[j], y + 6))
            by = y + 6 + j * (big_h + words_h)
            sheet.paste(larger(k, big[0], big[2]), (xs[-1], by))
            lines = words_under(r, t)
            for i, l in enumerate(lines):
                d.text((xs[-1], by + big_h + 2 + i * 14), l, font=fs, fill=S.INK)
        y += row_h
    if faults:
        d.text((PAD, y + 4), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb_, fill=S.INK)
        y += 26
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=S.INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - the places of a row under a boss's bar on whole pixels, as now and whole, with the gaps even and the tops level, {WINDOWS[a.window]}, {CHIPS[a.chip]}, look B, the grass, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    if a.steps:
        name = name.replace("the places of a row under a boss's bar on whole pixels, as now and whole", "a row under a boss's bar on whole pixels, as now, by places and by steps")
    if way != "level":
        name = name.replace("with the gaps even and the tops level", f"the way {way}")
    if len(name.encode("utf-8")) > 250:
        stop("the sheet's name is too long for a file")
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= S.MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {S.MOST} or more")
    say()
    print(f"bar whole sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
