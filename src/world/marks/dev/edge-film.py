# The film of one hound walking by the edge lines of a closing wedge, AS BUILT beside THE CURE (the lead's
# order of Dec 7, 2026, 11:01 AM MT: "ONE film, as built beside the cure, the walk in and the walk out and one
# body passing BESIDE a rim without touching it, computer and upright phone, true speed and a quarter"; of
# 11:53 AM: "the two cases you worked by hand ... shown in the film or as stills"), from the stills of
# dev/edge-still.mjs --closing N --closing-from F --closing-way W --closing-shows built, run on two trees:
#   python3 -B src/world/marks/dev/edge-film.py --before <dir> --after <dir> --before-word "..." --after-word "..."
#       --film <path.mp4> --sheets "<folder>" [--ways down,beside,square,under]
# <dir>/<way>/ holds the stills of a way and their FACTS.json. The film is NOT a proof of the repo (no film is
# committed); with --sheets one sheet a way is written beside it, chosen steps at true size.
# HELD and HAND-SET (dev/edge-lay.ts): the window does not move, the cut's look is held at one step of its
# own time, the hound walks at the data's walking speed, one still a step of the game's clock; so the film
# at true speed shows as many pictures a second as the clock has steps (src/data/settings.json,
# sim_step_hz), and at a quarter each picture stands four times as long.
# IT PROVES before it writes: of every way and window, that no two steps next to each other are one picture
# in either tree, and that the two trees differ in at least one step (and it says in how many); else nothing
# is written. Read from the DRAWN pictures alone.
# The numbers here are the film's own and none is a number of the game.
import argparse
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
# The film's own: its picture; a cell's crop of a still in px (true size) and how many times each px is
# laid; the gaps; how many pictures the first step stands before a run, and between runs; how many times
# the true speed is run; how many pictures a step stands at a quarter.
FILM = (1920, 1080)
CROP = (320, 225)
ZOOM = 2
PAD = 10
HEAD = 64
HOLD = 45
REST = 20
TRUE_RUNS = 3
QUARTER = 4
# A sheet: at most so many rows; two trees that differ by no more px of a crop than this differ along a
# line's side alone (single pixels where a line is laid in other pieces).
ROWS = 12
SIDE_PX = 60
BACK = (18, 18, 22)
INK = (235, 235, 235)
DIM = (160, 160, 170)
WINDOWS = [("wide", "computer"), ("phoneUpright", "upright phone")]
# Each way: its words, and where the crop looks, in L from the place (right, down).
WAYS = {
    "down": ("THE WALK IN AND THE WALK OUT", "one hound down the notch onto the join of the two sides and on out under it", (0.0, 0.0)),
    "beside": ("BESIDE A RIM, NOT TOUCHING IT", "one hound down the screen beside the upright side of the notch, inside the mark, his box clear of the line all the way (FACTS.json, `cover`)", (0.0, -0.35)),
    "square": ("SQUARE ON (worked by hand, case 1)", "one hound from the left across the upright side: the flat sides of his box meet the line and leave it square on", (0.0, -0.35)),
    "under": ("CORNER TO SIDE (worked by hand, case 2)", "one hound from the left under the join, inside the mark, his box under the join's place and clear of it (his head, drawn above his box, is not): the nearest place of his box to the join passes from a corner to its top side and on to the other corner", (0.0, 0.2)),
}


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        trial = (line + " " + word).strip()
        if draw.textlength(trial, font=f) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def hz():
    with open(os.path.join(ROOT, "src", "data", "settings.json")) as f:
        return int(json.load(f)["sim_step_hz"]["value"])


def stills(folder, way, window):
    """The stills of a way and window as built, by step: (step, path, px to one L, width, height)."""
    with open(os.path.join(folder, way, "FACTS.json")) as f:
        facts = json.load(f)
    out = []
    for s in facts["stills"]:
        if s["window"] != window or s["show"] is not None or s["way"] != way:
            continue
        out.append((s["walk"], os.path.join(ROOT, s["file"]), s["pxPerL"], s["width"], s["height"]))
    out.sort()
    return out, facts["drawing"]


def crops(rows, look):
    """The crop of every still of a list about the place (the middle of the window) and `look` L off it."""
    out = []
    for _, path, px, w, h in rows:
        cx = w / 2 + look[0] * px
        cy = h / 2 + look[1] * px
        x0 = int(round(cx - CROP[0] / 2))
        y0 = int(round(cy - CROP[1] / 2))
        with Image.open(path) as im:
            out.append(np.asarray(im.convert("RGB").crop((x0, y0, x0 + CROP[0], y0 + CROP[1]))).copy())
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", required=True)
    ap.add_argument("--after", required=True)
    ap.add_argument("--before-word", required=True)
    ap.add_argument("--after-word", required=True)
    ap.add_argument("--film", required=True)
    ap.add_argument("--sheets")
    ap.add_argument("--ways", default="down,beside,square,under")
    a = ap.parse_args()
    ways = a.ways.split(",")
    rate = hz()
    cell = (CROP[0] * ZOOM, CROP[1] * ZOOM)
    grid_w = 2 * cell[0] + 3 * PAD
    grid_h = 2 * (cell[1] + 30) + PAD
    if grid_w + 300 > FILM[0] or HEAD + grid_h > FILM[1]:
        sys.exit("edge film: the cells do not fit the film's picture")

    # Read, crop and PROVE.
    cut = {}
    steps = {}
    words = []
    drawings = set()
    for way in ways:
        for window, _ in WINDOWS:
            rows_b, d0 = stills(a.before, way, window)
            rows_a, d1 = stills(a.after, way, window)
            drawings.update([d0, d1])
            if not rows_b or [r[0] for r in rows_b] != [r[0] for r in rows_a]:
                sys.exit(f"edge film: {way} {window}: the two trees do not hold the same steps")
            b = crops(rows_b, WAYS[way][2])
            c = crops(rows_a, WAYS[way][2])
            for name, got in (("as built", b), ("the cure", c)):
                same = [rows_b[i][0] for i in range(len(got) - 1) if np.array_equal(got[i], got[i + 1])]
                if same:
                    sys.exit(f"edge film: {way} {window} {name}: the steps {same} are one picture with the next: nothing written")
            differ = [int(np.any(b[i] != c[i], axis=2).sum()) for i in range(len(b))]
            moved = sum(1 for d in differ if d > 0)
            if moved == 0:
                sys.exit(f"edge film: {way} {window}: as built and the cure are one picture in every step: nothing written")
            words.append(f"{way} {window}: {len(b)} steps ({rows_b[0][0]} to {rows_b[-1][0]}); as built and the cure differ in {moved} of them, by at most {max(differ)} px of the crop; no two steps next to each other are one picture in either")
            cut[(way, window)] = (b, c)
            steps[way] = [r[0] for r in rows_b]
    for w in words:
        print("edge film: PROVED: " + w)

    f_head = font(26, True)
    f_word = font(19)
    f_small = font(16)
    f_big = font(34, True)
    side_x = grid_w + PAD
    side_w = FILM[0] - side_x - 2 * PAD

    def frame(way, i, speed):
        im = Image.new("RGB", FILM, BACK)
        d = ImageDraw.Draw(im)
        d.text((PAD, 14), "Dusk Knight, the edge lines of a danger mark beside a body: AS BUILT and THE CURE", font=f_head, fill=INK)
        for r, (window, name) in enumerate(WINDOWS):
            b, c = cut[(way, window)]
            y = HEAD + r * (cell[1] + 30 + PAD)
            for k, (got, word) in enumerate(((b, a.before_word), (c, a.after_word))):
                x = PAD + k * (cell[0] + PAD)
                d.text((x, y), f"{word}, {name}, each pixel {ZOOM} by {ZOOM}", font=f_small, fill=INK if k else DIM)
                im.paste(Image.fromarray(got[i]).resize(cell, Image.NEAREST), (x, y + 26))
        y = HEAD
        for line in wrap(d, WAYS[way][0], f_head, side_w):
            d.text((side_x, y), line, font=f_head, fill=INK)
            y += 34
        y += 10
        for line in wrap(d, WAYS[way][1], f_word, side_w):
            d.text((side_x, y), line, font=f_word, fill=INK)
            y += 26
        y += 24
        for line in wrap(d, speed, f_big, side_w):
            d.text((side_x, y), line, font=f_big, fill=(255, 210, 120))
            y += 44
        y += 10
        d.text((side_x, y), f"step {steps[way][i]} of the game's clock ({rate} a second)", font=f_word, fill=INK)
        y += 50
        for line in wrap(d, "HELD: the window does not move and the cut's look stands at one step of its own time. HAND-SET, every part (dev/edge-lay.ts): a disk with a notch laid live as a plain danger mark, the knight in the notch, one cut of the Greatsword over the place (the edge lines show over a weapon's look alone), one plain hound at the data's walking speed. Not the game itself. Drawn in " + ", ".join(sorted(drawings)) + ".", f_small, side_w):
            d.text((side_x, y), line, font=f_small, fill=DIM)
            y += 22
        y += 16
        for line in wrap(d, "Left: the tree before the cure. Right: the cure. Look at the dark and the pale line near the hound: how they go as he comes, and how they come back as he leaves.", f_small, side_w):
            d.text((side_x, y), line, font=f_small, fill=INK)
            y += 22
        return np.asarray(im)

    os.makedirs(os.path.dirname(os.path.abspath(a.film)), exist_ok=True)
    enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{FILM[0]}x{FILM[1]}", "-r", str(rate), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-pix_fmt", "yuv420p", "-movflags", "+faststart", a.film], stdin=subprocess.PIPE)
    shown = 0

    def put(pic, times=1):
        nonlocal shown
        raw = pic.tobytes()
        for _ in range(times):
            enc.stdin.write(raw)
            shown += 1

    for way in ways:
        n = len(steps[way])
        true = [frame(way, i, "TRUE SPEED") for i in range(n)]
        for _ in range(TRUE_RUNS):
            put(true[0], HOLD)
            for pic in true:
                put(pic)
            put(true[-1], REST)
        del true
        first = frame(way, 0, "A QUARTER OF TRUE SPEED")
        put(first, HOLD)
        for i in range(n):
            put(frame(way, i, "A QUARTER OF TRUE SPEED"), QUARTER)
        put(frame(way, n - 1, "A QUARTER OF TRUE SPEED"), REST)
    enc.stdin.close()
    if enc.wait() != 0:
        sys.exit("edge film: the film was not written")
    print(f"edge film: {a.film}: {FILM[0]}x{FILM[1]}, {shown} pictures at {rate} a second ({shown / rate:.1f} s), {os.path.getsize(a.film)} bytes")

    if a.sheets:
        os.makedirs(a.sheets, exist_ok=True)
        f_cap = font(15)
        f_title = font(22, True)
        for way in ways:
            n = len(steps[way])
            # The stretch of the walk in which the two trees differ by more than single pixels of a line's side
            # on the computer, a step before and after; of it as many evenly spaced steps as the sheet has rows.
            b, c = cut[(way, "wide")]
            differ = [int(np.any(b[i] != c[i], axis=2).sum()) for i in range(n)]
            on = [i for i in range(n) if differ[i] > SIDE_PX] or list(range(n))
            lo, hi = max(0, on[0] - 1), min(n - 1, on[-1] + 1)
            every = max(1, -(-(hi - lo + 1) // ROWS))
            chosen = list(range(lo, hi + 1, every))
            cols = [(w, k) for w, _ in WINDOWS for k in (0, 1)]
            gutter = 78
            width = gutter + 4 * CROP[0] + 5 * PAD
            im = Image.new("RGB", (width, 100), BACK)
            d = ImageDraw.Draw(im)
            said = wrap(d, WAYS[way][1] + ". TRUE SIZE, a pixel of the still a pixel of the sheet. Every " + ("step" if every == 1 else f"{every} steps") + f" of the game's clock from step {steps[way][chosen[0]]} to {steps[way][chosen[-1]]} (the stretch in which the two trees differ on the computer by more than {SIDE_PX} px of the crop, and a step before and after; beyond it they differ by single pixels along a line's side alone). HELD and HAND-SET (dev/edge-lay.ts): the window does not move, the cut's look stands at one step of its own time. Not the game itself. Drawn in " + ", ".join(sorted(drawings)) + ".", f_cap, width - 2 * PAD)
            head = 46 + 19 * len(said) + 30
            height = head + len(chosen) * (CROP[1] + PAD) + PAD
            im = Image.new("RGB", (width, height), BACK)
            d = ImageDraw.Draw(im)
            d.text((PAD, 10), f"Dusk Knight, marks 115: {WAYS[way][0]}, HELD", font=f_title, fill=INK)
            y = 42
            for line in said:
                d.text((PAD, y), line, font=f_cap, fill=DIM)
                y += 19
            for k, (window, tree) in enumerate(cols):
                x = gutter + PAD + k * (CROP[0] + PAD)
                d.text((x, head - 24), f"{(a.before_word, a.after_word)[tree]}, {dict(WINDOWS)[window]}", font=f_cap, fill=INK if tree else DIM)
            for r, i in enumerate(chosen):
                yy = head + r * (CROP[1] + PAD)
                d.text((PAD, yy + CROP[1] // 2 - 10), f"step {steps[way][i]}", font=f_cap, fill=INK)
                for k, (window, tree) in enumerate(cols):
                    x = gutter + PAD + k * (CROP[0] + PAD)
                    im.paste(Image.fromarray(cut[(way, window)][tree][i]), (x, yy))
            path = os.path.join(a.sheets, f"Dusk Knight - marks 115 {way} as built and the cure, HELD - {width}x{height}.png")
            im.save(path, optimize=True)
            print(f"edge film: {path}: {os.path.getsize(path)} bytes")


main()
