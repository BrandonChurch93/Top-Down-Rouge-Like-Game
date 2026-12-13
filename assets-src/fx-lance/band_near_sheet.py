#!/usr/bin/env python3
"""
THE NEAR END OF THE LANCE'S BAND, BEFORE AND AFTER (Dec 10, 2026): "a pale square patch with a hard upright edge at
the start of the thrust by the hooves" (visible seam or edge), seen on the game's own stills; the cure is
src/world/effects/reach.ts, layBand: every layer begins after the lane's near end by its own share of the soft band.

  python3 assets-src/fx-lance/band_near_sheet.py --before <cells>[,<cells>] --after <cells> --before-head <sha> \\
      --after-head <sha> --main <sha> --page "<what the two pages are>" --out assets-src/fx-lance/proof

THE CELLS are those of assets-src/fx-curse/rooted_stills.py: the built game's own page at a step of a ride of the
real rules, cut about the knight; the same ride and the same step before and after, each pasted pixel for pixel.
The third and the fourth row show the 104 px about the lane's near end with each pixel drawn as nine (300 percent),
before and after, and say so: the only enlarged part of the sheet.
PROVES before a leaf is written, and breaks if a proof fails:
  1. each pair is of the same ride, window, step, tick and cut, and of the two pages named, their trees clean;
  2. each pair is NOT equal pixel for pixel;
  3. WHERE they differ, measured on the stills themselves: every pixel that differs lies in the rules' own lane
     (the record's capsule, SLACK px allowed for the glass's rounding) and no further along it from its near end
     than the soft band (REACH.bandSoft of the lane's half width, read by name from src/world/effects/reach.ts,
     SLACK px allowed): the cure moved the near end and nothing else of the picture.
WHAT IS NOT MEASURED: whether a fresh eye still finds a line. That is the eye's (STATED) and the sheet says so.
"""
import json
import os
import re
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, head_of, save_under  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
WINDOWS = {'wide': 'THE COMPUTER (wide screen)', 'phoneUpright': 'THE UPRIGHT PHONE', 'ipad': 'THE IPAD', 'phoneSideways': 'THE SIDEWAYS PHONE'}
LEAVES = [('wide', 'phoneUpright'), ('ipad', 'phoneSideways')]
WAYS = ['right', 'down', 'left', 'up']
WAY_WORDS = {'right': 'to the right', 'down': 'down the screen', 'left': 'to the left', 'up': 'up the screen'}
LABEL = 600   # PICK, px: the words' column, as rooted_sheet.py's
GAP = 6       # PICK, px: between two cells
NEAR = 104    # PICK, px of the window: the square about the lane's near end shown again (three times it is under a cell's width)
TIMES = 3     # PICK: each of its pixels drawn this many times each way ("no ruled line shows at 300 percent", the ruling of Dec 6, 2026 on the Greatsword's fill)
SLACK = 2.0   # PICK, px: the rounding of the glass at a layer's edge


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def band_soft():
    src = open(os.path.join(ROOT, 'src', 'world', 'effects', 'reach.ts')).read()
    m = re.search(r'^\s*bandSoft:\s*([0-9.]+),', src, re.M)
    if not m:
        raise SystemExit('band sheet: REACH.bandSoft is not found in src/world/effects/reach.ts')
    return float(m.group(1))


def books(dirs):
    out = {}
    for d in dirs:
        for name in sorted(os.listdir(d)):
            if name.startswith('knight_lance-la1-1-') and name.endswith('.cells.json'):
                b = json.load(open(os.path.join(d, name)))
                out[b['window']] = (d, b)
    return out


def main():
    before, after = books(arg('--before').split(',')), books(arg('--after').split(','))
    bh, ah, main_sha, page, out = arg('--before-head'), arg('--after-head'), arg('--main'), arg('--page'), arg('--out')
    soft = band_soft()
    pairs, measures = {}, []
    for window in WINDOWS:
        if window not in before or window not in after:
            raise SystemExit(f'band sheet: no cells of {window} before or after')
        (bd, bb), (ad, ab) = before[window], after[window]
        for which, b, head in (('before', bb, bh), ('after', ab, ah)):
            if b['page']['dirty'] or not b['page']['commit'].startswith(head):
                raise SystemExit(f"band sheet: the cells {which} of {window} are of the page of {b['page']['commit'][:8]} (dirty: {b['page']['dirty']}), not of {head} clean")
        for way in WAYS:
            cb = [c for c in bb['cells'] if c['form'] == 'base' and c['kind'] == 'capsule' and c['asked'] == way]
            ca = [c for c in ab['cells'] if c['form'] == 'base' and c['kind'] == 'capsule' and c['asked'] == way]
            if len(cb) != 1 or len(ca) != 1:
                raise SystemExit(f'band sheet: {window} {way}: {len(cb)} cells before, {len(ca)} after')
            cb, ca = cb[0], ca[0]
            for k in ('show', 'tick', 'cut', 'window', 'knight', 'shape'):
                if cb[k] != ca[k]:
                    raise SystemExit(f'band sheet: {window} {way}: {k} is {cb[k]} before and {ca[k]} after')
            ib = Image.open(os.path.join(bd, cb['file'])).convert('RGB')
            ia = Image.open(os.path.join(ad, ca['file'])).convert('RGB')
            if list(ib.size) != cb['cut'][2:] or list(ia.size) != ca['cut'][2:]:
                raise SystemExit(f'band sheet: {window} {way}: a cell is not as large as its cut')
            if ib.tobytes() == ia.tobytes():
                raise SystemExit(f'band sheet: {window} {way}: before and after are equal pixel for pixel')
            # where they differ, in the cell's own px, against the rules' lane of the record
            s, per = cb['shape'], cb['per']
            nx = cb['knightAt'][0] + (s['x0'] - cb['knight'][0]) * per
            ny = cb['knightAt'][1] + (s['y0'] - cb['knight'][1]) * per
            lx, ly = s['x1'] - s['x0'], s['y1'] - s['y0']
            lane = (lx * lx + ly * ly) ** 0.5
            ux, uy = lx / lane, ly / lane
            mask = ImageChops.difference(ib, ia).convert('L').point(lambda v: 255 if v else 0)
            px = mask.load()
            count, along_max, along_min, across_max = 0, -1e9, 1e9, 0.0
            for y in range(mask.size[1]):
                for x in range(mask.size[0]):
                    if px[x, y]:
                        count += 1
                        dx, dy = x + 0.5 - nx, y + 0.5 - ny
                        al, ac = dx * ux + dy * uy, abs(dx * uy - dy * ux)
                        along_max, along_min, across_max = max(along_max, al), min(along_min, al), max(across_max, ac)
            zone, half = s['r'] * soft * per, s['r'] * per
            m = {'window': window, 'way': way, 'step': cb['show'], 'tick': cb['tick'], 'pxPerL': round(per, 3), 'differing': count, 'alongFromNearEndPx': [round(along_min, 1), round(along_max, 1)],
                 'acrossMaxPx': round(across_max, 1), 'softBandPx': round(zone, 1), 'laneHalfWidthPx': round(half, 1), 'nearEndInCell': [round(nx, 1), round(ny, 1)]}
            measures.append(m)
            if along_min < -SLACK or along_max > zone + SLACK or across_max > half + SLACK:
                raise SystemExit(f'band sheet: {window} {way}: pixels differ outside the near end of the lane: {m}')
            pairs[(window, way)] = (cb, ib, ia, (nx, ny), m)

    os.makedirs(out, exist_ok=True)
    cell = 320
    made = []
    for n, (left, right) in enumerate(LEAVES):
        width = LABEL + 2 * (4 * cell + 3 * GAP) + 3 * 14 + 2
        lines = [
            (f"DUSK KNIGHT. THE KNIGHT'S LANCE, THE PALE BAND OF ITS REACH: ITS NEAR END AT THE HOOVES, BEFORE AND AFTER (leaf {n + 1} of {len(LEAVES)})", INK),
            (PARTNER, WARN),
            (GUARD, WARN),
            ('Stills of the built game\'s own page: ' + page + '; over main ' + main_sha + '. The same ride of the real rules (the Lance as the starter, land 1 level 1, seed 20261202, the rider kept alive) at the same step, cut about the knight at the size of the window itself and pasted pixel for pixel. ONLY the two rows at the foot are enlarged: the ' + str(NEAR) + ' px about the lane\'s near end, each pixel drawn as nine (300 percent), before and after.', INK),
            ('THE FAULT (STATED, the eye\'s): before, every layer of the band began on one line at his place, a ruled upright edge by the hooves (visible seam or edge). THE CURE: each layer begins after the near end by its own share of the soft band, as it ends before the far end.', INK),
            ('MEASURED by the script before this leaf was written: no pair equal pixel for pixel; each pair the same step, tick and cut, of the two pages named, their trees clean; every pixel that differs lies in the rules\' own lane and within the soft band from its near end (' + str(SLACK) + ' px allowed): the px are under each pair. NOT MEASURED: whether a fresh eye still finds a line.', DIM),
        ]
        head, font, top = head_of(lines, width, size=15, lead=20, top=14)
        small = ImageFont.truetype(FONT, 11)
        bold = ImageFont.truetype(BOLD, 13)
        big = NEAR * TIMES
        rows_h = [cell, cell, big, big]
        height = top + 22 + sum(rows_h) + 3 * 16 + 50 + 20
        leaf = Image.new('RGB', (width, height), GROUND)
        d = ImageDraw.Draw(leaf)
        for i, (text, ink, y) in enumerate(head):
            d.text((14, y), text, font=ImageFont.truetype(BOLD, 16) if i == 0 else font, fill=ink)
        x_of = {}
        x = LABEL
        for window in (left, right):
            d.text((x, top), WINDOWS[window] + ': ' + ', '.join(WAY_WORDS[w] for w in WAYS), font=bold, fill=INK)
            for way in WAYS:
                x_of[(window, way)] = x
                x += cell + GAP
            x += 14
        y = top + 22
        words = [('BEFORE', f'the page of {bh}: every layer begins on the lane\'s near end'), ('AFTER', f'the page of {ah}: each layer begins its own share later'),
                 ('THE NEAR END AT 300 PERCENT, BEFORE', f'the {NEAR} px about the lane\'s near end, each pixel drawn as nine'), ('THE NEAR END AT 300 PERCENT, AFTER', 'the same px of the still after')]
        for r, (title, sub) in enumerate(words):
            d.text((14, y + 4), title, font=bold, fill=INK)
            d.text((14, y + 24), sub, font=small, fill=DIM)
            for (window, way), cx in x_of.items():
                cb, ib, ia, (nx, ny), m = pairs[(window, way)]
                if r < 2:
                    leaf.paste(ib if r == 0 else ia, (cx, y))
                    if r == 1:
                        d.text((cx, y + cell + 4), f"step {cb['show']:,}: {m['differing']} px differ", font=small, fill=DIM)
                        d.text((cx, y + cell + 17), f"{m['alongFromNearEndPx'][0]} to {m['alongFromNearEndPx'][1]} px along the lane from its near end", font=small, fill=DIM)
                        d.text((cx, y + cell + 30), f"(soft band {m['softBandPx']} px), {m['acrossMaxPx']} px off its line (half {m['laneHalfWidthPx']})", font=small, fill=DIM)
                else:
                    x0 = min(max(int(round(nx - NEAR / 2)), 0), cell - NEAR)
                    y0 = min(max(int(round(ny - NEAR / 2)), 0), cell - NEAR)
                    leaf.paste((ib if r == 2 else ia).crop((x0, y0, x0 + NEAR, y0 + NEAR)).resize((big, big), Image.NEAREST), (cx, y))
            y += rows_h[r] + (50 if r == 1 else 16)
        name = f"Dusk Knight - The Lances band, its near end at the hooves, before {bh} and after {ah}, {'the computer and the upright phone' if n == 0 else 'the iPad and the sideways phone'} - main {main_sha} - {leaf.size[0]}x{leaf.size[1]}.jpg"
        q = save_under(leaf, os.path.join(out, name))
        made.append(name)
        print(f'  {os.path.getsize(os.path.join(out, name))} B  q{q}  {name}')
    json.dump({'partner': PARTNER, 'guard': GUARD, 'main': main_sha, 'before': bh, 'after': ah, 'page': page, 'bandSoft': soft, 'slackPx': SLACK, 'pairs': measures, 'leaves': made},
              open(os.path.join(out, 'band-near.measures.json'), 'w'), indent=1)
    print(f'band sheet: {len(pairs)} pairs on {len(made)} leaves; no pair equal; every differing pixel in the lane within the soft band of its near end')


if __name__ == '__main__':
    main()
