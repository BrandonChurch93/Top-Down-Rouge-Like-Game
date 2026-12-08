# THE FIVE STATUS MARKS FROM THEIR PICTURES (the look B) BESIDE THE MARKS BY CODE (A), BOTH DRAWN BY THE
# GAME'S OWN DRAWER (the lead's order of Dec 7, 2026, 7:03 PM MT, item 4: "B DRAWN BY THE GAMES OWN PAINTER,
# not pasted by a script, beside A: over foes on grass, on the pale and the dark ground, in the four windows
# at true size, one clump of foes among them, and the row over an elites health mark"), from the stills of
# dev/status-still.mjs --pictures:
#   python3 -B src/world/marks/dev/status-pictures-sheet.py --facts <dir>/FACTS.json --window wide
#       --floor LA1.1 --ground "<the ground in a word>" --out-dir <dir> [--ground-words ...] [--faults <txt>]
# A  by code as built (src/world/marks/status.ts, layStatusMark): the still `marks`.
# B  one picture a mark (status.ts, layStatusPicture, through the sink's own picture door), the cut of
#    dev/status-cut.mjs entered by the page's hand-set door (dev/pack.ts, statusCut): the still `pictures`.
# Both over the SAME bodies on the same tick, HELD, the rows handed by hand (dev/status-hand.ts): nothing of
# the game draws a status mark. This script pastes NO mark: every pixel of A and of B is the drawer's.
# IT PROVES before it writes, counting pixel by pixel: that A and B each differ from the still of the same
# bodies with no marks in every body's row and nowhere else; that A and B differ from each other in every
# row; and it READS BACK from the drawn pictures how many separate marks stand in each (the islands of changed
# pixels) and the least clear gap between two of them. Fewer islands in B than marks: no sheet is written
# (a mark lies on its neighbour). WHERE A ROW STANDS is read back from the drawn still A.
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
# How far about a body its row is looked for (in L); the room about a body's cell (in L: to each side of the
# body's place, and under it) and about a row (px); how many times the one row and the two cells are
# enlarged; the broadest a row of cells may be (px); the most a sheet may weigh (bytes); the fewest changed
# pixels that count as a mark's island, and how far about a mark its neighbours are looked for (px).
ABOUT = {"side": 0.3, "up": 2.25, "down": 0.05}
CELL = {"side": 0.62, "down": 0.3, "room": 6}
TIMES = {"row": 4, "cell": 3}
BROAD = 1560
MOST = 3_000_000
ISLAND = {"least": 12, "about": 160}
# How far the box read back from the drawn row may stand from the box the still's facts say, in px (the sheet's own).
SIZE_OFF = 1.0
WINDOWS = {"wide": "computer", "ipad": "iPad", "phoneUpright": "upright phone", "phoneSideways": "sideways phone"}
LOOKS = ("bleed", "burn", "chill", "rot", "shock")
PACK = "assets-src/marks/status/pack.json"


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


def islands(d):
    """The separate marks of a picture of changed pixels: how many, and the least clear gap between two (px)."""
    lab, k = ndi.label(d, structure=np.ones((3, 3), bool))
    sizes = ndi.sum(d, lab, range(1, k + 1))
    kept = [i + 1 for i, s in enumerate(sizes) if s >= ISLAND["least"]]
    boxes = ndi.find_objects(lab)
    least = None
    H, W = d.shape
    for i in kept:
        s = boxes[i - 1]
        y0, y1 = max(0, s[0].start - ISLAND["about"]), min(H, s[0].stop + ISLAND["about"])
        x0, x1 = max(0, s[1].start - ISLAND["about"]), min(W, s[1].stop + ISLAND["about"])
        part = lab[y0:y1, x0:x1]
        others = np.isin(part, kept) & (part != i)
        if not others.any():
            continue
        far = ndi.distance_transform_edt(~others)
        gap = float(far[part == i].min()) - 1
        least = gap if least is None else min(least, gap)
    return len(kept), least


# The view the stills' ride starts at: its words in the head, in the text, and in the sheet's name.
VIEWS = {
    "start": ("the view a ride starts at", "the view a ride starts at by the setting field_zoom_start", ""),
    "closest": ("the closest view a ride may start at", "the closest view a ride may start at, the least row of field_zoom_start_choices, where a mark is drawn largest", ", the closest view"),
    "widest": ("the widest view of the field", "the widest view of the field, the greatest row of field_zoom_start_choices, where a mark is drawn smallest (a ring fight's wider view is not shown)", ", the widest view"),
}


def drawn_size(part, gap):
    """A mark's box READ BACK FROM THE DRAWN ROW OF FIVE (A, by code): the columns in which a pixel changed form
    five runs; the way from the middle of the first to the middle of the last, over four, is the row's pitch,
    and the pitch over (1 + gap) is the box. None where the row is not five runs apart."""
    runs, start = [], None
    for x, on in enumerate(list(part.any(axis=0)) + [False]):
        if on and start is None:
            start = x
        elif not on and start is not None:
            runs.append((start, x))
            start = None
    if len(runs) != 5:
        return None
    return ((runs[4][0] + runs[4][1]) / 2 - (runs[0][0] + runs[0][1]) / 2) / 4 / (1 + gap)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facts", required=True)
    ap.add_argument("--window", required=True)
    ap.add_argument("--floor", default="LA1.1")
    ap.add_argument("--ground", required=True, help="the ground in a word, for the sheet's name")
    ap.add_argument("--ground-words", help="the ground in words, for the sheet's head (left out: --ground)")
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    ap.add_argument("--view", default="start", choices=sorted(VIEWS), help="the view the stills' ride starts at (dev/status-still.mjs --view)")
    q = ap.parse_args()
    if q.window not in WINDOWS:
        sys.exit(f"pictures sheet: there is no window {q.window}: {', '.join(WINDOWS)}")
    facts = json.load(open(q.facts))
    cut = json.load(open(PACK))["cut"]
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == q.window and s["floor"] == q.floor and s.get("view", "start") == q.view}
    if set(stills) != {"bare", "marks", "pictures"}:
        sys.exit(f"pictures sheet: the facts hold no three stills (bare, marks, pictures) of {q.floor} in {q.window} at the view {q.view}")
    if not all(s.get("held") is True for s in stills.values()):
        sys.exit("pictures sheet: a still is not HELD")
    f = stills["marks"]
    pics = {k: Image.open(s["file"]).convert("RGB") for k, s in stills.items()}
    if len({p.size for p in pics.values()}) != 1:
        sys.exit("pictures sheet: the stills are not one size")
    W, H = pics["marks"].size
    px = f["pxPerL"]
    lay = f["lay"]
    size = lay["sizeL"] * px
    pitch = size * (1 + lay["gap"])
    total = sum(len(body["shown"]) for body in lay["bodies"])
    arr = {k: np.asarray(p).astype(np.int16) for k, p in pics.items()}

    def differ(a, b):
        return np.abs(a - b).max(axis=2) > 0

    # WHERE EACH ROW STANDS, and the proof of A and of B: every row changed, nothing changed outside the rows.
    search, rows = [], []
    for body, at in zip(lay["bodies"], f["bodies"]):
        n = len(body["shown"])
        half = (pitch * (n - 1) + size) / 2 + ABOUT["side"] * px
        search.append((max(0, int(at["x"] - half)), max(0, int(at["y"] - ABOUT["up"] * px)), min(W, int(at["x"] + half) + 1), min(H, int(at["y"] + ABOUT["down"] * px) + 1)))
    counts, isles = {}, {}
    for way in ("marks", "pictures"):
        d = differ(arr[way], arr["bare"])
        rest = d.copy()
        each = []
        for body, box in zip(lay["bodies"], search):
            part = d[box[1]:box[3], box[0]:box[2]]
            if not part.any():
                sys.exit(f"pictures sheet: in the still `{way}` the row of the body with {' '.join(body['shown'])} changed NO PIXEL: no sheet is written")
            each.append(int(part.sum()))
            if way == "marks":
                ys, xs = np.nonzero(part)
                rows.append((box[0] + xs.min(), box[1] + ys.min(), box[0] + xs.max() + 1, box[1] + ys.max() + 1))
            rest[box[1]:box[3], box[0]:box[2]] = False
        if rest.any():
            sys.exit(f"pictures sheet: in the still `{way}` {int(rest.sum())} pixels differ OUTSIDE every body's row: not the same bodies; no sheet is written")
        counts[way] = (int(d.sum()), min(each))
        isles[way] = islands(d)
    # THE SIZE, READ BACK FROM THE DRAWN PICTURE (MARKS 132: the facts said a size the page had not drawn).
    k5 = next((i for i, body in enumerate(lay["bodies"]) if len(body["shown"]) == 5), None)
    if k5 is None:
        sys.exit("pictures sheet: the lay holds no body with all five")
    b5 = search[k5]
    drawn = drawn_size(differ(arr["marks"], arr["bare"])[b5[1]:b5[3], b5[0]:b5[2]], lay["gap"])
    if drawn is None or abs(drawn - size) > SIZE_OFF:
        sys.exit(f"pictures sheet: the still's facts say a mark's box of {size:.1f} px; read back from the drawn row of five it is {'not five marks apart' if drawn is None else f'{drawn:.1f} px'}: no sheet is written")
    if isles["pictures"][0] < total:
        sys.exit(f"pictures sheet: B holds {isles['pictures'][0]} separate marks where {total} were laid: a mark lies on its neighbour; no sheet is written")
    d = differ(arr["marks"], arr["pictures"])
    each = [int(d[box[1]:box[3], box[0]:box[2]].sum()) for box in search]
    if min(each) == 0:
        sys.exit("pictures sheet: a row is ONE PICTURE in A and in B: no sheet is written")
    pair = (int(d.sum()), min(each))

    # THE CELLS: a body with its row, A beside B; bodies whose cells lie on each other are one cell.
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
    ways = (("marks", "A"), ("pictures", "B"))
    fb, fs, fl, ft = font(24, True), font(16), font(17, True), font(13)
    x, y, high = 0, 0, 0
    places = []
    for m in merged:
        w = (m[2] - m[0]) * 2 + GAP
        if x > 0 and x + w > BROAD:
            x, y, high = 0, y + high + GAP * 2, 0
        places.append((x, y))
        x += w + GAP * 3
        high = max(high, m[3] - m[1] + 20)
    cells_h = y + high
    cells_w = max(p[0] + (m[2] - m[0]) * 2 + GAP for p, m in zip(places, merged))

    # ENLARGED: the row of the body that shows all five; the elite with its row over its health mark; the clump.
    ke = next((i for i, body in enumerate(lay["bodies"]) if body["kind"] == "elite"), None)
    clump = max(merged, key=lambda m: len(m[4]))
    if k5 is None or ke is None or len(clump[4]) < 2:
        sys.exit("pictures sheet: the lay holds no body with all five, no elite or no clump")
    r5 = rows[k5]
    big_box = (r5[0] - CELL["room"], r5[1] - CELL["room"], r5[2] + CELL["room"], r5[3] + CELL["room"])
    big_w, big_h = (big_box[2] - big_box[0]) * TIMES["row"], (big_box[3] - big_box[1]) * TIMES["row"]
    elite = next(m for m in merged if ke in m[4])
    # Each of the two enlarged as far as TIMES["cell"] where A and B then stand side by side within BROAD, else one
    # time less; the two flow from the left and the second goes under the first where the line would be too broad.
    two, tx, ty, th, two_w = [], 0, 0, 0, 0
    for m, word in ((elite, "THE ELITE: its row over its health mark"), (clump, "THE CLUMP: three foes close")):
        k = TIMES["cell"]
        while k > 1 and (m[2] - m[0]) * k * 2 + GAP > BROAD:
            k -= 1
        w, h = (m[2] - m[0]) * k, (m[3] - m[1]) * k
        if tx > 0 and tx + w * 2 + GAP > BROAD:
            tx, ty, th = 0, ty + th + GAP, 0
        two.append((m, f"{word}, each pixel {k} by {k}", k, tx, ty))
        tx += w * 2 + GAP * 4
        th = max(th, h + 22)
        two_w = max(two_w, tx - GAP * 3)
    two_h = ty + th

    width = EDGE * 2 + max(cells_w, big_w + 60, two_w)
    name = WINDOWS[q.window]
    other = q.floor != "LA1.1"
    part = size / cut["boxPx"]
    head = f"Dusk Knight: the five status marks FROM THEIR PICTURES (B) beside the marks by code (A), both drawn by the game's own drawer, on {q.ground_words or q.ground}, {name} {W}x{H}, {VIEWS[q.view][0]}, HELD"
    said = [
        "B IS DRAWN BY THE GAME'S OWN DRAWER, NOT PASTED: one picture a mark, laid by the marks' own module (src/world/marks/status.ts, layStatusPicture) through the sink's picture door, where the same module lays A by code. "
        "DEV ALONE: nothing of the game draws a status mark; the rows are handed by hand on the marks' dev page, and the cut is entered there by a hand-set door (the world's own loader). HELD: the page's still. "
        f"The same twelve bodies on the same tick in both. Drawn in {facts.get('drawing', 'UNKNOWN')}: the GPU is UNKNOWN.",
        "WORKING PICTURES, NOT APPROVED, IN NO PACK OF THE GAME: cut by script (dev/status-cut.mjs) from the two references of Dec 3 (generated, never picked), each sha256 checked before the cut; NO new generated picture. "
        "The drop, the flame, the flake and the spore from the bare shapes; the star from its badge, its dark line laid by the script.",
        f"SIZE: a mark's box is {lay['sizeL']:.2f} L = {size:.1f} px here ({f.get('pxPerPt', 1):g} px a point; READ BACK from the drawn row of five: {drawn:.1f} px): {VIEWS[q.view][1]}. Each picture is fitted into the hull that its mark by code paints, so a row keeps A's gaps. "
        "The pictures hold, broad by high: " + ", ".join(f"{look} {cut['marks'][look]['pixels']}" for look in LOOKS)
        + f" px (cut for the largest box that any of the four windows draws at the closest view a ride may start at, {cut['boxPx']:.2f} px); here each is drawn at {part:.2f} of its own pixels by the drawer, with no smaller copy kept. "
        "A row's foot stands over the ONE top of its body, the highest it is drawn as it walks and as it stands (MARKS 129: the row does not hop with the stride), so over a hound that stands it lies a few pixels higher than his head.",
        f"PROVED by this script before it wrote, pixel by pixel: A differs from the still of the same bodies with no marks in {counts['marks'][0]} px and B in {counts['pictures'][0]} px, each in every body's row "
        f"(the least {counts['marks'][1]} and {counts['pictures'][1]}) and 0 outside the rows; A and B differ in {pair[0]} px and in every row (the least {pair[1]}). "
        f"READ BACK from the drawn pictures: of the {total} marks laid, A stands as {isles['marks'][0]} separate islands of changed pixels and B as {isles['pictures'][0]}; "
        f"the least clear gap between two marks is {isles['marks'][1]:.1f} px in A and {isles['pictures'][1]:.1f} px in B.",
    ]
    if other:
        said.insert(1, f"THE FLOOR IS NOT THE GAME'S PAINTED ONE: this dev page enters the painted pack of land 1 alone, and the floor of {q.floor} is drawn here as the scene codes it (flat). It stands for a ground of that light, no more.")
    faults = [ln.strip() for ln in open(q.faults).read().splitlines() if ln.strip()] if q.faults else []
    lines = [(ln, fb, 32) for ln in wrap(head, fb, width - EDGE * 2)] + [(ln, fs, 21) for words in said for ln in wrap(words, fs, width - EDGE * 2)]
    head_h = sum(s for _, _, s in lines) + 8
    cells_word = wrap("AT TRUE SIZE, cut from the two stills: each body with its row, from the left A (by code as built), B (from its picture).", fl, width - EDGE * 2)
    big_word = wrap(f"ONE ROW ENLARGED, the body with all five: each pixel {TIMES['row']} by {TIMES['row']}, nothing smoothed. Above A, below B.", fl, width - EDGE * 2)
    two_word = wrap("ENLARGED, nothing smoothed, from the left A, B: the elite with its row over its health mark; the clump of three foes.", fl, width - EDGE * 2)
    fault_lines = [ln for words in (["WHAT A FRESH EYE WOULD FAULT (the painter's own list, by the kinds of kit/FAULTS.md; no picture gets a number):"] + faults) for ln in wrap(words, fs, width - EDGE * 2)] if faults else []
    height = (EDGE + head_h + len(cells_word) * 22 + 6 + cells_h + GAP * 2 + len(big_word) * 22 + 6 + (big_h + GAP) * 2
              + len(two_word) * 22 + 6 + two_h + GAP + (len(fault_lines) * 21 + GAP if faults else 0) + EDGE)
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
    for ln in two_word:
        d.text((EDGE, y), ln, font=fl, fill=INK)
        y += 22
    y += 6
    for m, word, k, tx, ty in two:
        w, h = (m[2] - m[0]) * k, (m[3] - m[1]) * k
        d.text((EDGE + tx, y + ty), word, font=ft, fill=INK)
        for j, (way, letter) in enumerate(ways):
            sheet.paste(pics[way].crop((m[0], m[1], m[2], m[3])).resize((w, h), Image.NEAREST), (EDGE + tx + j * (w + GAP), y + ty + 20))
    y += two_h + GAP
    for ln in fault_lines:
        d.text((EDGE, y), ln, font=fs, fill=INK)
        y += 21
    os.makedirs(q.out_dir, exist_ok=True)
    out = os.path.join(q.out_dir, f"Dusk Knight - the status marks from pictures beside the marks by code, {q.ground}, {name}{VIEWS[q.view][2]}, HELD - {sheet.size[0]}x{sheet.size[1]}.png")
    sheet.save(out, optimize=True)
    weight = os.path.getsize(out)
    if weight >= MOST:
        os.remove(out)
        sys.exit(f"pictures sheet: the sheet weighs {weight} bytes, {MOST} or more: not written")
    print(f"pictures sheet: {out} {sheet.size[0]}x{sheet.size[1]}, {weight} bytes")
    print("pictures sheet: " + said[-1])


main()
