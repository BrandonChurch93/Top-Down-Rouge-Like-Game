#!/usr/bin/env python3
"""The moments of a ride of The Wild Hunt a sheet of the game's page is made at
(assets-src/fx-falcon/falcon_ride.mjs --weapon the_wild_hunt --name hunt writes the scan this reads). The rules list
a capsule for every ARROW in flight, from where it was to where it is on that step, and the flock's circles for
every DIVE: a tell while the bird rises, live and flown while it flies, live at the foe while it strikes
(src/sim/weapons/the_wild_hunt.ts). The script names, for the lead's order of Dec 9, 2026, 3:57 AM MT ("alone, in a
crowd, under a foes danger mark"), ONE arrow a row and four steps of its flight, and beside it the dive that
strikes nearest in time to it, at two steps:

  arrow-2nd      the arrow's 2nd step: the trace no longer than it has flown
  arrow-third    a third of its flight
  arrow-2thirds  two thirds of its flight
  arrow-last     its last step
  dive-flight    the dive's last step in flight
  dive-strike    the middle step of its strike

  alone   the fewest bodies about the arrow on its four steps, then the fewest in the window; under no mark
  crowd   the most bodies about the arrow on its four steps; under no mark
  mark    the arrow inside a foe's DANGER mark on the most of its four steps, on its two middle steps at least

Each cell is cut about the place the rules give the arrow (the far end of its capsule) or the bird on that step. An
arrow or a dive a hand of cards or a chest stands in is left out, as is one that leaves the window or flies too
short to show. No number of the game is typed here: every size is read from the scan.

  python3 assets-src/fx-hunt/hunt_moments.py <scan.json> > moments.json
"""
import json
import math
import sys
from collections import defaultdict

# PICKS of the sheet (none a number of the game):
FEWEST = 18     # an arrow shown flies this many steps at the least (the trace at its whole length on its middle steps)
EDGE = 1 / 8    # the place stays this share of the window's smaller side inside its edges on every step shown
TOP = 3 / 10    # ... and under this share of the window's height at its top (the interface's bars and slots; as the Falcons' sheet)
ARROW_COLS = ['arrow-2nd', 'arrow-third', 'arrow-2thirds', 'arrow-last']
DIVE_COLS = ['dive-flight', 'dive-strike']
FORM = 'fusion'


def inside(x, y, v):
    m = EDGE * min(v['w'], v['h'])
    dx, dy = x - v['x'], y - v['y']
    return abs(dx) <= v['w'] / 2 - m and dy >= -v['h'] / 2 + TOP * v['h'] and dy <= v['h'] / 2 - m


def step_of(col, l, s, own):
    return {'col': col, 'step': l['step'], 'tick': l['tick'], 'x': s['x'], 'y': s['y'], 'r': s['r'], 'flight': s['flight'], 'sinceTurn': s['sinceTurn'],
            'knight': [l['x'], l['y']], 'speed': l['speed'], 'view': l['view'], 'phase': l['phase'], 'overlay': l['overlay'],
            'near': len(s['gaps']), 'inView': l['inView'], 'marks': [[m['attack'], m['phase'], m['kind'], m.get('mark')] for m in s['marks']], 'own': own}


def whole(steps, first, last):
    return last['step'] - first['step'] == last['tick'] - first['tick'] and all(st['phase'] == 'live' and st['overlay'] is None for st in steps) \
        and all(inside(st['x'], st['y'], st['view']) for st in steps)


def read(scan):
    by = defaultdict(list)
    for line in scan['lines']:
        for s in line['shapes']:
            by[s['id']].append((line, s))
    arrows, dives = [], []
    for i, rows in by.items():
        if rows[0][1]['kind'] == 'capsule':
            if len(rows) < FEWEST:
                continue
            n = len(rows)
            at = {'arrow-2nd': 1, 'arrow-third': n // 3, 'arrow-2thirds': (2 * n) // 3, 'arrow-last': n - 1}
            steps = []
            for col in ARROW_COLS:
                l, s = rows[at[col]]
                dx, dy = s['x1'] - s['x0'], s['y1'] - s['y0']
                steps.append(step_of(col, l, s, {'kind': 'arrow', 'way': math.atan2(dy, dx), 'stepL': math.hypot(dx, dy), 'flown': s['until'] - s['from'] + 1, 'of': n}))
            if not whole(steps, rows[0][0], rows[-1][0]) or any(st['own']['stepL'] <= 0 for st in steps):
                continue
            hs = [math.atan2(s['y1'] - s['y0'], s['x1'] - s['x0']) for _, s in rows if (s['x1'] - s['x0']) ** 2 + (s['y1'] - s['y0']) ** 2 > 0]
            turned = sum(abs(math.atan2(math.sin(b - a), math.cos(b - a))) for a, b in zip(hs, hs[1:]))
            arrows.append({'id': i, 'firstStep': rows[0][0]['step'], 'flightSteps': n, 'turned': turned, 'steps': steps,
                           'near': sum(st['near'] for st in steps), 'inView': max(st['inView'] for st in steps),
                           'markAt': [bool(st['marks']) for st in steps], 'markSteps': sum(1 for st in steps if st['marks']),
                           'under': any(s['under'] for _, s in rows)})
        else:
            flight = [(l, s) for l, s in rows if s['phase'] == 'live' and s['flight']]
            strike = [(l, s) for l, s in rows if s['phase'] == 'live' and not s['flight']]
            if len(flight) < 3 or len(strike) < 3:
                continue
            fl, fs = flight[-1]
            sl, ss = strike[len(strike) // 2]
            steps = [step_of('dive-flight', fl, fs, {'kind': 'dive'}), step_of('dive-strike', sl, ss, {'kind': 'dive'})]
            if not whole(steps, flight[0][0], strike[-1][0]):
                continue
            dives.append({'id': i, 'strikeStep': strike[0][0]['step'], 'steps': steps, 'markSteps': sum(1 for st in steps if st['marks'])})
    return arrows, dives


def pick(name, scan):
    arrows, dives = read(scan)
    rank = max((l['rank'] or 0) for l in scan['lines'])
    clear = [a for a in arrows if a['markSteps'] == 0 and not a['under']]
    cases = {}
    if clear:
        cases['alone'] = min(clear, key=lambda a: (a['near'], a['inView'], -a['flightSteps'], a['firstStep']))
        cases['crowd'] = max(clear, key=lambda a: (a['near'], a['turned'], -a['firstStep']))
    mark = [a for a in arrows if a['markAt'][1] and a['markAt'][2]]
    if mark:
        cases['mark'] = max(mark, key=lambda a: (a['markSteps'], a['near'], -a['firstStep']))
    out = {}
    for case, a in cases.items():
        # the dive beside it: the one whose strike opens nearest in time to the arrow's flight; in the row of the mark, a dive in a mark where one stands
        pool = dives
        if case == 'mark' and any(d['markSteps'] for d in dives):
            pool = [d for d in dives if d['markSteps']]
        elif case != 'mark':
            pool = [d for d in dives if d['markSteps'] == 0] or dives
        if not pool:
            continue
        d = min(pool, key=lambda d: abs(d['strikeStep'] - a['firstStep']))
        out[case] = {'id': a['id'], 'dive': d['id'], 'rank': rank, 'scan': name, 'firstStep': a['firstStep'], 'flightSteps': a['flightSteps'], 'turned': a['turned'],
                     'near': a['near'], 'markSteps': a['markSteps'], 'markAt': a['markAt'], 'steps': a['steps'] + d['steps']}
    return {FORM: out}


if __name__ == '__main__':
    p = sys.argv[1]
    scan = json.load(open(p))
    json.dump({'level': scan['level'], 'window': scan['window'], 'cases': pick(p, scan)}, sys.stdout, indent=1)
    print()
