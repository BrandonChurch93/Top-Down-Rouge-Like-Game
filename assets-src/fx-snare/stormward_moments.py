#!/usr/bin/env python3
"""The moments of a ride of the Stormward Snares (the fusion of the Thunder Bell and the Iron Snares) a sheet of
the game's page is made at (assets-src/fx-falcon/falcon_ride.mjs --weapon stormward_snares --name stormward
--dangers writes the scan this reads). The rules list TWO things for the look, both circles
(src/sim/weapons/stormward_snares.ts): a SNARE, which says no word, as a tell from the tick it lands until it
arms, armed while it waits, live on its place from the tick it sprang until its hit is through; and the BOLT a
snap calls, which says the word `bolt`, live from the snap's own tick on the place of the foe that sprang the
snare. A LIFE is one snare's with the bolt its snap called: the bolt born on the snap's first tick that stands
nearest the snare (STATED: the rules write no tie between the two on the shape; where two snares snap on one
tick each takes the nearest, and a life whose nearest bolt is nearer another snare of that tick is left out).

  alone    a life whose snap has few bodies near and no foe's danger mark on its place
  crowd    the life with the most bodies about its snap (no mark)
  mark     a life that waits and snaps inside a foe's DANGER mark (where the ride holds none that snaps in one,
           one that waits in one)

and for each the steps the sheet shows (COLUMNS): the landing (a quarter into its tell, the trap on its way
down), armed, four steps of the snap and its bolt, and a step after the snare is let go. The four (a PICK of the
sheet, by the Bell's painter, src/world/effects/open.ts, BELL: the bolt stands whole, is laid mirrored, thins,
and is gone while the strike on the ground widens and thins): the snap's first step, its second, its third and
its fifth, each named on the leaf by its count. A life a hand of cards or a chest stands in is left out, as is
one whose trap or whose bolt (the foot and the whole height the Bell's piece is laid at) leaves the window. No
number of the game is typed here: every size is read from the scan, every time by name from src/data/settings.json.

  python3 assets-src/fx-snare/stormward_moments.py <scan.json> [--skip <id,id>] > moments.json
"""
import json
import os
import sys
from collections import defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
# PICKS of the sheet (none a number of the game):
NEAR = 3.0     # a body is NEAR a snap within this many of the radii that spring a snare
AFTER = 3      # the last column: this many steps after the snare's last (the scene lists a shape let go a short time more)
ROOM = 1.15    # the cell's box holds this many snap radii about the trap (the burst of the snap lies a little past the circle)
TOP = 3 / 10   # the box stays under this share of the window's height at its top: the interface's bars and slots stand there
WAIT = 20      # the armed column: this many steps after it arms at the earliest
SNAP_STEPS = [0, 1, 2, 4]   # the four steps of the snap shown, counted from its first
COLUMNS = ['landing', 'armed', 'sprung-1', 'sprung-2', 'sprung-3', 'sprung-4', 'after']


def ticks_of(name):
    s = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    return int(round(s[name]['value'] * s['sim_step_hz']['value']))


def bolt_height_in_radii():
    """How many of its strike radii the Bell's bolt stands tall as the painter lays it (the piece's own paint over the part's radius)."""
    d = json.load(open(os.path.join(ROOT, 'assets-src/fx-bell/pieces/index.json')))
    box = d['pieces']['bolt']['paintBox']
    return (box[3] - box[1]) / d['radiusPx']


def lives(scan):
    hit = ticks_of('w_snares_hit_s')
    tall = bolt_height_in_radii()
    by = defaultdict(list)
    lines = {}
    born = defaultdict(list)   # the snap's tick -> the bolts born on it
    for line in scan['lines']:
        lines[line['step']] = line
        for s in line['shapes']:
            if s.get('what') == 'bolt':
                if not any(b['id'] == s['id'] for b in born[s['from']]):
                    born[s['from']].append(s)
            elif 'what' not in s:
                by[s['id']].append((line, s))
    snaps = defaultdict(list)  # the snap's tick -> the snares that sprang on it
    for i, rows in by.items():
        live = [(l, s) for l, s in rows if s['phase'] == 'live']
        if live:
            snaps[live[0][0]['tick']].append(live[0][1])
    gap = lambda p, q: ((p['x'] - q['x']) ** 2 + (p['y'] - q['y']) ** 2) ** 0.5
    out = []
    for i, rows in by.items():
        tell = [(l, s) for l, s in rows if s['phase'] == 'tell']
        armed = [(l, s) for l, s in rows if s['phase'] == 'armed']
        live = [(l, s) for l, s in rows if s['phase'] == 'live']
        if len(tell) < 4 or len(armed) < 6 or len(live) != hit:
            continue
        t0 = live[0][0]['tick']
        mine = sorted(born.get(t0, []), key=lambda b: gap(b, live[0][1]))
        if not mine:
            continue
        bolt = mine[0]
        if any(gap(bolt, other) < gap(bolt, live[0][1]) for other in snaps[t0] if other['id'] != i):
            continue
        four = [live[k] for k in SNAP_STEPS]
        late = armed[min(WAIT, len(armed) // 2):]
        under = [a for a in late if a[1]['marks']]
        # the armed step on which the nearest body, a foe or the knight, stands farthest from the trap's middle (no farther counted than NEAR
        # radii); among those under a mark where one is, the last; else the first
        reach = NEAR * armed[0][1]['r']
        free = lambda a: min(reach, min([a[1]['gaps'][0]] if a[1]['gaps'] else [reach]), ((a[1]['x'] - a[0]['x']) ** 2 + (a[1]['y'] - a[0]['y']) ** 2) ** 0.5)
        if under:
            best = max(free(a) for a in under)
            wait = [a for a in under if free(a) == best][-1]
        else:
            best = max(free(a) for a in late)
            wait = [a for a in late if free(a) == best][0]
        picks = {'landing': tell[len(tell) // 4], 'armed': wait, 'sprung-1': four[0], 'sprung-2': four[1], 'sprung-3': four[2], 'sprung-4': four[3]}
        after = lines.get(live[-1][0]['step'] + AFTER)
        if after is None:
            continue
        r = live[0][1]['r']
        s0 = live[0][1]
        steps = []
        for col in COLUMNS:
            if col == 'after':
                l, s = after, dict(live[-1][1], marks=[], gaps=[], phase='let go')
            else:
                l, s = picks[col]
            own = None
            if col.startswith('sprung'):
                listed = [b for b in l['shapes'] if b.get('what') == 'bolt' and b['id'] == bolt['id']]
                b = listed[0] if listed else None
                own = {'bolt': bolt['id'], 'x': bolt['x'], 'y': bolt['y'], 'r': bolt['r'], 'from': bolt['from'], 'until': bolt['until'], 'listed': b is not None,
                       'tall': tall * bolt['r'], 'marks': [[m['attack'], m['phase'], m['kind'], m.get('mark')] for m in (b['marks'] if b else [])], 'fromSnare': gap(bolt, s)}
            steps.append({'col': col, 'step': l['step'], 'tick': l['tick'], 'x': s['x'], 'y': s['y'], 'r': s['r'], 'state': s['phase'], 'flight': False, 'sinceTurn': None,
                          'into': l['tick'] - t0 if col.startswith('sprung') else None, 'own': own,
                          'knight': [l['x'], l['y']], 'speed': l['speed'], 'view': l['view'], 'phase': l['phase'], 'overlay': l['overlay'],
                          'under': s.get('under', len(s['marks'])) if col != 'after' else 0,
                          'near': sum(1 for g in s['gaps'] if g <= NEAR * armed[0][1]['r']), 'marks': [[m['attack'], m['phase'], m['kind'], m.get('mark')] for m in s['marks']]})
        # THE CELL'S MIDDLE (a PICK of the sheet): the middle of the box that holds the circle the snap bites in and the bolt at its whole height, so
        # that one cell of the window's own pixels holds both. Every step of the life is cut about that one place of the world: `x`, `y` name it
        # (assets-src/fx-falcon/falcon_stills.py cuts about them), and the trap's own place is carried in `own.trap`, the bolt's in `own.bolt`.
        bo = steps[2]['own']
        x0, x1 = min(s0['x'] - ROOM * r, bo['x'] - 2 * bo['r']), max(s0['x'] + ROOM * r, bo['x'] + 2 * bo['r'])
        y0, y1 = min(s0['y'] - ROOM * r, bo['y'] - bo['tall'] - bo['r']), max(s0['y'] + ROOM * r, bo['y'] + 2 * bo['r'])
        for st in steps:
            st['own'] = {'trap': [st['x'], st['y']], 'bolt': st['own'], 'box': [x0, y0, x1, y1]}
            st['x'], st['y'] = (x0 + x1) / 2, (y0 + y1) / 2
        whole = all(st['phase'] == 'live' and st['overlay'] is None for st in steps) and live[-1][0]['step'] - live[0][0]['step'] == live[-1][0]['tick'] - live[0][0]['tick'] \
            and all(st['own']['bolt']['listed'] for st in steps if st['own']['bolt'])

        def inside(st):
            v = st['view']
            bx0, by0, bx1, by1 = st['own']['box']
            return bx0 - v['x'] >= -v['w'] / 2 and bx1 - v['x'] <= v['w'] / 2 and by0 - v['y'] >= -v['h'] / 2 + TOP * v['h'] and by1 - v['y'] <= v['h'] / 2
        before = sum(1 for g in armed[-1][1]['gaps'] if g <= NEAR * armed[0][1]['r'])
        marked = [bool(st['marks']) for st in steps[:6]]
        bolt_marked = [bool(st['own']['bolt']['marks']) for st in steps if st['own']['bolt']]
        knight = min(((st['own']['trap'][0] - st['knight'][0]) ** 2 + (st['own']['trap'][1] - st['knight'][1]) ** 2) ** 0.5 for st in steps[:6])
        out.append({'id': i, 'bolt': bolt['id'], 'form': scan_form(live[0][0]), 'underSteps': sum(1 for st in steps if st['under']), 'rank': live[0][0]['rank'], 'r': r, 'whole': whole,
                    'inWindow': all(inside(st) for st in steps), 'near': before, 'markSteps': sum(marked), 'markAt': marked, 'boltMarkAt': bolt_marked,
                    'firstStep': tell[0][0]['step'], 'tellSteps': len(tell), 'armedSteps': len(armed), 'liveSteps': len(live), 'knightGap': knight, 'steps': steps})
    return out


def scan_form(line):
    # a fusion has one form; the rules name it by the slot's own word
    return line['form']


def pick(name, scan):
    of = [d for d in lives(scan) if d['whole'] and d['inWindow']]
    for d in of:
        d['scan'] = name
    found = {}
    for form in sorted({d['form'] for d in of}):
        mine = [d for d in of if d['form'] == form]
        clear = [d for d in mine if d['markSteps'] == 0 and d['underSteps'] == 0 and not any(d['boltMarkAt'])]
        cases = {}
        if clear:
            few = min(d['near'] for d in clear)
            widths = sorted(d['steps'][1]['view']['w'] for d in mine)
            usual = widths[len(widths) // 2]
            cases['alone'] = max([d for d in clear if d['near'] <= few + 1], key=lambda d: (-round(abs(d['steps'][1]['view']['w'] - usual), 1), -d['near'], min(d['knightGap'], 4 * d['r']), -d['firstStep']))
            cases['crowd'] = max(clear, key=lambda d: (d['near'], min(d['knightGap'], 3 * d['r']), -d['firstStep']))
        # under a mark: armed inside it at the least; then the bolt's first step in it, the snap's first step in it, the most marked steps
        mark = [d for d in mine if d['markAt'][1]]
        if mark:
            cases['mark'] = max(mark, key=lambda d: (d['boltMarkAt'][0], d['markAt'][2], d['markSteps'], min(d['knightGap'], 3 * d['r']), -d['near'], -d['firstStep']))
        found[form] = cases
    return found, len(of)


if __name__ == '__main__':
    skip = set()
    if '--skip' in sys.argv:
        at = sys.argv.index('--skip')
        skip = {int(v) for v in sys.argv[at + 1].split(',')}
        del sys.argv[at:at + 2]
    path = sys.argv[1]
    scan = json.load(open(path))
    for line in scan['lines']:
        line['shapes'] = [s for s in line['shapes'] if s['id'] not in skip]
    cases, n = pick(path, scan)
    json.dump({'level': scan['level'], 'window': scan['window'], 'weapon': scan['weapon'], 'livesWholeInTheWindow': n, 'cases': cases}, sys.stdout, indent=1)
    print()
