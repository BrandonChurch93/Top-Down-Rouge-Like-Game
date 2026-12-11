#!/usr/bin/env python3
"""The fifty-second sheet of land 1's walls: THE TWO GATES OF A RUNNER'S RING IN THE GAME'S OWN PICTURE, BARRED AND
UNBARRED, THE RUNNER AT THE GATE, IN THE FOUR WINDOWS (row O1225 of work/OWED.md, the part that waits on nothing; the
lead's fb13 and fb14 of Dec 10, 2026, 2:42 and 2:50 AM MT). A WORKING look under the guard. NOTHING OF THE GAME MOVES
BY THIS SHEET: no take, no piece, no line of a painter.

  node tests/world/floors/dev/ring-game-still.mjs --subject runner --gate --every 12 --at middle \
       --windows wide,ipad,phoneUpright,phoneSideways [--bare] --out out/work/floors/gate-now|gate-bare        (ride A)
  node ... --gate --every 12 --at top --inside 8.6 --windows phoneUpright [--bare] --out .../gateb-now|bare    (ride B)
  node ... --gate --follow --every 12 --at top --inside 8.0 --windows wide,ipad,phoneSideways [--bare] \
       --out .../gatec-now|bare                                                                                 (ride C)
  python3 assets-src/walls-la1/proof52.py <the faults' file> <the file of what is seen>

The stills are the GAME'S, as the forty-first sheet's (proof41.py): the build's own scene and painters on the floors'
dev page (tests/world/floors/dev/block.html; NOT the game's page: no interface is drawn), the page's own ride of the
real rules by inputs alone, no committed replay. The rules lock the ring, open a gate and end the fight; the scene
lists the wall's item with its gates; the game's own painter lays it (src/world/floors/ring-wall.ts). For the BARE
stills alone the page switches the wall's painter off. This script changes no pixel of a still but the doubled
panels' doubling (nearest pixel), the whole windows' reducing (said on the label) and the JPEG's own loss; where a
panel reaches past the window it is HATCHED there.

IT PROVES BEFORE IT WRITES, for each ride and window:
  - the two rides (with the wall, bare) are one at every still: the rules' ring and fight, the view, the shake (none
    at any still: asserted), one seed, one painter's file; the tree of every still holds the main named;
  - THE WALL IS READ BACK FROM THE DRAWN PICTURE: the px of a still that differ from the bare still of the same tick;
  - EACH GATE, BARRED OR UNBARRED, IS READ FROM THE PICTURE AND NOT FROM THE STATE: in the gate's box the columns
    about its middle that hold no px of the wall are counted (the clear way between what is DRAWN); a gate reads
    UNBARRED when they are OPEN_SHARE of the look's clear way (RING_GATE.widthL, read by name from look.ts) or more,
    BARRED when fewer. Wherever the gate's box lies whole in the window the reading is the rules' own word
    (asserted, still by still);
  - THE STILLS OF A PAIR DIFFER: the barred and the unbarred panel of a gate are not equal px for px, nor any two
    panels of a row (asserted);
  - THE RUNNER IS READ BACK FROM THE PICTURE where the view stands still (it moved less than VIEW_STILL of a px
    between the two stills): the px inside the circle of his body, as
    the rules hold it, that differ from a still of the same view in which his middle stood more than his body's
    radius away (asserted: more than BODY_SHARE of the circle);
  - how far the Runner's middle stood from the gate's point and inside the ring's line at the last tick before he
    was gone is the page's own reading of the rules' state (STATED, not read from the picture).
It writes proof/fifty-second-sheet.json."""
import json, os, re, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof41 as p41  # noqa: E402

MAIN = '817cc4b7e9933ebde92fd85ac76a8306f95982e7'
MODEL = p41.MODEL
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179'}
SHORT = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
# The rides: the folders of the stills with the wall and bare, the knight's place by the tool's word, the windows,
# a still of the same view in which the Runner rides elsewhere, and what the ride is, in words.
RIDES = {
    'A': ('out/work/floors/gate-now', 'out/work/floors/gate-bare', 'middle', ('wide', 'ipad', 'phoneUpright', 'phoneSideways'), 'gate+0', "the knight waits at the ring's middle"),
    'B': ('out/work/floors/gateb-now', 'out/work/floors/gateb-bare', 'top', ('phoneUpright',), 'gate+0', "the knight waits a little above the ring's middle"),
    'C': ('out/work/floors/gatec-now', 'out/work/floors/gatec-bare', 'top', ('wide', 'ipad', 'phoneSideways'), 'gate+216', "the knight waits above the ring's middle and, once a gate is open, rides at a place just inside it"),
}
# The script's own, none a number of the game.
BOX = (1.9, 1.9, 1.9, 1.9)          # L about a gate's point (left, up, right, down): the gate's box, its posts and leaning bars in it
OPEN_SHARE = 0.9                    # of the look's clear way: so many clear columns about the middle read UNBARRED
BODY_SHARE = 0.5                    # of the circle of the Runner's body
VIEW_STILL = 0.01                   # of a px: two stills are of one view when the view moved less between them (it eases to its place)
PANEL = (2.6, 2.3, 2.6, 1.3)        # the upper gate's panel, L about its point
PANEL_LOW = (2.6, 1.3, 2.6, 2.3)    # the lower gate's
CLOSE = (2.2, 1.9, 2.2, 0.9)        # the doubled panels
CLOSE_LOW = (2.2, 0.9, 2.2, 1.9)
EDGE = (3.2, 2.4, 3.2, 1.6)         # the panels at a window's edge
EDGE_LOW = (3.2, 1.6, 3.2, 2.4)
ZOOM = 2
WHOLE = {'wide': 2, 'ipad': 2, 'phoneUpright': 2, 'phoneSideways': 3}   # the whole window is shown reduced to one part in so many


class Ride(p41.Ride):
    """The stills of one ride in one window, by their name's last word (`rise+120`, `gate+0`, `gone+12`)."""
    def __init__(self, folder, where, win):
        self.facts = json.load(open(os.path.join(ROOT, folder, f'FACTS-runner-{where}.json')))
        self.rows = {f['file'].rsplit('-', 1)[1][:-4]: f for f in self.facts['stills'] if f['window'] == win and os.path.exists(os.path.join(ROOT, f['file']))}
        assert self.rows, (folder, win)
        self.pics = {}

    def P(self, key): return self.rows[key]['view']['pxPerL']


def look_number(group, name):
    """A look's own number, read by its name from look.ts (the first such name after `export const <group>`)."""
    s = open(os.path.join(ROOT, 'src/world/floors/look.ts'), encoding='utf8').read()
    s = s[s.index(f'export const {group} ='):]
    return float(re.search(rf'\b{name}:\s*([0-9.]+)', s).group(1))


def gate_at(ring, upper):
    return ring['x'], ring['y'] + (-1 if upper else 1) * ring['r']


def hatch(w, h):
    yy, xx = np.mgrid[0:h, 0:w]
    out = np.full((h, w, 3), 214, np.uint8)
    out[(xx + yy) % 14 < 2] = (150, 150, 150)
    return out


def cut(ride, key, x, y, reach, zoom=1):
    """A panel about a place, the still itself; hatched where it reaches past the window. Says the share of it inside."""
    p = ride.pic(key)
    P = ride.P(key)
    cx, cy = ride.px(key, x, y)
    x0, y0 = int(round(cx - reach[0] * P)), int(round(cy - reach[1] * P))
    w, h = int(round((reach[0] + reach[2]) * P)), int(round((reach[1] + reach[3]) * P))
    out = hatch(w, h)
    a0, b0, a1, b1 = max(0, x0), max(0, y0), min(p.shape[1], x0 + w), min(p.shape[0], y0 + h)
    inside = 0.0
    if a1 > a0 and b1 > b0:
        out[b0 - y0:b1 - y0, a0 - x0:a1 - x0] = p[b0:b1, a0:a1].astype(np.uint8)
        inside = (a1 - a0) * (b1 - b0) / (w * h)
    im = Image.fromarray(out)
    return (im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)), inside


def whole(ride, key, part):
    im = Image.fromarray(ride.pic(key).astype(np.uint8))
    return im.resize((im.width // part, im.height // part), Image.LANCZOS)


def read_gate(now, bare, key, upper, way_l):
    """One gate at one still, READ FROM THE DRAWN PICTURE: the wall's px in its box (what differs from the bare
    still), how much of the box the window holds, and the clear columns about its middle."""
    f = now.rows[key]
    ring, P = f['ring'], now.P(key)
    cx, cy = now.px(key, *gate_at(ring, upper))
    x0, y0, x1, y1 = cx - BOX[0] * P, cy - BOX[1] * P, cx + BOX[2] * P, cy + BOX[3] * P
    a0, b0, a1, b1 = max(0, int(round(x0))), max(0, int(round(y0))), min(f['width'], int(round(x1))), min(f['height'], int(round(y1)))
    rules = [g for g in ring['gates'] if (np.sin(g['dir']) < 0) == upper]
    assert len(rules) == 1, (key, 'the rules name no one gate there', ring['gates'])
    over = key.startswith('gone+')   # the fight is over: the wall breaks and fades, the rules hold no ring
    out = {'the_gates_point_px': [round(cx, 1), round(cy, 1)], 'px_per_L': round(P, 3), 'by_the_rules': 'NO RING (the fight is over)' if over else 'UNBARRED' if rules[0]['open'] else 'BARRED',
           'the_point_from_the_windows_upper_edge_px': round(cy, 1), 'the_point_from_the_windows_lower_edge_px': round(f['height'] - cy, 1)}
    rows = max(0, b1 - b0)
    out['rows_of_its_box_in_the_window'] = rows
    out['rows_of_its_box'] = int(round(y1) - round(y0))
    out['whole_in_the_window'] = bool(x0 >= 0 and y0 >= 0 and x1 <= f['width'] and y1 <= f['height'])
    if rows == 0 or a1 <= a0:
        out.update({'px_of_the_wall_in_its_box': 0, 'read_from_the_picture': 'NO PX OF THE WALL IN THE WINDOW'})
        return out
    m = np.abs(now.pic(key)[b0:b1, a0:a1] - bare.pic(key)[b0:b1, a0:a1]).max(axis=2) > 0
    out['px_of_the_wall_in_its_box'] = int(m.sum())
    cols = m.any(axis=0)
    c = int(round(cx)) - a0
    free = 0
    if 0 <= c < len(cols) and not cols[c]:
        l = r = c
        while l > 0 and not cols[l - 1]: l -= 1
        while r < len(cols) - 1 and not cols[r + 1]: r += 1
        free = r - l + 1
    out['clear_columns_about_its_middle_px'] = free
    out['clear_between_what_is_drawn_L'] = round(free / P, 3)
    out['the_looks_clear_way_px'] = round(way_l * P, 1)
    clear = free >= OPEN_SHARE * way_l * P
    # A gate the window cuts: bars across its middle in the rows the window holds are bars (BARRED stands); no bar in
    # those rows says nothing of the rows outside, so UNBARRED is NOT READ there.
    out['read_from_the_picture'] = ('UNBARRED' if clear else 'BARRED') if out['whole_in_the_window'] or not clear else 'NOT READ' if m.any() else 'NO PX OF THE WALL IN THE WINDOW'
    if over: out['read_from_the_picture'] = 'THE WALL AFTER THE END (it breaks and fades)' if m.any() else 'NO PX OF THE WALL IN THE WINDOW'
    elif out['whole_in_the_window']: assert m.any() and out['read_from_the_picture'] == out['by_the_rules'], (key, upper, out)
    return out


def same_view(f, g):
    a, b = f['view'], g['view']
    return all(a[q] == b[q] for q in ('w', 'h', 'zoom', 'pxPerL')) and max(abs(a['x'] - b['x']), abs(a['y'] - b['y'])) * a['pxPerL'] < VIEW_STILL


def read_runner(now, key, ref):
    """THE RUNNER READ BACK FROM THE PICTURE: the px inside the circle of his body, as the rules hold it, that differ
    from the still `ref` of the same view in which his middle stood more than his body's radius away."""
    f, g = now.rows[key], now.rows[ref]
    lord, was = f['fight']['lord'], g['fight']['lord']
    assert same_view(f, g), (key, ref, 'the view moved between the two stills')
    assert np.hypot(lord['x'] - was['x'], lord['y'] - was['y']) > lord['r'], (key, ref, 'the Runner stands where he stood')
    P = now.P(key)
    cx, cy = now.px(key, lord['x'], lord['y'])
    yy, xx = np.ogrid[0:f['height'], 0:f['width']]
    circle = (xx - cx) ** 2 + (yy - cy) ** 2 <= (lord['r'] * P) ** 2
    d = np.abs(now.pic(key) - now.pic(ref)).max(axis=2) > 0
    n, of = int((d & circle).sum()), int(circle.sum())
    assert of > 0 and n > BODY_SHARE * of, (key, 'the Runner is not in the picture where the rules hold him', n, of)
    return {'px_inside_the_circle_of_his_body_that_differ': n, 'of_px': of, 'against_the_still': ref}


def main():
    # The two files are laid as they are written, a line a point: a line's break inside a point is a space.
    fault, seen = (re.sub(r'\n(?!\(\d|A WORKING)', ' ', open(a, encoding='utf8').read().strip()) for a in sys.argv[1:3])
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    way_l = look_number('RING_GATE', 'widthL')
    numbers = {'made': 'python3 assets-src/walls-la1/proof52.py', 'tree': here, 'main': MAIN, 'the_looks_clear_way_L': way_l, 'rides': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rides, trees = {}, set()
    for name, (a, b, where, wins, ref, words) in RIDES.items():
        n = numbers['rides'][name] = {'what': words, 'windows': {}}
        for win in wins:
            now, bare = rides[name, win] = (Ride(a, where, win), Ride(b, where, win))
            assert now.facts['seed'] == bare.facts['seed'] and now.facts['painter'] == bare.facts['painter'], (name, win)
            assert sorted(now.rows) == sorted(bare.rows), (name, win, 'the two rides hold other stills')
            for t in (now.facts['tree'], bare.facts['tree']):
                assert p25.git('merge-base', '--is-ancestor', MAIN, t).returncode == 0, 'a still\'s tree does not hold the main named'
                trees.add(t)
            for key in now.rows:
                fa, fb = now.rows[key], bare.rows[key]
                for q in ('ring', 'fight', 'view'): assert fa[q] == fb[q], (name, win, key, q, 'the two rides are not one')
                assert fa['counts']['shake'] == fb['counts']['shake'] == {'x': 0, 'y': 0, 'roll': 0}, (name, win, key, 'a still is drawn under a shake')
                assert fa['painterOwn'] is True and fb['painterOwn'] is False
            opened = sorted((f for k, f in now.rows.items() if k.startswith('gate+')), key=lambda f: f['opened'])
            gone = sorted((f for k, f in now.rows.items() if k.startswith('gone+')), key=lambda f: f['gone'])
            last = opened[-1]
            upper = bool(np.sin(last['gate']['dir']) < 0)
            assert gone[0]['how'] == 'got away' and gone[0]['endAt'] == last['fight']['tick'] + 1, (name, win, 'the last still of the open gate is not the tick before the end')
            ring, lord = last['ring'], last['fight']['lord']
            gx, gy = gate_at(ring, upper)
            w = n['windows'][win] = {'level': last['level'], 'the_fight': last['fight']['stage'], 'the_ring_as_the_rules_held_it': {q: ring[q] for q in ('x', 'y', 'r')},
                                     'the_gate_that_unbarred_by_the_rules': 'upper' if upper else 'lower', 'a_gate_read_open_at_tick': last['openAt'], 'the_fight_ended_at_tick': gone[0]['endAt'],
                                     'how_it_ended_by_the_rules_own_list': 'got away', 'the_knight_at_the_opening': now.rows[ref]['fight']['rider'] if ref == 'gate+0' else None,
                                     'STATED_the_last_tick_before_the_runner_was_gone': {'still': f"gate+{last['opened']}", 'his_middle_from_the_gates_point_L': round(float(np.hypot(lord['x'] - gx, lord['y'] - gy)), 3),
                                                                                         'his_middle_inside_the_rings_line_L': round(ring['r'] - float(np.hypot(lord['x'] - ring['x'], lord['y'] - ring['y'])), 3), 'the_radius_of_his_body_L': lord['r']},
                                     'stills': {}}
            for key in sorted(now.rows, key=lambda k: (k.split('+')[0] != 'rise', k.split('+')[0], int(k.split('+')[1]))):
                f = now.rows[key]
                s = w['stills'][key] = {'tick': f['fight']['tick'], 'view': {q: round(f['view'][q], 3) for q in ('x', 'y', 'w', 'h')},
                                        'upper': read_gate(now, bare, key, True, way_l), 'lower': read_gate(now, bare, key, False, way_l)}
                if key.startswith('gate+') and key != ref and same_view(f, now.rows[ref]) and f['fight']['lord'] is not None:
                    was = now.rows[ref]['fight']['lord']
                    if np.hypot(f['fight']['lord']['x'] - was['x'], f['fight']['lord']['y'] - was['y']) > f['fight']['lord']['r']: s['the_runner'] = read_runner(now, key, ref)
            assert 'the_runner' in w['stills'][f"gate+{last['opened']}"], (name, win, 'the Runner is not read back at the last tick')
            # The gate that unbarred reads BARRED before and UNBARRED after wherever it stands whole in the window; the other reads BARRED throughout.
            side = 'upper' if upper else 'lower'
            before, after = w['stills']['rise+120'][side], w['stills'][f"gate+{last['opened']}"][side]
            if before['whole_in_the_window'] and after['whole_in_the_window']:
                assert (before['read_from_the_picture'], after['read_from_the_picture']) == ('BARRED', 'UNBARRED'), (name, win, before, after)
    # The stills' trees differ by the stills' own tool alone (it was committed between two rides).
    trees = sorted(trees)
    for t in trees:
        moved = p25.git('diff', '--name-only', trees[0], t).stdout.split()
        assert set(moved) <= {'tests/world/floors/dev/ring-game-still.mjs'}, (t, moved)
    numbers['the_stills_trees'] = trees
    os.makedirs('/tmp/g/p52', exist_ok=True)
    json.dump(numbers, open('/tmp/g/p52/numbers.json', 'w'), indent=1)

    def gate_word(q):
        if q['by_the_rules'].startswith('NO RING'): return f"{q['read_from_the_picture']}: {q['px_of_the_wall_in_its_box']:,} px of the wall in the gate's box; by the rules {q['by_the_rules']}"
        cutw = f"CUT BY THE WINDOW ({q['rows_of_its_box_in_the_window']} of its box's {q['rows_of_its_box']} rows are in it, its point {abs(q['the_point_from_the_windows_upper_edge_px']):.0f} px {'under' if q['the_point_from_the_windows_upper_edge_px'] >= 0 else 'ABOVE'} the upper edge and {abs(q['the_point_from_the_windows_lower_edge_px']):.0f} px {'over' if q['the_point_from_the_windows_lower_edge_px'] >= 0 else 'BELOW'} the lower)"
        if q['read_from_the_picture'] == 'NO PX OF THE WALL IN THE WINDOW': return f"NO PX OF IT IN THE WINDOW, {cutw}; {q['by_the_rules']} by the rules"
        if q['read_from_the_picture'] == 'NOT READ': return f"NOT READ, {cutw}: {q['px_of_the_wall_in_its_box']:,} px of the wall, no bar in the rows the window holds; {q['by_the_rules']} by the rules"
        base = f"{q['read_from_the_picture']} by the picture ({q['clear_columns_about_its_middle_px']} clear px about its middle, {q['clear_between_what_is_drawn_L']} L; the look's way {q['the_looks_clear_way_px']} px), {q['by_the_rules']} by the rules; {q['px_of_the_wall_in_its_box']:,} px of the wall"
        return base if q['whole_in_the_window'] else base + '; ' + cutw

    def label(name, win, key, side, more=''):
        s = numbers['rides'][name]['windows'][win]['stills'][key]
        word = {'rise': 'THE WALL STANDS', 'gate': 'a gate open', 'gone': 'THE RUNNER GONE'}[key.split('+')[0]]
        n = int(key.split('+')[1])
        ticks = f"{n} tick{'' if n == 1 else 's'}"
        when = f"{word}, {ticks} after the rise began" if key.startswith('rise') else f"{ticks} after the gate opened" if key.startswith('gate') else f"{word}, {ticks} after the fight's end"
        run = f" THE RUNNER, read from the picture: {s['the_runner']['px_inside_the_circle_of_his_body_that_differ']:,} of the {s['the_runner']['of_px']:,} px of his body's circle differ from the still {s['the_runner']['against_the_still']}." if 'the_runner' in s else ''
        return f"{more}{when} (tick {s['tick']}). {gate_word(s[side])}.{run}"

    def gate_blocks(name, win, side, keys, per):
        now, bare = rides[name, win]
        up = side == 'upper'
        f0 = now.rows[keys[0]]
        row = []
        for key in keys:
            x, y = gate_at(now.rows[key]['ring'], up)
            pic, _ = cut(now, key, x, y, PANEL if up else PANEL_LOW)
            row.append((label(name, win, key, side), pic, []))
        for i in range(len(row)):
            for j in range(i): assert not (row[i][1].size == row[j][1].size and np.array_equal(np.asarray(row[i][1]), np.asarray(row[j][1]))), (name, win, side, 'two panels are equal', keys[i], keys[j])
        out = [(f"{WINDOWS[win]}, ride {name}: THE {side.upper()} GATE, 100 percent", [row[i:i + per] for i in range(0, len(row), per)])]
        shut, opened = keys[0], [k for k in keys if k.startswith('gate+')][0]
        pair = []
        for key, word in ((shut, 'BARRED'), (opened, 'UNBARRED')):
            x, y = gate_at(now.rows[key]['ring'], up)
            pic, _ = cut(now, key, x, y, CLOSE if up else CLOSE_LOW, ZOOM)
            q = numbers['rides'][name]['windows'][win]['stills'][key][side]
            assert q['read_from_the_picture'] == word, (name, win, side, key, q)
            pair.append((f"{word}, read from the picture, {ZOOM}00 percent (nearest px)", pic, []))
        assert not np.array_equal(np.asarray(pair[0][1]), np.asarray(pair[1][1])), (name, win, side, 'the barred and the unbarred panel are equal')
        out.append((f"{WINDOWS[win]}, ride {name}: THE {side.upper()} GATE BARRED AND UNBARRED, {ZOOM}00 percent", [pair]))
        return out

    def edge_blocks(name, win, picks):
        """The panels at a window's edge: (key, side) by (key, side); hatched where the window ends."""
        now, _ = rides[name, win]
        row = []
        for key, side in picks:
            x, y = gate_at(now.rows[key]['ring'], side == 'upper')
            pic, inside = cut(now, key, x, y, EDGE if side == 'upper' else EDGE_LOW)
            row.append((label(name, win, key, side, f"THE {side.upper()} GATE: "), pic, []))
        return row

    f0 = rides['A', 'wide'][0].facts
    said = []
    for name, (_, _, _, wins, ref, words) in RIDES.items():
        for win in wins:
            w = numbers['rides'][name]['windows'][win]
            st = w['STATED_the_last_tick_before_the_runner_was_gone']
            mid = w['stills']['rise+120']
            said.append(f"RIDE {name}, {SHORT[win]}: the two rides are one at all {len(w['stills'])} stills, none under a shake; THE {w['the_gate_that_unbarred_by_the_rules'].upper()} GATE unbarred at tick {w['a_gate_read_open_at_tick']}, the Runner GOT AWAY at tick {w['the_fight_ended_at_tick']} (the rules). "
                        f"The wall standing: the upper gate {gate_word(mid['upper'])}; the lower gate {gate_word(mid['lower'])}. "
                        f"STATED: at the last tick before he was gone the Runner's middle stood {st['his_middle_inside_the_rings_line_L']} L INSIDE the ring's line, short of the gate's point (his body's radius {st['the_radius_of_his_body_L']} L).")
    a_up = numbers['rides']['A']['windows']['phoneUpright']['stills']
    shut_q, open_q = a_up['rise+120']['upper'], a_up['gate+0']['upper']
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "ROW O1225 of work/OWED.md, the part that waits on nothing: the two gates of a Runner's ring (LA1.6, the Fox Plunder-Rider) as THE GAME lays them, at true size, BARRED and UNBARRED, with the Runner at the gate, in the four windows. "
         "The plan: game-plan/ENEMIES-bosses.md l.540 (\"two gates on opposite sides, at the top and the bottom of the ring (LR277), drawn as barred gaps in the wall\"), l.542 (\"The gate farthest from the knight unbars, an edge marker points to it, and the Runner rides for it\"). "
         "A WORKING look under the guard (Partner, 1:08 PM MT, Dec 9, 2026): no painted look is called finished before Brandon has approved the look sample. NOTHING OF THE GAME MOVES BY THIS SHEET: no take was made, no piece and no line of a painter moved; one test was added (tests/world/floors/ring-wall.test.ts: the way between what is DRAWN of the two unbarred posts)."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. THE GATE'S THREE PICTURES (barred; the unbarred left and right post) ARE CUT BY SCRIPT (assets-src/walls-la1/ring.py through make.py) FROM THE KEPT WORKING TAKE original/ring_gate_t1.png (take 8 of the walls; generated, model {MODEL}; the take's bytes untouched); "
         f"the stakes from take 7, the blue banners from take 10 (the same model). The walls' takes: 14 made, 14 kept as working pictures, 0 approved. BY CODE: where each piece stands, the rise, the break and the fade (src/world/floors/ring-wall.ts). "
         "The grey band with its pale line, the floor, the knight, the Runner, the gems and the crates are the game's (not the floors' builder's); the only stand-in the page names at any still is the weapon's trace."),
        ('THE TREE AND THE RIDES', f"THE STILLS WERE MADE ON THE TREES {' and '.join(trees)} (branch agent/floors_builder-lent, pushed; MAIN {MAIN} IS IN BOTH, the landing of round B2; they differ by the stills' own tool alone, tests/world/floors/dev/ring-game-still.mjs, committed between two rides: asserted). This script ran on the tree {here}. "
         f"THE WALL AND ITS GATES ARE LAID BY THE GAME; the page lays nothing (in the BARE rides alone it switches the wall's painter off). NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {f0['seed']}, the cap row `computer`, the knight kept alive by the rules' own test switch. "
         f"THE PAGE IS THE FLOORS' DEV PAGE, NOT THE GAME'S: no interface is drawn (no health bar, no escape bar, no edge marker), so what the interface lays over a gate is NOT ON THIS SHEET. Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()). The browser {f0['browser']}, drawing by {f0['drawing']}. "
         "Ride A: the knight waits at the ring's middle, in the four windows (the upper gate unbars). Ride B: he waits a little above the middle, the upright phone (the lower gate unbars). Ride C: he waits above the middle and rides at the open gate once it opens, the wide window, the iPad and the sideways phone (the lower gate unbars)."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         f"The wall's px are the px of a still that differ from the bare still of the same tick. A GATE READS UNBARRED when the columns about its middle that hold no px of the wall are {OPEN_SHARE} of the look's clear way or more (RING_GATE.widthL = {way_l} L, src/world/floors/look.ts, read by name), BARRED when fewer; wherever a gate's box stands whole in the window the reading is the rules' own word, still by still (asserted). "
         f"THE STILLS OF EACH PAIR DIFFER: the barred and the unbarred panel of a gate are not equal px for px, nor any two panels of a row (asserted). "
         f"THE CLEAR WAY BETWEEN WHAT IS DRAWN, the upright phone's upper gate: barred {shut_q['clear_columns_about_its_middle_px']} px; unbarred {open_q['clear_columns_about_its_middle_px']} px = {open_q['clear_between_what_is_drawn_L']} L, where the look's way is {open_q['the_looks_clear_way_px']} px = {way_l} L: THE POSTS' HINGES REACH INTO THE WAY. "
         + '\n' + '\n'.join(said)),
        ('THE MARGINS', "No tick is drawn in a margin. Every panel is cut about a gate's point (the ring's middle, up or down by its radius, as the rules hold it) and is the still itself at 100 percent, not scaled, but the doubled panels (nearest px) and the whole windows (reduced, said on each). "
         "WHERE A PANEL IS HATCHED GREY THE WINDOW ENDS THERE: the hatched part is outside the picture a player gets. After a fight's end the camera moves (the game's own)."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. A working look under the guard."
    short = lambda what: [('A FRESH EYE WOULD FAULT, THE FIRST OF IT (the whole list on page 1)', fault.split('\n(2)')[0].strip()),
                          ('THIS PAGE', what + f" The legend and the proof stand on page 1. The gate's pictures are cut by script from the kept working take original/ring_gate_t1.png (model {MODEL}; of the walls' takes 14 made, 14 kept working, 0 approved); no take was made for this sheet. "
                           f"The stills' trees {' and '.join(t[:8] for t in trees)} (main {MAIN[:8]} is in both). The wall is laid by the game on the floors' dev page: no interface is drawn. Every panel is the still at 100 percent but where its label says otherwise; hatched grey: outside the window.")]

    pages = []
    # 1. The upright phone, the upper gate (ride A).
    upper = gate_blocks('A', 'phoneUpright', 'upper', ('rise+120', 'gate+0', 'gate+132', 'gate+144', 'gate+148', 'gone+1', 'gone+12', 'gone+30'), 4)
    pages.append((f"{WINDOWS['phoneUpright']}: the upper gate.", True, upper[:1]))
    # 2. The upright phone, the lower gate (ride B).
    # (The still gate+216 is left out: this script found its panel equal px for px to the still gate+0's, the Runner not yet in it.)
    pages.append((f"{WINDOWS['phoneUpright']}: the upper gate doubled (ride A), and the lower gate (ride B: the knight a little above the ring's middle, so that the lower gate is the farthest).", False,
                  upper[1:] + gate_blocks('B', 'phoneUpright', 'lower', ('rise+120', 'gate+0', 'gate+237', 'gate+241', 'gone+1', 'gone+12', 'gone+30'), 4)))
    # 3. What each window holds of the two gates, the knight in the ring's middle (ride A).
    blks = []
    key = 'gate+148'
    row = []
    for win in ('wide', 'phoneSideways', 'ipad', 'phoneUpright'):
        now, _ = rides['A', win]
        s = numbers['rides']['A']['windows'][win]['stills'][key]
        row.append((f"{WINDOWS[win]}, THE WHOLE WINDOW REDUCED to one part in {WHOLE[win]}, the last tick before the Runner was gone (tick {s['tick']}). The upper gate: {gate_word(s['upper'])}. The lower gate: {gate_word(s['lower'])}.", whole(now, key, WHOLE[win]), []))
    blks.append(("RIDE A, THE KNIGHT AT THE RING'S MIDDLE: WHAT A WINDOW HOLDS OF THE TWO GATES, the whole window REDUCED", [row[:2], row[2:]]))
    pages.append(("What each window holds of the two gates with the knight at the ring's middle: the whole windows, reduced.", False, blks))
    # 4. The windows' edges at 100 percent (ride A), and the iPad's whole window.
    blks = []
    for win in ('wide', 'ipad', 'phoneSideways'):
        blks.append((f"{WINDOWS[win]}, ride A: THE TWO GATES AT THE WINDOW'S EDGES, 100 percent", [edge_blocks('A', win, (('rise+120', 'upper'), ('gate+148', 'upper'), ('rise+120', 'lower')))]))
    pages.append(("The wide window, the iPad and the sideways phone with the knight at the ring's middle: the two gates at the window's edges.", False, blks))
    # 5. Ride C: the knight rides at the open gate; the lower gate unbarred with the Runner at it.
    blks = []
    for win, keys in (('wide', ('gate+150', 'gate+252', 'gate+265', 'gone+1', 'gone+12')), ('ipad', ('gate+150', 'gate+216', 'gate+241', 'gone+1', 'gone+12')), ('phoneSideways', ('gate+150', 'gate+216', 'gate+241', 'gone+1', 'gone+12'))):
        now, _ = rides['C', win]
        row = []
        for key in keys:
            x, y = gate_at(now.rows[key]['ring'], False)
            pic, _ = cut(now, key, x, y, PANEL_LOW)
            row.append((label('C', win, key, 'lower'), pic, []))
        for i in range(len(row)):
            for j in range(i): assert not np.array_equal(np.asarray(row[i][1]), np.asarray(row[j][1])), ('C', win, 'two panels are equal')
        blks.append((f"{WINDOWS[win]}, ride C: THE LOWER GATE UNBARRED, the knight riding at it, 100 percent", [row]))
    now, _ = rides['C', 'wide']
    x, y = gate_at(now.rows['gate+150']['ring'], False)
    blks.append((f"{WINDOWS['wide']}, ride C: THE LOWER GATE UNBARRED, {ZOOM}00 percent (nearest px)", [[(label('C', 'wide', 'gate+150', 'lower'), cut(now, 'gate+150', x, y, CLOSE_LOW, ZOOM)[0], [])]]))
    pages.append(("The wide window, the iPad and the sideways phone, ride C: the knight rides at the gate that unbarred, so that the window holds it.", False, blks))

    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for _, _, blks in pages:
        wide = max(sum(pic.width for _, pic, _ in r) + 14 * (len(r) - 1) for _, rows in blks for r in rows)
        for heading, _ in blks: assert probe.textlength(heading, font=p25.font(23, True)) <= wide, ('a heading is cut', heading, wide)
    for old in os.listdir(p35.OUT):
        if 'fifty-second sheet' in old: os.remove(os.path.join(p35.OUT, old))
    for i, (what, first, blks) in enumerate(pages):
        title = f"Dusk Knight - Working - The two gates of a Runner's ring in the game's own picture, barred and unbarred, main {MAIN[:8]} - fifty-second sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if first else short(what), blks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'fifty-second-sheet.json'), 'w'), indent=1)
    for s in said: print(s)


if __name__ == '__main__':
    main()
