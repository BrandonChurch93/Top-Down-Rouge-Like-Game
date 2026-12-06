"""THE FACING BLADE'S SLANTING SIDES, as built and with a soft edge laid BY HAND: the sheets (Q6's proof; the
lead's row of Dec 5, 2026, 11:05 PM MT, on MARKS 38: "The stepped slanting sides at 300 percent: a row of yours
for T51, your pick of the cure, a sheet first").

    python3 src/world/marks/dev/blade-edge-sheet.py --dir <stills> --trees "<what the tree holds>" --out <folder> [--windows a,b] [--zooms 075,100]

`<stills>`: blade-still.mjs's files and FACTS.json, made with `--grounds alone --soft 2,4`: for each state the
still without the blade's row, the still AS BUILT (the game's painter, ../facing.ts) and the stills with the
blade laid BY HAND by dev/blade-soft.ts, its sides in 2 and in 4 tones across one px.
Into `<folder>`, each a clear margin under 3 MB, a sheet for each window and view: the four ways down; across,
the palest and the darkest floor, each as built, in 2 tones and in 4; above at 100% (what the player sees),
below the blade alone at 300%, every px laid 3 by 3, none smoothed (where the fault was shown).

The measure, read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a sheet sets side by side differ, each from each, at 100% and at 300% (differ.py): the tool
    writes no sheet where two are one;
  - each of the three differs from the same state without the blade's row;
  - under a cell at 300% (the tool's figure, STATED): how many px the blade changes at all against the state
    without it (the soft edge's outermost leaf stands a part of a px outside the built side: a few px more,
    faintly).
Reads PIL and numpy.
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
PAPER, INK, DIM, MOST_BYTES = aid.PAPER, aid.INK, aid.DIM, aid.MOST_BYTES
fonts, head_of, stack = aid.fonts, aid.head_of, aid.stack

WHO = "blade edge sheet"
WINDOW_WORDS = {"wide": "the computer", "ipad": "the iPad", "phoneUpright": "the upright phone", "phoneSideways": "the sideways phone"}
ZOOM_WORDS = {"100": "today's view (1.00)", "075": "the closer view (0.75)"}
ZOOM_NAMES = {"100": "view 1.00", "075": "closer view 0.75"}
FLOORS = ["pale", "dark"]
FLOOR_WORDS = {"pale": "PALEST FLOOR", "dark": "DARKEST FLOOR"}
WAYS = ["E", "N", "NW", "halt"]
WAY_WORDS = {"E": ["riding", "right"], "N": ["riding", "up"], "NW": ["riding", "up-left"], "halt": ["at a halt", "(he rode", "down-left)"]}
HOWS = [1, 2, 4]
HOW_WORDS = {1: "AS BUILT", 2: "BY HAND: 2 tones", 4: "BY HAND: 4 tones"}
# The cells' sides, in L of the drawn window, about the middle of the px the blade changes: the knight's head
# and the blade at 100%; the blade and a margin at 300%.
NEAR_L, TIMES = 0.74, 3
SEEN_L = NEAR_L * TIMES
GAP, CAP, FOOT, SIDE = 4, 38, 20, 84


class Stills:
    def __init__(self, folder):
        self.folder = folder
        self.facts = json.load(open(os.path.join(folder, "FACTS.json")))
        if self.facts.get("hand"):
            raise SystemExit(f"{WHO}: REFUSED: these stills were made with --hand (another trial)")
        self.by = {}
        for f in self.facts["stills"]:
            if "wholeOf" in f:
                continue
            self.by[(f["window"], f["zoom"], f["floor"], f["ground"], f["way"], f.get("soft", 1) if f["on"] else 0)] = f

    def fact(self, *key):
        if key not in self.by:
            raise SystemExit(f"{WHO}: no still {key} in {self.folder}")
        return self.by[key]

    def px(self, *key):
        return np.array(Image.open(os.path.join(self.folder, os.path.basename(self.fact(*key)["file"]))).convert("RGB"))


def cut(c, cx, cy, side):
    x0 = max(0, min(int(round(cx - side / 2)), c.shape[1] - side))
    y0 = max(0, min(int(round(cy - side / 2)), c.shape[0] - side))
    return c[y0:y0 + side, x0:x0 + side]


def changed(on, off):
    """The px the blade changes at all against the same state without it."""
    return int(np.any(on != off, axis=-1).sum())


def sheet(st, window, zoom, trees, out):
    small, mid, bold, big = fonts()
    cols = [(fl, how) for fl in FLOORS for how in HOWS]
    seen, near, said = [], [], []
    named_seen, named_near = [], []
    f0 = st.fact(window, zoom, FLOORS[0], "alone", WAYS[0], 1)
    s_seen, s_near = int(round(SEEN_L * f0["pxPerL"])), int(round(NEAR_L * f0["pxPerL"]))
    for way in WAYS:
        a, b = [], []
        for fl in FLOORS:
            off = st.px(window, zoom, fl, "alone", way, 0)
            pics = {how: st.px(window, zoom, fl, "alone", way, how) for how in HOWS}
            any_px = np.zeros(off.shape[:2], bool)
            for how, c in pics.items():
                if c.shape != off.shape:
                    raise SystemExit(f"{WHO}: REFUSED: {window} {zoom} {fl} {way}: stills of two sizes")
                ch = np.any(c != off, axis=-1)
                if not ch.any():
                    raise SystemExit(f"{WHO}: REFUSED: {window} {zoom} {fl} {way} {HOW_WORDS[how]}: no px of a blade in this picture")
                any_px |= ch
            ys, xs = np.nonzero(any_px)
            cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
            if max(xs.max() - xs.min(), ys.max() - ys.min()) + 1 > s_near:
                raise SystemExit(f"{WHO}: REFUSED: {window} {zoom} {fl} {way}: the px that differ span more than the cell at {TIMES * 100}%: not the blade alone")
            for how in HOWS:
                c1, c3 = cut(pics[how], cx, cy, s_seen), cut(pics[how], cx, cy, s_near)
                n = changed(c3, cut(off, cx, cy, s_near))
                a.append(c1)
                b.append((c3, n))
                named_seen.append((f"100% {fl} {way} {HOW_WORDS[how]}", c1))
                named_near.append((f"{TIMES * 100}% {fl} {way} {HOW_WORDS[how]}", c3))
                said.append(f"{window} {zoom} {fl} {way} {HOW_WORDS[how]}: {n} px changed")
        seen.append(a)
        near.append(b)
    proof = refuse_equal(named_seen, WHO) + refuse_equal(named_near, WHO)
    cw = s_near * TIMES
    w = SIDE + len(cols) * (cw + GAP)
    title = f"DUSK KNIGHT  ·  THE FACING BLADE'S SLANTING SIDES: AS BUILT, AND A SOFT EDGE LAID BY HAND  ·  {WINDOW_WORDS[window]} {f0['width']}x{f0['height']}, {ZOOM_WORDS[zoom]}, {f0['pxPerL']:.1f} px a L"
    head = head_of(w, title, [
        f"{trees.rstrip('. ')}. HAND-SET: the state, by the marks' dev page (his place, his way as the rules tell it, the view); no body and no mark about him. AS BUILT: the scene's own listing, the blade by the marks' painter of the game (src/world/marks/facing.ts). BY HAND, NOT IN THE GAME: the same listing, the blade laid by a dev painter (src/world/marks/dev/blade-soft.ts): each of its two leaves as 2 or as 4 leaves of the same shape whose sides stand one after another across ONE px, to the same whole strength. No value of the data moves.",
        "WHY IT IS STEPPED (READ, src/core/renderer.ts): the game draws with no smoothing of a shape's side, so every shape laid by code fills a px wholly or not at all. The cure tried is the painter's own: nothing of the renderer, the scene or the contract moves.",
    ], small, mid, bold, big)
    parts = [head]
    for label, grid, side, times in ((f"AT 100%: {SEEN_L:.2f} L a side about the blade, as the player sees it", seen, s_seen, 1), (f"AT {TIMES * 100}%: {NEAR_L} L a side about the blade, every px laid {TIMES} by {TIMES}, none smoothed", near, s_near, TIMES)):
        foot = FOOT if times > 1 else 0
        body = Image.new("RGB", (w, 22 + CAP + len(WAYS) * (side * times + foot + GAP)), PAPER)
        d = ImageDraw.Draw(body)
        d.text((6, 2), label, font=bold, fill=INK)
        step = side * times + GAP
        left = SIDE
        for k, (fl, how) in enumerate(cols):
            d.text((left + k * step + 4, 24), FLOOR_WORDS[fl], font=small, fill=DIM)
            d.text((left + k * step + 4, 40), HOW_WORDS[how], font=bold if how == 1 else small, fill=INK)
        y = 22 + CAP
        for r, line in enumerate(grid):
            for i, t in enumerate(WAY_WORDS[WAYS[r]]):
                d.text((6, y + 6 + i * 17), t, font=bold if i == 0 or WAYS[r] != "halt" else small, fill=INK)
            for k, cell in enumerate(line):
                c = cell if times == 1 else cell[0]
                if times > 1:
                    c = np.repeat(np.repeat(c, times, axis=0), times, axis=1)
                    d.text((left + k * step + 4, y + side * times + 2), f"{cell[1]} px changed", font=small, fill=DIM)
                body.paste(Image.fromarray(c), (left + k * step, y))
            y += side * times + foot + GAP
        parts.append(body)
    parts.append(head_of(w, "", [
        f"MEASURED on these stills: the {len(named_seen)} cells at 100% differ, each from each, and so do the {len(named_near)} at {TIMES * 100}% ({len(proof)} pairs, differ.py); each differs from the same state without the blade's row; the px that differ lie within the cell at {TIMES * 100}%.",
        "Under a cell (the tool's figure, STATED): the px the blade changes at all against the same state without it (the soft edge's outermost leaf stands a part of a px outside the built side: a few px more, faintly).",
    ], small, mid, bold, mid))
    done = stack(parts)
    path = os.path.join(out, f"Dusk Knight - the facing blade's sides as built and a soft edge by hand, {WINDOW_WORDS[window].replace('the ', '')} {ZOOM_NAMES[zoom]} - {done.width}x{done.height}.png")
    done.save(path, optimize=True)
    n = os.path.getsize(path)
    if n >= MOST_BYTES:
        os.remove(path)
        raise SystemExit(f"{WHO}: REFUSED: {window} {zoom}: {n} bytes: not a clear margin under 3 MB")
    print(f"{WHO}: {path}: {done.width}x{done.height}, {n} bytes; {len(proof)} pairs differ")
    return said


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--trees", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--windows", default="")
    ap.add_argument("--zooms", default="")
    a = ap.parse_args()
    st = Stills(a.dir)
    os.makedirs(a.out, exist_ok=True)
    windows = a.windows.split(",") if a.windows else sorted({k[0] for k in st.by})
    zooms = a.zooms.split(",") if a.zooms else sorted({k[1] for k in st.by})
    lines = []
    for window in windows:
        for zoom in zooms:
            lines += sheet(st, window, zoom, a.trees, a.out)
    for line in lines:
        print(f"{WHO}: {line}")


if __name__ == "__main__":
    main()
