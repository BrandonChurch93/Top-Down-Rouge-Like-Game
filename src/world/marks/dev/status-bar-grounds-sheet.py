# THE ROW UNDER A BOSS'S BAR ON THREE GROUNDS, on the STAND-IN of the bar, in the four judged windows at true
# size (MARKS 138; the painter's own next row, named to the lead Dec 7, 2026, 10:21 PM MT; no code of the
# mark is changed for it), from the stills of dev/status-still.mjs:
#   --floors LA1.1 --pictures --bar --bar-foes --view widest          (the grass: the stills of MARKS 137)
#   --floors LA5.1,LA2.1 --pictures --bar --bar-rows 0,5 --view widest (the pale and the dark ground)
#   python3 -B src/world/marks/dev/status-bar-grounds-sheet.py --grass <FACTS.json> --grounds <FACTS.json>
#       --out-dir <folder> [--faults <txt>]
# Of each window and each ground: the bar's region at true size with the row of five, by code (A) and from
# the pictures (B); the row enlarged where a chip is small. The game's own drawer drew every still; this
# script pastes no mark and no bar.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES, in every window and on every ground:
#   1 every still is HELD and of the floor it is named for; the fill's red is DRAWN in the box of the facts;
#   2 the still with the row differs from its still with the bar alone, EVERY pixel that differs lies in the
#     row's band under the bar and none on the bar;
#   3 the drawn row is five marks apart, a chip's size read back is the facts', the row's middle the bar's;
#   4 A differs from B;
#   5 the three grounds ARE three: under the row's band, in the stills with the bar alone, the pale ground
#     is lighter than the grass and the grass lighter than the dark, and the fill's own box is the same
#     picture on all three (the fill is drawn whole; the track beside it lets the ground through, as the
#     stand-in is made, and its light on each ground is said, not held).
# Else no sheet is written. The numbers here are the sheet's own.
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

# The sheet's own words and helpers, as dev/status-bar-sheet.py has them (that script runs when it is read,
# so nothing is read from it).
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = (20, 20, 24)
PAPER = (244, 242, 236)
PAD = 10
# The room of a pixel's blur about the row's band, in px; how near a box read back must stand to the facts', in px.
BLUR = 2.0
OFF = 1.0
MOST = 3_000_000
# A chip under so many px is shown enlarged too.
SMALL = 40
WINDOWS = {"wide": "computer", "ipad": "iPad", "phoneUpright": "upright phone", "phoneSideways": "sideways phone"}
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


# The three grounds, in the sheet's order: the floor's id, its name on the sheet.
GROUNDS = (("LA1.1", "the painted grass"), ("LA5.1", "the pale ground"), ("LA2.1", "the dark ground"))
# A cut at true size: so broad about the bar's middle, so far over the bar's top and under the row's foot.
CUT = {"broad": 350, "over": 8, "under": 14}
# A row of small chips is shown enlarged by so much, where so large a row fits its column.
LARGER = 3
# A pixel's light: the usual weights of red, green and blue.
LIGHT = (0.2126, 0.7152, 0.0722)


def stop(why):
    sys.exit(f"bar grounds sheet: {why}: no sheet is written")


def enlarged(w):
    """Whether a window's row of five is shown enlarged too: small chips, and the larger row within a column."""
    g = w["grounds"][0]
    return g["chip"] < SMALL and max((x["row5"][2] - x["row5"][0]) for x in w["grounds"]) * LARGER <= CUT["broad"]


def light(p):
    return float((p[:, :, 0] * LIGHT[0] + p[:, :, 1] * LIGHT[1] + p[:, :, 2] * LIGHT[2]).mean())


def window_of(by_floor, window):
    name = WINDOWS[window]
    shots = [f"{side}-bar-{n}" for side, _ in SIDES for n in (0, 5)]
    out = {"window": window, "name": name, "grounds": []}
    first_bar = None
    for floor, ground in GROUNDS:
        stills = {s["shot"]: s for s in by_floor[floor] if s["window"] == window and s.get("view") == "widest" and not s.get("barFoes")}
        if not set(shots) <= set(stills):
            stop(f"{name}, {ground}: the stills asked are not all there (--pictures --bar at the widest view, rows 0 and 5)")
        if not all(stills[k].get("held") is True and stills[k].get("floor") == floor for k in shots):
            stop(f"{name}, {ground}: a still is not HELD, or not of {floor}")
        f = stills["marks-bar-0"]
        bar, px, gap = f["bar"], f["pxPerL"], f["lay"]["gap"]
        if not bar:
            stop(f"{name}, {ground}: the page gave no stand-in of the bar")
        chip = f["chipSizeL"] * px
        pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in shots}
        H, W = pics["marks-bar-0"].shape[:2]
        b, fill = bar["bar"], bar["fill"]
        mid, bottom = b["x"] + b["w"] / 2, b["y"] + b["h"]
        top = bottom + chip * gap
        foot = top + chip
        half = (chip * (1 + gap) * 4 + chip) / 2

        def changed(a, c):
            return np.abs(a - c).max(axis=2) > 0

        drawn, boxes = {}, {}
        for side, _ in SIDES:
            p = pics[f"{side}-bar-0"]
            # 1: the fill's red, read back.
            red = (p[:, :, 0] == FILL[0]) & (p[:, :, 1] == FILL[1]) & (p[:, :, 2] == FILL[2])
            if not red.any():
                stop(f"{name}, {ground}: `{side}-bar-0`: no pixel of the fill's red is drawn")
            ys, xs = np.nonzero(red)
            read = (int(xs.min()), int(ys.min()), int(xs.max()) + 1 - int(xs.min()), int(ys.max()) + 1 - int(ys.min()))
            if max(abs(read[0] - fill["x"]), abs(read[1] - fill["y"]), abs(read[2] - fill["w"]), abs(read[3] - fill["h"])) > OFF:
                stop(f"{name}, {ground}: `{side}-bar-0`: the fill read back is {read}, the facts say {fill}")
            # 2: the row's band, and nothing else.
            d = changed(pics[f"{side}-bar-5"], p)
            if not d.any():
                stop(f"{name}, {ground}: `{side}-bar-5` is the still with the bar alone")
            ys, xs = np.nonzero(d)
            x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
            if x0 < mid - half - BLUR or x1 > mid + half + BLUR or y0 < top - BLUR or y1 > foot + BLUR:
                stop(f"{name}, {ground}: `{side}-bar-5`: pixels differ from the bar alone in x {x0} to {x1}, y {y0} to {y1}: outside the row's band")
            if y0 < bottom:
                stop(f"{name}, {ground}: `{side}-bar-5`: a pixel of the row lies on the bar")
            # 3: five marks apart, a chip's size, the row's middle.
            runs = runs_of(d.any(axis=0))
            if len(runs) != 5:
                stop(f"{name}, {ground}: `{side}-bar-5`: the drawn row is {len(runs)} runs of columns, not five marks apart")
            a1, a5 = (runs[0][0] + runs[0][1] + 1) / 2, (runs[4][0] + runs[4][1] + 1) / 2
            size = (a5 - a1) / 4 / (1 + gap)
            if abs(size - chip) > OFF:
                stop(f"{name}, {ground}: `{side}-bar-5`: a chip read back is {size:.1f} px, the facts say {chip:.1f}")
            if abs((a1 + a5) / 2 - mid) > OFF + chip * 0.1:
                stop(f"{name}, {ground}: `{side}-bar-5`: the row's middle read back is {(a1 + a5) / 2:.1f}, the bar's {mid:.1f}")
            drawn[side] = size
            boxes[side] = (x0, y0, x1, y1)
        # 4: A differs from B.
        x0, y0, x1, y1 = boxes["marks"]
        if not changed(pics["marks-bar-5"], pics["pictures-bar-5"])[y0:y1, x0:x1].any():
            stop(f"{name}, {ground}: the row of five is ONE PICTURE in A and in B")
        band = (slice(int(np.ceil(top)), int(np.floor(foot))), slice(int(np.ceil(mid - half)), int(np.floor(mid + half))))
        inner = (slice(int(np.ceil(fill["y"])) + 1, int(np.floor(fill["y"] + fill["h"])) - 1), slice(int(np.ceil(fill["x"])) + 1, int(np.floor(fill["x"] + fill["w"])) - 1))
        track = (inner[0], slice(int(np.ceil(fill["x"] + fill["w"])) + 1, int(np.floor(b["x"] + b["w"])) - 1))
        cx = int(max(0, min(mid - CUT["broad"] / 2, W - CUT["broad"])))
        cut = (cx, int(max(0, b["y"] - CUT["over"])), min(W, cx + CUT["broad"]), int(min(H, foot + CUT["under"])))
        row5 = (max(0, x0 - 6), max(0, int(bottom) - 4), min(W, x1 + 6), min(H, y1 + 6))
        g = {"floor": floor, "ground": ground, "pics": pics, "chip": chip, "drawn": drawn, "cut": cut, "row5": row5,
             "light": light(pics["marks-bar-0"][band]), "track": light(pics["marks-bar-0"][track]), "bar_px": pics["marks-bar-0"][inner], "pt": f["pxPerPt"], "W": W, "H": H}
        if first_bar is None:
            first_bar = g
        elif g["bar_px"].shape != first_bar["bar_px"].shape or np.abs(g["bar_px"] - first_bar["bar_px"]).max() > 0:
            # 5b: the fill is one picture on every ground.
            stop(f"{name}, {ground}: the fill's own box is not the picture it is on {first_bar['ground']}")
        out["grounds"].append(g)
    # 5a: the three grounds are three, by their light under the row.
    grass, pale, dark = (out["grounds"][i]["light"] for i in range(3))
    if not (pale > grass > dark):
        stop(f"{name}: under the row the light of the pale ground, the grass and the dark is {pale:.1f}, {grass:.1f}, {dark:.1f}: not pale over grass over dark")
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--grass", required=True)
    ap.add_argument("--grounds", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    a = ap.parse_args()
    by_floor = {}
    for path in (a.grass, a.grounds):
        for s in json.load(open(path, encoding="utf-8"))["stills"]:
            by_floor.setdefault(s["floor"], []).append(s)
    for floor, ground in GROUNDS:
        if floor not in by_floor:
            stop(f"no still of {floor} ({ground}) in the facts handed")
    wins = [window_of(by_floor, w) for w in WINDOWS]

    fb, fs, ft = font(13, True), font(12), font(16, True)
    col = CUT["broad"]
    broad = PAD * 2 + 3 * col + 2 * PAD
    head = [
        "THE ROW OF STATUS MARKS UNDER A BOSS'S BAR ON THREE GROUNDS: A STAND-IN OF THE BAR, FOUR WINDOWS, TRUE SIZE, HELD",
        "A STAND-IN: the bar is plain boxes at the pixels of the UI's own layout of a giant's bar; its look is the UI's and is not judged here. The body named the fight's and what it shows are WRITTEN BY HAND on the dev page: no boss, no fight of the rules.",
        "THE GROUNDS: " + GROUNDS[0][0] + " is the game's painted grass. " + GROUNDS[1][0] + " (pale) and " + GROUNDS[2][0] + " (dark) are NOT the game's painted floors: flat stand-in floors of the lands' tones. Each column is one ground; the upper cut is A (by code), the lower B (from the pictures). Nothing is made larger but where it says so.",
        "PROVED by this script from the drawn stills before it wrote, in every window on every ground: the still is HELD; the fill's red stands in the box of the facts; the row changes only its band under the bar and no pixel of the bar; the drawn row is five marks apart and a chip is the size of the facts; A differs from B; under the row the pale ground is lighter than the grass and the grass lighter than the dark; the fill's own box is one picture on all three. SAID, not held: the stand-in's track lets the ground through, so its tone moves with the ground (its light is under each window's name).",
        "DEV ALONE: nothing of the game draws a status mark. Software drawing; the GPU is not shown here.",
    ]
    lines = [(l, ft) for l in wrap(head[0], ft, broad - PAD * 2)] + [(l, fs) for h in head[1:] for l in wrap(h, fs, broad - PAD * 2)]
    for w in wins:
        g0 = w["grounds"][0]
        w["title"] = wrap(f"{w['name'].upper()}: a chip of {g0['chip']:.0f} px (read back from the drawn row, A: " + ", ".join(f"{g['drawn']['marks']:.1f}" for g in w["grounds"]) + " px on the three grounds); the light under the row: " + ", ".join(f"{g['light']:.0f}" for g in w["grounds"]) + " of 255; of the bar's track: " + ", ".join(f"{g['track']:.0f}" for g in w["grounds"]), fb, broad - PAD * 2)
    faults = []
    if a.faults:
        for para in open(a.faults, encoding="utf-8").read().strip().split("\n"):
            faults += wrap(para, fs, broad - PAD * 2) + [""]

    # The sheet's height.
    y = PAD + sum(22 if f is ft else 16 for _, f in lines) + PAD
    for w in wins:
        g0 = w["grounds"][0]
        ch = g0["cut"][3] - g0["cut"][1]
        y += 18 * len(w["title"]) + 2 + 16 + 2 * (ch + PAD)
        if enlarged(w):
            y += 16 + 2 * ((g0["row5"][3] - g0["row5"][1]) * LARGER + PAD)
        y += PAD
    y += (20 + len(faults) * 16 + PAD) if faults else 0
    sheet = Image.new("RGB", (broad, y), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for l, f in lines:
        d.text((PAD, y), l, font=f, fill=INK)
        y += 22 if f is ft else 16
    y += PAD
    said = []
    for w in wins:
        g0 = w["grounds"][0]
        for l in w["title"]:
            d.text((PAD, y), l, font=fb, fill=INK)
            y += 18
        y += 2
        for i, g in enumerate(w["grounds"]):
            d.text((PAD + i * (col + PAD), y), f"{g['ground']} ({g['floor']})", font=fs, fill=INK)
        y += 16
        ch = g0["cut"][3] - g0["cut"][1]
        for side, _ in SIDES:
            for i, g in enumerate(w["grounds"]):
                tile = Image.fromarray(g["pics"][f"{side}-bar-5"][g["cut"][1]:g["cut"][3], g["cut"][0]:g["cut"][2]].astype(np.uint8))
                sheet.paste(tile, (PAD + i * (col + PAD), y))
            y += ch + PAD
        if enlarged(w):
            d.text((PAD, y), f"the same rows made {LARGER} times larger (each pixel a square; the sheet's own, not the game's size): A over B", font=fs, fill=INK)
            y += 16
            for side, _ in SIDES:
                h5 = 0
                for i, g in enumerate(w["grounds"]):
                    r = g["row5"]
                    tile = Image.fromarray(g["pics"][f"{side}-bar-5"][r[1]:r[3], r[0]:r[2]].astype(np.uint8))
                    tile = tile.resize((tile.width * LARGER, tile.height * LARGER), Image.NEAREST)
                    sheet.paste(tile, (PAD + i * (col + PAD), y))
                    h5 = max(h5, tile.height)
                y += h5 + PAD
        y += PAD
        said.append(f"{w['name']} {g0['chip']:.0f} px, light " + " / ".join(f"{g['light']:.0f}" for g in w["grounds"]) + ", the track's " + " / ".join(f"{g['track']:.0f}" for g in w["grounds"]))
    if faults:
        d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb, fill=INK)
        y += 20
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - the row of status marks under a boss's bar on three grounds, a stand-in of the bar, four windows, the widest view of the field, HELD - {sheet.width}x{sheet.height}.png"
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    if size >= MOST:
        os.remove(out)
        stop(f"the sheet is {size} bytes, {MOST} or more")
    print("bar grounds sheet: PROVED by this script before it wrote, read back from the drawn pictures, in each of the four windows on each of the three grounds: every still HELD and of its floor; the fill's red in the box of the facts; the row changes only its band under the bar, no pixel of the bar; five marks apart, a chip the size of the facts; A differs from B; under the row the pale ground lighter than the grass, the grass lighter than the dark; the fill's own box one picture on all three.")
    print("bar grounds sheet: a chip, and the light under the row on the grass / the pale / the dark, of 255: " + "; ".join(said) + ".")
    print(f"bar grounds sheet: {out} {sheet.width}x{sheet.height}, {size} bytes")


if __name__ == "__main__":
    main()
