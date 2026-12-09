# AN OFFER OF KEPT PLACES FOR THE ROW UNDER A BOSS'S BAR, BESIDE THE ROW AS IT IS LAID NOW: a row of five, then
# of four (Burn ended), then of three (Bleed ended too), one over the other in ONE cut, in both ways (MARKS
# 143, the painter's own row, named to the lead Dec 7, 2026, 11:26 PM MT: "the offer (a), kept places under
# the bar (five, four, three; 24 and 16 px; grass and pale), beside the row as now; nothing of the game's row
# changed"), from the stills of
#   dev/status-still.mjs --windows wide --floors LA1.1,LA5.1 --pictures --bar --bar-rows 0,3,4,5
#       --bar-chips plan,between --bar-chips-rows --bar-kept --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-kept-sheet.py --facts <FACTS.json> --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark and no bar. THE TICKS between the cuts
# are the sheet's own: each stands on the paper over the middle of a mark as that cut's still drew it.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES, on each ground and at each size:
#   1 every still is HELD, of the computer, from the pictures (B), in one look of the pips, with no strip
#     and the bar the layout names; the facts name the way of each;
#   2 each row, in either way, is as many marks apart as asked, every pixel of it under the bar;
#   3 THE TWO WAYS DIFFER where they should: the row of five is ONE picture in both ways, pixel for pixel;
#     the rows of four and of three are not;
#   4 AS NOW (close): every mark that stays moves by half the step of the row within OFF px as a mark ends;
#   5 KEPT: as a mark ends NO PIXEL CHANGES outside the columns of the mark that ended, and in those columns
#     the picture is the picture of the bar with no row: the place is empty and every other mark stands
#     pixel for pixel where it stood.
# Else no sheet is written. The numbers here are the sheet's own.
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = (20, 20, 24)
TICK = (190, 30, 40)
PAPER = (244, 242, 236)
PAD = 10
# How near a middle read back must stand to the rule's, in px.
OFF = 1.5
MOST = 3_000_000
SIZES = (("between", "24 px"), ("plan", "16 px"))
GROUNDS = (("LA1.1", "THE PAINTED GRASS"), ("LA5.1", "THE PALE GROUND (a flat stand-in floor)"))
# The rows from the longest to the shortest, as a fight would show them when a mark ends.
ROWS = (5, 4, 3)
# A cut: so far left and right of the bar's middle, so far over the bar's lower edge and under the row's foot.
CUT = {"side": 120, "over": 10, "under": 6}
# The cuts enlarged by so much, the larger size and the smaller; a tick's height on the paper.
LARGER = {"between": 2, "plan": 2}
WAYS = (("close", "AS NOW"), ("kept", "KEPT PLACES"))
SHORT = {"LA1.1": "grass", "LA5.1": "pale ground"}
TICK_H = 7


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(words, fnt, broad):
    out, line = [], ""
    for w in words.split(" "):
        t = (line + " " + w).strip()
        if fnt.getlength(t) <= broad or not line:
            line = t
        else:
            out.append(line)
            line = w
    return out + ([line] if line else [])


def runs_of(cols):
    runs = []
    for x in np.nonzero(cols)[0]:
        if runs and x - runs[-1][1] - 1 <= 0:
            runs[-1][1] = int(x)
        else:
            runs.append([int(x), int(x)])
    return runs


def stop(why):
    sys.exit(f"bar kept sheet: {why}: no sheet is written")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    a = ap.parse_args()
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {(s["floor"], s["shot"]): s for s in facts["stills"] if s["window"] == "wide" and s.get("view") == "widest"}

    def shot(n, c, way):
        return f"pictures-bar-{n}-chip-{c}{'-kept' if way == 'kept' else ''}"

    keys = [(g, k) for g, _ in GROUNDS for k in ["pictures-bar-0"] + [shot(n, c, w) for n in ROWS for c, _ in SIZES for w, _ in WAYS]]
    if not set(keys) <= set(stills):
        stop("the stills asked are not all there (--windows wide --floors LA1.1,LA5.1 --pictures --bar --bar-rows 0,3,4,5 --bar-chips plan,between --bar-chips-rows --bar-kept --view widest)")
    if not all(stills[k].get("held") is True for k in keys):
        stop("a still is not HELD")
    if any(stills[k].get("barStrip") or stills[k].get("barLow") for k in keys):
        stop("a still bears a strip or a low bar")
    for g, k in keys:
        if stills[(g, k)].get("barWay") != ("kept" if k.endswith("-kept") else None):
            stop(f"{g} {k}: the facts say the way {stills[(g, k)].get('barWay')}")
    looks = {stills[k].get("pipLook") for k in keys}
    if len(looks) != 1:
        stop(f"the stills are of more pips' looks than one: {sorted(str(l) for l in looks)}")
    pip_look = looks.pop()
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in keys}
    f = stills[keys[0]]
    bar, px, pt, gap = f["bar"], f["pxPerL"], f["pxPerPt"], f["lay"]["gap"]
    if not bar:
        stop("the page gave no stand-in of the bar")
    b = bar["bar"]
    mid, bottom = b["x"] + b["w"] / 2, b["y"] + b["h"]

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    got = {}
    for g, _ in GROUNDS:
        p0 = pics[(g, "pictures-bar-0")]
        if stills[(g, "pictures-bar-0")]["bar"] != bar:
            stop(f"{g}: the stand-in's bar is not the first ground's")
        for c, _ in SIZES:
            rows = {}
            for w, _ in WAYS:
                for n in ROWS:
                    s = stills[(g, shot(n, c, w))]
                    if s.get("barChip") != c or s.get("barRow") != n:
                        stop(f"{g} {n} {c} {w}: the still was asked as {s.get('barRow')} at {s.get('barChip')}")
                    p = pics[(g, shot(n, c, w))]
                    # 2: the row, as many marks apart as asked, under the bar.
                    row = changed(p, p0)
                    if not row.any():
                        stop(f"{g} {n} {c} {w}: no row is drawn")
                    if row[:int(bottom), :].any():
                        stop(f"{g} {n} {c} {w}: a pixel on or over the bar differs from the still of no row")
                    runs = runs_of(row.any(axis=0))
                    if len(runs) != n:
                        stop(f"{g} {n} {c} {w}: the drawn row is {len(runs)} runs of columns, not {n} marks apart")
                    ys = np.nonzero(row.any(axis=1))[0]
                    rows[(w, n)] = {"runs": runs, "mids": [(x0 + x1 + 1) / 2 for x0, x1 in runs], "y": (int(ys.min()), int(ys.max()) + 1), "chip": s["chipSizeL"] * px}
            chip = rows[("close", ROWS[0])]["chip"]
            step = chip * (1 + gap)
            # 3: the two ways are one picture at five and two at four and at three.
            if changed(pics[(g, shot(ROWS[0], c, "close"))], pics[(g, shot(ROWS[0], c, "kept"))]).any():
                stop(f"{g} {c}: the row of five differs between the two ways")
            for n in ROWS[1:]:
                if not changed(pics[(g, shot(n, c, "close"))], pics[(g, shot(n, c, "kept"))]).any():
                    stop(f"{g} {c}: the row of {n} is ONE PICTURE in the two ways")
            # 5: kept, no pixel changes outside the columns of the mark that ended, and there the ground is bare.
            ended, span = [], []
            for long, short in zip(ROWS, ROWS[1:]):
                d = changed(pics[(g, shot(long, c, "kept"))], pics[(g, shot(short, c, "kept"))])
                if not d.any():
                    stop(f"{g} {c}: kept, the row of {long} and the row of {short} are ONE PICTURE")
                cols = np.nonzero(d.any(axis=0))[0]
                x0, x1 = int(cols.min()), int(cols.max())
                at = [i for i, (r0, r1) in enumerate(rows[("kept", long)]["runs"]) if r0 <= x0 and x1 <= r1]
                if len(at) != 1:
                    stop(f"{g} {c}: kept, from {long} to {short} pixels change in the columns {x0} to {x1}: not within one mark of the row of {long}")
                r0, r1 = rows[("kept", long)]["runs"][at[0]]
                if changed(pics[(g, shot(short, c, "kept"))], p0)[:, r0:r1 + 1].any():
                    stop(f"{g} {c}: kept, from {long} to {short} the place that fell empty is not the bare ground")
                # Which of the five it was: by its place in the row of five (the first row's runs are the five places).
                five = rows[("kept", ROWS[0])]["runs"]
                ended.append(1 + [i for i, (f0, f1) in enumerate(five) if f0 <= x0 and x1 <= f1][0])
                span.append(x1 - x0 + 1)
            # 4: as now, every mark that stays moves half a step; which mark ended is the kept way's finding.
            moves = []
            places = list(range(1, ROWS[0] + 1))
            for (long, short), gone in zip(zip(ROWS, ROWS[1:]), ended):
                at = places.index(gone)
                was = rows[("close", long)]["mids"]
                now = rows[("close", short)]["mids"]
                for i, m in enumerate(now):
                    by = m - was[i if i < at else i + 1]
                    if abs(abs(by) - step / 2) > OFF or (by > 0) != (i < at):
                        stop(f"{g} {c}: as now, from {long} to {short} a mark moves {by:.1f} px, half a step is {step / 2:.1f}")
                    moves.append(by)
                places.remove(gone)
            got[(g, c)] = {"rows": rows, "chip": chip, "step": step, "moves": moves, "ended": ended, "span": span}

    fb, fs, ft = font(13, True), font(12), font(16, True)
    broad = 1090
    one = got[(GROUNDS[0][0], SIZES[0][0])]
    two = got[(GROUNDS[0][0], SIZES[1][0])]
    head = [
        "AN OFFER: KEPT PLACES FOR THE ROW UNDER A BOSS'S BAR, BESIDE THE ROW AS IT IS LAID NOW, AS A MARK ENDS (FIVE, FOUR, THREE): THE COMPUTER, LOOK B, THE GRASS AND THE PALE GROUND, 24 PX FIRST AND 16 PX BESIDE IT, A STAND-IN OF THE BAR, HELD",
        "WHY: the sheet of MARKS 142 showed that the row as it is laid now (its middle under the bar's middle, no place kept for a mark that is off) makes EVERY mark that stays jump half a step sideways when a mark ends, and none lands where a mark stood.",
        "THE OFFER, `kept`: under the bar each of the five has a place of its own, where it stands in the row of five (Bleed, Burn, Chill, Rot, Shock); a mark that is off leaves its place empty; no mark ever moves. DEV ALONE: the row over a foe and the rule of a row (src/world/marks/status.ts) are not touched; nothing is built into the game.",
        "HOW TO READ: left AS NOW, right KEPT; in each, three stills of one place, one over the other: the row of five; then Burn has ended; then Bleed too. The red ticks are the sheet's own, on the paper over each cut, over the middle of each mark as that still drew it.",
        f"THE SIZES: the middle one ({one['chip'] / pt:.0f} points; the lead's recommendation to Brandon, no number of the plan) and the plan's chip ({two['chip'] / pt:.0f} points: game-plan/BALANCE-feel.md l.162). The pips: the corner way, the look `{pip_look}`.",
        "A STAND-IN: the bar is plain boxes at the pixels of the UI's own layout of a giant's bar. The body named the fight's, the marks it shows and its two stacks of Chill are WRITTEN BY HAND on the dev page: no boss, no fight of the rules, no status that runs out by the rules. Stills, not motion.",
        f"PROVED by this script from the drawn stills before it wrote, on each ground and at each size: every still is HELD, with no strip and the layout's bar; each row in either way is as many marks apart as asked, under the bar; THE ROW OF FIVE IS ONE PICTURE IN BOTH WAYS, pixel for pixel, and the rows of four and of three are not; AS NOW every mark that stays moves by half the step of the row within {OFF} px; KEPT, as a mark ends NO PIXEL CHANGES outside the columns of the mark that ended, and in those columns the picture is the bar's with no row: every other mark stands pixel for pixel where it stood.",
        f"READ BACK, the sheet's own: as now a mark that stays moves {min(abs(m) for m in one['moves']):.1f} to {max(abs(m) for m in one['moves']):.1f} px at 24 px and {min(abs(m) for m in two['moves']):.1f} to {max(abs(m) for m in two['moves']):.1f} px at 16 px; kept, none moves. Kept, the pixels that change as a mark ends span {max(one['span'])} columns at 24 px and {max(two['span'])} at 16 px (the mark itself).",
        "The widest view of the field. Software drawing; the GPU is not shown here.",
    ]
    lines = [(l, ft) for l in wrap(head[0], ft, broad - PAD * 2)] + [(l, fs) for h in head[1:] for l in wrap(h, fs, broad - PAD * 2)]
    faults = []
    if a.faults:
        for para in open(a.faults, encoding="utf-8").read().strip().split("\n"):
            faults += wrap(para, fs, broad - PAD * 2) + [""]

    def cut_of(g, c):
        foot = max(r["y"][1] for r in got[(g, c)]["rows"].values())
        return (int(mid - CUT["side"]), int(bottom - CUT["over"]), int(mid + CUT["side"]), int(foot + CUT["under"]))

    def tile(key, box, by):
        t = Image.fromarray(pics[key][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
        return t if by == 1 else t.resize((t.width * by, t.height * by), Image.NEAREST)

    def stack_h(g, c, by):
        box = cut_of(g, c)
        return len(ROWS) * (TICK_H + (box[3] - box[1]) * by + 2) + 16

    # The lines of the sheet: at each size, at true size both grounds on one line; made larger, a line a ground.
    lays = []
    for c, cname in SIZES:
        lays.append((c, f"{cname}, AT TRUE SIZE (nothing made larger): on each ground the row AS NOW, then KEPT; five, four (Burn ended), three (Bleed ended too)", 1, [g for g, _ in GROUNDS]))
        for g, gname in GROUNDS:
            lays.append((c, f"{cname}, {gname}, MADE {LARGER[c]} TIMES LARGER (each pixel a square; the sheet's own, not the game's size): AS NOW, then KEPT", LARGER[c], [g]))
    names = dict(GROUNDS)
    y = PAD + sum(22 if f_ is ft else 16 for _, f_ in lines) + PAD
    y += sum(len(wrap(said, fb, broad - PAD * 2)) * 18 + max(stack_h(g, c, by) for g in gs) + PAD for c, said, by, gs in lays) + PAD
    y += (20 + len(faults) * 16 + PAD) if faults else 0
    sheet = Image.new("RGB", (broad, y), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for l, f_ in lines:
        d.text((PAD, y), l, font=f_, fill=INK)
        y += 22 if f_ is ft else 16
    y += PAD
    for c, said, by, gs in lays:
        for l in wrap(said, fb, broad - PAD * 2):
            d.text((PAD, y), l, font=fb, fill=INK)
            y += 18
        x = PAD
        for g in gs:
            box = cut_of(g, c)
            for w, wname in WAYS:
                yy = y
                d.text((x, yy), f"{SHORT[g]}: {wname}", font=fs, fill=INK)
                yy += 16
                for n in ROWS:
                    for m in got[(g, c)]["rows"][(w, n)]["mids"]:
                        tx = x + round((m - box[0]) * by)
                        d.line([(tx, yy), (tx, yy + TICK_H - 2)], fill=TICK, width=1 if by == 1 else 2)
                    yy += TICK_H
                    t = tile((g, shot(n, c, w)), box, by)
                    sheet.paste(t, (x, yy))
                    yy += t.height + 2
                x += (box[2] - box[0]) * by + PAD * 3
        y += max(stack_h(g, c, by) for g in gs) + PAD
    y += PAD
    if faults:
        d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb, fill=INK)
        y += 20
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - an offer of kept places for the row under a boss's bar beside the row as now, as a mark ends, the computer, look B, the grass and the pale ground, at 24 and 16 px, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {MOST} or more")
    print(f"bar kept sheet: PROVED by this script before it wrote, read back from the drawn pictures of the computer, on the grass and on the pale ground, at the middle chip and at the plan's: every still HELD, no strip, the layout's bar; each row in either way as many marks apart as asked, under the bar; the row of five ONE picture in both ways, pixel for pixel, the rows of four and of three TWO; as now every mark that stays moves by half the step of the row within {OFF} px; kept, as a mark ends no pixel changes outside the columns of the mark that ended and there the picture is the bar's with no row.")
    print("bar kept sheet: " + "; ".join(f"{g} {c}: as now the moves in px " + ", ".join(f"{m:+.1f}" for m in got[(g, c)]["moves"]) + f" (half a step {got[(g, c)]['step'] / 2:.1f}); kept, ended at place {got[(g, c)]['ended'][0]} then {got[(g, c)]['ended'][1]} of the five, the columns that change {got[(g, c)]['span'][0]} then {got[(g, c)]['span'][1]}" for g, _ in GROUNDS for c, _ in SIZES) + f". The pips' look: {pip_look}.")
    print(f"bar kept sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
