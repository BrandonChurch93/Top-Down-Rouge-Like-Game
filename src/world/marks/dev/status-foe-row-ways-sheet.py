# THE ROW OVER A FOE IN THREE WAYS, READ BACK FROM THE DRAWN PICTURES: ONE SHEET, the windows asked (the
# computer and the upright phone), at true size and enlarged (MARKS 159, the painter's own row; two OFFERS on
# the dev page alone, dev/status-foe-row.ts: nothing of them is in the game).
# The ways: AS THE GAME LAYS IT (a step from middle to middle); EVEN (one length between the rooms of two
# neighbours, the rooms' middle over the foe); FOOT (even, and each mark set down so that the feet are level).
# The stills are the dev page's twelve bodies, each with its words by hand, made by
#   dev/status-still.mjs --windows wide,phoneUpright --floors LA1.1 --pictures --pip-looks --foe-ways even,foot
#       --view widest --out <folder>
#   python3 -B src/world/marks/dev/status-foe-row-ways-sheet.py --facts <folder>/FACTS.json
#       --windows wide,phoneUpright --out-dir <folder> [--faults <txt>]
# of which it reads four a window: `bare` (the bodies with no word), `pictures-pips-corner-look-blue` (the
# game's own row) and that name with `-foe-even` and `-foe-foot`. The game's own drawer drew all four; this
# script pastes no mark. The small tick over an enlarged row stands on the sheet's paper, over the middle of
# the foe.
# NO PLACE IS TAKEN FROM THE LAY'S NUMBERS HERE BUT THE FOE'S OWN: the marks of a row are found in the picture,
# as the runs of columns that differ from the bare still over the foe.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES:
#   1 the four stills of a window are HELD, of the widest view, of the pips asked, and each of the way its
#     name says; each of the three is the bare still, pixel for pixel, but for the marks: every pixel that
#     differs lies in the row over a foe;
#   2 in every way each row is as many marks apart as its words, and each mark of a row of two and more is told
#     by the colours of its own pixels, held to the marks that stand alone over a body: one order in all;
#   3 the three stills of a window are no one picture, and where the sheet sets a row of two marks and more in
#     the three ways side by side, the three cuts are no one picture, each from each. (A mark ALONE is one
#     picture in two ways where its place is one: the sheet says so under the cut.)
#   4 EVEN and FOOT: the bare rooms between the neighbours of a row differ by EVEN_PX px at most, in every row
#     of three marks and more; as the game lays it, a row's differ by more;
#   5 EVEN and FOOT: the middle of what is drawn of a row of two marks and more stands within MID_PX px of the
#     middle of its foe; as the game lays it, a row stands further aside;
#   6 FOOT: the lowest drawn pixel row of each mark is within FOOT_PX px of its row's lowest; as the game lays
#     it and in EVEN, a mark's stands higher; and across, FOOT is EVEN: each mark between the same columns,
#     ACROSS_PX px more or less.
# Else no sheet is written. The bounds are the sheet's own: what is drawn of a mark ends between two pixels,
# so a bare room of one length is drawn a pixel more or less; and Chill's room is kept for its most pips
# (dev/status-bar.ts, barMarkRoom), so beside a Chill of fewer the bare room is the broader by that.
import argparse
import importlib.util
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("stretch_sheet", os.path.join(HERE, "status-bar-stretch-sheet.py"))
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)

WINDOWS = {"wide": "the computer", "ipad": "the iPad", "phoneUpright": "the upright phone", "phoneSideways": "the sideways phone"}
BARE, GAME = "bare", "pictures-pips-corner-look-blue"
WAYS = (("step", GAME, "AS THE GAME LAYS IT"), ("even", GAME + "-foe-even", "EVEN"), ("foot", GAME + "-foe-foot", "FOOT"))
VIEW, PIPS, PIP_LOOK = "widest", "corner", "blue"
# How many times larger the enlarged cut of a row is, by the pixels of the window to one point.
LARGER = {1: 4, 2: 3, 3: 3}
# A row is looked for this many px beyond the game's row to either side, and this many L over its body.
BEYOND, OVER_L = 1, 2.2
# Proof 2: as dev/status-foe-row-sheet.py tells a mark (MARKS 158).
CLEAR, TONES = 1.5, 4
# Proofs 4, 5 and 6, in px.
EVEN_PX, MID_PX, FOOT_PX = 3, 1.5, 1
# Proof 6: a mark set down by less than a pixel is drawn anew, and its outmost column may come or go.
ACROSS_PX = 1
# The true-size cut: so many L to either side of the body and under its place, so many px over the rows; the
# enlarged cut: so many px about the rows.
SIDE_L, UNDER_L, OVER_PX, ABOUT = 0.6, 0.7, 8, 6
GUTTER, TICK, LABEL_H, LINE_H = 16, 6, 14, 14
PAD = S.PAD
BROAD = 1280


def stop(why):
    sys.exit(f"foe row ways sheet: {why}: no sheet is written")


def colours_of(pixels):
    q = (pixels * TONES // 256).astype(np.int64)
    hist = np.bincount(q[:, 0] * TONES * TONES + q[:, 1] * TONES + q[:, 2], minlength=TONES ** 3)
    return hist / hist.sum()


def read(folder, still):
    path = os.path.join(folder, os.path.basename(still["file"]))
    pic = np.asarray(Image.open(path).convert("RGB")).astype(np.int32)
    if pic.shape[1] != still["width"] or pic.shape[0] != still["height"]:
        stop(f"{path} is not of the size its facts say")
    return pic


def rows_of(name, way, still, bare_pic, pic):
    """Every row of a still read back: the marks of each body, found in the drawn pixels."""
    differs = np.abs(bare_pic - pic).sum(axis=2) > 0
    lay = still["lay"]
    per_l = still["pxPerL"]
    size = lay["sizeL"] * per_l
    pitch = size * (1 + lay["gap"])
    order = list(S.NAMES)
    bodies, counted = [], 0
    for at, said in zip(still["bodies"], lay["bodies"]):
        row = [look for look in order if look in said["shown"]]
        half = (len(row) - 1) / 2 * pitch + size / 2 + BEYOND
        x0, x1 = int(np.floor(at["x"] - half)), int(np.ceil(at["x"] + half))
        ys = np.nonzero(differs[:, x0:x1 + 1].any(axis=1))[0]
        ys = ys[(ys < at["y"]) & (ys > at["y"] - OVER_L * per_l)]
        if len(ys) == 0:
            stop(f"{name}, {way}: no pixel is drawn over the body at {at['x']:.1f}, {at['y']:.1f}")
        # The row is the run of pixel rows that holds the most drawn pixels: a pixel of a near foe's row may stand in these columns, lower or higher.
        ry0, ry1 = max(S.runs_of(np.bincount(ys, minlength=differs.shape[0]) > 0), key=lambda r: int(differs[r[0]:r[1] + 1, x0:x1 + 1].sum()))
        band = differs[ry0:ry1 + 1, x0:x1 + 1]
        runs = S.runs_of(band.any(axis=0))
        if len(runs) != len(row):
            stop(f"{name}, {way}: over the body at {at['x']:.1f} stand {len(runs)} marks apart and its words are {len(row)}")
        marks = []
        for look, (c0, c1) in zip(row, runs):
            mask = band[:, c0:c1 + 1]
            mys = np.nonzero(mask.any(axis=1))[0]
            y0, y1 = ry0 + int(mys.min()), ry0 + int(mys.max())
            mask = differs[y0:y1 + 1, x0 + c0:x0 + c1 + 1]
            counted += int(mask.sum())
            marks.append({"look": look, "stacks": int(said.get("stacks", {}).get(look, 0)), "x0": x0 + c0, "x1": x0 + c1, "y0": y0, "y1": y1,
                          "colour": colours_of(pic[y0:y1 + 1, x0 + c0:x0 + c1 + 1][mask])})
        bodies.append({"x": at["x"], "y": at["y"], "kind": said.get("kind", ""), "marks": marks})
    # 1: nothing differs but the rows.
    if counted != int(differs.sum()):
        stop(f"{name}, {way}: {int(differs.sum())} pixels differ from the bare still and {counted} of them lie in the rows over the foes")
    # 2: each mark of a row told by its own colour, held to those that stand alone.
    alone = {}
    for body in bodies:
        if len(body["marks"]) == 1 and body["marks"][0]["stacks"] <= 1:
            alone.setdefault(body["marks"][0]["look"], body["marks"][0])
    if sorted(alone) != sorted(order):
        stop(f"{name}, {way}: not each of the five stands alone over a body ({sorted(alone)})")
    clear = float("inf")
    for body in bodies:
        if len(body["marks"]) < 2:
            continue
        for m in body["marks"]:
            far = {look: float(np.abs(m["colour"] - ref["colour"]).sum()) for look, ref in alone.items()}
            nearest = min(far, key=far.get)
            rest = min(v for look, v in far.items() if look != nearest)
            if nearest != m["look"] or rest < CLEAR * far[nearest]:
                stop(f"{name}, {way}: the mark drawn where {m['look']} should stand over the body at {body['x']:.1f} is not told as it ({nearest}, {far})")
            clear = min(clear, rest / max(far[nearest], 1e-9))
    for body in bodies:
        marks = body["marks"]
        body["rooms"] = [n["x0"] - m["x1"] - 1 for m, n in zip(marks, marks[1:])]
        body["aside"] = (marks[0]["x0"] + marks[-1]["x1"] + 1) / 2 - body["x"]
        low = max(m["y1"] for m in marks)
        body["feet"] = [low - m["y1"] for m in marks]
        body["tops"] = [m["y0"] - min(k["y0"] for k in marks) for m in marks]
    return {"bodies": bodies, "differs": int(differs.sum()), "clear": clear, "size": size, "per_l": per_l}


def window_of(folder, stills, name):
    by = {s["shot"]: s for s in stills if s["window"] == name}
    for shot in (BARE,) + tuple(w[1] for w in WAYS):
        if shot not in by:
            stop(f"the still {shot} of {name} is not among the facts")
        if by[shot].get("held") is not True or by[shot].get("view") != VIEW:
            stop(f"the still {shot} of {name} is not HELD or not of the {VIEW} view")
    bare = by[BARE]
    bare_pic = read(folder, bare)
    w = {"name": name, "width": bare["width"], "height": bare["height"], "ways": {}, "pics": {}}
    for way, shot, _ in WAYS:
        still = by[shot]
        if still.get("pips") != PIPS or still.get("pipLook") != PIP_LOOK:
            stop(f"the still {shot} of {name} is not of the pips asked")
        if (still.get("foeWay") or "step") != way:
            stop(f"the still {shot} of {name} is not of the way {way} ({still.get('foeWay')})")
        if still["bodies"] != bare["bodies"] or still["pxPerL"] != bare["pxPerL"] or still["lay"] != by[GAME]["lay"]:
            stop(f"the still {shot} of {name} is not of the same bodies as the others")
        w["pics"][way] = read(folder, still)
        w["ways"][way] = rows_of(name, way, still, bare_pic, w["pics"][way])
    w["per_l"], w["per_pt"], w["size"] = bare["pxPerL"], by[GAME]["pxPerPt"], w["ways"]["step"]["size"]
    # 3: the three stills are no one picture.
    w["apart"] = {}
    for a, b in (("step", "even"), ("step", "foot"), ("even", "foot")):
        n = int((np.abs(w["pics"][a] - w["pics"][b]).sum(axis=2) > 0).sum())
        if n == 0:
            stop(f"{name}: the stills of {a} and of {b} are one picture")
        w["apart"][(a, b)] = n
    step, even, foot = (w["ways"][k]["bodies"] for k in ("step", "even", "foot"))
    # 4: the bare rooms even.
    spread = lambda b: max(b["rooms"]) - min(b["rooms"])
    for way in ("even", "foot"):
        for b in w["ways"][way]["bodies"]:
            if len(b["rooms"]) > 1 and spread(b) > EVEN_PX:
                stop(f"{name}, {way}: the bare rooms over the body at {b['x']:.1f} are {b['rooms']} px")
    w["spread"] = {way: max(spread(b) for b in w["ways"][way]["bodies"] if len(b["rooms"]) > 1) for way in ("step", "even", "foot")}
    if w["spread"]["step"] <= EVEN_PX:
        stop(f"{name}: as the game lays it no row's bare rooms differ by more than {EVEN_PX} px: there is nothing to mend")
    # 5: the row's middle over its foe.
    for way in ("even", "foot"):
        for b in w["ways"][way]["bodies"]:
            if len(b["marks"]) > 1 and abs(b["aside"]) > MID_PX:
                stop(f"{name}, {way}: the row over the body at {b['x']:.1f} stands {b['aside']:.2f} px aside")
    w["aside"] = {way: max(abs(b["aside"]) for b in w["ways"][way]["bodies"] if len(b["marks"]) > 1) for way in ("step", "even", "foot")}
    if w["aside"]["step"] <= MID_PX:
        stop(f"{name}: as the game lays it no row stands more than {MID_PX} px aside: there is nothing to mend")
    # 6: the feet level, and FOOT across as EVEN.
    for b in foot:
        if max(b["feet"]) > FOOT_PX:
            stop(f"{name}, foot: the feet over the body at {b['x']:.1f} stand {b['feet']} px over the row's lowest")
    w["feet"] = {way: max(max(b["feet"]) for b in w["ways"][way]["bodies"]) for way in ("step", "even", "foot")}
    if w["feet"]["step"] <= FOOT_PX or w["feet"]["even"] <= FOOT_PX:
        stop(f"{name}: without `foot` no mark's foot stands more than {FOOT_PX} px over its row's lowest: there is nothing to mend")
    for be, bf in zip(even, foot):
        for me, mf in zip(be["marks"], bf["marks"]):
            if abs(me["x0"] - mf["x0"]) > ACROSS_PX or abs(me["x1"] - mf["x1"]) > ACROSS_PX:
                stop(f"{name}: `foot` is not `even` across over the body at {be['x']:.1f}: {me['look']} {me['x0']} to {me['x1']} and {mf['x0']} to {mf['x1']}")
            w["across"] = max(w.get("across", 0), abs(me["x0"] - mf["x0"]), abs(me["x1"] - mf["x1"]))
            if mf["y1"] < me["y1"]:
                stop(f"{name}: `foot` lifts {me['look']} over the body at {be['x']:.1f}")
    w["tops"] = {way: max(max(b["tops"]) for b in w["ways"][way]["bodies"]) for way in ("step", "even", "foot")}
    return w


def cut(pic, box, larger=1):
    x0, y0, x1, y1 = box
    im = Image.fromarray(pic[y0:y1, x0:x1].astype(np.uint8))
    return im if larger == 1 else im.resize((im.width * larger, im.height * larger), Image.NEAREST)


def nums(vs):
    return ", ".join(str(v) for v in vs)


def cell_of(w, i, fs, fb, with_true):
    """One body in the three ways: (its true-size cuts side by side,) its row enlarged in each way, one under the other, and the words."""
    per = [w["ways"][way]["bodies"][i] for way, _, _ in WAYS]
    marks = [m for b in per for m in b["marks"]]
    body = per[0]
    rx0, rx1 = min(m["x0"] for m in marks) - ABOUT, max(m["x1"] for m in marks) + 1 + ABOUT
    ry0, ry1 = min(m["y0"] for m in marks) - ABOUT, max(m["y1"] for m in marks) + 1 + ABOUT
    larger = LARGER[w["per_pt"]]
    large = [cut(w["pics"][way], (rx0, ry0, rx1, ry1), larger) for way, _, _ in WAYS]
    same = [False] + [np.array_equal(np.asarray(large[k]), np.asarray(large[k - 1])) for k in (1, 2)]
    if len(body["marks"]) > 1 and (any(same) or np.array_equal(np.asarray(large[0]), np.asarray(large[2]))):
        stop(f"{w['name']}: the row over the body at {body['x']:.1f} is one picture in two ways")
    true = []
    if with_true:
        side = int(round(SIDE_L * w["per_l"]))
        box = (min(rx0, int(body["x"]) - side), ry0 + ABOUT - OVER_PX, max(rx1, int(body["x"]) + side), int(body["y"] + UNDER_L * w["per_l"]))
        true = [cut(w["pics"][way], box) for way, _, _ in WAYS]
    broad = max(large[0].width, sum(t.width for t in true) + 6 * (len(true) - 1) if true else 0)
    labels = [said if fs.getlength(said) <= broad else "GAME" for _, _, said in WAYS]
    names = ", ".join(S.NAMES[m["look"]] + (f" ({m['stacks']})" if m["stacks"] else "") for m in body["marks"])
    words = [(fb, names + (f", {body['kind']}" if body["kind"] else ""))]
    if len(body["marks"]) > 1:
        words.append((fs, "bare rooms, px: " + "; ".join(f"{said.lower() if k else 'game'} {nums(b['rooms'])}" for k, ((_, _, said), b) in enumerate(zip(WAYS, per)))))
        words.append((fs, "row's middle from the foe's, px: " + "; ".join(f"{said.lower() if k else 'game'} {round(b['aside'], 1) + 0.0:+.1f}" for k, ((_, _, said), b) in enumerate(zip(WAYS, per)))))
        words.append((fs, "feet over the lowest, px: " + "; ".join(f"{said.lower() if k else 'game'} {nums(b['feet'])}" for k, ((_, _, said), b) in enumerate(zip(WAYS, per)))))
        words.append((fs, "tops under the highest, px: " + "; ".join(f"{said.lower() if k else 'game'} {nums(b['tops'])}" for k, ((_, _, said), b) in enumerate(zip(WAYS, per)))))
    else:
        words.append((fs, "set down, px: " + "; ".join(f"{said.lower()} {b['marks'][0]['y1'] - per[0]['marks'][0]['y1']}" for (_, _, said), b in list(zip(WAYS, per))[1:])))
    for k in (1, 2):
        if same[k]:
            words.append((fs, f"{WAYS[k][2]} is one picture with {'the row as the game lays it' if k == 1 else WAYS[k - 1][2]}, pixel for pixel"))
    lines = [(f, l) for f, t in words for l in S.wrap(t, f, broad)]
    high = (LABEL_H + true[0].height + 8 if true else 0) + sum(LABEL_H + TICK + im.height + 4 for im in large) + LINE_H * len(lines)
    return {"true": true, "large": large, "labels": labels, "tick": (body["x"] - rx0) * larger, "broad": broad, "lines": lines, "high": high}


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
    faults = [l.strip() for l in open(a.faults, encoding="utf-8") if l.strip()] if a.faults else []
    ft, fb, fs = S.font(15, True), S.font(12, True), S.font(12)

    def measured(w):
        return (f"{WINDOWS[w['name']].upper()}, {w['width']}x{w['height']}, {w['per_l']:.2f} px to one L, a mark {w['size']:.0f} px: the bare rooms of a row of three and more differ by "
                f"{w['spread']['step']} px at most as the game lays it, {w['spread']['even']} in EVEN, {w['spread']['foot']} in FOOT; a row of two and more stands "
                f"{w['aside']['step']:.1f} px aside of its foe at most as the game lays it, {w['aside']['even']:.1f} in EVEN, {w['aside']['foot']:.1f} in FOOT; a mark's foot stands "
                f"{w['feet']['step']} px over its row's lowest at most as the game lays it, {w['feet']['even']} in EVEN, {w['feet']['foot']} in FOOT; a mark's top "
                f"{w['tops']['step']} px under its row's highest at most as the game lays it, {w['tops']['even']} in EVEN, {w['tops']['foot']} in FOOT.")

    head = [
        (ft, "THE ROW OVER A FOE IN THREE WAYS: AS THE GAME LAYS IT, EVEN, FOOT. HELD, the widest view, look B, the blue pips, the grass"),
        (fs, "Dev page alone: EVEN and FOOT are two OFFERS and NOTHING OF THEM IS IN THE GAME. Each still the game's own drawer drew on the dev page, HELD (no time passes), "
             "twelve bodies with their words handed by hand: no weapon struck. AS THE GAME LAYS IT: a step from middle to middle. EVEN: one length between the rooms of two "
             "neighbours, and the rooms' middle over the foe. FOOT: EVEN, and each mark set down so that the feet stand on one line."),
        (fs, "Each row of two marks and more: at true size with its foe in the three ways, and under them the row alone, enlarged "
             + " and ".join(f"{LARGER[w['per_pt']]} times on {WINDOWS[w['name']]}" for w in wins) + ", the three cut between the same columns and rows of the picture. "
             "The small tick over an enlarged row is the middle of its foe. A number after Chill is its stacks (the pips). A mark alone is shown enlarged only."),
        (fs, f"PROVED before it wrote, from the drawn pictures: {4 * len(wins)} stills, every one HELD; each of the three ways is the bare still pixel for pixel but for the "
             "rows over the foes; in every way each row is as many marks apart as its words and each mark of a row of two and more is told by the colours of its own pixels (the "
             "least clear " + " and ".join(f"{min(x['clear'] for x in w['ways'].values()):.1f}" for w in wins) + " times nearer its own than the next); the three stills of a window "
             "are no one picture (" + "; ".join(f"{WINDOWS[w['name']]} {w['apart'][('step', 'even')]:,}, {w['apart'][('step', 'foot')]:,} and {w['apart'][('even', 'foot')]:,} pixels "
             "apart" for w in wins) + ", game from EVEN, game from FOOT, EVEN from FOOT), and of each row of two and more shown the three cuts are no one picture; "
             f"in EVEN and FOOT the bare rooms of a row differ by {EVEN_PX} px at most and a row's middle stands within {MID_PX} px of its foe's; in FOOT each mark's foot is within "
             f"{FOOT_PX} px of its row's lowest, and across FOOT is EVEN (each mark between the same columns, " + " and ".join(str(w["across"]) for w in wins) + " px more or less at most); as the game lays it each of the three is broken by a row."),
    ] + [(fs, measured(w)) for w in wins]
    head_lines = []
    for f, t in head:
        head_lines += [(f, l) for l in S.wrap(t, f, BROAD - 2 * PAD)] + [(None, "")]

    blocks = []
    for w in wins:
        bodies = w["ways"]["step"]["bodies"]
        seen, picked, left_out = set(), [], 0
        for i, b in enumerate(bodies):
            key = tuple((m["look"], m["stacks"]) for m in b["marks"])
            if key in seen:
                left_out += 1
                continue
            seen.add(key)
            picked.append(i)
        lines = []
        for want, with_true in ((lambda n: n == 2, True), (lambda n: n > 2, True), (lambda n: n == 1, False)):
            cells = [cell_of(w, i, fs, fb, with_true) for i in picked if want(len(bodies[i]["marks"]))]
            if not cells:
                continue
            if sum(c["broad"] for c in cells) + GUTTER * (len(cells) - 1) > BROAD - 2 * PAD:
                stop(f"{w['name']}: a line of cuts is broader than the sheet")
            lines.append(cells)
        blocks.append((w, lines, left_out))
    fault_lines = [l2 for l in faults for l2 in S.wrap(l, fs, BROAD - 2 * PAD)]

    high = PAD + sum(16 if f else 6 for f, _ in head_lines)
    for w, lines, _ in blocks:
        high += 26 + sum(max(c["high"] for c in cells) + 14 for cells in lines)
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
    for w, lines, left_out in blocks:
        d.line([(PAD, y), (BROAD - PAD, y)], fill=S.RULE, width=1)
        title = f"{WINDOWS[w['name']].upper()}: each row in the three ways" + (f" ({left_out} of the twelve bodies left out: its row is that of a body shown)" if left_out else "")
        d.text((PAD, y + 6), title, font=fb, fill=S.INK)
        y += 26
        for cells in lines:
            x = PAD
            for c in cells:
                ty = y
                if c["true"]:
                    tx = x
                    for im, (_, _, said) in zip(c["true"], WAYS):
                        d.text((tx, ty), said if fs.getlength(said) <= im.width else "GAME", font=fs, fill=S.INK)
                        sheet.paste(im, (tx, ty + LABEL_H))
                        tx += im.width + 6
                    ty += LABEL_H + c["true"][0].height + 8
                for im, label in zip(c["large"], c["labels"]):
                    d.text((x, ty), label, font=fs, fill=S.INK)
                    ty += LABEL_H
                    d.line([(x + int(c["tick"]), ty), (x + int(c["tick"]), ty + TICK - 2)], fill=S.INK, width=1)
                    ty += TICK
                    sheet.paste(im, (x, ty))
                    ty += im.height + 4
                for f, l in c["lines"]:
                    d.text((x, ty), l, font=f, fill=S.INK)
                    ty += LINE_H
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
    name = (f"Dusk Knight - the row over a foe in three ways, as the game lays it, even, foot, at true size and enlarged, {' and '.join(WINDOWS[n] for n in names)}, "
            f"the widest view, look B, the blue pips, HELD - {sheet.width}x{sheet.height}.png")
    if len(name.encode("utf-8")) > 250:
        stop("the sheet's name is too long for a file")
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= S.MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {S.MOST} or more")
    for f, l in head[3:]:
        print("foe row ways sheet: " + l)
    for w in wins:
        for way, _, _ in WAYS:
            for b in w["ways"][way]["bodies"]:
                print(f"foe row ways sheet: {w['name']} {way} {'+'.join(m['look'] for m in b['marks'])}: broad {[m['x1'] - m['x0'] + 1 for m in b['marks']]} "
                      f"rooms {b['rooms']} aside {b['aside']:+.2f} feet {b['feet']} tops {b['tops']}")
    print(f"foe row ways sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
