"""A SWEPT CONE'S EDGE: the sheet (Q6's proof; the mapper's row O1474; the lead's ruling of Dec 5, 2026, 3:56 AM
MT: "red first on a dev lay that hands the word by hand, a sheet each ... TO ME FIRST").

    python3 src/world/marks/dev/sweep-sheet.py --stills out/work/marks/sweep --window wide --card V1
        --tree "<words>" --out <folder> [--part whole|picked|rest] [--shares 0,50,100]

`--stills`: the stills and the FACTS.json of dev/sweep-still.mjs. One sheet for one window and one card.
`--part`: a whole sheet at the game's size is over the most a proof may weigh, so it is cut in two: `picked`
(today's cone over the edge with its fill) and `rest` (the edge alone, without colour, the strike, close).
`--shares`: the shares of the tell to show, of those shot (all of them when not said).

Across: the tell at each share. Down: the cone as the game draws it TODAY (the crescent); HAND-SET, the
swept edge alone; HAND-SET, the edge with its fill. Under them: the three at the tell's half without colour,
and the strike as the rules lay it and the game draws it today, at its first tick and at its half. Then the
edge with its fill at the tell's half, every px laid 3 by 3, none smoothed: at the apex and at the edge's far end.

The measure, read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a row sets side by side differ, each from each, and so do the three looks at each share
    (differ.py): no sheet where two are one;
  - at each share, the angle the edge stands at about the apex, as a share of the angle between the fan's
    two sides: read from the px that are of the edge's pale colour on the hand-set still and not on today's;
    it must run on from share to share, or no sheet;
  - the px of the fill (those the still with the fill and the still without differ in), and how many of them
    lie on the far side of the edge.
Reads PIL and numpy. Every number is read from the pictures or the tool's FACTS; none is a number of the game.
"""
import argparse
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from differ import refuse_equal  # noqa: E402

PAPER, INK, DIM = (246, 244, 238), (22, 22, 26), (96, 96, 104)
MOST_BYTES = 3_000_000
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own: how far about the fan a cell shows, in L; the gap between cells; how many times a close
# cell is laid, and its size on the still in px.
ABOUT_L, GAP, TIMES, CLOSE = 0.6, 10, 3, (150, 110)
LOOKS = [("today", "TODAY: the crescent, as the game draws every cone"), ("bare", "HAND-SET: the swept edge alone"), ("filled", "HAND-SET: the swept edge with its fill")]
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stills", required=True)
    ap.add_argument("--window", required=True)
    ap.add_argument("--card", required=True)
    ap.add_argument("--tree", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--part", default="whole", choices=["whole", "picked", "rest"])
    ap.add_argument("--shares", default="")
    a = ap.parse_args()
    facts = json.load(open(os.path.join(a.stills, "FACTS.json")))
    mine = [s for s in facts["stills"] if s["window"] == a.window and s["card"] == a.card]
    if not mine:
        raise SystemExit(f"sweep-sheet: no still of {a.card} in the window {a.window}")
    by = {s["shot"]: s for s in mine}
    one = mine[0]
    px = one["pxPerL"]
    pts = [one[k] for k in ("apex", "mid", "enters", "leaves")]
    pad = ABOUT_L * px
    box = (int(min(p["x"] for p in pts) - pad), int(min(p["y"] for p in pts) - pad), int(max(p["x"] for p in pts) + pad), int(max(p["y"] for p in pts) + pad))
    box = (max(0, box[0]), max(0, box[1]), min(one["width"], box[2]), min(one["height"], box[3]))

    def still(shot):
        return Image.open(by[shot]["file"]).convert("RGB")

    def cell(shot):
        return still(shot).crop(box)

    shares = sorted({s["shot"].split("-")[1] for s in mine if s["shot"].startswith("today-")}, key=int)
    if a.shares:
        shares = [nn for nn in shares if str(int(nn)) in a.shares.split(",")]
    spent = sorted({s["shot"].split("-")[1] for s in mine if s["shot"].startswith("live-")}, key=int)[:2]
    grid = {look: [cell(f"{look}-{nn}") for nn in shares] for look, _ in LOOKS}
    proof = []
    # Each row's cells differ, each from each; and the three looks at each share.
    for look, _ in LOOKS:
        proof += refuse_equal([(f"{look} at {int(nn)}%", np.array(c)) for nn, c in zip(shares, grid[look])], "sweep-sheet")
    for i, nn in enumerate(shares):
        proof += refuse_equal([(f"{look} at {int(nn)}%", np.array(grid[look][i])) for look, _ in LOOKS], "sweep-sheet")
    lives = [cell(f"live-{nn}") for nn in spent]
    proof += refuse_equal([(f"the strike at {int(nn)}%", np.array(c)) for nn, c in zip(spent, lives)] + [("today at the tell's end", np.array(grid["today"][-1]))], "sweep-sheet")

    # The edge's angle at each share, read from the stills.
    ax, ay = one["apex"]["x"], one["apex"]["y"]
    a0 = math.atan2(one["enters"]["y"] - ay, one["enters"]["x"] - ax)
    a1 = math.atan2(one["leaves"]["y"] - ay, one["leaves"]["x"] - ax)
    turn = one["turn"]
    full = (turn * (a1 - a0)) % (2 * math.pi)
    reach = math.hypot(one["mid"]["x"] - ax, one["mid"]["y"] - ay)
    measures = []
    ticks = one["tellTicks"]
    for nn in shares:
        bare = np.array(still(f"bare-{nn}")).astype(int)
        today = np.array(still(f"today-{nn}")).astype(int)
        filled = np.array(still(f"filled-{nn}")).astype(int)
        # The edge's pale colour: the commonest colour among the px the two stills differ in, on the hand-set one.
        ys, xs = np.nonzero(np.any(bare != today, axis=-1))
        cols, counts = np.unique(bare[ys, xs], axis=0, return_counts=True)
        # The pale line is the lighter of the two flat colours laid (its surround is the dark one).
        flat = cols[np.argsort(-counts)[:2]]
        pale = flat[np.argmax(flat.sum(1))]
        on = np.all(bare[ys, xs] == pale, axis=-1)
        ex, ey = xs[on] - ax, ys[on] - ay
        r = np.hypot(ex, ey)
        keep = (r > reach * 0.25) & (r < reach * 0.95)
        ang = np.arctan2(ey[keep], ex[keep])
        rel = ((turn * (ang - a0) + math.pi) % (2 * math.pi)) - math.pi
        got = float(np.median(rel)) / full * 100
        fy, fx = np.nonzero(np.any(bare != filled, axis=-1))
        frel = ((turn * (np.arctan2(fy - ay, fx - ax) - a0) + math.pi) % (2 * math.pi)) - math.pi
        fr = np.hypot(fx - ax, fy - ay)
        # A px of the fill ahead of the edge by more than a px's breadth at its distance from the apex.
        ahead = int(np.count_nonzero((frel - float(np.median(rel))) * fr > 1.5))
        measures.append((int(nn), got, int(on.sum()), fy.size, ahead))

    if any(b[1] <= a_[1] for a_, b in zip(measures, measures[1:])):
        raise SystemExit("sweep-sheet: REFUSED: the edge does not run on from share to share: " + ", ".join(f"{m[1]:.1f}" for m in measures))
    close_w, close_h = CLOSE[0] * TIMES, CLOSE[1] * TIMES
    half = shares[len(shares) // 2]
    shown = LOOKS if a.part == "whole" else [LOOKS[0], LOOKS[2]] if a.part == "picked" else [LOOKS[1]]
    # The sheet's rows: (words over the row or None, [(words over the cell or None, picture)]).
    rows = [(words, [(f"the tell {int(nn)}% run", c) for nn, c in zip(shares, grid[look])]) for look, words in shown]
    if a.part != "picked":
        short = {"today": "today's crescent", "bare": "the edge alone", "filled": "the edge with its fill"}
        grey = [(f"no colour, the tell {int(half)}% run: {short[look]}", grid[look][len(shares) // 2].convert("L").convert("RGB")) for look, _ in LOOKS]
        rows.append(("The three at the tell's half without colour, and the STRIKE as the rules lay it and the game draws it today (not this piece's):", grey + [(f"TODAY, the strike {int(nn)}% run", c) for nn, c in zip(spent, lives)]))
        src = still(f"filled-{half}")
        mx, my = one["mid"]["x"], one["mid"]["y"]
        # The edge at the half stands on the fan's middle line: its far end lies short of the fan's reach on it.
        ends = [("at the apex", (ax + (mx - ax) * 0.08, ay + (my - ay) * 0.08)), ("at the edge's far end", (ax + (mx - ax) * 1.05, ay + (my - ay) * 1.05))]
        close = []
        for words, (cx, cy) in ends:
            x0, y0 = int(cx - CLOSE[0] / 2), int(cy - CLOSE[1] / 2)
            close.append((words, src.crop((x0, y0, x0 + CLOSE[0], y0 + CLOSE[1])).resize((close_w, close_h), Image.NEAREST)))
        rows.append((f"HAND-SET, the edge with its fill, the tell {int(half)}% run, every px laid {TIMES} by {TIMES}, none smoothed:", close))
    width = max(sum(c.width for _, c in cells) + (len(cells) + 1) * GAP for _, cells in rows)
    f_title, f_head, f_text, f_small = font(26, True), font(17, True), font(15), font(13)
    probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    name = one["name"]
    what = {"whole": "", "picked": ", today's cone beside the edge with its fill", "rest": ", the edge alone, without colour, the strike and close"}[a.part]
    title = f"Dusk Knight - a swept cone's edge on {a.card} {name}{what}. HAND-SET on a dev lay: nothing writes the word, nothing is wired"
    way = "with the clock on the screen" if turn == 1 else "against the clock on the screen"
    intro = (f"{WINDOWS.get(a.window, a.window)} {one['width']}x{one['height']}, closer view, {px:.2f} px to one L, every cell at the game's size. "
             f"{a.card} {name}: the tell {one['tellTicks']} ticks, the strike {one['strikeTicks']} ticks; the blade crosses {way} (the rules' own pick). "
             f"No lord stands at the apex: the cone alone, the rider inside it. The floor and the rider: land 1's, as packed on {a.tree}.")
    head_lines = wrap(probe, title, f_title, width - 2 * GAP)
    intro_lines = wrap(probe, intro, f_text, width - 2 * GAP)
    foot = [
        f"MEASURED on the drawn stills ({len(proof)} pairs): every two cells of a row differ, the three looks (today, edge alone, edge with fill) differ at every share, and the strike's two stills differ from each other and from the tell's end.",
        f"MEASURED, the edge's place about the apex as a share of the angle between the fan's two sides (the tell's ticks run of its {ticks}, as the dev lay rounds the share / the place read): "
        + "; ".join(f"{math.floor(ticks * nn / 100 + 0.5)} / {got:.1f}%" for nn, got, _, _, _ in measures)
        + f". It runs on with every share shown; at the first it stands {abs(measures[0][1]):.1f} points from the entering side, at the last {abs(100 - measures[-1][1]):.1f} from the far side.",
        "MEASURED, the fill (px the still with it and the still without differ in), and of them ahead of the edge: "
        + "; ".join(f"at {nn}%: {n} px, {ah} ahead" for nn, _, _, n, ah in measures) + ".",
        "NOT SHOWN: the lord's body on the apex; Reduce Motion's three steps (held by the test alone); another land's floor; a film.",
    ]
    foot_lines = [ln for t in foot for ln in wrap(probe, t, f_small, width - 2 * GAP)]
    height = GAP + len(head_lines) * 32 + len(intro_lines) * 20 + GAP + len(foot_lines) * 17 + GAP
    for words, cells in rows:
        height += (len(wrap(probe, words, f_head, width - 2 * GAP)) * 22 + 4) + 20 + max(c.height for _, c in cells) + GAP
    sheet = Image.new("RGB", (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = GAP
    for ln in head_lines:
        d.text((GAP, y), ln, font=f_title, fill=INK)
        y += 32
    for ln in intro_lines:
        d.text((GAP, y), ln, font=f_text, fill=DIM)
        y += 20
    y += GAP
    for words, cells in rows:
        for ln in wrap(probe, words, f_head, width - 2 * GAP):
            d.text((GAP, y), ln, font=f_head, fill=INK)
            y += 22
        y += 4
        x = GAP
        for label, c in cells:
            d.text((x, y), label, font=f_small, fill=INK)
            sheet.paste(c, (x, y + 20))
            x += c.width + GAP
        y += 20 + max(c.height for _, c in cells) + GAP
    for ln in foot_lines:
        d.text((GAP, y), ln, font=f_small, fill=INK)
        y += 17
    os.makedirs(a.out, exist_ok=True)
    part = {"whole": "", "picked": ", today beside the edge with its fill", "rest": ", the edge alone, the strike and close"}[a.part]
    out = os.path.join(a.out, f"Dusk Knight - a swept cone's edge on {a.card} {name}, hand-set{part}, {WINDOWS.get(a.window, a.window)} closer view - {sheet.width}x{sheet.height}.png")
    sheet.save(out, optimize=True)
    size = os.path.getsize(out)
    for ln in proof:
        print(ln)
    for ln in foot:
        print("sweep-sheet:", ln)
    print(f"sweep-sheet: {out}: {sheet.width}x{sheet.height}, {size} bytes")
    if size >= MOST_BYTES:
        raise SystemExit(f"sweep-sheet: REFUSED: the sheet is {size} bytes, the most a proof may be is under {MOST_BYTES}")


if __name__ == "__main__":
    main()
