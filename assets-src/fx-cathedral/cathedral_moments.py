#!/usr/bin/env python3
"""The moments of a ride of the Cathedral of Dawn a sheet of the game's page is made at
(assets-src/fx-falcon/falcon_ride.mjs --weapon cathedral_of_dawn --name cathedral writes the scan this reads). The
rules list ONE circle for the smoke on every step, and a box for each beam of the star: in the phase `tell` before
a flash, `live` on the flash's ONE tick (src/sim/weapons/cathedral_of_dawn.ts). The script names, for the lead's
order of Dec 9, 2026, 3:57 AM MT ("alone, in a crowd, under a foes danger mark"), ONE flash a row and four steps
of it:

  before  the tick before the flash: the smoke alone (the beams the flash will be are tells, and a tell is not drawn)
  flash   the flash's one tick: the six beams whole
  +2, +4  that many ticks after it: the beams let go by the rules and listed on by the scene, cut off

  alone   no foe in the window on any of the four steps, no mark over the knight: the latest such flash in the
          ride's first part
  crowd   the most bodies in the window on the four steps, then the most about the knight; no mark over him
  mark    the knight (the smoke's middle) inside a foe's DANGER mark on the most of the four steps, on the
          flash at least; then the most bodies in the window

Every cell is cut about THE KNIGHT on its own step: the smoke and the whole star are in the cell. A step a hand of
cards or a chest stands in is left out, as is a row not made of following ticks. No number of the game is typed
here: every size is read from the scan.

  python3 assets-src/fx-cathedral/cathedral_moments.py <scan.json> > moments.json
"""
import json
import sys

# PICKS of the sheet (none a number of the game):
COLS = [('before', -1), ('flash', 0), ('plus-2', 2), ('plus-4', 4)]
EARLY = 1 / 4      # ALONE is looked for in this first share of the ride (the field is empty there; the floor is the level's own)


def pick(name, scan):
    lines = {l['step']: l for l in scan['lines']}
    last = max(lines)

    def smoke_of(l):
        c = [s for s in l['shapes'] if s['kind'] == 'circle']
        return c[0] if len(c) == 1 else None

    def row(step):
        flash = lines[step]
        beams = [s for s in flash['shapes'] if s['kind'] == 'box' and s['phase'] == 'live']
        if not beams:
            return None
        out = []
        for col, d in COLS:
            l = lines.get(step + d)
            if l is None or l['phase'] != 'live' or l['overlay'] is not None or l['tick'] - flash['tick'] != d:
                return None
            sm = smoke_of(l)
            if sm is None or sm['phase'] != 'live':
                return None
            # no second flash's beams in the row: the beams live on a step of the row are this flash's alone
            if d != 0 and any(s['kind'] == 'box' and s['phase'] == 'live' for s in l['shapes']):
                return None
            out.append((col, l, sm))
        return out, beams

    best = {}
    for step in sorted(lines):
        got = row(step)
        if got is None:
            continue
        r, beams = got
        marked = [len(sm['marks']) > 0 for _, _, sm in r]
        under = any(sm['under'] for _, _, sm in r) or any(b['under'] for b in beams)
        near = min(l['inView'] for _, l, _ in r)
        about = len(r[1][2]['gaps'])
        if not under and max(l['inView'] for _, l, _ in r) == 0 and step <= last * EARLY:
            best['alone'] = (step, r, beams)
        if not under and (('crowd' not in best) or (near, about) > best['crowd'][3]):
            best['crowd'] = (step, r, beams, (near, about))
        if marked[1] and (('mark' not in best) or (sum(marked), near) > best['mark'][3]):
            best['mark'] = (step, r, beams, (sum(marked), near))
    cases = {}
    for case, found in best.items():
        step, r, beams = found[0], found[1], found[2]
        flash = r[1][1]
        steps = []
        for col, l, sm in r:
            steps.append({'col': col, 'step': l['step'], 'tick': l['tick'], 'x': l['x'], 'y': l['y'], 'r': sm['r'], 'state': sm['phase'], 'flight': False, 'sinceTurn': None, 'into': None,
                          'knight': [l['x'], l['y']], 'speed': l['speed'], 'view': l['view'], 'phase': l['phase'], 'overlay': l['overlay'], 'under': sm['under'], 'near': l['inView'],
                          'inside': len(sm['gaps']), 'marks': sm['marks'], 'hp': l['hp'],
                          'pool': {'smoke': [sm['x'], sm['y'], sm['r']], 'flashTick': flash['tick'], 'tells': sum(1 for s in l['shapes'] if s['kind'] == 'box' and s['phase'] == 'tell'),
                                   'beams': [[b['x'], b['y'], b['hx'], b['hy'], b['w']] for b in beams], 'beamMarks': [len(b['marks']) for b in beams]}})
        cases[case] = {'scan': name, 'id': r[1][2]['id'], 'form': 'base', 'rank': flash['rank'], 'firstStep': r[0][1]['step'], 'near': min(l['inView'] for _, l, _ in r),
                       'markSteps': sum(1 for _, _, sm in r if sm['marks']), 'markAt': [len(sm['marks']) > 0 for _, _, sm in r], 'steps': steps}
    return cases


if __name__ == '__main__':
    path = sys.argv[1]
    scan = json.load(open(path))
    json.dump({'level': scan['level'], 'window': scan['window'], 'cases': {'base': pick(path, scan)}}, sys.stdout, indent=1)
    print()
