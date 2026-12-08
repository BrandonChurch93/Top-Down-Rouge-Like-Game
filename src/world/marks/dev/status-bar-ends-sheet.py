# THE BARE ROW UNDER A BOSS'S BAR AS A MARK ENDS: a row of five, then of four (Burn ended), then of three
# (Bleed ended too), one over the other in ONE cut, so that the eye sees whether the marks that stay move
# sideways (MARKS 142, the painter's own row, named to the lead Dec 7, 2026, 11:17 PM MT: "the BARE row under
# the bar as a mark ends and comes (five, four, three), 24 and 16 px, whether the marks that stay jump
# sideways"), from the stills of
#   dev/status-still.mjs --windows wide --floors LA1.1,LA5.1 --pictures --bar --bar-rows 0,3,4,5
#       --bar-chips plan,between --bar-chips-rows --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-ends-sheet.py --facts <FACTS.json> --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark and no bar. THE TICKS between the cuts
# are the sheet's own: each stands on the paper over the middle of a mark as that cut's still drew it.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES, on each ground and at each size:
#   1 every still is HELD, of the computer, from the pictures (B), in one look of the pips, with no strip
#     and with the bar the layout names;
#   2 the three rows are three pictures; each is as many marks apart as asked, every pixel of it under the
#     bar, and the bar itself is pixel for pixel the same in all three;
#   3 WHICH MARK ENDED: the shorter row is laid against the longer one with each of its places left out in
#     turn; the place whose leaving out sets the marks' mean colours nearest, and nearer than any other, is
#     the one that ended (a first proof, each mark by its nearest colour alone, took the grey drop for the
#     flake on the pale ground at 16 px and stopped the sheet);
#   4 HOW FAR THEY MOVE: the middle of each mark that stays, read back in both rows; every one of them moves,
#     toward the row's middle, by half the step of the row (a chip and its gap) within OFF px.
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
    sys.exit(f"bar ends sheet: {why}: no sheet is written")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    a = ap.parse_args()
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {(s["floor"], s["shot"]): s for s in facts["stills"] if s["window"] == "wide" and s.get("view") == "widest"}

    def shot(n, c):
        return f"pictures-bar-{n}-chip-{c}"

    keys = [(g, k) for g, _ in GROUNDS for k in ["pictures-bar-0"] + [shot(n, c) for n in ROWS for c, _ in SIZES]]
    if not set(keys) <= set(stills):
        stop("the stills asked are not all there (--windows wide --floors LA1.1,LA5.1 --pictures --bar --bar-rows 0,3,4,5 --bar-chips plan,between --bar-chips-rows --view widest)")
    if not all(stills[k].get("held") is True for k in keys):
        stop("a still is not HELD")
    if any(stills[k].get("barStrip") or stills[k].get("barLow") for k in keys):
        stop("a still bears a strip or a low bar")
    looks = {stills[k].get("pipLook") for k in keys}
    if len(looks) != 1:
        stop(f"the stills are of more pips' looks than one: {sorted(str(l) for l in looks)}")
    pip_look = looks.pop()
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in keys}
    f = stills[keys[0]]
    bar, px, pt, gap = f["bar"], f["pxPerL"], f["pxPerPt"], f["lay"]["gap"]
    if not bar:
        stop("the page gave no stand-in of the bar")
    H, W = pics[keys[0]].shape[:2]
    b = bar["bar"]
    mid, bottom = b["x"] + b["w"] / 2, b["y"] + b["h"]
    top = int(b["y"])

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    got = {}
    for g, _ in GROUNDS:
        p0 = pics[(g, "pictures-bar-0")]
        if stills[(g, "pictures-bar-0")]["bar"] != bar:
            stop(f"{g}: the stand-in's bar is not the first ground's")
        for c, _ in SIZES:
            rows = {}
            for n in ROWS:
                s = stills[(g, shot(n, c))]
                if s.get("barChip") != c or s.get("barRow") != n:
                    stop(f"{g} {n} {c}: the still was asked as {s.get('barRow')} at {s.get('barChip')}")
                p = pics[(g, shot(n, c))]
                # 2: the row, under the bar; the bar the same.
                if changed(p, p0)[:int(bottom), :].any():
                    stop(f"{g} {n} {c}: a pixel on or over the bar differs from the still of no row")
                row = changed(p, p0)
                if not row.any():
                    stop(f"{g} {n} {c}: no row is drawn")
                runs = runs_of(row.any(axis=0))
                if len(runs) != n:
                    stop(f"{g} {n} {c}: the drawn row is {len(runs)} runs of columns, not {n} marks apart")
                ys = np.nonzero(row.any(axis=1))[0]
                y0, y1 = int(ys.min()), int(ys.max()) + 1
                marks = []
                for x0, x1 in runs:
                    own = row[y0:y1, x0:x1 + 1]
                    marks.append({"mid": (x0 + x1 + 1) / 2, "tone": p[y0:y1, x0:x1 + 1][own].mean(axis=0)})
                rows[n] = {"marks": marks, "chip": s["chipSizeL"] * px, "y": (y0, y1)}
            chip = rows[ROWS[0]]["chip"]
            step = chip * (1 + gap)
            moves = []
            for long, short in zip(ROWS, ROWS[1:]):
                if not changed(pics[(g, shot(long, c))], pics[(g, shot(short, c))]).any():
                    stop(f"{g} {c}: the row of {long} and the row of {short} are ONE PICTURE")
                # 3: which mark ended: the shorter row laid against the longer one with each of its places
                # left out in turn; the place whose leaving out sets the mean colours nearest is the one that ended.
                cost = []
                for e in range(long):
                    kept = [i for i in range(long) if i != e]
                    cost.append(sum(float(np.abs(m["tone"] - rows[long]["marks"][i]["tone"]).sum()) for i, m in zip(kept, rows[short]["marks"])))
                order = sorted(range(long), key=lambda e: cost[e])
                if not cost[order[0]] < cost[order[1]]:
                    stop(f"{g} {c}: from {long} to {short} the mark that ended is not told: the places {order[0] + 1} and {order[1] + 1} fit alike")
                ended = [order[0]]
                found = [i for i in range(long) if i != ended[0]]
                # 4: every mark that stays moves toward the middle by half a step.
                for i, m in zip(found, rows[short]["marks"]):
                    was = rows[long]["marks"][i]["mid"]
                    by = m["mid"] - was
                    if abs(abs(by) - step / 2) > OFF:
                        stop(f"{g} {c}: from {long} to {short} the mark at place {i + 1} moves {by:.1f} px, half a step is {step / 2:.1f}")
                    if (by > 0) != (i < ended[0]):
                        stop(f"{g} {c}: from {long} to {short} the mark at place {i + 1} moves away from the place that fell empty")
                    moves.append(by)
                rows[short]["ended"] = ended[0] + 1
            got[(g, c)] = {"rows": rows, "chip": chip, "step": step, "moves": moves}

    fb, fs, ft = font(13, True), font(12), font(16, True)
    broad = 1090
    one = got[(GROUNDS[0][0], SIZES[0][0])]
    two = got[(GROUNDS[0][0], SIZES[1][0])]
    head = [
        "THE BARE ROW UNDER A BOSS'S BAR AS A MARK ENDS (FIVE, FOUR, THREE): DO THE MARKS THAT STAY MOVE? THE COMPUTER, LOOK B, THE GRASS AND THE PALE GROUND, 24 PX FIRST AND 16 PX BESIDE IT, A STAND-IN OF THE BAR, HELD",
        "WHY: the row of a body is laid with its middle under the bar's middle (and over a foe's head), the marks that are on side by side with no place kept for one that is off (src/world/marks/status.ts, layStatusRow). When a mark ends the row grows shorter by one. This sheet shows what the marks that stay then do. NOTHING IS CHANGED: this is the row as the code lays it now, under the bar and over a foe alike.",
        "HOW TO READ: three stills of one place, one over the other: the row of five; then Burn has ended (four); then Bleed too (three). The red ticks are the sheet's own, on the paper over each cut: each stands over the middle of a mark as that still drew it. Follow the flake (Chill), the spore (Rot) and the star (Shock) down the three cuts.",
        f"THE SIZES: the middle one ({one['chip'] / pt:.0f} points; the lead's recommendation to Brandon, no number of the plan) and the plan's chip ({two['chip'] / pt:.0f} points: game-plan/BALANCE-feel.md l.162). The pips: the corner way, the look `{pip_look}`.",
        "A STAND-IN: the bar is plain boxes at the pixels of the UI's own layout of a giant's bar. The body named the fight's, the marks it shows and its two stacks of Chill are WRITTEN BY HAND on the dev page: no boss, no fight of the rules, no status that runs out by the rules. Stills, not motion.",
        f"PROVED by this script from the drawn stills before it wrote, on each ground and at each size: every still is HELD, with no strip and the layout's bar; the three rows are three pictures, each as many marks apart as asked, under the bar, the bar itself pixel for pixel the same; the mark that ended is told by the marks' mean colours (the shorter row laid against the longer with each place left out in turn; one fits best); EVERY MARK THAT STAYS MOVES, toward the place that fell empty, by half the step of the row within {OFF} px.",
        f"READ BACK, the sheet's own: at 24 px each mark that stays moves {min(abs(m) for m in one['moves']):.1f} to {max(abs(m) for m in one['moves']):.1f} px (half of a step of {one['step']:.1f} px: about half a chip); at 16 px {min(abs(m) for m in two['moves']):.1f} to {max(abs(m) for m in two['moves']):.1f} px (a step of {two['step']:.1f} px). From five to four Bleed moves right and Chill, Rot and Shock move left; from four to three those three move left again.",
        "The widest view of the field. Software drawing; the GPU is not shown here.",
    ]
    lines = [(l, ft) for l in wrap(head[0], ft, broad - PAD * 2)] + [(l, fs) for h in head[1:] for l in wrap(h, fs, broad - PAD * 2)]
    faults = []
    if a.faults:
        for para in open(a.faults, encoding="utf-8").read().strip().split("\n"):
            faults += wrap(para, fs, broad - PAD * 2) + [""]

    def cut_of(g, c):
        foot = max(got[(g, c)]["rows"][n]["y"][1] for n in ROWS)
        return (int(mid - CUT["side"]), int(bottom - CUT["over"]), int(mid + CUT["side"]), int(foot + CUT["under"]))

    def tile(key, box, by):
        t = Image.fromarray(pics[key][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
        return t if by == 1 else t.resize((t.width * by, t.height * by), Image.NEAREST)

    def stack_h(g, c, by):
        box = cut_of(g, c)
        return len(ROWS) * (TICK_H + (box[3] - box[1]) * by + 2) + 16

    # One line of the sheet per size and scale: the two grounds side by side.
    lays = [(c, cname, by) for c, cname in SIZES for by in (1, LARGER[c])]
    y = PAD + sum(22 if f_ is ft else 16 for _, f_ in lines) + PAD
    def said_of(cname, by):
        return wrap(f"{cname}, " + ("AT TRUE SIZE (nothing made larger)" if by == 1 else f"MADE {by} TIMES LARGER (each pixel a square; the sheet's own, not the game's size)") + ": the row of five, of four (Burn ended) and of three (Bleed ended too), one over the other", fb, broad - PAD * 2)

    y += sum(len(said_of(cname, by)) * 18 + max(stack_h(g, c, by) for g, _ in GROUNDS) + PAD for c, cname, by in lays) + PAD
    y += (20 + len(faults) * 16 + PAD) if faults else 0
    sheet = Image.new("RGB", (broad, y), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for l, f_ in lines:
        d.text((PAD, y), l, font=f_, fill=INK)
        y += 22 if f_ is ft else 16
    y += PAD
    for c, cname, by in lays:
        for l in said_of(cname, by):
            d.text((PAD, y), l, font=fb, fill=INK)
            y += 18
        x = PAD
        for g, gname in GROUNDS:
            box = cut_of(g, c)
            yy = y
            d.text((x, yy), gname.split(" (")[0], font=fs, fill=INK)
            yy += 16
            for n in ROWS:
                for m in got[(g, c)]["rows"][n]["marks"]:
                    tx = x + round((m["mid"] - box[0]) * by)
                    d.line([(tx, yy), (tx, yy + TICK_H - 2)], fill=TICK, width=1 if by == 1 else 2)
                yy += TICK_H
                t = tile((g, shot(n, c)), box, by)
                sheet.paste(t, (x, yy))
                yy += t.height + 2
            x += (box[2] - box[0]) * by + PAD * 3
        y += max(stack_h(g, c, by) for g, _ in GROUNDS) + PAD
    y += PAD
    if faults:
        d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb, fill=INK)
        y += 20
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - the bare row under a boss's bar as a mark ends, five then four then three, the computer, look B, the grass and the pale ground, at 24 and 16 px, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {MOST} or more")
    print(f"bar ends sheet: PROVED by this script before it wrote, read back from the drawn pictures of the computer, on the grass and on the pale ground, at the middle chip and at the plan's: every still HELD, no strip, the layout's bar; the rows of five, four and three are three pictures, each as many marks apart as asked, under the bar, the bar pixel for pixel the same; the mark that ended told by the marks' mean colours (one place left out fits best); every mark that stays moves toward the place that fell empty by half the step of the row within {OFF} px.")
    print("bar ends sheet: the moves in px, " + "; ".join(f"{g} {c}: " + ", ".join(f"{m:+.1f}" for m in got[(g, c)]["moves"]) + f" (half a step {got[(g, c)]['step'] / 2:.1f}; ended at place {got[(g, c)]['rows'][4]['ended']} then {got[(g, c)]['rows'][3]['ended']})" for g, _ in GROUNDS for c, _ in SIZES) + f". The pips' look: {pip_look}.")
    print(f"bar ends sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
