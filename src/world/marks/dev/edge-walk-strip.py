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
# WITH --lay closing (the stills of dev/edge-still.mjs --closing N [--closing-from F]: one hound walking across
# the place where a closing wedge's two sides meet; [--from A] [--to B] the steps laid on the strip, the
# counts are of all the steps; [--zoom Z] each pixel Z by Z): WHAT JUMPS, the pixels in which what the listing
# lays changes by more than a tenth of the scale from a step to the next, and THE PLACE OF THE GREATEST JUMP
# with its strength a step (a pop is a place that goes from one strength to another in one step).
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
# What share of the scale a pixel of the listing changes by, from a step to the next, to be counted as a jump.
MUCH = 0.1
# A piece of so many pixels or fewer is a piece between two boxes and no stretch of the line (the measure's own).
BAR_AREA = 400
GAP = 6
EDGE = 18
# The word of each lay (dev/edge-lay.ts; the closing one: CLOSING_LAY).
WALK_WORD = (
    "HELD: the window does not move (the Screen shake handed as none). HAND-SET (dev/edge-lay.ts): the knight on the outline of a hound's live disk, "
    "three plain hounds walking across the outline at the data's walking speed, one cut of the Greatsword over them, its look held at one step of its own time."
)
CLOSING_WORD = (
    "HELD: the window does not move (the Screen shake handed as none). HAND-SET (dev/edge-lay.ts, CLOSING_LAY): a disk with a notch by the numbers of "
    "the Toll Returns' card, NOT the lord's own mark and no lord in it; the knight in the notch; one cut of the Greatsword over the place where the "
    "two grown sides meet (the join), its time held; one plain hound walking {way} at the data's walking speed."
)
# The hound's ways of the closing lay (dev/edge-lay.ts, CLOSING_WAYS), as FACTS.json names them; stills with no way are of the walk down.
WAYS = {
    "down": "down the notch across the join",
    "up": "up out of the mark onto the tip from under it, and on into the notch",
    "across": "from the left across the join itself, his box on it at the middle of the walk",
    "side": "from the left across the two sides above the join",
}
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


def steps_word(a):
    if a.first is not None and a.last is not None:
        return f"from {a.first} to {a.last}"
    if a.first is None and a.last is None:
        return "of the walk"
    return f"from {a.first} on" if a.first is not None else f"up to {a.last}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--window", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--word", default="")
    # --from N: the strip shows the steps from N on (every count is still of all the steps). --zoom Z: each
    # pixel of a cell is laid Z by Z, nothing smoothed, and the strip says so in place of TRUE SIZE.
    ap.add_argument("--from", dest="first", type=int, default=None)
    # --to N: the strip shows the steps up to N (every count is still of all the steps).
    ap.add_argument("--to", dest="last", type=int, default=None)
    ap.add_argument("--zoom", type=int, default=1)
    # Every so many steps a column, counted from the first step shown (the counts stay of all the steps).
    ap.add_argument("--every", type=int, default=1)
    # --lay closing: the stills are of dev/edge-still.mjs --closing N (the disk with a notch and one hound
    # walking across the place where its two sides meet): the strip's title and its word of the lay say so.
    ap.add_argument("--lay", default="walk", choices=["walk", "closing"])
    a = ap.parse_args()
    facts = json.load(open(a.dir + "/FACTS.json"))
    stills = [s for s in facts["stills"] if s["window"] == a.window and s.get("walk") is not None]
    # A strip is of ONE way of the hound (stills that name none are of the walk down).
    ways = sorted({s.get("way") or "down" for s in stills})
    if len(ways) != 1 or ways[0] not in WAYS:
        sys.exit(f"walk strip: the stills are of the ways {ways}: a strip is of one way, no strip is written")
    way = ways[0]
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
        laid, uncut_laid = [], []
        for t in steps:
            for show in (None, "off", "whole"):
                if (t, show) not in by:
                    sys.exit(f"walk strip: {name}: the step {t} has no still '{show}'")
            b, off, wh = cut(load(by[(t, None)])), cut(load(by[(t, "off")])), cut(load(by[(t, "whole")]))
            built.append(b)
            # What the edges' listing adds to the picture, as built and with no box (each a difference of two stills).
            laid.append(b - off)
            uncut_laid.append(wh - off)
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
        if a.lay == "closing":
            # WHAT JUMPS: the pixels in which what the listing lays changes by more than MUCH of the scale from
            # a step to the next, however the edge's outline stays. THE PLACE OF THE GREATEST JUMP, read from
            # the drawn pictures: the pixels that jump in the one step in which the most do. Its strength a
            # step: how far the picture as built stands there on the way from the picture with no edges'
            # listing to the picture with the lines uncut.
            moved = [np.abs(laid[i] - laid[i - 1]).max(axis=2) > MUCH * 255 for i in range(1, len(steps))]
            jump = [int(m.sum()) for m in moved]
            at = int(np.argmax(jump))
            place = moved[at]
            if not place.any():
                sys.exit(f"walk strip: {name}: nothing of the listing jumps from any step to the next: no place to measure, no strip is written")
            strength = []
            for i in range(len(steps)):
                whole = uncut_laid[i][place].astype(np.float64)
                span = float((whole * whole).sum())
                strength.append("none" if span == 0 else f"{float((laid[i][place] * whole).sum()) / span:.2f}")
            ys, xs = np.nonzero(place)
            measured.append(
                f"{name} floor, WHAT JUMPS: px in which what the listing lays changes by more than a tenth of the scale from a step to the next: {' '.join(map(str, jump))}. "
                f"THE PLACE OF THE GREATEST JUMP: the {int(place.sum())} px that jump from the step {steps[at]} to {steps[at + 1]} ({int(xs.max() - xs.min() + 1)} by {int(ys.max() - ys.min() + 1)} px about them). "
                f"Its strength a step, from the step {steps[0]} on, as the share of the way from the picture with no edges' listing to the picture with the lines uncut: {' '.join(strength)}.")
        rows.append((name, floor, px, steps, built, edge, by[(steps[0], None)]))
    f_title, f_text, f_small, f_head = font(22, True), font(15), font(12), font(15, True)
    # What is shown: the steps from --from on, each pixel --zoom by --zoom.
    big = lambda im: np.repeat(np.repeat(im, a.zoom, axis=0), a.zoom, axis=1)
    cell_w = max(r[4][0].shape[1] for r in rows) * a.zoom
    began = a.first if a.first is not None else min(t for r in rows for t in r[3])
    shown = lambda t: (a.first is None or t >= a.first) and (a.last is None or t <= a.last) and (t - began) % a.every == 0
    n_steps = max(len([t for t in r[3] if shown(t)]) for r in rows)
    width = EDGE * 2 + n_steps * cell_w + (n_steps - 1) * GAP
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    s0 = rows[0][6]
    notes = [
        f"{CLOSING_WORD.format(way=WAYS[way]) if a.lay == 'closing' else WALK_WORD} {WINDOWS.get(a.window, a.window)} {s0['width']}x{s0['height']}, {s0['pxPerL']:.1f} px to one L, {'TRUE SIZE' if a.zoom == 1 else f'AT {a.zoom}00 PERCENT (each pixel {a.zoom} by {a.zoom}, nothing smoothed)'}{'' if a.first is None and a.last is None and a.every == 1 else f', {"the steps" if a.every == 1 else f"every {a.every} steps"} {steps_word(a)} (the counts are of all the steps)'}. Drawn in {facts.get('drawing', 'UNKNOWN')}: the GPU is UNKNOWN.",
        "Each floor, two rows, a column a step of the game's clock: ABOVE the picture as built; UNDER it THE EDGE read from the drawn pictures (every pixel in which the picture differs from the same with the edges' listing not laid): black where it stood at the step before too, red where it came, blue where it went.",
        "MEASURED by this script before it wrote the strip (two steps that are one picture, or a step with no edge, stop it):",
    ] + measured + ([a.word] if a.word else [])
    wrapped = [wrap(probe, n, f_text, width - EDGE * 2) for n in notes]
    title = "Dusk Knight - a mark's edge lines as a crowd walks across the rim, step by step, HELD"
    if a.lay == "closing":
        title = f"Dusk Knight - a closing wedge's edge lines as a hound walks {WAYS[way].split(',')[0]}, step by step, HELD"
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
            if not shown(t):
                continue
            x = EDGE + sum(1 for u in steps[:i] if shown(u)) * (cell_w + GAP)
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
