# THE MOVES OF A ROW UNDER A BOSS'S BAR AS A MARK BEGINS OR ENDS: ONE SHEET, THE BAR'S LEFT HALF AT TRUE SIZE,
# HELD, three columns side by side (MARKS 152, the painter's own next row, named to the lead in the mail of
# MARKS 151: "over the rides' 801 moments, how often and how far a staying mark moves under the bar"):
#   A  FLUSH (`flush`), the working way;
#   B  THE GAPS EVEN (`even`), an offer of MARKS 151;
#   C  THE GAPS EVEN AND THE TOPS LEVEL (`level`), an offer of MARKS 151.
# THE CHANGES SHOWN are the count's (dev/boss-row-count.mjs --out; tests/world/marks/boss-row-rides.json), by
# a rule, not typed here: of the moments at which a mark that stays stands at another number of its row, a
# change and its undoing told as one, the PAIRS that the rides hold at most moments. Each is shown as its two
# rows, the shorter over the longer.
#   python3 -B src/world/marks/dev/status-bar-moves-sheet.py --count <count.json> --rows
# says the rows to hand (the marks of the changes alone, then the changes' rows), and the stills are made by
#   dev/status-still.mjs --windows <window> --floors LA1.1 --pictures --bar --bar-rows 0,1
#       --bar-chips <chip> --bar-chips-rows --bar-shown <the rows> --bar-flush --bar-even --bar-level
#       --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-moves-sheet.py --count <count.json> --facts <FACTS.json>
#       --window <window> --chip <chip> --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark and no bar. THE TICKS AND THE LINE between
# the two cuts of a change are the sheet's own: the left edge of what is drawn of each mark that moves, in the
# row over and in the row under, and the length between.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES:
#   1 the rule's own tally stands with the count: the moments at which a staying mark stands at another number
#     are the count's `movesLeft`, fight by fight;
#   2 every still is HELD, of the window and the chip asked, from the pictures (look B), in one look of the
#     pips, with no strip, in no order asked and with one bar; the facts name the way and the words of each;
#   3 each row, in each column, is as many marks apart as its words, every pixel of it under the bar and
#     within the bar's breadth;
#   4 WHICH MARK STANDS WHERE is read from the picture, not from the facts: each drawn mark is told by its
#     own pixels, held to the stills of the marks alone; every row of every column is in one order, and the
#     places the page says it laid (barRowPlaces's own, the reckoning the test counts with) name the same
#     marks in the same order;
#   5 THE MOVES: in every change and every column, each mark that stays and stands left of the mark that
#     begins or ends is drawn in the very columns in both rows; each that stands right of it is drawn
#     elsewhere, as broad in both rows within a pixel, and each of its two edges as far off as the page's
#     places say, within the allowance;
#   6 the stills DIFFER: the two rows of a change are two pictures in every column; C stands in the columns
#     of B in every row.
# Else no sheet is written. The numbers here are the sheet's own.
import argparse
import importlib.util
import json
import os
import sys
from collections import Counter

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

COLS = ("A", "B", "C")
WAY = {"A": "flush", "B": "even", "C": "level"}
WINDOWS = F.WINDOWS
CHIPS = F.CHIPS
# The changes shown: so many pairs, those of most moments.
PAIRS = 4
# The allowance of a drawn move from the page's places, in px: each of the two drawn edges is read to a whole pixel.
MOVE_PX = 1.0
# The allowance of one mark's drawn breadth from row to row, in px: a place is no whole pixel.
BROAD_PX = 1
# A drawn mark is told as in the sheet of MARKS 149.
CLEAR, OWN, SHIFT = F.CLEAR, F.OWN, F.SHIFT
# The cut about the bar's left half, in points: left of the bar, right of its middle, over the bar, under the lowest pixel of a row.
SIDE, PAST, OVER, UNDER = 8, 6, 3, 3
# So many of the marks not drawn as broad in both rows are said by name in the head.
SOFT_SAID = 4
# The band between the two cuts of a change, where the move is drawn, in px of the sheet.
BAND = 14
WORDS_H = 32
LABEL = 150
GUTTER = 8
PAD = S.PAD


def stop(why):
    sys.exit(f"bar moves sheet: {why}: no sheet is written")


def moved_of(before, row):
    """The marks that stay and stand at another number of the row, the rows in the count's order of a row."""
    b, a = sorted(before), sorted(row)
    return [m for m in b if m in a and b.index(m) != a.index(m)]


def pairs_of(count):
    """The changes that move a staying mark, a change and its undoing as one: each pair's two rows (the shorter first) and how many moments go each way; and the moments with a move in all."""
    there, back, moments = Counter(), Counter(), 0
    for ride in count["rides"]:
        for fight in ride["fights"]:
            n = 0
            for m in S.moments_of(fight):
                if not moved_of(m["before"], m["row"]):
                    continue
                n += 1
                short, long_ = sorted((m["before"], m["row"]), key=lambda r: (len(r), S.key_of(r)))
                (there if m["before"] == short else back)[(short, long_)] += 1
            # 1
            if n != fight["movesLeft"]:
                stop(f"{ride['ride']} fight {fight['fight']}: {n} moments with a move by the sheet's rule, {fight['movesLeft']} in the count")
            moments += n
    pairs = sorted(set(there) | set(back), key=lambda p: (-(there[p] + back[p]), S.key_of(p[0]), S.key_of(p[1])))
    return [(p, there[p], back[p]) for p in pairs], moments


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", required=True)
    ap.add_argument("--facts")
    ap.add_argument("--window", choices=sorted(WINDOWS))
    ap.add_argument("--chip", choices=sorted(CHIPS))
    ap.add_argument("--out-dir")
    ap.add_argument("--faults")
    ap.add_argument("--rows", action="store_true")
    a = ap.parse_args()
    count = json.load(open(a.count, encoding="utf-8"))
    every, moments = pairs_of(count)
    shown = every[:PAIRS]
    if len(shown) < PAIRS:
        stop("the count holds fewer changes than the sheet shows")
    if len(every) > PAIRS and sum(every[PAIRS][1:]) == sum(shown[-1][1:]):
        stop("the last change shown and the next stand at as many moments: the rule picks none")
    alone = sorted({m for p, _, _ in shown for r in p for m in r})
    rows = sorted({r for p, _, _ in shown for r in p}, key=lambda r: (len(r), S.key_of(r)))
    if a.rows:
        print(",".join(alone + [S.key_of(r) for r in rows if len(r) > 1]))
        return
    if not (a.facts and a.window and a.chip and a.out_dir):
        stop("--facts, --window, --chip and --out-dir are asked")
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == a.window and s.get("view") == "widest" and s["floor"] == S.FLOOR}
    if "pictures-bar-0" not in stills:
        stop("the still of no row is not there")
    f0 = stills["pictures-bar-0"]

    def shot(r, col):
        return f"pictures-shown-{S.key_of(r)}-bar-{len(r)}-chip-{a.chip}-{WAY[col]}"

    ones = [frozenset([m]) for m in alone]
    asked = sorted(set(rows) | set(ones), key=lambda r: (len(r), S.key_of(r)))
    keys = ["pictures-bar-0"] + [shot(r, c) for r in asked for c in COLS]
    if not set(keys) <= set(stills):
        stop(f"the stills asked are not all there; missing {sorted(set(keys) - set(stills))[:3]}")
    # 2
    if not all(stills[k].get("held") is True for k in keys):
        stop("a still is not HELD")
    if any(stills[k].get("barStrip") or stills[k].get("barLow") or stills[k].get("barFoes") or stills[k].get("barOrder") for k in keys):
        stop("a still bears a strip, a low bar, an order asked or looks at the foes")
    looks = {stills[k].get("pipLook") for k in keys}
    if len(looks) != 1:
        stop(f"the stills are of more pips' looks than one: {sorted(str(l) for l in looks)}")
    for r in asked:
        for c in COLS:
            s = stills[shot(r, c)]
            if s.get("barWay") != WAY[c] or s.get("barChip") != a.chip or frozenset(s.get("barShown") or []) != r or s.get("barRow") != len(r):
                stop(f"{shot(r, c)}: the facts say the way {s.get('barWay')}, the chip {s.get('barChip')}, the words {s.get('barShown')}")
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in keys}
    bar, px, pt = f0["bar"], f0["pxPerL"], f0["pxPerPt"]
    if not bar or any(stills[k]["bar"] != bar for k in keys):
        stop("the stand-in of the bar is not one in every still")
    b = bar["bar"]
    left, mid, right, bottom = b["x"], b["x"] + b["w"] / 2, b["x"] + b["w"], b["y"] + b["h"]
    chips = {stills[k]["chipSizeL"] for k in keys[1:]}
    if len(chips) != 1:
        stop("the stills are of more chips than one")
    chip = chips.pop() * px
    p0 = pics["pictures-bar-0"]

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    # 3
    def read(k, n):
        d = changed(pics[k], p0)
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
        cuts, feet = [], []
        for x0, x1 in runs:
            rs = np.nonzero(d[:, x0:x1 + 1].any(axis=1))[0]
            feet.append(int(rs.max()) + 1)
            cuts.append(np.abs(pics[k] - p0).max(axis=2)[rs.min():rs.max() + 1, x0:x1 + 1].astype(float))
        return {"runs": runs, "feet": feet, "cuts": cuts}

    drawn = {(r, c): read(shot(r, c), len(r)) for r in asked for c in COLS}

    # 4
    def far_of(p, q):
        h, w = max(p.shape[0], q.shape[0]) + 2 * SHIFT, max(p.shape[1], q.shape[1]) + 2 * SHIFT
        on = np.zeros((h, w))
        on[SHIFT:SHIFT + p.shape[0], SHIFT:SHIFT + p.shape[1]] = p
        best = 0.0
        for dy in range(2 * SHIFT + 1):
            for dx in range(2 * SHIFT + 1):
                if dy + q.shape[0] > h or dx + q.shape[1] > w:
                    continue
                over = np.zeros((h, w))
                over[dy:dy + q.shape[0], dx:dx + q.shape[1]] = q
                best = max(best, float((on * over).sum() / np.sqrt((on * on).sum() * (over * over).sum())))
        return 1 - best

    own = {c: {next(iter(r)): drawn[(r, c)]["cuts"][0] for r in ones} for c in COLS}
    least, nearest = [None], [0.0]
    for r in rows:
        if len(r) == 1:
            continue
        for c in COLS:
            k, told = shot(r, c), []
            for cut_ in drawn[(r, c)]["cuts"]:
                far = sorted((far_of(cut_, own[c][look]), look) for look in r)
                if far[0][0] > OWN:
                    stop(f"{k}: a drawn mark is {far[0][0]:.2f} far from the nearest mark, {far[0][1]}: none of them")
                nearest[0] = max(nearest[0], far[0][0])
                if len(far) > 1:
                    clear = far[1][0] / max(far[0][0], 1e-9)
                    if clear < CLEAR:
                        stop(f"{k}: a drawn mark is not clearly {far[0][1]}'s (the next, {far[1][1]}, {clear:.1f} times as far)")
                    least[0] = clear if least[0] is None else min(least[0], clear)
                told.append(far[0][1])
            if len(set(told)) != len(told) or frozenset(told) != r:
                stop(f"{k}: the marks told by their pixels are {told}, the words {sorted(r)}")
            drawn[(r, c)]["looks"] = told
    for r in ones:
        for c in COLS:
            drawn[(r, c)]["looks"] = [next(iter(r))]
    order = sorted(alone, key=lambda m: min(drawn[(r, "A")]["looks"].index(m) - 100 * len(r) for r in rows if m in r))
    for r in asked:
        for c in COLS:
            k = shot(r, c)
            for other in asked:
                both = [m for m in drawn[(r, c)]["looks"] if m in other]
                if both != [m for m in drawn[(other, c)]["looks"] if m in r]:
                    stop(f"{k}: the marks stand {drawn[(r, c)]['looks']}, in another order than in {S.key_of(other)}")
            said = stills[k].get("barPlaces")
            if not said or [m["look"] for m in said] != drawn[(r, c)]["looks"]:
                stop(f"{k}: the page says it laid {[m['look'] for m in said or []]}, the picture shows {drawn[(r, c)]['looks']}")
            drawn[(r, c)]["at"] = {m["look"]: m["px"] for m in said}
    name_of = lambda r, c="A": ", ".join(S.NAMES[m] for m in drawn[(r, c)]["looks"])
    # 5, 6
    moves, weighed, soft = {}, {c: 0.0 for c in COLS}, []
    for p, there, back in shown:
        short, long_ = p
        change = sorted(long_ - short) + sorted(short - long_)
        for c in COLS:
            ds, dl = drawn[(short, c)], drawn[(long_, c)]
            if not changed(pics[shot(short, c)], pics[shot(long_, c)]).any():
                stop(f"{S.key_of(short)} and {S.key_of(long_)}, {c}: the two rows are ONE picture")
            got = []
            for m in ds["looks"]:
                if m not in dl["looks"]:
                    continue
                i, j = ds["looks"].index(m), dl["looks"].index(m)
                rs, rl = ds["runs"][i], dl["runs"][j]
                reckoned = dl["at"][m] - ds["at"][m]
                if i == j:
                    if rs != rl or abs(reckoned) > 1e-6:
                        stop(f"{S.key_of(short)} and {S.key_of(long_)}, {c}: {m} stays at its number and is drawn at {rs} and at {rl} (the page: {reckoned:.2f} px off)")
                    continue
                # A place is no whole pixel: the drawn breadth of one mark may differ by a pixel from row to row.
                grown = (rl[1] - rl[0]) - (rs[1] - rs[0])
                if abs(grown) > BROAD_PX:
                    stop(f"{S.key_of(short)} and {S.key_of(long_)}, {c}: {m} is {rs[1] - rs[0] + 1} px broad in one row and {rl[1] - rl[0] + 1} in the other")
                far = rl[0] - rs[0]
                if far == 0 or rl[1] == rs[1]:
                    stop(f"{S.key_of(short)} and {S.key_of(long_)}, {c}: {m} stands at another number and an edge of it is drawn in the very column")
                if abs(far - reckoned) > MOVE_PX or abs(rl[1] - rs[1] - reckoned) > MOVE_PX:
                    stop(f"{S.key_of(short)} and {S.key_of(long_)}, {c}: {m}'s edges are drawn {far} and {rl[1] - rs[1]} px off, the page's places say {reckoned:.2f}")
                if grown:
                    soft.append((short, long_, c, m, rs[1] - rs[0] + 1, rl[1] - rl[0] + 1))
                got.append({"look": m, "from": rs[0], "to": rl[0], "far": far, "reckoned": reckoned})
            if [g["look"] for g in got] != [m for m in ds["looks"] if m in moved_of(short, long_)]:
                stop(f"{S.key_of(short)} and {S.key_of(long_)}, {c}: the marks drawn elsewhere are {[g['look'] for g in got]}, the rule says {moved_of(short, long_)}")
            moves[(p, c)] = got
            weighed[c] += (there + back) * sum(abs(g["far"]) for g in got)
    for r in rows:
        if drawn[(r, "B")]["runs"] != drawn[(r, "C")]["runs"]:
            stop(f"{S.key_of(r)}: a mark of C does not stand in the columns it stands in in B")
    held_moments = sum(t + k for _, t, k in shown)

    foot = max(max(v["feet"]) for v in drawn.values())
    box = (int(left - SIDE * pt), int(b["y"] - OVER * pt), int(mid + PAST * pt), int(foot + UNDER * pt))
    reach = max(v["runs"][-1][1] for v in drawn.values())
    if reach + 1 > box[2]:
        stop("a row reaches past the cut")
    cut_w, cut_h = box[2] - box[0], box[3] - box[1]
    broad = PAD + LABEL + len(COLS) * (cut_w + GUTTER) - GUTTER + PAD
    fb_, fs, ft, fl = S.font(13, True), S.font(12), S.font(16, True), S.font(12, True)
    said = {
        "A": "A  FLUSH, the working way: the marks a chip's step apart by their middles",
        "B": "B  THE GAPS EVEN: one length between the rooms of two neighbours. An offer.",
        "C": "C  THE GAPS EVEN AND THE TOPS LEVEL: B, each mark lifted to the top of its chip. An offer.",
    }
    per = {c: weighed[c] / held_moments for c in COLS}
    less = "less" if weighed["B"] < weighed["A"] else "no less"
    soft_said = "A MARK IS NOT DRAWN AS BROAD IN EVERY ROW: " + "; ".join(f"{S.NAMES[m]} in {c}, {w0} px in the row over and {w1} in the row under" for _, _, c, m, w0, w1 in soft[:SOFT_SAID]) + (f"; and {len(soft) - SOFT_SAID} more" if len(soft) > SOFT_SAID else "") + ": a place across is no whole pixel, and the picture is drawn where it falls." if soft else "Every mark that moves is drawn as broad in both rows."
    head = [
        (ft, f"THE MOVES OF A ROW UNDER A BOSS'S BAR AS A MARK BEGINS OR ENDS: {WINDOWS[a.window]}, {CHIPS[a.chip]} ({chip:.0f} px), look B, the grass, THE BAR'S LEFT HALF AT TRUE SIZE. HELD."),
        (fs, "Every picture is a cut of a still the game's own drawer drew on the dev page, HELD (no time passes), the row handed by hand: a stand-in of the bar, with no strip, nothing of it in the game. NO MOTION is shown: each change is its two rows, the shorter over the longer, and in the band between them a red tick at the left edge of each mark that moves, in the row over and in the row under, with a red line the length of the move."),
        (fs, f"WHAT IS WEIGHED: the row with the gaps even (B, and C) is tidier than the working row (A); this is the stir each costs. In the rides of main (the count of MARKS 149: {sum(len(r['fights']) for r in count['rides'])} fights, {sum(f['moments'] for r in count['rides'] for f in r['fights'])} moments at which a mark begins or ends) a mark that stays stands at another number of its row at {moments} moments, in A, B and C alike: every row grows from the bar's left end. THE CHANGES SHOWN are, by rule, the {PAIRS} of the {len(every)} such changes (a change and its undoing told as one) that the rides hold at most moments: {held_moments} of the {moments}."),
        (fs, f"READ BACK from the drawn pictures: over the {held_moments} moments shown, a mark that moves goes {per['A']:.1f} px a moment in A, {per['B']:.1f} in B and {per['C']:.1f} in C ({per['A'] / chip:.2f}, {per['B'] / chip:.2f} and {per['C'] / chip:.2f} of the chip): {less} in B than in A. B is not the lesser in every change: where a mark begins BETWEEN two that stay, the marks after it move by the new mark's room and the one gap, which may be more than a chip's step; where a mark begins BEFORE the first, B moves the rest less. C moves as B: its marks stand in B's columns. The record bears no stacks: Chill stands here with no pip. {soft_said}"),
        (fs, f"PROVED by the script before it wrote: the rule's tally is the count's own, fight by fight ({moments} moments); {len(keys)} stills, every one HELD, of one bar, with no strip and in no order asked; each row as many marks apart as its words, under the bar and within its breadth; which mark stands where told from its own pixels against the stills of the marks alone (the nearest no further than {nearest[0]:.2f}, the next at least {least[0]:.1f} times as far), in one order ({', '.join(S.NAMES[m] for m in order)}), and the page's places name the same marks in the same order; in every change and column each mark left of the change is drawn in the very columns in both rows, each mark right of it elsewhere, as broad in both within {BROAD_PX} px, and each of its two edges as far off as the places the page reckons (barRowPlaces, the reckoning the test counts with) within {MOVE_PX:.0f} px; the two rows of a change are two pictures in every column; C stands in B's columns in every row."),
    ]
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
    title_h = 48
    row_h = 6 + cut_h + BAND + cut_h + WORDS_H + 6
    tall = head_h + title_h + len(shown) * row_h + (26 + len(faults) * 16 + PAD if faults else 0) + PAD
    sheet = Image.new("RGB", (broad, tall), S.PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for f, ls in wrapped:
        for l in ls:
            d.text((PAD, y), l, font=f, fill=S.INK)
            y += 22 if f is ft else 16
        y += 6
    for i, c in enumerate(COLS):
        ty = y
        for l in S.wrap(said[c], fl, cut_w):
            d.text((PAD + LABEL + i * (cut_w + GUTTER), ty), l, font=fl, fill=S.INK)
            ty += 15
        if ty > y + title_h:
            stop("a column's title is taller than its place")
    y += title_h
    for p, there, back in shown:
        short, long_ = p
        d.line([(PAD, y), (broad - PAD, y)], fill=S.RULE, width=1)
        ty = y + 6
        what = " and ".join(S.NAMES[m] for m in sorted(long_ - short))
        for f, w in [(fb_, name_of(short)), (fs, "and"), (fb_, name_of(long_)), (fs, f"{what} begins at {there} moments and ends at {back}, of the {moments} with a move")]:
            for l in S.wrap(w, f, LABEL - PAD):
                d.text((PAD, ty), l, font=f, fill=S.INK)
                ty += 15
        if ty > y + row_h:
            stop("the words beside a change are taller than its place")
        for i, c in enumerate(COLS):
            x = PAD + LABEL + i * (cut_w + GUTTER)
            for j, r in enumerate((short, long_)):
                sheet.paste(Image.fromarray(pics[shot(r, c)][box[1]:box[3], box[0]:box[2]].astype(np.uint8)), (x, y + 6 + j * (cut_h + BAND)))
            by = y + 6 + cut_h
            words = []
            for g in moves[(p, c)]:
                x0, x1 = x + g["from"] - box[0], x + g["to"] - box[0]
                d.line([(x0, by + 1), (x0, by + BAND // 2)], fill=S.RED, width=1)
                d.line([(x1, by + BAND // 2), (x1, by + BAND - 2)], fill=S.RED, width=1)
                d.line([(min(x0, x1), by + BAND // 2), (max(x0, x1), by + BAND // 2)], fill=S.RED, width=1)
                words.append(f"{S.NAMES[g['look']]} moves {abs(g['far'])} px, {abs(g['far']) / chip:.2f} of the chip")
                words.append(f"the page's places: {abs(g['reckoned']):.1f} px")
            if len(words) > 2:
                words = ["; ".join(words[0::2]), "; ".join(words[1::2])]
            for j, l in enumerate(words):
                if d.textlength(l, font=fs) > cut_w:
                    stop("the words under a cut are broader than the cut")
                d.text((x, y + 6 + cut_h + BAND + cut_h + 2 + j * 14), l, font=fs, fill=S.INK)
        y += row_h
    if faults:
        d.text((PAD, y + 4), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb_, fill=S.INK)
        y += 26
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=S.INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - the moves of a row under a boss's bar as a mark begins or ends, flush, with the gaps even, and with the gaps even and the tops level, {WINDOWS[a.window]}, {CHIPS[a.chip]}, look B, the grass, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    if len(name.encode("utf-8")) > 250:
        stop("the sheet's name is too long for a file")
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= S.MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {S.MOST} or more")
    print(f"bar moves sheet: PROVED before it wrote, read back from the drawn pictures of {WINDOWS[a.window]} at {CHIPS[a.chip]} ({chip:.0f} px, {pt} px a point): the rule's tally is the count's ({moments} moments with a move, {len(every)} changes, the {PAIRS} shown hold {held_moments}); {len(keys)} stills, every one HELD, one bar, no strip, no order asked; the marks told by their pixels (nearest {nearest[0]:.2f}, next {least[0]:.1f} times as far), one order {order}, the page's places in the same order; every mark left of a change in the very columns, every mark right of it elsewhere, as broad within {BROAD_PX} px ({len(soft)} not as broad to the pixel), and each edge as far as the page's places within {MOVE_PX:.0f} px; the two rows of a change two pictures in every column; C in B's columns. Px a moment over the shown: " + ", ".join(f"{c} {per[c]:.2f}" for c in COLS))
    for p, there, back in shown:
        print(f"bar moves sheet: {S.key_of(p[0])} | {S.key_of(p[1])} ({there} there, {back} back): " + "; ".join(f"{c}: " + ", ".join(f"{g['look']} {g['from']}>{g['to']} = {g['far']} px (page {g['reckoned']:.2f})" for g in moves[(p, c)]) for c in COLS))
    print(f"bar moves sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
