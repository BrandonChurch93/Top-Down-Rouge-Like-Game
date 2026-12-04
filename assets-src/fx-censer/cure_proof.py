#!/usr/bin/env python3
"""THE SHEET OF THE CENSER'S CURE BY FORM AND MOTION. NOTHING BUILT: no file of src/ of this branch is changed
by it. The lead's order of Dec 4, 2026, 12:44 AM MT (BUILD-41A (c), THIRD): "a SHEET (nothing built) of the
Censer's cure by form and motion: the gaps drawn (wisps of a thinner line between the curls, still no closed
ring), the eight not all one (at least three unlike curls, laid by a rule of the seed-free tick), the evolved
smoke told by more than its size (name what: a second inner row, a slower turn, a longer tail: your pick, two
offers at most), each at the cap and never over it; as built beside each offer, legend on the picture, proven
to differ by the script."

THE OFFERS are painted by a SCRATCH painter that is in no branch (cure_scratch.patch beside this file holds it
whole: `git apply` on this branch's tip, then `python3 assets-src/fx-censer/cure_cut.py`). It lays the eight
curls of pieces/curls.png each as a picture of its own (cut by script, no pixel changed: NO TAKE), every one
ONCE as paint at the same share of the plan's cap as the smoke as built, none over another:
    gaps     the eight as built, and in each gap a whole curl laid small (so its line is thinner), its far end
             on the circle of the reach;
    unlike   the same, and each of the eight shrinks toward its far end and swells again, each a step of the
             breath after its neighbour, by the tick of the rules alone;
    row      (the evolved row, offer 1) the same, and a second, inner row of eight small curls that turns the
             other way;
    tail     (the evolved row, offer 2) the eight at the size they have at the first rank, two wisps of falling
             size behind each, the whole turning at half the speed.

THE STILLS (the scratch tree; the dev page on the real rules, the committed ride, the wide window):
    node src/world/effects/dev/still.mjs --windows wide --replay replays/la1-1-none-seed-0.json --seed 0
         --tick <T - 1> --more <T> --pulse <T> --flash censer1|censerEvolved|censerNone [--cure <offer>] --sum true
         --out out/work/cure/<name>
    <name>: <place><0 | 1 | 1gaps | 1unlike | E | Eunlike | Erow | Etail>, place pale (T 21600), dark (T 12600),
    crowd (T 14416); and m<n><1 | 1unlike | Erow | Etail> at T 21600 + 80 n, n 1 to 3 (the motion).
Then: python3 assets-src/fx-censer/cure_proof.py <out/work/cure of the scratch tree> "<the tree, in words>"

WHAT THIS SCRIPT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT); a check
that fails stops it and no sheet is written:
  1. every still set beside another differs from it (the pixels that differ are counted): each offer from the
     smoke as built, each offer from every other, and each from the still of the same tick without the smoke;
  2. the scene's own list of the picture drawn carries the Censer's circle at the row's radius, and the facts
     name the offer the dev page painted;
  3. WHERE THE SMOKE LIES: the pixels that differ from the still without it are the smoke; their farthest
     corner from the circle's middle lies from EDGE_FROM to 1 of the row's radius, none past it;
  4. AT THE CAP AND NEVER OVER IT: the dev page's measure of the drawn picture on a white and a black floor
     (dev.ts, groundSum: the greatest share of the bare floor the knight's ground shapes take away) is at most
     the plan's `weapon_ground_alpha_max`, with no pixel over it;
  5. NO CLOSED RING: of 360 steps of a degree about the middle, those with no smoke from BAND of the radius out
     are counted; an offer must leave some;
  6. THE EIGHT NOT ALL ONE: each curl's depth (the rim to its near end along the radius, read on the smoke's
     pixels in the steps of the round that curl holds as built) in the offer's still over the same in the still
     as built is its size; at least three curls UNLIKE one another (each more than SIZE_APART of a curl from the next) among the curls read whole (a curl a
     body covers in part is not read; in the crowd none is);
  7. THE SECOND ROW: smoke lies between ROW_FROM and ROW_TO of the radius in offer `row` and none as built.
The knight's picture must stand on the circle's middle (0 wanted, LAG_MOST).
"""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402
from sheet_file import write_sheet  # noqa: E402
from swing_proof import font  # noqa: E402

RIDE = 'replays/la1-1-none-seed-0.json'
SETTINGS = json.load(open(os.path.join(R.ROOT, 'src', 'data', 'settings.json')))
RANKS = SETTINGS['w_censer_radius_L']['value']
RADIUS = {'1': RANKS[0], 'E': SETTINGS['w_censer_radius_L_evolved']['value']}
RANK_WORDS = {'1': ('THE FIRST RANK', 'w_censer_radius_L'), 'E': ('THE EVOLVED ROW', 'w_censer_radius_L_evolved')}
CAP = SETTINGS['weapon_ground_alpha_max']['value']
SIDE_L = 4.4       # the side of the square cut about the knight, in L
EDGE_FROM = 0.95   # the smoke's outer edge must lie from this share of the row's radius
LAG_MOST = 0.5     # the most, in pixels, the knight's picture may stand from the circle's middle
TOLD = 24          # a pixel is the smoke's where the still with it and the still without differ by more than this (three channels summed, of 765)
BAND = 0.9         # the share of the radius from which the open steps of the round are counted
SIZE_APART = 0.08  # two sizes are unlike when they differ by more than this share of a curl
ROW_FROM, ROW_TO = 0.4, 0.53   # the band of the radius in which only a second row lies
OUTER_FROM = 0.57  # the outer row's curls lie from this share of the radius out (a second row ends inside it)
WHOLE_DEG = 25     # a run of this many steps of a degree with smoke is a curl read whole (a curl spans about 38)
LEAST_SEEN = 0.3   # the offer's smoke must lie in this share of a whole curl's steps for its size to be read
PLACES = (('pale', 'THE PALEST FLOOR'), ('dark', 'THE DARKEST FLOOR'), ('crowd', 'A CROWD ON THE RING'))
OFFERS = {'': 'AS BUILT', 'gaps': 'OFFER 1: THE GAPS DRAWN', 'unlike': 'OFFER 2: GAPS DRAWN, THE EIGHT NOT ALL ONE',
          'row': 'E1 (MY PICK): A SECOND, INNER ROW', 'tail': 'E2: A LONGER TAIL, A SLOWER TURN'}
SHORT = {'': 'AS BUILT', 'gaps': 'OFFER 1', 'unlike': 'OFFER 2', 'row': 'OFFER E1', 'tail': 'OFFER E2'}
LEGEND = 30        # the height of the legend's band on a cut, in pixels of the cut


def still(root, name, cure, none=False):
    folder = os.path.join(root, name)
    facts = json.load(open(os.path.join(folder, [f for f in sorted(os.listdir(folder)) if f.startswith('FACTS')][0])))
    shot = [s for s in facts['stills'] if s['window'] == 'wide' and s.get('mode') == 'painted' and s.get('pulse')][0]
    assert shot.get('censerCure', '') == cure, (name, shot.get('censerCure'), cure)
    circles = [x for x in shot['shapes'] if x['look'] == 'censer']
    assert len(circles) == (0 if none else 1), (name, circles)
    assert facts['rideAs']['wide'].startswith('as recorded'), facts['rideAs']
    return Image.open(os.path.join(folder, os.path.basename(shot['file']))).convert('RGB'), shot


def differ(a, b):
    return np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).sum(axis=2) > TOLD


def read(root, name, cure, key, none_im, none_shot):
    """One still of the smoke and what is MEASURED on it against the still without the smoke; stops where a claim fails."""
    im, shot = still(root, name, cure)
    r_l, px = RADIUS[key], shot['pxPerL']
    assert shot['tick'] == none_shot['tick'], (name, shot['tick'], none_shot['tick'])
    circle = [x for x in shot['shapes'] if x['look'] == 'censer'][0]
    assert abs(circle['sizeL'] - r_l) < 1e-9, (name, circle['sizeL'], r_l)
    knight = [x for x in shot['shapes'] if x['look'] == 'the knight'][0]
    lag = float(np.hypot(knight['px'] - circle['px'], knight['py'] - circle['py']))
    assert shot.get('share') == 1 and lag <= LAG_MOST, (name, 'the knight stands off the circle', shot.get('share'), lag)
    mask = differ(im, none_im)
    ys, xs = np.nonzero(mask)
    assert len(xs) > 0, (name, 'the still with the smoke equals the still without it')
    dx, dy = xs + 0.5 - circle['px'], ys + 0.5 - circle['py']
    far = np.hypot(np.abs(dx) + 0.5, np.abs(dy) + 0.5).max() / px
    assert EDGE_FROM * r_l <= far <= r_l, (name, 'the smoke\'s outer edge', far, r_l)
    d = np.hypot(dx, dy) / (r_l * px)
    deg = np.degrees(np.arctan2(dy, dx)) % 360.0
    ground = shot['ground']
    assert abs(ground['cap'] - CAP) < 1e-12 and ground['listed'].get('censer') == 1, (name, ground)
    assert ground['most'] <= CAP and ground['mean'] <= CAP and ground['over'] == 0, (name, 'over the cap', ground)
    # THE MEASURE READS BARE FLOOR ALONE: where another mark of the ground lies under the whole of the smoke (a
    # danger band) it finds no pixel of smoke on bare floor and gives 0: that is NOT READ, and is said so
    open_steps = 360 - len(set(np.floor(deg[d >= BAND]).astype(int).tolist()))
    assert open_steps > 0, (name, 'a closed ring: no open step of the round')
    return {'im': im, 'shot': shot, 'r': r_l, 'px': px, 'c': (circle['px'], circle['py']), 'far': far, 'near': float(d.min()), 'smoke': int(len(xs)),
            'd': d, 'deg': deg, 'ground': ground, 'open': open_steps, 'lag': lag, 'row': int(((d >= ROW_FROM) & (d <= ROW_TO)).sum()), 'name': name}


def sizes(offer, built):
    """Each curl's size in the offer's still: its depth along the radius (the rim to its near end) over the same
    curl's as built. A curl as built is a run of the round's 360 steps that hold smoke from OUTER_FROM of the
    radius out, WHOLE_DEG steps long or more (a curl a body or a blade covers in part is broken into shorter
    runs and is not read); the offer's curl is the smoke of the offer's still in the same steps. Both stills are
    of one tick, so the eight far ends lie at the same places in both."""
    def near(s):
        got = np.full(360, np.nan)
        outer = s['d'] >= OUTER_FROM
        step = np.floor(s['deg'][outer]).astype(int)
        for a in np.unique(step):
            got[a] = s['d'][outer][step == a].min()
        return got
    nb, no = near(built), near(offer)
    held = ~np.isnan(nb)
    if held.all():
        return []
    start = int(np.flatnonzero(~held)[0])
    found, run = [], []
    for k in range(1, 361):
        a = (start + k) % 360
        if held[a]:
            run.append(a)
            continue
        if len(run) >= WHOLE_DEG and (~np.isnan(no[run])).sum() >= WHOLE_DEG * LEAST_SEEN:
            found.append(round(float((1 - np.nanmin(no[run])) / (1 - np.nanmin(nb[run]))), 2))
        run = []
    return sorted(found)


def unlike(found):
    """How many curls are unlike one another: the most of the sorted sizes that can be picked so that each stands
    more than SIZE_APART from the one picked before it."""
    picked = []
    for v in found:
        if not picked or v - picked[-1] > SIZE_APART:
            picked.append(v)
    return len(picked)


def named(im, text, k=1):
    """The cut with its legend on it: a band of the page's ink over its top edge, the words in the page's ground."""
    out = im.copy()
    d = ImageDraw.Draw(out)
    f = font(20 if k == 1 else 28)
    h = LEGEND * (1 if k == 1 else 1.4)
    d.rectangle((0, 0, out.width, h), fill=(16, 16, 20))
    d.text((8, (h - (20 if k == 1 else 28)) / 2 - 2), text, fill=(255, 255, 255), font=f)
    return out


def cell(g, k=1, text=''):
    side = round(SIDE_L * g['px'])
    cut = about(g['im'], g['c'][0], g['c'][1], side, side)
    return named(big(cut, k) if k > 1 else cut, text, k)


def said(g):
    return (f'outer edge {g["far"]:.3f} L ({100 * g["far"] / g["r"]:.1f} percent of {g["r"]} L), the middle clear to {100 * g["near"]:.0f} percent, {g["smoke"]} px of smoke, '
            + (f'greatest share of the bare floor taken {g["ground"]["most"]:.3f} (cap {CAP}; {g["ground"]["over"]} px over it)' if g['ground']['most'] > 0 else
               'the share of the floor taken NOT READ here (a danger band lies under the whole of the smoke, and the measure reads bare floor alone)')
            + f', {g["open"]} of 360 steps open from {BAND} of the radius out')


def main():
    root, tree = os.path.abspath(sys.argv[1]), sys.argv[2]
    words = json.load(open(os.path.join(HERE, 'cure_words.json')))
    index = json.load(open(os.path.join(HERE, 'pieces', 'index.json')))['curls']
    # THE NUMBERS OF THE OFFERS, read from the scratch painter of the tree the stills were made in (never typed here)
    tree_root = os.path.abspath(os.path.join(root, '..', '..', '..'))
    scratch = open(os.path.join(tree_root, 'src', 'world', 'effects', 'open.ts')).read()
    cure = json.load(open(os.path.join(tree_root, 'assets-src', 'fx-censer', 'pieces', 'cure', 'cure.json')))
    pick = lambda pattern: [float(eval(x)) for x in re.search(pattern, scratch).groups()]
    wisp_most, wisp_room, wisp_from, wisp_end = pick(r'wisp: \{ most: ([\d.]+), room: ([\d.]+), from: (\d+), end: ([\d.]+) \}')
    by, breaths = pick(r'unlike: \{ by: ([\d.]+), breaths: (\d+),')
    row_size, row_end = pick(r'row: \{ size: ([\d.]+), end: ([\d.]+),')
    slow, tail_by = pick(r'slow: ([\d.]+), by: ([\d.]+) \}')
    a_turn, = pick(r'ticksATurn: (\d+),')
    turn = max(SETTINGS['w_censer_tick_s']['value']) * SETTINGS['sim_step_hz']['value'] * a_turn
    wisps = [min(wisp_most, wisp_room * g / cure['spanDeg'][(i + int(wisp_from)) % cure['curls']]) for i, g in enumerate(cure['gapDeg'])]
    px_l = still(root, 'pale0', '', none=True)[1]['pxPerL']
    longest = []
    for i in range(cure['curls']):
        box = Image.open(os.path.join(tree_root, 'assets-src', 'fx-censer', 'pieces', 'cure', f'c{i}.png')).getbbox()
        longest.append(max(box[2] - box[0], box[3] - box[1]) / cure['rimPx'])   # a curl's longest side, as a share of the radius
    wisp_px = [w * longest[(i + int(wisp_from)) % cure['curls']] * RADIUS['1'] * px_l for i, w in enumerate(wisps)]
    numbers = {'wisp_px_least': f'{min(wisp_px):.0f}', 'wisp_px_most': f'{max(wisp_px):.0f}', 'curl_px': f'{min(longest) * RADIUS["1"] * px_l:.0f} to {max(longest) * RADIUS["1"] * px_l:.0f}',
               'row_px': f'{row_end * RADIUS["E"] * px_l:.0f}', 'wisp_least': min(wisps), 'wisp_most': max(wisps), 'wisp_end': wisp_end, 'least': 1 - by, 'breath': f'{turn / breaths:.0f}', 'turn': f'{turn:.0f}', 'row_size': row_size, 'row_end': row_end,
               'base': RANKS[0] / RADIUS['E'], 'tail_by': tail_by, 'slow': slow, 'quarter': f'{turn / breaths / 4:.0f}', 'slow_turn': f'{turn / slow:.0f}'}
    rows = [row('DUSK KNIGHT: THE CENSER, A CURE BY FORM AND MOTION (BUILD-41A (c)). A SHEET: NOTHING IS BUILT, nothing of it is on main or in a rev. A dev-page proof on the real rules.', size=40),
            row(f'THE TREE: {tree}. THE RIDE: {RIDE}, the wide window 1920x1080, 80 px a L, ridden as recorded. THE LEAD\'S ORDER (Dec 4, 12:44 AM MT): "the gaps drawn (wisps of a thinner line between the curls, still no closed ring), '
                'the eight not all one (at least three unlike curls, laid by a rule of the seed-free tick), the evolved smoke told by more than its size (name what: a second inner row, a slower turn, a longer tail: your pick, two offers at most), '
                'each at the cap and never over it; as built beside each offer, legend on the picture, proven to differ by the script." '
                f'THE CAP STANDS ({CAP}: game-plan/BALANCE-weapons.md l.1211): every picture of every offer is laid ONCE as paint at the same 0.96 of it as the smoke as built, and none over another: the cure is form and motion and no stronger ink.', size=24),
            row(words['offers'].format(**numbers), size=24),
            row(f'NO TAKE: the eight curls are those of {index["sheet"]} (the kept original, gpt_image_2_6_flare), each lifted whole by script out of pieces/curls.png, no pixel changed. A wisp is one of the same curls laid small. '
                'THE RADIUS OF EACH ROW is put in the place of the ride\'s own circle by the dev page in a copy of the list of shapes, held through the scene\'s draw (a stand-in, said in the facts): the rules\' state is not written. '
                'Each cut is 4.4 L square about the knight; its legend is drawn on it by this script. 200 percent is enlarged for the reader and is not the game\'s size.', size=24)]
    all_sizes = {}
    for place, word in PLACES:
        none_im, none_shot = still(root, place + '0', '', none=True)
        for key, offers in (('1', ('', 'gaps', 'unlike')), ('E', ('', 'unlike', 'row', 'tail'))):
            got = {o: read(root, f'{place}{key}{o}', o, key, none_im, none_shot) for o in offers}
            pairs = []
            for i, a in enumerate(offers):
                for b in offers[i + 1:]:
                    n = int(differ(got[a]['im'], got[b]['im']).sum())
                    assert n > 0, (place, key, a, b, 'two stills set side by side are equal')
                    pairs.append(f'{SHORT[a]} and {SHORT[b]} {n} px')
            lines = []
            for o in offers:
                line = f'{SHORT[o]}: {said(got[o])}'
                if o and o != 'tail' and place != 'crowd':
                    found = sizes(got[o], got[''])
                    all_sizes[(place, key, o)] = found
                    line += f'; sizes of the curls read whole, each over its own as built: {", ".join(f"{v:.2f}" for v in found)} ({unlike(found)} unlike one another)'
                    if o == 'gaps':
                        assert unlike(found) == 1, (place, key, o, 'the control: the eight as built must read as one size', found)
                    else:
                        assert unlike(found) >= 3, (place, key, o, 'fewer than three unlike curls', found)
                if o == 'tail':
                    line += '; sizes NOT READ (this offer turns at another speed, so its curls do not lie where the curls as built lie on this tick)'
                if key == 'E' and o in ('', 'unlike', 'row'):
                    line += f'; {got[o]["row"]} px of smoke from {ROW_FROM} to {ROW_TO} of the radius'
                lines.append(line)
            if key == 'E':
                assert got['row']['row'] > 200 and got['']['row'] == 0 and got['unlike']['row'] == 0, (place, 'the second row', got['row']['row'], got['']['row'], got['unlike']['row'])
            rank, setting = RANK_WORDS[key]
            lag = max(g['lag'] for g in got.values())
            rows.append(row(f'{word}, {rank}: {setting} = {RADIUS[key]} L ({RADIUS[key] * got[""]["px"]:.0f} px), TICK {none_shot["tick"]}, {none_shot["bodies"]} bodies in the view. MEASURED ON THE STILLS (cure_proof.py; the still of the same tick without the smoke taken off each): '
                            f'THE STILLS DIFFER: {"; ".join(pairs)}. {" ".join(l + "." for l in lines)} The knight\'s picture stands {lag:.2f} px from the circle\'s middle (0 wanted). At 100 percent:',
                            [cell(got[o], 1, SHORT[o] + (' at the evolved radius' if key == 'E' and o == 'unlike' else '')) for o in offers], gap=16, size=22))
            shown = offers if key == '1' else ('', 'row', 'tail')
            rows.append(row('The same at 200 percent' + ('' if key == '1' else ' (offer 2 at the evolved radius is left out of this row: it is the first rank\'s cure and is shown above)') + ':',
                            [cell(got[o], 2, OFFERS[o]) for o in shown], gap=16, size=22))
    # THE MOTION: the palest place and three ticks after it, a quarter of a breath apart
    base_tick = None
    for key, offers in (('1', ('', 'unlike')), ('E', ('row', 'tail'))):
        for o in offers:
            cells, ticks, found = [], [], []
            for n in range(4):
                place = 'pale' if n == 0 else f'm{n}'
                name = f'{place}{key}{o}'
                im, shot = still(root, name, o)
                circle = [x for x in shot['shapes'] if x['look'] == 'censer'][0]
                assert abs(circle['sizeL'] - RADIUS[key]) < 1e-9, (name, circle)
                g = shot['ground']
                assert 0 < g['most'] <= CAP and g['over'] == 0, (name, 'over the cap, or not read', g)
                ticks.append(shot['tick'])
                cells.append(named(about(im, circle['px'], circle['py'], round(SIDE_L * shot['pxPerL']), round(SIDE_L * shot['pxPerL'])), f'{SHORT[o]}, TICK {shot["tick"]}'))
                found.append(g['most'])
            for a, b in zip(cells, cells[1:]):
                assert int(differ(a, b).sum()) > 0, (key, o, 'two ticks of the motion are equal')
            base_tick = ticks[0]
            assert all(b - a == int(numbers['quarter']) for a, b in zip(ticks, ticks[1:])), (ticks, numbers['quarter'])
            rows.append(row(f'THE MOTION, {RANK_WORDS[key][0]}, {OFFERS[o]}: ticks {", ".join(str(t) for t in ticks)} of the ride ({numbers["quarter"]} ticks apart, a quarter of a breath; the knight rides on, so the floor and the bodies change with the smoke). '
                            f'MEASURED: each still differs from the one before; greatest share of the bare floor taken {max(found):.3f} at most (cap {CAP}), no pixel over it.', cells, gap=16, size=22))
    rows.append(row(words['motion'].format(**numbers), size=24))
    rows.append(row(words['faults'].format(**numbers), size=26))
    names = write_sheet(_paste(rows), os.path.join(HERE, 'proof'), 'Dusk Knight - The Censer cure by form and motion as built beside each offer the gaps drawn the eight not all one and the evolved smoke with a second row or a longer tail wide 100 and 200 percent nothing built')
    for n in names:
        print(n, os.path.getsize(os.path.join(HERE, 'proof', n)))
    print(json.dumps({f'{k[0]} {k[1]} {k[2]}': v for k, v in all_sizes.items()}))


def _paste(rows):
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    return sheet


if __name__ == '__main__':
    main()
