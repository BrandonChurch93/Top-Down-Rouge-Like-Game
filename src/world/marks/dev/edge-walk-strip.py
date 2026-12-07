# The strip of a crowd WALKING across a mark's rim, step by step of the game's clock, and its measure (the
# lead's order of Dec 7, 2026, 4:25 AM MT: "one strip of 12 steps of the clock of the game, true size,
# computer and upright phone, of a crowd WALKING across a rim, with the count of the pixels of the edge that
# change from one step to the next (the measure of rule 10 of 029), so I can see whether the short pieces of
# dark edge between two bodies flicker as the boxes move"), from the stills of dev/edge-still.mjs --walk N:
#   python3 -B src/world/marks/dev/edge-walk-strip.py --dir <stills> --window <name> --out "<path with WxH>" [--word "..."]
# HELD and HAND-SET (dev/edge-lay.ts): the window does not move, so a step lies on the next pixel for pixel;
# the hounds walk at the data's walking speed; the cut's look is held at one step of its own time.
#
# WHAT IS READ FROM THE DRAWN PICTURES, never from the state: THE EDGE of a step is every pixel in which the
# picture as built differs from the picture with the edges' listing not laid (`off`); THE EDGE UNCUT, the
# same of the picture with the listing laid less no box (`whole`). The boxes are the VIEW's own (FACTS.json).
# THE COUNT: an edge pixel CHANGES from a step to the next where one step has the edge on it and the other
# has not. The same is counted of the edge uncut: what the walking bodies alone do to a line that no box
# cuts (a line over a body differs from the body under it); the cut's own share is the first less the second.
# THE PIECES: the runs of edge pixels that hang together (eight neighbours), and how many of them are short.
# IT PROVES before it writes that no two steps next to each other are one picture, and that every step has
# an edge; else no strip is written.
# The numbers here are the strip's own and none is a number of the game.
import argparse
import json
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The strip's own: the margin about the walkers' boxes in L; a box lower than this many px is a health mark;
# a piece of this many px or fewer is SHORT; the gaps in px.
MARGIN_L = 0.3
BAR_PX = 20
SHORT_PX = 40
# A piece of so many pixels or fewer is a piece between two boxes and no stretch of the line (the measure's own).
BAR_AREA = 400
GAP = 6
EDGE = 18
INK = (20, 20, 24)
PAPER = (244, 242, 236)
STAYS = (20, 20, 24)
CAME = (214, 40, 40)
WENT = (40, 90, 214)
WINDOWS = {"wide": "computer", "phoneUpright": "upright phone"}


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(draw, text, f, width):
    out, line = [], ""
    for word in text.split(" "):
        t = (line + " " + word).strip()
        if draw.textlength(t, font=f) <= width:
            line = t
        else:
            if line:
                out.append(line)
            line = word
    if line:
        out.append(line)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--window", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--word", default="")
    # --from N: the strip shows the steps from N on (every count is still of all the steps). --zoom Z: each
    # pixel of a cell is laid Z by Z, nothing smoothed, and the strip says so in place of TRUE SIZE.
    ap.add_argument("--from", dest="first", type=int, default=0)
    ap.add_argument("--zoom", type=int, default=1)
    a = ap.parse_args()
    facts = json.load(open(a.dir + "/FACTS.json"))
    stills = [s for s in facts["stills"] if s["window"] == a.window and s.get("walk") is not None]
    names = []
    for s in stills:
        if s["name"] not in names:
            names.append(s["name"])
    if not names:
        sys.exit(f"walk strip: no still of a walk in the window {a.window}")
    load = lambda s: np.asarray(Image.open(a.dir + "/" + s["file"].split("/")[-1]).convert("RGB")).astype(np.int16)
    rows = []
    measured = []
    for name in names:
        mine = [s for s in stills if s["name"] == name]
        steps = sorted({s["walk"] for s in mine})
        by = {(s["walk"], s["show"]): s for s in mine}
        px = mine[0]["pxPerL"]
        # The walkers' boxes over every step: every box of the view's list under the knight's that is no health mark.
        x0 = y0 = 10 ** 9
        x1 = y1 = -1
        for t in steps:
            s = by[(t, None)]
            for b in s["cover"]:
                if b["y1"] - b["y0"] < BAR_PX or (b["y0"] + b["y1"]) / 2 < s["rider"]["y1"]:
                    continue
                x0, y0, x1, y1 = min(x0, b["x0"]), min(y0, b["y0"]), max(x1, b["x1"]), max(y1, b["y1"])
        if x1 < 0:
            sys.exit(f"walk strip: {name}: the view's list holds no walker's box under the knight")
        m = MARGIN_L * px
        box = (int(x0 - m), int(y0 - m), int(x1 + m) + 1, int(y1 + m) + 1)
        cut = lambda im: im[box[1]:box[3], box[0]:box[2]]
        built, edge, whole = [], [], []
        for t in steps:
            for show in (None, "off", "whole"):
                if (t, show) not in by:
                    sys.exit(f"walk strip: {name}: the step {t} has no still '{show}'")
            b, off, wh = cut(load(by[(t, None)])), cut(load(by[(t, "off")])), cut(load(by[(t, "whole")]))
            built.append(b)
            edge.append(np.any(b != off, axis=2))
            whole.append(np.any(wh != off, axis=2))
            if not edge[-1].any():
                sys.exit(f"walk strip: {name}, step {t}: the picture as built and the picture with no edges' listing are ONE picture here: no strip is written")
        for i in range(1, len(steps)):
            if not np.any(built[i] != built[i - 1]):
                sys.exit(f"walk strip: {name}: the steps {steps[i - 1]} and {steps[i]} are ONE picture, pixel for pixel: no strip is written")
        sizes = [int(e.sum()) for e in edge]
        changed = [int((edge[i] ^ edge[i - 1]).sum()) for i in range(1, len(steps))]
        uncut = [int((whole[i] ^ whole[i - 1]).sum()) for i in range(1, len(steps))]
        moved = [int(np.any(built[i] != built[i - 1], axis=2).sum()) for i in range(1, len(steps))]
        pieces, short, longest = [], [], []
        for e in edge:
            n, _, stats, _ = cv2.connectedComponentsWithStats(e.astype(np.uint8), connectivity=8)
            areas = [int(stats[k, cv2.CC_STAT_AREA]) for k in range(1, n)]
            pieces.append(len(areas))
            longest.append(max((int(round(float(np.hypot(stats[k, cv2.CC_STAT_WIDTH], stats[k, cv2.CC_STAT_HEIGHT])))) for k in range(1, n) if stats[k, cv2.CC_STAT_AREA] <= BAR_AREA), default=0))
            short.append(sum(1 for v in areas if v <= SHORT_PX))
        # THE FLICKER ITSELF: a pixel that is edge for ONE step alone (not the step before, not the step after),
        # and a pixel that is bare for one step alone between two steps of edge. A piece that slides has none.
        blink = [int((edge[i] & ~edge[i - 1] & ~edge[i + 1]).sum()) for i in range(1, len(steps) - 1)]
        gap = [int((~edge[i] & edge[i - 1] & edge[i + 1]).sum()) for i in range(1, len(steps) - 1)]
        floor = by[(steps[0], None)]["floor"]
        measured.append(
            f"{name} floor ({floor}): the edge holds {min(sizes)} to {max(sizes)} px a step in this cell of {box[2] - box[0]}x{box[3] - box[1]} px; "
            f"from a step to the next {min(changed)} to {max(changed)} of them change (each step: {' '.join(map(str, changed))}); "
            f"the edge uncut changes {min(uncut)} to {max(uncut)} (each: {' '.join(map(str, uncut))}); "
            f"the whole picture changes {min(moved)} to {max(moved)} px a step in the cell; "
            f"pieces a step: {' '.join(map(str, pieces))}, of them {SHORT_PX} px or fewer: {' '.join(map(str, short))}; "
            f"px that are edge for ONE step alone: {' '.join(map(str, blink))}; px bare for one step alone: {' '.join(map(str, gap))}; the longest piece of {BAR_AREA} px or fewer, corner to corner of its box, a step: {' '.join(map(str, longest))} px")
        rows.append((name, floor, px, steps, built, edge, by[(steps[0], None)]))
    f_title, f_text, f_small, f_head = font(22, True), font(15), font(12), font(15, True)
    # What is shown: the steps from --from on, each pixel --zoom by --zoom.
    big = lambda im: np.repeat(np.repeat(im, a.zoom, axis=0), a.zoom, axis=1)
    cell_w = max(r[4][0].shape[1] for r in rows) * a.zoom
    n_steps = max(len([t for t in r[3] if t >= a.first]) for r in rows)
    width = EDGE * 2 + n_steps * cell_w + (n_steps - 1) * GAP
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    s0 = rows[0][6]
    notes = [
        f"HELD: the window does not move (the Screen shake handed as none). HAND-SET (dev/edge-lay.ts): the knight on the outline of a hound's live disk, three plain hounds walking across the outline at the data's walking speed, one cut of the Greatsword over them, its look held at one step of its own time. {WINDOWS.get(a.window, a.window)} {s0['width']}x{s0['height']}, {s0['pxPerL']:.1f} px to one L, {'TRUE SIZE' if a.zoom == 1 else f'AT {a.zoom}00 PERCENT (each pixel {a.zoom} by {a.zoom}, nothing smoothed)'}{'' if a.first == 0 else f', the steps from {a.first} on (the counts are of all the steps)'}. Drawn in {facts.get('drawing', 'UNKNOWN')}: the GPU is UNKNOWN.",
        "Each floor, two rows, a column a step of the game's clock: ABOVE the picture as built; UNDER it THE EDGE read from the drawn pictures (every pixel in which the picture differs from the same with the edges' listing not laid): black where it stood at the step before too, red where it came, blue where it went.",
        "MEASURED by this script before it wrote the strip (two steps that are one picture, or a step with no edge, stop it):",
    ] + measured + ([a.word] if a.word else [])
    wrapped = [wrap(probe, n, f_text, width - EDGE * 2) for n in notes]
    title = "Dusk Knight - a mark's edge lines as a crowd walks across the rim, step by step, HELD"
    while probe.textlength(title, font=f_title) > width - EDGE * 2:
        f_title = font(f_title.size - 1, True)
    head_h = 46 + sum(len(w) * 20 + 6 for w in wrapped) + 8
    row_hs = [26 + 18 + r[4][0].shape[0] * a.zoom * 2 + GAP * 2 for r in rows]
    height = head_h + sum(row_hs) + EDGE
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((EDGE, 12), title, font=f_title, fill=INK)
    y = 46
    for w in wrapped:
        for line in w:
            d.text((EDGE, y), line, font=f_text, fill=INK)
            y += 20
        y += 6
    y = head_h
    for (name, floor, px, steps, built, edge, _), row_h in zip(rows, row_hs):
        d.text((EDGE, y), f"{name.upper()} FLOOR ({floor})", font=f_head, fill=INK)
        y += 26
        h = built[0].shape[0] * a.zoom
        for i, t in enumerate(steps):
            if t < a.first:
                continue
            x = EDGE + (i - sum(1 for u in steps if u < a.first)) * (cell_w + GAP)
            d.text((x, y), f"step {t}", font=f_small, fill=INK)
            sheet.paste(Image.fromarray(big(built[i].astype(np.uint8))), (x, y + 18))
            m = np.full(built[i].shape, 255, dtype=np.uint8)
            m[edge[i]] = STAYS
            if i > 0:
                m[edge[i] & ~edge[i - 1]] = CAME
                m[~edge[i] & edge[i - 1]] = WENT
            sheet.paste(Image.fromarray(big(m)), (x, y + 18 + h + GAP))
        y += row_h - 26
    out = a.out.replace("WxH", f"{width}x{height}")
    sheet.save(out, optimize=True)
    print(f"walk strip: {out} {width}x{height}")
    for m in measured:
        print("walk strip: MEASURED " + m)


main()
