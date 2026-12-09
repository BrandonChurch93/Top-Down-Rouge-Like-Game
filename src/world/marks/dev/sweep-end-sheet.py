"""THE INNER END OF A SWEPT CONE'S EDGE, BEFORE BESIDE AFTER: the sheet of the lead's look (Q6's proof; the
lead's order of Dec 8, 2026, 3:12 PM MT: "MARKS 175, the sweep edges free square end in Vanes mark ... a
failing test first, ONE sha, ONE held sheet of before beside after proved to differ, for my look").

    python3 src/world/marks/dev/sweep-end-sheet.py --before <folder>[,<folder>] --after <folder>
        --before-words "<words>" --after-words "<words>" --land LA1 --windows wide,phoneUpright
        --cards V1,V5 --shots filled-03,filled-10,filled-25,filled-50,filled-90 --out <folder>
        [--reach 0.8] [--times 3] [--name "<words>"]

`--before`, `--after`: the stills and the FACTS.json of dev/sweep-still.mjs, shot `--held --lord` (the picture
held still, the lord standing where he stands in a fight) of one land, the same windows, cards and shots, by
two trees of the painter. ONE sheet: a row for each shot asked, and across it, for each window and card
asked, the picture BEFORE beside the picture AFTER. Each picture is cut from its still by one square box about
the fan's APEX (the apex is the picture's very middle; the box reaches `--reach` L from it each way, by the
still's own pixels in one L) and set `--times` times as large, each pixel a square of that many pixels (no
pixel of the still is blended with another).

PROVED before the sheet is written (differ.py, refuse_equal): every two pictures of one window that the sheet
draws differ, pixel for pixel; so each BEFORE differs from the AFTER beside it. Under each pair the sheet says
in how many pixels of the box the two differ.
REFUSED where the two folders are not one and the same scene: the FACTS of each two stills held against each
other (the apex, the two sides' ends, the pixels in one L, the window's size: equal), and the bare floor's
still of each window and card, which no tree of the painter paints on, equal in the two folders pixel for
pixel (the camera, the floor and the lord stand as they stood).

MEASURED from the stills (STATED by this tool; no test holds them), for EVERY window, card and shot the two
folders hold (not only those on the sheet), the whole still before against the whole still after:
  - how many pixels differ;
  - OUTSIDE THE CARD: of the pixels that differ, how far the farthest lies outside the card's own fan (the
    fan of FACTS.json: its apex, its two sides' ends; 0 inside it), in L. The painter's painted outline ends
    so far outside the card as its own outset says: this tool types no number of the game, the reader holds
    the number printed against it;
  - FAR FROM THE APEX: how many of them lie farther than `--reach` L from the apex (outside the sheet's box),
    and the size of the largest clump of those (pixels that touch, corners too): a line that moved, or a
    mark that was not there, is a clump as long as itself; a lone pixel is neither.
Every number is read from the pictures or from FACTS.json; none is a number of the game.
Reads PIL, numpy and cv2.
"""
import argparse
import json
import math
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from differ import refuse_equal, unlike  # noqa: E402

WHO = "sweep-end-sheet"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
GAP = 12
INK, DIM, BACK = (236, 236, 236), (170, 170, 170), (22, 22, 26)
# The house's words for a window (the sheets' names: "the computer", "the upright phone", ...).
WINDOWS = {"wide": "the computer", "phoneUpright": "the upright phone", "phoneSideways": "the sideways phone", "ipad": "the iPad"}
# What of a still's FACTS must be one and the same in the two folders.
SAME = ("width", "height", "pxPerL", "apex", "enters", "leaves", "rider", "tellTicks", "share", "name")


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        trial = (line + " " + word).strip()
        if draw.textlength(trial, font=f) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def facts(folders):
    out = {}
    for folder in folders:
        with open(os.path.join(folder, "FACTS.json")) as fh:
            for s in json.load(fh)["stills"]:
                key = (s["land"], s["window"], s["card"], s["shot"])
                if key in out:
                    raise SystemExit(f"{WHO}: REFUSED: {key} stands in two of the folders {folders}")
                out[key] = s
    return out


def pixels(path):
    return np.array(Image.open(path).convert("RGB"))


def outside_card(px, py, s):
    """How far each point lies outside the card's own fan (0 inside it) and how far from its apex, in pixels."""
    ax, ay = s["apex"]["x"], s["apex"]["y"]
    e = (s["enters"]["x"] - ax, s["enters"]["y"] - ay)
    l = (s["leaves"]["x"] - ax, s["leaves"]["y"] - ay)
    r = math.hypot(*e)
    ae, al = math.atan2(e[1], e[0]), math.atan2(l[1], l[0])
    d = (al - ae + math.pi) % (2 * math.pi) - math.pi
    # FACTS names the two sides' ends, not the way round: a fan of more than a half turn is not told from its
    # rest. The cards this tool is run on are narrower (the tool says the angle it read).
    mid, half = ae + d / 2, abs(d) / 2
    dx, dy = px - ax, py - ay
    dist = np.hypot(dx, dy)
    phi = (np.arctan2(dy, dx) - mid + math.pi) % (2 * math.pi) - math.pi

    def seg(bx, by):
        t = np.clip((dx * bx + dy * by) / (bx * bx + by * by), 0, 1)
        return np.hypot(dx - bx * t, dy - by * t)

    return np.where(np.abs(phi) <= half, np.maximum(0, dist - r), np.minimum(seg(*e), seg(*l))), dist, math.degrees(2 * half)


def measure(a, b, s, reach):
    """The whole still before against the whole still after."""
    diff = np.any(a != b, axis=-1)
    n = int(diff.sum())
    if n == 0:
        return None
    ys, xs = np.nonzero(diff)
    out, dist, angle = outside_card(xs + 0.5, ys + 0.5, s)
    k = s["pxPerL"]
    far = dist > reach * k
    clump = 0
    if far.any():
        mask = np.zeros(diff.shape, np.uint8)
        mask[ys[far], xs[far]] = 1
        count, _, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
        clump = int(stats[1:, cv2.CC_STAT_AREA].max()) if count > 1 else 0
    return {"differ": n, "outsideL": float(out.max()) / k, "far": int(far.sum()), "clump": clump, "angle": angle}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", required=True)
    ap.add_argument("--after", required=True)
    ap.add_argument("--before-words", required=True, help="the tree the stills before were shot by, in words")
    ap.add_argument("--after-words", required=True, help="the tree the stills after were shot by, in words")
    ap.add_argument("--land", required=True)
    ap.add_argument("--windows", required=True)
    ap.add_argument("--cards", required=True)
    ap.add_argument("--shots", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--reach", type=float, default=0.8, help="the tool's own: how far the box reaches from the apex each way, in L")
    ap.add_argument("--times", type=int, default=3, help="the tool's own: how many times as large each picture is set")
    ap.add_argument("--name", default="", help="words set into the file's name")
    args = ap.parse_args()
    windows, cards, shots = args.windows.split(","), args.cards.split(","), args.shots.split(",")
    before, after = facts(args.before.split(",")), facts(args.after.split(","))
    if set(before) != set(after):
        raise SystemExit(f"{WHO}: REFUSED: the two folders do not hold the same stills: {sorted(set(before) ^ set(after))[:6]}")

    # One and the same scene, and the whole-still measure of every still the folders hold.
    floors, rows, least, worst, far_all, clump_all = 0, [], None, 0.0, 0, 0
    for key in sorted(after):
        a, b = after[key], before[key]
        for f in SAME:
            if a.get(f) != b.get(f):
                raise SystemExit(f"{WHO}: REFUSED: {key}: `{f}` is {b.get(f)} before and {a.get(f)} after: not one scene")
        pa, pb = pixels(a["file"]), pixels(b["file"])
        if pa.shape != pb.shape:
            raise SystemExit(f"{WHO}: REFUSED: {key}: two sizes")
        if a["shot"] == "floor":
            how = unlike(pa, pb)
            if how is not None:
                raise SystemExit(f"{WHO}: REFUSED: {key}: the bare floor's still is not one and the same in the two folders ({how}): not one scene")
            floors += 1
            continue
        m = measure(pa, pb, a, args.reach)
        if m is None:
            raise SystemExit(f"{WHO}: REFUSED: {key}: the still before and the still after are one and the same picture, pixel for pixel")
        rows.append((key, m))
        least = m["differ"] if least is None else min(least, m["differ"])
        worst, far_all, clump_all = max(worst, m["outsideL"]), far_all + m["far"], max(clump_all, m["clump"])
    print(f"{WHO}: one scene: {floors} stills of the bare floor equal pixel for pixel in the two folders; the FACTS of {len(rows) + floors} stills equal ({', '.join(SAME)})")
    print(f"{WHO}: MEASURED, the whole still before against the whole still after: land window card shot | the card's angle read | px that differ | the farthest of them outside the card (L) | of them farther than {args.reach} L from the apex | the largest clump of those (px)")
    for key, m in rows:
        print(f"{WHO}:   {' '.join(key)} | {m['angle']:.1f} deg | {m['differ']} | {m['outsideL']:.3f} | {m['far']} | {m['clump']}")
    print(f"{WHO}: MEASURED over {len(rows)} stills with a mark: the fewest px that differ in one still {least}; the farthest px that differs outside the card {worst:.3f} L; "
          f"farther than {args.reach} L from the apex {far_all} px in all, the largest clump of them {clump_all} px")

    # The sheet's pictures.
    cols = [(w, c) for w in windows for c in cards]
    crops, proof = {}, []
    for w in windows:
        named = []
        for c in cards:
            for shot in shots:
                key = (args.land, w, c, shot)
                if key not in after:
                    raise SystemExit(f"{WHO}: REFUSED: no still of {key}")
                s = after[key]
                side = int(round(args.reach * s["pxPerL"]))
                cx, cy = int(round(s["apex"]["x"])), int(round(s["apex"]["y"]))
                box = (cx - side, cy - side, cx + side, cy + side)
                if box[0] < 0 or box[1] < 0 or box[2] > s["width"] or box[3] > s["height"]:
                    raise SystemExit(f"{WHO}: REFUSED: {key}: the box {box} leaves the still")
                for which, table in (("before", before), ("after", after)):
                    crop = np.array(Image.open(table[key]["file"]).convert("RGB").crop(box))
                    crops[(w, c, shot, which)] = crop
                    named.append((f"{w} {c} {shot} {which}", crop))
        proof += refuse_equal(named, WHO)
    for line in proof:
        print(line)
    print(f"{WHO}: PROVED: {len(proof)} pairs of the sheet's {len(crops)} pictures differ (every two of one window)")

    # The lay.
    t = args.times
    f_head, f_col, f_small = font(26, True), font(17, True), font(15)
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    left = 150
    widths = {w: crops[(w, cards[0], shots[0], "before")].shape[1] * t for w in windows}
    x_of, x = {}, left
    for w, c in cols:
        x_of[(w, c)] = x
        x += 2 * widths[w] + GAP + 2 * GAP
    sheet_w = x - GAP
    row_h = max(widths.values())
    head = (f"The inner end of a swept cone's edge, BEFORE beside AFTER. {after[(args.land, windows[0], cards[0], shots[0])]['land']}, the picture held still, "
            f"the lord standing. BEFORE: {args.before_words}. AFTER: {args.after_words}. Each picture is cut from its still by one box about the fan's apex "
            f"(the apex is the picture's very middle; the box reaches {args.reach} L from it each way) and set {t} times as large, each pixel a square. "
            f"Proved before the sheet was written: every two pictures of one window differ pixel for pixel; under each pair, in how many pixels of the box. "
            f"The bare floor's stills of the two trees are one and the same, pixel for pixel.")
    head_lines = wrap(probe, head, f_small, sheet_w - 2 * GAP)
    top = GAP + 34 + len(head_lines) * 20 + GAP
    col_h = 46
    foot_h = 22
    sheet_h = top + col_h + len(shots) * (row_h + foot_h + GAP) + GAP
    sheet = Image.new("RGB", (sheet_w, sheet_h), BACK)
    draw = ImageDraw.Draw(sheet)
    draw.text((GAP, GAP), "The swept edge's inner end: carried back to under the rim's pale line", font=f_head, fill=INK)
    for i, line in enumerate(head_lines):
        draw.text((GAP, GAP + 34 + i * 20), line, font=f_small, fill=DIM)
    for w, c in cols:
        s = after[(args.land, w, c, shots[0])]
        x = x_of[(w, c)]
        draw.text((x, top), f"{WINDOWS.get(w, w)}, {c} {s['name']}", font=f_col, fill=INK)
        draw.text((x, top + 22), "BEFORE", font=f_small, fill=DIM)
        draw.text((x + widths[w] + GAP, top + 22), "AFTER", font=f_small, fill=DIM)
    y = top + col_h
    for shot in shots:
        s = after[(args.land, windows[0], cards[0], shot)]
        hundredths = round(s["share"] * 100)
        for i, line in enumerate(wrap(probe, f"{hundredths} hundredths of the tell ({round(s['share'] * s['tellTicks'])} of {s['tellTicks']} ticks on {cards[0]})", f_small, left - 2 * GAP)):
            draw.text((GAP, y + i * 20), line, font=f_small, fill=INK)
        for w, c in cols:
            x = x_of[(w, c)]
            pair = []
            for j, which in enumerate(("before", "after")):
                crop = crops[(w, c, shot, which)]
                pair.append(crop)
                big = Image.fromarray(crop).resize((crop.shape[1] * t, crop.shape[0] * t), Image.NEAREST)
                sheet.paste(big, (x + j * (widths[w] + GAP), y))
            draw.text((x, y + widths[w] + 3), f"differ: {unlike(pair[0], pair[1])}", font=f_small, fill=DIM)
        y += row_h + foot_h + GAP
    os.makedirs(args.out, exist_ok=True)
    words = args.name or f"the swept edge's inner end before beside after, {' and '.join(cards)}, {', '.join(WINDOWS.get(w, w) for w in windows)}"
    path = os.path.join(args.out, f"Dusk Knight - {words}, HELD - {sheet.width}x{sheet.height}.png")
    sheet.save(path)
    back = Image.open(path)
    if back.size != (sheet.width, sheet.height) or f"{back.width}x{back.height}" not in os.path.basename(path):
        raise SystemExit(f"{WHO}: REFUSED: the sheet's name does not say the size read back from it")
    print(f"{WHO}: {path} ({back.width} x {back.height}, read back)")


if __name__ == "__main__":
    main()
