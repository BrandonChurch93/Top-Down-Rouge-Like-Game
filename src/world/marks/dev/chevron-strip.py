"""The strip of a lane's travelling chevrons at every fifth step of its tell, moving and with Reduce Motion
(the lead's ruling of Dec 5, 2026, 4:02 PM MT on the third sheet: "A CLIP: YES, with the reduced-motion
build ...: (b) on the crossing and the Cut-ins two, the wide window, at the games speed ...; and for mine a
strip of each at every fifth step").

    python3 src/world/marks/dev/chevron-strip.py --dir out/work/marks/chevron-strip --land LA1 --window wide
        --lane stampede --look threes --series motion,reduced --scale 0.5 --title "..." --out <sheet.png>

Reads the stills of dev/chevron-still.mjs --strip and their FACTS.json: for each series (`motion`: the lane as
the game will draw it; `reduced`: the same lane with the row's Reduce Motion bit) one row a still, the first
tick on top. A crossing's row is the still TURNED about the lane's middle so that the lane lies level, cut to
a band about the lane and laid at `--scale` (turned and scaled pictures are resampled: they show WHERE the
chevrons stand, not their pixels; the pixels are the third sheet's). A Cut-in's row is the still's own pixels
about the lane, each pixel laid `--big` times.
Everything the sheet says of two rows is READ FROM THE STILLS (the lead's rule of Dec 3, 2026, 11:33 PM MT):
how many pixels of the band a row differs in from the row above it, and a reduced row from the moving row of
the same tick, in all and PLAINLY (by more than PLAIN of 255: under it lies the fill's slow climb through the
tell, which Reduce Motion does not stop); where two rows are plainly one picture the sheet says so in the row's
words. It writes no sheet where no row of the moving series differs plainly from the row above it, nor where the
reduced series is plainly the moving one row for row. `--colours N`: the sheet is laid in N colours (its
size). Every number is read from the pictures or the facts; none is a number of the game. PIL and numpy.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

PAPER = (244, 241, 234)
INK = (24, 22, 20)
SOFT = (96, 90, 84)
GUTTER = 14
MOST_BYTES = 2_900_000
# The band about a lane, across it, in L (a crossing's painted breadth and a margin; the sheet's own).
BAND_L = {"stampede": 2.1, "charge": 1.8}
# A Cut-in's box along its lane, in L.
BOX_L = 2.8
# Two stills' pixel is PLAINLY unlike where a channel differs by more than this of 255 (the sheet's own). Under
# it lies the fill's slow climb through the tell (numbers.ts, washFrom and washClimb: the data's
# `mark_fill_from_pct` on), which Reduce Motion does not stop: MEASURED on the crossing's stills, a level or two
# of 255 from one fifth tick to the next, over the whole footprint.
PLAIN = 8


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def font(size):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def wrap(pen, words, f, width):
    out, line = [], ""
    for word in words.split():
        t = (line + " " + word).strip()
        if pen.textlength(t, font=f) <= width or not line:
            line = t
        else:
            out.append(line)
            line = word
    if line:
        out.append(line)
    return out


def main(argv):
    d = arg(argv, "--dir")
    land = arg(argv, "--land", "LA1")
    window = arg(argv, "--window", "wide")
    lane = arg(argv, "--lane")
    look = arg(argv, "--look")
    series = arg(argv, "--series", "motion,reduced").split(",")
    scale = float(arg(argv, "--scale", "1"))
    big = int(arg(argv, "--big", "1"))
    cols = int(arg(argv, "--cols", "1"))
    colours = int(arg(argv, "--colours", "0"))
    title = arg(argv, "--title", "")
    out = arg(argv, "--out")
    facts = json.load(open(os.path.join(d, "FACTS.json")))
    mine = [s for s in facts["stills"] if s["land"] == land and s["window"] == window and s["lane"] == lane and s.get("strip") and s.get("look") == look]
    if not mine:
        sys.exit(f"chevron strip: no stills of {land} {window} {lane} {look} in {d}")
    root = arg(argv, "--root", ".")
    rows = {name: sorted([s for s in mine if bool(s.get("reduced")) == (name == "reduced")], key=lambda s: s["tick"]) for name in series}
    for name in series:
        if not rows[name]:
            sys.exit(f"chevron strip: no stills of the series {name}")
    first = mine[0]
    w, h, ppl, tell = first["width"], first["height"], first["pxPerL"], first["tellTicks"]
    mx, my = first["middle"]["x"], first["middle"]["y"]
    fx, fy = first["from"]["x"], first["from"]["y"]
    way = math.atan2(my - fy, mx - fx)
    ux, uy = math.cos(way), math.sin(way)
    half = BAND_L[lane] * ppl / 2

    def load(s):
        return Image.open(os.path.join(root, s["file"])).convert("RGB")

    if lane == "stampede":
        # How far along the lane, either way from its middle, the band lies whole inside the window.
        def reach(sign):
            t = 0
            while True:
                ok = all(0 <= mx + sign * (t + 1) * ux + q * half * -uy <= w - 1 and 0 <= my + sign * (t + 1) * uy + q * half * ux <= h - 1 for q in (-1, 1))
                if not ok:
                    return t
                t += 1
        back, fore = reach(-1), reach(1)

        def band(s):
            turned = load(s).rotate(math.degrees(way), resample=Image.BICUBIC, center=(mx, my))
            cut = turned.crop((int(mx - back), int(my - half), int(mx + fore), int(my + half)))
            return cut.resize((max(1, round(cut.width * scale)), max(1, round(cut.height * scale))), Image.LANCZOS) if scale != 1 else cut
        how = f"each row is its still turned by {math.degrees(way):.1f} degrees about the lane's middle so that the lane lies level, a band {BAND_L[lane]} L across the lane, at {scale * 100:.0f} percent (turned and scaled: resampled, it shows where the chevrons stand; their pixels are the third sheet's; black at a row's ends is outside the window)"
    else:
        bw, bh = round(BOX_L * ppl), round(BAND_L[lane] * ppl)
        x0 = int(min(max(0, mx - bw / 2), w - bw))
        y0 = int(min(max(0, my - bh / 2), h - bh))

        def band(s):
            cut = load(s).crop((x0, y0, x0 + bw, y0 + bh))
            return cut.resize((cut.width * big, cut.height * big), Image.NEAREST)
        how = f"each row is its still's own pixels, {BOX_L} L by {BAND_L[lane]} L about the lane's middle, every pixel laid {big} times"

    # What is read of two stills: the pixels of the WHOLE still that differ (the stills, not the rows laid).
    def unlike(a, b):
        pa, pb = np.asarray(load(a), dtype=np.int16), np.asarray(load(b), dtype=np.int16)
        d = np.abs(pa - pb).max(axis=2)
        return int((d > 0).sum()), int((d > PLAIN).sum())

    notes = []
    moved = 0
    says = {name: [] for name in series}
    moving = {s["tick"]: s for s in rows.get("motion", [])}
    for name in series:
        for k, s in enumerate(rows[name]):
            pc = 100 * s["tick"] / tell
            words = [f"tick {s['tick']} of {tell} (tell {pc:.0f}%)"]
            if k > 0:
                n, plain = unlike(rows[name][k - 1], s)
                if n == 0:
                    words.append("THE SAME PICTURE as the row above")
                elif plain == 0:
                    words.append(f"PLAINLY THE SAME PICTURE as the row above: no px differs by more than {PLAIN} of 255 ({n} px by less: the fill's slow climb)")
                else:
                    words.append(f"differs plainly from the row above in {plain} px ({n} px in all)")
                notes.append(f"{name}: tick {rows[name][k - 1]['tick']} and tick {s['tick']}: {n} px differ, {plain} plainly (by more than {PLAIN} of 255)")
                if name == "motion" and plain > 0:
                    moved += 1
            if name == "reduced" and s["tick"] in moving:
                n, plain = unlike(moving[s["tick"]], s)
                words.append(f"differs plainly from the moving lane at this tick in {plain} px" if plain else "plainly the same picture as the moving lane at this tick")
                notes.append(f"reduced against motion at tick {s['tick']}: {n} px differ, {plain} plainly")
            says[name].append(words)
    if "motion" in series and moved == 0:
        sys.exit("chevron strip: REFUSED: no row of the moving lane differs plainly from the row above it")
    if "reduced" in series and "motion" in series:
        if not any("differs plainly from the moving" in " ".join(wd) for wd in says["reduced"]):
            sys.exit("chevron strip: REFUSED: the reduced series is the moving one, row for row")

    small, head = font(13), font(17)
    pics = {name: [band(s) for s in rows[name]] for name in series}
    cw, ch = pics[series[0]][0].size
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    cell_w = cw
    # A row's words, folded to the row's width: one sentence in one column, a phrase a line in more.
    for name in series:
        says[name] = [wrap(probe, "; ".join(wd), small, cell_w) if cols == 1 else [line for phrase in wd for line in wrap(probe, phrase, small, cell_w)] for wd in says[name]]
    text_h = 16 * max(len(wd) for name in series for wd in says[name])
    blocks = []
    for name in series:
        n = len(pics[name])
        per = math.ceil(n / cols)
        blocks.append((name, per))
    sheet_w = GUTTER * 2 + cols * cell_w + (cols - 1) * GUTTER
    if colours:
        how += f"; the sheet is laid in {colours} colours, so that it is under 3 MB: read no single pixel's colour off it"
    title_lines = wrap(probe, title + " " + how[0].upper() + how[1:] + ".", head, sheet_w - GUTTER * 2)
    y = 10 + len(title_lines) * 22 + 8
    lay = []
    heads = {"motion": "MOVING (as the game will draw it)", "reduced": "REDUCE MOTION ON (the row's bit): the chevrons stand at the data's steps, tell 0, 50 and 90 of 100"}
    for name, per in blocks:
        lay.append(("head", heads[name], GUTTER, y))
        y += 24
        for k, im in enumerate(pics[name]):
            c, r = (k % cols, k // cols) if cols > 1 else (0, k)
            x = GUTTER + c * (cell_w + GUTTER)
            yy = y + r * (ch + text_h + 6)
            lay.append(("pic", (im, says[name][k]), x, yy))
        y += (per if cols == 1 else math.ceil(len(pics[name]) / cols)) * (ch + text_h + 6) + 10
    sheet = Image.new("RGB", (sheet_w, y + 6), PAPER)
    pen = ImageDraw.Draw(sheet)
    for q, line in enumerate(title_lines):
        pen.text((GUTTER, 10 + q * 22), line, fill=INK, font=head)
    for kind, what, x, yy in lay:
        if kind == "head":
            pen.text((x, yy), what, fill=INK, font=head)
        else:
            im, words = what
            sheet.paste(im, (x, yy))
            for q, line in enumerate(words):
                pen.text((x, yy + ch + 2 + q * 16), line, fill=INK if q == 0 or cols == 1 else SOFT, font=small)
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    name = out.replace("@W@", str(sheet.width)).replace("@H@", str(sheet.height))
    if colours:
        sheet = sheet.quantize(colors=colours, method=Image.MEDIANCUT, dither=Image.Dither.NONE)
    sheet.save(name, optimize=True)
    size = os.path.getsize(name)
    print(f"chevron strip: wrote {name}, {sheet.width} x {sheet.height}, {size} B")
    for line in notes:
        print("differ: " + line)
    if size >= MOST_BYTES:
        os.remove(name)
        sys.exit(f"chevron strip: not kept: {size} B is not under {MOST_BYTES} B")


if __name__ == "__main__":
    main(sys.argv[1:])
