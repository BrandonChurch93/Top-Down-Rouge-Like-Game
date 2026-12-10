#!/usr/bin/env python3
"""
THE FROSTFIRE MAELSTROM'S TWO RINGS ON THE GAME'S OWN PAGE, BEFORE AND AFTER THE LOOK LEFT THE LIST OF LOOKS THAT
WAIT (src/world/effects/index.ts, WAITS_ON_A_LOOK): the same ride of the real rules at the same steps, the page of
the head before (the scene's stand-in for the weapon's shapes) and of the head after (the look's painter), one
leaf a window, each cell at its own size. Nothing is scaled.

  python3 assets-src/fx-maelstrom/rings_sheet.py --before <dir> --after <dir> --before-head <sha> --after-head <sha> \\
      --main <sha> --page "<what the two pages are>" --out assets-src/fx-maelstrom/proof

The cells are rings_cells.py's of the moments of rings_moments.mjs (one whole cooldown a window: the ice
ring young and near its end, the fire ring young and near its end).

PROVES before a leaf is written, and breaks if a proof fails:
- every pair is of the same step, tick and cut, of the two pages named, their trees clean, each cell as large as
  its cut; no pair is equal pixel for pixel;
- ON THE STILLS THEMSELVES: at least WITHIN of the pixels that differ between before and after lie no further
  from the knight's place in the cell than the ring's last radius and PAST (the cell's own reach): what changed
  is round him and nothing else of the picture moved.
It MEASURES and writes beside each pair, with no proof hung on it: how many pixels differ, how far their middle
stands from his place (0 wanted for a ring round him), and between which distances from him the middle nine
tenths of them lie, beside the band of the rules on that step. What the look is like is the eye's (STATED).
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, head_of, save_under  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
WINDOWS = [('wide', 'THE COMPUTER (wide screen)', 'the computer'), ('ipad', 'THE IPAD', 'the iPad'), ('phoneUpright', 'THE UPRIGHT PHONE', 'the upright phone'), ('phoneSideways', 'THE SIDEWAYS PHONE', 'the sideways phone')]
TITLES = {'ice-young': 'THE ICE RING, YOUNG', 'ice-late': 'THE ICE RING, NEAR ITS END', 'fire-young': 'THE FIRE RING, YOUNG', 'fire-late': 'THE FIRE RING, NEAR ITS END'}
LABEL = 250      # PICK, px: the words' column
GAP = 6          # PICK, px: between two cells
WITHIN = 0.95    # PICK, a share: so much of what differs must lie within the cell's reach of his place


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    bd, ad = arg('--before'), arg('--after')
    bh, ah, main_sha, page, out = arg('--before-head'), arg('--after-head'), arg('--main'), arg('--page'), arg('--out')
    os.makedirs(out, exist_ok=True)
    record = {'partner': PARTNER, 'guard': GUARD, 'main': main_sha, 'before': bh, 'after': ah, 'page': page, 'within': WITHIN, 'windows': {}, 'leaves': []}
    for window, title, plain in WINDOWS:
        bb = json.load(open(os.path.join(bd, f'{window}.cells.json')))
        ab = json.load(open(os.path.join(ad, f'{window}.cells.json')))
        for which, b, head in (('before', bb, bh), ('after', ab, ah)):
            if b['page']['dirty'] or not b['page']['commit'].startswith(head):
                raise SystemExit(f"rings sheet: {window}: the cells {which} are of the page of {b['page']['commit'][:8]} (dirty: {b['page']['dirty']}), not of {head} clean")
        if len(bb['cells']) != len(ab['cells']):
            raise SystemExit(f'rings sheet: {window}: the two books are not of as many cells')
        past = bb['picks']['PAST']
        pairs = []
        for cb, ca in zip(bb['cells'], ab['cells']):
            for k in ('asked', 'show', 'tick', 'cut', 'window', 'knight', 'band', 'last', 'middle'):
                if cb[k] != ca[k]:
                    raise SystemExit(f"rings sheet: {window} {cb['asked']}: {k} is {cb[k]} before and {ca[k]} after")
            ib = Image.open(os.path.join(bd, cb['file'])).convert('RGB')
            ia = Image.open(os.path.join(ad, ca['file'])).convert('RGB')
            if list(ib.size) != cb['cut'][2:] or list(ia.size) != ca['cut'][2:]:
                raise SystemExit(f"rings sheet: {window} {cb['asked']}: a cell is not as large as its cut")
            if ib.tobytes() == ia.tobytes():
                raise SystemExit(f"rings sheet: {window} {cb['asked']}: before and after are equal pixel for pixel")
            differ = np.any(np.asarray(ib) != np.asarray(ia), axis=2)
            ys, xs = np.nonzero(differ)
            (mx, my), per = cb['middle'], cb['per']
            far = np.hypot(xs - mx, ys - my) / per
            reach = cb['last'] + past
            m = {'window': window, 'moment': cb['asked'], 'step': cb['show'], 'tick': cb['tick'], 'pxPerL': round(per, 3), 'cell': cb['cut'][2:], 'knightInCell': [round(mx, 1), round(my, 1)],
                 'bandL': [round(cb['band']['inner'], 4), round(cb['band']['outer'], 4)], 'lastRadiusL': cb['last'], 'foesInReach': cb['foesInReach'], 'differing': int(differ.sum()),
                 'shareWithinReach': round(float((far <= reach).mean()), 4), 'reachL': round(reach, 3),
                 'middleOfTheDifferingFromHimPx': [round(float(xs.mean() - mx), 1), round(float(ys.mean() - my), 1)],
                 'middleNineTenthsFromHimL': [round(float(np.percentile(far, 5)), 3), round(float(np.percentile(far, 95)), 3)]}
            if m['shareWithinReach'] < WITHIN:
                raise SystemExit(f"rings sheet: {window} {cb['asked']}: only {m['shareWithinReach']} of what differs lies within {reach} L of his place: {m}")
            pairs.append((cb, ib, ia, m))
        record['windows'][window] = [p[3] for p in pairs]

        cell = pairs[0][1].size[0]
        width = LABEL + len(pairs) * cell + (len(pairs) - 1) * GAP + 16
        lines = [
            (f"DUSK KNIGHT. THE FROSTFIRE MAELSTROM'S TWO RINGS ON THE GAME'S OWN PAGE, {title}: THE SCENE'S STAND-IN BEFORE, THE LOOK AFTER", INK),
            (PARTNER, WARN),
            (GUARD, WARN),
            ('Stills of the built game\'s own page: ' + page + '; over main ' + main_sha + f'. One ride of the real rules (the fusion as the starter, land 1 level 1, seed 20261202, the rider kept alive, {bb["steps"]:,} steps, {bb["cooldowns"]} cooldowns), {plain}: of its whole cooldowns the one with the most foes within the ring\'s last radius of the knight as it starts ({pairs[0][3]["foesInReach"]}), the ice ring on its steps {bb["picks"]["INTO"][0]} and {bb["picks"]["INTO"][1]} and the fire ring on the same two. Each cell is cut about the knight\'s place to the ring\'s last radius and {past} of a length more, and pasted pixel for pixel: nothing is scaled.', DIM),
            ('WHAT THE LOOK IS (the plan, game-plan/BALANCE-weapons.md l.1112 to l.1116: "Keeps from the Pyre: the ring round the knight ... From the Horn: Freeze outright. Each cooldown sends an ice ring, then a fire ring 0.6 s later"): the fire ring is the Pyre Nova\'s own ring; the ice ring is the Frost Horn\'s own frost, the far part of its kept picture cut in two and laid in chords round the knight. No take was made for it. The rules tell the two rings apart by a word alone; until that word and the ice\'s two frames stood on main the look waited and the scene drew its stand-in.', INK),
            (f'MEASURED by the script before this leaf was written: no pair equal pixel for pixel; each pair the same step, tick and cut, of the two pages named, their trees clean; ON THE STILLS: at least {WITHIN} of the pixels that differ lie within the ring\'s last radius and {past} of a length of his place in every pair (what changed is round him). Under each pair: the pixels that differ, how far their middle stands from his place (0 wanted), and between which distances from him the middle nine tenths of them lie, beside the rules\' band on that step. NOT MEASURED: what the look is like; that is the eye\'s.', DIM),
            ('WHAT A FRESH EYE FAULTS (STATED, the eye\'s, by the kinds of kit/FAULTS.md): (1) A YOUNG RING IS DRAWN OVER THE KNIGHT: on the first steps of each ring the frost, then the flames, hide his horse and his legs (parts pass through each other; one thing reads as another). The order is the scene\'s: the Pyre Nova\'s own ring lies on the ground under every body by a row of the scene (src/scenes/level/kinds.ts, SHAPES_UNDER_THE_MARKS) and that row names the fusion\'s ring as "not asked and not moved"; asked now, with a pick, no cure of it is in these pages. (2) The ice ring is one even bright hoop, as strong all the way round and from its first step to its last (flat or plastic material). (3) The wind-up\'s rim of the stand-in is gone and nothing takes its place: by the standing pick the knight\'s own weapons draw no tell on the floor.', INK),
            ('READ WITH THE MEASURES: on a young ring the page before still shows the stand-in\'s rim of what came before it, kept a few steps (the wind-up\'s circle at the last radius before the ice ring; the ice ring\'s last band before the fire ring), so what differs reaches out to it.', DIM),
            (f'NOT ON THIS LEAF: the shatter (a foe still Frozen when the fire ring hits it). MEASURED: the rules sent no beat of it in the {bb["steps"]:,} steps of this ride ({bb["shatters"]} of {bb["cooldowns"]} cooldowns): on this level the foes the ice ring hits do not outlive it. Its look stands on a leaf of its own, laid offline (assets-src/fx-horn/proof).', DIM),
        ]
        head, font, top = head_of(lines, width, size=15, lead=20, top=14)
        small = ImageFont.truetype(FONT, 11)
        bold = ImageFont.truetype(BOLD, 13)
        height = top + 22 + 2 * (cell + 16) + 50
        leaf = Image.new('RGB', (width, height), GROUND)
        d = ImageDraw.Draw(leaf)
        for i, (text, ink, y) in enumerate(head):
            d.text((14, y), text, font=ImageFont.truetype(BOLD, 16) if i == 0 else font, fill=ink)
        for n, (cb, ib, ia, m) in enumerate(pairs):
            d.text((LABEL + n * (cell + GAP), top), TITLES[cb['asked']], font=bold, fill=INK)
        y = top + 22
        for r, (name, subs) in enumerate([('BEFORE', [f'the page of {bh}:', 'the look waits; the scene draws', 'its stand-in for the rings']), ('AFTER', [f'the page of {ah}:', 'the look\'s painter is in the', 'game\'s register'])]):
            d.text((14, y + 4), name, font=bold, fill=INK)
            for i, sub in enumerate(subs):
                d.text((14, y + 24 + 14 * i), sub, font=small, fill=DIM)
            for n, (cb, ib, ia, m) in enumerate(pairs):
                cx = LABEL + n * (cell + GAP)
                leaf.paste(ib if r == 0 else ia, (cx, y))
                if r == 1:
                    d.text((cx, y + cell + 4), f"step {cb['show']:,}, tick {cb['tick']:,}: {m['differing']:,} px differ, {m['shareWithinReach'] * 100:.1f} in 100 of them within {m['reachL']} L of his place", font=small, fill=DIM)
                    d.text((cx, y + cell + 17), f"their middle {m['middleOfTheDifferingFromHimPx'][0]:+.1f}, {m['middleOfTheDifferingFromHimPx'][1]:+.1f} px from his place (0 wanted)", font=small, fill=DIM)
                    d.text((cx, y + cell + 30), f"the middle nine tenths of them {m['middleNineTenthsFromHimL'][0]} to {m['middleNineTenthsFromHimL'][1]} L from him; the rules' band {m['bandL'][0]} to {m['bandL'][1]} L", font=small, fill=DIM)
            y += cell + 16
        name = f"Dusk Knight - The Frostfire Maelstroms two rings on the games page, before {bh} and after {ah}, {plain} - main {main_sha} - {leaf.size[0]}x{leaf.size[1]}.jpg"
        q = save_under(leaf, os.path.join(out, name))
        record['leaves'].append(name)
        print(f'  {os.path.getsize(os.path.join(out, name))} B  q{q}  {name}')
    json.dump(record, open(os.path.join(out, 'maelstrom-rings.measures.json'), 'w'), indent=1)
    n = sum(len(v) for v in record['windows'].values())
    low = min(m['shareWithinReach'] for v in record['windows'].values() for m in v)
    print(f"rings sheet: {n} pairs on {len(record['leaves'])} leaves; no pair equal; of what differs at least {low} lies within the cell's reach of his place in every pair")


if __name__ == '__main__':
    main()
