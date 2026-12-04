"""One sheet of a holed mark on the built page, and the proof read from its stills (Q6's proof; R81).

    python3 src/world/marks/dev/hole-sheet.py --dir <stills> --step <n> --window <wide|phoneUpright>
        --outer <L> --out <out.png> [--cut <W>x<H>]

`<stills>` holds still.mjs's three files of the step and the window: `...-hole-cut.png` (the holed mark,
`--hole`), `...-hole-whole.png` (the same mark with no hole, `--hole ... --whole`) and `...-bare.png` (no mark,
`--bare`). `--outer`: the radius the proof asked of its ring (still.mjs's `--ring <inner>x<outer>`), in L: the
proof's own asking, no number of the game.

The sheet: top left, the holed still at the page's own size (100%), `--cut` wide and high about the mark (the
whole mark where it fits); top right, the mark with no hole at 100%, cut about the hole; under them the holed
still about the hole at 300%, each pixel three across. No letter and no number is drawn on the picture.

The proof (the lead's rule of Dec 3, 2026, 11:33 PM MT), every line read from the drawn stills:
  - the three stills differ, each from each (differ.py, `refuse_equal`): no sheet where two are one picture;
  - the hole is the largest joined patch the whole mark is redder in than the holed one (pairs.py's finder);
    its width is the patch's reach across its own long way (differ.py's rectangle, the middle half);
  - the page's pixels to the L are read from the mark with no hole against the bare still: a circle laid
    through the outer corners of its patch, whose radius is `--outer` and the paint's outset
    (`mark_paint_outset_L`, by its name of src/data/settings.json) together;
  - the width in L is held against `boggart.lee_width_L` (by its name; LA7-gloaming-glade.md l.53);
  - inside the hole (every pixel of the patch's own rectangle further than INSIDE px from its four sides) the
    holed still is held against the bare one: the pixels that differ are counted (a mark that painted there
    would make them differ);
  - the line: in the patch's outer band the pixels of the ivory (`edge_ivory_rgb`, by its name) are counted in
    the holed still and in the whole one, and how far across the hole's long way they lie.
It ends with a fault, and writes no sheet, where the hole is not as wide as the plan's strip within a pixel
and a tenth, where a pixel inside differs, where no line is found, or where the sheet is 3,000,000 B or more.
Reads PIL, numpy and cv2.
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

from differ import refuse_equal
from pairs import game_patch_mask

GROUND = (38, 38, 42)
GUTTER = 12
ROOM = 24
BIG = 3
# How far inside the hole's outline a pixel must lie to be asked whether the mark painted it (px of the
# still; the line and the antialiased edge lie nearer the outline than this).
INSIDE = 6
# How near the ivory a pixel must be to be counted (each channel): the line is drawn over the floor through
# the page's antialias.
NEAR = 40
MOST = 3_000_000
HERE = os.path.dirname(os.path.abspath(__file__))


def setting(name):
    with open(os.path.join(HERE, "..", "..", "..", "data", "settings.json")) as f:
        return json.load(f)[name]["value"]


def circle(pts):
    """A circle through points, least squares; the points further than a pixel and a half from it are left
    out and it is laid again (the corners of a gap and of the window's edge are not on the mark's rim)."""
    keep = np.ones(len(pts), bool)
    for _ in range(8):
        p = pts[keep]
        a = np.c_[2 * p, np.ones(len(p))]
        sol, *_ = np.linalg.lstsq(a, (p ** 2).sum(1), rcond=None)
        mid = sol[:2]
        r = float(np.sqrt(sol[2] + mid @ mid))
        off = np.abs(np.sqrt(((pts - mid) ** 2).sum(1)) - r)
        again = off <= max(1.5, np.percentile(off, 60))
        if again.sum() < 8 or np.array_equal(again, keep):
            break
        keep = again
    return mid, r, int(keep.sum())


def rectangle(mask):
    """differ.py's reading of a patch as a rectangle: its two axes, and its reach along each (the median of
    the middle half)."""
    ys, xs = np.nonzero(mask)
    pts = np.stack([xs, ys], 1).astype(np.float64)
    mid = pts.mean(0)
    _, _, vt = np.linalg.svd(pts - mid, full_matrices=False)
    u, v = (pts - mid) @ vt[0], (pts - mid) @ vt[1]

    def reach(along, across):
        bins = np.round(along).astype(int)
        lows, highs = [], []
        for k in range(int(np.percentile(along, 25)), int(np.percentile(along, 75))):
            sel = across[bins == k]
            if sel.size:
                lows.append(sel.min())
                highs.append(sel.max())
        return float(np.median(lows)), float(np.median(highs))

    return mid, vt, reach(u, v), reach(v, u)


def crop(im, cx, cy, w, h):
    w, h = min(w, im.width), min(h, im.height)
    x0 = int(min(max(round(cx - w / 2), 0), im.width - w))
    y0 = int(min(max(round(cy - h / 2), 0), im.height - h))
    return im.crop((x0, y0, x0 + w, y0 + h))


def main(argv):
    def word(name, else_=None):
        return argv[argv.index(name) + 1] if name in argv else else_
    where, step, window, out = word("--dir"), word("--step"), word("--window"), word("--out")
    outer = float(word("--outer"))
    if None in (where, step, window, out):
        raise SystemExit(__doc__)
    size = tuple(int(v) for v in word("--cut", "1000x900").split("x"))
    stem = f"{where}/marks-s{step}-{window}"
    cut, whole, bare = (Image.open(f"{stem}-{k}.png").convert("RGB") for k in ("hole-cut", "hole-whole", "bare"))
    who = f"hole-sheet: step {step}, {window}"
    for line in refuse_equal([("holed", np.array(cut)), ("whole", np.array(whole)), ("bare", np.array(bare))], who):
        print(line)

    # The page's pixels to the L, from the mark with no hole.
    mbox, mark = game_patch_mask(whole, bare)
    outline, _ = cv2.findContours(mark.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    hull = cv2.convexHull(max(outline, key=len))[:, 0, :].astype(np.float64)
    mid, r, n = circle(hull)
    px = r / (outer + setting("mark_paint_outset_L"))
    print(f"{who}: the mark with no hole {mbox[2]} x {mbox[3]} px at ({mbox[0]}, {mbox[1]}); its rim a circle of {r:.1f} px about ({mid[0]:.1f}, {mid[1]:.1f}), "
          f"through {n} of its {len(hull)} outer corners; {px:.2f} px to the L")

    # The hole: what the whole mark painted and the holed one did not.
    hbox, hole = game_patch_mask(whole, cut)
    hmid, vt, (v0, v1), (u0, u1) = rectangle(hole)
    wide = v1 - v0
    want = setting("boggart.lee_width_L")
    print(f"{who}: the hole {hbox[2]} x {hbox[3]} px at ({hbox[0]}, {hbox[1]}), {int(hole.sum())} px; its own rectangle {u1 - u0:.1f} px long, {wide:.1f} px wide: "
          f"{wide / px:.3f} L wide ({(u1 - u0) / px:.2f} L long); the plan's strip, boggart.lee_width_L: {want} L = {want * px:.1f} px")
    if abs(wide - want * px) > 1.1:
        raise SystemExit(f"{who}: REFUSED: the hole is {wide:.1f} px wide and the plan's strip {want * px:.1f} px")

    # Inside the hole: nothing of the mark.
    # The hole's own rectangle less INSIDE px at every side, every pixel of it: the patch itself is no ruler
    # here, for it runs out a few px into a rim line where the holed mark's rim is laid in straight pieces
    # and the whole mark's as a true arc. Beyond the mark's rim both stills are the bare floor.
    grid = np.stack(np.meshgrid(np.arange(cut.width), np.arange(cut.height)), -1).astype(np.float64) - hmid
    gu, gv = grid @ vt[0], grid @ vt[1]
    inner = (gu >= u0 + INSIDE) & (gu <= u1 - INSIDE) & (gv >= v0 + INSIDE) & (gv <= v1 - INSIDE)
    a, b, c = (np.array(k).astype(np.int16) for k in (cut, bare, whole))
    differs = np.any(a != b, axis=-1) & inner
    painted = np.any(c != b, axis=-1) & inner
    print(f"{who}: inside the hole's own rectangle, {INSIDE} px and more from its four sides: {int(inner.sum())} px; the holed still differs there from the bare one in "
          f"{int(differs.sum())} px, the whole one in {int(painted.sum())} px")
    if differs.any():
        raise SystemExit(f"{who}: REFUSED: {int(differs.sum())} px inside the hole differ from the still with no mark")

    # The line: ivory in the hole's outer band, in the holed still and not in the whole one.
    hexa = setting("edge_ivory_rgb").lstrip("#")
    ivory = np.array([int(hexa[k:k + 2], 16) for k in (0, 2, 4)], dtype=np.int16)
    band = cv2.dilate(hole.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & ~inner
    lines = np.all(np.abs(a - ivory) <= NEAR, axis=-1) & band
    was = np.all(np.abs(c - ivory) <= NEAR, axis=-1) & band
    ys, xs = np.nonzero(lines)
    if xs.size == 0:
        raise SystemExit(f"{who}: REFUSED: no pixel of the line's ivory at the hole")
    pts = np.stack([xs, ys], 1).astype(np.float64) - hmid
    along, across = pts @ vt[0], pts @ vt[1]
    sides = [across[across < (v0 + v1) / 2], across[across >= (v0 + v1) / 2]]
    runs = [along[across < (v0 + v1) / 2], along[across >= (v0 + v1) / 2]]
    print(f"{who}: the line: {xs.size} px of #{hexa.upper()} (each channel within {NEAR}) at the hole in the holed still, {int(was.sum())} in the whole one; "
          + "; ".join(f"side {k + 1}: {s.size} px, {abs(np.median(s) - (v0, v1)[k]):.1f} px inside the side at the median, {r_.max() - r_.min():.0f} px long ({(r_.max() - r_.min()) / px:.2f} L)"
                      for k, (s, r_) in enumerate(zip(sides, runs)) if s.size)
          + f"; further than {INSIDE} px from both long sides: {int(((across > v0 + INSIDE) & (across < v1 - INSIDE)).sum())} px")
    if any(s.size == 0 for s in sides):
        raise SystemExit(f"{who}: REFUSED: a long side of the hole carries no line")

    # The sheet.
    mcx, mcy = (mid[0], mid[1])
    top = crop(cut, mcx, mcy, *size)
    hcx, hcy = hbox[0] + hbox[2] / 2, hbox[1] + hbox[3] / 2
    side = crop(whole, hcx, hcy, hbox[2] + 2 * ROOM, hbox[3] + 2 * ROOM)
    most = (top.width + GUTTER + side.width) // BIG
    small = crop(cut, hcx, hcy, min(hbox[2] + 2 * ROOM, most), hbox[3] + 2 * ROOM)
    big = small.resize((small.width * BIG, small.height * BIG), Image.Resampling.NEAREST)
    sheet = Image.new("RGB", (GUTTER * 2 + max(top.width + GUTTER + side.width, big.width), GUTTER * 3 + top.height + big.height), GROUND)
    sheet.paste(top, (GUTTER, GUTTER))
    sheet.paste(side, (GUTTER * 2 + top.width, GUTTER))
    sheet.paste(big, (GUTTER, GUTTER * 2 + top.height))
    sheet.save(out, optimize=True)
    weight = os.path.getsize(out)
    print(f"{who}: sheet {out}: {sheet.width} x {sheet.height}, {weight} B; holed at 100% {top.width} x {top.height}, whole at 100% {side.width} x {side.height}, "
          f"holed at 300% of {small.width} x {small.height}")
    if weight >= MOST:
        os.remove(out)
        raise SystemExit(f"{who}: REFUSED: the sheet is {weight} B, no proof of {MOST} B or more")


if __name__ == "__main__":
    main(sys.argv[1:])
