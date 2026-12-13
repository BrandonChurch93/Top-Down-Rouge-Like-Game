#!/usr/bin/env python3
"""
The sheet of a mark shown as a preview (the keeper's rows O1476 with O1910), from the stills of
dev/preview-still.mjs: for one attack on one land, the four windows, each a row:

  the whole window shrunk (as the game draws a preview today; as the plan's dashes at half of the first
  beat's tell; the same with that tell all but run), then three places of the dashes' still at the game's
  own size and again at 300 percent, each pixel three times.

    python3 src/world/marks/dev/preview-sheet.py [--dir out/work/marks/preview]

A WORKING PICTURE and never a finished one: the marks are HAND-SET on the dev page (dev/preview-lay.ts), no
rule of the game laid them, and the dashes are the page's hand over the game's painter (dev/preview-hand.ts).
The places are reckoned from the lay's own figures, which the still-maker wrote into FACTS.json.
"""
import json
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own, no number of the game: a cell's side, the gap between cells, the edge, in pixels; how
# many times a pixel of the close crop is laid; the ground behind, the words, the boxes on the shrunk whole.
CELL = 432
GAP = 12
EDGE = 24
TIMES = 3
BACK = (24, 24, 28)
WORDS = (236, 236, 236)
FAINT = (170, 170, 176)
BOX = (255, 255, 255)
NAMES = {
    "cross": "S4 Cross Swoop: the second lane shown as a preview",
    "light": "R6 First Light: the later pair shown as a preview",
}
WHOLES = [("today-50", "TODAY: a preview as the mark at the first moment of its tell"), ("dashes-50", "THE PLAN'S DASHES, the first tell half run"), ("dashes-99", "THE PLAN'S DASHES, the first tell all but run")]


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def spots(which, lay, reach):
    """The three places, each a name, the middle of the crop at the game's size and of the close crop: in L from the lay's middle, along the first beat's way and across it."""
    g = lay["outsetL"]
    if which == "cross":
        half = lay["wideL"] / 2
        side = half + g
        return [
            ("an end of the preview, on the bare floor", (0.0, -(reach / 2 - 0.9)), (half + 0.1, -(reach / 2 + 0.1))),
            ("its side on the first lane's wash, not yet filled", (side, 0.0), (side, 0.0)),
            ("its side on the first lane's wash, filled", (-side, 0.0), (-side, 0.0)),
        ]
    r = math.sqrt(0.5)
    e = (r, -r)
    n = (r, r)
    at = lambda along, across: (e[0] * along + n[0] * across, e[1] * along + n[1] * across)
    return [
        ("the rim of the preview, on the bare floor", (0.0, -(reach + g - 0.5)), (0.0, -(reach + g - 0.2))),
        ("an outer corner, inside the first pair's wash", at(reach - 1.0, 0.0), at(reach + 0.05, 0.2)),
        ("the refuge, and an inner corner", (0.0, 0.0), at(lay["refugeL"] - 0.1, 0.15)),
    ]


def main(argv):
    d = arg(argv, "--dir", "out/work/marks/preview")
    facts = json.load(open(os.path.join(d, "FACTS.json")))
    lay = facts["lay"]
    stills = {(s["land"], s["window"], s["which"], s["shot"]): s for s in facts["stills"]}
    lands = sorted({s["land"] for s in facts["stills"]}, reverse=True)
    windows = []
    for s in facts["stills"]:
        if s["window"] not in windows:
            windows.append(s["window"])
    head = ImageFont.truetype(BOLD, 34)
    bold = ImageFont.truetype(BOLD, 22)
    small = ImageFont.truetype(FONT, 22)
    way = lay["turn"] * math.pi * 2
    u = (math.cos(way), math.sin(way))
    v = (-math.sin(way), math.cos(way))
    cols = len(WHOLES) + 6
    width = EDGE * 2 + cols * CELL + (cols - 1) * GAP
    top = 190
    row = CELL + 96
    made = []
    for which in ("cross", "light"):
        for land in lands:
            if (land, windows[0], which, "dashes-50") not in stills:
                continue
            notes = []
            sheet = Image.new("RGB", (width, top + row * len(windows) + 60 + 34 * (len(windows) + 3)), BACK)
            pen = ImageDraw.Draw(sheet)
            pen.text((EDGE, 18), "WORKING PICTURE, not a finished one. HAND-SET on the marks' dev page: no rule of the game laid these marks.", font=head, fill=WORDS)
            pen.text((EDGE, 66), f"{NAMES[which]}, on the floor of {land}. Dashes of {lay['dashL']:.2f} L with gaps of {lay['gapL']:.2f} L at the footprint grown by {lay['outsetL']:.2f} L, laid by the page's hand over the game's painter.", font=bold, fill=WORDS)
            for k, (_, words) in enumerate(WHOLES):
                pen.text((EDGE + k * (CELL + GAP), 112), "\n".join(wrap(words, small, CELL, pen)), font=small, fill=FAINT)
            pen.text((EDGE + 3 * (CELL + GAP), 112), "Three places of the second picture (its white boxes): each at the game's own size, then at 300 percent.", font=small, fill=FAINT)
            for j, name in enumerate(windows):
                y = top + j * row
                s = stills[(land, name, which, "dashes-50")]
                w, h, px = s["width"], s["height"], s["pxPerL"]
                short = min(w, h) / px
                g = lay["outsetL"]
                reach = (short - (lay["wideL"] / 2 + g + lay["edge"]) * 2) / math.cos(way) if which == "cross" else short / 2 - g - lay["edge"]
                mid = (w / 2, h / 2)
                place = lambda p: (mid[0] + (u[0] * p[0] + v[0] * p[1]) * px, mid[1] + (u[1] * p[0] + v[1] * p[1]) * px)
                box = lambda c, side: clamp(c, side, w, h)
                three = spots(which, lay, reach)
                shrink = min(CELL / w, CELL / h)
                pen.text((EDGE, y), f"{name}  {w} x {h}, {px:.1f} pixels to one L; the wholes shrunk to {shrink * 100:.0f} percent", font=bold, fill=WORDS)
                for k, (shot, _) in enumerate(WHOLES):
                    pic = Image.open(os.path.join(d, os.path.basename(stills[(land, name, which, shot)]["file"]))).convert("RGB")
                    little = pic.resize((max(1, round(w * shrink)), max(1, round(h * shrink))), Image.LANCZOS)
                    if shot == "dashes-50":
                        lp = ImageDraw.Draw(little)
                        for _, c100, _ in three:
                            b = box(place(c100), CELL)
                            lp.rectangle([b[0] * shrink, b[1] * shrink, b[2] * shrink - 1, b[3] * shrink - 1], outline=BOX, width=1)
                    sheet.paste(little, (EDGE + k * (CELL + GAP) + (CELL - little.width) // 2, y + 64 + (CELL - little.height) // 2))
                pic = Image.open(os.path.join(d, os.path.basename(s["file"]))).convert("RGB")
                for k, (words, c100, c300) in enumerate(three):
                    x = EDGE + (3 + k * 2) * (CELL + GAP)
                    pen.text((x, y + 32), words, font=small, fill=FAINT)
                    sheet.paste(pic.crop(box(place(c100), CELL)), (x, y + 64))
                    close = pic.crop(box(place(c300), CELL // TIMES))
                    sheet.paste(close.resize((close.width * TIMES, close.height * TIMES), Image.NEAREST), (x + CELL + GAP, y + 64))
                o = s["outline"]
                share = lay["dashL"] / (lay["dashL"] + lay["gapL"])
                runs = []
                for r in o["runs"]:
                    p = r["long"] / r["periods"]
                    one = f"{r['long']:.2f} L in {r['periods']} (dash {p * share:.3f}, gap {p * (1 - share):.3f})"
                    if one not in runs:
                        runs.append(one)
                notes.append(f"{name}: one outline {o['whole']:.2f} L round, {o['gaps']} dashes; from corner to corner {'; '.join(runs)}.")
            y = top + row * len(windows) + 20
            for line in notes:
                pen.text((EDGE, y), line, font=small, fill=WORDS)
                y += 34
            pen.text((EDGE, y + 8), "NOT on this sheet: the hollow ticks of a preview, a wall's cut of the dashes, the 0.15 s of turning live, Reduce Motion, bodies over the marks. The first beat's marks are the game's own painter.", font=small, fill=FAINT)
            pen.text((EDGE, y + 42), f"Browser {facts['browser']}, drawn in {facts['drawing']}. The later mark's own tell (no preview then) and the first moment are stills of the same folder: later-50, dashes-00, today-00.", font=small, fill=FAINT)
            out = os.path.join(d, f"SHEET-{which}-{land}.png")
            sheet.save(out)
            made.append(out)
            print(f"preview sheet: {out} {sheet.width}x{sheet.height}")
    return 0 if made else 1


def clamp(c, side, w, h):
    x = min(max(round(c[0] - side / 2), 0), w - side)
    y = min(max(round(c[1] - side / 2), 0), h - side)
    return (x, y, x + side, y + side)


def wrap(words, f, width, pen):
    lines, line = [], ""
    for word in words.split(" "):
        t = (line + " " + word).strip()
        if pen.textlength(t, font=f) > width and line:
            lines.append(line)
            line = word
        else:
            line = t
    return lines + [line]


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
