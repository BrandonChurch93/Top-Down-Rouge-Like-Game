"""THE FACING BLADE BEFORE AND AFTER ITS SOFT EDGE, BOTH BUILT: the sheets (Q6's proof; the lead's mail of Dec 6,
2026, 12:54 AM MT: "the soft edge of the blade in four tones as ONE sha on agent/world-marks-soft for T51, red
first, with a sheet of the blade before and after on the palest and darkest floor at the closer view, computer
and upright phone, at 100 and 300 percent").

    python3 src/world/marks/dev/blade-pair-sheet.py --before <stills> --after <stills> --before-tree "<words>" --after-tree "<words>" --out <folder> [--windows a,b] [--zoom 075]

Each `<stills>`: blade-still.mjs's files and FACTS.json of one tree, made with `--grounds alone` (nothing by
hand: the tool refuses stills made with --hand, and reads none made with --soft).
Into `<folder>`, each a clear margin under 3 MB, a sheet for each window: the four ways down; across, the
palest and the darkest floor, each BEFORE and AFTER; above at 100%, below the blade alone at 300%, every px
laid 3 by 3, none smoothed.

The measure, read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a sheet sets side by side differ, each from each, at 100% and at 300% (differ.py): no sheet
    where two are one;
  - each still with the blade differs from the same state of its own tree without the blade's row;
  - the stills WITHOUT the blade are the same px in both trees (nothing but the blade moved): no sheet else;
  - the px that differ between before and after lie within the cell at 300%;
  - under a cell at 300% (the tool's figure, STATED): the px the blade changes at all against the same state
    without it.
Reads PIL and numpy.
"""
import argparse
import importlib.util
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from differ import refuse_equal  # noqa: E402

_spec = importlib.util.spec_from_file_location("edge_sheet", os.path.join(HERE, "blade-edge-sheet.py"))
edge = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(edge)
PAPER, INK, DIM, MOST_BYTES = edge.PAPER, edge.INK, edge.DIM, edge.MOST_BYTES
fonts, head_of, stack, cut, changed = edge.fonts, edge.head_of, edge.stack, edge.cut, edge.changed
WINDOW_WORDS, ZOOM_WORDS, ZOOM_NAMES, FLOORS, FLOOR_WORDS, WAYS, WAY_WORDS = edge.WINDOW_WORDS, edge.ZOOM_WORDS, edge.ZOOM_NAMES, edge.FLOORS, edge.FLOOR_WORDS, edge.WAYS, edge.WAY_WORDS
NEAR_L, TIMES, SEEN_L, GAP, CAP, FOOT, SIDE = edge.NEAR_L, edge.TIMES, edge.SEEN_L, edge.GAP, edge.CAP, edge.FOOT, edge.SIDE

WHO = "blade pair sheet"
WHENS = ["before", "after"]
WHEN_WORDS = {"before": "BEFORE (T50)", "after": "AFTER: soft edge, 4 tones"}


def sheet(sts, window, zoom, trees, out):
    small, mid, bold, big = fonts()
    cols = [(fl, when) for fl in FLOORS for when in WHENS]
    seen, near, said = [], [], []
    named_seen, named_near = [], []
    f0 = sts["before"].fact(window, zoom, FLOORS[0], "alone", WAYS[0], 1)
    s_seen, s_near = int(round(SEEN_L * f0["pxPerL"])), int(round(NEAR_L * f0["pxPerL"]))
    for way in WAYS:
        a, b = [], []
        for fl in FLOORS:
            key = (window, zoom, fl, "alone", way)
            offs = {when: sts[when].px(*key, 0) for when in WHENS}
            if not np.array_equal(offs["before"], offs["after"]):
                raise SystemExit(f"{WHO}: REFUSED: {key}: the stills without the blade are not the same px in the two trees: more than the blade moved")
            off = offs["before"]
            pics = {when: sts[when].px(*key, 1) for when in WHENS}
            any_px = np.zeros(off.shape[:2], bool)
            for when, c in pics.items():
                ch = np.any(c != off, axis=-1)
                if not ch.any():
                    raise SystemExit(f"{WHO}: REFUSED: {key} {when}: no px of a blade in this picture")
                any_px |= ch
            ys, xs = np.nonzero(any_px)
            cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
            if max(xs.max() - xs.min(), ys.max() - ys.min()) + 1 > s_near:
                raise SystemExit(f"{WHO}: REFUSED: {key}: the px that differ span more than the cell at {TIMES * 100}%: not the blade alone")
            for when in WHENS:
                c1, c3 = cut(pics[when], cx, cy, s_seen), cut(pics[when], cx, cy, s_near)
                n = changed(c3, cut(off, cx, cy, s_near))
                a.append(c1)
                b.append((c3, n))
                named_seen.append((f"100% {fl} {way} {when}", c1))
                named_near.append((f"{TIMES * 100}% {fl} {way} {when}", c3))
                said.append(f"{window} {zoom} {fl} {way} {when}: {n} px changed")
        seen.append(a)
        near.append(b)
    proof = refuse_equal(named_seen, WHO) + refuse_equal(named_near, WHO)
    cw = s_near * TIMES
    w = SIDE + len(cols) * (cw + GAP)
    title = f"DUSK KNIGHT  ·  THE FACING BLADE BEFORE AND AFTER ITS SOFT EDGE, BOTH BUILT  ·  {WINDOW_WORDS[window]} {f0['width']}x{f0['height']}, {ZOOM_WORDS[zoom]}, {f0['pxPerL']:.1f} px a L"
    head = head_of(w, title, [
        f"BEFORE: {trees['before'].rstrip('. ')}. AFTER: {trees['after'].rstrip('. ')}.",
        "HAND-SET: the state, by the marks' dev page (his place, his way as the rules tell it, the view); no body and no mark about him. BUILT, both: the scene's own listing, the blade by the game's painter (src/world/marks/facing.ts) as each tree registers it; no px is laid by hand. AFTER: each of the blade's two leaves is 4 leaves of the same shape, their sides one after another across ONE px, to the same whole strength; no value of the data moved.",
    ], small, mid, bold, big)
    parts = [head]
    for label, grid, side, times in ((f"AT 100%: {SEEN_L:.2f} L a side about the blade, as the player sees it", seen, s_seen, 1), (f"AT {TIMES * 100}%: {NEAR_L} L a side about the blade, every px laid {TIMES} by {TIMES}, none smoothed", near, s_near, TIMES)):
        foot = FOOT if times > 1 else 0
        body = Image.new("RGB", (w, 22 + CAP + len(WAYS) * (side * times + foot + GAP)), PAPER)
        d = ImageDraw.Draw(body)
        d.text((6, 2), label, font=bold, fill=INK)
        step = side * times + GAP
        for k, (fl, when) in enumerate(cols):
            d.text((SIDE + k * step + 4, 24), FLOOR_WORDS[fl], font=small, fill=DIM)
            d.text((SIDE + k * step + 4, 40), WHEN_WORDS[when], font=bold, fill=INK)
        y = 22 + CAP
        for r, line in enumerate(grid):
            for i, t in enumerate(WAY_WORDS[WAYS[r]]):
                d.text((6, y + 6 + i * 17), t, font=bold if i == 0 or WAYS[r] != "halt" else small, fill=INK)
            for k, cell in enumerate(line):
                c = cell if times == 1 else cell[0]
                if times > 1:
                    c = np.repeat(np.repeat(c, times, axis=0), times, axis=1)
                    d.text((SIDE + k * step + 4, y + side * times + 2), f"{cell[1]} px changed", font=small, fill=DIM)
                body.paste(Image.fromarray(c), (SIDE + k * step, y))
            y += side * times + foot + GAP
        parts.append(body)
    parts.append(head_of(w, "", [
        f"MEASURED on these stills: the {len(named_seen)} cells at 100% differ, each from each, and so do the {len(named_near)} at {TIMES * 100}% ({len(proof)} pairs, differ.py); each differs from the same state of its own tree without the blade's row; the stills without the blade are the same px in the two trees (nothing but the blade moved); the px that differ lie within the cell at {TIMES * 100}%.",
        "Under a cell (the tool's figure, STATED): the px the blade changes at all against the same state without it (the soft edge's outermost leaf stands a part of a px outside the true side: a few px more, faintly).",
    ], small, mid, bold, mid))
    done = stack(parts)
    path = os.path.join(out, f"Dusk Knight - the facing blade before and after its soft edge, both built, {WINDOW_WORDS[window].replace('the ', '')} {ZOOM_NAMES[zoom]} - {done.width}x{done.height}.png")
    done.save(path, optimize=True)
    n = os.path.getsize(path)
    if n >= MOST_BYTES:
        os.remove(path)
        raise SystemExit(f"{WHO}: REFUSED: {window} {zoom}: {n} bytes: not a clear margin under 3 MB")
    print(f"{WHO}: {path}: {done.width}x{done.height}, {n} bytes; {len(proof)} pairs differ")
    return said


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--before", required=True)
    ap.add_argument("--after", required=True)
    ap.add_argument("--before-tree", required=True)
    ap.add_argument("--after-tree", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--windows", default="wide,phoneUpright")
    ap.add_argument("--zoom", default="075")
    a = ap.parse_args()
    edge.WHO = WHO
    sts = {"before": edge.Stills(a.before), "after": edge.Stills(a.after)}
    os.makedirs(a.out, exist_ok=True)
    lines = []
    for window in a.windows.split(","):
        lines += sheet(sts, window, a.zoom, {"before": a.before_tree, "after": a.after_tree}, a.out)
    for line in lines:
        print(f"{WHO}: {line}")


if __name__ == "__main__":
    main()
