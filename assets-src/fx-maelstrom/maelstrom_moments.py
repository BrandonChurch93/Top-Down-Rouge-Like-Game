#!/usr/bin/env python3
"""The moments of a ride of the Frostfire Maelstrom a sheet of the game's page is made at
(assets-src/fx-pyre/pyre_ride.mjs --weapon frostfire_maelstrom --name maelstrom writes the scan this reads).

An ATTACK is what one cooldown lays (src/sim/weapons/frostfire_maelstrom.ts): the ice ring, then the fire ring on
the step after the ice ring's last. Which ring a ring is, by the rules' own word in the scan (`what`), never by a
guess. For the lead's order of Dec 9, 2026, 3:57 AM MT ("alone, in a crowd, under a foes danger mark") the script
names ONE attack a case:

  alone   no body on the rings' last ground on any step of the attack, no mark across a ring; then the fewest
          bodies in the window
  crowd   the most bodies on the rings' last ground, no mark across a ring
  mark    a foe's DANGER mark across a ring (between the two shares of PART of its middle line) on the most
          steps, on a step of each ring where the ride holds such an attack

and writes them in pyre_moments.py's own form, so that the Pyre's cutter of stills (pyre_stills.py, by
maelstrom_stills.py) reads them: the first step, every step's line, each ring as [inner, outer, word].
An attack a hand of cards or a chest stands in (the world's tick held while the steps run on), or whose last
ring is not whole in the window, is left out. No number of the game is typed here.

  python3 assets-src/fx-maelstrom/maelstrom_moments.py <scan.json> > moments.json
"""
import json
import sys

# PICK of the sheet, the Pyre's own (pyre_moments.py): a mark is ACROSS a ring on a step where it covers between
# these shares of the ring's middle line.
PART = (0.12, 0.8)
ICE, FIRE = 'ice', 'fire'


def attacks(scan):
    rings = {}
    for line in scan['lines']:
        for s in line['shapes']:
            if s['kind'] == 'ring':
                if s.get('what') not in (ICE, FIRE):
                    raise SystemExit(f"maelstrom moments: a ring of step {line['step']} says the word {s.get('what')!r}: the scan is not of a tree that holds the rules' words")
                rings.setdefault(s['id'], []).append((line, s))
    out = []
    ids = sorted(rings)
    for i in ids:
        first = rings[i][0][1]
        if first['what'] != ICE:
            continue
        # its fire ring: the ring that says `fire` and begins on the tick after this one's last
        after = [j for j in ids if rings[j][0][1]['what'] == FIRE and rings[j][0][1]['from'] == first['until'] + 1]
        if len(after) != 1:
            continue
        group = [i, after[0]]
        lines = {}
        for g in group:
            for line, s in rings[g]:
                lines.setdefault(line['step'], (line, []))[1].append(s)
        steps = sorted(lines)
        ticks = [lines[s][0]['tick'] for s in steps]
        span = rings[after[0]][0][1]['until'] - first['from'] + 1
        whole = steps[-1] - steps[0] == ticks[-1] - ticks[0] and len(steps) == steps[-1] - steps[0] + 1 == span
        ls = [lines[s][0] for s in steps]
        if any(l['overlay'] is not None or l['phase'] != 'live' for l in ls):
            whole = False
        last = max(s['rOuter'] for g in group for _, s in rings[g])
        on_ground = [sum(1 for g in l.get('gaps', []) if g <= last) for l in ls]
        shares = [max([m['share'] for m in l['marks']] or [0]) for l in ls]
        across = [PART[0] <= v <= PART[1] for v in shares]
        words = [lines[s][1][0]['what'] for s in steps]

        def inside(l):
            v = l.get('view')
            if v is None:
                return False
            dx, dy = l['x'] - v['x'], l['y'] - v['y']
            # the whole last ring inside the window, clear of its edges (the Pyre's PICK: a twelfth of the height at the top for the HUD's strip, a fiftieth elsewhere)
            return abs(dx) + last <= v['w'] / 2 - v['h'] / 50 and dy - last >= -v['h'] / 2 + v['h'] / 12 and dy + last <= v['h'] / 2 - v['h'] / 50
        out.append({
            'form': 'base', 'rank': ls[0]['rank'], 'rings': 2, 'ids': group, 'firstStep': steps[0], 'lastStep': steps[-1], 'firstTick': ticks[0], 'steps': len(steps), 'whole': whole,
            'speedMin': min(l['speed'] for l in ls), 'speedMax': max(l['speed'] for l in ls),
            'bodiesMax': max(on_ground), 'bodiesMean': sum(on_ground) / len(on_ground), 'inViewMax': max(l['inView'] for l in ls),
            'markShareMax': max(shares), 'markSteps': sum(1 for v in shares if v > 0), 'markPartSteps': sum(across),
            'markPartIce': sum(1 for a, w in zip(across, words) if a and w == ICE), 'markPartFire': sum(1 for a, w in zip(across, words) if a and w == FIRE),
            'marks': sorted({(m['attack'], m['kind'], m['phase']) for l in ls for m in l['marks']}),
            'inWindow': all(inside(l) for l in ls), 'rOuterLast': last, 'hpMin': min(l['hp'] for l in ls),
            'lines': {str(l['step']): {'x': l['x'], 'y': l['y'], 'view': l.get('view'), 'tick': l['tick'], 'speed': l['speed'], 'bodies': n, 'markShare': v,
                                       'rings': [[s['rInner'], s['rOuter'], s['what']] for s in lines[l['step']][1]]} for l, n, v in zip(ls, on_ground, shares)},
        })
    return out


def pick(name, scan):
    of = [v for v in attacks(scan) if v['whole'] and v['inWindow']]
    for v in of:
        v['scan'] = name
    cases = {}
    alone = [v for v in of if v['bodiesMax'] == 0 and v['markShareMax'] == 0]
    crowd = [v for v in of if v['markShareMax'] == 0]
    mark = [v for v in of if v['markPartSteps'] > 0]
    if alone:
        cases['alone'] = max(alone, key=lambda v: (-v['inViewMax'], -v['firstStep']))
    if crowd:
        cases['crowd'] = max(crowd, key=lambda v: (v['bodiesMean'], v['inViewMax']))
    if mark:
        cases['mark'] = max(mark, key=lambda v: (v['markPartIce'] > 0 and v['markPartFire'] > 0, v['markPartSteps'], v['bodiesMean']))
    return cases, len(of)


if __name__ == '__main__':
    path = sys.argv[1]
    scan = json.load(open(path))
    cases, held = pick(path, scan)
    json.dump({'level': scan['level'], 'window': scan['window'], 'attacksWholeInTheWindow': held, 'cases': {'base': cases}}, sys.stdout, indent=1)
    print()
