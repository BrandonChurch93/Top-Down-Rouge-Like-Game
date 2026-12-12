#!/usr/bin/env python3
"""KIT 159, THE PICTURE MEMORY: TWO PICTURES HELD FOR THE MENUS, AS CUT AND AT THEIR WIDEST DRAW, in the judged windows
that draw each. A sheet for the lead's look, made as KIT 132's was (proof_memory.py, whose pair(), colours and face
this script takes): the trim makes each picture smaller once, and the page then draws it from fewer px, so PAINTED
PIXELS MOVE. This script counts them and lays the two states one over the other; it judges nothing.

The stills are moments of the carried layouts drawn by the game's own painter served from the source, once with the
pack of the head before the cure (the red's commit) and once with the cure's:

  node tests/world/kit/stills.mjs --source --out <folder> loadout/focus_ride_out delete_save/step2
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_memory_menus.py <folder before> <folder after> "<before, short sha>" "<after, short sha>"

THE PROOF THAT THE TWO STATES DIFFER (the lead's rule for every sheet that sets two states side by side): every pair
of stills laid is compared px for px and its count is printed; a pair laid on the sheet in which no px differs stops
the script (exit 1) with its name. A WINDOW THAT DOES NOT DRAW THE PICTURE (the upright phone lays another red button
on the last step of deleting a save) is not laid; the script holds that its two stills are one, px for px, and says
so on the sheet. WHERE A CELL IS CUT is read from the two stills themselves: the place of the cell's size that holds
the most px that differ (the first of equals on a grid of STEP px), so none is picked by eye. Every px of a still
is drawn as a whole square of sheet px, none smoothed. Reads no clock and no random number.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_memory import DIM, GOLD, GROUND, INK, RULE, WINDOWS, font, pair  # noqa: E402

HERE = Path(__file__).resolve().parent
# (what the row shows, the moment by window; None where the window does not draw the picture)
ROWS = [
    ('plinth: Loadout, Text 100', {w: 'loadout/focus_ride_out_%s' % w for w, _ in WINDOWS}),
    ('button.danger.c.t1: Delete save, the last step, Text 100', {'wide': 'delete_save/step2_wide', 'ipad': 'delete_save/step2_ipad', 'phoneUpright': None, 'phoneSideways': 'delete_save/step2_phoneSideways'}),
]
NOT_DRAWN = {'phoneUpright': 'delete_save/step2_phoneUpright'}
# What the sheet says of itself (KIT 160: proof_memory_over.py lays its own rows by this script and sets these).
HEAD = 'Two pictures held for the menus: as cut (upper) and at their widest draw (lower). NOT JUDGED.'
KIT = 'KIT 159'
OUT = 'two pictures held for the menus as cut and at their widest draw, judged windows, not judged'
CROP = (360, 110)  # px of the still shown in a cell
STEP = 2           # px between two places tried for a cell
TIMES = 2          # sheet px a px of the still
PAD = 24


def main():
    before, after, sha_a, sha_b = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3], sys.argv[4]
    f_head, f_text, f_small = font(32), font(22), font(18)
    cw, ch = CROP[0] * TIMES, CROP[1] * TIMES
    cell_w, cell_h = cw + PAD, 2 * ch + 96
    W = PAD + len(WINDOWS) * cell_w
    H = PAD + 150 + len(ROWS) * (cell_h + 40) + PAD
    sheet = Image.new('RGB', (W, H), GROUND)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), HEAD, font=f_head, fill=INK)
    d.text((PAD, PAD + 46), f'The kit\'s own trim, {KIT}. Upper: {sha_a}. Lower: {sha_b}. Each px of the still is {TIMES} by {TIMES} px here, none smoothed.', font=f_text, fill=INK)
    d.text((PAD, PAD + 78), 'Painted pixels move: under each pair, how many px of the whole still differ and the largest step of a channel (of 255).', font=f_text, fill=INK)
    for i, (_, label) in enumerate(WINDOWS):
        d.text((PAD + i * cell_w, PAD + 116), label, font=f_text, fill=GOLD)
    y = PAD + 150
    total, laid = 0, 0
    for what, moments in ROWS:
        d.text((PAD, y), what, font=f_text, fill=GOLD)
        y += 34
        for i, (w, _) in enumerate(WINDOWS):
            x = PAD + i * cell_w
            name = moments[w]
            if name is None:
                a, b, diff = pair(before, after, NOT_DRAWN[w])
                n = int((diff > 0).sum())
                print(f'{NOT_DRAWN[w]}: {a.shape[1]} x {a.shape[0]}, {n} px differ: this window does not draw the picture')
                if n != 0:
                    sys.exit(f'{NOT_DRAWN[w]}: said not to draw the picture, and {n} px differ between the two stills')
                d.text((x, y + ch - 30), 'This window lays another button here:', font=f_small, fill=DIM)
                d.text((x, y + ch - 6), 'its two stills are one, px for px (0 differ).', font=f_small, fill=DIM)
                continue
            a, b, diff = pair(before, after, name)
            n, step = int((diff > 0).sum()), int(diff.max())
            print(f'{name}: {a.shape[1]} x {a.shape[0]}, {n} px differ, the largest step {step}')
            if n == 0:
                sys.exit(f'{name}: no px differs between the two stills; the sheet would show one state twice')
            total += n
            laid += 1
            # The place of the still, of the cell's size, that holds the most px that differ (the first of equals, on
            # a grid of STEP px): by sums over the count of differing px, so no place is picked by eye.
            m = np.pad((diff > 0).astype(np.int64).cumsum(axis=0).cumsum(axis=1), ((1, 0), (1, 0)))
            hh, ww = CROP[1], CROP[0]
            counts = (m[hh:, ww:] - m[:-hh, ww:] - m[hh:, :-ww] + m[:-hh, :-ww])[::STEP, ::STEP]
            at = np.unravel_index(int(counts.argmax()), counts.shape)
            y0, x0 = int(at[0]) * STEP, int(at[1]) * STEP
            for k, arr in enumerate((a, b)):
                crop = Image.fromarray(arr[y0:y0 + CROP[1], x0:x0 + CROP[0], :3].astype('uint8'), 'RGB')
                sheet.paste(crop.resize((crop.width * TIMES, crop.height * TIMES), Image.NEAREST), (x, y + k * (ch + 6)))
            d.text((x, y + 2 * ch + 14), f'{n} px differ, largest step {step}', font=f_small, fill=DIM)
            d.text((x, y + 2 * ch + 38), f'from ({x0}, {y0}) of {a.shape[1]} x {a.shape[0]}', font=f_small, fill=DIM)
        y += cell_h
        d.line((PAD, y - 22, W - PAD, y - 22), fill=RULE, width=1)
        y += 6
    out = HERE / 'proof' / f'Dusk Knight - {OUT} - {W}x{H}.png'
    sheet.save(out, optimize=True)
    print(f'MEASURED: {laid} pairs of stills laid, every one differs; {total} px differ in all')
    print(out.relative_to(HERE.parents[1]), out.stat().st_size, 'B')


if __name__ == '__main__':
    main()
