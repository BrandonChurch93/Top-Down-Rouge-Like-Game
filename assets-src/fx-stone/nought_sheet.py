#!/usr/bin/env python3
"""
THE RUNE STONE ON THE TICK OF A TURN: NO TRACE WHERE THE RULES SAY NOUGHT, BEFORE AND AFTER THE READING OF
kit/REQUESTS.md R228 (src/world/effects/stones.ts, layTrace: on a flown circle `arc` 0 is nought, the tick of a
turn or of the release, and no trace is laid behind it on that tick; before, 0 stood for "not told or nought"
and the trace was laid as before the word on that tick).

  python3 assets-src/fx-stone/nought_sheet.py stills <folder> --as <commit>
      grow_sheet.py's two rides of the dev page's own first ride into out/work/<folder> (scratch, never
      committed), the tree's src/ being that commit's: `with` (the game's painter) and `none` (the stones
      painted by nothing: the control). Made once for the head before the reading and once for the head after.
  python3 assets-src/fx-stone/nought_sheet.py sheet --before <folder> --after <folder> --main <sha> [--look] [--faults "..."]
      the leaf, and the record beside it. THE SCRIPT STOPS, and no leaf is written, unless on the stills
      themselves: the two heads' rides are one ride (the facts' bodies and shapes equal, the two controls equal
      pixel for pixel); on every tick on which NO stone listed says nought the two heads are equal pixel for
      pixel; on every tick on which a stone says nought they differ, and every pixel that differs lies within
      the trace's reach of a stone that says nought on that tick; on the one stone that turns, on the tick of
      its turn, the farthest pixel the painter lit behind the DRAWN stone (read from the still against the
      control) lies BEFORE farther back than the stone's own body and AFTER no farther than it; and on the
      ticks after the turn that pixel is the same before and after.

No number of the game is typed here: the sizes are the data's by name, the picks are read from the painter's
file of the commit, the stone's places from the facts of the stills. The ticks are corner_sheet.py's.
"""
import argparse
import json
import math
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
import grow_sheet as G  # noqa: E402

LOOK, STARTER, WINDOW = G.LOOK, G.STARTER, G.WINDOW
SUBJECT = 'nought'
G.SUBJECT = SUBJECT
BEFORE_TURN, AFTER_TURN = 2, 3   # the sheet's own frame: ticks shown before and after the tick of the turn


def says_nought(s):
    return s['look'] == LOOK and s.get('stepL', 0) > 0 and s.get('sinceTurnL') == 0


def sheet(a):
    hb, ts, Fb, pb, seed = G.load(a.before)
    ha, ts2, Fa, pa, seed2 = G.load(a.after)
    if hb['commit'] == ha['commit']:
        S.die('before and after are one commit')
    if seed != seed2:
        S.die('two seeds')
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
    reach, _wide = R.laid(P, radius_l, per)
    lift = S.setting('shot_flight_height_L') * P['low'] * per
    step_px = S.setting('w_runestones_speed_L_s')[0] / S.setting('sim_step_hz') * per
    drawn_r = radius_l * P['share'] * per
    H, Wd = pa['with', ts[0]].shape[:2]
    yy, xx = np.mgrid[0:H, 0:Wd]
    V = {t: M.view(Fa[t]) for t in ts}
    tr, turn, stones = G.the_stone(ts, Fa, V, step_px)
    Gd = dict(zip(tr['ticks'], tr['g']))

    cells, differs, nought_ticks = [], [], []
    for t in ts:
        d = (pb['with', t] != pa['with', t]).any(axis=2)
        n = int(d.sum())
        said = [s for s in stones[t] if says_nought(s)]
        if said:
            nought_ticks.append(t)
            if not n:
                S.die(f'tick {t}: {len(said)} stone(s) say nought and the two heads are equal pixel for pixel')
            near = np.zeros((H, Wd), dtype=bool)
            for s in said:
                near |= (xx - s['px']) ** 2 + (yy - (s['py'] - lift)) ** 2 <= (reach + M.ROOM) ** 2
            if int((d & ~near).sum()):
                S.die(f'tick {t}: px differ between the two heads farther than the trace\'s reach from every stone that says nought')
        elif n:
            S.die(f'tick {t}: no stone listed says nought and the two heads differ on {n} px')
        differs.append(n)
        cell = {'tick': t, 'stonesListed': len(stones[t]), 'stonesThatSayNought': len(said), 'pxThatDifferBeforeAndAfter': n}
        s_now = tr['s'][tr['ticks'].index(t)]
        if not all(k in s_now for k in ('stepL', 'wayRad', 'sinceTurnL')):
            S.die(f'tick {t}: the facts say no words of the stone\'s flight')
        if (t == turn) != (s_now['sinceTurnL'] == 0):
            S.die(f'tick {t}: the rules say {s_now["sinceTurnL"]} L since the turn; nought is wanted on the tick of the turn ({turn}) alone')
        cell['theStoneThatTurnsSaysSinceItsTurnL'] = s_now['sinceTurnL']
        way = (math.cos(s_now['wayRad']), math.sin(s_now['wayRad']))
        mx, my = Gd[t][0] + V[t][0], Gd[t][1] + V[t][1] - lift
        about = (xx - mx) ** 2 + (yy - my) ** 2 <= (reach + M.ROOM) ** 2
        back = -((xx - mx) * way[0] + (yy - my) * way[1])
        for word, pics in (('before', pb), ('after', pa)):
            lit = ((pics['with', t] - pics['none', t]) >= M.LIT).any(axis=2) & about
            if not lit.any():
                S.die(f'tick {t} ({word}): the painter lit nothing about the stone')
            cell[f'lastLitBehind_{word}Px'] = round(float(back[lit].max()), 2)
        if t == turn:
            if not cell['lastLitBehind_beforePx'] > drawn_r + M.ROOM:
                S.die(f'tick {t}: before the reading no trace is lit behind the stone on the tick of its turn ({cell["lastLitBehind_beforePx"]:.1f} px, its body {drawn_r:.1f} px)')
            if cell['lastLitBehind_afterPx'] > drawn_r + M.ROOM:
                S.die(f'tick {t}: after the reading a pixel is lit {cell["lastLitBehind_afterPx"]:.1f} px behind the drawn stone on the tick of its turn, its body {drawn_r:.1f} px')
        elif cell['lastLitBehind_afterPx'] != cell['lastLitBehind_beforePx']:
            S.die(f'tick {t}: off the tick of the turn the last lit pixel behind the stone moved ({cell["lastLitBehind_beforePx"]} to {cell["lastLitBehind_afterPx"]} px)')
        cells.append(cell)
    if turn not in nought_ticks:
        S.die('the tick of the turn is not among the ticks on which a stone says nought')

    shown = list(range(turn - BEFORE_TURN, turn + AFTER_TURN + 1))
    if shown[0] < ts[0] or shown[-1] > ts[-1]:
        S.die('the ticks shown run past the ticks made')
    xs = [Gd[t][0] for t in shown]
    ys = [Gd[t][1] - lift for t in shown]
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
            lit = c[f'lastLitBehind_{word}Px']
            said = 'the tick of its turn: the rules say nought' if t == turn else f'the rules say {c["theStoneThatTurnsSaysSinceItsTurnL"] * per:.0f} px since its turn'
            caps = [f'tick {t}', said, 'no length lit behind the stone' if lit <= drawn_r + M.ROOM else f'lit to {lit:.0f} px behind the stone']
            rows[word].append((cut, caps))
    t_cell = by_tick[turn]
    others = [t for t in nought_ticks if t != turn]
    texts = [
        (S.INK, f'WHAT IT IS: two heads\' painters on the same ticks on end of the dev page\'s own first ride of Borderland Keep level 1 with the Rune Stones as the starter (seed {seed}, the computer\'s window 1920x1080, '
                f'the pack as it stands on main {a.main[:8]}; NOT a stored ride). One stone turns at tick {turn}: on that tick the rules say nought for the way it has flown since its turn. '
                f'UPPER ROW, BEFORE: {hb["commit"][:8]} (made {hb["made"]}): nought was read as "not told" and the whole trace was laid behind the stone on that tick. '
                f'LOWER ROW, AFTER: {ha["commit"][:8]} (made {ha["made"]}), the reading of kit/REQUESTS.md R228: nought lays no trace on that tick. Every cell is the same {side}x{side} px of the GROUND, each pixel drawn {M.TIMES} times; '
                f'where a cut reaches past the window\'s edge the sheet\'s own ground shows. It is no film: how it reads at speed is NOT SEEN here.'),
        (S.DIM_INK, f'MEASURED on the stills themselves, ticks {ts[0]} to {ts[-1]}: the two heads\' rides are one ride (the facts\' bodies and shapes equal on every tick; the two controls, the same ticks with the stones painted by nothing, equal pixel for pixel). '
                    f'A stone listed says nought on {len(nought_ticks)} of the {len(ts)} ticks ({", ".join(str(t) for t in nought_ticks)}); on each of them the two heads differ ({min(by_tick[t]["pxThatDifferBeforeAndAfter"] for t in nought_ticks)} to {max(by_tick[t]["pxThatDifferBeforeAndAfter"] for t in nought_ticks)} px) '
                    f'and every pixel that differs lies within the trace\'s reach as laid ({reach:.0f} px, {M.ROOM} px of room) of a stone that says nought on that tick; on the other {len(ts) - len(nought_ticks)} ticks the two heads are EQUAL PIXEL FOR PIXEL. '
                    f'On the stone that turned, on tick {turn}, against the control, the farthest pixel the painter lit behind the DRAWN stone ({M.LIT} of 255 lighter or more, along the way the scene tells on that tick): '
                    f'{t_cell["lastLitBehind_beforePx"]:.0f} px BEFORE, {t_cell["lastLitBehind_afterPx"]:.0f} px AFTER (the stone\'s own drawn body reaches {drawn_r:.0f} px); on every other tick it is the same before and after. '
                    + (f'The other tick(s) of nought ({", ".join(str(t) for t in others)}) are other stones\'. ' if others else '') + 'The script stops if any of this fails.'),
        ((236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        ((236, 196, 110), S.LINE),
        ((236, 196, 110), M.GUARD),
    ]
    rows_out = [(f'BEFORE: {hb["commit"][:8]}, nought read as not told. Ticks {shown[0]} to {shown[-1]}; the turn is tick {turn}.', rows['before']),
                (f'AFTER: {ha["commit"][:8]}, nought lays no trace (R228). The same ticks.', rows['after'])]
    im = M.lay_rows('DUSK KNIGHT. THE RUNE STONE ON THE TICK OF A TURN: NO TRACE WHERE THE RULES SAY NOUGHT (R228), IN THE GAME, BEFORE AND AFTER, TICK BY TICK, a working look', texts, rows_out, side, side, len(shown))
    S.OUT = ROOT / 'out/work' / a.after / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    stem = f'Dusk Knight - The Rune Stone lays no trace on the tick of a turn, before and after, in the game, level 1 from tick {shown[0]}, the computer, {ha["commit"][:8]} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    rec = {'window': WINDOW, 'main': a.main, 'before': hb, 'after': ha, 'starter': STARTER, 'seed': seed,
           'rides': {'with': 'the game\'s painter', 'none': 'still.mjs --muteshapes ' + LOOK},
           'litFrom': M.LIT, 'roomPx': M.ROOM, 'pxPerL': per, 'picks': P,
           'asLaidPx': {'reach': round(reach, 2), 'lift': round(lift, 2), 'stoneRadiusDrawn': round(drawn_r, 2), 'stepOfTheDatasSpeed': round(step_px, 3)},
           'turnTick': turn, 'ticksOnWhichAStoneSaysNought': nought_ticks, 'theCutsMiddleOnTheGroundPx': [round(float(v), 2) for v in mid],
           'cells': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        out = S.OUT / 'stone-nought-game-wide.measures.json'
        if out.exists():
            S.die(f'{out} stands: a record of a leaf is not written over')
        out.write_text(json.dumps(rec, indent=1) + '\n')
    print(json.dumps({'turn': turn, 'noughtTicks': nought_ticks, 'differs': differs, 'leaf': name, 'bytes': size,
                      'cells': [(c['tick'], c['stonesThatSayNought'], c['pxThatDifferBeforeAndAfter'], c['lastLitBehind_beforePx'], c['lastLitBehind_afterPx']) for c in cells]}))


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
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/<after>/leaves, no record: to be looked at before the faults are written')
    a = ap.parse_args()
    if a.cmd == 'stills':
        G.make_stills(a)
    else:
        sheet(a)


if __name__ == '__main__':
    main()
