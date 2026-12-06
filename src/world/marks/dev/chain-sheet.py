"""The sheets of a reverse cone with a disk at the rider (the Ashen Monarch's A6 Hung Chain), from the stills
of dev/sweep-still.mjs --set chain (the lead's ruling of Dec 6, 2026, 4:36 AM MT: "A6 Hung Chain's cone: SWEPT,
the strike's blade decides, the card's two notches kept on it; say on its sheet how the two notches read beside
the moving edge at 100 percent on the upright phone"; his word of 6:58 AM MT: "offer one cure on the next sheet"
of the edge's line beside the far rim reading as a doubled rim).

    python3 src/world/marks/dev/chain-sheet.py --stills <dir> --window wide|phoneUpright --card A6
        --sheet tell|strike --tree "<what the tree is>" --out <dir> [--hand "..."] [--body "..."]

`tell`: the tell as the game draws it today and hand-set, whole; the notches beside the moving edge at true
size; the far rim as built and with the one cure, at true size and three times. `strike`: the strike as the
game draws it today and hand-set. Every set laid side by side is proved to differ first (differ.py,
refuse_equal): no sheet is written where two of its pictures are one. Every place is read from FACTS.json
(the stills' own); the sheet types no number of the game. Reads PIL and numpy.
"""
import argparse
import io
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from differ import refuse_equal  # noqa: E402

MOST_BYTES = 3_000_000
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own, in L where a length: how far about the two marks a whole cell shows; the gap between cells
# in px; the sizes a whole cell may be laid at; a close cell about the notches (along the rim, across it),
# about the disk's notch and about the far rim; how many times the far rim's close is laid.
ABOUT_L, GAP, SIZES, NOTCH_L, DISK_L, RIM_L, TIMES = 0.7, 10, (1, 0.8, 0.66, 0.5, 0.4, 0.33), (3.4, 1.9), (2.2, 1.3), (2.0, 1.4), 3
WINDOWS = {"wide": "computer, the closer view the level starts at", "phoneUpright": "upright phone"}
TODAY = [0, 25, 50, 75, 100]
BUILT = [0, 25, 50, 75, 100]
BESIDE = [40, 44, 50, 56]
RIM = [90, 95, 97, 100]
SPENT = [0, 15, 45, 65, 80, 100]
INK, DIM, PAPER = (235, 235, 235), (170, 170, 170), (24, 24, 28)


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
    if line:
        lines.append(line)
    return lines


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stills", required=True)
    ap.add_argument("--window", required=True)
    ap.add_argument("--card", required=True)
    ap.add_argument("--sheet", required=True, choices=["tell", "strike"])
    ap.add_argument("--tree", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--hand", default="HAND-SET: no builder writes the words yet")
    ap.add_argument("--body", default="")
    a = ap.parse_args()
    facts = json.load(open(os.path.join(a.stills, "FACTS.json")))
    rows = {s["shot"]: s for s in facts["stills"] if s["window"] == a.window and s["card"] == a.card}
    if not rows:
        raise SystemExit(f"chain sheet: no still of the window {a.window} and the card {a.card} in {a.stills}")
    one = next(iter(rows.values()))
    W, H, px = one["width"], one["height"], one["pxPerL"]
    if not one.get("disk"):
        raise SystemExit("chain sheet: the card has no disk at the rider")

    def still(shot):
        if shot not in rows:
            raise SystemExit(f"chain sheet: the still {shot} was not shot")
        return np.array(Image.open(os.path.join(a.stills, os.path.basename(rows[shot]["file"]))).convert("RGB"))

    apex, rider, mid, leaves = one["apex"], one["rider"], one["mid"], one["leaves"]
    disk = one["disk"] * px
    xs = [p["x"] for p in (apex, mid, one["enters"], leaves)] + [rider["x"] - disk, rider["x"] + disk]
    ys = [p["y"] for p in (apex, mid, one["enters"], leaves)] + [rider["y"] - disk, rider["y"] + disk]
    pad = ABOUT_L * px
    box = (max(0, int(min(xs) - pad)), max(0, int(min(ys) - pad)), min(W, int(max(xs) + pad)), min(H, int(max(ys) + pad)))

    def cut(arr, b=box):
        return arr[b[1]:b[3], b[0]:b[2]]

    def about(c, size_l, tall):
        w, h = (size_l[1], size_l[0]) if tall else size_l
        x0, y0 = int(c[0] - w * px / 2), int(c[1] - h * px / 2)
        b = (max(0, x0), max(0, y0), min(W, x0 + int(w * px)), min(H, y0 + int(h * px)))
        return b

    # The cone's rim at its middle line runs up the screen where the cone points along it (the wide window).
    along_x = abs(mid["x"] - apex["x"]) > abs(mid["y"] - apex["y"])
    notch_box = about((mid["x"], mid["y"]), NOTCH_L, along_x)
    disk_box = about((rider["x"], rider["y"] - disk), DISK_L, False)
    far = ((apex["x"] + leaves["x"]) / 2, (apex["y"] + leaves["y"]) / 2)
    rim_box = about(far, RIM_L, False)

    said = []
    who = "chain sheet"
    sections = []  # (title, [(caption, array)], scale: None the whole cells' size, else times laid, nearest)
    tell_ticks, strike_ticks, hz = one["tellTicks"], one["strikeTicks"], one["hz"]
    if a.sheet == "tell":
        today = [(f"today, {s} of 100", cut(still(f"today-{s:02d}"))) for s in TODAY]
        built = [(f"hand-set, {s} of 100", cut(still(f"built-{s:02d}"))) for s in BUILT]
        said += refuse_equal(today + built, who)
        sections.append((f"THE TELL AS THE GAME DRAWS IT TODAY ({tell_ticks} ticks at {hz} a second): the disk's inner ring closes, the cone wears its crescent; no notch", today, None))
        sections.append(("HAND-SET: the cone SWEPT (the edge with its fill, with the state's growing angle, as the head will cross), TWO notches on its rim; ONE notch on the disk", built, None))
        beside = [(f"hand-set, {s} of 100", cut(still(f"built-{s:02d}"), notch_box)) for s in BESIDE]
        bare = [(f"no notch handed, {s} of 100", cut(still(f"nonotch-{s:02d}"), notch_box)) for s in (44, 50)]
        said += refuse_equal(beside + bare, who)
        sections.append(("THE TWO NOTCHES BESIDE THE MOVING EDGE, every px as drawn (100 percent); the last two: the same ticks with no notch handed", beside + bare, 1))
        dn = [("the disk, hand-set, 50 of 100", cut(still("built-50"), disk_box)), ("the disk, today, 50 of 100", cut(still("today-50"), disk_box))]
        said += refuse_equal(dn, who)
        sections.append(("THE DISK'S ONE NOTCH, every px as drawn (100 percent), beside the same tick today", dn, 1))
        asb = [(f"as built, {s} of 100", cut(still(f"built-{s:02d}"), rim_box)) for s in RIM]
        cure = [(f"the cure, {s} of 100", cut(still(f"cure-{s:02d}"), rim_box)) for s in RIM]
        said += refuse_equal(asb, who)
        said += refuse_equal(cure, who)
        for (na, x), (nb, y) in zip(asb, cure):
            said += refuse_equal([(na, x), (nb, y)], who)
        sections.append((f"THE DOUBLED RIM (the far side's middle), AS BUILT: the edge's line stands at full strength to the end; every px laid {TIMES} by {TIMES}, none smoothed", asb, TIMES))
        sections.append((f"THE ONE CURE OFFERED: the edge's line and its surround fade into the rim over the last tenth of the tell; every px laid {TIMES} by {TIMES}, none smoothed", cure, TIMES))
        name = f"Dusk Knight - swept cone tell {a.card} {a.window}"
    else:
        live = [(f"today, {s} of 100 of the strike", cut(still(f"live-{s:02d}"))) for s in SPENT]
        hand = [(f"hand-set, {s} of 100 of the strike", cut(still(f"strike-{s:02d}"))) for s in SPENT]
        said += refuse_equal(live + hand, who)
        off, on = one["diskOff"], one["headOn"]
        sections.append((f"THE STRIKE AS THE RULES LAY IT AND THE GAME DRAWS IT TODAY ({strike_ticks} ticks; the disk live to tick {off}, the head enters at tick {on}): the cone waits in its tell, then the head's wedge alone is the mark", live, None))
        sections.append(("HAND-SET: the cone stays the WHOLE fan (its wash and rim), filled while it waits as at the tell's end, then the core on the head's wedge alone", hand, None))
        name = f"Dusk Knight - swept cone strike {a.card} {a.window}"

    head = [
        f"{one['name']} ({a.card}), {WINDOWS.get(a.window, a.window)}, {W}x{H}, {px:.1f} px to one L. {a.tree}.",
        a.hand,
        a.body,
        f"MEASURED by the tool that made this sheet (differ.py, refuse_equal): {len(said)} pairs of the pictures laid side by side differ; none is one picture twice.",
    ]
    f_h, f_s, f_t = font(17, True), font(13), font(15, True)
    for size in SIZES:
        widths = []
        for _, cells, times in sections:
            k = size if times is None else times
            widths.append(sum(int(c[1].shape[1] * k) + GAP for c in cells) + GAP)
        width = max(max(widths), 1200)
        probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
        head_lines = []
        for i, ln in enumerate(head):
            if ln:
                head_lines += [(i == 0, t) for t in wrap(probe, ln, f_h if i == 0 else f_s, width - GAP * 2)]
        height = GAP + sum(24 if b else 18 for b, _ in head_lines) + GAP
        for title, cells, times in sections:
            k = size if times is None else times
            height += 20 * len(wrap(probe, title, f_t, width - GAP * 2)) + 4 + max(int(c[1].shape[0] * k) for c in cells) + 20 + GAP
        im = Image.new("RGB", (width, height), PAPER)
        d = ImageDraw.Draw(im)
        y = GAP
        for b, ln in head_lines:
            d.text((GAP, y), ln, font=f_h if b else f_s, fill=INK)
            y += 24 if b else 18
        y += GAP
        for title, cells, times in sections:
            for ln in wrap(d, title, f_t, width - GAP * 2):
                d.text((GAP, y), ln, font=f_t, fill=INK)
                y += 20
            y += 4
            k = size if times is None else times
            x = GAP
            tallest = 0
            for cap, arr in cells:
                cell = Image.fromarray(arr)
                w, h = int(arr.shape[1] * k), int(arr.shape[0] * k)
                if k != 1:
                    cell = cell.resize((w, h), Image.NEAREST if times is not None else Image.LANCZOS)
                im.paste(cell, (x, y))
                d.text((x, y + h + 2), cap, font=f_s, fill=DIM)
                x += w + GAP
                tallest = max(tallest, h)
            y += tallest + 20 + GAP
        buf = io.BytesIO()
        im.save(buf, "PNG", optimize=True)
        if buf.tell() < MOST_BYTES:
            path = os.path.join(a.out, f"{name} - {im.width}x{im.height}.png")
            open(path, "wb").write(buf.getvalue())
            print(f"chain sheet: {path}, {buf.tell()} bytes, whole cells at {size:g} of the game's size")
            print(f"  {len(said)} pairs differ, the least: {min(said, key=lambda t: int(t.split(': ')[-1].split(' of ')[0]))}")
            return
    raise SystemExit("chain sheet: no size of the tool's keeps the sheet under the most a proof may weigh")


if __name__ == "__main__":
    main()
