#!/usr/bin/env python3
"""The overlap reading at half size (reading 2), scoring.

  python3 score.py                       reads /home/user/workspace/overlap_seats_2/seat_1 .. seat_12/answers.txt
  python3 score.py <folder with seat_1 .. seat_12>
  python3 score.py --self-test           made-up answers with known tallies, and a must-fail (writes only in a temp folder)

Reads key.csv, pages.csv and seats.csv beside this file. Writes nothing. Prints, by way and by scene and way:
  DANGER right; RIDE right (the shortest direction, or any within 15% of it: key.csv right_ride_answers);
  UNDER right (the whole set of letters right) and, apart, letters missed and letters wrongly named;
  FIRST right; then the votes of each last page mapped back from letters to ways; then the HOW and WHY lines.
The letters differ from page to page (pages.csv: under_letters, first_letter).
"""
import csv, re, sys, os, collections, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: list(csv.DictReader(open(os.path.join(HERE, n), encoding='utf-8-sig')))
KEY = {r['scene']: r for r in rd('key.csv')}
PAGE = {int(r['page']): r for r in rd('pages.csv')}
SEAT = {int(r['seat']): r for r in rd('seats.csv')}
DIRS = ['up', 'up-right', 'right', 'down-right', 'down', 'down-left', 'left', 'up-left']
WAYS = (1, 2, 3, 4)
WAYNAME = '1 = washes stack, all rims; 2 = one wash, all rims; 3 = one wash, inner dark rims left out, pale line 3 px; 4 = as 3, pale line 6 px'
keyset = lambda p: frozenset() if PAGE[p]['under_letters'] == 'none' else frozenset(PAGE[p]['under_letters'])


def direction(s):
    s = re.sub(r'[\s_/]+', '-', s.strip().lower().strip('*`.,;:!')).replace('upper', 'up').replace('lower', 'down')
    s = re.sub(r'-+', '-', s)
    for d in sorted(DIRS, key=len, reverse=True):
        if s.startswith(d) or s.startswith('-'.join(reversed(d.split('-')))): return d
    return None


def letters(v):
    """'B, C and D' / 'BCD' / 'B C D' -> {B, C, D}; 'none' -> empty set; nothing readable -> None. Capital letters only."""
    v = v.split('(')[0].strip().strip('.,;:!')
    if re.match(r'(none|no one|nobody|nothing|no attack|no letters?)\b', v.lower()) or v in ('-', '0'): return frozenset()
    got = set()
    for t in re.findall(r'[A-Za-z]+', v):
        if re.fullmatch(r'[A-E]+', t): got |= set(t)
    return frozenset(got) if got else None


def read(path):
    a = dict(danger={}, ride={}, under={}, first={}, easiest=[], hardest=[], bad=[], how=[])
    if not os.path.exists(path): a['bad'].append('no answers.txt'); return a
    for line in open(path, encoding='utf-8-sig'):
        s = line.strip().replace('*', '').replace('`', '')
        m = re.match(r'^(\d+)\s*[:.)\-]?\s*(DANGER|RIDE|UNDER|FIRST)\s*[:=\-]?\s*(.*)$', s, re.I)
        if m:
            n, f, v = int(m.group(1)), m.group(2).upper(), m.group(3).strip()
            if f == 'DANGER':
                t = re.match(r'(yes|no|unsure)\b', v.lower()); val = t.group(1) if t else None
            elif f == 'RIDE': val = direction(v)
            elif f == 'UNDER': val = letters(v)
            else:
                t = re.match(r'(?:attack\s+|letter\s+)?([A-E])\b', v); val = t.group(1) if t else None
            tgt = a[f.lower()]
            if val is None: a['bad'].append('not read: ' + s[:70])
            elif n in tgt: a['bad'].append(f'{n} {f} answered twice (first kept)')
            else: tgt[n] = val
            continue
        m = re.match(r'^(?:\d+\s*[:.)\-]?\s*)?(EASIEST|HARDEST)\s*[:=\-]?\s*([ABCD])\b', s, re.I)
        if m: a[m.group(1).lower()].append(m.group(2).upper()); continue
        if re.match(r'^(?:\d+\s*[:.)\-]?\s*)?(HOW|WHY)\b', s, re.I): a['how'].append(s[:400])
    return a


def score(root, out=print):
    res = {w: collections.Counter() for w in WAYS}; by = collections.defaultdict(collections.Counter)
    votes = {f: {n: collections.Counter() for n in (1, 2)} for f in ('easiest', 'hardest')}; rows = []; hows = []; seats_read = 0
    for k in sorted(SEAT):
        a = read(os.path.join(root, f'seat_{k}', 'answers.txt')); pages = [int(p) for p in SEAT[k]['pages'].split()]
        extra = sorted((set(a['danger']) | set(a['ride']) | set(a['under']) | set(a['first'])) - set(pages))
        if extra: a['bad'].append(f"answered pictures not on this seat's list: {extra}")
        for f in ('easiest', 'hardest'):
            if len(a[f]) != 2: a['bad'].append(f'{f.upper()} given {len(a[f])} times, 2 wanted (read in order)')
        out(f"seat {k}: pictures {pages}; read DANGER {len(a['danger'])}, RIDE {len(a['ride'])}, UNDER {len(a['under'])}, FIRST {len(a['first'])}, EASIEST {a['easiest']}, HARDEST {a['hardest']}" + ''.join('\n   ! ' + b for b in a['bad']))
        if a['danger'] or a['ride'] or a['under'] or a['first']: seats_read += 1
        for p in pages:
            pg = PAGE[p]; sc, way = pg['scene'], int(pg['way']); key = KEY[sc]; ok = key['right_ride_answers'].split(); ks = keyset(p)
            got = (a['danger'].get(p), a['ride'].get(p), a['under'].get(p), a['first'].get(p))
            near = got[1] is not None and got[1] not in ok and min((DIRS.index(got[1]) - DIRS.index(o)) % 8 for o in ok) in (1, 7)
            r = dict(n=1, danger=got[0] == key['danger_right_answer'], unsure=got[0] == 'unsure', ride=got[1] in ok, ride_one_step_off=near,
                     under=got[2] is not None and got[2] == ks, under_missed=0 if got[2] is None else len(ks - got[2]), under_wrongly_named=0 if got[2] is None else len(got[2] - ks),
                     under_key_letters=len(ks), first=got[3] == pg['first_letter'], missing=sum(g is None for g in got))
            for f, v in r.items(): res[way][f] += int(v); by[(sc, way)][f] += int(v)
            show = f"{got[0]}, {got[1]}, UNDER {('none' if not got[2] else ''.join(sorted(got[2]))) if got[2] is not None else None} (key {pg['under_letters']}), FIRST {got[3]} (key {pg['first_letter']})"
            rows.append((k, p, sc, way, show))
        for f in ('easiest', 'hardest'):
            for n, letter in enumerate(a[f][:2], 1): votes[f][n][int(SEAT[k][f'last_{n}_ABCD'].split()['ABCD'.index(letter)])] += 1
        for h in a['how']: hows.append((k, h))
    out(f'\nseats with answers: {seats_read} of {len(SEAT)}')
    out(f'\nBY WAY ({WAYNAME})')
    for w in WAYS:
        c = res[w]; out(f"  way {w}: DANGER right {c['danger']}/{c['n']} (unsure {c['unsure']})   RIDE right {c['ride']}/{c['n']} (one step off {c['ride_one_step_off']})   UNDER right {c['under']}/{c['n']} (letters missed {c['under_missed']} of {c['under_key_letters']}, wrongly named {c['under_wrongly_named']})   FIRST right {c['first']}/{c['n']}   lines missing {c['missing']}")
    out('\nBY SCENE AND WAY')
    for sc in sorted(KEY):
        k = KEY[sc]; out(f"  {sc} {k['floor']}: danger {k['danger_right_answer']}; ride {k['right_ride_answers']} ({k['shortest_L']} L); under {k['under_names']}; first {k['first_name']}; close inner edge: {k['close_inner_edge']}")
        for w in WAYS:
            c = by[(sc, w)]
            out(f"     way {w}: DANGER {c['danger']}/{c['n']}  RIDE {c['ride']}/{c['n']}  UNDER {c['under']}/{c['n']} (missed {c['under_missed']}, wrongly named {c['under_wrongly_named']})  FIRST {c['first']}/{c['n']}")
            for r in rows:
                if r[2] == sc and r[3] == w: out(f'         seat {r[0]}, picture {r[1]}: {r[4]}')
    out('\nVOTES (letters mapped back to ways)')
    for f in ('easiest', 'hardest'):
        for n, name in ((1, 'last page 1 (S1)'), (2, 'last page 2 (S3)')):
            out(f"  {f.upper():8} {name}: " + '   '.join(f'way {w}: {votes[f][n][w]}' for w in WAYS) + f'   (of {sum(votes[f][n].values())} votes)')
        out(f"  {f.upper():8} both pages:       " + '   '.join(f'way {w}: {votes[f][1][w] + votes[f][2][w]}' for w in WAYS) + f'   (of {sum(votes[f][1].values()) + sum(votes[f][2].values())} votes)')
    out('\nHOW AND WHY LINES')
    for k, h in hows: out(f'  seat {k}: {h}')
    return res, votes


def self_test():
    quiet = lambda *a: None; opposite = lambda d: DIRS[(DIRS.index(d) + 4) % 8]
    readings = [(k, int(p)) for k in SEAT for p in SEAT[k]['pages'].split()]; assert len(readings) == 48
    per_way = lambda fn: {w: sum(fn(k, p) for k, p in readings if int(PAGE[p]['way']) == w) for w in WAYS}
    under_s = lambda p: PAGE[p]['under_letters']
    right = lambda k, p: (KEY[PAGE[p]['scene']]['danger_right_answer'], KEY[PAGE[p]['scene']]['right_ride_answers'].split()[-1], under_s(p), PAGE[p]['first_letter'])

    def write(root, fn, votes=(('A', 'C'), ('A', 'C')), form=None):
        for k in SEAT:
            d = os.path.join(root, f'seat_{k}'); os.makedirs(d, exist_ok=True); L = []
            for p in map(int, SEAT[k]['pages'].split()):
                dng, ride, und, fst = fn(k, p)
                L += (form or (lambda p, a, b, c, d_: [f'{p} DANGER: {a}', f'{p} RIDE: {b}', f'{p} UNDER: {c}', f'{p} FIRST: {d_}', f'{p} HOW: made up']))(p, dng, ride, und, fst)
            for e, h in votes: L += [f'EASIEST: {e}', f'HARDEST: {h}', 'WHY: made up']
            open(os.path.join(d, 'answers.txt'), 'w').write('\n'.join(L) + '\n')
    allw = lambda res, f, n: all(res[w][f] == n for w in WAYS)
    with tempfile.TemporaryDirectory() as t:      # 1. every answer right
        write(t, right); res, votes = score(t, quiet)
        assert all(allw(res, f, 12) for f in ('n', 'danger', 'ride', 'under', 'first')) and allw(res, 'under_missed', 0) and allw(res, 'under_wrongly_named', 0) and allw(res, 'missing', 0), res
        assert all(votes[f][n] == {1: 3, 2: 3, 3: 3, 4: 3} for f in votes for n in (1, 2)), votes       # A and C mean a different way in each rotation
    with tempfile.TemporaryDirectory() as t:      # 2. every answer wrong
        other = lambda p: next(L for L in 'ABCDE' if L != PAGE[p]['first_letter'])
        write(t, lambda k, p: ('unsure', opposite(KEY[PAGE[p]['scene']]['shortest']), 'A' if under_s(p) == 'none' else 'none', other(p))); res, _ = score(t, quiet)
        assert all(allw(res, f, 0) for f in ('danger', 'ride', 'under', 'first')) and allw(res, 'unsure', 12), res
        assert {w: res[w]['under_missed'] for w in WAYS} == per_way(lambda k, p: len(keyset(p))) and {w: res[w]['under_wrongly_named'] for w in WAYS} == per_way(lambda k, p: under_s(p) == 'none')
    with tempfile.TemporaryDirectory() as t:      # 3. seat 1 only right: one reading per way
        other = lambda p: next(L for L in 'ABCDE' if L != PAGE[p]['first_letter'])
        write(t, lambda k, p: right(k, p) if k == 1 else ('unsure', opposite(KEY[PAGE[p]['scene']]['shortest']), 'A' if under_s(p) == 'none' else 'none', other(p))); res, _ = score(t, quiet)
        assert all(allw(res, f, 1) for f in ('danger', 'ride', 'under', 'first')), res
    with tempfile.TemporaryDirectory() as t:      # 4. UNDER one letter short where the key has letters; then every letter on the page named
        write(t, lambda k, p: right(k, p)[:2] + (under_s(p)[1:] or 'none' if under_s(p) != 'none' else 'none', right(k, p)[3])); res, _ = score(t, quiet)
        assert {w: res[w]['under'] for w in WAYS} == per_way(lambda k, p: under_s(p) == 'none') and {w: res[w]['under_missed'] for w in WAYS} == per_way(lambda k, p: under_s(p) != 'none') and allw(res, 'under_wrongly_named', 0), res
        nmarks = lambda p: len(PAGE[p]['letters'].split())
        write(t, lambda k, p: right(k, p)[:2] + ('ABCDE'[:nmarks(p)], right(k, p)[3])); res, _ = score(t, quiet)
        assert allw(res, 'under', 0) and allw(res, 'under_missed', 0) and {w: res[w]['under_wrongly_named'] for w in WAYS} == per_way(lambda k, p: nmarks(p) - len(keyset(p))), res
    with tempfile.TemporaryDirectory() as t:      # 5. odd forms a reader may write must still be read
        odd = lambda p, a, b, c, d_: [f'`{p} DANGER: {a.upper()}.`', f'{p}. RIDE: {b.replace("-", " ").title()}', f'{p} UNDER: {(" and ".join([", ".join(c[:-1]), c[-1]]) if len(c) > 1 else c) if c != "none" else "None."} (made up, maybe A)', f'**{p} FIRST:** {d_} (the bar)', f'{p} HOW: made up']
        write(t, right, form=odd); res, _ = score(t, quiet)
        assert all(allw(res, f, 12) for f in ('danger', 'ride', 'under', 'first')), res
    with tempfile.TemporaryDirectory() as t:      # 6. votes: letters to ways through seats.csv, the two last pages kept apart
        write(t, right, votes=(('B', 'D'), ('C', 'A'))); _, votes = score(t, quiet)
        want = lambda n, L: collections.Counter(int(SEAT[k][f'last_{n}_ABCD'].split()['ABCD'.index(L)]) for k in SEAT)
        assert votes['easiest'][1] == want(1, 'B') and votes['hardest'][1] == want(1, 'D') and votes['easiest'][2] == want(2, 'C') and votes['hardest'][2] == want(2, 'A'), votes
    # 7. must-fail: the letters are a page's own. Answers written with the lettering of the scene's way-1 page must be
    #    marked wrong wherever that lettering differs; a scorer that kept one lettering per scene would pass them all.
    with tempfile.TemporaryDirectory() as t:
        p1 = {PAGE[p]['scene']: p for p in PAGE if PAGE[p]['way'] == '1'}
        write(t, lambda k, p: right(k, p)[:2] + (under_s(p1[PAGE[p]['scene']]), PAGE[p1[PAGE[p]['scene']]]['first_letter'])); res, _ = score(t, quiet)
        exp_u = sum(keyset(p) != keyset(p1[PAGE[p]['scene']]) for k, p in readings); exp_f = sum(PAGE[p]['first_letter'] != PAGE[p1[PAGE[p]['scene']]]['first_letter'] for k, p in readings)
        got_u = sum(12 - res[w]['under'] for w in WAYS); got_f = sum(12 - res[w]['first'] for w in WAYS)
        assert got_u == exp_u > 0 and got_f == exp_f > 0, (got_u, exp_u, got_f, exp_f)
    print(f'self-test: 8 made-up sets, all tallies as known (all right 12/12 per way; all wrong 0; seat 1 only 1 per way; UNDER one letter short and every letter named; odd spellings; votes to ways on both last pages; must-fail: another page\'s lettering marked wrong on {got_u} UNDER and {got_f} FIRST of 48 readings)')


if __name__ == '__main__':
    if '--self-test' in sys.argv: self_test()
    else: score(sys.argv[1] if len(sys.argv) > 1 else '/home/user/workspace/overlap_seats_2')
