#!/usr/bin/env python3
"""The sheet of the Censer's smoke drawing its reach (the manager's word BUILD-37 4 by the lead, Dec 3, 2026,
10:48 PM MT: "one sheet with the hit shape laid over the smoke, on the palest and the darkest floor, at the
first rank and the evolved row"): the smoke as built (the wisps) and the curls, each alone and with the hit
shape of the data drawn over it, at 100 and 200 percent of the wide window.

The stills are made first, in the tree before (the wisps) and in the tree of the curls, each with dev.ts of the
curls' tree (its flashHere lays `censer1` and `censerEvolved`):
    B="node src/world/effects/dev/still.mjs --windows wide --replay replays/la1-1-none-seed-0.json --seed 0"
    for (name, tick, row) of (pale1, PALE, censer1), (paleE, PALE, censerEvolved), (dark1, DARK, censer1), (darkE, DARK, censerEvolved):
        $B --tick <tick - 1> --more <tick> --pulse <tick> --flash <row> --out out/work/censer/<name>
    (the two places: $B --tick 1800 --more 3600,5400,...,39600 --out out/work/censer/scan, then the scan below)
Then: python3 assets-src/fx-censer/reach_proof.py <out/work/censer of the tree before> <out/work/censer of the curls> "<the trees, in words>"

The Censer's circle of the ride itself is taken out of a COPY of the list of shapes and one of the row's radius
(src/data, by name) put in its place by the dev page: a stand-in, said in each still's facts; the rules' state is
not written. THE HIT SHAPE is drawn by this script, not by the game: a circle of the row's radius times the
still's pixels a L about the knight's place of the still's facts. Nothing else is repainted. JPEG of quality 92
into assets-src/fx-censer/proof/, at most 3 MB a file (sheet_file.py).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402
from sheet_file import write_sheet  # noqa: E402

BEFORE, NOW, TREES = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3]
RIDE = 'replays/la1-1-none-seed-0.json'
SETTINGS = json.load(open(os.path.join(R.ROOT, 'src', 'data', 'settings.json')))
ROWS = {'1': ('THE FIRST RANK', 'w_censer_radius_L', SETTINGS['w_censer_radius_L']['value'][0]),
        'E': ('THE EVOLVED ROW', 'w_censer_radius_L_evolved', SETTINGS['w_censer_radius_L_evolved']['value'])}
CAP = SETTINGS['weapon_ground_alpha_max']['value']
SIDE_L = 4.4       # the side of the square cut about the knight, in L: the widest row's circle and a margin
LINE = (255, 255, 255)      # the hit shape's line: white on a black edge, a reader's line and no colour of the game


def still(root, name):
    folder = os.path.join(root, name)
    facts = json.load(open(os.path.join(folder, [f for f in sorted(os.listdir(folder)) if f.startswith('FACTS')][0])))
    shot = [s for s in facts['stills'] if s.get('pulse')][0]
    assert facts['rideAs']['wide'].startswith('as recorded') and shot['counts']['painted'].get('shape|censer|base') == 1, name
    return Image.open(os.path.join(folder, os.path.basename(shot['file']))).convert('RGB'), shot


def lightness(im, cx, cy, px, r0, r1):
    a = np.asarray(im).astype(float)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    r = np.hypot(xx - cx, yy - cy) / px
    lum = (0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2])[(r >= r0) & (r <= r1)]
    return float(np.median(lum))


def shaped(im, r_px):
    """The cut with the hit shape drawn over it: a circle about the cut's middle, two pixels of white between two of black."""
    out = im.copy()
    d = ImageDraw.Draw(out)
    cx, cy = im.width / 2, im.height / 2
    for dr, colour, w in ((0, (0, 0, 0), 5), (0, LINE, 2)):
        d.ellipse((cx - r_px - w / 2, cy - r_px - w / 2, cx + r_px + w / 2, cy + r_px + w / 2), outline=colour, width=w)
    return out


def main():
    index = json.load(open(os.path.join(HERE, 'pieces', 'index.json')))['curls']
    rows = [row('DUSK KNIGHT: THE CENSER, THE SMOKE ITSELF DRAWS THE REACH (BUILD-37 4). NOT ON MAIN, NOT IN A REV: the sheet before the rev. A dev-page proof on the real rules.', size=40),
            row(f'THE TREES: {TREES}. THE RIDE: {RIDE}, the wide window 1920x1080, 80 px a L, ridden as recorded. THE MANAGER\'S WORD: "the smoke itself draws the reach. Curls laid round the knight at the radius the hit shape has at that level '
                '(1.4 L at rank 1, 1.7 L evolved, before what widens it), the ring broken into separated curls (LEAD-RULINGS l.377), the middle clear, inked shapes and no fog." '
                f'AS BUILT (main): five pale puffs with soft edges cut from the first take. NOW: a new take, {index["sheet"]} (generated, gpt_image_2_6_flare, transparent as the tool gave it; the approved FX5-3 and FX7-1 passed in; the third take of the piece: the second, of a thinner ink, was fainter at the game\'s size and is not kept), '
                f'{index["curls"]} separate inked curls round one circle; cut.py shrinks the whole so that the farthest curl ends on the circle the part is sized by, the others {min(index["reachPx"]) / 4:.0f} to {max(index["reachPx"]) / 4:.0f} percent of the radius out; '
                f'the middle is clear to {index["innerPx"] / 4:.0f} percent of the radius. The painter is as it was: ONE picture laid ONCE as paint, never added, sized by the item\'s radius (the rules\' own circle, which is the reach at every level: '
                f'src/sim/weapons/censer.ts l.41 to l.43, STATED by the weapons\' builder), at 0.96 of the plan\'s most for a ground effect ({CAP}: game-plan/BALANCE-weapons.md l.1211), turning by the tick of the rules. '
                'THE RADIUS OF EACH ROW is put in the place of the ride\'s own circle by the dev page in a copy of the list of shapes (a stand-in, said in the facts). '
                'THE HIT SHAPE (the white line) is drawn by this sheet\'s script from the same number of src/data and the still\'s pixels a L: it is not in the game.')]
    places = []
    for floor, word in (('pale', 'THE PALEST FLOOR'), ('dark', 'THE DARKEST FLOOR')):
        for key, (rank, setting, r_l) in ROWS.items():
            now, shot = still(NOW, floor + key)
            before, shot0 = still(BEFORE, floor + key)
            assert shot['tick'] == shot0['tick'] and abs(shot['pulse']['laid'][0]['shape']['r'] - r_l) < 1e-9
            k = shot['knight'][0]
            px = shot['pxPerL']
            side = round(SIDE_L * px)
            cut = lambda im: about(im, k['px'], k['py'], side, side)
            lum = lightness(before, k['px'], k['py'], px, 0.7, 1.75)
            places.append((floor, shot['tick'], lum))
            rows.append(row(f'{word}, {rank}: {setting} = {r_l} L ({r_l * px:.0f} px). TICK {shot["tick"]}, {shot["bodies"]} bodies in the view; the floor about the knight (0.7 to 1.75 L, with what lies on it) has a median lightness of {lum:.0f} of 255, MEASURED on the still as built. '
                            'At 100 percent: AS BUILT; NOW; AS BUILT with the hit shape; NOW with the hit shape. Then NOW with the hit shape at 200 percent (enlarged for the reader: not the game\'s size).',
                            [cut(before), cut(now), shaped(cut(before), r_l * px), shaped(cut(now), r_l * px), big(shaped(cut(now), r_l * px), 2)], gap=16, size=24))
    rows.insert(2, row('THE TWO PLACES are the palest and the darkest of 22 places of the ride, one every 1800 ticks (the scan; the median lightness of the floor from 0.7 to 1.75 L about the knight, with what lies on it): '
                       f'{", ".join(f"{t}: {l:.0f}" for _, t, l in sorted(set(places)))} of 255, of a spread of 118 to 138. SAID PLAINLY: LA1.1 has no pale and no dark floor; its grass and its road are of one lightness and differ in hue, its paving stones are small. '
                       'No other land\'s floor is in this tree.', size=24))
    rows.append(row('WHAT IS SEEN (MEASURED on these stills by eye; no number until the comparison sets exist) and WHAT A FRESH EYE WOULD FAULT (kinds of kit/FAULTS.md): AS BUILT nothing draws the reach: five pale stains that end softly. NOW eight inked curls end on the hit shape\'s line at both rows and on both floors, the middle is clear, the knight and the bodies lie over them. FAULTS: (1) WEAK, HARD TO FIND: at the plan\'s most for a ground effect the curls are a faint print; where a crowd stands on the ring (the darkest floor: an elite and hounds) bodies cover half of them and the reach is told by what is left; (2) THE REACH IS NOT DRAWN ALL ROUND: between two curls about half a curl\'s width of the circle is bare (the ring must be broken: LEAD-RULINGS l.377), so a body in a gap is inside the reach with no smoke on it; (3) DOES NOT MATCH THE PAINTED WORLD CLOSELY: flat chalk curls with a heavy line, plainer than the painted bodies and far from FX5-3\'s gold; they may read as a pattern on the floor and not as smoke. NOT TOUCHED: the cap, the turn, the order of the layers; the blight line\'s puff still lays the first take with its rim (named before as a fault, not in this order). The frame of the wisps is laid by nothing after this and leaves the pack with the rev.', size=24))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    for name in write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The Censer smoke as built and as curls with the hit shape laid over it on the palest and the darkest floor at the first rank and the evolved row wide 100 and 200 percent not in a rev'):
        print('wrote', name)


if __name__ == '__main__':
    main()
