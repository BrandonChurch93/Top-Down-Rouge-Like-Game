#!/usr/bin/env python3
"""THE HOLY LINE'S WING SWEEP UNDER REDUCED AND OFF, THE PAINT WHOLE, A SHEET FIRST, NOTHING WIRED (the lead's ruling of Dec 6,
2026, 10:52 PM MT: "Q2 YES, a look first: under Reduced and Off the paint whole where no light is laid, one sheet beside
todays, then I rule. Q3 YES your pick: the offer, the swept pinions, as the ground sweep, after one pass that gives the
pinions unlike lengths and softens the hard streaks; it must last the boxs whole life").

NOTHING HERE IS BUILT. The sweep under the marks is laid by the dev page alone (src/world/effects/dev/dev.ts, `holyUnder`),
its shape by the dev page's painter after the pass (dev/wings.ts). The game's painter and the scene are not touched.

  the stills (two jobs at a time, never beside a tsc), into out/work/wr_<kind>_<f>_<word>:
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level <1.5|1.1> --zoom 0.75 --starter knight_lance
      --meet 900 --halt 950 --tick 959 --more 961,962,963,964,965,966 --pulse 960 [--flashing reduced|off]
      --marksstand "circle,2.1,0.9,0.5;capsule,-0.9,1.25,0.5,quarter" --marksfrom out/work/tf_scan2/tellscan-wide.json
      --packed public/assets
      none: --flash holyUnder --wings 0,0            today: --flash holy (the game's own, as built)
      pass (on): --flash holyUnder --wings 0.7,0.7,offer
      whole (reduced, off): --flash holyUnder --wings 1,1,offer,2      p070 (reduced): --flash holyUnder --wings 0.7,0.7,offer,2
    python3 assets-src/fx-flare/compact_at.py out/work/wr_<...>
  DK_MAIN=<the head the tree holds> python3 assets-src/fx-flare/wings_reduced_sheet.py   (DK_LOOK=1: to /tmp/gs/sp/look)

THE PAINT WHOLE: where no light is laid the page lays each pinion's paint at twice its share under the light, so that the
pinion itself stands at 1 (its soft under-layer and its two twins at twice their shares), times the fade of its life.

PROVES BEFORE IT WRITES, ON THE DRAWN STILLS (else it dies): every still of a case is the same tick, his place on the same
pixel, the same piece, the same marks laid; no two rows are equal pixel for pixel at every step; every row shows the sweep
at EVERY step of the box's life, the last one too; the paint whole stands further off the picture without it than the
paint at 0.7. MEASURES the sweep's own lift, the marks' edge and fill with it and without, and Off against Reduced.
"""
import importlib.util
import json
import os
import re
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
_spec = importlib.util.spec_from_file_location('wings_under_sheet', HERE / 'wings_under_sheet.py')
W = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(W)
S = W.S

# kind, word, the picture (file: with the marks; nomarks: without), the row's words
ROWS = [
    ('today', 'red', 'file', 'TODAY\'S, AS BUILT, under REDUCED: the game\'s own shape, its paint alone at its own share, in the ground looks\' capped layer OVER the marks'),
    ('pass', 'on', 'file', 'FOR THE EYE, ON: the swept pinions after the pass, under the marks at 0.7 of the paint and of the light (the ruling of 10:52 PM)'),
    ('whole', 'red', 'file', 'REDUCED, THE PAINT WHOLE: no added light; each pinion\'s paint at 1, under the marks'),
    ('whole', 'red', 'nomarks', 'REDUCED, THE PAINT WHOLE, the same stills drawn WITHOUT the marks'),
    ('p070', 'red', 'file', 'REDUCED, THE PAINT AT 0.7 (the share the light has under ON), under the marks: the other way to lay it'),
]
KINDS = (('today', 'red'), ('today', 'off'), ('pass', 'on'), ('whole', 'red'), ('whole', 'off'), ('p070', 'red'))


def stills(kind, f, word, window):
    d = S.WORK / f'wr_{kind}_{f}_{word}'
    j = json.loads(next(d.glob('FACTS-*.json')).read_text())
    return d, [s for s in j['stills'] if s['window'] == window]


def case(f, window):
    where = f'{f} {window}'
    nd, none = stills('none', f, 'on', window)
    ticks = [s['tick'] for s in none]
    k = none[0]['pxPerL']
    laid_at = none[0]['pulse']['tick']
    out = {'pxPerL': round(k, 2), 'steps': [t - laid_at for t in ticks], 'marks': none[0]['marks']['laid'], 'kinds': {}}
    base = {}
    for word in ('on', 'red', 'off'):
        bd, bs = stills('none', f, word, window)
        if [s['tick'] for s in bs] != ticks:
            S.die(f'{where} none {word}: not the ticks of ON')
        base[word] = [(W.load(bd, s), W.load(bd, s, 'nomarks')) for s in bs]
        for s, t in zip(bs, none):
            if s['cut'] != t['cut'] or s['riderAt'] != t['riderAt'] or s['marks']['laid'] != t['marks']['laid']:
                S.die(f'{where} none {word}: not the place, piece and marks of ON')
    pics = {}
    for kind, word in KINDS:
        d, js = stills(kind, f, word, window)
        if [s['tick'] for s in js] != ticks:
            S.die(f'{where} {kind} {word}: not the ticks of the stills without the sweep')
        rows = []
        for i, s in enumerate(js):
            t = none[i]
            if s['cut'] != t['cut'] or s['riderAt'] != t['riderAt'] or s['marks']['laid'] != t['marks']['laid']:
                S.die(f'{where} {kind} {word} tick {s["tick"]}: not his place, the piece or the marks of the stills without the sweep')
            a, an = W.load(d, s), W.load(d, s, 'nomarks')
            z, zn = base[word][i]
            pics[(kind, word, i)] = (a, an, s)
            sweep = W.off(an, zn) >= W.FOUND
            mark = W.off(z, zn) >= W.FOUND
            edge = mark & (W.lum(z) < W.EDGE_DARK) & (W.lum(zn) - W.lum(z) >= W.EDGE_DROP)
            fill = mark & ~edge
            se, sf = sweep & edge, sweep & fill
            row = {'step': s['tick'] - laid_at, 'sweepPx': int(sweep.sum()), 'sweepLift': round(float((W.lum(an) - W.lum(zn))[sweep].mean()), 1) if sweep.any() else 0.0,
                   'sweepStandsOff': round(float(W.off(an, zn)[sweep].mean()), 1) if sweep.any() else 0.0,
                   'sweepInMarkPx': int((sweep & mark).sum()), 'edgePx': int(se.sum()), 'fillPx': int(sf.sum())}
            if se.any():
                row['edgeLight'] = {'without': round(float(W.lum(z)[se].mean()), 1), 'with': round(float(W.lum(a)[se].mean()), 1)}
                row['edgeChangedPx'] = int((W.off(a, z) >= W.FOUND)[se].sum())
                row['edgeStandsOff'] = {'without': round(float(W.off(z, zn)[se].mean()), 1), 'with': round(float(W.off(a, an)[se].mean()), 1)}
            if sf.any():
                row['fillLight'] = {'without': round(float(W.lum(z)[sf].mean()), 1), 'with': round(float(W.lum(a)[sf].mean()), 1)}
                row['fillStandsOff'] = {'without': round(float(W.off(z, zn)[sf].mean()), 1), 'with': round(float(W.off(a, an)[sf].mean()), 1)}
            rows.append(row)
        out['kinds'][f'{kind} {word}'] = rows
        # the box's whole life: the offer's rows show the sweep at every step; today's is said as it is
        lost = [r['step'] for r in rows if not r['sweepPx']]
        if kind != 'today' and lost:
            S.die(f'{where} {kind} {word}: no sweep found at the steps {lost}: it does not last the box\'s whole life')
        out.setdefault('stepsWithNoSweep', {})[f'{kind} {word}'] = lost
    # the paint whole stands further off than the paint at 0.7 (else the rows are not what they say)
    far = {kd: sum(r['sweepStandsOff'] * r['sweepPx'] for r in out['kinds'][f'{kd} red']) for kd in ('whole', 'p070')}
    if not (far['whole'] > far['p070'] > 0):
        S.die(f'{where}: the paint whole does not stand further off than the paint at 0.7 ({far})')
    # Off against Reduced, on the pixels the sweep changes under Reduced
    out['offAgainstReduced'] = {}
    for kind in ('today', 'whole'):
        unlike = total = 0
        for i in range(len(ticks)):
            r, rn, _ = pics[(kind, 'red', i)]
            o, on_, _ = pics[(kind, 'off', i)]
            sweep = W.off(rn, base['red'][i][1]) >= W.FOUND
            unlike += int((W.off(o, r)[sweep] > 0).sum())
            total += int(sweep.sum())
        out['offAgainstReduced'][kind] = {'sweepPx': total, 'unlikePx': unlike}
    shown = [(kind, word, key) for kind, word, key, _ in ROWS]
    for i in range(len(shown)):
        for j in range(i + 1, len(shown)):
            pa, pb = shown[i], shown[j]
            if all(np.array_equal(pics[(pa[0], pa[1], n)][0 if pa[2] == 'file' else 1], pics[(pb[0], pb[1], n)][0 if pb[2] == 'file' else 1]) for n in range(len(ticks))):
                S.die(f'{where}: the rows {pa} and {pb} are equal pixel for pixel at every step')
    return out, pics


def title_of(m, kind, word, key, text):
    rows = m['kinds'][f'{kind} {word}']
    peak = max(rows, key=lambda r: r['sweepStandsOff'] * r['sweepPx'])
    last = rows[-1]
    t = (f'{text}. MEASURED: the sweep changes at the most {max(r["sweepPx"] for r in rows)} px; at step {peak["step"]} it stands {peak["sweepStandsOff"]} off the picture without it '
         f'(light {peak["sweepLift"]:+}); at the last step {last["step"]}: {last["sweepPx"]} px, {last["sweepStandsOff"]} off')
    if key == 'file':
        ch = sum(r.get('edgeChangedPx', 0) for r in rows)
        n = sum(r['edgePx'] for r in rows)
        f0, f1 = W.mean_of(rows, 'fillLight', 'without'), W.mean_of(rows, 'fillLight', 'with')
        s0, s1 = W.mean_of(rows, 'fillStandsOff', 'without'), W.mean_of(rows, 'fillStandsOff', 'with')
        t += (f'; where it crosses a mark: {ch} of the {n} px of a mark\'s EDGE in the sweep\'s place changed; the FILL\'s light {f0} without, {f1} with, '
              f'the fill stands {s0} off its ground without, {s1} with')
    return t


def main():
    if not S.MAIN:
        S.die('DK_MAIN: say the head the tree holds')
    kinds = (ROOT / 'src/scenes/level/kinds.ts').read_text().split('\n')
    cap_at = next((i + 1 for i, l in enumerate(kinds) if 'GROUND_SHAPE_LOOKS' in l and 'const' in l), 0)
    under_at = next((i + 1 for i, l in enumerate(kinds) if 'SHAPES_UNDER_THE_MARKS' in l and 'const' in l), 0)
    settings = (ROOT / 'game-plan/GAME-PLAN-settings.md').read_text().split('\n')
    flash_at = next((i + 1 for i, l in enumerate(settings) if '`flashing`' in l and '`reduced` caps luminance pulses' in l), 0)
    if not flash_at:
        S.die('the plan\'s line of the setting `flashing` is not in game-plan/GAME-PLAN-settings.md')
    wings = (ROOT / 'src/world/effects/dev/wings.ts').read_text()
    long = re.search(r'\n  long: \[([^\]]+)\]', wings).group(1)
    fade_to = re.search(r'fadeTo: ([0-9.]+)', wings).group(1)
    measures = {'head': S.MAIN, 'picksOfTheScript': {'found': W.FOUND, 'edgeDark': W.EDGE_DARK, 'edgeDrop': W.EDGE_DROP}, 'cases': {}, 'sheets': []}
    for f, floor in [x for x in W.FLOORS if x[0] in os.environ.get('DK_FLOORS', 'pd')]:
        for window, wname in W.WINDOWS:
            m, pics = case(f, window)
            measures['cases'][f'{f} {window}'] = m
            k = m['pxPerL']
            rows = []
            for kind, word, key, text in ROWS:
                cells = []
                for i, r in enumerate(m['kinds'][f'{kind} {word}']):
                    a, an, s = pics[(kind, word, i)]
                    cap = f'step {r["step"]}: {r["sweepPx"]} px, {r["sweepStandsOff"]} off' + (f', in a mark {r["sweepInMarkPx"]} px' if key == 'file' else '')
                    cells.append((cap, W.cell(a if key == 'file' else an, s, k)))
                rows.append((title_of(m, kind, word, key, text), cells))
            o = m['offAgainstReduced']
            mk = ', '.join(f'{x["attack"]} {x["class"]} ({x["kind"]})' for x in m['marks'])
            lost = m['stepsWithNoSweep']['today red']
            head = [
                f'A SHEET FIRST, NOTHING WIRED, NOTHING BUILT. The lead\'s ruling of Dec 6, 2026, 10:52 PM MT: "under Reduced and Off the paint whole where no light is laid, one sheet beside todays, then I rule." {floor}, {wname}, every cell at 100 percent of the still ({k} px a L). Steps {", ".join(str(x) for x in m["steps"])}: the whole life the scene shows a wing\'s box for.',
                f'A STAND-IN: the dev page lays the two boxes the rules would lay and stand-in danger marks ({mk}; copies of marks of a ride, they hurt nobody) across the lower wing; the page\'s rider rode into a crowd and stands from tick 950, seed 20261202, no interface, the tree\'s own committed pack. '
                f'THE TREE: the T55 trial head {S.MAIN[:8]} (not main yet) under the effects\' branch. Every still is drawn with the marks and without them; the measures are of the DRAWN stills.',
                f'THE PASS (dev/wings.ts, the ruling\'s Q3): the pinions\' lengths as shares of the longest the box lets each be: {long} (STATED from the file, not measured on a still); the hard streaks softened with the one piece there is (a broad faint under-layer and a twin to each side of every pinion, no new take); '
                f'it goes out to {fade_to} of its strength on the box\'s last step and not to nothing. MEASURED: every row of the offer shows the sweep at every step, the last too' + (f'; today\'s shows none at the steps {lost}.' if lost else '; today\'s too.'),
                'THE PAINT WHOLE: where no light is laid each pinion\'s paint stands at 1 (under the light it is half that, the light does the rest), its soft under-layer and twins at twice their shares, times the fade. '
                f'THE PLAN (game-plan/GAME-PLAN-settings.md l.{flash_at}) is why no added light is laid under Reduced and Off; the paint stays in both (the lead\'s Flashing rule).',
                f'WHERE IT LIES: today the look is of the ground looks\' capped layer (src/scenes/level/kinds.ts l.{cap_at}), over the marks; the offer lies in the scene\'s layer under the marks (kinds.ts l.{under_at}), outside the cap, under the marks, the bodies and the knight.',
                '"Stands off": mean distance of the largest channel, of 255, against the same still without the sweep. EDGE AND FILL: a mark\'s pixel is of its edge where it is dark and far darker than the ground (the picks are in the measures\' file), else of its fill.',
                f'OFF: MEASURED against Reduced on the pixels the sweep changes under Reduced, over the steps: the paint whole {o["whole"]["unlikePx"]} of {o["whole"]["sweepPx"]} px unlike, today\'s {o["today"]["unlikePx"]} of {o["today"]["sweepPx"]} px unlike (0 wanted). '
                + ('Off is therefore not shown.' if not (o['whole']['unlikePx'] or o['today']['unlikePx']) else 'OFF IS NOT REDUCED HERE: see the measures\' file.'),
                'NOT THE SWEEP\'S: where the knight stands as a white shape (the steps the crowd hits him) it is the scene\'s white of a hit, and at those steps his own picture covers his bar (said to the lead Dec 6 at 10:34 PM, a row of the scene builder\'s); it is in every row alike.',
                S.LINE,
            ]
            stem = f'Dusk Knight - Wing sweep under Reduced, the paint whole beside today\'s, {floor.split(" (")[0]}, {wname}, a trial not built - T55 trial {S.MAIN[:8]}'
            im = S.build_sheet(stem.replace('Dusk Knight - ', ''), head, rows, FAULTS)
            if S.LOOK:
                Path('/tmp/gs/sp/look').mkdir(parents=True, exist_ok=True)
                im.save(f'/tmp/gs/sp/look/wingsred_{f}_{window}.png')
                print('look', f, window, im.size)
            else:
                name, size = S.save(im, stem)
                measures['sheets'].append({'file': name, 'bytes': size})
    target = Path('/tmp/gs/sp/wings-reduced-measures.json') if S.LOOK else HERE / 'proof' / 'wings-reduced-measures.json'
    target.write_text(json.dumps(measures, indent=1) + '\n')
    print('measures:', target)


FAULTS_FILE = HERE / 'faults' / 'wings-reduced.txt'
FAULTS = [l for l in FAULTS_FILE.read_text().split('\n') if l.strip()] if FAULTS_FILE.exists() else ['(the faults are not written yet)']

if __name__ == '__main__':
    main()
