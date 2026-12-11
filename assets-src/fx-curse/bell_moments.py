#!/usr/bin/env python3
"""
THE MOMENTS OF THE THUNDER BELL'S STRIKE AT THE KNIGHT (the keeper's row O2656): of one ride's scan
(rooted_ride.mjs --weapon thunder_bell) the strikes whose circle the rules lay nearest to where his picture
stands, as moments that rooted_stills.py reads.

  python3 assets-src/fx-curse/bell_moments.py <scan.json> > <moments.json>

A strike is one circle of the rules (src/sim/weapons/thunder_bell.ts: `bolt<n>`, kind circle), listed from its
first step to its last. Its moment is its step AFTER steps after the first. How near it is: the length from the
circle's middle to the point LIFT over his place on the ground (the middle of his picture, as rooted_stills.py
cuts it). No number of the game is typed: his place, the view and the circle are the scan's, the rules' own.
Nothing is judged here: that a light lies over or under him is the eye's, on the still.
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from rooted_stills import LIFT  # noqa: E402

AFTER = 1     # PICK, steps: the still is of the strike's second step, its light whole
COUNT = 6     # PICK: so many strikes a ride, the nearest to his picture
APART = 60    # PICK, steps: two moments of a ride stand at least this far apart, so that no two show one peal


def main():
    scan = json.load(open(sys.argv[1]))
    body = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['rider_body_radius_L']['value']
    track, covered = scan['track'], set(scan['covered'])
    first = {}
    for l in scan['lines']:
        for s in l['shapes']:
            if s['shape']['kind'] == 'circle' and s['phase'] != 'tell' and s['id'] not in first:
                first[s['id']] = (l, s)
    found = []
    for sid, (l, s) in first.items():
        show = l['step'] + AFTER
        if show > scan['steps'] or show in covered or l['step'] in covered:
            continue
        if not any(x['step'] == show and any(y['id'] == sid for y in x['shapes']) for x in scan['lines']):
            continue    # the strike is listed no more on that step
        t = track[show - 1]
        gap = math.hypot(s['shape']['x'] - t[0], s['shape']['y'] - (t[1] - LIFT))
        tick = next(x['tick'] for x in scan['lines'] if x['step'] == show)
        found.append({'form': l['form'], 'kind': 'circle', 'id': sid, 'laid': l['step'], 'show': show, 'tick': tick, 'rank': l['rank'], 'gap': round(gap, 4),
                      'shape': s['shape'], 'knight': [t[0], t[1]], 'view': {'x': t[2], 'y': t[3], 'w': t[4], 'h': t[5]}})
    found.sort(key=lambda m: m['gap'])
    kept = []
    for m in found:
        if len(kept) < COUNT and all(abs(m['show'] - k['show']) >= APART for k in kept):
            kept.append(m)
    kept.sort(key=lambda m: m['show'])
    for n, m in enumerate(kept, 1):
        m['asked'] = f'strike{n}'
    json.dump({'weapon': scan['weapon'], 'level': scan['level'], 'window': scan['window'], 'seed': scan['seed'], 'steps': scan['steps'], 'until': scan['until'],
               'end': scan['end'], 'forms': scan['forms'], 'body': body, 'strikes': len(first), 'kinds': [], 'moments': kept}, sys.stdout)


if __name__ == '__main__':
    main()
