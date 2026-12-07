"""THE LONE PX IN THE PAINT OF A CUT MARK, as they stand, on the drawn stills (tests/world/marks/cut-join.test.ts).

    python3 src/world/marks/dev/lone-px-sheet.py --row "<words>|<cut dir>|<plain dir>|<stem>" [--row ...] --said <words> [--note <words>] --out <file.png>
    Two other states of one place: a row with a fifth field, the second still's stem (same land, window and
    card), and --names "<first>|<second>" (in the counts) and --heads "<FIRST>|<SECOND>" (on the pictures).

Reads the stills of dev/sweep-still.mjs of ONE rev of the marks' source, made twice: with the stand-in stone's
strip cut out of the mark (--stone through) and with no stone. For each row the same still (<stem>.png: land,
window, card and shot) in each folder, and the floor's still beside each (<land>-<window>-<card>-floor.png).
A PX IS LONE where its eight neighbours all part from the floor by one amount (each within AGREE of their
middle value, in every channel), that amount is paint (more than PAINT in a channel), and the px's own amount
parts from theirs by more than APART in a channel: one px of another strength in a flat field of paint.
WEAKER: nearer the floor than its neighbours in the channel it parts most in; STRONGER: farther.
THE PROOF: the two stills of every row differ (the tool writes no sheet where a row's two are one picture)
and the two floors are one picture; it says the count of lone px in each and how far the farthest parts.
The sheet, a row each: the cut mark, the box about all its paint, each lone px ringed (white: weaker; blue:
stronger); the plain mark the same; and the lone px of the cut mark that part most, enlarged.
AGREE, PAINT and APART are steps of a byte of the picture and the tool's own, as its margins and widths are.
No size of the game is typed here. It writes no sheet of 3 MB or more. Reads PIL and numpy.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

PAD, MOST_BYTES = 24, 3_000_000
AGREE, PAINT, APART = 3, 12, 8
# The width of a mark's picture and of an enlarged px's, in px of the sheet; the margin about the paint and
# the reach of an enlarged picture, in px of the still; how many are enlarged; the radius of a ring.
WIDE, CLOSE, ABOUT, REACH, SHOWN, RING = 520, 126, 12, 7, 8, 6
# The room of an enlarged picture's two lines of words, in px of the sheet.
WORDS = 30


def load(path):
    return np.asarray(Image.open(path).convert("RGB")).astype(int)


def census(pic, floor):
    """The lone px of a still: their places, how far each parts, and whether it is weaker."""
    d = pic - floor
    painted = np.abs(d).max(axis=2) > 0
    ys, xs = np.nonzero(painted)
    if len(xs) == 0:
        return [], painted
    y0, y1, x0, x1 = max(int(ys.min()) - 2, 1), min(int(ys.max()) + 3, d.shape[0] - 1), max(int(xs.min()) - 2, 1), min(int(xs.max()) + 3, d.shape[1] - 1)
    near = np.stack([d[y0 + dy:y1 + dy, x0 + dx:x1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy])
    mid = np.median(near, axis=0)
    flat = (np.abs(near - mid[None]).max(axis=3) <= AGREE).all(axis=0)
    own = d[y0:y1, x0:x1] - mid
    apart = np.abs(own).max(axis=2)
    lone = flat & (np.abs(mid).max(axis=2) > PAINT) & (apart > APART)
    out = []
    for y, x in zip(*np.nonzero(lone)):
        ch = int(np.abs(own[y, x]).argmax())
        weaker = abs(d[y0 + y, x0 + x, ch]) < abs(mid[y, x, ch])
        out.append((int(x0 + x), int(y0 + y), int(apart[y, x]), bool(weaker)))
    return out, painted


def row_of(words, cut, plain, stem, other, names):
    floor_name = "-".join(stem.split("-")[:3]) + "-floor.png"
    floors = [load(os.path.join(d, floor_name)) for d in (cut, plain)]
    if floors[0].shape != floors[1].shape or not np.array_equal(floors[0], floors[1]):
        sys.exit(f"lone px sheet: {stem}: the two floors are not one picture: the stills are not of one place")
    pics = [load(os.path.join(cut, stem + ".png")), load(os.path.join(plain, other + ".png"))]
    if pics[0].shape != pics[1].shape:
        sys.exit(f"lone px sheet: {stem}: the two stills are not of one size")
    differ = int((np.abs(pics[0] - pics[1]).max(axis=2) > 0).sum())
    if differ == 0:
        sys.exit(f"lone px sheet: {stem}: the two stills are one picture, px for px: no sheet")
    got = [census(p, floors[0]) for p in pics]
    tell = []
    for name, (lone, _) in zip(names, got):
        weak = sum(1 for p in lone if p[3])
        tell.append(f"{name}: {len(lone)} lone px ({weak} weaker, {len(lone) - weak} stronger" + (f", the farthest by {max(p[2] for p in lone)} of 255)" if lone else ")"))
    said = f"{words}: {tell[0]}; {tell[1]}; the two stills differ in {differ} px"
    print("lone px sheet: " + stem + ": " + said)
    return {"said": said, "pics": pics, "lone": [g[0] for g in got], "painted": got[0][1] | got[1][1]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--row", action="append", required=True)
    ap.add_argument("--said", required=True)
    ap.add_argument("--note", default="")
    ap.add_argument("--names", default="cut|plain")
    ap.add_argument("--heads", default="CUT BY THE STONE'S STRIP|PLAIN, NO STONE")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    rows = []
    for r in a.row:
        parts = r.split("|")
        if len(parts) not in (4, 5):
            sys.exit("lone px sheet: a row is <words>|<cut dir>|<plain dir>|<stem>[|<the second still's stem>]")
        rows.append(row_of(parts[0], parts[1], parts[2], parts[3], parts[4] if len(parts) == 5 else parts[3], a.names.split("|")))
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
        small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
    except OSError:
        font = small = ImageFont.load_default()
    crops = []
    for r in rows:
        ys, xs = np.nonzero(r["painted"])
        h, w = r["painted"].shape
        box = (max(int(xs.min()) - ABOUT, 0), max(int(ys.min()) - ABOUT, 0), min(int(xs.max()) + ABOUT, w), min(int(ys.max()) + ABOUT, h))
        scale = WIDE / (box[2] - box[0])
        crops.append((box, scale, int(round((box[3] - box[1]) * scale))))
    per = SHOWN // 2
    head = PAD + 20 + 18 + (18 if a.note else 0) + 10
    width = PAD + 2 * (WIDE + PAD) + per * (CLOSE + 8) + PAD
    height = head + sum(max(c[2], 2 * (CLOSE + WORDS + 6)) + 22 + PAD for c in crops)
    sheet = Image.new("RGB", (width, height), (20, 20, 24))
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), a.said, font=font, fill=(255, 255, 255))
    d.text((PAD, PAD + 20), f"Counted by this tool on these stills (software drawing; STATED, no test holds a count). A lone px: its 8 neighbours part from the floor by one amount (within {AGREE} of 255), that amount is paint, its own parts from it by more than {APART}. Ringed white: weaker; blue: stronger.", font=small, fill=(200, 200, 200))
    if a.note:
        d.text((PAD, PAD + 38), a.note, font=small, fill=(200, 200, 200))
    top = head
    for r, (box, scale, tall) in zip(rows, crops):
        d.text((PAD, top), r["said"] + f" (marks shown at {scale * 100:.0f} percent)", font=small, fill=(255, 255, 255))
        top += 22
        for j in range(2):
            left = PAD + j * (WIDE + PAD)
            pic = Image.fromarray(r["pics"][j].astype(np.uint8)).crop(box).resize((WIDE, tall), Image.LANCZOS if scale < 1 else Image.NEAREST)
            sheet.paste(pic, (left, top))
            for x, y, _, weaker in r["lone"][j]:
                cx, cy = left + (x + 0.5 - box[0]) * scale, top + (y + 0.5 - box[1]) * scale
                d.ellipse((cx - RING, cy - RING, cx + RING, cy + RING), outline=(255, 255, 255) if weaker else (90, 200, 255))
            d.text((left + 6, top + 4), a.heads.split("|")[j], font=small, fill=(255, 255, 255))
        most = sorted(r["lone"][0], key=lambda p: -p[2])[:SHOWN]
        zoom = CLOSE // (2 * REACH + 1)
        for k, (x, y, apart, weaker) in enumerate(most):
            left = PAD + 2 * (WIDE + PAD) + (k % per) * (CLOSE + 8)
            up = top + (k // per) * (CLOSE + WORDS + 6)
            h, w, _ = r["pics"][0].shape
            near = (max(x - REACH, 0), max(y - REACH, 0), min(x + REACH + 1, w), min(y + REACH + 1, h))
            pic = Image.fromarray(r["pics"][0].astype(np.uint8)).crop(near)
            sheet.paste(pic.resize((pic.size[0] * zoom, pic.size[1] * zoom), Image.NEAREST), (left, up + WORDS))
            d.text((left, up), f"{'weaker' if weaker else 'stronger'} by {apart}", font=small, fill=(255, 255, 255))
            d.text((left, up + 14), f"at {x}, {y}", font=small, fill=(200, 200, 200))
        top += max(tall, 2 * (CLOSE + WORDS + 6)) + PAD
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    sheet.save(a.out, optimize=True)
    size = os.path.getsize(a.out)
    if size >= MOST_BYTES:
        os.remove(a.out)
        sys.exit(f"lone px sheet: {size} bytes is 3 MB or more: no sheet")
    print(f"lone px sheet: {a.out} {sheet.size[0]}x{sheet.size[1]}, {size} bytes")


if __name__ == "__main__":
    main()
