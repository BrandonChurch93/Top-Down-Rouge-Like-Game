#!/usr/bin/env python3
"""The moments of a ride of the Plague Mire a sheet of the game's page is made at (assets-src/fx-falcon/falcon_ride.mjs
--weapon plague_mire --name pool writes the scan this reads). A LIFE is one pool's: the rules list its circle as a
tell from the tick it is laid until it opens (it bubbles), then live until the last tick of its life; in the
evolved form (the Drowned Fen) its radius grows evenly with its age (src/sim/weapons/plague_mire.ts). For each
form the script names (the lead's order of Dec 9, 2026, 9:11 AM MT, 3)

  alone    a pool no other pool touches, under no foe's mark, the fewest bodies in it (evolved: where a ride has no
           such pool, as with few foes all the pools of a cast land on ONE spot, the cast whose pools no other touches)
  crowd    the life with the most bodies inside the pool (no mark)
  mark     a life that stands inside a foe's DANGER mark as it opens and at its middle
  same     (base) two pools laid on ONE spot (BALANCE-weapons.md l.953) and no third: a life of one of them
  touch    (evolved) two pools laid apart by the place rule (l.953: the next spot at least 1.5 radius away) that run
           into one another; the pair that opens apart and touches as it grows where a ride has one
  over     (evolved) the pools of one cast lying over one another on ONE spot (l.953: "if none, the densest again")
  most     the step on which the most pools of the weapon are open at once (l.954, w_mire_max_pools), with the most
           bodies in the window: ONE still, about the middle of all the pools

and for each life the steps the sheet shows (LIFE: welling up, a third into its tell; the tick it opens; the last
tick before its second tick, the bubbles at their largest; the middle of its life; its last tick; AFTER steps after
the rules let it go). A pair's row is cut about the middle of the two pools. A life
a hand of cards or a chest stands in is left out, as is one whose place leaves the window. No number of the game
is typed here: every size is read from the scan, every time by name from src/data/settings.json.

  python3 assets-src/fx-mire/mire_moments.py <scan.json> [<another scan of the same level and window> ...] [--skip <id,id>]
"""
import json
import os
import sys
from collections import defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
# PICKS of the sheet (none a number of the game):
ABOUT = 1.5    # a body is ABOUT a pool within this many of its radii
AFTER = 3      # the last column: this many steps after the pool's last (the scene lists a shape let go a short time more)
EDGE = 1.15    # the place stays this many radii inside the window's edges on every step shown
TOP = 3 / 10   # ... and under this share of the window's height at its top: the interface's bars and slots stand there
SPOT = 0.02    # two pools are on ONE spot where their middles are nearer than this share of a radius
LIFE = ['welling', 'opens', 'bubbles', 'middle', 'last', 'after']


def ticks_of(name):
    s = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    return int(round(s[name]['value'] * s['sim_step_hz']['value']))


def lives(scan):
    every = ticks_of('w_mire_tick_s')
    by = defaultdict(list)
    lines = {}
    for line in scan['lines']:
        lines[line['step']] = line
        for s in line['shapes']:
            by[s['id']].append((line, s))
    out = []
    for i, rows in by.items():
        tell = [(l, s) for l, s in rows if s['phase'] == 'tell']
        live = [(l, s) for l, s in rows if s['phase'] == 'live']
        if len(tell) < 6 or len(live) < 2 * every + 2:
            continue
        form = live[0][0]['form']
        if any(l['form'] != form for l, _ in rows):
            continue
        n = len(live)
        # closed early by a newer pool (l.954): the rules' own last tick was not reached
        early = live[-1][0]['tick'] < live[-1][1]['until']
        picks = {'welling': tell[len(tell) // 3], 'opens': live[0], 'bubbles': live[every - 1], 'middle': live[n // 2], 'last': live[-1]}
        after = lines.get(live[-1][0]['step'] + AFTER)
        if after is None:
            continue
        steps = []
        for col in LIFE:
            if col == 'after':
                l, s = after, dict(live[-1][1], marks=[], gaps=[], phase='let go')
            else:
                l, s = picks[col]
            others = [o for o in l['shapes'] if o['id'] != i]
            steps.append({'col': col, 'step': l['step'], 'tick': l['tick'], 'x': s['x'], 'y': s['y'], 'r': s['r'], 'state': s['phase'], 'flight': False, 'sinceTurn': None,
                          'into': l['tick'] - live[0][0]['tick'] if col not in ('welling',) else None,
                          'knight': [l['x'], l['y']], 'speed': l['speed'], 'view': l['view'], 'phase': l['phase'], 'overlay': l['overlay'],
                          'under': s.get('under', len(s['marks'])) if col != 'after' else 0,
                          'near': sum(1 for g in s['gaps'] if g <= ABOUT * s['r']), 'inside': sum(1 for g in s['gaps'] if g <= s['r']),
                          'marks': [[m['attack'], m['phase'], m['kind'], m.get('mark')] for m in s['marks']],
                          'others': [[o['id'], o['phase'], o['x'], o['y'], o['r']] for o in others] if col != 'after' else [[o['id'], o['phase'], o['x'], o['y'], o['r']] for o in l['shapes']],
                          'pools': len(l['shapes'])})
        whole = all(st['phase'] == 'live' and st['overlay'] is None for st in steps) and live[-1][0]['step'] - tell[0][0]['step'] == live[-1][0]['tick'] - tell[0][0]['tick']

        def inside(st, r):
            v = st['view']
            dx, dy = st['x'] - v['x'], st['y'] - v['y']
            return abs(dx) <= v['w'] / 2 - EDGE * r and dy >= -v['h'] / 2 + TOP * v['h'] + EDGE * r and dy <= v['h'] / 2 - EDGE * r
        r_end = live[-1][1]['r']
        # the other pools on the steps shown, each by its gap as a share of the sum of the two radii (1: they touch):
        # `stack` those on its own spot, `off` the nearest of the rest
        def shares(st):
            return [((o[2] - st['x']) ** 2 + (o[3] - st['y']) ** 2) ** 0.5 / (o[4] + st['r']) for o in st['others']]
        gaps = [min(shares(st) or [9]) for st in steps[:5]]
        off = [min([g for g in shares(st) if g > SPOT] or [9]) for st in steps[:5]]
        stack = [sum(1 for g in shares(st) if g <= SPOT) for st in steps[:5]]
        marked = [bool(st['marks']) for st in steps[:5]]
        knight = min(((st['x'] - st['knight'][0]) ** 2 + (st['y'] - st['knight'][1]) ** 2) ** 0.5 for st in steps[:5])
        out.append({'id': i, 'form': form, 'rank': live[0][0]['rank'], 'r': live[0][1]['r'], 'rEnd': r_end, 'whole': whole, 'early': early, 'inWindow': all(inside(st, r_end) for st in steps),
                    'near': max(st['near'] for st in steps[1:5]), 'inside': max(st['inside'] for st in steps[1:5]), 'underSteps': sum(1 for st in steps if st['under']),
                    'markSteps': sum(marked), 'markAt': marked, 'firstStep': tell[0][0]['step'], 'tellSteps': len(tell), 'liveSteps': n, 'gaps': gaps, 'off': off, 'stack': stack, 'knightGap': knight, 'steps': steps})
    return out


def pair_of(d):
    """The life as a pair's row: the same steps, the place the middle of the pool and its nearest neighbour off its own spot as it opens."""
    opens = d['steps'][1]
    far = [o for o in opens['others'] if ((o[2] - opens['x']) ** 2 + (o[3] - opens['y']) ** 2) ** 0.5 / (o[4] + opens['r']) > SPOT]
    o = min(far, key=lambda o: (o[2] - opens['x']) ** 2 + (o[3] - opens['y']) ** 2)
    steps = []
    for st in d['steps']:
        mate = next((q for q in st['others'] if q[0] == o[0]), None)
        mx, my = (mate[2], mate[3]) if mate else (o[2], o[3])
        steps.append(dict(st, x=(st['x'] + mx) / 2, y=(st['y'] + my) / 2, pool=[st['x'], st['y'], st['r']], mate=[mx, my, mate[4] if mate else None, o[0]]))
    return dict(d, steps=steps, mate=o[0])


def pick(scans):
    found = {}
    for form in ('base', 'evolved'):
        of = []
        most = None
        for name, scan in scans:
            lines = {l['step']: l for l in scan['lines']}
            for d in lives(scan):
                if d['whole'] and d['inWindow'] and d['form'] == form:
                    d['scan'] = name
                    of.append(d)
            # the most pools at once: among the steps of this form with the most pools all inside the window, the one with the most bodies in it
            for l in scan['lines']:
                if l['form'] != form or l['phase'] != 'live' or l['overlay'] is not None:
                    continue
                v = l['view']
                if not all(abs(s['x'] - v['x']) <= v['w'] / 2 - s['r'] and -v['h'] / 2 + TOP * v['h'] + s['r'] <= s['y'] - v['y'] <= v['h'] / 2 - s['r'] for s in l['shapes']):
                    continue
                key = (len(l['shapes']), sum(1 for s in l['shapes'] if s['phase'] == 'live'), l['inView'], -l['step'])
                if most is None or key > most[0]:
                    most = (key, name, l)
        cases = {}
        if most:
            _, name, l = most
            xs = [s['x'] for s in l['shapes']]
            ys = [s['y'] for s in l['shapes']]
            cases['most'] = {'scan': name, 'id': None, 'form': form, 'rank': l['rank'], 'pools': len(l['shapes']), 'open': sum(1 for s in l['shapes'] if s['phase'] == 'live'), 'inView': l['inView'],
                             'steps': [{'col': 'most', 'step': l['step'], 'tick': l['tick'], 'x': (min(xs) + max(xs)) / 2, 'y': (min(ys) + max(ys)) / 2, 'r': max(s['r'] for s in l['shapes']), 'state': 'live',
                                        'flight': False, 'sinceTurn': None, 'into': None, 'knight': [l['x'], l['y']], 'speed': l['speed'], 'view': l['view'], 'phase': l['phase'], 'overlay': l['overlay'], 'under': 0,
                                        'near': l['inView'], 'inside': None, 'marks': [], 'others': [[s['id'], s['phase'], s['x'], s['y'], s['r']] for s in l['shapes']], 'pools': len(l['shapes'])}]}
        if of:
            top = max(d['rank'] for d in of)
            unmarked = [d for d in of if d['markSteps'] == 0 and d['underSteps'] == 0]
            late = lambda d: (d['rank'], not d['early'], min(d['knightGap'], 3 * d['rEnd']), -d['firstStep'])
            # apart: no pool off its own spot touches it on any step shown; single: none on its spot either
            apart = [d for d in unmarked if min(d['off']) > 1]
            single = [d for d in apart if max(d['stack']) == 0]
            # evolved, where a ride holds no pool apart (two casts of four stand open at once and the place rule lays them 1.5 radius apart, so each
            # touches another): the pool whose nearest pool off its spot is farthest; the sheet names that gap
            nearest = max([min(d['off']) for d in unmarked] or [0])
            loose = [d for d in unmarked if min(d['off']) >= nearest - 0.02 and max(d['stack']) == min(max(q['stack']) for q in unmarked if min(q['off']) >= nearest - 0.02)]
            if single or apart or loose:
                pool = single or apart or loose
                few = min(d['inside'] for d in pool)
                cases['alone'] = max([d for d in pool if d['inside'] <= few], key=lambda d: (-max(d['stack']), -d['near']) + late(d))
            if unmarked:
                cases['crowd'] = max([d for d in unmarked if d['rank'] == top], key=lambda d: (d['inside'], d['near'], min(d['off']) > 1) + late(d))
            mark = [d for d in of if d['markAt'][1] or d['markAt'][3]]
            if mark:
                cases['mark'] = max(mark, key=lambda d: (d['markAt'][1] + d['markAt'][3], d['markSteps'], min(d['off']) > 1, -max(d['stack']), -d['near']) + late(d))
            if form == 'base':
                same = [d for d in unmarked if min(d['stack']) == 1 and max(d['stack']) == 1]
                if same:
                    cases['same'] = max(same, key=lambda d: (min(d['off']) > 1, -d['inside']) + late(d))
            else:
                # touch: two pools off one another's spot that run together; first a pair that opens apart and touches by its end, else the place rule's own pair
                pairs = [d for d in unmarked if max(d['stack']) == 0 and d['off'][4] <= 1]
                grows = [d for d in pairs if d['off'][1] > 1]
                if grows or pairs:
                    cases['touch'] = pair_of(max(grows or pairs, key=lambda d: (-d['steps'][1]['pools'], d['off'][1], -d['inside']) + late(d)))
                over = [d for d in unmarked if min(d['stack']) >= 1]
                if over:
                    cases['over'] = max(over, key=lambda d: (min(d['off']) > 1, -abs(min(d['stack']) - 1), -d['inside']) + late(d))
        found[form] = cases
    return found


if __name__ == '__main__':
    # --skip <id,id>: lives left out (seen on their stills to stand under another weapon's flare or the interface)
    skip = set()
    if '--skip' in sys.argv:
        at = sys.argv.index('--skip')
        skip = {int(v) for v in sys.argv[at + 1].split(',')}
        del sys.argv[at:at + 2]
    scans = [(p, json.load(open(p))) for p in sys.argv[1:]]
    first = scans[0][1]
    found = pick(scans)
    for form in found:
        for case in list(found[form]):
            if found[form][case].get('id') in skip:
                del found[form][case]
    json.dump({'level': first['level'], 'window': first['window'], 'cases': found}, sys.stdout, indent=1)
    print()
