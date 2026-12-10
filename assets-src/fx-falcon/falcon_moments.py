#!/usr/bin/env python3
"""The moments of a ride of the Storm Falcons a sheet of the game's page is made at (falcon_ride.mjs writes the
scan this reads). A DIVE is one bird's: the rules list its circle as a tell while it rises, then live and
flown while it flies at its foe, then live at the foe while it strikes (src/sim/weapons/storm_falcons.ts). For
each form the script names

  alone    a dive whose strike has no body but its foe near, no foe's danger mark on the bird's way
  crowd    the dive with the most bodies about its strike (no mark)
  mark     a dive that flies and strikes inside a foe's DANGER mark

and for each the steps the sheet shows (COLUMNS). A dive a hand of cards or a chest stands in (the world's
tick held while the steps run on) is left out, as is one whose bird leaves the window. An evolved dive is
taken only where the rules list its lightning (a bird the Quiver adds calls none). No number of the game is
typed here: every size is read from the scan.

  python3 assets-src/fx-falcon/falcon_moments.py <scan.json> [<another scan of the same level and window> ...]
"""
import json
import sys
from collections import defaultdict

# PICKS of the sheet (none a number of the game):
NEAR = 3.0     # a body is NEAR a strike within this many strike radii of its middle
AFTER = 3      # the last column: this many steps after the strike's last (the scene lists a shape let go a short time more)
EDGE = 3.0     # the bird stays this many strike radii inside the window's edges on every step shown
TOP = 3 / 10   # ... and under this share of the window's height at its top: the interface's bars and slots stand there (SEEN, Dec 9, 2026: at a tenth
               # the first pick of the paving on the computer lay under the slots; every other pick of that day stands under three tenths too)
COLUMNS = ['flight-first', 'flight-last', 'strike-first', 'strike-mid', 'strike-last', 'after']


def dives(scan):
    by = defaultdict(list)
    lines = {}
    for line in scan['lines']:
        lines[line['step']] = line
        for s in line['shapes']:
            by[s['id']].append((line, s))
    # the lightning's circles by the step they are listed on
    bolts = defaultdict(list)
    for i, rows in by.items():
        if len(rows) == 1 and rows[0][1]['phase'] == 'live' and not rows[0][1]['flight'] and rows[0][1]['from'] == rows[0][1]['until']:
            bolts[rows[0][0]['step']].append(rows[0][1])
    out = []
    for i, rows in by.items():
        flight = [(l, s) for l, s in rows if s['phase'] == 'live' and s['flight']]
        strike = [(l, s) for l, s in rows if s['phase'] == 'live' and not s['flight']]
        if len(flight) < 3 or len(strike) < 3 or (len(rows) == 1):
            continue
        r = strike[0][1]['r']
        picks = {
            'flight-first': flight[1], 'flight-last': flight[-1], 'strike-first': strike[0], 'strike-mid': strike[len(strike) // 2], 'strike-last': strike[-1],
        }
        last = strike[-1][0]['step']
        after = lines.get(last + AFTER)
        if after is None:
            continue
        steps = []
        for col in COLUMNS:
            if col == 'after':
                l, s = after, dict(strike[-1][1], marks=[], gaps=[])
            else:
                l, s = picks[col]
            steps.append({'col': col, 'step': l['step'], 'tick': l['tick'], 'x': s['x'], 'y': s['y'], 'r': s['r'], 'flight': s['flight'], 'sinceTurn': s['sinceTurn'],
                          'knight': [l['x'], l['y']], 'speed': l['speed'], 'view': l['view'], 'phase': l['phase'], 'overlay': l['overlay'],
                          'near': sum(1 for g in s['gaps'] if g <= NEAR * r), 'marks': [[m['attack'], m['phase'], m['kind'], m.get('mark')] for m in s['marks']]})
        first, lastl = flight[0][0], after
        whole = lastl['step'] - first['step'] == lastl['tick'] - first['tick'] and all(st['phase'] == 'live' and st['overlay'] is None for st in steps)
        def inside(st):
            v = st['view']
            dx, dy = st['x'] - v['x'], st['y'] - v['y']
            return abs(dx) <= v['w'] / 2 - EDGE * st['r'] and dy >= -v['h'] / 2 + TOP * v['h'] + EDGE * st['r'] and dy <= v['h'] / 2 - EDGE * st['r']
        form = strike[0][0]['form']
        s0 = strike[0]
        bolt = [b for b in bolts.get(s0[0]['step'], []) if abs(b['x'] - s0[1]['x']) < 1e-9 and abs(b['y'] - s0[1]['y']) < 1e-9]
        marked = [bool(st['marks']) for st in steps[:5]]
        out.append({
            'id': i, 'form': form, 'rank': strike[0][0]['rank'], 'r': r, 'whole': whole, 'inWindow': all(inside(st) for st in steps),
            'bolt': bolt[0]['r'] if bolt else None, 'flightSteps': len(flight), 'strikeSteps': len(strike), 'flown': flight[-1][1]['sinceTurn'],
            'near': steps[2]['near'], 'secondGap': (s0[1]['gaps'] + [1e9, 1e9])[1], 'markSteps': sum(marked), 'markAt': marked,
            'firstStep': flight[0][0]['step'], 'steps': steps,
        })
    return out


def pick(scans):
    found = {}
    for form in ('base', 'evolved'):
        of = []
        for name, scan in scans:
            for d in dives(scan):
                if d['whole'] and d['inWindow'] and d['form'] == form and (form == 'base' or d['bolt'] is not None):
                    d['scan'] = name
                    of.append(d)
        if not of:
            continue
        top = max(d['rank'] for d in of)
        of = [d for d in of if d['rank'] == top]
        clear = [d for d in of if d['markSteps'] == 0]
        cases = {}
        alone = [d for d in clear if d['near'] <= 1]
        if alone:
            # the longest flight first (the trace at its whole length), then the farthest second body
            cases['alone'] = max(alone, key=lambda d: (min(d['flightSteps'], 12), min(d['secondGap'], 99), -d['firstStep']))
        if clear:
            cases['crowd'] = max(clear, key=lambda d: (d['near'], d['flightSteps'], -d['firstStep']))
        # under a mark: the last step of the flight and the first of the strike inside it at the least
        mark = [d for d in of if d['markAt'][1] and d['markAt'][2]]
        if mark:
            cases['mark'] = max(mark, key=lambda d: (d['markSteps'], d['flightSteps'], -d['near'], -d['firstStep']))
        found[form] = cases
    return found


if __name__ == '__main__':
    scans = [(p, json.load(open(p))) for p in sys.argv[1:]]
    first = scans[0][1]
    json.dump({'level': first['level'], 'window': first['window'], 'cases': pick(scans)}, sys.stdout, indent=1)
    print()
