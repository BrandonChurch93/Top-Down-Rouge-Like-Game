#!/usr/bin/env python3
"""THE JUDGE OF A BODY'S OUTLINE AS BAKED, on every painted floor of its land (the lead's ruling of Dec 4, 2026,
2:47 PM MT, THE OUTLINE, point 3: "THE MEASURE (BALANCE-feel.md l.217), the lead's ruling, a marked pick to be
ruled anew when land 2's floors are painted: 3.0 to 1 stays the number REPORTED for every body on every painted
floor of its land; the judge's GATE for a body with the dark edge alone is 2.0 to 1 ... A body that falls under
its gate on a floor of its own land is not packed before the lead has looked; it is mended at that floor or that
body, and failing that the pale line comes back for it at a third.").

  node src/world/bodies/dev/outline-still.mjs --judge --seed <seed> --floors <folder of floors.json>     first
  python3 assets-src/body-common/outline-judge.py                                                        then this

It measures every painted body the bodies' dev page lays (the bodies' painter's and the giants' painter's; not
the knight, whose gate stays 3.0 and whose judge is his painter's), as the game's own painter lays it free at
tick 0 with the outline's frames AS THEY LIE BAKED, in each window the floors' list holds, on land 1's painted
floor at its palest and at its darkest place. ONE pose a body: the key it stands free in at tick 0 (its file says which); the
other keys of a body are NOT MEASURED by it. The measure is outline-proof.py's own, word for word (the plan's
nine patches three by three, the 10th of 100 of the contour's contrasts in a patch, of the nine the worst): this
script calls its sums and types none again. It writes proof/outline-judge.json and STOPS with exit 1, naming the
body, the window and the floor, where a number is under the gate. tests/world/bodies/outline-judge.test.ts holds
the file to the frames: the sha256 of each of the bodies' painter's edge folders is said here and read there, so a
bake after the judge's run is red until the judge has run again.

LINE is the plan's (game-plan/BALANCE-feel.md l.217, "at least `3.0:1`"), reported. GATE is the lead's ruling,
quoted above: a PICK of the lead's, marked; no setting of src/data holds either number (MEASURED: no key of
settings.json names a contrast).
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S  # noqa: E402

spec = importlib.util.spec_from_file_location('outline_proof', os.path.join(HERE, 'outline-proof.py'))
O = importlib.util.module_from_spec(spec)
spec.loader.exec_module(O)

# the floors' own maker (assets-src/body-ice/painted-proof.py, `floors`): its search of a still for the palest and the darkest
# cut is called here for the cuts a L larger and a L smaller, and typed nowhere again
spec = importlib.util.spec_from_file_location('painted_proof', os.path.join(ROOT, 'assets-src', 'body-ice', 'painted-proof.py'))
P = importlib.util.module_from_spec(spec)
spec.loader.exec_module(P)

OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'judge')
LINE = 3.0   # STATED: game-plan/BALANCE-feel.md l.217, the number reported
GATE = 2.0   # PICK of the lead's, Dec 4, 2026, 2:47 PM MT: the gate of a body with the dark edge alone
# the judge's own: the most a channel of the measure's laying (the body's coverage, read from its stills on flat black and on flat
# white, laid over the floor's cut) may part from the game's own still of the same body on the same floor, of 255. Each picture the
# game blends rounds once; an elite lays the most (its rim's pictures, the outline, the body): MEASURED 4 of 255 at the most
# (proof/outline-measures.json, checkWorst, and here), 1 to 2 for a body that wears no rim. Over it the judge STOPS: its stills are not the game's.
SAME = 4
# AN ELITE OF THE BODIES' PAINTER since the flash frames left the packs (Dec 5, 2026): its rim is laid as its key's shape made
# and laid 12 times round each of 2 lines (regular.ts, RIM_STEPS), 24 blended pictures more that each round once, where the
# stored layers were a few. MEASURED Dec 5, 2026, 1:05 AM MT: the Gargoyle Hound elite 5 of 255, the Boar Raider elite 3, every
# body with no made rim 2. PICK of the judge's own, marked: 6 for a body of the form `elite` (the 5 measured and one more);
# the 4 stands for every other. To undo: this line and its use below.
SAME_MADE_RIM = 6
# THE WHOLE FLOOR (the lead, Dec 5, 2026, 2:15 AM MT: "a gate held by 0.08 on an unkept cut is not held"): the two places of a
# cut are two places; a body stands anywhere. So the same laying and the same sum are made at every place of a grid over the
# WHOLE still of the window's painted floor (the picture the cut was taken from, by its sha256), and the lowest is the body's
# number of that window: no cut's size or place can move it. The judge's own, no number of the game: the grid's step in L, and
# how near the still's middle a body's box may come (the knight's stand-in and his marks stand there: painted-proof.py CLEAR_L).
SWEEP_STEP_L = 0.5
SWEEP_CLEAR_L = 2.0
# THE CUT A L LARGER AND A L SMALLER (the lead, the same mail: "say which of the five would fall under 2.0 on a floor cut 1 L
# larger or smaller"): the same search of the same still at the cut's side less this and more this, the nine patches laid on
# each as on the cut itself. They gate as the cut does. The judge's own, no number of the game.
BESIDE_L = 1.0
# THE PLACES THE RULES FORBID (the lead, Dec 5, 2026, 2:48 AM MT): the level's solids stop a ground body (game-plan/BALANCE-feel.md
# l.326: "they stop ground bodies only (the knight, ground enemies, and bosses)"; a tree stump is a Small solid, l.316, a ruined
# wall a Long one, l.318). The floor's still-maker writes state.field.solids of the tick it read, in px of the still
# (src/world/bodies/dev/still.mjs, --floor painted: FLOOR-PAINTED.json beside the picture), the judge's stills say the radius
# the rules stop each body at (OUTLINE.json, `radiusL`), and a place of the sweep where the body's ground point lies inside
# a solid's shape grown by that radius is FORBIDDEN: counted beside, never held against the gate, since no body stands there.
# A place just outside it is ALLOWED and judged: the body's picture does overlap the solid's there, from in front or behind.
# THE BODY AGAINST A SOLID: the grid of the sweep is coarse beside a stump, so every solid is walked round too: the body's
# ground point at every place of a finer grid (TOUCH_STEP_L apart) that lies outside the grown solid by less than one step
# of it, where the body's box lies in the still. That is the body pressed against the prop, from every side. The judge's own.
TOUCH_STEP_L = 0.25
# THE SEARCH FOR THE INK, IN LENGTHS (the lead's ruling of Dec 6, 2026, 2:37 AM MT, on the sheet of the bodies under the bar):
# the plan gives the dark edge and the search in lengths (game-plan/BALANCE-feel.md l.214: `0.0207 L` across, "2 px at
# 96.4 px/L"; l.217: "the best actual rendered ink within 2 px", "at 91 px full rig height"). So the search is the data's
# edge_dark_L (read by name from src/data/settings.json), turned into whole pixels by the px a L the page drew each window's
# stills with: no window's figure is typed, and the judge's test computes each again from the window's size and the rules'
# view. FOR ONE ROUND the old reading (the 2 px of outline-proof.py's REACH at every view) is summed beside the new at every
# place and written beside it (`at2px`), so that what the change moved is seen; the gate's number does not move.
SEARCH = 'edge_dark_L'
# THE STILLS THE WALK IS MADE ON (the lead, Dec 6, 2026, 1:59 AM MT: "a still that holds a solid at the closer view"): at the
# closer view of T50 no solid of the level stands in the window of the run's first tick, so beside that still its maker
# writes, of the SAME tick, one picture more for each class of solid the level holds, the picture's view set with its middle
# on the nearest such solid to the rider (FLOOR-PAINTED.json, `over`; the rules' state is not moved). Each solid is walked
# once a window: on the still set over it, else on the first still that holds its middle. A place whose box comes within
# SWEEP_CLEAR_L of the rider where he stands in that still is left out, as the sweep leaves the first still's middle out.
# The cuts, the nine patches and the whole floor's sweep stay on the first still: none of their numbers moves by this.
# IN FRONT AND BEHIND (MEASURED on the first walk of these stills, Dec 6, 2026: 23 (a body, a window) under the gate, most of
# them at places ABOVE a wall): the scene sorts a standing solid among the bodies by its ground anchor, the middle of its
# shape (src/scenes/level/kinds.ts l.730 to l.742: "a body lower on the screen is drawn over one higher up"), and a solid
# with a body behind it gives way (give-way.ts). This judge lays the body OVER the still. So only a place where the body's
# ground point lies at or below the solid's middle is laid as the game lays it: those are the walk's places, held against
# the gate. A place above the middle is BEHIND: the game draws the solid over the body there and cuts the solid, which no
# still of the bare floor shows; it is counted beside (`behind`) with its number by this laying, said as NOT the game's
# picture, and held against nothing.


def solid_gap(o, x, y, r):
    """How far the circle of radius r at (x, y) stands off a solid's shape, in px (under 0: inside it), as the contract's solidGap."""
    p = o['px']
    if o['shape']['kind'] == 'circle':
        d = np.hypot(x - p['x'], y - p['y'])
    else:
        ax, ay, bx, by = p['x'] - p['hx'], p['y'] - p['hy'], p['x'] + p['hx'], p['y'] + p['hy']
        ll = (bx - ax) ** 2 + (by - ay) ** 2
        t = 0.0 if ll == 0 else min(1.0, max(0.0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ll))
        d = np.hypot(x - (ax + t * (bx - ax)), y - (ay + t * (by - ay)))
    return float(d - p['r'] - r)


def edge_files(part):
    """The files of a part that hold its outline AS THE GAME LAYS IT, by part.json alone (the lead, Dec 6, 2026, 1:50 AM MT:
    "the record's sum reads the edge files part.json names, so a further form's frame turns nothing red until it is packed"):
    the file of every frame named `edge-<key>` (the two-layered way), and of a frame baked of two (`of`: the key and its
    edge) the baked picture itself and the edge it was baked of. A file of the edge folder that no frame names is laid
    nowhere and is not summed; the day part.json names it the sum moves and the judge's test is red until it is measured."""
    path = os.path.join(ROOT, 'assets-src', part, 'part.json')
    if not os.path.isfile(path):
        return None
    files = set()
    for f in json.load(open(path))['frames']:
        if f['name'].startswith('edge-'):
            files.add(f['file'])
        elif 'of' in f:
            files.update((f['file'], f['of'][1]))
    return sorted(files)


def cut_of(part):
    """THE CUT A BODY WAS MEASURED AT: the size the pack cuts its part at (its length in L and the pack's px a L for it), and
    whether its edge is baked into its key, as the still-maker's own pack says them (out/work/bodies/pack, made of this tree's
    assets-src by the sheets' packer at the start of outline-still.mjs). The stills are the page's own drawing from that pack,
    so a part cut closer (part.json's `size.closer`, the sheets builder's word) is measured at its larger cut with no change
    here; the record says which cut it was, and the judge's test is red where the game's pack cuts the part otherwise."""
    said = json.load(open(os.path.join(ROOT, 'assets-src', part, 'part.json')))
    pack = json.load(open(os.path.join(ROOT, 'out', 'work', 'bodies', 'pack', said['pack'], 'pack.json')))['parts'][part]
    return {'pack': said['pack'], 'sizeL': pack['sizeL'], 'pxPerL': pack['pxPerL'], 'baked': pack.get('edge') == 'baked'}


def edges_sha(part):
    """One sha256 over the files edge_files names: each file's path in its part and its bytes, by path."""
    files = edge_files(part)
    if not files:
        return None
    h = hashlib.sha256()
    for name in files:
        h.update(name.encode('utf8'))
        h.update(open(os.path.join(ROOT, 'assets-src', part, name), 'rb').read())
    return h.hexdigest()


def main():
    said = json.load(open(os.path.join(OUT, 'OUTLINE.json')))
    if not said.get('judge') or said['hows'] != ['pair']:
        sys.exit('STOPPED: the stills are not of the judge\'s run (outline-still.mjs --judge)')
    floors = json.load(open(os.path.join(ROOT, said['floors'])))
    settings = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    strength = settings['edge_ivory_strength']['value']
    ones = {(o['body'], o['how'], o['parts'], o['window'], o['ground']): o for o in said['ones']}

    def pic(o):
        raw = open(os.path.join(ROOT, o['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != o['sha256']:
            sys.exit(f"STOPPED: {o['file']} is not the still its list names")
        return np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'), dtype=np.float64)

    def cover(body, how, parts, window):
        k, w = pic(ones[(body, how, parts, window, 'black')]), pic(ones[(body, how, parts, window, 'white')])
        return k, np.clip(1 - (w - k).mean(axis=2) / 255, 0, 1)

    half = float(O.plan_line('edge_contour_alpha_pct')) / 100
    M = {'tree': S.tree(), 'browser': said['browser'], 'drawing': said['drawing'], 'seed': said['seed'], 'strength': strength,
         'line': LINE, 'gate': GATE, 'reachPx': O.REACH, 'bare': O.BARE, 'patches': O.GRID * O.GRID, 'windows': said['windows'], 'floors': O.FLOORS,
         'land': floors[said['windows'][0]][O.FLOORS[0]]['land'], 'notJudged': {'why': 'not of the land whose painted floor this is', 'bodies': said.get('notOfLand', [])}, 'floorPictures': {w: {f: floors[w][f]['pictureSha256'] for f in O.FLOORS} for w in said['windows']}, 'bodies': {}}
    under_gate, under_line, worst_check, count, sweeps, besides, under_whole, forbidden, forbidden_under, touches, under_touch, behinds, behind_under = [], [], 0, 0, 0, 0, [], 0, 0, 0, [], 0, 0
    # the whole still of each window's painted floor, the picture its cuts were taken from, by its sha256
    stills, beside, solids, walks = {}, {}, {}, {}
    search_l, search_px, old_under = settings[SEARCH]['value'], {}, {'underGate': [], 'underGateWhole': [], 'underGateTouching': []}
    for window in said['windows']:
        one = floors[window][O.FLOORS[0]]
        raw = open(os.path.join(ROOT, one['picture']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != one['pictureSha256'] or any(floors[window][f]['pictureSha256'] != one['pictureSha256'] for f in O.FLOORS):
            sys.exit(f"STOPPED: {one['picture']} is not the floor's still its cuts name")
        stills[window] = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'), dtype=np.float64)
        # the level's solids of the tick the floor's still was read at, said by the still's own maker beside the picture
        listed = [f for f in os.listdir(os.path.dirname(os.path.join(ROOT, one['picture']))) if f.startswith('FLOOR') and f.endswith('.json')]
        own = [st for f in listed for st in json.load(open(os.path.join(os.path.dirname(os.path.join(ROOT, one['picture'])), f)))['stills'] if st['file'] == one['picture'] and st['sha256'] == one['pictureSha256']]
        if len(own) != 1 or 'solids' not in own[0]:
            sys.exit(f"STOPPED: {one['picture']}: its maker's list does not say the level's solids of that still: make it again by `node src/world/bodies/dev/still.mjs --seed <seed> --floor painted`, then the floors, then the judge's stills")
        solids[window] = {'tick': own[0]['solidsTick'], 'stillTick': own[0]['tick'], 'all': own[0]['solids']}
        # the stills the walk is made on: the first, and those of the same tick with the view over a solid
        walks[window] = [{'name': 'first', 'file': one['picture'], 'sha256': one['pictureSha256'], 'px': stills[window], 'solids': own[0]['solids'], 'over': None,
                          'rider': {'px': stills[window].shape[1] / 2, 'py': stills[window].shape[0] / 2}}]
        for f in listed:
            for st in json.load(open(os.path.join(os.path.dirname(os.path.join(ROOT, one['picture'])), f))).get('over', []):
                if st['of'] != one['picture'] or st['window'] != window:
                    continue
                raw2 = open(os.path.join(ROOT, st['file']), 'rb').read()
                if hashlib.sha256(raw2).hexdigest() != st['sha256']:
                    sys.exit(f"STOPPED: {st['file']} is not the still its list names")
                if st['tick'] != own[0]['tick'] or st['solidsTick'] != own[0]['tick'] or abs(st['pxPerL'] - one['pxPerL']) > 1e-9:
                    sys.exit(f"STOPPED: {st['file']} is not of the tick and the size of the floor's first still")
                px2 = np.asarray(Image.open(io.BytesIO(raw2)).convert('RGB'), dtype=np.float64)
                if px2.shape != stills[window].shape:
                    sys.exit(f"STOPPED: {st['file']} is not of the size of the floor's first still")
                walks[window].append({'name': f"over-{st['over']['class']}", 'file': st['file'], 'sha256': st['sha256'], 'px': px2, 'solids': st['solids'], 'over': st['over'], 'rider': st['rider']})
        # each solid once a window: on the still set over it, else on the first still that holds its middle
        taken = {wk['over']['id']: wk['name'] for wk in walks[window] if wk['over'] is not None}
        for wk in walks[window]:
            for o in wk['solids']:
                if not o['cleared'] and o['id'] not in taken and 0 <= o['px']['x'] < wk['px'].shape[1] and 0 <= o['px']['y'] < wk['px'].shape[0]:
                    taken[o['id']] = wk['name']
        for wk in walks[window]:
            wk['walked'] = sorted(i for i, n in taken.items() if n == wk['name'])
        if solids[window]['tick'] != solids[window]['stillTick']:
            sys.exit(f"STOPPED: {window}: the solids are of tick {solids[window]['tick']}, the floor's still of tick {solids[window]['stillTick']}")
        if any('cutL' not in floors[window][f] or 'midPx' not in floors[window][f] for f in O.FLOORS):
            sys.exit(f"STOPPED: {said['floors']} does not say its cut's side in L and its middle: the judge's floors are made by `python3 assets-src/body-ice/painted-proof.py floors <folder>` and by no other script (a cut of another side moves every number: MEASURED Dec 5, 2026, the ice's cut of 7.0 L against this one's)")
        cut_l = floors[window][O.FLOORS[0]]['cutL']
        beside[window] = {}
        for name, side_l in (('smaller', cut_l - BESIDE_L), ('larger', cut_l + BESIDE_L)):
            side, _, rows = P.places(stills[window], one['pxPerL'], side_l)
            if not rows:
                sys.exit(f'STOPPED: {window}: no cut of {side_l:g} L lies in the still')
            beside[window][name] = {'sideL': side_l, 'sidePx': side, 'cuts': {f: {'placePx': [x, y], 'px': stills[window][y:y + side, x:x + side]} for f, (_, x, y) in (('palest', rows[-1]), ('darkest', rows[0]))}}
    # WHAT WAS READ, so that a moved number names its cause (the lead, Dec 5, 2026, 2:15 AM MT): the floor's cut of each window
    # and place (its side in px and in L, its corner in the still), and the tick the bodies were read at
    M['tick'] = said.get('tick', 0)
    M['cuts'] = {w: {f: {'sidePx': floors[w][f]['sidePx'], 'sideL': floors[w][f]['cutL'], 'midPx': floors[w][f]['midPx'], 'placePx': floors[w][f]['placePx'], 'file': floors[w][f]['file']} for f in O.FLOORS} for w in said['windows']}
    M['besideL'] = BESIDE_L
    M['cutsBeside'] = {w: {n: {'sideL': b['sideL'], 'sidePx': b['sidePx'], **{f: b['cuts'][f]['placePx'] for f in O.FLOORS}} for n, b in beside[w].items()} for w in said['windows']}
    M['whole'] = {'stepL': SWEEP_STEP_L, 'clearL': SWEEP_CLEAR_L, 'what': "every place of the grid over the whole still of the window's painted floor where the body's box lies inside the still and clear of its middle, and where the rules allow the body to stand (its ground point outside every solid of the level grown by the body's radius); the lowest is the window's number; the places the rules forbid are counted beside"}
    M['walk'] = {w: [{'still': wk['name'], 'file': wk['file'], 'sha256': wk['sha256'], 'over': wk['over'], 'riderPx': [wk['rider']['px'], wk['rider']['py']], 'walked': wk['walked'],
                      'solids': [{'id': o['id'], 'class': o['class'], 'kind': o['shape']['kind'], 'px': o['px']} for o in wk['solids'] if o['id'] in wk['walked']]} for wk in walks[w]] for w in said['windows']}
    M['solids'] = {w: {'tick': solids[w]['tick'], 'solids': [{'id': o['id'], 'class': o['class'], 'cleared': o['cleared'], 'kind': o['shape']['kind'], 'px': o['px']} for o in solids[w]['all']]} for w in said['windows']}
    for w in said['windows']:
        for wk in walks[w][1:]:
            print(f"WALK {S.WINDOWS[w]}, tick {solids[w]['tick']}: the view over {wk['over']['class']} {wk['over']['id']} ({wk['over']['fromRiderL']:.2f} L from the rider): the solids walked on it: " + ', '.join(str(i) for i in wk['walked']))
        inside = [o for o in solids[w]['all'] if -o['px']['r'] <= o['px']['x'] < stills[w].shape[1] + o['px']['r'] and -o['px']['r'] <= o['px']['y'] < stills[w].shape[0] + o['px']['r']]
        print(f"SOLIDS {S.WINDOWS[w]}, tick {solids[w]['tick']}: {len(solids[w]['all'])} solids of the rules in the level's window (state.field.solids), {len(inside)} of them with their middle in or at the still: " + ', '.join(f"{o['class']} {o['id']} at ({o['px']['x']:.0f}, {o['px']['y']:.0f})" for o in inside))
    for w in said['windows']:
        print('READ ' + S.WINDOWS[w] + ', tick ' + str(M['tick']) + ': ' + '; '.join(f"the {f} cut {M['cuts'][w][f]['sidePx']} px a side ({M['cuts'][w][f]['sideL']:.2f} L) at ({M['cuts'][w][f]['placePx'][0]}, {M['cuts'][w][f]['placePx'][1]}) of the still" for f in O.FLOORS))
    worst_at = ''
    over_same = []
    for b in said['bodies']:
        body = f"{b['look']}.{b['form']}"
        # the part a body's pictures come from: the folder its frames are named for (a giant's look is the plan's id, its part the painter's)
        parts = sorted({f.split('/')[0] for f in b.get('frames', [])})
        if len(parts) != 1:
            sys.exit(f'STOPPED: {body}: its pictures come from {len(parts)} parts ({", ".join(parts)}); the judge wants one')
        rec = {'part': parts[0], 'cut': cut_of(parts[0]), 'edges': edges_sha(parts[0]), 'frames': b.get('frames', []), 'check': 0.0, 'windows': {}}
        for window in said['windows']:
            k0, a0 = cover(body, 'none', 'b', window)
            art = a0 >= half
            contour = art & ~ndimage.binary_erosion(art)
            k, a = cover(body, 'pair', 'sbe', window)
            _, abe = cover(body, 'pair', 'be', window)
            ink, bare = abe >= half, abe < O.BARE
            _, (iy, ix) = ndimage.distance_transform_edt(~bare, return_indices=True)
            w_rec = {'pxPerL': ones[(body, 'pair', 'sbe', window, 'black')]['pxPerL'], 'contourPx': int(contour.sum()), 'edgeFrames': ones[(body, 'pair', 'sbe', window, 'black')]['edges']}
            if w_rec['edgeFrames'] < 1:
                sys.exit(f'STOPPED: {body}, {window}: the painter laid no frame of the outline')
            reach = max(1, round(search_l * w_rec['pxPerL']))
            if search_px.setdefault(window, {'px': reach, 'pxPerL': w_rec['pxPerL']}) != {'px': reach, 'pxPerL': w_rec['pxPerL']}:
                sys.exit(f"STOPPED: {body}, {window}: its stills are of {w_rec['pxPerL']} px a L, the window's others of {search_px[window]['pxPerL']}")

            def number(under, y, x):
                """The plan's sum for the body laid with its box's corner at (y, x) of the picture `under`: what is laid, the 10th of 100
                of its contour's contrasts with the ink searched within the plan's length (the window's own pixels), and the same
                with the ink searched within the old 2 px."""
                laid = np.clip(np.round(k + under[y:y + a.shape[0], x:x + a.shape[1]] * (1 - a[..., None])), 0, 255)
                L = O.lum(laid)

                def p10(r):
                    hi = ndimage.maximum_filter(np.where(ink, L, -1.0), size=2 * r + 1)
                    lo = ndimage.minimum_filter(np.where(ink, L, 9.0), size=2 * r + 1)
                    return float(np.percentile(np.maximum(O.ratio(hi, L[iy, ix]), O.ratio(lo, L[iy, ix]))[contour], 10))
                new = p10(reach)
                return laid, new, new if reach == O.REACH else p10(O.REACH)

            for floor in O.FLOORS:
                whole = np.asarray(Image.open(os.path.join(ROOT, floors[window][floor]['file'])).convert('RGB'), dtype=np.float64)
                h, w = a.shape
                cy, cx = (whole.shape[0] - h) // 2, (whole.shape[1] - w) // 2
                p10s, olds = [], []
                for gy in range(O.GRID):
                    for gx in range(O.GRID):
                        y, x = round(gy * (whole.shape[0] - h) / (O.GRID - 1)), round(gx * (whole.shape[1] - w) / (O.GRID - 1))
                        laid, p10, old = number(whole, y, x)
                        olds.append(old)
                        if (y, x) == (cy, cx):
                            here = float(np.abs(laid - pic(ones[(body, 'pair', 'sbe', window, floor)])).max())
                            if here > worst_check:
                                worst_at = f'{body}, {S.WINDOWS[window]}, the {floor} place'
                            rec['check'] = max(rec['check'], here)
                            worst_check = max(worst_check, rec['check'])
                            if here > (SAME_MADE_RIM if b['form'] == 'elite' else SAME):
                                over_same.append(f'{body}, {S.WINDOWS[window]}, the {floor} place: {here:.0f} of 255')
                        p10s.append(p10)
                worst = min(p10s)
                count += 1
                w_rec[floor] = {'worst': worst, 'best': max(p10s), 'patches': p10s, 'at2px': {'worst': min(olds), 'patches': olds}}
                if min(olds) < GATE:
                    old_under['underGate'].append(f'{body}, {S.WINDOWS[window]}, the {floor} place: {min(olds):.2f}')
                if worst < GATE:
                    under_gate.append(f'{body}, {S.WINDOWS[window]}, the {floor} place: {worst:.2f}')
                if worst < LINE:
                    under_line.append(f'{body}, {window}, {floor}')
            # the cut a L smaller and a L larger, by the same search of the same still: the nine patches on each, the worst
            w_rec['beside'], w_rec['beside2px'] = {}, {}
            for name, cut in beside[window].items():
                w_rec['beside'][name], w_rec['beside2px'][name] = {}, {}
                for floor in O.FLOORS:
                    under = cut['cuts'][floor]['px']
                    h, w = a.shape
                    both = [number(under, round(gy * (under.shape[0] - h) / (O.GRID - 1)), round(gx * (under.shape[1] - w) / (O.GRID - 1)))[1:] for gy in range(O.GRID) for gx in range(O.GRID)]
                    nine = [n for n, _ in both]
                    w_rec['beside'][name][floor] = min(nine)
                    w_rec['beside2px'][name][floor] = min(o for _, o in both)
                    if min(o for _, o in both) < GATE:
                        old_under['underGate'].append(f"{body}, {S.WINDOWS[window]}, the {floor} place of the cut a L {name} ({cut['sideL']:g} L): {min(o for _, o in both):.2f}")
                    besides += 1
                    if min(nine) < GATE:
                        under_gate.append(f"{body}, {S.WINDOWS[window]}, the {floor} place of the cut a L {name} ({cut['sideL']:g} L): {min(nine):.2f}")
            # the whole floor of the window: every place of the grid where the body's box lies inside the still and clear of its middle
            still = stills[window]
            pxl = w_rec['pxPerL']
            step, clear = max(1, round(SWEEP_STEP_L * pxl)), SWEEP_CLEAR_L * pxl
            h, w = a.shape
            H, W = still.shape[:2]
            if 'radiusL' not in b:
                sys.exit(f"STOPPED: {body}: the judge's stills do not say the radius the rules stop it at: make them again (outline-still.mjs --judge)")
            foot, r_px = ones[(body, 'pair', 'sbe', window, 'black')]['place'], b['radiusL'] * pxl
            stops = [o for o in solids[window]['all'] if not o['cleared']]

            def nearest(x, y):
                """The solid nearest the body's ground point when its box's corner is at (x, y), and how far its grown shape stands off, in L."""
                gaps = sorted((solid_gap(o, x + foot['x'], y + foot['y'], r_px), o['id'], o['class']) for o in stops)
                return None if not gaps else {'id': gaps[0][1], 'class': gaps[0][2], 'gapL': gaps[0][0] / pxl}

            found, barred = [], []
            for y in range(0, H - h + 1, step):
                for x in range(0, W - w + 1, step):
                    if x < W / 2 + clear and x + w > W / 2 - clear and y < H / 2 + clear and y + h > H / 2 - clear:
                        continue
                    near = nearest(x, y)
                    n = number(still, y, x)
                    (barred if near is not None and near['gapL'] < 0 else found).append((n[1], x, y, near, n[2]))
            if not found:
                sys.exit(f'STOPPED: {body}, {window}: no place of the whole floor holds its box')
            found.sort(key=lambda f: f[:3])
            barred.sort(key=lambda f: f[:3])
            if min(f[4] for f in found) < GATE:
                old_under['underGateWhole'].append(f'{body}, {window}')
            w_rec['whole'] = {'at2px': {'worst': min(f[4] for f in found), 'under': sum(1 for f in found if f[4] < GATE)}, 'worst': found[0][0], 'atPx': [found[0][1], found[0][2]], 'boxPx': [w, h], 'footPx': [foot['x'], foot['y']], 'radiusL': b['radiusL'], 'places': len(found), 'under': sum(1 for f in found if f[0] < GATE), 'best': found[-1][0],
                              'forbidden': len(barred), 'forbiddenUnder': sum(1 for f in barred if f[0] < GATE), 'forbiddenWorst': barred[0][0] if barred else None}
            sweeps += 1
            forbidden += len(barred)
            forbidden_under += w_rec['whole']['forbiddenUnder']
            w_rec['whole']['underAt'] = [{'atPx': [f[1], f[2]], 'p10': f[0], 'solid': f[3]} for f in found if f[0] < GATE]
            w_rec['whole']['forbiddenUnderAt'] = [{'atPx': [f[1], f[2]], 'p10': f[0], 'solid': f[3]} for f in barred if f[0] < GATE]
            # the body against each solid of the still, from every side
            q = max(1, round(TOUCH_STEP_L * pxl))
            touch, behind = [], []
            for wk in walks[window]:
              stops2 = [o for o in wk['solids'] if not o['cleared']]
              rx, ry = wk['rider']['px'], wk['rider']['py']
              for o in stops2:
                if o['id'] not in wk['walked']:
                    continue
                ext = abs(o['px']['hx']) + abs(o['px']['hy']) + o['px']['r'] + r_px + q
                for gy in range(int(o['px']['y'] - ext), int(o['px']['y'] + ext) + 1, q):
                    for gx in range(int(o['px']['x'] - ext), int(o['px']['x'] + ext) + 1, q):
                        x, y = round(gx - foot['x']), round(gy - foot['y'])
                        if x < 0 or y < 0 or x + w > W or y + h > H or not 0 <= solid_gap(o, gx, gy, r_px) < q:
                            continue
                        if any(solid_gap(other, gx, gy, r_px) < 0 for other in stops2):
                            continue
                        if x < rx + clear and x + w > rx - clear and y < ry + clear and y + h > ry - clear:
                            continue
                        n = number(wk['px'], y, x)
                        (touch if gy >= o['px']['y'] else behind).append((n[1], x, y, {'id': o['id'], 'class': o['class'], 'gapL': solid_gap(o, gx, gy, r_px) / pxl, 'still': wk['name']}, n[2]))
            touch.sort(key=lambda f: f[:3])
            behind.sort(key=lambda f: f[:3])
            behinds += len(behind)
            behind_under += sum(1 for f in behind if f[0] < GATE)
            by_class = {}
            for f in touch:
                by_class.setdefault(f[3]['class'], f)
            touches += len(touch)
            if touch and min(f[4] for f in touch) < GATE:
                old_under['underGateTouching'].append(f'{body}, {window}')
            w_rec['touching'] = {'at2px': {'worst': min(f[4] for f in touch) if touch else None, 'under': sum(1 for f in touch if f[4] < GATE)}, 'stepL': TOUCH_STEP_L, 'places': len(touch), 'worst': touch[0][0] if touch else None, 'atPx': [touch[0][1], touch[0][2]] if touch else None, 'solid': touch[0][3] if touch else None,
                                 'byClass': {c: {'worst': f[0], 'atPx': [f[1], f[2]], 'solid': f[3], 'places': sum(1 for g in touch if g[3]['class'] == c), 'under': sum(1 for g in touch if g[3]['class'] == c and g[0] < GATE)} for c, f in sorted(by_class.items())},
                                 'behind': {'places': len(behind), 'worst': behind[0][0] if behind else None, 'under': sum(1 for f in behind if f[0] < GATE), 'what': 'above the solid\'s middle: the game draws the solid over the body there; this laying is not its picture; held against nothing'},
                                 'under': sum(1 for f in touch if f[0] < GATE), 'underAt': [{'atPx': [f[1], f[2]], 'p10': f[0], 'at2px': f[4], 'solid': f[3]} for f in touch if f[0] < GATE]}
            if touch and touch[0][0] < GATE:
                under_touch.append(f'{body}, {window}')
                print(f"NAMED {body}, {S.WINDOWS[window]}, the body against a solid: {touch[0][0]:.2f} at ({touch[0][1]}, {touch[0][2]}) of the still, against {touch[0][3]['class']} {touch[0][3]['id']} on the still {touch[0][3]['still']}; {w_rec['touching']['under']} of {len(touch)} places round the solids under the gate")
            if found[0][0] < GATE:
                under_whole.append(f'{body}, {window}')
                for f in found:
                    if f[0] < GATE:
                        by = 'no solid in the window' if f[3] is None else f"the nearest solid {f[3]['class']} {f[3]['id']}, {f[3]['gapL']:.2f} L off the body's own round"
                        print(f"NAMED {body}, {S.WINDOWS[window]}, the whole floor, a place the rules allow: {f[0]:.2f} at ({f[1]}, {f[2]}) of the still; {by}")
            rec['windows'][window] = w_rec
        M['bodies'][body] = rec
        print(f"MEASURED {body} (laying against the game's still: {rec['check']:.0f} of 255): " + '; '.join(f"{S.WINDOWS[w]} " + ', '.join(f"{f} {rec['windows'][w][f]['worst']:.2f}" for f in O.FLOORS) + ', a L smaller ' + '/'.join(f"{rec['windows'][w]['beside']['smaller'][f]:.2f}" for f in O.FLOORS) + ', a L larger ' + '/'.join(f"{rec['windows'][w]['beside']['larger'][f]:.2f}" for f in O.FLOORS) + f", the whole floor {rec['windows'][w]['whole']['worst']:.2f} ({rec['windows'][w]['whole']['places']} places)" for w in said['windows']))
    if over_same:
        sys.exit(f'STOPPED: the measure\'s own laying parts from the game\'s own still of the middle patch by more than {SAME} of 255 in a channel ({SAME_MADE_RIM} for an elite with its made rim):\n  ' + '\n  '.join(over_same))
    M['same'], M['sameMadeRim'], M['checkWorstAt'] = SAME, SAME_MADE_RIM, worst_at
    M['checkWorst'], M['numbers'], M['underLine'], M['underGate'] = worst_check, count, under_line, under_gate
    low = min((r['windows'][w][f]['worst'], b, w, f) for b, r in M['bodies'].items() for w in said['windows'] for f in O.FLOORS)
    M['lowest'] = {'worst': low[0], 'body': low[1], 'window': low[2], 'floor': low[3]}
    lw = min((r['windows'][w]['whole']['worst'], b, w) for b, r in M['bodies'].items() for w in said['windows'])
    M['lowestWhole'] = {'worst': lw[0], 'body': lw[1], 'window': lw[2], 'atPx': M['bodies'][lw[1]]['windows'][lw[2]]['whole']['atPx']}
    M['sweeps'], M['besides'], M['underGateWhole'], M['forbidden'], M['forbiddenUnder'] = sweeps, besides, under_whole, forbidden, forbidden_under
    M['touches'], M['underGateTouching'], M['touchStepL'] = touches, under_touch, TOUCH_STEP_L
    M['search'] = {'L': search_l, 'setting': SEARCH, 'oldPx': O.REACH, 'px': {w: search_px[w]['px'] for w in said['windows']}, 'pxPerL': {w: search_px[w]['pxPerL'] for w in said['windows']},
                   'what': "the ink is searched within the data's edge_dark_L of each contour pixel (game-plan/BALANCE-feel.md l.214, l.217), in whole pixels of the window's own px a L; `at2px` beside a number is the same sum with the search of 2 px at every view (the reading before Dec 6, 2026), written for one round"}
    M['at2px'] = old_under
    M['behind'], M['behindUnder'] = behinds, behind_under
    lb = min((r['windows'][w]['beside'][n][f], b, w, n, f) for b, r in M['bodies'].items() for w in said['windows'] for n in ('smaller', 'larger') for f in O.FLOORS)
    M['lowestBeside'] = {'worst': lb[0], 'body': lb[1], 'window': lb[2], 'cut': lb[3], 'floor': lb[4]}
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    with open(os.path.join(HERE, 'proof', 'outline-judge.json'), 'w') as f:
        json.dump(M, f, indent=1)
        f.write('\n')
    print('SEARCH: ' + '; '.join(f"{S.WINDOWS[w]} {search_px[w]['px']} px ({search_l:g} L at {search_px[w]['pxPerL']:.2f} px a L)" for w in said['windows']) + f"; the old reading {O.REACH} px at every view")
    olds = [(r['windows'][w][f]['at2px']['worst'], b, w, f) for b, r in M['bodies'].items() for w in said['windows'] for f in O.FLOORS]
    oldw = [(r['windows'][w]['whole']['at2px']['worst'], b, w) for b, r in M['bodies'].items() for w in said['windows']]
    print(f"MEASURED, THE OLD READING BESIDE (2 px): the nine patches, the lowest {min(olds)[0]:.2f} ({min(olds)[1]}, {S.WINDOWS[min(olds)[2]]}, the {min(olds)[3]} place), {len(old_under['underGate'])} under the gate; the whole floor, the lowest {min(oldw)[0]:.2f} ({min(oldw)[1]}, {S.WINDOWS[min(oldw)[2]]}), {len(old_under['underGateWhole'])} (a body, a window) under; in front of a solid {len(old_under['underGateTouching'])} (a body, a window) under")
    print(f"MEASURED, the standing pale line at the strength {strength}: {len(M['bodies'])} bodies, {count} numbers (a body, a window, a place of the floor; each the worst of {O.GRID * O.GRID} patches); "
          f"the lowest {low[0]:.2f} ({low[1]}, {S.WINDOWS[low[2]]}, the {low[3]} place); under the reported line {LINE:g}: {len(under_line)}; under the gate {GATE:g}: {len(under_gate)}; "
          f"the laying against the game's own still: at most {worst_check:.0f} of 255")
    print(f"MEASURED, the cut a L smaller and a L larger: {besides} numbers; the lowest {lb[0]:.2f} ({lb[1]}, {S.WINDOWS[lb[2]]}, the {lb[4]} place of the cut a L {lb[3]})")
    print(f"MEASURED, the whole floor: {len(under_whole)} of {sweeps} (a body, a window) hold a place the rules allow under the gate {GATE:g}, NAMED above and in the file (underGateWhole): the judge does not stop on them, its test holds their list; {forbidden} places more are forbidden by the level's solids (the body's ground point inside a solid grown by its radius), {forbidden_under} of them under the gate, counted and not held")
    tw = [(r['windows'][w]['touching']['worst'], b, w) for b, r in M['bodies'].items() for w in said['windows'] if r['windows'][w]['touching']['places']]
    print(f"MEASURED, the body against a solid: {touches} places round the solids of the stills, {TOUCH_STEP_L:g} L apart, each with the body's ground point at or below the solid's middle (in front, as the game lays it; {behinds} places more are behind a solid, {behind_under} of them under the gate by this laying, which is not the game's picture there: counted, not held); {len(under_touch)} (a body, a window) hold one under the gate {GATE:g}, NAMED above and in the file (underGateTouching), held by the test" + (f"; the lowest {min(tw)[0]:.2f} ({min(tw)[1]}, {S.WINDOWS[min(tw)[2]]})" if tw else ''))
    print(f"MEASURED, the whole floor: {sweeps} numbers (a body, a window), each the lowest of every place of a grid {SWEEP_STEP_L:g} L apart over the window's whole still; the lowest {lw[0]:.2f} ({lw[1]}, {S.WINDOWS[lw[2]]}, at ({M['lowestWhole']['atPx'][0]}, {M['lowestWhole']['atPx'][1]}) of the still)")
    if under_gate:
        sys.exit('UNDER THE GATE, not to be packed before the lead has looked:\n  ' + '\n  '.join(under_gate))


if __name__ == '__main__':
    main()
