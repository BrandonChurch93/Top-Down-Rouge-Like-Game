#!/usr/bin/env python3
"""A DEATH'S BURST TICK BY TICK, BEFORE AND AFTER ITS CURE (Dec 7, 2026).

Since the scene's sha c97c7aa1 a death's burst lives the plan's Steel fade (`steel_blood_fade_s`,
game-plan/ENEMIES-behaviours.md l.63; src/scenes/level/kinds.ts, deathBurstTicks) and no longer the death alone.
BEFORE: the death's painters as they stood, every piece spread over the longer life (the dust, the flash and the
rot slower by the same share). AFTER: the painters read the share of the life the death takes
(src/world/effects/index.ts, deathClipShare): all but the spray is over by the death's end, the spray fades over
the whole life.

THE STILLS (not committed; out/work/db_<state>, one ride of the dev page, the stills at the end of every tick from
the tick before the death to three ticks past the burst's life):
  node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --starter greatsword --meet 900
    --tick <death-1> --more <death>,...,<death+life+2> --packed public/assets --out out/work/db_<state> [--blood off] [--rot whole]
  after_blood, after_grit (--blood off), after_rot (--rot whole): the tree as committed;
  before_blood, before_grit (--blood off): the same tree with deathClipShare answering 1 for the run alone
  (the painters as they stood before the cure; never committed).
The death is found by `--rotcount <from>,<to>,1` on the same ride: one that stands alone for the whole life.

PROVED before the sheet is written: each job is the state its name says (the page's word of blood and of the rot);
the knight stands at the same point of the window in the five jobs at every tick (one ride); no two cells set side
by side are equal pixel for pixel; and the measures the sheet says are counted on the stills themselves.

Run: DK_MAIN=<the head the tree holds> DK_DEATH=<the tick of the death> [DK_LOOK=1] python3 assets-src/fx-steel/death_fade_sheet.py
"""
import json
import os
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402

S.OUT = HERE / 'proof'
STATES = ('before_blood', 'after_blood', 'before_grit', 'after_grit', 'after_rot')
WANT = {'before_blood': (True, None), 'after_blood': (True, None), 'before_grit': (False, None), 'after_grit': (False, None), 'after_rot': (True, 'whole')}
# the cut about the dead body's place, in pixels of the still (a sheet's frame, nothing of the game)
CUT = (-95, 145, -160, 110)


def facts(state):
    d = json.loads((S.WORK / f'db_{state}' / f'FACTS-t{DEATH - 1}.json').read_text())
    return {s['tick']: s for s in d['stills'] if s['mode'] == 'painted'}


def still(state, tick):
    return np.asarray(Image.open(S.WORK / f'db_{state}' / f'level-wide-t{tick}-painted.png').convert('RGB'))


def differing(a, b):
    return np.any(a != b, axis=2)


def main():
    if not S.MAIN:
        S.die('DK_MAIN: say the head the tree holds')
    fade_s = S.setting('steel_blood_fade_s')
    row = next(l for l in (S.ROOT / 'game-plan/ENEMIES-behaviours.md').read_text().splitlines() if l.startswith('| Death |'))
    regular_s = float(re.match(r'(\d+) over ([\d.]+) s', row.split('|')[2].strip()).group(2))
    elite_s = float(re.match(r'(\d+) over ([\d.]+) s', row.split('|')[4].strip()).group(2))
    F = {s: facts(s) for s in STATES}
    step_hz = int(S.setting('sim_step_hz'))
    # as the rules count ticks (src/sim/contract/ticks.ts, ticksOf: whole thousandths of a second, rounded up)
    ticks_of = lambda sec: (round(sec * 1000) * step_hz + 999) // 1000  # noqa: E731
    life = ticks_of(fade_s)
    death = min(ticks_of(regular_s), ticks_of(elite_s))
    ticks = list(range(DEATH, DEATH + life + 3))
    # each job is the state its name says
    for s in STATES:
        for t in ticks:
            f = F[s][t]
            blood, rot = WANT[s]
            if f['blood'] is not blood:
                S.die(f'{s} tick {t}: blood {f["blood"]} where {blood} is wanted')
            said = (f.get('rot') or {}).get('mode')
            if said != rot:
                S.die(f'{s} tick {t}: the rot {said} where {rot} is wanted')
    # one ride: the knight at the same point of the window in the five jobs at every tick
    for t in ticks:
        if len({json.dumps(F[s][t]['knight'], sort_keys=True) for s in STATES}) != 1:
            S.die(f'tick {t}: the knight does not stand at one point in the five jobs')
    # the dead body's place by tick, as the page says it of the death it stood the rot in for (by the camera and the shake of that picture)
    place = {}
    for t in range(DEATH, DEATH + life):
        d = F['after_rot'][t]['rot']['deaths']
        if len(d) != 1 or d[0]['tick'] != DEATH:
            S.die(f'tick {t}: the death of tick {DEATH} does not stand alone: {[x["tick"] for x in d]}')
        place[t] = (d[0]['px'], d[0]['py'])
    for t in range(DEATH + life, DEATH + life + 3):
        if F['after_rot'][t]['rot']['deaths']:
            S.die(f'tick {t}: a burst is still shown past its life')
    body = F['after_rot'][DEATH]['rot']['deaths'][0]

    def cut(a, t):
        px, py = place[t]
        x0, x1, y0, y1 = int(round(px)) + CUT[0], int(round(px)) + CUT[1], int(round(py)) + CUT[2], int(round(py)) + CUT[3]
        if x0 < 0 or y0 < 0 or x1 > a.shape[1] or y1 > a.shape[0]:
            S.die(f'tick {t}: the cut leaves the window')
        return a[y0:y1, x0:x1]

    # THE MEASURES, counted on the stills: pixels of the whole still that differ between two states at the same tick,
    # and how far those pixels lie from the dead body's place
    curves = {k: [] for k in ('beforeAfterBlood', 'beforeAfterGrit', 'bloodGritBefore', 'bloodGritAfter', 'rotBloodAfter', 'bloodGritAfterStrength', 'bloodGritBeforeStrength')}
    reach = [0, 0, 0, 0]
    for t in ticks:
        bb, ab, bg, ag, ar = (still(s, t) for s in STATES)
        pairs = {'beforeAfterBlood': (bb, ab), 'beforeAfterGrit': (bg, ag), 'bloodGritBefore': (bb, bg), 'bloodGritAfter': (ab, ag), 'rotBloodAfter': (ar, ab)}
        for k, (a, b) in pairs.items():
            curves[k].append(int(differing(a, b).sum()))
        curves['bloodGritAfterStrength'].append(int(np.abs(ab.astype(int) - ag.astype(int)).sum()))
        curves['bloodGritBeforeStrength'].append(int(np.abs(bb.astype(int) - bg.astype(int)).sum()))
        if t in place:
            m = differing(bb, ab) | differing(bg, ag) | differing(bb, bg) | differing(ab, ag)
            ys, xs = np.nonzero(m)
            if len(xs):
                px, py = place[t]
                reach = [min(reach[0], int(xs.min() - px)), max(reach[1], int(xs.max() - px)), min(reach[2], int(ys.min() - py)), max(reach[3], int(ys.max() - py))]
    if reach[0] < CUT[0] or reach[1] > CUT[1] or reach[2] < CUT[2] or reach[3] > CUT[3]:
        S.die(f'the cut {CUT} does not hold every pixel the four states differ in: {reach}')
    n_of = lambda k, n: curves[k][n]  # noqa: E731
    # what the sheet says, held on the stills
    for k in ('beforeAfterBlood', 'beforeAfterGrit'):
        for n in range(1, life):
            if n_of(k, n) == 0:
                S.die(f'{k}: before and after are equal pixel for pixel at tick {n} of the burst')
    for k in ('bloodGritBefore', 'bloodGritAfter'):
        if n_of(k, life - 1) == 0:
            S.die(f'{k}: nothing of the spray is seen on the last tick of the life')
    for k in curves:
        for n in range(life, life + 3):
            if n_of(k, n) != 0:
                S.die(f'{k}: the states differ at tick {n}, past the burst\'s life')
    strength = curves['bloodGritAfterStrength']
    thins = all(strength[n] < strength[n - 1] for n in range(death + 1, life + 1))
    rot_ticks = [n for n in range(life) if n_of('rotBloodAfter', n) > 0]

    shown = [1, 4, 8, 12, death - 2, death - 1, death, death + 4, death + 8, life - 1]
    names = {'before_blood': 'BEFORE, Blood On: every piece spread over the longer life (the scene\'s c97c7aa1 with the painters as they stood)',
             'after_blood': 'AFTER, Blood On: all but the spray over by the death\'s end, the spray fading to the end of the life',
             'before_grit': 'BEFORE, Blood Off: the grit and its embers in the spray\'s place, spread over the longer life',
             'after_grit': 'AFTER, Blood Off: the embers over by the death\'s end, the grit fading to the end of the life',
             'after_rot': 'AFTER, Blood On, with the rot of the Blightborn spread stood in at this death BY THE DEV PAGE (not a ride; the puff about it is the page\'s too)'}
    rows, every = [], []
    for s in STATES:
        cells = []
        for n in shown:
            t = DEATH + n
            c = np.ascontiguousarray(cut(still(s, t), t))
            mark = ' (the death\'s last tick)' if n == death - 1 else (' (the death is over)' if n == death else '')
            cells.append((f'tick {n} of {life}{mark}', c))
            every.append((f'{s} {n}', c))
        rows.append((names[s], cells))
    least = S.differ(every, 'a death tick by tick')
    measures = {
        'main': S.MAIN, 'death': {'tick': DEATH, 'body': body['body'], 'form': body['form'], 'rPx': body['rPx']},
        'lifeTicks': life, 'deathTicks': death, 'stepHz': step_hz, 'cut': list(CUT), 'reachOfTheDifferingPixels': reach,
        'leastDifferingPxOfTwoCells': least, 'sprayThinsEveryTickFromTheDeathsEnd': thins, 'rotDiffersAtTicks': rot_ticks,
        'byTickOfTheBurst': curves,
        'how': 'pixels of the whole 1920x1080 still that differ between the two states at the same tick of one ride; Strength: the sum of the absolute differences of the three colours',
    }
    head = [
        f'Main {S.MAIN[:8]} under the scene\'s c97c7aa1 and this tree; wide 1920x1080, land 1 level 5, the Greatsword, seed {F["after_blood"][DEATH]["seed"]}; the death of a regular Boar Raider at tick {DEATH}, alone for its whole burst. Every cell is a cut of {CUT[1] - CUT[0]}x{CUT[3] - CUT[2]} px of a still at 100 percent, the dead body\'s place at the same point of every cell.',
        f'THE CHANGE: the scene now shows a death\'s burst for the plan\'s Steel fade, {life} ticks (steel_blood_fade_s {fade_s} s, game-plan/ENEMIES-behaviours.md l.63), where it showed the death alone, {death} ticks (the Death row of the Clip table, l.629). BEFORE the cure every piece of the burst was spread over the {life}. AFTER: the dust, the splinters, the flash and the embers run over the first {death} ticks as they did on main, and the spray (the grit with Blood Off) fades from the same tick as before to nothing at tick {life}.',
        f'MEASURED on the stills: no two cells are equal pixel for pixel (least {least} px differing); before and after differ at every tick 1 to {life - 1} of the burst (Blood On {min(curves["beforeAfterBlood"][1:life])} to {max(curves["beforeAfterBlood"])} px, Blood Off {min(curves["beforeAfterGrit"][1:life])} to {max(curves["beforeAfterGrit"])} px) and are equal at ticks {life} to {life + 2}; the spray is still seen on tick {life - 1} (Blood On differs from Blood Off in {n_of("bloodGritAfter", life - 1)} px) and nothing is left at tick {life} (0 px); from tick {death} on the difference of Blood On and Blood Off {"thins at every tick" if thins else "does NOT thin at every tick"}; every differing pixel lies within the cut ({reach[0]} to {reach[1]} px across, {reach[2]} to {reach[3]} px down of the body\'s place).',
        f'The rot row differs from the row above it at ticks {rot_ticks[0]} to {rot_ticks[-1]}: that is the rot AND the page\'s puff together, so the stills alone do not say when the rot ends. STATED of the tests (tests/world/effects/flashes.test.ts, keys.test.ts): the rot lays nothing at ticks 1 to 3, lays from tick 4, and nothing from tick {death} on.',
        S.LINE,
    ]
    faults = FAULTS
    im = S.build_sheet('Dusk Knight: a death\'s burst tick by tick, before and after the Steel fade\'s cure', head, rows, faults)
    if S.LOOK:
        out = Path('/tmp/gs/db'); out.mkdir(parents=True, exist_ok=True)
        im.save(out / 'sheet.png')
        (out / 'measures.json').write_text(json.dumps(measures, indent=1))
        print(f'look: {out}/sheet.png {im.width}x{im.height}')
        print(json.dumps({k: v for k, v in measures.items() if k != 'byTickOfTheBurst'}))
        for k, v in curves.items():
            print(k, v)
        return
    S.save(im, f'Dusk Knight - a deaths burst tick by tick before and after the Steel fades cure - main {S.MAIN[:8]} under {HEAD8}')
    (S.OUT / 'death-fade-measures.json').write_text(json.dumps(measures, indent=1) + '\n')


DEATH = int(os.environ.get('DK_DEATH', '0'))
HEAD8 = os.environ.get('DK_HEAD', '')[:8]
FAULTS_FILE = HERE / 'faults' / 'death-fade.txt'
FAULTS = [l for l in FAULTS_FILE.read_text().splitlines() if l.strip()] if FAULTS_FILE.exists() else ['(not yet looked at: a look, not a sheet)']

if __name__ == '__main__':
    if not DEATH:
        S.die('DK_DEATH: say the tick of the death')
    if not S.LOOK and not HEAD8:
        S.die('DK_HEAD: say the head of this tree')
    main()
