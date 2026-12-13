#!/usr/bin/env python3
"""
THE THUNDER BELL'S STRIKE UNDER THE KNIGHT, BEFORE AND AFTER THE SCENE BUILDER'S CURE (the keeper's row O2656; the
lead's fx54 of Dec 10, 2026, 6:07 AM MT: "the picture after the cure is yours when his cure stands"): the same
ride of the real rules at the same steps, the game's own page before the cure and after it, each cell at its own
size. Nothing is scaled.

  python3 assets-src/fx-curse/bell_under_sheet.py --before <dir> --after <dir> --before-head <sha> --after-head <sha> \\
      --main <sha> --page "<what the two pages are>" --over "<what the scene still lists over him, and how it was read>" --out assets-src/fx-curse/proof

The cells are rooted_stills.py's of the moments of bell_moments.py (the strikes nearest to his picture).

PROVES before the leaf is written, and breaks if a proof fails:
- every pair is of the same step, tick and cut, of the two pages named, their trees clean, each cell as large
  as its cut; no pair is equal pixel for pixel;
- ON THE STILLS THEMSELVES: in the box about the knight's picture (BOX, about his place as the cell's book has
  it) the pixels of the strike's own blue (BLUE) are fewer after than before, in every pair. That is a count of
  a colour, not a reading of what lies over what: THAT is the eye's (STATED) and the scene's own tests'.
"""
import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, head_of, save_under  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
WINDOW_WORDS = {'wide': 'THE COMPUTER (wide screen)', 'ipad': 'THE IPAD', 'phoneUpright': 'THE UPRIGHT PHONE', 'phoneSideways': 'THE SIDEWAYS PHONE'}
LABEL = 600                  # PICK, px: the words' column, as rooted_sheet.py's
GAP = 6                      # PICK, px: between two cells
BOX = (0.55, 1.25, 0.05)     # PICK, in lengths of the picture (the cell's px a length): the box about his picture: so far to each side of his place, so far up from it, so far down
BLUE = (40, 120)             # PICK, levels of 255: a pixel is of the strike's blue where its blue is over its red by the first and is itself over the second


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def book(d):
    names = [n for n in sorted(os.listdir(d)) if n.startswith('thunder_bell-') and n.endswith('.cells.json')]
    if len(names) != 1:
        raise SystemExit(f'bell sheet: {d} holds {len(names)} books of the Thunder Bell, one wanted')
    return json.load(open(os.path.join(d, names[0])))


def blue_in(im, box):
    data = im.crop(box).tobytes()
    return sum(1 for i in range(0, len(data), 3) if data[i + 2] > data[i] + BLUE[0] and data[i + 2] > BLUE[1])


def main():
    bd, ad = arg('--before'), arg('--after')
    bh, ah, main_sha, page, over, out = arg('--before-head'), arg('--after-head'), arg('--main'), arg('--page'), arg('--over'), arg('--out')
    bb, ab = book(bd), book(ad)
    for which, b, head in (('before', bb, bh), ('after', ab, ah)):
        if b['page']['dirty'] or not b['page']['commit'].startswith(head):
            raise SystemExit(f"bell sheet: the cells {which} are of the page of {b['page']['commit'][:8]} (dirty: {b['page']['dirty']}), not of {head} clean")
    if bb['window'] != ab['window'] or len(bb['cells']) != len(ab['cells']):
        raise SystemExit('bell sheet: the two books are not of one window or not of as many cells')
    pairs, measures = [], []
    for cb, ca in zip(bb['cells'], ab['cells']):
        for k in ('asked', 'show', 'tick', 'cut', 'window', 'knight', 'shape', 'id'):
            if cb[k] != ca[k]:
                raise SystemExit(f"bell sheet: {cb['asked']}: {k} is {cb[k]} before and {ca[k]} after")
        ib = Image.open(os.path.join(bd, cb['file'])).convert('RGB')
        ia = Image.open(os.path.join(ad, ca['file'])).convert('RGB')
        if list(ib.size) != cb['cut'][2:] or list(ia.size) != ca['cut'][2:]:
            raise SystemExit(f"bell sheet: {cb['asked']}: a cell is not as large as its cut")
        if ib.tobytes() == ia.tobytes():
            raise SystemExit(f"bell sheet: {cb['asked']}: before and after are equal pixel for pixel")
        mask = ImageChops.difference(ib, ia).convert('L').point(lambda v: 255 if v else 0)
        differ = sum(1 for p in mask.tobytes() if p)
        (kx, ky), per, (w, h) = cb['knightAt'], cb['per'], ib.size
        box = (max(int(kx - BOX[0] * per), 0), max(int(ky - BOX[1] * per), 0), min(int(kx + BOX[0] * per), w), min(int(ky + BOX[2] * per), h))
        nb, na = blue_in(ib, box), blue_in(ia, box)
        s = cb['shape']
        m = {'strike': cb['asked'], 'step': cb['show'], 'tick': cb['tick'], 'rank': cb['rank'], 'pxPerL': round(per, 3), 'differing': differ, 'differingBox': list(mask.getbbox()),
             'knightInCell': [round(kx, 1), round(ky, 1)], 'strikeInCell': [round(kx + (s['x'] - cb['knight'][0]) * per, 1), round(ky + (s['y'] - cb['knight'][1]) * per, 1)],
             'boxAboutHim': list(box), 'bluePxInBoxBefore': nb, 'bluePxInBoxAfter': na}
        measures.append(m)
        if not na < nb:
            raise SystemExit(f"bell sheet: {cb['asked']}: the strike's blue in the box about him is not less after: {m}")
        pairs.append((cb, ib, ia, m))

    os.makedirs(out, exist_ok=True)
    cell = pairs[0][1].size[0]
    width = LABEL + len(pairs) * cell + (len(pairs) - 1) * GAP + 16
    window = WINDOW_WORDS[bb['window']]
    lines = [
        ("DUSK KNIGHT. THE THUNDER BELL'S STRIKE AT THE KNIGHT: OVER HIM BEFORE, UNDER HIM AFTER THE SCENE BUILDER'S CURE (the keeper's row O2656)", INK),
        (PARTNER, WARN),
        (GUARD, WARN),
        ('Stills of the built game\'s own page: ' + page + '; over main ' + main_sha + f'. One ride of the real rules (the Thunder Bell as the starter, land 1 level 1, seed 20261202, the rider kept alive, {bb["steps"]:,} steps), {window.lower().replace("the ipad", "the iPad")}: of its strikes the {len(pairs)} whose circle the rules lay nearest to his picture, each on its second step, cut about the knight at the size of the window itself and pasted pixel for pixel. Nothing on this leaf is scaled.', DIM),
        ('THE FAULT (STATED, the eye\'s): before, the strike\'s blue light is drawn over the knight where the struck foe stands at him and hides him (one thing reads as another; parts pass through each other). THE CURE is the scene builder\'s: the pair thunder_bell and circle is listed under the knight and over every enemy and its marks (src/scenes/level/kinds.ts, SHAPES_UNDER_THE_KNIGHT; the lead\'s fx54). No line of the effects\' painter moved.', INK),
        (f'MEASURED by the script before this leaf was written: no pair equal pixel for pixel; each pair the same step, tick and cut, of the two pages named, their trees clean; in the box about his picture ({BOX[0]} of a length to each side of his place, {BOX[1]} up, {BOX[2]} down) the pixels of the strike\'s blue (blue over red by {BLUE[0]} levels and itself over {BLUE[1]}) are fewer after than before in every pair: the counts are under each pair. That is a count of a colour; that the light lies UNDER him after is the eye\'s (STATED): his picture stands whole over the blue in every cell after.', DIM),
        ('WHAT STILL LIES OVER HIM AFTER (the pale haze, the flakes and the red spray at the strike\'s middle): ' + over, INK),
    ]
    head, font, top = head_of(lines, width, size=15, lead=20, top=14)
    small = ImageFont.truetype(FONT, 11)
    bold = ImageFont.truetype(BOLD, 13)
    height = top + 22 + 2 * cell + 16 + 50
    leaf = Image.new('RGB', (width, height), GROUND)
    d = ImageDraw.Draw(leaf)
    for i, (text, ink, y) in enumerate(head):
        d.text((14, y), text, font=ImageFont.truetype(BOLD, 16) if i == 0 else font, fill=ink)
    d.text((LABEL, top), window + ': the strikes in the order of the ride', font=bold, fill=INK)
    y = top + 22
    for r, (title, sub) in enumerate([('BEFORE', f'the page of {bh}: the strike is listed over the knight'), ('AFTER', f'the page of {ah}: the strike is listed under the knight, over every enemy')]):
        d.text((14, y + 4), title, font=bold, fill=INK)
        d.text((14, y + 24), sub, font=small, fill=DIM)
        for n, (cb, ib, ia, m) in enumerate(pairs):
            cx = LABEL + n * (cell + GAP)
            leaf.paste(ib if r == 0 else ia, (cx, y))
            if r == 1:
                d.text((cx, y + cell + 4), f"step {cb['show']:,}, tick {cb['tick']:,}: {m['differing']:,} px differ", font=small, fill=DIM)
                d.text((cx, y + cell + 17), f"the strike's blue in the box about him:", font=small, fill=DIM)
                d.text((cx, y + cell + 30), f"{m['bluePxInBoxBefore']:,} px before, {m['bluePxInBoxAfter']:,} px after", font=small, fill=DIM)
        y += cell + 16
    name = f"Dusk Knight - The Thunder Bells strike under the knight, before {bh} and after {ah}, {window.lower().replace('the ipad', 'the iPad')} - main {main_sha} - {leaf.size[0]}x{leaf.size[1]}.jpg"
    q = save_under(leaf, os.path.join(out, name))
    print(f'  {os.path.getsize(os.path.join(out, name))} B  q{q}  {name}')
    json.dump({'partner': PARTNER, 'guard': GUARD, 'main': main_sha, 'before': bh, 'after': ah, 'page': page, 'over': over, 'window': bb['window'], 'box': BOX, 'blue': BLUE, 'pairs': measures, 'leaf': name},
              open(os.path.join(out, 'bell-under.measures.json'), 'w'), indent=1)
    print(f'bell sheet: {len(pairs)} pairs on 1 leaf; no pair equal; the strike\'s blue in the box about him fewer after in every pair')


if __name__ == '__main__':
    main()
