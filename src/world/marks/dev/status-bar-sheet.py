# THE ROW UNDER A BOSS'S BAR, on a STAND-IN of the bar, in the four judged windows at true size, for the
# lead's look (MARKS 137; his order of Dec 7, 2026, 9:35 PM MT: "the row under a bosss bar on the dev page,
# red first, a sheet first"), from the stills of dev/status-still.mjs --pictures --bar --bar-foes --view
# widest, and of the same with --bar-rows 0,5 --view closest:
#   python3 -B src/world/marks/dev/status-bar-sheet.py --facts <FACTS.json of the widest view>
#       --closest <FACTS.json of the closest view> --out-dir <folder> [--faults <txt>]
# Of each window: the bar's region at true size with a row of one, three and five marks, by code (A) and
# from the pictures (B); the row of five enlarged where a chip is small; the same bar with the lay's bodies
# under it; and the window's top scaled to fit, to show where the bar stands. The game's own drawer drew
# every still; this script pastes no mark and no bar.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES, in every window:
#   1 every still is HELD; the stand-in is DRAWN where the UI's layout puts the bar: the box of the fill's
#     red read back is the box of the facts, and the bar's track and the name plate darken their boxes;
#   2 each still with a row differs from its still with the bar alone, EVERY pixel that differs lies in the
#     row's band under the bar and none on the bar, and a longer row changes more pixels;
#   3 a chip's size read back from the drawn row of five is the plan's (`hud_status_chip_pt` by the window's
#     point, as the facts say it), and the row's middle is the bar's;
#   4 A differs from B in every row;
#   5 at the closest view of the field the row of five stands in the same pixels of the screen;
#   6 with the lay's bodies under the bar, the still differs from the still with no fight only in the bar,
#     the plate, the row's band and about the body named the fight's (its own row and health mark are gone).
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
# The room of a pixel's blur about the row's band, in px; how near a box read back must stand to the facts',
# in px; the share of a box's pixels the stand-in must change at least; about the fight's body, in L: how far
# to a side, over its place and under it, its own row and health mark are looked for.
BLUR = 2.0
OFF = 1.0
SHARE = 0.99
ABOUT = {"side": 1.6, "up": 2.6, "down": 0.4}
MOST = 3_000_000
# A cut at true size: so broad about the bar's middle, so far over the bar's top and under the row's foot.
CUT = {"broad": 520, "over": 10, "under": 16}
# The cut with bodies under the bar reaches so many L under the bar; the window's top scaled is so broad and reaches so many L under the bar.
FOES_L = 2.0
TOP = {"broad": 520, "under": 2.0}
# A chip under so many px is shown enlarged too, by so much.
SMALL = 40
WINDOWS = {"wide": "computer", "ipad": "iPad", "phoneUpright": "upright phone", "phoneSideways": "sideways phone"}
ROWS = (1, 3, 5)
SIDES = (("marks", "A, by code"), ("pictures", "B, from the pictures"))
FILL = (0xC8, 0x26, 0x2A)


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
    sys.exit(f"bar row sheet: {why}: no sheet is written")


def window_of(facts, closest, window):
    """One window: its stills, its proofs, its cuts. Exits where a proof fails."""
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == window and s.get("view") == "widest"}
    near = {s["shot"]: s for s in closest["stills"] if s["window"] == window and s.get("view") == "closest"}
    shots = [f"{side}-pips-corner" for side, _ in SIDES] + [f"{side}-bar-{n}{tail}" for side, _ in SIDES for n in (0,) + ROWS for tail in ("", "-foes")]
    close = [f"{side}-bar-{n}" for side, _ in SIDES for n in (0, 5)]
    name = WINDOWS[window]
    if not set(shots) <= set(stills) or not set(close) <= set(near):
        stop(f"{name}: the stills asked are not all there (--pictures --bar --bar-foes at the widest view, which makes the stills with no fight and the same pips too; --pictures --bar --bar-rows 0,5 at the closest)")
    if not all(stills[k].get("held") is True for k in shots) or not all(near[k].get("held") is True for k in close):
        stop(f"{name}: a still is not HELD")
    f = stills["marks-bar-0"]
    bar, px, pt, gap = f["bar"], f["pxPerL"], f["pxPerPt"], f["lay"]["gap"]
    if not bar:
        stop(f"{name}: the page gave no stand-in of the bar for this window")
    chip = f["chipSizeL"] * px
    over = f["lay"]["sizeL"] * px
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in shots}
    H, W = pics["marks-bar-0"].shape[:2]
    b, plate, fill = bar["bar"], bar["plate"], bar["fill"]
    mid = b["x"] + b["w"] / 2
    bottom = b["y"] + b["h"]
    top = bottom + chip * gap
    foot = top + chip

    def changed(a, c):
        return np.abs(a - c).max(axis=2) > 0

    def inner(box):
        return (slice(int(np.ceil(box["y"])) + 1, int(np.floor(box["y"] + box["h"])) - 1), slice(int(np.ceil(box["x"])) + 1, int(np.floor(box["x"] + box["w"])) - 1))

    # 1: the stand-in read back from the drawn picture.
    for side, _ in SIDES:
        p = pics[f"{side}-bar-0"]
        red = (p[:, :, 0] == FILL[0]) & (p[:, :, 1] == FILL[1]) & (p[:, :, 2] == FILL[2])
        if not red.any():
            stop(f"{name}: `{side}-bar-0`: no pixel of the fill's red is drawn")
        ys, xs = np.nonzero(red)
        read = (int(xs.min()), int(ys.min()), int(xs.max()) + 1 - int(xs.min()), int(ys.max()) + 1 - int(ys.min()))
        if max(abs(read[0] - fill["x"]), abs(read[1] - fill["y"]), abs(read[2] - fill["w"]), abs(read[3] - fill["h"])) > OFF:
            stop(f"{name}: `{side}-bar-0`: the fill read back is {read}, the facts say {fill}")
        # The track right of the fill and the plate over the bar, against the still of the same view with no fight.
        d = changed(pics[f"{side}-bar-0-foes"], pics[f"{side}-pips-corner"])
        rest = {"x": fill["x"] + fill["w"], "y": b["y"], "w": b["w"] - fill["w"], "h": b["h"]}
        over_bar = {"x": plate["x"], "y": plate["y"], "w": plate["w"], "h": min(plate["h"], b["y"] - plate["y"])}
        for what, box in (("the bar's track", rest), ("the name plate", over_bar)):
            got = d[inner(box)]
            if got.size == 0 or got.mean() < SHARE:
                stop(f"{name}: `{side}-bar-0-foes`: {what} darkens {got.mean() if got.size else 0:.3f} of its box, under {SHARE}")
    fill_read = read

    # 2: the row's band, and nothing else.
    counts, boxes = {}, {}
    for side, _ in SIDES:
        last = 0
        for n in ROWS:
            d = changed(pics[f"{side}-bar-{n}"], pics[f"{side}-bar-0"])
            if not d.any():
                stop(f"{name}: `{side}-bar-{n}` is the still with the bar alone")
            half = (chip * (1 + gap) * (n - 1) + chip) / 2
            ys, xs = np.nonzero(d)
            x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
            if x0 < mid - half - BLUR or x1 > mid + half + BLUR or y0 < top - BLUR or y1 > foot + BLUR:
                stop(f"{name}: `{side}-bar-{n}`: pixels differ from the bar alone in x {x0} to {x1}, y {y0} to {y1}: outside the row's band (x {mid - half:.1f} to {mid + half:.1f}, y {top:.1f} to {foot:.1f})")
            if y0 < bottom:
                stop(f"{name}: `{side}-bar-{n}`: a pixel of the row lies on the bar (row {y0}, the bar ends at {bottom})")
            if int(d.sum()) <= last:
                stop(f"{name}: `{side}-bar-{n}`: a longer row changes no more pixels ({int(d.sum())} after {last})")
            last = int(d.sum())
            counts[(side, n)] = last
            boxes[(side, n)] = (x0, y0, x1, y1)
    # 3: a chip's size and the row's middle, read back from the drawn row of five.
    drawn = {}
    for side, _ in SIDES:
        d = changed(pics[f"{side}-bar-5"], pics[f"{side}-bar-0"])
        runs = runs_of(d.any(axis=0))
        if len(runs) != 5:
            stop(f"{name}: `{side}-bar-5`: the drawn row is {len(runs)} runs of columns, not five marks apart")
        first, fifth = (runs[0][0] + runs[0][1] + 1) / 2, (runs[4][0] + runs[4][1] + 1) / 2
        size = (fifth - first) / 4 / (1 + gap)
        if abs(size - chip) > OFF:
            stop(f"{name}: `{side}-bar-5`: a chip read back is {size:.1f} px, the facts say {chip:.1f}")
        if abs((first + fifth) / 2 - mid) > OFF + chip * 0.1:
            stop(f"{name}: `{side}-bar-5`: the row's middle read back is {(first + fifth) / 2:.1f}, the bar's {mid:.1f}")
        drawn[side] = size
    # 4: A differs from B in every row.
    for n in ROWS:
        x0, y0, x1, y1 = boxes[("marks", n)]
        if not changed(pics[f"marks-bar-{n}"], pics[f"pictures-bar-{n}"])[y0:y1, x0:x1].any():
            stop(f"{name}: the row of {n} is ONE PICTURE in A and in B")
    # 5: the same pixels of the screen at the closest view.
    for side, _ in SIDES:
        n0 = np.asarray(Image.open(near[f"{side}-bar-0"]["file"]).convert("RGB")).astype(np.int16)
        n5 = np.asarray(Image.open(near[f"{side}-bar-5"]["file"]).convert("RGB")).astype(np.int16)
        d = changed(n5, n0)
        if not d.any():
            stop(f"{name}: at the closest view `{side}-bar-5` is the still with the bar alone")
        ys, xs = np.nonzero(d)
        got = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        if max(abs(a - c) for a, c in zip(got, boxes[(side, 5)])) > OFF:
            stop(f"{name}: `{side}-bar-5`: at the closest view the row's box is {got}, at the widest {boxes[(side, 5)]}")
        if abs(near[f"{side}-bar-5"]["pxPerL"] - px) < 1:
            stop(f"{name}: the two views are one view")
    # 6: with bodies under the bar, nothing else changes but about the fight's own body.
    k = next((i for i, body in enumerate(f["lay"]["bodies"]) if body.get("kind") == "elite"), None)
    if k is None:
        stop(f"{name}: the lay holds no elite body")
    for side, _ in SIDES:
        g = stills[f"{side}-bar-5-foes"]
        at = g["bodies"][k]
        d = changed(pics[f"{side}-bar-5-foes"], pics[f"{side}-pips-corner"])
        ok = np.zeros((H, W), bool)
        for box in (b, plate):
            ok[max(0, int(np.floor(box["y"] - BLUR))):int(np.ceil(box["y"] + box["h"] + BLUR)) + 1, max(0, int(np.floor(box["x"] - BLUR))):int(np.ceil(box["x"] + box["w"] + BLUR)) + 1] = True
        half = (chip * (1 + gap) * 4 + chip) / 2
        ok[int(np.floor(top - BLUR)):int(np.ceil(foot + BLUR)) + 1, int(np.floor(mid - half - BLUR)):int(np.ceil(mid + half + BLUR)) + 1] = True
        body = (slice(max(0, int(at["y"] - ABOUT["up"] * px)), min(H, int(at["y"] + ABOUT["down"] * px) + 1)), slice(max(0, int(at["x"] - ABOUT["side"] * px)), min(W, int(at["x"] + ABOUT["side"] * px) + 1)))
        if not d[body].any():
            stop(f"{name}: `{side}-bar-5-foes`: nothing changed about the body named the fight's: its own row and health mark still stand")
        ok[body] = True
        stray = int((d & ~ok).sum())
        if stray:
            ys, xs = np.nonzero(d & ~ok)
            stop(f"{name}: `{side}-bar-5-foes`: {stray} px differ from the still with no fight outside the bar, the plate, the row's band and the fight's body (first at {int(xs[0])}, {int(ys[0])})")

    x0 = int(max(0, min(mid - CUT["broad"] / 2, W - CUT["broad"])))
    cut = (x0, int(max(0, b["y"] - CUT["over"])), min(W, x0 + CUT["broad"]), int(min(H, foot + CUT["under"])))
    foes = (cut[0], cut[1], cut[2], int(min(H, bottom + FOES_L * px)))
    whole = (0, 0, W, int(min(H, bottom + TOP["under"] * px)))
    x5, y5, x6, y6 = boxes[("marks", 5)]
    row5 = (max(0, x5 - 6), max(0, int(bottom) - 4), min(W, x6 + 6), min(H, y6 + 6))
    return {"window": window, "name": name, "W": W, "H": H, "pics": pics, "px": px, "pt": pt, "chip": chip, "over": over, "bar": bar, "fill": fill_read, "drawn": drawn, "counts": counts, "boxes": boxes,
            "cut": cut, "foes": foes, "whole": whole, "row5": row5, "family": bar["family"], "share": (chip * (1 + gap) * 4 + chip) / b["w"]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--closest", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    q = ap.parse_args()
    facts = json.load(open(q.facts))
    closest = json.load(open(q.closest))
    drawing = facts.get("drawing", "UNKNOWN")
    wins = [window_of(facts, closest, w) for w in WINDOWS]

    def cut(g, shot, box, k=1.0, smooth=False):
        im = Image.fromarray(g["pics"][shot][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
        if k == 1.0:
            return im
        return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS if smooth else Image.NEAREST)

    width = PAD * 5 + CUT["broad"] * 2
    proved = ("PROVED by this script before it wrote, read back from the drawn pictures, in each window: every still HELD; the stand-in is drawn where the UI's layout puts the bar (the box of the fill's red read back: "
              + "; ".join(f"{g['name']} x {g['fill'][0]}, y {g['fill'][1]}, {g['fill'][2]} by {g['fill'][3]} px" for g in wins) + "), and the track and the name plate darken their boxes; each still with a row differs "
              "from its still with the bar alone, every pixel that differs lies in the row's band under the bar and none on the bar, and a longer row changes more pixels; a chip read back from the drawn row of five (A: "
              + ", ".join(f"{g['name']} {g['drawn']['marks']:.1f} px" for g in wins) + ") is the plan's " + f"{wins[0]['chip'] / wins[0]['pt']:g}" + " points by the window's point; the row's middle is the bar's; A differs from B in every row; at the closest view of the "
              "field the row of five stands in the same pixels of the screen; with the lay's bodies under the bar the still differs from the still with no fight only in the bar, the plate, the row's band and about the body named the fight's.")
    said = ("SAID from the facts, proved of nothing: a chip beside a mark over a foe at the widest view: " + "; ".join(f"{g['name']} {g['chip']:.0f} px beside {g['over']:.1f} px" for g in wins)
            + ". A row of five takes of the bar's breadth: " + ", ".join(f"{g['name']} {g['share'] * 100:.0f} in 100" for g in wins) + ".")
    print("bar row sheet: " + proved)
    print("bar row sheet: " + said)
    faults = [ln.strip() for ln in open(q.faults).read().splitlines() if ln.strip()] if q.faults else []
    fb, fs, fl = font(22, True), font(15), font(14, True)
    words = [
        "THE BAR IS A STAND-IN, every part: plain boxes laid by the marks' dev page where the UI's own layout of a giant's bar (src/ui/layouts/boss_bar/bar_giant_<family>.json, read, not changed) puts the name plate and "
        "the health bar; no name, no art of the bar, no other part of the HUD. The bar of the game is the UI's and names no status yet. The body whose health the bar shows is an elite hound of the dev lay NAMED A FIGHT'S "
        "BY HAND: no boss, no fight of the rules.",
        "THE ROW: the marks that body shows, WRITTEN BY HAND, in the row's order, each a chip of the HUD (game-plan/BALANCE-feel.md l.162, hud_status_chip_pt: " + f"{wins[0]['chip'] / wins[0]['pt']:g}" + " points, the same pixels at every view of the field), its "
        "middle under the bar's middle and its top a gap of a tenth of a chip under the bar (PICKS of the painter: game-plan/GAME-PLAN-systems.md l.182 says \"under a boss's bar\" and no more). Chill carries two stacks, its "
        "pips in the working way (corner, the plain pip). That body bears no row over itself and no small health mark (a PICK after BUILD-37 point 5).",
        "Each window: at TRUE SIZE the bar's middle (cut to 520 px: the bar's ends are not shown) with a row of one, three and five, A by code and B from the pictures; the row of five enlarged where a chip is under 40 px, "
        "nothing smoothed; the same bar with the lay's bodies under it (B, true size); and the window's top SCALED TO FIT (not true size), to show where the bar stands.",
        f"HELD: every still is the held picture of the lay. DEV ALONE: nothing of the game draws a status mark or this row. The game's own drawer drew every still; this script pastes no mark and no bar. Working pictures, "
        f"not approved. Drawn in {drawing}: the GPU is UNKNOWN.",
        proved,
        said,
    ]
    lines = [(ln, fb, 30) for ln in wrap("Dusk Knight: the row of status marks under a boss's bar, on a STAND-IN of the bar, four windows at the widest view of the field, A (by code) and B (from the pictures), HELD", fb, width - PAD * 4)]
    lines += [(ln, fs, 20) for w in words for ln in wrap(w, fs, width - PAD * 4)]
    fault_lines = [ln for w in (["WHAT THE PAINTER SAYS, and what a fresh eye would fault (by the kinds of kit/FAULTS.md; no picture gets a number):"] + faults) for ln in wrap(w, fs, width - PAD * 4)] if faults else []
    height = PAD * 2 + sum(s for _, _, s in lines) + 8 + len(fault_lines) * 20 + PAD * 2
    plan = []

    def title_of(g):
        return f"{g['name'].upper()} {g['W']}x{g['H']}, {g['pt']:g} px a point: a chip {g['chip']:.0f} px (a mark over a foe here {g['over']:.1f} px)"

    for g in wins:
        ch = g["cut"][3] - g["cut"][1]
        zoom = 4 if g["chip"] < 20 else 2 if g["chip"] < SMALL else 0
        zh = (g["row5"][3] - g["row5"][1]) * zoom
        fh = g["foes"][3] - g["foes"][1]
        k = TOP["broad"] / g["W"]
        th = round((g["whole"][3] - g["whole"][1]) * k)
        plan.append((ch, zoom, zh, fh, k, th))
        height += 30 * len(wrap(title_of(g), fb, width - PAD * 4)) + 4 + 22 + len(ROWS) * (ch + PAD) + (22 + zh + PAD if zoom else 0) + 22 + max(fh, th) + PAD * 2
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD * 2
    for ln, fnt, s in lines:
        d.text((PAD * 2, y), ln, font=fnt, fill=INK)
        y += s
    y += 8
    xa, xb = PAD * 2, PAD * 3 + CUT["broad"]

    def put(im, x, yy):
        sheet.paste(im, (x, yy))
        d.rectangle((x - 1, yy - 1, x + im.width, yy + im.height), outline=(150, 150, 150))

    for g, (ch, zoom, zh, fh, k, th) in zip(wins, plan):
        for ln in wrap(title_of(g), fb, width - PAD * 4):
            d.text((PAD * 2, y), ln, font=fb, fill=INK)
            y += 30
        y += 4
        d.text((xa, y), "A, by code: a row of one, of three, of five, true size", font=fl, fill=INK)
        d.text((xb, y), "B, from the pictures: the same, true size", font=fl, fill=INK)
        y += 22
        for n in ROWS:
            put(cut(g, f"marks-bar-{n}", g["cut"]), xa, y)
            put(cut(g, f"pictures-bar-{n}", g["cut"]), xb, y)
            y += ch + PAD
        if zoom:
            d.text((xa, y), f"A, the row of five, each pixel {zoom} by {zoom}", font=fl, fill=INK)
            d.text((xb, y), f"B, the row of five, each pixel {zoom} by {zoom}", font=fl, fill=INK)
            y += 22
            put(cut(g, "marks-bar-5", g["row5"], zoom), xa, y)
            put(cut(g, "pictures-bar-5", g["row5"], zoom), xb, y)
            y += zh + PAD
        d.text((xa, y), "B, the lay's bodies under the bar, true size", font=fl, fill=INK)
        d.text((xb, y), f"B, the window's top SCALED TO FIT ({k * 100:.0f} in 100), not true size", font=fl, fill=INK)
        y += 22
        put(cut(g, "pictures-bar-5-foes", g["foes"]), xa, y)
        put(cut(g, "pictures-bar-5-foes", g["whole"], k, True), xb, y)
        y += max(fh, th) + PAD * 2
    for ln in fault_lines:
        d.text((PAD * 2, y), ln, font=fs, fill=INK)
        y += 20
    sheet = sheet.crop((0, 0, width, min(height, y + PAD)))
    os.makedirs(q.out_dir, exist_ok=True)
    out = os.path.join(q.out_dir, f"Dusk Knight - the row of status marks under a boss's bar, a stand-in of the bar, four windows, the widest view of the field, HELD - {sheet.size[0]}x{sheet.size[1]}.png")
    sheet.save(out, optimize=True)
    weight = os.path.getsize(out)
    if weight >= MOST:
        os.remove(out)
        sys.exit(f"bar row sheet: the sheet weighs {weight} bytes, {MOST} or more: not written")
    print(f"bar row sheet: {out} {sheet.size[0]}x{sheet.size[1]}, {weight} bytes")


main()
