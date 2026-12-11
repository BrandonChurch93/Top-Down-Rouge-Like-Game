#!/usr/bin/env python3
"""
THE RUNE STONE'S TRACE AT A CORNER, BEFORE AND AFTER THE CURE OF DEC 10, 2026 (src/world/effects/stones.ts,
layTrace: the trace reaches no farther back than the stone has flown since its way last turned, the word `arc`
of a flown circle, src/contracts/world.ts at `shape`, T55).

  python3 assets-src/fx-stone/corner_sheet.py stills <folder> --as <commit>
      three rides of the dev page's own first ride into out/work/<folder> (scratch, never committed), the tree's
      src/ being that commit's: `with` (the game's painter), `noword` (still.mjs --nocorner: the stone handed
      `arc` 0, the painter as it was before it read the word), `none` (still.mjs --muteshapes rune_stones: the
      control both are measured against).
  python3 assets-src/fx-stone/corner_sheet.py sheet --of <folder> --main <sha> [--look] [--faults "..."]
      the leaf, and the record beside it. THE SCRIPT STOPS, and no leaf is written, unless on the stills
      themselves: the three rides are one ride; `with` and `noword` are equal pixel for pixel up to the tick of
      the turn and differ after it; all that differs between them lies within the trace's reach of the one
      stone that turned; after the turn the farthest pixel the painter lit behind the DRAWN stone (read from
      the still against the control) lies, WITH the word, no farther back than the corner (the place the
      rules' word names, the word being the one the scene hands the painter, said in the still's facts) and
      just at the far end of the lengths that fit between the two by the painter's picks, and WITHOUT the
      word past the corner on one tick at the least.

No number of the game is typed here: the sizes are the data's by name, the picks are read from the painter's
file of the commit, the stone's places from the facts of the stills. The ticks are the sheet's own frame.

A SCRIPT OF ITS HEAD: the last proof (the last lit pixel on the far end of the last length that FITS) is the law
of 0bf365ce, the head its leaf names. From 36867a64 on a length grows in from its near end (grow_sheet.py), and
this script stops at that proof on such a head, as it should.
"""
import argparse
import hashlib
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402
import motion_strips as M  # noqa: E402

LOOK, STARTER, WINDOW = 'rune_stones', 'rune_stones', 'wide'
# The sheet's own frame: the turn of the strip of 3:41 PM (motion_strips.py, the row A TURN), two ticks before it and on until the trace is whole again.
FIRST, LAST = 1267, 1281
SHOWN = 10          # cells a row: from the tick before the turn
RIDES = (('with', []), ('noword', ['--nocorner']), ('none', ['--muteshapes', LOOK]))
SAID = {'with': lambda f: 'stonesNoCorner' not in f and 'mutedShapes' not in f,
        'noword': lambda f: 'stonesNoCorner' in f and 'mutedShapes' not in f,
        'none': lambda f: f.get('mutedShapes', {}).get('looks') == [LOOK] and 'stonesNoCorner' not in f}


def make_stills(a):
    out = Path('out/work') / a.folder
    commit = R.git('rev-parse', a.commit).stdout.strip()
    if len(commit) != 40:
        S.die(f'{a.commit}: no commit')
    if R.git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die(f'the tree\'s src/ is not that of {commit[:8]}')
    ts = list(range(FIRST, LAST + 1))
    for word, more in RIDES:
        free = shutil.disk_usage(ROOT).free // (1024 * 1024)
        if free < M.FREE_MB:
            S.die(f'{free} MB free: under {M.FREE_MB}, no still job')
        r = subprocess.run(['node', 'src/world/effects/dev/still.mjs', '--starter', STARTER, '--tick', str(ts[0]), '--more', ','.join(str(t) for t in ts[1:]), '--windows', WINDOW,
                            '--packed', 'public/assets', '--out', str(out / word), *more], cwd=ROOT, capture_output=True, text=True)
        shutil.rmtree(ROOT / out / word / 'assets', ignore_errors=True)
        shutil.rmtree(ROOT / out / word / '.vite', ignore_errors=True)
        if r.returncode != 0:
            S.die(f'still.mjs ({word}): exit {r.returncode}: {r.stderr[-400:]}')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': commit, 'srcOfTheTreeIsTheCommits': True, 'made': R.made_when(commit), 'window': WINDOW, 'starter': STARTER, 'subject': 'corner'}, indent=1) + '\n')
    print(f'{out}: the three rides of {commit[:8]}, ticks {ts[0]} to {ts[-1]} ({len(ts)})')


def load(a):
    from PIL import Image
    base = ROOT / 'out/work' / a.of
    head = json.load(open(base / 'HEAD.json'))
    if not head.get('srcOfTheTreeIsTheCommits') or head.get('subject') != 'corner':
        S.die(f'{a.of}: not made of a commit\'s src/ for the corner')
    head['made'] = R.made_when(head['commit'])
    ts = list(range(FIRST, LAST + 1))
    F, pics, seed = {}, {}, None
    for word, _ in RIDES:
        facts = json.load(open(base / word / f'FACTS-t{ts[0]}.json'))
        seed = facts['seed']
        F[word] = {s['tick']: s for s in facts['stills'] if s['mode'] == 'painted'}
        for t in ts:
            f = F[word].get(t)
            if f is None:
                S.die(f'{word}: no still of tick {t}')
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW or not SAID[word](f):
                S.die(f'{path}: not the window {WINDOW}, or its ride is not said in its facts as it must be')
            pics[word, t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
    for t in ts:
        w = F['with'][t]
        for word in ('noword', 'none'):
            n = F[word][t]
            if w['bodies'] != n['bodies'] or w['pxPerL'] != n['pxPerL'] or json.dumps(w['shapes'], sort_keys=True) != json.dumps(n['shapes'], sort_keys=True):
                S.die(f'tick {t}: the rides `with` and `{word}` are not one ride (the bodies, the pixels a L or the shapes differ)')
    return head, ts, F['with'], pics, seed


def line_through(points):
    """The straight line nearest some points of the ground: a point of it and its way (the points' middle and their longest axis)."""
    p = np.array(points, dtype=float)
    mid = p.mean(axis=0)
    _, _, vt = np.linalg.svd(p - mid)
    return mid, vt[0]


def meet(a, b):
    (p, u), (q, v) = a, b
    det = u[0] * (-v[1]) - (-v[0]) * u[1]
    if abs(det) < 1e-9:
        S.die('the two legs of the stone are one line: no corner')
    k = ((q[0] - p[0]) * (-v[1]) - (-v[0]) * (q[1] - p[1])) / det
    return p + k * u


def sheet(a):
    head, ts, F, pics, seed = load(a)
    per = F[ts[0]]['pxPerL']
    P = R.picks(head['commit'])
    radius_l = S.setting('w_runestones_radius_L')
    reach, wide = R.laid(P, radius_l, per)
    lift = S.setting('shot_flight_height_L') * P['low'] * per
    step_px = S.setting('w_runestones_speed_L_s')[0] / S.setting('sim_step_hz') * per
    drawn_r = radius_l * P['share'] * per
    foot = radius_l * P['share'] * P['fromStone'] * per
    long_ = radius_l * P['bitOfHit'] * per
    H, Wd = pics['with', ts[0]].shape[:2]
    yy, xx = np.mgrid[0:H, 0:Wd]
    V = {t: M.view(F[t]) for t in ts}
    stones = {t: [s for s in F[t]['shapes'] if s['look'] == LOOK] for t in ts}
    # the stones followed over the ground: a stone of a tick is the stone of the tick before that lies nearest it, no farther than a step and a half
    tracks = []
    for t in ts:
        free = list(stones[t])
        for tr in tracks:
            if tr['ticks'][-1] != t - 1:
                continue
            g0 = tr['g'][-1]
            best = min(free, key=lambda s: math.hypot(s['px'] - V[t][0] - g0[0], s['py'] - V[t][1] - g0[1]), default=None)
            if best is not None and math.hypot(best['px'] - V[t][0] - g0[0], best['py'] - V[t][1] - g0[1]) <= 1.5 * step_px:
                free.remove(best)
                tr['ticks'].append(t); tr['s'].append(best); tr['g'].append((best['px'] - V[t][0], best['py'] - V[t][1]))
        for s in free:
            tracks.append({'ticks': [t], 's': [s], 'g': [(s['px'] - V[t][0], s['py'] - V[t][1])]})

    def ways(tr):
        return [math.atan2(b[1] - a_[1], b[0] - a_[0]) for a_, b in zip(tr['g'], tr['g'][1:])]

    def bends(tr):
        w = ways(tr)
        return [tr['ticks'][i + 1] for i, (w1, w2) in enumerate(zip(w, w[1:])) if abs(math.remainder(w2 - w1, math.tau)) > math.radians(5)]
    mine = [tr for tr in tracks if tr['ticks'][0] == ts[0] and tr['ticks'][-1] == ts[-1] and bends(tr) and not any('endAt' in s for s in tr['s'])]
    if len(mine) != 1:
        S.die(f'{len(mine)} stones of the ticks turn and fly on, one wanted')
    tr = mine[0]
    b = bends(tr)
    # the turn: the last tick the stone stood on its old way (the first bend's tick), and the first tick of the straight new way (after the last bend)
    turn, straight = b[0], b[-1] + 1
    if turn - ts[0] < 2 or ts[-1] - straight < 3 or straight - turn > 2:
        S.die(f'the turn (tick {turn}, straight again from {straight}) leaves too few ticks of a leg, or is no single corner')
    G = dict(zip(tr['ticks'], tr['g']))
    old_leg = line_through([G[t] for t in ts if t <= turn])
    new_leg = line_through([G[t] for t in ts if t >= straight])
    for leg, on in ((old_leg, [t for t in ts if t <= turn]), (new_leg, [t for t in ts if t >= straight])):
        off = max(abs((G[t][0] - leg[0][0]) * leg[1][1] - (G[t][1] - leg[0][1]) * leg[1][0]) for t in on)
        if off > 0.5:
            S.die(f'a leg of the stone is no straight line by the facts ({off:.2f} px off)')
    corner = meet(old_leg, new_leg)

    # proof 1: `with` and `noword` are equal pixel for pixel up to the turn's tick; after it, what differs lies about that one stone
    rows = {'noword': [], 'with': []}
    rec_cells, differs, cured_ticks, rules_corner = [], [], [], []
    for t in ts:
        d = (pics['with', t] != pics['noword', t]).any(axis=2)
        n = int(d.sum())
        mx, my = G[t][0] + V[t][0], G[t][1] + V[t][1] - lift
        about = (xx - mx) ** 2 + (yy - my) ** 2 <= (reach + M.ROOM) ** 2
        if t <= turn and n:
            S.die(f'tick {t}: the stone has not turned yet and {n} px differ between the two')
        if n and int((d & ~about).sum()):
            S.die(f'tick {t}: px differ farther than the trace\'s reach as laid from the stone that turned')
        differs.append(n)
        cell = {'tick': t, 'pxThatDifferWithAndWithoutTheWord': n}
        s_now = tr['s'][tr['ticks'].index(t)]
        if not all(k in s_now for k in ('stepL', 'wayRad', 'sinceTurnL')):
            S.die(f'tick {t}: the facts say no words of the stone\'s flight (stepL, wayRad, sinceTurnL)')
        way = (math.cos(s_now['wayRad']), math.sin(s_now['wayRad']))
        step = s_now['stepL'] * per
        # THE STONE IS DRAWN A STEP BEHIND ITS PLACE in a picture at a tick's start (the scene lists it back by the share of its last move not yet shown): proved on
        # the facts, the step the scene hands the painter on this tick is the move from the place listed now to the place listed on the next tick
        if t < ts[-1]:
            nx = G[t + 1]
            if math.hypot(nx[0] - G[t][0] - way[0] * step, nx[1] - G[t][1] - way[1] * step) > 0.05:
                S.die(f'tick {t}: the step the scene hands the painter is not the move to the place listed on the next tick: the stills are not pictures at a tick\'s start')
        if (t == turn) != (s_now['sinceTurnL'] == 0):
            S.die(f'tick {t}: the rules say {s_now["sinceTurnL"]} L since the turn; nought is wanted on the tick of the turn ({turn}) and on no other tick of this sheet')
        if t > turn:
            # the corner by the rules' word: from the stone's place ON the tick (a step on from where it is drawn) back along its way by the word
            c = (G[t][0] + way[0] * (step - s_now['sinceTurnL'] * per), G[t][1] + way[1] * (step - s_now['sinceTurnL'] * per))
            rules_corner.append(c)
            if math.hypot(c[0] - rules_corner[0][0], c[1] - rules_corner[0][1]) > 0.1:
                S.die(f'tick {t}: the rules\' word names another corner than on tick {turn + 1}')
            from_corner = math.hypot(G[t][0] - c[0], G[t][1] - c[1])
            cell['sinceItsTurnByTheRulesPx'] = round(s_now['sinceTurnL'] * per, 2)
            cell['theDrawnStoneFromTheCornerPx'] = round(from_corner, 2)
            mx_, my_ = G[t][0] + V[t][0], G[t][1] + V[t][1] - lift
            back = -((xx - mx_) * way[0] + (yy - my_) * way[1])
            for word in ('with', 'noword'):
                lit = ((pics[word, t] - pics['none', t]) >= M.LIT).any(axis=2) & about
                if not lit.any():
                    S.die(f'tick {t} ({word}): the painter lit nothing about the stone')
                cell[f'lastLitBehind_{word}Px'] = round(float(back[lit].max()), 2)
            # proof 2, on the still: WITH the word no lit pixel lies farther behind the drawn stone than the corner (the stone's own body aside)
            allowed = max(from_corner, drawn_r) + M.ROOM
            if cell['lastLitBehind_withPx'] > allowed:
                S.die(f'tick {t}: with the word a lit pixel lies {cell["lastLitBehind_withPx"]:.1f} px behind the drawn stone, the corner {from_corner:.1f} px')
            cell['pastItsCorner_nowordPx'] = round(max(0.0, cell['lastLitBehind_nowordPx'] - allowed), 2)
            if cell['pastItsCorner_nowordPx'] > 0:
                cured_ticks.append(t)
            # proof 3, on the still: the lengths drawn are those that fit between the drawn stone and the corner by the picks: the last lit pixel lies at the far
            # end of the last that fits (at the stone's own edge where none does)
            gap = radius_l * P['gapOfHit'] * per
            fit = sum(1 for j in range(1, int(P['bits']) + 1) if foot + j * long_ + (j - 1) * gap <= from_corner + 1e-6)
            cell['lengthsThatFitByThePicks'] = fit
            ends = foot + fit * long_ + (fit - 1) * gap if fit else drawn_r
            cell['farEndOfTheLastThatFitsPx'] = round(ends, 2)
            if abs(cell['lastLitBehind_withPx'] - ends) > M.ROOM:
                S.die(f'tick {t}: with the word the last lit pixel lies {cell["lastLitBehind_withPx"]:.1f} px behind the stone; {fit} lengths fit, the far end of the last at {ends:.1f} px')
        rec_cells.append(cell)
    if not cured_ticks:
        S.die('without the word no lit pixel lies past the stone\'s corner on any tick: nothing is shown')
    if any(n for t, n in zip(ts, differs) if t in cured_ticks and not n):
        S.die('a tick said cured is equal in the two')
    last_differ = max(t for t, n in zip(ts, differs) if n)
    if last_differ == ts[-1]:
        S.die(f'the two still differ on the last tick made ({ts[-1]}): make more ticks')

    # the cells: one cut of the ground for both rows, about the corner and the stone's places of the ticks shown
    shown = list(range(turn - 1, turn - 1 + SHOWN))
    if shown[-1] > ts[-1]:
        S.die('the ticks shown run past the ticks made')
    xs = [G[t][0] for t in shown] + [rules_corner[0][0]]
    ys = [G[t][1] - lift for t in shown] + [rules_corner[0][1] - lift]
    mid = ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)
    side = M.CUT_SIDE
    if max(max(xs) - min(xs), max(ys) - min(ys)) + 2 * (reach * 0 + M.MARGIN) > side:
        S.die('the stone\'s way over the ticks shown does not fit the cut')
    by_tick = {c['tick']: c for c in rec_cells}
    for word in ('noword', 'with'):
        for t in shown:
            cut, _ = M.ground_cut(pics[word, t], V[t], mid, side, side)
            c = by_tick[t]
            if t <= turn:
                caps = [f'tick {t}', 'on its old way' if t < turn else 'the tick an edge sets it: the rules say nought', 'equal in the two, pixel for pixel']
            else:
                k = 'lastLitBehind_withPx' if word == 'with' else 'lastLitBehind_nowordPx'
                caps = [f'tick {t} · drawn {c["theDrawnStoneFromTheCornerPx"]:.0f} px from its corner',
                        f'lit to {c[k]:.0f} px behind the stone',
                        (f'{c["pastItsCorner_nowordPx"]:.0f} px of it past the corner' if c['pastItsCorner_nowordPx'] > 0 else 'none of it past the corner') if word == 'noword'
                        else f'none past the corner · {c["lengthsThatFitByThePicks"]} of {int(P["bits"])} lengths fit']
            rows[word].append((cut, caps))
    worst = max(c.get('pastItsCorner_nowordPx', 0) for c in rec_cells)
    texts = [
        (S.INK, f'WHAT IT IS: ONE head\'s painter, {head["commit"][:8]} (made {head["made"]}), on ticks on end of the dev page\'s own first ride of Borderland Keep level 1 with the Rune Stones as the starter (seed {seed}, the computer\'s window 1920x1080, '
                f'the pack as it stands on main {a.main[:8]}; NOT a stored ride). One stone turns at tick {turn}. UPPER ROW, BEFORE: the painter handed no word of the corner (the dev page\'s --nocorner: `arc` 0, as the painter drew it until today). '
                f'LOWER ROW, AFTER: the game as it stands, the painter reading the word the rules say (the L flown since the stone\'s way last turned). Every cell is the same {side}x{side} px of the GROUND, each pixel drawn {M.TIMES} times; '
                f'where a cut reaches past the window\'s edge the sheet\'s own ground shows. It is no film: how it reads at speed is NOT SEEN here.'),
        (S.DIM_INK, f'MEASURED on the stills themselves: the two rows are equal pixel for pixel up to the tick of the turn ({turn}) and from tick {last_differ + 1} on; they differ on ticks {min(t for t, n in zip(ts, differs) if n)} to {last_differ} '
                    f'({min(n for n in differs if n)} to {max(differs)} px), and every pixel that differs lies within the trace\'s reach as laid ({reach:.0f} px, {M.ROOM} px of room) of the drawn middle of the stone that turned. '
                    f'THE CORNER is the rules\' own: the place the word the scene hands the painter names (the L flown since the stone\'s way last turned, said in each still\'s facts; the same place on every tick after the turn, to 0.1 px). '
                    f'A still is a picture at a tick\'s start, where the scene draws the stone one step ({step_px:.2f} px) behind its place of the tick (proved on the facts\' places). '
                    f'Against a control (the same ticks with the stones painted by nothing) the farthest pixel the painter lit behind the drawn stone ({M.LIT} of 255 lighter or more, along the way of its last step): '
                    f'BEFORE, up to {worst:.0f} px past the corner, on ticks {cured_ticks[0]} to {cured_ticks[-1]}, over ground the stone did not fly; AFTER, on no tick past the corner, and on every tick '
                    f'at the far end of the last length that fits between the drawn stone and the corner (room {M.ROOM} px; the stone\'s own body, {drawn_r:.0f} px, where none fits). The script stops if any of this fails.'),
        ((236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        ((236, 196, 110), S.LINE),
        ((236, 196, 110), M.GUARD),
    ]
    rows_out = [(f'BEFORE: no word of the corner. Ticks {shown[0]} to {shown[-1]}.', rows['noword']), (f'AFTER: the game as it stands at {head["commit"][:8]}. The same ticks.', rows['with'])]
    im = M.lay_rows('DUSK KNIGHT. THE RUNE STONE\'S TRACE AT A CORNER, IN THE GAME, BEFORE AND AFTER, TICK BY TICK, a working look', texts, rows_out, side, side, M.PER_LINE)
    S.OUT = ROOT / 'out/work' / a.of / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    stem = f'Dusk Knight - The Rune Stone\'s trace at a corner, before and after, in the game, level 1 from tick {shown[0]}, the computer, {head["commit"][:8]} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    rec = {'window': WINDOW, 'main': a.main, 'head': head, 'starter': STARTER, 'seed': seed,
           'rides': {'with': 'the game\'s painter', 'noword': 'still.mjs --nocorner (the stone handed `arc` 0)', 'none': 'still.mjs --muteshapes ' + LOOK},
           'litFrom': M.LIT, 'roomPx': M.ROOM, 'pxPerL': per, 'picks': P,
           'asLaidPx': {'reach': round(reach, 2), 'traceWide': round(wide, 2), 'lift': round(lift, 2), 'stoneRadiusDrawn': round(drawn_r, 2), 'stepOfTheDatasSpeed': round(step_px, 3), 'foot': round(foot, 2), 'length': round(long_, 2)},
           'turnTick': turn, 'straightAgainFrom': straight, 'whereItsTwoLegsMeetOnTheGroundPx': [round(float(v), 2) for v in corner], 'theRulesCornerOnTheGroundPx': [round(float(v), 2) for v in rules_corner[0]], 'theCutsMiddleOnTheGroundPx': [round(float(v), 2) for v in mid],
           'ticksWithLightPastTheCornerWithoutTheWord': cured_ticks, 'farthestPastTheCornerWithoutTheWordPx': worst, 'lastTickTheTwoDiffer': last_differ,
           'cells': rec_cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        (S.OUT / 'stone-corner-game-wide.measures.json').write_text(json.dumps(rec, indent=1) + '\n')
    print(json.dumps({'turn': turn, 'straight': straight, 'legsMeet': rec['whereItsTwoLegsMeetOnTheGroundPx'], 'differs': differs, 'cured': cured_ticks, 'worst': worst,
                      'cells': [(c['tick'], c.get('sinceItsTurnByTheRulesPx'), c.get('theDrawnStoneFromTheCornerPx'), c.get('lastLitBehind_withPx'), c.get('lastLitBehind_nowordPx'), c.get('lengthsThatFitByThePicks')) for c in rec_cells]}))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('stills')
    s.add_argument('folder')
    s.add_argument('--as', dest='commit', required=True)
    t = sub.add_parser('sheet')
    t.add_argument('--of', required=True)
    t.add_argument('--main', required=True)
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/<folder>/leaves, no record: to be looked at before the faults are written')
    a = ap.parse_args()
    (make_stills if a.cmd == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
