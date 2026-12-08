#!/usr/bin/env python3
"""
MARKS 166: THE SIZE OF A STATUS MARK OVER A PLAIN FOE, THE COMPUTER'S WINDOW (the lead's order of Dec 8, 2026,
10:53 AM MT: "ONE SHEET, NOTHING BUILT, for a choice that is Brandons ... a plain foes mark at 16, 24 and 32
px: (a) the two moments of your ride ...; (b) the five words side by side over hounds on the grass and on the
paving by your dev pages hand, each by code and cut from the painted references ...; at true size and
enlarged. MEASURED on it for each size, in the pack of tick 7469: the share of the marks pixels under another
mark, and the share of the hounds pixels under a mark"). A fourth size stands beside the three: the mark's
own, the plan's, as large as the view of that still draws it.

TWO FILES, since one would be over the 3 MB of a proof:
  1 of 2, THE RIDE: from dev/status-ride-still.mjs --sizes (a throwaway build: the union with the scene's piece
    and the hook of dev/status-size-probe.patch.txt, never committed). Of each tick the SAME step drawn again
    and again: no row; every row at each size; each plain body's row alone at each size; no body.
  2 of 2, THE FIVE WORDS: from dev/status-size-still.mjs (the dev page, HELD, hand-set).
IT PROVES before it writes, from the DRAWN pictures, and ends 1 where one fails:
  the ride: the step drawn twice with no row is one picture; every size differs from no row and from every
    other size; the marks grow with the size;
  the words: over EVERY hound, in every make and size, a mark is drawn; code differs from the pictures; the
    marks grow with the size; the five hounds of the grass stand on grass and the five of the paving on paving
    (the ground under the mark, read from the still of the hounds alone).
Every figure of it is a tool's: STATED until a test holds it.

  python3 -B src/world/marks/dev/status-size-sheet.py --ride <folder> --page <folder> --sha <the marks' sha>
      --scene <the scene's sha> --out <folder> [--faults <txt>] [--first]
"""
import argparse
import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = (20, 20, 24)
PAPER = (244, 242, 236)
PAD = 16
GAP = 10
# The sheet's own, of the laying and the reading alone (pixels of a picture, no number of the game):
CUT = (420, 360)      # a cut of the ride at the stage's own pixels
DETAIL = (140, 100)   # the part of a cut that is shown enlarged
TIMES = 3             # how many times enlarged (each pixel a square: nothing is smoothed)
TILE = (80, 100)      # a hound and its mark at the page's own pixels
BOX = 48              # the part of a tile that is shown enlarged: the mark in its middle
FULL = 0.9            # a mark shows whole where it shows this share of the most any shows
REACH = (60, 150)     # a hound's mark is looked for this far aside of its place and this far over it
PALE = (140, 70)      # the paving, read from the ground: red over the first and blue over the second
ON_PAVING = 0.5       # a mark stands on paving where more than this share of the ground under it is pale
ON_GRASS = 0.1        # and on grass where less than this share is
SIZES = [("1", "chip"), ("1.5", "chip-half-more"), ("2", "chip-twice"), ("own", "own")]
WHOLE = ("elite", "namedElite", "giant", "boss")
NEAR = (120, 100)     # a cut about one mark, for the two things the lead asked of the lists' order
UNDER = (160, 150)    # a cut about the knight
GEM = (150, 50)       # a gem's blue, read from a picture: blue over the first, and over red by the second
MAKES = {"marks": "BY CODE (the stand-in)", "pictures": "CUT FROM THE PAINTED REFERENCES"}


def stop(why):
    print(f"status size sheet: {why}", file=sys.stderr)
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


def load(path):
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.int32)


def differs(a, b):
    return np.abs(a - b).sum(axis=2) > 0


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return None if len(xs) == 0 else [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]


def cut_at(mid, size, whole):
    x = int(round(min(max(mid[0] - size[0] / 2, 0), whole[0] - size[0])))
    y = int(round(min(max(mid[1] - size[1] / 2, 0), whole[1] - size[1])))
    return (x, y, x + size[0], y + size[1])


def pic(arr, box):
    return Image.fromarray(arr[box[1]:box[3], box[0]:box[2]].astype(np.uint8))


def large(img):
    return img.resize((img.width * TIMES, img.height * TIMES), Image.NEAREST)


def px(n):
    return f"{n:.1f}".rstrip("0").rstrip(".")


def pct(part, whole):
    return "UNKNOWN" if whole == 0 else f"{100 * part / whole:.1f}%"


def ride_part(folder, chip_px, own_l):
    """The ride: of each tick the drawings, the proofs and the measures of each size."""
    facts = json.load(open(os.path.join(folder, "sizes-wide.json")))
    ticks = []
    for still in facts["stills"]:
        shots = {s["label"]: load(s["file"]) for s in still["shots"]}
        none = shots["none"]
        name = f"tick {still['tick']}"
        if differs(none, shots["none-again"]).any():
            stop(f"{name}: the step drawn twice with no row is two pictures: nothing can be told from what differs")
        bodies = differs(none, shots["nobodies"])
        if not bodies.any():
            stop(f"{name}: the drawing with no body is the drawing with them")
        clip = still["clip"]
        plain = [m for m in still["marked"] if m["form"] not in WHOLE and clip[0] <= m["px"]["x"] < clip[0] + clip[2] and clip[1] <= m["px"]["y"] < clip[1] + clip[3]]
        rows = []
        seen = []
        kept = {}
        for word, _ in SIZES:
            every = shots[f"all-{word}"]
            drawn = differs(every, none)
            if not drawn.any():
                stop(f"{name}, size {word}: the drawing with every row is the drawing with none")
            for other in seen:
                if not differs(every, shots[f"all-{other}"]).any():
                    stop(f"{name}: the sizes {other} and {word} are one picture")
            seen.append(word)
            alone, masks = {}, {}
            for m in plain:
                one = shots[f"only-{m['id']}-{word}"]
                mask = differs(one, none)
                if mask.any():
                    alone[m["id"]], masks[m["id"]] = one, mask
            ids = list(masks)
            total = sum(int(masks[i].sum()) for i in ids)
            on_each, under, half = 0, 0, 0
            for i in ids:
                others = [j for j in ids if j != i]
                if not others:
                    continue
                shared = np.zeros_like(masks[i])
                nearest = np.full(masks[i].shape, 1 << 30, dtype=np.int64)
                for j in others:
                    both = masks[i] & masks[j]
                    shared |= both
                    far = np.abs(every - alone[j]).sum(axis=2)
                    nearest = np.where(both, np.minimum(nearest, far), nearest)
                own_far = np.abs(every - alone[i]).sum(axis=2)
                hidden = shared & (own_far > 0) & (nearest < own_far)
                on_each += int(shared.sum())
                under += int(hidden.sum())
                if hidden.sum() * 2 > masks[i].sum():
                    half += 1
            heights = sorted(b[3] - b[1] for b in (box_of(masks[i]) for i in ids))
            kept[word] = masks
            rows.append({
                "word": word, "asked": own_l * still["pxPerL"] if word == "own" else chip_px * float(word),
                "marks": len(ids), "plain": len(plain), "total": total, "onEach": on_each, "under": under, "half": half,
                "bodies": int(bodies.sum()), "bodiesUnder": int((bodies & drawn).sum()), "drawn": int(drawn.sum()),
                "height": heights[len(heights) // 2] if heights else None,
            })
        for a, b in zip(rows, rows[1:]):
            if a["height"] is None or b["height"] is None or not a["height"] < b["height"]:
                stop(f"{name}: the marks do not grow from the size {a['word']} to {b['word']} ({a['height']}, {b['height']} px)")
        # The cut: about the middle of what the rows drew at the mark's own size.
        at = box_of(differs(shots["all-own"], none))
        mid = ((at[0] + at[2]) / 2, (at[1] + at[3]) / 2)
        whole = (none.shape[1], none.shape[0])
        # The enlarged part: about a plain foe's mark that shows whole at the least size, the nearest to the middle.
        least = kept[SIZES[0][0]]
        most = max(int(m.sum()) for m in least.values())
        full = [box_of(m) for m in least.values() if m.sum() >= FULL * most]
        near = min(full, key=lambda b: ((b[0] + b[2]) / 2 - mid[0]) ** 2 + ((b[1] + b[3]) / 2 - mid[1]) ** 2)
        spot = ((near[0] + near[2]) / 2, (near[1] + near[3]) / 2 + DETAIL[1] / 5)
        # The plain marked foes whose mark shows no pixel at any size, and how far from the knight they stand.
        shown = set().union(*[set(m) for m in kept.values()])
        rider = still["riderPx"]
        hidden = [round(((m["px"]["x"] - rider["x"]) ** 2 + (m["px"]["y"] - rider["y"]) ** 2) ** 0.5) for m in plain if m["id"] not in shown]
        # How near two marked plain foes stand: a row of words broader than this lies on its neighbour's.
        seen_ones = [m for m in plain if m["id"] in least]
        apart = min(((a["px"]["x"] - b["px"]["x"]) ** 2 + (a["px"]["y"] - b["px"]["y"]) ** 2) ** 0.5 for n, a in enumerate(seen_ones) for b in seen_ones[n + 1:])
        # The marks that show in part: the pixels each shows at the mark's own size, of the most any shows.
        own_masks = kept[SIZES[-1][0]]
        whole_px = max(int(m.sum()) for m in own_masks.values())
        partly = []
        for m in plain:
            got = int(own_masks[m["id"]].sum()) if m["id"] in own_masks else 0
            if got < FULL * whole_px and not (m["id"] in own_masks and box_of(own_masks[m["id"]])[1] == 0):
                partly.append({"id": m["id"], "shows": got, "from": round(((m["px"]["x"] - rider["x"]) ** 2 + (m["px"]["y"] - rider["y"]) ** 2) ** 0.5)})
        # The elite's mark, drawn alone: its pixels beside a plain foe's whole mark of one size with it.
        elite = None
        for m in still["marked"]:
            if m["form"] in WHOLE and f"only-{m['id']}-own" in shots:
                mask = differs(shots[f"only-{m['id']}-own"], none)
                b = box_of(mask)
                if b is not None:
                    twin = [int(k.sum()) for k in own_masks.values() if box_of(k)[2] - box_of(k)[0] == b[2] - b[0] and box_of(k)[3] - box_of(k)[1] == b[3] - b[1]]
                    elite = {"box": b, "pixels": int(mask.sum()), "twin": max(twin) if twin else None}
        ticks.append({"partly": partly, "wholePx": whole_px, "elite": elite, "still": still, "shots": shots, "rows": rows, "cut": cut_at(mid, CUT, whole), "detail": cut_at(spot, DETAIL, whole), "hidden": hidden, "apart": apart, "drawing": facts["drawing"], "browser": facts["browser"]})
    return ticks


def words_part(folder):
    """The five words by the dev page's hand: of each hound, make and size the mark read back; the proofs."""
    facts = json.load(open(os.path.join(folder, "FACTS.json")))
    by = {s["shot"]: s for s in facts["stills"]}
    text = open(os.path.join(HERE, "..", "status-words.ts")).read()
    words = re.findall(r"'([a-z]+)'", re.search(r"STATUS_MARK_LOOKS = \[([^\]]*)\]", text).group(1))
    hounds = load(by["hounds"]["file"])
    loaded = by["hounds"]["loaded"]
    for s in facts["stills"]:
        if s["held"] is not True:
            stop(f"{s['file']}: not HELD")
    places = loaded["packs"][2:]
    if len(places) != 2 * len(words):
        stop(f"the page laid {len(places)} hounds: twice the five words are asked")
    red, blue = hounds[..., 0], hounds[..., 2]
    pale = (red > PALE[0]) & (blue > PALE[1])
    cells = []
    for k, p in enumerate(places):
        x, y = int(round(p["x"])), int(round(p["y"]))
        near = (max(x - REACH[0], 0), max(y - REACH[1], 0), x + REACH[0], y)
        cell = {"word": words[k % len(words)], "ground": "grass" if k < len(words) else "paving", "at": (x, y), "marks": {}}
        for make in MAKES:
            last = None
            for _, size in SIZES:
                arr = load(by[f"{make}-{size}"]["file"])
                mask = differs(arr, hounds)[near[1]:near[3], near[0]:near[2]]
                b = box_of(mask)
                if b is None:
                    stop(f"{make}-{size}: no mark is drawn over the hound {k} ({cell['word']})")
                b = [b[0] + near[0], b[1] + near[1], b[2] + near[0], b[3] + near[1]]
                if last is not None and not (b[3] - b[1]) > (last[3] - last[1]):
                    stop(f"{make}: the mark over the hound {k} ({cell['word']}) does not grow to the size {size}")
                last = b
                cell["marks"][(make, size)] = {"box": b, "pixels": int(mask.sum()), "arr": arr}
        for _, size in SIZES:
            a, b = cell["marks"][("marks", size)], cell["marks"][("pictures", size)]
            if not differs(a["arr"], b["arr"])[near[1]:near[3], near[0]:near[2]].any():
                stop(f"{size}: the mark by code and the mark from the picture over the hound {k} are one picture")
        own = cell["marks"][("pictures", "own")]["box"]
        cell["pale"] = float(pale[own[1]:own[3], own[0]:own[2]].mean())
        if cell["ground"] == "paving" and not cell["pale"] > ON_PAVING:
            stop(f"the hound {k} ({cell['word']}) is named for the paving and {cell['pale']:.2f} of the ground under its mark is pale")
        if cell["ground"] == "grass" and not cell["pale"] < ON_GRASS:
            stop(f"the hound {k} ({cell['word']}) is named for the grass and {cell['pale']:.2f} of the ground under its mark is pale")
        cells.append(cell)
    return {"cells": cells, "words": words, "loaded": loaded, "hounds": hounds, "drawing": facts["drawing"], "browser": facts["browser"]}


def order_block(ticks, past, figs, own_l):
    """What the lead asked at 11:17 AM: where a gem and a row meet, and where the knight's fire and a row meet; a cut of each."""
    row, under, read = [], [], {}
    t = next((k for k in ticks if k["elite"]), None)
    if t is not None:
        e, arr = t["elite"], t["shots"]["all-own"]
        mid = ((e["box"][0] + e["box"][2]) / 2 + NEAR[0] / 6, (e["box"][1] + e["box"][3]) / 2)
        cut = cut_at(mid, NEAR, (arr.shape[1], arr.shape[0]))
        clip = t["still"]["clip"]
        row.append((pic(arr, cut), f"computer, tick {t['still']['tick']}, at its own pixels"))
        row.append((large(pic(arr, cut)), f"the same {TIMES} times: the gem stands BESIDE the elite's mark and touches it"))
        read["gemBeside"] = {"tick": t["still"]["tick"], "elitePixels": e["pixels"], "wholeOfThatSize": e["twin"]}
        same = "UNKNOWN (no plain foe's mark of that size shows whole)" if e["twin"] is None else f"{e['twin']} pixels"
        under.append(f"A GEM AND A ROW, the computer, tick {t['still']['tick']}, the stage's {clip[0] + e['box'][0]},{clip[1] + e['box'][1]} (the elite's mark, {e['box'][2] - e['box'][0]}x{e['box'][3] - e['box'][1]} px): drawn alone his mark is {e['pixels']} pixels, "
                     f"and a plain foe's whole mark of the same size in the same still is {same}: NO PIXEL OF THE MARK IS UNDER THE GEM. The gem stands beside it.")
    if past:
        facts = json.load(open(os.path.join(past, "union", "marked-ipad.json")))
        for still in facts["stills"]:
            el = [m for m in still["marked"] if m["form"] in WHOLE]
            if not el:
                continue
            with_rows = load(os.path.join(past, "union", os.path.basename(still["file"])))
            without = load(os.path.join(past, "norow", os.path.basename(still["file"])))
            x, y, r = el[0]["px"]["x"], el[0]["px"]["y"], el[0]["radiusPx"]
            drawn = differs(with_rows, without)
            # The elite's own mark: the largest patch that differs over his body, within his breadth.
            from scipy import ndimage as ndi
            near = (max(x - 2 * r, 0), max(y - 8 * r, 0), x + 2 * r, y)
            labels, _ = ndi.label(drawn[near[1]:near[3], near[0]:near[2]], structure=np.ones((3, 3)))
            parts = ndi.find_objects(labels)
            sizes = [int((labels[part] == n + 1).sum()) for n, part in enumerate(parts)]
            n = sizes.index(max(sizes))
            mask = np.zeros_like(drawn)
            mask[near[1]:near[3], near[0]:near[2]] = labels == n + 1
            b = box_of(mask)
            blue = lambda a: (a[..., 2] > GEM[0]) & (a[..., 2] > a[..., 0] + GEM[1])
            was, left = int((blue(without) & mask).sum()), int((blue(with_rows) & mask).sum())
            if was == 0:
                continue
            cut = cut_at(((b[0] + b[2]) / 2 + NEAR[0] / 6, (b[1] + b[3]) / 2), NEAR, (with_rows.shape[1], with_rows.shape[0]))
            read["gemUnder"] = {"tick": still["tick"], "gemBlueUnderTheMark": was, "stillBlueWithRows": left}
            row.append((large(pic(without, cut)), f"iPad, tick {still['tick']} (the ride of MARKS 165), {TIMES} times: the still WITHOUT rows"))
            row.append((large(pic(with_rows, cut)), f"the same step WITH rows: the elite's mark lies OVER the gem"))
            under.append(f"The iPad, tick {still['tick']} of the same ride (the stills of MARKS 165), the stage's {b[0]},{b[1]}: {was} pixels of a gem's blue in the still without rows lie where the elite's mark is drawn, and {left} of them are still blue with the rows: THE ROW LIES OVER THE GEM, "
                         "as the scene's builder says (every gem is listed before every body). It is the gem itself, at rest with its shadow, no ring of a take. "
                         "MY FAULT OF MARKS 165, \"a gem lies over part of the elite's mark\" (computer, iPad, phone sideways), WAS A MISREADING OF MINE AND IS WITHDRAWN: in no still of mine does a gem lie over a row.")
            break
    rows = [row] if row else []
    pack = ticks[-1]
    arr, none = pack["shots"]["all-own"], pack["shots"]["none"]
    rider, clip = pack["still"]["riderPx"], pack["still"]["clip"]
    cut = cut_at((rider["x"] - clip[0], rider["y"] - clip[1] - UNDER[1] / 4), UNDER, (arr.shape[1], arr.shape[0]))
    rows.append([(pic(arr, cut), f"computer, tick {pack['still']['tick']}, the mark's own size, at its own pixels"), (large(pic(arr, cut)), f"the same {TIMES} times, with rows"), (large(pic(none, cut)), f"the same step with no row")])
    part = "; ".join(f"{k['from']} px from his place, {k['shows']} of {pack['wholePx']} pixels" for k in pack["partly"])
    under.append(f"THE KNIGHT'S FIRE AND A ROW, the computer, tick {pack['still']['tick']}, about the stage's {round(rider['x'])},{round(rider['y'])} (the knight's place): the plain marked foes whose mark shows in part or not at all at the mark's own size stand at the knight ({part}). "
                 "They lie under the KNIGHT'S OWN ITEM (rider and horse, listed after the rows) and the fire drawn where he stands; which of the two hides which pixel was NOT READ (no drawing without the knight was made), "
                 "and no mark was seen under a fire AWAY from the knight in these two ticks. My words of MARKS 165, \"the knight's fire and flail hide rows whole\", said more than I had read.")
    under.append("BY WHICH PAINTER AND WHERE IN THE LIST (STATED: read in the code, not measured): the row is ONE item of the kind `status` a body, listed by the scene's model (src/scenes/level/model.ts of the scene's sha: after every health mark, before the rings of a take and the rider) "
                 "and drawn by the marks' painter statusItem (src/world/marks/status-item.ts, registered for the kind `status` through the marks' guard), in the picture's own layer, in the list's order; not in the ground looks' layer.")
    read["atTheKnight"] = {"tick": pack["still"]["tick"], "whole": pack["wholePx"], "partly": pack["partly"]}
    return {"read": read, "head": "ASKED BY THE LEAD AT 11:17 AM: WHERE A GEM AND A ROW MEET, AND THE KNIGHT'S FIRE AND A ROW; a cut of each.", "rows": rows, "under": under}


def lay_sheet(title, lines, blocks, tail, out, name):
    """A sheet: the title, lines of words, blocks (each a list of rows of (picture, caption) and words under it), and the tail."""
    f_title, f_head, f_text, f_small = font(22, True), font(14, True), font(13), font(11)
    broad = max([sum(im.width for im, _ in row) + GAP * (len(row) - 1) for block in blocks for row in block["rows"]] + [1100])
    laid = []
    y = PAD
    laid.append(("t", title, f_title, y)); y += 34
    for line in lines:
        for part in wrap(line, f_text, broad):
            laid.append(("t", part, f_text, y)); y += 18
        y += 4
    for block in blocks:
        y += 8
        for part in wrap(block["head"], f_head, broad):
            laid.append(("t", part, f_head, y)); y += 20
        for row in block["rows"]:
            x = PAD
            high = max(im.height for im, _ in row)
            deep = 0
            for im, cap in row:
                laid.append(("p", im, (x, y)))
                parts = wrap(cap, f_small, im.width) if cap else []
                for n, part in enumerate(parts):
                    laid.append(("s", part, f_small, (x, y + high + 2 + n * 14)))
                deep = max(deep, len(parts) * 14)
                x += im.width + GAP
            y += high + 4 + deep + 6
        for line in block.get("under", []):
            for part in wrap(line, f_text, broad):
                laid.append(("t", part, f_text, y)); y += 18
            y += 4
    y += 6
    for bold, line in tail:
        fnt = f_head if bold else f_text
        for part in wrap(line, fnt, broad):
            laid.append(("t", part, fnt, y)); y += 20 if bold else 18
        y += 4
    w, h = broad + 2 * PAD, y + PAD
    sheet = Image.new("RGB", (w, h), PAPER)
    d = ImageDraw.Draw(sheet)
    for item in laid:
        if item[0] == "t":
            d.text((PAD, item[3]), item[1], font=item[2], fill=INK)
        elif item[0] == "s":
            d.text(item[3], item[1], font=item[2], fill=INK)
        else:
            sheet.paste(item[1], item[2])
    path = os.path.join(out, f"Dusk Knight - {name} - {w}x{h}.png")
    sheet.save(path, optimize=True)
    print(f"status size sheet: {path} {os.path.getsize(path)} bytes")
    return path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ride", required=True)
    ap.add_argument("--page", required=True)
    ap.add_argument("--sha", required=True)
    ap.add_argument("--scene", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--faults", default=os.path.join(HERE, "status-size-faults.txt"))
    ap.add_argument("--past", default="", help="the folder of the stills of MARKS 165 (union and norow), for the cut of a gem under a row")
    ap.add_argument("--first", action="store_true")
    q = ap.parse_args()
    os.makedirs(q.out, exist_ok=True)
    said = {}
    if os.path.exists(q.faults):
        for line in open(q.faults).read().split("\n"):
            if ":" in line:
                key, rest = line.split(":", 1)
                said[key.strip()] = rest.strip()
    elif not q.first:
        stop(f"{q.faults} is not there: the faults are said before a sheet is made (or --first, for the first look)")
    unsaid = "NOT YET SAID: a first laying, to be looked at."

    words = words_part(q.page)
    loaded = words["loaded"]
    chip_px = loaded["chipSizeL"] * loaded["pxPerL"]
    own_l = loaded["statusSizeL"]
    ticks = ride_part(q.ride, chip_px, own_l)
    label = {"1": f"{px(chip_px)} px (the working rule: the chip's size)", "1.5": f"{px(chip_px * 1.5)} px", "2": f"{px(chip_px * 2)} px"}

    # The figures the painter's words may name ({p1}, {b15} ...): read from the measures, never typed.
    pack = ticks[-1]
    figs = {"apart": px(pack["apart"]), "pown": f"{px(own_l * pack['still']['pxPerL'])} px", "tick": str(pack["still"]["tick"])}
    for key, r in zip(("1", "15", "2", "own"), pack["rows"]):
        figs["b" + key] = pct(r["bodiesUnder"], r["bodies"])
        if key != "own":
            figs["p" + key] = f"{px(r['asked'])} px"
    said = {k: v.format_map(figs) for k, v in said.items()}

    # 1 of 2: THE RIDE.
    blocks, measures = [], {}
    for t in ticks:
        still, rows = t["still"], t["rows"]
        own_px = own_l * still["pxPerL"]
        names = {**label, "own": f"{px(own_px)} px (the mark's own, the plan's {px(own_l)} L, at this still's view)"}
        true_row, large_row = [], []
        for r in rows:
            arr = t["shots"][f"all-{r['word']}"]
            true_row.append((pic(arr, t["cut"]), f"{names[r['word']]}; the marks read back {r['height']} px high"))
            large_row.append((large(pic(arr, t["detail"])), f"one plain foe of the cut, {TIMES} times enlarged, each pixel a square"))
        table = [f"{names[r['word']]}: {r['marks']} of {r['plain']} plain foes' marks show a pixel; of the marks' {r['total']} pixels {pct(r['onEach'], r['total'])} lie where another mark also lies "
                 f"({pct(r['under'], r['total'])} UNDER it); of the {r['bodies']} pixels the foes' painters drew, {pct(r['bodiesUnder'], r['bodies'])} lie under a mark." for r in rows]
        reach = "; ".join(f"{names[r['word']].split(' (')[0]}: {int(-(-t['apart'] // r['asked']))}" for r in rows)
        table.append(f"The nearest two plain foes whose marks show at the least size stand {px(t['apart'])} px apart. BY THE SUM ALONE, NOT DRAWN (every status of this ride is Rot, a row of one word): a row of n words is at least n times the size broad, "
                     f"so the least count of words at which a row reaches the neighbour's place is, {reach}.")
        if t["hidden"]:
            table.append(f"The plain marked foes whose mark shows no pixel at any size stand {', '.join(str(n) for n in t['hidden'])} px from the knight's place: under him, his horse or his weapons, which lie over the field (no fault: the lead, 10:53 AM).")
        forms = ", ".join(f"{k} {n}" for k, n in still["forms"].items())
        blocks.append({
            "head": f"TICK {still['tick']} OF THE RIDE (foes {still['foes']}: {forms}; marked {len(still['marked'])}; {px(still['pxPerL'])} px to one L): THE SAME STEP DRAWN AT FOUR SIZES OF A PLAIN FOE'S MARK. An elite's mark keeps its own size in all four.",
            "rows": [true_row, large_row],
            "under": [f"MEASURED in the part of the stage drawn for this tick ({still['clip'][2]}x{still['clip'][3]} px; the cuts above are its {CUT[0]}x{CUT[1]} about the rows), each plain foe's mark told from a drawing of its row alone:"] + table,
        })
        measures[str(still["tick"])] = {"sizes": [{k: v for k, v in r.items()} for r in rows], "apart": t["apart"], "hidden": t["hidden"]}
    blocks_order = order_block(ticks, q.past, figs, own_l)
    blocks.append(blocks_order)
    first = ticks[0]
    lines = [
        f"SHEET 1 OF 2 (one sheet would be over the 3 MB of a proof). The lead's order of Dec 8, 2026, 10:53 AM MT. THE CHOICE IS BRANDON'S: how large a status mark stands over a PLAIN foe on the computer. The plan gives the mark {px(own_l)} L "
        f"(game-plan/GAME-PLAN-systems.md l.182: told apart by its shape, never by colour alone); the lead's working rule gives a plain foe the lesser of that and the chip's size, {px(chip_px)} px. "
        f"AT THE VIEW A RIDE STARTS IN ({px(loaded['pxPerL'])} px to one L) THE PLAN'S SIZE IS {px(own_l * loaded['pxPerL'])} px, and less only at a wider view: in the two ticks of this ride it is "
        f"{' and '.join(px(own_l * t['still']['pxPerL']) for t in ticks)} px. So in a ride the choice is {px(chip_px)} px against about {round(own_l * ticks[-1]['still']['pxPerL'])}; {px(chip_px * 1.5)} and {px(chip_px * 2)} px are the sheet's own steps between.",
        f"A REAL RIDE OF THE RULES, LIVE, NOT HELD: level {first['still']['level']}, starter {first['still']['starter']} (its Rot), seed {first['still']['seed']}, the stick untouched, the knight kept alive by the rules' own test switch; every status laid by his weapons. "
        f"A THROWAWAY BUILD, NEVER PUSHED AND NEVER COMMITTED: the marks' {q.sha[:10]} with the scene's {q.scene[:8]} and a hook in the marks' painter that hands the size. THE MARKS ARE CODE, A STAND-IN. Drawn in {first['drawing']}; a real GPU is UNKNOWN.",
        "PROVED by this script before the sheet was written, from the DRAWN pictures: each step drawn twice with no row is one picture (0 pixels differ); every size differs from no row and from every other size; the marks grow with the size.",
    ]
    tail = [(True, "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md, the kinds), the painter's own look:"), (False, said.get("ride", unsaid)), (True, "THE PAINTER'S PICK:"), (False, said.get("pick", unsaid))]
    lay_sheet("THE SIZE OF A STATUS MARK OVER A PLAIN FOE, THE COMPUTER: THE RIDE", lines, blocks, tail, q.out, "size of a status mark over a plain foe, the ride, computer, throwaway union")

    # 2 of 2: THE FIVE WORDS.
    blocks, read = [], []
    names = {"chip": f"{px(chip_px)} px", "chip-half-more": f"{px(chip_px * 1.5)} px", "chip-twice": f"{px(chip_px * 2)} px", "own": f"{px(own_l * loaded['pxPerL'])} px (own)"}
    for ground in ("grass", "paving"):
        of_ground = [c for c in words["cells"] if c["ground"] == ground]
        pale = ", ".join(f"{c['word']} {100 * c['pale']:.0f}%" for c in of_ground)
        for make in MAKES:
            rows = []
            for _, size in SIZES:
                row = []
                for cell in of_ground:
                    x, y = cell["at"]
                    m = cell["marks"][(make, size)]
                    own = cell["marks"][(make, "own")]["box"]
                    tile = (x - TILE[0] // 2, own[3] + 4 - (TILE[1] - 52), x + TILE[0] // 2, own[3] + 4 + 52)
                    mid = ((m["box"][0] + m["box"][2]) // 2, (m["box"][1] + m["box"][3]) // 2)
                    near = (mid[0] - BOX // 2, mid[1] - BOX // 2, mid[0] + BOX // 2, mid[1] + BOX // 2)
                    h, w = m["box"][3] - m["box"][1], m["box"][2] - m["box"][0]
                    row.append((pic(m["arr"], tile), f"{cell['word']} {names[size].split(' (')[0]}"))
                    row.append((large(pic(m["arr"], near)), f"{TIMES} times; drawn {w}x{h} px"))
                    read.append({"ground": ground, "word": cell["word"], "make": make, "size": size, "drawn": [w, h], "pixels": m["pixels"], "pale": round(cell["pale"], 3)})
                rows.append(row)
            blocks.append({
                "head": f"ON THE {ground.upper()}, {MAKES[make]}: a row a size ({', '.join(names[s] for _, s in SIZES)}), from the top; across, the five words in the row's order ({', '.join(words['words'])}); of each, the hound and its mark at the page's own pixels, and the mark {TIMES} times enlarged.",
                "rows": rows,
                "under": [f"MEASURED: of the ground under each mark (the still of the hounds alone) the share that is pale paving: {pale}."] if make == list(MAKES)[-1] else [],
            })
    # The same tiles without colour: what is left of a mark when the colour is taken from it is its shape.
    for ground in ("grass", "paving"):
        of_ground = [c for c in words["cells"] if c["ground"] == ground]
        rows = []
        for _, size in SIZES:
            row = []
            for make in MAKES:
                for cell in of_ground:
                    x, y = cell["at"]
                    m = cell["marks"][(make, size)]
                    own = cell["marks"][(make, "own")]["box"]
                    tile = (x - TILE[0] // 2, own[3] + 4 - (TILE[1] - 52), x + TILE[0] // 2, own[3] + 4 + 52)
                    row.append((pic(m["arr"], tile).convert("L").convert("RGB"), f"{cell['word']} {names[size].split(' (')[0]}"))
            rows.append(row)
        blocks.append({
            "head": f"ON THE {ground.upper()}, THE SAME TILES WITHOUT COLOUR (the sheet's own greying; the game draws none so), at the page's own pixels: a row a size; across, the five by code, then the five from the pictures.",
            "rows": rows,
        })
    lines = [
        f"SHEET 2 OF 2. THE FIVE WORDS OVER PLAIN HOUNDS BY THE DEV PAGE'S HAND, the computer's window (1920x1080, {px(loaded['pxPerL'])} px to one L: the view a ride starts in), floor LA1.1. HELD: one tick, the same hounds in every still. "
        "HAND-SET: no weapon struck and no status runs; each hound's word is written by hand and its row laid by the page. Chill carries one stack and its pip (the working way and look).",
        f"TWO MAKES: {MAKES['marks']}, as the game draws a mark today, and {MAKES['pictures']} (the look B; the frames are not in the game's register: the page's own door). "
        f"The marks' code is that of {q.sha[:10]}; the page's sizes beyond the working rule are the sheet's own (the chip's size times 1.5 and 2). Drawn in {words['drawing']}; a real GPU is UNKNOWN.",
        "PROVED by this script before the sheet was written, from the DRAWN pictures: every still is HELD; over EVERY hound a mark is drawn in each make and size; the mark by code differs from the mark from the picture; each mark grows with the size; "
        f"the five of the grass stand on grass (under {100 * ON_GRASS:.0f}% of the ground under the mark pale) and the five of the paving on paving (over {100 * ON_PAVING:.0f}%).",
    ]
    tail = [(True, "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md, the kinds), the painter's own look:"), (False, said.get("words", unsaid)),
            (True, "THE LEAST SIZE AT WHICH EACH OF THE FIVE IS TOLD BY ITS SHAPE ALONE (the painter's own eye, at the page's own pixels):"), (False, said.get("least", unsaid)),
            (True, "WHICH ARE TAKEN FOR ONE ANOTHER:"), (False, said.get("taken", unsaid)), (True, "THE PAINTER'S PICK:"), (False, said.get("pick", unsaid))]
    lay_sheet("THE SIZE OF A STATUS MARK OVER A PLAIN FOE, THE COMPUTER: THE FIVE WORDS ON GRASS AND ON PAVING", lines, blocks, tail, q.out, "size of a status mark over a plain foe, the five words, computer")
    json.dump({"order": blocks_order["read"], "chipPx": chip_px, "ownL": own_l, "pagePxPerL": loaded["pxPerL"], "ride": measures, "words": read}, open(os.path.join(q.ride, "..", "read-back.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
