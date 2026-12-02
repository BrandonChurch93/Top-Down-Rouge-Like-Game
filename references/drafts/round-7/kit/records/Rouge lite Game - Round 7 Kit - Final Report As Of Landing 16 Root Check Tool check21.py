#!/usr/bin/env python3
"""check21.py - root, Dec 1 2026. Root's own check, by code, of the report set that is to land:
draft 21 (painter_ab, PAB-REDRAW-36) with root's nine changed places (root_mend21.py).
usage: check21.py            checks the files in DEFAULT and prints each check; writes nothing; exit 1 if a check fails
       check21.py --selftest copies the files to /dev/shm, plants one made-up fault at a time and proves that the
                             check meant for it fails ("a test is proved before it judges"); writes nothing else
       check21.py --write    the self-test first (it stops there if a made-up fault is missed), then the checks,
                             then CHECK21-RESULT.md beside itself
Reads only, outside /dev/shm and its own result file."""
import collections, hashlib, os, re, shutil, sys
OUT = '/home/user/workspace/r6/kit/out/'
sys.path.insert(0, OUT + 'root_r17')
from cards_cell import read_table, cards_by_entry
DEFAULT = {
    'rmd':   OUT + 'root_r17/final/FINAL-KIT-REPORT-DRAFT21R.md',
    'rtsv':  OUT + 'pab53/FINAL-KIT-REPORT-DRAFT21.tsv',
    'ktsv':  OUT + 'pab53/FINAL-KIT-REPORT-DRAFT21-K-PATHS.tsv',
    'pmd':   OUT + 'root_r17/final/PATH-TO-DONE-L16E.md',
    'ptsv':  OUT + 'root_r17/final/PATH-TO-DONE-L16E.tsv',
    'cards': OUT + 'pcd38/PCD38-CARDS-BY-ENTRY.tsv',
    'rmd21': OUT + 'pab53/FINAL-KIT-REPORT-DRAFT21.md',      # draft 21 as handed in, for the "nine changes and nothing else" check
    'pmd21': OUT + 'pab53/PATH-TO-DONE-L16D.md',
    'ptsv21': OUT + 'pab53/PATH-TO-DONE-L16D.tsv',
    'ledmd': OUT + 'pab53/land_r17/LEDGER-P15.md',
    'ledtsv': OUT + 'pab53/land_r17/LEDGER-P15.tsv',
}
KSHA = '4b3d0720a83f4685d3f50365dc44ebda308d0331fd2b3f5222424b214feae503'
NINE = ['K02', 'K03', 'K06', 'K07', 'K17', 'K20', 'K21', 'K29', 'K30']
SIX = ['K10', 'K11', 'K12', 'K16', 'K25', 'K27']
PASSED = ['K04', 'K05', 'K09', 'K19', 'K28', 'K31']
FAULT = ['K01', 'K08', 'K13', 'K14', 'K15', 'K18', 'K22', 'K23', 'K24', 'K26']
READ = 'newest blind reading: '
def txt(p): return open(p, encoding='utf-8', newline='').read()
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def tsv(p): return [l.split('\t') for l in txt(p).split('\n') if l != '']
def cells(l): return [c.strip().replace('\\|', '|') for c in l.strip().strip('|').split(' | ')]
def table_after(md, start):
    """rows of the markdown table whose heading line begins with <start>: (line number, cells) for every row under the |---| line"""
    hits = [i for i, l in enumerate(md) if l.startswith(start)]
    out = []
    for i0 in hits:
        i = i0 + 2; rows = []
        while i < len(md) and md[i].startswith('|'):
            rows.append((i + 1, cells(md[i]))); i += 1
        out.append((i0 + 1, cells(md[i0]), rows))
    return out
def run(F):
    res = []
    def say(key, ok, s): res.append((key, bool(ok), s))
    five = ['rmd', 'rtsv', 'ktsv', 'pmd', 'ptsv']
    T = {k: txt(F[k]) for k in five}
    # A. the text itself
    say('A1', all(T[k].count('@@') == 0 for k in five), 'no "@@" in the five files: %s' % [T[k].count('@@') for k in five])
    say('A2', all('\r' not in T[k] and '\x00' not in T[k] for k in five), 'no carriage return and no NUL in the five files')
    say('A3', all(T[k].count('&lt;') + T[k].count('&gt;') + T[k].count('&amp;') == 0 for k in five), 'no escaped mark-up in the five files')
    # B. counts of the report's data
    R = tsv(F['rtsv']); h = R[0]; R = R[1:]
    A = [r for r in R if r[0] == 'A']; B = [r for r in R if r[0] == 'B']
    say('B1', len(h) == 14 and all(len(r) == 14 for r in R) and len(R) == 167 and h[13] == 'cards read blind (pass 15)',
        'report data: %d rows, cells per row %s, column 14 is "%s"' % (len(R), sorted({len(r) for r in R}), h[13] if len(h) > 13 else '?'))
    if not res[-1][1]: return res          # rows of the wrong width cannot be read further
    ca = collections.Counter(r[3] for r in A); cb = collections.Counter(r[3] for r in B)
    say('B2', len(A) == 31 and ca == {'passed': 6, 'fault': 10, 'not judged': 15}, 'part A: %d rows, %s' % (len(A), dict(ca)))
    say('B3', len(B) == 136 and cb == {'fault': 15, 'not judged': 121} and len({r[1] for r in B}) == 136, 'part B: %d rows, %d codes, %s' % (len(B), len({r[1] for r in B}), dict(cb)))
    say('B4', [r[1] for r in A] == ['K%02d' % i for i in range(1, 32)]
        and sorted(r[1] for r in A if r[3] == 'passed') == PASSED and sorted(r[1] for r in A if r[3] == 'fault') == FAULT
        and sorted(r[1] for r in A if r[3] == 'not judged') == sorted(NINE + SIX), 'part A is K01 to K31 in order; passed, fault and not judged are the named pictures')
    byc = {r[1]: r for r in R}
    # C. the cards column against painter_cd's table, through the one maker
    C = cards_by_entry(read_table(F['cards']))
    badc = [r[1] for r in B if r[13] != C.get(r[1], '-')]
    stray = [e for e in C if e not in {r[1] for r in B}]
    say('C1', not badc and not stray, 'cards column of part B against the table: cells that differ %d %s; entries of the table that are no part B code %d %s; codes with cards %d, with "-" %d'
        % (len(badc), badc[:6], len(stray), stray[:6], sum(1 for r in B if r[13] != '-'), sum(1 for r in B if r[13] == '-')))
    say('C2', all(r[13] == '-' for r in A), 'cards column of part A is "-" on all %d rows' % len(A))
    # D, E, F. the report's .md tables against its data
    md = T['rmd'].split('\n')
    tb = table_after(md, '| entry | piece | bin |')
    if len(tb) == 1:
        rows = tb[0][2]
        d = [b[1] for (n, m), b in zip(rows, B) if m != b[1:12] + [b[13]]]
        say('D1', len(rows) == 136 and not d and tb[0][1] == ['entry', 'piece', 'bin', 'tries spent, shown with its fault', 'STAND-IN', 'where it stands', 'ledger state', 'newest blind reading', 'why, with whose', 'faults named', 'order sizing (ledger) / longest use', 'cards read blind (pass 15)'],
            'part B of the .md (lines %s to %s): %d rows against 136 in the data; rows that differ %d %s' % (rows[0][0] if rows else '-', rows[-1][0] if rows else '-', len(rows), len(d), d[:6]))
    else:
        say('D1', False, 'part B table heading found %d times in the .md' % len(tb))
    ta = table_after(md, '| picture | bin |')
    if len(ta) == 1:
        rows = ta[0][2]
        d = [a[1] for (n, m), a in zip(rows, A) if m != [a[j] for j in (1, 3, 4, 5, 9, 12)]]
        say('E1', len(rows) == 31 and not d, 'part A of the .md: %d rows against 31 in the data; rows that differ %d %s' % (len(rows), len(d), d[:6]))
    else:
        say('E1', False, 'part A table heading found %d times in the .md' % len(ta))
    K = tsv(F['ktsv']); kh = K[0]; K = K[1:]
    i0 = [i for i, l in enumerate(md) if l.startswith('## K01 to K31: the landed piece to draw')]
    if len(i0) == 1:
        i1 = [i for i, l in enumerate(md) if i > i0[0] and l.startswith('## ')][0]
        rows = [(i + 1, cells(md[i])) for i in range(i0[0], i1) if md[i].startswith('| K') and re.match(r'\| K\d\d \|', md[i])]
        d = [n for (n, m), k in zip(rows, K) if m != [c.strip() for c in k]]
        say('F1', len(rows) == len(K) == 94 and not d, 'K path rows of the .md (lines %s to %s): %d against %d in the K paths table; rows that differ %d %s' % (rows[0][0] if rows else '-', rows[-1][0] if rows else '-', len(rows), len(K), len(d), d[:6]))
    else:
        say('F1', False, 'K path section heading found %d times' % len(i0))
    say('F2', sha(F['ktsv']) == KSHA, 'K paths table sha256 is draft 20\'s and draft 21\'s (%s...)' % sha(F['ktsv'])[:12])
    # G. the path's counts
    P = tsv(F['ptsv']); ph = P[0]; P = P[1:]
    say('G0', ph == ['who owes it', 'kind', 'id', 'piece', 'the one thing owed', 'can root order it now', 'label', 'why, with whose', 'STAND-IN (draft 21)'] and all(len(r) == 9 for r in P),
        'path data heading is the nine named columns, last "STAND-IN (draft 21)"; cells per row %s' % sorted({len(r) for r in P}))
    co = collections.Counter(r[0] for r in P); cl = collections.Counter(r[6] for r in P); ck = collections.Counter(r[1] for r in P)
    say('G1', len(P) == 142 and co == {'Brandon': 126, 'knight_builder_a (cutter)': 9, 'Project Planner': 7} and cl == {'STATED': 104, 'MEASURED': 38} and ck == {'entry': 133, 'K': 9},
        'path: %d rows; who owes %s; labels %s; kinds %s' % (len(P), dict(co), dict(cl), dict(ck)))
    # H. the path's .md against its data
    pmd = T['pmd'].split('\n')
    secs = [(i, re.match(r'## (.+) \((\d+)\)$', l)) for i, l in enumerate(pmd) if l.startswith('## ')]
    hbad = []; nrows = 0
    for i, m in secs:
        if not m: hbad.append('heading line %d' % (i + 1)); continue
        who, n = m.group(1), int(m.group(2))
        want = [r[1:] for r in P if r[0] == who]
        if cells(pmd[i + 2]) != ph[1:]: hbad.append('table heading under "%s"' % who)
        j = i + 4; got = []
        while j < len(pmd) and pmd[j].startswith('|'):
            got.append((j + 1, cells(pmd[j]))); j += 1
        nrows += len(got)
        if len(got) != n or len(want) != n: hbad.append('"%s": heading says %d, .md rows %d, data rows %d' % (who, n, len(got), len(want)))
        hbad += ['line %d (%s)' % (ln, c[1] if len(c) > 1 else '?') for (ln, c), w in zip(got, want) if c != w]
    say('H1', len(secs) == 3 and nrows == 142 and not hbad, 'path .md against its data: %d sections, %d rows; what differs %d %s' % (len(secs), nrows, len(hbad), hbad[:6]))
    # I. reasons that quote a reading quote the whole cell
    q = [r for r in P if r[7].startswith(READ)]
    d = [r[2] for r in q if r[2] not in byc or r[7][len(READ):] != byc[r[2]][8]]
    say('I1', len(q) == 47 and not d, 'path reasons that begin "%s": %d; not equal to the whole report cell %d %s' % (READ.strip(), len(q), len(d), d[:6]))
    # J. STAND-IN cells of the path equal the report's
    d = [r[2] for r in P if r[2] not in byc or r[8] != byc[r[2]][5]]
    say('J1', not d, 'path STAND-IN cells that differ from draft 21\'s report cells: %d of %d %s' % (len(d), len(P), d[:6]))
    # K. the nine K rows of the path
    kr = [r for r in P if r[1] == 'K']
    d = []
    for r in kr:
        a = byc.get(r[2])
        if not a or r[3] != a[2]: d.append(r[2] + ' piece'); continue
        i = r[7].find('): ')
        if i < 0 or not r[7][i + 3:].startswith(a[9]) or ' ... ' in r[7]: d.append(r[2] + ' why')
        if r[0] != 'knight_builder_a (cutter)' or not r[4].startswith('a cutter measure: '): d.append(r[2] + ' owner or owed')
    say('K1', [r[2] for r in kr] == NINE and not d, 'the path\'s K rows are the nine that owe a cutter measure; piece cell equals the report\'s, the reason holds the report\'s "why" cell whole, nothing cut: what differs %d %s' % (len(d), d[:6]))
    # L. which codes have a row
    ids = [r[2] for r in P]
    mb = [b[1] for b in B if b[1] not in ids]; ma = [a[1] for a in A if a[1] not in ids]
    okb = all(byc[c][3] == 'fault' and byc[c][4].startswith('yes') for c in mb)
    say('L1', len(set(ids)) == len(ids) and all(i in byc for i in ids) and len(mb) == 3 and okb and sorted(ma) == sorted(PASSED + FAULT + SIX),
        'path ids: each once and each a report code; part B codes with no row %s (each a fault whose tries are spent: %s); K with no row %d (6 passed, 10 fault, 6 with no picture)' % (mb, okb, len(ma)))
    # M. pins written in the text
    m = re.findall(r'FINAL-KIT-REPORT-DRAFT21\.tsv sha256 ([0-9a-f]{64})', T['pmd'])
    say('M1', m == [sha(F['rtsv'])], 'the path names the report data\'s sha256 once and it is the file\'s')
    lm = re.findall(r'LEDGER\.md sha256 ([0-9a-f]{64})', T['rmd']); lt = re.findall(r'LEDGER\.tsv sha256 ([0-9a-f]{64})', T['rmd']); lp = re.findall(r'LEDGER\.tsv sha256 ([0-9a-f]{64})', T['pmd'])
    say('M2', lm == [sha(F['ledmd'])] and lt == [sha(F['ledtsv'])] and lp == [sha(F['ledtsv'])], 'the ledger pins in the report and in the path are those of the pass 15 copies that land')
    # N. root's nine changes and nothing else
    a21 = txt(F['rmd21']).split('\n'); p21 = txt(F['pmd21']).split('\n')
    dr = [i + 1 for i, (x, y) in enumerate(zip(a21, md)) if x != y]; dp = [i + 1 for i, (x, y) in enumerate(zip(p21, pmd)) if x != y]
    t21 = tsv(F['ptsv21']); tn = [ph] + P
    dt = [(i, j) for i, (x, y) in enumerate(zip(t21, tn)) for j, (u, v) in enumerate(zip(x, y)) if u != v]
    say('N1', len(a21) == len(md) and dr == [3, 9, 418], 'report .md against draft 21: %d lines against %d; lines that differ %s (wanted 3, 9, 418)' % (len(md), len(a21), dr[:12]))
    say('N2', len(p21) == len(pmd) and dp == [1, 3, 17, 31, 43], 'path .md against L16D: %d lines against %d; lines that differ %s (wanted 1, 3, 17, 31, 43)' % (len(pmd), len(p21), dp[:12]))
    say('N3', len(t21) == len(tn) and dt == [(0, 8)], 'path data against L16D: cells that differ %s (wanted the heading\'s ninth cell only)' % dt[:6])
    # O. counts written in the prose
    s = [l for l in md if l.startswith('Counts (MEASURED by painter_ab from the table below): ')]
    say('O1', len(s) == 1 and s[0].startswith('Counts (MEASURED by painter_ab from the table below): passed %d; fault %d; not judged %d.' % (ca['passed'], ca['fault'], ca['not judged'])), 'the part A counts line says the table\'s counts')
    s = [l for l in md if l.startswith('Counts, entries (MEASURED by painter_ab): ')]
    spent = sum(1 for b in B if b[4].startswith('yes'))
    say('O2', len(s) == 1 and s[0].startswith('Counts, entries (MEASURED by painter_ab): passed %d; fault %d; not judged %d.' % (cb['passed'], cb['fault'], cb['not judged'])) and '(MEASURED): %d.' % spent in s[0],
        'the part B counts line says the table\'s counts and the %d whose tries are spent' % spent)
    s = [l for l in pmd if l.startswith('Counts by who owes it (MEASURED): ')]
    want = 'Counts by who owes it (MEASURED): knight_builder_a (cutter) %d; Project Planner %d; Brandon %d; total %d (K pictures %d, entries %d). By label: MEASURED %d; STATED %d.' % (
        co['knight_builder_a (cutter)'], co['Project Planner'], co['Brandon'], len(P), ck['K'], ck['entry'], cl['MEASURED'], cl['STATED'])
    say('O3', s == [want], 'the path\'s counts line says the table\'s counts')
    return res
def selftest():
    base = '/dev/shm/check21_selftest/'
    shutil.rmtree(base, ignore_errors=True); os.makedirs(base)
    def fresh():
        F = {}
        for k, p in DEFAULT.items():
            d = base + k + '__' + os.path.basename(p); shutil.copyfile(p, d); F[k] = d
        return F
    def sub(F, k, old, new, count=1):
        s = txt(F[k]); assert s.count(old) >= 1, (k, old[:50]); open(F[k], 'w', encoding='utf-8', newline='').write(s.replace(old, new, count))
    def line(F, k, n, fn):
        L = txt(F[k]).split('\n'); L[n - 1] = fn(L[n - 1]); open(F[k], 'w', encoding='utf-8', newline='').write('\n'.join(L))
    def cell(F, k, key, col, fn, keycol=1):
        L = txt(F[k]).split('\n'); hit = 0
        for i, l in enumerate(L):
            c = l.split('\t')
            if len(c) > max(col, keycol) and c[keycol] == key: c[col] = fn(c[col]); L[i] = '\t'.join(c); hit += 1
        assert hit == 1, (k, key, hit); open(F[k], 'w', encoding='utf-8', newline='').write('\n'.join(L))
    F0 = fresh(); r0 = run(F0)
    assert all(ok for _, ok, _ in r0), [x for x in r0 if not x[1]]
    plants = [
        ('A1', 'an "@@" mark left in the report', lambda F: line(F, 'rmd', 230, lambda l: l + ' @@L16@@')),
        ('A2', 'a carriage return in the path', lambda F: line(F, 'pmd', 7, lambda l: l + '\r')),
        ('A3', 'escaped mark-up in the path', lambda F: sub(F, 'pmd', 'Brandon', 'Brandon &amp;')),
        ('B1', 'a row of the data one cell short', lambda F: line(F, 'rtsv', 2, lambda l: l.rsplit('\t', 1)[0])),
        ('B4', 'K04 and K01 change bins (the counts stay)', lambda F: (cell(F, 'rtsv', 'K04', 3, lambda c: 'fault'), cell(F, 'rtsv', 'K01', 3, lambda c: 'passed'))),
        ('B2', 'K04 written as fault in the data', lambda F: cell(F, 'rtsv', 'K04', 3, lambda c: 'fault')),
        ('B3', 'entry 1.1 written as passed', lambda F: cell(F, 'rtsv', '1.1', 3, lambda c: 'passed')),
        ('C1', 'one card dropped from the cards cell of 1.2', lambda F: cell(F, 'rtsv', '1.2', 13, lambda c: c.split('; ', 1)[1])),
        ('C1', 'a card given to an entry that has none (2.7)', lambda F: cell(F, 'rtsv', '2.7', 13, lambda c: 'JR9-001 x, take y, 1 x 1 px: clear')),
        ('C2', 'a card written on a part A row', lambda F: cell(F, 'rtsv', 'K01', 13, lambda c: 'JR9-001')),
        ('D1', 'a word changed in one part B row of the .md (line 100)', lambda F: line(F, 'rmd', 100, lambda l: l.replace('not judged', 'passed', 1) if 'not judged' in l else l.replace('fault', 'passed', 1))),
        ('D1', 'a "shows" turned to "clear" in the data only (1.2, reading cell)', lambda F: cell(F, 'rtsv', '1.2', 8, lambda c: c.replace('shows', 'clear', 1))),
        ('E1', 'a bin changed in one part A row of the .md', lambda F: sub(F, 'rmd', '| K05 | passed |', '| K05 | fault |')),
        ('F1', 'the end of one K path row cut off in the .md (line 330)', lambda F: line(F, 'rmd', 330, lambda l: l[:len(l) // 2] + ' |')),
        ('F2', 'one letter changed in the K paths table', lambda F: sub(F, 'ktsv', 'no landed redraw piece', 'no landed redraw Piece')),
        ('G1', 'one row of the path given to Project Planner', lambda F: cell(F, 'ptsv', 'T9', 0, lambda c: 'Project Planner', keycol=2)),
        ('G0', 'the old heading "STAND-IN (draft 20)" in the path data', lambda F: sub(F, 'ptsv', 'STAND-IN (draft 21)', 'STAND-IN (draft 20)')),
        ('H1', 'a word changed in one path row of the .md (last row)', lambda F: line(F, 'pmd', len(txt(F['pmd']).rstrip('\n').split('\n')), lambda l: l.replace('MEASURED', 'STATED', 1))),
        ('H1', 'a section heading with the wrong count', lambda F: sub(F, 'pmd', '## Brandon (126)', '## Brandon (125)')),
        ('I1', 'a path reason cut to 160 characters (1.1)', lambda F: cell(F, 'ptsv', '1.1', 7, lambda c: c[:160], keycol=2)),
        ('J1', 'a STAND-IN cell of the path changed (2.7)', lambda F: cell(F, 'ptsv', '2.7', 8, lambda c: c + ' x', keycol=2)),
        ('K1', 'a K piece cell cut to 80 characters (K02)', lambda F: cell(F, 'ptsv', 'K02', 3, lambda c: c[:80], keycol=2)),
        ('K1', 'a K reason cut with " ... " (K06)', lambda F: cell(F, 'ptsv', 'K06', 7, lambda c: c[:300] + ' ... ' + c[-200:], keycol=2)),
        ('L1', 'an id that is no report code (T9 written T99)', lambda F: cell(F, 'ptsv', 'T9', 2, lambda c: 'T99', keycol=2)),
        ('M1', 'a wrong sha256 for the report data in the path', lambda F: sub(F, 'pmd', '54e2fa5f068a', '54e2fa5f068b')),
        ('M2', 'a wrong ledger sha256 in the report', lambda F: sub(F, 'rmd', 'c0c388b465fa', 'c0c388b465fb')),
        ('N1', 'a tenth changed line in the report (line 240)', lambda F: line(F, 'rmd', 240, lambda l: l + ' ')),
        ('N2', 'a sixth changed line in the path .md (line 7)', lambda F: line(F, 'pmd', 7, lambda l: l + ' ')),
        ('N3', 'a second changed cell in the path data (label of T9)', lambda F: cell(F, 'ptsv', 'T9', 6, lambda c: 'STATED', keycol=2)),
        ('O1', 'a wrong count in the part A counts line', lambda F: sub(F, 'rmd', 'from the table below): passed 6; fault 10;', 'from the table below): passed 7; fault 9;')),
        ('O2', 'a wrong count in the part B counts line', lambda F: sub(F, 'rmd', 'Counts, entries (MEASURED by painter_ab): passed 0; fault 15; not judged 121.', 'Counts, entries (MEASURED by painter_ab): passed 0; fault 14; not judged 122.')),
        ('O3', 'a wrong count in the path\'s counts line', lambda F: sub(F, 'pmd', 'Brandon 126; total 142', 'Brandon 127; total 143')),
    ]
    caught = 0; lines = []
    for key, what, plant in plants:
        F = fresh(); plant(F); r = run(F)
        hit = [k for k, ok, _ in r if not ok]
        good = key in hit
        caught += good
        lines.append('%s %s: %s -> checks that failed: %s' % ('caught' if good else 'MISSED', key, what, ', '.join(hit) or 'none'))
    shutil.rmtree(base, ignore_errors=True)
    return caught, len(plants), lines, len(r0)
if __name__ == '__main__':
    st = None
    if '--selftest' in sys.argv or '--write' in sys.argv:
        st = selftest(); c, n, lines, nchecks = st
        if '--selftest' in sys.argv:
            print('\n'.join(lines)); print('self-test: %d of %d made-up faults caught; the unplanted copies pass all %d checks' % (c, n, nchecks))
            sys.exit(0 if c == n else 1)
        if c != n:
            print('self-test: %d of %d made-up faults caught; the check is not proved, so nothing is judged and nothing is written' % (c, n)); sys.exit(2)
    res = run(DEFAULT); bad = [r for r in res if not r[1]]
    out = ['%s %s %s' % ('ok ' if ok else 'BAD', k, s) for k, ok, s in res]
    print('\n'.join(o[:400] for o in out)); print('checks %d, failed %d' % (len(res), len(bad)))
    if '--write' in sys.argv:
        clock = os.popen("TZ=America/Boise date '+%-I:%M:%S %p MT, %a %b %-d %Y'").read().strip()
        c, n, lines, nchecks = st
        head = ['# CHECK21: root\'s own check of the report set that lands (draft 21 with root\'s nine changed places)', '',
                'Run by root at %s (clock read after the checks) with r6/kit/out/root_r17/check21.py --write. Checks %d, failed %d. Self-test, run first in the same call: %d of %d made-up faults caught, each by the check meant for it; the unplanted copies pass all %d checks.' % (clock, len(res), len(bad), c, n, nchecks), '',
                'Files read (bytes, sha256):'] + ['- %s: %s, %d B, %s' % (k, DEFAULT[k].replace('/home/user/workspace/', ''), os.path.getsize(DEFAULT[k]), sha(DEFAULT[k])) for k in DEFAULT] + ['', '## The checks', '']
        body = ['- ' + o for o in out] + ['', '## The self-test (one made-up fault planted in a copy at a time)', ''] + ['- ' + l for l in lines]
        open(OUT + 'root_r17/CHECK21-RESULT.md', 'w', encoding='utf-8').write('\n'.join(head + body) + '\n')
        print('written CHECK21-RESULT.md; self-test %d of %d' % (c, n))
    sys.exit(1 if bad else 0)
