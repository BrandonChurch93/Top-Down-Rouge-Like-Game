#!/usr/bin/env python3
"""The moments of a ride of the Comet Flail a sheet of the game's page is made at (assets-src/fx-falcon/falcon_ride.mjs
--weapon comet_flail --name comet writes the scan this reads). The rules list ONE circle for the ball on every step
(src/sim/weapons/comet_flail.ts) and one circle for each fireball hurled, a tell while it is in the air and live
while it hurts. A circle smaller than the blast's radius as written is the ball (src/world/effects/comet.ts). The
script names, for the lead's order of Dec 9, 2026, 3:57 AM MT ("alone, in a crowd, under a foes danger mark"):

  alone   four steps a quarter of a circle apart with no foe in the window, no fireball in the air and no mark
          over the ball or the knight: the latest such in the ride's first part
  crowd   four such steps with the most bodies in the window and about the ball, no mark over the ball
  mark    four such steps with the ball's middle inside a foe's DANGER mark on the most of them (the first at least)
  fire    ONE fireball of a full circle: in the air a third and two thirds of its way, the tick its blast opens
          and the blast's last tick; cut about the landing place

A row of the ball is cut about THE KNIGHT (the chain's root): the whole circle the ball turns on is in the cell.
A step a hand of cards or a chest stands in is left out, as is a row not made of following ticks. No number of
the game is typed here: every size is read from the scan, every time by name from src/data/settings.json.

  python3 assets-src/fx-comet/comet_moments.py <scan.json> > moments.json
"""
import json
import math
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
# PICKS of the sheet (none a number of the game):
QUARTERS = 4       # a row of the ball: this many steps, each a quarter of a circle after the one before
NEAR = 3.2         # the fireball shown: its landing place at most this many L from the knight as it opens (both in one cell)
EARLY = 1 / 4      # ALONE is looked for in this first share of the ride (the field is empty there; the floor is the level's own)
FLIGHT = (1 / 3, 2 / 3)


def named(name):
    return json.load(open(os.path.join(ROOT, 'src/data/settings.json')))[name]['value']


def ticks_of(name):
    return int(round(named(name) * named('sim_step_hz')))


def step_of(line, ball, col, blasts):
    return {'col': col, 'step': line['step'], 'tick': line['tick'], 'x': line['x'], 'y': line['y'], 'r': ball['r'], 'state': ball['phase'], 'flight': False, 'sinceTurn': None, 'into': None,
            'knight': [line['x'], line['y']], 'speed': line['speed'], 'view': line['view'], 'phase': line['phase'], 'overlay': line['overlay'], 'under': ball['under'], 'near': line['inView'],
            'inside': len(ball['gaps']), 'marks': ball['marks'], 'pool': {'ball': [ball['x'], ball['y'], ball['r']], 'knight': [line['x'], line['y']]},
            'others': [[s['id'], s['phase'], s['x'], s['y'], s['r'], s['from'], s['until']] for s in blasts]}


def pick(name, scan):
    blast_r = named('f_comet_blast_radius_L')
    quarter = ticks_of('f_comet_period_s') // QUARTERS
    lines = {l['step']: l for l in scan['lines']}
    last = max(lines)

    def parts(l):
        balls = [s for s in l['shapes'] if s['r'] < blast_r]
        return (balls[0] if len(balls) == 1 else None), [s for s in l['shapes'] if s['r'] >= blast_r]

    def row(step):
        out = []
        for q in range(QUARTERS):
            l = lines.get(step + q * quarter)
            if l is None or l['phase'] != 'live' or l['overlay'] is not None or l['tick'] - lines[step]['tick'] != q * quarter:
                return None
            ball, blasts = parts(l)
            if ball is None or ball['phase'] != 'live':
                return None
            out.append((l, ball, blasts))
        return out

    best = {}
    for step in sorted(lines):
        r = row(step)
        if r is None:
            continue
        marked = [len(b['marks']) > 0 for _, b, _ in r]
        under = any(b['under'] for _, b, _ in r)
        near = min(l['inView'] for l, _, _ in r)
        about = sum(len(b['gaps']) for _, b, _ in r)
        air = sum(len(bl) for _, _, bl in r)
        if not under and air == 0 and max(l['inView'] for l, _, _ in r) == 0 and step <= last * EARLY:
            best['alone'] = (step, r)
        if not under and (('crowd' not in best) or (near, about) > best['crowd'][2]):
            best['crowd'] = (step, r, (near, about))
        if marked[0] and (('mark' not in best) or (sum(marked), near) > best['mark'][2]):
            best['mark'] = (step, r, (sum(marked), near))
    cases = {}
    for case, found in best.items():
        step, r = found[0], found[1]
        cases[case] = {'scan': name, 'id': r[0][1]['id'], 'form': 'base', 'rank': r[0][0]['rank'], 'firstStep': step, 'near': min(l['inView'] for l, _, _ in r),
                       'markSteps': sum(1 for _, b, _ in r if b['marks']), 'markAt': [len(b['marks']) > 0 for _, b, _ in r],
                       'steps': [step_of(l, b, f'q{q}', bl) for q, (l, b, bl) in enumerate(r)]}
    # the fireball: the whole life of one blast's circle on following ticks, no card or chest in it, the landing near the knight, the most bodies in it as it opens
    lives = {}
    for l in scan['lines']:
        ball, blasts = parts(l)
        for s in blasts:
            lives.setdefault(s['id'], []).append((l, s, ball))
    lob = ticks_of('w_fireball_lob_s')
    fire = None
    for i, rows in lives.items():
        tell = [x for x in rows if x[1]['phase'] == 'tell']
        live = [x for x in rows if x[1]['phase'] == 'live']
        if not tell or not live or any(l['phase'] != 'live' or l['overlay'] is not None or ball is None for l, _, ball in rows):
            continue
        if rows[-1][0]['step'] - rows[0][0]['step'] != rows[-1][0]['tick'] - rows[0][0]['tick'] or len(tell) < lob:
            continue
        opens = live[0]
        gap = math.hypot(opens[1]['x'] - opens[0]['x'], opens[1]['y'] - opens[0]['y'])
        if gap > NEAR or any(s['marks'] or s['under'] for _, s, _ in rows):
            continue
        key = (len(opens[1]['gaps']), gap, -rows[0][0]['step'])
        if fire is None or key > fire[0]:
            # in the air: the last `lob` ticks of the tell (the wind-up stands before them: src/world/effects/weapons.ts, fireballOf)
            air = tell[len(tell) - lob:]
            shown = [('air a third', air[int(lob * FLIGHT[0])]), ('air two thirds', air[int(lob * FLIGHT[1])]), ('opens', opens), ('last', live[-1])]
            fire = (key, i, shown, gap)
    if fire:
        _, i, shown, gap = fire
        steps = []
        for col, (l, s, ball) in shown:
            st = step_of(l, ball, col.replace(' ', '-'), [x for x in l['shapes'] if x['r'] >= blast_r])
            st.update({'x': s['x'], 'y': s['y'], 'r': s['r'], 'state': s['phase'], 'inside': len(s['gaps']), 'marks': s['marks'], 'under': s['under']})
            steps.append(st)
        cases['fire'] = {'scan': name, 'id': i, 'form': 'base', 'rank': shown[0][1][0]['rank'], 'firstStep': shown[0][1][0]['step'], 'near': shown[2][1][0]['inView'], 'markSteps': 0,
                         'landingFromKnight': gap, 'steps': steps}
    return cases


if __name__ == '__main__':
    path = sys.argv[1]
    scan = json.load(open(path))
    json.dump({'level': scan['level'], 'window': scan['window'], 'cases': {'base': pick(path, scan)}}, sys.stdout, indent=1)
    print()
