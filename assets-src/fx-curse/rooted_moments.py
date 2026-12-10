#!/usr/bin/env python3
"""
What a weapon's ride (rooted_ride.mjs) says of the shapes it roots at the knight's place, and the moments the
sweep's stills are made at.

  python3 assets-src/fx-curse/rooted_moments.py <scan.json> [--jumps] [--balls] [--blasts] [--turns] [--form F] [--after N] > <moments.json>

READ FROM THE RULES' OWN SHAPES, form by form: every kind of shape the weapon lists (with its word and its
phase), on how many steps, and how far its ROOT stands from the knight's place on those steps. The root of a
capsule is its first end; of a sector its point; of a box the nearest of its two ends and its middle; of a
circle or a ring its middle. A shape is ROOTED AT THE KNIGHT on a step where that gap is no more than the
knight's own body (`rider_body_radius_L` of src/data/settings.json, read by name). A LINE is a capsule, a
sector or a box (the lead's words: a line, a beam, a cone or a thread); a circle or a ring about him is counted
and not swept.

THE MOMENTS: for each form and each kind of rooted line, four ways (the foe to the right, down the screen, to
the left, up the screen: the world's y runs down the screen): the EARLIEST shape of the ride whose way lies
within NEAR degrees of that way, else within WIDE, else the nearest there is (said as `off`). The still's step
is the middle of the steps the rules list that shape alive (not its tell); a shape of ONE step is shown AFTER
steps later, as its look lingers. No step under an overlay is taken. Where two ways come to the same step (a
star of beams, two balls on one turn) there is ONE still, and it names the other ways (`also`).
--jumps (the Blight Curse): also threads NOT rooted at the knight that run up the screen (a jump from foe to
foe), the first two, and the first that passes within the knight's body of his place.
--balls (the Spiked Flail and the Comet Flail): the rules list the ball as a circle and NO shape for its chain
(src/world/effects/weapons.ts l.421: "a circle a ball, where the ball is, for as long as the weapon is carried;
no shape for the chain"; comet.ts l.13: "x2, y2 the knight's shown place: the chain's root"): the painter lays
the chain from the knight to the ball, so the chain is a line rooted at him that no shape says. With --balls a
circle that is listed on more than half of the form's steps and never comes within the knight's body is taken as
a ball, and its four ways are the steps its middle lies nearest each way from him (the first within NEAR/5
degrees, else the nearest of the form).
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NEAR, WIDE = 15, 35      # PICK, degrees: how near a way must lie to be called that way
BLAST_OFF = 0.3          # PICK, L: a blast's landing lies at least this far down (or up) the screen of the knight to be called down (or up)
AFTER = 3                # PICK, steps: a shape of one step is shown this many steps later (the Blight Curse's vine has grown out by then)
if '--after' in sys.argv:    # --after 0: the Cathedral of Dawn's star is whole on its one step and fades from the middle on the next
    AFTER = int(sys.argv[sys.argv.index('--after') + 1])
WAYS = {'right': 0, 'down': 90, 'left': 180, 'up': -90}
LINES = ('capsule', 'sector', 'box')


def is_whole_turn(kind, entry):
    """A sector whose half angle is half a turn: a cut all about him."""
    return kind == 'sector' and entry['shape']['halfAngle'] >= math.pi - 1e-9


def turn(a, b):
    d = (a - b + 180) % 360 - 180
    return abs(d)


def root_of(shape, kx, ky):
    """(gap from the knight, way in degrees, reach) of a shape's root against the knight's place."""
    k = shape['kind']
    if k == 'capsule':
        dx, dy = shape['x1'] - shape['x0'], shape['y1'] - shape['y0']
        return math.hypot(shape['x0'] - kx, shape['y0'] - ky), math.degrees(math.atan2(dy, dx)), math.hypot(dx, dy)
    if k == 'sector':
        return math.hypot(shape['x'] - kx, shape['y'] - ky), math.degrees(shape['dir']), shape['rOuter']
    if k == 'box':
        hx, hy = shape['hx'], shape['hy']
        ends = [(math.hypot(shape['x'] - hx - kx, shape['y'] - hy - ky), math.degrees(math.atan2(hy, hx)), 2 * math.hypot(hx, hy)),
                (math.hypot(shape['x'] + hx - kx, shape['y'] + hy - ky), math.degrees(math.atan2(-hy, -hx)), 2 * math.hypot(hx, hy)),
                (math.hypot(shape['x'] - kx, shape['y'] - ky), math.degrees(math.atan2(hy, hx)), math.hypot(hx, hy))]
        return min(ends, key=lambda e: e[0])
    return math.hypot(shape['x'] - kx, shape['y'] - ky), None, shape.get('r', shape.get('rOuter'))


def main():
    scan = json.load(open(sys.argv[1]))
    body = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['rider_body_radius_L']['value']
    track, covered = scan['track'], set(scan['covered'])
    kinds, lives = {}, {}
    for l in scan['lines']:
        kx, ky = track[l['step'] - 1][0], track[l['step'] - 1][1]
        for s in l['shapes']:
            gap, way, reach = root_of(s['shape'], kx, ky)
            key = (l['form'], s['shape']['kind'], s.get('what'), s['phase'])
            row = kinds.setdefault(key, {'steps': 0, 'rooted': 0, 'least': gap, 'most': gap})
            row['steps'] += 1
            row['rooted'] += gap <= body
            row['least'], row['most'] = min(row['least'], gap), max(row['most'], gap)
            if s['shape']['kind'] in LINES and s['phase'] != 'tell':
                lives.setdefault((l['form'], s['shape']['kind'], s['id']), []).append((l['step'], l['tick'], l['rank'], gap, way, reach, s['shape']))
    moments, jumps = [], []
    by = {}
    for (form, kind, sid), steps in lives.items():
        steps.sort()
        first = steps[0]
        mid = steps[len(steps) // 2]
        show = mid[0] if len(steps) > 1 else first[0] + AFTER
        if show > scan['steps'] or any(st in covered for st in range(first[0], show + 1)):
            continue
        at = mid if len(steps) > 1 else first
        entry = {'form': form, 'kind': kind, 'id': sid, 'laid': first[0], 'show': show, 'tick': at[1], 'rank': at[2], 'gap': at[3], 'way': at[4], 'reach': at[5], 'listed': len(steps), 'shape': at[6]}
        if at[3] <= body:
            by.setdefault((form, kind), []).append(entry)
        elif '--jumps' in sys.argv and kind == 'capsule':
            jumps.append(entry)
    for (form, kind), entries in sorted(by.items()):
        entries.sort(key=lambda e: e['laid'])
        # a cut that is a WHOLE TURN has no way (the rules still write a direction into it): it is never taken as one of the four
        # ways, or a ride whose first whole turn is written "up" would show the turn in the cell of the way up (LA1.3 on the iPad did)
        ways = [e for e in entries if not is_whole_turn(kind, e)] or entries
        for name, angle in WAYS.items():
            pick = next((e for e in ways if turn(e['way'], angle) <= NEAR and e['reach'] > 0), None) \
                or next((e for e in ways if turn(e['way'], angle) <= WIDE and e['reach'] > 0), None) \
                or min(ways, key=lambda e: turn(e['way'], angle))
            moments.append({**pick, 'asked': name, 'off': round(turn(pick['way'], angle), 1)})
    if '--turns' in sys.argv:
        # A CUT THAT IS A WHOLE TURN (the Crimson Oath, game-plan/GAME-PLAN-systems.md l.144: "every third cut is a full circle"): the
        # rules list it as a sector whose half angle is half a turn; it has no way, so the four ways never ask for it. The first of each form.
        for (form, kind), entries in sorted(by.items()):
            whole = next((e for e in entries if is_whole_turn(kind, e)), None)
            if whole is not None:
                moments.append({**whole, 'asked': 'turn', 'off': None})
    if '--balls' in sys.argv:
        seen, formsteps = {}, {}
        for l in scan['lines']:
            formsteps[l['form']] = formsteps.get(l['form'], 0) + 1
            kx, ky = track[l['step'] - 1][0], track[l['step'] - 1][1]
            for s in l['shapes']:
                if s['shape']['kind'] == 'circle' and s['phase'] != 'tell':
                    dx, dy = s['shape']['x'] - kx, s['shape']['y'] - ky
                    seen.setdefault((l['form'], s['id']), []).append((l['step'], l['tick'], l['rank'], math.hypot(dx, dy), math.degrees(math.atan2(dy, dx)), s['shape']))
        for (form, sid), steps in sorted(seen.items()):
            if len(steps) * 2 <= formsteps[form] or min(st[3] for st in steps) <= body:
                continue
            free = [st for st in steps if st[0] not in covered]
            if not free:
                continue
            for name, angle in WAYS.items():
                at = next((st for st in free if turn(st[4], angle) <= NEAR / 5), None) or min(free, key=lambda st: turn(st[4], angle))
                moments.append({'form': form, 'kind': 'chain', 'id': sid, 'laid': steps[0][0], 'show': at[0], 'tick': at[1], 'rank': at[2], 'gap': 0.0, 'way': at[4], 'reach': at[3], 'listed': len(steps),
                                'shape': at[5], 'asked': name, 'off': round(turn(at[4], angle), 1)})
    if '--jumps' in sys.argv:
        jumps.sort(key=lambda e: e['laid'])
        ups = [e for e in jumps if turn(e['way'], -90) <= 25 and e['reach'] > 1.2][:2]
        for e in ups:
            moments.append({**e, 'asked': 'jump-up', 'off': round(turn(e['way'], -90), 1)})
        for e in jumps:
            s = e['shape']
            kx, ky = track[e['laid'] - 1][0], track[e['laid'] - 1][1]
            dx, dy = s['x1'] - s['x0'], s['y1'] - s['y0']
            l2 = dx * dx + dy * dy
            u = max(0.0, min(1.0, ((kx - s['x0']) * dx + (ky - s['y0']) * dy) / l2)) if l2 > 0 else 0.0
            if math.hypot(kx - (s['x0'] + u * dx), ky - (s['y0'] + u * dy)) <= body and e not in ups:
                moments.append({**e, 'asked': 'jump-past', 'off': None})
                break
    if '--blasts' in sys.argv:
        # A BLAST THAT LIES ACROSS THE KNIGHT (the scene builder's word of Dec 10, 2026, 4:03 AM MT: the Comet's fireball's blast is a
        # circle of the Comet's look, a tell and then live, and goes under the knight with the ball's pair): every circle that is not a
        # ball (listed for less than half the form's steps), with the knight's place on the ground inside it on both steps shown. For a landing DOWN the screen
        # of him and for one UP the screen, the earliest blast of the ride: one still late in its tell, one on its second live step.
        formsteps, seen = {}, {}
        for l in scan['lines']:
            formsteps[l['form']] = formsteps.get(l['form'], 0) + 1
            kx, ky = track[l['step'] - 1][0], track[l['step'] - 1][1]
            for s in l['shapes']:
                if s['shape']['kind'] == 'circle':
                    dx, dy = s['shape']['x'] - kx, s['shape']['y'] - ky
                    seen.setdefault((l['form'], s['id']), []).append((l['step'], l['tick'], l['rank'], math.hypot(dx, dy), dy, s['shape'], s['phase']))
        found = {}
        for (form, sid), steps in sorted(seen.items(), key=lambda kv: kv[1][0][0]):
            if len(steps) * 2 > formsteps[form]:
                continue
            steps.sort()
            tells, live = [st for st in steps if st[6] == 'tell'], [st for st in steps if st[6] != 'tell']
            if len(tells) < 4 or len(live) < 2:
                continue
            picks = (('tell', tells[(len(tells) * 3) // 4]), ('live', live[1]))
            if any(st[3] > st[5]['r'] or st[0] in covered for _, st in picks):
                continue
            side = 'down' if picks[1][1][4] > BLAST_OFF else 'up' if picks[1][1][4] < -BLAST_OFF else None
            if side is None or (form, side) in found:
                continue
            found[(form, side)] = True
            for phase, st in picks:
                moments.append({'form': form, 'kind': 'blast', 'id': sid, 'laid': steps[0][0], 'show': st[0], 'tick': st[1], 'rank': st[2], 'gap': round(st[3], 3), 'way': None, 'reach': st[5]['r'],
                                'listed': len(steps), 'shape': st[5], 'asked': f'blast-{side}-{phase}', 'off': None})
    # one still a step: where two ways (or two balls) come to the same step of the same form and kind, the first keeps the still and names the others
    kept, first = [], {}
    for m in moments:
        key = (m['form'], m['kind'], m['show'])
        if key in first and not str(m['asked']).startswith('jump'):
            if m['asked'] != first[key]['asked'] and m['asked'] not in first[key]['also']:
                first[key]['also'].append(m['asked'])
            continue
        m['also'] = []
        first[key] = m
        kept.append(m)
    moments = kept
    if '--form' in sys.argv:    # --form evolved: the moments of that form alone (the list of kinds stays whole)
        moments = [m for m in moments if m['form'] == sys.argv[sys.argv.index('--form') + 1]]
    for m in moments:
        t = track[m['show'] - 1]
        m['knight'] = [t[0], t[1]]
        m['view'] = {'x': t[2], 'y': t[3], 'w': t[4], 'h': t[5]}
    out = {'weapon': scan['weapon'], 'level': scan['level'], 'window': scan['window'], 'seed': scan['seed'], 'steps': scan['steps'], 'until': scan['until'],
           'end': scan['end'], 'forms': scan['forms'], 'body': body,
           'kinds': [{'form': k[0], 'kind': k[1], 'what': k[2], 'phase': k[3], **{n: (round(v, 4) if isinstance(v, float) else v) for n, v in row.items()}} for k, row in sorted(kinds.items(), key=lambda kv: tuple(str(x) for x in kv[0]))],
           'moments': moments}
    json.dump(out, sys.stdout)


if __name__ == '__main__':
    main()
