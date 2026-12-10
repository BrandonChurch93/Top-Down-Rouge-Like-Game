#!/usr/bin/env python3
"""The moments of a ride of the Pyre Nova a sheet of the game's page is made at (pyre_ride.mjs writes the
scan this reads). A VOLLEY is what one cooldown lays: one ring of the base form, the two rings of the evolved
form (game-plan/BALANCE-weapons.md l.446: "two rings 0.5 s apart"). For each form the script names

  standing-alone   he stands for the whole volley, no body on the ring's ground
  gallop-alone     he rides at his full speed for the whole volley, no body on the ring's ground
  crowd            the volley with the most bodies on the ring's ground (no foe's mark across it)
  mark             the volley a foe's danger mark crosses most of

and writes them as JSON: the first step of the volley, its steps, the ring's sizes as the rules listed them.
A volley a hand of cards or a chest stands in (the world's tick held while the steps run on) is left out:
its pictures would be of a screen. No number of the game is typed here.

  python3 assets-src/fx-pyre/pyre_moments.py <scan.json> [<fork scan.json> ...]   (the scans of ONE level in ONE window)
"""
import json
import sys
from collections import defaultdict

# PICK of the sheet: a mark is ACROSS the ring on a step where it covers between these shares of the ring's
# middle line (less: it hardly touches; more: the ring lies whole inside the mark and no edge of it is seen).
PART = (0.12, 0.8)


def volleys(scan):
    rings = defaultdict(list)
    for line in scan['lines']:
        for s in line['shapes']:
            if s['kind'] == 'ring':
                rings[s['id']].append((line, s))
    out = []
    ids = sorted(rings)
    used = set()
    for i in ids:
        if i in used:
            continue
        rows = rings[i]
        first = rows[0][1]
        form = rows[0][0]['form']
        group = [i]
        if form == 'evolved':
            # The second ring of the volley: the next ring that begins before this one ends.
            for j in ids:
                if j > i and j not in used and rings[j][0][1]['from'] > first['from'] and rings[j][0][1]['from'] <= first['until']:
                    group.append(j)
                    break
        used.update(group)
        lines = {}
        for g in group:
            for line, s in rings[g]:
                lines.setdefault(line['step'], (line, []))[1].append(s)
        steps = sorted(lines)
        ticks = [lines[s][0]['tick'] for s in steps]
        whole = steps[-1] - steps[0] == ticks[-1] - ticks[0] and len(steps) == steps[-1] - steps[0] + 1
        span = max(rings[g][0][1]['until'] for g in group) - first['from'] + 1
        full = len(steps) == span
        ls = [lines[s][0] for s in steps]
        last = max(s['rOuter'] for g in group for _, s in rings[g])
        on_ground = [sum(1 for g in l.get('gaps', []) if g <= last) for l in ls]
        shares = [max([m['share'] for m in l['marks']] or [0]) for l in ls]
        # The whole ring inside the window through the volley: the last radius about the knight, clear of the
        # view's edges (PICK: a twelfth of the height at the top for the HUD's strip, a fiftieth elsewhere).
        def inside(l):
            v = l.get('view')
            if v is None:
                return False
            dx, dy = l['x'] - v['x'], l['y'] - v['y']
            return (abs(dx) + last <= v['w'] / 2 - v['h'] / 50 and dy - last >= -v['h'] / 2 + v['h'] / 12 and dy + last <= v['h'] / 2 - v['h'] / 50)
        in_window = all(inside(l) for l in ls)
        out.append({
            'form': form, 'rank': ls[0]['rank'], 'rings': len(group), 'ids': group, 'firstStep': steps[0], 'lastStep': steps[-1], 'firstTick': ticks[0],
            'steps': len(steps), 'whole': whole and full,
            'speedMin': min(l['speed'] for l in ls), 'speedMax': max(l['speed'] for l in ls),
            'bodiesMax': max(on_ground), 'bodiesMean': sum(on_ground) / len(on_ground), 'inViewMax': max(l['inView'] for l in ls),
            'markShareMax': max(shares), 'markSteps': sum(1 for v in shares if v > 0), 'markPartSteps': sum(1 for v in shares if PART[0] <= v <= PART[1]),
            'marks': sorted({(m['attack'], m['kind'], m['phase']) for l in ls for m in l['marks']}),
            'inWindow': in_window, 'rOuterLast': last, 'hpMin': min(l['hp'] for l in ls),
            'lines': {str(l['step']): {'x': l['x'], 'y': l['y'], 'view': l.get('view'), 'tick': l['tick'], 'speed': l['speed'], 'bodies': n, 'markShare': v,
                                       'rings': [[s['rInner'], s['rOuter']] for s in lines[l['step']][1]]} for l, n, v in zip(ls, on_ground, shares)},
        })
    return out


def pick(scans):
    """The best volley a case over the scans of one level in one window (the rider's own ride and its forks)."""
    found = {}
    for form in ('base', 'evolved'):
        of = []
        for name, scan in scans:
            top = max(l['speed'] for l in scan['lines'])
            for v in volleys(scan):
                if v['whole'] and v['inWindow'] and v['form'] == form and (form == 'base' or v['rings'] == 2):
                    v['scan'] = name
                    v['top'] = top
                    of.append(v)
        if not of:
            continue
        best_rank = max(v['rank'] for v in of)
        # Alone: no body on the ring's last ground through the whole volley. Where the rides hold no such
        # volley the one with the fewest bodies is taken, and the sheet says how many stood there.
        stand = [v for v in of if v['speedMax'] == 0 and v['markShareMax'] == 0]
        gallop = [v for v in of if v['speedMin'] >= v['top'] * 0.999 and v['markShareMax'] == 0]
        crowd = [v for v in of if v['markShareMax'] == 0]
        mark = [v for v in of if v['markPartSteps'] > 0]
        cases = {}
        if stand:
            cases['standing-alone'] = max(stand, key=lambda v: (-v['bodiesMean'], v['rank'], -v['inViewMax'], -v['firstStep']))
        if gallop:
            cases['gallop-alone'] = max(gallop, key=lambda v: (-v['bodiesMean'], v['rank'], -v['inViewMax'], -v['firstStep']))
        if crowd:
            cases['crowd'] = max(crowd, key=lambda v: (v['rank'] == best_rank, v['bodiesMean']))
        if mark:
            cases['mark'] = max(mark, key=lambda v: (v['rank'] == best_rank, v['markPartSteps'], -v['bodiesMean']))
        found[form] = cases
    return found


if __name__ == '__main__':
    scans = [(p, json.load(open(p))) for p in sys.argv[1:]]
    first = scans[0][1]
    json.dump({'level': first['level'], 'window': first['window'], 'cases': pick(scans)}, sys.stdout, indent=1)
    print()
