# THE FIVE STATUS MARKS THREE WAYS, LIKE FOR LIKE, for a pick of the look (the lead's order of Dec 7, 2026,
# 6:16 PM MT: "a sheet laid by a script, nothing built, no take: the stills of the twelve bodies without
# marks ..., and over each body the same row at the same size, three ways side by side ... True size, and one
# row enlarged. Your own list of faults under it."), from the stills of dev/status-still.mjs --shaded:
#   python3 -B src/world/marks/dev/status-ways-sheet.py --facts <dir>/FACTS.json --window wide --floor LA1.1
#       --ground "<the ground in words>" --ref-st1 <png> --ref-st2 <png> --out-dir <dir> [--faults <txt>]
# THE THREE WAYS, each over the SAME bodies on the same tick, HELD:
#   A  by code as built (src/world/marks/status.ts): the still `marks`, drawn by the game's drawer on the
#      marks' dev page, the rows handed by hand (dev/status-hand.ts).
#   B  cut from the effects painter's two reference sheets (assets-src/fx-status/original/, generated, never
#      picked; not in this checkout: handed by path): the drop, the flame, the flake and the spore of ST1 by
#      their own cut-out edge, the four-pointed star of ST2 cut from its badge. PASTED BY THIS SCRIPT on the
#      still `bare` (the same bodies with no marks), each reduced so that its longer side is the mark's box:
#      B is NOT drawn by the game's drawer and nothing of it is built.
#   C  an offer by code, dev alone (dev/status-shaded.ts): the still `shaded`, drawn as A is.
# IT PROVES before it writes, counting pixel by pixel: that A and C each differ from the still without marks
# in every body's row and nowhere else; that B differs from it in every row; that A, B and C differ from one
# another in every row. Else no sheet. WHERE A ROW STANDS is read back from the drawn still A (the box of
# the pixels it changed) and from the page's own facts (the body's place, the mark's size and the gap).
# --faults: a text file, a line a fault, laid under the pictures as the painter's own list.
# The sheet's name ends with its own size; a sheet of 3 MB or more is not written.
# The numbers here are the sheet's own and none is a number of the game.
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
GAP = 10
EDGE = 20
INK = (20, 20, 24)
PAPER = (244, 242, 236)
# How far about a body its row is looked for (in L), as dev/status-sheet.py does; the room about a body's
# cell (in L: to each side of the body's place, and under it) and about a row (px); how many times the one
# row is enlarged; the broadest a row of cells may be (px); the most a sheet may weigh (bytes).
ABOUT = {"side": 0.3, "up": 2.25, "down": 0.05}
CELL = {"side": 0.62, "down": 0.3, "room": 6}
TIMES = 4
BROAD = 1560
MOST = 3_000_000
WINDOWS = {"wide": "computer", "phoneUpright": "upright phone"}
LOOKS = ("bleed", "burn", "chill", "rot", "shock")
# The reference: which mark of ST1 (from the left) is which word; ST2's star is its fourth badge. The cut of
# the star: a pixel of the badge's inner disc (within STAR["disc"] of its radius) whose brightest channel is
# over STAR["bright"], and STAR["rim"] source pixels about them (its own dark outline, and the badge's dark
# ground where that outline is thinner).
ST1 = {"bleed": 0, "burn": 1, "chill": 2, "rot": 4}
STAR = {"badge": 3, "disc": 0.8, "bright": 75, "rim": 9}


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


def islands(path):
    """The cut-out pictures of a reference sheet, from the left: (the picture RGBA, its box)."""
    a = np.asarray(Image.open(path).convert("RGBA"))
    lab, _ = ndi.label(a[..., 3] > 128)
    found = []
    for i, s in enumerate(ndi.find_objects(lab)):
        if (lab[s] == i + 1).sum() > 2000:
            found.append((s[1].start, s))
    found.sort(key=lambda f: f[0])
    return a, [s for _, s in found]


def cuts(st1, st2):
    a1, s1 = islands(st1)
    a2, s2 = islands(st2)
    if len(s1) != 5 or len(s2) != 5:
        sys.exit(f"ways sheet: the references do not hold five pictures each ({len(s1)}, {len(s2)})")
    out = {}
    for look, k in ST1.items():
        out[look] = Image.fromarray(a1[s1[k]])
    badge = a2[s2[STAR["badge"]]].copy()
    h, w = badge.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    rr = np.hypot(yy - h / 2, xx - w / 2) / (min(h, w) / 2)
    bright = (badge[..., :3].max(axis=2) > STAR["bright"]) & (rr < STAR["disc"])
    lab, k = ndi.label(bright)
    if k == 0:
        sys.exit("ways sheet: no star was found on ST2's fourth badge")
    sizes = ndi.sum(bright, lab, range(1, k + 1))
    star = lab == 1 + int(np.argmax(sizes))
    yy2, xx2 = np.ogrid[-STAR["rim"]:STAR["rim"] + 1, -STAR["rim"]:STAR["rim"] + 1]
    grown = ndi.binary_dilation(star, structure=(yy2 * yy2 + xx2 * xx2) <= STAR["rim"] ** 2)
    badge[..., 3] = np.where(grown, 255, 0)
    ys, xs = np.nonzero(grown)
    out["shock"] = Image.fromarray(badge[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return out


def reduced(cut, size):
    """A cut reduced so that its longer side is `size` px (Lanczos, on colours weighted by their cover, so no dark fringe)."""
    k = size / max(cut.size)
    to = (max(1, round(cut.size[0] * k)), max(1, round(cut.size[1] * k)))
    return cut.convert("RGBa").resize(to, Image.LANCZOS).convert("RGBA")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--window", required=True)
    ap.add_argument("--floor", default="LA1.1")
    ap.add_argument("--ground", required=True, help="the ground in a word, for the sheet's name")
    ap.add_argument("--ground-words", help="the ground in words, for the sheet's head (left out: --ground)")
    ap.add_argument("--ref-st1", required=True)
    ap.add_argument("--ref-st2", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    q = ap.parse_args()
    if q.window not in WINDOWS:
        sys.exit(f"ways sheet: there is no window {q.window}: {', '.join(WINDOWS)}")
    facts = json.load(open(q.facts))
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == q.window and s["floor"] == q.floor}
    if set(stills) != {"bare", "marks", "shaded"}:
        sys.exit(f"ways sheet: the facts hold no three stills (bare, marks, shaded) of {q.floor} in {q.window}")
    if not all(s.get("held") is True for s in stills.values()):
        sys.exit("ways sheet: a still is not HELD")
    f = stills["marks"]
    pics = {k: Image.open(s["file"]).convert("RGB") for k, s in stills.items()}
    if len({p.size for p in pics.values()}) != 1:
        sys.exit("ways sheet: the stills are not one size")
    W, H = pics["marks"].size
    px = f["pxPerL"]
    lay = f["lay"]
    size = lay["sizeL"] * px
    pitch = size * (1 + lay["gap"])
    arr = {k: np.asarray(p).astype(np.int16) for k, p in pics.items()}

    def differ(a, b):
        return np.abs(a - b).max(axis=2) > 0

    # WHERE EACH ROW STANDS, and the proof of A and of C: every row changed, nothing changed outside the rows.
    search, rows = [], []
    for body, at in zip(lay["bodies"], f["bodies"]):
        n = len(body["shown"])
        half = (pitch * (n - 1) + size) / 2 + ABOUT["side"] * px
        search.append((max(0, int(at["x"] - half)), max(0, int(at["y"] - ABOUT["up"] * px)), min(W, int(at["x"] + half) + 1), min(H, int(at["y"] + ABOUT["down"] * px) + 1)))
    counts = {}
    for way in ("marks", "shaded"):
        d = differ(arr[way], arr["bare"])
        rest = d.copy()
        each = []
        for body, box in zip(lay["bodies"], search):
            part = d[box[1]:box[3], box[0]:box[2]]
            if not part.any():
                sys.exit(f"ways sheet: in the still `{way}` the row of the body with {' '.join(body['shown'])} changed NO PIXEL: no sheet is written")
            each.append(int(part.sum()))
            if way == "marks":
                ys, xs = np.nonzero(part)
                rows.append((box[0] + xs.min(), box[1] + ys.min(), box[0] + xs.max() + 1, box[1] + ys.max() + 1))
            rest[box[1]:box[3], box[0]:box[2]] = False
        if rest.any():
            sys.exit(f"ways sheet: in the still `{way}` {int(rest.sum())} pixels differ OUTSIDE every body's row: not the same bodies; no sheet is written")
        counts[way] = (int(d.sum()), min(each))

    # B: the cuts pasted on the still without marks, each in its mark's box: the row's middle over the body's
    # place (as the page lays it), its height's middle the middle of the row as drawn in A.
    cut = cuts(q.ref_st1, q.ref_st2)
    small = {look: reduced(c, size) for look, c in cut.items()}
    b = pics["bare"].convert("RGBA")
    for body, at, row in zip(lay["bodies"], f["bodies"], rows):
        shown = [look for look in LOOKS if look in body["shown"]]
        first = at["x"] - pitch * (len(shown) - 1) / 2
        cy = (row[1] + row[3]) / 2
        for i, look in enumerate(shown):
            im = small[look]
            b.alpha_composite(im, (round(first + pitch * i - im.size[0] / 2), round(cy - im.size[1] / 2)))
    pics["cut"] = b.convert("RGB")
    arr["cut"] = np.asarray(pics["cut"]).astype(np.int16)
    # THE PROOF of B, and of the three against one another, a row at a time.
    pairs = {}
    for one, two in (("cut", "bare"), ("marks", "cut"), ("marks", "shaded"), ("cut", "shaded")):
        d = differ(arr[one], arr[two])
        each = [int(d[box[1]:box[3], box[0]:box[2]].sum()) for box in search]
        if min(each) == 0:
            sys.exit(f"ways sheet: a row is ONE PICTURE in `{one}` and `{two}`: no sheet is written")
        pairs[(one, two)] = (int(d.sum()), min(each))

    # THE CELLS: a body with its row, the three ways side by side; bodies whose cells lie on each other are one cell.
    boxes = []
    for at, row in zip(f["bodies"], rows):
        boxes.append([min(row[0] - CELL["room"], int(at["x"] - CELL["side"] * px)), row[1] - CELL["room"], max(row[2] + CELL["room"], int(at["x"] + CELL["side"] * px)), int(at["y"] + CELL["down"] * px), [len(boxes)]])
    merged = []
    for box in boxes:
        hit = next((m for m in merged if box[0] < m[2] and m[0] < box[2] and box[1] < m[3] and m[1] < box[3]), None)
        if hit:
            hit[0], hit[1], hit[2], hit[3] = min(hit[0], box[0]), min(hit[1], box[1]), max(hit[2], box[2]), max(hit[3], box[3])
            hit[4] += box[4]
        else:
            merged.append(box)
    for m in merged:
        m[0], m[1], m[2], m[3] = max(0, m[0]), max(0, m[1]), min(W, m[2]), min(H, m[3])
    ways = (("marks", "A"), ("cut", "B"), ("shaded", "C"))
    fb, fs, fl, ft = font(24, True), font(16), font(17, True), font(13)
    lines_of = []
    x, y, high = 0, 0, 0
    places = []
    for m in merged:
        w = (m[2] - m[0]) * 3 + GAP * 2
        if x > 0 and x + w > BROAD:
            x, y, high = 0, y + high + GAP * 2, 0
        places.append((x, y))
        x += w + GAP * 3
        high = max(high, m[3] - m[1] + 20)
    cells_h = y + high
    cells_w = max(p[0] + (m[2] - m[0]) * 3 + GAP * 2 for p, m in zip(places, merged))

    # THE ONE ROW ENLARGED: the body that shows all five.
    k5 = next((i for i, body in enumerate(lay["bodies"]) if len(body["shown"]) == 5), None)
    if k5 is None:
        sys.exit("ways sheet: no body of the lay shows all five")
    r5 = rows[k5]
    big_box = (r5[0] - CELL["room"], r5[1] - CELL["room"], r5[2] + CELL["room"], r5[3] + CELL["room"])
    big_w, big_h = (big_box[2] - big_box[0]) * TIMES, (big_box[3] - big_box[1]) * TIMES

    width = EDGE * 2 + max(cells_w, big_w + 60)
    name = WINDOWS[q.window]
    other = q.floor != "LA1.1"
    head = f"Dusk Knight: the five status marks over a foe THREE WAYS, like for like, on {q.ground_words or q.ground}, {name} {W}x{H}, HELD"
    src = {look: max(c.size) for look, c in cut.items()}
    said = [
        "FOR A PICK OF THE LOOK. NOTHING IS BUILT INTO THE GAME, NOTHING WIRED, NO TAKE MADE. HELD: the page's still. The same twelve bodies on the same tick in all three; "
        f"a mark's box is {lay['sizeL']:.2f} L = {size:.1f} px here. Drawn in {facts.get('drawing', 'UNKNOWN')}: the GPU is UNKNOWN.",
        "A, BY CODE AS BUILT (src/world/marks/status.ts): drawn by the game's own drawer on the marks' dev page, the rows handed by hand. "
        "C, AN OFFER BY CODE, DEV ALONE (dev/status-shaded.ts): A's own parts with a shade at the lower right, the tone as built and a lit tone at the upper left; drawn as A is. Both are read back from the drawn stills.",
        "B, CUT FROM THE REFERENCE AND PASTED BY THIS SCRIPT, NOT DRAWN BY THE GAME: the drop, the flame, the flake and the spore of ST1 by their own cut-out edge, the four-pointed star of ST2 cut from its badge; "
        "each reduced (Lanczos) with its own shading so that its longer side is the mark's box: from "
        + ", ".join(f"{look} {src[look]}" for look in LOOKS) + f" px to {size:.1f} px, one in {min(src.values()) / size:.1f} to one in {max(src.values()) / size:.1f}; pasted to the whole pixel. "
        f"WHAT THE CUT LOSES: every stroke of the reference under {min(src.values()) / size:.0f} of its pixels broad is under one pixel here (the spore's small knobs, the flake's side twigs, the fine lights); "
        f"the star loses its badge (the gold ring and the dark disc), and its dark outline is a ring of {STAR['rim']} of the badge's pixels about its bright body; the soft edge of the cut-outs is smoothed by the drawer of this script, not the game's; "
        "B's marks fill the box by their longer side, where A's Rot and Shock are drawn smaller than their box.",
        f"PROVED by this script before it wrote, pixel by pixel: A differs from the still of the same bodies with no marks in {counts['marks'][0]} px and C in {counts['shaded'][0]} px, each in every body's row (the least {counts['marks'][1]} and {counts['shaded'][1]}) and 0 outside the rows; "
        f"B differs from it in {pairs[('cut', 'bare')][0]} px (the least of a row {pairs[('cut', 'bare')][1]}); A and B differ in {pairs[('marks', 'cut')][0]} px, A and C in {pairs[('marks', 'shaded')][0]} px, B and C in {pairs[('cut', 'shaded')][0]} px, "
        f"and in every row (the least {pairs[('marks', 'cut')][1]}, {pairs[('marks', 'shaded')][1]}, {pairs[('cut', 'shaded')][1]}).",
    ]
    if other:
        said.insert(1, f"THE FLOOR IS NOT THE GAME'S PAINTED ONE: this dev page enters the painted pack of land 1 alone, and the floor of {q.floor} is drawn here as the scene codes it (flat). It stands for a ground of that light, no more.")
    faults = [ln.strip() for ln in open(q.faults).read().splitlines() if ln.strip()] if q.faults else []
    lines = [(ln, fb, 32) for ln in wrap(head, fb, width - EDGE * 2)] + [(ln, fs, 21) for words in said for ln in wrap(words, fs, width - EDGE * 2)]
    head_h = sum(s for _, _, s in lines) + 8
    cells_word = wrap("AT TRUE SIZE, cut from the three stills: each body with its row, from the left A (by code as built), B (cut from the reference), C (the offer by code with a shade and a light).", fl, width - EDGE * 2)
    big_word = wrap(f"ONE ROW ENLARGED, the body with all five: each pixel {TIMES} by {TIMES}, nothing smoothed. From the top: A, B, C.", fl, width - EDGE * 2)
    fault_lines = [ln for words in (["WHAT A FRESH EYE WOULD FAULT (the painter's own list, by the kinds of kit/FAULTS.md; no picture gets a number):"] + faults) for ln in wrap(words, fs, width - EDGE * 2)] if faults else []
    height = EDGE + head_h + len(cells_word) * 22 + 6 + cells_h + GAP * 2 + len(big_word) * 22 + 6 + (big_h + GAP) * 3 + (len(fault_lines) * 21 + GAP if faults else 0) + EDGE
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = EDGE
    for ln, fnt, s in lines:
        d.text((EDGE, y), ln, font=fnt, fill=INK)
        y += s
    y += 8
    for ln in cells_word:
        d.text((EDGE, y), ln, font=fl, fill=INK)
        y += 22
    y += 6
    for (cx, cy), m in zip(places, merged):
        w = m[2] - m[0]
        words = " + ".join(f"{lay['bodies'][i]['kind']}: {' '.join(look for look in LOOKS if look in lay['bodies'][i]['shown'])}" for i in m[4])
        for j, (way, letter) in enumerate(ways):
            x = EDGE + cx + j * (w + GAP)
            label = f"{letter}  {words}" if j == 0 else letter
            while ft.getlength(label) > w and len(label) > 4:
                label = label[:-2]
            d.text((x, y + cy), label, font=ft, fill=INK)
            sheet.paste(pics[way].crop((m[0], m[1], m[2], m[3])), (x, y + cy + 18))
    y += cells_h + GAP * 2
    for ln in big_word:
        d.text((EDGE, y), ln, font=fl, fill=INK)
        y += 22
    y += 6
    for way, letter in ways:
        d.text((EDGE, y + big_h // 2 - 12), letter, font=fb, fill=INK)
        sheet.paste(pics[way].crop(big_box).resize((big_w, big_h), Image.NEAREST), (EDGE + 40, y))
        y += big_h + GAP
    for ln in fault_lines:
        d.text((EDGE, y), ln, font=fs, fill=INK)
        y += 21
    os.makedirs(q.out_dir, exist_ok=True)
    out = os.path.join(q.out_dir, f"Dusk Knight - the five status marks three ways, {q.ground}, {name}, HELD - {sheet.size[0]}x{sheet.size[1]}.png")
    sheet.save(out, optimize=True)
    weight = os.path.getsize(out)
    if weight >= MOST:
        os.remove(out)
        sys.exit(f"ways sheet: the sheet weighs {weight} bytes, {MOST} or more: not written")
    print(f"ways sheet: {out} {sheet.size[0]}x{sheet.size[1]}, {weight} bytes")
    for words in said[-1:]:
        print("ways sheet: " + words)
    print("ways sheet: as pasted, broad by high in px: " + ", ".join(f"{look} {small[look].size[0]}x{small[look].size[1]}" for look in LOOKS))


main()
