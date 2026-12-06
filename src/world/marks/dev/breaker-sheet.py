"""THE SIEGE-BREAKER OGRE'S CHARGE LANE, its sheets (Q6's proof; the lead's row of Dec 5, 2026, 8:05 PM MT: "The
plan (game-plan/ENEMIES-bosses.md l.260) asks the lighter fill sweeping from his feet to the far end in 1.1 s
WITH two chevrons running along it; today it is way Bs band alone ... Show the band as built beside the band
with two chevrons at its front, at four moments of the tell (a quarter, a half, three quarters, the last
step), the computer and the upright phone at 100 percent, on the palest and the darkest floor of land 1, with
the Ogre standing in it"). NOTHING IS WIRED: the band is the game's as built; the two chevrons are laid by the
page by hand over it (dev/breaker-hand.ts), by a child of the marks no painter calls (../chevrons.ts,
bandChevrons).

    python3 src/world/marks/dev/breaker-sheet.py --dir <stills> --main <sha8> --out <folder>

`<stills>`: breaker-still.mjs's files and FACTS.json. Into `<folder>`, each a clear margin under 3 MB, for each
window and floor two sheets (a whole lane at 100% is heavy): the quarter and the half; three quarters and the
last step; in each, the band as built on the left and the band with the two chevrons on the right, the Ogre
in it. Every cell is a part of the drawn window, cut once more about the lane and the Ogre.

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a sheet sets side by side differ, each from each (differ.py, `refuse_equal`);
  - the chevrons: the px that differ between the two stills of a moment; they lie inside the drawn mark; `from`
    and `to`, how far from the lane's first end the hindmost and the foremost of them lie along it, in L;
  - the head: where along the lane's middle the band as built is darkest against the bare floor (the head's
    dark line), in L from the first end; `behind`: the chevrons' foremost px to that line;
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
fonts, head_of, stack = aid.fonts, aid.head_of, aid.stack

WHO = "breaker sheet"
WINDOW_WORDS = {"wide": "the computer", "phoneUpright": "the upright phone"}
FLOOR_WORDS = {"pale": "the palest floor of land 1", "dark": "the darkest floor of land 1"}
MOMENTS = [(25, "A QUARTER"), (50, "A HALF"), (75, "THREE QUARTERS"), (100, "THE LAST STEP")]
PAIRS = [((25, 50), "a quarter and a half"), ((75, 100), "three quarters and the last step")]
# The cut about the lane and the Ogre, in L: beside the lane; about his feet left, right, up, down.
BESIDE = 1.1
OGRE = (1.0, 1.0, 2.0, 0.6)
GAP, CAP, FOOT = 4, 22, 54
# The head's dark line is called found where the band as built is this much darker there than the lane's middle
# value (the three channels' sum against the bare floor).
LINE_DEPTH = 90


class Stills:
    def __init__(self, folder):
        self.folder = folder
        self.facts = json.load(open(os.path.join(folder, "FACTS.json")))
        self.by = {(f["window"], f["floor"], f["shot"]): f for f in self.facts["stills"] if "wholeOf" not in f}

    def fact(self, *key):
        if key not in self.by:
            raise SystemExit(f"{WHO}: no still {key} in {self.folder}")
        return self.by[key]

    def px(self, *key):
        return np.array(Image.open(os.path.join(self.folder, os.path.basename(self.fact(*key)["file"]))).convert("RGB"))


def box_of(f, bodies):
    """The cut of a still about the lane (and the Ogre): x0, y0, x1, y1 in the still."""
    px = f["pxPerL"]
    ux, uy = np.cos(f["way"]), np.sin(f["way"])
    half = f["halfL"] * px
    xs, ys = [], []
    for end in (f["from"], f["far"]):
        for s in (-1, 1):
            xs.append(end["x"] - uy * s * half)
            ys.append(end["y"] + ux * s * half)
    x0, x1, y0, y1 = min(xs) - BESIDE * px, max(xs) + BESIDE * px, min(ys) - BESIDE * px, max(ys) + BESIDE * px
    if bodies:
        x0, x1 = min(x0, f["feet"]["x"] - OGRE[0] * px), max(x1, f["feet"]["x"] + OGRE[1] * px)
        y0, y1 = min(y0, f["feet"]["y"] - OGRE[2] * px), max(y1, f["feet"]["y"] + OGRE[3] * px)
    return max(0, int(round(x0))), max(0, int(round(y0))), min(f["part"]["w"], int(round(x1))), min(f["part"]["h"], int(round(y1)))


def lane_of(f, shape):
    """Each px's place along the lane from its first end and aside of its middle line, in L."""
    ys, xs = np.mgrid[0:shape[0], 0:shape[1]]
    ux, uy = np.cos(f["way"]), np.sin(f["way"])
    dx, dy = xs - f["from"]["x"], ys - f["from"]["y"]
    return (dx * ux + dy * uy) / f["pxPerL"], (-dx * uy + dy * ux) / f["pxPerL"]


def measure(st, window, floor, pc):
    nn = f"{pc:02d}"
    f = st.fact(window, floor, f"m-two-{nn}")
    two, built, bare = st.px(window, floor, f"m-two-{nn}"), st.px(window, floor, f"m-built-{nn}"), st.px(window, floor, "floor")
    along, aside = lane_of(f, two.shape)
    chev = np.abs(two.astype(int) - built.astype(int)).max(axis=-1) > 0
    if not chev.any():
        raise SystemExit(f"{WHO}: REFUSED: {window} {floor} {nn}: the two stills of the moment are one picture: no chevron was drawn")
    long_l = f["longPx"] / f["pxPerL"]
    # Inside the DRAWN mark (it reaches past the rules' lane by the rider's radius on every side): the px the
    # band as built changes against the bare floor bound the chevrons along the lane and aside of it.
    mark = np.abs(built.astype(int) - bare.astype(int)).max(axis=-1) > TO_THE_EYE
    lo, hi, wide = along[mark].min(), along[mark].max(), np.abs(aside[mark]).max()
    if along[chev].min() < lo or along[chev].max() > hi or np.abs(aside[chev]).max() > wide:
        raise SystemExit(f"{WHO}: REFUSED: {window} {floor} {nn}: the chevrons' px lie outside the drawn mark: along {along[chev].min():.3f} to {along[chev].max():.3f} of {lo:.3f} to {hi:.3f} L, aside {np.abs(aside[chev]).max():.3f} of {wide:.3f} L")
    # The head's dark line: along the lane's middle half, the place where the band as built is darkest against the bare floor.
    mid = (np.abs(aside) <= f["halfL"] / 2) & (along >= 0) & (along <= long_l)
    lum = built.astype(int).sum(axis=-1) - bare.astype(int).sum(axis=-1)
    bins = np.round(along[mid] * f["pxPerL"]).astype(int)
    sums = np.bincount(bins, weights=lum[mid])
    counts = np.maximum(1, np.bincount(bins))
    prof = (sums / counts)[: int(long_l * f["pxPerL"]) + 1]
    depth = float(np.median(prof) - prof.min())
    head = int(np.argmin(prof)) / f["pxPerL"] if depth >= LINE_DEPTH else None
    return {"lo": float(lo), "hi": float(hi), "laid": f["laid"], "px": int(chev.sum()), "from": float(along[chev].min()), "to": float(along[chev].max()), "head": head, "depth": depth, "long": long_l, "tell": f["tellTicks"], "hz": f["hz"]}


def wrap(text, font, width):
    lines, line = [], ""
    for w_ in text.split(" "):
        if line and font.getlength(line + " " + w_) > width:
            lines.append(line)
            line = w_
        else:
            line = (line + " " + w_).strip()
    return lines + [line]


def sheet(st, window, floor, pair, pair_word, main, out):
    small, mid, bold, big = fonts()
    named, grid, said = [], [], []
    for pc in pair:
        nn = f"{pc:02d}"
        line = []
        for shot, word in ((f"built-{nn}", "AS BUILT"), (f"two-{nn}", "WITH TWO CHEVRONS, by hand")):
            f = st.fact(window, floor, shot)
            x0, y0, x1, y1 = box_of(f, True)
            c = st.px(window, floor, shot)[y0:y1, x0:x1]
            named.append((f"{floor}-{shot}", c))
            line.append((c, word))
        grid.append((pc, line, measure(st, window, floor, pc)))
    proof = refuse_equal(named, WHO)
    ch, cw = grid[0][1][0][0].shape[:2]
    w = 2 * (cw + GAP)
    f0 = st.fact(window, floor, f"two-{pair[0]:02d}")
    m0 = grid[0][2]
    title = f"DUSK KNIGHT  ·  THE SIEGE-BREAKER OGRE'S CHARGE LANE, {pair_word} of its tell  ·  the band as built beside the band with two chevrons  ·  {WINDOW_WORDS[window]} {f0['width']}x{f0['height']} at 100%, {FLOOR_WORDS[floor]}"
    notes = [
        f"NOTHING WIRED, HAND-SET: the marks' dev page on main {main}; the lane, the Ogre and the rider are laid into its state by hand, no rules run. The lane as the fight lays it ({m0['long']:.1f} L long, as wide as his body, its tell {m0['tell']} ticks of {m0['hz']} a second), the Ogre at its first end in his charge's tell, his picture main {main}'s. Left: the game's painter as built. Right: the same tick with two filled chevrons laid by hand tight behind the head's line, by the marks' child bandChevrons, which no painter calls; laid over the whole picture, so a body or a wall in the lane would not cover them here.",
    ]
    head = head_of(w, title, notes, small, mid, bold, big)
    body = Image.new("RGB", (w, len(grid) * (ch + CAP + FOOT + GAP)), PAPER)
    d = ImageDraw.Draw(body)
    for r, (pc, line, m) in enumerate(grid):
        y = r * (ch + CAP + FOOT + GAP)
        for k, (c, word) in enumerate(line):
            x = k * (cw + GAP)
            d.text((x + 6, y + 3), f"{dict(MOMENTS)[pc]}  ·  {word}", font=bold, fill=INK)
            body.paste(Image.fromarray(c), (x, y + CAP))
        ahead = f"the head's dark line at {m['head']:.2f} L, {m['head'] - m['to']:.2f} L ahead of their point" if m["head"] is not None else "no head's line is found in the band as built: its fill has reached the far end"
        word = f"{m['laid']} chevrons laid, {m['px']} px; they reach from {m['from']:.2f} to {m['to']:.2f} L from the lane's first end (the drawn mark reaches from {m['lo']:.2f} to {m['hi']:.2f} L, the rules' lane to {m['long']:.2f} L)"
        word = f"{dict(MOMENTS)[pc]}, right: {word}; {ahead}"
        for k, line_ in enumerate(wrap(word, small, w - 12)[:3]):
            d.text((6, y + CAP + ch + 3 + 16 * k), line_, font=small, fill=DIM)
        said.append(f"{window} {floor} {pc}: {word}")
    foot = head_of(w, "", [f"MEASURED on these stills: the {len(named)} cells differ, each from each ({len(proof)} pairs, differ.py); the px that differ between a moment's two stills lie inside the drawn mark. The figures under a row are the tool's (STATED)."], small, mid, bold, mid)
    done = stack([head, body, foot])
    path = os.path.join(out, f"Dusk Knight - the Breaker's charge lane as built and with two chevrons by hand, {WINDOW_WORDS[window].replace('the ', '')}, {floor} floor, {pair_word}, on main {main} - {done.width}x{done.height}.png")
    done.save(path, optimize=True)
    n = os.path.getsize(path)
    if n >= MOST_BYTES:
        os.remove(path)
        raise SystemExit(f"{WHO}: REFUSED: {path} would be {n} bytes, not a clear margin under 3 MB")
    print(f"{WHO}: {path}: {done.width}x{done.height}, {n} bytes; {len(proof)} pairs differ")
    return said


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--main", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    st = Stills(a.dir)
    os.makedirs(a.out, exist_ok=True)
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
    lines = []
    for window in sorted({f["window"] for f in st.facts["stills"]}):
        for floor in ("pale", "dark"):
            for pair, word in PAIRS:
                lines += sheet(st, window, floor, pair, word, a.main, a.out)
    for line in lines:
        print(f"{WHO}: {line}")


if __name__ == "__main__":
    main()
