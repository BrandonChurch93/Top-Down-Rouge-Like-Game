# ONE OFFER OF A DARK STRIP UNDER THE ROW OF A BOSS'S BAR, the computer alone, on the grass and on the pale
# ground, at the plan's chip and at the middle one (MARKS 140; the lead's words of Dec 7, 2026: 10:27 PM MT
# "one offer of a dark strip under the row of the bar, one sheet, dev alone"; 10:36 PM MT "the sheet of the
# strip shows the pale ground beside the grass"; 10:50 PM MT "the dark strip at 16 AND at 24, one sheet, on the
# grass with the pale ground beside it"), from the stills of
#   dev/status-still.mjs --windows wide --floors LA1.1,LA5.1 --pictures --bar --bar-foes --bar-rows 0,5
#       --bar-chips plan,between --bar-strip --bar-pip blue --view widest
#   python3 -B src/world/marks/dev/status-bar-strip-sheet.py --facts <FACTS.json> --out-dir <folder> [--faults <txt>]
# The game's own drawer drew every still; this script pastes no mark, no bar and no strip.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES, on each ground and at each size:
#   1 every still is HELD, of the computer, from the pictures (B), in one look of the pips; the fill's red is
#     drawn in the box of the facts;
#   2 the still WITH the strip differs from the still WITHOUT it, on bare ground and with bodies under the bar;
#     every pixel that differs lies in the strip's box, and the box read back is the box of the rule (it hangs
#     from the bar's lower edge under the bar's middle, a gap of a chip about a row of five on its three free
#     sides: dev/status-bar.ts, barStripBox, held by tests/world/marks/status-bar-strip.test.ts);
#   3 no pixel of the bar changes; every pixel the strip changes on bare ground is DARKER with it;
#   4 NO MARK IS DIMMED: of the pixels the row draws (against the still of the bar alone), more than half keep
#     their tone under the strip within KEEP levels of 255 (a picture's body is not wholly opaque: it gives
#     way by a level or two); how many is counted and said; the rest are the marks' soft edges;
#   5 the row is five marks apart, a chip read back the size the facts say; the two sizes are two;
#   6 the pale ground is the paler of the two under the bar (read back from the stills of the bar alone).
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
# The room of a pixel's blur about a box, in px; how near a box read back must stand to the rule's, in px.
BLUR = 2.0
OFF = 1.5
# A pixel of a mark keeps its tone under the strip where no channel moves by more than so many levels of 255.
KEEP = 2
MOST = 3_000_000
SIZES = (("plan", "THE PLAN'S CHIP"), ("between", "THE MIDDLE ONE"))
GROUNDS = (("LA1.1", "THE PAINTED GRASS"), ("LA5.1", "THE PALE GROUND (a flat stand-in floor)"))
FILL = (0xC8, 0x26, 0x2A)
# A cut at true size on bare ground: so broad about the bar's middle, so far over the bar's top and under the larger strip's foot.
CUT = {"broad": 260, "over": 6, "under": 12}
# The cut with bodies under the bar: so broad about the bar's middle, from over the name plate to so many L under the bar.
FOES = {"broad": 1070, "over": 6, "under": 1.5}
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
    sys.exit(f"bar strip sheet: {why}: no sheet is written")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    a = ap.parse_args()
    facts = json.load(open(a.facts, encoding="utf-8"))
    stills = {(s["floor"], s["shot"]): s for s in facts["stills"] if s["window"] == "wide" and s.get("view") == "widest"}
    shots = ["pictures-bar-0", "pictures-bar-0-foes"] + [f"pictures-bar-5{tail}-chip-{c}{strip}" for c, _ in SIZES for tail in ("", "-foes") for strip in ("", "-strip")]
    keys = [(g, k) for g, _ in GROUNDS for k in shots]
    if not set(keys) <= set(stills):
        stop("the stills asked are not all there (--windows wide --floors LA1.1,LA5.1 --pictures --bar --bar-foes --bar-rows 0,5 --bar-chips plan,between --bar-strip --view widest)")
    if not all(stills[k].get("held") is True for k in keys):
        stop("a still is not HELD")
    looks = {stills[k].get("pipLook") for k in keys}
    if len(looks) != 1:
        stop(f"the stills are of more pips' looks than one: {sorted(str(l) for l in looks)}")
    pip_look = looks.pop()
    for g, k in keys:
        if stills[(g, k)].get("barStrip") is not k.endswith("-strip"):
            stop(f"{g} {k}: the facts say of the strip {stills[(g, k)].get('barStrip')}")
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in keys}
    f = stills[keys[0]]
    bar, px, pt, gap = f["bar"], f["pxPerL"], f["pxPerPt"], f["lay"]["gap"]
    if not bar:
        stop("the page gave no stand-in of the bar")
    H, W = pics[keys[0]].shape[:2]
    b, plate, fill = bar["bar"], bar["plate"], bar["fill"]
    mid, bottom = b["x"] + b["w"] / 2, b["y"] + b["h"]

    def changed(p, q):
        return np.abs(p - q).max(axis=2) > 0

    def luma(p):
        return p[:, :, 0] * 0.299 + p[:, :, 1] * 0.587 + p[:, :, 2] * 0.114

    got = {}
    for g, gname in GROUNDS:
        if stills[(g, "pictures-bar-0")]["bar"] != bar:
            stop(f"{g}: the stand-in's bar is not the first ground's")
        # 1: the fill's red, read back.
        p0 = pics[(g, "pictures-bar-0")]
        red = (p0[:, :, 0] == FILL[0]) & (p0[:, :, 1] == FILL[1]) & (p0[:, :, 2] == FILL[2])
        if not red.any():
            stop(f"{g}: no pixel of the fill's red is drawn")
        ys, xs = np.nonzero(red)
        read = (int(xs.min()), int(ys.min()), int(xs.max()) + 1 - int(xs.min()), int(ys.max()) + 1 - int(ys.min()))
        if max(abs(read[0] - fill["x"]), abs(read[1] - fill["y"]), abs(read[2] - fill["w"]), abs(read[3] - fill["h"])) > OFF:
            stop(f"{g}: the fill read back is {read}, the facts say {fill}")
        for c, _ in SIZES:
            s = stills[(g, f"pictures-bar-5-chip-{c}")]
            if s.get("barChip") != c:
                stop(f"{g} {c}: the still was asked as {s.get('barChip')}")
            chip = s["chipSizeL"] * px
            # The strip's box by the rule, on the screen.
            half = (chip * (1 + gap) * 4 + chip) / 2 + chip * gap
            rule = (mid - half, bottom, mid + half, bottom + chip * (1 + gap * 2))
            one = {"chip": chip, "rule": rule}
            for tail in ("", "-foes"):
                without, with_ = pics[(g, f"pictures-bar-5{tail}-chip-{c}")], pics[(g, f"pictures-bar-5{tail}-chip-{c}-strip")]
                # 2: the strip, and nothing but the strip.
                d = changed(with_, without)
                if not d.any():
                    stop(f"{g} {c}{tail}: the still with the strip is the still without it")
                ys, xs = np.nonzero(d)
                box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
                if max(abs(box[i] - rule[i]) for i in range(4)) > OFF:
                    stop(f"{g} {c}{tail}: the strip read back is x {box[0]} to {box[2]}, y {box[1]} to {box[3]}; the rule's is x {rule[0]:.1f} to {rule[2]:.1f}, y {rule[1]:.1f} to {rule[3]:.1f}")
                # 3: no pixel of the bar.
                if box[1] < bottom - 0.5:
                    stop(f"{g} {c}{tail}: a pixel of the bar changes with the strip")
                if tail == "":
                    lighter = int((d & (with_.sum(axis=2) > without.sum(axis=2))).sum())
                    if lighter:
                        stop(f"{g} {c}: {lighter} pixels are LIGHTER with the strip")
                    # 4 and 5: the row, against the still of the bar alone.
                    row = changed(without, pics[(g, "pictures-bar-0")])
                    runs = runs_of(row.any(axis=0))
                    if len(runs) != 5:
                        stop(f"{g} {c}: the drawn row is {len(runs)} runs of columns, not five marks apart")
                    a1, a5 = (runs[0][0] + runs[0][1] + 1) / 2, (runs[4][0] + runs[4][1] + 1) / 2
                    size = (a5 - a1) / 4 / (1 + gap)
                    if abs(size - chip) > OFF:
                        stop(f"{g} {c}: a chip read back is {size:.1f} px, the facts say {chip:.1f}")
                    ys, xs = np.nonzero(row)
                    if xs.min() < box[0] or xs.max() + 1 > box[2] or ys.min() < box[1] or ys.max() + 1 > box[3]:
                        stop(f"{g} {c}: a pixel of the row lies off the strip")
                    same = int((row & (np.abs(with_ - without).max(axis=2) <= KEEP)).sum())
                    if same * 2 <= int(row.sum()):
                        stop(f"{g} {c}: {same} of {int(row.sum())} pixels of the row keep their tone under the strip: half or fewer, the marks are DIMMED")
                    x0, y0, x1, y1 = box
                    ground = ~row[y0:y1, x0:x1]
                    one.update({"read": size, "box": box, "row": int(row.sum()), "same": same,
                                "lumaWithout": float(luma(without[y0:y1, x0:x1])[ground].mean()), "lumaWith": float(luma(with_[y0:y1, x0:x1])[ground].mean())})
            got[(g, c)] = one
        if not got[(g, SIZES[1][0])]["read"] > got[(g, SIZES[0][0])]["read"] + OFF:
            stop(f"{g}: the two sizes read back are not two")
    # 6: the pale ground is the paler under the bar.
    x0, y0, x1, y1 = got[(GROUNDS[0][0], SIZES[1][0])]["box"]
    under = {g: float(luma(pics[(g, "pictures-bar-0")][y0:y1, x0:x1]).mean()) for g, _ in GROUNDS}
    if not under[GROUNDS[1][0]] > under[GROUNDS[0][0]]:
        stop(f"the ground named pale is not the paler under the bar: {under}")

    fb, fs, ft = font(13, True), font(12), font(16, True)
    broad = PAD * 2 + FOES["broad"]
    col = CUT["broad"]
    said = "; ".join(f"{gname.split(' (')[0].lower()}, {got[(g, c)]['read']:.0f} px: {got[(g, c)]['lumaWithout']:.0f} without, {got[(g, c)]['lumaWith']:.0f} with" for g, gname in GROUNDS for c, _ in SIZES)
    kept = "; ".join(f"{gname.split(' (')[0].lower()}, {got[(g, c)]['read']:.0f} px: {got[(g, c)]['same']} of {got[(g, c)]['row']}" for g, gname in GROUNDS for c, _ in SIZES)
    head = [
        "ONE OFFER OF A DARK STRIP UNDER THE ROW OF A BOSS'S BAR: THE COMPUTER, LOOK B, THE GRASS AND THE PALE GROUND, AT 16 AND AT 24 PX, A STAND-IN OF THE BAR, HELD",
        "WHY: on the pale ground the drop reads as an empty outline and the star and the flake are held by their outlines alone (the sheet of MARKS 138); with a foe under the bar the row reads as that foe's own (the sheet of MARKS 139). The offer: a dark strip that hangs from the bar's lower edge behind the row, a gap of a chip about the row on its three free sides, in the dark of the stand-in's track. The marks are laid over it; none is dimmed.",
        f"THE SIZES: the plan's chip ({got[(GROUNDS[0][0], 'plan')]['chip'] / pt:.0f} points: game-plan/BALANCE-feel.md l.162) and the middle one of the sheet of MARKS 139 ({got[(GROUNDS[0][0], 'between')]['chip'] / pt:.0f} points, the lead's recommendation to Brandon; no number of the plan). The pips: the corner way, the look `{pip_look}`.",
        "A STAND-IN: the bar and the strip are plain boxes at the pixels of the UI's own layout of a giant's bar; their look is the UI's and is not judged here. The body named the fight's, the five it shows and its two stacks of Chill are WRITTEN BY HAND on the dev page: no boss, no fight of the rules. AN OFFER, DEV ALONE: nothing is built into the game.",
        f"PROVED by this script from the drawn stills before it wrote, on each ground and at each size: every still is HELD; the fill's red stands in the box of the facts; the still with the strip differs from the still without it only in the strip's box, on bare ground and with bodies under the bar, and that box read back is the rule's (from the bar's lower edge, under its middle, a gap of a chip about a row of five); no pixel of the bar changes; every pixel the strip changes on bare ground is darker; the row is five marks apart, a chip the size the facts say, every pixel of the row on the strip; more than half of the row's pixels keep their tone under the strip within {KEEP} levels of 255 (no mark is dimmed).",
        f"READ BACK, the sheet's own: the mean lightness (0 to 255) of the ground in the strip's box: {said}. Pixels of the row that keep their tone under the strip: {kept} (the rest are the marks' soft edges, which take the darker ground). The ground under the bar: {under[GROUNDS[0][0]]:.0f} on the grass, {under[GROUNDS[1][0]]:.0f} on the pale ground.",
        "The widest view of the field. Software drawing; the GPU is not shown here.",
    ]
    lines = [(l, ft) for l in wrap(head[0], ft, broad - PAD * 2)] + [(l, fs) for h in head[1:] for l in wrap(h, fs, broad - PAD * 2)]
    faults = []
    if a.faults:
        for para in open(a.faults, encoding="utf-8").read().strip().split("\n"):
            faults += wrap(para, fs, broad - PAD * 2) + [""]

    big = got[(GROUNDS[0][0], SIZES[1][0])]["rule"]
    cx = int(max(0, min(mid - col / 2, W - col)))
    cut = (cx, int(max(0, b["y"] - CUT["over"])), min(W, cx + col), int(min(H, big[3] + CUT["under"])))
    fx = int(max(0, min(mid - FOES["broad"] / 2, W - FOES["broad"])))
    foes = (fx, int(max(0, plate["y"] - FOES["over"])), min(W, fx + FOES["broad"]), int(min(H, bottom + FOES["under"] * px)))

    def near(g, c):
        x0, y0, x1, y1 = got[(g, c)]["box"]
        return (max(0, x0 - 8), max(0, int(bottom) - 4), min(W, x1 + 8), min(H, y1 + 8))

    def tile(key, box, by=1):
        t = Image.fromarray(pics[key][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
        return t if by == 1 else t.resize((t.width * by, t.height * by), Image.NEAREST)

    y = PAD + sum(22 if f_ is ft else 16 for _, f_ in lines) + PAD
    y += 20 + len(GROUNDS) * (16 + (cut[3] - cut[1]) + PAD) + PAD
    y += 20 + sum(16 + (near(g, c)[3] - near(g, c)[1]) * LARGER + PAD for g, _ in GROUNDS for c, _ in SIZES) + PAD
    y += 20 + len(GROUNDS) * len(SIZES) * (16 + (foes[3] - foes[1]) + PAD) + PAD
    y += (20 + len(faults) * 16 + PAD) if faults else 0
    sheet = Image.new("RGB", (broad, y), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for l, f_ in lines:
        d.text((PAD, y), l, font=f_, fill=INK)
        y += 22 if f_ is ft else 16
    y += PAD

    d.text((PAD, y), "ON BARE GROUND, AT TRUE SIZE (nothing made larger): the bar's middle with the row of five under it, without the strip and with it", font=fb, fill=INK)
    y += 20
    for g, gname in GROUNDS:
        i = 0
        for c, _ in SIZES:
            for strip, word in (("", "no strip"), ("-strip", "THE STRIP")):
                d.text((PAD + i * (col + PAD), y), f"{gname.split(' (')[0]}, {got[(g, c)]['read']:.0f} px, {word}", font=fs, fill=INK)
                sheet.paste(tile((g, f"pictures-bar-5-chip-{c}{strip}"), cut), (PAD + i * (col + PAD), y + 16))
                i += 1
        y += 16 + (cut[3] - cut[1]) + PAD
    y += PAD
    d.text((PAD, y), f"THE SAME ROWS MADE {LARGER} TIMES LARGER (each pixel a square; the sheet's own, not the game's size): left without the strip, right with it", font=fb, fill=INK)
    y += 20
    for g, gname in GROUNDS:
        for c, cname in SIZES:
            r = near(g, c)
            d.text((PAD, y), f"{gname}, {cname}: {got[(g, c)]['read']:.0f} px ({got[(g, c)]['chip'] / pt:.0f} points); the strip {r_w(got[(g, c)]['box'])} by {r_h(got[(g, c)]['box'])} px, {r_w(got[(g, c)]['box']) / b['w'] * 100:.0f} in 100 of the bar's breadth", font=fs, fill=INK)
            y += 16
            x = PAD
            for strip in ("", "-strip"):
                t = tile((g, f"pictures-bar-5-chip-{c}{strip}"), r, LARGER)
                sheet.paste(t, (x, y))
                x += t.width + PAD
            y += (r[3] - r[1]) * LARGER + PAD
    y += PAD
    d.text((PAD, y), "WITH THE STRIP AND THE LAY'S FOES UNDER THE BAR, AT TRUE SIZE: the whole bar (the same without the strip: the sheet of MARKS 139)", font=fb, fill=INK)
    y += 20
    for g, gname in GROUNDS:
        for c, cname in SIZES:
            d.text((PAD, y), f"{gname}, {cname}: {got[(g, c)]['read']:.0f} px, THE STRIP", font=fs, fill=INK)
            y += 16
            sheet.paste(tile((g, f"pictures-bar-5-foes-chip-{c}-strip"), foes), (PAD, y))
            y += (foes[3] - foes[1]) + PAD
    y += PAD
    if faults:
        d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb, fill=INK)
        y += 20
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - one offer of a dark strip under the row of a boss's bar, the computer, look B, the grass and the pale ground, at 16 and 24 px, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {MOST} or more")
    print("bar strip sheet: PROVED by this script before it wrote, read back from the drawn pictures of the computer, on the grass and on the pale ground, at the plan's chip and at the middle one: every still HELD; the fill's red in the box of the facts; the still with the strip differs from the still without it only in the strip's box, on bare ground and with bodies under the bar, and the box read back is the rule's; no pixel of the bar changes; every pixel the strip changes on bare ground is darker; five marks apart, a chip the size the facts say, every pixel of the row on the strip; more than half of the row's pixels keep their tone under the strip within " + str(KEEP) + " levels of 255; the pale ground is the paler under the bar.")
    print("bar strip sheet: " + "; ".join(f"{g} {c}: a chip {got[(g, c)]['read']:.1f} px, the strip x {got[(g, c)]['box'][0]} to {got[(g, c)]['box'][2]}, y {got[(g, c)]['box'][1]} to {got[(g, c)]['box'][3]} (the rule {got[(g, c)]['rule'][0]:.1f} to {got[(g, c)]['rule'][2]:.1f}, {got[(g, c)]['rule'][1]:.1f} to {got[(g, c)]['rule'][3]:.1f}), the ground in it {got[(g, c)]['lumaWithout']:.0f} without and {got[(g, c)]['lumaWith']:.0f} with, {got[(g, c)]['same']} of {got[(g, c)]['row']} px of the row keep their tone" for g, _ in GROUNDS for c, _ in SIZES) + f". The ground under the bar: {under}. The pips' look: {pip_look}.")
    print(f"bar strip sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


def r_w(box):
    return box[2] - box[0]


def r_h(box):
    return box[3] - box[1]


if __name__ == "__main__":
    main()
