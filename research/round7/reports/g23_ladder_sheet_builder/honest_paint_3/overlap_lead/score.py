#!/usr/bin/env python3
"""The overlap reading, scoring.

  python3 score.py                       reads /home/user/workspace/overlap_seats/seat_1 .. seat_9/answers.txt
  python3 score.py <folder with seat_1 .. seat_9>
  python3 score.py --self-test           made-up answers with known tallies, and a must-fail

Reads key.csv, pages.csv and seats.csv beside this file. Prints, by way: ATTACKS right, DANGER right, RIDE right (the
shortest direction, or any direction within 15% of the shortest: key.csv right_ride_answers), then the EASIEST and
HARDEST votes mapped back from letters to ways. Answer lines read:
  <number> ATTACKS: <count>      <number> DANGER: yes|no|unsure      <number> RIDE: <one of eight directions>
  EASIEST: A|B|C                 HARDEST: A|B|C
"""
import csv, re, sys, os, collections, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: list(csv.DictReader(open(os.path.join(HERE, n), encoding='utf-8-sig')))
KEY = {r['scene']: r for r in rd('key.csv')}
PAGE = {int(r['page']): (r['scene'], int(r['way'])) for r in rd('pages.csv')}
SEAT = {int(r['seat']): r for r in rd('seats.csv')}
DIRS = ['up', 'up-right', 'right', 'down-right', 'down', 'down-left', 'left', 'up-left']
WORDS = {w: i for i, w in enumerate('zero one two three four five six seven eight nine ten'.split())}


def direction(s):
    s = re.sub(r'[\s_/]+', '-', s.strip().lower().strip('*`.,;:!')).replace('upper', 'up').replace('lower', 'down')
    s = re.sub(r'-+', '-', s)
    for d in sorted(DIRS, key=len, reverse=True):
        if s.startswith(d) or s.startswith('-'.join(reversed(d.split('-')))): return d
    return None


def read(path):
    a = dict(attacks={}, danger={}, ride={}, easiest=None, hardest=None, bad=[], how=[])
    if not os.path.exists(path): a['bad'].append('no answers.txt'); return a
    for line in open(path, encoding='utf-8-sig'):
        s = line.strip().replace('*', '').replace('`', '')
        m = re.match(r'^(\d+)\s*[:.)\-]?\s*(ATTACKS|DANGER|RIDE)\s*[:=\-]?\s*(.+)$', s, re.I)
        if m:
            n, f, v = int(m.group(1)), m.group(2).upper(), m.group(3).strip()
            if f == 'ATTACKS':
                t = re.match(r'(\d+|[a-z]+)', v.lower()); val = None if not t else int(t.group(1)) if t.group(1).isdigit() else WORDS.get(t.group(1))
            elif f == 'DANGER':
                t = re.match(r'(yes|no|unsure)\b', v.lower()); val = t.group(1) if t else None
            else: val = direction(v)
            tgt = a[f.lower()]
            if val is None: a['bad'].append('not read: ' + s[:70])
            elif n in tgt: a['bad'].append(f'{n} {f} answered twice (first kept)')
            else: tgt[n] = val
            continue
        m = re.match(r'^(EASIEST|HARDEST)\s*[:=\-]?\s*([ABC])\b', s, re.I)
        if m:
            k = m.group(1).lower()
            if a[k] is None: a[k] = m.group(2).upper()
            else: a['bad'].append(f'{k} answered twice (first kept)')
        elif re.match(r'^(HOW|WHY)\b', s, re.I): a['how'].append(s[:260])
    return a


def score(root, out=print):
    res = {w: collections.Counter() for w in (1, 2, 3)}; by = collections.defaultdict(collections.Counter); votes = {'easiest': collections.Counter(), 'hardest': collections.Counter()}
    rows = []; seats_read = 0
    for k in sorted(SEAT):
        a = read(os.path.join(root, f'seat_{k}', 'answers.txt')); pages = [int(p) for p in SEAT[k]['pages'].split()]
        extra = sorted((set(a['attacks']) | set(a['danger']) | set(a['ride'])) - set(pages))
        if extra: a['bad'].append(f'answered pictures not on this seat\'s list: {extra}')
        out(f"seat {k}: pictures {pages}; read ATTACKS {len(a['attacks'])}, DANGER {len(a['danger'])}, RIDE {len(a['ride'])}, EASIEST {a['easiest']}, HARDEST {a['hardest']}" + ''.join('\n   ! ' + b for b in a['bad']))
        if a['attacks'] or a['danger'] or a['ride']: seats_read += 1
        for p in pages:
            sc, way = PAGE[p]; key = KEY[sc]; ok = key['right_ride_answers'].split()
            got = (a['attacks'].get(p), a['danger'].get(p), a['ride'].get(p))
            near = got[2] is not None and min((DIRS.index(got[2]) - DIRS.index(o)) % 8 for o in ok) in (1, 7) and got[2] not in ok
            r = dict(n=1, attacks=got[0] == int(key['marks']), danger=got[1] == key['danger_right_answer'], ride=got[2] in ok, ride_one_step_off=near,
                     missing=sum(g is None for g in got), unsure=got[1] == 'unsure')
            for f, v in r.items(): res[way][f] += int(v); by[(sc, way)][f] += int(v)
            rows.append((k, p, sc, way, got, r))
        for f in ('easiest', 'hardest'):
            if a[f]: votes[f][int(SEAT[k][a[f]])] += 1
        for h in a['how']: rows.append((k, None, None, None, h, None))
    out(f'\nseats with answers: {seats_read} of {len(SEAT)}')
    out('\nBY WAY (1 = wash stacks; 2 = one wash, all rims; 3 = one wash, inner rims pale only)')
    for w in (1, 2, 3):
        c = res[w]; out(f"  way {w}: ATTACKS right {c['attacks']}/{c['n']}   DANGER right {c['danger']}/{c['n']} (unsure {c['unsure']})   RIDE right {c['ride']}/{c['n']} (one step off {c['ride_one_step_off']})   lines missing {c['missing']}")
    out('\nBY SCENE AND WAY')
    for sc in sorted(KEY):
        k = KEY[sc]; out(f"  {sc} {k['floor']}: {k['marks']} attacks; danger {k['danger_right_answer']}; ride {k['right_ride_answers']} ({k['shortest_L']} L)")
        for w in (1, 2, 3):
            c = by[(sc, w)]; got = [(r[0], r[4]) for r in rows if r[2] == sc and r[3] == w]
            out(f"     way {w}: ATTACKS {c['attacks']}/{c['n']}  DANGER {c['danger']}/{c['n']}  RIDE {c['ride']}/{c['n']}   " + '  '.join(f'seat {s}: {g[0]}, {g[1]}, {g[2]}' for s, g in got))
    out('\nVOTES (letters mapped back to ways)')
    for f in ('easiest', 'hardest'): out(f"  {f.upper():8} way 1: {votes[f][1]}   way 2: {votes[f][2]}   way 3: {votes[f][3]}   (of {sum(votes[f].values())} votes)")
    out('\nHOW AND WHY LINES')
    for r in rows:
        if r[1] is None: out(f'  seat {r[0]}: {r[4]}')
    return res, votes


def self_test():
    """Made-up answers with known tallies: all right; all wrong; one seat right; letters to ways; a must-fail."""
    def write(root, fn, votes=('A', 'C')):
        for k in SEAT:
            d = os.path.join(root, f'seat_{k}'); os.makedirs(d, exist_ok=True); L = []
            for p in SEAT[k]['pages'].split():
                sc, way = PAGE[int(p)]; att, dng, ride = fn(k, KEY[sc])
                L += [f'{p} ATTACKS: {att}', f'{p} DANGER: {dng}', f'{p} RIDE: {ride}', 'HOW: made up']
            L += [f'EASIEST: {votes[0]}', f'HARDEST: {votes[1]}', 'WHY: made up']
            open(os.path.join(d, 'answers.txt'), 'w').write('\n'.join(L) + '\n')
    quiet = lambda *a: None
    opposite = lambda d: DIRS[(DIRS.index(d) + 4) % 8]
    with tempfile.TemporaryDirectory() as t:
        write(t, lambda k, key: (key['marks'], key['danger_right_answer'], key['right_ride_answers'].split()[-1]))
        res, votes = score(t, quiet)
        assert all(res[w]['n'] == 12 and res[w]['attacks'] == 12 and res[w]['danger'] == 12 and res[w]['ride'] == 12 for w in (1, 2, 3)), res
        assert votes['easiest'] == {1: 3, 2: 3, 3: 3} and votes['hardest'] == {3: 3, 1: 3, 2: 3}, votes       # A and C mean a different way in each seat group
    with tempfile.TemporaryDirectory() as t:
        write(t, lambda k, key: (int(key['marks']) + 1, 'unsure', opposite(key['shortest'])))
        res, _ = score(t, quiet); assert all(res[w]['attacks'] == 0 and res[w]['danger'] == 0 and res[w]['ride'] == 0 and res[w]['unsure'] == 12 for w in (1, 2, 3)), res
    with tempfile.TemporaryDirectory() as t:      # only seat 1 right: its four pictures are ways 2, 1, 3, 3 (seats.csv), so way 1 = 1, way 2 = 1, way 3 = 2
        write(t, lambda k, key: (key['marks'], key['danger_right_answer'], key['shortest']) if k == 1 else (0, 'unsure', opposite(key['shortest'])))
        res, _ = score(t, quiet); want = collections.Counter(int(w) for w in SEAT[1]['ways'].split())
        assert all(res[w]['attacks'] == want[w] and res[w]['danger'] == want[w] and res[w]['ride'] == want[w] for w in (1, 2, 3)), (res, want)
    with tempfile.TemporaryDirectory() as t:      # letters: every seat of group 1 (A = way 1) says EASIEST B, HARDEST A; the reading must follow seats.csv
        write(t, lambda k, key: (key['marks'], 'yes', 'up'), votes=('B', 'A'))
        _, votes = score(t, quiet)
        want_e = collections.Counter(int(SEAT[k]['B']) for k in SEAT); want_h = collections.Counter(int(SEAT[k]['A']) for k in SEAT)
        assert votes['easiest'] == want_e and votes['hardest'] == want_h
    with tempfile.TemporaryDirectory() as t:      # odd forms a reader may write must still be read
        write(t, lambda k, key: ({3: 'three', 4: 'four', 5: 'five'}[int(key['marks'])], key['danger_right_answer'].upper() + '.', key['shortest'].replace('-', ' ').title()))
        res, _ = score(t, quiet); assert all(res[w]['attacks'] == 12 and res[w]['danger'] == 12 and res[w]['ride'] == 12 for w in (1, 2, 3)), res
    # must-fail: a scorer that took the first rim met for the way out would mark these wrong answers right; this one must not
    with tempfile.TemporaryDirectory() as t:
        write(t, lambda k, key: (key['marks'], key['danger_right_answer'], key['first_rim_direction']))
        res, _ = score(t, quiet); wrong = sum(12 - res[w]['ride'] for w in (1, 2, 3))
        expect = sum(1 for k in SEAT for p in SEAT[k]['pages'].split() if KEY[PAGE[int(p)][0]]['first_rim_direction'] not in KEY[PAGE[int(p)][0]]['right_ride_answers'].split())
        assert wrong == expect and wrong > 0, (wrong, expect)
    print(f'self-test: 6 made-up sets, all tallies as known (all right 12/12 per way; all wrong 0; seat 1 only; letters to ways; odd spellings; first-rim answers marked wrong on {wrong} of 36 readings)')


if __name__ == '__main__':
    if '--self-test' in sys.argv: self_test()
    else: score(sys.argv[1] if len(sys.argv) > 1 else '/home/user/workspace/overlap_seats')
