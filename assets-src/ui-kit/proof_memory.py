#!/usr/bin/env python3
"""KIT 132, THE PICTURE MEMORY: THE FIVE PICTURES HELD OVER A RIDE, AS CUT AND AT THEIR WIDEST DRAW, in the four windows.
A sheet for the lead's look: the trim makes each picture smaller once, and the page then draws it from fewer px, so
PAINTED PIXELS MOVE. This script counts them and lays the two states one over the other; it judges nothing.

The stills are moments of the carried layouts drawn by the game's own painter served from the source, once on the head
before the cure (the red's commit) and once on the cure's:

  node tests/world/kit/stills.mjs --source --text 150 --out <folder> remap_keys/controller_caps_nintendo loadout/focus_ride_out
  node tests/world/kit/stills.mjs --source --text 150 --windows phoneUpright,phoneSideways --out <folder> remap_keys/controller_caps_nintendo_not_approved
  node tests/world/kit/stills.mjs --source --out <folder> buy_confirm/upgrade_rank credits/first_viewing
  node tests/world/kit/stills.mjs --source --windows phoneSideways --out <folder> upgrades/short_gold
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_memory.py <folder before> <folder after> "<before, short sha>" "<after, short sha>"

THE PROOF THAT THE TWO STATES DIFFER (the lead's rule for every sheet that sets two states side by side): every pair
of stills is compared px for px and its count is printed; a pair laid on the sheet in which no px differs stops the
script (exit 1) with its name. WHERE A CELL IS CUT is read from the two stills themselves: the place of the
cell's size that holds the most px that differ (the first of equals on a grid of STEP px), so none is picked by eye. Every px of a still is drawn as a whole square of sheet px, none smoothed.
Reads no clock and no random number.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
WINDOWS = [('wide', 'the computer'), ('ipad', 'the iPad'), ('phoneUpright', 'the upright phone'), ('phoneSideways', 'the sideways phone')]
# (what the row shows, the moment by window: a word for all, or one a window)
ROWS = [
    ('cap.trigger.wide (LT, RT): Loadout, Text 150', {w: 'loadout/focus_ride_out_%s_t150' % w for w, _ in WINDOWS}),
    ('cap.small: Remap keys, Text 150', {'wide': 'remap_keys/controller_caps_nintendo_wide_t150', 'ipad': 'remap_keys/controller_caps_nintendo_ipad_t150',
                                         'phoneUpright': 'remap_keys/controller_caps_nintendo_not_approved_phoneUpright_t150',
                                         'phoneSideways': 'remap_keys/controller_caps_nintendo_not_approved_phoneSideways_t150'}),
    # (On the sideways phone the panel of Buy confirm covers every pip: MEASURED, no px of that still differs. Upgrades stands there.)
    ('pips.square.empty and .filled: Buy confirm; on the sideways phone Upgrades. Text 100', {'wide': 'buy_confirm/upgrade_rank_wide', 'ipad': 'buy_confirm/upgrade_rank_ipad',
                                                                                              'phoneUpright': 'buy_confirm/upgrade_rank_phoneUpright', 'phoneSideways': 'upgrades/short_gold_phoneSideways'}),
    ('flourish.rule: Credits, Text 100', {w: 'credits/first_viewing_%s' % w for w, _ in WINDOWS}),
]
CROP = (150, 56)   # px of the still shown in a cell
STEP = 2           # px between two places tried for a cell
TIMES = 3          # sheet px a px of the still
PAD = 24
INK, GOLD, DIM, GROUND, RULE = (236, 226, 200), (220, 190, 120), (190, 186, 176), (24, 22, 20), (70, 64, 56)


def font(size):
    return ImageFont.truetype(str(FONT), size)


def pair(before, after, name):
    a = np.asarray(Image.open(before / (name + '.png')).convert('RGBA')).astype(int)
    b = np.asarray(Image.open(after / (name + '.png')).convert('RGBA')).astype(int)
    if a.shape != b.shape:
        sys.exit(f'{name}: the two stills are not of one size ({a.shape}, {b.shape})')
    d = np.abs(a - b).max(axis=2)
    return a, b, d


def main():
    before, after, sha_a, sha_b = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3], sys.argv[4]
    f_head, f_text, f_small = font(32), font(22), font(18)
    cw, ch = CROP[0] * TIMES, CROP[1] * TIMES
    cell_w, cell_h = cw + PAD, 2 * ch + 96
    W = PAD + len(WINDOWS) * cell_w
    H = PAD + 150 + len(ROWS) * (cell_h + 40) + PAD
    sheet = Image.new('RGB', (W, H), GROUND)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'Five pictures held over a ride: as cut (upper) and at their widest draw (lower). NOT JUDGED.', font=f_head, fill=INK)
    d.text((PAD, PAD + 46), f'The kit\'s own trim, KIT 132. Upper: {sha_a}. Lower: {sha_b}. Each px of the still is {TIMES} by {TIMES} px here, none smoothed.', font=f_text, fill=INK)
    d.text((PAD, PAD + 78), 'Painted pixels move: under each pair, how many px of the whole still differ and the largest step of a channel (of 255).', font=f_text, fill=INK)
    for i, (_, label) in enumerate(WINDOWS):
        d.text((PAD + i * cell_w, PAD + 116), label, font=f_text, fill=GOLD)
    y = PAD + 150
    total = 0
    for what, moments in ROWS:
        d.text((PAD, y), what, font=f_text, fill=GOLD)
        y += 34
        for i, (w, _) in enumerate(WINDOWS):
            name = moments[w]
            a, b, diff = pair(before, after, name)
            n, step = int((diff > 0).sum()), int(diff.max())
            print(f'{name}: {a.shape[1]} x {a.shape[0]}, {n} px differ, the largest step {step}')
            if n == 0:
                sys.exit(f'{name}: no px differs between the two stills; the sheet would show one state twice')
            total += n
            # The place of the still, of the cell's size, that holds the most px that differ (the first of equals, on
            # a grid of STEP px): by sums over the count of differing px, so no place is picked by eye.
            m = np.pad((diff > 0).astype(np.int64).cumsum(axis=0).cumsum(axis=1), ((1, 0), (1, 0)))
            hh, ww = CROP[1], CROP[0]
            counts = (m[hh:, ww:] - m[:-hh, ww:] - m[hh:, :-ww] + m[:-hh, :-ww])[::STEP, ::STEP]
            at = np.unravel_index(int(counts.argmax()), counts.shape)
            y0, x0 = int(at[0]) * STEP, int(at[1]) * STEP
            x = PAD + i * cell_w
            for k, arr in enumerate((a, b)):
                crop = Image.fromarray(arr[y0:y0 + CROP[1], x0:x0 + CROP[0], :3].astype('uint8'), 'RGB')
                sheet.paste(crop.resize((crop.width * TIMES, crop.height * TIMES), Image.NEAREST), (x, y + k * (ch + 6)))
            d.text((x, y + 2 * ch + 14), f'{n} px differ, largest step {step}', font=f_small, fill=DIM)
            d.text((x, y + 2 * ch + 38), f'from ({x0}, {y0}) of {a.shape[1]} x {a.shape[0]}', font=f_small, fill=DIM)
        y += cell_h
        d.line((PAD, y - 22, W - PAD, y - 22), fill=RULE, width=1)
        y += 6
    out = HERE / 'proof' / f'Dusk Knight - five pictures held over a ride as cut and at their widest draw, four windows, not judged - {W}x{H}.png'
    sheet.save(out, optimize=True)
    print(f'MEASURED: {sum(len(m) for _, m in ROWS)} pairs of stills laid, every one differs; {total} px differ in all')
    print(out.relative_to(HERE.parents[1]), out.stat().st_size, 'B')


if __name__ == '__main__':
    main()
