#!/usr/bin/env python3
"""
THE RUNE STONE'S TRACE AFTER A CORNER: EACH LENGTH GROWS IN, BEFORE AND AFTER THE CURE OF DEC 10, 2026
(src/world/effects/stones.ts, layTrace: a length is laid as long as the ground flown gives it; before, a
length stood whole on the tick it first fitted and was not there the tick before).

  python3 assets-src/fx-stone/grow_sheet.py stills <folder> --as <commit>
      two rides of the dev page's own first ride into out/work/<folder> (scratch, never committed), the tree's
      src/ being that commit's: `with` (the game's painter) and `none` (still.mjs --muteshapes rune_stones: the
      control). Made once for the head before the cure and once for the head after it.
  python3 assets-src/fx-stone/grow_sheet.py sheet --before <folder> --after <folder> --main <sha> [--look] [--faults "..."]
      the leaf, and the record beside it. THE SCRIPT STOPS, and no leaf is written, unless on the stills
      themselves: the two heads' rides are one ride (the facts' bodies and shapes equal, the two controls equal
      pixel for pixel); the two differ on a tick at the least and every pixel that differs lies within the
      trace's reach of a stone listed on that tick; on the one stone that turns, on every tick after its turn,
      the farthest pixel the painter lit behind the DRAWN stone (read from the still against the control) lies
      AFTER the cure no farther back than the stone's corner and no nearer than BEFORE it, and where a length
      has begun by the painter's picks it lies on the end of the ground flown or on that length's far end; the
      ticks after the turn on which no length is lit are fewer AFTER than BEFORE; and the largest rise of that
      farthest pixel from one tick to the next is smaller AFTER than BEFORE.

No number of the game is typed here: the sizes are the data's by name, the picks are read from the painter's
file of the commit, the stone's places from the facts of the stills. The ticks are the sheet's own frame
(corner_sheet.py's: the turn of the strip of 3:41 PM).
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
import corner_sheet as C  # noqa: E402

LOOK, STARTER, WINDOW = C.LOOK, C.STARTER, C.WINDOW
FIRST, LAST = C.FIRST, C.LAST
SHOWN = 10
RIDES = (('with', []), ('none', ['--muteshapes', LOOK]))
SAID = {'with': lambda f: 'stonesNoCorner' not in f and 'mutedShapes' not in f,
        'none': lambda f: f.get('mutedShapes', {}).get('looks') == [LOOK] and 'stonesNoCorner' not in f}
SUBJECT = 'grow'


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
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': commit, 'srcOfTheTreeIsTheCommits': True, 'made': R.made_when(commit), 'window': WINDOW, 'starter': STARTER, 'subject': SUBJECT}, indent=1) + '\n')
    print(f'{out}: the two rides of {commit[:8]}, ticks {ts[0]} to {ts[-1]} ({len(ts)})')


def load(folder):
    from PIL import Image
    base = ROOT / 'out/work' / folder
    head = json.load(open(base / 'HEAD.json'))
    if not head.get('srcOfTheTreeIsTheCommits') or head.get('subject') != SUBJECT:
        S.die(f'{folder}: not made of a commit\'s src/ for this leaf')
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
                S.die(f'{folder}/{word}: no still of tick {t}')
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW or not SAID[word](f):
                S.die(f'{path}: not the window {WINDOW}, or its ride is not said in its facts as it must be')
            pics[word, t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
    for t in ts:
        w, n = F['with'][t], F['none'][t]
        if w['bodies'] != n['bodies'] or w['pxPerL'] != n['pxPerL'] or json.dumps(w['shapes'], sort_keys=True) != json.dumps(n['shapes'], sort_keys=True):
            S.die(f'{folder}, tick {t}: the rides `with` and `none` are not one ride')
    return head, ts, F['with'], pics, seed


def the_stone(ts, F, V, step_px):
    """The one stone of the ticks that turns and flies on: followed over the ground as corner_sheet.py follows it."""
    stones = {t: [s for s in F[t]['shapes'] if s['look'] == LOOK] for t in ts}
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

    def bends(tr):
        w = [math.atan2(b[1] - a_[1], b[0] - a_[0]) for a_, b in zip(tr['g'], tr['g'][1:])]
        return [tr['ticks'][i + 1] for i, (w1, w2) in enumerate(zip(w, w[1:])) if abs(math.remainder(w2 - w1, math.tau)) > math.radians(5)]
    mine = [tr for tr in tracks if tr['ticks'][0] == ts[0] and tr['ticks'][-1] == ts[-1] and bends(tr) and not any('endAt' in s for s in tr['s'])]
    if len(mine) != 1:
        S.die(f'{len(mine)} stones of the ticks turn and fly on, one wanted')
    return mine[0], bends(mine[0])[0], stones


def sheet(a):
    hb, ts, Fb, pb, seed = load(a.before)
    ha, ts2, Fa, pa, seed2 = load(a.after)
    if hb['commit'] == ha['commit']:
        S.die('before and after are one commit')
    if seed != seed2:
        S.die('two seeds')
    # the two heads' rides are one ride: the facts' bodies and shapes equal on every tick, the controls equal pixel for pixel
    for t in ts:
        if Fb[t]['bodies'] != Fa[t]['bodies'] or Fb[t]['pxPerL'] != Fa[t]['pxPerL'] or json.dumps(Fb[t]['shapes'], sort_keys=True) != json.dumps(Fa[t]['shapes'], sort_keys=True):
            S.die(f'tick {t}: the two heads\' rides are not one ride by their facts')
        if (pb['none', t] != pa['none', t]).any():
            S.die(f'tick {t}: the two heads\' controls (the stones painted by nothing) are not equal pixel for pixel')
    per = Fa[ts[0]]['pxPerL']
    Pa, Pb = R.picks(ha['commit']), R.picks(hb['commit'])
    if Pa != Pb:
        S.die('the painter\'s picks moved between the two heads: this leaf is of one look')
    P = Pa
    radius_l = S.setting('w_runestones_radius_L')
    reach, wide = R.laid(P, radius_l, per)
    lift = S.setting('shot_flight_height_L') * P['low'] * per
    step_px = S.setting('w_runestones_speed_L_s')[0] / S.setting('sim_step_hz') * per
    drawn_r = radius_l * P['share'] * per
    foot = radius_l * P['share'] * P['fromStone'] * per
    long_ = radius_l * P['bitOfHit'] * per
    gap = radius_l * P['gapOfHit'] * per
    bits = int(P['bits'])
    H, Wd = pa['with', ts[0]].shape[:2]
    yy, xx = np.mgrid[0:H, 0:Wd]
    V = {t: M.view(Fa[t]) for t in ts}
    tr, turn, stones = the_stone(ts, Fa, V, step_px)
    G = dict(zip(tr['ticks'], tr['g']))

    cells, differs, corner0 = [], [], None
    for t in ts:
        d = (pb['with', t] != pa['with', t]).any(axis=2)
        n = int(d.sum())
        # every px that differs lies within the trace's reach of a stone listed on the tick
        near = np.zeros((H, Wd), dtype=bool)
        for s in stones[t]:
            near |= (xx - s['px']) ** 2 + (yy - (s['py'] - lift)) ** 2 <= (reach + M.ROOM) ** 2
        if n and int((d & ~near).sum()):
            S.die(f'tick {t}: px differ between the two heads farther than the trace\'s reach from every stone listed')
        differs.append(n)
        cell = {'tick': t, 'pxThatDifferBeforeAndAfter': n}
        s_now = tr['s'][tr['ticks'].index(t)]
        if not all(k in s_now for k in ('stepL', 'wayRad', 'sinceTurnL')):
            S.die(f'tick {t}: the facts say no words of the stone\'s flight')
        if (t == turn) != (s_now['sinceTurnL'] == 0):
            S.die(f'tick {t}: the rules say {s_now["sinceTurnL"]} L since the turn; nought is wanted on the tick of the turn ({turn}) alone')
        if t > turn:
            way = (math.cos(s_now['wayRad']), math.sin(s_now['wayRad']))
            step = s_now['stepL'] * per
            c = (G[t][0] + way[0] * (step - s_now['sinceTurnL'] * per), G[t][1] + way[1] * (step - s_now['sinceTurnL'] * per))
            corner0 = corner0 or c
            if math.hypot(c[0] - corner0[0], c[1] - corner0[1]) > 0.1:
                S.die(f'tick {t}: the rules\' word names another corner than on tick {turn + 1}')
            from_corner = math.hypot(G[t][0] - c[0], G[t][1] - c[1])
            cell['theDrawnStoneFromTheCornerPx'] = round(from_corner, 2)
            mx, my = G[t][0] + V[t][0], G[t][1] + V[t][1] - lift
            about = (xx - mx) ** 2 + (yy - my) ** 2 <= (reach + M.ROOM) ** 2
            back = -((xx - mx) * way[0] + (yy - my) * way[1])
            for word, pics in (('before', pb), ('after', pa)):
                lit = ((pics['with', t] - pics['none', t]) >= M.LIT).any(axis=2) & about
                if not lit.any():
                    S.die(f'tick {t} ({word}): the painter lit nothing about the stone')
                cell[f'lastLitBehind_{word}Px'] = round(float(back[lit].max()), 2)
            # by the picks: the lengths begun on the ground between the drawn stone and its corner, and where the last of them ends
            begun = [j for j in range(bits) if from_corner > foot + j * (long_ + gap)]
            whole = [j for j in range(bits) if from_corner >= foot + j * (long_ + gap) + long_]
            cell['lengthsBegunByThePicks'], cell['lengthsWholeByThePicks'] = len(begun), len(whole)
            ends_after = min(from_corner, foot + begun[-1] * (long_ + gap) + long_) if begun else drawn_r
            ends_before = foot + whole[-1] * (long_ + gap) + long_ if whole else drawn_r
            cell['farEndByThePicks_afterPx'], cell['farEndByThePicks_beforePx'] = round(ends_after, 2), round(ends_before, 2)
            if cell['lastLitBehind_afterPx'] > max(from_corner, drawn_r) + M.ROOM:
                S.die(f'tick {t}: after the cure a lit pixel lies {cell["lastLitBehind_afterPx"]:.1f} px behind the drawn stone, its corner {from_corner:.1f} px')
            if cell['lastLitBehind_afterPx'] < cell['lastLitBehind_beforePx'] - M.ROOM:
                S.die(f'tick {t}: after the cure the trace is lit less far ({cell["lastLitBehind_afterPx"]:.1f} px) than before it ({cell["lastLitBehind_beforePx"]:.1f} px)')
            if abs(cell['lastLitBehind_beforePx'] - ends_before) > M.ROOM:
                S.die(f'tick {t}: before the cure the last lit pixel lies {cell["lastLitBehind_beforePx"]:.1f} px behind the stone; by the picks {ends_before:.1f} px')
            cell['afterShortOfThePicksEndPx'] = round(ends_after - cell['lastLitBehind_afterPx'], 2)
        cells.append(cell)
    after_turn = [c for c in cells if c['tick'] > turn]
    if not any(differs):
        S.die('the two heads are equal pixel for pixel on every tick: nothing is shown')
    bare = {w: [c['tick'] for c in after_turn if c[f'lastLitBehind_{w}Px'] <= drawn_r + M.ROOM] for w in ('before', 'after')}
    if not len(bare['after']) < len(bare['before']):
        S.die(f'the ticks with no length lit after the turn: before {bare["before"]}, after {bare["after"]}: not fewer')

    def rises(w):
        v = [c[f'lastLitBehind_{w}Px'] for c in after_turn]
        return [round(b - a_, 2) for a_, b in zip(v, v[1:])]
    rise = {w: rises(w) for w in ('before', 'after')}
    if not max(rise['after']) < max(rise['before']):
        S.die(f'the largest rise from tick to tick: before {max(rise["before"])}, after {max(rise["after"])}: not smaller')
    short = max(c['afterShortOfThePicksEndPx'] for c in after_turn)
    over = min(c['afterShortOfThePicksEndPx'] for c in after_turn)
    if over < -M.ROOM:
        S.die(f'after the cure a lit pixel lies {-over:.1f} px past the end the picks give')
    if short > a.short:
        S.die(f'after the cure the last lit pixel lies up to {short:.1f} px short of the end the picks give: over the {a.short} px this leaf allows a thin tip')

    shown = list(range(turn, turn + SHOWN))
    if shown[-1] > ts[-1]:
        S.die('the ticks shown run past the ticks made')
    xs = [G[t][0] for t in shown] + [corner0[0]]
    ys = [G[t][1] - lift for t in shown] + [corner0[1] - lift]
    mid = ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)
    side = M.CUT_SIDE
    if max(max(xs) - min(xs), max(ys) - min(ys)) + 2 * M.MARGIN > side:
        S.die('the stone\'s way over the ticks shown does not fit the cut')
    by_tick = {c['tick']: c for c in cells}
    rows = {'before': [], 'after': []}
    for word, pics in (('before', pb), ('after', pa)):
        for t in shown:
            cut, _ = M.ground_cut(pics['with', t], V[t], mid, side, side)
            c = by_tick[t]
            if t == turn:
                caps = [f'tick {t}', 'the tick an edge sets it', 'the rules say nought: the trace as it was']
            else:
                lit = c[f'lastLitBehind_{word}Px']
                caps = [f'tick {t} · drawn {c["theDrawnStoneFromTheCornerPx"]:.0f} px from its corner',
                        'no length lit' if lit <= drawn_r + M.ROOM else f'lit to {lit:.0f} px behind the stone',
                        (f'{c["lengthsWholeByThePicks"]} of {bits} lengths, each whole' if word == 'before' else f'{c["lengthsBegunByThePicks"]} of {bits} begun, {c["lengthsWholeByThePicks"]} whole')]
            rows[word].append((cut, caps))
    first, last = min(t for t, n in zip(ts, differs) if n), max(t for t, n in zip(ts, differs) if n)
    texts = [
        (S.INK, f'WHAT IT IS: two heads\' painters on the same ticks on end of the dev page\'s own first ride of Borderland Keep level 1 with the Rune Stones as the starter (seed {seed}, the computer\'s window 1920x1080, '
                f'the pack as it stands on main {a.main[:8]}; NOT a stored ride). One stone turns at tick {turn}. UPPER ROW, BEFORE: {hb["commit"][:8]} (made {hb["made"]}): a length of the trace is laid when it fits whole between the stone and its corner. '
                f'LOWER ROW, AFTER: {ha["commit"][:8]} (made {ha["made"]}): a length is laid from its near end on, as long as the ground flown gives it. Every cell is the same {side}x{side} px of the GROUND, each pixel drawn {M.TIMES} times; '
                f'where a cut reaches past the window\'s edge the sheet\'s own ground shows. It is no film: how it reads at speed is NOT SEEN here.'),
        (S.DIM_INK, f'MEASURED on the stills themselves: the two heads\' rides are one ride (the facts\' bodies and shapes equal on every tick; the two controls, the same ticks with the stones painted by nothing, equal pixel for pixel). '
                    f'The two rows differ on ticks {first} to {last} of {ts[0]} to {ts[-1]} ({min(n for n in differs if n)} to {max(differs)} px a tick), and every pixel that differs lies within the trace\'s reach as laid ({reach:.0f} px, {M.ROOM} px of room) of a stone listed on that tick. '
                    f'On the stone that turned, against the control, the farthest pixel the painter lit behind the DRAWN stone ({M.LIT} of 255 lighter or more, along the way of its last step): '
                    f'no length lit (lit no farther than the stone\'s own body, {drawn_r:.0f} px) on {len(bare["before"])} ticks after the turn BEFORE, on {len(bare["after"])} AFTER; '
                    f'the largest rise of it from one tick to the next {max(rise["before"]):.0f} px BEFORE (a length and a gap at once), {max(rise["after"]):.0f} px AFTER (the stone\'s step is {step_px:.1f} px); '
                    f'AFTER it lies on no tick past the corner ({M.ROOM} px of room), on no tick nearer the stone than BEFORE, and between {max(0.0, -over):.1f} px past and {short:.1f} px short of the end the painter\'s picks give '
                    f'(a growing length is the bolt\'s own shape made small, and its thin tip is lit under {M.LIT} of 255). The script stops if any of this fails.'),
        ((236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        ((236, 196, 110), S.LINE),
        ((236, 196, 110), M.GUARD),
    ]
    rows_out = [(f'BEFORE: {hb["commit"][:8]}, each length whole or not at all. Ticks {shown[0]} to {shown[-1]}.', rows['before']), (f'AFTER: {ha["commit"][:8]}, each length grows in. The same ticks.', rows['after'])]
    im = M.lay_rows('DUSK KNIGHT. THE RUNE STONE\'S TRACE AFTER A CORNER: EACH LENGTH GROWS IN, IN THE GAME, BEFORE AND AFTER, TICK BY TICK, a working look', texts, rows_out, side, side, M.PER_LINE)
    S.OUT = ROOT / 'out/work' / a.after / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    stem = f'Dusk Knight - The Rune Stone\'s trace grows in after a corner, before and after, in the game, level 1 from tick {shown[0]}, the computer, {ha["commit"][:8]} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    rec = {'window': WINDOW, 'main': a.main, 'before': hb, 'after': ha, 'starter': STARTER, 'seed': seed,
           'rides': {'with': 'the game\'s painter', 'none': 'still.mjs --muteshapes ' + LOOK},
           'litFrom': M.LIT, 'roomPx': M.ROOM, 'pxPerL': per, 'picks': P,
           'asLaidPx': {'reach': round(reach, 2), 'traceWide': round(wide, 2), 'lift': round(lift, 2), 'stoneRadiusDrawn': round(drawn_r, 2), 'stepOfTheDatasSpeed': round(step_px, 3), 'foot': round(foot, 2), 'length': round(long_, 2), 'gap': round(gap, 2)},
           'turnTick': turn, 'theRulesCornerOnTheGroundPx': [round(float(v), 2) for v in corner0], 'theCutsMiddleOnTheGroundPx': [round(float(v), 2) for v in mid],
           'ticksAfterTheTurnWithNoLengthLit': bare, 'risesFromTickToTickPx': rise, 'afterShortOfThePicksEndAtMostPx': short, 'allowedShortPx': a.short,
           'cells': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        (S.OUT / 'stone-grow-game-wide.measures.json').write_text(json.dumps(rec, indent=1) + '\n')
    print(json.dumps({'turn': turn, 'differs': differs, 'bare': bare, 'rise': rise, 'short': short, 'over': over,
                      'cells': [(c['tick'], c.get('theDrawnStoneFromTheCornerPx'), c.get('lastLitBehind_beforePx'), c.get('lastLitBehind_afterPx'), c.get('farEndByThePicks_afterPx'), c.get('lengthsBegunByThePicks'), c.get('lengthsWholeByThePicks')) for c in cells]}))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('stills')
    s.add_argument('folder')
    s.add_argument('--as', dest='commit', required=True)
    t = sub.add_parser('sheet')
    t.add_argument('--before', required=True)
    t.add_argument('--after', required=True)
    t.add_argument('--main', required=True)
    t.add_argument('--short', type=float, default=float(M.ROOM), help='px the last lit pixel may lie short of the end the picks give: the sheet\'s own allowance for the thin tip of a growing length')
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/<after>/leaves, no record: to be looked at before the faults are written')
    a = ap.parse_args()
    (make_stills if a.cmd == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
