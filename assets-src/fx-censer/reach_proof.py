#!/usr/bin/env python3
"""The sheets of the Censer's smoke drawing its reach (the manager's word BUILD-37 4 by the lead, Dec 3, 2026,
10:48 PM MT: "one sheet with the hit shape laid over the smoke, on the palest and the darkest floor, at the
first rank and the evolved row"; the lead, 11:13 PM MT: "In the rev's proofs: the other three windows, and a
crowd standing on the ring"):
  floors   the smoke as built (the wisps) and the curls, each alone and with the hit shape of the data drawn
           over it, on the palest and the darkest floor, at the first rank and the evolved row, wide;
  windows  the curls at the first rank and the evolved row in the other three windows;
  crowd    the curls at both rows where a crowd stands on the ring, wide;
  puff     the blight line's puff and spread, which lay the same picture, before and now.

MADE ANEW AFTER A FAULT OF MINE (found Dec 3, 2026, 11:30 PM MT): the first sheet (commit 63f674c6) showed ONE
AND THE SAME STILL in its rows of the first rank and of the evolved row. The dev page's stand-in circle was
shown to the scene's tick and was gone again at the scene's draw, so every row showed the smoke at the ride's
own radius and only the white line differed. This script asserted what was LAID, not what was PAINTED. Now it
proves, before a sheet is written, on the stills themselves (the lead's rule of 11:33 PM MT):
  1. the still of the first rank and the still of the evolved row are not equal (the pixels that differ are counted);
  2. the scene's own list of the picture drawn carries the Censer's circle at the row's radius (the facts' `shapes`);
  3. WHERE THE SMOKE LIES ON THE STILL: against a still of the same tick WITHOUT the smoke (`censerNone`), the
     pixels that differ are the smoke; the farthest corner of them from the circle's middle (the place the
     scene's list of that picture gives the circle) is the smoke's outer edge, and it must lie from EDGE_FROM
     to 1 of the row's radius, none past it; the nearest is where the clear middle ends; and the smallest
     circle round the smoke's pixels, found on the still alone, must have its middle on the list's.
A check that fails stops the script: no sheet is written.

The stills are made first, in the tree before (the wisps) and in the tree of the curls, each with dev.ts and
still.mjs of the curls' tree (flashHere lays `censer1`, `censerEvolved`, `censerNone` and holds them through
the draw):
    B="node src/world/effects/dev/still.mjs --replay replays/la1-1-none-seed-0.json --seed 0"
    for (name, tick, row) of (pale1, PALE, censer1), (paleE, PALE, censerEvolved), (pale0, PALE, censerNone), and dark1, darkE, dark0 at DARK:
        $B --windows wide --tick <tick - 1> --more <tick> --pulse <tick> --flash <row> --out out/work/censer4/<name>
    (the tree before: pale1, paleE, dark1, darkE alone; the two places: the scan of 22 places, one every 1800 ticks)
    crowd1, crowdE, crowd0: the same at the tick of the crowd, wide
    w1, wE, w0: --windows ipad,phoneUpright,phoneSideways at one tick the three rides all reach
    blight (both trees): --windows wide --tick <DARK - 1> --more <DARK>,<DARK + 2>,<DARK + 5>,<DARK + 9> --pulse <DARK> --flash blight,spread
Then: python3 assets-src/fx-censer/reach_proof.py <out/work/censer4 of the tree before> <out/work/censer4 of the curls> "<the trees, in words>"

THE HIT SHAPE is drawn by this script, not by the game: a circle of the row's radius times the still's pixels a
L about the circle's own middle of the still's facts. The knight's picture must stand on that middle (LAG_MOST):
a still of a stand-in is drawn at its tick's END (dev.ts, standsNow; the first stills of this sheet were drawn
at the tick's start, where the scene lays the knight a tick's ride behind a shape it sees for the first time:
5.5 to 6.6 px off, in a still alone; the scene's builder, Dec 4, 2026, 12:26 AM MT). Nothing else is repainted. JPEG of quality 92 into
assets-src/fx-censer/proof/, at most 3 MB a file (sheet_file.py).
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
RANKS = SETTINGS['w_censer_radius_L']['value']
ROWS = {'1': ('THE FIRST RANK', 'w_censer_radius_L', RANKS[0]),
        'E': ('THE EVOLVED ROW', 'w_censer_radius_L_evolved', SETTINGS['w_censer_radius_L_evolved']['value'])}
CAP = SETTINGS['weapon_ground_alpha_max']['value']
SIDE_L = 4.4       # the side of the square cut about the knight, in L: the widest row's circle and a margin
LINE = (255, 255, 255)      # the hit shape's line: white on a black edge, a reader's line and no colour of the game
EDGE_FROM = 0.95   # the smoke's outer edge must lie from this share of the row's radius (the lead, 11:13 PM MT: "within 95 to 100 percent of the hit radius and none past it")
LAG_MOST = 0.5     # the most, in pixels, the knight's picture may stand from the circle's middle in a still (0 wanted; half a pixel is the reading's own grain)
TOLD = 24          # a pixel is the smoke's where the still with it and the still without differ by more than this (the three channels summed, of 765)
WINDOW_WORDS = {'wide': 'WIDE 1920x1080', 'ipad': 'IPAD 2048x1536', 'phoneUpright': 'UPRIGHT PHONE 1179x2556', 'phoneSideways': 'SIDEWAYS PHONE 2556x1179'}


def still(root, name, window='wide', none=False):
    """The still of the pulse's tick in a window, its facts, and the facts of the still one tick before (the ride's own list)."""
    folder = os.path.join(root, name)
    facts = json.load(open(os.path.join(folder, [f for f in sorted(os.listdir(folder)) if f.startswith('FACTS')][0])))
    mine = [s for s in facts['stills'] if s['window'] == window and s.get('mode') == 'painted']
    shot = [s for s in mine if s.get('pulse')][0]
    ahead = [s for s in mine if not s.get('pulse')][0]
    circles = [x for x in shot['shapes'] if x['look'] == 'censer']
    assert len(circles) == (0 if none else 1), (name, window, circles)
    return Image.open(os.path.join(folder, os.path.basename(shot['file']))).convert('RGB'), shot, ahead, facts['rideAs'][window]


def differ(a, b):
    return np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).sum(axis=2) > TOLD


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
    for colour, w in (((0, 0, 0), 5), (LINE, 2)):
        d.ellipse((cx - r_px - w / 2, cy - r_px - w / 2, cx + r_px + w / 2, cy + r_px + w / 2), outline=colour, width=w)
    return out


def measured(root, place, window='wide'):
    """The three stills of a place (first rank, evolved row, none) and what is MEASURED on them; stops where a claim fails."""
    none, shot0, ahead, ride_as = still(root, place + '0', window, none=True)
    got = {'none': none, 'rideAs': ride_as, 'ahead': [x['sizeL'] for x in ahead.get('shapes', []) if x['look'] == 'censer'], 'tick': shot0['tick'], 'bodies': shot0['bodies']}
    for key, (_, _, r_l) in ROWS.items():
        im, shot, _, _ = still(root, place + key, window)
        assert shot['tick'] == shot0['tick'] and shot['knight'] == shot0['knight'], (place, key)
        circle = [x for x in shot['shapes'] if x['look'] == 'censer'][0]
        assert abs(circle['sizeL'] - r_l) < 1e-9, (place, key, circle['sizeL'], r_l)
        # THE MIDDLE is the circle's own of the scene's list of this picture (the rules' place of the tick, by the
        # camera of that picture), not the knight's picture: the scene lays him between his last place and this one
        k, px = {'px': circle['px'], 'py': circle['py']}, shot['pxPerL']
        knight = [x for x in shot['shapes'] if x['look'] == 'the knight'][0]
        ys, xs = np.nonzero(differ(im, none))
        assert len(xs) > 0, (place, key, 'the still with the smoke equals the still without it')
        # the farthest corner of each pixel that differs, and the nearest: the pixel covers both
        far = np.hypot(np.abs(xs + 0.5 - k['px']) + 0.5, np.abs(ys + 0.5 - k['py']) + 0.5).max() / px
        near = np.hypot(np.maximum(np.abs(xs + 0.5 - k['px']) - 0.5, 0), np.maximum(np.abs(ys + 0.5 - k['py']) - 0.5, 0)).min() / px
        assert EDGE_FROM * r_l <= far <= r_l, (place, window, key, far, r_l)
        # the smallest circle that holds the smoke's pixels, found on the still alone: its middle must be the list's
        pts = np.stack([xs + 0.5, ys + 0.5], 1).astype(float)
        mid = pts.mean(0)
        for i in range(1, 4000):
            mid = mid + (pts[np.argmax(((pts - mid) ** 2).sum(1))] - mid) / (i + 1)
        off = float(np.hypot(mid[0] - k['px'], mid[1] - k['py']))
        assert off <= 1.5, (place, window, key, 'the smoke is not centred on the listed circle', off)
        got[key] = {'im': im, 'shot': shot, 'r': r_l, 'px': px, 'k': k, 'far': far, 'near': near, 'smoke': len(xs), 'inView': shot.get('inView', []), 'off': off,
                    'lag': float(np.hypot(knight['px'] - k['px'], knight['py'] - k['py']))}
        # THE KNIGHT'S PICTURE STANDS ON THE CIRCLE'S MIDDLE (0 wanted; the lead, Dec 4, 2026, 12:23 AM MT): a still of
        # a stand-in is drawn at its tick's end (dev.ts, standsNow), where the scene lays him on his place of the tick
        assert shot.get('share') == 1 and got[key]['lag'] <= LAG_MOST, (place, window, key, 'the knight stands off the circle', shot.get('share'), got[key]['lag'])
    unlike = int(differ(got['1']['im'], got['E']['im']).sum())
    assert unlike > 0, (place, window, 'the still of the first rank equals the still of the evolved row')
    got['unlike'] = unlike
    return got


def said(got):
    """What is MEASURED on a place's stills, in words for the sheet."""
    one, ev = got['1'], got['E']
    edge = lambda g: f'{g["far"]:.3f} L, {100 * g["far"] / g["r"]:.1f} percent of {g["r"]} L; the middle clear to {g["near"]:.2f} L, {100 * g["near"] / g["r"]:.0f} percent; {g["smoke"]} pixels of smoke'
    return (f'MEASURED ON THE STILLS (reach_proof.py; a still of the same tick without the smoke taken off each): the two rows\' stills differ in {got["unlike"]} pixels; '
            f'the smoke\'s outer edge at the first rank lies {edge(one)}; at the evolved row {edge(ev)}; about the circle\'s own middle of the scene\'s list of each picture (at {one["r"]} L and at {ev["r"]} L), '
            f'from which the middle of the smallest circle round the smoke\'s pixels lies {max(one["off"], ev["off"]):.1f} px at most. The knight\'s picture stands {max(one["lag"], ev["lag"]):.2f} px from that middle (0 wanted: a still of a stand-in is drawn at its tick\'s end, share {one["shot"].get("share")}; the scene\'s builder, Dec 4, 12:26 AM MT).')


def carried(sizes):
    if not sizes:
        return 'no Censer (the ride carries none there)'
    names = [f'rank {i + 1}' for i, v in enumerate(RANKS) if abs(v - sizes[0]) < 1e-9] + (['the evolved row'] if abs(ROWS['E'][2] - sizes[0]) < 1e-9 else [])
    return f'a circle of {sizes[0]:.4g} L' + (f' (the data\'s {", ".join(names)})' if names else ' (no row of the data as it stands: widened, or between rows)')


def cells(g, side_l=SIDE_L):
    side = round(side_l * g['px'])
    cut = about(g['im'], g['k']['px'], g['k']['py'], side, side)
    return cut, shaped(cut, g['r'] * g['px'])


def paste(rows, stem):
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    return write_sheet(sheet, os.path.join(HERE, 'proof'), stem)


HEAD = ('THE PAINTER: ONE picture laid ONCE as paint, never added, sized by the item\'s radius (the rules\' own circle, which is the reach at every level: src/sim/weapons/censer.ts l.41 to l.43, STATED by the weapons\' builder), '
        f'at 0.96 of the plan\'s most for a ground effect ({CAP}: game-plan/BALANCE-weapons.md l.1211), turning by the tick of the rules. '
        'THE RADIUS OF EACH ROW is put in the place of the ride\'s own circle by the dev page in a copy of the list of shapes, held through the scene\'s draw (a stand-in, said in the facts): the rules\' state is not written. '
        'THE HIT SHAPE (the white line) is drawn by this sheet\'s script from the same number of src/data and the still\'s pixels a L: it is not in the game.')


def floors(index):
    rows = [row('DUSK KNIGHT: THE CENSER, THE SMOKE ITSELF DRAWS THE REACH (BUILD-37 4). MADE ANEW: the first sheet was wrong in two of its four rows. Not on main. A dev-page proof on the real rules.', size=40),
            row('THE FAULT OF THE FIRST SHEET (commit 63f674c6; mine, found 11:30 PM MT): its two rows named THE EVOLVED ROW showed the same still as the rows of the first rank, pixel for pixel. The dev page\'s stand-in circle was lost at the scene\'s draw, '
                'so every row showed the smoke at the ride\'s own radius and only the white line differed; in those rows the curls lay about a quarter L inside the line. This sheet\'s script now proves on the stills that the rows differ and measures where the smoke lies (below, each row).', size=26),
            row(f'THE TREES: {TREES}. THE RIDE: {RIDE}, the wide window 1920x1080, 80 px a L, ridden as recorded. THE MANAGER\'S WORD: "the smoke itself draws the reach. Curls laid round the knight at the radius the hit shape has at that level '
                '(1.4 L at rank 1, 1.7 L evolved, before what widens it), the ring broken into separated curls (LEAD-RULINGS l.377), the middle clear, inked shapes and no fog." '
                f'AS BUILT (main): five pale puffs with soft edges cut from the first take. NOW: a new take, {index["sheet"]} (generated, gpt_image_2_6_flare, transparent as the tool gave it; the approved FX5-3 and FX7-1 passed in; the third take of the piece), '
                f'{index["curls"]} separate inked curls; cut.py moves each straight out until its far end lies on the circle the part is sized by ({min(index["reachPx"]) / 4:.1f} to {max(index["reachPx"]) / 4:.1f} percent of the radius out, none past it; '
                f'the middle clear to {index["innerPx"] / 4:.0f} percent). {HEAD}', size=24)]
    places = []
    for floor, word in (('pale', 'THE PALEST FLOOR'), ('dark', 'THE DARKEST FLOOR')):
        got = measured(NOW, floor)
        assert got['rideAs'].startswith('as recorded'), got['rideAs']
        befores = {key: still(BEFORE, floor + key) for key in ROWS}
        unlike_before = int(differ(befores['1'][0], befores['E'][0]).sum())
        assert unlike_before > 0, (floor, 'as built: the still of the first rank equals the still of the evolved row')
        g = got['1']
        lum = lightness(got['none'], g['k']['px'], g['k']['py'], g['px'], 0.7, 1.75)
        places.append((got['tick'], lum, carried(got['ahead'])))
        rows.append(row(f'{word}: TICK {got["tick"]}, {got["bodies"]} bodies in the view; the floor about the knight (0.7 to 1.75 L, with what lies on it) has a median lightness of {lum:.0f} of 255, MEASURED on the still without the smoke. '
                        f'One tick before, the ride itself carried {carried(got["ahead"])}. {said(got)} As built, the two rows\' stills differ in {unlike_before} pixels.', size=24))
        for key, (rank, setting, r_l) in ROWS.items():
            before, shot0, _, _ = befores[key]
            g = got[key]
            assert shot0['tick'] == g['shot']['tick'] and abs([x['sizeL'] for x in shot0['shapes'] if x['look'] == 'censer'][0] - r_l) < 1e-9
            side = round(SIDE_L * g['px'])
            old = about(before, g['k']['px'], g['k']['py'], side, side)
            cut, lined = cells(g)
            rows.append(row(f'{word}, {rank}: {setting} = {r_l} L ({r_l * g["px"]:.0f} px). At 100 percent: AS BUILT; NOW; AS BUILT with the hit shape; NOW with the hit shape. Then NOW with the hit shape at 200 percent (enlarged for the reader: not the game\'s size).',
                            [old, cut, shaped(old, r_l * g['px']), lined, big(lined, 2)], gap=16, size=24))
    rows.insert(3, row('THE TWO PLACES are the palest and the darkest of 22 places of the ride, one every 1800 ticks (the scan of the first sheet; the median lightness of the floor from 0.7 to 1.75 L about the knight, with what lies on it), of a spread of 118 to 138 of 255. '
                       'SAID PLAINLY: LA1.1 has no pale and no dark floor; its grass and its road are of one lightness and differ in hue, its paving stones are small. No other land\'s floor is in this tree.', size=24))
    rows.append(row(FAULTS, size=26))
    return paste(rows, 'Dusk Knight - The Censer smoke as built and as curls with the hit shape laid over it on the palest and the darkest floor at the first rank and the evolved row wide 100 and 200 percent not in a rev')


def windows(index, tick_word):
    rows = [row('DUSK KNIGHT: THE CENSER\'S CURLS IN THE OTHER THREE WINDOWS, AT THE FIRST RANK AND THE EVOLVED ROW (BUILD-37 4, the rev\'s proof). Not on main. A dev-page proof on the real rules.', size=40),
            row(f'THE TREE: {TREES}. THE RIDE: {RIDE}; {tick_word} {HEAD} Each cut is {SIDE_L} L square about the knight, at 100 percent of its window: alone, then with the hit shape.', size=24)]
    for window in ('ipad', 'phoneUpright', 'phoneSideways'):
        got = measured(NOW, 'w', window)
        one, ev = got['1'], got['E']
        rows.append(row(f'{WINDOW_WORDS[window]}, {one["px"]:.1f} px a L: TICK {got["tick"]}, {got["bodies"]} bodies in the view; ridden {got["rideAs"]}; one tick before, the ride itself carried {carried(got["ahead"])}. {said(got)} '
                        f'THE FIRST RANK ({one["r"]} L, {one["r"] * one["px"]:.0f} px) alone and with the hit shape; THE EVOLVED ROW ({ev["r"]} L, {ev["r"] * ev["px"]:.0f} px) alone and with the hit shape.',
                        [*cells(one), *cells(ev)], gap=16, size=24))
    return paste(rows, 'Dusk Knight - The Censer curls with the hit shape laid over them at the first rank and the evolved row iPad upright phone and sideways phone 100 percent')


def crowd(index):
    got = measured(NOW, 'crowd')
    assert got['rideAs'].startswith('as recorded'), got['rideAs']
    rows = [row('DUSK KNIGHT: THE CENSER\'S CURLS WHERE A CROWD STANDS ON THE RING, AT THE FIRST RANK AND THE EVOLVED ROW (BUILD-37 4, the rev\'s proof). Not on main. A dev-page proof on the real rules.', size=40),
            row(f'THE TREE: {TREES}. THE RIDE: {RIDE}, the wide window 1920x1080, 80 px a L, ridden as recorded. {HEAD}', size=24)]
    words = []
    for key in ROWS:
        g = got[key]
        away = [np.hypot(b['px'] - g['k']['px'], b['py'] - g['k']['py']) / g['px'] for b in g['inView']]
        on = sum(1 for a in away if index['innerPx'] / 400 * g['r'] <= a <= g['r'])
        words.append(f'{ROWS[key][0]} ({g["r"]} L): {on} bodies stand with their middle on the band the curls lie in ({index["innerPx"] / 4:.0f} to 100 percent of the radius), {sum(1 for a in away if a <= g["r"])} inside the reach')
    rows.append(row(f'TICK {got["tick"]}, {got["bodies"]} bodies in the view, the place of the 22 of the first sheet\'s scan with the most bodies near the knight; one tick before, the ride itself carried {carried(got["ahead"])}. MEASURED on the stills\' facts: {"; ".join(words)}. {said(got)} '
                    'At 100 percent: THE FIRST RANK alone and with the hit shape; THE EVOLVED ROW alone and with the hit shape.', [*cells(got['1'], 6), *cells(got['E'], 6)], gap=16, size=24))
    rows.append(row('The same with the hit shape at 200 percent (enlarged for the reader: not the game\'s size): the first rank; the evolved row.', [big(cells(got['1'])[1], 2), big(cells(got['E'])[1], 2)], gap=16, size=24))
    rows.append(row(CROWD_FAULTS, size=26))
    return paste(rows, 'Dusk Knight - The Censer curls with the hit shape laid over them where a crowd stands on the ring at the first rank and the evolved row wide 100 and 200 percent')


PUFF_TICKS = (0, 2, 5, 9)     # the ticks after the puff is laid that the sheet shows
PUFF_SIDE = 400               # a cut's side in pixels: the wider of the two circles (the spread's) and a margin


def puff(words):
    """The blight line's puff and spread, before and now, tick by tick; each pair proved unlike from the tick they are laid."""
    def read(root, name):
        folder = os.path.join(root, 'blight')
        facts = json.load(open(os.path.join(folder, [f for f in sorted(os.listdir(folder)) if f.startswith('FACTS')][0])))
        return facts, {s['tick']: Image.open(os.path.join(folder, os.path.basename(s['file']))).convert('RGB') for s in facts['stills'] if s.get('mode') == 'painted'}
    fb, before = read(BEFORE, 'blight')
    fn, now = read(NOW, 'blight')
    laid = [s for s in fn['stills'] if s.get('pulse')][0]['pulse']
    assert laid == [s for s in fb['stills'] if s.get('pulse')][0]['pulse']
    tick = laid['tick']
    d0 = differ(before[tick], now[tick])
    ys, xs = np.nonzero(d0)
    cx, cy = int((xs.min() + xs.max()) / 2), int((ys.min() + ys.max()) / 2)
    counts, cuts = [], {'b': [], 'n': []}
    for o in PUFF_TICKS:
        b, n = before[tick + o], now[tick + o]
        unlike = int(differ(about(b, cx, cy, PUFF_SIDE, PUFF_SIDE), about(n, cx, cy, PUFF_SIDE, PUFF_SIDE)).sum())
        counts.append(unlike)
        cuts['b'].append(about(b, cx, cy, PUFF_SIDE, PUFF_SIDE))
        cuts['n'].append(about(n, cx, cy, PUFF_SIDE, PUFF_SIDE))
    assert counts[0] > 0 and counts[1] > 0, counts
    radii = ', '.join(f'{l["what"]} {l["shape"]["r"]} L' for l in laid['laid'])
    rows = [row('DUSK KNIGHT: THE BLIGHT LINE\'S PUFF BEFORE AND NOW (the same rev as the Censer\'s curls, BUILD-37 4). Not on main. A dev-page proof on the real rules.', size=40),
            row(f'THE TREES: {TREES}. THE RIDE: {RIDE}, the wide window 1920x1080, 80 px a L, ridden as recorded. At tick {tick} the dev page shows the scene the two circles the rules would lay ({radii}; a stand-in in a copy of the list of shapes, said in the facts: this rider carries no blight line). '
                'BEFORE: the Censer\'s first take with its golden rim, tinted, laid as paint and again as added light: a closed ring line and a glow on the floor. NOW: the Censer\'s curls, ONE picture laid ONCE as paint, tinted, no added light, no closed line. '
                f'MEASURED: the pairs of cuts differ in {", ".join(str(c) for c in counts)} pixels at the ticks {", ".join(str(tick + o) for o in PUFF_TICKS)} (0 where both are spent). Each cut is {PUFF_SIDE} px square at 100 percent.', size=24),
            row('BEFORE.', cuts['b'], gap=16, size=24), row('NOW.', cuts['n'], gap=16, size=24), row(words, size=26)]
    return paste(rows, 'Dusk Knight - The blight puff before with its rim and added light and now as the curls laid once as paint wide 100 percent')


FAULTS = ''
CROWD_FAULTS = ''


def main():
    index = json.load(open(os.path.join(HERE, 'pieces', 'index.json')))['curls']
    words = json.load(open(os.path.join(HERE, 'reach_words.json')))
    global FAULTS, CROWD_FAULTS
    FAULTS, CROWD_FAULTS = words['floors'], words['crowd']
    for name in floors(index) + windows(index, words['windows']) + crowd(index) + puff(words['puff']):
        print('sheet', name)


if __name__ == '__main__':
    main()
