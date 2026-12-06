"""A CUT LANE'S LINE AND ITS WEIGHT: the sheet (Q6's proof; found by the scene's builder on the page, his mail
of Dec 6, 2026, 1:00 AM MT: "on the ground's side the CUT line's rim is not the whole line's raster ... 1-px
lines down a lane's long sides among them").

    python3 src/world/marks/dev/weight-sheet.py --built <folder> --cure <folder> --window phoneUpright
        --built-tree "<words>" --cure-tree "<words>" --main "<words>" --out <folder>

Each `<folder>`: the stills and the FACTS json of the scene's own tool on the built page
(`node src/scenes/level/dev/line-wall.mjs`, the scene builder's): `<window>-before-100-*.png` is the same cut
of the page on main (the line runs whole, past the wall), `<window>-now-100-*.png` on the tree it ran in.
`--built`: that tool run on the scene's tree as it is; `--cure`: on the same tree with the cure laid over it.

Across: the line WHOLE (main), CUT AS BUILT, CUT WITH THE CURE. Down: the lane at 100%; then the lane's left
and right side line where the wall cuts them, every px laid 6 by 6, none smoothed.

The measure, read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a row sets side by side differ, each from each (differ.py): no sheet where two are one;
  - the two folders' stills of main are one and the same picture: no sheet else (the page did not move);
  - under each 6-by-6 cell, the line's width on a row of the still clear of the wall, counted on the still;
  - at the sheet's foot, the line's px on the ground's side of the wall in each of the three, and the px
    gained and lost against the whole line.
Reads PIL and numpy. Every number is read from the pictures or the tool's FACTS; none is a number of the game.
"""
import argparse
import glob
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from differ import refuse_equal, unlike  # noqa: E402

PAPER, INK, DIM = (246, 244, 238), (22, 22, 26), (96, 96, 104)
MOST_BYTES = 3_000_000
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own: how many px about the lane the cell at 100% shows; the cell laid 4 by 4 (its width, how
# far it begins above the wall's face, its height); how far under the face the line's width is counted.
ABOUT, TIMES, CLOSE_W, CLOSE_UP, CLOSE_H, COUNT_AT = 56, 6, 60, 10, 44, 24
# A column is no narrower than this, so that its words do not run into the next.
COL_LEAST = 384
GAP = 14


def one(folder, pattern):
    got = sorted(glob.glob(os.path.join(folder, pattern)))
    if len(got) != 1:
        raise SystemExit(f"weight-sheet: {folder}: {len(got)} files like {pattern}, one is wanted")
    return got[0]


def pale_of(a, colour):
    return np.all(np.abs(a.astype(int) - np.array(colour)) <= 2, axis=-1)


def big(a, times):
    return np.repeat(np.repeat(a, times, 0), times, 1)


def main():
    ap = argparse.ArgumentParser()
    for k in ("built", "cure", "built-tree", "cure-tree", "main", "out"):
        ap.add_argument("--" + k, required=True)
    ap.add_argument("--window", default="phoneUpright")
    ap.add_argument("--pale", default="ff9eb5", help="the line's colour as the stills show it, RRGGBB")
    args = ap.parse_args()
    win = args.window
    colour = tuple(int(args.pale[i:i + 2], 16) for i in (0, 2, 4))
    facts = json.load(open(one(args.cure, "FACTS-*.json")))
    w = [x for x in facts["windows"] if x["window"] == win][0]
    whole = np.array(Image.open(one(args.cure, f"{win}-before-100-*.png")).convert("RGB"))
    whole2 = np.array(Image.open(one(args.built, f"{win}-before-100-*.png")).convert("RGB"))
    if unlike(whole, whole2) is not None:
        raise SystemExit(f"weight-sheet: REFUSED: the two folders' stills of main are not one picture ({unlike(whole, whole2)}): the page moved between the runs")
    built = np.array(Image.open(one(args.built, f"{win}-now-100-*.png")).convert("RGB"))
    cure = np.array(Image.open(one(args.cure, f"{win}-now-100-*.png")).convert("RGB"))
    names = ["WHOLE", "CUT AS BUILT", "CUT WITH THE CURE"]
    trees = [args.main, args.built_tree, args.cure_tree]
    stills = [whole, built, cure]
    bx, by = w["cutBox"][0], w["cutBox"][1]
    face = int(round(w["faceY"] - by))
    lane = w["laneX"] - bx
    half = w["laneHalfPx"]
    # The lane's two side lines: the first and the last pale px of the whole line's row under the face.
    row = pale_of(whole, colour)[face + COUNT_AT]
    near = np.nonzero(row[int(lane - half - ABOUT):int(lane + half + ABOUT)])[0] + int(lane - half - ABOUT)
    if near.size == 0:
        raise SystemExit("weight-sheet: no line of the lane on the row under the face")
    left, right = int(near.min()), int(near.max())
    proof = []
    # Row 1: the lane at 100%.
    x0, x1 = max(0, left - ABOUT), min(whole.shape[1], right + ABOUT + 1)
    y0, y1 = max(0, face - ABOUT), whole.shape[0]
    cells = [[s[y0:y1, x0:x1] for s in stills]]
    proof += refuse_equal(list(zip([f"{n} at 100%" for n in names], cells[0])), "weight-sheet")
    widths = []
    for side, at in (("the left side line", left), ("the right side line", right)):
        cx0 = max(0, at - CLOSE_W // 2)
        cy0 = face - CLOSE_UP
        cut = [s[cy0:cy0 + CLOSE_H, cx0:cx0 + CLOSE_W] for s in stills]
        proof += refuse_equal(list(zip([f"{n}, {side}, {TIMES} by {TIMES}" for n in names], cut)), "weight-sheet")
        cells.append([big(c, TIMES) for c in cut])
        widths.append([int(pale_of(c, colour)[CLOSE_UP + COUNT_AT].sum()) for c in cut])
    # The foot: the line on the ground's side.
    ground = [pale_of(s, colour)[face + 1:] for s in stills]
    foot = []
    for n, g in zip(names[1:], ground[1:]):
        gained = int((g & ~ground[0]).sum())
        lost = int((ground[0] & ~g).sum())
        foot.append(f"{n}: {int(g.sum())} px of the line's colour on the ground's side of the wall; against the whole line's {int(ground[0].sum())}: {gained} gained, {lost} lost")
    f_head, f_text, f_small = ImageFont.truetype(BOLD, 19), ImageFont.truetype(FONT, 14), ImageFont.truetype(FONT, 12)
    col_w = max(COL_LEAST, max(max(c.shape[1] for c in r) for r in cells))
    wide = GAP + 3 * (col_w + GAP)
    head = [
        "Dusk Knight: a lane's pale line where a map's wall cuts the lane's far end",
        f"THE GAME'S OWN PAGE ({win} {w['width']}x{w['height']}, the view at 1, level {facts.get('level', '')}), nothing set by hand; the bodies are those of {args.main}.",
        f"Across: the line whole (it runs past the wall), cut as built, cut with the cure. Down: at 100%; the left and the right side line, every px {TIMES} by {TIMES}.",
    ]
    head_h = 34 + 20 * (len(head) - 1) + 8
    label_h = 54
    row_h = [max(c.shape[0] for c in r) for r in cells]
    high = head_h + sum(h + label_h + GAP for h in row_h) + 20 * len(foot) + 36
    sheet = Image.new("RGB", (wide, high), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((GAP, 8), head[0], font=f_head, fill=INK)
    for i, line in enumerate(head[1:]):
        d.text((GAP, 36 + 20 * i), line, font=f_text, fill=DIM)
    y = head_h
    rows = ["at 100%", f"the left side line, {TIMES} by {TIMES}", f"the right side line, {TIMES} by {TIMES}"]
    for r, (cellrow, name) in enumerate(zip(cells, rows)):
        for c, cell in enumerate(cellrow):
            x = GAP + c * (col_w + GAP)
            d.text((x, y), f"{names[c]}, {name}", font=f_text, fill=INK)
            d.text((x, y + 18), trees[c][:int(col_w / 6.4)], font=f_small, fill=DIM)
            if r > 0:
                d.text((x, y + 34), f"the line is {widths[r - 1][c]} px across ({COUNT_AT} px under the wall's face)", font=f_small, fill=INK)
            sheet.paste(Image.fromarray(cell), (x, y + label_h))
        y += row_h[r] + label_h + GAP
    d.text((GAP, y), "MEASURED on the drawn stills (the cells of each row differ, each from each):", font=f_text, fill=INK)
    for i, line in enumerate(foot):
        d.text((GAP, y + 20 * (i + 1)), line, font=f_text, fill=INK)
    os.makedirs(args.out, exist_ok=True)
    name = f"Dusk Knight - a cut lane's pale line whole, as built and with the cure, {('upright phone' if win == 'phoneUpright' else win)} view 1.00 - {sheet.width}x{sheet.height}.png"
    path = os.path.join(args.out, name)
    sheet.save(path, optimize=True)
    size = os.path.getsize(path)
    if size >= MOST_BYTES:
        raise SystemExit(f"weight-sheet: {path}: {size} B, over the 3 MB a proof may be")
    for line in proof + [f"weight-sheet: {l}" for l in foot]:
        print(line)
    print(f"weight-sheet: widths under the face (whole, as built, cure): left {widths[0]}, right {widths[1]}")
    print(f"weight-sheet: {path} ({size} B)")


if __name__ == "__main__":
    main()
