# The sheet of the cut ends of a mark's edge lines, before and after the fade (the lead's order of Dec 7,
# 2026, 3:12 AM MT: "one sheet: the knight and a maker before and after, palest and darkest floor, computer
# and upright phone at true size"), from the stills of dev/edge-still.mjs run on two trees:
#   python3 -B src/world/marks/dev/edge-sheet.py --before <dir> --after <dir> --out <file.png> [--word "..."]
# For each place and window: where the mark's outline leaves the knight's box toward the hound, and where it
# leaves the hound's box toward the knight (the two ends that lie under the weapon's look), each BEFORE and
# AFTER, enlarged (every pixel a square, nothing smoothed) and at TRUE SIZE beside.
# IT PROVES THE STILLS DIFFER before it writes: every pair of cells is counted pixel by pixel and a pair with
# no pixel changed stops the sheet; the counts are written on the sheet. It also says how far the farthest
# changed pixel of the whole still lies from the nearer of the two boxes.
# The boxes are the VIEW's own (FACTS.json: read from the page after the picture was drawn).
# --crowd: the sheet of the LIST of boxes (the same order, row (2): "both lines are to be left out of the box
# of EVERY body laid in the picture and of every health mark"), from stills made with --crowd: two cells a
# still, each about a foe of the crowd and his health mark; the farthest changed pixel is measured from the
# nearest of ALL the boxes the view says (the knight's, the maker's and the list's).
import argparse
import json
import math
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own: how many times a cell is enlarged; half a cell's side in L of the world; the gaps in px.
TIMES = 3
HALF_L = 0.62
# Of --crowd: half a cell's side in L; how far above a foe's feet its middle lies, in L; which two foes of the crowd, counted from 0.
CROWD_HALF_L = 0.8
CROWD_UP_L = 0.3
CROWD_CELLS = (1, 4)
GAP = 10
EDGE = 18
INK = (20, 20, 24)
PAPER = (244, 242, 236)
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


def crossings(c, r, box):
    """Where the circle about c of the radius r crosses the sides of a box: points on the sides."""
    pts = []
    for x in (box["x0"], box["x1"]):
        d = r * r - (x - c[0]) ** 2
        if d >= 0:
            for s in (-1, 1):
                y = c[1] + s * math.sqrt(d)
                if box["y0"] <= y <= box["y1"]:
                    pts.append((x, y))
    for y in (box["y0"], box["y1"]):
        d = r * r - (y - c[1]) ** 2
        if d >= 0:
            for s in (-1, 1):
                x = c[0] + s * math.sqrt(d)
                if box["x0"] <= x <= box["x1"]:
                    pts.append((x, y))
    return pts


def out_of(box, x, y):
    return max(box["x0"] - x, x - box["x1"], box["y0"] - y, y - box["y1"], 0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", required=True)
    ap.add_argument("--after", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--word", default="")
    ap.add_argument("--note", action="append", default=[])
    ap.add_argument("--crowd", action="store_true")
    a = ap.parse_args()
    fb = json.load(open(a.before + "/FACTS.json"))
    fa = json.load(open(a.after + "/FACTS.json"))
    key = lambda s: (s["name"], s["window"], s["shot"])
    before = {key(s): s for s in fb["stills"]}
    after = {key(s): s for s in fa["stills"]}
    rows = []
    measured = []
    for window in WINDOWS:
        for name in ("pale", "dark"):
            k = (name, window, "crowd" if a.crowd else "cut")
            if k not in before or k not in after:
                continue
            sb, sa = before[k], after[k]
            for f in ("rider", "maker", "pxPerL", "width", "height"):
                if sb[f] != sa[f]:
                    sys.exit(f"edge sheet: {k}: the two stills do not agree on {f}: the lay moved between the trees")
            ib = Image.open(a.before + "/" + sb["file"].split("/")[-1]).convert("RGB")
            ia = Image.open(a.after + "/" + sa["file"].split("/")[-1]).convert("RGB")
            px = sa["pxPerL"]
            mid = (sa["at"][2]["x"], sa["at"][2]["y"])
            hound = (sa["at"][1]["x"], sa["at"][1]["y"])
            r = math.hypot(hound[0] - mid[0], hound[1] - mid[1])
            # The knight's end toward the hound, and the hound's end toward the knight.
            boxes = [sa["rider"], sa["maker"]]
            if a.crowd:
                if not sa.get("cover"):
                    sys.exit(f"edge sheet: {k}: the view of the AFTER still says no list of boxes")
                if sb.get("cover") != sa["cover"]:
                    sys.exit(f"edge sheet: {k}: the two stills do not agree on the list of boxes: the lay moved between the trees")
                boxes += sa["cover"]
                foes = sa["at"][3:]
                places = [(f"foe {i + 1} of {len(foes)} and his health mark", (foes[i]["x"], foes[i]["y"] - CROWD_UP_L * px)) for i in CROWD_CELLS]
                half = round(CROWD_HALF_L * px)
            else:
                kc = crossings(mid, r, sa["rider"])
                mc = crossings(mid, r, sa["maker"])
                if not kc or not mc:
                    sys.exit(f"edge sheet: {k}: the outline does not cross both boxes ({len(kc)} and {len(mc)} places)")
                rider_mid = ((sa["rider"]["x0"] + sa["rider"]["x1"]) / 2, (sa["rider"]["y0"] + sa["rider"]["y1"]) / 2)
                kp = min(kc, key=lambda p: math.hypot(p[0] - hound[0], p[1] - hound[1]))
                mp = min(mc, key=lambda p: math.hypot(p[0] - rider_mid[0], p[1] - rider_mid[1]))
                places = [("the knight", kp), ("the maker", mp)]
                half = round(HALF_L * px)
            cells = []
            for word, p in places:
                box = (round(p[0]) - half, round(p[1]) - half, round(p[0]) + half, round(p[1]) + half)
                cb, ca = ib.crop(box), ia.crop(box)
                changed = sum(1 for v in ImageChops.difference(cb, ca).convert("L").getdata() if v)
                if changed == 0:
                    sys.exit(f"edge sheet: {k}, {word}: BEFORE and AFTER are one picture, pixel for pixel: no sheet is written")
                cells.append((word, cb, ca, changed))
            # The whole still: how many pixels changed, and how far the farthest lies from the nearer box.
            diff = ImageChops.difference(ib, ia).convert("L")
            bb = diff.getbbox()
            far = 0.0
            total = 0
            if bb:
                d = diff.crop(bb)
                w = d.width
                for i, v in enumerate(d.getdata()):
                    if v:
                        total += 1
                        x, y = bb[0] + i % w + 0.5, bb[1] + i // w + 0.5
                        far = max(far, min(out_of(b, x, y) for b in boxes))
            measured.append(f"{name} floor, {WINDOWS[window]}: {cells[0][3]} px changed in {'the first cell' if a.crowd else "the knight's cell"}, {cells[1][3]} in {'the second' if a.crowd else "the maker's"}; {total} in the whole still, the farthest {far:.1f} px ({far / px:.3f} L) from the nearer box; the card: {sb['draws']} draws {sb['indices']} indices before, {sa['draws']} draws {sa['indices']} indices after")
            rows.append((f"{name.upper()} FLOOR ({sa['floor']}), {WINDOWS[window]} {sa['width']}x{sa['height']}, {px:.1f} px to one L", cells, half * 2))
    if not rows:
        sys.exit("edge sheet: no pair of stills")
    f_title, f_text, f_small, f_head = font(22, True), font(15), font(13), font(15, True)
    widest = max(side for _, _, side in rows)
    width = EDGE * 2 + 4 * widest * TIMES + 4 * widest + 8 * GAP
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    notes = [
        "HELD: the picture is held still (the Screen shake handed as none). HAND-SET (dev/edge-lay.ts): the knight, a hound on the outline of his own live disk (its maker), one cut of the Greatsword over both"
        + (", and a crowd of elite hounds on the same outline, each with his health mark. " if a.crowd else ". ") + "The boxes are the VIEW's own.",
        f"BEFORE: {a.note[0] if a.note else 'the painter before the cure'}. AFTER: {a.note[1] if len(a.note) > 1 else 'this tree'}. Drawn in {fa.get('drawing', 'UNKNOWN')}: the GPU is UNKNOWN.",
        f"Each end: BEFORE and AFTER at {TIMES * 100} percent (every pixel a square), then the same two at TRUE SIZE. A cell is {(CROWD_HALF_L if a.crowd else HALF_L) * 2:.2f} L square about {'a foe of the crowd and his health mark' if a.crowd else 'the place the outline leaves the box'}.",
        "MEASURED by this script before it wrote the sheet (a pair with no pixel changed stops it):",
    ] + measured + ([a.word] if a.word else [])
    wrapped = [wrap(probe, n, f_text, width - EDGE * 2) for n in notes]
    title = "Dusk Knight - a mark's edge lines at the knight's and the maker's box, before and after the fade"
    if a.crowd:
        title = "Dusk Knight - a mark's edge lines over a crowd and its health marks, before and after the list of boxes"
    while probe.textlength(title, font=f_title) > width - EDGE * 2:
        f_title = font(f_title.size - 1, True)
    head_h = 46 + sum(len(w) * 20 + 6 for w in wrapped) + 8
    row_hs = [26 + 20 + side * TIMES + GAP for _, _, side in rows]
    height = head_h + sum(row_hs) + EDGE
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((EDGE, 12), title, font=f_title, fill=INK)
    y = 46
    for w in wrapped:
        for line in w:
            d.text((EDGE, y), line, font=f_text, fill=INK)
            y += 20
        y += 6
    y = head_h
    for (label, cells, side), row_h in zip(rows, row_hs):
        d.text((EDGE, y), label, font=f_head, fill=INK)
        y += 26
        x = EDGE
        big = side * TIMES
        tiles = []
        for word, cb, ca, _ in cells:
            tiles.append((f"{word}: BEFORE, {TIMES * 100} percent", cb.resize((big, big), Image.NEAREST)))
            tiles.append((f"{word}: AFTER, {TIMES * 100} percent", ca.resize((big, big), Image.NEAREST)))
        for word, cb, ca, _ in cells:
            tiles.append((f"BEFORE, true size", cb))
            tiles.append((f"AFTER, true size", ca))
        for text, tile in tiles:
            f = f_small
            while d.textlength(text, font=f) > tile.width and f.size > 8:
                f = font(f.size - 1)
            d.text((x, y), text, font=f, fill=INK)
            sheet.paste(tile, (x, y + 20))
            x += tile.width + GAP
        y += row_h - 26
    out = a.out.replace("WxH", f"{width}x{height}")
    sheet.save(out, optimize=True)
    print(f"edge sheet: {out} {width}x{height}")
    for m in measured:
        print("edge sheet: MEASURED " + m)


main()
