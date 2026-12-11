#!/usr/bin/env python3
"""The Chime Caller's chime-staff cut off the figure that carries it, and the staff's length read off that figure.

Run: python3 assets-src/body-la8-chime-caller-staff/cut-approved.py <EN94-4, clean>
     (references/drafts/round-5/clean/Rouge lite Game - Round 5 EN94-4 - Clean - 1254x1254.webp: the plain Chime
     Caller, the figure game-plan/LEAD-RULINGS.md LR254 names `the untouched EN94-4`; read out of the repository as
     one file, never checked out)

Writes passed-in/EN94-4-staff-crop.png (the columns of the figure that hold the staff, on mid grey: the first
picture passed in to a take) and the block `reference` of keys.json:
  - the staff's length in px on EN94-4: from the highest to the lowest row of its gold inside those columns, above
    the gold ring on the floor;
  - the figure's long side in px: the longer side of the box of its paint, which is the Elite row's drawn length
    (game-plan/BALANCE-feel.md l.239, read from src/data; LR201 measures an elite by its long side);
  - so the staff's length in L, and in px at the density the regular bodies' keys are cut at (the Siege Sapper's
    part.json, px over L).
TYPED HERE, a picture's own layout and nothing of the game: the columns that hold the staff (BOX), and what counts
as its gold (GOLD: the hue's band, the least saturation and the least value), and the row from which the cut touches
the gold ring on the floor (RING_FROM), all set by eye on EN94-4.
"""
import colorsys, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
BOX = (340, 0, 575, 1150)                      # left, top, right, bottom on EN94-4
RING_FROM = 1140                               # the row of EN94-4 from which the cut touches the floor's gold ring
GOLD = {'hue': (0.07, 0.15), 'sat': 0.55, 'val': 0.45}
CLASS = 'Elite'
DENSITY_OF = 'assets-src/body-la1-siege-sapper/part.json'


def plan_length():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    for table in t['tables']:
        head = table['header']
        if 'Drawn length (L)' in head:
            for row in table['rows']:
                if row[0] == CLASS:
                    return float(row[head.index('Drawn length (L)')])
    sys.exit(f'The plan gives no drawn length for {CLASS}')


im = Image.open(sys.argv[1]).convert('RGBA')
a = np.asarray(im)
paint = a[..., 3] > 24
ys, xs = np.where(paint.any(1))[0], np.where(paint.any(0))[0]
long_side = int(max(ys[-1] - ys[0] + 1, xs[-1] - xs[0] + 1))
cut = im.crop(BOX)
grey = Image.new('RGBA', cut.size, (128, 128, 128, 255))
grey.alpha_composite(cut)
grey.convert('RGB').save(os.path.join(HERE, 'passed-in', 'EN94-4-staff-crop.png'))
c = np.asarray(cut).astype(float) / 255
hsv = np.array([[colorsys.rgb_to_hsv(*px[:3]) for px in row] for row in c])
gold = (c[..., 3] > 0.5) & (hsv[..., 0] >= GOLD['hue'][0]) & (hsv[..., 0] <= GOLD['hue'][1]) & (hsv[..., 1] >= GOLD['sat']) & (hsv[..., 2] >= GOLD['val'])
# The cut's last rows touch the gold ring on the floor under the figure: they are no staff (RING_FROM).
rows = np.where(gold[:RING_FROM - BOX[1]].sum(1) >= 3)[0]
staff_px = int(rows[-1] - rows[0] + 1)
length_l = plan_length() * staff_px / long_side
size = json.load(open(os.path.join(ROOT, DENSITY_OF)))['size']
height = round(length_l * size['px'] / size['L'])
path = os.path.join(HERE, 'keys.json')
spec = json.load(open(path))
spec['reference'] = {'key': 'EN94-4, the staff', 'staffPxOnEN94_4': staff_px, 'figureLongSidePx': long_side, 'figureClass': CLASS,
                     'lengthL': round(length_l, 4), 'densityOf': DENSITY_OF, 'heightPx': height}
open(path, 'w').write(json.dumps(spec, indent=1, ensure_ascii=False))
print(f'EN94-4: the staff {staff_px} px of a long side of {long_side} px; {CLASS} {plan_length()} L, so {length_l:.4f} L, {height} px a key; gold rows {rows[0]} to {rows[-1]} of the cut')
