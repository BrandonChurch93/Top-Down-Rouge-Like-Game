# KEPT PLACES WITH THE OFFERED STRIP OF THE FIVE PLACES, in its two tones, beside kept places bare and the row
# as it is laid now: a row of one, of two and of three, the computer, the grass and the pale ground, 24 px
# first and 16 px beside it (MARKS 144, the painter's own row, named to the lead Dec 7, 2026, 11:37 PM MT:
# "kept places WITH the strip of the five places in both tones, beside kept bare and as now, rows of one, two
# and three, 24 and 16 px, grass and pale: whether a strip that never changes breadth is the frame that says
# the places are kept"), from the stills of
#   dev/status-still.mjs --windows wide --floors LA1.1,LA5.1 --pictures --bar --bar-rows 0,1,2,3
#       --bar-chips plan,between --bar-chips-rows --bar-strip --bar-strip-ring --bar-kept --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-kept-strip-sheet.py --facts <FACTS.json> --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark, no bar and no strip.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES, on each ground and at each size:
#   1 every still is HELD, of the computer, from the pictures (B), in one look of the pips, with the bar the
#     layout names; the facts name the way and the strip's tone of each;
#   2 each bare row is as many marks apart as asked, every pixel of it under the bar;
#   3 AS NOW AGAINST KEPT: the row of one (Chill, whose place is the middle of the five) is ONE picture in
#     both ways, pixel for pixel; the rows of two and of three are two pictures;
#   4 THE STRIP WITH KEPT PLACES: each still with a strip differs from the kept bare still only in one box, and
#     that box read back is THE SAME for a row of one, of two and of three and is the rule's for a row of five
#     (dev/status-bar.ts, barStripBox) within OFF px; no pixel of the bar changes; every pixel of the row lies
#     on the strip; more than half of the row's pixels keep their tone within KEEP levels of 255;
#   5 THE TWO TONES ARE TWO: they differ, only in the strip's box, the second the lighter;
#   6 KEPT, in each of its three looks: from the row of three to the row of two and from two to one, no pixel
#     changes outside the columns of one mark of the longer row.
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
# How near a middle read back must stand to the rule's, in px.
OFF = 1.5
MOST = 3_000_000
SIZES = (("between", "24 px"), ("plan", "16 px"))
GROUNDS = (("LA1.1", "THE PAINTED GRASS"), ("LA5.1", "THE PALE GROUND (a flat stand-in floor)"))
SHORT = {"LA1.1": "grass", "LA5.1": "pale ground"}
# The rows shown: of one (Chill), of two (Chill, Shock) and of three (Chill, Rot, Shock).
ROWS = (1, 2, 3)
# The looks side by side: the shot's tail and the sheet's word for it.
LOOKS = (("", "AS NOW, bare"), ("-kept", "KEPT, bare"), ("-strip-kept", "KEPT, the strip in the track's dark"), ("-strip-ring-kept", "KEPT, the strip in the ring line's brown"))
# A pixel of a mark keeps its tone under the strip where no channel moves by more than so many levels of 255.
KEEP = 2
# A cut at true size and one made larger: so far left and right of the bar's middle, so far over the bar's lower edge and under the strip's foot.
CUT = {"side": 120, "over": 10, "under": 6}
NEAR = {"side": 78, "over": 8, "under": 5}
LARGER = 2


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
    sys.exit(f"bar kept strip sheet: {why}: no sheet is written")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    a = ap.parse_args()
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {(s["floor"], s["shot"]): s for s in facts["stills"] if s["window"] == "wide" and s.get("view") == "widest"}

    def shot(n, c, tail):
        return f"pictures-bar-{n}-chip-{c}{tail}"

    keys = [(g, k) for g, _ in GROUNDS for k in ["pictures-bar-0"] + [shot(n, c, t) for n in ROWS for c, _ in SIZES for t, _ in LOOKS]]
    if not set(keys) <= set(stills):
        stop("the stills asked are not all there (--windows wide --floors LA1.1,LA5.1 --pictures --bar --bar-rows 0,1,2,3 --bar-chips plan,between --bar-chips-rows --bar-strip --bar-strip-ring --bar-kept --view widest)")
    if not all(stills[k].get("held") is True for k in keys):
        stop("a still is not HELD")
    for g, k in keys:
        s = stills[(g, k)]
        way = "kept" if k.endswith("-kept") else None
        tone = "ring" if "-strip-ring" in k else "track" if "-strip" in k else None
        if s.get("barWay") != way or s.get("barStripTone") != tone or s.get("barLow"):
            stop(f"{g} {k}: the facts say the way {s.get('barWay')}, the strip {s.get('barStripTone')}, the low bar {s.get('barLow')}")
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
    # How many marks a row can hold: the words the lay's bodies show among them, read from the facts.
    five = len({w for body in f["lay"]["bodies"] for w in body["shown"]})

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    def luma(p):
        return p[:, :, 0] * 0.299 + p[:, :, 1] * 0.587 + p[:, :, 2] * 0.114

    def box_of(mask):
        ys, xs = np.nonzero(mask)
        return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)

    got = {}
    for g, _ in GROUNDS:
        p0 = pics[(g, "pictures-bar-0")]
        if stills[(g, "pictures-bar-0")]["bar"] != bar:
            stop(f"{g}: the stand-in's bar is not the first ground's")
        for c, _ in SIZES:
            chip = stills[(g, shot(ROWS[0], c, ""))]["chipSizeL"] * px
            half = (chip * (1 + gap) * (five - 1) + chip) / 2 + chip * gap
            rule = (mid - half, bottom, mid + half, bottom + chip * (1 + gap * 2))
            one = {"chip": chip, "rule": rule, "runs": {}, "same": []}
            for n in ROWS:
                s = stills[(g, shot(n, c, ""))]
                if s.get("barChip") != c or s.get("barRow") != n:
                    stop(f"{g} {n} {c}: the still was asked as {s.get('barRow')} at {s.get('barChip')}")
                # 2: the bare rows, in both ways.
                for tail in ("", "-kept"):
                    row = changed(pics[(g, shot(n, c, tail))], p0)
                    if not row.any():
                        stop(f"{g} {n} {c}{tail}: no row is drawn")
                    if row[:int(bottom), :].any():
                        stop(f"{g} {n} {c}{tail}: a pixel on or over the bar differs from the still of no row")
                    runs = runs_of(row.any(axis=0))
                    if len(runs) != n:
                        stop(f"{g} {n} {c}{tail}: the drawn row is {len(runs)} runs of columns, not {n} marks apart")
                    one["runs"][(tail, n)] = runs
                # 3: as now against kept.
                two = changed(pics[(g, shot(n, c, ""))], pics[(g, shot(n, c, "-kept"))]).any()
                if n == 1 and two:
                    stop(f"{g} {c}: the row of one differs between the two ways")
                if n > 1 and not two:
                    stop(f"{g} {c}: the row of {n} is ONE PICTURE in the two ways")
                # 4: the strip with kept places.
                bare = pics[(g, shot(n, c, "-kept"))]
                row = changed(bare, p0)
                rb = box_of(row)
                boxes = {}
                for tail in ("-strip-kept", "-strip-ring-kept"):
                    with_ = pics[(g, shot(n, c, tail))]
                    d = changed(with_, bare)
                    if not d.any():
                        stop(f"{g} {n} {c}{tail}: the still with the strip is the still without it")
                    box = box_of(d)
                    if max(abs(box[i] - rule[i]) for i in range(4)) > OFF:
                        stop(f"{g} {n} {c}{tail}: the strip read back is x {box[0]} to {box[2]}, y {box[1]} to {box[3]}; the rule's for a row of five is x {rule[0]:.1f} to {rule[2]:.1f}, y {rule[1]:.1f} to {rule[3]:.1f}")
                    if box[1] < bottom - 0.5:
                        stop(f"{g} {n} {c}{tail}: a pixel of the bar changes with the strip")
                    if rb[0] < box[0] or rb[2] > box[2] or rb[1] < box[1] or rb[3] > box[3]:
                        stop(f"{g} {n} {c}{tail}: a pixel of the row lies off the strip")
                    same = int((row & (np.abs(with_ - bare).max(axis=2) <= KEEP)).sum())
                    if same * 2 <= int(row.sum()):
                        stop(f"{g} {n} {c}{tail}: {same} of {int(row.sum())} pixels of the row keep their tone under the strip: half or fewer, the marks are DIMMED")
                    one["same"].append(same / int(row.sum()))
                    boxes[tail] = box
                    x0, y0, x1, y1 = box
                    one[(tail, n)] = {"box": box, "luma": float(luma(with_[y0:y1, x0:x1])[~row[y0:y1, x0:x1]].mean())}
                # 5: the two tones are two.
                d = changed(pics[(g, shot(n, c, "-strip-kept"))], pics[(g, shot(n, c, "-strip-ring-kept"))])
                if not d.any():
                    stop(f"{g} {n} {c}: the two tones are ONE PICTURE")
                tb, sb = box_of(d), boxes["-strip-kept"]
                if tb[0] < sb[0] or tb[1] < sb[1] or tb[2] > sb[2] or tb[3] > sb[3]:
                    stop(f"{g} {n} {c}: the two tones differ outside the strip's box")
                if not one[("-strip-ring-kept", n)]["luma"] > one[("-strip-kept", n)]["luma"]:
                    stop(f"{g} {n} {c}: the second tone is not the lighter")
            # 4: the strip's box is the same for every row.
            for tail in ("-strip-kept", "-strip-ring-kept"):
                if len({one[(tail, n)]["box"] for n in ROWS}) != 1:
                    stop(f"{g} {c}{tail}: the strip's box is not the same for a row of one, of two and of three: {[one[(tail, n)]['box'] for n in ROWS]}")
            # 6: kept, a mark that ends changes no pixel outside its own columns.
            for tail in ("-kept", "-strip-kept", "-strip-ring-kept"):
                for long, short in zip(ROWS[::-1], ROWS[::-1][1:]):
                    d = changed(pics[(g, shot(long, c, tail))], pics[(g, shot(short, c, tail))])
                    if not d.any():
                        stop(f"{g} {c}{tail}: the row of {long} and the row of {short} are ONE PICTURE")
                    cols = np.nonzero(d.any(axis=0))[0]
                    x0, x1 = int(cols.min()), int(cols.max())
                    if not any(r0 <= x0 and x1 <= r1 for r0, r1 in one["runs"][("-kept", long)]):
                        stop(f"{g} {c}{tail}: from {long} to {short} pixels change in the columns {x0} to {x1}: not within one mark of the row of {long}")
            got[(g, c)] = one

    fb, fs, ft = font(13, True), font(12), font(16, True)
    broad = 1090
    big, small = got[(GROUNDS[0][0], SIZES[0][0])], got[(GROUNDS[0][0], SIZES[1][0])]
    bbox, sbox = big[("-strip-kept", ROWS[0])]["box"], small[("-strip-kept", ROWS[0])]["box"]
    head = [
        "KEPT PLACES WITH THE OFFERED STRIP OF THE FIVE PLACES, IN TWO TONES, BESIDE KEPT PLACES BARE AND THE ROW AS NOW: A ROW OF ONE, OF TWO AND OF THREE, THE COMPUTER, LOOK B, THE GRASS AND THE PALE GROUND, 24 PX FIRST AND 16 PX BESIDE IT, A STAND-IN OF THE BAR, HELD",
        "WHY: the sheet of MARKS 143 showed that kept places stop the marks that stay from moving, and that a short row then stands askew of the bar's middle with holes, nothing on the screen saying that places are kept. The sheet of MARKS 141 showed that a strip as broad as the row jumps in breadth with the row. THE QUESTION HERE: is a strip of the five places, which never changes its breadth, the frame that says the places are kept?",
        "THE ROWS: of one, Chill with its two stacks (its place is the middle of the five, so as now and kept are one picture); of two, Chill and Shock (a hole between them where Rot is off); of three, Chill, Rot and Shock. The places of Bleed and Burn, left of Chill, are empty in all three.",
        f"THE SIZES: the middle one ({big['chip'] / pt:.0f} points; the lead's recommendation to Brandon, no number of the plan) and the plan's chip ({small['chip'] / pt:.0f} points: game-plan/BALANCE-feel.md l.162). The pips: the corner way, the look `{pip_look}`. THE TONES: the track's dark, and the dark brown of the boss ring's line in the UI's own layout (MARKS 141).",
        "A STAND-IN: the bar and the strip are plain boxes at the pixels of the UI's own layout of a giant's bar; their look is the UI's. The body named the fight's, the marks it shows and its two stacks of Chill are WRITTEN BY HAND on the dev page: no boss, no fight of the rules. AN OFFER, DEV ALONE: nothing is built into the game. Stills, not motion.",
        f"PROVED by this script from the drawn stills before it wrote, on each ground and at each size: every still is HELD; each bare row is as many marks apart as asked, under the bar; as now against kept, the row of one is ONE picture pixel for pixel and the rows of two and of three are TWO; each strip changes only one box, THE SAME BOX for a row of one, of two and of three, the rule's for a row of five within {OFF} px, and no pixel of the bar; every pixel of the row lies on the strip and more than half of the row's pixels keep their tone within {KEEP} levels of 255 (no mark is dimmed); the two tones differ, only in the strip's box, the second the lighter; kept, in each of its three looks, a mark that ends changes no pixel outside its own columns.",
        f"READ BACK, the sheet's own: the strip is {bbox[2] - bbox[0]} by {bbox[3] - bbox[1]} px at 24 px and {sbox[2] - sbox[0]} by {sbox[3] - sbox[1]} px at 16 px, for every row.",
        "The widest view of the field. Software drawing; the GPU is not shown here.",
    ]
    lines = [(l, ft) for l in wrap(head[0], ft, broad - PAD * 2)] + [(l, fs) for h in head[1:] for l in wrap(h, fs, broad - PAD * 2)]
    faults = []
    if a.faults:
        for para in open(a.faults, encoding="utf-8").read().strip().split("\n"):
            faults += wrap(para, fs, broad - PAD * 2) + [""]

    def cut_of(g, c, of):
        foot = got[(g, c)][("-strip-kept", ROWS[0])]["box"][3]
        return (int(mid - of["side"]), int(bottom - of["over"]), int(mid + of["side"]), int(foot + of["under"]))

    def tile(key, box, by):
        t = Image.fromarray(pics[key][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
        return t if by == 1 else t.resize((t.width * by, t.height * by), Image.NEAREST)

    def block_h(g, c, of, by):
        box = cut_of(g, c, of)
        return 16 + len(ROWS) * ((box[3] - box[1]) * by + 3)

    # The lines of the sheet: at each size, on each ground, the four looks at true size; then the three kept looks made larger.
    lays = []
    for c, cname in SIZES:
        for g, gname in GROUNDS:
            lays.append((g, c, f"{cname}, {gname}, AT TRUE SIZE (nothing made larger): down each, a row of one, of two, of three", CUT, 1, LOOKS))
        for g, gname in GROUNDS:
            lays.append((g, c, f"{cname}, {gname}, MADE {LARGER} TIMES LARGER (each pixel a square; the sheet's own, not the game's size): the three looks with kept places", NEAR, LARGER, LOOKS[1:]))
    y = PAD + sum(22 if f_ is ft else 16 for _, f_ in lines) + PAD
    y += sum(len(wrap(said, fb, broad - PAD * 2)) * 18 + block_h(g, c, of, by) + PAD for g, c, said, of, by, _ in lays) + PAD
    y += (20 + len(faults) * 16 + PAD) if faults else 0
    sheet = Image.new("RGB", (broad, y), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for l, f_ in lines:
        d.text((PAD, y), l, font=f_, fill=INK)
        y += 22 if f_ is ft else 16
    y += PAD
    for g, c, said, of, by, shown in lays:
        for l in wrap(said, fb, broad - PAD * 2):
            d.text((PAD, y), l, font=fb, fill=INK)
            y += 18
        box = cut_of(g, c, of)
        x = PAD
        for tail, lname in shown:
            yy = y
            d.text((x, yy), lname, font=fs, fill=INK)
            yy += 16
            for n in ROWS:
                t = tile((g, shot(n, c, tail)), box, by)
                sheet.paste(t, (x, yy))
                yy += t.height + 3
            x += (box[2] - box[0]) * by + PAD * 3
        y += block_h(g, c, of, by) + PAD
    y += PAD
    if faults:
        d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb, fill=INK)
        y += 20
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - kept places with the offered strip of the five places in two tones, beside kept bare and the row as now, a row of one, two and three, the computer, look B, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {MOST} or more")
    print(f"bar kept strip sheet: PROVED by this script before it wrote, read back from the drawn pictures of the computer, on the grass and on the pale ground, at the middle chip and at the plan's, for a row of one, of two and of three: every still HELD; each bare row as many marks apart as asked, under the bar; as now against kept, the row of one ONE picture, the rows of two and of three TWO; each strip changes only one box, the same for every row, the rule's for a row of five within {OFF} px, and no pixel of the bar; every pixel of the row on the strip, more than half of them keeping their tone within {KEEP} levels of 255; the two tones differ, only in the strip's box, the second the lighter; kept, a mark that ends changes no pixel outside its own columns.")
    print("bar kept strip sheet: " + "; ".join(f"{g} {c}: the strip x {got[(g, c)][('-strip-kept', 1)]['box'][0]} to {got[(g, c)][('-strip-kept', 1)]['box'][2]}, y {got[(g, c)][('-strip-kept', 1)]['box'][1]} to {got[(g, c)][('-strip-kept', 1)]['box'][3]}, its ground's lightness {got[(g, c)][('-strip-kept', 1)]['luma']:.0f} in the track's dark and {got[(g, c)][('-strip-ring-kept', 1)]['luma']:.0f} in the ring's brown, the least share of a row's pixels that keep their tone {min(got[(g, c)]['same']) * 100:.0f} in 100" for g, _ in GROUNDS for c, _ in SIZES) + f". The pips' look: {pip_look}.")
    print(f"bar kept strip sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
