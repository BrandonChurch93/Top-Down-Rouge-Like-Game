#!/usr/bin/env python3
# MARKS 161, dev: THE ROWS OF FOES THAT STAND CLOSE, READ BACK FROM THE DRAWN PICTURES, ONE SHEET.
# The stills: dev/status-still.mjs --close (dev/status-lay.ts, STATUS_CLOSE: groups of three plain hounds as
# near as the rules keep two bodies in pursuit), HELD: the still `bare`, the still with every body's row (the
# game's own row, src/world/marks/status.ts, layStatusRow), and for each body the still with its row alone.
#   python3 src/world/marks/dev/status-close-sheet.py --facts <dir>/FACTS.json --windows wide,phoneUpright
#     --out-dir <dir> [--faults <txt>]
# WHAT IT READS, pixel by pixel:
#   a row's own pixels: where the still of that row alone is not the bare still;
#   UNDER ANOTHER'S MARK: an own pixel that the still of every row draws otherwise than the row alone, and
#   nearer what another body's row alone draws there than its own (the other row is drawn over it);
#   OVER ANOTHER FOE: an own pixel inside the box the view says of another body's picture.
# A mark is the run of columns its row alone draws without a break, in the row's order.
# PROVES BEFORE IT WRITES, from the drawn pictures, else no sheet is written:
#   1 every still is HELD and of the lay of foes that stand close;
#   2 the still of every row is not the bare still, and no still of a row alone is;
#   3 a row alone is drawn over its own body and nowhere else (within ABOUT of its place), as many marks apart
#     as its words;
#   4 the still of every row differs from the bare still nowhere but where some row alone does.
# The bounds are the sheet's own, no number of the game.
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
WINDOWS = {"wide": "the computer", "ipad": "the iPad", "phoneUpright": "the upright phone", "phoneSideways": "the sideways phone"}
ALL = "pictures-pips-corner-look-blue"
ORDER = ("bleed", "burn", "chill", "rot", "shock")
SAID = {"bleed": "Bleed", "burn": "Burn", "chill": "Chill", "rot": "Rot", "shock": "Shock"}
WAYS = {"beside": "side by side", "behind": "one behind the other"}
# How far about a body its row alone may be drawn, in L: to each side and up from its place; and a little down.
ABOUT = {"side": 1.6, "up": 1.7, "down": 0.1}
# A mark counts as under another's by this share of its own pixels and more ("by half and more").
HALF = 0.5
# How many times a group is enlarged, by the pixels of the window to one point.
LARGER = {1: 3, 2: 2, 3: 2}
PAD = 16
GAP = 12
BROAD = 1280
INK = (20, 20, 24)
PAPER = (244, 242, 236)
HIDDEN = (255, 0, 255)
MOST = 3_000_000


def stop(why):
    print(f"status close sheet: NO SHEET: {why}", file=sys.stderr)
    sys.exit(1)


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


def runs_of(flags):
    """The runs of true in a list of flags, each as its first and last place."""
    out, start = [], None
    for i, f in enumerate(list(flags) + [False]):
        if f and start is None:
            start = i
        if not f and start is not None:
            out.append((start, i - 1))
            start = None
    return out


def read(folder, still):
    path = os.path.join(folder, os.path.basename(still["file"]))
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.int32)


def window_of(folder, stills, name):
    shots = [s for s in stills if s["window"] == name]
    if not shots:
        stop(f"{name}: no still")
    for s in shots:
        if not s.get("held") or not s.get("close"):
            stop(f"{name}: {s['shot']} is not a HELD still of the lay of foes that stand close")
    same = bool(shots[0].get("closeSame"))
    if any(bool(s.get("closeSame")) != same for s in shots):
        stop(f"{name}: stills of both lists of the lay")
    by = {s["shot"]: s for s in shots}
    if "bare" not in by or ALL not in by:
        stop(f"{name}: the still bare or the still of every row is not there")
    first = by[ALL]
    lay, per_l = first["lay"], first["pxPerL"]
    n = len(lay["bodies"])
    bare, every = read(folder, by["bare"]), read(folder, by[ALL])
    differs = np.abs(every - bare).sum(axis=2) > 0
    if not differs.any():
        stop(f"{name}: the still of every row is the bare still")
    high, broad = differs.shape
    alone, own = [], []
    for i in range(n):
        shot = f"{ALL}-only-{i:02d}"
        if shot not in by or by[shot].get("only") != i:
            stop(f"{name}: no still of the row of body {i} alone")
        pic = read(folder, by[shot])
        mask = np.abs(pic - bare).sum(axis=2) > 0
        if not mask.any():
            stop(f"{name}: the still of the row of body {i} alone is the bare still")
        at = first["bodies"][i]
        ys, xs = np.nonzero(mask)
        if xs.min() < at["x"] - ABOUT["side"] * per_l or xs.max() > at["x"] + ABOUT["side"] * per_l or ys.min() < at["y"] - ABOUT["up"] * per_l or ys.max() > at["y"] + ABOUT["down"] * per_l:
            stop(f"{name}: the row of body {i} alone is drawn beyond its own body ({xs.min()}..{xs.max()}, {ys.min()}..{ys.max()} about {at['x']:.0f}, {at['y']:.0f})")
        alone.append(pic)
        own.append(mask)
    union = np.zeros_like(differs)
    for mask in own:
        union |= mask
    if (differs & ~union).any():
        stop(f"{name}: {int((differs & ~union).sum())} pixels of the still of every row differ from the bare still where no row alone does")
    # Under another's mark: drawn otherwise than alone, and nearer what another row alone draws there.
    under = []
    for i in range(n):
        changed = own[i] & (np.abs(every - alone[i]).sum(axis=2) > 0)
        mine = np.abs(every - alone[i]).sum(axis=2)
        nearer = np.zeros_like(changed)
        for k in range(n):
            if k != i:
                nearer |= own[k] & (np.abs(every - alone[k]).sum(axis=2) < mine)
        under.append(changed & nearer)
    # The boxes of the bodies' pictures from the bare still: with a row laid, the view counts the row into its body's box.
    boxes = by["bare"].get("laid") or []
    if len(boxes) != n or any(b is None for b in boxes):
        stop(f"{name}: the view says no box of a body's picture in the bare still")
    bodies = []
    for i, said in enumerate(lay["bodies"]):
        row = [look for look in ORDER if look in said["shown"]]
        ys, xs = np.nonzero(own[i])
        x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
        runs = runs_of(own[i][y0:y1 + 1, x0:x1 + 1].any(axis=0))
        if len(runs) != len(row):
            stop(f"{name}: the row of body {i} alone stands {len(runs)} marks apart and its words are {len(row)}")
        over = np.zeros_like(differs)
        for k, b in enumerate(boxes):
            if k != i and b is not None:
                over[max(0, int(np.floor(b["y0"]))):int(np.ceil(b["y1"])) + 1, max(0, int(np.floor(b["x0"]))):int(np.ceil(b["x1"])) + 1] = True
        marks = []
        for look, (c0, c1) in zip(row, runs):
            cols = slice(x0 + c0, x0 + c1 + 1)
            mine = int(own[i][:, cols].sum())
            marks.append({"look": look, "stacks": int(said.get("stacks", {}).get(look, 0)), "own": mine, "under": int(under[i][:, cols].sum()), "over": int((own[i] & over)[:, cols].sum())})
        bodies.append({"group": said["group"], "way": said["way"], "x": first["bodies"][i]["x"], "y": first["bodies"][i]["y"], "box": (x0, y0, x1, y1), "marks": marks,
                       "laid": boxes[i] if i < len(boxes) else None})
    groups = []
    for g in sorted({b["group"] for b in bodies}):
        of = [b for b in bodies if b["group"] == g]
        marks = [(k, m) for k, b in enumerate(of) for m in b["marks"]]
        shares = [m["under"] / m["own"] for _, m in marks]
        worst = max(range(len(marks)), key=lambda j: shares[j])
        x0 = min(min(b["box"][0] for b in of), min(int(b["laid"]["x0"]) for b in of if b["laid"]))
        y0 = min(b["box"][1] for b in of)
        x1 = max(max(b["box"][2] for b in of), max(int(np.ceil(b["laid"]["x1"])) for b in of if b["laid"]))
        y1 = max(max(b["box"][3] for b in of), max(int(np.ceil(b["laid"]["y1"])) for b in of if b["laid"]))
        own_n = sum(m["own"] for _, m in marks)
        if same and any([m["look"] for m in b["marks"]] != [m["look"] for m in of[0]["marks"]] for b in of):
            stop(f"{name}: the group {g} is of the list of the same words and its bodies carry other words")
        groups.append({"group": g, "way": of[0]["way"], "each": len(of[0]["marks"]), "same": same, "looks": [m["look"] for m in of[0]["marks"]], "bodies": of, "marks": len(marks),
                       "whole": sum(1 for s in shares if s == 0), "part": sum(1 for s in shares if 0 < s < HALF), "half": sum(1 for s in shares if s >= HALF),
                       "worst": {"foe": marks[worst][0], "look": marks[worst][1]["look"], "share": shares[worst]},
                       "under": sum(m["under"] for _, m in marks) / own_n, "over": sum(m["over"] for _, m in marks) / own_n,
                       "box": (max(0, x0 - PAD), max(0, y0 - PAD), min(broad, x1 + PAD + 1), min(high, y1 + PAD + 1))})
    hidden = np.zeros_like(differs)
    for mask in under:
        hidden |= mask
    of0 = [b for b in bodies if b["group"] == groups[0]["group"]]
    return {"name": name, "same": same, "width": first["width"], "height": first["height"], "per_l": per_l, "size": lay["sizeL"] * per_l, "per_pt": first["pxPerPt"], "stills": len(shots), "differs": int(differs.sum()),
            "apart": of0[1]["x"] - of0[0]["x"], "body": (of0[0]["laid"]["x1"] - of0[0]["laid"]["x0"]) if of0[0]["laid"] else None,
            "every": every.astype(np.uint8), "hidden": hidden, "groups": groups,
            "box": (max(0, min(g["box"][0] for g in groups) - PAD), max(0, min(g["box"][1] for g in groups) - PAD), min(broad, max(g["box"][2] for g in groups) + PAD), min(high, max(g["box"][3] for g in groups) + PAD))}


def cut(pic, box, larger=1):
    img = Image.fromarray(pic[box[1]:box[3], box[0]:box[2]])
    return img.resize((img.width * larger, img.height * larger), Image.NEAREST) if larger > 1 else img


def said_group(g):
    foe = ("first", "second", "third")
    line = (f"{WAYS[g['way']].upper()}, {'ONE MARK' if g['each'] == 1 else ('TWO' if g['each'] == 2 else 'THREE') + ' MARKS'} EACH{', THE SAME ON EACH (' + ', '.join(SAID[l] for l in g['looks']) + ')' if g['same'] else ''} ({g['marks']} marks): {g['whole']} drawn as alone, "
            f"{g['part']} in part under another's, {g['half']} by half and more.")
    worst = g["worst"]
    more = (f"The worst: {SAID[worst['look']]} of the {foe[worst['foe']]} foe, {worst['share'] * 100:.0f}% of its pixels under another's mark. " if worst["share"] > 0 else "No mark under another's. ")
    return line, more + f"Of all the marks' pixels {g['under'] * 100:.0f}% lie under another's mark and {g['over'] * 100:.0f}% over another foe's picture box."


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
    same = wins[0]["same"]
    if any(w["same"] != same for w in wins):
        stop("the windows are of two lists of the lay")
    count = {4: "four", 6: "six"}.get(len(wins[0]["groups"]), str(len(wins[0]["groups"])))
    ft, fb, fs = font(15, True), font(12, True), font(12)
    inner = BROAD - 2 * PAD
    head = [
        (ft, "THE ROWS OF FOES THAT STAND CLOSE" + (" AND CARRY THE SAME WORDS, as where one weapon has struck a huddle" if same else "") + ". HELD, the widest view, look B, the blue pips, the grass. DEV PAGE ALONE: NOTHING OF THE MARKS IS WIRED INTO THE GAME"),
        (fs, "Each still the game's own drawer drew on the dev page, HELD (no time passes): groups of three plain hounds with their words handed by hand (no weapon struck)" + (", every hound of a group with the words of its neighbours" if same else "") + ", "
             "neighbours as near as the rules keep two bodies in pursuit (the data's enemy_sep_factor times the sum of their radii; src/sim/enemies/index.ts, separate). "
             "The rows are the game's own row over a foe (src/world/marks/status.ts, layStatusRow; EVEN since MARKS 160), each drawn right after its own body, so the row of a "
             "body drawn later lies over the row of one drawn before. In what order the game will draw the rows of two bodies is the scene's: UNKNOWN, nothing is wired."),
        (fs, f"For each window: the {count} groups at true size, then each group enlarged (" + ", ".join(f"{LARGER[w['per_pt']]} times on {WINDOWS[w['name']]}" for w in wins) + ") twice: AS DRAWN, and the same with every pixel of a mark that lies UNDER "
             "ANOTHER FOE'S MARK painted magenta (the mark under it is not seen there). A number after Chill in the lay is its stacks (the pips)." + (" Where a mark lies on its like, what is seen is the mark of the body drawn later." if same else "")),
        (fs, "PROVED before it wrote, from the drawn pictures: " + "; ".join(f"{WINDOWS[w['name']]} {w['stills']} stills, every one HELD, the still of every row {w['differs']:,} pixels "
             "from the bare still" for w in wins) + "; every row alone is not the bare still, is drawn over its own body and nowhere else and stands as many marks apart as its "
             "words; the still of every row differs from the bare still nowhere but where a row alone does. UNDER ANOTHER'S MARK is read pixel by pixel: drawn otherwise than "
             "the row alone, and nearer what another body's row alone draws there."),
    ]
    blocks = []
    for w in wins:
        title = (f"{WINDOWS[w['name']].upper()}, {w['width']}x{w['height']}, {w['per_l']:.2f} px to one L, a mark {w['size']:.0f} px: two hounds stand {w['apart']:.1f} px apart, and the box "
                 f"the view says of a hound's picture is {w['body']:.0f} px broad. AT TRUE SIZE:")
        whole = cut(w["every"], w["box"])
        painted = w["every"].copy()
        painted[w["hidden"]] = HIDDEN
        cells = []
        for g in w["groups"]:
            one, two = cut(w["every"], g["box"], LARGER[w["per_pt"]]), cut(painted, g["box"], LARGER[w["per_pt"]])
            if one.width * 2 + GAP > inner:
                stop(f"{w['name']}: the group {g['group']} enlarged is broader than the sheet")
            line, more = said_group(g)
            cells.append((one, two, [line], wrap(more, fs, inner)))
        blocks.append((wrap(title, fb, inner), whole, cells))
    fault_lines = []
    for f in faults:
        fault_lines += wrap(f, fs, inner)
    high = PAD
    for fnt, words in head:
        high += len(wrap(words, fnt, inner)) * (fnt.size + 5) + 6
    for title, whole, cells in blocks:
        high += GAP + len(title) * 17 + 4 + whole.height + GAP
        for one, two, line, more in cells:
            high += 17 + 16 + one.height + 4 + len(more) * 16 + GAP
    if fault_lines:
        high += GAP + 20 + len(fault_lines) * 16
    high += PAD
    sheet = Image.new("RGB", (BROAD, high), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for fnt, words in head:
        for l in wrap(words, fnt, inner):
            d.text((PAD, y), l, font=fnt, fill=INK)
            y += fnt.size + 5
        y += 6
    for title, whole, cells in blocks:
        y += GAP
        for l in title:
            d.text((PAD, y), l, font=fb, fill=INK)
            y += 17
        y += 4
        sheet.paste(whole, (PAD, y))
        y += whole.height + GAP
        for one, two, line, more in cells:
            d.text((PAD, y), line[0], font=fb, fill=INK)
            y += 17
            d.text((PAD, y), "AS DRAWN", font=fs, fill=INK)
            d.text((PAD + one.width + GAP, y), "MAGENTA: A MARK LIES UNDER ANOTHER FOE'S MARK HERE", font=fs, fill=INK)
            y += 16
            sheet.paste(one, (PAD, y))
            sheet.paste(two, (PAD + one.width + GAP, y))
            y += one.height + 4
            for l in more:
                d.text((PAD, y), l, font=fs, fill=INK)
                y += 16
            y += GAP
    if fault_lines:
        y += GAP
        d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md), the painter's own look:", font=fb, fill=INK)
        y += 20
        for l in fault_lines:
            d.text((PAD, y), l, font=fs, fill=INK)
            y += 16
    name = f"Dusk Knight - the rows of foes that stand close{' and carry the same words' if same else ''}, as drawn and with the marks under another's painted, {' and '.join(WINDOWS[w['name']] for w in wins)}, the widest view, look B, the blue pips, HELD - {sheet.width}x{sheet.height}.png"
    if len(name.encode()) > 250:
        stop(f"the sheet's name is {len(name.encode())} bytes long")
    os.makedirs(a.out_dir, exist_ok=True)
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    weighs = os.path.getsize(out)
    if weighs >= MOST:
        os.remove(out)
        stop(f"the sheet weighs {weighs:,} bytes")
    for w in wins:
        print(f"status close sheet: {WINDOWS[w['name']]}: {w['stills']} stills HELD; two hounds {w['apart']:.1f} px apart, a mark {w['size']:.0f} px, a hound's box {w['body']:.0f} px")
        for g in w["groups"]:
            line, more = said_group(g)
            print(f"  {line} {more}")
            for k, b in enumerate(g["bodies"]):
                print("    foe " + str(k + 1) + ": " + ", ".join(f"{SAID[m['look']]} {m['under']}/{m['own']} under, {m['over']} over a foe" for m in b["marks"]))
    print(f"status close sheet: {out} {sheet.width}x{sheet.height}, {weighs:,} bytes")


if __name__ == "__main__":
    main()
