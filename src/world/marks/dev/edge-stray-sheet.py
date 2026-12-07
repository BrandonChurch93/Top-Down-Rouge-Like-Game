# The sheet of THE SINGLE PIXELS ALONG A CUT SIDE, before a cure beside after it, and their count (the lead's
# word of Dec 7, 2026, 3:05 PM MT: "mail it when it has a sheet at true size of before and after on both
# windows, with your count"), from two folders of stills of dev/edge-still.mjs --closing N --closing-way W
# made on two trees of the painter with the same words:
#   python3 -B src/world/marks/dev/edge-stray-sheet.py --before <stills> --after <stills> --window <name>
#       --shown "<steps>" --out "<path with WxH>" [--before-word "..."] [--after-word "..."] [--zoom Z]
# HELD and HAND-SET as the strip's stills are (dev/edge-walk-strip.py, dev/edge-lay.ts, CLOSING_LAY).
#
# WHAT IS READ FROM THE DRAWN PICTURES, never from the state. A STRAY PIXEL of a step: a pixel in which the
# picture as built differs from the picture with the edges' listing not laid (`off`) while the picture with
# the lines laid uncut (`whole`) does not differ from `off` there: the listing less the boxes paints it and
# the listing of the whole lines changes nothing in it (no weapon's look lies over the line there: the
# ground's own line shows). THE COUNT: the stray pixels of every step; those NEW against the step before;
# those that differ from `off` by more than a quarter of the scale.
# THE PRICE of the later folder: the pixels in which its picture as built differs from the earlier one's and
# that were no stray pixel there; how many of them lie where the whole lines' listing shows (a weapon's look
# over the line), how many are the picture with the listing not laid (that look shows where the line was),
# and how many moved by more than a quarter of the scale.
# IT PROVES before it writes: that the two folders are stills of ONE scene (every `off` and every `whole`
# picture of the one is the other's, pixel for pixel: the trees differ in the listing less the boxes alone);
# that at every step shown the picture as built differs between the two; that the two counts differ. Else
# no sheet is written.
# The numbers here are the sheet's own and none is a number of the game.
import argparse
import json
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own: the margin about the edge in px; the gaps in px; what share of the scale is STRONG; the
# half side in px of the mark about a stray pixel on the map.
MARGIN = 14
GAP = 8
EDGE = 18
STRONG = 0.25
RING = 4
INK = (20, 20, 24)
PAPER = (244, 242, 236)
MARK = (214, 40, 40)
FAINT = (205, 203, 197)
PAID = (40, 90, 214)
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


def read(folder, window):
    """The stills of a folder in a window, by step: (built, off, whole) as arrays, and the facts."""
    facts = json.load(open(f"{folder}/FACTS.json"))
    by = {}
    for s in facts["stills"]:
        if s["window"] != window or s.get("walk") is None:
            continue
        by.setdefault(int(s["walk"]), {})[s.get("show") or "built"] = s
    steps = sorted(by)
    if not steps:
        sys.exit(f"stray sheet: {folder} holds no walking still of the window {window}")
    for t in steps:
        if set(by[t]) != {"built", "off", "whole"}:
            sys.exit(f"stray sheet: {folder}: the step {t} is not laid three ways (built, off, whole)")
    load = lambda s: np.asarray(Image.open(s["file"]).convert("RGB")).astype(np.int16)
    return steps, {t: {k: load(v) for k, v in by[t].items()} for t in steps}, facts, by[steps[0]]["built"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", required=True)
    ap.add_argument("--after", required=True)
    ap.add_argument("--window", required=True)
    ap.add_argument("--shown", required=True, help="the steps laid on the sheet, with commas")
    ap.add_argument("--out", required=True)
    ap.add_argument("--before-word", default="BEFORE")
    ap.add_argument("--after-word", default="AFTER")
    ap.add_argument("--zoom", type=int, default=1)
    a = ap.parse_args()
    shown = [int(t) for t in a.shown.split(",")]
    steps, before, facts, first = read(a.before, a.window)
    steps2, after, facts2, _ = read(a.after, a.window)
    if steps != steps2:
        sys.exit("stray sheet: the two folders do not hold the same steps: no sheet is written")
    # PROOF 1: one scene. The listing not laid, and the lines uncut, are the same picture in both folders.
    for t in steps:
        for show in ("off", "whole"):
            if before[t][show].shape != after[t][show].shape or np.any(before[t][show] != after[t][show]):
                sys.exit(f"stray sheet: the step {t}: the picture `{show}` of the two folders is not one picture: they are not stills of one scene, no sheet is written")
    def strays(pics):
        maps, strong = {}, {}
        for t in steps:
            off = pics[t]["off"]
            d = np.abs(pics[t]["built"] - off).max(axis=2)
            m = (d > 0) & (np.abs(pics[t]["whole"] - off).max(axis=2) == 0)
            maps[t] = m
            strong[t] = int((m & (d > STRONG * 255)).sum())
        each = [int(maps[t].sum()) for t in steps]
        new = [int((maps[t] & ~maps[steps[i - 1]]).sum()) for i, t in enumerate(steps) if i > 0]
        return maps, each, new, [strong[t] for t in steps]
    m0, each0, new0, strong0 = strays(before)
    m1, each1, new1, strong1 = strays(after)
    # PROOF 2: at every step shown the picture as built differs between the two folders.
    differ = {}
    for t in shown:
        if t not in before:
            sys.exit(f"stray sheet: the step {t} is in no folder")
        differ[t] = int((np.abs(before[t]["built"] - after[t]["built"]).max(axis=2) > 0).sum())
        if differ[t] == 0:
            sys.exit(f"stray sheet: the step {t}: the picture as built is one picture in both folders: no sheet is written")
    # THE PRICE: what the later folder changes beside the stray pixels.
    price, paid, under, bared, dear = {}, [], 0, 0, 0
    for t in steps:
        d = np.abs(before[t]["built"] - after[t]["built"]).max(axis=2)
        m = (d > 0) & ~m0[t]
        price[t] = m
        paid.append(int(m.sum()))
        under += int((m & (np.abs(before[t]["whole"] - before[t]["off"]).max(axis=2) > 0)).sum())
        bared += int((m & (np.abs(after[t]["built"] - after[t]["off"]).max(axis=2) == 0)).sum())
        dear += int((m & (d > STRONG * 255)).sum())
    # PROOF 3: the counts differ.
    if each0 == each1:
        sys.exit("stray sheet: the two folders hold the same count at every step: no sheet is written")
    # The cell: about every pixel of the edge of any step in either folder, the same for all.
    reach = np.zeros(before[steps[0]]["built"].shape[:2], dtype=bool)
    for pics in (before, after):
        for t in steps:
            reach |= np.abs(pics[t]["built"] - pics[t]["off"]).max(axis=2) > 0
    ys, xs = np.nonzero(reach)
    h, w = reach.shape
    x0, y0, x1, y1 = max(0, xs.min() - MARGIN), max(0, ys.min() - MARGIN), min(w, xs.max() + 1 + MARGIN), min(h, ys.max() + 1 + MARGIN)
    cw, ch = (x1 - x0) * a.zoom, (y1 - y0) * a.zoom
    big = lambda im: np.repeat(np.repeat(im, a.zoom, axis=0), a.zoom, axis=1)
    def picture(pics, t):
        return Image.fromarray(big(pics[t]["built"][y0:y1, x0:x1].astype(np.uint8)))
    def chart(pics, maps, t):
        # The edge faint (where the listing shows at all), the stray pixels red, each in a red square so a single pixel is found.
        edge = (np.abs(pics[t]["built"] - pics[t]["off"]).max(axis=2) > 0)[y0:y1, x0:x1]
        m = maps[t][y0:y1, x0:x1]
        im = np.full(edge.shape + (3,), 255, dtype=np.uint8)
        im[edge] = FAINT
        if maps is m1:
            im[price[t][y0:y1, x0:x1]] = PAID
        im[m] = MARK
        out = Image.fromarray(big(im))
        d = ImageDraw.Draw(out)
        for y, x in zip(*np.nonzero(m)):
            d.rectangle(((x - RING) * a.zoom, (y - RING) * a.zoom, (x + RING + 1) * a.zoom - 1, (y + RING + 1) * a.zoom - 1), outline=MARK)
        return out
    f_title, f_text, f_small, f_head = font(22, True), font(15), font(12), font(15, True)
    width = EDGE * 2 + cw * 4 + GAP * 3
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    way = first.get("way") or "down"
    line = lambda name, each, new, strong: (
        f"{name}: {sum(each)} stray pixels over the {len(steps)} steps ({min(each)} to {max(each)} a step; each: {' '.join(map(str, each))}); "
        f"NEW against the step before: {sum(new)} over {len(new)} steps (most {max(new)}); differing by more than a quarter of the scale: {sum(strong)}.")
    notes = [
        f"HELD: the window does not move. HAND-SET (dev/edge-lay.ts, CLOSING_LAY): a disk with a notch, the knight in the notch, one cut of the Greatsword held at one step of its own time, one plain hound walking the way `{way}`. "
        f"{WINDOWS.get(a.window, a.window)} {first['width']}x{first['height']}, {first['pxPerL']:.1f} px to one L, {'TRUE SIZE' if a.zoom == 1 else f'AT {a.zoom}00 PERCENT (each pixel {a.zoom} by {a.zoom}, nothing smoothed)'}. Drawn in {facts.get('drawing', 'UNKNOWN')}: the GPU is UNKNOWN.",
        "A row a step. From the left: the picture BEFORE; its map; the picture AFTER; its map. A map: grey, every pixel the edges' listing changes; RED in a red square, each STRAY pixel: the listing less the boxes paints it, and the listing of the whole lines changes nothing there (no weapon's look lies over the line: the ground's own line shows).",
        "MEASURED by this script before it wrote the sheet (it stops if the two folders are not one scene, if a step shown is one picture in both, or if the counts are the same):",
        f"ONE SCENE: the picture with the listing not laid and the picture with the lines uncut are the same in both folders at all {len(steps)} steps, pixel for pixel. THE STEPS SHOWN DIFFER as built between the two: " + ", ".join(f"step {t}: {differ[t]} px" for t in shown) + ".",
        line(a.before_word, each0, new0, strong0),
        line(a.after_word, each1, new1, strong1),
        f"THE PRICE (BLUE on the map AFTER, a pixel each, no square): {sum(paid)} pixels over the {len(steps)} steps ({min(paid)} to {max(paid)} a step) in which the picture AFTER differs from the picture BEFORE and that were no stray pixel; "
        f"{under} of them lie where the whole lines' listing shows (a weapon's look over the line); in {bared} of them the picture AFTER is the picture with the listing not laid (that look shows where the line stood); {dear} moved by more than a quarter of the scale.",
    ]
    wrapped = [wrap(probe, n, f_text, width - EDGE * 2) for n in notes]
    title = f"Dusk Knight - the single pixels along a cut side of a mark's edge lines, before and after, {WINDOWS.get(a.window, a.window)}, HELD"
    while probe.textlength(title, font=f_title) > width - EDGE * 2:
        f_title = font(f_title.size - 1, True)
    head_h = 46 + sum(len(x) * 20 + 6 for x in wrapped) + 8 + 22
    row_h = 18 + ch + GAP
    height = head_h + row_h * len(shown) + EDGE
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((EDGE, 12), title, font=f_title, fill=INK)
    y = 46
    for x in wrapped:
        for l in x:
            d.text((EDGE, y), l, font=f_text, fill=INK)
            y += 20
        y += 6
    y = head_h - 22
    for i, word in enumerate(("BEFORE", "BEFORE: the stray pixels (red)", "AFTER", "AFTER: the stray pixels (red), the price (blue)")):
        d.text((EDGE + i * (cw + GAP), y), word, font=f_head, fill=INK)
    y = head_h
    for t in shown:
        i = steps.index(t)
        d.text((EDGE, y), f"step {t}: {each0[i]} stray pixels before, {each1[i]} after", font=f_small, fill=INK)
        cells = (picture(before, t), chart(before, m0, t), picture(after, t), chart(after, m1, t))
        for k, im in enumerate(cells):
            sheet.paste(im, (EDGE + k * (cw + GAP), y + 18))
        y += row_h
    out = a.out.replace("WxH", f"{width}x{height}")
    sheet.save(out, optimize=True)
    print(f"stray sheet: {out} {width}x{height}")
    for n in notes[3:]:
        print("stray sheet: MEASURED " + n)


if __name__ == "__main__":
    main()
