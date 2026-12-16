#!/usr/bin/env python3
"""THE ROUND'S FILL BEFORE AND AFTER ITS CURE, ONE SHEET (row O2983 (a), the cure 9c8a5160b806b101bf7de519eddab3b8550fa5ee of
src/world/effects/reach.ts: the Greatsword's round was laid as a wedge short of a whole round at the facings where its half angle falls a
rounding short of pi, and a notch of the ground stood bare inside the cut).

WHAT IT SHOWS AND WHAT NOT: no still of the game. The two measuring runs of the row (the Greatsword alone, the computer's window, Flashing
on, the same 180 steps of the same stored ride) left, for every picture, the mean linear R, G, B of each block of 10 CSS px AS DRAWN
(assets-src/fx-flare/flash_guide.py, `load`). This script lays those blocks back as small pictures, a tenth as sharp as the game, about
the window's middle where the knight rides: the run BEFORE the cure, the run AFTER it, and the blocks where the two differ.

IT PROVES THE TWO DIFFER BEFORE IT WRITES: for every picture shown it counts the blocks whose relative luminance differs by more than
EPS between the two runs; where NO picture shown differs it writes nothing and exits 1. It prints the count for each picture and, for
the whole stretch, in which pictures the two runs differ at all.

    python3 -B assets-src/fx-flare/round_fill_sheet.py
Reads out/work/m3-o2983/guide-{a,a2}-sword-alone-wide.{json,f32}. Writes one PNG under assets-src/fx-flare/proof/, its true size in its
name; removes nothing. No number of the game is typed: the steps a second are read by name (flash_guide.hz).
"""
import pathlib
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'assets-src/fx-flare'))
import flash_guide as G  # noqa: E402

FOLDER = ROOT / 'out/work/m3-o2983'
BEFORE, AFTER = 'a-sword-alone', 'a2-sword-alone'
# The sheet's own measures, none of the game's: the bands of pictures shown (the round live from 86 and from 138 in these runs, read from
# the blocks: work/reports/effects_painter.md, Dec 13, 2026), the half sides of the crop in blocks, the enlargement, the least difference
# of relative luminance that counts as a difference (far under the web guide's 0.10 of a flash), the margins.
BANDS = ((86, 97), (142, 153))
HALF_ROWS, HALF_COLS, ZOOM, EPS = 26, 30, 4, 0.02
GAP, PAD, LABEL_W, TEXT_H = 6, 16, 150, 22
# STATED, not read by this script: what each run's own print said when it began (the "== begun" line of /tmp/gs/m3/run-a-sword-alone.txt, Dec 13, 2026,
# 7:35:43 AM MT, and of run-a2-sword-alone.txt, 8:13:39 AM MT; the record of the row holds both lines): the head of the working copy, and the id of
# src/scenes/level/view.ts with the scene builder's one scratch line (view-litout.diff, his yes by path of 7:55 AM MT) laid for the run.
TREE_BEFORE = '45e0ecfcb0d2329caf32a42b8ba8118030189fb8'
TREE_AFTER = '9c96757ea1b3cb5d9301ea7ad46803e137cef15e'
VIEW_LAID = '405d7f2a067a789b3449984a68b5e2a74ed4ae4e'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
INK, PAPER, MARK = (232, 232, 232), (18, 18, 20), (255, 255, 255)


def shown(S):
    """Linear R, G, B of the blocks to the bytes of a picture (the sRGB curve of flash_guide.py, turned about)."""
    a = np.clip(S[..., :3], 0, 1)
    return (np.where(a <= G.KNEE / G.SLOPE, a * G.SLOPE, G.DIV * a ** (1 / G.POW) - G.OFF) * 255 + 0.5).astype(np.uint8)


def main():
    fb, Sb, _ = G.load(FOLDER, BEFORE, 'wide')
    fa, Sa, _ = G.load(FOLDER, AFTER, 'wide')
    for k in ('fromStep', 'pictures', 'replay', 'flashing', 'calm', 'mutedShapes', 'screenShakePct', 'rows', 'cols'):
        if fb[k] != fa[k]:
            G.die(f'the two runs are not of the same words: {k} is {fb[k]} before and {fa[k]} after')
    Lb, La = G.lum(Sb[..., :3]), G.lum(Sa[..., :3])
    d = np.abs(La - Lb) > EPS
    per = d.reshape(d.shape[0], -1).sum(1)
    differing = [int(t) for t in np.nonzero(per)[0]]
    print(f'round fill sheet: over the whole stretch of {d.shape[0]} pictures the two runs differ (a block by more than {EPS}) in {len(differing)} pictures: {differing}')
    rows, cols = fb['rows'], fb['cols']
    r0, r1, c0, c1 = rows // 2 - HALF_ROWS, rows // 2 + HALF_ROWS, cols // 2 - HALF_COLS, cols // 2 + HALF_COLS
    pics = [t for a, b in BANDS for t in range(a, b + 1)]
    in_crop = {t: int(d[t, r0:r1, c0:c1].sum()) for t in pics}
    rise = {t: float((La[t] - Lb[t])[r0:r1, c0:c1][d[t, r0:r1, c0:c1]].mean()) if in_crop[t] else 0.0 for t in pics}
    for t in pics:
        print(f'round fill sheet: picture {t} (step {fb["fromStep"] + t}): {in_crop[t]} blocks differ in the crop (the mean change of relative luminance on those, after less before, {rise[t]:+.3f}), {int(per[t])} in the whole picture')
    if not any(in_crop.values()):
        G.die('NO picture shown differs between the two runs: no sheet is written')
    th, tw = (r1 - r0) * ZOOM, (c1 - c0) * ZOOM
    n = max(b - a + 1 for a, b in BANDS)
    f14, f16, b18 = ImageFont.truetype(FONT, 14), ImageFont.truetype(FONT, 16), ImageFont.truetype(BOLD, 18)
    head = [
        ('THE GREATSWORD\'S ROUND, ITS FILL BEFORE AND AFTER THE CURE OF THE BARE NOTCH (row O2983 (a); src/world/effects/reach.ts). A WORKING LOOK, not approved.', b18),
        (f'NOT stills of the game: the blocks of 10 px the flash measure read from the DRAWN pictures of two runs (a tenth as sharp), about the window\'s middle; {fb["replay"]}, steps {fb["fromStep"]} on,', f16),
        ('the computer\'s window, Flashing on, the Greatsword alone (the other weapons, the bodies, the marks and the shake muted by the measure\'s own words). Third row: white where a block differs', f16),
        (f'by more than {EPS} of relative luminance; under each picture the count of such blocks IN THE CROP and the mean change of relative luminance on those blocks, after less before.', f16),
        (f'STATED, from each run\'s own print (the two json name no tree): BEFORE: the working copy of {TREE_BEFORE}; AFTER: of {TREE_AFTER}; in both, for the run alone,', f16),
        (f'the scene builder\'s one scratch line laid in src/scenes/level/view.ts (its id {VIEW_LAID}; it takes the scene\'s own lights out of the measure), in no commit, laid back after.', f16),
        (G.LINE, f14),
    ]
    head_h = PAD + sum(TEXT_H + (6 if f is b18 else 2) for _, f in head) + PAD
    band_h = TEXT_H + 3 * (th + GAP) + TEXT_H + PAD
    W = PAD + LABEL_W + n * (tw + GAP) + PAD
    H = head_h + len(BANDS) * band_h
    sheet = Image.new('RGB', (W, H), PAPER)
    g = ImageDraw.Draw(sheet)
    y = PAD
    for text, f in head:
        g.text((PAD, y), text, INK, f)
        y += TEXT_H + (6 if f is b18 else 2)
    pb, pa = shown(Sb), shown(Sa)
    for i, (a, b) in enumerate(BANDS):
        y0 = head_h + i * band_h
        for j, word in enumerate(('BEFORE', 'AFTER', 'WHERE THEY DIFFER')):
            g.text((PAD, y0 + TEXT_H + j * (th + GAP) + th // 2 - 8), word, INK, f14)
        for q, t in enumerate(range(a, b + 1)):
            x = PAD + LABEL_W + q * (tw + GAP)
            g.text((x, y0), f'picture {t}', INK, f14)
            for j, p in enumerate((pb[t, r0:r1, c0:c1], pa[t, r0:r1, c0:c1])):
                sheet.paste(Image.fromarray(np.kron(p, np.ones((ZOOM, ZOOM, 1), np.uint8))), (x, y0 + TEXT_H + j * (th + GAP)))
            m = np.where(d[t, r0:r1, c0:c1], 255, 0).astype(np.uint8)
            sheet.paste(Image.fromarray(np.kron(m, np.ones((ZOOM, ZOOM), np.uint8))).convert('RGB'), (x, y0 + TEXT_H + 2 * (th + GAP)))
            g.text((x, y0 + TEXT_H + 3 * (th + GAP)), f'{in_crop[t]} blocks, {rise[t]:+.3f}', INK, f14)
    out = ROOT / 'assets-src/fx-flare/proof' / f'Dusk Knight - WORKING the Greatswords round fill before and after the cure of the bare notch, the measures blocks of 10 px, wide - {W}x{H}.png'
    sheet.save(out, optimize=True)
    size = out.stat().st_size
    print(f'round fill sheet: {out.relative_to(ROOT)}: {W}x{H}, {size} B')
    if size > 3_000_000:
        G.die(f'the sheet is {size} B, over the 3,000,000 B a proof may hold: it stays where it is and is named')


if __name__ == '__main__':
    main()
