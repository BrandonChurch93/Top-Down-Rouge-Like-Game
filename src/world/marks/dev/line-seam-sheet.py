"""THE TWO EDGE LINES OF A DANGER MARK, before and after, on the drawn stills (tests/world/marks/line-join.test.ts).

    python3 src/world/marks/dev/line-seam-sheet.py --row "<words>|<before dir>|<after dir>|<stem>" [--row ...] --said <words> [--note <words>] --out <file.png>

Reads the stills of dev/sweep-still.mjs of two revs of the marks' source: for each row the same still
(<stem>.png: land, window, card and shot) in each folder, and the floor's still beside each
(<land>-<window>-<card>-floor.png). A px IS PAINTED where a still differs from its floor; a BARE RINGED px
is one not painted of whose 24 neighbours (two px each way) at least 20 are: floor that shows through paint.
THE PROOF: the two stills of every row differ (the tool writes no sheet where a row's two are one picture),
and it says, of the px they differ in, how many are bare before and painted after, and the other way, and
how many bare ringed px each still holds. The sheet, a row each: at the left the mark at a reduced size with
the box marked; then the box about the most of the px that differ, before and after, enlarged, each such px
ringed. It writes no sheet of 3 MB or more. Reads PIL and numpy. Every number is read from the pictures; the
zoom, the box and the margins are the tool's own. No size of the game is typed here.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ZOOM, PAD, MOST_BYTES = 8, 24, 3_000_000
# The box enlarged, in px of the still, and the width of the reduced picture at the left, in px of the sheet.
BOX = (110, 44)
SMALL = 300
# Of the 24 neighbours of a bare px, how many must be painted for it to be ringed.
RINGED = 20


def near(mask, k=2):
    count = np.zeros(mask.shape, int)
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            count += np.roll(np.roll(mask, dy, 0), dx, 1)
    return count


def load(path):
    return np.asarray(Image.open(path).convert("RGB")).astype(int)


def row_of(words, before, after, stem):
    floor_name = "-".join(stem.split("-")[:3]) + "-floor.png"
    floors = [load(os.path.join(d, floor_name)) for d in (before, after)]
    if floors[0].shape != floors[1].shape or not np.array_equal(floors[0], floors[1]):
        sys.exit(f"line seam sheet: {stem}: the two floors are not one picture: the stills are not of one place")
    pics = [load(os.path.join(d, stem + ".png")) for d in (before, after)]
    if pics[0].shape != pics[1].shape:
        sys.exit(f"line seam sheet: {stem}: the two stills are not of one size")
    differ = np.abs(pics[0] - pics[1]).max(axis=2) > 0
    ys, xs = np.nonzero(differ)
    if len(xs) == 0:
        sys.exit(f"line seam sheet: {stem}: the two stills are one picture, px for px: no sheet")
    painted = [np.abs(p - floors[0]).max(axis=2) > 0 for p in pics]
    ringed = [(~p) & (near(p) >= RINGED) for p in painted]
    gained = int((differ & ~painted[0] & painted[1]).sum())
    lost = int((differ & painted[0] & ~painted[1]).sum())
    both = int((differ & painted[0] & painted[1]).sum())
    # The box about the most of the px that differ: the best of the boxes with one of them at its middle.
    best, at = -1, (int(xs[0]), int(ys[0]))
    for x, y in zip(xs.tolist(), ys.tolist()):
        inside = int(((np.abs(xs - x) <= BOX[0] // 2) & (np.abs(ys - y) <= BOX[1] // 2)).sum())
        if inside > best:
            best, at = inside, (x, y)
    h, w = differ.shape
    x0 = min(max(at[0] - BOX[0] // 2, 0), w - BOX[0])
    y0 = min(max(at[1] - BOX[1] // 2, 0), h - BOX[1])
    said = (f"{words}: {len(xs)} px differ: {gained} bare before and painted after, {lost} the other way, {both} painted in both; "
            f"bare ringed px in the whole still: {int(ringed[0].sum())} before, {int(ringed[1].sum())} after")
    print("line seam sheet: " + stem + ": " + said)
    print("line seam sheet: the px: " + ", ".join(f"{x},{y}" for x, y in zip(xs.tolist(), ys.tolist())))
    return {"said": said, "pics": pics, "painted": painted[0] | painted[1], "differ": list(zip(xs.tolist(), ys.tolist())), "box": (x0, y0), "inside": best}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--row", action="append", required=True)
    ap.add_argument("--said", required=True)
    ap.add_argument("--note", default="")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    rows = []
    for r in a.row:
        parts = r.split("|")
        if len(parts) != 4:
            sys.exit("line seam sheet: a row is <words>|<before dir>|<after dir>|<stem>")
        rows.append(row_of(*parts))
    try:
        font = ImageFont.truetype("DejaVuSans.ttf", 15)
        small = ImageFont.truetype("DejaVuSans.ttf", 12)
    except OSError:
        font = small = ImageFont.load_default()
    bw, bh = BOX[0] * ZOOM, BOX[1] * ZOOM
    row_h = bh + 44
    width = PAD * 4 + SMALL + bw * 2
    head = 58 if a.note else 40
    height = PAD * 2 + head + row_h * len(rows)
    sheet = Image.new("RGB", (width, height), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD - 8), a.said, font=font, fill=(235, 235, 230))
    d.text((PAD, PAD + 14), f"MEASURED on these stills (software drawing). Left: the mark, reduced, the box marked. Then the box at {ZOOM * 100} percent, BEFORE and AFTER: each px that differs is ringed.", font=small, fill=(200, 200, 195))
    if a.note:
        d.text((PAD, PAD + 32), a.note, font=small, fill=(200, 200, 195))
    for k, r in enumerate(rows):
        top = PAD + head + row_h * k
        d.text((PAD, top), r["said"], font=small, fill=(235, 235, 230))
        top += 20
        # The mark, reduced: the box about all its paint in either still.
        py, px = np.nonzero(r["painted"])
        mx0, my0, mx1, my1 = int(px.min()), int(py.min()), int(px.max()) + 1, int(py.max()) + 1
        scale = min(SMALL / (mx1 - mx0), bh / (my1 - my0))
        after = Image.fromarray(r["pics"][1].astype(np.uint8))
        whole = after.crop((mx0, my0, mx1, my1)).resize((max(1, round((mx1 - mx0) * scale)), max(1, round((my1 - my0) * scale))), Image.LANCZOS)
        sheet.paste(whole, (PAD, top))
        x0, y0 = r["box"]
        d.rectangle((PAD + (x0 - mx0) * scale, top + (y0 - my0) * scale, PAD + (x0 + BOX[0] - mx0) * scale, top + (y0 + BOX[1] - my0) * scale), outline=(255, 255, 255))
        for j in (0, 1):
            left = PAD * 2 + SMALL + (bw + PAD) * j
            pic = Image.fromarray(r["pics"][j].astype(np.uint8)).crop((x0, y0, x0 + BOX[0], y0 + BOX[1])).resize((bw, bh), Image.NEAREST)
            sheet.paste(pic, (left, top))
            for x, y in r["differ"]:
                if x0 <= x < x0 + BOX[0] and y0 <= y < y0 + BOX[1]:
                    d.rectangle((left + (x - x0) * ZOOM - 3, top + (y - y0) * ZOOM - 3, left + (x - x0 + 1) * ZOOM + 2, top + (y - y0 + 1) * ZOOM + 2), outline=(255, 255, 255))
            d.text((left + 6, top + 4), ("BEFORE" if j == 0 else "AFTER") + f" ({r['inside']} of {len(r['differ'])} in the box)", font=small, fill=(255, 255, 255))
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    sheet.save(a.out, optimize=True)
    size = os.path.getsize(a.out)
    if size >= MOST_BYTES:
        os.remove(a.out)
        sys.exit(f"line seam sheet: {size} bytes is 3 MB or more: no sheet")
    print(f"line seam sheet: {a.out} {sheet.size[0]}x{sheet.size[1]}, {size} bytes")


if __name__ == "__main__":
    main()
