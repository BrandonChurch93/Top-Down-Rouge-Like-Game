# CHILL'S STACK PIPS, THREE WAYS, A (by code) AND B (from the pictures), for the lead's pick (MARKS 133; the
# plan, game-plan/GAME-PLAN-systems.md l.175: "To be drawn: a snowflake with stack pips for Chill"), from the
# stills of dev/status-still.mjs --pictures --pips [--view widest]:
#   python3 -B src/world/marks/dev/status-pips-sheet.py --row <FACTS.json>:<window>:<view> --out-dir <folder>
#       [--floor LA5.1 --ground "the pale ground"] [--faults <txt>]
# --floor: the level whose stills are read (left out, LA1.1, the painted grass); --ground: that ground in
# words, for the sheet's head and name. A floor that is not land 1's is drawn by this dev page as the scene
# codes it (flat): it stands for a ground of that light, no more, and the sheet says so.
# Of the row asked, each body that shows Chill (its stacks WRITTEN BY HAND on the dev lay: no word of the
# rules says a body's stacks), cut from the eight stills: with no pips and in the ways `foot`, `corner` and
# `under`, by code and from the pictures; the body's whole row at true size, and the mark of Chill with half
# a neighbour each side enlarged. The game's own drawer drew every still; this script pastes no mark.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES:
#   1 every still is HELD, and a mark's box read back from the drawn row of five is the box of the facts;
#   2 each still with pips differs from its still with none, and EVERY pixel that differs lies in the
#     column of a mark of Chill of a body that carries stacks, over that body: no other mark, no body with
#     no stack and no ground is touched;
#   3 over every such body each way differs from the two others, and A differs from B in each way;
#   4 in the way `corner` the pixels that differ stand in as many runs of columns as the body carries
#     stacks (one corner a stack). In `foot` and `under` the pips stand too close to be counted so.
# Else no sheet is written. The numbers here are the sheet's own.
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = (20, 20, 24)
PAPER = (244, 242, 236)
PAD = 10
ZOOM = 5
# About a body, in L: how far over its place its row is looked for, and how far under.
ABOUT = {"up": 2.6, "down": 0.05}
# The room of a pixel's blur about a mark's column, in px, and the gap that parts two runs, a share of a box.
BLUR = 2.0
PART = 0.2
MOST = 3_000_000
SIZE_OFF = 1.0
WINDOWS = {"wide": "computer", "ipad": "iPad", "phoneUpright": "upright phone", "phoneSideways": "sideways phone"}
VIEWS = {"start": "the view a ride starts at", "closest": "the closest view a ride may start at", "widest": "the widest view of the field"}
WAYS = ("foot", "corner", "under")


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(words, fnt, broad):
    out, line = [], ""
    for w in words.split(" "):
        t = (line + " " + w).strip()
        if fnt.getlength(t) <= broad or not line:
            line = t
        else:
            out.append(line)
            line = w
    return out + ([line] if line else [])


def runs_of(cols, part):
    """The runs of columns that hold a changed pixel, two runs with `part` px or fewer between them taken as one."""
    runs = []
    for x in np.nonzero(cols)[0]:
        if runs and x - runs[-1][1] - 1 <= part:
            runs[-1][1] = int(x)
        else:
            runs.append([int(x), int(x)])
    return runs


def drawn_size(part, gap):
    runs = runs_of(part.any(axis=0), 0)
    if len(runs) != 5:
        return None
    return ((runs[4][0] + runs[4][1] + 1) / 2 - (runs[0][0] + runs[0][1] + 1) / 2) / 4 / (1 + gap)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--row", required=True, help="<FACTS.json>:<window>:<view>")
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    ap.add_argument("--floor", default="LA1.1")
    ap.add_argument("--ground", default="grass")
    q = ap.parse_args()
    path, window, view = q.row.rsplit(":", 2)
    if window not in WINDOWS or view not in VIEWS:
        sys.exit(f"pips sheet: {q.row} names no window or no view")
    facts = json.load(open(path))
    drawing = facts.get("drawing", "UNKNOWN")
    stills = {s["shot"]: s for s in facts["stills"] if s["window"] == window and s["floor"] == q.floor and s.get("view", "start") == view and s.get("step") is None}
    shots = ["bare"] + [f"{look}{'' if way is None else '-pips-' + way}" for look in ("marks", "pictures") for way in (None,) + WAYS]
    if not set(shots) <= set(stills):
        sys.exit(f"pips sheet: {path} holds no nine stills of {window} at the view {view} (asked: --pictures --pips)")
    if not all(stills[k].get("held") is True for k in shots):
        sys.exit("pips sheet: a still is not HELD")
    f = stills["marks"]
    lay, px = f["lay"], f["pxPerL"]
    size, gap = lay["sizeL"] * px, lay["gap"]
    pitch = size * (1 + gap)
    pics = {k: np.asarray(Image.open(stills[k]["file"]).convert("RGB")).astype(np.int16) for k in shots}
    H, W = pics["bare"].shape[:2]

    def changed(a, b):
        return np.abs(pics[a] - pics[b]).max(axis=2) > 0

    # 1: a mark's box read back from the drawn row of five.
    k5 = next((i for i, body in enumerate(lay["bodies"]) if len(body["shown"]) == 5), None)
    if k5 is None:
        sys.exit("pips sheet: the lay holds no body with all five")
    at5 = f["bodies"][k5]
    half5 = (pitch * 4 + size) / 2 + 0.3 * px
    region = changed("marks", "bare")[max(0, int(at5["y"] - 2.25 * px)):int(at5["y"] + ABOUT["down"] * px) + 1, max(0, int(at5["x"] - half5)):int(at5["x"] + half5) + 1]
    drawn = drawn_size(region, gap)
    if drawn is None or abs(drawn - size) > SIZE_OFF:
        sys.exit(f"pips sheet: the facts say a mark's box of {size:.1f} px; read back from the drawn row of five it is {'not five marks apart' if drawn is None else f'{drawn:.1f} px'}: no sheet is written")

    # The bodies that carry stacks of Chill, and the column of each one's mark of Chill.
    carriers = []
    for k, body in enumerate(lay["bodies"]):
        n = int(body.get("stacks", {}).get("chill", 0))
        if n < 1 or "chill" not in body["shown"]:
            continue
        # The row's order is the marks' own (bleed, burn, chill, rot, shock): status.ts, STATUS_MARK_LOOKS.
        order = [w for w in ("bleed", "burn", "chill", "rot", "shock") if w in body["shown"]]
        at = f["bodies"][k]
        cx = at["x"] + (order.index("chill") - (len(order) - 1) / 2) * pitch
        carriers.append({"k": k, "stacks": n, "row": order, "kind": body["kind"], "at": at, "cx": cx,
                         "x0": cx - size / 2 - BLUR, "x1": cx + size / 2 + BLUR, "y0": at["y"] - ABOUT["up"] * px, "y1": at["y"] + ABOUT["down"] * px})
    if not carriers:
        sys.exit("pips sheet: no body of the lay carries a stack of Chill")
    allowed = np.zeros((H, W), bool)
    for c in carriers:
        allowed[max(0, int(np.floor(c["y0"]))):min(H, int(np.ceil(c["y1"])) + 1), max(0, int(np.floor(c["x0"]))):min(W, int(np.ceil(c["x1"])) + 1)] = True

    # 2: each still with pips differs from its still with none, and only in those columns.
    counts = {}
    for look in ("marks", "pictures"):
        for way in WAYS:
            d = changed(f"{look}-pips-{way}", look)
            if not d.any():
                sys.exit(f"pips sheet: `{look}-pips-{way}` is the still with no pips: no sheet is written")
            stray = int((d & ~allowed).sum())
            if stray:
                ys, xs = np.nonzero(d & ~allowed)
                sys.exit(f"pips sheet: `{look}-pips-{way}`: {stray} px differ from the still with no pips outside the columns of the marks of Chill that carry stacks (first at {int(xs[0])}, {int(ys[0])}): no sheet is written")
            counts[(look, way)] = int(d.sum())
            for c in carriers:
                box = (slice(max(0, int(np.floor(c["y0"]))), min(H, int(np.ceil(c["y1"])) + 1)), slice(max(0, int(np.floor(c["x0"]))), min(W, int(np.ceil(c["x1"])) + 1)))
                own = d[box]
                if not own.any():
                    sys.exit(f"pips sheet: `{look}-pips-{way}`: the body {c['k']} carries {c['stacks']} stacks and no pixel of its mark of Chill differs: no sheet is written")
                # 4: one corner a stack.
                if way == "corner":
                    runs = runs_of(own.any(axis=0), PART * size)
                    if len(runs) != c["stacks"]:
                        sys.exit(f"pips sheet: `{look}-pips-corner`: the body {c['k']} carries {c['stacks']} stacks; the pixels that differ stand in {len(runs)} runs of columns: no sheet is written")
    # 3: the ways differ pairwise over every carrier, and A from B in each way.
    for c in carriers:
        box = (slice(max(0, int(np.floor(c["y0"]))), min(H, int(np.ceil(c["y1"])) + 1)), slice(max(0, int(np.floor(c["x0"]))), min(W, int(np.ceil(c["x1"])) + 1)))
        for look in ("marks", "pictures"):
            for i, a in enumerate(WAYS):
                for b in WAYS[i + 1:]:
                    if not changed(f"{look}-pips-{a}", f"{look}-pips-{b}")[box].any():
                        sys.exit(f"pips sheet: over the body {c['k']} the ways {a} and {b} of `{look}` are ONE PICTURE: no sheet is written")
        for way in WAYS:
            if not changed(f"marks-pips-{way}", f"pictures-pips-{way}")[box].any():
                sys.exit(f"pips sheet: over the body {c['k']} A and B are ONE PICTURE in the way {way}: no sheet is written")

    proved = ("PROVED by this script before it wrote, read back from the drawn pictures: every still HELD; a mark's box read back from the drawn row of five "
              f"{drawn:.1f} px (the facts: {size:.1f} px); each still with pips differs from its still with none, and every pixel that differs lies in the column of a mark of Chill of a body "
              "that carries stacks, over that body (px that differ, A foot / corner / under: " + " / ".join(str(counts[("marks", w)]) for w in WAYS) + "; B: " + " / ".join(str(counts[("pictures", w)]) for w in WAYS)
              + "); over each such body every way differs from the two others and A from B; in the way `corner` the pixels that differ stand in as many runs of columns as the body carries stacks. "
              "NOT PROVED: the count in `foot` and `under` (the pips stand too close to be counted so; tests/world/marks/status-pips.test.ts holds the parts laid).")
    print("pips sheet: " + proved)

    fb, fs, fl = font(22, True), font(15), font(14, True)
    tiles = []
    for c in carriers:
        half = (pitch * (len(c["row"]) - 1) + size) / 2 + 10
        # The row's own height, read back: the rows in which a mark changed the bare still, in the body's column.
        cols = slice(max(0, int(c["at"]["x"] - half)), min(W, int(c["at"]["x"] + half) + 1))
        top = max(0, int(np.floor(c["y0"])))
        own = changed("marks", "bare")[top:min(H, int(np.ceil(c["y1"])) + 1), max(0, int(np.floor(c["x0"]))):min(W, int(np.ceil(c["x1"])) + 1)]
        ys = np.nonzero(own.any(axis=1))[0]
        # The mark of Chill's own rows: the last run of rows (the nearest over the body).
        runs = runs_of(own.any(axis=1), 2)
        ry0, ry1 = top + runs[-1][0], top + runs[-1][1] + 1
        whole = (cols.start, max(0, ry0 - 12), cols.stop, min(H, ry1 + int(1.1 * px)))
        near = (max(0, int(c["cx"] - size * 1.1)), max(0, ry0 - 6), min(W, int(c["cx"] + size * 1.1) + 1), min(H, ry1 + 8))
        tiles.append({"c": c, "whole": whole, "near": near})

    def cut(shot, box, k):
        im = Image.fromarray(pics[shot][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
        return im.resize((im.width * k, im.height * k), Image.NEAREST) if k > 1 else im

    cellw = max(max(t["whole"][2] - t["whole"][0] for t in tiles), max((t["near"][2] - t["near"][0]) * ZOOM for t in tiles)) + PAD * 2
    width = max(PAD * 4 + cellw * 4, 1300)
    faults = [ln.strip() for ln in open(q.faults).read().splitlines() if ln.strip()] if q.faults else []
    words = [
        f"{WINDOWS[window]} {W}x{H}, {VIEWS[view]}, on {q.ground}: a mark's box {size:.1f} px ({f.get('pxPerPt', 1):g} px a point). Each body of the dev lay that shows Chill, its stacks WRITTEN BY HAND (no word of the rules says a body's stacks yet). "
        "From the left: NO PIPS (the mark as it is today), then the three ways: FOOT (a row of pips on the middle of the mark's foot, the flake whole), CORNER (the pips in the mark's lower corners, from the left, the flake whole), "
        "UNDER (the flake made smaller over its pips, nothing overlaps). One pip a stack; never more than the stacks before a foe Freezes, less one (status_chill_stacks_to_freeze, read by name). The pips are laid BY CODE over A and over B alike, "
        "within the mark's own box, so the row keeps its gaps.",
        "The plan (game-plan/GAME-PLAN-systems.md l.175): \"To be drawn: a snowflake with stack pips for Chill\". HELD. DEV ALONE: nothing of the game draws a status mark; the rows and the stacks are handed by hand. "
        f"The game's own drawer drew every still; this script pastes no mark. Working pictures, not approved. Drawn in {drawing}: the GPU is UNKNOWN.",
        proved,
    ]
    if not q.floor.startswith("LA1."):
        words.insert(1, f"THE FLOOR IS NOT THE GAME'S PAINTED ONE: this dev page enters the painted pack of land 1 alone, and the floor of {q.floor} is drawn here as the scene codes it (flat). It stands for a ground of that light, no more.")
    lines = [(ln, fb, 30) for ln in wrap(f"Dusk Knight: Chill's stack pips, three ways for a pick, A (by code) and B (from the pictures), on {q.ground}, HELD", fb, width - PAD * 4)]
    lines += [(ln, fs, 20) for w in words for ln in wrap(w, fs, width - PAD * 4)]
    fault_lines = [ln for w in (["WHAT THE PAINTER SAYS, and what a fresh eye would fault (by the kinds of kit/FAULTS.md; no picture gets a number):"] + faults) for ln in wrap(w, fs, width - PAD * 4)] if faults else []
    height = PAD * 2 + sum(s for _, _, s in lines) + 8 + len(fault_lines) * 20 + PAD + 24
    for t in tiles:
        hw, hn = t["whole"][3] - t["whole"][1], (t["near"][3] - t["near"][1]) * ZOOM
        height += 30 + 2 * (22 + hw + 4 + hn + PAD) + PAD
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD * 2
    for ln, fnt, s in lines:
        d.text((PAD * 2, y), ln, font=fnt, fill=INK)
        y += s
    y += 8
    for j, tag in enumerate(("NO PIPS", "FOOT", "CORNER", "UNDER")):
        d.text((PAD * 2 + j * cellw, y), tag, font=fl, fill=INK)
    y += 24
    for t in tiles:
        c = t["c"]
        d.text((PAD * 2, y), f"{c['stacks']} stack{'s' if c['stacks'] > 1 else ''} of Chill, written by hand: the body ({c['kind']}) that shows {', '.join(c['row'])}", font=fb, fill=INK)
        y += 30
        hw, hn = t["whole"][3] - t["whole"][1], (t["near"][3] - t["near"][1]) * ZOOM
        for look, name in (("marks", "A, by code"), ("pictures", "B, from the pictures")):
            d.text((PAD * 2, y), f"{name}: the row at true size, and under it the mark of Chill, each pixel {ZOOM} by {ZOOM}, nothing smoothed", font=fl, fill=INK)
            y += 22
            for j, way in enumerate((None,) + WAYS):
                shot = look if way is None else f"{look}-pips-{way}"
                x = PAD * 2 + j * cellw
                a = cut(shot, t["whole"], 1)
                sheet.paste(a, (x, y))
                d.rectangle((x - 1, y - 1, x + a.width, y + a.height), outline=(150, 150, 150))
                b = cut(shot, t["near"], ZOOM)
                sheet.paste(b, (x, y + hw + 4))
                d.rectangle((x - 1, y + hw + 3, x + b.width, y + hw + 4 + b.height), outline=(150, 150, 150))
            y += hw + 4 + hn + PAD
        y += PAD
    for ln in fault_lines:
        d.text((PAD * 2, y), ln, font=fs, fill=INK)
        y += 20
    sheet = sheet.crop((0, 0, width, min(height, y + PAD)))
    os.makedirs(q.out_dir, exist_ok=True)
    out = os.path.join(q.out_dir, f"Dusk Knight - Chill's stack pips, three ways, by code beside from pictures, {WINDOWS[window]}, {VIEWS[view].replace('the view a ride starts at', 'the view of the setting')}{'' if q.ground == 'grass' else ', ' + q.ground}, HELD - {sheet.size[0]}x{sheet.size[1]}.png")
    sheet.save(out, optimize=True)
    weight = os.path.getsize(out)
    if weight >= MOST:
        os.remove(out)
        sys.exit(f"pips sheet: the sheet weighs {weight} bytes, {MOST} or more: not written")
    print(f"pips sheet: {out} {sheet.size[0]}x{sheet.size[1]}, {weight} bytes")


main()
