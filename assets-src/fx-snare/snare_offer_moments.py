#!/usr/bin/env python3
"""The moments of the ONE LEAF FOR BRANDON (assets-src/fx-snare/snare_offer.py): for each form of the Iron Snares,
one trap that waits ALONE and one that waits IN A FOE'S DANGER MARK, each at one step, picked from a ride's scan
made with --dangers (assets-src/fx-falcon/falcon_ride.mjs: every foe's danger mark with the rules' shape of it).

The sheet of the look (snare_moments.py) picks a LIFE and shows it through its snap; this leaf shows the open
trap alone, so it picks the STEP on which the trap is seen best:

  alone   no danger mark's shape within CLEAR of the iron's radii about its middle, under no hazard at all; the
          step on which the nearest body and the knight stand farthest from it
  both    no thing on the ground (a gem, a coin, a pickup, a chest, a prop) within THING of the iron's radii of
          its middle, and no sprung snare whose bite reaches within CLEAR of them (its burst is not this leaf's)
  mark    a danger mark's shape lies over a part of the iron and not over all of it where the ride holds such a
          step (the leaf then shows the offer's two halves on one trap: whole outside the mark, at the cap
          inside); where it holds none, the trap that lies in a mark with the bodies farthest

Writes the same shape of moments as snare_moments.py (one step a case, the column `armed`), which
assets-src/fx-falcon/falcon_stills.py cuts. No number of the game is typed here.

  python3 assets-src/fx-snare/snare_offer_moments.py <scan.json> > out/work/snare/moments/<level-window>.json
"""
import json
import math
import os
import sys
from collections import defaultdict

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from snare_moments import EDGE, NEAR, TOP  # noqa: E402  (NEAR: the bodies counted about a trap, as the look's sheet counts them)
from snare_offer import in_shape  # noqa: E402
from snare_sheet import named  # noqa: E402

# PICKS of the leaf (none a number of the game):
CLEAR = 4.0        # alone: no danger mark's shape within this many of the iron's radii of the trap's middle
KNIGHT = 10.0      # the knight counts as far at this many of the radii that spring a snare (his own weapons' looks lie about him)
BODY = 5.0         # a body counts as far at this many of them
PART = (0.3, 0.7)  # in a mark: the share of the iron's disc inside the mark's shape that counts as a part and not all of it
THING = 2.0        # no thing on the ground within this many of the iron's radii of the trap's middle (it is drawn over the trap)
SETTLED = 20       # a step counts from this many steps after the trap armed (it stands whole by then)


def disc(radius, n=24):
    g = (np.arange(n) + 0.5) / n * 2 - 1
    x, y = np.meshgrid(g, g)
    keep = x * x + y * y <= 1
    return x[keep] * radius, y[keep] * radius


def main():
    name = sys.argv[1]
    scan = json.load(open(name))
    n = named()
    by = defaultdict(list)
    for line in scan['lines']:
        if 'dangers' not in line:
            raise SystemExit(f'snare offer moments: {name} names no danger marks: make the ride with --dangers')
        for s in line['shapes']:
            by[s['id']].append((line, s))
    found = {}
    for form in ('base', 'evolved'):
        iron = n['ironL'][form]
        ix, iy = disc(iron)
        wx, wy = disc(iron * CLEAR)
        cands = []
        for i, rows in by.items():
            armed = [(l, s) for l, s in rows if s['phase'] == 'armed']
            if len(armed) <= SETTLED or any(l['form'] != form for l, _ in rows):
                continue
            for l, s in armed[SETTLED:]:
                if l['phase'] != 'live' or l['overlay'] is not None:
                    continue
                v = l['view']
                dx, dy = s['x'] - v['x'], s['y'] - v['y']
                r = s['r']
                if not (abs(dx) <= v['w'] / 2 - EDGE * r * 2 and dy >= -v['h'] / 2 + TOP * v['h'] + EDGE * r and dy <= v['h'] / 2 - EDGE * r * 2):
                    continue
                if any(math.hypot(t[0] - s['x'], t[1] - s['y']) <= THING * iron for t in l['things']):
                    continue
                if any(o['phase'] == 'live' and math.hypot(o['x'] - s['x'], o['y'] - s['y']) <= o['r'] + CLEAR * iron for o in l['shapes']):
                    continue
                inside = np.zeros(len(ix), dtype=bool)
                about = np.zeros(len(wx), dtype=bool)
                for h in l['dangers']:
                    inside |= in_shape(h['shape'], s['x'] + ix, s['y'] + iy)
                    about |= in_shape(h['shape'], s['x'] + wx, s['y'] + wy)
                body = min(s['gaps'][0] if s['gaps'] else BODY * r, BODY * r)
                knight = min(math.hypot(s['x'] - l['x'], s['y'] - l['y']), KNIGHT * r)
                cands.append({'id': i, 'line': l, 's': s, 'share': float(inside.mean()), 'about': float(about.mean()), 'body': body, 'knight': knight, 'rank': l['rank'], 'w': v['w']})
        if not cands:
            continue
        top = max(c['rank'] for c in cands)
        of = [c for c in cands if c['rank'] == top]
        # at the zoom the form's snares are mostly seen at (snare_moments.py: a lord's wider view shows the trap smaller than a player mostly meets it)
        widths = sorted(c['w'] for c in of)
        usual = widths[len(widths) // 2]
        of = [c for c in of if abs(c['w'] - usual) <= 0.01 * usual] or of
        free = lambda c: (round(min(c['body'] / BODY, c['knight'] / KNIGHT), 3), round(c['body'], 2), round(c['knight'], 2))
        cases = {}
        alone = [c for c in of if c['about'] == 0 and c['s'].get('under', 0) == 0]
        if alone:
            cases['alone'] = max(alone, key=lambda c: (free(c), -c['line']['step']))
        part = [c for c in of if PART[0] <= c['share'] <= PART[1]]
        whole = [c for c in of if c['share'] > 0]
        if not part:
            # no trap of the form's highest rank waits with a part of it in a mark on this ride: one of a lower rank is taken (the trap is drawn the same at every rank)
            part = [c for c in cands if PART[0] <= c['share'] <= PART[1]]
            whole = whole or [c for c in cands if c['share'] > 0]
        if part:
            cases['mark'] = max(part, key=lambda c: (free(c), -abs(c['share'] - 0.5), -c['line']['step']))
        elif whole:
            cases['mark'] = max(whole, key=lambda c: (free(c), -abs(c['share'] - 0.5), -c['line']['step']))
        out = {}
        for case, c in cases.items():
            l, s = c['line'], c['s']
            marks = [[h['attack'], h['phase'], h['shape']['kind'], h['mark']] for h in l['dangers'] if in_shape(h['shape'], s['x'] + ix, s['y'] + iy).any()]
            st = {'col': 'armed', 'step': l['step'], 'tick': l['tick'], 'x': s['x'], 'y': s['y'], 'r': s['r'], 'state': s['phase'], 'flight': False, 'sinceTurn': None, 'into': None,
                  'knight': [l['x'], l['y']], 'speed': l['speed'], 'view': l['view'], 'phase': l['phase'], 'overlay': l['overlay'], 'under': s.get('under', 0),
                  'near': sum(1 for g in s['gaps'] if g <= NEAR * s['r']), 'marks': marks}
            out[case] = {'id': c['id'], 'form': form, 'rank': c['rank'], 'r': s['r'], 'scan': name, 'steps': [st],
                         'picked': {'shareOfTheIronInAMark': c['share'], 'nearestBodyL': c['body'], 'knightL': c['knight'], 'of': len(of), 'alone': len(alone), 'part': len(part), 'inAMark': len(whole)}}
            print(f"snare offer moments: {scan['level']} {scan['window']} {form} {case}: snare {c['id']} step {l['step']}, {c['share']:.2f} of the iron in a mark, nearest body {c['body']:.2f} L, knight {c['knight']:.2f} L, marks {marks} (of {len(of)} steps: alone {len(alone)}, a part in a mark {len(part)}, any in a mark {len(whole)})", file=sys.stderr)
        found[form] = out
    json.dump({'level': scan['level'], 'window': scan['window'], 'cases': found}, sys.stdout, indent=1)
    print()


if __name__ == '__main__':
    main()
