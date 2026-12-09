# WHERE THE ROW UNDER A BOSS'S BAR BEGINS: THE WHOLE BAR AT TRUE SIZE, A SHEET A WINDOW, the row of one, two,
# three, four and five marks in three ways one under the other: AS IT IS LAID NOW (about the bar's middle),
# GROWN FROM A KEPT LEFT END (the left end of a row of five about the middle; the lead's working way, his
# word of Dec 8, 2026, 1:10 AM MT) and GROWN FROM THE BAR'S OWN LEFT END (the first mark's left edge at the
# bar's; MARKS 148, his order: "one more column beside (d): the row grown from THE BARS OWN LEFT END ..., so
# that I see whether a row flush with the bar reads as meant where (d) reads as not yet filled", and "how
# wide that bar is ...: a row that hangs left under a wide bar is another picture than under a narrow one").
# THE ROWS are the count's (dev/boss-row-count.mjs --out <count.json>), taken by a rule, not typed here: for
# each number of marks the first row of that many in the stretch's fight (status-bar-stretch-sheet.py,
# STRETCH), else in the first fight of the count's file that holds one. It says which rows it needs:
#   python3 -B src/world/marks/dev/status-bar-begins-sheet.py --count <count.json> --rows
# and the stills of those rows are made by
#   dev/status-still.mjs --windows <window> --floors LA1.1 --pictures --bar --bar-rows 0 --bar-chips <chip>
#       --bar-shown <the rows> --bar-left --bar-edge --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-begins-sheet.py --count <count.json> --facts <FACTS.json>
#       --window <window> --chip <chip> --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark and no bar. THE TICKS over the cuts are
# the sheet's own: the bar's left end, its middle and its right end, as the facts name them.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES:
#   1 every still is HELD, of the window and the chip asked, from the pictures (B), in one look of the pips,
#     with no strip and one bar; the facts name the way and the words of each;
#   2 each row, in each way, is as many marks apart as the count's row holds, every pixel of it under the bar
#     and within the bar's breadth;
#   3 each mark stands at its way's place within the allowance: AS NOW a step apart about the bar's middle;
#     FROM A KEPT LEFT END a step apart from the left end of a row of five about the middle; FROM THE BAR'S
#     OWN LEFT END a step apart from half a chip in from the bar's left edge;
#   4 any two ways are ONE picture, pixel for pixel, exactly where the rule gives them the same places;
#   5 in the two ways from a left end a mark that the rule leaves in its place between two rows of the sheet
#     is, pixel for pixel, one picture in both rows: it does not stir.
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

WAYS = (("close", "AS NOW"), ("left", "FROM A KEPT LEFT END (d)"), ("edge", "FROM THE BAR'S OWN LEFT END"))
TAIL = {"close": "", "left": "-left", "edge": "-edge"}
WINDOWS = {"wide": "the computer", "ipad": "the iPad", "phoneUpright": "the upright phone"}
CHIPS = {"plan": "the plan's chip", "between": "the middle chip", "foe": "the foe's chip"}
# The allowance of a mark's middle from its rule's place, in px of a chip of ALLOW_AT px, grown with the chip:
# the marks' pictures are not drawn about their middles to the pixel.
ALLOW, ALLOW_AT = 1.5, 24
# The cut about the bar, in points: at each side, over the bar and under the lowest pixel of a row.
SIDE, OVER, UNDER = 10, 4, 4
TICK_H = 7
LABEL = 252
PAD = S.PAD


def stop(why):
    sys.exit(f"bar begins sheet: {why}: no sheet is written")


def num(v):
    """A signed number of the sheet's words: whole where it is whole, else to one place."""
    return f"{v:+.1f}".replace(".0", "")


def rows_of(count):
    """For each number of marks the first row of that many: in the stretch's fight, else in the first fight that holds one."""
    fights = [(r["ride"], f) for r in count["rides"] for f in r["fights"]]
    first = [rf for rf in fights if rf[0] == S.STRETCH["ride"] and rf[1]["fight"] == S.STRETCH["fight"]]
    if len(first) != 1:
        stop(f"the count holds no fight {S.STRETCH['fight']} of {S.STRETCH['ride']}")
    out = []
    for n in range(1, len(S.NAMES) + 1):
        for ride, f in first + [rf for rf in fights if rf != first[0]]:
            hit = next((m for m in S.moments_of(f) if len(m["row"]) == n), None)
            if hit:
                out.append({"row": hit["row"], "ride": ride, "fight": f, "tick": hit["tick"]})
                break
        else:
            stop(f"no counted fight holds a row of {n}")
    return out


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
    hz = count["stepHz"]
    taken = rows_of(count)
    rows = [t["row"] for t in taken]
    if a.rows:
        print(",".join(S.key_of(r) for r in rows))
        return
    if not (a.facts and a.window and a.chip and a.out_dir):
        stop("--facts, --window, --chip and --out-dir are asked")
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == a.window and s.get("view") == "widest" and s["floor"] == S.FLOOR}

    def shot(row, way):
        return f"pictures-shown-{S.key_of(row)}-bar-{len(row)}-chip-{a.chip}{TAIL[way]}"

    keys = ["pictures-bar-0"] + [shot(r, w) for r in rows for w, _ in WAYS]
    if not set(keys) <= set(stills):
        stop(f"the stills asked are not all there; missing {sorted(set(keys) - set(stills))[:3]}")
    # 1
    if not all(stills[k].get("held") is True for k in keys):
        stop("a still is not HELD")
    if any(stills[k].get("barStrip") or stills[k].get("barLow") or stills[k].get("barFoes") for k in keys):
        stop("a still bears a strip, a low bar or looks at the foes")
    for r in rows:
        for w, _ in WAYS:
            s = stills[shot(r, w)]
            if s.get("barWay") != (None if w == "close" else w) or s.get("barChip") != a.chip or frozenset(s.get("barShown") or []) != r or s.get("barRow") != len(r):
                stop(f"{shot(r, w)}: the facts say the way {s.get('barWay')}, the chip {s.get('barChip')}, the words {s.get('barShown')}")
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
    five = rows[-1]
    if len(five) != len(S.NAMES):
        stop("the last row is not of all five")
    chips = {stills[shot(r, w)]["chipSizeL"] for r in rows for w, _ in WAYS}
    if len(chips) != 1:
        stop("the stills are of more chips than one")
    chip = chips.pop() * px
    step = chip * (1 + gap)
    allow = ALLOW * chip / ALLOW_AT
    # The order of the marks in a row: the facts' own of the row of five (the drawer's), held to the pictures by 5.
    order = list(stills[shot(five, "close")]["barShown"])
    if sorted(order) != sorted(five):
        stop("the facts of the row of five do not name its five marks")
    n5 = len(order)
    p0 = pics["pictures-bar-0"]

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    def rule_of(w, r, look):
        """The rule's middle of a mark of a row in a way, in px of the picture."""
        i = [l for l in order if l in r].index(look)
        if w == "edge":
            return left + chip / 2 + i * step
        return mid + (i - ((n5 if w == "left" else len(r)) - 1) / 2) * step

    drawn, worst = {}, 0.0
    for r in rows:
        for w, _ in WAYS:
            # 2
            d = changed(pics[shot(r, w)], p0)
            if not d.any():
                stop(f"{shot(r, w)}: no row is drawn")
            if d[:int(bottom), :].any():
                stop(f"{shot(r, w)}: a pixel on or over the bar differs from the still of no row")
            cols = np.nonzero(d.any(axis=0))[0]
            if cols.min() < left - 0.5 or cols.max() + 1 > right + 0.5:
                stop(f"{shot(r, w)}: the row leaves the bar's breadth ({cols.min()} to {cols.max() + 1} px, the bar {left} to {right})")
            runs = S.runs_of(d.any(axis=0))
            if len(runs) != len(r):
                stop(f"{shot(r, w)}: the drawn row is {len(runs)} runs of columns, not {len(r)} marks apart")
            ys = np.nonzero(d.any(axis=1))[0]
            mids = [(x0 + x1 + 1) / 2 for x0, x1 in runs]
            # 3
            for i, look in enumerate([l for l in order if l in r]):
                off = mids[i] - rule_of(w, r, look)
                if abs(off) > allow:
                    stop(f"{shot(r, w)}: {look} stands {off:+.1f} px from the rule's place, the allowance {allow:.1f}")
                worst = max(worst, abs(off))
            drawn[(r, w)] = {"runs": runs, "mids": mids, "y": (int(ys.min()), int(ys.max()) + 1)}
    # 4
    same = {}
    for i, (w1, _) in enumerate(WAYS):
        for w2, _ in WAYS[i + 1:]:
            same[(w1, w2)] = 0
            for r in rows:
                on_one = all(abs(rule_of(w1, r, look) - rule_of(w2, r, look)) < 1e-6 for look in r)
                one = not changed(pics[shot(r, w1)], pics[shot(r, w2)]).any()
                if on_one != one:
                    stop(f"{S.key_of(r)}: {w1} and {w2} are {'ONE picture' if one else 'two pictures'} where the rule says {'one' if on_one else 'two'}")
                same[(w1, w2)] += one
    # 5
    stays = {}
    for w in ("left", "edge"):
        stays[w] = 0
        for i, r1 in enumerate(rows):
            for r2 in rows[i + 1:]:
                for look in r1 & r2:
                    i1, i2 = ([l for l in order if l in r].index(look) for r in (r1, r2))
                    if i1 != i2:
                        continue
                    x0, x1 = drawn[(r1, w)]["runs"][i1]
                    if [x0, x1] != drawn[(r2, w)]["runs"][i2] or changed(pics[shot(r1, w)][:, x0:x1 + 1], pics[shot(r2, w)][:, x0:x1 + 1]).any():
                        stop(f"{w}: {look} keeps its place from {S.key_of(r1)} to {S.key_of(r2)} by the rule and is not one picture in both")
                    stays[w] += 1
        if not stays[w]:
            stop(f"{w}: no mark of the sheet keeps its place between two rows: the proof would be empty")

    def read(r, w):
        runs = drawn[(r, w)]["runs"]
        x0, x1 = runs[0][0], runs[-1][1] + 1
        return {"in": x0 - left, "out": right - x1, "off": (x0 + x1) / 2 - mid, "broad": x1 - x0}

    foot = max(v["y"][1] for v in drawn.values())
    box = (int(left - SIDE * pt), int(b["y"] - OVER * pt), int(right + SIDE * pt), int(foot + UNDER * pt))
    cut_w, cut_h = box[2] - box[0], box[3] - box[1]
    broad = PAD + LABEL + cut_w + PAD
    fb_, fs, ft, fl = S.font(13, True), S.font(12), S.font(16, True), S.font(12, True)
    five_read = read(five, "close")
    name_of = lambda t: next(ft_["card"] for r_ in count["rides"] if r_["ride"] == t["ride"] for ft_ in r_["fights"] if ft_["fight"] == t["fight"]["fight"])
    sources = []
    for t in taken:
        src = f"{name_of(t)}, fight {t['fight']['fight']} of {t['ride']}"
        if src not in sources:
            sources.append(src)
    head = [
        (ft, f"WHERE THE ROW UNDER A BOSS'S BAR BEGINS, IN THREE WAYS: {WINDOWS[a.window]}, {CHIPS[a.chip]} ({chip:.0f} px), look B, the grass, THE WHOLE BAR AT TRUE SIZE. HELD."),
        (fs, f"Every picture is a cut of a still the game's own drawer drew on the dev page, HELD (no time passes), the row handed by hand: a stand-in of the bar, with no strip, nothing of it in the game. Under each number of marks the same row in three ways, one under the other: AS NOW (about the bar's middle), FROM A KEPT LEFT END (the working way (d): the left end of a row of five about the middle) and FROM THE BAR'S OWN LEFT END (the first mark's left edge at the bar's). The ticks over each cut are the sheet's own: the bar's left end, its middle and its right end."),
        (fs, f"THE ROWS are the count's own, by a rule: for each number of marks the first row of that many in the stretch's fight, else in the first counted fight that holds one ({'; '.join(sources)}). The order of the marks in a row is the drawer's."),
        (fs, f"READ BACK from the drawn pictures: the bar is {b['w']:.0f} px broad, {b['w'] / pt:.0f} points of this window ({stills[keys[0]]['width']} px, {pt} px a point); a mark's step is {step:.1f} px; the row of five is {five_read['broad']} px of drawn pixels, {100 * five_read['broad'] / b['w']:.0f} in 100 of the bar. Beside each cut: how far in from the bar's left end the row's first drawn pixel stands, and where the middle of the drawn row stands from the bar's middle."),
        (fs, f"PROVED by the script before it wrote: {len(keys)} stills, every one HELD, of one bar, with no strip; each row as many marks apart as its words, every pixel of it under the bar and within the bar's breadth; each mark within {allow:.1f} px of its way's place (the most {worst:.1f} px); two ways one picture, pixel for pixel, only where the rule gives the same places (as now and from a kept left end: {same[('close', 'left')]} of {len(rows)} rows, the row of five; with the bar's own left end: {same[('close', 'edge')]} and {same[('left', 'edge')]}); from a left end a mark that keeps its place between two rows of the sheet is one picture in both, pixel for pixel ({stays['left']} and {stays['edge']} such pairs)."),
    ]
    faults = []
    if a.faults:
        for line in open(a.faults, encoding="utf-8").read().splitlines():
            for tag in (f"[{a.window}] ", "[all] "):
                if line.startswith(tag):
                    faults += S.wrap(line[len(tag):], fs, broad - PAD * 2)
    head_h = PAD
    wrapped = []
    for f, words in head:
        ls = S.wrap(words, f, broad - PAD * 2)
        wrapped.append((f, ls))
        head_h += len(ls) * (22 if f is ft else 16) + 6
    row_h = 22 + len(WAYS) * (TICK_H + cut_h + 6) + PAD
    tall = head_h + len(rows) * row_h + (26 + len(faults) * 16 + PAD if faults else 0) + PAD
    sheet = Image.new("RGB", (broad, tall), S.PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for f, ls in wrapped:
        for l in ls:
            d.text((PAD, y), l, font=f, fill=S.INK)
            y += 22 if f is ft else 16
        y += 6
    reads = {}
    for t in taken:
        r = t["row"]
        d.line([(PAD, y), (broad - PAD, y)], fill=S.RULE, width=1)
        secs = (t["tick"] - t["fight"]["firstTick"]) / hz
        d.text((PAD, y + 4), f"{len(r)} {'mark' if len(r) == 1 else 'marks'}: {', '.join(S.NAMES[l] for l in order if l in r)}   ({name_of(t)}, tick {t['tick']}, {secs:.2f} s into the fight)", font=fb_, fill=S.INK)
        y += 22
        for w, said in WAYS:
            got = read(r, w)
            reads[(len(r), w)] = got
            x = PAD + LABEL
            for tx in (left, mid, right):
                d.line([(x + tx - box[0], y), (x + tx - box[0], y + TICK_H - 1)], fill=S.INK, width=1)
            cut = Image.fromarray(pics[shot(r, w)][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
            sheet.paste(cut, (x, y + TICK_H))
            ty = y + TICK_H
            for l in S.wrap(said, fl, LABEL - PAD):
                d.text((PAD, ty), l, font=fl, fill=S.INK)
                ty += 15
            words = f"first drawn pixel {num(got['in'])} px ({num(got['in'] / pt)} pt) in from the bar's left end; the row's middle {num(got['off'])} px ({num(got['off'] / pt)} pt) from the bar's middle"
            for l in S.wrap(words, fs, LABEL - PAD):
                d.text((PAD, ty), l, font=fs, fill=S.INK)
                ty += 14
            if ty > y + TICK_H + cut_h + 6:
                stop("the words beside a cut are taller than the cut")
            y += TICK_H + cut_h + 6
        y += PAD
    if faults:
        d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb_, fill=S.INK)
        y += 26
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=S.INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - where the row under a boss's bar begins in three ways, as now, from a kept left end, from the bar's own left end, {WINDOWS[a.window]}, {CHIPS[a.chip]}, look B, the grass, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    if len(name.encode("utf-8")) > 250:
        stop("the sheet's name is too long for a file")
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= S.MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {S.MOST} or more")
    print(f"bar begins sheet: PROVED before it wrote, read back from the drawn pictures of {WINDOWS[a.window]} at {CHIPS[a.chip]} ({chip:.0f} px, {pt} px a point): {len(keys)} stills, every one HELD, one bar, no strip, the way and the words of each in the facts; each of the {len(rows)} rows in each of the {len(WAYS)} ways as many marks apart as its words, under the bar and within its breadth; every mark within {allow:.1f} px of its way's place (the most {worst:.1f} px); two ways ONE picture only where the rule gives the same places (close-left {same[('close', 'left')]}, close-edge {same[('close', 'edge')]}, left-edge {same[('left', 'edge')]} of {len(rows)} rows); a mark that keeps its place between two rows is one picture in both in {stays['left']} pairs from a kept left end and {stays['edge']} from the bar's own.")
    print(f"bar begins sheet: the bar {b['w']:.0f} px = {b['w'] / pt:.0f} pt broad at x {left} px; the step {step:.1f} px; the row of five {five_read['broad']} px drawn, {100 * five_read['broad'] / b['w']:.0f} in 100 of the bar")
    for n in range(1, len(rows) + 1):
        print(f"bar begins sheet: {n} marks: " + "; ".join(f"{w}: in {reads[(n, w)]['in']:+.1f} px, middle {reads[(n, w)]['off']:+.1f} px, broad {reads[(n, w)]['broad']} px" for w, _ in WAYS))
    print(f"bar begins sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
