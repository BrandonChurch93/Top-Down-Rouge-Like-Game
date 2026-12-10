"""THE CUT CONE'S CURE: a cone cut by a stand-in stone, before and after, on the drawn stills (MARKS 58).

    python3 src/world/marks/dev/cut-cone-sheet.py --before <dir> --after <dir> --window wide --card W2 --shot today-50 --said <words> --out <file.png>

Reads the stills of dev/sweep-still.mjs --stone (the stone is hand-set: no card lays one) of two revs of the
marks' source: the same land, window, card and shot in each folder, and the floor's still beside each. A px
OF THE FILL is one a still differs in from its floor. THE PROOF: the two stills differ (the tool writes no
sheet where they are one picture), and of the px they differ in it says how many are bare floor in the one
and of the fill in the other, each way. The sheet: above, the cone in both at true size; below, the box about
the most of the px that differ at 600 percent, each of them ringed. It writes no sheet of 3 MB or more.
Reads PIL and numpy. Every number is read from the pictures; the zoom and the margins are the tool's own.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ZOOM, MARGIN, PAD, MOST_BYTES = 6, 14, 24, 3_000_000
# The widest and the highest the zoomed box may be, in px of the still: a box about px that lie far apart is cut to its first part.
BOX_MOST = (150, 110)


def main():
    ap = argparse.ArgumentParser()
    for w in ("before", "after", "window", "card", "shot", "said", "out"):
        ap.add_argument("--" + w, required=True)
    ap.add_argument("--land", default="LA1")
    a = ap.parse_args()
    name = lambda d, shot: os.path.join(d, f"{a.land}-{a.window}-{a.card}-{shot}.png")
    pics = {k: Image.open(name(d, a.shot)).convert("RGB") for k, d in (("before", a.before), ("after", a.after))}
    floors = {k: np.asarray(Image.open(name(d, "floor")).convert("RGB")).astype(int) for k, d in (("before", a.before), ("after", a.after))}
    arr = {k: np.asarray(p).astype(int) for k, p in pics.items()}
    if arr["before"].shape != arr["after"].shape:
        sys.exit("cut cone sheet: the two stills are not of one size")
    if not np.array_equal(floors["before"], floors["after"]):
        sys.exit("cut cone sheet: the two floors are not one picture: the stills are not of one place")
    differ = np.abs(arr["before"] - arr["after"]).max(axis=2) > 0
    ys, xs = np.nonzero(differ)
    if len(xs) == 0:
        sys.exit("cut cone sheet: the two stills are one picture, px for px: no sheet")
    fill = {k: np.abs(arr[k] - floors[k]).max(axis=2) > 0 for k in arr}
    gained = int((differ & ~fill["before"] & fill["after"]).sum())
    lost = int((differ & fill["before"] & ~fill["after"]).sum())
    both = int((differ & fill["before"] & fill["after"]).sum())
    places = sorted(zip(xs.tolist(), ys.tolist()))
    print(f"cut cone sheet: {a.window} {a.card} {a.shot}: {len(xs)} px differ; bare floor before and of the fill after: {gained}; of the fill before and bare after: {lost}; of the fill in both, another colour: {both}")
    print("cut cone sheet: the px: " + ", ".join(f"{x},{y}" for x, y in places))
    print(f"cut cone sheet: px of the fill, before {int(fill['before'].sum())}, after {int(fill['after'].sum())}")
    # The cone's box at true size: all the px of the fill.
    fy, fx = np.nonzero(fill["before"] | fill["after"])
    h, w = differ.shape
    box = (max(0, fx.min() - MARGIN), max(0, fy.min() - MARGIN), min(w, fx.max() + MARGIN), min(h, fy.max() + MARGIN))
    # The zoomed box: no larger than BOX_MOST, laid where it holds the most of the px that differ.
    def held(bx, by):
        return sum(1 for x, y in places if bx <= x < bx + BOX_MOST[0] and by <= y < by + BOX_MOST[1])
    corners = [(max(0, x - MARGIN - dx), max(0, y - MARGIN - dy)) for x, y in places for dx in (0, BOX_MOST[0] - 2 * MARGIN) for dy in (0, BOX_MOST[1] - 2 * MARGIN)]
    zx0, zy0 = max(corners, key=lambda c: held(*c))
    zbox = (zx0, zy0, min(w, zx0 + BOX_MOST[0]), min(h, zy0 + BOX_MOST[1]))
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
    cw, ch = box[2] - box[0], box[3] - box[1]
    zw, zh = (zbox[2] - zbox[0]) * ZOOM, (zbox[3] - zbox[1]) * ZOOM
    col = max(cw, zw)
    W = PAD * 3 + col * 2
    H = PAD * 2 + 78 + ch + 34 + zh + PAD
    sheet = Image.new("RGB", (W, H), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD - 8), a.said, font=font, fill=(235, 235, 230))
    inbox = sum(1 for x, y in places if zbox[0] <= x < zbox[2] and zbox[1] <= y < zbox[3])
    d.text((PAD, PAD + 18), f"HAND-SET: the stone's strip is a stand-in of the dev page. MEASURED on these stills (software drawing): {len(xs)} px differ; {gained} bare floor before, of the wash after; {lost} the other way.", font=small, fill=(200, 200, 195))
    for i, k in enumerate(("before", "after")):
        x = PAD + i * (col + PAD)
        d.text((x, PAD + 46), f"{k.upper()}, at true size", font=small, fill=(235, 235, 230))
        sheet.paste(pics[k].crop(box), (x, PAD + 70))
        y = PAD + 70 + ch + 10
        d.text((x, y), f"{k.upper()}, {ZOOM * 100} percent: the px that differ are ringed ({inbox} of {len(xs)} in this box)", font=small, fill=(235, 235, 230))
        z = pics[k].crop(zbox).resize((zw, zh), Image.NEAREST)
        zd = ImageDraw.Draw(z)
        for px, py in places:
            if zbox[0] <= px < zbox[2] and zbox[1] <= py < zbox[3]:
                cx, cy = (px - zbox[0]) * ZOOM, (py - zbox[1]) * ZOOM
                zd.rectangle((cx - 5, cy - 5, cx + ZOOM + 4, cy + ZOOM + 4), outline=(255, 255, 255), width=1)
        sheet.paste(z, (x, y + 24))
    out = a.out.replace("{W}", str(W)).replace("{H}", str(H))
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    if size >= MOST_BYTES:
        os.remove(out)
        sys.exit(f"cut cone sheet: {size} bytes, 3 MB or more: no sheet")
    print(f"cut cone sheet: {out} {W}x{H}, {size} bytes")


main()
