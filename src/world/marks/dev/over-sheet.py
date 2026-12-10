"""A THING OVER A MARK: the sheet of the rows of dev/screens.json that name `over` (Q6's proof).

    python3 src/world/marks/dev/over-sheet.py --tree "<words>" --out <folder>

For every row of src/world/marks/dev/screens.json with `over`, one line of pictures, each at its own pixels,
none scaled: the bare floor, the mark with nothing over it, then each still with the thing over the mark.
Under each `over` still stands the line of the judge's second count, said by
src/world/marks/dev/read-through-of.mjs on the three stills (the share of the dark edge's pairs that still
read through at the plan's ratio, and the longest unread run): STATED by that tool here, held by the gate
(npm run mark-floor -- --check) on a tree whose tools read `over`.

PROVED before the sheet is written: every two pictures of a line differ (differ.py, refuse_equal); a line
whose stills are not of one size is refused. The sheet's name says its own size. Every number on it is read
from the pictures or said by the tool; none is a number of the game. Reads PIL and numpy; runs node.
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
sys.path.insert(0, HERE)
from differ import refuse_equal  # noqa: E402

WHO = "over-sheet"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
GAP = 14
INK, DIM, BACK = (236, 236, 236), (170, 170, 170), (22, 22, 26)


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


def count_of(on, off, bare):
    """The line of the judge's second count for one still, as the tool by hand says it."""
    r = subprocess.run(
        ["node", os.path.join(HERE, "read-through-of.mjs"), "--on", on, "--off", off, "--bare", bare, "--name", "this still"],
        capture_output=True, text=True, cwd=ROOT)
    line = (r.stdout.strip().splitlines() or [r.stderr.strip()])[0]
    if not line.startswith("read-through: "):
        raise SystemExit(f"{WHO}: the count said no line: {line}")
    return line[len("read-through: "):].replace("this still: ", "")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--tree", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    screens = json.load(open(os.path.join(ROOT, "src/world/marks/dev/screens.json")))["screens"]
    rows = [s for s in screens if "over" in s]
    if not rows:
        raise SystemExit(f"{WHO}: no row of the list names `over`")
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    f_h, f_t, f_s = font(19, True), font(14), font(12)
    laid, proofs = [], []
    for s in rows:
        overs = s["over"] if isinstance(s["over"], list) else [s["over"]]
        paths = [("the bare floor", s["bare"]), ("the mark, nothing over it", s["marked"])]
        for o in overs:
            said = os.path.basename(o)
            said = said.split("under the heap ")[-1].split(" tick ")[0] if "under the heap " in said else said
            paths.append((said, o))
        pics = [(name, Image.open(os.path.join(ROOT, p)).convert("RGB"), p) for name, p in paths]
        sizes = {im.size for _, im, _ in pics}
        if len(sizes) != 1:
            raise SystemExit(f"{WHO}: REFUSED: {s['land']}: the stills are of {len(sizes)} sizes")
        lines = refuse_equal([(f"{s['land']}: {name}", np.array(im)) for name, im, _ in pics], WHO)
        proofs += lines
        caps = []
        for name, im, p in pics:
            cap = [name]
            if p in overs:
                cap.append(count_of(os.path.join(ROOT, p), os.path.join(ROOT, s["marked"]), os.path.join(ROOT, s["bare"])))
            caps.append(cap)
        laid.append((s, pics, caps, len(lines)))
    for line in proofs:
        print(line)
    width = max(GAP + sum(im.width + GAP for _, im, _ in pics) for _, pics, _, _ in laid)
    width = max(width, 1100)
    head = [
        "A THING OVER A MARK: the rows of src/world/marks/dev/screens.json that name `over`, each still at its own pixels",
        f"Tree: {a.tree}. NOT STILLS OF THE GAME: each row says in `lay` whose dev page laid them and that the mark is a stand-in.",
        f"MEASURED by the tool that made this sheet (differ.py, refuse_equal): {len(proofs)} pairs of the pictures of a line differ, "
        "each from each. The counts under the pictures are STATED by src/world/marks/dev/read-through-of.mjs.",
    ]
    blocks, y = [], GAP
    for i, ln in enumerate(head):
        f = f_h if i == 0 else f_t
        for part in wrap(probe, ln, f, width - 2 * GAP):
            blocks.append((GAP, y, part, f, INK))
            y += f.size + 6
    y += GAP
    pastes = []
    for s, pics, caps, _ in laid:
        blocks.append((GAP, y, s["land"], font(15, True), INK))
        y += 24
        x, deepest = GAP, 0
        for (name, im, _), cap in zip(pics, caps):
            pastes.append((im, x, y))
            cy = y + im.height + 4
            for j, c in enumerate(cap):
                for part in wrap(probe, c, f_s, im.width):
                    blocks.append((x, cy, part, f_s, INK if j == 0 else DIM))
                    cy += f_s.size + 4
            deepest = max(deepest, cy)
            x += im.width + GAP
        y = deepest + GAP
    sheet = Image.new("RGB", (width, y), BACK)
    d = ImageDraw.Draw(sheet)
    for im, x, yy in pastes:
        sheet.paste(im, (x, yy))
    for x, yy, text, f, ink in blocks:
        d.text((x, yy), text, font=f, fill=ink)
    os.makedirs(a.out, exist_ok=True)
    out = os.path.join(a.out, f"Dusk Knight - a thing over a mark the rows of the screen list - {sheet.width}x{sheet.height}.png")
    sheet.save(out, optimize=True)
    print(f"{WHO}: sheet: {out} ({os.path.getsize(out)} B)")


if __name__ == "__main__":
    main()
