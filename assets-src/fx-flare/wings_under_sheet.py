#!/usr/bin/env python3
"""THE HOLY LINE'S WING SWEEP UNDER THE MARKS, A SHEET FIRST, NOTHING WIRED (the lead's ruling of Dec 6, 2026, 9:28 PM MT:
"The sheet: the sweep outside the capped layer, under the marks, the bodies and the knight, at three strengths under ON and
as paint alone under Reduced and Off; in each a ring mark and a lane mark crossing it, the marks edge and fill measured
with and without the sweep; both floors, computer and upright phone; step by step over the sweeps whole life. And your eye
on the shape: ... say whether it reads as a wing rooted at the flank and, if not, lay ONE offer of a shape that does.").

NOTHING HERE IS BUILT. The sweep under the marks is laid by the dev page alone (src/world/effects/dev/dev.ts, `holyUnder`:
the wings' boxes as twins in the scene's own layer under the marks, the one the Pyre's ring lies in); the offer of a shape
is a painter of the dev page alone (dev/wings.ts). The game's painter and the scene are not touched.

  the stills (two jobs at a time, never beside a tsc), into out/work/wg_<kind>_<f>_<word>:
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level <1.5|1.1> --zoom 0.75 --starter knight_lance
      --meet 900 --halt 950 --tick 959 --more 961,962,963,964,965,966 --pulse 960 [--flashing reduced|off]
      --marksstand "circle,2.1,0.9,0.5;capsule,-0.9,1.25,0.5,quarter" --marksfrom out/work/tf_scan2/tellscan-wide.json
      today: --flash holy          none: --flash holyUnder --wings 0,0        u100|u070|u045: --flash holyUnder --wings <s>,<s>
      offer: --flash holyUnder --wings 1,1,offer
    python3 assets-src/fx-flare/compact_at.py out/work/wg_<...>
  DK_MAIN=<the main the tree holds> python3 assets-src/fx-flare/wings_under_sheet.py   (DK_LOOK=1: to /tmp/gs/sp/look, no proof file)

Every still is drawn twice by the page: with the stand-in marks and without them (`nomarks`), the same tick.

PROVES BEFORE IT WRITES, ON THE DRAWN STILLS (else it dies): every still of a case is the same tick, his place on the same
pixel, the same piece, the same marks laid; no two rows set one over the other are equal pixel for pixel at every step; a
stronger sweep stands further off the picture without it than a weaker one; and it MEASURES, on the pixels the sweep
changes that lie in a mark: the marks' EDGE (its dark line) and FILL with the sweep and without it, and how far the mark
stands off its own ground with the sweep and without it.
"""
import importlib.util
import json
import os
import re
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
_spec = importlib.util.spec_from_file_location('pyre_sheet', ROOT / 'assets-src/fx-pyre/sheet.py')
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)
S.OUT = HERE / 'proof'   # this part's own folder, not the helper's

LUM = np.array([0.2126, 0.7152, 0.0722])
FOUND = 8       # PICK of this script: a pixel counts as changed where it stands this much of 255 off the picture without the thing
EDGE_DARK = 70  # PICK of this script: a mark's pixel is of its EDGE where the marked picture's light is under this of 255 ...
EDGE_DROP = 50  # ... and at least this much darker than the picture without the marks; the mark's other pixels are its FILL
VIEW = (1.25, 1.95, 1.95)   # PICK of this script: a cell shows this many L to each side of his ground point, up and down
FLOORS = [('p', 'the palest paving (level 1.5)'), ('d', 'the darkest floor (level 1.1)')]
WINDOWS = [('wide', 'computer'), ('phoneUpright', 'upright phone')]
ROWS = [
    ('today', 'on', 'file', 'TODAY\'S, AS BUILT: in the ground looks\' capped layer, OVER the marks (ON)'),
    ('u100', 'on', 'file', 'UNDER THE MARKS, outside the cap, strength 1 (the painter\'s own paint and light), ON'),
    ('u070', 'on', 'file', 'UNDER THE MARKS, strength 0.7 of the paint and of the light, ON'),
    ('u045', 'on', 'file', 'UNDER THE MARKS, strength 0.45 of the paint and of the light, ON'),
    ('u100', 'red', 'file', 'UNDER THE MARKS, REDUCED: the paint alone at its own share, no added light'),
    ('u100', 'on', 'nomarks', 'THE SHAPE PLAIN: today\'s shape, under the marks\' layer at strength 1, drawn WITHOUT the marks (ON)'),
    ('offer', 'on', 'nomarks', 'THE ONE OFFER OF A SHAPE (dev/wings.ts), strength 1, drawn WITHOUT the marks (ON)'),
    ('offer', 'on', 'file', 'THE ONE OFFER OF A SHAPE, under the marks (ON)'),
]


def stills(kind, f, word, window):
    d = S.WORK / f'wg_{kind}_{f}_{word}'
    j = json.loads(next(d.glob('FACTS-*.json')).read_text())
    return d, [s for s in j['stills'] if s['window'] == window]


def load(d, s, key='file'):
    return np.asarray(Image.open(d / Path(s[key]).name).convert('RGB')).astype(np.int16)


def off(a, b):
    return np.abs(a - b).max(axis=2)


def lum(a):
    return a @ LUM


def case(f, window):
    where = f'{f} {window}'
    nd, none = stills('none', f, 'on', window)
    ticks = [s['tick'] for s in none]
    k = none[0]['pxPerL']
    laid_at = none[0]['pulse']['tick']
    out = {'pxPerL': round(k, 2), 'steps': [t - laid_at for t in ticks], 'marks': none[0]['marks']['laid'], 'kinds': {}}
    pics = {}
    base = {}
    for word in ('on', 'red'):
        bd, bs = stills('none', f, word, window)
        base[word] = [(load(bd, s), load(bd, s, 'nomarks')) for s in bs]
        for s, t in zip(bs, none):
            if s['tick'] != t['tick'] or s['cut'] != t['cut'] or s['riderAt'] != t['riderAt'] or s['marks']['laid'] != t['marks']['laid']:
                S.die(f'{where} none {word}: not the tick, place, piece and marks of ON')
    for kind, word in (('today', 'on'), ('u100', 'on'), ('u070', 'on'), ('u045', 'on'), ('offer', 'on'), ('u100', 'red'), ('u100', 'off')):
        d, js = stills(kind, f, word, window)
        if [s['tick'] for s in js] != ticks:
            S.die(f'{where} {kind} {word}: not the ticks of the stills without the sweep')
        rows = []
        bw = 'on' if word == 'on' else 'red'
        for i, s in enumerate(js):
            t = none[i]
            if s['cut'] != t['cut'] or s['riderAt'] != t['riderAt'] or s['marks']['laid'] != t['marks']['laid']:
                S.die(f'{where} {kind} {word} tick {s["tick"]}: not his place, the piece or the marks of the stills without the sweep')
            a, an = load(d, s), load(d, s, 'nomarks')
            z, zn = base[bw][i]
            pics[(kind, word, i)] = (a, an, s)
            if word == 'off':
                continue
            sweep = off(an, zn) >= FOUND                   # what the sweep changes on the picture without marks
            mark = off(z, zn) >= FOUND                     # what the marks change on the picture without the sweep
            edge = mark & (lum(z) < EDGE_DARK) & (lum(zn) - lum(z) >= EDGE_DROP)
            fill = mark & ~edge
            se, sf = sweep & edge, sweep & fill
            row = {'step': s['tick'] - laid_at, 'sweepPx': int(sweep.sum()), 'sweepLift': round(float((lum(an) - lum(zn))[sweep].mean()), 1) if sweep.any() else 0.0,
                   'sweepInMarkPx': int((sweep & mark).sum()), 'edgePx': int(se.sum()), 'fillPx': int(sf.sum())}
            if se.any():
                row['edgeLight'] = {'without': round(float(lum(z)[se].mean()), 1), 'with': round(float(lum(a)[se].mean()), 1)}
                row['edgeChangedPx'] = int((off(a, z) >= FOUND)[se].sum())
            if sf.any():
                row['fillLight'] = {'without': round(float(lum(z)[sf].mean()), 1), 'with': round(float(lum(a)[sf].mean()), 1)}
                # how far the mark stands off its own ground: the marked picture against the same picture without the marks
                row['fillStandsOff'] = {'without': round(float(off(z, zn)[sf].mean()), 1), 'with': round(float(off(a, an)[sf].mean()), 1)}
            if se.any():
                row['edgeStandsOff'] = {'without': round(float(off(z, zn)[se].mean()), 1), 'with': round(float(off(a, an)[se].mean()), 1)}
            rows.append(row)
        if word != 'off':
            if not any(r['sweepPx'] for r in rows):
                S.die(f'{where} {kind} {word}: no still shows the sweep')
            out['kinds'][f'{kind} {word}'] = rows
    # a stronger sweep stands further off than a weaker one (else the cells are not the strengths they say)
    lifts = {kd: sum(r['sweepLift'] * r['sweepPx'] for r in out['kinds'][f'{kd} on']) for kd in ('u100', 'u070', 'u045')}
    if not (lifts['u100'] > lifts['u070'] > lifts['u045'] > 0):
        S.die(f'{where}: the three strengths do not stand in their order ({lifts})')
    # off against reduced, on the pixels the sweep changes under reduced
    unlike = total = 0
    for i in range(len(ticks)):
        r, rn, _ = pics[('u100', 'red', i)]
        o, on_, _ = pics[('u100', 'off', i)]
        sweep = off(rn, base['red'][i][1]) >= FOUND
        unlike += int((off(o, r)[sweep] > 0).sum())
        total += int(sweep.sum())
    out['offAgainstReduced'] = {'sweepPx': total, 'unlikePx': unlike}
    # no two rows equal at every step
    shown = [(kind, word, key) for kind, word, key, _ in ROWS]
    for i in range(len(shown)):
        for j in range(i + 1, len(shown)):
            pa, pb = shown[i], shown[j]
            if all(np.array_equal(pics[(pa[0], pa[1], n)][0 if pa[2] == 'file' else 1], pics[(pb[0], pb[1], n)][0 if pb[2] == 'file' else 1]) for n in range(len(ticks))):
                S.die(f'{where}: the rows {pa} and {pb} are equal pixel for pixel at every step')
    return out, pics


def cell(a, s, k):
    x0, y0 = s['cut'][0], s['cut'][1]
    cx, cy = int(round(s['riderAt']['px'])) - x0, int(round(s['riderAt']['py'])) - y0
    hw, up, dn = int(VIEW[0] * k), int(VIEW[1] * k), int(VIEW[2] * k)
    h, w = a.shape[:2]
    return a[max(cy - up, 0):min(cy + dn, h), max(cx - hw, 0):min(cx + hw, w)].astype(np.uint8)


def mean_of(rows, key, side):
    got = [(r[key][side], r['fillPx'] if key.startswith('fill') else r['edgePx']) for r in rows if key in r]
    n = sum(w for _, w in got)
    return round(sum(v * w for v, w in got) / n, 1) if n else None


def title_of(m, kind, word, key, text):
    rows = m['kinds'][f'{kind} {word}']
    peak = max(rows, key=lambda r: r['sweepLift'] * r['sweepPx'])
    t = f'{text}. MEASURED: the sweep changes at the most {max(r["sweepPx"] for r in rows)} px, mean lift {peak["sweepLift"]} at step {peak["step"]}'
    if key == 'file':
        e0, e1 = mean_of(rows, 'edgeLight', 'without'), mean_of(rows, 'edgeLight', 'with')
        f0, f1 = mean_of(rows, 'fillLight', 'without'), mean_of(rows, 'fillLight', 'with')
        s0, s1 = mean_of(rows, 'fillStandsOff', 'without'), mean_of(rows, 'fillStandsOff', 'with')
        g0, g1 = mean_of(rows, 'edgeStandsOff', 'without'), mean_of(rows, 'edgeStandsOff', 'with')
        ch = sum(r.get('edgeChangedPx', 0) for r in rows)
        n = sum(r['edgePx'] for r in rows)
        edge = (f'the EDGE\'s light {e0} without the sweep, {e1} with it ({ch} of the {n} edge px in the sweep\'s place changed), the edge stands {g0} off its ground without, {g1} with' if n
                else 'no pixel of a mark\'s EDGE lies where the sweep changes the picture (0 edge px changed)')
        t += f'; where it crosses a mark: {edge}; the FILL\'s light {f0} without, {f1} with, the fill stands {s0} off its ground without, {s1} with'
    return t


def main():
    if not S.MAIN:
        S.die('DK_MAIN: say the main the tree holds')
    kinds = (ROOT / 'src/scenes/level/kinds.ts').read_text().split('\n') if (ROOT / 'src/scenes/level/kinds.ts').exists() else []
    cap_at = next((i + 1 for i, l in enumerate(kinds) if 'GROUND_SHAPE_LOOKS' in l and 'const' in l), 0)
    under_at = next((i + 1 for i, l in enumerate(kinds) if 'SHAPES_UNDER_THE_MARKS' in l and 'const' in l), 0)
    plan = (ROOT / 'src/data/tables.json').read_text().split('\n')
    words = 'a wing sweep beside the mount pushes small foes back'
    plan_at = next((i + 1 for i, l in enumerate(plan) if words in l), 0)
    if not plan_at:
        S.die('the plan\'s words of the wings are not in src/data/tables.json')
    plan_line = re.search(r'"words": "([^"]+)"', plan[plan_at - 1]).group(1)
    measures = {'main': S.MAIN, 'picksOfTheScript': {'found': FOUND, 'edgeDark': EDGE_DARK, 'edgeDrop': EDGE_DROP}, 'cases': {}, 'sheets': []}
    for f, floor in [x for x in FLOORS if x[0] in os.environ.get('DK_FLOORS', 'pd')]:   # DK_FLOORS=p: a look at one floor while the other is shot
        for window, wname in WINDOWS:
            m, pics = case(f, window)
            measures['cases'][f'{f} {window}'] = m
            k = m['pxPerL']
            rows = []
            for kind, word, key, text in ROWS:
                cells = []
                for i, r in enumerate(m['kinds'][f'{kind} {word}']):
                    a, an, s = pics[(kind, word, i)]
                    cap = f'step {r["step"]}: {r["sweepPx"]} px, lift {r["sweepLift"]}' + (f', in a mark {r["sweepInMarkPx"]} px' if key == 'file' else '')
                    cells.append((cap, cell(a if key == 'file' else an, s, k)))
                rows.append((title_of(m, kind, word, key, text), cells))
            o = m['offAgainstReduced']
            mk = ', '.join(f'{x["attack"]} {x["class"]} ({x["kind"]})' for x in m['marks'])
            head = [
                f'A SHEET FIRST, NOTHING WIRED, NOTHING BUILT. The lead\'s ruling of Dec 6, 2026, 9:28 PM MT. {floor}, {wname}, every cell at 100 percent of the still ({k} px a L). Steps {", ".join(str(x) for x in m["steps"])}: the whole life the scene shows a wing\'s box for.',
                f'A STAND-IN: the dev page lays the two boxes the rules would lay and stand-in danger marks ({mk}; copies of marks of a ride, they hurt nobody) across the lower wing; the page\'s rider rode into a crowd and stands from tick 950, seed 20261202, no interface, the main\'s own pack, main {S.MAIN[:8]}. '
                'Every still is drawn with the marks and without them; the measures are of the DRAWN stills.',
                f'THE PLAN ({"src/data/tables.json"} l.{plan_at}): "{plan_line}" and game-plan/BALANCE-build.md l.159 (the boxes start at the flank touch point, perpendicular to facing).',
                f'WHERE IT LIES: today the look is of the ground looks\' capped layer (src/scenes/level/kinds.ts l.{cap_at}), over the marks; on every other row of the two sheets it lies in the scene\'s layer under the marks (kinds.ts l.{under_at}), outside the cap, under the marks, the bodies and the knight. '
                'The row for kit/REQUESTS.md is the lead\'s to write after this look.',
                'EDGE AND FILL: a mark\'s pixel is of its edge where it is dark and far darker than the ground (the picks of the script are in the measures\' file), else of its fill. "Stands off its ground": the marked picture against the same picture without the marks, mean of the largest channel\'s distance, of 255.',
                f'OFF: the paint alone as under Reduced. MEASURED: of the {o["sweepPx"]} px the sweep changes under Reduced over the steps, {o["unlikePx"]} px are unlike under Off (0 wanted). Off is therefore not shown.',
                'NOT THE SWEEP\'S: where the knight stands as a white shape (the steps the crowd hits him) it is the scene\'s white of a hit, and at those steps his own picture covers his bar (said to the lead at 10:34 PM, a row of the scene builder\'s); it is in every row alike.',
                S.LINE,
            ]
            # two sheets a case (one of all eight rows passes the proofs' size): the strengths under the marks, and the shape
            for part, what, some, faults in (('under', 'Wing sweep under the marks at three strengths', rows[:5], FAULTS),
                                             ('shape', 'Wing sweep, the shape of today and one offer of a shape', rows[5:], FAULTS_SHAPE)):
                stem = f'Dusk Knight - {what}, {floor.split(" (")[0]}, {wname}, a trial not built - main {S.MAIN[:8]}'
                im = S.build_sheet(stem.replace('Dusk Knight - ', ''), head, some, faults)
                if S.LOOK:
                    Path('/tmp/gs/sp/look').mkdir(parents=True, exist_ok=True)
                    im.save(f'/tmp/gs/sp/look/wings_{part}_{f}_{window}.png')
                    print('look', part, f, window, im.size)
                else:
                    name, size = S.save(im, stem)
                    measures['sheets'].append({'file': name, 'bytes': size})
    target = Path('/tmp/gs/sp/wings-measures.json') if S.LOOK else HERE / 'proof' / 'wings-under-measures.json'
    target.write_text(json.dumps(measures, indent=1) + '\n')
    print('measures:', target)


FAULTS_FILE = HERE / 'faults' / 'wings-under.txt'
FAULTS = [l for l in FAULTS_FILE.read_text().split('\n') if l.strip()] if FAULTS_FILE.exists() else ['(the faults are not written yet)']
FAULTS_SHAPE_FILE = HERE / 'faults' / 'wings-shape.txt'
FAULTS_SHAPE = [l for l in FAULTS_SHAPE_FILE.read_text().split('\n') if l.strip()] if FAULTS_SHAPE_FILE.exists() else ['(the faults are not written yet)']

if __name__ == '__main__':
    main()
