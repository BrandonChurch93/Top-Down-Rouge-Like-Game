#!/usr/bin/env python3
"""
THE PLAGUE MIRE AS THE GAME DRAWS IT, base and evolved (the Drowned Fen), the sheet for the lead's look (his
order of Dec 9, 2026, 9:11 AM MT, 3: "computer and upright phone at true size; palest paving and darkest floor;
alone, in a crowd and inside a foes danger mark; two base pools on one spot; two Fen pools touching and two
lying over one another; the Fens growth at its opening, its middle and its end; and the most pools the plan
allows at once (l.954) in one crowd").

  python3 assets-src/fx-mire/mire_sheet.py out/work/mire/cells --main 988badfc --let-go out/work/mire/let-go.json --out assets-src/fx-mire/proof [--rev 2 --head <sha>]

Reads the cells cut by assets-src/fx-falcon/falcon_stills.py from TWO builds of the game's own page at the same
steps of the same rides: <cells>/with and <cells>/with_most (the look's name off the list of looks that wait,
the two frames of fx-mire laid in the common pack by the packer's own code, the name on the scene's list of
ground looks) and <cells>/bare, <cells>/bare_most (THE TWIN: the same build with one line set in the painter so
that it lays nothing: the floor, the bodies and every other paint as in the first, and no pool). FROM REV 2
<cells>/with and <cells>/with_most are the head as it is committed (the name off the list, the two frames read
from the shared pack of the tree, the scene's own listing) and the twin a scratch of that head with the same one
line; the script breaks if the pages' own records say otherwise. --let-go names
the file of mire_let_go.py: the pools the rules have let go, which the scene shows a short time more.
PROVES before a leaf is written, and breaks if a proof fails:
  1. no two cells shown are equal pixel for pixel, and every cell shown differs from its twin without the look;
  2. each still stood at the step and the world tick the ride's own reading names, on a screen of the level,
     its state held against the ride by the page; the twin stood at the same step of the same ride, cut by the
     same box;
  3. THE STAIN IS MEASURED ON THE STILL. Laid: the pixels that differ from the twin by more than SEEN on a
     channel. (i) The laid pixels that lie outside every circle the scene shows on that step (the rules' open
     pools, those in their tell, those let go), 2 px of grace: 0 wanted, the size and the place in one count.
     (ii) The edge of every open pool, read in ARCS arcs wherever no other circle comes into the arc, the arc
     lies whole in the cell and nothing covers the pool in it: the farthest ring of one pixel of which half or
     more is laid, as a share of the rules' radius. (iii) Of a pool read in every arc: its own middle (the first
     wave of its edge round the circle) against the rules' place, the offset, 0 wanted.
     A picture in which fewer than a third of the open circles' pixels are laid is FAINT OR COVERED: it is not
     read for the place and is named with its raw offset (the middle of what is laid against the middle of the
     circles); the script breaks when more than a tenth of a window's pictures are. The welling column (the pool
     on its way up, smaller than its circle by the painter's own pick) and the last column (the pool let go)
     claim no place.
  4. THE CAP (BALANCE-weapons.md l.1211) ON THE STILL: no pixel of the whole cell differs from its twin by more
     than the cap's share of the farthest any paint can stand from that floor (a paint at opacity a moves a
     pixel by at most a times its distance to black or white), SLACK of 255 allowed for the page's rounding;
     the count over is printed (0 wanted).
  5. THE JOIN (the lead's two conditions): where a pool's edge runs inside another pool, the light of the band
     the base pool's rim stands in against the light on its two sides (the Fen: 0 wanted, no rim inside the
     stain; the base pool: its rim seen); and how far the stain stands off its floor where two pools lie over
     one another against one pool alone.
Then the leaves: a floor, a window and a form a leaf; a case a row; a step of the pool's life a column; every
cell at the window's own pixels. A leaf is a JPG at the highest quality that stays under 3,000,000 B.
"""
import glob
import hashlib
import json
import math
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src/fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, LIMIT, PARTNER, WARN, FLOOR_NAME, FLOOR_WORDS, WINDOW_WORDS, fit_text, head_of  # noqa: E402

SEEN = int(os.environ.get('MIRE_SEEN', '6'))  # PICK: a pixel is the look's where it differs from the twin by more than this of 255 on a channel
ARCS = 24     # PICK: a pool's edge is read in this many arcs
ARC_FROM, ARC_TO = 0.6, 1.2  # PICK, of the rules' radius: an arc is read from here to here
SLACK = 3     # PICK, of 255: the rounding of the page's blend allowed over the cap's bound
BIG = 3       # PICK: the enlargement of the two close cells
CROWD = 3     # PICK: a row is named IN A CROWD from this many bodies in the pool
CASES = ['alone', 'crowd', 'mark', 'same', 'touch', 'over']
CASE_WORDS = {'alone': 'ALONE', 'crowd': 'IN A CROWD', 'mark': "IN A FOE'S DANGER MARK", 'same': 'TWO POOLS ON ONE SPOT', 'touch': 'TWO POOLS TOUCHING', 'over': 'POOLS LYING OVER ONE ANOTHER', 'most': 'THE MOST POOLS AT ONCE'}
COLS = ['welling', 'opens', 'bubbles', 'middle', 'last', 'after']
COL_WORDS = {'welling': 'welling up, a third into its tell', 'opens': 'it opens (its first tick)', 'bubbles': 'before its second tick, the bubbles full', 'middle': 'the middle of its life',
             'last': 'its last tick', 'after': 'let go, 3 steps after'}
PLACED = ('opens', 'bubbles', 'middle', 'last')
FORM_WORDS = {'base': 'base', 'evolved': 'evolved (the Drowned Fen)'}


def named():
    """The numbers the measure needs, each read by name: the plan's from src/data, the cut's from its index."""
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    index = json.load(open(os.path.join(HERE, 'pieces/index.json')))
    kinds = open(os.path.join(ROOT, 'src/scenes/level/kinds.ts')).read()
    kept_s = float(re.search(r'^export const SHAPE_KEPT_S = ([0-9.]+);$', kinds, re.M).group(1))
    hz = settings['sim_step_hz']['value']
    return {'keptTicks': (round(kept_s * 1000) * hz + 999) // 1000,   # src/sim/contract/ticks.ts, ticksAtRate
            'most': settings['weapon_ground_alpha_max']['value'], 'inMark': settings['effect_in_mark_alpha']['value'], 'maxPools': settings['w_mire_max_pools']['value'],
            'rimOfRadius': index['pool']['rimOfRadius'], 'fenWholeTo': index['fen']['wholeOutToPx'] / index['partRadiusPx'], 'inside': index['pool']['inside']}


def save_under(im, path):
    for q in range(95, 39, -1):
        im.save(path, 'JPEG', quality=q, subsampling=0 if q >= 80 else 1, optimize=True)
        if os.path.getsize(path) <= LIMIT - 40_000:
            return q
    raise SystemExit(f'mire sheet: {path} does not come under {LIMIT} B at any quality kept')


def load(src, which):
    cells, pages = [], {}
    for f in sorted(glob.glob(os.path.join(src, which, '*.cells.json'))):
        d = json.load(open(f))
        pages[os.path.basename(f)[:-len('.cells.json')]] = d['page']
        for c in d['cells']:
            c['_dir'] = os.path.join(src, which)
            cells.append(c)
    return cells, pages


def circles(c, let_go=None, kept=0):
    """The circles the rules list for the weapon on the cell's step, in the cell's own pixels: (x, y, r, phase, own);
    and, phase 'let go', those the rules listed last within the scene's kept time before it (the scene shows them still)."""
    p = c['pool']
    s = c['pxPerL']
    sy = c['stillSize'][1] / p['view']['h']
    ex, ey = c['place']
    at = lambda X, Y: (ex + (X - p['x']) * s, ey + (Y - p['y']) * sy)
    out = []
    if c['case'] != 'most' and c['col'] != 'after':
        own = p['pool'] if 'pool' in p else [p['x'], p['y'], c['r']]
        out.append((*at(own[0], own[1]), own[2] * s, 'tell' if c['col'] == 'welling' else 'live', True))
    for o in p['others']:
        out.append((*at(o[2], o[3]), o[4] * s, o[1], False))
    listed = {o[0] for o in p['others']} | ({c['dive'].get('id')} if c['case'] != 'most' and c['col'] != 'after' else set())
    for q in (let_go or {}).get(f"{c['level']}|{c['window']}", {}).get('pools', []):
        if q[0] not in listed and q[5] < c['tick'] <= q[5] + kept + 1:
            out.append((*at(q[1], q[2]), q[3] * s, 'let go', False))
    return out


def main():
    src = sys.argv[1]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    # --rev N --head <sha>: the sheet of a later rev (rev 2: the look off the list of looks that wait, the frames from the shared pack). The leaves'
    # names say the rev and the record is mire-in-game-rev<N>.measures.json; the rev before stands untouched.
    rev = int(sys.argv[sys.argv.index('--rev') + 1]) if '--rev' in sys.argv else 1
    head_sha = sys.argv[sys.argv.index('--head') + 1] if '--head' in sys.argv else None
    if rev > 1 and not head_sha:
        raise SystemExit('mire sheet: --rev over 1 needs --head <sha>')
    stem = 'mire-in-game' if rev == 1 else f'mire-in-game-rev{rev}'
    os.makedirs(out, exist_ok=True)
    n = named()
    let_go = json.load(open(sys.argv[sys.argv.index('--let-go') + 1]))
    records, pages = [], {}
    twins = {}
    for which, bare in (('with', 'bare'), ('with_most', 'bare_most')):
        cs, pages[which] = load(src, which)
        ts, pages[bare] = load(src, bare)
        records += cs
        for t in ts:
            twins[(bare, t['file'])] = t
        for c in cs:
            c['_twin'] = twins.get((bare, c['file']))
    if rev > 1:
        for which in ('with', 'with_most'):
            for tag, page in pages[which].items():
                if page['dirty'] or not page['commit'].startswith(head_sha):
                    raise SystemExit(f"mire sheet: the stills of {which}/{tag} are of {page['commit']} (dirty: {page['dirty']}), not of the head {head_sha} as it is committed")
        for which in ('bare', 'bare_most'):
            for tag, page in pages[which].items():
                if not page['dirty']:
                    raise SystemExit(f'mire sheet: the twin {which}/{tag} is not of a scratch')
    # A row that is the same pool as a row above it, and a crowd of fewer than CROWD bodies, are not shown twice: named on the leaf instead.
    dropped = {}
    lifeof = lambda c: (c['level'], c['window'], c['form'], c['dive'].get('id'))
    for key in sorted({(c['level'], c['window'], c['form']) for c in records}):
        mine = [c for c in records if (c['level'], c['window'], c['form']) == key and c['case'] != 'most']
        row = lambda case: [c for c in mine if c['case'] == case]
        ids = {case: lifeof(row(case)[0]) for case in CASES if row(case)}
        most_in = max([c['pool'].get('inside') or 0 for c in row('crowd')] or [0])
        if 'crowd' in ids and (most_in < CROWD or ids['crowd'] == ids.get('alone')):
            dropped.setdefault(key, []).append(f"in a crowd (the most bodies in an unmarked pool of this ride, whole in the window: {most_in})")
            records = [c for c in records if c not in row('crowd')]
        if 'alone' in ids and ids['alone'] == ids.get('touch'):
            dropped.setdefault(key, []).append('alone (the pool that stands most alone in this ride is the first of the row TWO POOLS TOUCHING)')
            records = [c for c in records if c not in row('alone')]
    seen = {}
    for c in records:
        t = c['_twin']
        if t is None:
            raise SystemExit(f"mire sheet: {c['file']} has no twin without the look")
        # 2. The page's own word, and the twin's.
        for k in ('step', 'tick', 'replaySha256', 'cut', 'stillSize'):
            if c[k] != t[k]:
                raise SystemExit(f"mire sheet: {c['file']}: the twin's {k} is {t[k]}, not {c[k]}")
        for who in (c, t):
            if who['screen'] not in ('hud', 'boss_bar', 'boss_warning'):
                raise SystemExit(f"mire sheet: {who['file']} was kept on the screen {who['screen']}")
            if who['stateEqual'] is None:
                raise SystemExit(f"mire sheet: {who['file']}: the page's state was not held against the ride")
        rgb = np.asarray(Image.open(os.path.join(c['_dir'], c['file'])).convert('RGB'))
        bare = np.asarray(Image.open(os.path.join(t['_dir'], t['file'])).convert('RGB'))
        c['_rgb'] = rgb
        # 1. No two cells equal; the cell differs from its twin.
        key = hashlib.sha256(rgb.tobytes()).hexdigest() + str(rgb.shape)
        if key in seen:
            raise SystemExit(f"mire sheet: {c['file']} and {seen[key]} are equal pixel for pixel")
        seen[key] = c['file']
        c['pixelsSha256'] = key[:64]
        c['twinPixelsSha256'] = hashlib.sha256(bare.tobytes()).hexdigest()
        signed = rgb.astype(int) - bare.astype(int)
        diff = np.abs(signed).max(axis=2)
        c['differPx'] = int((diff > 0).sum())
        if c['differPx'] == 0:
            raise SystemExit(f"mire sheet: {c['file']} is its twin without the look, pixel for pixel")
        # 3. The stain measured on the still.
        H, W = diff.shape
        yy, xx = np.mgrid[0:H, 0:W]
        cs = circles(c, let_go, n['keptTicks'])
        c['letGo'] = sum(1 for q in cs if q[3] == 'let go')
        gaps = [np.hypot(xx + 0.5 - x, yy + 0.5 - y) for x, y, r, _, _ in cs]
        union = np.zeros((H, W), bool)   # the open pools' circles
        every = np.zeros((H, W), bool)   # every circle the scene shows: open, in its tell, let go; 2 px of grace
        for g, (x, y, r, phase, own) in zip(gaps, cs):
            every |= g <= r + 2
            if phase == 'live':
                union |= g <= r
        laid = diff > SEEN
        c['laidPx'] = int(laid.sum())
        c['laidOutsideEveryCircle'] = int((laid & ~every).sum())
        c['circles'] = [[round(x, 2), round(y, 2), round(r, 2), phase, own] for x, y, r, phase, own in cs]
        region = union
        m = {'circlesPx': int(region.sum()), 'inCircles': int((laid & region).sum())}
        placed = c['case'] == 'most' or c['col'] in PLACED
        if not placed or region.sum() == 0:
            m['read'] = None
        else:
            m['read'] = bool(m['inCircles'] >= m['circlesPx'] / 3)
            if m['inCircles'] > 0:
                ys, xs = np.nonzero(laid & region)
                wy, wx = np.nonzero(region)
                off = [float(xs.mean() - wx.mean()), float(ys.mean() - wy.mean())]
                m.update({'rawOffset': off, 'rawOffsetPx': math.hypot(*off)})
        # THE EDGE OF EVERY OPEN POOL, arc by arc: an arc is read where no other circle comes into it, it lies whole in the cell and nothing covers
        # the pool in it (four fifths of its pixels from ARC_FROM to 0.8 of the radius are laid). The edge: the farthest ring of one pixel of which
        # half or more is laid. A pool read in every arc gives its own middle (the first wave of its edge round the circle) and its own radius.
        pools = []
        if placed and m['read']:
            for i, (g, (x, y, r, phase, own)) in enumerate(zip(gaps, cs)):
                if phase != 'live':
                    continue
                others = np.zeros((H, W), bool)
                for k, (gk, q) in enumerate(zip(gaps, cs)):
                    if k != i and math.hypot(q[0] - x, q[1] - y) > 0.02 * r:
                        others |= gk <= q[2] + 3
                    elif k != i and q[3] != 'live':
                        others |= gk <= q[2] + 3
                ring = (g >= ARC_FROM * r) & (g <= ARC_TO * r)
                arc = (np.floor((np.arctan2(yy + 0.5 - y, xx + 0.5 - x) + math.pi) / (2 * math.pi) * ARCS).astype(int) % ARCS)
                edges = {}
                for a in range(ARCS):
                    lo, hi = -math.pi + a * 2 * math.pi / ARCS, -math.pi + (a + 1) * 2 * math.pi / ARCS
                    if any(not (0 <= x + ARC_TO * r * math.cos(t) <= W and 0 <= y + ARC_TO * r * math.sin(t) <= H) for t in (lo, (lo + hi) / 2, hi)):
                        continue
                    here = ring & (arc == a)
                    if (here & others).any():
                        continue
                    inner = here & (g <= 0.8 * r)
                    if inner.sum() == 0 or laid[inner].mean() < 0.8:
                        continue
                    bins = np.floor(g[here]).astype(int)
                    share = np.bincount(bins, weights=laid[here].astype(float)) / np.maximum(np.bincount(bins), 1)
                    full = np.nonzero(share >= 0.5)[0]
                    edges[a] = float(full.max() + 1) / r
                if not edges:
                    continue
                pool = {'own': own, 'arcs': len(edges), 'edgeLeast': min(edges.values()), 'edgeMost': max(edges.values()), 'edgeMean': float(np.mean(list(edges.values())))}
                if len(edges) == ARCS:
                    mid = [-math.pi + (a + 0.5) * 2 * math.pi / ARCS for a in range(ARCS)]
                    off = [2 / ARCS * sum(edges[a] * r * math.cos(mid[a]) for a in range(ARCS)), 2 / ARCS * sum(edges[a] * r * math.sin(mid[a]) for a in range(ARCS))]
                    pool.update({'middleOff': off, 'middleOffPx': math.hypot(*off)})
                pools.append(pool)
        m['pools'] = pools
        c['measured'] = m
        lum = 0.2126 * bare[..., 0] + 0.7152 * bare[..., 1] + 0.0722 * bare[..., 2]
        lit = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
        c['floorLight'] = float(np.median(lum))
        c['changeInCircles'] = float(diff[region].mean()) if region.any() else 0.0
        # 4. The cap's bound.
        far = np.maximum(bare, 255 - bare).astype(float)
        over = (np.abs(signed) > n['most'] * far + SLACK).any(axis=2)   # the whole cell: the pools let go and the bubbles too
        c['overTheCapPx'] = int(over.sum())
        c['mostOfTheCap'] = float((np.abs(signed) / (n['most'] * far)).max())
        # 5. The join: every pair of open pools of which one's edge runs inside the other.
        joins = []
        live = [(g, q) for g, q in zip(gaps, cs) if q[3] == 'live']
        rim = n['rimOfRadius']
        for i, (ga, a) in enumerate(live):
            for j, (gb, b) in enumerate(live):
                if i == j:
                    continue
                d = math.hypot(a[0] - b[0], a[1] - b[1])
                if d < 0.02 * a[2] or d >= a[2] + b[2]:
                    continue
                # a's hidden edge: inside b well away from b's own edge, and clear of every third circle's band of a rim
                third = np.zeros((H, W), bool)
                for k, (gk, q) in enumerate(live):
                    if k not in (i, j):
                        third |= np.abs(gk - q[2] * (1 - rim / 2)) <= q[2] * rim / 2 + 2
                within = (gb <= b[2] * (1 - 2 * rim)) & ~third
                on = within & (ga >= a[2] * (1 - rim)) & (ga <= a[2])
                inner = within & (ga >= a[2] * (1 - 3 * rim)) & (ga <= a[2] * (1 - 1.5 * rim))
                outer = within & (ga >= a[2] + 2) & (ga <= a[2] * (1 + 1.5 * rim))
                if min(on.sum(), inner.sum(), outer.sum()) < 150:
                    continue
                joins.append({'gapOfRadii': d / (a[2] + b[2]), 'rimBandPx': int(on.sum()), 'rimLight': float(lit[on].mean()), 'insideLight': float(lit[inner].mean()), 'outsideLight': float(lit[outer].mean()),
                              'rimStandsOut': float(abs(lit[on].mean() - (lit[inner].mean() + lit[outer].mean()) / 2)),
                              'twinRimStandsOut': float(abs(lum[on].mean() - (lum[inner].mean() + lum[outer].mean()) / 2))})
        c['joins'] = joins
        # how far the stain stands off its floor where two or more open pools lie over one another, and where one lies alone (each well inside its circles)
        deep = [g <= q[2] * (1 - 2 * rim) for g, q in live]
        any_edge = np.zeros((H, W), bool)
        for g, q in live:
            any_edge |= (g > q[2] * (1 - 2 * rim)) & (g <= q[2] + 2)
        count = np.sum(deep, axis=0) if deep else np.zeros((H, W), int)
        one = (count == 1) & ~any_edge
        two = (count >= 2) & ~any_edge
        c['standsOff'] = {'onePoolPx': int(one.sum()), 'onePool': float(diff[one].mean()) if one.sum() >= 150 else None, 'twoOrMorePx': int(two.sum()), 'twoOrMore': float(diff[two].mean()) if two.sum() >= 150 else None}

    covered = {}
    for c in records:
        if c['measured']['read'] is not None:
            covered.setdefault(c['window'], []).append(not c['measured']['read'])   # a window's pictures, as the rule says it
    for key, flags in sorted(covered.items()):
        print(f'mire sheet: {key}: {sum(flags)} of {len(flags)} pictures faint or covered')
    reads = [c for c in records if c['measured']['read']]
    edges = {}
    for form in ('base', 'evolved'):
        ps = [(c, q) for c in reads if c['form'] == form for q in c['measured']['pools']]
        if not ps:
            continue
        whole = [q for _, q in ps if 'middleOffPx' in q]
        e = {'pictures': len({c['file'] for c, _ in ps}), 'pools': len(ps), 'arcs': sum(q['arcs'] for _, q in ps), 'edgeLeast': min(q['edgeLeast'] for _, q in ps), 'edgeMost': max(q['edgeMost'] for _, q in ps),
             'edgeMean': float(np.average([q['edgeMean'] for _, q in ps], weights=[q['arcs'] for _, q in ps])), 'poolsReadInEveryArc': len(whole)}
        line = f"mire sheet: {form}: the open pools' edge read in {e['arcs']} arcs of {e['pools']} pools in {e['pictures']} pictures: {e['edgeLeast']:.3f} to {e['edgeMost']:.3f} of the rules' radius, mean {e['edgeMean']:.3f}"
        if whole:
            e.update({'worstMiddleOffPx': max(q['middleOffPx'] for q in whole), 'meanMiddleOffPx': float(np.mean([q['middleOffPx'] for q in whole])),
                      'radiusLeast': min(q['edgeMean'] for q in whole), 'radiusMost': max(q['edgeMean'] for q in whole)})
            line += f"; {len(whole)} pools read in every arc: their middle off the rules' place worst {e['worstMiddleOffPx']:.2f} px, mean {e['meanMiddleOffPx']:.2f} px (0 wanted), their radius {e['radiusLeast']:.3f} to {e['radiusMost']:.3f} of the rules'"
        else:
            line += '; no pool read in every arc: the middle of no pool of this form is read'
        edges[form] = e
        print(line)
    placed_cells = [c for c in records if c['measured']['read'] is not None]
    outside = {'pictures': len(placed_cells), 'px': sum(c['laidOutsideEveryCircle'] for c in placed_cells), 'picturesWithAny': sum(1 for c in placed_cells if c['laidOutsideEveryCircle']),
               'mostInOne': max(c['laidOutsideEveryCircle'] for c in placed_cells)}
    print(f"mire sheet: laid outside every circle the scene shows: {outside['px']} px in {outside['picturesWithAny']} of {outside['pictures']} pictures, the most in one {outside['mostInOne']} (0 wanted)")
    cap = {'pictures': len(records), 'overPx': sum(c['overTheCapPx'] for c in records), 'picturesOver': sum(1 for c in records if c['overTheCapPx']), 'most': max(c['mostOfTheCap'] for c in records)}
    print(f"mire sheet: the cap's bound: {cap['overPx']} px over it in {cap['picturesOver']} of {cap['pictures']} pictures; the most a pixel moved: {cap['most']:.3f} of the bound")
    join = {}
    for form in ('base', 'evolved'):
        js = [j for c in records if c['form'] == form for j in c['joins']]
        if js:
            join[form] = {'edges': len(js), 'rimStandsOut': {'least': min(j['rimStandsOut'] for j in js), 'median': float(np.median([j['rimStandsOut'] for j in js])), 'most': max(j['rimStandsOut'] for j in js)}}
            print(f"mire sheet: {form}: {len(js)} edges of a pool inside another: the rim's band against its two sides: {join[form]['rimStandsOut']['least']:.1f} to {join[form]['rimStandsOut']['most']:.1f} of 255, median {join[form]['rimStandsOut']['median']:.1f}")
        st = [c['standsOff'] for c in records if c['form'] == form and c['standsOff']['onePool'] is not None and c['standsOff']['twoOrMore'] is not None and not c['marks'] and c['case'] != 'mark']
        if st:
            ratio = [s['twoOrMore'] / s['onePool'] for s in st if s['onePool'] > 0]
            join[form + ', off the floor'] = {'pictures': len(st), 'twoOverOne': {'least': min(ratio), 'median': float(np.median(ratio)), 'most': max(ratio)}}
            print(f"mire sheet: {form}: {len(st)} pictures hold both: the change where two or more pools lie over one another against one pool alone: {min(ratio):.2f} to {max(ratio):.2f} times, median {np.median(ratio):.2f}")
    print(f"mire sheet: {len(records)} cells, none equal to another, each unlike its twin: the fewest pixels that differ {min(c['differPx'] for c in records)}")
    bad = {str(k): f for k, f in covered.items() if sum(f) > len(f) / 10}
    if bad and '--faint' not in sys.argv:
        raise SystemExit(f"mire sheet: BROKEN: more than a tenth of the pictures are faint or covered in {', '.join(bad)}")

    leaves = []
    groups = {}
    for c in records:
        groups.setdefault((c['level'], c['window'], c['form']), []).append(c)
    for (level, window, of), cells in sorted(groups.items()):
        lives = [c for c in cells if c['case'] != 'most']
        most = next((c for c in cells if c['case'] == 'most'), None)
        cw, ch = lives[0]['cut'][2], lives[0]['cut'][3]
        rows = [case for case in CASES if any(c['case'] == case for c in lives)]
        wanted = [k for k in CASES if (k == 'same') == (of == 'base') or k in ('alone', 'crowd', 'mark')]
        gone = dropped.get((level, window, of), [])
        missing = [CASE_WORDS[case].lower() for case in wanted if case not in rows and not any(g.startswith(CASE_WORDS[case].lower()) for g in gone)] + gone
        strip, gap = 92, 6
        W = len(COLS) * cw + (len(COLS) - 1) * gap
        title = f"DUSK KNIGHT  ·  THE PLAGUE MIRE AS THE GAME DRAWS IT, {FORM_WORDS[of].upper()}  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size"
        lights = [c['floorLight'] for c in cells]
        alone = next((c for c in lives if c['case'] == 'alone' and c['col'] == 'opens'), None)
        lines = [
            ((f"The game's own built page, my head over main {main_sha} with the look's name off the list of looks that wait, the two frames of its part (fx-mire) laid in the common pack by the packer's own code, and the name set on the scene's list of ground looks (asked of the scene builder Dec 9, 2026, 7:43 AM MT; his sha is pushed and not yet taken, and nothing here stands on it): a scratch, never pushed. The ride: the kit's rider on seed 20261202 with the Plague Mire in the first slot, kept alive by the tests' own switch. THE TWIN each cell was held against, at the same step of the same ride: the same build with the painter laying nothing." if rev == 1 else f"REV {rev}: THE LOOK OFF THE LIST OF LOOKS THAT WAIT. The game's own built page of my head {head_sha} over main {main_sha}, as it is committed (the page's record says the commit, not dirty): the pool and the Fen's surface are read from the shared pack of the tree (public/assets/common) and the scene lists the pools among its ground looks, in the one capped layer under the bodies. The ride: the kit's rider on seed 20261202 with the Plague Mire in the first slot, kept alive by the tests' own switch. THE TWIN each cell was held against, at the same step of the same ride: a scratch of the same head with one line set in the painter so that it lays nothing. A WORKING LOOK: none is called finished before Brandon has approved the look sample."), INK),
            (f"Every cell is the window's own pixels about the place the rules list for the pool on that step (a pair's row: about the middle of the two pools), at no other scale. The leaf is a JPG for its size limit; the cells' own pixels are held by sha256 in {stem}.measures.json. The floor's light in these cells (the middle pixel of the twin, of 255): {min(lights):.0f} to {max(lights):.0f}.", DIM),
            ("A row is ONE pool at six steps of its life. Over each cell: the step and world tick, the rank, the scale; the bodies in the pool and the marks its middle lies in; the pools of the weapon the rules list on that step. " + ("THE FEN STANDS ALONE IN NO RIDE HERE: two casts of four pools stand open at once and the place rule (BALANCE-weapons.md l.953) lays a cast's pools 1.5 radius apart or on one spot, so every pool touches another; the row ALONE is the pool whose nearest neighbour lies farthest." if of == 'evolved' and (alone is None or any(q[4] is False and math.hypot(q[0] - alone['circles'][0][0], q[1] - alone['circles'][0][1]) < q[2] + alone['circles'][0][2] for q in alone['circles'][1:])) else ''), DIM),
            (f"laid = pixels that differ from the twin by more than {SEEN} of 255;  outside = laid pixels outside every circle the scene shows on that step, open, in its tell or let go (0 wanted: size and place in one count);  edge = of the open pools, read in {ARCS} arcs wherever no other circle comes into the arc and nothing covers the pool there: the farthest ring of which half is laid, as a share of the rules' radius;  middle off = of a pool read in every arc, its own middle from its edge against the rules' place (0 wanted);  cap = the most a pixel of the cell moved, as a share of what a paint at the plan's most opacity ({n['most']}) can move it (1.00 wanted or under; {SLACK} of 255 allowed for rounding);  FAINT OR COVERED = under a third of the open circles' pixels laid.", DIM),
            ((f"Not on this leaf (the ride holds no such pool whole inside the window, or as said): {'; '.join(missing)}." if missing else "Every case asked of the form is on this leaf; the other form has its own leaf."), DIM),
            (PARTNER, INK),
        ]
        laid, hfont, head = head_of(lines, W)
        mh = most['cut'][3] if most else 0
        H = head + len(rows) * (strip + ch + gap) + (strip + mh if most else 0)
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        for t, ink, ty in laid:
            dr.text((16, ty), t, font=hfont, fill=ink)

        def words(c):
            m = c['measured']
            cap_w = f"cap {c['mostOfTheCap']:.2f}" + (f" ({c['overTheCapPx']} px over)" if c['overTheCapPx'] else '')
            if m['read'] is None:
                return f"MEASURED: {c['laidPx']} px laid (no place claimed: {'the pool is welling up' if c['col'] == 'welling' else 'the pool let go goes out'}); {cap_w}", INK
            if m['read']:
                ps = m['pools']
                edge = f"edge {min(q['edgeLeast'] for q in ps):.2f} to {max(q['edgeMost'] for q in ps):.2f} in {sum(q['arcs'] for q in ps)} arcs" if ps else 'no arc free to read'
                whole = [q for q in ps if 'middleOffPx' in q]
                mid = f"; middle off {max(q['middleOffPx'] for q in whole):.1f} px" if whole else ''
                return f"MEASURED: outside {c['laidOutsideEveryCircle']} px; {edge}{mid}; laid {m['inCircles'] / m['circlesPx']:.0%} of the circles; {cap_w}", INK
            if 'rawOffsetPx' in m:
                return f"MEASURED: FAINT OR COVERED, not read: raw offset {m['rawOffsetPx']:.1f} px, {m['inCircles']} of {m['circlesPx']} px laid; {cap_w}", WARN
            return f"MEASURED: FAINT OR COVERED, not read: no pixel laid in the circles ({c['laidPx']} px laid in the cell)", WARN

        for ri, case in enumerate(rows):
            line = sorted([c for c in lives if c['case'] == case], key=lambda c: c['n'])
            y = head + ri * (strip + ch + gap)
            for c in line:
                x = COLS.index(c['col']) * (cw + gap)
                l1 = f"{'BASE' if of == 'base' else 'THE FEN'} · {CASE_WORDS[case]} · {COL_WORDS[c['col']]}"
                marks = ', '.join(sorted({mk[0] for mk in c['marks']}))
                l2 = f"step {c['step']}, tick {c['tick']} · rank {c['rank']} · {c['pxPerL']:.1f} px a L · radius {c['r']:.2f} L"
                l2b = f"bodies in the pool {c['pool'].get('inside')} · pools listed {c['pool'].get('pools')}" + (f" · in the mark of {marks}" if marks else ' · in no mark of the list')
                l3, ink = words(c)
                dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, cw - 12), fill=INK)
                dr.text((x + 6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 45), l2b, font=fit_text(dr, l2b, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 66), l3, font=fit_text(dr, l3, FONT, 15, cw - 12), fill=ink)
                im.paste(Image.fromarray(c['_rgb']), (x, y + strip))
        if most:
            y = head + len(rows) * (strip + ch + gap)
            mw = most['cut'][2]
            p = most['pool']
            l1 = f"{'BASE' if of == 'base' else 'THE FEN'} · THE MOST POOLS AT ONCE IN THIS RIDE: {p['pools']} listed (the plan's most: {n['maxPools']:.0f}, l.954), {most['near']} bodies in the window"
            l2 = f"step {most['step']}, tick {most['tick']} · rank {most['rank']} · {most['pxPerL']:.1f} px a L · about the middle of all the pools"
            l3, ink = words(most)
            dr.text((6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, mw - 12), fill=INK)
            dr.text((6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, mw - 12), fill=DIM)
            dr.text((6, y + 66), l3, font=fit_text(dr, l3, FONT, 15, mw - 12), fill=ink)
            im.paste(Image.fromarray(most['_rgb']), (0, y + strip))
            # two close cells: the first row's pool as its bubbles stand full and at its middle, the part about its place enlarged pixel for pixel
            x = mw + gap
            first = rows[0] if rows else None
            for col in ('bubbles', 'middle'):
                c = next((q for q in lives if q['case'] == first and q['col'] == col), None)
                bw = min((W - x) // BIG, cw)
                bh = mh // BIG
                if c is None or bw < 120:
                    continue
                bx = min(max(int(round(c['place'][0] - bw / 2)), 0), cw - bw)
                by = min(max(int(round(c['place'][1] - bh / 2)), 0), ch - bh)
                l1 = f"CLOSE, {BIG} times, pixel for pixel: {CASE_WORDS[first].lower()}, {COL_WORDS[col]}"
                dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, bw * BIG - 12), fill=INK)
                dr.text((x + 6, y + 25), f"step {c['step']} · the {bw} by {bh} px about the rules' place", font=ImageFont.truetype(FONT, 15), fill=DIM)
                im.paste(Image.fromarray(c['_rgb']).crop((bx, by, bx + bw, by + bh)).resize((bw * BIG, bh * BIG), Image.NEAREST), (x, y + strip))
                x += bw * BIG + gap
        what = f"Plague Mire in the game{'' if rev == 1 else f', rev {rev}'}, {FORM_WORDS[of]}, {FLOOR_NAME[level]}, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}"
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - {what} - main {main_sha} - {W}x{H}.jpg"
        os.replace(tmp, os.path.join(out, name))
        back = Image.open(os.path.join(out, name))
        if back.size != (W, H):
            raise SystemExit(f'mire sheet: {name} is {back.size}, not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'cells': len(cells), 'level': level, 'window': window, 'form': of,
                       'floorLight': [min(lights), max(lights)], 'notOnTheLeaf': missing})
        print(f"mire sheet: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(cells)} cells")
    for c in records:
        for k in ('_rgb', '_twin', '_dir'):
            del c[k]
    json.dump({'main': main_sha, 'rev': rev, 'head': head_sha, 'pages': pages, 'partner': PARTNER, 'named': n, 'seen': SEEN, 'arcs': ARCS, 'leaves': leaves,
               'covered': {str(k): [sum(f), len(f)] for k, f in covered.items()}, 'edges': edges, 'outside': outside, 'cap': cap, 'join': join,
               'fewestPxUnlikeTheTwin': min(c['differPx'] for c in records), 'cells': records}, open(os.path.join(out, stem + '.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
