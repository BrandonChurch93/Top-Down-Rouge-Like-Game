# THREE OFFERS OF A CHIP'S SIZE UNDER A BOSS'S BAR, the computer alone, for Brandon's choice by eye (MARKS
# 139; the lead's order of Dec 7, 2026, 10:27 PM MT: "ONE SHEET MORE, an offer, dev alone, nothing built into
# the game: the computer alone, the row of five under the stand-in bar in look B with the two stacks of
# Chill, at 16 px as the plan says, at 24 px and at 32 px (the size of a mark over a foe there), true size
# and enlarged, with a foe under the bar"), from the stills of
#   dev/status-still.mjs --windows wide --floors LA1.1 --pictures --bar --bar-foes --bar-rows 0,5
#       --bar-chips plan,between,foe --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-chips-sheet.py --facts <FACTS.json> --out-dir <folder> [--faults <txt>]
# The sizes are not typed: `plan` is the plan's chip, `foe` the mark over a foe in the picture, `between` the
# middle of the two (dev/status-bar.ts, barChipSizeL); the sheet says each as the facts and the drawn row say
# it. The game's own drawer drew every still; this script pastes no mark and no bar.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES:
#   1 every still is HELD, of the computer, from the pictures (B), with the pips' look the stills were asked
#     in; the fill's red is drawn in the box of the facts;
#   2 at each offer the still with the row differs from the still with the bar alone, EVERY pixel that
#     differs lies in the band of a row of THAT size under the bar and none on the bar; the same with the
#     lay's bodies under the bar;
#   3 the drawn row is five marks apart, a chip read back is the size the facts say, the row's middle the bar's;
#   4 the three offers are three: the sizes read back rise from the plan's to the foe's, each still differs
#     from the other two, and the plan's offer is pixel for pixel the page's row with no offer asked;
#   5 the pips' own tone (status.ts, STATUS_PIP.blue, read from the source) is drawn in the row's band at
#     every offer, or the sheet SAYS at which it is not.
# Else no sheet is written. The numbers here are the sheet's own.
import argparse
import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = (20, 20, 24)
PAPER = (244, 242, 236)
PAD = 10
# The room of a pixel's blur about the row's band, in px; how near a box read back must stand to the facts', in px.
BLUR = 2.0
OFF = 1.0
MOST = 3_000_000
OFFERS = (("plan", "THE PLAN'S CHIP"), ("between", "THE MIDDLE OF THE TWO"), ("foe", "THE SIZE OF A MARK OVER A FOE"))
FILL = (0xC8, 0x26, 0x2A)
# A cut at true size on bare ground: so broad about the bar's middle, so far over the bar's top and under the largest row's foot.
CUT = {"broad": 350, "over": 8, "under": 14}
# The cut with bodies under the bar: so broad about the bar's middle, from over the name plate to so many L under the bar.
FOES = {"broad": 1070, "over": 8, "under": 2.2}
# The rows enlarged by so much.
LARGER = 3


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
    sys.exit(f"bar chips sheet: {why}: no sheet is written")


def pip_blue():
    """The pips' blue, read from the mark's source: no tone is typed here."""
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "status.ts"), encoding="utf-8").read()
    m = re.search(r"export const STATUS_PIP = \{[^}]*\bblue: 0x([0-9a-fA-F]{6})", src)
    if not m:
        stop("status.ts names no blue of a pip")
    v = int(m.group(1), 16)
    return (v >> 16, (v >> 8) & 255, v & 255)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    a = ap.parse_args()
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == "wide" and s.get("view") == "widest"}
    shots = ["pictures-bar-0", "pictures-bar-0-foes", "pictures-bar-5"] + [f"pictures-bar-5{tail}-chip-{c}" for c, _ in OFFERS for tail in ("", "-foes")]
    if not set(shots) <= set(stills):
        stop("the stills asked are not all there (--windows wide --pictures --bar --bar-foes --bar-rows 0,5 --bar-chips plan,between,foe --view widest)")
    if not all(stills[k].get("held") is True for k in shots):
        stop("a still is not HELD")
    looks = {stills[k].get("pipLook") for k in shots}
    if len(looks) != 1:
        stop(f"the stills are of more pips' looks than one: {sorted(str(l) for l in looks)}")
    pip_look = looks.pop()
    f = stills["pictures-bar-0"]
    bar, px, pt, gap = f["bar"], f["pxPerL"], f["pxPerPt"], f["lay"]["gap"]
    if not bar:
        stop("the page gave no stand-in of the bar")
    over_foe = f["lay"]["sizeL"] * px
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in shots}
    H, W = pics["pictures-bar-0"].shape[:2]
    b, plate, fill = bar["bar"], bar["plate"], bar["fill"]
    mid, bottom = b["x"] + b["w"] / 2, b["y"] + b["h"]

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    # 1: the fill's red, read back.
    p0 = pics["pictures-bar-0"]
    red = (p0[:, :, 0] == FILL[0]) & (p0[:, :, 1] == FILL[1]) & (p0[:, :, 2] == FILL[2])
    if not red.any():
        stop("no pixel of the fill's red is drawn")
    ys, xs = np.nonzero(red)
    read = (int(xs.min()), int(ys.min()), int(xs.max()) + 1 - int(xs.min()), int(ys.max()) + 1 - int(ys.min()))
    if max(abs(read[0] - fill["x"]), abs(read[1] - fill["y"]), abs(read[2] - fill["w"]), abs(read[3] - fill["h"])) > OFF:
        stop(f"the fill read back is {read}, the facts say {fill}")

    blue = pip_blue()
    offers = []
    for c, title in OFFERS:
        s = stills[f"pictures-bar-5-chip-{c}"]
        if s.get("barChip") != c:
            stop(f"the still of the offer {c} was asked as {s.get('barChip')}")
        chip = s["chipSizeL"] * px
        top = bottom + chip * gap
        foot = top + chip
        half = (chip * (1 + gap) * 4 + chip) / 2
        box = None
        # 2: the row's band and nothing else, on bare ground and with bodies under the bar.
        for tail, base in (("", "pictures-bar-0"), ("-foes", "pictures-bar-0-foes")):
            d = changed(pics[f"pictures-bar-5{tail}-chip-{c}"], pics[base])
            if not d.any():
                stop(f"{c}{tail}: the still is the still with the bar alone")
            ys, xs = np.nonzero(d)
            x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
            if x0 < mid - half - BLUR or x1 > mid + half + BLUR or y0 < top - BLUR or y1 > foot + BLUR:
                stop(f"{c}{tail}: pixels differ from the bar alone in x {x0} to {x1}, y {y0} to {y1}: outside the band of a row of {chip:.1f} px (x {mid - half:.1f} to {mid + half:.1f}, y {top:.1f} to {foot:.1f})")
            if y0 < bottom:
                stop(f"{c}{tail}: a pixel of the row lies on the bar")
            if tail == "":
                box = (x0, y0, x1, y1)
                # 3: five marks apart, a chip's size, the row's middle.
                runs = runs_of(d.any(axis=0))
                if len(runs) != 5:
                    stop(f"{c}: the drawn row is {len(runs)} runs of columns, not five marks apart")
                a1, a5 = (runs[0][0] + runs[0][1] + 1) / 2, (runs[4][0] + runs[4][1] + 1) / 2
                size = (a5 - a1) / 4 / (1 + gap)
                if abs(size - chip) > OFF:
                    stop(f"{c}: a chip read back is {size:.1f} px, the facts say {chip:.1f}")
                if abs((a1 + a5) / 2 - mid) > OFF + chip * 0.1:
                    stop(f"{c}: the row's middle read back is {(a1 + a5) / 2:.1f}, the bar's {mid:.1f}")
        # 5: the pips' tone in the row's band.
        band = pics[f"pictures-bar-5-chip-{c}"][box[1]:box[3], box[0]:box[2]]
        blues = int(((band[:, :, 0] == blue[0]) & (band[:, :, 1] == blue[1]) & (band[:, :, 2] == blue[2])).sum())
        offers.append({"c": c, "title": title, "chip": chip, "read": size, "box": box, "foot": foot, "blues": blues, "points": chip / pt, "share": (half * 2) / b["w"]})
    # 4: three offers, rising; the plan's is the page's row as it was.
    for i in range(1, len(offers)):
        if not offers[i]["read"] > offers[i - 1]["read"] + OFF:
            stop(f"the offer {offers[i]['c']} reads back {offers[i]['read']:.1f} px, no larger than {offers[i - 1]['c']} at {offers[i - 1]['read']:.1f}")
        for j in range(i):
            if not changed(pics[f"pictures-bar-5-chip-{offers[i]['c']}"], pics[f"pictures-bar-5-chip-{offers[j]['c']}"]).any():
                stop(f"the offers {offers[i]['c']} and {offers[j]['c']} are ONE PICTURE")
    if changed(pics["pictures-bar-5-chip-plan"], pics["pictures-bar-5"]).any():
        stop("the plan's offer is not the page's row with no offer asked")
    if pip_look == "blue" and not any(o["blues"] for o in offers):
        stop("the stills were asked with the blue pip and no pixel of that blue is drawn in any row")

    fb, fs, ft = font(13, True), font(12), font(16, True)
    broad = PAD * 2 + FOES["broad"]
    col = CUT["broad"]
    names = ", ".join(f"{o['read']:.1f} px" for o in offers)
    head = [
        "THREE OFFERS OF THE SIZE OF A STATUS CHIP UNDER A BOSS'S BAR: THE COMPUTER, LOOK B, TRUE SIZE AND ENLARGED, A STAND-IN OF THE BAR, HELD",
        f"WHY: the plan's chip on the computer ({offers[0]['points']:.0f} points, {offers[0]['chip']:.0f} px: game-plan/BALANCE-feel.md l.162) is half the size of a mark over a foe at the widest view of the field ({over_foe:.1f} px), and Chill's stacks are not told at it (the sheet of MARKS 137). Three sizes to choose from by eye: the plan's; the size of a mark over a foe in this picture; the middle of the two. Read back from the drawn rows: {names}.",
        "A STAND-IN: the bar is plain boxes at the pixels of the UI's own layout of a giant's bar; its look is the UI's and is not judged here. The body named the fight's, the five it shows and its two stacks of Chill are WRITTEN BY HAND on the dev page: no boss, no fight of the rules. AN OFFER, DEV ALONE: nothing is built into the game; a chip of the game is a fixed number of points the plan names, and only the plan's is named today.",
        f"THE PIPS: in the corner way, the look `{pip_look}`" + (" (the working pip since the lead's ruling of Dec 7, 2026, 10:36 PM MT; a working pick, Brandon's to refuse)" if pip_look == "blue" else "") + f". Pixels of the pip's own tone drawn in the row: " + ", ".join(f"{o['blues']} at {o['read']:.0f} px" for o in offers) + ".",
        "PROVED by this script from the drawn stills before it wrote: every still is HELD; the fill's red stands in the box of the facts; at each offer the row changes only the band of a row of that size under the bar and no pixel of the bar, on bare ground and with bodies under the bar; the drawn row is five marks apart and a chip is the size the facts say; the three sizes rise and the three stills differ; the plan's offer is pixel for pixel the page's row with no offer asked.",
        "The painted grass (LA1.1), the widest view of the field. Software drawing; the GPU is not shown here.",
    ]
    lines = [(l, ft) for l in wrap(head[0], ft, broad - PAD * 2)] + [(l, fs) for h in head[1:] for l in wrap(h, fs, broad - PAD * 2)]
    faults = []
    if a.faults:
        for para in open(a.faults, encoding="utf-8").read().strip().split("\n"):
            faults += wrap(para, fs, broad - PAD * 2) + [""]

    cx = int(max(0, min(mid - col / 2, W - col)))
    cut = (cx, int(max(0, b["y"] - CUT["over"])), min(W, cx + col), int(min(H, offers[-1]["foot"] + CUT["under"])))
    fx = int(max(0, min(mid - FOES["broad"] / 2, W - FOES["broad"])))
    foes = (fx, int(max(0, plate["y"] - FOES["over"])), min(W, fx + FOES["broad"]), int(min(H, bottom + FOES["under"] * px)))
    rows5 = []
    for o in offers:
        x0, y0, x1, y1 = o["box"]
        rows5.append((max(0, x0 - 6), max(0, int(bottom) - 4), min(W, x1 + 6), min(H, y1 + 6)))

    y = PAD + sum(22 if f_ is ft else 16 for _, f_ in lines) + PAD
    y += 20 + 16 + (cut[3] - cut[1]) + PAD * 2
    y += 20 + sum(16 + (r[3] - r[1]) * LARGER + PAD for r in rows5) + PAD
    y += 20 + sum(16 + (foes[3] - foes[1]) + PAD for _ in offers) + PAD
    y += (20 + len(faults) * 16 + PAD) if faults else 0
    sheet = Image.new("RGB", (broad, y), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for l, f_ in lines:
        d.text((PAD, y), l, font=f_, fill=INK)
        y += 22 if f_ is ft else 16
    y += PAD

    def label(o):
        return f"{o['title']}: {o['read']:.0f} px ({o['points']:.0f} points); a row of five takes {o['share'] * 100:.0f} in 100 of the bar's breadth"

    d.text((PAD, y), "ON BARE GROUND, AT TRUE SIZE (nothing made larger): the bar's middle with the row of five under it", font=fb, fill=INK)
    y += 20
    for i, o in enumerate(offers):
        d.text((PAD + i * (col + PAD), y), f"{o['title']}: {o['read']:.0f} px", font=fs, fill=INK)
    y += 16
    for i, o in enumerate(offers):
        sheet.paste(Image.fromarray(pics[f"pictures-bar-5-chip-{o['c']}"][cut[1]:cut[3], cut[0]:cut[2]].astype(np.uint8)), (PAD + i * (col + PAD), y))
    y += (cut[3] - cut[1]) + PAD * 2
    d.text((PAD, y), f"THE SAME ROWS MADE {LARGER} TIMES LARGER (each pixel a square; the sheet's own, not the game's size)", font=fb, fill=INK)
    y += 20
    for o, r in zip(offers, rows5):
        d.text((PAD, y), label(o), font=fs, fill=INK)
        y += 16
        tile = Image.fromarray(pics[f"pictures-bar-5-chip-{o['c']}"][r[1]:r[3], r[0]:r[2]].astype(np.uint8))
        sheet.paste(tile.resize((tile.width * LARGER, tile.height * LARGER), Image.NEAREST), (PAD, y))
        y += (r[3] - r[1]) * LARGER + PAD
    y += PAD
    d.text((PAD, y), f"WITH THE LAY'S FOES UNDER THE BAR, AT TRUE SIZE: the whole bar; a foe's own marks are {over_foe:.0f} px in this picture", font=fb, fill=INK)
    y += 20
    for o in offers:
        d.text((PAD, y), label(o), font=fs, fill=INK)
        y += 16
        sheet.paste(Image.fromarray(pics[f"pictures-bar-5-foes-chip-{o['c']}"][foes[1]:foes[3], foes[0]:foes[2]].astype(np.uint8)), (PAD, y))
        y += (foes[3] - foes[1]) + PAD
    y += PAD
    if faults:
        d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb, fill=INK)
        y += 20
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - three offers of the size of a status chip under a boss's bar, the computer, look B, a stand-in of the bar, the widest view of the field, HELD - {sheet.width}x{sheet.height}.png"
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {MOST} or more")
    print("bar chips sheet: PROVED by this script before it wrote, read back from the drawn pictures of the computer: every still HELD; the fill's red in the box of the facts; at each offer the row changes only the band of a row of that size under the bar, no pixel of the bar, on bare ground and with bodies under the bar; five marks apart, a chip the size the facts say; the three sizes rise and the three stills differ; the plan's offer is pixel for pixel the page's row with no offer asked.")
    print("bar chips sheet: a chip read back: " + "; ".join(f"{o['c']} {o['read']:.1f} px ({o['points']:.0f} points, the facts {o['chip']:.1f}), a row of five {o['share'] * 100:.0f} in 100 of the bar, {o['blues']} px of the pip's tone" for o in offers) + f". A mark over a foe, from the facts: {over_foe:.1f} px. The pips' look: {pip_look}.")
    print(f"bar chips sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
