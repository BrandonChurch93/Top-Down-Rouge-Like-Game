#!/usr/bin/env python3
"""Reading 3 of the overlap paint (two picture sets, 24 seats), scoring.

  python3 score.py                       reads /home/user/workspace/overlap_seats_3/seat_01 .. seat_24/answers.txt
  python3 score.py <folder with seat_01 .. seat_24>
  python3 score.py --self-test           made-up answers with known tallies, and two must-fails (writes only in temp folders)

Reads key.csv, pages.csv and seats.csv beside this file. Writes nothing. Prints, for each set apart
(set 1 = seats 1 to 12, the reduced pictures; set 2 = seats 13 to 24, the pictures as painted):
  by way and by scene and way: DANGER right; RIDE right (the shortest direction, or any within 15% of it: key.csv
  right_ride_answers); UNDER right (the whole set of letters right) and, apart, letters missed and letters wrongly named;
  FIRST right; the votes of each last page mapped back from letters to ways, by scene (last page 1 = S1, last page 2 = S3)
  and in all; every HOW line with its seat, picture, scene and way; every WHY line with its seat, the scene, the ways
  behind all four letters of that page, and the ways behind the letters the line names.
The letters and the page numbers differ from page to page AND from set to set (pages.csv: set, page, under_letters, first_letter).
"""
import csv, re, sys, os, collections, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: list(csv.DictReader(open(os.path.join(HERE, n), encoding='utf-8-sig')))
KEY = {r['scene']: r for r in rd('key.csv')}
PAGE = {(int(r['set']), int(r['page'])): r for r in rd('pages.csv')}
SEAT = {int(r['seat']): r for r in rd('seats.csv')}
DIRS = ['up', 'up-right', 'right', 'down-right', 'down', 'down-left', 'left', 'up-left']
WAYS = ('1c', '5', '5c', '3'); SETS = (1, 2)
SETNAME = {1: 'SET 1 (seats 1 to 12, the pictures reduced by 2)', 2: 'SET 2 (seats 13 to 24, the pictures as painted)'}
WAYNAME = '1c = every line whole, the wash laid at most twice; 5 = as 1c, a dark line inside another mark 4 px; 5c = as 5, 2 px; 3 = reading 2\'s way 3 (inner dark lines left out)'
keyset = lambda sp: frozenset() if PAGE[sp]['under_letters'] == 'none' else frozenset(PAGE[sp]['under_letters'])
seat_dir = lambda root, k: os.path.join(root, f'seat_{k:02d}')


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


def named(s):
    """The panel letters a WHY line names: a capital A, B, C or D standing alone; a lone 'A' is not counted when it is
    the article ('A clear outline ...': followed by a small-letter word that is not a verb such as is, has, keeps)."""
    txt = re.sub(r'^(?:\d+\s*[:.)\-]?\s*)?WHY\s*[:=\-]?', '', s, flags=re.I); out = []
    for m in re.finditer(r'(?<![A-Za-z])([ABCD])(?![A-Za-z])', txt):
        L = m.group(1); rest = txt[m.end():]
        if L == 'A' and re.match(r"\s+[a-z]", rest) and not re.match(r"\s+(is|has|was|and|or|keeps|shows|reads|looks|gives|makes|leaves|draws|loses|wins|vs|versus|because|since|the|its|it|at|with|to|for|feels|seems|stays|still|also|only|too)\b", rest): continue
        if L not in out: out.append(L)
    return out


def read(path):
    a = dict(danger={}, ride={}, under={}, first={}, easiest=[], hardest=[], bad=[], how=[], why=[])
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
        # LEAD PATCH (Nov 30, 2026): the seats named the last picture before the word ('last_picture_3 EASIEST: C', 'LAST 3 EASIEST: C').
        # The name is read and kept so that the order can be checked against seats.csv; nothing else changes.
        m = re.match(r'^(?:(?:last[_ ]?picture[_ ]?|last[_ ]?|picture[_ ]?)?(\d+)(?:\.png)?\s*[:.)\-]?\s*)?(EASIEST|HARDEST)\s*[:=\-]?\s*([ABCD])\b', s, re.I)
        if m:
            a[m.group(2).lower()].append(m.group(3).upper()); a.setdefault(m.group(2).lower() + '_named', []).append(int(m.group(1)) if m.group(1) else None); continue
        m = re.match(r'^(?:last[_ ]?picture[_ ]?|last[_ ]?|picture[_ ]?)(\d+)(?:\.png)?\s*[:.)\-]?\s*(WHY)\b', s, re.I)
        if m: a['why'].append(s[:500]); continue
        m = re.match(r'^(?:(\d+)\s*[:.)\-]?\s*)?(HOW|WHY)\b', s, re.I)
        if m:
            if m.group(2).upper() == 'HOW': a['how'].append((int(m.group(1)) if m.group(1) else None, s[:500]))
            else: a['why'].append(s[:500])
    return a


def score(root, out=print):
    res = {st: {w: collections.Counter() for w in WAYS} for st in SETS}; by = {st: collections.defaultdict(collections.Counter) for st in SETS}
    votes = {st: {f: {n: collections.Counter() for n in (1, 2)} for f in ('easiest', 'hardest')} for st in SETS}
    rows = {st: [] for st in SETS}; hows = {st: [] for st in SETS}; whys = {st: [] for st in SETS}; seats_read = {st: 0 for st in SETS}
    for k in sorted(SEAT):
        st = int(SEAT[k]['set']); a = read(os.path.join(seat_dir(root, k), 'answers.txt')); pages = [int(p) for p in SEAT[k]['pages'].split()]
        extra = sorted((set(a['danger']) | set(a['ride']) | set(a['under']) | set(a['first'])) - set(pages))
        if extra: a['bad'].append(f"answered pictures not on this seat's list: {extra}")
        for f in ('easiest', 'hardest'):
            if len(a[f]) != 2: a['bad'].append(f'{f.upper()} given {len(a[f])} times, 2 wanted (read in order)')
        # LEAD PATCH: where a seat named its last pictures, the names must be the seat's two last pages in the order of seats.csv.
        for f in ('easiest', 'hardest'):
            want = [int(re.search(r'(\d+)', SEAT[k][f'last_{n}']).group(1)) for n in (1, 2)]
            got = a.get(f + '_named', [])
            if any(g is not None for g in got) and [g for g in got] != want[:len(got)]:
                a['bad'].append(f'{f.upper()} lines name last pictures {got}, seats.csv has {want}: ORDER DIFFERS')
        if len(a['why']) != 2: a['bad'].append(f"WHY given {len(a['why'])} times, 2 wanted (read in order: the first is taken for last page 1)")
        out(f"seat {k} (set {st}): pictures {pages}; read DANGER {len(a['danger'])}, RIDE {len(a['ride'])}, UNDER {len(a['under'])}, FIRST {len(a['first'])}, EASIEST {a['easiest']}, HARDEST {a['hardest']}" + ''.join('\n   ! ' + b for b in a['bad']))
        if a['danger'] or a['ride'] or a['under'] or a['first']: seats_read[st] += 1
        for p in pages:
            pg = PAGE[(st, p)]; sc, way = pg['scene'], pg['way']; key = KEY[sc]; ok = key['right_ride_answers'].split(); ks = keyset((st, p))
            got = (a['danger'].get(p), a['ride'].get(p), a['under'].get(p), a['first'].get(p))
            near = got[1] is not None and got[1] not in ok and min((DIRS.index(got[1]) - DIRS.index(o)) % 8 for o in ok) in (1, 7)
            r = dict(n=1, danger=got[0] == key['danger_right_answer'], unsure=got[0] == 'unsure', ride=got[1] in ok, ride_one_step_off=near,
                     under=got[2] is not None and got[2] == ks, under_missed=0 if got[2] is None else len(ks - got[2]), under_wrongly_named=0 if got[2] is None else len(got[2] - ks),
                     under_key_letters=len(ks), first=got[3] == pg['first_letter'], missing=sum(g is None for g in got))
            for f, v in r.items(): res[st][way][f] += int(v); by[st][(sc, way)][f] += int(v)
            names = dict(q.split(' ', 1) for q in pg['letter_names'].split('; '))
            miss = ''.join(sorted(ks - got[2])) if got[2] is not None else ''; wrong = ''.join(sorted(got[2] - ks)) if got[2] is not None else ''
            show = f"{got[0]}, {got[1]}, UNDER {('none' if not got[2] else ''.join(sorted(got[2]))) if got[2] is not None else None} (key {pg['under_letters']}" + \
                   (f"; missed {', '.join(L + ' ' + names[L] for L in miss)}" if miss else '') + (f"; wrongly named {', '.join(L + ' ' + names.get(L, '?') for L in wrong)}" if wrong else '') + \
                   f"), FIRST {got[3]} (key {pg['first_letter']})"
            rows[st].append((k, p, sc, way, show))
        for f in ('easiest', 'hardest'):
            for n, letter in enumerate(a[f][:2], 1): votes[st][f][n][SEAT[k][f'last_{n}_ABCD'].split()['ABCD'.index(letter)]] += 1
        for n, h in a['how']:
            pg = PAGE.get((st, n)) if n in pages else None
            hows[st].append((k, f"picture {n}, {pg['scene']} way {pg['way']}" if pg else 'picture not told', h))
        for n, y in enumerate(a['why'][:2], 1):
            rota = SEAT[k][f'last_{n}_ABCD'].split(); nm = named(y)
            whys[st].append((k, SEAT[k][f'last_{n}_scene'], ' '.join(f'{L}={w}' for L, w in zip('ABCD', rota)), ', '.join(f'{L} is {rota["ABCD".index(L)]}' for L in nm) or 'no letter named', y))
    for st in SETS:
        out(f'\n================ {SETNAME[st]} ================')
        out(f'seats with answers: {seats_read[st]} of {sum(int(SEAT[k]["set"]) == st for k in SEAT)}')
        out(f'\nBY WAY ({WAYNAME})')
        for w in WAYS:
            c = res[st][w]; out(f"  way {w:2}: DANGER right {c['danger']}/{c['n']} (unsure {c['unsure']})   RIDE right {c['ride']}/{c['n']} (one step off {c['ride_one_step_off']})   UNDER right {c['under']}/{c['n']} (letters missed {c['under_missed']} of {c['under_key_letters']}, wrongly named {c['under_wrongly_named']})   FIRST right {c['first']}/{c['n']}   answers missing {c['missing']}")
        out('\nBY SCENE AND WAY')
        for sc in sorted(KEY):
            k = KEY[sc]; out(f"  {sc} {k['floor']}: danger {k['danger_right_answer']}; ride {k['right_ride_answers']} ({k['shortest_L']} L); under {k['under_names']}; first {k['first_name']}; close inner edge: {k['close_inner_edge']}")
            for w in WAYS:
                c = by[st][(sc, w)]
                out(f"     way {w:2}: DANGER {c['danger']}/{c['n']}  RIDE {c['ride']}/{c['n']}  UNDER {c['under']}/{c['n']} (missed {c['under_missed']}, wrongly named {c['under_wrongly_named']})  FIRST {c['first']}/{c['n']}")
                for r in rows[st]:
                    if r[2] == sc and r[3] == w: out(f'         seat {r[0]}, picture {r[1]}: {r[4]}')
        out('\nVOTES (letters mapped back to ways)')
        for f in ('easiest', 'hardest'):
            for n, name in ((1, 'last page 1 (S1)'), (2, 'last page 2 (S3)')):
                out(f"  {f.upper():8} {name}: " + '   '.join(f'way {w}: {votes[st][f][n][w]}' for w in WAYS) + f'   (of {sum(votes[st][f][n].values())} votes)')
            out(f"  {f.upper():8} both pages:       " + '   '.join(f'way {w}: {votes[st][f][1][w] + votes[st][f][2][w]}' for w in WAYS) + f'   (of {sum(votes[st][f][1].values()) + sum(votes[st][f][2].values())} votes)')
        out('\nHOW LINES (seat; picture, scene and way; the line)')
        for k, what, h in hows[st]: out(f'  seat {k} [{what}]: {h}')
        out('\nWHY LINES (seat; scene; the ways behind A B C D on that page; the ways behind the letters the line names; the line)')
        for k, sc, rota, nm, y in whys[st]: out(f'  seat {k} [{sc}; {rota}; names: {nm}]: {y}')
    return res, votes, whys


def self_test():
    quiet = lambda *a: None; opposite = lambda d: DIRS[(DIRS.index(d) + 4) % 8]
    SP = lambda k, p: (int(SEAT[k]['set']), p)
    readings = [(k, int(p)) for k in SEAT for p in SEAT[k]['pages'].split()]; assert len(readings) == 96 and len(SEAT) == 24 and len(PAGE) == 32
    per_way = lambda st, fn: {w: sum(fn(k, p) for k, p in readings if SP(k, p)[0] == st and PAGE[SP(k, p)]['way'] == w) for w in WAYS}
    under_s = lambda k, p: PAGE[SP(k, p)]['under_letters']; scene = lambda k, p: PAGE[SP(k, p)]['scene']
    right = lambda k, p: (KEY[scene(k, p)]['danger_right_answer'], KEY[scene(k, p)]['right_ride_answers'].split()[-1], under_s(k, p), PAGE[SP(k, p)]['first_letter'])
    other = lambda k, p: next(L for L in 'ABCDE' if L != PAGE[SP(k, p)]['first_letter'])
    wrong = lambda k, p: ('unsure', opposite(KEY[scene(k, p)]['shortest']), 'A' if under_s(k, p) == 'none' else 'none', other(k, p))

    def write(root, fn, votes=(('A', 'C'), ('A', 'C')), form=None, why=('WHY: made up', 'WHY: made up')):
        for k in SEAT:
            d = seat_dir(root, k); os.makedirs(d, exist_ok=True); L = []
            for p in map(int, SEAT[k]['pages'].split()):
                dng, ride, und, fst = fn(k, p)
                L += (form or (lambda p, a, b, c, d_: [f'{p} DANGER: {a}', f'{p} RIDE: {b}', f'{p} UNDER: {c}', f'{p} FIRST: {d_}', f'{p} HOW: made up']))(p, dng, ride, und, fst)
            for (e, h), y in zip(votes, why): L += [f'EASIEST: {e}', f'HARDEST: {h}', y]
            open(os.path.join(d, 'answers.txt'), 'w').write('\n'.join(L) + '\n')
    allw = lambda res, f, n: all(res[st][w][f] == n for st in SETS for w in WAYS)
    with tempfile.TemporaryDirectory() as t:      # 1. every answer right
        write(t, right); res, votes, _ = score(t, quiet)
        assert all(allw(res, f, 12) for f in ('n', 'danger', 'ride', 'under', 'first')) and allw(res, 'under_missed', 0) and allw(res, 'under_wrongly_named', 0) and allw(res, 'missing', 0), res
        assert all(votes[st][f][n] == {w: 3 for w in WAYS} for st in SETS for f in ('easiest', 'hardest') for n in (1, 2)), votes       # A and C mean a different way in each rotation
    with tempfile.TemporaryDirectory() as t:      # 2. every answer wrong
        write(t, wrong); res, _, _ = score(t, quiet)
        assert all(allw(res, f, 0) for f in ('danger', 'ride', 'under', 'first')) and allw(res, 'unsure', 12), res
        for st in SETS:
            assert {w: res[st][w]['under_missed'] for w in WAYS} == per_way(st, lambda k, p: len(keyset(SP(k, p)))) and {w: res[st][w]['under_wrongly_named'] for w in WAYS} == per_way(st, lambda k, p: under_s(k, p) == 'none')
    with tempfile.TemporaryDirectory() as t:      # 3. seat 1 and seat 13 only right: one reading per way in each set
        write(t, lambda k, p: right(k, p) if k in (1, 13) else wrong(k, p)); res, _, _ = score(t, quiet)
        assert all(allw(res, f, 1) for f in ('danger', 'ride', 'under', 'first')), res
    with tempfile.TemporaryDirectory() as t:      # 4. the sets are kept apart: set 1 all right, set 2 all wrong
        write(t, lambda k, p: right(k, p) if k <= 12 else wrong(k, p)); res, _, _ = score(t, quiet)
        assert all(res[1][w][f] == 12 and res[2][w][f] == 0 for w in WAYS for f in ('danger', 'ride', 'under', 'first')), res
    with tempfile.TemporaryDirectory() as t:      # 5. UNDER one letter short where the key has letters; then every letter on the page named
        write(t, lambda k, p: right(k, p)[:2] + (under_s(k, p)[1:] or 'none' if under_s(k, p) != 'none' else 'none', right(k, p)[3])); res, _, _ = score(t, quiet)
        for st in SETS:
            assert {w: res[st][w]['under'] for w in WAYS} == per_way(st, lambda k, p: under_s(k, p) == 'none') and {w: res[st][w]['under_missed'] for w in WAYS} == per_way(st, lambda k, p: under_s(k, p) != 'none'), res
        assert allw(res, 'under_wrongly_named', 0)
        nmarks = lambda k, p: len(PAGE[SP(k, p)]['letters'].split())
        write(t, lambda k, p: right(k, p)[:2] + ('ABCDE'[:nmarks(k, p)], right(k, p)[3])); res, _, _ = score(t, quiet)
        assert allw(res, 'under_missed', 0) and all({w: res[st][w]['under_wrongly_named'] for w in WAYS} == per_way(st, lambda k, p: nmarks(k, p) - len(keyset(SP(k, p)))) for st in SETS), res
    with tempfile.TemporaryDirectory() as t:      # 6. odd forms a reader may write must still be read
        odd = lambda p, a, b, c, d_: [f'`{p} DANGER: {a.upper()}.`', f'{p}. RIDE: {b.replace("-", " ").title()}', f'{p} UNDER: {(" and ".join([", ".join(c[:-1]), c[-1]]) if len(c) > 1 else c) if c != "none" else "None."} (made up, maybe A)', f'**{p} FIRST:** {d_} (the bar)', f'{p} HOW: made up']
        write(t, right, form=odd); res, _, _ = score(t, quiet)
        assert all(allw(res, f, 12) for f in ('danger', 'ride', 'under', 'first')), res
    with tempfile.TemporaryDirectory() as t:      # 7. votes and WHY lines: letters to ways through seats.csv, the two last pages and the two sets kept apart
        write(t, right, votes=(('B', 'D'), ('C', 'A')), why=('WHY: B keeps every outline whole; A clear loss for D.', 'WHY: C over A, the lines of A pile up')); _, votes, whys = score(t, quiet)
        want = lambda st, n, L: collections.Counter(SEAT[k][f'last_{n}_ABCD'].split()['ABCD'.index(L)] for k in SEAT if int(SEAT[k]['set']) == st)
        for st in SETS:
            assert votes[st]['easiest'][1] == want(st, 1, 'B') and votes[st]['hardest'][1] == want(st, 1, 'D') and votes[st]['easiest'][2] == want(st, 2, 'C') and votes[st]['hardest'][2] == want(st, 2, 'A'), votes
            assert len(whys[st]) == 24
            for k, sc, rota, nm, y in whys[st]:
                n = 1 if sc == 'S1' else 2; r = SEAT[k][f'last_{n}_ABCD'].split()
                assert nm == (f'B is {r[1]}, D is {r[3]}' if n == 1 else f'C is {r[2]}, A is {r[0]}'), (k, nm)      # the article "A clear loss" is not a panel
    # 8. must-fail: the letters are a page's own. Answers written with the lettering of the scene's 1c page of the same set
    #    must be marked wrong wherever that lettering differs; a scorer that kept one lettering per scene would pass them all.
    with tempfile.TemporaryDirectory() as t:
        p1 = {(st, PAGE[(st, p)]['scene']): p for (st, p) in PAGE if PAGE[(st, p)]['way'] == '1c'}; ref = lambda k, p: (SP(k, p)[0], p1[(SP(k, p)[0], scene(k, p))])
        write(t, lambda k, p: right(k, p)[:2] + (PAGE[ref(k, p)]['under_letters'], PAGE[ref(k, p)]['first_letter'])); res, _, _ = score(t, quiet)
        exp_u = sum(keyset(SP(k, p)) != keyset(ref(k, p)) for k, p in readings); exp_f = sum(PAGE[SP(k, p)]['first_letter'] != PAGE[ref(k, p)]['first_letter'] for k, p in readings)
        got_u = sum(12 - res[st][w]['under'] for st in SETS for w in WAYS); got_f = sum(12 - res[st][w]['first'] for st in SETS for w in WAYS)
        assert got_u == exp_u > 0 and got_f == exp_f > 0, (got_u, exp_u, got_f, exp_f)
    # 9. must-fail: the sets are apart. Set 2's seats answer with set 1's letters for the same scene and way: every FIRST of
    #    set 2 must be marked wrong (no mark keeps its letter between the sets), set 1 untouched.
    with tempfile.TemporaryDirectory() as t:
        twin = {(PAGE[sp]['scene'], PAGE[sp]['way']): sp for sp in PAGE if sp[0] == 1}; tw = lambda k, p: twin[(scene(k, p), PAGE[SP(k, p)]['way'])]
        write(t, lambda k, p: right(k, p) if k <= 12 else right(k, p)[:2] + (PAGE[tw(k, p)]['under_letters'], PAGE[tw(k, p)]['first_letter'])); res, _, _ = score(t, quiet)
        f2 = sum(res[2][w]['first'] for w in WAYS); u2 = sum(12 - res[2][w]['under'] for w in WAYS); exp_u2 = sum(keyset(SP(k, p)) != keyset(tw(k, p)) for k, p in readings if k > 12)
        assert f2 == 0 and u2 == exp_u2 > 0 and all(res[1][w]['first'] == 12 and res[1][w]['under'] == 12 for w in WAYS), (f2, u2, exp_u2)
    print(f'self-test: 10 made-up answer sets over 24 seats, all tallies as known (all right 12/12 per way in each set; all wrong 0; one seat per set right 1 per way; '
          f'set 1 right and set 2 wrong kept apart; UNDER one letter short and every letter named; odd spellings; votes and WHY letters to ways on both last pages of both sets; '
          f'must-fail 1: another page\'s lettering marked wrong on {got_u} UNDER and {got_f} FIRST of 96 readings; must-fail 2: set 1\'s lettering on set 2\'s seats marked wrong on {48 - f2} of 48 FIRST and {u2} of 48 UNDER)')


if __name__ == '__main__':
    if '--self-test' in sys.argv: self_test()
    else: score(sys.argv[1] if len(sys.argv) > 1 else '/home/user/workspace/overlap_seats_3')
