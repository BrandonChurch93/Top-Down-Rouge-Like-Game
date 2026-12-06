"""THE FACING BLADE AS BUILT, its sheets (Q6's proof; the lead's row of Dec 5, 2026, 10:01 PM MT: "A sheet of
the BUILT mark in the game (not by hand): the four windows at 100 percent, riding right, up, up-left and at a
halt, on the palest and the darkest floor, in a pack and on a danger mark, at the closer view (0.75) and at
1.00", with the "KNOWN FAULTS TO SHOW, not to hide: in a pack the blade is hardly found; on the wash of a
Heavy circle it takes the rose; riding straight up it lies at the tip of his lance").

    python3 src/world/marks/dev/blade-sheet.py --dir <stills> --trees "<what the tree holds>" --out <folder> [--windows a,b]

`<stills>`: blade-still.mjs's files and FACTS.json. The tool REFUSES stills made with --hand (its own trial)
unless --trial is said, and then writes TRIAL into every title.
Into `<folder>`, each a clear margin under 3 MB, for each window and view one sheet (two, a floor each, where
one would be too heavy): the four ways down, and across the palest and the darkest floor, each in a pack and
on a danger mark; every cell a part of the drawn window at 100%, about his shown feet.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a sheet sets side by side differ, each from each (differ.py, `refuse_equal`): the tool writes
    no sheet where two are one;
  - each still with the mark differs from the same state with the blade's row out of the register, and the
    px that differ to the eye lie ahead of his feet on the way of the cell: the tool writes no sheet where
    none do (a mark that is not in the picture is not shown as one);
  - under each cell: `shown`, of the px the blade's whole shape covers (its hair's outline, by the data's
    numbers), the share the mark changes to the eye in that picture (bodies, his own picture and the edge's
    thin px take the rest); `by`, how far those px moved, in levels of 255, the mean of the greatest channel;
    `reach`, how far from his shown feet the nearest and the farthest such px lie on the way, in L;
  - the part of each window against the whole picture of the same state: the same px.
A tool's figures: STATED until a test holds them. Reads PIL and numpy.
"""
import argparse
import importlib.util
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from differ import refuse_equal  # noqa: E402

_spec = importlib.util.spec_from_file_location("aid_sheet", os.path.join(HERE, "aid-sheet.py"))
aid = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(aid)
PAPER, INK, DIM, TO_THE_EYE, MOST_BYTES = aid.PAPER, aid.INK, aid.DIM, aid.TO_THE_EYE, aid.MOST_BYTES
fonts, wrap, head_of, stack = aid.fonts, aid.wrap, aid.head_of, aid.stack

WHO = "blade sheet"
WINDOW_WORDS = {"wide": "the computer", "ipad": "the iPad", "phoneUpright": "the upright phone", "phoneSideways": "the sideways phone"}
ZOOM_WORDS = {"100": "today's view (1.00)", "075": "the closer view (0.75)"}
ZOOM_NAMES = {"100": "view 1.00", "075": "closer view 0.75"}
FLOORS = ["pale", "dark"]
FLOOR_WORDS = {"pale": "PALEST FLOOR", "dark": "DARKEST FLOOR"}
GROUNDS = ["pack", "mark"]
GROUND_WORDS = {"pack": "in a pack", "mark": "on a Heavy circle's wash", "alone": "alone"}
WAYS = ["E", "N", "NW", "halt"]
WAY_WORDS = {"E": ["riding", "right"], "N": ["riding", "up"], "NW": ["riding", "up-left"], "halt": ["at a halt", "(he rode", "down-left)"]}
# THE STILLS OWED ON A TRIAL'S HEAD (--layout owed; the lead's mail of Dec 5, 2026, 10:44 PM MT: "stills of the
# BUILT game with the blade drawn by your painter, start 0.75, palest and darkest floor of land 1, the four
# windows, standing and at the gallop, alone and in a pack, at 100 percent with one cell at 300"): the closer
# view alone, standing and riding right, alone and in a pack; and under them one cell at 300 percent, the
# darkest floor, alone, at a halt (where the dark core has least to stand against: the pale hair is judged
# there), beside the same state with the blade's row out.
OWED = {"grounds": ["alone", "pack"], "ways": ["halt", "E"], "zooms": ["075"], "big": ("dark", "alone", "halt"), "times": 3, "side": 1.3}
LAYOUT = "row"
GAP, CAP, FOOT, SIDE = 4, 38, 34, 84


class Stills:
    def __init__(self, folder):
        self.folder = folder
        self.facts = json.load(open(os.path.join(folder, "FACTS.json")))
        self.by = {}
        for f in self.facts["stills"]:
            if "wholeOf" in f or f.get("soft", 1) != 1:
                continue
            self.by[(f["window"], f["zoom"], f["floor"], f["ground"], f["way"], f["on"])] = f

    def fact(self, *key):
        if key not in self.by:
            raise SystemExit(f"{WHO}: no still {key} in {self.folder}")
        return self.by[key]

    def px(self, *key):
        f = self.fact(*key)
        return np.array(Image.open(os.path.join(self.folder, os.path.basename(f["file"]))).convert("RGB"))


def numbers(data):
    """The blade's numbers by their names, from src/data/settings.json; None where a name is not laid (a trial)."""
    names = ["facing_blade_length_L", "facing_blade_width_L", "facing_blade_hair_L"]
    d = json.load(open(data))
    if any(n not in d for n in names):
        return None
    return tuple(d[n]["value"] for n in names)


def measure(st, key, hair_px):
    """What the mark changes to the eye in one cell: (shown share or None, mean change, near L, far L, n px)."""
    on, off = st.px(*key, True), st.px(*key, False)
    f = st.fact(*key, True)
    if on.shape != off.shape:
        raise SystemExit(f"{WHO}: REFUSED: {key}: the still with the mark and the one without are two sizes")
    diff = np.abs(on.astype(int) - off.astype(int)).max(axis=-1)
    ys, xs = np.nonzero(diff > TO_THE_EYE)
    if len(xs) == 0:
        raise SystemExit(f"{WHO}: REFUSED: {key}: the mark changes no px to the eye: there is no blade in this picture to show")
    rad = np.deg2rad(f["deg"])
    along = ((xs - f["feet"]["x"]) * np.cos(rad) + (ys - f["feet"]["y"]) * np.sin(rad)) / f["pxPerL"]
    aside = (-(xs - f["feet"]["x"]) * np.sin(rad) + (ys - f["feet"]["y"]) * np.cos(rad)) / f["pxPerL"]
    # Ahead of him, on the way: every px the mark changes lies ahead of his feet and near the way's line.
    if along.min() <= 0 or np.abs(aside).max() > 0.5:
        raise SystemExit(f"{WHO}: REFUSED: {key}: px that differ lie {along.min():.2f} L along and {np.abs(aside).max():.2f} L aside of the way: not the blade alone")
    # The whole shape is counted as a leaf's area; the edge's thin px can make the count a hair more: no more than the whole.
    shown = None if hair_px is None else min(1.0, len(xs) / (hair_px * f["pxPerL"] ** 2))
    return shown, float(diff[ys, xs].mean()), float(along.min()), float(along.max()), int(len(xs))


def sheet(st, window, zoom, floors, trees, trial, hair_area, out):
    small, mid, bold, big = fonts()
    cols = [(fl, g) for fl in floors for g in GROUNDS]
    named, grid = [], []
    for way in WAYS:
        line = []
        for fl, g in cols:
            key = (window, zoom, fl, g, way)
            c = st.px(*key, True)
            named.append(("-".join(key[2:]), c))
            line.append((c, st.fact(*key, True), measure(st, key, hair_area)))
        grid.append(line)
    proof = refuse_equal(named, WHO)
    cw = max(c.shape[1] for line in grid for c, _, _ in line)
    heights = [max(c.shape[0] for c, _, _ in line) for line in grid]
    w = SIDE + len(cols) * (cw + GAP)
    f0 = grid[0][0][1]
    title = f"{'TRIAL BY HAND, NOT THE BUILT MARK  ·  ' if trial else ''}DUSK KNIGHT  ·  THE FACING BLADE AS BUILT  ·  {WINDOW_WORDS[window]} {f0['width']}x{f0['height']} at 100%, {ZOOM_WORDS[zoom]}, {f0['pxPerL']:.1f} px a L"
    notes = [
        f"{trees.rstrip('. ')}. HAND-SET: the state, by the marks' dev page (his place, his way as the rules tell it, the pack, the danger mark, the view). BUILT: the picture is the scene's own listing and the blade the marks' painter as the game registers it; no px is laid by hand.",
        f"Each cell is a part of the drawn window about his shown feet. In a pack: {next(f for (fl, g), (_, f, _) in zip(cols, grid[0]) if g == 'pack')['enemies']} bodies of land 1 within 3.4 L of him. On a danger mark: a Heavy circle in its tell, half run, its middle at his feet.",
    ]
    if any(g == "alone" for _, g in cols):
        notes[1] = notes[1].replace(" On a danger mark: a Heavy circle in its tell, half run, its middle at his feet.", " Alone: no body and no mark about him.")
    head = head_of(w, title, notes, small, mid, bold, big)
    body = Image.new("RGB", (w, CAP + sum(h + FOOT + GAP for h in heights)), PAPER)
    d = ImageDraw.Draw(body)
    for k, (fl, g) in enumerate(cols):
        d.text((SIDE + k * (cw + GAP) + 4, 2), FLOOR_WORDS[fl], font=bold, fill=INK)
        d.text((SIDE + k * (cw + GAP) + 4, 20), GROUND_WORDS[g], font=small, fill=INK)
    y = CAP
    said = []
    for r, line in enumerate(grid):
        for i, t in enumerate(WAY_WORDS[WAYS[r]]):
            d.text((6, y + 6 + i * 17), t, font=bold if i == 0 or WAYS[r] != "halt" else small, fill=INK)
        for k, (c, f, m) in enumerate(line):
            x = SIDE + k * (cw + GAP)
            body.paste(Image.fromarray(c), (x, y))
            shown, by, near, far, n = m
            first = (f"shown {shown * 100:.0f}%  ·  " if shown is not None else "") + f"by {by:.0f}"
            second = f"reach {near:.2f} to {far:.2f} L"
            word = f"{first}  ·  {second}"
            d.text((x + 4, y + heights[r] + 2), first, font=small, fill=DIM)
            d.text((x + 4, y + heights[r] + 17), second, font=small, fill=DIM)
            said.append(f"{window} {zoom} {cols[k][0]} {cols[k][1]} {WAYS[r]}: {n} px, {word}")
        y += heights[r] + FOOT + GAP
    foot = head_of(w, "", [
        f"MEASURED on these stills: the {len(named)} cells differ, each from each ({len(proof)} pairs, differ.py); each differs from the same state without the blade's row, and every px that differs to the eye (more than {TO_THE_EYE} levels of 255) lies ahead of his feet on the cell's way.",
        "Under a cell (the tool's figures, STATED): shown, the share of the blade's whole shape that the mark changes to the eye in that picture; by, the mean change of those px in levels of 255; reach, the nearest and the farthest of them from his shown feet along the way.",
    ], small, mid, bold, mid)
    parts = [head, body, foot]
    if LAYOUT == "owed" and OWED["big"][0] in floors:
        fl, g, way = OWED["big"]
        key = (window, zoom, fl, g, way)
        f = st.fact(*key, True)
        _, _, near, far, _ = measure(st, key, hair_area)
        rad = np.deg2rad(f["deg"])
        mid_l = (near + far) / 2
        cx, cy = f["feet"]["x"] + np.cos(rad) * mid_l * f["pxPerL"], f["feet"]["y"] + np.sin(rad) * mid_l * f["pxPerL"]
        side = int(round(OWED["side"] * f["pxPerL"]))
        x0, y0 = int(round(cx - side / 2)), int(round(cy - side / 2))
        x0, y0 = max(0, min(x0, f["part"]["w"] - side)), max(0, min(y0, f["part"]["h"] - side))
        cells = [st.px(*key, on)[y0:y0 + side, x0:x0 + side] for on in (True, False)]
        if np.array_equal(cells[0], cells[1]):
            raise SystemExit(f"{WHO}: REFUSED: {key}: the cell at {OWED['times'] * 100}% holds no px of the blade")
        t = OWED["times"]
        strip = Image.new("RGB", (w, 24 + side * t + GAP), PAPER)
        ds = ImageDraw.Draw(strip)
        for k, (c, word) in enumerate(zip(cells, ("AS BUILT", "the same state, the blade's row out of the register"))):
            x = SIDE + k * (side * t + GAP)
            ds.text((x + 4, 4), f"AT {t * 100}%  ·  {FLOOR_WORDS[fl]}, {GROUND_WORDS[g]}, {WAY_WORDS[way][0]}  ·  {word}", font=bold if k == 0 else small, fill=INK)
            strip.paste(Image.fromarray(np.repeat(np.repeat(c, t, axis=0), t, axis=1)), (x, 24))
        note = head_of(w, "", [f"The two cells at {t * 100}%: {OWED['side']:.1f} L a side of the drawn window about the blade, every px laid {t} by {t}, none smoothed; MEASURED: they differ."], small, mid, bold, mid)
        parts = [head, body, strip, note, foot]
    done = stack(parts)
    floor_word = "" if len(floors) == 2 else f", {floors[0]} floor"
    if LAYOUT == "owed":
        floor_word = ", standing and at the gallop, alone and in a pack" + floor_word
    path = os.path.join(out, f"Dusk Knight - the facing blade as built{' (TRIAL by hand)' if trial else ''}, {WINDOW_WORDS[window].replace('the ', '')} {ZOOM_NAMES[zoom]}{floor_word} - {done.width}x{done.height}.png")
    done.save(path, optimize=True)
    n = os.path.getsize(path)
    if n >= MOST_BYTES:
        os.remove(path)
        return None, said
    print(f"{WHO}: {path}: {done.width}x{done.height}, {n} bytes; {len(proof)} pairs differ")
    return path, said


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--trees", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--windows", default="")
    ap.add_argument("--data", default=os.path.join(HERE, "..", "..", "..", "data", "settings.json"))
    ap.add_argument("--trial", action="store_true")
    ap.add_argument("--layout", default="row", choices=["row", "owed"])
    a = ap.parse_args()
    global LAYOUT, GROUNDS, WAYS
    LAYOUT = a.layout
    zooms = list(ZOOM_WORDS)
    if LAYOUT == "owed":
        GROUNDS, WAYS, zooms = OWED["grounds"], OWED["ways"], OWED["zooms"]
    st = Stills(a.dir)
    hand = bool(st.facts.get("hand"))
    if hand and not a.trial:
        raise SystemExit(f"{WHO}: REFUSED: these stills were made with --hand (the tool's own trial), not of the built mark")
    os.makedirs(a.out, exist_ok=True)
    num = numbers(a.data)
    # The blade's whole shape, the hair's outline: a leaf, half its length times its breadth, in L2 (../facing.ts, FACING: the hair's shares 4 and 2.6).
    hair_area = None if num is None else 0.5 * (num[0] + num[2] * 4) * (num[1] + num[2] * 2.6)
    # The part against the whole picture of the same state: the same px.
    wholes = 0
    for f in st.facts["stills"]:
        if "wholeOf" not in f:
            continue
        whole = np.array(Image.open(os.path.join(a.dir, os.path.basename(f["file"]))).convert("RGB"))
        part = np.array(Image.open(os.path.join(a.dir, os.path.basename(f["wholeOf"]))).convert("RGB"))
        p = f["part"]
        if not np.array_equal(whole[p["y"]:p["y"] + p["h"], p["x"]:p["x"] + p["w"]], part):
            raise SystemExit(f"{WHO}: REFUSED: {f['wholeOf']} is not the whole picture's px at its part")
        wholes += 1
    print(f"{WHO}: {wholes} parts hold the whole picture's px at their place")
    windows = [w for w in (a.windows.split(",") if a.windows else sorted({f["window"] for f in st.facts["stills"]}))]
    lines = []
    for window in windows:
        for zoom in zooms:
            path, said = sheet(st, window, zoom, FLOORS, a.trees, hand, hair_area, a.out)
            if path is None:
                said = []
                for fl in FLOORS:
                    path, s = sheet(st, window, zoom, [fl], a.trees, hand, hair_area, a.out)
                    if path is None:
                        raise SystemExit(f"{WHO}: REFUSED: {window} {zoom} {fl}: the sheet of one floor is not a clear margin under 3 MB")
                    said += s
            lines += said
    for line in lines:
        print(f"{WHO}: {line}")


if __name__ == "__main__":
    main()
