# THE ROW AT THE BAR'S OWN LEFT END, FLUSH TO THE PIXEL, AND IN AN ORDER OF THE DRAWER'S OWN: A SHEET A WINDOW,
# THE BAR'S LEFT HALF AT TRUE SIZE, three columns side by side (MARKS 149; the lead's word of Dec 8, 2026,
# 1:54 AM MT: "(b) YES, flush to the pixel: the first marks bare edge comes off the rows start; red first on
# the dev page", and "add ONE column to the held sheet, the bars own left end with the ROW DRAWERS OWN ORDER
# Rot, Burn, Bleed, Chill, Shock (a sort in the drawer on the dev page alone)"):
#   A  AS IT WAS LAID THERE IN MARKS 148 (`edge`): the first CHIP's left edge at the bar's;
#   B  FLUSH (`flush`): what is DRAWN of the first mark at the bar's left edge;
#   C  FLUSH, the marks in the drawer's own order by name (`flush`, the order `calm`).
# THE ROWS are the count's (dev/boss-row-count.mjs --out; tests/world/marks/boss-row-rides.json), taken by a
# rule, not typed here: each of the five alone; of the rows of two marks and more the MULTI the rides stand
# in after most moments; and the row of five. It says which rows it needs:
#   python3 -B src/world/marks/dev/status-bar-flush-sheet.py --count <count.json> --rows
# and the stills of those rows are made by
#   dev/status-still.mjs --windows <window> --floors LA1.1 --pictures --bar --bar-rows 0 --bar-chips <chip>
#       --bar-shown <the rows> --bar-edge --bar-flush --bar-order <order> --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-flush-sheet.py --count <count.json> --facts <FACTS.json>
#       --window <window> --chip <chip> --order <order> --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark and no bar. THE TICKS over the cuts are
# the sheet's own: the bar's left end and its middle, as the facts name them.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES:
#   1 every still is HELD, of the window and the chip asked, from the pictures (B), in one look of the pips,
#     with no strip and one bar; the facts name the way, the order and the words of each;
#   2 each row, in each column, is as many marks apart as its words, every pixel of it under the bar and
#     within the bar's breadth;
#   3 WHICH MARK STANDS WHERE is read from the picture, not from the facts: each drawn mark is told by its
#     own pixels, held to the stills of the five marks alone; every row of A and B is in one order and every
#     row of C in one order, and the script says both;
#   4 FLUSH: in B and C the first drawn pixel of every row stands in the pixel that holds the bar's left
#     edge; in A it stands further in; in every column the marks follow a step apart within the allowance;
#   5 B and C are ONE picture, pixel for pixel, exactly where the two orders give the same row, and two
#     where they do not;
#   6 a mark that the rule leaves in its place between two rows of the sheet (the same number in the row and,
#     flush, the same first mark) is, pixel for pixel, one picture in both rows: it does not stir.
# Else no sheet is written. The numbers here are the sheet's own.
import argparse
import importlib.util
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("stretch_sheet", os.path.join(HERE, "status-bar-stretch-sheet.py"))
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)

COLS = ("A", "B", "C")
WAY = {"A": "edge", "B": "flush", "C": "flush"}
WINDOWS = {"wide": "the computer", "ipad": "the iPad", "phoneUpright": "the upright phone", "phoneSideways": "the sideways phone"}
CHIPS = {"plan": "the plan's chip", "between": "the middle chip", "foe": "the foe's chip"}
# The rows of two marks and more that are shown: those the rides stand in after most moments.
MULTI = 5
# The allowance of a mark's middle from a step's place after the first, in px of a chip of ALLOW_AT px, grown
# with the chip: the marks' pictures are not drawn about their middles to the pixel.
ALLOW, ALLOW_AT = 3.0, 24
# A drawn mark is told as the mark whose still alone it is nearest to (far_of: what each changed of the still
# of no row, pixel by pixel, at the best shift of SHIFT px either way; the grass under a mark is another at
# another place, so the same mark is not at 0). It is told when it is no further than OWN from its own and the
# next mark of its row is CLEAR times as far.
CLEAR, OWN, SHIFT = 1.5, 0.25, 2
# The cut about the bar's left half, in points: left of the bar, right of its middle, over the bar, under the lowest pixel of a row.
SIDE, PAST, OVER, UNDER = 8, 6, 3, 3
TICK_H = 7
WORDS_H = 32
LABEL = 150
GUTTER = 8
PAD = S.PAD


def stop(why):
    sys.exit(f"bar flush sheet: {why}: no sheet is written")


def num(v):
    """A signed number of the sheet's words: whole where it is whole, else to one place."""
    return f"{v:+.1f}".replace(".0", "")


def rows_of(count):
    """The rows by the rule, and after how many moments the rides stand in each."""
    after, moments = {}, 0
    for ride in count["rides"]:
        for f in ride["fights"]:
            for m in S.moments_of(f):
                moments += 1
                row = frozenset(m["row"])
                after[row] = after.get(row, 0) + 1
    multi = sorted((r for r in after if 2 <= len(r) < len(S.NAMES)), key=lambda r: (-after[r], S.key_of(r)))[:MULTI]
    if len(multi) != MULTI:
        stop(f"the count holds fewer rows of two marks and more than {MULTI}")
    rows = [frozenset([look]) for look in sorted(S.NAMES)] + sorted(multi, key=lambda r: (len(r), -after[r], S.key_of(r))) + [frozenset(S.NAMES)]
    return rows, after, moments


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--count", required=True)
    ap.add_argument("--facts")
    ap.add_argument("--window", choices=sorted(WINDOWS))
    ap.add_argument("--chip", choices=sorted(CHIPS))
    ap.add_argument("--order")
    ap.add_argument("--out-dir")
    ap.add_argument("--faults")
    ap.add_argument("--rows", action="store_true")
    a = ap.parse_args()
    count = json.load(open(a.count, encoding="utf-8"))
    rows, after, moments = rows_of(count)
    if a.rows:
        print(",".join(S.key_of(r) for r in rows if len(r) < len(S.NAMES)))
        return
    if not (a.facts and a.window and a.chip and a.order and a.out_dir):
        stop("--facts, --window, --chip, --order and --out-dir are asked")
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == a.window and s.get("view") == "widest" and s["floor"] == S.FLOOR}
    tail = {"A": "-edge", "B": "-flush", "C": f"-flush-order-{a.order}"}
    order_of = {"A": None, "B": None, "C": a.order}

    def shot(row, col):
        shown = "" if len(row) == len(S.NAMES) else f"-shown-{S.key_of(row)}"
        return f"pictures{shown}-bar-{len(row)}-chip-{a.chip}{tail[col]}"

    keys = ["pictures-bar-0"] + [shot(r, c) for r in rows for c in COLS]
    if not set(keys) <= set(stills):
        stop(f"the stills asked are not all there; missing {sorted(set(keys) - set(stills))[:3]}")
    # 1
    if not all(stills[k].get("held") is True for k in keys):
        stop("a still is not HELD")
    if any(stills[k].get("barStrip") or stills[k].get("barLow") or stills[k].get("barFoes") for k in keys):
        stop("a still bears a strip, a low bar or looks at the foes")
    for r in rows:
        for c in COLS:
            s = stills[shot(r, c)]
            # The row of five is the lay's own (no words handed): its marks are told from the picture by 3.
            words = r if s.get("barShown") is None and len(r) == len(S.NAMES) else frozenset(s.get("barShown") or [])
            if s.get("barWay") != WAY[c] or s.get("barOrder") != order_of[c] or s.get("barChip") != a.chip or words != r or s.get("barRow") != len(r):
                stop(f"{shot(r, c)}: the facts say the way {s.get('barWay')}, the order {s.get('barOrder')}, the chip {s.get('barChip')}, the words {s.get('barShown')}")
    looks = {stills[k].get("pipLook") for k in keys}
    if len(looks) != 1:
        stop(f"the stills are of more pips' looks than one: {sorted(str(l) for l in looks)}")
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in keys}
    f0 = stills[keys[0]]
    bar, px, pt, gap = f0["bar"], f0["pxPerL"], f0["pxPerPt"], f0["lay"]["gap"]
    if not bar or any(stills[k]["bar"] != bar for k in keys):
        stop("the stand-in of the bar is not one in every still")
    b = bar["bar"]
    left, mid, right, bottom = b["x"], b["x"] + b["w"] / 2, b["x"] + b["w"], b["y"] + b["h"]
    chips = {stills[shot(r, c)]["chipSizeL"] for r in rows for c in COLS}
    if len(chips) != 1:
        stop("the stills are of more chips than one")
    chip = chips.pop() * px
    step = chip * (1 + gap)
    allow = ALLOW * chip / ALLOW_AT
    p0 = pics["pictures-bar-0"]

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    # 2
    drawn = {}
    for r in rows:
        for c in COLS:
            k = shot(r, c)
            d = changed(pics[k], p0)
            if not d.any():
                stop(f"{k}: no row is drawn")
            if d[:int(bottom), :].any():
                stop(f"{k}: a pixel on or over the bar differs from the still of no row")
            cols = np.nonzero(d.any(axis=0))[0]
            if cols.min() + 1 <= left or cols.max() >= right:
                stop(f"{k}: the row leaves the bar's breadth ({cols.min()} to {cols.max() + 1} px, the bar {left} to {right})")
            runs = S.runs_of(d.any(axis=0))
            if len(runs) != len(r):
                stop(f"{k}: the drawn row is {len(runs)} runs of columns, not {len(r)} marks apart")
            ys = np.nonzero(d.any(axis=1))[0]
            cuts = []
            for x0, x1 in runs:
                rs = np.nonzero(d[:, x0:x1 + 1].any(axis=1))[0]
                cuts.append(np.abs(pics[k] - p0).max(axis=2)[rs.min():rs.max() + 1, x0:x1 + 1].astype(float))
            drawn[(r, c)] = {"runs": runs, "mids": [(x0 + x1 + 1) / 2 for x0, x1 in runs], "y": (int(ys.min()), int(ys.max()) + 1), "cuts": cuts}
    # 3: which mark stands where, by its own pixels, held to the five alone (column B).
    def far_of(p, q):
        """How far two drawn marks are, 0 the same and 1 nothing alike: one less the likeness of what each changed of the still of no row, pixel by pixel, the two laid over each other at the best of the shifts of SHIFT px either way."""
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

    own = {next(iter(r)): drawn[(r, "B")]["cuts"][0] for r in rows if len(r) == 1}
    if sorted(own) != sorted(S.NAMES):
        stop("the stills of the five marks alone are not all there")
    least, nearest = None, 0.0
    for r in rows:
        for c in COLS:
            told = []
            for cut in drawn[(r, c)]["cuts"]:
                far = sorted((far_of(cut, own[look]), look) for look in r)
                if far[0][0] > OWN:
                    stop(f"{shot(r, c)}: a drawn mark is {far[0][0]:.2f} far from the nearest mark of its row, {far[0][1]}: none of them")
                nearest = max(nearest, far[0][0])
                if len(far) > 1:
                    clear = far[1][0] / max(far[0][0], 1e-9)
                    if clear < CLEAR:
                        stop(f"{shot(r, c)}: a drawn mark is not clearly {far[0][1]}'s (the next, {far[1][1]}, {clear:.1f} times as far)")
                    least = clear if least is None else min(least, clear)
                told.append(far[0][1])
            if frozenset(told) != r or len(told) != len(r):
                stop(f"{shot(r, c)}: the marks told by their pixels are {told}, the words {sorted(r)}")
            drawn[(r, c)]["looks"] = told
    five = rows[-1]
    order = {c: drawn[(five, c)]["looks"] for c in COLS}
    for r in rows:
        for c in COLS:
            if drawn[(r, c)]["looks"] != [l for l in order[c] if l in r]:
                stop(f"{shot(r, c)}: the marks stand {drawn[(r, c)]['looks']}, not in the order of the column's row of five {order[c]}")
    if order["A"] != order["B"]:
        stop("A and B are not in one order")
    if order["C"] == order["B"]:
        stop("C is in the order of B: the column would show nothing")
    # 4
    worst = 0.0
    for r in rows:
        for c in COLS:
            got = drawn[(r, c)]
            x0 = got["runs"][0][0]
            if c == "A":
                if x0 < left + 1:
                    stop(f"{shot(r, c)}: the row as it was laid begins at the bar's edge: the sheet would show no difference")
            elif not x0 <= left < x0 + 1:
                stop(f"{shot(r, c)}: the first drawn pixel is the pixel {x0}, the bar's left edge stands at {left}")
            # After the first: a step apart, each mark's middle being off its chip's by its own picture.
            base = {look: drawn[(frozenset([look]), c)]["mids"][0] - drawn[(frozenset([look]), c)]["runs"][0][0] for look in r}
            first = got["looks"][0]
            # The chip of the first mark begins where its drawn pixels do, less its own bare edge (read from the still of that mark alone in A, where the chip's edge is the bar's).
            bare = {look: drawn[(frozenset([look]), "A")]["runs"][0][0] - left for look in r}
            chip0 = got["runs"][0][0] - bare[first]
            for i, look in enumerate(got["looks"]):
                want = chip0 + i * step + bare[look] + base[look]
                off = got["mids"][i] - want
                if abs(off) > allow:
                    stop(f"{shot(r, c)}: {look} stands {off:+.1f} px from a step's place, the allowance {allow:.1f}")
                worst = max(worst, abs(off))
    # 5
    one = 0
    for r in rows:
        same = not changed(pics[shot(r, "B")], pics[shot(r, "C")]).any()
        alike = drawn[(r, "B")]["looks"] == drawn[(r, "C")]["looks"]
        if same != alike:
            stop(f"{S.key_of(r)}: B and C are {'ONE picture' if same else 'two pictures'} where the two orders give {'the same row' if alike else 'another row'}")
        one += same
    if one == 0 or one == len(rows):
        stop("B and C are one picture in every row or in none: the proof would be empty")
    # 6
    stays = {}
    for c in COLS:
        stays[c] = 0
        for i, r1 in enumerate(rows):
            for r2 in rows[i + 1:]:
                l1, l2 = drawn[(r1, c)]["looks"], drawn[(r2, c)]["looks"]
                if c != "A" and l1[0] != l2[0]:
                    continue
                for look in r1 & r2:
                    i1, i2 = l1.index(look), l2.index(look)
                    if i1 != i2:
                        continue
                    x0, x1 = drawn[(r1, c)]["runs"][i1]
                    if [x0, x1] != drawn[(r2, c)]["runs"][i2] or changed(pics[shot(r1, c)][:, x0:x1 + 1], pics[shot(r2, c)][:, x0:x1 + 1]).any():
                        stop(f"{c}: {look} keeps its place from {S.key_of(r1)} to {S.key_of(r2)} by the rule and is not one picture in both")
                    stays[c] += 1
        if not stays[c]:
            stop(f"{c}: no mark of the sheet keeps its place between two rows: the proof would be empty")

    ins = {c: sorted({drawn[(r, c)]["runs"][0][0] - left for r in rows}) for c in COLS}
    names = {c: ", ".join(S.NAMES[l] for l in order[c]) for c in COLS}
    foot = max(v["y"][1] for v in drawn.values())
    box = (int(left - SIDE * pt), int(b["y"] - OVER * pt), int(mid + PAST * pt), int(foot + UNDER * pt))
    reach = max(v["runs"][-1][1] for v in drawn.values())
    if reach + 1 > box[2]:
        stop("a row reaches past the cut")
    cut_w, cut_h = box[2] - box[0], box[3] - box[1]
    broad = PAD + LABEL + len(COLS) * (cut_w + GUTTER) - GUTTER + PAD
    fb_, fs, ft, fl = S.font(13, True), S.font(12), S.font(16, True), S.font(12, True)
    said = {
        "A": "A  AS IT WAS LAID THERE (MARKS 148): the first CHIP's left edge at the bar's",
        "B": "B  FLUSH: what is DRAWN of the first mark at the bar's left edge. The working way.",
        "C": f"C  FLUSH, in an order of the drawer's own: {names['C']}. An offer.",
    }
    head = [
        (ft, f"THE ROW AT THE BAR'S OWN LEFT END, FLUSH TO THE PIXEL, AND IN ANOTHER ORDER: {WINDOWS[a.window]}, {CHIPS[a.chip]} ({chip:.0f} px), look B, the grass, THE BAR'S LEFT HALF AT TRUE SIZE. HELD."),
        (fs, f"Every picture is a cut of a still the game's own drawer drew on the dev page, HELD (no time passes), the row handed by hand: a stand-in of the bar, with no strip, nothing of it in the game. The two ticks over a cut are the bar's left end and its middle. A: the row as it was laid at the bar's own left end in MARKS 148. B: the same row with the first mark's own bare edge taken off its start. C: B with the marks sorted in the drawer on the dev page alone; what is shown and the contract's order are not touched."),
        (fs, f"THE ROWS are the count's own, by a rule: each of the five alone, the {MULTI} rows of two marks and more that the rides of main stand in after most moments, and the row of five. Beside each row: after how many of the count's {moments} moments the rides stand in it."),
        (fs, f"READ BACK from the drawn pictures: the bar is {b['w']:.0f} px broad, {b['w'] / pt:.0f} points of this window ({f0['width']} px, {pt} px a point), its left edge at x {left} px; a mark's step is {step:.1f} px. THE FIRST DRAWN PIXEL of a row stands in from the bar's left edge: A {', '.join(num(v) for v in ins['A'])} px by the first mark; B {', '.join(num(v) for v in ins['B'])} px; C {', '.join(num(v) for v in ins['C'])} px (the pixel that holds the edge). THE ORDER, told from each drawn mark's own pixels: A and B {names['B']}; C {names['C']}."),
        (fs, f"PROVED by the script before it wrote: {len(keys)} stills, every one HELD, of one bar, with no strip; each row as many marks apart as its words, every pixel of it under the bar and within the bar's breadth; which mark stands where told from its own pixels against the stills of the five alone (the least clear {least:.1f} times nearer its own than the next); in B and C the first drawn pixel of every row in the pixel that holds the bar's left edge, in A further in; the marks a step apart within {allow:.1f} px (the most {worst:.1f} px); B and C ONE picture, pixel for pixel, in the {one} rows the two orders lay alike and two in the other {len(rows) - one}; a mark that keeps its place between two rows is one picture in both (A {stays['A']}, B {stays['B']}, C {stays['C']} pairs)."),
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
        words = [(fb_, ", ".join(S.NAMES[l] for l in order["B"] if l in r)), (fs, f"{len(r)} {'mark' if len(r) == 1 else 'marks'}; the rides stand so after {after.get(r, 0)} of {moments} moments")]
        for f, w in words:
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
            line = f"first drawn pixel {num(got['runs'][0][0] - left)} px ({num((got['runs'][0][0] - left) / pt)} pt) in"
            if c == "C":
                same = got["looks"] == drawn[(r, "B")]["looks"]
                line2 = "ONE PICTURE with B, pixel for pixel" if same else "drawn: " + ", ".join(S.NAMES[l] for l in got["looks"])
            else:
                line2 = ""
            d.text((x, y + TICK_H + cut_h + 2), line, font=fs, fill=S.INK)
            d.text((x, y + TICK_H + cut_h + 16), line2, font=fl if c == "C" and line2.startswith("drawn") else fs, fill=S.INK)
        y += row_h
    if faults:
        d.text((PAD, y + 4), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb_, fill=S.INK)
        y += 26
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=S.INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - the row under a boss's bar at the bar's own left end, as laid, flush, and flush in the drawer's own order, {WINDOWS[a.window]}, {CHIPS[a.chip]}, look B, the grass, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    if len(name.encode("utf-8")) > 250:
        stop("the sheet's name is too long for a file")
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= S.MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {S.MOST} or more")
    print(f"bar flush sheet: PROVED before it wrote, read back from the drawn pictures of {WINDOWS[a.window]} at {CHIPS[a.chip]} ({chip:.0f} px, {pt} px a point): {len(keys)} stills, every one HELD, one bar, no strip, the way, the order and the words of each in the facts; each of the {len(rows)} rows in each of the {len(COLS)} columns as many marks apart as its words, under the bar and within its breadth; each mark told by its own pixels (the least clear {least:.1f} times); the order of A and B {names['B']}, of C {names['C']}; the first drawn pixel in from the bar's left edge ({left} px): A {ins['A']}, B {ins['B']}, C {ins['C']}; the marks a step ({step:.1f} px) apart within {allow:.1f} px (the most {worst:.1f}); B and C one picture in {one} rows of {len(rows)}, two in {len(rows) - one}; a staying mark one picture in both rows: A {stays['A']}, B {stays['B']}, C {stays['C']} pairs.")
    for r in rows:
        print(f"bar flush sheet: {S.key_of(r)} (after {after.get(r, 0)} of {moments} moments): " + "; ".join(f"{c}: {'+'.join(drawn[(r, c)]['looks'])} in {drawn[(r, c)]['runs'][0][0] - left:+.1f} px" for c in COLS))
    print(f"bar flush sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
