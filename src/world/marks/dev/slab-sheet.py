"""The sheet of the Dawn Archon's slabs as the scene lists them and the marks' painter paints them (the
mapper's row O1313: "one still of a square-ended lane as the scene lists a slab, so that its look is seen").

    python3 src/world/marks/dev/slab-sheet.py --dir <stills of pack-still.mjs --lay slabs> --land <LA8>
        --window <wide> --out <sheet.png> --facts <facts.json> [--title "<words>"]

Reads the page's stills `<land>-<window>-<tell|live|none>-none.png` and its FACTS.json. On the DRAWN stills
and on nothing else (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - PROVES the three stills differ, each from each (it stops where two do not), and counts the pixels;
  - finds each board where the tell's still differs from the bare floor (the left half of the window, the
    right half: the page lays the gate-aligned board first and the diagonal second), and its box of changed
    pixels; the strike's cut is the same box (the page lays the same boards; at a strike the scene shakes
    its picture, so the strike's still differs from the bare floor far beyond the marks), and it stops
    where the strike does not differ from the tell inside that box;
  - cuts that box with a little room: two rows (the tell above, the strike's first tick under it), two
    columns (the gate-aligned board, the diagonal), at the page's own size, a line of words over each row.
STATED by arithmetic, and said so in the print: how much wider the gate-aligned board is drawn than two
slabs' sides (the card's side from src/data/enemy-cards.json by the card's name, the page's px to the L
from FACTS.json): the paint's outset twice, which is also how wide the band is where two neighbours' paints
lie over each other. No size and no colour of the game is typed here. Reads numpy and PIL.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

WHO = "slab sheet"
CARD = "Marble Sentence"
ROOM = 28
GUTTER = 14
GROUND = (38, 38, 42)
INK = (236, 236, 236)
ROW_WORDS = 30
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
MARKS = ("tell", "live")
ROW_SAYS = {"tell": "the tell, half run: all four slabs told", "live": "the strike's first tick: the first opposite pair live, the second pair still told"}


def arg(argv, name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


def main(argv):
    folder, land, window, out = arg(argv, "--dir"), arg(argv, "--land"), arg(argv, "--window", "wide"), arg(argv, "--out")
    if not folder or not land or not out:
        raise SystemExit(__doc__)
    still = {m: np.asarray(Image.open(f"{folder}/{land}-{window}-{m}-none.png").convert("RGB")) for m in (*MARKS, "none")}
    names = list(still)
    differ = {}
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            n = int(np.any(still[a] != still[b], axis=-1).sum())
            if n == 0:
                raise SystemExit(f"{WHO}: REFUSED: the stills {a} and {b} do not differ")
            differ[f"{a} against {b}"] = n
    print(f"{WHO}: the three stills differ, each from each: " + "; ".join(f"{k} in {v} px" for k, v in differ.items()))
    page = json.load(open(f"{folder}/FACTS.json"))["stills"]
    px = next(s["pxPerL"] for s in page if s["land"] == land and s["window"] == window)
    cards = json.load(open("src/data/enemy-cards.json"))["cards"]
    side = next(m["value"] for c in cards if CARD in c["heading"] for m in c["fields"]["When"]["measures"] if m["unit"] == "L")
    height, width = still["none"].shape[:2]
    halves = {"gate-aligned": (0, width // 2), "diagonal": (width // 2, width)}
    boxes = {}
    facts = {"land": land, "window": window, "differ": differ, "pxPerL": px, "side_L": side, "boards": {}}
    # The boards are found on the tell: the page lays the same boards in both stills, and at the strike the
    # scene shakes its picture (the whole window differs from the bare floor then), so the strike's cut is
    # the tell's box, and what is proved of it is that it differs from the tell inside that box.
    changed = np.any(still["tell"] != still["none"], axis=-1)
    struck = np.any(still["live"] != still["tell"], axis=-1)
    for name, (x0, x1) in halves.items():
        ys, xs = np.nonzero(changed[:, x0:x1])
        if len(xs) == 0:
            raise SystemExit(f"{WHO}: REFUSED: no pixel of the {name} board is drawn in the tell")
        box = (x0 + int(xs.min()), int(ys.min()), x0 + int(xs.max()) + 1, int(ys.max()) + 1)
        wide, tall = box[2] - box[0], box[3] - box[1]
        inside = int(struck[box[1]:box[3], box[0]:box[2]].sum())
        if inside == 0:
            raise SystemExit(f"{WHO}: REFUSED: the {name} board is drawn alike in the tell and in the strike")
        for m in MARKS:
            boxes[(m, name)] = box
        facts["boards"][name] = {"box": box, "wide_px": wide, "tall_px": tall, "changed_px_tell": int(len(xs)), "strike_differs_from_tell_px": inside}
        says = f"{WHO}: the {name} board: drawn over {wide} x {tall} px in the tell, {len(xs)} px changed from the bare floor; the strike differs from the tell in {inside} px of that box"
        if name == "gate-aligned":
            over = wide - 2 * side * px
            facts["boards"][name]["wider_than_two_sides_px"] = over
            says += f"; STATED by arithmetic: two sides of the card are {2 * side * px:.0f} px ({side} L a side, {px} px to the L by the page), so the board is drawn {over:.0f} px wider: the paint's outset twice, {over / px:.3f} L, and as wide the band where two neighbours' paints lie over each other"
        print(says)
    whole = int(np.any(still["live"] != still["none"], axis=-1).sum())
    facts["strike_differs_from_floor_px"] = whole
    print(f"{WHO}: the strike's still differs from the bare floor in {whole} of {width * height} px")
    font = ImageFont.truetype(FONT, 15)
    cut = {name: max(max(boxes[(m, name)][2] - boxes[(m, name)][0], boxes[(m, name)][3] - boxes[(m, name)][1]) for m in MARKS) + 2 * ROOM for name in halves}
    sheet_w = GUTTER + sum(c + GUTTER for c in cut.values())
    row_h = max(cut.values())
    top = ROW_WORDS + 8
    sheet_h = top + len(MARKS) * (ROW_WORDS + row_h + GUTTER)
    sheet = Image.new("RGB", (sheet_w, sheet_h), GROUND)
    pen = ImageDraw.Draw(sheet)
    pen.text((GUTTER, 10), arg(argv, "--title", f"The Dawn Archon's slabs as listed and painted, {land}, {window}"), fill=INK, font=ImageFont.truetype(FONT, 17))
    y = top
    for m in MARKS:
        pen.text((GUTTER, y + 6), f"{ROW_SAYS[m]}  (left the gate-aligned board, right the diagonal)", fill=INK, font=font)
        y += ROW_WORDS
        x = GUTTER
        for name in halves:
            b = boxes[(m, name)]
            cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2
            half = cut[name] // 2
            x0, y0 = max(0, cx - half), max(0, cy - half)
            piece = Image.fromarray(still[m][y0:min(height, cy + half), x0:min(width, cx + half)])
            sheet.paste(piece, (x, y))
            x += cut[name] + GUTTER
        y += row_h + GUTTER
    sheet.save(out, optimize=True)
    print(f"{WHO}: sheet {out} {sheet.width}x{sheet.height}")
    if arg(argv, "--facts"):
        facts["sheet"] = {"file": out, "width": sheet.width, "height": sheet.height}
        json.dump(facts, open(arg(argv, "--facts"), "w"), indent=1)


if __name__ == "__main__":
    main(sys.argv[1:])
