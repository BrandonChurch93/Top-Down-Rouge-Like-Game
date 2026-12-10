"""The thirtieth sheet: THE RING'S WALL OF LAND 1 AS BUILT, BEHIND THE SEAM (the lead's word of Dec 5, 2026, 4:59 AM
MT: "B's BANNERS, AND THE PICKET UNEVEN IN HEIGHT ALONE, NO LEAN ... Then THE CUT AND THE BUILD behind the seam as
ordered, red first, the rise and the break, the iPad and the sideways phone; one still pair of C beside the picked
picket at 200 percent in the build's sheet").
  python3 assets-src/walls-la1/proof28.py <main's full sha> "<what is seen>" "<a fresh eye would fault>"
Reads the stills of tests/world/floors/dev/ring-still.mjs --built (out/work/floors/ring-built/, every FACTS-*.json:
the build's own painter, src/world/floors/ring-wall.ts, laid by the dev page behind the seam) and, for the pair, the
twenty-eighth sheet's stills of C (out/work/floors/ring-looks/). This script changes no pixel of a still but the 200
percent panels' doubling (nearest pixel) and the JPEG's own loss (quality 92).
IT PROVES BEFORE IT WRITES, for each window and each subject (a boss's ring; a Runner's ring):
  - every still with a wall differs from the still without one, and the stills set side by side differ two by two
    (standing, each share of the rise, each share of the break; the gate barred and unbarred; the build and C);
  - THE WALL IS READ BACK FROM THE DRAWN PICTURE (the px that differ from the still without it): no px of it lies
    inside the ring's solid edge, standing, rising and broken;
  - THE RISE IS READ BACK: the wall's px grow from share to share and to the standing wall, and at the first share
    shown more of them lie over the ring's middle than under it (the far side stands first);
  - THE BREAK IS READ BACK: the wall's px shrink from share to share;
  - THE TIPS ARE READ BACK (the highest px of the wall in each column of the upper arc, clear of the banners and of
    a gate): how far they stand from the ring's middle is spread, in px; and where the twenty-eighth sheet's stills
    of the same ride stand (the wide window, the upright phone), the build's tips are spread wider than its NEAT
    picket's, read in the same columns.
NOT measured on a still (a test holds them, tests/world/floors/ring-wall.test.ts): that no stake is scaled or turned,
that the sink is a whole number of device px, which picture stands where.
It writes proof/thirtieth-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
import proof25 as p25  # noqa: E402
import proof26 as p26  # noqa: E402
from proof import OUT  # noqa: E402

STILLS = os.path.join(ROOT, 'out/work/floors/ring-built')
LOOKS = os.path.join(ROOT, 'out/work/floors/ring-looks')
MODEL = 'gpt_image_2_6_sunburst'
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
DIFFER, EDGE_PX, ZOOM = p25.DIFFER, p25.EDGE_PX, p25.ZOOM
WINDOWS = (('wide', 'THE WIDE WINDOW 1920x1080'), ('ipad', 'THE iPAD 2048x1536'), ('phoneSideways', 'THE SIDEWAYS PHONE 2556x1179'), ('phoneUpright', 'THE UPRIGHT PHONE 1179x2556'))
# The script's own: the share of the ring's radius to each side of its highest point the tips are read in (as the
# twenty-eighth sheet's), and how far past the half of a gate's clear way and to each side of a banner's place the
# columns are left out of the tips, in L.
ARC, PAST_L = 0.45, 0.9
# The panels, in L about their subject: (to the left, to the right, up, down).
PANELS = {'ring': (7.6, 7.6, 7.7, 7.2), 'top': (7.4, 7.4, 1.6, 1.5), 'top200': (4.4, 4.4, 1.3, 0.7), 'low': (7.4, 7.4, 1.0, 1.6), 'gate': (4.6, 4.6, 2.3, 2.0), 'gate200': (3.6, 3.6, 1.9, 1.2)}
PHONE = {'ring': (6.2, 6.2, 7.7, 7.2), 'top': (6.2, 6.2, 1.6, 1.5), 'top200': (3.0, 3.0, 1.3, 0.7), 'low': (6.2, 6.2, 1.0, 1.6), 'gate': (6.2, 6.2, 2.3, 2.0), 'gate200': (3.0, 3.0, 1.9, 1.2)}


def reach(win, name):
    return (PHONE if win == 'phoneUpright' else PANELS)[name]


def key(f):
    b = f.get('built')
    return f"{f['state']}-{b['t']}" if b and b['t'] is not None else f['state']


class Ride(p25.Ride):
    """The stills of one window and subject, by what they show."""
    def __init__(self, facts, win, subject):
        rows = [f for f in facts if f['window'] == win and f['subject'] == subject]
        assert rows, (win, subject)
        self.rows = {key(f): f for f in rows}
        f = rows[0]
        self.f, self.win, self.subject, self.floor = f, win, subject, f['floor']
        self.k = f['width'] / f['view']['w']
        # One tick and one view; where the page lays the Runner at a gate, the bodies alone differ.
        for g in rows: assert g['view'] == f['view'] and g['tick'] == f['tick'] and g['counts']['shake'] == {'x': 0, 'y': 0, 'roll': 0}, 'one view, one tick, no shake'
        self.ring = f['fight']['ring']
        self.pics = {}
        self.rise = sorted((k for k in self.rows if k.startswith('rise-')), key=lambda s: float(s[5:]))
        self.fall = sorted((k for k in self.rows if k.startswith('fall-')), key=lambda s: float(s[5:]))
        self.whole = 'standing' if subject == 'boss' else 'barred'


def measure(r):
    n = {'px_per_L': round(r.k, 3), 'level': r.f['level'], 'card': r.f['fight']['card'], 'tick': r.f['tick'], 'clock_s': r.f['clockS'], 'ring': r.ring, 'floor': r.floor, 'stills_tree': r.tree}
    cx, cy = r.px(r.ring['x'], r.ring['y'])
    h, w = r.pic('bare').shape[:2]
    ys, xs = np.mgrid[0:h, 0:w]
    dist = np.hypot(xs + 0.5 - cx, ys + 0.5 - cy)
    order = [r.whole] + r.rise + r.fall + ([] if r.subject == 'boss' else ['open-top', 'open-bottom'])
    walls = {}
    for state in order:
        # A still where the page laid the Runner elsewhere is read against no still without a wall: its wall is not read back.
        if state.startswith('open-'):
            # The upper gate must differ; the lower one lies under the window in these rides, and 0 says so.
            d = int((np.abs(r.pic(state).astype(np.int16) - r.pic(r.whole).astype(np.int16)).max(axis=2) > 0).sum())
            assert d > 0 or state == 'open-bottom', (r.win, r.subject, state, 'equals the gate barred pixel for pixel')
            n[state] = {'px_that_differ_from_the_gate_barred': d, 'wall_pictures_laid': r.rows[state]['counts']['wallPictures'], 'gates_the_page_handed_on': r.rows[state]['counts']['gates']}
            continue
        wall, d = r.added(state, 'bare')
        walls[state] = wall
        inside = int((wall & (dist < r.ring['r'] * r.k - EDGE_PX)).sum())
        n[state] = {'px_that_differ_from_no_wall': d, 'wall_px': int(wall.sum()), 'wall_px_over_the_middle': int(wall[:int(cy)].sum()), 'wall_px_under_the_middle': int(wall[int(cy):].sum()),
                    'wall_px_inside_the_solid_edge': inside, 'wall_pictures_laid': r.rows[state]['counts']['wallPictures']}
        assert inside == 0, (r.win, r.subject, state, n[state])
    # Side by side, two by two.
    for a, b in zip(order, order[1:]):
        if a in walls and b in walls: n[f'px_that_differ_{a}_from_{b}'] = r.added(a, b)[1]
    if r.subject == 'runner': n['px_that_differ_open-top_from_open-bottom'] = r.added('open-top', 'open-bottom')[1]
    # The rise: more px from share to share, the far side first.
    grow = [n[s]['wall_px'] for s in r.rise] + [n[r.whole]['wall_px']]
    assert all(a < b for a, b in zip(grow, grow[1:])), (r.win, r.subject, 'the rise', grow)
    first = n[r.rise[0]]
    if first['wall_px_under_the_middle'] + first['wall_px_over_the_middle'] > 0 and cy < h:
        assert first['wall_px_over_the_middle'] > first['wall_px_under_the_middle'], (r.win, r.subject, first)
    # The break: fewer px from share to share.
    shrink = [n[r.whole]['wall_px']] + [n[s]['wall_px'] for s in r.fall]
    assert all(a > b for a, b in zip(shrink, shrink[1:])), (r.win, r.subject, 'the break', shrink)
    n['the_rise_wall_px'] = dict(zip(r.rise + [r.whole], grow))
    n['the_break_wall_px'] = dict(zip([r.whole] + r.fall, shrink))
    # The tips of the upper arc, clear of the banners and of a gate.
    n['tips'] = tips(r, walls[r.whole])
    return n


def tip_columns(r):
    cx, _ = r.px(r.ring['x'], r.ring['y'])
    w = r.f['width']
    c0, c1 = max(0, int(round(cx - ARC * r.ring['r'] * r.k))), min(w, int(round(cx + ARC * r.ring['r'] * r.k)))
    # Where a banner hangs on the upper arc: the look's own places (turns from the ring's highest point).
    banner = [r.ring['r'] * abs(np.sin(2 * np.pi * (t - 0.75))) for t in BANNER_AT if np.sin(2 * np.pi * t) < 0]
    cols = []
    for c in range(c0, c1):
        off = abs(c + 0.5 - cx) / r.k
        if r.subject == 'runner' and off < CLEAR_L / 2 + PAST_L: continue
        if any(abs(off - b) < PAST_L for b in banner): continue
        cols.append(c)
    return cols


def tips(r, wall, cols=None):
    cx, cy = r.px(r.ring['x'], r.ring['y'])
    far = []
    for c in (tip_columns(r) if cols is None else cols):
        rows = np.flatnonzero(wall[:max(0, int(cy)), c])
        if rows.size: far.append(float(np.hypot(c + 0.5 - cx, rows[0] + 0.5 - cy)))
    assert far, (r.win, r.subject, 'no tip was read')
    far = np.array(far)
    return {'columns_read': int(far.size), 'spread_px': round(float(far.std()), 2), 'spread_L': round(float(far.std()) / r.k, 4), 'from_the_nearest_to_the_farthest_px': round(float(far.max() - far.min()), 1)}


def main():
    main_sha, seen, fault = sys.argv[1], sys.argv[2], sys.argv[3]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', main_sha, 'HEAD').returncode == 0, 'the tree does not hold the main named'
    newer = sys.argv[4] if len(sys.argv) > 4 else None
    if newer: assert p25.git('merge-base', '--is-ancestor', newer, 'HEAD').returncode == 0, 'the tree does not hold the newer main named'
    short = main_sha[:8]
    global BANNER_AT, CLEAR_L
    made = json.load(open(os.path.join(HERE, 'make.json')))['ring']
    CLEAR_L = made['clearL']
    look_ts = open(os.path.join(ROOT, 'src/world/floors/look.ts')).read()
    look = look_ts[look_ts.index('export const RING_WALL = {'):]
    line = look[look.index('  bannerAt: [') + len('  bannerAt: '):].split('\n')[0].rstrip(',')
    assert set(line) <= set('0123456789.+-[], '), line
    BANNER_AT = eval(line)
    files = sorted(f for f in os.listdir(STILLS) if f.startswith('FACTS') and f.endswith('.json'))
    assert files, 'no stills'
    sets = [json.load(open(os.path.join(STILLS, f))) for f in files]
    any_f = sets[0]
    rides, trees = {}, set()
    for F in sets:
        assert F['browser'] == any_f['browser'] and F['seed'] == any_f['seed'] and F['alpha'] == 1 and F['shares'] == any_f['shares'] and F['drawing'] == any_f['drawing']
        # The stills' tree holds the main named; between it and this tree no file of the floors' painters, of the dev page or of the three parts differs.
        assert p25.git('merge-base', '--is-ancestor', main_sha, F['tree']).returncode == 0, (F['made'], 'the stills\' tree does not hold the main named')
        if newer: assert p25.git('merge-base', '--is-ancestor', newer, F['tree']).returncode != 0, (F['made'], 'the stills\' tree holds the newer main')
        moved = p25.git('diff', '--name-only', F['tree'], here, '--', 'src/world/floors', 'tests/world/floors/dev', 'assets-src/walls-la1/part.json', 'assets-src/floor-la1', 'assets-src/props-la1').stdout.split()
        assert not moved, (F['made'], moved)
        trees.add(F['tree'])
        for win, subject in sorted({(f['window'], f['subject']) for f in F['facts']}):
            assert (win, subject) not in rides, (win, subject, 'twice')
            r = Ride(F['facts'], win, subject)
            r.tree = F['tree']
            rides[(win, subject)] = r
    wins = [w for w in WINDOWS if (w[0], 'boss') in rides and (w[0], 'runner') in rides]
    assert wins and wins[0][0] == 'wide'
    trees = sorted(trees)
    made = json.load(open(os.path.join(HERE, 'make.json')))['ring']
    part = [f for f in json.load(open(os.path.join(HERE, 'part.json')))['frames'] if f['name'].startswith('ring_')]
    game = {'pictures': len(part), 'bytes_of_the_png_files': sum(os.path.getsize(os.path.join(HERE, f['file'])) for f in part), 'bytes_of_picture_memory': made['memory_B'],
            'stakes': sum(f['name'].startswith('ring_stake_') for f in part), 'banners': sum(f['name'].startswith('ring_blue_') for f in part), 'gate': sum(f['name'].startswith('ring_gate_') for f in part), 'broken': sum(f['name'].startswith('ring_broken_') for f in part)}
    said_look = {k: look[look.index(f'  {k}: '):].split('\n')[0].strip().rstrip(',') for k in ('sinkL', 'rise', 'fall')}
    numbers = {'made': 'python3 assets-src/walls-la1/proof28.py', 'tree': here, 'main': main_sha, 'the_newer_main_this_tree_holds_and_the_stills_do_not': newer, 'stills_trees': trees, 'browser': any_f['browser'], 'drawing': any_f['drawing'], 'stills_made': [F['made'] for F in sets], 'alpha': any_f['alpha'], 'seed': any_f['seed'],
               'shares': any_f['shares'], 'in_the_part': game, 'the_look_as_look_ts_holds_it': said_look, 'differ_over': DIFFER, 'edge_px': EDGE_PX, 'windows': {}, 'pages': [], 'seen': seen, 'fault': fault}
    for (win, subject), r in rides.items(): numbers['windows'].setdefault(win, {})[subject] = measure(r)
    # The pair: C of the twenty-eighth sheet beside the build, the same ride, tick and view.
    pair = {}
    for win in ('wide', 'phoneUpright'):
        if (win, 'boss') not in rides: continue
        fb = json.load(open(os.path.join(LOOKS, 'FACTS-boss.json')))
        c = p26.Ride(fb['facts'], win, 'boss')
        r = rides[(win, 'boss')]
        assert c.f['view'] == r.f['view'] and c.f['tick'] == r.f['tick'], (win, 'C and the build are not one view and one tick')
        d = np.abs(c.pic('blue-uneven').astype(np.int16) - r.pic('standing').astype(np.int16)).max(axis=2)
        assert (d > 0).any(), f'{win}: C equals the build pixel for pixel'
        same_bare = int((np.abs(c.pic('bare').astype(np.int16) - r.pic('bare').astype(np.int16)).max(axis=2) > 0).sum())
        numbers['windows'][win]['boss']['px_that_differ_C_from_the_build'] = int((d > 0).sum())
        numbers['windows'][win]['boss']['px_that_differ_between_the_two_stills_without_a_wall'] = same_bare
        # The tips: the build's against the twenty-eighth sheet's neat picket and its uneven one (both without a banner), the same columns.
        cols = tip_columns(r)
        mine = tips(r, r.added('standing', 'bare')[0], cols)
        neat = tips(c, c.added('none-neat', 'bare')[0], cols)
        lean = tips(c, c.added('none-uneven', 'bare')[0], cols)
        numbers['windows'][win]['boss']['tips_against_the_twenty_eighth_sheet'] = {'the_build': mine, 'its_neat_picket': neat, 'its_uneven_picket_with_a_lean': lean}
        assert mine['spread_px'] > neat['spread_px'], (win, mine, neat)
        pair[win] = c

    def said(win, subject):
        n = numbers['windows'][win][subject]
        w = n[rides[(win, subject)].whole]
        tips = n.get('tips')
        line = (f"{n['px_per_L']} px a L; the wall standing differs from no wall in {w['px_that_differ_from_no_wall']} px, {w['wall_pictures_laid']} pictures laid, px of the wall inside the solid edge: 0 in each of the {len(n['the_rise_wall_px']) + len(n['the_break_wall_px']) - 1} stills read; "
                f"THE RISE, the wall's px at the shares {', '.join(k[5:] if k.startswith('rise-') else 'whole' for k in n['the_rise_wall_px'])}: {', '.join(str(v) for v in n['the_rise_wall_px'].values())} (at the first, {n[rides[(win, subject)].rise[0]]['wall_px_over_the_middle']} over the ring's middle and {n[rides[(win, subject)].rise[0]]['wall_px_under_the_middle']} under it); "
                f"THE BREAK, at whole and the shares {', '.join(k[5:] for k in list(n['the_break_wall_px'])[1:])}: {', '.join(str(v) for v in n['the_break_wall_px'].values())}")
        if tips: line += f"; the tips of the upper arc, {tips['columns_read']} columns clear of the banners{' and the gate' if subject == 'runner' else ''}: spread {tips['spread_px']} px = {tips['spread_L']} L, the nearest to the farthest {tips['from_the_nearest_to_the_farthest_px']} px"
        if subject == 'runner': line += f"; the gate unbarred at the top differs from the gate barred in {n['open-top']['px_that_differ_from_the_gate_barred']} px, at the bottom in {n['open-bottom']['px_that_differ_from_the_gate_barred']} px (0: the lower gate lies under the window in this ride) (the page handed the painter: {n['open-top']['gates_the_page_handed_on']}, {n['open-bottom']['gates_the_page_handed_on']})"
        if 'px_that_differ_C_from_the_build' in n:
            t28 = n['tips_against_the_twenty_eighth_sheet']
            line += (f"; C of the twenty-eighth sheet differs from the build in {n['px_that_differ_C_from_the_build']} px (their two stills without a wall differ in {n['px_that_differ_between_the_two_stills_without_a_wall']} px); "
                     f"the tips in the same {t28['the_build']['columns_read']} columns: the build's spread {t28['the_build']['spread_px']} px, the twenty-eighth sheet's neat picket's {t28['its_neat_picket']['spread_px']} px, its uneven picket's with a lean {t28['its_uneven_picket_with_a_lean']['spread_px']} px")
        return line

    nw = numbers['windows']
    legend = [
        ('STATUS', STATUS),
        ('WHAT THIS IS', "THE RING'S WALL OF LAND 1 AS THE BUILD'S OWN PAINTER LAYS IT (src/world/floors/ring-wall.ts; the look's values in src/world/floors/look.ts, RING_WALL), by the lead's word of Dec 5, 2026, 4:59 AM MT on the twenty-eighth sheet: B's banners, four of them, every stake upright, the picket uneven in height alone. "
         "BEHIND THE SEAM: the game does not draw it yet. The scene lists no item of the wall (its round T48: a kind of its own for the wall, the gates on it), so the dev page hands the painter A COPY OF THE ARENA'S ITEM under the wall's kind with the gates of the state shown: a stand-in, said here. "
         "THE RISE AND THE BREAK are the painter's own, by the item's share; in these stills THE PAGE LAID EACH SHARE into its copy (a stand-in: one tick, one view, the share alone differs), and the band under the wall does not fade in the break's stills because the fight shown is not dead. The picture of each still is the painter's alone."),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"TAKES, generated, model {MODEL}, each 1 made, 1 kept as a WORKING picture, 0 approved, the tool's files untouched in assets-src/walls-la1/original/: take 7 ring_stakes_t1.png (the twelve stakes, the three pictures of a broken stake), take 8 ring_gate_t1.png (the gate barred, its two posts unbarred), take 10 ring_banners_t1.png (six torn blue banners: FOUR cut, the ring, the chevron, the diamond, the tower; the upright bar's and the pale cross left out). "
         f"The walls' takes stand at 11 made, 11 kept as working pictures, 0 approved (take 11 is the fallen chunk, on the sheet after this one). BY SCRIPT (assets-src/walls-la1/ring.py through make.py; no pixel painted): the pieces cut out, the tool's haze cleaned, scaled to the walls' px a L, written into the walls' part of land 1's pack: {game['pictures']} pictures ({game['stakes']} stakes, {game['banners']} banners, {game['gate']} of the gate, {game['broken']} of a broken stake), {game['bytes_of_the_png_files']} bytes as PNG files, {game['bytes_of_picture_memory']} bytes of picture memory by their own px. "
         f"BY CODE (the painter): where each piece stands; THE UNEVEN PICKET, a whole-pixel sink of each foot down the screen by the hash of its place, no stake scaled or turned ({said_look['sinkL']}); THE RISE ({said_look['rise']}: each stake grows from its foot, the highest point of the ring first); THE BREAK ({said_look['fall']}: each stake gives way to a picture of a broken stake at its foot, which fades). "
         "THE RUNNER is a stand-in, the cut of the approved sheet EN5 at the plan's drawn length of a Boss, and where a still shows him at a gate the page laid him there; the land's pack holds no picture of him. Everything else in the stills is the game's own as the tree packs it."),
        ('THE RIDES', f"THE STILLS WERE MADE ON THE TREE{'S' if len(trees) > 1 else ''} {', '.join(trees)}, which hold{'' if len(trees) > 1 else 's'} main {main_sha} (T45 landed)" + (f" and NOT main {newer} (T46 landed, Dec 5, 5:59 AM MT), which this script's tree {here} holds by a merge; no file of the floors' painters, of the dev page or of the floors' three parts differs between the two trees" if newer else f"; this script ran on the tree {here}") + ". tests/world/floors/dev/ring-still.mjs --built: the build's own scene on a dev page, each picture drawn at the whole tick (alpha {any_f['alpha']}) after the scene was ticked with it, not by window.game.draw(). "
         f"THE STILLS RIDE NO COMMITTED REPLAY: each is the page's own ride of the real rules, seed {any_f['seed']}, the cap row `computer`, the knight kept alive by the rules' own test switch (RunStart.keptAlive). LA1.3, the Siege-Breaker Ogre's ring on the darkest place of the twenty-seventh sheet; LA1.6, the Fox Plunder-Rider's ring on the palest, the knight under its upper gate. "
         f"The browser {any_f['browser']}, its drawing {any_f['drawing']}. The bodies are those of main {short}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', f"A px is the wall's where it differs from the same still without a wall by more than {DIFFER} of 255 in a channel. The stills set side by side differ two by two, and none equals the still without a wall. " + ' '.join(f"{name}, A BOSS'S RING: {said(win, 'boss')}. {name}, A RUNNER'S RING: {said(win, 'runner')}." for win, name in wins) +
         " These figures are this script's own (STATED until a test holds them). HELD BY A TEST and not read from a still (tests/world/floors/ring-wall.test.ts): no stake scaled or turned; the sink a whole number of device px; no laid picture's box inside the solid edge; the gates read off the item's list; the rise never sinks back; nothing laid at the break's end."),
        ('THE MARGINS', "100 percent panels are the still, not scaled; 200 percent panels are doubled, nearest px. No tick is drawn in a margin of this sheet."),
        ('WHAT IS SEEN', seen),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    short_legend = lambda what: [('STATUS', STATUS), ('THIS PAGE', what + f" The legend, the proof and the faults stand on page 1. THE BUILD'S OWN PAINTER behind the seam: the dev page hands it a copy of the arena's item and lays the share of the rise or of the break where a panel names one (stand-ins). Takes 7, 8 and 10 of the walls (model {MODEL}; each 1 made, 1 kept WORKING, 0 approved); the rest by script and by code. The stills' tree{'s' if len(trees) > 1 else ''} {', '.join(trees)}, which hold{'' if len(trees) > 1 else 's'} main {main_sha}. "
                                  "100 percent panels are the still, not scaled; 200 percent panels are doubled, nearest px.")]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. The wall is built behind the seam: the game draws it once the scene lists its item."

    top = lambda r: (r.ring['x'], r.ring['y'] - r.ring['r'])
    low = lambda r: (r.ring['x'], r.ring['y'] + r.ring['r'])
    mid = lambda r: (r.ring['x'], r.ring['y'])

    def panel(win, subject, state, at, name, zoom=1):
        r = rides[(win, subject)]
        return r.cut(state, r.box(at(r), reach(win, name)), zoom)

    def shares(win, subject, kind, at, name):
        r = rides[(win, subject)]
        keys = (r.rise + [r.whole]) if kind == 'rise' else ([r.whole] + r.fall)
        word = lambda k: 'the wall whole' if k == r.whole else f"the share {k[5:]} of the {'rise' if kind == 'rise' else 'break'}, laid by the page"
        return [[(word(k), panel(win, subject, k, at, name), [])] for k in keys]

    base = f"Dusk Knight - Working - The ring's wall of land 1 as built behind the seam, its rise and its break, the stills' tree holds main {short} - thirtieth sheet"
    title = "Dusk Knight: land 1, THIRTIETH SHEET: THE RING'S WALL AS BUILT BEHIND THE SEAM: four blue banners, every stake upright, the picket uneven by a sink of the foot; its rise and its break; the stills' tree holds main " + short
    pages = []
    r = rides[('wide', 'boss')]
    first = [
        (f"A BOSS'S RING (LA1.3) WHOLE, 100 percent, {nw['wide']['boss']['px_per_L']} px a L", [[('the wall standing, the build\'s painter', panel('wide', 'boss', 'standing', mid, 'ring'), [])]]),
        ('ITS HIGHEST AT 200 PERCENT: THE BUILD OVER C, the same ride, tick and view', [
            [('THE BUILD: upright stakes, a sink of the foot, four banners', panel('wide', 'boss', 'standing', top, 'top200', ZOOM), [])],
            [('C, the twenty-eighth sheet\'s: the uneven picket with a lean, five banners (tests/world/floors/dev/ring-look.ts; not built)', pair['wide'].cut('blue-uneven', r.box(top(r), reach('wide', 'top200')), ZOOM), [])]]),
    ]
    pages.append(("THE WIDE WINDOW, A BOSS'S RING STANDING, AND THE BUILD BESIDE C", legend, first))
    pages.append(("THE WIDE WINDOW, THE RISE", short_legend("The wide window 1920x1080, a boss's ring (LA1.3, the Siege-Breaker Ogre): THE RISE, the ring's highest and its lowest at each share shown."), [
        ('THE RISE, THE RING\'S HIGHEST, 100 percent', shares('wide', 'boss', 'rise', top, 'top')),
        ('THE RISE, THE RING\'S LOWEST, 100 percent', shares('wide', 'boss', 'rise', low, 'low'))]))
    pages.append(("THE WIDE WINDOW, THE BREAK", short_legend("The wide window 1920x1080, a boss's ring (LA1.3, the Siege-Breaker Ogre): THE BREAK, the ring's highest and its lowest at each share shown. The band under the wall does not fade here: the fight shown is not dead, the page laid the break into its copy of the item."), [
        ('THE BREAK, THE RING\'S HIGHEST, 100 percent', shares('wide', 'boss', 'fall', top, 'top')),
        ('THE BREAK, THE RING\'S LOWEST, 100 percent', shares('wide', 'boss', 'fall', low, 'low'))]))
    gates = lambda win: [
        (f"A RUNNER'S UPPER GATE, 100 percent, {nw[win]['runner']['px_per_L']} px a L", [[('barred, the Runner before it (laid there by the page)', panel(win, 'runner', 'barred', top, 'gate'), [])], [('unbarred (the gates handed on: the top open), the Runner in it (laid there by the page)', panel(win, 'runner', 'open-top', top, 'gate'), [])]]),
        ('THE SAME AT 200 PERCENT', [[('barred', panel(win, 'runner', 'barred', top, 'gate200', ZOOM), [])], [('unbarred', panel(win, 'runner', 'open-top', top, 'gate200', ZOOM), [])]])]
    pages.append(("THE WIDE WINDOW, A RUNNER'S GATE", short_legend("The wide window 1920x1080, a Runner's ring (LA1.6, the Fox Plunder-Rider): its upper gate barred and unbarred, read off the list of gates the page hands the painter. The lower gate lies under the window in this ride."), gates('wide')))
    for win, name in wins[1:]:
        rb = rides[(win, 'boss')]
        blocks = [(f"A BOSS'S RING, its highest, 100 percent, {nw[win]['boss']['px_per_L']} px a L", [[('the wall standing', panel(win, 'boss', 'standing', top, 'top'), [])], [(f"the share {rb.rise[1][5:]} of the rise, laid by the page", panel(win, 'boss', rb.rise[1], top, 'top'), [])], [(f"the share {rb.fall[1][5:]} of the break, laid by the page", panel(win, 'boss', rb.fall[1], top, 'top'), [])]]),
                  ('ITS HIGHEST AT 200 PERCENT', [[('the wall standing', panel(win, 'boss', 'standing', top, 'top200', ZOOM), [])]] + ([[('C, the twenty-eighth sheet\'s (not built), the same ride, tick and view', pair[win].cut('blue-uneven', rb.box(top(rb), reach(win, 'top200')), ZOOM), [])]] if win in pair else [])),
                  ('ITS LOWEST, 100 percent', [[('the wall standing', panel(win, 'boss', 'standing', low, 'low'), [])]])] + gates(win)
        pages.append((f"{name}", short_legend(f"{name}: a boss's ring (LA1.3) standing, rising and broken, and a Runner's upper gate (LA1.6) barred and unbarred."), blocks))
    for old in os.listdir(OUT):
        if 'thirtieth sheet' in old: os.remove(os.path.join(OUT, old))
    from PIL import ImageDraw
    ruler = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for what, leg, blocks in pages:
        # No heading runs past its page (the page is as wide as its widest row).
        wide = max(sum(p.width for _, p, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)
        for heading, _ in blocks: assert ruler.textlength(heading, font=p25.font(23, True)) <= wide, (what, heading, wide)
    for i, (what, leg, blocks) in enumerate(pages):
        p25.page(f"{title}; page {i + 1} of {len(pages)}: {what}", under, leg, blocks, f"{base}, page {i + 1} of {len(pages)}", numbers, 0)
    with open(os.path.join(OUT, 'thirtieth-sheet.json'), 'w') as out:
        json.dump(numbers, out, indent=2); out.write('\n')
    for win, _ in wins:
        for subject in ('boss', 'runner'): print(win, subject, said(win, subject))


if __name__ == '__main__':
    main()
