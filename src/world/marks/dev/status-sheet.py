# The sheet of the five status marks over a foe (Bleed, Burn, Chill, Rot, Shock: work/OWED.md O1755), from the
# stills of dev/status-still.mjs (the marks' dev page of a pack, the lay `status`: HAND-SET and HELD):
#   python3 -B src/world/marks/dev/status-sheet.py --facts out/work/marks/status/FACTS.json --window wide
#       --out-dir <dir> [--floor LA1.1] [--from-row 1] [--ref-st1 <png> --ref-st2 <png>]
# IT PROVES THE TWO STILLS DIFFER before it writes (the bodies with their marks, the same bodies with none):
# the pixels are counted one by one; a body whose row changed no pixel stops the sheet, and so does a pixel
# changed outside every body's row. EVERY MARK ON THE SHEET IS READ BACK FROM THE DRAWN STILL: the script
# draws none itself; the size of each is the box of the pixels it changed.
# --ref-st1, --ref-st2: the two reference sheets (the effects painter's, generated, never picked; not in this
# checkout: read them from his folder assets-src/fx-status/original/), laid reduced at the sheet's head.
# --floor: another level's floor (the stills of --floors of the still maker). The page enters the painted
# pack of land 1 alone: every other land's floor is drawn there as the scene codes it, and the sheet says so
# and carries the level's id in its name.
# The sheet's name ends with its own size; a sheet of 3 MB or more is not written.
import argparse
import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageOps

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own: the gaps in px, the colours, how many times a mark alone is enlarged, how far about a
# body its row is looked for (in L: to each side beyond the row, and up from its feet), the room about a
# mark alone in px, and the most a sheet may weigh in bytes.
GAP = 12
EDGE = 20
INK = (20, 20, 24)
PAPER = (244, 242, 236)
TIMES = 4
ABOUT = {"side": 0.3, "up": 2.25, "down": 0.05}
ROOM = 8
MOST = 3_000_000
WINDOWS = {"wide": "computer", "phoneUpright": "upright phone"}


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(words, fnt, broad):
    out, line = [], ""
    for word in words.split():
        tried = (line + " " + word).strip()
        if line and fnt.getlength(tried) > broad:
            out.append(line)
            line = word
        else:
            line = tried
    return out + ([line] if line else [])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--window", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--floor", default="LA1.1")
    ap.add_argument("--from-row", type=int, default=1)
    ap.add_argument("--ref-st1")
    ap.add_argument("--ref-st2")
    q = ap.parse_args()
    if q.window not in WINDOWS:
        sys.exit(f"status sheet: there is no window {q.window}: {', '.join(WINDOWS)}")
    facts = json.load(open(q.facts))
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == q.window and s["floor"] == q.floor}
    if set(stills) != {"bare", "marks"}:
        sys.exit(f"status sheet: the facts hold no pair of stills (bare, marks) of {q.floor} in {q.window}")
    if not all(s.get("held") is True for s in stills.values()):
        sys.exit("status sheet: a still is not HELD")
    f = stills["marks"]
    bare = Image.open(stills["bare"]["file"]).convert("RGB")
    marks = Image.open(f["file"]).convert("RGB")
    if bare.size != marks.size:
        sys.exit(f"status sheet: the stills are not one size: {bare.size} and {marks.size}")
    W, H = marks.size
    px = f["pxPerL"]
    lay = f["lay"]
    size = lay["sizeL"] * px
    pitch = size * (1 + lay["gap"])

    # THE PROOF: where the two stills differ, a body's row at a time, and nowhere else.
    diff = ImageChops.difference(bare, marks).convert("L").point(lambda v: 255 if v else 0)
    total = diff.histogram()[255]
    if total == 0:
        sys.exit("status sheet: NO PIXEL differs between the still with the marks and the still without: no sheet is written")
    rest = diff.copy()
    boxes, counts = [], []
    for body, at in zip(lay["bodies"], f["bodies"]):
        n = len(body["shown"])
        half = (pitch * (n - 1) + size) / 2 + ABOUT["side"] * px
        box = (max(0, int(at["x"] - half)), max(0, int(at["y"] - ABOUT["up"] * px)), min(W, int(at["x"] + half) + 1), min(H, int(at["y"] + ABOUT["down"] * px) + 1))
        part = diff.crop(box)
        got = part.histogram()[255]
        if got == 0:
            sys.exit(f"status sheet: the row of the body with {' '.join(body['shown'])} changed NO PIXEL: no sheet is written")
        b = part.getbbox()
        boxes.append((box[0] + b[0], box[1] + b[1], box[0] + b[2], box[1] + b[3]))
        counts.append(got)
        rest.paste(0, box)
    outside = rest.histogram()[255]
    if outside:
        sys.exit(f"status sheet: {outside} pixels differ OUTSIDE every body's row: the two stills are not the same bodies; no sheet is written")

    # EACH MARK ALONE: the first body that shows that word alone, read back from the drawn still.
    alone = []
    for look in ("bleed", "burn", "chill", "rot", "shock"):
        k = next((i for i, b in enumerate(lay["bodies"]) if list(b["shown"]) == [look]), None)
        if k is None:
            sys.exit(f"status sheet: no body of the lay shows {look} alone")
        alone.append((look, boxes[k]))
    tile = max(max(b[2] - b[0], b[3] - b[1]) for _, b in alone) + ROOM * 2
    tile += tile % 2

    def about(b):
        cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2
        return marks.crop((cx - tile // 2, cy - tile // 2, cx + tile // 2, cy + tile // 2))

    # OVER BODIES AT TRUE SIZE: the grid from the row asked, every row of marks of those bodies whole.
    grid = sorted({b["y"] for b in f["bodies"]})
    step = (grid[-1] - grid[0]) / 3 if len(grid) > 1 else 0
    top = grid[0] + step * q.from_row - ABOUT["up"] * px
    x0 = max(0, int(min(b[0] for b in boxes) - px * 0.9))
    x1 = min(W, int(max(b[2] for b in boxes) + px * 0.9))
    y0 = max(0, int(top))
    y1 = min(H, int(max(at["y"] for at in f["bodies"]) + px * 0.6))
    field = marks.crop((x0, y0, x1, y1))

    fb, fs, fl = font(26, True), font(18), font(20, True)
    cell = tile * TIMES
    width = EDGE * 2 + max(field.size[0], 5 * cell + 4 * GAP + tile + GAP)
    name = WINDOWS[q.window]
    other = q.floor != "LA1.1"
    head = f"Dusk Knight: the five status marks over a foe, BY CODE (Bleed, Burn, Chill, Rot, Shock), {'on the floor of ' + q.floor + ', ' if other else ''}{name} {W}x{H}, HELD"
    said = [
        "DEV ALONE, NOTHING WIRED: the marks' dev page hands each body's word by hand (the rules' own word of what a body shows, written by hand: no weapon struck, no status runs); the game lists no such mark yet. HELD: the page's still. NO PICTURE WAS GENERATED: every mark is laid by code of the picture's plain shapes.",
        f"PROVED by this script before it wrote: the still with the marks and the still of the same {len(boxes)} bodies without differ in {total} pixels, every one of them in a body's row (0 outside), and every row changed pixels (the least {min(counts)}).",
        "READ BACK FROM THE DRAWN STILL (this script draws no mark): a mark's box by the data's names is "
        + f"{lay['sizeL']:.2f} L = {size:.1f} px here, or the screen's floor in points where that is larger (not read here); as drawn, broad by high in px: "
        + ", ".join(f"{look} {b[2] - b[0]}x{b[3] - b[1]}" for look, b in alone) + ".",
    ]
    if other:
        said.insert(1, f"THE FLOOR IS NOT THE GAME'S PAINTED ONE: this dev page enters the painted pack of land 1 alone, and the floor of {q.floor} is drawn here as the scene codes it (flat). It stands for a ground of that light, no more.")
    refs = []
    for path, word in ((q.ref_st1, "ST1, bare shapes"), (q.ref_st2, "ST2, on a badge (its four-pointed star for Shock)")):
        if path:
            im = Image.open(path).convert("RGBA")
            on = Image.new("RGBA", im.size, PAPER + (255,))
            on.alpha_composite(im)
            refs.append((word, on.convert("RGB")))
    ref_w = (width - EDGE * 2 - GAP) // 2
    ref_h = max((im.size[1] * ref_w // im.size[0] for _, im in refs), default=0)
    lines = [(ln, fb, 34) for ln in wrap(head, fb, width - EDGE * 2)] + [(ln, fs, 24) for words in said for ln in wrap(words, fs, width - EDGE * 2)]
    head_h = sum(s for _, _, s in lines) + 10
    ref_word = "THE REFERENCE, not mine and no part of the game: the effects painter's two sheets of Dec 3 (generated, made for a pick, never picked), reduced. kit/PROGRESS.md item 198: ST1's bare shapes with ST2's star for Shock are in use by name."
    ref_lines = wrap(ref_word, fs, width - EDGE * 2) if refs else []
    alone_word = f"EACH MARK ALONE, cut from the drawn still: at true size (left), each pixel {TIMES} by {TIMES} with nothing smoothed, and the same in grey (told apart by shape, never by colour alone)."
    alone_lines = wrap(alone_word, fs, width - EDGE * 2)
    field_word = f"OVER BODIES AT TRUE SIZE: the pixels {x0},{y0} to {x1},{y1} of the still. A plain hound, an elite with his health mark (the row over the mark), the knight, a boar, a row of all five, and three hounds in a clump."
    field_lines = wrap(field_word, fs, width - EDGE * 2)
    height = (EDGE + head_h + (len(ref_lines) * 24 + 6 + 26 + ref_h + GAP if refs else 0)
              + len(alone_lines) * 24 + 6 + 26 + cell * 2 + GAP + GAP + len(field_lines) * 24 + 6 + field.size[1] + EDGE)
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = EDGE
    for ln, fnt, s in lines:
        d.text((EDGE, y), ln, font=fnt, fill=INK)
        y += s
    y += 10
    if refs:
        for ln in ref_lines:
            d.text((EDGE, y), ln, font=fs, fill=INK)
            y += 24
        y += 6
        for i, (word, im) in enumerate(refs):
            x = EDGE + i * (ref_w + GAP)
            d.text((x, y), word, font=fl, fill=INK)
            sheet.paste(im.resize((ref_w, im.size[1] * ref_w // im.size[0]), Image.LANCZOS), (x, y + 26))
        y += 26 + ref_h + GAP
    for ln in alone_lines:
        d.text((EDGE, y), ln, font=fs, fill=INK)
        y += 24
    y += 6
    for i, (look, b) in enumerate(alone):
        d.text((EDGE + tile + GAP + i * (cell + GAP), y), look, font=fl, fill=INK)
    y += 26
    for i, (look, b) in enumerate(alone):
        im = about(b)
        x = EDGE + tile + GAP + i * (cell + GAP)
        sheet.paste(im.resize((cell, cell), Image.NEAREST), (x, y))
        sheet.paste(ImageOps.grayscale(im).convert("RGB").resize((cell, cell), Image.NEAREST), (x, y + cell + GAP))
    # The five at true size, one under another, at the left.
    for i, (look, b) in enumerate(alone):
        if (i + 1) * (tile + 4) <= cell * 2 + GAP:
            sheet.paste(about(b), (EDGE, y + i * (tile + 4)))
    y += cell * 2 + GAP + GAP
    for ln in field_lines:
        d.text((EDGE, y), ln, font=fs, fill=INK)
        y += 24
    y += 6
    sheet.paste(field, (EDGE, y))
    os.makedirs(q.out_dir, exist_ok=True)
    out = os.path.join(q.out_dir, f"Dusk Knight - the five status marks over a foe by code, {'floor ' + q.floor + ', ' if other else ''}{name}, HELD - {sheet.size[0]}x{sheet.size[1]}.png")
    sheet.save(out, optimize=True)
    weight = os.path.getsize(out)
    if weight >= MOST:
        os.remove(out)
        sys.exit(f"status sheet: the sheet weighs {weight} bytes, {MOST} or more: not written; ask a later --from-row")
    print(f"status sheet: {out} {sheet.size[0]}x{sheet.size[1]}, {weight} bytes")
    for words in said[1:]:
        print("status sheet: " + words)


main()
