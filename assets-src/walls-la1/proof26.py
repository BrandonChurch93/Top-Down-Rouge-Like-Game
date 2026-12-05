"""The twenty-eighth sheet: THE RING'S WALL OF LAND 1, THREE LOOKS SIDE BY SIDE (the lead's rulings of Dec 5, 2026,
4:39 AM MT on the twenty-seventh sheet: "(3) ONE take more for bluer, larger banners before the cut: YES; the plan's
words are 'torn blue banners' (ENEMIES-bosses.md l.83) and at 100 percent the ones shown read grey" and "THE NEAT
PICKET LOOK: with the banners' take, one pass of the script alone, no take: uneven heights and a lean of a few degrees
picked by the same hash of the place; show it beside this one and I pick").
  python3 assets-src/walls-la1/proof26.py <main's full sha> "<what is seen>" "<a fresh eye would fault>"
Reads the stills of tests/world/floors/dev/ring-still.mjs --looks (out/work/floors/ring-looks/, FACTS-boss.json,
FACTS-runner.json) and the working cut of ring.py (out/work/floors/ring-src/). This script changes no pixel of a still
but the 200 percent panels' doubling (nearest pixel) and the JPEG's own loss (quality 92).
THE THREE LOOKS, one tick and one view each, the wall alone differs:
  A  the twenty-seventh sheet's: take 7's four banners, the neat picket;
  B  take 10's banners, the neat picket;
  C  take 10's banners, the uneven picket.
IT PROVES BEFORE IT WRITES, for each window and each subject (a boss's ring; a Runner's ring, its upper gate barred):
  - A, B and C are not equal pixel for pixel, two by two, and none equals the still without a wall;
  - THE WALL IS READ BACK FROM THE DRAWN PICTURE (the px that differ from the still without it): no px of A, B or C
    lies inside the ring's solid edge;
  - THE BANNERS ARE READ BACK FROM THE DRAWN PICTURE (the px that differ from the same picket without a banner):
    each banner that lies whole in the window is as wide as its spar is cut (ring.py: BANNER_L, BLUE_L, in that
    view's px), and take 10's cloth is bluer than take 7's (how far blue stands over the larger of red and green,
    the mean over the banners' px);
  - THE PICKET'S TIPS ARE READ BACK FROM THE DRAWN PICTURE (the highest px of the wall in each column of the ring's
    upper arc, without a banner): how far they stand from the ring's middle is spread wider in the uneven picket
    than in the neat one.
The lean itself is not measured on the still: it is the page's value (ring-look.ts, RING_WALL.uneven).
It writes proof/twenty-eighth-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
import proof25 as p25  # noqa: E402
from proof import OUT  # noqa: E402

RED, DIM = p7.RED, p7.DIM
STILLS = os.path.join(ROOT, 'out/work/floors/ring-looks')
CUT = os.path.join(ROOT, 'out/work/floors/ring-src/ring-la1')
MODEL = 'gpt_image_2_6_sunburst'
DIFFER, EDGE_PX, ZOOM = p25.DIFFER, p25.EDGE_PX, p25.ZOOM
LOOKS = (('grey-neat', 'A, THE TWENTY-SEVENTH SHEET\'S: take 7\'s banners, the neat picket'), ('blue-neat', 'B: take 10\'s banners, the neat picket'), ('blue-uneven', 'C: take 10\'s banners, the uneven picket'))
BARE = {'grey-neat': 'none-neat', 'blue-neat': 'none-neat', 'blue-uneven': 'none-uneven'}
# The script's own: how far two px of a banner may lie apart and be one banner, px; the least px a banner holds;
# how far a banner's read width may stand from its cut width, px; the share of the ring's radius to each side of
# its highest point the tips are read in.
JOIN_PX, LEAST_PX, WIDTH_PX, ARC = 5, 400, 3, 0.45
# The panels, in L about their subject: (to the left, to the right, up, down).
PANELS = {
    'wide': {'ring': (7.6, 7.6, 7.7, 7.0), 'top': (8.2, 8.2, 1.6, 1.9), 'top200': (5.0, 5.0, 1.3, 0.9), 'low200': (5.0, 5.0, 0.5, 1.2), 'gate100': (4.6, 4.6, 2.3, 2.4), 'gate200': (4.4, 4.4, 1.9, 1.5)},
    'phoneUpright': {'top': (6.2, 6.2, 1.6, 2.2), 'top200': (3.0, 3.0, 1.3, 0.9), 'low200': (3.0, 3.0, 0.5, 1.2), 'gate100': (6.2, 6.2, 2.2, 2.3), 'gate200': (3.0, 3.0, 1.9, 1.4)},
}


class Ride(p25.Ride):
    """The stills of one window and subject, by their look."""
    def __init__(self, facts, win, subject):
        rows = [f for f in facts if f['window'] == win and f['subject'] == subject]
        assert rows, (win, subject)
        self.rows = {f['look']: f for f in rows}
        f = rows[0]
        self.f, self.win, self.subject, self.floor = f, win, subject, f['floor']
        self.k = f['width'] / f['view']['w']
        for g in rows:
            assert g['view'] == f['view'] and g['tick'] == f['tick'] and g['counts']['shake'] == {'x': 0, 'y': 0, 'roll': 0}, 'one view, one tick, no shake'
        self.ring = f['fight']['ring']
        self.pics = {}


def blue_over(rgb):
    c = rgb.astype(np.int16)
    return c[..., 2] - np.maximum(c[..., 0], c[..., 1])


def measure(r, cut):
    n = {'px_per_L': round(r.k, 3), 'level': r.f['level'], 'card': r.f['fight']['card'], 'tick': r.f['tick'], 'clock_s': r.f['clockS'], 'ring': r.ring, 'floor': r.floor}
    names = [l for l, _ in LOOKS]
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            _, d = r.added(a, b)
            n[f'px_that_differ_{a}_from_{b}'] = d
    cx, cy = r.px(r.ring['x'], r.ring['y'])
    h, w = r.pic('bare').shape[:2]
    ys, xs = np.mgrid[0:h, 0:w]
    dist = np.hypot(xs + 0.5 - cx, ys + 0.5 - cy)
    for look in names + ['none-neat', 'none-uneven']:
        wall, d = r.added(look, 'bare')
        inside = int((wall & (dist < r.ring['r'] * r.k - EDGE_PX)).sum())
        n[look] = {'px_that_differ_from_no_wall': d, 'wall_px': int(wall.sum()), 'wall_px_inside_the_solid_edge': inside, 'wall_pictures_laid': r.rows[look]['counts']['wallPictures']}
        assert inside == 0, (r.win, r.subject, look, n[look])
    # The banners, read back: what differs from the same picket without a banner.
    for look, span in (('grey-neat', cut['bannerL']), ('blue-neat', cut['blue']['spanL']), ('blue-uneven', cut['blue']['spanL'])):
        mask, _ = r.added(look, BARE[look])
        lab, count = ndimage.label(ndimage.binary_dilation(mask, iterations=JOIN_PX))
        widths, px, whole = [], np.zeros_like(mask), 0
        for i, sl in enumerate(ndimage.find_objects(lab)):
            part = (lab[sl] == i + 1) & mask[sl]
            if part.sum() < LEAST_PX: continue
            whole += 1
            bx = np.flatnonzero(part.any(axis=0)); by = np.flatnonzero(part.any(axis=1))
            x0, x1, y0, y1 = sl[1].start + bx[0], sl[1].start + bx[-1], sl[0].start + by[0], sl[0].start + by[-1]
            px[sl] |= part
            if x0 <= 1 or y0 <= 1 or x1 >= w - 2 or y1 >= h - 2: continue
            widths.append(int(x1 - x0 + 1))
        assert widths, (r.win, r.subject, look, 'no banner lies whole in the window')
        want = span * r.k
        n[look]['banners_in_the_window'] = whole
        n[look]['banners_whole_in_the_window_widths_px'] = widths
        n[look]['a_spar_as_cut_px'] = round(want, 1)
        n[look]['a_spar_as_cut_L'] = span
        assert all(abs(v - want) <= WIDTH_PX for v in widths), (r.win, r.subject, look, widths, want)
        cloth = r.pic(look)[px]
        n[look]['banner_px'] = int(px.sum())
        n[look]['blue_over_red_and_green_mean'] = round(float(blue_over(cloth).mean()), 2)
        n[look]['share_of_banner_px_that_are_blue'] = round(float((blue_over(cloth) > 20).mean()), 4)
    assert n['blue-neat']['blue_over_red_and_green_mean'] > n['grey-neat']['blue_over_red_and_green_mean'], (r.win, r.subject)
    # The tips, read back: the highest px of the wall in each column of the upper arc, without a banner.
    c0, c1 = int(round(cx - ARC * r.ring['r'] * r.k)), int(round(cx + ARC * r.ring['r'] * r.k))
    c0, c1 = max(0, c0), min(w, c1)
    for look in ('none-neat', 'none-uneven'):
        wall, _ = r.added(look, 'bare')
        if r.subject == 'runner':
            # Not the gate: the columns from a post's outer face outward.
            gate = (cut['clearL'] / 2 + cut['gate']['postL'] + 0.3) * r.k
            cols = [c for c in range(c0, c1) if abs(c + 0.5 - cx) > gate]
        else: cols = list(range(c0, c1))
        far = []
        for c in cols:
            rows = np.flatnonzero(wall[:int(cy), c])
            if rows.size: far.append(float(np.hypot(c + 0.5 - cx, rows[0] + 0.5 - cy)))
        far = np.array(far)
        n[look]['tips_columns_read'] = int(far.size)
        n[look]['tips_spread_px'] = round(float(far.std()), 2)
        n[look]['tips_spread_L'] = round(float(far.std()) / r.k, 4)
        n[look]['tips_from_the_nearest_to_the_farthest_px'] = round(float(far.max() - far.min()), 1)
    assert n['none-uneven']['tips_spread_px'] > n['none-neat']['tips_spread_px'], (r.win, r.subject, n['none-neat'], n['none-uneven'])
    return n


def main():
    main_sha, seen, fault = sys.argv[1], sys.argv[2], sys.argv[3]
    fb = json.load(open(os.path.join(STILLS, 'FACTS-boss.json')))
    fr = json.load(open(os.path.join(STILLS, 'FACTS-runner.json')))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', main_sha, 'HEAD').returncode == 0, 'the tree does not hold the main named'
    assert fb['tree'] == fr['tree'] and fb['browser'] == fr['browser'] and fb['seed'] == fr['seed']
    moved = p25.git('diff', '--name-only', fb['tree'], here, '--', 'src', 'assets-src', 'pipeline').stdout.split()
    moved = [m for m in moved if not m.startswith('assets-src/walls-la1/proof') and not m.startswith('assets-src/walls-la1/ring') and not m.startswith('assets-src/walls-la1/prompts') and not m.startswith('assets-src/walls-la1/original/ring_')
             and not m.startswith('assets-src/walls-la1/original/fallen_') and not m.startswith('assets-src/walls-la1/block') and m not in ('assets-src/walls-la1/RECIPE.md',)]
    assert not moved, moved
    short = main_sha[:8]
    cut = json.load(open(os.path.join(CUT, 'ring.json')))
    part = json.load(open(os.path.join(CUT, 'part.json')))
    frames = [f for f in part['frames'] if f['name'] != 'runner_standin' and not f['name'].startswith('banner_')]
    sizes = [Image.open(os.path.join(CUT, f['file'])).size for f in frames]
    game = {'pictures': len(frames), 'bytes_of_the_png_files': sum(os.path.getsize(os.path.join(CUT, f['file'])) for f in frames), 'bytes_of_picture_memory': sum(w * h * 4 for w, h in sizes),
            'stakes': sum(f['name'].startswith('stake_') for f in frames), 'banners': sum(f['name'].startswith('blue_') for f in frames), 'gate': sum(f['name'].startswith('gate_') for f in frames), 'broken': sum(f['name'].startswith('broken_') for f in frames)}
    look_ts = open(os.path.join(ROOT, 'tests/world/floors/dev/ring-look.ts')).read()
    uneven = look_ts[look_ts.index('uneven: {'):].split('}')[0].split('{')[1].strip()
    numbers = {'made': 'python3 assets-src/walls-la1/proof26.py', 'tree': here, 'stills_tree': fb['tree'], 'main': main_sha, 'browser': fb['browser'], 'drawing': fb['drawing'], 'stills_made': [fb['made'], fr['made']], 'alpha': fb['alpha'], 'seed': fb['seed'],
               'cut': {k: v for k, v in cut.items() if k != 'pieces'}, 'pieces': cut['pieces'], 'for_the_game_with_take_10s_banners': game, 'uneven_as_the_page_holds_it': uneven, 'differ_over': DIFFER, 'edge_px': EDGE_PX, 'windows': {}, 'pages': [], 'seen': seen, 'fault': fault}
    rides = {}
    for win in PANELS:
        numbers['windows'][win] = {}
        for subject, facts in (('boss', fb), ('runner', fr)):
            r = Ride(facts['facts'], win, subject)
            rides[(win, subject)] = r
            numbers['windows'][win][subject] = measure(r, cut)

    def said(win, subject):
        n = numbers['windows'][win][subject]
        a, b, c = n['grey-neat'], n['blue-neat'], n['blue-uneven']
        return (f"A and B differ in {n['px_that_differ_grey-neat_from_blue-neat']} px, B and C in {n['px_that_differ_blue-neat_from_blue-uneven']}, A and C in {n['px_that_differ_grey-neat_from_blue-uneven']}; px of the wall inside the solid edge: A {a['wall_px_inside_the_solid_edge']}, B {b['wall_px_inside_the_solid_edge']}, C {c['wall_px_inside_the_solid_edge']}; "
                f"the banners whole in the window: A {a['banners_whole_in_the_window_widths_px']} px wide (a spar as cut, {a['a_spar_as_cut_L']} L, is {a['a_spar_as_cut_px']} px), B {b['banners_whole_in_the_window_widths_px']} and C {c['banners_whole_in_the_window_widths_px']} ({b['a_spar_as_cut_L']} L is {b['a_spar_as_cut_px']} px); "
                f"blue over the larger of red and green, the mean of the banners' px: A {a['blue_over_red_and_green_mean']}, B {b['blue_over_red_and_green_mean']}, C {c['blue_over_red_and_green_mean']} of 255 (the share of their px that are blue by more than 20: A {a['share_of_banner_px_that_are_blue']}, B {b['share_of_banner_px_that_are_blue']}); "
                f"the tips of the upper arc, how far from the ring's middle, their spread: neat {n['none-neat']['tips_spread_px']} px = {n['none-neat']['tips_spread_L']} L, uneven {n['none-uneven']['tips_spread_px']} px = {n['none-uneven']['tips_spread_L']} L; pictures laid: A {a['wall_pictures_laid']}, B {b['wall_pictures_laid']}, C {c['wall_pictures_laid']}")

    nw = numbers['windows']
    legend = [
        ('WHAT THIS IS', "NOTHING OF THIS IS IN THE GAME. The ring's wall of land 1 in THREE LOOKS side by side, for the lead's pick before anything is cut (the lead's rulings of Dec 5, 2026, 4:39 AM MT on the twenty-seventh sheet: one take more for bluer, larger banners, \"the plan's words are 'torn blue banners' (ENEMIES-bosses.md l.83) and at 100 percent the ones shown read grey\"; "
         "and the neat picket beside \"uneven heights and a lean of a few degrees picked by the same hash of the place\", one pass of the script, no take). A: the twenty-seventh sheet's wall. B: the same stakes, take 10's banners. C: take 10's banners on the uneven picket. Each still of a row is one tick and one view; the wall alone differs."),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"TAKE 10 OF THE WALLS, generated, model {MODEL}: assets-src/walls-la1/original/ring_banners_t1.png, six torn blue banners; 1 made, 1 kept as a WORKING picture, 0 approved; five of the six are cut (the pale cross is left out: it reads as a flag of the world). Takes 7 and 8 (the stakes, take 7's four banners, the gate; the same model) are the twenty-seventh sheet's, kept WORKING, 0 approved. "
         f"The walls' takes stand at 10 made, 10 kept as working pictures, 0 approved (take 9 is the fallen block, on the sheet after this one). BY SCRIPT (assets-src/walls-la1/ring.py; no pixel painted): the pieces cut out, the tool's haze cleaned, scaled to the walls' px a L; a stake stands {cut['stakeL']} L tall; a spar of take 7's banners is {cut['bannerL']} L wide, of take 10's {cut['blue']['spanL']} L (a banner of take 10 is then about as tall as a stake: wider, and its spar would stand over the stakes' tips). "
         f"BY CODE (tests/world/floors/dev/ring-look.ts, a dev file): where each piece stands. THE UNEVEN PICKET is the same twelve pictures: each stake at a size and a lean from the hash of its place's count, the same in every picture, no clock and no random number ({uneven}: the smallest and the largest size as shares of the picture's own, the most lean in degrees to either side about the foot, the feet's pitch as a share of a stake's width; the neat picket's pitch is 0.9). "
         "THE RUNNER is a stand-in, the cut of the approved sheet EN5 at the plan's drawn length of a Boss; the land's pack holds no picture of him. Everything else in the stills is the game's own as the tree packs it."),
        ('FOR THE GAME, with take 10\'s banners', f"{game['pictures']} pictures ({game['stakes']} stakes, {game['banners']} banners, {game['gate']} of the gate, {game['broken']} of a broken stake), {game['bytes_of_the_png_files']} bytes as PNG files, {game['bytes_of_picture_memory']} bytes of picture memory. The uneven picket adds no picture and no byte; it lays more stakes a ring "
         f"(a boss's ring on the wide window: {nw['wide']['boss']['blue-neat']['wall_pictures_laid']} pictures neat, {nw['wide']['boss']['blue-uneven']['wall_pictures_laid']} uneven) and each stake is turned and scaled at the draw."),
        ('THE RIDES', f"The tree {here}, which holds main {main_sha} (T45 landed); the stills were made on the tree {fb['tree']} with the dev files of this sheet beside it (tests/world/floors/dev/ring-still.mjs --looks): the build's own scene on a dev page, each picture drawn at the whole tick (alpha {fb['alpha']}) after the scene was ticked with it (not by window.game.draw()). "
         f"THE STILLS RIDE NO COMMITTED REPLAY: each is the page's own ride of the real rules, seed {fb['seed']}, the cap row `computer`, the knight kept alive by the rules' own test switch (RunStart.keptAlive). LA1.3, the Siege-Breaker Ogre's ring on the darkest place of the twenty-seventh sheet; LA1.6, the Fox Plunder-Rider's ring, its upper gate on the palest place, shown BARRED by the page's stand-in (a copy of the state; the Runner stood before the gate in that copy). "
         f"Wide {nw['wide']['boss']['px_per_L']} px a L in the boss's ring and {nw['wide']['runner']['px_per_L']} in the Runner's; the upright phone {nw['phoneUpright']['boss']['px_per_L']}. The browser {fb['browser']}, its drawing {fb['drawing']}. The bodies are those of main {short}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', f"A px is the wall's where it differs from the same still without a wall by more than {DIFFER} of 255 in a channel; a banner's where it differs from the same picket without a banner. THE WIDE WINDOW, THE BOSS'S RING: {said('wide', 'boss')}. THE WIDE WINDOW, THE RUNNER'S GATE: {said('wide', 'runner')}. "
         f"THE UPRIGHT PHONE, THE BOSS'S RING: {said('phoneUpright', 'boss')}. THE UPRIGHT PHONE, THE RUNNER'S GATE: {said('phoneUpright', 'runner')}. NOT MEASURED ON THE STILL: the lean (the page's value); the iPad and the sideways phone."),
        ('THE MARGINS', "100 percent panels are the still, not scaled; 200 percent panels are doubled, nearest px. No tick is drawn in a margin of this sheet."),
        ('WHAT IS SEEN', seen),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    short_legend = lambda what: [('THIS PAGE', what + f" The legend, the proof and the faults stand on page 1. NOTHING OF THIS IS IN THE GAME. A: the twenty-seventh sheet's wall; B: take 10's banners (model {MODEL}; 1 made, 1 kept WORKING, 0 approved) on the same stakes; C: take 10's banners on the uneven picket (by code, no take). The tree {here} holds main {main_sha}; no committed replay; each picture at the whole tick. "
                                  "100 percent panels are the still, not scaled; 200 percent panels are doubled, nearest px.")]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. Nothing of this is built into the game."

    def stack(win, subject, at, reach, zoom=1, looks=LOOKS, word=''):
        r = rides[(win, subject)]
        box = r.box(at(r), PANELS[win][reach])
        return [[(f"{name}{word}", r.cut(look, box, zoom), [])] for look, name in looks]

    top = lambda r: (r.ring['x'], r.ring['y'] - r.ring['r'])
    low = lambda r: (r.ring['x'], r.ring['y'] + r.ring['r'])
    mid = lambda r: (r.ring['x'], r.ring['y'])
    base = f"Dusk Knight - Working - The ring's wall of land 1, bluer banners and the uneven picket beside the twenty-seventh sheet's, the tree holds main {short} - twenty-eighth sheet"
    title = "Dusk Knight: land 1, TWENTY-EIGHTH SHEET: THE RING'S WALL, THREE LOOKS SIDE BY SIDE for the lead's pick, nothing built into the game: A the twenty-seventh sheet's, B bluer and larger banners (one take), C the uneven picket (by code); the tree holds main " + short
    pages = [
        ("THE WIDE WINDOW, A BOSS'S RING, ITS UPPER ARC", legend, [
            (f"THE WIDE WINDOW 1920x1080: A BOSS'S RING (LA1.3), its upper arc, 100 percent, {nw['wide']['boss']['px_per_L']} px a L", stack('wide', 'boss', top, 'top')),
            ('THE SAME STILLS AT 200 PERCENT: the highest of the ring', stack('wide', 'boss', top, 'top200', ZOOM)),
        ]),
        ("THE WIDE WINDOW, A BOSS'S RING WHOLE AND ITS LOWEST", short_legend("The wide window 1920x1080, a boss's ring (LA1.3, the Siege-Breaker Ogre), whole in B and in C, and its lowest in the three looks."), [
            ("THE RING WHOLE, 100 percent", [[(name, rides[('wide', 'boss')].cut(look, rides[('wide', 'boss')].box(mid(rides[('wide', 'boss')]), PANELS['wide']['ring'])), []) for look, name in LOOKS[1:]]]),
            ('THE LOWEST OF THE RING, 200 percent', stack('wide', 'boss', low, 'low200', ZOOM)),
        ]),
        ("THE WIDE WINDOW, A RUNNER'S GATE", short_legend("The wide window 1920x1080, a Runner's ring (LA1.6, the Fox Plunder-Rider), the upper gate barred, the Runner before it."), [
            (f"THE WIDE WINDOW: THE UPPER GATE BARRED, 100 percent, {nw['wide']['runner']['px_per_L']} px a L", stack('wide', 'runner', top, 'gate100')),
            ('THE GATE AT 200 PERCENT', stack('wide', 'runner', top, 'gate200', ZOOM)),
        ]),
        ("THE UPRIGHT PHONE, A BOSS'S RING", short_legend("The upright phone 1179x2556, a boss's ring (LA1.3, the Siege-Breaker Ogre): the camera does not ease out on an upright phone and the ring's two sides lie outside the window."), [
            (f"THE UPRIGHT PHONE 1179x2556: A BOSS'S RING, its upper arc, the window's whole width, 100 percent, {nw['phoneUpright']['boss']['px_per_L']} px a L", stack('phoneUpright', 'boss', top, 'top')),
            ('THE SAME STILLS AT 200 PERCENT: the highest of the ring', stack('phoneUpright', 'boss', top, 'top200', ZOOM)),
            ('THE LOWEST OF THE RING, 200 percent', stack('phoneUpright', 'boss', low, 'low200', ZOOM)),
        ]),
        ("THE UPRIGHT PHONE, A RUNNER'S GATE", short_legend("The upright phone 1179x2556, a Runner's ring (LA1.6, the Fox Plunder-Rider), the upper gate barred, the Runner before it."), [
            ("THE UPRIGHT PHONE: THE UPPER GATE BARRED, the window's whole width, 100 percent", stack('phoneUpright', 'runner', top, 'gate100')),
            ('THE GATE AT 200 PERCENT', stack('phoneUpright', 'runner', top, 'gate200', ZOOM)),
        ]),
    ]
    for old in os.listdir(OUT):
        if 'twenty-eighth sheet' in old: os.remove(os.path.join(OUT, old))
    for i, (what, leg, blocks) in enumerate(pages):
        p25.page(f"{title}; page {i + 1} of {len(pages)}: {what}", under, leg, blocks, f"{base}, page {i + 1} of {len(pages)}", numbers, 0)
    with open(os.path.join(OUT, 'twenty-eighth-sheet.json'), 'w') as out:
        json.dump(numbers, out, indent=2); out.write('\n')
    for win in PANELS:
        for subject in ('boss', 'runner'): print(win, subject, said(win, subject))


if __name__ == '__main__':
    main()
