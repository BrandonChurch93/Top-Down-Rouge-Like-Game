#!/usr/bin/env python3
"""MARKS 163, dev: THE SHEETS OF A HUDDLE OF THREE AND OF TWELVE HOUNDS WITH THE SAME WORDS, a sheet a window.

Three ways side by side, each group at true size and enlarged: AS DRAWN NOW (the game's own row over each
body), THE OFFER (b) (the rows that would lie on each other laid as one row, each word once; dev/
status-huddle.ts), and THE ROW AT THE CHIP'S SIZE over plain foes (dev/status-hand.ts, statusFoeSizeL). From the
HELD stills of `status-still.mjs --close huddle` and their FACTS.json alone.

It PROVES before it writes, from the drawn pictures, and writes no sheet where a proof fails: every still is
HELD and of this lay; what status-close-sheet.py proves of the rows drawn now, and the same of the rows at the
chip's size; of the offer (b): every body with a word is of one row and one alone, the still differs from the
bare still nowhere but in the rooms of its rows, no two rooms cross, and each row stands as many marks apart
as its words; the offer's still differs from the still drawn now in every group where rows were joined and
nowhere else; the still at the chip's size differs from the still drawn now in every group where the chip's
size is the lesser, and is that still pixel for pixel where it is not.

  python3 src/world/marks/dev/status-huddle-sheet.py --facts <dir>/FACTS.json --out-dir <dir> [--windows wide,phoneUpright] [--faults <txt>]
"""
import argparse
import importlib.util
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("status_close_sheet", os.path.join(HERE, "status-close-sheet.py"))
close = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(close)

ALL, WINDOWS, SAID, PAD, GAP, INK, PAPER, MOST = close.ALL, close.WINDOWS, close.SAID, close.PAD, close.GAP, close.INK, close.PAPER, close.MOST
font, wrap, runs_of, read, cut = close.font, close.wrap, close.runs_of, close.read, close.cut
LARGER = close.LARGER
LEAST_BROAD = 1280
COUNT = {1: "ONE", 2: "TWO", 3: "THREE", 4: "FOUR", 12: "TWELVE"}


def stop(why):
    print(f"status huddle sheet: NO SHEET: {why}", file=sys.stderr)
    sys.exit(1)


def renamed(stills, word):
    """The bare still and the stills of the offer `word`, named as the stills drawn now are."""
    out = []
    for s in stills:
        if s["shot"] == "bare":
            out.append(s)
        elif s.get("offer") == word:
            out.append({**s, "shot": s["shot"].replace(f"-{word}", "")})
    return out


def differ(a, b, box=None):
    if box is not None:
        a, b = a[box[1]:box[3], box[0]:box[2]], b[box[1]:box[3], box[0]:box[2]]
    return int((np.abs(a.astype(np.int32) - b.astype(np.int32)).sum(axis=2) > 0).sum())


def window_of(folder, stills, name):
    shots = [s for s in stills if s["window"] == name]
    if not shots:
        stop(f"{name}: no still")
    for s in shots:
        if not s.get("held") or s.get("closeList") != "huddle":
            stop(f"{name}: {s['shot']} is not a HELD still of the lay of huddles")
    now = close.window_of(folder, [s for s in shots if s.get("offer") is None], name)
    small = close.window_of(folder, renamed(shots, "small"), name)
    by = {s["shot"]: s for s in shots}
    if f"{ALL}-huddle" not in by:
        stop(f"{name}: no still of the offer of one row")
    said = by[f"{ALL}-huddle"]
    bare, one = read(folder, by["bare"]), read(folder, said)
    drawn = np.abs(one - bare).sum(axis=2) > 0
    if not drawn.any():
        stop(f"{name}: the still of the offer is the bare still")
    lay = by[ALL]["lay"]
    n = len(lay["bodies"])
    rows = said.get("huddles") or []
    of = [b for h in rows for b in h["bodies"]]
    if sorted(of) != list(range(n)):
        stop(f"{name}: the rows of the offer hold the bodies {sorted(of)} and the lay has {n}, each with a word")
    rooms = np.zeros(drawn.shape, dtype=np.int32)
    for h in rows:
        # The room of a row: a mark stands a size high on the row's foot, the row from edge to edge (dev/status-huddle.ts, huddleRowSpan); in whole pixels.
        h["room"] = (int(np.floor(h["x0"])), int(np.floor(h["foot"] - h["size"])), int(np.ceil(h["x1"])), int(np.ceil(h["foot"])))
        x0, y0, x1, y1 = h["room"]
        rooms[y0:y1, x0:x1] += 1
        runs = runs_of(drawn[y0:y1, x0:x1].any(axis=0))
        if len(runs) != len(h["shown"]):
            stop(f"{name}: the row of the bodies {h['bodies']} stands {len(runs)} marks apart and its words are {len(h['shown'])}")
        h["own"] = int(drawn[y0:y1, x0:x1].sum())
    if (rooms > 1).any():
        stop(f"{name}: the rooms of two rows of the offer cross in {int((rooms > 1).sum())} pixels")
    if (drawn & (rooms == 0)).any():
        stop(f"{name}: {int((drawn & (rooms == 0)).sum())} pixels of the offer's still differ from the bare still outside the rooms of its rows")
    every, lesser = now["every"], small["every"]
    one8 = one.astype(np.uint8)
    boxes = by["bare"]["laid"]
    stood = np.zeros(drawn.shape, dtype=bool)
    for b in boxes:
        stood[max(0, int(np.floor(b["y0"]))):int(np.ceil(b["y1"])) + 1, max(0, int(np.floor(b["x0"]))):int(np.ceil(b["x1"])) + 1] = True
    mark = lay["sizeL"] * now["per_l"]
    chip = by[ALL]["chipSizeL"] * now["per_l"]
    is_less = chip < mark
    groups = []
    outside = np.ones(drawn.shape, dtype=bool)
    for g, s in zip(now["groups"], small["groups"]):
        box = (min(g["box"][0], s["box"][0]), min(g["box"][1], s["box"][1]), max(g["box"][2], s["box"][2]), max(g["box"][3], s["box"][3]))
        outside[box[1]:box[3], box[0]:box[2]] = False
        ids = [i for i, b in enumerate(lay["bodies"]) if b["group"] == g["group"]]
        mine = [h for h in rows if h["bodies"][0] in ids]
        for h in mine:
            if any(b not in ids for b in h["bodies"]):
                stop(f"{name}: a row of the offer holds bodies of two groups")
            if not (box[0] <= h["room"][0] and h["room"][2] <= box[2] and box[1] <= h["room"][1] and h["room"][3] <= box[3]):
                stop(f"{name}: a row of the offer of the group {g['group']} stands outside the group's cut")
        joined = any(len(h["bodies"]) > 1 for h in mine)
        moved = differ(one8, every, box)
        if joined and moved == 0:
            stop(f"{name}: the group {g['group']}: rows were joined and the offer's still is the still drawn now there")
        if not joined and moved != 0:
            stop(f"{name}: the group {g['group']}: no rows were joined and the offer's still differs from the still drawn now in {moved} pixels")
        less = differ(lesser, every, box)
        if is_less and less == 0:
            stop(f"{name}: the group {g['group']}: the chip's size is the lesser and the still at it is the still drawn now")
        if not is_less and less != 0:
            stop(f"{name}: the group {g['group']}: the chip's size is not the lesser and the still at it differs from the still drawn now in {less} pixels")
        ys = sorted({round(by[ALL]["bodies"][i]["y"]) for i in ids})
        sub = (slice(box[1], box[3]), slice(box[0], box[2]))
        def over(pic):
            d = np.abs(pic.astype(np.int32) - bare).sum(axis=2)[sub] > 0
            return float((d & stood[sub]).sum()) / max(1, int(d.sum()))
        groups.append({"group": g["group"], "count": len(ids), "deep": len(ys), "across": len(ids) // len(ys), "looks": g["looks"], "box": box, "now": g, "small": s, "rows": mine, "joined": joined,
                       "moved": moved, "less": less, "over": {"now": over(every), "one": over(one8), "small": over(lesser)}})
    if differ(one8 * outside[..., None], every * outside[..., None]) != 0 or differ(lesser * outside[..., None], every * outside[..., None]) != 0:
        stop(f"{name}: a still of an offer differs from the still drawn now outside the groups' cuts")
    return {"name": name, "width": now["width"], "height": now["height"], "per_l": now["per_l"], "mark": mark, "chip": chip, "is_less": is_less, "apart": now["apart"], "body": now["body"], "stills": len(shots),
            "every": every, "one": one8, "small": lesser, "groups": groups, "rows": len(rows), "bodies": n, "per_pt": by[ALL]["pxPerPt"]}


def words_of(looks):
    return ", ".join(SAID[l] for l in looks)


def share(of):
    """A share in whole hundredths; one that is not nothing and rounds to none is said so."""
    return "under 1%" if 0 < of < 0.005 else f"{of * 100:.0f}%"


def said_now(g, part, size, over):
    line = (f"{g['marks']} marks of {size:.0f} px: {g['whole']} drawn as alone, {g['part']} in part under another hound's mark, {g['half']} by half and more. "
            f"Of the marks' pixels {share(g['under'])} lie under another's mark and {share(over)} over the picture box of a hound.")
    return line


def said_one(g):
    kinds = {}
    for h in g["rows"]:
        kinds[len(h["bodies"])] = kinds.get(len(h["bodies"]), 0) + 1
    parts = [f"{c} row{'s' if c > 1 else ''}, {'each ' if c > 1 else ''}for {k} hound{'s' if k > 1 else ''}" for k, c in sorted(kinds.items(), reverse=True)]
    marks = sum(len(h["shown"]) for h in g["rows"])
    if not g["joined"]:
        return (f"NOTHING JOINED: no two rows lie on each other here (a row is {g['rows'][0]['x1'] - g['rows'][0]['x0']:.0f} px broad), so the offer draws what is drawn now: "
                f"{len(g['rows'])} rows, {marks} marks, 0 pixels differ from the still drawn now.")
    return (f"{len(g['rows'])} row{'s' if len(g['rows']) > 1 else ''} for {g['count']} hounds{' (' + ', '.join(parts) + ')' if len(g['rows']) > 1 else ''}, {marks} marks, each word once in a row, no mark under another's: "
            f"the rooms of no two rows cross. {share(g['over']['one'])} of the marks' pixels over the picture box of a hound. {g['moved']:,} pixels differ from the still drawn now.")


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
    faults = [l.strip() for l in open(a.faults, encoding="utf-8") if l.strip()] if a.faults else []
    ft, fb, fs = font(15, True), font(12, True), font(12)
    os.makedirs(a.out_dir, exist_ok=True)
    for n in names:
        w = window_of(folder, facts["stills"], n)
        cell = max(g["box"][2] - g["box"][0] for g in w["groups"]) * LARGER[w["per_pt"]]
        broad = max(LEAST_BROAD, 3 * cell + 2 * GAP + 2 * PAD)
        inner = broad - 2 * PAD
        col = (inner - 2 * GAP) // 3
        where = WINDOWS[w["name"]]
        head = [
            (ft, f"A HUDDLE OF THREE AND OF TWELVE HOUNDS WITH THE SAME WORDS, {where.upper()}, {w['width']}x{w['height']}. HELD, the widest view, look B, the blue pips, the grass. DEV PAGE ALONE: NOTHING OF THE MARKS IS WIRED INTO THE GAME"),
            (fs, "Each still the game's own drawer drew on the dev page, HELD (no time passes): plain hounds with their words handed by hand (no weapon struck), every hound of a huddle with the same words, neighbours across and down as near as the "
                 "rules keep two bodies in pursuit (the data's enemy_sep_factor times the sum of their radii). THREE WAYS SIDE BY SIDE, each group at true size and under it enlarged " + str(LARGER[w['per_pt']]) + " times. "
                 "AS DRAWN NOW: the game's own row over each hound (src/world/marks/status.ts, layStatusRow), each drawn right after its own body. "
                 "THE OFFER (b), ONE ROW FOR A HUDDLE: the rows that would lie on each other (their breadths cross and their feet stand less than a mark apart; from row to row) are laid as ONE row, each word once, over the middle of "
                 "their hounds, at the highest of their feet, drawn after the nearest of them. THE ROW AT THE CHIP'S SIZE: the row as now, its marks over a plain foe at the size of a chip under the bar (hud_status_chip_pt) where that is "
                 "less than the mark's own size over a foe."),
            (fs, f"{where.capitalize()}: {w['per_l']:.2f} px to one L; a mark over a foe {w['mark']:.0f} px, a chip {w['chip']:.0f} px; two hounds stand {w['apart']:.1f} px apart; the box the view says of a hound's picture is {w['body']:.0f} px broad. "
                 + ("THE CHIP'S SIZE IS THE LESSER HERE." if w["is_less"] else "THE MARK OVER A FOE STANDS AT THE PLAN'S FLOOR HERE (status_icon_min_pt), UNDER THE CHIP'S SIZE: THE THIRD WAY CHANGES NOTHING IN THIS WINDOW, and its pictures are the pictures drawn now, pixel for pixel.")),
            (fs, f"PROVED before it wrote, from the drawn pictures: {w['stills']} stills, every one HELD; of the rows drawn now and of the rows at the chip's size, every row alone is not the bare still, is drawn over its own body and nowhere else "
                 "and stands as many marks apart as its words, and the still of every row differs from the bare still nowhere but where a row alone does; of the offer, every hound is of one row and one alone, the still differs from the bare "
                 "still nowhere but in the rooms of its rows, no two rooms cross, each row stands as many marks apart as its words; THE STILLS DIFFER: the offer's from the still drawn now in every group where rows were joined ("
                 + ", ".join(f"{g['moved']:,}" for g in w["groups"]) + " pixels, group by group) and nowhere else; the still at the chip's size from the still drawn now " + ("in every group (" + ", ".join(f"{g['less']:,}" for g in w["groups"]) + " pixels)." if w["is_less"] else "in 0 pixels, as it must where the chip's size is not the lesser.")),
        ]
        cells = []
        for g in w["groups"]:
            shape = "SIDE BY SIDE" if g["deep"] == 1 else f"IN A BLOCK, {g['across']} ACROSS AND {g['deep']} DEEP"
            title = f"{COUNT.get(g['count'], str(g['count']))} HOUNDS {shape}, {words_of(g['looks']).upper()} ON EACH"
            size_small = min(w["mark"], w["chip"])
            texts = [wrap(said_now(g["now"], "now", w["mark"], g["over"]["now"]), fs, col), wrap(said_one(g), fs, col),
                     wrap(said_now(g["small"], "small", size_small, g["over"]["small"]) if w["is_less"] else f"THE SAME PICTURE AS DRAWN NOW (0 pixels differ): the mark over a foe is {w['mark']:.0f} px here and the chip {w['chip']:.0f} px.", fs, col)]
            pics = [w["every"], w["one"], w["small"]]
            cells.append((title, [cut(pic, g["box"]) for pic in pics], [cut(pic, g["box"], LARGER[w["per_pt"]]) for pic in pics], texts))
        fault_lines = []
        for f in faults:
            fault_lines += wrap(f, fs, inner)
        high = PAD
        for fnt, words in head:
            high += len(wrap(words, fnt, inner)) * (fnt.size + 5) + 6
        for title, true, large, texts in cells:
            high += GAP + 17 + 16 + true[0].height + 6 + large[0].height + 4 + max(len(t) for t in texts) * 16 + GAP
        if fault_lines:
            high += GAP + 20 + len(fault_lines) * 16
        high += PAD
        sheet = Image.new("RGB", (broad, high), PAPER)
        d = ImageDraw.Draw(sheet)
        y = PAD
        for fnt, words in head:
            for l in wrap(words, fnt, inner):
                d.text((PAD, y), l, font=fnt, fill=INK)
                y += fnt.size + 5
            y += 6
        labels = ("AS DRAWN NOW", "THE OFFER (b): ONE ROW FOR A HUDDLE", "THE ROW AT THE CHIP'S SIZE OVER PLAIN FOES")
        for title, true, large, texts in cells:
            y += GAP
            d.text((PAD, y), title, font=fb, fill=INK)
            y += 17
            for k in range(3):
                x = PAD + k * (col + GAP)
                d.text((x, y), labels[k], font=fb, fill=INK)
                sheet.paste(true[k], (x, y + 16))
                sheet.paste(large[k], (x, y + 16 + true[k].height + 6))
                ty = y + 16 + true[k].height + 6 + large[k].height + 4
                for l in texts[k]:
                    d.text((x, ty), l, font=fs, fill=INK)
                    ty += 16
            y += 16 + true[0].height + 6 + large[0].height + 4 + max(len(t) for t in texts) * 16 + GAP
        if fault_lines:
            y += GAP
            d.text((PAD, y), "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md), the painter's own look:", font=fb, fill=INK)
            y += 20
            for l in fault_lines:
                d.text((PAD, y), l, font=fs, fill=INK)
                y += 16
        name = f"Dusk Knight - a huddle of three and of twelve hounds with the same words, as drawn now, the rows of a huddle as one row, and the row at the chip's size, {where}, the widest view, look B, the blue pips, HELD - {sheet.width}x{sheet.height}.png"
        if len(name.encode()) > 250:
            stop(f"the sheet's name is {len(name.encode())} bytes long")
        out = os.path.join(a.out_dir, name)
        sheet.save(out, optimize=True)
        weighs = os.path.getsize(out)
        if weighs >= MOST:
            os.remove(out)
            stop(f"the sheet weighs {weighs:,} bytes")
        print(f"status huddle sheet: {where}: {w['stills']} stills HELD; two hounds {w['apart']:.1f} px apart, a mark {w['mark']:.0f} px, a chip {w['chip']:.0f} px, a hound's box {w['body']:.0f} px; the offer {w['rows']} rows for {w['bodies']} hounds")
        for (title, _, _, _), g in zip(cells, w["groups"]):
            print(f"  {title}")
            print(f"    NOW: {said_now(g['now'], 'now', w['mark'], g['over']['now'])}")
            print(f"    ONE ROW: {said_one(g)}")
            print(f"    CHIP'S SIZE: {said_now(g['small'], 'small', min(w['mark'], w['chip']), g['over']['small']) if w['is_less'] else 'the still drawn now, 0 pixels differ'}")
        print(f"status huddle sheet: {out} {sheet.width}x{sheet.height}, {weighs:,} bytes")


if __name__ == "__main__":
    main()
