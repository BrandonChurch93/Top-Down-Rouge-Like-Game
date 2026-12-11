#!/usr/bin/env python3
"""
THE WILD HUNT'S MARK ON THE GAME'S OWN PAGE: the moments. Reads the scan of one ride of the real rules with the
fusion as the starter (assets-src/fx-curse/rooted_ride.mjs: every shape of the weapon on every step, with the word
it says) and writes, for assets-src/fx-curse/rooted_stills.py, the steps at which a still is wanted and where the
marked foe stands on each.

  python3 assets-src/fx-hunt/mark_game_moments.py <scan.json> --out <moments.json>

WHICH MARKS: none is chosen by the eye. (1) The first mark of the ride that the rules list on every tick of its
whole life (first listed on the tick it was laid, last on its last tick: the foe outlived his mark and no later
dive laid it again), if there is one: the one mark whose fade can be seen. (2) Of the others (the foe died, or
was marked again, before the mark's end) the one listed longest whose foe stands inside the window on each of its
moments and who is not marked again on the tick after its last (he would wear the new mark's ring there); of
equals the first.
WHICH MOMENTS (the painter's own share of the fade is read from src/world/effects/hunt.ts, MARK.fadeLast, and typed
nowhere). Of (1): `laid` (INTO ticks after it was laid), `mid` (the middle of its life), `whole` (the last tick
before the fade), `half` (the fade's middle), `last` (its last tick), `gone` (the tick after: the rules list it no
more; the cell is cut about the foe's place of the tick before). Of (2): `laid`, `mid` (the middle of the ticks
it was listed), `last` (the last tick it was listed) and `gone` (the tick after). A moment on which the foe stands
less than EDGE lengths inside the window is left out of (1) and said; (2) is taken whole or not at all.
Each moment is the first step of the ride whose tick is the tick wanted (a step the rules hold still has the tick
of the one before).
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
INTO = 2      # PICK, ticks: how long after it was laid the first still is taken (the dive's own flash is still over it on its first tick)
EDGE = 2.0    # PICK, lengths: the foe stands this far inside the window on every moment (the cell is cut whole)


def fade_share():
    src = open(os.path.join(ROOT, 'src/world/effects/hunt.ts')).read()
    m = re.search(r'fadeLast:\s*([0-9.]+)\s*/\s*([0-9.]+)', src)
    if not m:
        raise SystemExit('mark moments: MARK.fadeLast is not a share a / b in src/world/effects/hunt.ts any more')
    return float(m.group(1)) / float(m.group(2))


def main():
    scan = json.load(open(sys.argv[1]))
    out = sys.argv[sys.argv.index('--out') + 1]
    share = fade_share()
    track = scan['track']
    first_step = {}
    seen = {}
    for line in scan['lines']:
        first_step.setdefault(line['tick'], line['step'])
        for s in line['shapes']:
            if s.get('what') == 'mark':
                seen.setdefault(s['id'], {'from': s['from'], 'until': s['until'], 'at': {}})['at'][line['tick']] = s['shape']
    def rows_of(ident, m, wanted, fade, n, need_all):
        rows, left_out = [], []
        last_tick = max(m['at'])
        for name, tick in wanted:
            step = first_step.get(tick)
            shape = m['at'][min(tick, last_tick)]
            k = track[step - 1] if step is not None else None
            if k is None or abs(shape['x'] - k[2]) > k[4] / 2 - EDGE or abs(shape['y'] - k[3]) > k[5] / 2 - EDGE:
                left_out.append(name)
                continue
            left = 0.0 if name == 'gone' else min(1.0, (m['until'] - tick + 1) / fade)
            rows.append({'form': 'base', 'kind': 'mark', 'id': ident, 'asked': f'jump-{n}-{name}', 'show': step, 'tick': tick, 'from': m['from'], 'until': m['until'], 'listed': len(m['at']), 'fade': fade, 'left': left,
                         'shape': {'x0': shape['x'], 'x1': shape['x'], 'y0': shape['y'], 'y1': shape['y'], 'r': shape['r']}, 'knight': [k[0], k[1]], 'view': {'x': k[2], 'y': k[3], 'w': k[4], 'h': k[5]}})
        return ([], left_out) if need_all and left_out else (rows, left_out)

    by_time = sorted(seen.items(), key=lambda kv: kv[1]['from'])
    whole = [(i, m) for i, m in by_time if all(t in m['at'] for t in range(m['from'], m['until'] + 1))]
    moments, said = [], []
    for ident, m in whole[:1]:
        life = m['until'] - m['from'] + 1
        fade = round(life * share)
        rows, left_out = rows_of(ident, m, [('laid', m['from'] + INTO), ('mid', m['from'] + life // 2), ('whole', m['until'] - fade), ('half', m['until'] - fade // 2 + 1), ('last', m['until']), ('gone', m['until'] + 1)], fade, 1, False)
        moments += rows
        said.append(f"the whole mark {ident}: {len(rows)} moments" + (f", left out (the foe at the window's edge): {', '.join(left_out)}" if left_out else ''))
    short = sorted([(i, m) for i, m in by_time if (i, m) not in whole and min(m['at']) == m['from']], key=lambda kv: -len(kv[1]['at']))
    for ident, m in short:
        life = m['until'] - m['from'] + 1
        last_tick = max(m['at'])
        end = m['at'][last_tick]
        # a foe marked again on the tick after wears the new mark's ring there: no `gone` to show
        if any(i != ident and last_tick + 1 in o['at'] and (o['at'][last_tick + 1]['x'] - end['x']) ** 2 + (o['at'][last_tick + 1]['y'] - end['y']) ** 2 <= end['r'] ** 2 for i, o in seen.items()):
            continue
        rows, _ = rows_of(ident, m, [('laid', m['from'] + INTO), ('mid', m['from'] + len(m['at']) // 2), ('last', last_tick), ('gone', last_tick + 1)], round(life * share), 2, True)
        if rows:
            moments += rows
            said.append(f"the short mark {ident}: listed {len(m['at'])} of its {life} ticks")
            break
    taken = len(said)
    book = {k: scan[k] for k in ('weapon', 'level', 'window', 'seed', 'steps', 'until', 'end', 'forms')}
    book.update({'kinds': ['mark'], 'body': 0, 'marks': len(seen), 'wholeMarks': len(whole), 'fadeShare': share, 'moments': moments})
    json.dump(book, open(out, 'w'))
    lives = sorted(len(m['at']) for m in seen.values())
    book['listedTicks'] = lives
    json.dump(book, open(out, 'w'))
    print(f"mark moments: {scan['level']} {scan['window']}: {len(seen)} marks in {scan['steps']} steps, {len(whole)} listed their whole life, the middle one listed {lives[len(lives) // 2] if lives else 0} ticks; " + '; '.join(said) + f"; steps {[r['show'] for r in moments]}")
    if taken == 0:
        raise SystemExit('mark moments: no mark of this ride stood inside the window on its moments')


if __name__ == '__main__':
    main()
