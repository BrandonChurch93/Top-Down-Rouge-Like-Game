# THE ROW AND THE OFFERED STRIP UNDER A BAR THAT HAS LOST HEALTH, a row of one, of three and of five, the strip
# in two tones, the computer alone, on the grass and on the pale ground, at 24 px first and 16 px beside it
# (MARKS 141; the lead's word of Dec 7, 2026, 11:04 PM MT: "the computer, look B, blue pips, 24 px first and
# 16 px beside it; the bare row and the strip under a bar at LOW HEALTH (the fill ended left of the row) and
# with a row of ONE and of THREE; the strip in TWO tones, the tracks dark as now and ONE tone of your choice
# that is not the tracks ...; grass and the pale ground; your faults by eye on the sheet"), from the stills of
#   dev/status-still.mjs --windows wide --floors LA1.1,LA5.1 --pictures --bar --bar-rows 0,1,3,5
#       --bar-chips plan,between --bar-chips-rows --bar-strip --bar-strip-ring --bar-low --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-low-sheet.py --facts <FACTS.json> --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark, no bar and no strip.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES, on each ground, at each size, for each row:
#   1 every still is HELD, of the computer, from the pictures (B), in one look of the pips;
#   2 THE BAR IS LOW: the fill's red is drawn in the box the facts say for the low bar; against the still of
#     the bar the layout names, only pixels of the bar between the two fills' ends differ; the fill ENDS TO
#     THE LEFT of every pixel of the row and of the strip;
#   3 the bare row is as many marks apart as the row is asked, a chip the size the facts say (a row of three
#     and of five), every pixel of it under the bar;
#   4 each still WITH a strip differs from the bare row's still only in the strip's box, and that box read
#     back is the rule's for a row of so many (dev/status-bar.ts, barStripBox); no pixel of the bar changes;
#     more than half of the row's pixels keep their tone under the strip within KEEP levels of 255;
#   5 THE TWO TONES ARE TWO: the two stills with a strip differ, only in the strip's box; the strip in the
#     second tone is the lighter; in the track's tone every pixel the strip changes is darker;
#   6 the pale ground is the paler of the two under the bar.
# It READS BACK and says, without asking a bound of it: the lightness of the bar's empty track over the row
# and of the strip's ground in each tone (how far the strip stands from the track).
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
PAPER = (244, 242, 236)
PAD = 10
# How near a box read back must stand to the rule's or the facts', in px.
OFF = 1.5
# A pixel of a mark keeps its tone under the strip where no channel moves by more than so many levels of 255.
KEEP = 2
MOST = 3_000_000
SIZES = (("between", "24 px"), ("plan", "16 px"))
GROUNDS = (("LA1.1", "THE PAINTED GRASS"), ("LA5.1", "THE PALE GROUND (a flat stand-in floor)"))
ROWS = (1, 3, 5)
TONES = (("", "bare"), ("-strip", "strip, the track's dark"), ("-strip-ring", "strip, the ring line's brown"))
SHORT = {"LA1.1": "grass", "LA5.1": "pale ground"}
FILL = (0xC8, 0x26, 0x2A)
# A cut at true size: from so far left of the bar's middle to so far right of it, so far over the bar's top and under the larger strip's foot.
CUT = {"left": 250, "right": 100, "over": 4, "under": 8}
# The rows enlarged by so much, the larger size and the smaller.
LARGER = {"between": 2, "plan": 3}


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
    sys.exit(f"bar low sheet: {why}: no sheet is written")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    a = ap.parse_args()
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {(s["floor"], s["shot"]): s for s in facts["stills"] if s["window"] == "wide" and s.get("view") == "widest"}

    def shot(n, c, tone, low=True):
        return f"pictures-bar-{n}-chip-{c}{tone}{'-low' if low else ''}"

    shots = ["pictures-bar-0-low", "pictures-bar-0"] + [shot(n, c, t) for n in ROWS for c, _ in SIZES for t, _ in TONES] + [shot(5, c, "", False) for c, _ in SIZES]
    keys = [(g, k) for g, _ in GROUNDS for k in shots]
    if not set(keys) <= set(stills):
        stop("the stills asked are not all there (--windows wide --floors LA1.1,LA5.1 --pictures --bar --bar-rows 0,1,3,5 --bar-chips plan,between --bar-chips-rows --bar-strip --bar-strip-ring --bar-low --view widest)")
    if not all(stills[k].get("held") is True for k in keys):
        stop("a still is not HELD")
    looks = {stills[k].get("pipLook") for k in keys}
    if len(looks) != 1:
        stop(f"the stills are of more pips' looks than one: {sorted(str(l) for l in looks)}")
    pip_look = looks.pop()
    for g, k in keys:
        s = stills[(g, k)]
        want = "ring" if "-strip-ring" in k else "track" if "-strip" in k else None
        if s.get("barStripTone") != want or s.get("barLow") is not k.endswith("-low"):
            stop(f"{g} {k}: the facts say of the strip {s.get('barStripTone')} and of the low bar {s.get('barLow')}")
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in keys}
    f = stills[(GROUNDS[0][0], "pictures-bar-0-low")]
    full = stills[(GROUNDS[0][0], "pictures-bar-0")]["bar"]
    bar, px, pt, gap = f["bar"], f["pxPerL"], f["pxPerPt"], f["lay"]["gap"]
    if not bar or not full:
        stop("the page gave no stand-in of the bar")
    H, W = pics[keys[0]].shape[:2]
    b, fill = bar["bar"], bar["fill"]
    mid, bottom = b["x"] + b["w"] / 2, b["y"] + b["h"]
    end = fill["x"] + fill["w"]
    if not fill["w"] < full["fill"]["w"]:
        stop("the low bar's fill is no shorter than the layout's")

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    def luma(p):
        return p[:, :, 0] * 0.299 + p[:, :, 1] * 0.587 + p[:, :, 2] * 0.114

    def box_of(mask):
        ys, xs = np.nonzero(mask)
        return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)

    got, track, under = {}, {}, {}
    for g, _ in GROUNDS:
        if stills[(g, "pictures-bar-0-low")]["bar"] != bar:
            stop(f"{g}: the stand-in's low bar is not the first ground's")
        # 2: the bar is low.
        p0 = pics[(g, "pictures-bar-0-low")]
        red = (p0[:, :, 0] == FILL[0]) & (p0[:, :, 1] == FILL[1]) & (p0[:, :, 2] == FILL[2])
        if not red.any():
            stop(f"{g}: no pixel of the fill's red is drawn")
        r = box_of(red)
        if max(abs(r[0] - fill["x"]), abs(r[1] - fill["y"]), abs(r[2] - end), abs(r[3] - (fill["y"] + fill["h"]))) > OFF:
            stop(f"{g}: the low fill read back is {r}, the facts say {fill}")
        d = changed(p0, pics[(g, "pictures-bar-0")])
        if not d.any():
            stop(f"{g}: the low bar is the layout's bar")
        lost = box_of(d)
        if lost[0] < end - OFF or lost[2] > full["fill"]["x"] + full["fill"]["w"] + OFF or lost[1] < b["y"] - OFF or lost[3] > bottom + OFF:
            stop(f"{g}: the low bar differs from the layout's in x {lost[0]} to {lost[2]}, y {lost[1]} to {lost[3]}: not only between the two fills' ends on the bar")
        for c, _ in SIZES:
            if not changed(pics[(g, shot(5, c, ""))], pics[(g, shot(5, c, "", False))])[int(bottom) + 1:, :].sum() == 0:
                stop(f"{g} {c}: under the bar the low still is not the layout's still")
            for n in ROWS:
                s = stills[(g, shot(n, c, ""))]
                if s.get("barChip") != c or s.get("barRow") != n:
                    stop(f"{g} {n} {c}: the still was asked as {s.get('barRow')} at {s.get('barChip')}")
                chip = s["chipSizeL"] * px
                half = (chip * (1 + gap) * (n - 1) + chip) / 2 + chip * gap
                rule = (mid - half, bottom, mid + half, bottom + chip * (1 + gap * 2))
                bare = pics[(g, shot(n, c, ""))]
                # 3: the bare row.
                row = changed(bare, p0)
                if not row.any():
                    stop(f"{g} {n} {c}: no row is drawn")
                rb = box_of(row)
                if rb[1] < bottom - 0.5:
                    stop(f"{g} {n} {c}: a pixel of the row lies on the bar")
                runs = runs_of(row.any(axis=0))
                if len(runs) != n:
                    stop(f"{g} {n} {c}: the drawn row is {len(runs)} runs of columns, not {n} marks apart")
                size = chip
                if n > 1:
                    a1, a2 = (runs[0][0] + runs[0][1] + 1) / 2, (runs[-1][0] + runs[-1][1] + 1) / 2
                    size = (a2 - a1) / (n - 1) / (1 + gap)
                    if abs(size - chip) > OFF:
                        stop(f"{g} {n} {c}: a chip read back is {size:.1f} px, the facts say {chip:.1f}")
                if not end < rb[0]:
                    stop(f"{g} {n} {c}: the fill ends at {end:.1f}, the row starts at {rb[0]}: not to the left of it")
                one = {"chip": chip, "read": size, "rule": rule, "row": int(row.sum())}
                # 4: the strip, in each tone.
                for tone, _ in TONES[1:]:
                    with_ = pics[(g, shot(n, c, tone))]
                    d = changed(with_, bare)
                    if not d.any():
                        stop(f"{g} {n} {c}{tone}: the still with the strip is the still without it")
                    box = box_of(d)
                    if max(abs(box[i] - rule[i]) for i in range(4)) > OFF:
                        stop(f"{g} {n} {c}{tone}: the strip read back is x {box[0]} to {box[2]}, y {box[1]} to {box[3]}; the rule's is x {rule[0]:.1f} to {rule[2]:.1f}, y {rule[1]:.1f} to {rule[3]:.1f}")
                    if box[1] < bottom - 0.5:
                        stop(f"{g} {n} {c}{tone}: a pixel of the bar changes with the strip")
                    if not end < box[0]:
                        stop(f"{g} {n} {c}{tone}: the fill ends at {end:.1f}, the strip starts at {box[0]}: not to the left of it")
                    if rb[0] < box[0] or rb[2] > box[2] or rb[1] < box[1] or rb[3] > box[3]:
                        stop(f"{g} {n} {c}{tone}: a pixel of the row lies off the strip")
                    same = int((row & (np.abs(with_ - bare).max(axis=2) <= KEEP)).sum())
                    if same * 2 <= int(row.sum()):
                        stop(f"{g} {n} {c}{tone}: {same} of {int(row.sum())} pixels of the row keep their tone under the strip: half or fewer, the marks are DIMMED")
                    x0, y0, x1, y1 = box
                    ground = ~row[y0:y1, x0:x1]
                    one[tone] = {"box": box, "same": same, "luma": float(luma(with_[y0:y1, x0:x1])[ground].mean()), "bare": float(luma(bare[y0:y1, x0:x1])[ground].mean())}
                    if tone == "-strip":
                        lighter = int((d & (with_.sum(axis=2) > bare.sum(axis=2))).sum())
                        if lighter:
                            stop(f"{g} {n} {c}: {lighter} pixels are LIGHTER with the strip in the track's dark")
                # 5: the two tones are two.
                d = changed(pics[(g, shot(n, c, "-strip"))], pics[(g, shot(n, c, "-strip-ring"))])
                if not d.any():
                    stop(f"{g} {n} {c}: the two tones are ONE PICTURE")
                tb = box_of(d)
                sb = one["-strip"]["box"]
                if tb[0] < sb[0] or tb[1] < sb[1] or tb[2] > sb[2] or tb[3] > sb[3]:
                    stop(f"{g} {n} {c}: the two tones differ outside the strip's box")
                if not one["-strip-ring"]["luma"] > one["-strip"]["luma"]:
                    stop(f"{g} {n} {c}: the second tone is not the lighter")
                got[(g, n, c)] = one
        # The bar's empty track over the row, read back: the bar's own rows of pixels over the larger strip of five.
        sb = got[(g, 5, SIZES[0][0])]["-strip"]["box"]
        track[g] = float(luma(p0[int(b["y"]) + 1:int(bottom) - 1, sb[0]:sb[2]]).mean())
        under[g] = float(luma(p0[sb[1]:sb[3], sb[0]:sb[2]]).mean())
    # 6: the pale ground is the paler under the bar.
    if not under[GROUNDS[1][0]] > under[GROUNDS[0][0]]:
        stop(f"the ground named pale is not the paler under the bar: {under}")

    fb, fs, ft = font(13, True), font(12), font(16, True)
    col = CUT["left"] + CUT["right"]
    broad = PAD * 2 + col * len(TONES) + PAD * (len(TONES) - 1)
    big = SIZES[0][0]
    said = "; ".join(f"{gname.split(' (')[0].lower()}: the bar's empty track {track[g]:.0f}, the strip in the track's dark {got[(g, 5, big)]['-strip']['luma']:.0f}, in the ring line's brown {got[(g, 5, big)]['-strip-ring']['luma']:.0f}, the bare ground {under[g]:.0f}" for g, gname in GROUNDS)
    head = [
        "THE ROW AND THE OFFERED STRIP UNDER A BAR AT LOW HEALTH, A ROW OF ONE, OF THREE AND OF FIVE, THE STRIP IN TWO TONES: THE COMPUTER, LOOK B, THE GRASS AND THE PALE GROUND, 24 PX FIRST AND 16 PX BESIDE IT, A STAND-IN OF THE BAR, HELD",
        f"WHY: the sheet of MARKS 140 showed the strip under a bar whose fill ends to the right of the row, and a row of five alone. Its faults named and not shown: the strip in the track's dark may run into a bar that has lost health over the row; a row of one hangs a small tab. Here the fill takes {fill['w'] / b['w'] * 100:.0f} in 100 of the bar's breadth and ends to the left of every row.",
        "THE SECOND TONE (a pick of the painter's, the lead's to refuse): the dark brown of the boss ring's line in the UI's own layout of a giant's bar (src/ui/layouts/boss_bar/bar_giant_computer.json, \"boss ring (stand-in line ...)\", rgba(60,40,20,.55)), laid at the track's strength: a tone that screen already bears beside the bar, lighter and warmer than the track.",
        f"THE SIZES: the middle one ({got[(GROUNDS[0][0], 5, 'between')]['chip'] / pt:.0f} points; the lead's recommendation to Brandon, no number of the plan) and the plan's chip ({got[(GROUNDS[0][0], 5, 'plan')]['chip'] / pt:.0f} points: game-plan/BALANCE-feel.md l.162). The pips: the corner way, the look `{pip_look}`. A row of one is Chill with its two stacks; of three, Chill, Rot and Shock.",
        "A STAND-IN: the bar and the strip are plain boxes at the pixels of the UI's own layout of a giant's bar; their look is the UI's and is not judged here. The share of health, the body named the fight's, the marks it shows and its two stacks of Chill are WRITTEN BY HAND on the dev page: no boss, no fight of the rules, no health of a body. AN OFFER, DEV ALONE: nothing is built into the game.",
        f"PROVED by this script from the drawn stills before it wrote, on each ground, at each size, for each row: every still is HELD; the low fill's red stands in the box of the facts and against the layout's bar only pixels of the bar between the two fills' ends differ; the fill ends to the left of every pixel of the row and of the strip; the bare row is as many marks apart as asked, under the bar; each strip changes only its own box, which read back is the rule's for a row of so many, and no pixel of the bar; more than half of the row's pixels keep their tone under each strip within {KEEP} levels of 255 (no mark is dimmed); the two tones differ, only in the strip's box, the second the lighter.",
        f"READ BACK, the sheet's own, the mean lightness (0 to 255) at 24 px under a row of five: {said}.",
        "The widest view of the field. Software drawing; the GPU is not shown here.",
    ]
    lines = [(l, ft) for l in wrap(head[0], ft, broad - PAD * 2)] + [(l, fs) for h in head[1:] for l in wrap(h, fs, broad - PAD * 2)]
    faults = []
    if a.faults:
        for para in open(a.faults, encoding="utf-8").read().strip().split("\n"):
            faults += wrap(para, fs, broad - PAD * 2) + [""]

    foot = max(got[(g, 5, big)]["rule"][3] for g, _ in GROUNDS)
    cx = int(max(0, mid - CUT["left"]))
    cut = (cx, int(max(0, b["y"] - CUT["over"])), min(W, cx + col), int(min(H, foot + CUT["under"])))

    def near(g, n, c):
        x0, y0, x1, y1 = got[(g, n, c)]["-strip"]["box"]
        return (max(0, x0 - 8), max(0, int(b["y"]) + int(b["h"]) - 8), min(W, x1 + 8), min(H, y1 + 6))

    def tile(key, box, by=1):
        t = Image.fromarray(pics[key][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
        return t if by == 1 else t.resize((t.width * by, t.height * by), Image.NEAREST)

    # The enlarged lines: at each size, a row of one and of three on one line, a row of five on the next.
    larger = [(g, gname, c, cname, group) for c, cname in SIZES for g, gname in GROUNDS for group in ((1, 3), (5,))]

    def tall(g, c, group):
        return max(near(g, n, c)[3] - near(g, n, c)[1] for n in group) * LARGER[c]

    y = PAD + sum(22 if f_ is ft else 16 for _, f_ in lines) + PAD
    true_head = wrap("AT TRUE SIZE (nothing made larger): the end of the fill, the empty track and the row under the bar's middle; left the bare row, then the strip in its two tones", fb, broad - PAD * 2)
    y += len(true_head) * 18 + 2 + len(SIZES) * len(GROUNDS) * len(ROWS) * (16 + (cut[3] - cut[1]) + PAD) + PAD
    y += 20 + sum(16 + tall(g, c, group) + PAD for g, _, c, _, group in larger) + PAD
    y += (20 + len(faults) * 16 + PAD) if faults else 0
    sheet = Image.new("RGB", (broad, y), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for l, f_ in lines:
        d.text((PAD, y), l, font=f_, fill=INK)
        y += 22 if f_ is ft else 16
    y += PAD

    for l in true_head:
        d.text((PAD, y), l, font=fb, fill=INK)
        y += 18
    y += 2
    for c, cname in SIZES:
        for g, gname in GROUNDS:
            for n in ROWS:
                for i, (tone, tname) in enumerate(TONES):
                    d.text((PAD + i * (col + PAD), y), f"{SHORT[g]}, {cname}, row of {n}: {tname}", font=fs, fill=INK)
                    sheet.paste(tile((g, shot(n, c, tone)), cut), (PAD + i * (col + PAD), y + 16))
                y += 16 + (cut[3] - cut[1]) + PAD
    y += PAD
    d.text((PAD, y), "MADE LARGER (each pixel a square; the sheet's own, not the game's size): the bare row, the track's dark, the ring line's brown", font=fb, fill=INK)
    y += 20
    for g, gname, c, cname, group in larger:
        d.text((PAD, y), f"{gname}, {cname}, {LARGER[c]} times larger: " + " and ".join(f"a row of {n} (the strip {got[(g, n, c)]['-strip']['box'][2] - got[(g, n, c)]['-strip']['box'][0]} by {got[(g, n, c)]['-strip']['box'][3] - got[(g, n, c)]['-strip']['box'][1]} px)" for n in group), font=fs, fill=INK)
        y += 16
        x = PAD
        for n in group:
            for tone, _ in TONES:
                t = tile((g, shot(n, c, tone)), near(g, n, c), LARGER[c])
                sheet.paste(t, (x, y))
                x += t.width + PAD
            x += PAD * 2
        y += tall(g, c, group) + PAD
    y += PAD
    if faults:
        d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb, fill=INK)
        y += 20
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - the row and the offered strip under a boss's bar at low health, a row of one, three and five, the strip in two tones, the computer, look B, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {MOST} or more")
    print(f"bar low sheet: PROVED by this script before it wrote, read back from the drawn pictures of the computer, on the grass and on the pale ground, at the middle chip and at the plan's, for a row of one, of three and of five: every still HELD; the low fill's red in the box of the facts ({fill['w'] / b['w'] * 100:.0f} in 100 of the bar), against the layout's bar only pixels of the bar between the two fills' ends differ; the fill ends to the left of every pixel of the row and of the strip; the bare row as many marks apart as asked, under the bar; each strip changes only its own box, the rule's, and no pixel of the bar; more than half of the row's pixels keep their tone under each strip within {KEEP} levels of 255; the two tones differ, only in the strip's box, the second the lighter; the pale ground is the paler.")
    print("bar low sheet: the mean lightness at 24 px under a row of five: " + said + ". The least share of a row's pixels that keep their tone: " + f"{min(got[k][t]['same'] / got[k]['row'] for k in got for t, _ in TONES[1:]) * 100:.0f} in 100. The pips' look: {pip_look}.")
    print(f"bar low sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
