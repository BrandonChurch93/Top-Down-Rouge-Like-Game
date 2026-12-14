"""The thirty-eighth sheet: THE RING'S WALL OF LAND 1 LAID BY THE GAME, BEFORE AND AFTER THE CUT FOOT (the lead's
ruling of Dec 5, 2026, 9:15 AM MT on the twenty-ninth sheet's faults "the feet are as uneven as the tips" and "while
it rises each stake is its picture squashed from the foot"; the contract's word `cutFoot`, the twelfth number of
WorldSink.picture; the lead, 10:27 AM MT: the floors' use rides T49; 12:52 PM MT: "go on to the rings cutFoot, red
first"). The thirty-seventh is kept for the fallen block laid by the game on the scene's T49.

  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --packed --at middle --out out/work/floors/ring-game-was
        with src/world/floors/ring-wall.ts as the tree WAS holds it laid into the working tree (the painter before)
  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --packed --at middle --out out/work/floors/ring-game-now
  node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright --packed --at middle --bare --out out/work/floors/ring-game-bare
        and each once more with --subject runner (the bare one for the upright phone alone)
  python3 assets-src/walls-la1/proof38.py "<a fresh eye would fault>" "<what is seen>"

The stills are the GAME'S: the build's own scene shown a run of the real rules ridden by the page's own rider (no
committed replay); the rules lock the ring, the scene lists the wall's item (the kind `arenaWall`, the scene's T48) and
the game's own painter lays it. The page lays nothing; for the BARE stills alone it switches the wall's painter off.
The three rides are one ride: the same seed, the same inputs, the same ticks. This script changes no pixel of a still
but the 300 percent panels' tripling (nearest pixel) and the JPEG's own loss (quality 92).

IT PROVES BEFORE IT WRITES, for each window and ring:
  - the three rides are one: at every still the rules' ring, the tick, the knight and the view are the same;
  - which painter each ride served: the sha256 of src/world/floors/ring-wall.ts in each ride's FACTS is the file's of
    the tree WAS (before) and of this tree (after and bare);
  - at every still the picture before is NOT equal pixel for pixel to the picture after;
  - THE WALL IS READ BACK FROM THE DRAWN PICTURE: the px of a still that differ from the bare still of the same tick
    are what the wall's painter laid (a stake, its shade, a banner, a gate) and nothing else;
  - THE FOOT LINE, on the standing wall: over the middle of the upper arc (and of the lower one where the window
    shows it) the lowest px of the wall in each column of the still; a circle is fitted to them (least squares, on
    the still's own px) and how far the feet lie from it is said: the sheet claims the feet stand LEVEL after and
    ragged before: asserted (the spread after under the spread before, and under FOOT_LEVEL px);
  - THE RISE IS NO SQUASH: over the same columns the tips' line (the highest px of the wall in each column) rises
    and falls from one column to the next by so many px in the mean: a sharpened stake at its own size keeps its
    point however little of it stands, a squashed one is flattened. The sheet claims the tips keep their points
    after: asserted at the first shares of the rise (after above before, and after not under SHARP of the standing
    wall's own).
It writes proof/thirty-eighth-sheet.json beside the pages."""
import hashlib, json, os, sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

# The tree whose painter is BEFORE: the thirty-sixth sheet's commit, the last before the cut foot.
WAS = '083da43987379b09ad99c62f5922f2bcec60cfdd'
PAINTER = 'src/world/floors/ring-wall.ts'
SIDES = (('was', 'BEFORE'), ('now', 'AFTER'))
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
MODEL = 'gpt_image_2_6_sunburst'
ZOOM = 3
ARC = 0.28           # of the ring's radius: half the width of the arc's middle the lines are read on (between the two inner banners)
BAND = (0.75, 1.45)  # of the ring's radius: the rows above (or below) the middle the wall of that arc is looked for in
FOOT_LEVEL = 2.5     # px of the still: the feet's spread about their circle (95 of 100 columns) that the sheet calls level
SHARP = 0.6          # of the standing wall's own: how much of its tips' rise and fall a rising wall keeps at the least
STOOD = 120          # the ticks after the warning's end of the still of the standing wall (the driver's: the rise and 90)
RED = (200, 30, 30)


class Ride:
    """The stills of one ride of one ring in one window, by the ticks since the warning's end."""
    def __init__(self, side, subject, win):
        self.side, self.subject, self.win = side, subject, win
        self.facts = json.load(open(os.path.join(ROOT, f'out/work/floors/ring-game-{side}/FACTS-{subject}-middle.json')))
        self.rows = {f['since']: f for f in self.facts['stills'] if f['window'] == win}
        assert self.rows, (side, subject, win)
        self.pics = {}

    def pic(self, since):
        if since not in self.pics: self.pics[since] = np.asarray(Image.open(os.path.join(ROOT, self.rows[since]['file'])).convert('RGB')).astype(np.int16)
        return self.pics[since]

    def px(self, since, x, y):
        f = self.rows[since]
        v, k = f['view'], f['view']['pxPerL']
        return (x - (v['x'] - v['w'] / 2)) * k, (y - (v['y'] - v['h'] / 2)) * k

    def cut(self, since, box, zoom=1):
        """A panel: `box` in L about the ring's middle as the rules hold it (left, top, right, bottom), cut by the window."""
        f = self.rows[since]
        x0, y0 = self.px(since, f['ring']['x'] + box[0], f['ring']['y'] + box[1])
        x1, y1 = self.px(since, f['ring']['x'] + box[2], f['ring']['y'] + box[3])
        p = self.pic(since)
        a0, b0, a1, b1 = max(0, int(round(x0))), max(0, int(round(y0))), min(p.shape[1], int(round(x1))), min(p.shape[0], int(round(y1)))
        assert a1 - a0 > 8 and b1 - b0 > 8, ('the panel lies outside the window', self.win, since, box)
        im = Image.fromarray(p[b0:b1, a0:a1].astype(np.uint8))
        return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def fit_circle(xs, ys):
    """The circle nearest the points (least squares, algebraic): its middle and its radius."""
    A = np.column_stack([xs, ys, np.ones(len(xs))])
    c, *_ = np.linalg.lstsq(A, xs ** 2 + ys ** 2, rcond=None)
    cx, cy = c[0] / 2, c[1] / 2
    return cx, cy, float(np.sqrt(c[2] + cx ** 2 + cy ** 2))


def lines(ride, bare, since, lower):
    """The wall of one arc's middle, read from the still: per column its lowest and its highest px (None where no column holds wall)."""
    f = ride.rows[since]
    k, r = f['view']['pxPerL'], f['ring']['r']
    wall = np.abs(ride.pic(since) - bare.pic(since)).max(axis=2) > 0
    cx, cy = ride.px(since, f['ring']['x'], f['ring']['y'])
    sign = 1 if lower else -1
    ya, yb = sorted((cy + sign * BAND[0] * r * k, cy + sign * BAND[1] * r * k))
    y0, y1 = max(0, int(ya)), min(wall.shape[0], int(yb))
    x0, x1 = max(0, int(cx - ARC * r * k)), min(wall.shape[1], int(cx + ARC * r * k))
    part = wall[y0:y1, x0:x1]
    cols = np.nonzero(part.any(axis=0))[0]
    if len(cols) < (x1 - x0) * 0.5 or y1 - y0 < 8: return None
    rows = np.arange(part.shape[0])[:, None]
    low = np.where(part, rows, -1).max(axis=0)[cols] + y0
    high = np.where(part, rows, 10 ** 6).min(axis=0)[cols] + y0
    # a column whose wall touches the looked-at band's edge is cut by the window or by the band: not read
    keep = (low < y1 - 1) & (high > y0)
    return {'x': cols[keep] + x0, 'low': low[keep], 'high': high[keep], 'columns': int(keep.sum()), 'wall_px': int(part.sum())}


def foot(ride, bare, since, lower):
    """The feet of an arc's middle against their own circle: the foot of a stake is its lowest px (both halves stand upright)."""
    g = lines(ride, bare, since, lower)
    if g is None or g['columns'] < 40: return None
    xs, ys = g['x'].astype(float), g['low'].astype(float)
    cx, cy, rad = fit_circle(xs, ys)
    off = np.hypot(xs - cx, ys - cy) - rad
    k = ride.rows[since]['view']['pxPerL']
    return {'columns': g['columns'], 'circle_px': [round(cx, 1), round(cy, 1), round(rad, 1)], 'radius_L': round(rad / k, 3),
            'off_rms_px': round(float(np.sqrt((off ** 2).mean())), 2), 'off_95_of_100_px': round(float(np.percentile(np.abs(off), 95)), 2), 'off_most_px': round(float(np.abs(off).max()), 2)}


def tips(ride, bare, since, lower):
    """The tips' line of an arc's middle: how much it rises and falls from one column to the next, and how tall the wall stands."""
    g = lines(ride, bare, since, lower)
    if g is None or g['columns'] < 40: return None
    step = np.abs(np.diff(g['high'].astype(float)))[np.diff(g['x']) == 1]
    return {'columns': g['columns'], 'tips_rise_and_fall_px_a_column': round(float(step.mean()), 3), 'wall_tall_px_mean': round(float((g['low'] - g['high'] + 1).mean()), 2), 'wall_px': g['wall_px']}


def main():
    fault, seen = sys.argv[1], sys.argv[2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    sha = lambda b: hashlib.sha256(b).hexdigest()
    was_file = sha(p25.git_bytes(WAS, PAINTER)) if hasattr(p25, 'git_bytes') else sha(__import__('subprocess').run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', f'{WAS}:{PAINTER}'], cwd=ROOT, capture_output=True, check=True).stdout)
    now_file = sha(open(os.path.join(ROOT, PAINTER), 'rb').read())
    assert was_file != now_file
    subjects = {'boss': ("A BOSS'S RING", list(WINDOWS)), 'runner': ("A RUNNER'S RING", ['phoneUpright'])}
    numbers = {'made': 'python3 assets-src/walls-la1/proof38.py', 'tree': here, 'was': WAS, 'painter': {'file': PAINTER, 'before_sha256': was_file, 'after_sha256': now_file},
               'arc_of_the_radius': ARC, 'foot_level_px': FOOT_LEVEL, 'sharp_share': SHARP, 'rings': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rides = {}
    for subject, (_, wins) in subjects.items():
        for win in wins:
            a, b, bare = (Ride(s, subject, win) for s in ('was', 'now', 'bare'))
            rides[(subject, win)] = (a, b, bare)
            assert a.facts['painter']['sha256'] == was_file, 'the ride BEFORE served the painter of the tree WAS'
            assert b.facts['painter']['sha256'] == now_file and bare.facts['painter']['sha256'] == now_file, 'the rides AFTER and BARE served this tree\'s painter'
            assert a.facts['tree'] == b.facts['tree'] == bare.facts['tree'] and a.facts['seed'] == b.facts['seed'] == bare.facts['seed']
            assert not bare.rows[STOOD]['painterOwn'] and a.rows[STOOD]['painterOwn'] and b.rows[STOOD]['painterOwn'], 'the game\'s own painter, but in the bare ride'
            f0 = b.rows[STOOD]
            n = numbers['rings'].setdefault(subject, {})[win] = {'level': f0['level'], 'px_per_L': round(f0['view']['pxPerL'], 3), 'ring_as_the_rules_hold_it': {q: f0['ring'][q] for q in ('x', 'y', 'r', 'warningUntil', 'riseTicks')}, 'stills': {}}
            assert sorted(a.rows) == sorted(b.rows) == sorted(bare.rows)
            for since in sorted(a.rows):
                fa, fb, fz = a.rows[since], b.rows[since], bare.rows[since]
                for q in ('ring', 'view', 'fight'): assert fa[q] == fb[q] == fz[q], (subject, win, since, q, 'the three rides are not one')
                assert fa['counts']['shake'] == fb['counts']['shake'] == fz['counts']['shake']
                d = np.abs(a.pic(since) - b.pic(since)).max(axis=2)
                assert (d > 0).any(), f'{subject} {win} +{since}: before equals after pixel for pixel'
                wa, wb = (np.abs(r.pic(since) - bare.pic(since)).max(axis=2) > 0 for r in (a, b))
                # what differs before to after lies in the wall of one or the other: nothing else of the picture moved
                assert not (d > 0)[~(wa | wb)].any()
                row = n['stills'][since] = {'share_of_the_rise': round(min(1, since / f0['ring']['riseTicks']), 3), 'tick': fa['ring']['tick'], 'px_that_differ_before_to_after': int((d > 0).sum()),
                                            'wall_px': {'before': int(wa.sum()), 'after': int(wb.sum())}, 'gates_in_the_rules': len(fa['ring']['gates'])}
                for lower, arc in ((False, 'upper_arc'), (True, 'lower_arc')):
                    t = {s: tips(r, bare, since, lower) for (s, _), r in zip(SIDES, (a, b))}
                    if t['was'] and t['now']: row[arc] = {'tips': t}
            for lower, arc in ((False, 'upper_arc'), (True, 'lower_arc')):
                # the feet's line is claimed of the picket alone: a Runner's ring holds its gates in the arcs' middles, so it is not read there
                ft = {s: foot(r, bare, STOOD, lower) if subject == 'boss' else None for (s, _), r in zip(SIDES, (a, b))}
                if not (ft['was'] and ft['now']): continue
                n.setdefault('the_feet_standing', {})[arc] = ft
                assert ft['now']['off_95_of_100_px'] < ft['was']['off_95_of_100_px'] and ft['now']['off_95_of_100_px'] <= FOOT_LEVEL, (subject, win, arc, 'the feet are not level after', ft)
                # the rise: where the arc stands part up (its wall under SHARP-ish of its standing height before), the tips keep their points after
                stood = n['stills'][STOOD][arc]['tips']
                part = []
                for since, row in n['stills'].items():
                    t = row.get(arc, {}).get('tips')
                    if t is None or since >= f0['ring']['riseTicks']: continue
                    if t['was']['wall_tall_px_mean'] < 0.8 * stood['was']['wall_tall_px_mean']:
                        part.append(since)
                        assert t['now']['tips_rise_and_fall_px_a_column'] > t['was']['tips_rise_and_fall_px_a_column'], (subject, win, arc, since, t)
                        assert t['now']['tips_rise_and_fall_px_a_column'] >= SHARP * stood['now']['tips_rise_and_fall_px_a_column'], (subject, win, arc, since, t, stood)
                n.setdefault('the_rise', {})[arc] = {'stills_part_up': part}
                assert part, (subject, win, arc, 'no still shows this arc part up')
    json.dump(numbers, open('/tmp/g/p38/numbers.json', 'w'), indent=1)

    def said(subject, win):
        n = numbers['rings'][subject][win]
        out = [f"{subjects[subject][0]}, {WINDOWS[win]} ({n['level']}, {n['px_per_L']} px a L; the rules' ring of the radius {n['ring_as_the_rules_hold_it']['r']} L, the warning's end at tick {n['ring_as_the_rules_hold_it']['warningUntil']}, the rise {n['ring_as_the_rules_hold_it']['riseTicks']} ticks): "
               f"the three rides are one at all {len(n['stills'])} stills; each still before is NOT equal to the still after (px that differ: " + ', '.join(f"+{s} {r['px_that_differ_before_to_after']:,}" for s, r in n['stills'].items()) + "), and what differs lies in the wall alone."]
        for arc, ft in n.get('the_feet_standing', {}).items():
            word = 'the upper arc' if arc == 'upper_arc' else 'the lower arc'
            out.append(f"THE FEET of the standing wall, {word} ({ft['now']['columns']} columns): from their own circle BEFORE {ft['was']['off_rms_px']} px (root mean square), {ft['was']['off_95_of_100_px']} px in 95 of 100 columns, {ft['was']['off_most_px']} px at most; "
                       f"AFTER {ft['now']['off_rms_px']} px, {ft['now']['off_95_of_100_px']} px, {ft['now']['off_most_px']} px at most.")
            part = n['the_rise'][arc]['stills_part_up']
            st = n['stills'][STOOD][arc]['tips']
            if part:
                out.append(f"THE TIPS of {word} while it rises (their line's rise and fall, px a column; the standing wall's own {st['was']['tips_rise_and_fall_px_a_column']} before, {st['now']['tips_rise_and_fall_px_a_column']} after): "
                           + '; '.join(f"+{s}: before {n['stills'][s][arc]['tips']['was']['tips_rise_and_fall_px_a_column']} (the wall {n['stills'][s][arc]['tips']['was']['wall_tall_px_mean']} px tall), after {n['stills'][s][arc]['tips']['now']['tips_rise_and_fall_px_a_column']} ({n['stills'][s][arc]['tips']['now']['wall_tall_px_mean']} px tall)" for s in part) + '.')
        return ' '.join(out)

    fb = rides[('boss', 'wide')][1].facts
    gates = numbers['rings']['runner']['phoneUpright']['stills']
    first_gates = min(s for s, r in gates.items() if r['gates_in_the_rules'] > 0)
    last_none = max(s for s, r in gates.items() if r['gates_in_the_rules'] == 0)
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE WALL OF A BOSS'S RING OF LAND 1 AS THE GAME LAYS IT, BEFORE AND AFTER THE CUT FOOT. The twenty-ninth sheet's faults: \"the feet are as uneven as the tips (the sink moves the whole stake), so the picket's lower line is ragged against the band\" and "
         "\"while it rises each stake is its picture squashed from the foot\". The lead's ruling of Dec 5, 2026, 9:15 AM MT: a word of the contract, `cutFoot`, the share of a frame not drawn, taken from its foot; 12:52 PM MT: \"go on to the rings cutFoot, red first\". "
         "AFTER: what a stake is sunk is cut from its foot, so every foot stands on one line and the tips stay uneven; while the wall rises a stake comes up out of the ground at its own size, laid lower by what is hidden and that much cut; a banner hangs where it hangs and is shown from its spar down. "
         "No picture is scaled. No take was made. THE THIRTY-SEVENTH SHEET is kept for the fallen block laid by the game on the scene's T49."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE STAKES, THE BANNERS AND THE GATE ARE CUT BY SCRIPT (assets-src/walls-la1/ring.py through make.py) FROM THREE TAKES, generated, model {MODEL}: original/ring_stakes_t1.png (the twelve stakes), original/ring_banners_t1.png (the four blue banners), "
         "original/ring_gate_t1.png (a Runner's gate); the takes' bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. BY CODE: where each stands, how far it is sunk, the shade at a stake's foot, the rise (src/world/floors/ring-wall.ts; look.ts, RING_WALL). "
         "The band, the floor, the knight, the boss and all else are the game's."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {fb['tree']}: a merge on my machine, pushed nowhere, of agent/world-floors a9053b052a1bc0caceea4eef41a44f7b0e4c51a2 (the cut foot, on main 1fe21cdc332245c9fd7e1812825e96689e230025) with the contract's "
         "461e781b0cae4a9db5f65cb1a41830b628561fb8 and the scene's 203d22b9f3df925195fc84c1371d096a1607549b (their T48 hand-ins: the word `cutFoot`, the scene's sink that reads it, the wall's item listed by the scene). "
         f"This script ran on the tree {here}. BEFORE: the same tree with {PAINTER} as the tree {WAS} holds it (sha256 {was_file[:16]}...); AFTER and BARE: this tree's ({now_file[:16]}...); each ride's FACTS holds the sha256 of the file it served. "
         f"THE WALL IS LAID BY THE GAME: the rules lock the ring, the scene lists its item, the game's own painter lays it; the page lays nothing and names no painter (in the BARE ride alone it switches the wall's painter off). "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {fb['seed']}, the cap row `computer`, the knight kept alive by the rules' own test switch and standing in the ring's middle; LA1.3 (a Boss) and LA1.6 (the land's Runner). "
         f"Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()). {fb['browser']}, {fb['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "The wall is read back from the DRAWN picture: the px of a still that differ from the bare still of the same tick. " + ' '.join(said(s, w) for s, (_, wins) in subjects.items() for w in wins)
         + f" THE RUNNER'S GATES: the rules' ring holds no gate at any still of the rise (up to +{last_none}) and two from +{first_gates} on (the rules' state, STATED): the wall rises closed all round and the gates stand in it afterwards, whole, at one tick; the gates' own rise is never seen in the game."),
        ('THE MARGINS', "Each row sets BEFORE beside AFTER at one tick: `+N` is the ticks since the warning's end (the lock), from which the scene raises the wall. 100 percent is the still, not scaled; 300 percent is tripled, nearest px. No tick is drawn in a margin: the panels are cut about the ring's middle as the rules hold it."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + f" The faults, the legend and the proof stand on page 1. The pieces are cut by script from three takes (model {MODEL}; of the walls' takes 12 made, 12 kept working, 0 approved). The stills' tree {fb['tree']} (a merge on my machine of a9053b05 with the contract's and the scene's T48); "
                           f"BEFORE is the painter of the tree {WAS}. The wall is laid by the game. `+N`: ticks since the lock.")]

    def pair(subject, win, since, box, zoom, what):
        a, b, _ = rides[(subject, win)]
        return [(f"{what}, +{since}, {when}, {zoom * 100} percent", r.cut(since, box, zoom), []) for r, (_, when) in zip((a, b), SIDES)]

    R = {s: numbers['rings'][s][w]['ring_as_the_rules_hold_it']['r'] for s, w in (('boss', 'wide'), ('runner', 'phoneUpright'))}
    rb = R['boss']
    top = (-1.5, -rb - 1.45, 1.5, -rb + 0.25)          # the middle of the upper arc, in L about the ring's middle
    side = (-rb - 1.0, -1.3, -rb + 0.9, 1.3)            # the left side
    flag = (-0.42 * rb - 1.6, -rb - 1.2, -0.42 * rb + 1.3, -rb + 1.3)   # the upper left banners
    low = (-1.5, rb - 0.25, 1.5, rb + 1.5)              # the middle of the lower arc
    pages = [
        ('wide', [("THE STANDING WALL: the upper half of the ring, before and after, 100 percent", [pair('boss', 'wide', STOOD, (-rb - 1.2, -rb - 1.5, rb + 1.2, -rb * 0.45), 1, 'THE UPPER HALF')]),
                  ("THE FEET: the middle of the upper arc, standing, 300 percent", [pair('boss', 'wide', STOOD, top, ZOOM, 'THE FEET')]),
                  ("THE RISE, the far side first: the middle of the upper arc at three ticks, 300 percent", [pair('boss', 'wide', s, top, ZOOM, 'THE RISE') for s in (3, 6, 9)]),
                  ("THE RISE at the ring's left side, 300 percent", [pair('boss', 'wide', s, side, ZOOM, 'THE LEFT SIDE') for s in (12, 15)]),
                  ("THE BANNERS unroll: the upper left pair, 300 percent", [pair('boss', 'wide', s, flag, ZOOM, 'THE BANNERS') for s in (9, 12)])]),
        ('phoneUpright', [("THE STANDING WALL: the upper arc and the lower, before and after, 100 percent", [pair('boss', 'phoneUpright', STOOD, (-rb - 0.2, -rb - 1.5, rb + 0.2, -rb * 0.62), 1, 'THE UPPER ARC'), pair('boss', 'phoneUpright', STOOD, (-rb - 0.2, rb * 0.62, rb + 0.2, rb + 1.6), 1, 'THE LOWER ARC')]),
                          ("THE FEET: the middle of the upper arc and of the lower, standing, 300 percent", [pair('boss', 'phoneUpright', STOOD, (-1.0, -rb - 1.45, 1.0, -rb + 0.25), ZOOM, 'THE FEET, THE UPPER ARC') + pair('boss', 'phoneUpright', STOOD, (-1.0, rb - 0.25, 1.0, rb + 1.5), ZOOM, 'THE FEET, THE LOWER ARC')]),
                          ("THE RISE: the middle of the upper arc (the far side, first) and of the lower (the near side, last), 300 percent",
                           [pair('boss', 'phoneUpright', s, (-1.0, -rb - 1.45, 1.0, -rb + 0.25), ZOOM, 'THE UPPER ARC') + pair('boss', 'phoneUpright', t, (-1.0, rb - 0.25, 1.0, rb + 1.5), ZOOM, 'THE LOWER ARC') for s, t in ((3, 21), (6, 24), (9, 27))]),
                          (f"A RUNNER'S RING (LA1.6): the top of the ring at the rise's end (+{last_none}: the rules hold no gate yet) and after it (+{first_gates}: the gates stand), 100 percent",
                           [pair('runner', 'phoneUpright', last_none, (-3.2, -R['runner'] - 1.9, 3.2, -R['runner'] + 0.6), 1, "THE RUNNER'S RING, ITS TOP"), pair('runner', 'phoneUpright', first_gates, (-3.2, -R['runner'] - 1.9, 3.2, -R['runner'] + 0.6), 1, "THE RUNNER'S RING, ITS TOP")])]),
    ]
    for old in os.listdir(p35.OUT):
        if 'thirty-eighth sheet' in old: os.remove(os.path.join(p35.OUT, old))
    for i, (win, blocks) in enumerate(pages):
        title = f"Dusk Knight - Working - The ring's wall laid by the game, its level foot and its rise by the cut foot, before and after, main 1fe21cdc with T48 - thirty-eighth sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if i == 0 else short(f"{WINDOWS[win]}."), [(f"{WINDOWS[win]}: {h}", rows) for h, rows in blocks], title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'thirty-eighth-sheet.json'), 'w'), indent=1)
    for s, (_, wins) in subjects.items():
        for w in wins: print(said(s, w))


if __name__ == '__main__':
    main()
