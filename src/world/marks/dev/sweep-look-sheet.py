"""A SWEPT CONE, THE TELL AND THE STRIKE: the sheets of the lead's look (Q6's proof; the lead's ruling of Dec 6,
2026, 3:15 AM MT: the three cures of the edge, the strike that keeps the painted fan's outline, and "Reduce
Motion's three steps as stills").

    python3 src/world/marks/dev/sweep-look-sheet.py --stills out/work/marks/look --window wide --card V1
        --sheet tell|strike --tree "<words>" --out <folder> [--hand "<words>"] [--body "<words>"]
        [--also <folder> --also-said "<words>"]

`--stills`: the stills and the FACTS.json of dev/sweep-still.mjs --set look (the lord stands at the apex in
every one). One sheet for one window and one card:
  tell     the tell with the edge and its fill at seven shares of its time, the first and the last among
           them; under them, every px laid 3 by 3 and none smoothed: the side the edge enters at, a quarter
           of the tell run, and the far side at the tell's end.
  strike   the strike at its first tick, its half and its last tick: as the game draws it TODAY (the fan
           the rules hold live), and HAND-SET (the whole fan with the word, the part crossed beside it);
           then the tell inside each of Reduce Motion's three steps: moving, and with Reduce Motion's bit.

A card with a hole (W2; the stills' FACTS say its near edge as a share of its reach): the sheet `tell` has
over the hand-set row the tell as the game draws such a cone TODAY at three shares, each set against the
hand-set still of the same tick; its closes are the two corners on the hole and the edge's near end; and it
reads from the stills how near the apex the nearest px lies that the mark changed (the pocket).
A beam's cone (F1; the stills' FACTS say the beam's breadth, its length and how far behind the foot the fan
is drawn from): the sheet `tell` has over the hand-set row the tell as the game draws such a cone TODAY at
three shares, each set against the hand-set still of the same tick; the hand-set row is the stripe at five
shares; its closes are the stripe's near end at the foot, its far end, and its outer side on the fan's two
sides at the first and the last frame; and it reads from the stills that NO FILL lies behind the stripe: every
px of the fan well inside its rim and well clear of the stripe is the bare floor's. The sheet `strike` names
its first row as the beam alone, which is what the rules hold live.
`--hand`, `--body`: what the sheet's head says of who writes the word and of the body drawn at the apex (a
stand-in is said as READ FROM THE DRAWN PICTURE). `--also`: a second folder of stills of the same card and
window (another floor, no lord), laid as one more row of the sheet `tell` under the words of `--also-said`.

The measure, read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a row sets side by side differ, each from each, and so does each cell from the one under or
    over it that shows the same tick another way (differ.py): no sheet where two are one;
  Not read from the stills: that the hand-set strike's outline stands whole at every tick (the painter's
  test holds it, tests/world/marks/sweep.test.ts); the sheet says so.
The cells are laid at the largest of the tool's sizes that keeps the sheet under the most a proof may weigh;
the size is written on the sheet. Reads PIL and numpy. No number here is a number of the game.
"""
import argparse
import io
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
# The sheet's own: how far about the fan a cell shows, in L, and how far more on the lord's side; the gap
# between cells; the sizes a cell may be laid at; how many times a close cell is laid and its size on the still.
ABOUT_L, LORD_L, GAP, SIZES, TIMES, CLOSE = 0.8, 1.9, 10, (1, 0.8, 0.66, 0.5, 0.4, 0.33), 3, (170, 120)
WINDOWS = {"wide": "computer, the closer view the level starts at", "phoneUpright": "upright phone"}
TELL = [0, 3, 25, 50, 75, 97, 100]
SPENT = [0, 50, 100]
STEPS = [25, 70, 95]
# Of a card with a hole: the shares of the tell shown as the game draws it today.
HOLED = [25, 50, 75]
# Of a beam's cone: the shares of the tell shown hand-set; how far inside the fan's rim lines and how far
# clear of the stripe a px is read as the floor's, in L (the sheet's own).
BEAM_TELL = [0, 25, 50, 75, 100]
CLEAR_L = 0.2
# Of the same reading: how far about the lord's front foot and about the knight no px is read, in L (their
# pictures and their shadows lie over the mark).
FOOT_L, KNIGHT_L = 2.0, 1.6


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
    ap.add_argument("--hand", default="HAND-SET: no builder writes the word yet")
    ap.add_argument("--body", default="the lord's body is the painted one of this tree, set with his front foot at the apex; he runs no rules here")
    ap.add_argument("--also")
    ap.add_argument("--also-said", default="")
    a = ap.parse_args()
    facts = json.load(open(os.path.join(a.stills, "FACTS.json")))
    rows = {s["shot"]: s for s in facts["stills"] if s["window"] == a.window and s["card"] == a.card}
    if not rows:
        raise SystemExit(f"sweep look sheet: no still of the window {a.window} and the card {a.card} in {a.stills}")
    any_row = next(iter(rows.values()))
    W, H, px = any_row["width"], any_row["height"], any_row["pxPerL"]

    def still(shot):
        if shot not in rows:
            raise SystemExit(f"sweep look sheet: the still {shot} was not shot")
        return np.array(Image.open(os.path.join(a.stills, os.path.basename(rows[shot]["file"]))).convert("RGB"))

    # The cell: the fan's four corners on the screen, and round them; more on the side the lord stands at.
    pts = [any_row[k] for k in ("apex", "mid", "enters", "leaves")]
    apex, mid = any_row["apex"], any_row["mid"]
    back = (apex["x"] - mid["x"], apex["y"] - mid["y"])
    n = max(1e-9, (back[0] ** 2 + back[1] ** 2) ** 0.5)
    lord = {"x": apex["x"] + back[0] / n * LORD_L * px, "y": apex["y"] + back[1] / n * LORD_L * px - LORD_L * px * 0.6}
    xs = [p["x"] for p in pts] + [lord["x"]]
    ys = [p["y"] for p in pts] + [lord["y"]]
    box = (max(0, int(min(xs) - ABOUT_L * px)), max(0, int(min(ys) - ABOUT_L * px)), min(W, int(max(xs) + ABOUT_L * px)), min(H, int(max(ys) + ABOUT_L * px)))
    cw, ch = box[2] - box[0], box[3] - box[1]

    def cut(arr, b=box):
        return arr[b[1]:b[3], b[0]:b[2]]

    said = []
    measures = []
    grid = []     # rows of (label, [(caption, pixels)])
    closes = []   # (caption, pixels at the still's size)
    name = f"{a.card} {any_row['name']}"
    hole = float(any_row.get("hole") or 0)
    toward = lambda p, q, k: {"x": p["x"] + (q["x"] - p["x"]) * k, "y": p["y"] + (q["y"] - p["y"]) * k}  # noqa: E731
    beam = float(any_row.get("beamWide") or 0)
    if beam > 0:
        # The fan's own point, the foot the beam turns about, and the angles of its two sides on the screen.
        back_px, long_px, wide_px = any_row["beamBack"] * px, any_row["beamLong"] * px, beam * px
        am = math.atan2(mid["y"] - apex["y"], mid["x"] - apex["x"])
        a0 = math.atan2(any_row["enters"]["y"] - apex["y"], any_row["enters"]["x"] - apex["x"])
        a1 = math.atan2(any_row["leaves"]["y"] - apex["y"], any_row["leaves"]["x"] - apex["x"])
        wrapd = lambda v: (v + math.pi) % (2 * math.pi) - math.pi  # noqa: E731
        foot = {"x": apex["x"] + math.cos(am) * back_px, "y": apex["y"] + math.sin(am) * back_px}
        # The beam's middle line at a share of the tell: it is level with the entering side at 0, with the far side at 1.
        line_at = lambda p: a0 + wrapd(a1 - a0) * p  # noqa: E731
        out = lambda ang, d: {"x": foot["x"] + math.cos(ang) * d, "y": foot["y"] + math.sin(ang) * d}  # noqa: E731
    if a.sheet == "tell":
        cells = [(f"{s} of 100 of the tell run", cut(still(f"filled-{s:02d}"))) for s in (BEAM_TELL if beam > 0 else TELL)]
        said += refuse_equal([(c[0], c[1]) for c in cells], "sweep look sheet")
        if beam > 0:
            today = [(f"{s} of 100 of the tell run", cut(still(f"today-{s:02d}"))) for s in HOLED]
            said += refuse_equal([("today, " + c[0], c[1]) for c in today] + [("hand-set, " + f"{s} of 100 of the tell run", cut(still(f"filled-{s:02d}"))) for s in HOLED], "sweep look sheet")
            grid.append(("TODAY: the tell as the game draws every cone (the fill from the apex outward, the arc at its head)", today))
            # NO FILL BEHIND THE STRIPE. The fan wears one wash over its whole face, which grows stronger with
            # the tell; a fill behind the stripe would be a second tone on the part crossed. So, of every px
            # of the fan at least CLEAR_L inside its two sides and its arc and at least CLEAR_L clear of the
            # stripe, less the px within FOOT_L of the lord's front foot and KNIGHT_L of the knight and the px
            # that are the floor's own (the bodies and their shadows are drawn over a mark): the px AHEAD of the stripe give the wash, as the straight line a level of the floor goes
            # to (least squares, each of the three colours), and the px BEHIND it are read against that line.
            floor = still("floor").astype(int)
            yy, xx = np.mgrid[0:H, 0:W]
            dx, dy = xx - apex["x"], yy - apex["y"]
            dist = np.hypot(dx, dy)
            off = (np.arctan2(dy, dx) - am + math.pi) % (2 * math.pi) - math.pi
            half_fan = abs(wrapd(a1 - a0)) / 2
            clear = CLEAR_L * px
            inside = (dist < back_px + long_px - clear) & (np.abs(off) < half_fan) & (dist * np.sin(half_fan - np.abs(off)) > clear)
            sign = 1 if wrapd(a1 - a0) > 0 else -1
            worst_behind, worst_ahead, n_behind, n_ahead = 0.0, 0.0, 0, 0
            for sh in HOLED:
                la = line_at(sh / 100)
                fx, fy = xx - foot["x"], yy - foot["y"]
                al = fx * math.cos(la) + fy * math.sin(la)
                ac = (-fx * math.sin(la) + fy * math.cos(la)) * sign   # > 0: ahead of the stripe, the way it turns
                shot = still(f"filled-{sh:02d}").astype(int)
                on_body = (shot == floor).all(axis=2) | (np.hypot(fx, fy) < FOOT_L * px) | (np.hypot(xx - any_row["rider"]["x"], yy - any_row["rider"]["y"]) < KNIGHT_L * px)
                near = (al > -clear) & (al < long_px + clear) & (np.abs(ac) < wide_px / 2 + clear)
                if (np.abs(shot - floor).sum(axis=2)[near & inside] == 0).all():
                    raise SystemExit(f"sweep look sheet: the hand-set still at {sh} of 100 shows no stripe where the beam lies")
                ahead = inside & ~near & ~on_body & (ac > 0)
                behind = inside & ~near & ~on_body & (ac < 0)
                if ahead.sum() < 1000 or behind.sum() < 1000:
                    raise SystemExit(f"sweep look sheet: too few px of the fan to read ahead of or behind the stripe at {sh} of 100")
                for c in range(3):
                    m, k = np.polyfit(floor[..., c][ahead], shot[..., c][ahead], 1)
                    worst_ahead = max(worst_ahead, float(np.abs(shot[..., c][ahead] - (m * floor[..., c][ahead] + k)).max()))
                    worst_behind = max(worst_behind, float(np.abs(shot[..., c][behind] - (m * floor[..., c][behind] + k)).max()))
                n_ahead += int(ahead.sum())
                n_behind += int(behind.sum())
            measures.append(f"MEASURED on the stills: NO FILL BEHIND THE STRIPE. At {', '.join(str(v) for v in HOLED)} of 100, of the fan's px {CLEAR_L:g} L and more inside its two sides and its arc and {CLEAR_L:g} L and more clear of the stripe (less those within {FOOT_L:g} L of the lord's front foot and {KNIGHT_L:g} L of the knight, whose pictures lie over the mark), "
                            f"the {n_ahead} ahead of the stripe give the fan's wash as a straight line from the floor's levels, off it by {worst_ahead:.1f} of 255 at the most; the {n_behind} behind the stripe lie off that same line by {worst_behind:.1f} of 255 at the most: one wash on both sides.")
            # The sheet's own: a second tone behind the stripe would stand some levels off the wash's line.
            if worst_behind > max(3.0, worst_ahead + 2.0):
                raise SystemExit(f"sweep look sheet: behind the stripe the px lie {worst_behind:.1f} of 255 off the wash ahead of it ({worst_ahead:.1f}): something is laid behind the stripe")
        if hole > 0:
            # The cone with a hole as the game draws it today, each set against the hand-set still of its tick.
            today = [(f"{s} of 100 of the tell run", cut(still(f"today-{s:02d}"))) for s in HOLED]
            said += refuse_equal([("today, " + c[0], c[1]) for c in today] + [("hand-set, " + f"{s} of 100 of the tell run", cut(still(f"filled-{s:02d}"))) for s in HOLED], "sweep look sheet")
            grid.append(("TODAY: the tell as the game draws every cone with a hole (the fill from the hole outward, the arc at its head)", today))
            # The pocket: how near the apex the nearest px lies that a hand-set still of the tell changed, read
            # along lines from the apex across the fan's angle against the still of the floor with no mark.
            floor = still("floor").astype(int)
            a0 = math.atan2(any_row["enters"]["y"] - apex["y"], any_row["enters"]["x"] - apex["x"])
            a1 = math.atan2(any_row["leaves"]["y"] - apex["y"], any_row["leaves"]["x"] - apex["x"])
            am = math.atan2(mid["y"] - apex["y"], mid["x"] - apex["x"])
            wrapd = lambda v: (v + math.pi) % (2 * math.pi) - math.pi  # noqa: E731
            reach_px = math.hypot(mid["x"] - apex["x"], mid["y"] - apex["y"])
            nearest, read = None, 0
            for shot in [f"filled-{s:02d}" for s in TELL] + [f"reduce-{s:02d}" for s in STEPS]:
                diff = np.abs(still(shot).astype(int) - floor).sum(axis=2) > 0
                for k in range(-10, 11):
                    # Across the fan's angle and a little beside it, the way from the entering side by the middle.
                    ang = am + (wrapd(a1 - am) if k > 0 else -wrapd(a0 - am)) * (k / 8)
                    for step in range(0, int(reach_px * 2)):
                        d = step / 2
                        x, y = int(round(apex["x"] + math.cos(ang) * d)), int(round(apex["y"] + math.sin(ang) * d))
                        if not (0 <= x < W and 0 <= y < H):
                            break
                        if diff[y, x]:
                            nearest = d if nearest is None else min(nearest, d)
                            break
                    read += 1
            if nearest is None:
                raise SystemExit("sweep look sheet: no hand-set still of the tell differs from the floor's along any line from the apex")
            measures.append(f"MEASURED on the stills: THE POCKET STAYS BARE. In the {len(TELL) + len(STEPS)} hand-set stills of the tell, read along 21 lines from the apex across the fan's angle and a little beside it ({read} lines read), "
                            f"the nearest px the mark changed lies {nearest:.1f} px from the apex; the card's hole is {hole * reach_px:.1f} px from it there ({px:.1f} px to one L), so the paint begins {hole * reach_px - nearest:.1f} px inside the hole's own line: the rim's two lines stand there (that no fill lies nearer the apex than the hole's pale line is the law of tests/world/marks/sweep.test.ts, not read here).")
        grid.append(("HAND-SET: the tell, the beam's stripe in the thin edge's place and no fill behind it" if beam > 0 else "HAND-SET: the tell, the swept edge with its fill", cells))
        if a.also:
            more = json.load(open(os.path.join(a.also, "FACTS.json")))
            others = {s["shot"]: s for s in more["stills"] if s["window"] == a.window and s["card"] == a.card}
            got = []
            for s in HOLED:
                shot = f"filled-{s:02d}"
                if shot not in others:
                    raise SystemExit(f"sweep look sheet: the still {shot} was not shot in {a.also}")
                r = others[shot]
                # The same cone at the same place of the window: the same cut.
                if any(abs(r[k][c] - any_row[k][c]) > 0.5 for k in ("apex", "mid", "enters", "leaves") for c in ("x", "y")):
                    raise SystemExit(f"sweep look sheet: the cone of {a.also} does not lie where this sheet's does")
                got.append((f"{s} of 100 of the tell run", cut(np.array(Image.open(os.path.join(a.also, os.path.basename(r["file"]))).convert("RGB")))))
            said += refuse_equal([(c[0], c[1]) for c in got], "sweep look sheet")
            grid.append((a.also_said or "HAND-SET: the same cone on another floor", got))
        # The closes: the side the edge enters at, a quarter run; the far side at the end.
        def close(shot, at, what):
            x0 = min(max(0, int(at["x"] - CLOSE[0] / 2)), W - CLOSE[0])
            y0 = min(max(0, int(at["y"] - CLOSE[1] / 2)), H - CLOSE[1])
            closes.append((what, still(shot)[y0:y0 + CLOSE[1], x0:x0 + CLOSE[0]]))
        half = lambda p, q: {"x": (p["x"] + q["x"]) / 2, "y": (p["y"] + q["y"]) / 2}  # noqa: E731
        if beam > 0:
            close("filled-00", toward(foot, out(line_at(0), long_px), 0.5), "0 of 100: the stripe on the side it enters at, at its middle")
            close("filled-50", foot, "50 of 100: the stripe's near end, at the lord's front foot")
            close("filled-50", out(line_at(0.5), long_px), "50 of 100: the stripe's far end, on the fan's arc")
            close("filled-100", toward(foot, out(line_at(1), long_px), 0.5), "100 of 100: the stripe on the far side, at its middle")
        elif hole > 0:
            close("filled-25", toward(apex, any_row["enters"], hole), "25 of 100: the entering side's corner on the hole")
            close("filled-50", toward(apex, mid, hole), "50 of 100: the edge's near end, at the hole")
            close("filled-100", toward(apex, any_row["leaves"], hole), "100 of 100: the far side's corner on the hole")
        else:
            close("filled-25", half(apex, any_row["enters"]), "25 of 100: the side the edge entered at, at its middle")
            close("filled-25", apex, "25 of 100: at the apex")
            close("filled-100", half(apex, any_row["leaves"]), "100 of 100: the far side, at its middle")
        if beam > 0:
            close("filled-100", out(line_at(1), long_px), "100 of 100: the stripe's far end at the far side's outer corner")
        else:
            close("filled-100", any_row["leaves"], "100 of 100: the far side's outer corner")
        said += refuse_equal([(c[0], c[1]) for c in closes], "sweep look sheet")
    else:
        today = [(f"the strike's {w}", still(f"live-{s:02d}")) for s, w in zip(SPENT, ("first tick", "half", "last tick"))]
        hand = [(f"the strike's {w}", still(f"strike-{s:02d}")) for s, w in zip(SPENT, ("first tick", "half", "last tick"))]
        said += refuse_equal([("today, " + c[0], cut(c[1])) for c in today] + [("hand-set, " + c[0], cut(c[1])) for c in hand], "sweep look sheet")
        measures.append(("NOT MEASURED on the stills: that the hand-set strike's outline stands whole at every tick and its core lies once on the beam alone, in the beam's own shape (the scene lays a strike's picture a little off its tell's, so no still of the bare floor answers px for px); held by tests/world/marks/sweep-beam.test.ts" if beam > 0 else
                         "NOT MEASURED on the stills: that the hand-set strike's outline stands whole at every tick and its fill lies once on the part crossed (the scene lays a strike's picture a little off its tell's, so no still of the bare floor answers px for px); held by tests/world/marks/sweep.test.ts"))
        grid.append(("TODAY: the strike as the scene draws the lane the rules hold live: as a MISSILE at the beam's middle, and no mark on the ground (STATED of the game: the lay mirrors the rules' hazard, no ride of the rules was run)" if beam > 0 else "TODAY: the strike as the game draws it (the fan the rules hold live)", [(c[0], cut(c[1])) for c in today]))
        grid.append(("HAND-SET: the whole fan with the word, the beam's breadth and its middle line beside it" if beam > 0 else "HAND-SET: the whole fan with the word, the part crossed beside it", [(c[0], cut(c[1])) for c in hand]))
        moving = [(f"{s} of 100 of the tell run", cut(still(f"plain-{s:02d}"))) for s in STEPS]
        stood = [(f"{s} of 100 of the tell run", cut(still(f"reduce-{s:02d}"))) for s in STEPS]
        said += refuse_equal([("moving, " + c[0], c[1]) for c in moving] + [("Reduce Motion, " + c[0], c[1]) for c in stood], "sweep look sheet")
        grid.append(("HAND-SET: the tell, moving", moving))
        grid.append(("HAND-SET: the same ticks with Reduce Motion's bit: the edge stands at the step reached", stood))

    across = max(len(r[1]) for r in grid)
    head = [
        f"Dusk Knight - the swept cone, {'the tell' if a.sheet == 'tell' else 'the strike and Reduce Motion'} - {name} - {WINDOWS.get(a.window, a.window)} {W} x {H}",
        f"{a.tree}. Every cell is cut from a still of the marks' dev page (dev/sweep-still.mjs --set look; drawn in {facts['drawing']}); the cone is handed by hand "
        f"({a.hand}), {a.body}.",
    ]
    out_name = f"Dusk Knight - swept cone {a.sheet} {a.card} {a.window}"
    os.makedirs(a.out, exist_ok=True)
    for size in SIZES:
        w, h = max(1, round(cw * size)), max(1, round(ch * size))
        sheet_w = max(across * w + (across + 1) * GAP, len(closes) * (CLOSE[0] * TIMES + GAP) + GAP, 1200)
        probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
        f_h, f_t, f_s = font(20, True), font(14), font(13)
        lines = [(ln, f_h) for ln in wrap(probe, head[0], f_h, sheet_w - 2 * GAP)] + [(ln, f_t) for ln in wrap(probe, head[1] + f" Cells laid at {size:g} of the game's size.", f_t, sheet_w - 2 * GAP)]
        foot_lines = [ln for s in measures for ln in wrap(probe, s, f_s, sheet_w - 2 * GAP)]
        proof = f"MEASURED on the stills: the {sum(len(r[1]) for r in grid) + len(closes)} cells differ, each from each of its row and of the row it is set against ({len(said)} pairs read, differ.py)."
        foot_lines = wrap(probe, proof, f_s, sheet_w - 2 * GAP) + foot_lines
        top = GAP + sum(26 if f is f_h else 19 for _, f in lines) + GAP
        close_h = (22 + CLOSE[1] * TIMES + 20 + GAP) if closes else 0
        sheet_h = top + len(grid) * (22 + h + 20 + GAP) + close_h + len(foot_lines) * 18 + GAP
        im = Image.new("RGB", (sheet_w, sheet_h), PAPER)
        d = ImageDraw.Draw(im)
        y = GAP
        for ln, f in lines:
            d.text((GAP, y), ln, font=f, fill=INK)
            y += 26 if f is f_h else 19
        y += GAP
        for label, cells in grid:
            d.text((GAP, y), label, font=font(15, True), fill=INK)
            y += 22
            for i, (cap, arr) in enumerate(cells):
                cell = Image.fromarray(arr)
                if size != 1:
                    cell = cell.resize((w, h), Image.LANCZOS)
                x = GAP + i * (w + GAP)
                im.paste(cell, (x, y))
                d.text((x, y + h + 2), cap, font=f_s, fill=DIM)
            y += h + 20 + GAP
        if closes:
            d.text((GAP, y), f"Close, every px laid {TIMES} by {TIMES}, none smoothed", font=font(15, True), fill=INK)
            y += 22
            for i, (cap, arr) in enumerate(closes):
                cell = Image.fromarray(arr).resize((CLOSE[0] * TIMES, CLOSE[1] * TIMES), Image.NEAREST)
                x = GAP + i * (CLOSE[0] * TIMES + GAP)
                im.paste(cell, (x, y))
                d.text((x, y + CLOSE[1] * TIMES + 2), cap, font=f_s, fill=DIM)
            y += CLOSE[1] * TIMES + 20 + GAP
        y += 4
        for ln in foot_lines:
            d.text((GAP, y), ln, font=f_s, fill=INK)
            y += 18
        buf = io.BytesIO()
        im.save(buf, "PNG", optimize=True)
        if buf.tell() < MOST_BYTES:
            path = os.path.join(a.out, f"{out_name} - {im.width}x{im.height}.png")
            open(path, "wb").write(buf.getvalue())
            print(f"sweep look sheet: {path}, {buf.tell()} bytes, cells at {size:g} of the game's size")
            print(f"  {len(said)} pairs differ, the least: {min(said, key=lambda t: int(t.split(': ')[-1].split(' of ')[0]))}")
            for s in measures:
                print("  " + s)
            return
    raise SystemExit("sweep look sheet: no size of the tool's keeps the sheet under the most a proof may weigh")


if __name__ == "__main__":
    main()
