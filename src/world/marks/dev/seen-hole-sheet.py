"""THE HOLE OF A MARK THAT HURTS, as it is seen, before and after, on the drawn stills (tests/world/marks/hole-hurt.test.ts).

    python3 src/world/marks/dev/seen-hole-sheet.py --row "<words>|<before dir>|<after dir>|<stem>" [--row ...] --said <words> [--note <words>] [--near <px>] --out <file.png>

Reads the stills of dev/sweep-still.mjs of two revs of the marks' source: for each row the same still
(<stem>.png: land, window, card and shot) in each folder, and the floor's still beside each
(<land>-<window>-<card>-floor.png). A px IS PAINTED where a still differs from its floor.
THE PROOF: the two stills of every row differ (the tool writes no sheet where a row's two are one picture),
and it says, of the px they differ in, how many are bare before and painted after, and the other way.
The sheet, a row each: the whole mark BEFORE and AFTER, the box about all its paint in either still, both at
one size, and a third picture of the same box where each px bare before and painted after is laid white and
each px the other way red, on the floor darkened. It writes no sheet of 3 MB or more. Reads PIL and numpy.
With --near <px> the box of a row is laid about the px that CHANGE, that many px of the still to each side,
in the place of the whole mark (the stills of dev/closing-still.mjs: tests/world/marks/closing-hole.test.ts).
Every number is read from the pictures; the margins and the widths of the sheet are the tool's own. No size
of the game is typed here.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

PAD, MOST_BYTES = 24, 3_000_000
# The width of each of the three pictures of a row, in px of the sheet, and the margin about the paint, in px of the still.
WIDE, ABOUT = 520, 24


def load(path):
    return np.asarray(Image.open(path).convert("RGB")).astype(int)


def row_of(words, before, after, stem):
    floor_name = "-".join(stem.split("-")[:3]) + "-floor.png"
    floors = [load(os.path.join(d, floor_name)) for d in (before, after)]
    if floors[0].shape != floors[1].shape or not np.array_equal(floors[0], floors[1]):
        sys.exit(f"seen hole sheet: {stem}: the two floors are not one picture: the stills are not of one place")
    pics = [load(os.path.join(d, stem + ".png")) for d in (before, after)]
    if pics[0].shape != pics[1].shape:
        sys.exit(f"seen hole sheet: {stem}: the two stills are not of one size")
    differ = np.abs(pics[0] - pics[1]).max(axis=2) > 0
    count = int(differ.sum())
    if count == 0:
        sys.exit(f"seen hole sheet: {stem}: the two stills are one picture, px for px: no sheet")
    painted = [np.abs(p - floors[0]).max(axis=2) > 0 for p in pics]
    gained = differ & ~painted[0] & painted[1]
    lost = differ & painted[0] & ~painted[1]
    both = int((differ & painted[0] & painted[1]).sum())
    said = (f"{words}: {count} px differ: {int(gained.sum())} bare before and painted after, {int(lost.sum())} the other way, "
            f"{both} painted in both; painted px in the whole still: {int(painted[0].sum())} before, {int(painted[1].sum())} after")
    print("seen hole sheet: " + stem + ": " + said)
    return {"said": said, "pics": pics, "floor": floors[0], "painted": painted[0] | painted[1], "gained": gained, "lost": lost, "changed": differ}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--row", action="append", required=True)
    ap.add_argument("--said", required=True)
    ap.add_argument("--note", default="")
    ap.add_argument("--near", type=int, default=0)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    rows = []
    for r in a.row:
        parts = r.split("|")
        if len(parts) != 4:
            sys.exit("seen hole sheet: a row is <words>|<before dir>|<after dir>|<stem>")
        rows.append(row_of(*parts))
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
        small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
    except OSError:
        font = small = ImageFont.load_default()
    crops = []
    for r in rows:
        ys, xs = np.nonzero((r["gained"] | r["lost"] | r["changed"]) if a.near > 0 else r["painted"])
        h, w = r["painted"].shape
        about = a.near if a.near > 0 else ABOUT
        box = (max(int(xs.min()) - about, 0), max(int(ys.min()) - about, 0), min(int(xs.max()) + about, w), min(int(ys.max()) + about, h))
        scale = WIDE / (box[2] - box[0])
        crops.append((box, scale, int(round((box[3] - box[1]) * scale))))
    head = PAD + 20 + 18 + (18 if a.note else 0) + 10
    width = PAD + 3 * (WIDE + PAD)
    height = head + sum(c[2] + 22 + PAD for c in crops)
    sheet = Image.new("RGB", (width, height), (20, 20, 24))
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), a.said, font=font, fill=(255, 255, 255))
    d.text((PAD, PAD + 20), "MEASURED on these stills (software drawing). " + (f"The mark about the px that change ({a.near} px of the still to each side)" if a.near > 0 else "The whole mark") + " BEFORE and AFTER at one size; at the right each px bare before and painted after in white, each the other way in red.", font=small, fill=(200, 200, 200))
    if a.note:
        d.text((PAD, PAD + 38), a.note, font=small, fill=(200, 200, 200))
    top = head
    for r, (box, scale, tall) in zip(rows, crops):
        d.text((PAD, top), r["said"] + f" (shown at {scale * 100:.0f} percent)", font=small, fill=(255, 255, 255))
        top += 22
        gain = (r["floor"] // 3).astype(np.uint8)
        gain[r["gained"]] = (255, 255, 255)
        gain[r["lost"]] = (255, 40, 40)
        shown = [r["pics"][0].astype(np.uint8), r["pics"][1].astype(np.uint8), gain]
        for j, pic in enumerate(shown):
            left = PAD + j * (WIDE + PAD)
            kind = Image.LANCZOS if scale < 1 else Image.NEAREST
            sheet.paste(Image.fromarray(pic).crop(box).resize((WIDE, tall), kind if j < 2 else Image.NEAREST), (left, top))
            d.text((left + 6, top + 4), ("BEFORE", "AFTER", "THE PX THAT CHANGE")[j], font=small, fill=(255, 255, 255))
        top += tall + PAD
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    sheet.save(a.out, optimize=True)
    size = os.path.getsize(a.out)
    if size >= MOST_BYTES:
        os.remove(a.out)
        sys.exit(f"seen hole sheet: {size} bytes is 3 MB or more: no sheet")
    print(f"seen hole sheet: {a.out} {sheet.size[0]}x{sheet.size[1]}, {size} bytes")


if __name__ == "__main__":
    main()
