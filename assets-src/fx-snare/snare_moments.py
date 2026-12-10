#!/usr/bin/env python3
"""The moments of a ride of the Iron Snares a sheet of the game's page is made at (assets-src/fx-falcon/falcon_ride.mjs
--weapon iron_snares --name snare writes the scan this reads). A LIFE is one snare's: the rules list its circle
as a tell from the tick it lands until it arms, armed while it waits (its radius the circle that springs it),
then live on its place with the radius it bites in, from the tick it sprang until its last bite and its pull
are through (src/sim/weapons/iron_snares.ts). For each form the script names

  alone    a life whose snap has few bodies near and no foe's danger mark on its place
  crowd    the life with the most bodies about its snap (no mark)
  mark     a life that waits (and, where the ride holds one, snaps) inside a foe's DANGER mark

and for each the steps the sheet shows (COLUMNS): the landing (a quarter into its tell, the trap on its way down), armed, four steps of
the sprung snare, and a step after it is let go. The four of the base form: the snap's first step, two between,
its last. The four of the evolved form (the Maw of the Pit): the first bite's first step, the middle of the
gap before the second bite (the jaws open, the pull running), the second bite's first step, the last step. A
life a hand of cards or a chest stands in is left out, as is one whose place leaves the window. No number of
the game is typed here: every size is read from the scan, every time by name from src/data/settings.json.

  python3 assets-src/fx-snare/snare_moments.py <scan.json> [<another scan of the same level and window> ...] [--skip <id,id>] [--open]
"""
import json
import os
import sys
from collections import defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
# PICKS of the sheet (none a number of the game):
NEAR = 3.0     # a body is NEAR a snap within this many of the radii that spring a snare (the same reach for both forms)
AFTER = 3      # the last column: this many steps after the snare's last (the scene lists a shape let go a short time more)
EDGE = 1.6     # the place stays this many snap radii inside the window's edges on every step shown
TOP = 3 / 10   # ... and under this share of the window's height at its top: the interface's bars and slots stand there
WAIT = 20      # the armed column: this many steps after it arms, or the middle of its wait where it waits less than twice that
OPEN_PICK = False  # --open: see lives()
COLUMNS = ['landing', 'armed', 'sprung-1', 'sprung-2', 'sprung-3', 'sprung-4', 'after']


def ticks_of(name):
    s = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    return int(round(s[name]['value'] * s['sim_step_hz']['value']))


def lives(scan):
    hit, gap = ticks_of('w_snares_hit_s'), ticks_of('w_snares_bite_gap_s_evolved')
    by = defaultdict(list)
    lines = {}
    for line in scan['lines']:
        lines[line['step']] = line
        for s in line['shapes']:
            by[s['id']].append((line, s))
    out = []
    for i, rows in by.items():
        tell = [(l, s) for l, s in rows if s['phase'] == 'tell']
        armed = [(l, s) for l, s in rows if s['phase'] == 'armed']
        live = [(l, s) for l, s in rows if s['phase'] == 'live']
        if len(tell) < 4 or len(armed) < 6 or len(live) < hit:
            continue
        form = live[0][0]['form']
        if any(l['form'] != form for l, _ in rows):
            continue
        n = len(live)
        if form == 'evolved':
            if n <= gap + hit:
                continue
            four = [live[0], live[hit + (gap - hit) // 2], live[gap], live[-1]]
        else:
            four = [live[0], live[n // 3], live[(2 * n) // 3], live[-1]]
        # armed: where a foe's mark lies over the trap while it waits, the last such step (nearest its snap); else a short while after it arms
        under = [a for a in armed if a[1]['marks']]
        wait = under[-1] if under else armed[min(WAIT, len(armed) // 2)]
        if OPEN_PICK:
            # --open (the sheet of rev 2: the scene lists the snares on the ground, under every body): the armed step on which the nearest body,
            # a foe or the knight, stands farthest from the trap's middle (no farther counted than NEAR radii: beyond it nothing covers the trap);
            # among equals the last under a mark, else the first after the short wait.
            reach = NEAR * armed[0][1]['r']
            free = lambda a: min(reach, min([a[1]['gaps'][0]] if a[1]['gaps'] else [reach]), ((a[1]['x'] - a[0]['x']) ** 2 + (a[1]['y'] - a[0]['y']) ** 2) ** 0.5)
            if under:
                best = max(free(a) for a in under)
                wait = [a for a in under if free(a) == best][-1]
            else:
                late = armed[min(WAIT, len(armed) // 2):]
                best = max(free(a) for a in late)
                wait = [a for a in late if free(a) == best][0]
        picks = {'landing': tell[len(tell) // 4], 'armed': wait, 'sprung-1': four[0], 'sprung-2': four[1], 'sprung-3': four[2], 'sprung-4': four[3]}
        after = lines.get(live[-1][0]['step'] + AFTER)
        if after is None:
            continue
        r = live[0][1]['r']
        steps = []
        for col in COLUMNS:
            if col == 'after':
                l, s = after, dict(live[-1][1], marks=[], gaps=[], phase='let go')
            else:
                l, s = picks[col]
            steps.append({'col': col, 'step': l['step'], 'tick': l['tick'], 'x': s['x'], 'y': s['y'], 'r': s['r'], 'state': s['phase'], 'flight': False, 'sinceTurn': None,
                          'into': l['tick'] - live[0][0]['tick'] if col.startswith('sprung') else None,
                          'knight': [l['x'], l['y']], 'speed': l['speed'], 'view': l['view'], 'phase': l['phase'], 'overlay': l['overlay'],
                          'under': s.get('under', len(s['marks'])) if col != 'after' else 0,
                          'near': sum(1 for g in s['gaps'] if g <= NEAR * armed[0][1]['r']), 'marks': [[m['attack'], m['phase'], m['kind'], m.get('mark')] for m in s['marks']]})
        whole = all(st['phase'] == 'live' and st['overlay'] is None for st in steps) and live[-1][0]['step'] - live[0][0]['step'] == live[-1][0]['tick'] - live[0][0]['tick']

        def inside(st):
            v = st['view']
            dx, dy = st['x'] - v['x'], st['y'] - v['y']
            return abs(dx) <= v['w'] / 2 - EDGE * r and dy >= -v['h'] / 2 + TOP * v['h'] + EDGE * r and dy <= v['h'] / 2 - EDGE * r
        # the bodies about the snap: read on the last step it waits (a body the snap kills is gone from the rules' list on the snap's own step)
        before = sum(1 for g in armed[-1][1]['gaps'] if g <= NEAR * armed[0][1]['r'])
        marked = [bool(st['marks']) for st in steps[:6]]
        knight = min(((st['x'] - st['knight'][0]) ** 2 + (st['y'] - st['knight'][1]) ** 2) ** 0.5 for st in steps[:6])
        out.append({'id': i, 'form': form, 'underSteps': sum(1 for st in steps if st['under']), 'rank': live[0][0]['rank'], 'r': r, 'whole': whole, 'inWindow': all(inside(st) for st in steps), 'near': before,
                    'markSteps': sum(marked), 'markAt': marked, 'firstStep': tell[0][0]['step'], 'tellSteps': len(tell), 'armedSteps': len(armed), 'liveSteps': n,
                    'knightGap': knight, 'steps': steps})
    return out


def pick(scans):
    found = {}
    for form in ('base', 'evolved'):
        of = []
        for name, scan in scans:
            for d in lives(scan):
                if d['whole'] and d['inWindow'] and d['form'] == form:
                    d['scan'] = name
                    of.append(d)
        if not of:
            continue
        every = of
        top = max(d['rank'] for d in of)
        of = [d for d in of if d['rank'] == top]
        # clear: under no hazard's shape at all on any step shown, a danger or not (a rally's aura is drawn too)
        clear = [d for d in of if d['markSteps'] == 0 and d['underSteps'] == 0]
        cases = {}
        # alone: the fewest bodies at the snap, then the knight farthest from the place (he stands over nothing of it)
        if clear:
            few = min(d['near'] for d in clear)
            # ... at the zoom the form's snares are mostly seen at (the middle one of the view's widths: a lord's wider view shows the trap smaller than a player mostly meets it)
            widths = sorted(d['steps'][1]['view']['w'] for d in of)
            usual = widths[len(widths) // 2]
            cases['alone'] = max([d for d in clear if d['near'] <= few + 1], key=lambda d: (-round(abs(d['steps'][1]['view']['w'] - usual), 1), -d['near'], min(d['knightGap'], 4 * d['r']), -d['firstStep']))
            cases['crowd'] = max(clear, key=lambda d: (d['near'], min(d['knightGap'], 3 * d['r']), -d['firstStep']))
        # under a mark: armed and the snap's first step inside it at the least
        # (a base snare that waits in a mark and snaps clear of it is taken where none snaps in one: the armed column shows the mark through the trap)
        mark = [d for d in of if d['markAt'][1]] or [d for d in every if d['markAt'][1]]
        if mark:
            cases['mark'] = max(mark, key=lambda d: (d['markAt'][2], d['markSteps'], min(d['knightGap'], 3 * d['r']), -d['near'], -d['firstStep']))
        found[form] = cases
    return found


if __name__ == '__main__':
    if '--open' in sys.argv:
        OPEN_PICK = True
        sys.argv.remove('--open')
    # --skip <id,id>: lives left out (seen on their stills to stand under another weapon's flare or the interface)
    skip = set()
    if '--skip' in sys.argv:
        at = sys.argv.index('--skip')
        skip = {int(v) for v in sys.argv[at + 1].split(',')}
        del sys.argv[at:at + 2]
    scans = [(p, json.load(open(p))) for p in sys.argv[1:]]
    for _, scan in scans:
        for line in scan['lines']:
            line['shapes'] = [s for s in line['shapes'] if s['id'] not in skip]
    first = scans[0][1]
    json.dump({'level': first['level'], 'window': first['window'], 'cases': pick(scans)}, sys.stdout, indent=1)
    print()
