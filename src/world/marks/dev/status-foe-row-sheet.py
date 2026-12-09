# THE ROW OVER A FOE AS THE GAME LAYS IT, READ BACK FROM THE DRAWN PICTURES: ONE SHEET, the windows asked (the
# computer and the upright phone), at true size and enlarged (MARKS 158; the lead's word of Dec 8, 2026, 4:35
# and 4:56 AM MT: "the row over a foe is made at the size the game lays it, the widest view, look B with the
# blue pips, held, the computer and the upright phone, one sheet at true size and enlarged, your faults under
# it, nothing built into the game").
# THE QUESTION it answers: a mark under a boss's bar stood between two pixels and was mended on an offer (MARKS
# 153, 154). Does a mark over a foe stand between two pixels too, and is it softer for it?
# The stills are the dev page's twelve bodies, each with its words by hand, made by
#   dev/status-still.mjs --windows wide,phoneUpright --floors LA1.1 --pictures --pip-looks --view widest --out <folder>
#   python3 -B src/world/marks/dev/status-foe-row-sheet.py --facts <folder>/FACTS.json --windows wide,phoneUpright
#       --out-dir <folder> [--faults <txt>]
# of which it reads two a window: `bare` (the bodies with no word) and `pictures-pips-corner-look-blue` (each
# row from the pictures, look B, Chill's pips in the working way and the working look). The game's own drawer
# drew both; this script pastes no mark.
# WHERE A MARK'S PLACE IS, by the lay's numbers (the page's facts: a body's place, the pixels to one L, a
# mark's size in L and the gap; the rule is status.ts, layStatusRow: the row's middle over the body, a step of
# one size and one gap from middle to middle), is worked here and HELD TO THE DRAWN PICTURE in proof 4.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES:
#   1 both stills of a window are HELD, of the widest view, and the pictured one of the pips asked; the two are
#     one picture, pixel for pixel, but for the marks: every pixel that differs lies in the place of a mark;
#   2 each row is as many marks apart as its words: each place holds drawn pixels, with bare columns between
#     two neighbours, and the tallest mark is as many pixel rows high as the lay's size says;
#   3 WHICH MARK STANDS WHERE is read from the picture: each mark of a row of two and more is told by the
#     colours of its own pixels, held to the marks that stand alone over a body; the order is the same in all;
#   4 the middle of what is drawn of each mark stands within MID px of its place by the lay's numbers;
#   5 where the sheet sets one mark alone beside the same mark in a row, the two cuts are not one picture.
# Else no sheet is written. It MEASURES besides, and proves nothing by it: how far each place stands off a
# whole pixel, the breadth of each drawn mark, the bare room between neighbours, and the strength of the edges
# INSIDE a mark (the picture's brightness steps from pixel to pixel, over the mark's pixels that lie EDGE px
# and more inside its outline, where no ground shows through). The numbers here are the sheet's own.
import argparse
import importlib.util
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("stretch_sheet", os.path.join(HERE, "status-bar-stretch-sheet.py"))
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)

WINDOWS = {"wide": "the computer", "ipad": "the iPad", "phoneUpright": "the upright phone", "phoneSideways": "the sideways phone"}
BARE, PICTURED = "bare", "pictures-pips-corner-look-blue"
VIEW, PIPS, PIP_LOOK = "widest", "corner", "blue"
# How many times larger the enlarged cut of a row is, by the pixels of the window to one point: a mark stands
# about as tall on the sheet in every window.
LARGER = {1: 4, 2: 3, 3: 3}
# Alone beside in a row: how many times larger, and how many px about the mark's size.
PAIR_LARGER, PAIR_ABOUT = 5, 2
# A mark's place is looked for this many px beyond its box to either side, and a row this many L over its body.
BEYOND, OVER_L = 1, 2.2
# Proof 4: how far the middle of what is drawn may stand from the place, in px. A mark that bears pips is
# laid smaller and aside (status.ts, statusPipFit), so it is held to PIPPED.
MID, PIPPED = 1.0, 1.5
# Proof 3: a mark is told by the shares of its pixels in the coarse colours of TONES steps a channel, when the
# next mark's shares are CLEAR times as far from its own as the shares of the same mark alone.
CLEAR, TONES = 1.5, 4
# The edges inside a mark: so many px inside its outline.
EDGE = 2
# The true-size cut of a body with its row: so many L to either side of the body and under its place, so many
# px over the row; the enlarged cut: so many px about the row, as high as a mark's size about the row's middle
# line, so that the cuts of a line stand level.
SIDE_L, UNDER_L, OVER_PX, ABOUT = 1.0, 0.7, 8, 6
GUTTER = 16
PAD = S.PAD
BROAD = 1280


def stop(why):
    sys.exit(f"foe row sheet: {why}: no sheet is written")


def fold(v):
    r = v - np.floor(v)
    return float(min(r, 1 - r))


def colours_of(pixels):
    """The share of a mark's pixels in each of the coarse colours (TONES steps a channel)."""
    q = (pixels * TONES // 256).astype(np.int64)
    hist = np.bincount(q[:, 0] * TONES * TONES + q[:, 1] * TONES + q[:, 2], minlength=TONES ** 3)
    return hist / hist.sum()


def read(folder, still):
    path = os.path.join(folder, os.path.basename(still["file"]))
    pic = np.asarray(Image.open(path).convert("RGB")).astype(np.int32)
    if pic.shape[1] != still["width"] or pic.shape[0] != still["height"]:
        stop(f"{path} is not of the size its facts say")
    return pic


def window_of(folder, stills, name):
    """The two stills of a window read back: every mark of every body, from the drawn pixels."""
    by = {s["shot"]: s for s in stills if s["window"] == name}
    for shot in (BARE, PICTURED):
        if shot not in by:
            stop(f"the still {shot} of {name} is not among the facts")
        if by[shot].get("held") is not True or by[shot].get("view") != VIEW:
            stop(f"the still {shot} of {name} is not HELD or not of the {VIEW} view")
    bare, pic = by[BARE], by[PICTURED]
    if pic.get("pips") != PIPS or pic.get("pipLook") != PIP_LOOK:
        stop(f"the pictured still of {name} is not of the pips asked")
    if bare["bodies"] != pic["bodies"] or bare["pxPerL"] != pic["pxPerL"]:
        stop(f"the two stills of {name} are not of the same bodies")
    a, b = read(folder, bare), read(folder, pic)
    differs = np.abs(a - b).sum(axis=2) > 0
    lay = pic["lay"]
    per_l, per_pt = pic["pxPerL"], pic["pxPerPt"]
    size = lay["sizeL"] * per_l
    pitch = size * (1 + lay["gap"])
    lum = b @ np.array([0.299, 0.587, 0.114])
    steps = np.abs(np.diff(lum, axis=1, append=lum[:, -1:])) + np.abs(np.diff(lum, axis=0, append=lum[-1:, :]))
    order = list(S.NAMES)
    bodies, counted = [], 0
    for at, said in zip(pic["bodies"], lay["bodies"]):
        row = [look for look in order if look in said["shown"]]
        marks = []
        for i, look in enumerate(row):
            cx = at["x"] + (i - (len(row) - 1) / 2) * pitch
            x0, x1 = int(np.floor(cx - size / 2)) - BEYOND, int(np.ceil(cx + size / 2)) + BEYOND
            rows = np.nonzero(differs[:, x0:x1 + 1].any(axis=1))[0]
            rows = rows[(rows < at["y"]) & (rows > at["y"] - OVER_L * per_l)]
            if len(rows) == 0:
                stop(f"{name}: no pixel is drawn in the place of {look} over the body at {at['x']:.1f}, {at['y']:.1f}")
            runs = S.runs_of(np.bincount(rows, minlength=differs.shape[0]) > 0)
            y0, y1 = runs[-1]
            mask = differs[y0:y1 + 1, x0:x1 + 1]
            cols = np.nonzero(mask.any(axis=0))[0]
            inner = ndimage.binary_erosion(mask, iterations=EDGE)
            if not inner.any():
                stop(f"{name}: the mark {look} has no pixel {EDGE} px inside its outline")
            counted += int(mask.sum())
            stacks = int(said.get("stacks", {}).get(look, 0))
            marks.append({
                "look": look, "stacks": stacks, "cx": cx, "off": fold(cx - size / 2),
                "x0": x0 + int(cols.min()), "x1": x0 + int(cols.max()), "y0": int(y0), "y1": int(y1),
                "box": (x0, int(y0), x1 + 1, int(y1) + 1), "mask": mask,
                "colour": colours_of(b[y0:y1 + 1, x0:x1 + 1][mask]),
                "edges": float(steps[y0:y1 + 1, x0:x1 + 1][inner].mean()),
            })
        bodies.append({"x": at["x"], "y": at["y"], "kind": said.get("kind", ""), "marks": marks})
    # 1: nothing differs but the marks.
    if counted != int(differs.sum()):
        stop(f"{name}: {int(differs.sum())} pixels differ between the two stills and {counted} of them lie in the places of the marks")
    # 2: as many marks apart as the words; the tallest as high as the lay's size.
    for body in bodies:
        for m, n in zip(body["marks"], body["marks"][1:]):
            if n["x0"] - m["x1"] - 1 < 1:
                stop(f"{name}: {m['look']} and {n['look']} over the body at {body['x']:.1f} are not apart")
    tallest = max(m["y1"] - m["y0"] + 1 for body in bodies for m in body["marks"])
    if tallest != round(size):
        stop(f"{name}: the tallest mark is {tallest} pixel rows high and the lay's size is {size:.2f} px")
    # 3: each mark of a row told by its own colour, held to those that stand alone.
    alone = {}
    for body in bodies:
        if len(body["marks"]) == 1:
            alone.setdefault(body["marks"][0]["look"], body["marks"][0])
    if sorted(alone) != sorted(order):
        stop(f"{name}: not each of the five stands alone over a body ({sorted(alone)})")
    clear = float("inf")
    for body in bodies:
        told = []
        for m in body["marks"]:
            far = {look: float(np.abs(m["colour"] - ref["colour"]).sum()) for look, ref in alone.items()}
            nearest = min(far, key=far.get)
            told.append(nearest)
            if len(body["marks"]) > 1:
                rest = min(v for look, v in far.items() if look != nearest)
                if nearest != m["look"] or rest < CLEAR * far[nearest]:
                    stop(f"{name}: the mark drawn where {m['look']} should stand over the body at {body['x']:.1f} is not told as it ({nearest}, {far})")
                clear = min(clear, rest / max(far[nearest], 1e-9))
        if told != [look for look in order if look in told]:
            stop(f"{name}: the marks over the body at {body['x']:.1f} are not in the order of the others ({told})")
    # 4: what is drawn of each mark stands at its place.
    worst = 0.0
    for body in bodies:
        for m in body["marks"]:
            away = abs((m["x0"] + m["x1"] + 1) / 2 - m["cx"])
            if away > (PIPPED if m["stacks"] else MID):
                stop(f"{name}: the middle of the drawn {m['look']} over the body at {body['x']:.1f} stands {away:.2f} px from its place")
            if not m["stacks"]:
                worst = max(worst, away)
    # The edges inside each mark against the same mark (with the same stacks) where it stands nearest a whole pixel.
    kinds = {}
    for body in bodies:
        for m in body["marks"]:
            kinds.setdefault((m["look"], m["stacks"]), []).append((m, len(body["marks"])))
    for group in kinds.values():
        ref = min(group, key=lambda g: (round(g[0]["off"], 3), g[1]))[0]
        for m, _ in group:
            m["ref"] = ref
            m["sharp"] = m["edges"] / ref["edges"]
    return {"name": name, "pic": b, "bodies": bodies, "size": size, "pitch": pitch, "per_l": per_l, "per_pt": per_pt,
            "width": pic["width"], "height": pic["height"], "clear": clear, "worst": worst, "kinds": kinds,
            "differs": int(differs.sum())}


def cut(pic, box, larger=1):
    x0, y0, x1, y1 = box
    im = Image.fromarray(pic[y0:y1, x0:x1].astype(np.uint8))
    return im if larger == 1 else im.resize((im.width * larger, im.height * larger), Image.NEAREST)


def about(w, m):
    """The square about a mark's place, the nearest whole pixels: the cut of a mark alone beside the same in a row."""
    half = int(round(w["size"] / 2)) + PAIR_ABOUT
    mx, my = int(round(m["cx"])), (m["y0"] + m["y1"] + 1) // 2
    return (mx - half, my - half, mx + half, my + half)


def nums(vs, form="{:.2f}"):
    return ", ".join(form.format(v) for v in vs)


def cell_of(w, body, fs, fb):
    """One body: its true-size cut with its row, the row enlarged, and the words under them."""
    marks = body["marks"]
    rx0, rx1 = min(m["x0"] for m in marks), max(m["x1"] for m in marks) + 1
    ry0, ry1 = min(m["y0"] for m in marks), max(m["y1"] for m in marks) + 1
    side = int(round(SIDE_L * w["per_l"]))
    half = int(round(w["size"] / 2)) + ABOUT
    if (ry0 + ry1) // 2 - half > ry0 or (ry0 + ry1) // 2 + half < ry1:
        stop(f"{w['name']}: a row is taller than its enlarged cut")
    large = cut(w["pic"], (rx0 - ABOUT, (ry0 + ry1) // 2 - half, rx1 + ABOUT, (ry0 + ry1) // 2 + half), LARGER[w["per_pt"]])
    true = cut(w["pic"], (min(rx0 - ABOUT, int(body["x"]) - side), (ry0 + ry1) // 2 - half + ABOUT - OVER_PX, max(rx1 + ABOUT, int(body["x"]) + side), int(body["y"] + UNDER_L * w["per_l"])))
    broad = max(true.width, large.width)
    names = ", ".join(S.NAMES[m["look"]] + (f" ({m['stacks']})" if m["stacks"] else "") for m in marks)
    rooms = [n["x0"] - m["x1"] - 1 for m, n in zip(marks, marks[1:])]
    words = [(fb, names),
             (fs, f"broad {nums([m['x1'] - m['x0'] + 1 for m in marks], '{:d}')} px" + (f"; bare room {nums(rooms, '{:d}')} px" if rooms else "")),
             (fs, f"off a whole pixel {nums([m['off'] for m in marks])} px"),
             (fs, f"edges inside {nums([m['sharp'] for m in marks])}")]
    lines = [(f, l) for f, t in words for l in S.wrap(t, f, broad)]
    return {"true": true, "large": large, "broad": broad, "lines": lines, "high": true.height + 6 + large.height + 4 + 14 * len(lines)}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--facts", required=True)
    p.add_argument("--windows", default="wide,phoneUpright")
    p.add_argument("--out-dir", required=True)
    p.add_argument("--faults")
    a = p.parse_args()
    names = a.windows.split(",")
    for n in names:
        if n not in WINDOWS:
            stop(f"there is no window {n}")
    facts = json.load(open(a.facts))
    folder = os.path.dirname(os.path.abspath(a.facts))
    wins = [window_of(folder, facts["stills"], n) for n in names]
    faults = []
    if a.faults:
        faults = [l.strip() for l in open(a.faults, encoding="utf-8") if l.strip()]
    ft, fb, fs = S.font(15, True), S.font(12, True), S.font(12)

    # The pairs: one mark alone nearest a whole pixel, beside the same mark in a row furthest off one.
    pairs = []
    for w in wins:
        for (look, stacks), group in w["kinds"].items():
            ref = group[0][0]["ref"]
            if round(ref["off"], 3) != 0:
                continue
            others = [m for m, n in group if n > 1 and m is not ref]
            if not others:
                continue
            far = max(others, key=lambda m: m["off"])
            if far["off"] <= ref["off"]:
                continue
            both = [cut(w["pic"], about(w, m)) for m in (ref, far)]
            if both[0].size == both[1].size and np.array_equal(np.asarray(both[0]), np.asarray(both[1])):
                stop(f"{w['name']}: {look} alone and {look} in a row are one picture")
            shape = ref["mask"].shape == far["mask"].shape and bool((ref["mask"] == far["mask"]).all())
            pairs.append({"w": w, "look": look, "stacks": stacks, "ref": ref, "far": far, "same_shape": shape})

    def edge_words(w):
        offs = [m["off"] for b in w["bodies"] for m in b["marks"]]
        sharp = [m["sharp"] for b in w["bodies"] for m in b["marks"] if m is not m["ref"]]
        whole = sum(1 for o in offs if round(o, 3) == 0)
        return (f"{WINDOWS[w['name']].upper()}, {w['width']}x{w['height']}, {w['per_pt']} px a point, {w['per_l']:.2f} px to one L: a mark is {w['size']:.0f} px "
                f"(the tallest drawn mark is so many pixel rows high) and the step from middle to middle {w['pitch']:.1f} px. Of the {len(offs)} marks "
                f"{whole} stand on a whole pixel and {len(offs) - whole} between two, the furthest {max(offs):.2f} px off. THE EDGES INSIDE a mark, against the same "
                f"mark where it stands nearest a whole pixel (1.00 is as sharp): {min(sharp):.2f} to {max(sharp):.2f} over the {len(sharp)} others.")

    head = [
        (ft, "THE ROW OVER A FOE AS THE GAME LAYS IT, READ BACK FROM THE DRAWN PICTURES: HELD, the widest view, look B, the blue pips, the grass"),
        (fs, "Dev page alone: NOTHING OF THIS IS IN THE GAME. Each still the game's own drawer drew on the dev page, HELD (no time passes), twelve bodies with their "
             "words handed by hand: no weapon struck. Each body twice: at true size with its row, and under it the row alone, enlarged "
             + " and ".join(f"{LARGER[w['per_pt']]} times on {WINDOWS[w['name']]}" for w in wins) + ". A number after Chill is its stacks (the pips)."),
        (fs, "THE QUESTION: under a boss's bar a mark stood between two pixels (MARKS 153, 154). Over a foe too, and is it softer for it? "
             "Under each row: the breadth of what is drawn of each mark; the bare room between two neighbours; how far each mark's place stands off a whole pixel "
             "(worked from the lay's numbers and held to the picture); and the strength of the edges inside the mark, against the same mark where it stands "
             "nearest a whole pixel."),
        (fs, f"PROVED before it wrote, from the drawn pictures: {2 * len(wins)} stills, every one HELD; in each window the two stills are one picture pixel for pixel but "
             "for the marks (" + "; ".join(f"{WINDOWS[w['name']]} {w['differs']:,} pixels differ, every one in the place of a mark" for w in wins) + "); each row as many marks "
             "apart as its words; each mark of a row of two and more told by the colours of its own pixels, in one order (the least clear "
             + " and ".join(f"{w['clear']:.1f}" for w in wins) + " times nearer its own than the next); the middle of what is drawn of each mark that bears no pip within "
             + " and ".join(f"{w['worst']:.2f}" for w in wins) + f" px of its place by the lay's numbers; where a mark alone is set beside the same in a row the two cuts differ."),
    ] + [(fs, edge_words(w)) for w in wins]
    head_lines = []
    for f, t in head:
        head_lines += [(f, l) for l in S.wrap(t, f, BROAD - 2 * PAD)] + [(None, "")]

    # The blocks: a window each, its bodies in lines of one mark, of two, of three and more.
    blocks = []
    for w in wins:
        lines = []
        for want in (lambda n: n == 1, lambda n: n == 2, lambda n: n > 2):
            cells = [cell_of(w, b, fs, fb) for b in w["bodies"] if want(len(b["marks"]))]
            if not cells:
                continue
            if sum(c["broad"] for c in cells) + GUTTER * (len(cells) - 1) > BROAD - 2 * PAD:
                stop(f"{w['name']}: a line of cuts is broader than the sheet")
            lines.append(cells)
        blocks.append((w, lines))
    pair_cells = []
    for q in pairs:
        ims = [cut(q["w"]["pic"], about(q["w"], m), PAIR_LARGER) for m in (q["ref"], q["far"])]
        broad = ims[0].width + 8 + ims[1].width
        name = S.NAMES[q["look"]] + (f" ({q['stacks']})" if q["stacks"] else "")
        words = [(fb, name), (fs, f"left: alone, on a whole pixel. Right: in a row, {q['far']['off']:.2f} px off."),
                 (fs, f"Edges inside {q['far']['sharp']:.2f} of alone; drawn "
                      f"{q['ref']['x1'] - q['ref']['x0'] + 1} and {q['far']['x1'] - q['far']['x0'] + 1} px broad; " + ("one outline." if q["same_shape"] else "two outlines."))]
        lines = [(f, l) for f, t in words for l in S.wrap(t, f, broad)]
        pair_cells.append({"ims": ims, "broad": broad, "lines": lines, "high": ims[0].height + 4 + 14 * len(lines)})
    pair_lines, line = [], []
    for c in pair_cells:
        if line and sum(x["broad"] for x in line) + GUTTER * len(line) + c["broad"] > BROAD - 2 * PAD:
            pair_lines.append(line)
            line = []
        line.append(c)
    if line:
        pair_lines.append(line)
    fault_lines = [l2 for l in faults for l2 in S.wrap(l, fs, BROAD - 2 * PAD)]

    high = PAD + sum(16 if f else 6 for f, _ in head_lines)
    for w, lines in blocks:
        high += 26 + sum(max(c["high"] for c in cells) + 14 for cells in lines)
    if pair_lines:
        high += 44 + sum(max(c["high"] for c in cells) + 14 for cells in pair_lines)
    if fault_lines:
        high += 30 + 16 * len(fault_lines)
    high += PAD
    sheet = Image.new("RGB", (BROAD, high), S.PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for f, l in head_lines:
        if f:
            d.text((PAD, y), l, font=f, fill=S.INK)
        y += 16 if f else 6
    for w, lines in blocks:
        d.line([(PAD, y), (BROAD - PAD, y)], fill=S.RULE, width=1)
        d.text((PAD, y + 6), f"{WINDOWS[w['name']].upper()}: each body at true size with its row, and its row {LARGER[w['per_pt']]} times larger", font=fb, fill=S.INK)
        y += 26
        for cells in lines:
            x = PAD
            for c in cells:
                sheet.paste(c["true"], (x, y))
                sheet.paste(c["large"], (x, y + c["true"].height + 6))
                ty = y + c["true"].height + 6 + c["large"].height + 4
                for f, l in c["lines"]:
                    d.text((x, ty), l, font=f, fill=S.INK)
                    ty += 14
                x += c["broad"] + GUTTER
            y += max(c["high"] for c in cells) + 14
    if pair_lines:
        d.line([(PAD, y), (BROAD - PAD, y)], fill=S.RULE, width=1)
        with_ = sorted({WINDOWS[q["w"]["name"]] for q in pairs})
        without = [WINDOWS[w["name"]] for w in wins if WINDOWS[w["name"]] not in with_]
        title = (f"ALONE ON A WHOLE PIXEL, AND THE SAME MARK IN A ROW BETWEEN TWO PIXELS, {PAIR_LARGER} times larger, {' and '.join(with_)}"
                 + (f" (on {' and '.join(without)} no mark alone stands on a whole pixel)" if without else ""))
        if d.textlength(title, font=fb) > BROAD - 2 * PAD:
            stop("the words over the pairs are broader than the sheet")
        d.text((PAD, y + 6), title, font=fb, fill=S.INK)
        d.text((PAD, y + 22), "Both cut from the one held still, each over its own patch of grass: the ground under the two is not the same.", font=fs, fill=S.INK)
        y += 44
        for cells in pair_lines:
            x = PAD
            for c in cells:
                sheet.paste(c["ims"][0], (x, y))
                sheet.paste(c["ims"][1], (x + c["ims"][0].width + 8, y))
                ty = y + c["ims"][0].height + 4
                for f, l in c["lines"]:
                    d.text((x, ty), l, font=f, fill=S.INK)
                    ty += 14
                x += c["broad"] + GUTTER
            y += max(c["high"] for c in cells) + 14
    if fault_lines:
        d.line([(PAD, y), (BROAD - PAD, y)], fill=S.RULE, width=1)
        d.text((PAD, y + 6), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb, fill=S.INK)
        y += 30
        for l in fault_lines:
            d.text((PAD, y), l, font=fs, fill=S.INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = (f"Dusk Knight - the row over a foe as the game lays it, at true size and enlarged, {' and '.join(WINDOWS[n] for n in names)}, "
            f"the widest view, look B, the blue pips, the grass, HELD - {sheet.width}x{sheet.height}.png")
    if len(name.encode("utf-8")) > 250:
        stop("the sheet's name is too long for a file")
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= S.MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {S.MOST} or more")
    for f, l in head[3:]:
        print("foe row sheet: " + l)
    for w in wins:
        for (look, stacks), group in w["kinds"].items():
            print(f"foe row sheet: {w['name']} {look}{' (' + str(stacks) + ')' if stacks else ''}: " + "; ".join(
                f"in a row of {n} off {m['off']:.2f} broad {m['x1'] - m['x0'] + 1} high {m['y1'] - m['y0'] + 1} edges {m['sharp']:.2f}" for m, n in group))
        for b in w["bodies"]:
            if len(b["marks"]) > 1:
                print(f"foe row sheet: {w['name']} {'+'.join(m['look'] for m in b['marks'])}: bare room {[n['x0'] - m['x1'] - 1 for m, n in zip(b['marks'], b['marks'][1:])]} "
                      f"tops {[m['y0'] - min(k['y0'] for k in b['marks']) for m in b['marks']]} feet {[max(k['y1'] for k in b['marks']) - m['y1'] for m in b['marks']]}")
    for q in pairs:
        print(f"foe row sheet: pair {q['w']['name']} {q['look']}: alone off {q['ref']['off']:.2f}, in a row off {q['far']['off']:.2f}, edges {q['far']['sharp']:.2f}, {'one outline' if q['same_shape'] else 'two outlines'}")
    print(f"foe row sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
