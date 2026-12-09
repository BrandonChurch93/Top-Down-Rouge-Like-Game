# A FAULT OF `flush` AS HANDED IN MARKS 149 AND ITS MENDING, ONE SHEET, HELD (MARKS 150): with Chill the first
# of the row under a boss's bar and a stack handed, Chill's first pip stood LEFT of the bar's left edge: the
# pips stand in the corners of the mark's box by code, which is broader than the mark's picture, and `flush`
# set the row by the picture alone. Two columns side by side:
#   BEFORE  the stills of the tree of MARKS 149 (made before the mending was written);
#   AFTER   the stills of the tree of MARKS 150 GREEN.
# The rows, in each window asked: Chill alone; Chill, Rot, Shock (the lay's own row of three, dev/status-lay.ts,
# STATUS_BAR, Chill bearing the stacks the lay writes by hand); and the same row in the order by name, whose
# first mark bears no pip: a row the mending must not touch.
# The stills of both columns are made by the same call, on the two trees:
#   dev/status-still.mjs --windows <windows> --floors LA1.1 --pictures --bar --bar-rows 0,1,3 --bar-chips plan
#       --bar-chips-rows --bar-edge --bar-flush --bar-order <order> --bar-pip blue --view widest --out <folder>
#   python3 -B src/world/marks/dev/status-bar-pips-sheet.py --before <FACTS.json> --after <FACTS.json>
#       --windows <windows> --order <order> --out-dir <folder> [--faults <txt>]
# Each cell: a cut of the bar's left end at TRUE SIZE and, beside it, the row's lower left corner LARGER
# (each pixel LARGER px broad and high, none smoothed). The game's own drawer drew every still; this script
# pastes no mark and no bar. THE TICKS are the sheet's own: the bar's left edge, as the facts name it.
# IT PROVES before it writes, READ BACK FROM THE DRAWN PICTURES:
#   1 every still is HELD, of the plan's chip, from the pictures, in one look of the pips, with no strip and
#     one bar, the same bar before and after; the lay's body under the bar bears stacks of Chill;
#   2 the still of no row is ONE picture before and after, pixel for pixel, and so is every still of `edge`:
#     the mending touches nothing else;
#   3 each row is drawn under the bar, no pixel of it on or over the bar;
#   4 BEFORE, a row whose first mark is Chill begins LEFT of the pixel that holds the bar's left edge;
#     AFTER, every row begins in that pixel;
#   5 the two stills of a row whose first mark is Chill DIFFER (the sheet says in how many pixels); the two
#     of the row in the order by name are ONE picture, pixel for pixel.
# Else no sheet is written. The numbers here are the sheet's own.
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

WINDOWS = {"wide": "the computer", "ipad": "the iPad", "phoneUpright": "the upright phone"}
SIDES = ("before", "after")
# The cut at true size, in points: left of the bar, over the bar, under the row; and in steps of a mark to the right.
SIDE, OVER, UNDER, STEPS = 8, 3, 3, 3.4
# The corner shown larger: so many pixels left and right of the bar's edge, so many over the row's lowest
# pixel and under it; each pixel LARGER px broad and high.
LEFT_PX, RIGHT_PX, UP_PX, DOWN_PX, LARGER = 6, 18, 20, 3, 7
TICK_H = 7
WORDS_H = 36
LABEL = 170
GUTTER = 10
PAD = S.PAD


def stop(why):
    sys.exit(f"bar pips sheet: {why}: no sheet is written")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", required=True)
    ap.add_argument("--after", required=True)
    ap.add_argument("--windows", required=True)
    ap.add_argument("--order", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--faults")
    a = ap.parse_args()
    windows = a.windows.split(",")
    if not windows or any(w not in WINDOWS for w in windows):
        stop(f"--windows names {sorted(WINDOWS)}")
    facts = {side: json.load(open(getattr(a, side), encoding="utf-8")) for side in SIDES}
    # A row of the sheet: the shot, and what the sheet says of it.
    shots = [("pictures-bar-1-chip-plan-flush", None), ("pictures-bar-3-chip-plan-flush", None), (f"pictures-bar-3-chip-plan-flush-order-{a.order}", a.order)]
    edges = ["pictures-bar-1-chip-plan-edge", "pictures-bar-3-chip-plan-edge"]
    cells, counted = [], 0
    for w in windows:
        stills = {side: {s["shot"]: s for s in facts[side]["stills"] if s["window"] == w and s.get("view") == "widest" and s["floor"] == S.FLOOR} for side in SIDES}
        keys = ["pictures-bar-0"] + [k for k, _ in shots] + edges
        for side in SIDES:
            if not set(keys) <= set(stills[side]):
                stop(f"{w}, {side}: the stills asked are not all there; missing {sorted(set(keys) - set(stills[side]))[:3]}")
            # 1
            for k in keys:
                s = stills[side][k]
                if s.get("held") is not True:
                    stop(f"{w}, {side}, {k}: the still is not HELD")
                if s.get("barStrip") or s.get("barLow") or s.get("barFoes"):
                    stop(f"{w}, {side}, {k}: the still bears a strip, a low bar or looks at the foes")
                if s.get("pipLook") != stills["before"][keys[0]].get("pipLook") or s["bar"] != stills["before"][keys[0]]["bar"]:
                    stop(f"{w}, {side}, {k}: another look of the pips or another bar")
            for k, order in shots:
                s = stills[side][k]
                if s.get("barWay") != "flush" or s.get("barOrder") != order or s.get("barChip") != "plan":
                    stop(f"{w}, {side}, {k}: the facts say the way {s.get('barWay')}, the order {s.get('barOrder')}, the chip {s.get('barChip')}")
        f0 = stills["before"][keys[0]]
        under = [b for b in f0["lay"]["bodies"] if b["kind"] == "elite"]
        if len(under) != 1 or not under[0]["stacks"].get("chill", 0) >= 1 or "chill" not in under[0]["shown"]:
            stop(f"{w}: the lay's body under the bar bears no stack of Chill")
        stacks = under[0]["stacks"]["chill"]
        pics = {side: {k: np.asarray(Image.open(stills[side][k]["file"]).convert("RGB")).astype(np.int16) for k in keys} for side in SIDES}
        counted += 2 * len(keys)
        b, pt, px = f0["bar"]["bar"], f0["pxPerPt"], f0["pxPerL"]
        left, bottom = b["x"], b["y"] + b["h"]
        edge_px = int(np.floor(left))
        chip = stills["before"][shots[0][0]]["chipSizeL"] * px
        step = chip * (1 + f0["lay"]["gap"])

        def changed(p, q):
            return np.abs(p - q).max(axis=2) > 0

        # 2
        for k in ["pictures-bar-0"] + edges:
            if changed(pics["before"][k], pics["after"][k]).any():
                stop(f"{w}, {k}: the still is not one picture before and after")
        rows = []
        for k, order in shots:
            got = {}
            for side in SIDES:
                d = changed(pics[side][k], pics[side]["pictures-bar-0"])
                if not d.any():
                    stop(f"{w}, {side}, {k}: no row is drawn")
                # 3
                if d[:int(bottom), :].any():
                    stop(f"{w}, {side}, {k}: a pixel on or over the bar differs from the still of no row")
                ys, xs = np.nonzero(d)
                got[side] = {"x0": int(xs.min()), "y0": int(ys.min()), "y1": int(ys.max()) + 1, "marks": len(S.runs_of(d.any(axis=0)))}
            differ = int(changed(pics["before"][k], pics["after"][k]).sum())
            pip_first = order is None
            # 4
            if got["after"]["x0"] != edge_px:
                stop(f"{w}, after, {k}: the row begins at x {got['after']['x0']}, not in the pixel that holds the bar's left edge ({edge_px})")
            if pip_first and not got["before"]["x0"] < edge_px:
                stop(f"{w}, before, {k}: the row does not begin left of the bar's edge (x {got['before']['x0']}, the edge in {edge_px}): the fault is not shown")
            # 5
            if pip_first and differ == 0:
                stop(f"{w}, {k}: the stills before and after are one picture")
            if not pip_first and differ != 0:
                stop(f"{w}, {k}: the row whose first mark bears no pip differs before and after in {differ} pixels")
            rows.append({"shot": k, "order": order, "got": got, "differ": differ})
        cells.append({"window": w, "pics": pics, "rows": rows, "left": left, "edge": edge_px, "bottom": bottom, "top": b["y"], "pt": pt, "chip": chip, "step": step, "stacks": stacks, "f0": f0})

    # The sheet: one breadth of a cut for every window (the broadest).
    def box_of(c, r):
        low = max(r["got"][side]["y1"] for side in SIDES)
        return (int(c["left"] - SIDE * c["pt"]), int(c["top"] - OVER * c["pt"]), int(c["left"] + STEPS * c["step"]), int(low + UNDER * c["pt"]))

    def corner_of(c, r):
        low = max(r["got"][side]["y1"] for side in SIDES)
        return (c["edge"] - LEFT_PX, low - UP_PX, c["edge"] + RIGHT_PX, low + DOWN_PX)

    cut_w = max(box_of(c, r)[2] - box_of(c, r)[0] for c in cells for r in c["rows"])
    big_w, big_h = (LEFT_PX + RIGHT_PX) * LARGER, (UP_PX + DOWN_PX) * LARGER
    cell_w = cut_w + GUTTER + big_w
    broad = PAD + LABEL + 2 * (cell_w + GUTTER * 2) - GUTTER * 2 + PAD
    fb_, fs, ft, fl = S.font(13, True), S.font(12), S.font(16, True), S.font(12, True)
    names = ", ".join(WINDOWS[c["window"]] for c in cells)
    head = [
        (ft, f"A FAULT OF THE FLUSH ROW AS HANDED IN MARKS 149, AND ITS MENDING: Chill's first pip stood left of the bar's edge. Shown on {names.replace(', ', ' and ')}, the plan's chip, look B, the grass. HELD."),
        (fs, "Every picture is a cut of a still the game's own drawer drew on the dev page, HELD (no time passes), the row handed by hand: a stand-in of the bar, with no strip, nothing of it in the game. In each cell: the bar's left end at TRUE SIZE and, right of it, the row's lower left corner LARGER (a pixel " + f"{LARGER} px broad and high, none smoothed). The ticks over and under a picture are the bar's left edge."),
        (fs, "THE FAULT: the row flush at the bar's own left end was set by the left edge of its first mark's PICTURE. Chill's stack pips stand in the lower corners of the mark's box by code, which is broader than its picture; so with Chill the first of the row and a stack handed, the first pip stood left of the bar. The sheets of MARKS 149 did not show it: a row handed from the count bears no stack. THE MENDING: the row is set by the box about the first mark's picture AND its pips."),
        (fs, "PROVED by the script before it wrote, read back from the drawn pictures: " + f"{counted} stills, every one HELD, one bar and one look of the pips before and after; the still of no row and every still of the way `edge` ONE picture before and after, pixel for pixel; each row drawn under the bar; BEFORE, a row whose first mark is Chill begins left of the pixel that holds the bar's edge; AFTER, every row begins in that pixel; the two stills of such a row DIFFER; the two of the row in the other order, whose first mark bears no pip, are ONE picture."),
    ]
    faults = []
    if a.faults:
        for line in open(a.faults, encoding="utf-8").read().splitlines():
            if line.startswith("[all] "):
                faults += S.wrap(line[len("[all] "):], fs, broad - PAD * 2)
    wrapped, head_h = [], PAD
    for f, words in head:
        ls = S.wrap(words, f, broad - PAD * 2)
        wrapped.append((f, ls))
        head_h += len(ls) * (22 if f is ft else 16) + 6
    title_h = 22
    row_h = TICK_H + max(max(box_of(c, r)[3] - box_of(c, r)[1] for c in cells for r in c["rows"]), big_h) + TICK_H + WORDS_H + 6
    tall = head_h + title_h + sum(len(c["rows"]) for c in cells) * row_h + (26 + len(faults) * 16 + PAD if faults else 0) + PAD
    sheet = Image.new("RGB", (broad, tall), S.PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    for f, ls in wrapped:
        for l in ls:
            d.text((PAD, y), l, font=f, fill=S.INK)
            y += 22 if f is ft else 16
        y += 6
    said = {"before": "BEFORE: the tree of MARKS 149", "after": "AFTER: the tree of MARKS 150"}
    for i, side in enumerate(SIDES):
        d.text((PAD + LABEL + i * (cell_w + GUTTER * 2), y), said[side], font=fl, fill=S.INK)
    y += title_h
    lines = []
    for c in cells:
        for r in c["rows"]:
            d.line([(PAD, y), (broad - PAD, y)], fill=S.RULE, width=1)
            three = "Chill, Rot, Shock" if r["order"] is None else f"the same three in the order `{r['order']}`: Rot first"
            what = "Chill alone" if r["got"]["after"]["marks"] == 1 else three
            words = [(fb_, WINDOWS[c["window"]]), (fb_, what), (fs, f"Chill bears {c['stacks']} stacks, by hand; the chip {c['chip']:.0f} px"), (fs, f"before and after differ in {r['differ']} pixels" if r["differ"] else "before and after ONE picture, pixel for pixel")]
            ty = y + TICK_H
            for f, wd in words:
                for l in S.wrap(wd, f, LABEL - PAD):
                    d.text((PAD, ty), l, font=f, fill=S.INK)
                    ty += 15
            if ty > y + row_h:
                stop("the words beside a row are taller than the row")
            box, corner = box_of(c, r), corner_of(c, r)
            for i, side in enumerate(SIDES):
                x = PAD + LABEL + i * (cell_w + GUTTER * 2)
                pic = c["pics"][side][r["shot"]]
                cut = Image.fromarray(pic[box[1]:box[3], box[0]:box[2]].astype(np.uint8))
                big = Image.fromarray(pic[corner[1]:corner[3], corner[0]:corner[2]].astype(np.uint8)).resize((big_w, big_h), Image.NEAREST)
                sheet.paste(cut, (x, y + TICK_H))
                sheet.paste(big, (x + cut_w + GUTTER, y + TICK_H))
                # The ticks: the bar's left edge, over and under each picture, outside it.
                tx = x + c["left"] - box[0]
                bx = x + cut_w + GUTTER + (c["left"] - corner[0]) * LARGER
                for px_, h in ((tx, cut.height), (bx, big_h)):
                    d.line([(px_, y), (px_, y + TICK_H - 1)], fill=S.INK, width=1)
                    d.line([(px_, y + TICK_H + h), (px_, y + TICK_H + h + TICK_H - 1)], fill=S.INK, width=1)
                first = r["got"][side]["x0"] - c["edge"]
                where = "in the pixel that holds the bar's edge" if first == 0 else f"{-first} px LEFT of the pixel that holds the bar's edge" if first < 0 else f"{first} px in from it"
                said_ = S.wrap(f"the row's first drawn pixel: {where}", fl if first < 0 else fs, cell_w)
                if len(said_) * 15 > WORDS_H:
                    stop("the words under a cell are taller than their place")
                for n, l in enumerate(said_):
                    d.text((x, y + row_h - WORDS_H - 4 + n * 15), l, font=fl if first < 0 else fs, fill=S.RED if first < 0 else S.INK)
            lines.append(f"bar pips sheet: {c['window']}, {r['shot']}: before x {r['got']['before']['x0']}, after x {r['got']['after']['x0']}, the bar's edge at {c['left']} (the pixel {c['edge']}); differ in {r['differ']} pixels")
            y += row_h
    if faults:
        d.text((PAD, y + 4), "WHAT A FRESH EYE WOULD FAULT, by the painter's eye (not measured):", font=fb_, fill=S.INK)
        y += 26
        for l in faults:
            d.text((PAD, y), l, font=fs, fill=S.INK)
            y += 16
    os.makedirs(a.out_dir, exist_ok=True)
    name = f"Dusk Knight - Chill's first pip left of the bar's edge in the flush row and its mending, before and after, {names}, the plan's chip, look B, the grass, a stand-in of the bar, HELD - {sheet.width}x{sheet.height}.png"
    if len(name.encode("utf-8")) > 250:
        stop("the sheet's name is too long for a file")
    out = os.path.join(a.out_dir, name)
    sheet.save(out, optimize=True)
    size_ = os.path.getsize(out)
    if size_ >= S.MOST:
        os.remove(out)
        stop(f"the sheet is {size_} bytes, {S.MOST} or more")
    print(f"bar pips sheet: PROVED before it wrote, read back from the drawn pictures of {names}: {counted} stills, every one HELD, one bar and one look of the pips; the still of no row and the stills of `edge` one picture before and after; each row under the bar; before, a row whose first mark is Chill begins left of the bar's edge; after, every row begins in the pixel that holds it; such a row differs before and after, the row in the order {a.order} is one picture.")
    for l in lines:
        print(l)
    print(f"bar pips sheet: {out} {sheet.width}x{sheet.height}, {size_} bytes")


if __name__ == "__main__":
    main()
