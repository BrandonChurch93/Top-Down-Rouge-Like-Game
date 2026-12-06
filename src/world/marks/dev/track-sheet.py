"""THE BOLT'S TRACK, its sheets (Q6's proof; the lead's word of Dec 5, 2026, 1:19 PM MT: "the Bolts track red
first, a sheet to me first"; game-plan/GAME-PLAN-settings.md l.150 to l.159, "The Bolt's track"). NOTHING IS
WIRED: the track is the painter's child behind its lever (../track.ts; ../numbers.ts, TRACK.inGame false), and
the page hands each Bolt line its name by hand (dev/chevron-hand.ts, the look `track`). HAND-SET: the state (an
elite Skirmisher's Fan Shot of land 1, its maker, the rider) and the kind `boltLine` on each line, which the
Skirmisher's hand does not print today (dev/lane-lay.ts).

    python3 src/world/marks/dev/track-sheet.py --dir <stills> --main <sha8> --out <folder>

`<stills>`: track-still.mjs's files and FACTS.json. Into `<folder>`, each a clear margin under 3 MB: for each
window and floor two sheets (a whole fan at 100% is heavy): the first picture and a quarter; a half and the
last step; in each, the lines as built (way B's band) on the left and the same lines wearing the track on the
right, their maker standing on their root. And for each window one sheet of the fan's root at 300 percent, at
the half of the tell, with its maker and without him, on both floors: where the three lines lie on one
another (the plan's tie, l.159, `bolt_tie_paint = grouped`, IS NOT BUILT: each line is painted whole).

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a sheet sets side by side differ, each from each (differ.py, `refuse_equal`);
  - the lit stretch: the bright colour is read from the last step's still (the middle of the centre line's
    axis, far from the root); a px is lit where it stands within TO_THE_EYE levels of it; `tip`, how far from
    the root the farthest lit step lies on the axis of the line painted last, in L;
  - the tie: of the other two lines' axes up to that reach, how much is not at the lit colour: a line painted
    later (its wash, its edge, its surround or its faint stretch) lies across it.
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

WHO = "track sheet"
WINDOW_WORDS = {"wide": "the computer", "phoneUpright": "the upright phone"}
FLOOR_WORDS = {"pale": "the palest floor of land 1", "dark": "the darkest floor of land 1"}
MOMENTS = [(0, "THE FIRST PICTURE"), (25, "A QUARTER"), (50, "A HALF"), (100, "THE LAST STEP")]
PAIRS = [((0, 25), "the first picture and a quarter"), ((50, 100), "a half and the last step")]
# The cut about the fan and its maker, in L: beside every end of a line; about the maker's feet left, right, up, down.
BESIDE = 0.75
MAKER = (0.9, 0.9, 1.5, 0.75)
GAP, CAP, FOOT = 4, 22, 54
# The root at 300 percent: a square this many L a side, its middle this far from the root along the centre line.
ROOT_SIDE, ROOT_ALONG, ROOT_TIMES, ROOT_AT = 2.4, 0.85, 3, 50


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


def box_of(f):
    """The cut of a still about the fan and its maker: x0, y0, x1, y1 in the still."""
    px = f["pxPerL"]
    xs = [f["from"]["x"]] + [e["x"] for e in f["ends"]]
    ys = [f["from"]["y"]] + [e["y"] for e in f["ends"]]
    x0, x1 = min(min(xs) - BESIDE * px, f["from"]["x"] - MAKER[0] * px), max(max(xs) + BESIDE * px, f["from"]["x"] + MAKER[1] * px)
    y0, y1 = min(min(ys) - BESIDE * px, f["from"]["y"] - MAKER[2] * px), max(max(ys) + BESIDE * px, f["from"]["y"] + MAKER[3] * px)
    return max(0, int(round(x0))), max(0, int(round(y0))), min(f["part"]["w"], int(round(x1))), min(f["part"]["h"], int(round(y1)))


def line_of(f, k, shape):
    """Each px's place along the line `k` from the root and aside of its axis, in L; and the line's length in L."""
    ys, xs = np.mgrid[0:shape[0], 0:shape[1]]
    ex, ey = f["ends"][k]["x"] - f["from"]["x"], f["ends"][k]["y"] - f["from"]["y"]
    long = float(np.hypot(ex, ey))
    ux, uy = ex / long, ey / long
    dx, dy = xs - f["from"]["x"], ys - f["from"]["y"]
    return (dx * ux + dy * uy) / f["pxPerL"], (-dx * uy + dy * ux) / f["pxPerL"], long / f["pxPerL"]


def bright_of(st, window, floor):
    """The lit colour, read from the last step's still: the middle value on the centre line's axis, between 0.6 and 0.9 of its length."""
    f = st.fact(window, floor, "m-track-100")
    im = st.px(window, floor, "m-track-100")
    along, aside, long = line_of(f, 0, im.shape)
    on = (np.abs(aside) <= f["halfL"] * 0.3) & (along >= long * 0.6) & (along <= long * 0.9)
    if not on.any():
        raise SystemExit(f"{WHO}: {window} {floor}: the centre line's axis is not in the last step's still")
    return np.median(im[on].astype(int), axis=0)


def measure(st, window, floor, pc, bright):
    nn = f"{pc:02d}"
    f = st.fact(window, floor, f"m-track-{nn}")
    im = st.px(window, floor, f"m-track-{nn}").astype(int)
    built = st.px(window, floor, f"m-built-{nn}").astype(int)
    if not (np.abs(im - built).max(axis=-1) > 0).any():
        raise SystemExit(f"{WHO}: REFUSED: {window} {floor} {nn}: the two stills of the moment are one picture: no track was drawn")
    lit = np.abs(im - bright).max(axis=-1) <= TO_THE_EYE
    # The lit stretch is read on the line painted last (the third: nothing of another line lies on it): the
    # steps along its axis (a px each) whose whole cross strip is lit; `tip`, the farthest such step. Then, of
    # each line's axis from the root to that reach, how much is not at the lit colour, in L (another line's
    # wash, edge, surround or faint stretch lies across it).
    shares = []
    for k in range(3):
        along, aside, long = line_of(f, k, im.shape)
        axis = (np.abs(aside) <= f["halfL"] * 0.3) & (along >= 0) & (along <= long + f["halfL"])
        step = np.round(along[axis] * f["pxPerL"]).astype(int)
        shares.append(np.bincount(step, weights=lit[axis].astype(float)) / np.maximum(1, np.bincount(step)))
    on = np.nonzero(shares[2] >= 0.9)[0]
    tip = None if len(on) == 0 else float(on.max()) / f["pxPerL"]
    gaps = [0.0 if tip is None else float((sh[: on.max() + 1] < 0.9).sum()) / f["pxPerL"] for sh in shares]
    return {"tip": tip, "gaps": gaps, "long": long, "tell": f["tellTicks"], "hz": f["hz"], "half": f["halfL"], "handed": f["handed"]}


def wrap(text, font, width):
    lines, line = [], ""
    for w_ in text.split(" "):
        if line and font.getlength(line + " " + w_) > width:
            lines.append(line)
            line = w_
        else:
            line = (line + " " + w_).strip()
    return lines + [line]


def save(done, path, pairs):
    done.save(path, optimize=True)
    n = os.path.getsize(path)
    if n >= MOST_BYTES:
        os.remove(path)
        raise SystemExit(f"{WHO}: REFUSED: {path} would be {n} bytes, not a clear margin under 3 MB")
    print(f"{WHO}: {path}: {done.width}x{done.height}, {n} bytes; {pairs} pairs differ")


def hand_set(main, m):
    return (f"NOTHING WIRED, HAND-SET: the marks' dev page on main {main}; the fan, its maker (an elite Brigand Crossbowman) and the rider are laid into its state by hand, no rules run. "
            f"The lines as the Skirmisher's hand lays them (three, 18 degrees apart, each {m['long']:.2f} L long and {m['half'] * 2:.2f} L wide, the tell {m['tell']} ticks at {m['hz']} a second), "
            "BUT each printing the kind of a Bolt line, which that hand does not print today: in the game of this main the scene tells the painter no kind of these lines. "
            "Left: the game's painter on that state (way B's band, as every lane). Right: the same lines handed to the game's painter with the track's name by hand (the painter's child behind its lever, off in the game).")


def sheet(st, window, floor, pair, pair_word, main, out):
    small, mid, bold, big = fonts()
    bright = bright_of(st, window, floor)
    named, grid, said = [], [], []
    for pc in pair:
        nn = f"{pc:02d}"
        line = []
        for shot, word in ((f"built-{nn}", "AS BUILT"), (f"track-{nn}", "THE TRACK, by hand")):
            f = st.fact(window, floor, shot)
            x0, y0, x1, y1 = box_of(f)
            c = st.px(window, floor, shot)[y0:y1, x0:x1]
            named.append((f"{floor}-{shot}", c))
            line.append((c, word))
        grid.append((pc, line, measure(st, window, floor, pc, bright)))
    proof = refuse_equal(named, WHO)
    ch, cw = grid[0][1][0][0].shape[:2]
    w = 2 * (cw + GAP)
    f0 = st.fact(window, floor, f"track-{pair[0]:02d}")
    title = f"DUSK KNIGHT  ·  THE BOLT'S TRACK on an elite Skirmisher's Fan Shot, {pair_word} of its tell  ·  the lines as built beside the lines wearing the track  ·  {WINDOW_WORDS[window]} {f0['width']}x{f0['height']} at 100%, {FLOOR_WORDS[floor]}"
    head = head_of(w, title, [hand_set(main, grid[0][2])], small, mid, bold, big)
    body = Image.new("RGB", (w, len(grid) * (ch + CAP + FOOT + GAP)), PAPER)
    d = ImageDraw.Draw(body)
    for r, (pc, line, m) in enumerate(grid):
        y = r * (ch + CAP + FOOT + GAP)
        for k, (c, word) in enumerate(line):
            x = k * (cw + GAP)
            d.text((x + 6, y + 3), f"{dict(MOMENTS)[pc]}  ·  {word}", font=bold, fill=INK)
            body.paste(Image.fromarray(c), (x, y + CAP))
        if m["tip"] is None:
            lit_word = "no lit stretch is found on the axis of the line painted last"
        else:
            lit_word = f"the line painted last (to the centre's right hand) is lit to {m['tip']:.2f} L from the root, unbroken; of the same reach {m['gaps'][0]:.2f} L of the centre line's axis and {m['gaps'][1]:.2f} L of the left-hand line's are not at the lit colour (a line painted later lies across them: the tie is not built)"
        word = f"{dict(MOMENTS)[pc]}, right, with no body: {m['handed']} lines handed the track's name, each {m['long']:.2f} L long; {lit_word}"
        for k, line_ in enumerate(wrap(word, small, w - 12)[:3]):
            d.text((6, y + CAP + ch + 3 + 16 * k), line_, font=small, fill=DIM)
        said.append(f"{window} {floor} {pc}: {word}")
    foot = head_of(w, "", [f"MEASURED on these stills: the {len(named)} cells differ, each from each ({len(proof)} pairs, differ.py); a moment's two stills with no body differ too. The figures under a row are the tool's (STATED until a test holds them): a px is called lit where it stands within {TO_THE_EYE} levels of the lit colour, read from the last step's still."], small, mid, bold, big)
    done = stack([head, body, foot])
    path = os.path.join(out, f"Dusk Knight - the Bolt's track by hand beside the Bolt lines as built, {WINDOW_WORDS[window].replace('the ', '')}, {floor} floor, {pair_word}, on main {main} - {done.width}x{done.height}.png")
    save(done, path, len(proof))
    return said


def root_sheet(st, window, main, out):
    small, mid, bold, big = fonts()
    nn = f"{ROOT_AT:02d}"
    named, rows = [], []
    for pre, row_word in (("", "WITH ITS MAKER, as a player meets it"), ("m-", "WITH NO BODY, for the reading")):
        line = []
        for floor in ("pale", "dark"):
            for shot, word in ((f"{pre}built-{nn}", "AS BUILT"), (f"{pre}track-{nn}", "WEARING THE TRACK")):
                f = st.fact(window, floor, shot)
                px = f["pxPerL"]
                ex, ey = f["ends"][0]["x"] - f["from"]["x"], f["ends"][0]["y"] - f["from"]["y"]
                long = float(np.hypot(ex, ey))
                cx, cy = f["from"]["x"] + ex / long * ROOT_ALONG * px, f["from"]["y"] + ey / long * ROOT_ALONG * px
                side = int(round(ROOT_SIDE * px))
                x0, y0 = int(round(cx - side / 2)), int(round(cy - side / 2))
                if x0 < 0 or y0 < 0 or x0 + side > f["part"]["w"] or y0 + side > f["part"]["h"]:
                    raise SystemExit(f"{WHO}: {window} {floor} {shot}: the root's square is not in the still")
                c = st.px(window, floor, shot)[y0:y0 + side, x0:x0 + side]
                named.append((f"{floor}-{shot}", c))
                line.append((np.repeat(np.repeat(c, ROOT_TIMES, axis=0), ROOT_TIMES, axis=1), f"{floor.upper()} FLOOR  ·  {word}"))
        rows.append((row_word, line))
    proof = refuse_equal(named, WHO)
    cs = rows[0][1][0][0].shape[0]
    w = 4 * (cs + GAP)
    f0 = st.fact(window, "pale", f"track-{nn}")
    bright = bright_of(st, window, "pale")
    m = measure(st, window, "pale", ROOT_AT, bright)
    title = f"DUSK KNIGHT  ·  THE BOLT'S TRACK, the root of the fan at {ROOT_TIMES * 100}%, a half of the tell  ·  where the three lines lie on one another  ·  {WINDOW_WORDS[window]} {f0['width']}x{f0['height']}"
    notes = [hand_set(main, m), f"Each cell is {ROOT_SIDE:.1f} L a side of the drawn window, every px laid {ROOT_TIMES} by {ROOT_TIMES}, none smoothed. THE TIE IS NOT BUILT (game-plan/GAME-PLAN-settings.md l.159, `bolt_tie_paint = grouped`: tracks whose shots leave on one frame are painted as one group, the surround round the union of their lit stretches): each line is painted whole, one after the other, so a later line's wash, edges, surround and faint stretch lie across an earlier line's lit stretch (the centre line is painted first, the line to its right hand last)."]
    head = head_of(w, title, notes, small, mid, bold, big)
    body = Image.new("RGB", (w, len(rows) * (cs + CAP + GAP)), PAPER)
    d = ImageDraw.Draw(body)
    for r, (row_word, line) in enumerate(rows):
        y = r * (cs + CAP + GAP)
        for k, (c, word) in enumerate(line):
            x = k * (cs + GAP)
            d.text((x + 6, y + 3), f"{word}  ·  {row_word.split(',')[0]}", font=bold, fill=INK)
            body.paste(Image.fromarray(c), (x, y + CAP))
    foot = head_of(w, "", [f"MEASURED on these stills: the {len(named)} cells differ, each from each ({len(proof)} pairs, differ.py)."], small, mid, bold, big)
    done = stack([head, body, foot])
    path = os.path.join(out, f"Dusk Knight - the Bolt's track by hand, the root of the fan at {ROOT_TIMES * 100} percent, {WINDOW_WORDS[window].replace('the ', '')}, on main {main} - {done.width}x{done.height}.png")
    save(done, path, len(proof))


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
        root_sheet(st, window, a.main, a.out)
    for line in lines:
        print(f"{WHO}: {line}")


if __name__ == "__main__":
    main()
