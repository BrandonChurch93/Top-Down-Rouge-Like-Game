"""The sheet of the three keys of the Briar Snag's harmless fade (Q6's proof; HELD: a dev page, HAND-SET).

    python3 src/world/marks/dev/snag-sheet.py find <floor.png> <FLOORS.json> <PLACES.json>
    python3 src/world/marks/dev/snag-sheet.py sheet <FACTS.json> --window wide --out <folder>
    python3 src/world/marks/dev/snag-sheet.py pair <before FACTS.json> <after FACTS.json> --window wide --out <folder>

The mapper's row O1883 ("the snag's harmless fade is drawn, not ruled; you draw the three fade keys");
game-plan/ENEMIES-behaviours.md l.543: "0.30 s harmless fade; tips unhook, fold and become flat leaf scraps";
l.544: "3 / 1 / 3 overlay keys". The lead's order of Dec 5, 2026, 3:56 AM MT: a mark is built "red first on a
dev lay that hands the word by hand, a sheet each ... TO ME FIRST". The stills are dev/snag-still.mjs's.

`find`: the darkest and the palest place of a snag's size on a still of the bare floor (the mean lightness of
the snag's disk, on a grid of GRID px, the disk and the sheet's cell about it whole in the window and CLEAR L
from the window's middle, where the rider stands), written as places in L of the world for the stills' tool.

`sheet`: for one window, on the darkest and on the palest place: the snag live, its three keys and the floor
after the fade, side by side at 300 percent (nearest pixel) and at 100 percent. It PROVES before it writes
(the lead's rule of Dec 3, 2026, 11:33 PM MT; dev/differ.py, refuse_equal): every two cells of a row differ.
And it MEASURES on the stills what its words claim: the px each state changed against the bare floor, and
how far the farthest of them lies from the snag's middle, in px and in the snag's radius. Every number is
read from the pictures or from FACTS.json; none is a number of the game. Reads PIL and numpy.

`pair`: BEFORE AND AFTER the lead's two cures of Dec 7, 2026, 2:33 AM MT ("the pieces shrink IN PLACE, each on
the radius it stood at"; "key 3 flat and dull, no pale core") and the WIRING, for one window, on the darkest
and on the palest place. BEFORE: the stills of the keys as they stood on the sheet he looked at (MARKS 105),
handed by hand. AFTER: the stills of the cured keys with NOTHING handed (the stills' tool with --wired): the
page takes the snag off the state as the rules do, the scene lists its fade (its row O1898) and the game's own
row lays it. It PROVES before it writes, on the DRAWN pictures: every two cells of a row differ; each key
differs before and after; the wired still of each key is equal, px for px, to the same tick handed by hand,
and the first tick after the fade is the bare floor; the paint falls from state to state; no key after the
cure comes nearer the snag's middle than the live cue (NEAR px of slack); the last key after the cure holds
no px of the live cue's pale colour, and before it it held some. The two colours are read from the live
still: the two most frequent colours among the px that are not the bare floor's.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from differ import refuse_equal  # noqa: E402

PAPER, INK, FAINT = (246, 244, 238), (22, 22, 26), (96, 96, 104)
MOST_BYTES = 3_000_000
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own: the grid of `find` in px; how far from the window's middle (the rider) a place keeps, in L;
# how far about the snag a cell shows, in the snag's radius; the gap between cells in px; how many times a
# close cell is laid; the sheet's margin in px.
GRID, CLEAR, REACH, GAP, TIMES, EDGE = 12, 3.0, 1.5, 10, 3, 24
# `pair`'s own: the slack of "no nearer the middle than the live cue", in px of the still.
NEAR = 1.5
EST = {"dark": "darkest", "pale": "palest"}
WINDOWS = {"wide": "computer", "phoneUpright": "upright phone", "phoneSideways": "sideways phone", "ipad": "iPad"}


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        t = (line + " " + word).strip()
        if draw.textlength(t, font=f) <= width:
            line = t
        else:
            lines.append(line)
            line = word
    return lines + [line] if line else lines


def find(argv):
    if len(argv) != 3:
        raise SystemExit(__doc__)
    still, floors, out = argv
    fact = next(s for s in json.load(open(floors))["stills"] if os.path.basename(s["file"]) == os.path.basename(still))
    px, r = fact["pxPerL"], fact["card"]["radius"] * fact["pxPerL"]
    light = np.asarray(Image.open(still).convert("L"), dtype=np.float64)
    h, w = light.shape
    acc = np.concatenate([np.zeros((h, 1)), np.cumsum(light, axis=1)], axis=1)
    rows = [(dy, int(np.sqrt(r * r - dy * dy))) for dy in range(-int(r), int(r) + 1)]
    count = sum(2 * half + 1 for _, half in rows)
    keep = int(r * REACH) + 1
    best = {}
    for cy in range(keep, h - keep, GRID):
        for cx in range(keep, w - keep, GRID):
            if np.hypot(cx - w / 2, cy - h / 2) < CLEAR * px:
                continue
            mean = sum(acc[cy + dy, cx + half + 1] - acc[cy + dy, cx - half] for dy, half in rows) / count
            for name, better in (("dark", lambda a, b: a < b), ("pale", lambda a, b: a > b)):
                if name not in best or better(mean, best[name][0]):
                    best[name] = (mean, cx, cy)
    places = {}
    for name, (mean, cx, cy) in best.items():
        # The window looks at the world's origin in the floor's still.
        places[name] = {"floor": fact["floor"], "x": round((cx - w / 2) / px, 4), "y": round((cy - h / 2) / px, 4), "light": round(mean, 2), "px": [cx, cy]}
        print(f"snag sheet: find: the {EST[name]} disk of a snag ({r:.1f} px) on {still}, {CLEAR} L or more from the rider: mean lightness {mean:.2f} of 255 at {cx}, {cy} px; in L of the world {places[name]['x']}, {places[name]['y']}")
    json.dump(places, open(out, "w"), indent=1)


def sheet(argv):
    p = argparse.ArgumentParser()
    p.add_argument("facts")
    p.add_argument("--window", required=True)
    p.add_argument("--out", required=True)
    a = p.parse_args(argv)
    facts = json.load(open(a.facts))
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(HERE))))
    stills = [s for s in facts["stills"] if s["window"] == a.window]
    if not stills:
        raise SystemExit(f"snag sheet: no still of the window {a.window} in {a.facts}")
    card = stills[0]["card"]
    per_key = card["fade"] // 3
    # The first tick of each key, as the stills' tool says the painter wore it.
    keys = {}
    for s in stills:
        if s["key"] is not None and (s["key"] not in keys or s["fade"] < keys[s["key"]]):
            keys[s["key"]] = s["fade"]
    if sorted(keys) != [0, 1, 2]:
        raise SystemExit(f"snag sheet: the stills hold the keys {sorted(keys)}, not three")
    words = ["tips unhook", "fold", "flat leaf scraps"]
    cols = [("live", "LIVE (as the game paints it)")] + [(f"fade-{keys[k]:02d}", f"KEY {k + 1}: {words[k]}") for k in range(3)] + [("bare", "AFTER (the floor alone)")]
    log, rows = [], []
    for name in ("dark", "pale"):
        cells = []
        for shot, _ in cols:
            s = next((x for x in stills if x["name"] == name and x["shot"] == shot), None)
            if s is None:
                raise SystemExit(f"snag sheet: no still {name} {a.window} {shot}")
            im = np.asarray(Image.open(os.path.join(root, s["file"])).convert("RGB"))
            cx, cy, r = s["at"]["x"], s["at"]["y"], s["card"]["radius"] * s["pxPerL"]
            half = int(round(r * REACH))
            x0, y0 = int(round(cx)) - half, int(round(cy)) - half
            if x0 < 0 or y0 < 0 or x0 + 2 * half > im.shape[1] or y0 + 2 * half > im.shape[0]:
                raise SystemExit(f"snag sheet: the cell about {name} {a.window} leaves the window")
            cells.append((shot, im[y0:y0 + 2 * half, x0:x0 + 2 * half], r, half, s))
        log += refuse_equal([(f"{name} {a.window} {shot}", c) for shot, c, *_ in cells], "snag sheet")
        bare = cells[-1][1]
        measures = []
        for shot, c, r, half, s in cells[:-1]:
            ys, xs = np.nonzero(np.any(c != bare, axis=-1))
            far = float(np.max(np.hypot(xs - half + 0.5, ys - half + 0.5))) if xs.size else 0.0
            measures.append((int(xs.size), far, far / r))
            log.append(f"snag sheet: measure: {name} {a.window} {shot}: {xs.size} px are not the bare floor's, the farthest {far:.1f} px from the middle ({far / r:.2f} of the snag's radius, {r:.1f} px)")
        counts = [m[0] for m in measures]
        if not all(counts[i] > counts[i + 1] > 0 for i in range(len(counts) - 1)):
            raise SystemExit(f"snag sheet: REFUSED: the paint does not fall from state to state on {name} {a.window}: {counts}")
        rows.append((name, cells, measures))

    half = rows[0][1][0][3]
    cell, big = 2 * half, 2 * half * TIMES
    width = EDGE * 2 + len(cols) * big + (len(cols) - 1) * GAP
    f_title, f_head, f_text, f_small = font(30, True), font(20, True), font(18), font(16)
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    px = stills[0]["pxPerL"]
    notes = [
        f"HELD: a dev page, HAND-SET, not the game. The snag is laid by the fields the land rule lays it by; no carrier stands and nothing is slowed. "
        f"Its fade's endAt and keptUntil are handed BY HAND (the scene's row O1898 writes them; it is not on main). NOTHING IS WIRED: FADE.inGame is false, the game's row lays a patch in its fade as it stood live.",
        f"The plan (ENEMIES-behaviours.md l.543, l.544): \"0.30 s harmless fade; tips unhook, fold and become flat leaf scraps\"; \"3 / 1 / 3 overlay keys\". "
        f"The fade is {card['fade']} ticks of the rules ({card['fade'] / card['hz']:.2f} s); each key is worn {per_key} ticks ({per_key / card['hz']:.2f} s), a step and no tween; then the floor alone.",
        f"The {WINDOWS.get(a.window, a.window)} window, {stills[0]['width']} x {stills[0]['height']}, {px:.1f} px to one L; the snag's radius {card['radius']} L. "
        f"The floor is land 1's (no pack of land 2, the snag's land, stands); the tell and the live snag are one picture (the plain broken rim is steady). Drawn in {facts['drawing']}.",
        "Each row: 300 percent (nearest pixel) above, 100 percent (true size) below. PROVED by the script before it wrote: every two cells of a row differ, and the px that are not the bare floor's fall from state to state.",
    ]
    wrapped = [wrap(probe, n, f_text, width - EDGE * 2) for n in notes]
    head_h = 46 + sum(len(w) * 24 + 8 for w in wrapped) + 8
    row_h = 30 + 26 + big + GAP + cell + 26 + 18
    height = EDGE + head_h + len(rows) * row_h + EDGE
    out = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(out)
    title = f"Dusk Knight - the Briar Snag's harmless fade, three keys (HELD: a dev page) - {WINDOWS.get(a.window, a.window)}"
    if d.textlength(title, font=f_title) > width - EDGE * 2:
        raise SystemExit("snag sheet: the title is longer than the sheet is wide")
    d.text((EDGE, EDGE), title, font=f_title, fill=INK)
    y = EDGE + 46
    for w in wrapped:
        for line in w:
            d.text((EDGE, y), line, font=f_text, fill=INK)
            y += 24
        y += 8
    y += 8
    for name, cells, measures in rows:
        d.text((EDGE, y), f"On the {EST[name]} place of the floor", font=f_head, fill=INK)
        y += 30
        for i, (shot, label) in enumerate(cols):
            x = EDGE + i * (big + GAP)
            if d.textlength(label, font=f_text) > big:
                raise SystemExit(f"snag sheet: the label \"{label}\" is longer than its cell is wide")
            d.text((x, y), label, font=f_text, fill=INK)
        y += 26
        for i, (shot, c, r, h2, s) in enumerate(cells):
            x = EDGE + i * (big + GAP)
            out.paste(Image.fromarray(c).resize((big, big), Image.NEAREST), (x, y))
            out.paste(Image.fromarray(c), (x, y + big + GAP))
            word = f"{measures[i][0]} px changed, to {measures[i][2]:.2f} of the radius" if i < len(measures) else "the floor the others are read against"
            d.text((x + cell + 12, y + big + GAP + 4), "100 percent", font=f_small, fill=FAINT)
            for k, line in enumerate(wrap(d, word, f_small, big - cell - 16)):
                d.text((x + cell + 12, y + big + GAP + 28 + k * 20), line, font=f_small, fill=FAINT)
        y += big + GAP + cell + 26 + 18
    os.makedirs(a.out, exist_ok=True)
    path = os.path.join(a.out, f"Dusk Knight - the Briar Snags harmless fade three keys HELD {WINDOWS.get(a.window, a.window)} - {width}x{height}.png")
    out.save(path, optimize=True)
    size = os.path.getsize(path)
    if size >= MOST_BYTES:
        os.remove(path)
        raise SystemExit(f"snag sheet: REFUSED: the sheet is {size} bytes, 3 MB or more")
    for line in log:
        print(line)
    print(f"snag sheet: {path}: {width} x {height}, {size} bytes")


def cell_of(root, stills, name, window, shot):
    """The cell about the snag on a still: its pixels, the snag's radius in px, the cell's half, the still's facts."""
    s = next((x for x in stills if x["name"] == name and x["shot"] == shot), None)
    if s is None:
        raise SystemExit(f"snag sheet: no still {name} {window} {shot}")
    im = np.asarray(Image.open(os.path.join(root, s["file"])).convert("RGB"))
    cx, cy, r = s["at"]["x"], s["at"]["y"], s["card"]["radius"] * s["pxPerL"]
    half = int(round(r * REACH))
    x0, y0 = int(round(cx)) - half, int(round(cy)) - half
    if x0 < 0 or y0 < 0 or x0 + 2 * half > im.shape[1] or y0 + 2 * half > im.shape[0]:
        raise SystemExit(f"snag sheet: the cell about {name} {window} leaves the window")
    return im[y0:y0 + 2 * half, x0:x0 + 2 * half], r, half, s


def changed(c, bare, half):
    """Of a cell against the bare floor: the mask of the px that changed, how many, the farthest and the nearest from the middle in px."""
    mask = np.any(c != bare, axis=-1)
    ys, xs = np.nonzero(mask)
    if not xs.size:
        return mask, 0, 0.0, 0.0
    d = np.hypot(xs - half + 0.5, ys - half + 0.5)
    return mask, int(xs.size), float(d.max()), float(d.min())


def pair(argv):
    p = argparse.ArgumentParser()
    p.add_argument("before")
    p.add_argument("after")
    p.add_argument("--window", required=True)
    p.add_argument("--out", required=True)
    a = p.parse_args(argv)
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(HERE))))
    sets = {}
    for word, path in (("before", a.before), ("after", a.after)):
        facts = json.load(open(path))
        stills = [s for s in facts["stills"] if s["window"] == a.window]
        if not stills:
            raise SystemExit(f"snag sheet: no still of the window {a.window} in {path}")
        sets[word] = (facts, stills)
    stills_b, stills_a = sets["before"][1], sets["after"][1]
    card = stills_a[0]["card"]
    if stills_b[0]["card"] != card or stills_b[0]["pxPerL"] != stills_a[0]["pxPerL"]:
        raise SystemExit("snag sheet: the two sets are not of one card and one window")
    per_key = card["fade"] // 3
    ticks = [k * per_key for k in range(3)]
    for k, t in enumerate(ticks):
        for word, stills in (("before", stills_b), ("after", stills_a)):
            got = [s["key"] for s in stills if s["shot"] == f"fade-{t:02d}"]
            if not got or any(g != k for g in got):
                raise SystemExit(f"snag sheet: {word}: the painter did not wear key {k + 1} on the tick {t} by hand: {got}")
    words = ["tips unhook", "fold", "flat leaf scraps"]
    cols_b = [("live", "LIVE")] + [(f"fade-{t:02d}", f"KEY {k + 1}: {words[k]}") for k, t in enumerate(ticks)] + [("bare", "AFTER (the floor alone)")]
    cols_a = [("last", "LIVE, its last tick")] + [(f"wired-{t:02d}", f"KEY {k + 1}: {words[k]}") for k, t in enumerate(ticks)] + [("wired-after", "AFTER (the floor alone)")]
    log, rows = [], []
    for name in ("dark", "pale"):
        bare, _, half, _ = cell_of(root, stills_a, name, a.window, "bare")
        bare_b = cell_of(root, stills_b, name, a.window, "bare")[0]
        if not np.array_equal(bare, bare_b):
            raise SystemExit(f"snag sheet: REFUSED: the bare floor of {name} {a.window} is not the same before and after")
        before = [(shot, *cell_of(root, stills_b, name, a.window, shot)) for shot, _ in cols_b]
        after = [(shot, *cell_of(root, stills_a, name, a.window, shot)) for shot, _ in cols_a]
        log += refuse_equal([(f"before {name} {a.window} {shot}", c) for shot, c, *_ in before], "snag sheet")
        log += refuse_equal([(f"after {name} {a.window} {shot}", c) for shot, c, *_ in after], "snag sheet")
        for k in range(3):
            log += refuse_equal([(f"before {name} {a.window} key {k + 1}", before[k + 1][1]), (f"after {name} {a.window} key {k + 1}", after[k + 1][1])], "snag sheet")
        # WIRED: what the scene's own listing and the game's row drew is what the door by hand draws on the same tick.
        for k, t in enumerate(ticks):
            hand = cell_of(root, stills_a, name, a.window, f"fade-{t:02d}")[0]
            if not np.array_equal(hand, after[k + 1][1]):
                raise SystemExit(f"snag sheet: REFUSED: {name} {a.window}: the wired still of the tick {t} is not the still handed by hand")
            log.append(f"snag sheet: wired: {name} {a.window}: the still of the tick {t} with nothing handed is equal, px for px, to the same tick handed by hand ({hand.shape[1]} x {hand.shape[0]} px)")
        if not np.array_equal(after[4][1], bare):
            raise SystemExit(f"snag sheet: REFUSED: {name} {a.window}: the first tick after the fade is not the bare floor")
        log.append(f"snag sheet: wired: {name} {a.window}: the first tick after the fade is the bare floor, px for px")
        # The cue's two colours, read from the live still: the two most frequent among the changed px.
        live = after[0][1]
        mask = np.any(live != bare, axis=-1)
        colours, counts = np.unique(live[mask].reshape(-1, 3), axis=0, return_counts=True)
        if len(colours) < 2:
            raise SystemExit(f"snag sheet: REFUSED: {name} {a.window}: the live cue holds fewer than two colours")
        top = colours[np.argsort(counts)[-2:]]
        dark, pale = sorted((tuple(int(v) for v in c) for c in top), key=sum)
        log.append(f"snag sheet: colours: {name} {a.window}: the live cue's dark #{dark[0]:02x}{dark[1]:02x}{dark[2]:02x} and pale #{pale[0]:02x}{pale[1]:02x}{pale[2]:02x} (the two most frequent of its {int(mask.sum())} px)")
        measured = {}
        for word, cells in (("before", before), ("after", after)):
            ms = []
            for shot, c, r, h2, s in cells[:-1]:
                m, n, far, near = changed(c, bare, half)
                pales = int(np.all(c[m] == np.array(pale, dtype=c.dtype), axis=-1).sum()) if n else 0
                ms.append((n, far / r, near / r, pales, near))
                log.append(f"snag sheet: measure: {word} {name} {a.window} {shot}: {n} px are not the bare floor's, from {near / r:.2f} to {far / r:.2f} of the snag's radius ({r:.1f} px) from its middle; {pales} of them the pale colour")
            counts2 = [m[0] for m in ms]
            if not all(counts2[i] > counts2[i + 1] > 0 for i in range(len(counts2) - 1)):
                raise SystemExit(f"snag sheet: REFUSED: the paint does not fall from state to state, {word} {name} {a.window}: {counts2}")
            measured[word] = ms
        live_near = measured["after"][0][4]
        for k in range(3):
            if measured["after"][k + 1][4] < live_near - NEAR:
                raise SystemExit(f"snag sheet: REFUSED: after the cure key {k + 1} comes nearer the middle than the live cue on {name} {a.window}: {measured['after'][k + 1][4]:.1f} px, the live cue {live_near:.1f} px")
        if measured["after"][3][3] != 0 or measured["before"][3][3] == 0:
            raise SystemExit(f"snag sheet: REFUSED: the pale px of the last key on {name} {a.window}: before {measured['before'][3][3]}, after {measured['after'][3][3]}")
        rows.append((name, "BEFORE (MARKS 105, the sheet the lead looked at; handed by hand)", cols_b, before, measured["before"]))
        rows.append((name, "AFTER (the two cures; NOTHING handed: the scene's own listing, the game's own row)", cols_a, after, measured["after"]))

    half = rows[0][3][0][3]
    cell, big = 2 * half, 2 * half * TIMES
    width = EDGE * 2 + 5 * big + 4 * GAP
    f_title, f_head, f_text, f_small = font(30, True), font(20, True), font(18), font(16)
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    px = stills_a[0]["pxPerL"]
    notes = [
        "HELD: a dev page, not the game: no Briar Snag stands in a land that can be played (no pack of land 2), so the snag is laid by hand, by the fields the land rule lays it by, on land 1's floor. No carrier stands and nothing is slowed.",
        "BEFORE: the keys as on the sheet of MARKS 105, the fade's endAt and keptUntil handed by hand. AFTER: the lead's two cures of Dec 7, 2026, 2:33 AM MT ((1) the pieces shrink IN PLACE, each on the radius it stood at; (2) key 3 flat and dull, no pale core) "
        "and the WIRING: nothing is handed; the page takes the snag off the state as the rules do at the end of its live time, the scene lists its fade itself (its row O1898) and the game's own row lays the keys (FADE.inGame is true).",
        f"The fade is {card['fade']} ticks of the rules ({card['fade'] / card['hz']:.2f} s); each key is worn {per_key} ticks, a step and no tween; then the floor alone. "
        f"The {WINDOWS.get(a.window, a.window)} window, {stills_a[0]['width']} x {stills_a[0]['height']}, {px:.1f} px to one L; the snag's radius {card['radius']} L. Drawn in {sets['after'][0]['drawing']}.",
        "Each cell: 300 percent (nearest pixel) above, 100 percent (TRUE SIZE) below. PROVED by the script on the drawn pictures before it wrote: every two cells of a row differ; each key differs before and after; "
        "each AFTER key is equal, px for px, to the same tick handed by hand, and the first tick after the fade to the bare floor; the paint falls from state to state; "
        f"no AFTER key comes nearer the snag's middle than the live cue ({NEAR} px of slack); the AFTER key 3 holds no px of the cue's pale colour (an exact colour, read from the live still: the two most frequent colours of its changed px).",
    ]
    wrapped = [wrap(probe, n, f_text, width - EDGE * 2) for n in notes]
    head_h = 46 + sum(len(w) * 24 + 8 for w in wrapped) + 8
    row_h = 30 + 26 + big + GAP + cell + 26 + 18
    height = EDGE + head_h + len(rows) * row_h + EDGE
    out = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(out)
    title = f"Dusk Knight - the Briar Snag's fade, before and after the two cures (HELD: a dev page) - {WINDOWS.get(a.window, a.window)}"
    if d.textlength(title, font=f_title) > width - EDGE * 2:
        raise SystemExit("snag sheet: the title is longer than the sheet is wide")
    d.text((EDGE, EDGE), title, font=f_title, fill=INK)
    y = EDGE + 46
    for w in wrapped:
        for line in w:
            d.text((EDGE, y), line, font=f_text, fill=INK)
            y += 24
        y += 8
    y += 8
    for name, word, cols, cells, ms in rows:
        head = f"On the {EST[name]} place of the floor: {word}"
        if d.textlength(head, font=f_head) > width - EDGE * 2:
            raise SystemExit(f"snag sheet: the row's head \"{head}\" is longer than the sheet is wide")
        d.text((EDGE, y), head, font=f_head, fill=INK)
        y += 30
        for i, (shot, label) in enumerate(cols):
            if d.textlength(label, font=f_text) > big:
                raise SystemExit(f"snag sheet: the label \"{label}\" is longer than its cell is wide")
            d.text((EDGE + i * (big + GAP), y), label, font=f_text, fill=INK)
        y += 26
        for i, (shot, c, r, h2, s) in enumerate(cells):
            x = EDGE + i * (big + GAP)
            out.paste(Image.fromarray(c).resize((big, big), Image.NEAREST), (x, y))
            out.paste(Image.fromarray(c), (x, y + big + GAP))
            text = f"{ms[i][0]} px changed, from {ms[i][2]:.2f} to {ms[i][1]:.2f} of the radius; {ms[i][3]} pale" if i < len(ms) else "the floor the others are read against"
            d.text((x + cell + 12, y + big + GAP + 4), "100 percent, true size", font=f_small, fill=FAINT)
            for k, line in enumerate(wrap(d, text, f_small, big - cell - 16)):
                d.text((x + cell + 12, y + big + GAP + 28 + k * 20), line, font=f_small, fill=FAINT)
        y += big + GAP + cell + 26 + 18
    os.makedirs(a.out, exist_ok=True)
    path = os.path.join(a.out, f"Dusk Knight - the Briar Snags fade before and after the two cures HELD {WINDOWS.get(a.window, a.window)} - {width}x{height}.png")
    out.save(path, optimize=True)
    size = os.path.getsize(path)
    if size >= MOST_BYTES:
        os.remove(path)
        raise SystemExit(f"snag sheet: REFUSED: the sheet is {size} bytes, 3 MB or more")
    for line in log:
        print(line)
    print(f"snag sheet: {path}: {width} x {height}, {size} bytes")


def main():
    argv = sys.argv[1:]
    modes = {"find": find, "sheet": sheet, "pair": pair}
    if not argv or argv[0] not in modes:
        raise SystemExit(__doc__)
    modes[argv[0]](argv[1:])


if __name__ == "__main__":
    main()
