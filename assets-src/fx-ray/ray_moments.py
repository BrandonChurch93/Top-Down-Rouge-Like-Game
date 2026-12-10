#!/usr/bin/env python3
"""The moments of a ride of the Saint's Ray a sheet of the game's page is made at (ray_ride.mjs writes the scan
this reads). A SWEEP is one cast's: the rules list a box a beam (two, evolved), live for the ticks of its full
circle, relaid every tick where the beam stands (src/sim/weapons/saints_ray.ts). For each form the script names

  alone    a sweep on whose shown steps no body touches a beam and no foe's danger mark is crossed
  crowd    the sweep whose shown steps have the most bodies inside the beam's reach about the knight (no mark)
  mark     a sweep whose beam crosses a foe's DANGER mark on its two middle steps shown

and for each the four steps the sheet shows (COLUMNS): the sweep's first step (the beam kindling), two steps
of its turn at least GAP of the circle apart, picked for the case among the steps between FROM and TO of the
circle (the fewest bodies in reach; the most; the most of a mark crossed), and AFTER steps after its last (the
beam let go, going out). A sweep a hand of cards or a chest stands in (the world's tick held while the steps
run on) is left out, as is one whose reach leaves the window or runs under its top, and one on a
step of which the camera stands at another scale than the level's usual (it draws back at a lord's coming). Only the weapon's highest
rank of the ride is taken for a form. No number of the game is typed here: every size is read from the scan.

  python3 assets-src/fx-ray/ray_moments.py <scan.json> [<another scan of the same level and window> ...]
"""
import json
import math
import sys
from collections import defaultdict

# PICKS of the sheet (none a number of the game):
AFTER = 3        # the last column: this many steps after the sweep's last (the scene lists a shape let go a short time more)
FROM, TO = 0.15, 0.9   # the two middle columns are picked between these shares of the circle
GAP = 0.2        # ... and stand at least this share of the circle apart
TOP = 1 / 10     # the beam's reach stays under this share of the window's height at its top: the interface's bars stand there
COLUMNS = ['first', 'turn-a', 'turn-b', 'after']


def sweeps(scan):
    lines = {l['step']: l for l in scan['lines']}
    # the level's own scale: the view's width most steps have (the camera draws back at a lord's coming; a sweep under that is left out)
    widths = defaultdict(int)
    for line in scan['lines']:
        widths[round(line['view']['w'], 3)] += 1
    usual = max(widths, key=widths.get)
    by = defaultdict(list)
    for line in scan['lines']:
        for s in line['shapes']:
            by[s['from']].append(line)
            break
    out = []
    for born, rows in by.items():
        life = rows[0]['shapes'][0]['until'] - born + 1
        if len(rows) != life:
            continue
        first, last = rows[0], rows[-1]
        after = lines.get(last['step'] + AFTER)
        if after is None or after['shapes'] or after['tick'] - first['tick'] != after['step'] - first['step']:
            continue
        if any(l['phase'] != 'live' or l['overlay'] is not None for l in rows + [after]):
            continue
        beams = len(first['shapes'])
        length = 2 * math.hypot(first['shapes'][0]['hx'], first['shapes'][0]['hy'])

        def inside(l):
            v = l['view']
            dx, dy = l['x'] - v['x'], l['y'] - v['y']
            return abs(dx) <= v['w'] / 2 - length and dy - length >= -v['h'] / 2 + TOP * v['h'] and dy + length <= v['h'] / 2
        if not all(inside(l) for l in rows + [after]):
            continue
        if any(round(l['view']['w'], 3) != usual for l in rows + [after]):
            continue
        mids = [(i, l) for i, l in enumerate(rows) if FROM <= (i + 1) / life <= TO]
        touched = lambda l: sum(s['touched'] for s in l['shapes'])
        marked = lambda l: max([m['points'] for s in l['shapes'] for m in s['marks']] + [0])
        out.append({'from': born, 'life': life, 'beams': beams, 'length': length, 'half': first['shapes'][0]['w'], 'form': first['form'], 'rank': first['rank'],
                    'rows': rows, 'after': after, 'mids': mids, 'touched': touched, 'marked': marked, 'firstStep': first['step']})
    return out


def pair(sw, score):
    """The two middle steps, GAP of the circle apart at the least, with the highest scores (the first by the score, the second the best that stands apart)."""
    # of steps that score alike, the one nearest a third of the circle first (a PICK: the columns then show the beam on two far ways)
    ranked = sorted(sw['mids'], key=lambda il: (-score(il[1]), abs((il[0] + 1) / sw['life'] - 1 / 3), il[0]))
    for a in ranked:
        for b in ranked:
            if abs(a[0] - b[0]) / sw['life'] >= GAP:
                return sorted([a, b])
    return None


def moment(sw, case, picked):
    def step(col, i, l):
        beams = [{'x': s['x'], 'y': s['y'], 'hx': s['hx'], 'hy': s['hy'], 'w': s['w'], 'touched': s['touched'], 'inReach': s['inReach'],
                  'marks': [[m['attack'], m['phase'], m['kind'], m.get('mark'), m['points']] for m in s['marks']]} for s in l['shapes']]
        return {'col': col, 'step': l['step'], 'tick': l['tick'], 'turned': None if i is None else (i + 1) / sw['life'], 'knight': [l['x'], l['y']], 'view': l['view'],
                'phase': l['phase'], 'overlay': l['overlay'], 'beams': beams, 'touched': sum(b['touched'] for b in beams), 'inReach': max([b['inReach'] for b in beams] + [0]),
                'marked': max([m[4] for b in beams for m in b['marks']] + [0])}
    last = sw['rows'][-1]
    steps = [step('first', 0, sw['rows'][0]), step('turn-a', picked[0][0], picked[0][1]), step('turn-b', picked[1][0], picked[1][1]), step('after', None, sw['after'])]
    # the beam let go stands where it ended: the sheet's last column is told where the rules listed it last
    steps[3]['beams'] = [dict(b, touched=0, inReach=0, marks=[]) for b in step('last', sw['life'] - 1, last)['beams']]
    return {'case': case, 'form': sw['form'], 'rank': sw['rank'], 'from': sw['from'], 'life': sw['life'], 'beamCount': sw['beams'], 'length': sw['length'], 'half': sw['half'],
            'firstStep': sw['firstStep'], 'steps': steps}


def pick(scans):
    found = {}
    for form in ('base', 'evolved'):
        of = []
        for name, scan in scans:
            for sw in sweeps(scan):
                if sw['form'] == form and sw['beams'] == (2 if form == 'evolved' else 1):
                    sw['scan'] = name
                    of.append(sw)
        if not of:
            continue
        top = max(sw['rank'] for sw in of)
        of = [sw for sw in of if sw['rank'] == top]
        cases = {}
        best = {}
        for sw in of:
            # alone: no body touched and no mark on any step shown; the fewest bodies inside the reach
            if sw['touched'](sw['rows'][0]) == 0 and sw['marked'](sw['rows'][0]) == 0:
                p = pair(sw, lambda l: -(sw['touched'](l) * 1000 + sw['marked'](l) * 1000 + max(s['inReach'] for s in l['shapes'])))
                if p and all(sw['touched'](l) == 0 and sw['marked'](l) == 0 for _, l in p):
                    key = (-sum(max(s['inReach'] for s in l['shapes']) for _, l in p) - max(s['inReach'] for s in sw['rows'][0]['shapes']), -sw['firstStep'])
                    if 'alone' not in best or key > best['alone'][0]:
                        best['alone'] = (key, sw, p)
            # crowd: the most bodies inside the beam's reach about the knight on the steps shown, the most touched among such, no mark
            reach = lambda l: max(x['inReach'] for x in l['shapes'])
            clear = [il for il in sw['mids'] if sw['marked'](il[1]) == 0]
            if len(clear) >= 2 and sw['marked'](sw['rows'][0]) == 0:
                p = pair(dict(sw, mids=clear), lambda l: reach(l) * 100 + sw['touched'](l))
                if p:
                    key = (min(reach(l) for _, l in p), sum(sw['touched'](l) for _, l in p), reach(sw['rows'][0]), -sw['firstStep'])
                    if 'crowd' not in best or key > best['crowd'][0]:
                        best['crowd'] = (key, sw, p)
            # mark: the most of a danger mark crossed on the two middle steps
            p = pair(sw, sw['marked'])
            if p and all(sw['marked'](l) > 0 for _, l in p):
                key = (min(sw['marked'](l) for _, l in p), sum(sw['marked'](l) for _, l in p), -sw['firstStep'])
                if 'mark' not in best or key > best['mark'][0]:
                    best['mark'] = (key, sw, p)
        for case, (_, sw, p) in best.items():
            cases[case] = dict(moment(sw, case, p), scan=sw['scan'])
        found[form] = cases
    return found


if __name__ == '__main__':
    scans = [(p, json.load(open(p))) for p in sys.argv[1:]]
    first = scans[0][1]
    json.dump({'level': first['level'], 'window': first['window'], 'cases': pick(scans)}, sys.stdout, indent=1)
    print()
