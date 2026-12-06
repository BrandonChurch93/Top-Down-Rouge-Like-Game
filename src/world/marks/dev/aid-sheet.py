"""THE FACING AID BY HAND, its sheets (Q6's proof; the lead's order of Dec 5, 2026, 4:54 PM MT, on Brandon's
word of 4:36 PM MT: "your three best ways of that mark, laid by hand on the games own stills (main c2535c66),
each at the eight directions and one aslant between them; standing still and at the gallop; on the palest and
the darkest floor of land 1; alone and inside a pack of about 60 bodies with a danger mark near; wide and
upright phone at 100 percent with one cell at 300; one row where the Greatswords sweep is drawn turned to the
same direction beside the mark"). NOTHING OF THE GAME IS BUILT: every picture is the marks' dev page of a pack
(dev/pack.html, the lay `aid`), the aid, the bar under the mount and the turned sweep laid by hand.

    python3 src/world/marks/dev/aid-sheet.py --dir <stills> --main <sha8> --out <folder> [--only nine,pack,sweep,measure]

`<stills>` holds aid-still.mjs's files and FACTS.json. Into `<folder>`, each a clear margin under 3 MB, for the
wide window and the upright phone:
  nine    the three ways at the nine ways, standing on the pale floor and at the gallop on the dark floor
          (and the other two pairs in a second file), once ABOUT HIS FEET and once CLEAR OF HIS PICTURE
  pack    inside the pack with a danger mark near: bare, and the three ways clear of his picture
  sweep   the Greatsword's two side cuts turned to the way beside the blade, nine ways; and cells at 300%
          (nearest neighbour)
and the measures as words on the console (the painter's report quotes them).

The measure, every line read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a sheet sets side by side differ, each from each (differ.py, `refuse_equal`): MEASURED, and the
    tool writes no sheet where two are one. A cell whose aid his own picture hides WHOLLY (no px of it to the
    eye) is the bare picture again: it is said so on the cell, left out of the pairs, and the sheet's foot
    says by how many levels at most such a cell differs from the bare one;
  - `seen`: of the px the aid changes to the eye (by more than TO_THE_EYE levels) on the ground alone (his
    picture not drawn), the share it still changes with his picture and his bar drawn;
  - his outline: the px his picture and his bar change against the ground alone, as reaches from his feet;
  - the aid's tone as drawn, and how far it lies (CIE76) from the tones the data names for other things.
A tool's figures: STATED until a test holds them. Reads PIL and numpy.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
MOST_BYTES = 2_900_000
PAPER = (24, 26, 30)
INK = (232, 232, 228)
DIM = (160, 164, 170)
WAYS = ["E", "SE", "S", "SW", "W", "NW", "N", "NE", "NNE"]
WAY_WORDS = {"E": "right", "SE": "down-right", "S": "down", "SW": "down-left", "W": "left", "NW": "up-left", "N": "up", "NE": "up-right", "NNE": "aslant: up, a little right"}
SHAPES = [("blade", "A  THE BLADE"), ("bow", "B  THE BOW"), ("studs", "C  THE STUDS")]
FLOOR_WORDS = {"pale": "palest floor", "dark": "darkest floor"}
POSE_WORDS = {"still": "standing", "gallop": "at the gallop"}
WINDOW_WORDS = {"wide": "wide", "phoneUpright": "upright phone"}


class Stills:
    def __init__(self, folder):
        self.folder = folder
        self.facts = json.load(open(os.path.join(folder, "FACTS.json")))
        self.by = {}
        for s in self.facts["stills"]:
            if "set" in s:
                self.by[(s["window"], s["set"], s["floor"], s["pose"], s["look"], s["way"])] = s
        self.cache = {}

    def fact(self, *key):
        if key not in self.by:
            raise SystemExit(f"aid sheet: there is no still {key}")
        return self.by[key]

    def px(self, *key):
        if key not in self.cache:
            f = self.fact(*key)
            self.cache[key] = np.array(Image.open(os.path.join(self.folder, os.path.basename(f["file"]))).convert("RGB"))
        return self.cache[key]

    def cut(self, key, left, right, up, down):
        """The cell of a still: so many L about his feet (whole px)."""
        f = self.fact(*key)
        p = f["pxPerL"]
        x0 = int(round(f["feet"]["x"] - left * p))
        y0 = int(round(f["feet"]["y"] - up * p))
        w = int(round((left + right) * p))
        h = int(round((up + down) * p))
        a = self.px(*key)
        if x0 < 0 or y0 < 0 or x0 + w > a.shape[1] or y0 + h > a.shape[0]:
            raise SystemExit(f"aid sheet: the cell of {key} leaves its still ({x0},{y0} {w}x{h} of {a.shape[1]}x{a.shape[0]})")
        return a[y0:y0 + h, x0:x0 + w]

    def seen(self, window, floor, pose, look, way):
        """Of the px the aid changes on the ground alone, the share it changes with his picture drawn; and both counts."""
        whole = changed(self.px(window, "ground", floor, "still", look, way), self.px(window, "ground", floor, "still", "none", way))
        left = changed(self.px(window, "alone", floor, pose, look, way), self.px(window, "alone", floor, pose, "none", way))
        return (min(1.0, left / whole) if whole else 0.0), left, whole


# A px the aid changes TO THE EYE: by more than so many levels of 255 in a channel. (Where his picture's own
# edge lets a level or two of the ground through, the aid under it is not seen.)
TO_THE_EYE = 8


def changed(a, b):
    return int(np.count_nonzero(np.abs(a.astype(int) - b.astype(int)).max(axis=-1) > TO_THE_EYE))


def fonts():
    return ImageFont.truetype(FONT, 12), ImageFont.truetype(FONT, 14), ImageFont.truetype(BOLD, 14), ImageFont.truetype(BOLD, 19)


def save(sheet, out):
    path = out.replace("@W@", str(sheet.width)).replace("@H@", str(sheet.height))
    sheet.save(path, optimize=True)
    n = os.path.getsize(path)
    if n >= MOST_BYTES:
        os.remove(path)
        raise SystemExit(f"aid sheet: REFUSED: {path} would be {n} bytes, not a clear margin under 3 MB")
    print(f"aid sheet: {path}: {sheet.width}x{sheet.height}, {n} bytes")
    return path


def wrap(draw, words, font, width):
    lines, line = [], ""
    for w in words.split(" "):
        t = (line + " " + w).strip()
        if draw.textlength(t, font=font) <= width:
            line = t
        else:
            lines.append(line)
            line = w
    if line:
        lines.append(line)
    return lines


def head_of(sheet_w, title, notes, small, mid, bold, big):
    """The sheet's head: its title and its notes, wrapped; handed back as a picture."""
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    lines = [(t, big) for t in wrap(probe, title, big, sheet_w - 24)]
    for n in notes:
        lines += [(t, mid) for t in wrap(probe, n, mid, sheet_w - 24)]
    h = 10 + sum(26 if f is big else 19 for _, f in lines) + 6
    im = Image.new("RGB", (sheet_w, h), PAPER)
    d = ImageDraw.Draw(im)
    y = 10
    for t, f in lines:
        d.text((12, y), t, font=f, fill=INK if f is big else DIM)
        y += 26 if f is big else 19
    return im


def stack(parts):
    w = max(p.width for p in parts)
    sheet = Image.new("RGB", (w, sum(p.height for p in parts)), PAPER)
    y = 0
    for p in parts:
        sheet.paste(p, (0, y))
        y += p.height
    return sheet


def nine(st, window, orbit, pairs, main, out, part_word):
    small, mid, bold, big = fonts()
    suffix = ".clear" if orbit == "clear" else ""
    up = 2.3 if orbit == "clear" else 1.6
    reach = (1.2, 1.2, up, 1.15)
    label_w, gap, under = 150, 4, 18
    cells, named, hidden, rows = {}, [], [], []
    worst = 0
    for floor, pose in pairs:
        for shape, word in SHAPES:
            rows.append((floor, pose, shape, word))
            for way in WAYS:
                key = (window, "alone", floor, pose, shape + suffix, way)
                c = st.cut(key, *reach)
                share, left, whole = st.seen(window, floor, pose, shape + suffix, way)
                cells[(floor, pose, shape, way)] = (c, share, st.fact(*key)["reach"])
                if left == 0:
                    # Nothing of the aid to the eye: the cell is the bare picture's but for levels under the eye's.
                    bare = st.cut((window, "alone", floor, pose, "none", way), *reach)
                    worst = max(worst, int(np.abs(c.astype(int) - bare.astype(int)).max()))
                    hidden.append(key)
                else:
                    named.append(("-".join(key[2:]), c))
    proof = refuse_equal(named, "aid sheet")
    ch, cw = next(iter(cells.values()))[0].shape[:2]
    w = label_w + len(WAYS) * (cw + gap)
    where = "ABOUT HIS FEET, within 1 L (the order's word)" if orbit == "feet" else "JUST CLEAR OF HIS OWN PICTURE (the painter's cure: farther than 1 L where he rides up)"
    title = f"DUSK KNIGHT  ·  THE FACING AID, three ways {where}  ·  {WINDOW_WORDS[window]} at 100%  ·  {part_word}"
    notes = [
        f"BY HAND, NOTHING BUILT: the marks' dev page on main {main}; the aid, the bar under his mount (70 of 100, as the scene's builder wired it) and the nine ways are laid by hand. The aid lies on the ground, under every body.",
        "Under each cell: `seen`, the share of the aid's px his own picture and bar leave to the eye (read off the stills), and how far from his feet the aid's near and far end lie.",
    ]
    head = head_of(w, title, notes, small, mid, bold, big)
    body = Image.new("RGB", (w, 26 + len(rows) * (ch + under + gap)), PAPER)
    d = ImageDraw.Draw(body)
    for k, way in enumerate(WAYS):
        t = WAY_WORDS[way]
        f = bold if d.textlength(t, font=bold) <= cw else small
        d.text((label_w + k * (cw + gap) + (cw - d.textlength(t, font=f)) / 2, 5), t, font=f, fill=INK)
    for r, (floor, pose, shape, word) in enumerate(rows):
        y = 26 + r * (ch + under + gap)
        d.text((8, y + 8), word, font=bold, fill=INK)
        d.text((8, y + 30), FLOOR_WORDS[floor], font=small, fill=DIM)
        d.text((8, y + 46), POSE_WORDS[pose], font=small, fill=DIM)
        for k, way in enumerate(WAYS):
            c, share, far = cells[(floor, pose, shape, way)]
            x = label_w + k * (cw + gap)
            body.paste(Image.fromarray(c), (x, y))
            pct = round(share * 100)
            t = f"seen {pct}%  ·  {far['near']:.2f} to {far['far']:.2f} L" if pct > 0 else "seen 0%: HIDDEN by him"
            d.text((x + 2, y + ch + 2), t, font=small, fill=INK if pct >= 60 else (240, 170, 90))
    foot = head_of(w, "", [
        f"MEASURED on these stills: the {len(named)} cells with any px of the aid to see differ, each from each ({len(proof)} pairs, differ.py); the {len(hidden)} cells marked HIDDEN differ from the bare picture by at most {worst} of 255 levels in any px (to the eye: over {TO_THE_EYE}).",
    ], small, mid, bold, mid)
    path = save(stack([head, body, foot]), out)
    print(f"aid sheet: {os.path.basename(path)}: {len(proof)} pairs differ; {len(hidden)} hidden cells, at most {worst} levels from the bare picture")
    return path


def pack(st, window, main, out):
    small, mid, bold, big = fonts()
    reach = (2.9, 2.9, 3.0, 2.6)
    rows = [("pale", "gallop", "NNE"), ("dark", "still", "S")]
    looks = [("none", "BARE: no aid"), ("blade.clear", "A  THE BLADE"), ("bow.clear", "B  THE BOW"), ("studs.clear", "C  THE STUDS")]
    gap, cap = 4, 20
    named, grid = [], []
    for floor, pose, way in rows:
        line = []
        for look, word in looks:
            key = (window, "pack", floor, pose, look, way)
            c = st.cut(key, *reach)
            named.append(("-".join(key[2:]), c))
            f = st.fact(*key)
            line.append((c, word, f))
        grid.append(line)
    proof = refuse_equal(named, "aid sheet")
    ch, cw = grid[0][0][0].shape[:2]
    w = len(looks) * (cw + gap)
    f0 = grid[0][0][2]
    title = f"DUSK KNIGHT  ·  THE FACING AID inside a pack, a danger mark near  ·  the three ways, clear of his picture  ·  {WINDOW_WORDS[window]} at 100%"
    notes = [
        f"BY HAND, NOTHING BUILT: the marks' dev page on main {main}. {f0['enemies']} bodies of land 1's pack stand within 3.4 L of him (the nearest 0.7 L), a Heavy circle in its tell beside him; the cut shows the middle of it. The aid lies under every body and under the danger mark.",
        "Top row: palest floor, at the gallop, the way aslant (up, a little right). Bottom row: darkest floor, standing, the way straight down (the bar under his mount lies between his feet and the aid).",
    ]
    head = head_of(w, title, notes, small, mid, bold, big)
    body = Image.new("RGB", (w, len(rows) * (ch + cap + gap)), PAPER)
    d = ImageDraw.Draw(body)
    for r, line in enumerate(grid):
        for k, (c, word, f) in enumerate(line):
            x, y = k * (cw + gap), r * (ch + cap + gap)
            d.text((x + 6, y + 2), word, font=bold, fill=INK)
            body.paste(Image.fromarray(c), (x, y + cap))
    foot = head_of(w, "", [f"MEASURED on these stills: the {len(named)} cells differ, each from each ({len(proof)} pairs, differ.py)."], small, mid, bold, mid)
    path = save(stack([head, body, foot]), out)
    print(f"aid sheet: {os.path.basename(path)}: {len(proof)} pairs differ")
    return path


def sweep(st, window, main, out):
    small, mid, bold, big = fonts()
    reach = (2.3, 2.3, 2.45, 2.3)
    gap, cap = 4, 20
    named, cells = [], []
    for way in WAYS:
        key = (window, "sweep", "pale", "still", "blade.clear", way)
        c = st.cut(key, *reach)
        named.append(("-".join(key[1:]), c))
        cells.append((c, WAY_WORDS[way]))
    ch, cw = cells[0][0].shape[:2]
    cols = 5
    w = cols * (cw + gap)
    # The cells at 300%, nearest neighbour: the aid's own stretch of the ground, the way aslant and the way down.
    big_cells = []
    side = 1.5
    for word, key, mid_at in [
        ("A the blade, steel (the pick)", (window, "alone", "pale", "still", "blade.clear", "NNE"), None),
        ("A the blade, shadow tone", (window, "alone", "pale", "still", "blade.clear.shadow", "NNE"), None),
        ("B the bow", (window, "alone", "pale", "still", "bow.clear", "NNE"), None),
        ("C the studs", (window, "alone", "pale", "still", "studs.clear", "NNE"), None),
        ("A under the bar, the way down", (window, "alone", "dark", "still", "blade.clear", "S"), "S"),
    ]:
        f = st.fact(*key)
        p = f["pxPerL"]
        r = f["reach"]
        deg = np.deg2rad(st.facts["ways"][key[5]])
        at = (r["near"] + r["far"]) / 2
        # The cell's middle: the aid's own; for the way down, between his feet and the aid's far end (the bar is in it).
        cx = f["feet"]["x"] + np.cos(deg) * (at if mid_at is None else r["far"] / 2) * p
        cy = f["feet"]["y"] + np.sin(deg) * (at if mid_at is None else r["far"] / 2) * p
        n = int(round(side * p))
        x0, y0 = int(round(cx - n / 2)), int(round(cy - n / 2))
        a = st.px(*key)
        if x0 < 0 or y0 < 0 or x0 + n > a.shape[1] or y0 + n > a.shape[0]:
            raise SystemExit(f"aid sheet: the cell at 300% of {key} leaves its still")
        c = a[y0:y0 + n, x0:x0 + n]
        named.append(("300-" + "-".join(key[1:]), c))
        big_cells.append((np.kron(c, np.ones((3, 3, 1), dtype=c.dtype)), word))
    proof = refuse_equal(named, "aid sheet")
    title = f"DUSK KNIGHT  ·  THE FACING AID beside the Greatsword's sweep, turned to the same way  ·  {WINDOW_WORDS[window]} at 100%, and cells at 300%"
    notes = [
        f"BY HAND, NOTHING BUILT: the marks' dev page on main {main}. The sweep is the game's own picture of the Greatsword's two side cuts (rank 1, both shown at once), handed the way in the place of the rules' left or right: the cuts meet on the way, and the blade (clear of his picture) lies on it. Palest floor, standing.",
    ]
    head = head_of(w, title, notes, small, mid, bold, big)
    rows = (len(cells) + cols - 1) // cols
    bh = big_cells[0][0].shape[0]
    body = Image.new("RGB", (w, rows * (ch + cap + gap) + cap + bh + gap + 4), PAPER)
    d = ImageDraw.Draw(body)
    for k, (c, word) in enumerate(cells):
        x, y = (k % cols) * (cw + gap), (k // cols) * (ch + cap + gap)
        d.text((x + 6, y + 2), "the way: " + word, font=bold, fill=INK)
        body.paste(Image.fromarray(c), (x, y + cap))
    # The free cell of the second row: the words of what the eye is to check.
    x, y = (len(cells) % cols) * (cw + gap), (len(cells) // cols) * (ch + cap + gap)
    if len(cells) % cols:
        for i, t in enumerate(wrap(d, "TO CHECK BY EYE: in every cell the blade lies on the line where the two cuts meet, so mark and strike agree. His picture shows a side in all nine; riding straight up or down it keeps the side it had.", mid, cw - 24)):
            d.text((x + 12, y + cap + 16 + i * 20), t, font=mid, fill=DIM)
    y = rows * (ch + cap + gap)
    step = w // len(big_cells)
    for k, (c, word) in enumerate(big_cells):
        d.text((k * step + 6, y + 2), "300%: " + word, font=bold if d.textlength("300%: " + word, font=bold) < step - 8 else small, fill=INK)
        body.paste(Image.fromarray(c), (k * step, y + cap))
    foot = head_of(w, "", [f"MEASURED on these stills: the {len(named)} cells differ, each from each ({len(proof)} pairs, differ.py). The cells at 300% are the stills' own px, each drawn three times (nearest neighbour)."], small, mid, bold, mid)
    path = save(stack([head, body, foot]), out)
    print(f"aid sheet: {os.path.basename(path)}: {len(proof)} pairs differ")
    return path


def measures(st, window):
    """The words of the measure: his outline and the aid's `seen` shares, for the report."""
    f = st.fact(window, "alone", "pale", "still", "none", "E")
    p = f["pxPerL"]
    for pose in ("still", "gallop"):
        for way in ("E", "W"):
            a = st.px(window, "alone", "pale", pose, "none", way)
            g = st.px(window, "ground", "pale", pose, "none", way)
            m = np.any(a != g, axis=-1)
            ys, xs = np.nonzero(m)
            ff = st.fact(window, "alone", "pale", pose, "none", way)
            print(f"aid measure: {window}: his picture and bar, {POSE_WORDS[pose]}, his side {'right' if way == 'E' else 'left'}: {(ff['feet']['x'] - xs.min()) / p:.2f} L left, {(xs.max() - ff['feet']['x']) / p:.2f} L right, {(ff['feet']['y'] - ys.min()) / p:.2f} L up, {(ys.max() - ff['feet']['y']) / p:.2f} L down of his feet")
    for orbit in ("", ".clear"):
        for shape, _ in SHAPES:
            line = []
            for way in WAYS:
                s = [round(100 * st.seen(window, "pale", pose, shape + orbit, way)[0]) for pose in ("still", "gallop")]
                line.append(f"{way} {s[0]}/{s[1]}")
            r = st.fact(window, "alone", "pale", "still", shape + orbit, "N")["reach"]
            e = st.fact(window, "alone", "pale", "still", shape + orbit, "E")["reach"]
            s_ = st.fact(window, "alone", "pale", "still", shape + orbit, "S")["reach"]
            print(f"aid measure: {window}: {shape}{orbit}: seen % standing/gallop: {', '.join(line)}; reach right {e['near']:.2f} to {e['far']:.2f}, down {s_['near']:.2f} to {s_['far']:.2f}, up {r['near']:.2f} to {r['far']:.2f} L")


def lab(rgb):
    """CIE L*a*b* (D65) of an sRGB colour of 0 to 255."""
    c = np.array(rgb, dtype=float) / 255
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]) @ c / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.array([116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])])


def tones(st, window, data):
    """The aid's tone as drawn (the middle px of the blade's core on the ground alone), and how far it lies
    from the tones the data names for other things (CIE76, in L*a*b*: 2 is the least the eye tells apart)."""
    named = json.load(open(data))
    rivals = {k: named[k]["value"] for k in ("edge_ivory_rgb", "neutral_cue_inner_rgb", "veteran_ring_light_rgb", "ice_rgb", "elite_rim_gold_rgb", "contact_shadow_rgb") if k in named}
    for look in ("blade", "blade.shadow"):
        for floor in ("pale", "dark"):
            key = (window, "alone", floor, "still", look, "E")
            a = st.px(*key).astype(int)
            b = st.px(window, "alone", floor, "still", "none", "E").astype(int)
            d = np.abs(a - b).max(axis=-1)
            ys, xs = np.nonzero(d > TO_THE_EYE)
            # The core: the px of the aid's middle row (the hair is its outer px).
            row = int(round(np.median(ys)))
            line = xs[ys == row]
            mid = a[row, int(np.median(line)) - 1:int(np.median(line)) + 2].reshape(-1, 3)
            tone = tuple(int(v) for v in np.median(mid, axis=0))
            floor_tone = tuple(int(v) for v in np.median(b[ys, xs], axis=0))
            far = ", ".join(f"{k} {v} {np.linalg.norm(lab(tone) - lab(tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)))):.0f}" for k, v in rivals.items())
            print(f"aid tone: {window}: {look} on the {FLOOR_WORDS[floor]}: drawn #{tone[0]:02X}{tone[1]:02X}{tone[2]:02X} over a floor of #{floor_tone[0]:02X}{floor_tone[1]:02X}{floor_tone[2]:02X} (apart {np.linalg.norm(lab(tone) - lab(floor_tone)):.0f}); apart from: {far}")
    # The bar's red as drawn: the reddest px of the bare picture under his feet.
    b = st.px(window, "alone", "pale", "still", "none", "E").astype(int)
    f = st.fact(window, "alone", "pale", "still", "none", "E")
    y0 = int(f["feet"]["y"])
    box = b[y0:y0 + int(0.3 * f["pxPerL"]), :].reshape(-1, 3)
    red = box[(box[:, 0] > 150) & (box[:, 1] < 70) & (box[:, 2] < 70)]
    if len(red):
        t = tuple(int(v) for v in np.median(red, axis=0))
        print(f"aid tone: {window}: the bar's red as drawn #{t[0]:02X}{t[1]:02X}{t[2]:02X} ({len(red)} px)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--main", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--only", default="nine,pack,sweep,measure")
    ap.add_argument("--data", default="src/data/settings.json")
    a = ap.parse_args()
    st = Stills(a.dir)
    only = a.only.split(",")
    os.makedirs(a.out, exist_ok=True)
    name = lambda what: os.path.join(a.out, f"Dusk Knight - facing aid by hand, {what} on main {a.main} - @W@x@H@.png")
    for window in ("wide", "phoneUpright"):
        if not any(k[0] == window for k in st.by):
            continue
        ww = WINDOW_WORDS[window]
        if "measure" in only:
            measures(st, window)
            tones(st, window, a.data)
        if "nine" in only:
            for orbit, word in (("feet", "about his feet"), ("clear", "clear of his picture")):
                nine(st, window, orbit, [("pale", "still"), ("dark", "gallop")], a.main, name(f"three ways {word}, {ww}, 1 of 2"), "1 of 2: standing on the palest floor, at the gallop on the darkest")
                nine(st, window, orbit, [("dark", "still"), ("pale", "gallop")], a.main, name(f"three ways {word}, {ww}, 2 of 2"), "2 of 2: standing on the darkest floor, at the gallop on the palest")
        if "pack" in only:
            pack(st, window, a.main, name(f"in the pack, {ww}"))
        if "sweep" in only:
            sweep(st, window, a.main, name(f"beside the sweep and at 300 percent, {ww}"))


if __name__ == "__main__":
    main()
