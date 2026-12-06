"""A LANE'S TEETH: the sheet of Castellan Vane's V3 Pike Wall (Q6's proof; the mapper's row O1474; the lead's
ruling of Dec 5, 2026, 3:56 AM MT: "red first on a dev lay that hands the word by hand, a sheet each ... TO ME
FIRST").

    python3 src/world/marks/dev/teeth-sheet.py --stills out/work/marks/teeth --window wide
        --tree "<words>" --out <folder>

`--stills`: the stills and the FACTS.json of dev/teeth-still.mjs. One sheet for one window:
  - the tell as the game draws the rows TODAY beside the same tick HAND-SET with the word of the teeth, and
    the hand-set tell at two more shares: the gap, the rider in it, and the row at the screen's right;
  - that row's far end at three shares;
  - the tell inside Reduce Motion's steps: moving, and with Reduce Motion's bit;
  - the tick the rows hurt;
  - close, every px laid 3 by 3 and none smoothed: a whole tooth, the teeth by the fill's head, the gap's end.

The measure, read from the drawn stills (the lead's rule of Dec 3, 2026, 11:33 PM MT):
  - the cells a row sets side by side differ, and so do the cells of one way down the sheet (differ.py): no
    sheet where two are one;
  - at the tell's first tick, and where the sheet says so, two stills ARE one picture: said as measured;
  - under each hand-set cell: how many teeth it shows and how tall the shortest and the tallest are in px:
    the patches of the cell that differ from TODAY's same tick (a patch is a tooth with its dark surround).
The cells are laid at the largest of the tool's sizes that keeps the sheet under the most a proof may weigh;
the size is written on the sheet. Reads PIL, numpy and cv2. No number here is a number of the game.
"""
import argparse
import io
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from differ import refuse_equal, unlike  # noqa: E402

PAPER, INK, DIM = (246, 244, 238), (22, 22, 26), (96, 96, 104)
MOST_BYTES = 3_000_000
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# The sheet's own: how far a cell shows on the gap's far side, beyond the row's far end and above and below
# the rows' middle line, in L; how far inside the far end an end's cell begins; the gap between cells; the
# sizes a cell may be laid at; how many times a close cell is laid and its size on the still; the fewest px
# a patch has to count as a tooth.
GAP_L, PAST_L, BAND_L, END_L, GAP, SIZES, TIMES, CLOSE, LEAST = 1.7, 0.9, 1.0, 3.3, 10, (1, 0.8, 0.66, 0.5, 0.4, 0.33), 3, (170, 120), 12
WINDOWS = {"wide": "computer, the closer view the level starts at", "phoneUpright": "upright phone"}
PAIRS = [25, 50, 100]
MORE = [10, 75]
ENDS = [75, 90, 100]
STEPS = [25, 70, 95]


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


def teeth_in(with_word, today):
    """The patches of a cell that differ from today's same tick: the height in px of each that lies whole in the cell, and how many the cell's edge cuts."""
    mask = np.any(with_word != today, axis=-1).astype(np.uint8)
    n, _, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
    whole, cut_by_edge = [], 0
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] < LEAST:
            continue
        left, wide = int(stats[i, cv2.CC_STAT_LEFT]), int(stats[i, cv2.CC_STAT_WIDTH])
        if left == 0 or left + wide == mask.shape[1]:
            cut_by_edge += 1
        else:
            whole.append(int(stats[i, cv2.CC_STAT_HEIGHT]))
    return sorted(whole), cut_by_edge


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stills", required=True)
    ap.add_argument("--window", required=True)
    ap.add_argument("--tree", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    facts = json.load(open(os.path.join(a.stills, "FACTS.json")))
    rows = {s["shot"]: s for s in facts["stills"] if s["window"] == a.window}
    if not rows:
        raise SystemExit(f"teeth sheet: no still of the window {a.window} in {a.stills}")
    one = rows["teeth-50"]
    W, H, px = one["width"], one["height"], one["pxPerL"]

    def still(shot):
        if shot not in rows:
            raise SystemExit(f"teeth sheet: the still {shot} was not shot")
        return np.array(Image.open(os.path.join(a.stills, os.path.basename(rows[shot]["file"]))).convert("RGB"))

    def band(row, x0, x1):
        y0, y1 = max(0, int(row["middle"]["y"] - BAND_L * px)), min(H, int(row["middle"]["y"] + BAND_L * px))
        return (max(0, int(x0)), y0, min(W, int(x1)), y1)

    def cut(arr, b):
        return arr[b[1]:b[3], b[0]:b[2]]

    box = band(one, one["middle"]["x"] - GAP_L * px, one["right"]["x"] + PAST_L * px)
    end_row = rows["end-teeth-100"]
    end_box = band(end_row, end_row["right"]["x"] - END_L * px, end_row["right"]["x"] + PAST_L * px)

    def said_of(shot_word, shot_today, b):
        t, more = teeth_in(cut(still(shot_word), b), cut(still(shot_today), b))
        return f"{len(t)} teeth whole in this cell" + (f" ({more} more cut by the cell's edge)" if more else "") + (f", {t[0]} to {t[-1]} px tall with the surround" if t else "")

    said, measures, grid = [], [], []
    # The tell: today beside hand-set.
    down = []
    for s in PAIRS:
        today, hand = cut(still(f"today-{s:02d}"), box), cut(still(f"teeth-{s:02d}"), box)
        said += refuse_equal([(f"today {s}", today), (f"hand-set {s}", hand)], "teeth sheet")
        down.append((f"hand-set {s}", hand))
        grid.append((f"The tell, {s} of 100 run: TODAY (left), HAND-SET with the word (right)" if s == PAIRS[0] else f"{s} of 100 run: TODAY, HAND-SET", [
            (f"TODAY, {s} of 100: the fill alone", today), (f"HAND-SET, {s} of 100: {said_of(f'teeth-{s:02d}', f'today-{s:02d}', box)}", hand)]))
    more = [(f"HAND-SET, {s} of 100: {said_of(f'teeth-{s:02d}', f'today-{s:02d}', box)}", cut(still(f"teeth-{s:02d}"), box)) for s in MORE]
    down += [(f"hand-set {s}", c[1]) for s, c in zip(MORE, more)]
    said += refuse_equal(down, "teeth sheet")
    grid.append(("HAND-SET, two more ticks of the tell", more))
    first = unlike(still("teeth-00"), still("today-00"))
    measures.append("MEASURED: at the tell's first tick the still with the word and TODAY's are one picture, px for px (no tooth)." if first is None else f"MEASURED: at the tell's first tick the still with the word is NOT today's: {first}.")
    # The far end.
    ends = [(f"{s} of 100: {said_of(f'end-teeth-{s:02d}', f'end-today-{s:02d}', end_box).split(' in this cell')[0]}", cut(still(f"end-teeth-{s:02d}"), end_box)) for s in ENDS]
    said += refuse_equal([(f"end {s}", c[1]) for s, c in zip(ENDS, ends)], "teeth sheet")
    live = cut(still("live"), box)
    said += refuse_equal([("the tick the rows hurt", live), ("hand-set 100", cut(still("teeth-100"), box))], "teeth sheet")
    grid.append(("HAND-SET: the row's far end, where the ring's rim would stand (no ring on this page)", ends))
    # Reduce Motion.
    for s in STEPS:
        moving, stood = cut(still(f"plain-{s:02d}"), box), cut(still(f"reduce-{s:02d}"), box)
        if unlike(still(f"plain-{s:02d}"), still(f"reduce-{s:02d}")) is None:
            measures.append(f"MEASURED: at {s} of 100 the still with Reduce Motion's bit and the moving one are one picture, px for px (every tooth stands whole at the last step and after): not laid twice.")
            continue
        said += refuse_equal([(f"moving {s}", moving), (f"Reduce Motion {s}", stood)], "teeth sheet")
        grid.append((f"HAND-SET, {s} of 100 run: moving (left), with Reduce Motion's bit (right): only the teeth whole at the step reached stand, no stub; the fill is the lane's own", [
            (f"moving, {s} of 100: {said_of(f'plain-{s:02d}', f'today-{s:02d}' if f'today-{s:02d}' in rows else 'floor', box)}" if f"today-{s:02d}" in rows else f"moving, {s} of 100", moving),
            (f"Reduce Motion, {s} of 100", stood)]))
    grid.append(("The tick the rows hurt, handed with the word: the strike wears no teeth (the pikes are a prop's, ENEMIES-lords.md l.90)", [("the strike's tick", live)]))
    # The closes.
    closes = []

    def close(shot, at, what):
        x0 = min(max(0, int(at[0] - CLOSE[0] / 2)), W - CLOSE[0])
        y0 = min(max(0, int(at[1] - CLOSE[1] / 2)), H - CLOSE[1])
        closes.append((what, still(shot)[y0:y0 + CLOSE[1], x0:x0 + CLOSE[0]]))

    mid_y = one["middle"]["y"]
    step = one["wide"] * px
    close("teeth-100", (one["first"]["x"] + step * 2.5, mid_y), "100 of 100: whole teeth")
    # The fill's head at a share: from the painted back end to the painted far end; read from the facts' places.
    close("teeth-50", (one["first"]["x"] + (one["right"]["x"] - one["first"]["x"]) * 0.5, mid_y), "50 of 100: the teeth by the fill's head")
    close("teeth-25", (one["first"]["x"] + (one["right"]["x"] - one["first"]["x"]) * 0.25, mid_y), "25 of 100: the teeth by the fill's head")
    close("teeth-100", (one["first"]["x"] + step * 0.4, mid_y), "100 of 100: the row's end at the gap")
    said += refuse_equal(closes, "teeth sheet")

    head = [
        f"Dusk Knight - a lane's teeth - V3 {one['name']} - {WINDOWS.get(a.window, a.window)} {W} x {H}",
        f"{a.tree}. Every cell is cut from a still of the marks' dev page (dev/teeth-still.mjs; drawn in {facts['drawing']}); the rows are handed the word by hand "
        f"(HAND-SET: no builder writes it yet). The rider stands in the gap; the lord stands up the gate line, out of these cells (he is in the film). "
        f"The teeth's sides are laid soft, as the facing blade's are (4 tones across one px; on the sheet of MARKS 47 they were hard).",
    ]
    out_name = f"Dusk Knight - a lane's teeth V3 {a.window}"
    os.makedirs(a.out, exist_ok=True)
    for size in SIZES:
        def sized(arr):
            return max(1, round(arr.shape[1] * size)), max(1, round(arr.shape[0] * size))
        row_w = max(sum(sized(c[1])[0] for c in r[1]) + (len(r[1]) + 1) * GAP for r in grid)
        sheet_w = max(row_w, len(closes) * (CLOSE[0] * TIMES + GAP) + GAP, 1200)
        probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
        f_h, f_t, f_s = font(20, True), font(14), font(13)
        lines = [(ln, f_h) for ln in wrap(probe, head[0], f_h, sheet_w - 2 * GAP)] + [(ln, f_t) for ln in wrap(probe, head[1] + f" Cells laid at {size:g} of the game's size.", f_t, sheet_w - 2 * GAP)]
        proof = f"MEASURED on the stills: the cells differ, each from the one it is set against ({len(said)} pairs read, differ.py)."
        foot_lines = [ln for s in [proof] + measures for ln in wrap(probe, s, f_s, sheet_w - 2 * GAP)]
        top = GAP + sum(26 if f is f_h else 19 for _, f in lines) + GAP
        label_lines = [wrap(probe, r[0], font(15, True), sheet_w - 2 * GAP) for r in grid]
        grid_h = sum(len(ll) * 20 + 2 + max(sized(c[1])[1] for c in r[1]) + 20 + GAP for ll, r in zip(label_lines, grid))
        close_h = 22 + CLOSE[1] * TIMES + 20 + GAP
        sheet_h = top + grid_h + close_h + len(foot_lines) * 18 + GAP + 4
        im = Image.new("RGB", (sheet_w, sheet_h), PAPER)
        d = ImageDraw.Draw(im)
        y = GAP
        for ln, f in lines:
            d.text((GAP, y), ln, font=f, fill=INK)
            y += 26 if f is f_h else 19
        y += GAP
        for ll, (_, cells) in zip(label_lines, grid):
            for ln in ll:
                d.text((GAP, y), ln, font=font(15, True), fill=INK)
                y += 20
            y += 2
            x = GAP
            h_most = 0
            for cap, arr in cells:
                w, h = sized(arr)
                cell = Image.fromarray(arr)
                if size != 1:
                    cell = cell.resize((w, h), Image.LANCZOS)
                im.paste(cell, (x, y))
                d.text((x, y + h + 2), cap, font=f_s, fill=DIM)
                x += w + GAP
                h_most = max(h_most, h)
            y += h_most + 20 + GAP
        d.text((GAP, y), f"Close, every px laid {TIMES} by {TIMES}, none smoothed", font=font(15, True), fill=INK)
        y += 22
        for i, (cap, arr) in enumerate(closes):
            cell = Image.fromarray(arr).resize((CLOSE[0] * TIMES, CLOSE[1] * TIMES), Image.NEAREST)
            x = GAP + i * (CLOSE[0] * TIMES + GAP)
            im.paste(cell, (x, y))
            d.text((x, y + CLOSE[1] * TIMES + 2), cap, font=f_s, fill=DIM)
        y += CLOSE[1] * TIMES + 20 + GAP + 4
        for ln in foot_lines:
            d.text((GAP, y), ln, font=f_s, fill=INK)
            y += 18
        buf = io.BytesIO()
        im.save(buf, "PNG", optimize=True)
        if buf.tell() < MOST_BYTES:
            path = os.path.join(a.out, f"{out_name} - {im.width}x{im.height}.png")
            open(path, "wb").write(buf.getvalue())
            print(f"teeth sheet: {path}, {buf.tell()} bytes, cells at {size:g} of the game's size")
            print(f"  {len(said)} pairs differ, the least: {min(said, key=lambda t: int(t.split(': ')[-1].split(' of ')[0]))}")
            for r in grid:
                for cap, _ in r[1]:
                    print("  " + cap)
            for s in measures:
                print("  " + s)
            return
    raise SystemExit("teeth sheet: no size of the tool's keeps the sheet under the most a proof may weigh")


if __name__ == "__main__":
    main()
