# THE ROW UNDER A BOSS'S BAR WITH THE GAPS EVEN AND THE TOPS LEVEL: A SHEET A WINDOW, THE BAR'S LEFT HALF AT
# TRUE SIZE, HELD, three columns side by side (MARKS 151; the lead's word of Dec 8, 2026, 2:35 AM MT: "the
# marks tops level and the gaps even under the bar, red first on your page, a held sheet a window"):
#   A  FLUSH (`flush`), the way before: what is drawn of the first mark at the bar's left edge, the marks a
#      chip's step apart by their middles, each on the middle of its chip;
#   B  THE GAPS EVEN (`even`): A with one length between the rooms of two neighbours;
#   C  THE GAPS EVEN AND THE TOPS LEVEL (`level`): B with each mark lifted so that its top stands at the top of
#      its chip. THE WORKING WAY since the lead's ruling of Dec 8, 2026, 3:31 AM MT, point 1 (MARKS 156: the
#      words of this sheet said A was, as it was when the sheet was first made).
# THE ROWS are the count's (dev/boss-row-count.mjs --out; tests/world/marks/boss-row-rides.json), taken by the
# rule of the sheet of MARKS 149 (dev/status-bar-flush-sheet.py, rows_of), not typed here: each of the five
# alone; of the rows of two marks and more the MULTI the rides stand in after most moments; and the row of
# five, which is the lay's own and bears Chill's stacks. After them the lay's own rows of LAY marks
# (dev/status-lay.ts, STATUS_BAR), Chill bearing the stacks the lay writes by hand: the rows with pips.
#   python3 -B src/world/marks/dev/status-bar-level-sheet.py --count <count.json> --rows
# says the rows to hand, and the stills are made by
#   dev/status-still.mjs --windows <window> --floors LA1.1 --pictures --bar --bar-rows 0,1,3,5
#       --bar-chips <chip> --bar-chips-rows --bar-shown <the rows> --bar-flush --bar-even --bar-level
#       --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-level-sheet.py --count <count.json> --facts <FACTS.json>
#       --window <window> --chip <chip> --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark and no bar. THE TICKS over the cuts are
# the sheet's own: the bar's left end and its middle, as the facts name them.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES:
#   1 every still is HELD, of the window and the chip asked, from the pictures (look B), in one look of the
#     pips, with no strip, in no order asked and with one bar; the facts name the way and the words of each;
#     the lay's body under the bar bears stacks of Chill;
#   2 each row, in each column, is as many marks apart as its words, every pixel of it under the bar and
#     within the bar's breadth;
#   3 WHICH MARK STANDS WHERE is read from the picture, not from the facts: each drawn mark is told by its
#     own pixels, held to the stills of the five marks alone; every row of every column is in one order;
#   4 FLUSH in all three: the first drawn pixel of every row stands in the pixel that holds the bar's left
#     edge, and is the same pixel in A, B and C; where the first mark bears pips it may stand in the next
#     pixel, and the sheet says in which rows it does (the drawer smooths no pip);
#   5 THE GAPS: the bare room between two drawn neighbours, over every row of the sheet, is one length within
#     the allowance in B and in C, and is not in A;
#   6 UP AND DOWN: every mark of B stands on the pixel rows it stands on in A; every mark of C stands in the
#     columns it stands in in B; THE TOPS of all marks of the sheet are one line within the allowance in C and
#     are not in A nor in B;
#   7 the stills DIFFER where they should: A and B are ONE picture, pixel for pixel, in every row of one mark
#     and two in every row of more; B and C are two pictures in every row that holds a mark the pictures
#     show lifted by a pixel row or more.
# Else no sheet is written. The numbers here are the sheet's own.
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

COLS = ("A", "B", "C")
WAY = {"A": "flush", "B": "even", "C": "level"}
WINDOWS = F.WINDOWS
CHIPS = F.CHIPS
# The lay's own rows shown after the count's: so many of its first words.
LAY = (1, 3)
# The allowance of the bare room between two drawn neighbours from one length, in px: a pixel for the edges of
# two drawn marks, each read to a whole pixel, and a share of the chip for the room kept for pips not borne.
GAP_PX, GAP_SHARE = 1.0, 0.05
# The allowance of the tops from one line, in px: the top of a drawn mark is read to a whole pixel row.
TOP_PX = 1
# A drawn mark is told as in the sheet of MARKS 149.
CLEAR, OWN, SHIFT = F.CLEAR, F.OWN, F.SHIFT
# The cut about the bar's left half, in points: left of the bar, right of its middle, over the bar, under the lowest pixel of a row.
SIDE, PAST, OVER, UNDER = 8, 6, 3, 3
TICK_H = 7
WORDS_H = 32
LABEL = 150
GUTTER = 8
PAD = S.PAD


def stop(why):
    sys.exit(f"bar level sheet: {why}: no sheet is written")


def px_list(vs):
    return ", ".join(str(int(v)) for v in vs)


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
    ruled, after, moments = F.rows_of(count)
    if a.rows:
        print(",".join(S.key_of(r) for r in ruled if len(r) < len(S.NAMES)))
        return
    if not (a.facts and a.window and a.chip and a.out_dir):
        stop("--facts, --window, --chip and --out-dir are asked")
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == a.window and s.get("view") == "widest" and s["floor"] == S.FLOOR}
    if "pictures-bar-0" not in stills:
        stop("the still of no row is not there")
    f0 = stills["pictures-bar-0"]
    under = [b for b in f0["lay"]["bodies"] if b["kind"] == "elite"]
    if len(under) != 1 or not under[0]["stacks"].get("chill", 0) >= 1:
        stop("the lay's body under the bar bears no stack of Chill")
    stacks = under[0]["stacks"]["chill"]
    # A row of the sheet: its words, whether it is the lay's own (bearing the stacks), and its name.
    rows = [(r, len(r) == len(S.NAMES)) for r in ruled]
    tail = {c: f"-{WAY[c]}" for c in COLS}

    def shot(row, col):
        r, lay = row
        shown = "" if lay else f"-shown-{S.key_of(r)}"
        return f"pictures{shown}-bar-{len(r)}-chip-{a.chip}{tail[col]}"

    keys = ["pictures-bar-0"] + [shot(r, c) for r in rows for c in COLS] + [f"pictures-bar-{n}-chip-{a.chip}{tail[c]}" for n in LAY for c in COLS]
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
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in keys}
    bar, px, pt, gap = f0["bar"], f0["pxPerL"], f0["pxPerPt"], f0["lay"]["gap"]
    if not bar or any(stills[k]["bar"] != bar for k in keys):
        stop("the stand-in of the bar is not one in every still")
    b = bar["bar"]
    left, mid, right, bottom = b["x"], b["x"] + b["w"] / 2, b["x"] + b["w"], b["y"] + b["h"]
    # The first pixel row wholly under the bar.
    under_bar = int(np.ceil(bottom))
    chips = {stills[k]["chipSizeL"] for k in keys[1:]}
    if len(chips) != 1:
        stop("the stills are of more chips than one")
    chip = chips.pop() * px
    step = chip * (1 + gap)
    p0 = pics["pictures-bar-0"]

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    def read(k, n):
        """What is drawn of a row: the runs of columns, and of each run its pixel rows and its cut."""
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
        cuts, tops, feet = [], [], []
        for x0, x1 in runs:
            rs = np.nonzero(d[:, x0:x1 + 1].any(axis=1))[0]
            tops.append(int(rs.min()))
            feet.append(int(rs.max()) + 1)
            cuts.append(np.abs(pics[k] - p0).max(axis=2)[rs.min():rs.max() + 1, x0:x1 + 1].astype(float))
        return {"runs": runs, "tops": tops, "feet": feet, "cuts": cuts, "gaps": [runs[i + 1][0] - runs[i][1] - 1 for i in range(len(runs) - 1)]}

    # 2
    drawn = {(r, c): read(shot(r, c), len(r[0])) for r in rows for c in COLS}
    # The lay's own rows of LAY marks: their words are told from the picture by 3 against the lay's row of five.
    five = rows[-1]
    # 3: which mark stands where, by its own pixels, held to the five alone of the same column.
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

    own = {c: {next(iter(r[0])): drawn[(r, c)]["cuts"][0] for r in rows if len(r[0]) == 1} for c in COLS}
    if any(sorted(own[c]) != sorted(S.NAMES) for c in COLS):
        stop("the stills of the five marks alone are not all there")
    least, nearest = [None], [0.0]

    def tell(k, got, among):
        told = []
        for cut_, c in got:
            far = sorted((far_of(cut_, own[c][look]), look) for look in among)
            if far[0][0] > OWN:
                stop(f"{k}: a drawn mark is {far[0][0]:.2f} far from the nearest mark, {far[0][1]}: none of them")
            nearest[0] = max(nearest[0], far[0][0])
            if len(far) > 1:
                clear = far[1][0] / max(far[0][0], 1e-9)
                if clear < CLEAR:
                    stop(f"{k}: a drawn mark is not clearly {far[0][1]}'s (the next, {far[1][1]}, {clear:.1f} times as far)")
                least[0] = clear if least[0] is None else min(least[0], clear)
            told.append(far[0][1])
        if len(set(told)) != len(told):
            stop(f"{k}: the marks told by their pixels are {told}: one twice")
        return told

    for r in rows:
        for c in COLS:
            told = tell(shot(r, c), [(cut_, c) for cut_ in drawn[(r, c)]["cuts"]], r[0])
            if frozenset(told) != r[0]:
                stop(f"{shot(r, c)}: the marks told by their pixels are {told}, the words {sorted(r[0])}")
            drawn[(r, c)]["looks"] = told
    order = drawn[(five, "A")]["looks"]
    # The lay's own rows of LAY marks: read, told among the five, and added as rows of the sheet.
    for n in LAY:
        told = None
        for c in COLS:
            k = f"pictures-bar-{n}-chip-{a.chip}{tail[c]}"
            got = read(k, n)
            got["looks"] = tell(k, [(cut_, c) for cut_ in got["cuts"]], S.NAMES)
            if told is None:
                told = got["looks"]
                row = (frozenset(told), True)
                if "chill" not in row[0]:
                    stop(f"{k}: the lay's own row of {n} holds no Chill: it would show no pips")
                if row in rows:
                    stop(f"{k}: the lay's own row of {n} is a row of the sheet already")
            elif got["looks"] != told:
                stop(f"{k}: the lay's own row of {n} is {got['looks']} here and {told} in A")
            drawn[(row, c)] = got
        rows.append(row)
    for r in rows:
        for c in COLS:
            s = stills[shot(r, c)]
            words = r[0] if r[1] else frozenset(s.get("barShown") or [])
            if s.get("barWay") != WAY[c] or s.get("barChip") != a.chip or words != r[0] or s.get("barRow") != len(r[0]) or (r[1] and s.get("barShown") is not None):
                stop(f"{shot(r, c)}: the facts say the way {s.get('barWay')}, the chip {s.get('barChip')}, the words {s.get('barShown')}")
            if drawn[(r, c)]["looks"] != [l for l in order if l in r[0]]:
                stop(f"{shot(r, c)}: the marks stand {drawn[(r, c)]['looks']}, not in the order of the row of five {order}")
    # 4: the pixel that holds the bar's left edge, or, where the first mark bears pips, at most the next
    # (the drawer smooths no pip: a round covers a pixel only where it holds the pixel's middle, so a pip set
    # to an edge that stands on a half pixel begins in the next).
    late = []
    for r in rows:
        ins = {drawn[(r, c)]["runs"][0][0] - int(np.floor(left)) for c in COLS}
        if len(ins) != 1:
            stop(f"{S.key_of(r[0])}: the first drawn pixel is not one in the three columns ({sorted(ins)})")
        into = ins.pop()
        pips = r[1] and drawn[(r, "A")]["looks"][0] == "chill"
        if into != 0 and not (pips and into == 1):
            stop(f"{S.key_of(r[0])}: the first drawn pixel stands {into} px in from the pixel that holds the bar's left edge ({left})")
        if into:
            late.append(r)
    # 5
    allow = GAP_PX + GAP_SHARE * chip
    gaps = {c: [g for r in rows for g in drawn[(r, c)]["gaps"]] for c in COLS}
    spread = {c: max(gaps[c]) - min(gaps[c]) for c in COLS}
    for c in ("B", "C"):
        if spread[c] > allow:
            stop(f"{c}: the bare room between two drawn neighbours is {min(gaps[c])} to {max(gaps[c])} px, more than {allow:.1f} px apart")
    if spread["A"] <= allow:
        stop(f"A: the bare room between two drawn neighbours is {min(gaps['A'])} to {max(gaps['A'])} px, within {allow:.1f} px: the sheet would show no difference")
    # 6
    for r in rows:
        if drawn[(r, "A")]["tops"] != drawn[(r, "B")]["tops"] or drawn[(r, "A")]["feet"] != drawn[(r, "B")]["feet"]:
            stop(f"{S.key_of(r[0])}: a mark of B does not stand on the pixel rows it stands on in A")
        if drawn[(r, "B")]["runs"] != drawn[(r, "C")]["runs"]:
            stop(f"{S.key_of(r[0])}: a mark of C does not stand in the columns it stands in in B")
    tops = {c: [t - under_bar for r in rows for t in drawn[(r, c)]["tops"]] for c in COLS}
    feet = {c: [t - under_bar for r in rows for t in drawn[(r, c)]["feet"]] for c in COLS}
    tspread = {c: max(tops[c]) - min(tops[c]) for c in COLS}
    fspread = {c: max(feet[c]) - min(feet[c]) for c in COLS}
    if tspread["C"] > TOP_PX:
        stop(f"C: the tops stand {min(tops['C'])} to {max(tops['C'])} px under the bar, more than {TOP_PX} px apart")
    for c in ("A", "B"):
        if tspread[c] <= TOP_PX:
            stop(f"{c}: the tops stand {min(tops[c])} to {max(tops[c])} px under the bar, within {TOP_PX} px: the sheet would show no difference")
    # 7
    lifted = {}
    for r in rows:
        ab = int(changed(pics[shot(r, "A")], pics[shot(r, "B")]).sum())
        bc = int(changed(pics[shot(r, "B")], pics[shot(r, "C")]).sum())
        if (ab == 0) != (len(r[0]) == 1):
            stop(f"{S.key_of(r[0])}: A and B are {'ONE picture' if ab == 0 else 'two pictures'} in a row of {len(r[0])}")
        up = max(tb - tc for tb, tc in zip(drawn[(r, "B")]["tops"], drawn[(r, "C")]["tops"]))
        if min(tb - tc for tb, tc in zip(drawn[(r, "B")]["tops"], drawn[(r, "C")]["tops"])) < 0:
            stop(f"{S.key_of(r[0])}: a mark of C stands lower than in B")
        if up >= 1 and bc == 0:
            stop(f"{S.key_of(r[0])}: B and C are ONE picture where a mark is lifted")
        lifted[r] = (ab, bc, up)
    two_bc = sum(1 for r in rows if lifted[r][1] > 0)
    up_rows = sum(1 for r in rows if lifted[r][2] >= 1)
    if up_rows == 0:
        stop("no mark of the sheet is lifted by a pixel row: the proof would be empty")
    multi = sum(1 for r in rows if len(r[0]) > 1)

    names = ", ".join(S.NAMES[l] for l in order)
    late_said = "" if not late else " in every row but " + " and ".join(", ".join(S.NAMES[l] for l in order if l in r[0]) for r in late) + " of the lay's own, where Chill stands first and bears pips: there it is the next pixel (the bar's edge stands on a half pixel and the drawer smooths no pip)"
    foot = max(max(v["feet"]) for v in drawn.values())
    box = (int(left - SIDE * pt), int(b["y"] - OVER * pt), int(mid + PAST * pt), int(foot + UNDER * pt))
    reach = max(v["runs"][-1][1] for v in drawn.values())
    if reach + 1 > box[2]:
        stop("a row reaches past the cut")
    cut_w, cut_h = box[2] - box[0], box[3] - box[1]
    broad = PAD + LABEL + len(COLS) * (cut_w + GUTTER) - GUTTER + PAD
    fb_, fs, ft, fl = S.font(13, True), S.font(12), S.font(16, True), S.font(12, True)
    said = {
        "A": "A  FLUSH, the way before: the marks a chip's step apart by their middles, each on the middle of its chip",
        "B": "B  THE GAPS EVEN: one length between the rooms of two neighbours. An offer.",
        "C": "C  THE GAPS EVEN AND THE TOPS LEVEL: B, each mark lifted to the top of its chip. The working way.",
    }
    head = [
        (ft, f"THE ROW UNDER A BOSS'S BAR WITH THE GAPS EVEN AND THE TOPS LEVEL: {WINDOWS[a.window]}, {CHIPS[a.chip]} ({chip:.0f} px), look B, the grass, THE BAR'S LEFT HALF AT TRUE SIZE. HELD."),
        (fs, f"Every picture is a cut of a still the game's own drawer drew on the dev page, HELD (no time passes), the row handed by hand: a stand-in of the bar, with no strip, nothing of it in the game. The two ticks over a cut are the bar's left end and its middle. A: the way before, what is drawn of the first mark at the bar's left edge. B: the same row with one length of bare room between two neighbours. C, the working way: B with each mark lifted so that its top stands at the top of its chip. The order is the contract's in all three: {names}."),
        (fs, f"THE ROWS are the count's own, by the rule of the sheet of MARKS 149: each of the five alone, the {F.MULTI} rows of two marks and more that the rides of main stand in after most moments, and the row of five; then the lay's own rows of {' and '.join(str(n) for n in LAY)}. In the row of five and in the lay's own rows Chill bears {stacks} stacks, by hand (the pips); the rows handed bear none. Beside a row of the count: after how many of its {moments} moments the rides stand in it."),
        (fs, f"READ BACK from the drawn pictures: the bar is {b['w']:.0f} px broad, {b['w'] / pt:.0f} points of this window ({f0['width']} px, {pt} px a point), its left edge at x {left} px, its foot at y {bottom} px. THE FIRST DRAWN PIXEL of a row is the pixel that holds the bar's left edge{late_said}. THE BARE ROOM between two drawn neighbours, over all rows: A {min(gaps['A'])} to {max(gaps['A'])} px; B {min(gaps['B'])} to {max(gaps['B'])} px; C {min(gaps['C'])} to {max(gaps['C'])} px. THE TOPS, in whole bare pixel rows under the bar: A {min(tops['A'])} to {max(tops['A'])}; B {min(tops['B'])} to {max(tops['B'])}; C {min(tops['C'])} to {max(tops['C'])}. THE FEET, so many pixel rows under the bar: A {min(feet['A'])} to {max(feet['A'])}; B {min(feet['B'])} to {max(feet['B'])}; C {min(feet['C'])} to {max(feet['C'])}: in C the feet are less level than before."),
        (fs, f"PROVED by the script before it wrote: {len(keys)} stills, every one HELD, of one bar, with no strip and in no order asked; each row as many marks apart as its words, every pixel of it under the bar and within the bar's breadth; which mark stands where told from its own pixels against the stills of the five alone (the least clear {least[0]:.1f} times nearer its own than the next); the first drawn pixel of a row one pixel in A, B and C, the pixel that holds the bar's left edge{' in all but ' + str(len(late)) + ' rows, there the next' if late else ' in every row'}; the bare room between two neighbours one length within {allow:.1f} px in B and in C and not in A; every mark of B on the pixel rows it stands on in A, every mark of C in the columns it stands in in B; the tops one line within {TOP_PX} px in C and not in A nor in B; A and B ONE picture, pixel for pixel, in the {len(rows) - multi} rows of one mark and two in the {multi} rows of more; B and C two pictures in {two_bc} rows of {len(rows)}, among them all {up_rows} that hold a mark lifted by a pixel row or more."),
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
    row_h = TICK_H + cut_h + WORDS_H + 6
    tall = head_h + title_h + len(rows) * row_h + (26 + len(faults) * 16 + PAD if faults else 0) + PAD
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
    for r in rows:
        d.line([(PAD, y), (broad - PAD, y)], fill=S.RULE, width=1)
        ty = y + TICK_H
        n = len(r[0])
        if r[1] and n < len(S.NAMES):
            more = f"{n} {'mark' if n == 1 else 'marks'}, the lay's own; Chill bears {stacks} stacks"
        elif r[1]:
            more = f"{n} marks; Chill bears {stacks} stacks; the rides stand so after {after.get(r[0], 0)} of {moments} moments"
        else:
            more = f"{n} {'mark' if n == 1 else 'marks'}; the rides stand so after {after.get(r[0], 0)} of {moments} moments"
        for f, w in [(fb_, ", ".join(S.NAMES[l] for l in order if l in r[0])), (fs, more)]:
            for l in S.wrap(w, f, LABEL - PAD):
                d.text((PAD, ty), l, font=f, fill=S.INK)
                ty += 15
        if ty > y + row_h:
            stop("the words beside a row are taller than the row")
        for i, c in enumerate(COLS):
            x = PAD + LABEL + i * (cut_w + GUTTER)
            for tx in (left, mid):
                d.line([(x + tx - box[0], y), (x + tx - box[0], y + TICK_H - 1)], fill=S.INK, width=1)
            sheet.paste(Image.fromarray(pics[shot(r, c)][box[1]:box[3], box[0]:box[2]].astype(np.uint8)), (x, y + TICK_H))
            got = drawn[(r, c)]
            line = f"bare room between: {px_list(got['gaps'])} px" if got["gaps"] else "one mark: no room between"
            line2 = f"tops {px_list(t - under_bar for t in got['tops'])} px under the bar"
            for j, l in enumerate((line, line2)):
                if d.textlength(l, font=fs) > cut_w:
                    stop("the words under a cut are broader than the cut")
                d.text((x, y + TICK_H + cut_h + 2 + j * 14), l, font=fs, fill=S.INK)
        y += row_h
    if faults:
        d.text((PAD, y + 4), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb_, fill=S.INK)
        y += 26
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=S.INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - the row under a boss's bar flush, with the gaps even, and with the gaps even and the tops level, {WINDOWS[a.window]}, {CHIPS[a.chip]}, look B, the grass, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    if len(name.encode("utf-8")) > 250:
        stop("the sheet's name is too long for a file")
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= S.MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {S.MOST} or more")
    print(f"bar level sheet: PROVED before it wrote, read back from the drawn pictures of {WINDOWS[a.window]} at {CHIPS[a.chip]} ({chip:.0f} px, {pt} px a point): {len(keys)} stills, every one HELD, one bar, no strip, no order asked, the way and the words of each in the facts; each of the {len(rows)} rows in each of the {len(COLS)} columns as many marks apart as its words, under the bar and within its breadth; each mark told by its own pixels (the least clear {least[0]:.1f} times); the order {names}; the first drawn pixel of every row one pixel in A, B and C, the pixel that holds the bar's left edge ({left} px) in all but {len(late)} rows and there the next ({'; '.join(S.key_of(r[0]) for r in late) if late else 'none'}); the bare room between two drawn neighbours: A {min(gaps['A'])} to {max(gaps['A'])} px, B {min(gaps['B'])} to {max(gaps['B'])} px, C {min(gaps['C'])} to {max(gaps['C'])} px, the allowance {allow:.1f} px; B on A's pixel rows, C in B's columns; the tops in bare pixel rows under the bar: A {min(tops['A'])} to {max(tops['A'])}, B {min(tops['B'])} to {max(tops['B'])}, C {min(tops['C'])} to {max(tops['C'])}, the allowance {TOP_PX} px; the feet: A {min(feet['A'])} to {max(feet['A'])}, B {min(feet['B'])} to {max(feet['B'])}, C {min(feet['C'])} to {max(feet['C'])}; A and B one picture in the {len(rows) - multi} rows of one mark, two in the {multi} of more; B and C two pictures in {two_bc} rows of {len(rows)}, all {up_rows} with a mark lifted by a pixel row or more among them.")
    for r in rows:
        print(f"bar level sheet: {S.key_of(r[0])}{' (the lay, Chill ' + str(stacks) + ')' if r[1] else ''}: " + "; ".join(f"{c}: {'+'.join(drawn[(r, c)]['looks'])} gaps {drawn[(r, c)]['gaps']} tops {[t - under_bar for t in drawn[(r, c)]['tops']]} feet {[t - under_bar for t in drawn[(r, c)]['feet']]}" for c in COLS) + f"; A|B differ in {lifted[r][0]} px, B|C in {lifted[r][1]} px")
    print(f"bar level sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
