"""The sheet of the Dead Fuse's neutral spark: as built beside two cures (Q6's proof; HAND-SET).

    python3 src/world/marks/dev/spark-sheet.py find <floor.png> <FLOORS.json> <PLACES.json>
    python3 src/world/marks/dev/spark-sheet.py sheet <FACTS.json> --name dark --window wide --out <folder>

The lead's ruling of Dec 6, 2026, 6:58 AM MT: the Dead Fuse's neutral spark "reads as dominoes": "a sheet
first: the spark as built beside one or two cures at 100 and 300 percent on the palest and darkest floor,
nothing wired". The stills are dev/spark-still.mjs's.

`find`: the darkest and the palest place of a pop's size on a still of the bare floor (the mean lightness
of the pop's disk, on a grid of GRID px, the disk whole in the window and clear of the rider in its middle),
written as places in L of the world for the stills' tool.

`sheet` (--part link or heap: the link's rows with the heap's middle, or the heap's two rows at 100 percent,
where the whole is 3 MB or more): for one
place and window, the three looks side by side (as built, the two cures): a chain's link on
three ticks at 100 percent, its last tick at 300 percent, the heap at 100 percent, the heap under a danger
ring, the heap's middle at 300 percent. It PROVES before it writes (the lead's rule of Dec 3, 2026, 11:33
PM MT; dev/differ.py, refuse_equal): every two cells it lays side by side differ, and each differs from the
bare floor; and it MEASURES on the stills what its words claim of a size: the box of the pixels a look
changed against the bare floor, in px and in the pop's radius. Every number is read from the pictures or
from FACTS.json; none is a number of the game. Reads PIL and numpy.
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

PAPER, INK = (246, 244, 238), (22, 22, 26)
MOST_BYTES = 3_000_000
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own: the grid of `find` in px and how far from the window's middle (the rider) a place keeps, in
# the pop's radius; how far about a pop a link's cell shows and how far about the heap its cell, in the
# pop's radius; the gap between cells in px; how many times a close cell is laid.
GRID, CLEAR, LINK, HEAP, GAP, TIMES = 12, 2.0, 0.95, 2.45, 10, 3
LOOKS = [("built", "AS BUILT (paint.ts, the form spark)"), ("pointed", "CURE 1, HAND-SET: each ray a dart, pointing outward"), ("small", "CURE 2, HAND-SET: each ray a lozenge, on a star half as large")]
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
    # The sums of every box, for the disk's mean by its rows.
    acc = np.concatenate([np.zeros((h, 1)), np.cumsum(light, axis=1)], axis=1)
    rows = [(dy, int(np.sqrt(r * r - dy * dy))) for dy in range(-int(r), int(r) + 1)]
    count = sum(2 * half + 1 for _, half in rows)
    best = {}
    for cy in range(int(r) + 1, h - int(r) - 1, GRID):
        for cx in range(int(r) + 1, w - int(r) - 1, GRID):
            if np.hypot(cx - w / 2, cy - h / 2) < CLEAR * r:
                continue
            mean = sum(acc[cy + dy, cx + half + 1] - acc[cy + dy, cx - half] for dy, half in rows) / count
            for name, better in (("dark", lambda a, b: a < b), ("pale", lambda a, b: a > b)):
                if name not in best or better(mean, best[name][0]):
                    best[name] = (mean, cx, cy)
    places = {}
    for name, (mean, cx, cy) in best.items():
        # The window looks at the world's origin in the floor's still.
        places[name] = {"floor": fact["floor"], "x": round((cx - w / 2) / px, 4), "y": round((cy - h / 2) / px, 4), "light": round(mean, 2), "px": [cx, cy]}
        print(f"spark sheet: find: the {EST[name]} disk of a pop ({r:.1f} px) on {still}: mean lightness {mean:.2f} of 255 at {cx}, {cy} px; in L of the world {places[name]['x']}, {places[name]['y']}")
    json.dump(places, open(out, "w"), indent=1)


def changed_box(a, b):
    """The box of the pixels of `a` that are not `b`'s, as x0, y0, x1, y1; None where there is none."""
    ys, xs = np.nonzero(np.any(a != b, axis=-1))
    return None if xs.size == 0 else (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))


def sheet(argv):
    p = argparse.ArgumentParser()
    p.add_argument("facts")
    p.add_argument("--name", required=True)
    p.add_argument("--window", required=True)
    p.add_argument("--places")
    p.add_argument("--out", required=True)
    p.add_argument("--part", default="whole", choices=["whole", "link", "heap"])
    a = p.parse_args(argv)
    data = json.load(open(a.facts))
    stills = [s for s in data["stills"] if s["name"] == a.name and s["window"] == a.window]
    if not stills:
        raise SystemExit(f"spark sheet: FACTS names no still of {a.name} in the window {a.window}")
    base = os.path.dirname(os.path.abspath(a.facts))
    one = stills[0]
    card, px = one["card"], one["pxPerL"]
    cx, cy = one["at"]["x"], one["at"]["y"]
    r = card["radius"] * px
    steps = sorted({s["step"] for s in stills if s["shot"].startswith("link-")})

    def still(look, shot):
        s = next(s for s in stills if s["look"] == look and s["shot"] == shot)
        return Image.open(os.path.join(base, os.path.basename(s["file"]))).convert("RGB")

    def crop(im, about):
        half = int(round(about * r))
        return im.crop((int(round(cx)) - half, int(round(cy)) - half, int(round(cx)) + half, int(round(cy)) + half))

    bare = still("built", "bare")
    proof, measures = [], []
    cells = {}
    for look, _ in LOOKS:
        for st in steps:
            cells[(look, f"link-{st:02d}")] = crop(still(look, f"link-{st:02d}"), LINK)
        cells[(look, "heap")] = crop(still(look, "heap"), HEAP)
        cells[(look, "washed")] = crop(still(look, "washed"), HEAP)
        last = crop(still(look, f"link-{steps[-1]:02d}"), LINK)
        cells[(look, "close")] = last.resize((last.width * TIMES, last.height * TIMES), Image.NEAREST)
        mid = crop(still(look, "heap"), LINK)
        cells[(look, "heap-close")] = mid.resize((mid.width * TIMES, mid.height * TIMES), Image.NEAREST)
        # The size the words claim, measured: the box of what the look changed on the link's last tick.
        box = changed_box(np.asarray(still(look, f"link-{steps[-1]:02d}")), np.asarray(bare))
        if box is None:
            raise SystemExit(f"spark sheet: REFUSED: {look} on the link's last tick is the bare floor")
        measures.append((look, box[2] - box[0] + 1, box[3] - box[1] + 1))
    bare_link, bare_heap = np.asarray(crop(bare, LINK)), np.asarray(crop(bare, HEAP))
    # The proof: every two looks of a shot differ; the three ticks of a look differ; the heap and the heap washed differ; each differs from the floor.
    for shot in [f"link-{st:02d}" for st in steps] + ["heap", "washed"]:
        named = [(f"{look} {shot}", np.asarray(cells[(look, shot)])) for look, _ in LOOKS]
        proof += refuse_equal(named + [("the bare floor", bare_heap if shot in ("heap", "washed") else bare_link)], "spark sheet")
    for look, _ in LOOKS:
        proof += refuse_equal([(f"{look} link-{st:02d}", np.asarray(cells[(look, f"link-{st:02d}")])) for st in steps], "spark sheet")
        proof += refuse_equal([(f"{look} heap", np.asarray(cells[(look, "heap")])), (f"{look} washed", np.asarray(cells[(look, "washed")]))], "spark sheet")

    link_w = cells[("built", "link-00")].width
    col_w = max(len(steps) * link_w + (len(steps) - 1) * GAP, cells[("built", "heap")].width, cells[("built", "close")].width)
    width = GAP + len(LOOKS) * (col_w + GAP)
    f_title, f_head, f_small = font(22, True), font(16, True), font(13)
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    light = None
    if a.places:
        light = json.load(open(a.places)).get(a.name, {}).get("light")
    hz = card["hz"]
    title = f"Dead Fuse: the neutral spark as built beside two cures. HAND-SET on a dev page, nothing wired. {WINDOWS.get(a.window, a.window)} {one['width']}x{one['height']}, the {EST.get(a.name, a.name)} floor of {one['floor'].split('.')[0]}"
    head = [
        f"The {EST.get(a.name, a.name)} place of a pop's size on the dev page's floor" + (f" (mean lightness {light} of 255, read from the still)" if light is not None else "") + f". {px:.2f} px to one L; the pop's radius {card['radius']} L = {r:.1f} px. No Sapper, no body, no puff, no grit: the mark alone, laid by the rules' own call.",
        f"Drawn in {data['drawing']} ({data['browser']}). A cure changes the PIECE only: the cue's two colours, the count of rays, their bearings and their growth are the game's.",
    ]
    rows = [
        (f"A CHAIN'S LINK AT 100 PERCENT: tick {steps[0]} (its Sapper died), tick {steps[1]} (the delay of {card['delay']} ticks is over: it goes off), tick {steps[2]} (its last; {hz} ticks a second)",
         [[(f"tick {st}", cells[(look, f'link-{st:02d}')]) for st in steps] for look, _ in LOOKS]),
        (f"THE SAME LINK ON ITS LAST TICK AT {TIMES * 100} PERCENT (each pixel laid {TIMES} by {TIMES})", [[("", cells[(look, "close")])] for look, _ in LOOKS]),
        (f"A HEAP AT 100 PERCENT, {card['delay'] + card['strike'] // 2} ticks after its first pop: a ring of 6 links in their strike, a ring of 12 in their delay (the first pop is spent)", [[("", cells[(look, "heap")])] for look, _ in LOOKS]),
        ("THE SAME HEAP, A DANGER RING IN ITS TELL LAID AFTER THE POPS, over its right half", [[("", cells[(look, "washed")])] for look, _ in LOOKS]),
        (f"THE HEAP'S MIDDLE AT {TIMES * 100} PERCENT", [[("", cells[(look, "heap-close")])] for look, _ in LOOKS]),
    ]
    # A sheet too heavy whole is written in two: the link's rows with the heap's middle, the heap's two rows at 100 percent (the proof is of every cell either way).
    rows = {"whole": rows, "link": rows[:2] + rows[4:], "heap": rows[2:4]}[a.part]
    foot = ["MEASURED on these stills (the box of the pixels a look changed against the bare floor, the link's last tick): "
            + "; ".join(f"{look} {w} x {h} px = {w / r:.2f} x {h / r:.2f} of the pop's radius" for look, w, h in measures) + ".",
            f"PROVED before this sheet was written: {len(proof)} pairs of the cells of this place and window differ pixel for pixel (every two looks of a shot, the three ticks of a look, the heap bare and washed, each against the bare floor)."]
    height = GAP
    title_lines = wrap(probe, title, f_title, width - 2 * GAP)
    height += 28 * len(title_lines)
    head_lines = [ln for t in head for ln in wrap(probe, t, f_small, width - 2 * GAP)]
    height += 17 * len(head_lines) + GAP + 22
    for words, cols in rows:
        height += 22 * len(wrap(probe, words, f_head, width - 2 * GAP)) + 4
        height += (18 if cols[0][0][0] else 0) + max(c.height for col in cols for _, c in col) + GAP
    foot_lines = [ln for t in foot for ln in wrap(probe, t, f_small, width - 2 * GAP)]
    height += 17 * len(foot_lines) + GAP
    out_im = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(out_im)
    y = GAP
    for ln in title_lines:
        d.text((GAP, y), ln, font=f_title, fill=INK)
        y += 28
    for ln in head_lines:
        d.text((GAP, y), ln, font=f_small, fill=INK)
        y += 17
    y += GAP
    for k, (_, words) in enumerate(LOOKS):
        d.text((GAP + k * (col_w + GAP), y), words, font=f_head, fill=INK)
    y += 22
    for words, cols in rows:
        for ln in wrap(probe, words, f_head, width - 2 * GAP):
            d.text((GAP, y), ln, font=f_head, fill=INK)
            y += 22
        y += 4
        labelled = 18 if cols[0][0][0] else 0
        for k, col in enumerate(cols):
            x = GAP + k * (col_w + GAP)
            for label, c in col:
                if label:
                    d.text((x, y), label, font=f_small, fill=INK)
                out_im.paste(c, (x, y + labelled))
                x += c.width + GAP
        y += labelled + max(c.height for col in cols for _, c in col) + GAP
    for ln in foot_lines:
        d.text((GAP, y), ln, font=f_small, fill=INK)
        y += 17
    os.makedirs(a.out, exist_ok=True)
    part = {"whole": "", "link": ", a link and the heap's middle", "heap": ", the heap"}[a.part]
    out = os.path.join(a.out, f"Dusk Knight - Dead Fuse neutral spark as built beside two cures hand-set, the {EST.get(a.name, a.name)} floor, {WINDOWS.get(a.window, a.window)}{part} - {out_im.width}x{out_im.height}.png")
    out_im.save(out, optimize=True)
    size = os.path.getsize(out)
    for ln in proof:
        print(ln)
    for look, w, h in measures:
        print(f"spark sheet: measured: {look}: the link's last tick changed a box of {w} x {h} px = {w / r:.2f} x {h / r:.2f} of the pop's radius")
    if size >= MOST_BYTES:
        os.remove(out)
        raise SystemExit(f"spark sheet: REFUSED: the sheet is {size} bytes, {MOST_BYTES} or more: no proof over 3 MB")
    print(f"spark sheet: {out} {size} bytes; {len(proof)} pairs differ")


def main():
    argv = sys.argv[1:]
    ways = {"find": find, "sheet": sheet}
    if not argv or argv[0] not in ways:
        raise SystemExit(__doc__)
    ways[argv[0]](argv[1:])


if __name__ == "__main__":
    main()
