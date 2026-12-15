#!/usr/bin/env python3
"""THE GREATSWORD'S CUT WITH FLASHING ON, BEFORE AND AFTER ITS TAMING, ONE SHEET FOR THE EYE (row O2983 (a); the lead's fx174 (2) (d) of Dec 13,
2026 and his fx181 of 8:45 AM MT: "the cut must still say its reach and a hit must still read as a hit"; src/world/effects/greatsword.ts, `SWING.glow`).

WHAT IT SHOWS: stills of the game AT THE GAME'S OWN SIZE, a px of the still a px of the sheet, cut about the window's middle where the knight rides:
the same steps of the same stored ride on the computer's window, Flashing on, every weapon in (the game as played), BEFORE the taming and AFTER
it, and where the two differ. THE CROP IS READ FROM THE DRAWN PICTURES: the box of every px that differs on any step shown, and a margin. Above them THE FIGURES of the flash measure (assets-src/fx-flare/flash_guide.py), read by name from the records of
the three measuring runs of the Greatsword alone: Flashing on before, `reduced`, Flashing on after.

IT PROVES THE STILLS DIFFER BEFORE IT WRITES: for every step it counts the px whose bytes differ between the two stills, in the crop and outside
it, and the px whose relative luminance differs by more than EPS; where NO step shown differs in the crop it writes nothing and exits 1.

    python3 -B assets-src/fx-greatsword/tame_sheet.py
Reads out/work/o2983-eye/{before,after}/level-wide-t<step>-painted.png and out/work/m3-o2983/record-<run>.json. Writes one PNG under
assets-src/fx-greatsword/proof/, its true size in its name; removes nothing. No number of the game is typed.
"""
import json
import pathlib
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'assets-src/fx-flare'))
import flash_guide as G  # noqa: E402

EYE = ROOT / 'out/work/o2983-eye'
RECORDS = ROOT / 'out/work/m3-o2983'
# The sheet's own measures, none of the game's: the steps of the stored ride shown (a side cut and two of the round, read from the measure's
# blocks: work/reports/effects_painter.md, Dec 13, 2026), the margin of the crop about all that differs in px of the still, the least difference of relative
# luminance that counts (far under the web guide's 0.10 of a flash), the coarser block the lead's bar is read at, the margins.
STEPS = (37952, 37966, 37974)
MARGIN, EPS, BLOCK = 12, 0.02, '60 css px'
GAP, PAD, LABEL_W, TEXT_H = 6, 16, 170, 22
RUNS = (('Flashing ON, BEFORE (SWING.glow as it was)', 'a2-sword-alone'), ('Flashing REDUCED (the light not laid; not turned by this row)', 'a3-sword-alone-reduced'),
        ('Flashing ON, AFTER the taming', 'a4-sword-alone-tamed'))
# STATED, the lead's own (fx174 (2), fx181): his WORKING bar, a share of the safe area in one and the same second at blocks of 60 px. The plan names none;
# the web guide's own limit is the whole safe area (1).
BAR = 0.8
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
INK, PAPER = (232, 232, 232), (18, 18, 20)


def linear(a):
    """The bytes of a still to linear light (the sRGB curve of flash_guide.py)."""
    v = a.astype(np.float64) / 255
    return np.where(v <= G.KNEE, v / G.SLOPE, ((v + G.OFF) / G.DIV) ** G.POW)


def figure(run):
    """A run's figure at the coarser block, read by name from its record: px over three flashes within one field in one second, its share of the safe area."""
    f = RECORDS / f'record-{run}.json'
    if not f.exists():
        G.die(f'no record of the run {run}: {f.relative_to(ROOT)}')
    w = json.loads(f.read_text())['words'][run]
    c = w['atCoarserBlocks'][BLOCK]
    return w['flashing'], c['withinOneField_px'], w['safeAreaPx'], c['mostFlashes'], w['steps']


def main():
    figs = [(label, run) + figure(run) for label, run in RUNS]
    for label, run, flashing, px, safe, most, steps in figs:
        print(f'tame sheet: {run}: flashing {flashing}, steps {steps[0]} to {steps[1]}, at blocks of {BLOCK}: {px} px of {safe} = {px / safe:.3f} of the safe area, most flashes of a block {most}')
    stills = {}
    for which in ('before', 'after'):
        for t in STEPS:
            f = EYE / which / f'level-wide-t{t}-painted.png'
            if not f.exists():
                G.die(f'no still {f.relative_to(ROOT)}')
            stills[which, t] = np.asarray(Image.open(f).convert('RGB'))
    h, w = stills['before', STEPS[0]].shape[:2]
    bytes_differ = {}
    for t in STEPS:
        if stills['before', t].shape != stills['after', t].shape or stills['before', t].shape[:2] != (h, w):
            G.die(f'step {t}: the stills are not of one size')
        bytes_differ[t] = (stills['before', t] != stills['after', t]).any(axis=2)
    union = np.any([bytes_differ[t] for t in STEPS], axis=0)
    if not union.any():
        G.die('NO step shown differs between the two stills: no sheet is written')
    rows_u, cols_u = np.nonzero(union)
    y0, y1 = max(0, int(rows_u.min()) - MARGIN), min(h, int(rows_u.max()) + 1 + MARGIN)
    x0, x1 = max(0, int(cols_u.min()) - MARGIN), min(w, int(cols_u.max()) + 1 + MARGIN)
    counts = {}
    for t in STEPS:
        b, a = stills['before', t], stills['after', t]
        byte = bytes_differ[t]
        lb, la = G.lum(linear(b)), G.lum(linear(a))
        far = np.abs(la - lb) > EPS
        inside = int(byte[y0:y1, x0:x1].sum())
        rows, cols = np.nonzero(byte)
        box = (int(cols.min()), int(rows.min()), int(cols.max()), int(rows.max())) if rows.size else None
        change = float((la - lb)[y0:y1, x0:x1][far[y0:y1, x0:x1]].mean()) if far[y0:y1, x0:x1].any() else 0.0
        counts[t] = (inside, int(byte.sum()) - inside, int(far[y0:y1, x0:x1].sum()), change, far)
        print(f'tame sheet: step {t}: {inside} px differ by their bytes in the crop ({x0},{y0} to {x1},{y1}), {int(byte.sum()) - inside} outside it; the box of all that differ {box}; '
              f'{counts[t][2]} px in the crop differ by more than {EPS} of relative luminance, their mean change, after less before, {change:+.3f}')
    if not any(c[0] for c in counts.values()):
        G.die('NO step shown differs between the two stills in the crop: no sheet is written')
    cw, ch = x1 - x0, y1 - y0
    f14, f16, b18 = ImageFont.truetype(FONT, 14), ImageFont.truetype(FONT, 16), ImageFont.truetype(BOLD, 18)
    head = [
        ('THE GREATSWORD\'S CUT WITH FLASHING ON, BEFORE AND AFTER ITS TAMING (row O2983 (a); src/world/effects/greatsword.ts, SWING.glow). A WORKING LOOK, not approved.', b18),
        (f'Stills of the game at the game\'s own size (a px a px), the px {x0},{y0} to {x1},{y1} of the computer\'s window (the box of all that differs, and {MARGIN} px): the same steps of one stored ride, every weapon in. Third row: white where', f16),
        (f'a px differs by more than {EPS} of relative luminance; under it the px that differ by their bytes in the crop, those outside it, and the mean change of the white ones.', f16),
        (f'THE FIGURES (the flash measure, the Greatsword alone, the worst second, blocks of 60 px, a share of the safe area; the lead\'s WORKING bar is under {BAR}: his figure, the plan names none,', f16),
        ('the web guide\'s own limit is 1):   ' + '     '.join(f'{label}: {px:,} px = {px / safe:.3f}' for label, run, flashing, px, safe, most, steps in figs), f16),
        (G.LINE, f14),
    ]
    head_h = PAD + sum(TEXT_H + (6 if f is b18 else 2) for _, f in head) + PAD
    W = max(PAD + LABEL_W + len(STEPS) * (cw + GAP) + PAD, PAD + max(int(ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(t, f)) for t, f in head) + PAD)
    H = head_h + TEXT_H + 3 * (ch + GAP) + 2 * TEXT_H + PAD
    sheet = Image.new('RGB', (W, H), PAPER)
    g = ImageDraw.Draw(sheet)
    y = PAD
    for text, f in head:
        g.text((PAD, y), text, INK, f)
        y += TEXT_H + (6 if f is b18 else 2)
    for j, word in enumerate(('BEFORE', 'AFTER', 'WHERE THEY DIFFER')):
        g.text((PAD, head_h + TEXT_H + j * (ch + GAP) + ch // 2 - 8), word, INK, f14)
    for q, t in enumerate(STEPS):
        x = PAD + LABEL_W + q * (cw + GAP)
        g.text((x, head_h), f'step {t}', INK, f14)
        for j, which in enumerate(('before', 'after')):
            sheet.paste(Image.fromarray(stills[which, t][y0:y1, x0:x1]), (x, head_h + TEXT_H + j * (ch + GAP)))
        inside, outside, far_n, change, far = counts[t]
        sheet.paste(Image.fromarray(np.where(far[y0:y1, x0:x1], 255, 0).astype(np.uint8)).convert('RGB'), (x, head_h + TEXT_H + 2 * (ch + GAP)))
        g.text((x, head_h + TEXT_H + 3 * (ch + GAP)), f'{inside:,} px differ in the crop, {outside:,} outside it', INK, f14)
        g.text((x, head_h + 2 * TEXT_H + 3 * (ch + GAP)), f'{far_n:,} px white, their mean change {change:+.3f}', INK, f14)
    out = ROOT / 'assets-src/fx-greatsword/proof' / f'Dusk Knight - WORKING the Greatswords cut with Flashing on before and after its taming, the games own size, wide - {W}x{H}.png'
    sheet.save(out, optimize=True)
    size = out.stat().st_size
    print(f'tame sheet: {out.relative_to(ROOT)}: {W}x{H}, {size} B')
    if size > 3_000_000:
        G.die(f'the sheet is {size} B, over the 3,000,000 B a proof may hold: it stays where it is and is named')


if __name__ == '__main__':
    main()
