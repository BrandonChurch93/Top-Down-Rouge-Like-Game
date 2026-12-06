"""THE KNIGHT'S OWN BAR UNDER HIS MOUNT, its sheets (Q6's proof; the lead's row of Dec 5, 2026, 4:23 PM MT:
"THE SHEET: the bar as the enemy mark beside your one or two looks, at 100, 50 and 10 of health, over a wolf
and beside an ELITES own mark in the same cell, wide and upright phone at 100 and 300 percent, palest and
darkest floor; say whether its red equals the HUDs health red (measure it)"; and his rows of 6:24 PM MT: "(a)
the bars plain-ended look, which parts bar and blade at 20 and 155 degrees ...; (b) riding straight up it
stands over his plume: say on the bar sheet whether a shorter reach there (the far end at his plumes top, not
past it) still shows 86 percent or more"). NOTHING OF THE GAME IS WIRED: every picture is the marks' dev page
of a pack (dev/pack.html, the lay `aid`), the bar's look, the wolf, the elite and the blade laid by hand.

    python3 src/world/marks/dev/bar-sheet.py --dir <stills> --past <stills> --main <sha8> --out <folder> [--hud <game still>]

`<stills>`: bar-still.mjs's files and FACTS.json, made with `--far` at the top of his plume. `--past`: its set
`up` made once more with `--far` one blade's length past it (the blade's near end at the plume's top).
`--hud`: a still of the built game with the HUD's health bar in it, for the red's measure.
Into `<folder>`, each a clear margin under 3 MB:
  bars   for each window and floor: at 100, 50 and 10 of health, the bar as an enemy's mark (today's), the
         look of its own as long as the scene lays it, and the same as long (and, on the computer, as high) as
         the plan's HUD layout draws it; and the painter's pick, by hand: the scene's length, as high against
         the world as the computer's layout; each cell at 100% and, beside it, the bars at 300%
  blade  row (a): the four bars beside the facing blade at 20 and 155 degrees, both floors, at 100% and 300%
  up     row (b): riding straight up: no blade, the blade clear of his picture, its far end at his plume's
         top, its near end at his plume's top; standing and at the gallop; both windows, at 100% and 300%
and the measures as words on the console (the painter's report quotes them).

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a sheet sets side by side differ, each from each (differ.py, `refuse_equal`): the tool writes
    no sheet where two are one;
  - the bar's box: the px that differ from the same still with no bar; its red: the px of the HUD's two reds
    in that box (a level off is not counted), how many columns hold one and how many rows;
  - the gap: from every px of the bar to every px the blade changes to the eye, the least distance;
  - `seen`: of the px the blade changes to the eye on the ground alone (his picture not drawn), the share it
    still changes with his picture and his bar drawn; his plume's top: the top of what his picture changes.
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
PAPER, INK, DIM, TO_THE_EYE = aid.PAPER, aid.INK, aid.DIM, aid.TO_THE_EYE
fonts, wrap, head_of, stack = aid.fonts, aid.wrap, aid.head_of, aid.stack

WHO = "bar sheet"
WINDOW_WORDS = {"wide": "wide", "phoneUpright": "upright phone"}
FLOOR_WORDS = {"pale": "THE PALEST FLOOR OF LAND 1", "dark": "THE DARKEST FLOOR OF LAND 1"}
BARS = ["enemy", "mount", "layout", "pick"]
SHARES = ["100", "50", "10"]
REDS = ((0xE0, 0x0C, 0x08), (0xB0, 0x08, 0x06))
ZOOM = 3
# The cuts at 300%, in L about his feet: left, right, up, down. The sheet's own, no number of the game.
CUT_BARS = (0.65, 1.65, 0.6, 0.72)
CUT_BLADE = (1.15, 1.15, -0.02, 0.5)
CUT_UP = (0.5, 0.5, 2.2, -0.9)


def save(sheet, out):
    path = out.replace("@W@", str(sheet.width)).replace("@H@", str(sheet.height))
    sheet.save(path, optimize=True)
    n = os.path.getsize(path)
    if n >= aid.MOST_BYTES:
        os.remove(path)
        raise SystemExit(f"{WHO}: REFUSED: {path} would be {n} bytes, not a clear margin under 3 MB")
    print(f"{WHO}: {path}: {sheet.width}x{sheet.height}, {n} bytes")
    return path


class Stills:
    def __init__(self, folder):
        self.folder = folder
        self.facts = json.load(open(os.path.join(folder, "FACTS.json")))
        self.by = {(s["window"], s["set"], s["floor"], s["pose"], s["bar"], str(s["share"]), s["look"], s["way"]): s for s in self.facts["stills"] if "set" in s}
        self.cache = {}

    def fact(self, *key):
        if key not in self.by:
            raise SystemExit(f"{WHO}: there is no still {key} in {self.folder}")
        return self.by[key]

    def px(self, *key):
        if key not in self.cache:
            self.cache[key] = np.array(Image.open(os.path.join(self.folder, os.path.basename(self.fact(*key)["file"]))).convert("RGB"))
        return self.cache[key]

    def cut(self, key, left, right, up, down):
        f = self.fact(*key)
        p = f["pxPerL"]
        x0, y0 = int(round(f["feet"]["x"] - left * p)), int(round(f["feet"]["y"] - up * p))
        w, h = int(round((left + right) * p)), int(round((up + down) * p))
        a = self.px(*key)
        if x0 < 0 or y0 < 0 or x0 + w > a.shape[1] or y0 + h > a.shape[0]:
            raise SystemExit(f"{WHO}: the cut of {key} leaves its still ({x0},{y0} {w}x{h} of {a.shape[1]}x{a.shape[0]})")
        return a[y0:y0 + h, x0:x0 + w]


def big(a):
    return np.repeat(np.repeat(a, ZOOM, axis=0), ZOOM, axis=1)


def apart(a, b, more=0):
    return np.abs(a.astype(int) - b.astype(int)).max(axis=-1) > more


def is_red(a):
    return np.all(a == REDS[0], axis=-1) | np.all(a == REDS[1], axis=-1)


def bar_box(cell, bare):
    """The bar as drawn: the box of the px that differ from the still with no bar; the red in it."""
    m = apart(cell, bare)
    ys, xs = np.nonzero(m)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    red = is_red(cell[y0:y1, x0:x1]) & ~is_red(bare[y0:y1, x0:x1])
    cols = int(np.count_nonzero(red.any(axis=0)))
    rows = int(np.count_nonzero(red.any(axis=1)))
    return (int(x1 - x0), int(y1 - y0), cols, rows)


def grid(cells, cols, rows, col_words, row_words, captions, label_w, font_set, gap=6, cap=36):
    """`cells[(r, c)]`: a list of pictures laid left to right as one cell. Handed back as a picture."""
    small, mid, bold, _ = font_set
    cw = max(sum(p.shape[1] for p in v) + 4 * (len(v) - 1) for v in cells.values())
    ch = max(max(p.shape[0] for p in v) for v in cells.values())
    body = Image.new("RGB", (label_w + len(cols) * (cw + gap), 24 + len(rows) * (ch + cap + gap)), PAPER)
    d = ImageDraw.Draw(body)
    for k, c in enumerate(cols):
        t = col_words[c]
        f = bold if d.textlength(t, font=bold) <= cw else small
        d.text((label_w + k * (cw + gap) + 2, 4), t, font=f, fill=INK)
    for r, row in enumerate(rows):
        y = 24 + r * (ch + cap + gap)
        for i, t in enumerate(wrap(d, row_words[row], bold, label_w - 12)):
            d.text((6, y + 6 + i * 18), t, font=bold, fill=INK)
        for k, c in enumerate(cols):
            x = label_w + k * (cw + gap)
            for p in cells[(row, c)]:
                body.paste(Image.fromarray(p), (x, y))
                x += p.shape[1] + 4
            for i, t in enumerate(wrap(d, captions[(row, c)], small, cw - 4)[:2]):
                d.text((label_w + k * (cw + gap) + 2, y + ch + 3 + i * 15), t, font=small, fill=DIM)
    return body


def bars(st, window, floors, main, out, hud_words):
    font_set = fonts()
    small, mid, bold, bigf = font_set
    parts, named, lines = [], [], []
    for floor in floors:
        bare_key = (window, "bar", floor, "still", "nobar", "0", "none", 0)
        bare = st.px(*bare_key)
        p = st.fact(*bare_key)["pxPerL"]
        cells, caps = {}, {}
        looks = BARS
        for share in SHARES:
            for bar in looks:
                key = (window, "bar", floor, "still", bar, share, "none", 0)
                a = st.px(*key)
                w, h, cols, rows = bar_box(a, bare)
                cells[(share, bar)] = [a, big(st.cut(key, *CUT_BARS))]
                caps[(share, bar)] = f"as drawn: the bar {w} x {h} px ({w / p:.2f} L long); its red {cols} px long, {rows} px high. Left: 100%. Right: 300%."
                named.append((f"{floor}-{bar}-{share}", a))
                lines.append(f"{WHO}: {window} {floor} {bar} at {share}: bar {w}x{h} px, {w / p:.3f} L long; red {cols} px long, {rows} px high")
        col_words = {
            "enemy": "AS TODAY: an enemy's mark (gold rim and points)",
            "mount": "THE LOOK OF ITS OWN AS BUILT: the scene's length (0.75 L), heights in points",
            "layout": "AS THE PLAN'S HUD LAYOUT DRAWS IT: its length and its height" + (" (by hand)" if window == "wide" else ""),
            "pick": "MY PICK, BY HAND: the scene's length, as high against the world as the computer's layout",
        }
        row_words = {s: f"{s} of 100 of his health" for s in SHARES}
        g = grid(cells, looks, SHARES, col_words, row_words, caps, 96, font_set)
        strip = Image.new("RGB", (g.width, 26), PAPER)
        ImageDraw.Draw(strip).text((6, 4), FLOOR_WORDS[floor], font=bold, fill=INK)
        parts += [strip, g]
    proof = refuse_equal(named, WHO)
    w = max(p.width for p in parts)
    title = f"DUSK KNIGHT  ·  THE KNIGHT'S OWN BAR UNDER HIS MOUNT, a look of its own  ·  {WINDOW_WORDS[window]} at 100% and 300%  ·  {' and '.join(FLOOR_WORDS[f].lower() for f in floors)}"
    notes = [
        f"BY HAND, NOTHING WIRED: the marks' dev page on main {main}; the look sits behind a lever that is off (MOUNT_BAR.inGame false): the game lays his bar as an enemy's mark, as in the first column. In each cell: the knight, a plain wolf lying under his horse (it has no mark of its own), and an ELITE with its own health mark at his right.",
        "The look of its own (PICK 70): plain ends, no gold, no points, no number; the HUD's red on a dark groove with a dark edge, emptying from the right. Drawn over the bodies, as the enemy's mark is. The violet flowers over his head on the palest floor are the floor's own.",
    ]
    foot = head_of(w, "", [f"MEASURED on these stills: the {len(named)} cells differ, each from each ({len(proof)} pairs, differ.py); the sizes under the cells are read off the drawn px. The cuts at 300% are the stills' own px, each drawn three times (nearest neighbour). " + hud_words], small, mid, bold, mid)
    path = save(stack([head_of(w, title, notes, small, mid, bold, bigf)] + parts + [foot]), out)
    for line in lines:
        print(line)
    print(f"{WHO}: {os.path.basename(path)}: {len(proof)} pairs differ")
    return path


def gap_of(st, window, floor, bar, way):
    """The least distance from a px of the bar to a px the blade changes to the eye, in px; and both counts."""
    none0 = st.px(window, "blade", floor, "still", "nobar", "0", "none", way)
    nb = st.px(window, "blade", floor, "still", bar, "70", "none", way)
    bb = st.px(window, "blade", floor, "still", bar, "70", "blade", way)
    by, bx = np.nonzero(apart(nb, none0))
    ly, lx = np.nonzero(apart(bb, nb, TO_THE_EYE))
    # The blade's px the bar hides are not in `lx`: where bar and blade overlap, the whole blade (the still with no bar) says so.
    whole = int(np.count_nonzero(apart(st.px(window, "blade", floor, "still", "nobar", "0", "blade", way), none0, TO_THE_EYE)))
    d = np.sqrt((bx[:, None] - lx[None, :]) ** 2 + (by[:, None] - ly[None, :]) ** 2).min()
    return float(d), int(lx.size), whole


def blade(st, window, main, out):
    font_set = fonts()
    small, mid, bold, bigf = font_set
    rows, cells, caps, named, lines = [], {}, {}, [], []
    row_words = {}
    for floor in ("pale", "dark"):
        for way in (20, 155):
            row = f"{floor}-{way}"
            rows.append(row)
            row_words[row] = f"{way} degrees, {'palest' if floor == 'pale' else 'darkest'} floor"
            for bar in BARS:
                key = (window, "blade", floor, "still", bar, "70", "blade", way)
                p = st.fact(*key)["pxPerL"]
                d, left, whole = gap_of(st, window, floor, bar, way)
                cells[(row, bar)] = [st.px(*key), big(st.cut(key, *CUT_BLADE))]
                hidden = whole - left
                word = f"the least gap of bar and blade {d:.1f} px ({d / p:.3f} L)" if d >= 1.5 else f"BAR AND BLADE TOUCH (gap {d:.1f} px)"
                caps[(row, bar)] = f"as drawn: {word}; the bar hides {max(0, hidden)} of the blade's {whole} px. Left: 100%. Right: 300%."
                named.append((f"{row}-{bar}", st.px(*key)))
                lines.append(f"{WHO}: row a: {window} {floor} {way} deg {bar}: gap {d:.1f} px = {d / p:.3f} L; blade px seen {left} of {whole}")
    proof = refuse_equal(named, WHO)
    col_words = {
        "enemy": "AS TODAY: an enemy's mark",
        "mount": "THE LOOK OF ITS OWN AS BUILT: the scene's length (0.75 L)",
        "layout": "AS THE PLAN'S HUD LAYOUT DRAWS IT" + (" (by hand)" if window == "wide" else ""),
        "pick": "MY PICK, BY HAND: the scene's length, the computer layout's height",
    }
    g = grid(cells, BARS, rows, col_words, row_words, caps, 96, font_set)
    title = f"DUSK KNIGHT  ·  ROW (a): THE BAR BESIDE THE FACING BLADE at 20 and 155 degrees  ·  {WINDOW_WORDS[window]} at 100% and 300%"
    notes = [
        f"BY HAND, NOTHING WIRED AND NOTHING BUILT: the marks' dev page on main {main}; the blade is the facing aid's (clear of his picture, in the contact shadow's tone, on the ground under every body), laid by hand; his bar at 70 of 100. 20 degrees: the blade points right and a little down; 155: left and a little down.",
    ]
    foot = head_of(g.width, "", [f"MEASURED on these stills: the {len(named)} cells differ, each from each ({len(proof)} pairs, differ.py); the gap is the least distance from a px of the bar to a px the blade changes by more than {TO_THE_EYE} of 255 levels. The cuts at 300% are the stills' own px (nearest neighbour)."], small, mid, bold, mid)
    path = save(stack([head_of(g.width, title, notes, small, mid, bold, bigf), g, foot]), out)
    for line in lines:
        print(line)
    print(f"{WHO}: {os.path.basename(path)}: {len(proof)} pairs differ")
    return path


def seen(st, window, pose, look):
    g = st.px(window, "up", "pale", pose, "ground", "0", "none", 270)
    a = st.px(window, "up", "pale", pose, "enemy", "70", "none", 270)
    whole = int(np.count_nonzero(apart(st.px(window, "up", "pale", pose, "ground", "0", look, 270), g, TO_THE_EYE)))
    left = int(np.count_nonzero(apart(st.px(window, "up", "pale", pose, "enemy", "70", look, 270), a, TO_THE_EYE)))
    return left, whole


def plume_top(st, window, pose):
    f = st.fact(window, "up", "pale", pose, "enemy", "70", "none", 270)
    m = apart(st.px(window, "up", "pale", pose, "enemy", "70", "none", 270), st.px(window, "up", "pale", pose, "ground", "0", "none", 270))
    ys, _ = np.nonzero(m)
    return (f["feet"]["y"] - ys.min()) / f["pxPerL"]


def up(st, past, windows, tone, other, main, out):
    font_set = fonts()
    small, mid, bold, bigf = font_set
    cols = ["none", "clear", "far", "near"]
    rows, cells, caps, named, lines, row_words = [], {}, {}, [], [], {}
    tops = []
    for window in windows:
        for pose in ("still", "gallop"):
            row = f"{window}-{pose}"
            rows.append(row)
            top = plume_top(st, window, pose)
            tops.append(top)
            row_words[row] = f"{WINDOW_WORDS[window]}, {'standing' if pose == 'still' else 'at the gallop'}"
            lines.append(f"{WHO}: row b: {window} {pose}: the top of his picture {top:.3f} L over his feet")
            for c in cols:
                src = past if c == "near" else st
                look = "none" if c == "none" else ("clear." if c == "clear" else "short.") + tone
                key = (window, "up", "pale", pose, "enemy", "70", look, 270)
                cells[(row, c)] = [src.px(*key), big(src.cut(key, *CUT_UP))]
                if c == "none":
                    caps[(row, c)] = f"no blade: the top of his picture stands {top:.2f} L over his feet. Left: 100%. Right: 300%."
                else:
                    left, whole = seen(src, window, pose, look)
                    r = src.fact(*key)["reach"]
                    o_left, o_whole = seen(src, window, pose, look.replace(tone, other))
                    caps[(row, c)] = f"seen {100 * left / whole:.1f}% ({left} of {whole} px); the blade from {r['near']:.2f} to {r['far']:.2f} L over his feet"
                    lines.append(f"{WHO}: row b: {window} {pose} {c}: {tone} seen {left} of {whole} = {100 * left / whole:.1f}%; {other} seen {o_left} of {o_whole} = {100 * o_left / o_whole:.1f}%; reach {r['near']:.2f} to {r['far']:.2f} L")
                    named.append((f"{row}-{c}", src.px(*key)))
            named.append((f"{row}-none", st.px(window, "up", "pale", pose, "enemy", "70", "none", 270)))
    proof = refuse_equal(named, WHO)
    col_words = {"none": "NO BLADE", "clear": "THE BLADE CLEAR OF HIS PICTURE (as on the aid's sheet)", "far": "SHORTER REACH: its FAR end at his plume's top", "near": "its NEAR end at his plume's top"}
    g = grid(cells, cols, rows, col_words, row_words, caps, 96, font_set)
    title = "DUSK KNIGHT  ·  ROW (b): RIDING STRAIGHT UP, the blade's reach over his plume  ·  wide and upright phone at 100% and 300%"
    notes = [
        f"BY HAND, NOTHING WIRED AND NOTHING BUILT: the marks' dev page on main {main}; the facing blade in the contact shadow's tone, laid by hand on the ground under every body; palest floor; his bar (as today) at 70 of 100; the violet flowers about his plume are the floor's own. `seen`: of the px the blade changes to the eye on the ground alone, the share it still changes with his picture drawn.",
        "THE ANSWER: with its FAR end at his plume's top the blade lies under his own picture: it shows far less than 86 of 100 (third column). With its NEAR end at the plume's top (a reach about a tenth of an L shorter than `clear`) it shows more than 86 (fourth column).",
    ]
    foot = head_of(g.width, "", [f"MEASURED on these stills: the {len(named)} cells differ, each from each ({len(proof)} pairs, differ.py); a px is `changed to the eye` at more than {TO_THE_EYE} of 255 levels. The cuts at 300% are the stills' own px (nearest neighbour)."], small, mid, bold, mid)
    path = save(stack([head_of(g.width, title, notes, small, mid, bold, bigf), g, foot]), out)
    for line in lines:
        print(line)
    print(f"{WHO}: {os.path.basename(path)}: {len(proof)} pairs differ")
    return path


def hud_red(path):
    """The HUD's health red as the built game draws it: the largest patch of each of the two reds in a game still."""
    from scipy import ndimage
    a = np.array(Image.open(path).convert("RGB"))
    out = []
    for c in REDS:
        lab, n = ndimage.label(np.all(a == c, axis=-1))
        if n == 0:
            raise SystemExit(f"{WHO}: {path} holds no px of #{c[0]:02X}{c[1]:02X}{c[2]:02X}")
        sizes = ndimage.sum_labels(np.ones_like(lab), lab, range(1, n + 1))
        k = int(np.argmax(sizes))
        sl = ndimage.find_objects(lab)[k]
        out.append((c, sl[1].start, sl[0].start, sl[1].stop - sl[1].start, sl[0].stop - sl[0].start, int(sizes[k])))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--past", required=True)
    ap.add_argument("--main", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--hud", default="")
    ap.add_argument("--only", default="bars,blade,up")
    a = ap.parse_args()
    st, past = Stills(a.dir), Stills(a.past)
    only = a.only.split(",")
    os.makedirs(a.out, exist_ok=True)
    name = lambda what: os.path.join(a.out, f"Dusk Knight - the knight's own bar under his mount by hand, {what}, on main {a.main} - @W@x@H@.png")
    hud_words = ""
    if a.hud:
        got = hud_red(a.hud)
        for c, x, y, w, h, n in got:
            print(f"{WHO}: the HUD's health bar in {os.path.basename(a.hud)}: the largest patch of #{c[0]:02X}{c[1]:02X}{c[2]:02X}: {n} px in a box {w} x {h} px at ({x}, {y})")
        hud_words = "THE RED: the bar's red px are #E00C08 over #B00806 to the level (only such px are counted as its red); a still of the built game shows the HUD's health bar in the same two, to the level: one red. The enemy's mark is filled with the same two."
    windows = [w for w in ("wide", "phoneUpright") if any(k[0] == w for k in st.by)]
    for window in windows:
        ww = WINDOW_WORDS[window]
        if "bars" in only:
            try:
                bars(st, window, ["pale", "dark"], a.main, name(f"four bars at 100 50 and 10, {ww}"), hud_words)
            except SystemExit as e:
                if "REFUSED" not in str(e) or "bytes" not in str(e):
                    raise
                print(str(e) + ": a sheet for each floor")
                for floor in ("pale", "dark"):
                    bars(st, window, [floor], a.main, name(f"four bars at 100 50 and 10, {ww}, {'palest' if floor == 'pale' else 'darkest'} floor"), hud_words)
        if "blade" in only:
            blade(st, window, a.main, name(f"row a beside the facing blade at 20 and 155 degrees, {ww}"))
    if "up" in only:
        up(st, past, windows, "shadow", "steel", a.main, name("row b riding straight up the blade's reach over his plume, wide and upright phone"))


if __name__ == "__main__":
    main()
