#!/usr/bin/env python3
"""check_cards.py (second writing) - root, Dec 1 2026. Checks painter_cd's cards table (PCD-REDRAW-38) card by card against
root's own exports in r6/kit/redraw/ledger_in/ (JR*-cards-sizes.tsv: piece, take, size, Q1, Q2 of each real card;
JR*-RESULT-states.tsv and -states-strict.tsv: the result) and against the ledger's (entry, take) rows. Reads only.
usage: check_cards.py <table> [<report tsv>]     the check; last line: FINDINGS n
       check_cards.py --selftest <table>          the self-test: one made-up fault at a time, planted in a copy of the table in /dev/shm."""
import re, sys, os, glob, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cards_cell import read_table, COLS
LIN = '/home/user/workspace/r6/kit/redraw/ledger_in/'
LEDGER = '/home/user/workspace/r6/kit/redraw/LEDGER.tsv'
def nt(t):
    t = re.sub(r'\s+', ' ', t.strip().lower())
    t = re.sub(r' take (\d+)', r'_t\1', t)
    t = re.sub(r'^(\S+) t(\d+)\b', r'\1_t\2', t)
    return t
def dims(s):
    m = re.search(r'(\d+)\s*x\s*(\d+)', s)
    return (m.group(1), m.group(2)) if m else s.strip()
def rd(p):
    raw = open(p, encoding='utf-8').read().replace('\r', '')
    return [l.split('\t') for l in raw.split('\n') if l.strip()]
def exports():
    E = {}
    for p in sorted(glob.glob(LIN + '*cards-sizes*.tsv')):
        rows = rd(p); h = rows[0]
        has_q2 = len(h) > 7 and h[7].startswith('Q2')
        for r in rows[1:]:
            r = r + [''] * 8
            if r[0].strip() == 'JR1': continue
            E[r[1].strip()] = dict(round=r[0].strip(), piece=r[2].strip(), take=r[3].strip(), size=r[4].strip(), q1=r[6].strip(), q2=r[7].strip() if has_q2 else None)
    return E
def states(p, grp_cards):
    """card -> result, from one states file. grp_cards(round, piece, take) gives the export cards of a group row."""
    rnd = os.path.basename(p).split('-')[0]
    rows = rd(p); h = rows[0]; out = {}; f = []
    if h[2] == 'real cards':
        for r in rows[1:]:
            r = r + [''] * 6
            piece, take, n, result, shows, nj = [x.strip() for x in r[:6]]
            g = grp_cards(rnd, piece, take)
            if len(g) != int(n):
                f.append('%s %s | %s: %s real cards in %s, %d in the cards export' % (rnd, piece, take, n, os.path.basename(p), len(g)))
            sh = set(re.findall(r'JR\w+-\d+', shows)); njc = set(re.findall(r'JR\w+-\d+', nj))
            for c in sorted((sh | njc) - set(g)):
                f.append('%s %s | %s: %s is named in %s and is not a card of that piece and take in the export' % (rnd, piece, take, c, os.path.basename(p)))
            for c in g:
                if c in out: f.append('%s %s stands under two rows of %s' % (rnd, c, os.path.basename(p)))
                out[c] = 'shows' if c in sh else ('not judged' if c in njc else 'clear')
    elif h[-1] == 'card':
        for r in rows[1:]:
            out[r[-1].strip()] = r[3].strip()
            out['@' + r[-1].strip()] = (r[0].strip(), r[1].strip(), r[2].strip(), r[4].strip(), r[5].strip())
    else:
        for r in rows[1:]:
            piece, take, size, result = [x.strip() for x in r[:4]]
            g = [c for c in grp_cards(rnd, piece, take) if dims(EXP[c]['size']) == dims(size)]
            if len(g) != 1:
                f.append('%s %s | %s | %s: %d cards of that piece, take and size in the export' % (rnd, piece, take, size, len(g)))
            for c in g: out[c] = result
    return out, f
EXP = {}
def main(table_path, report_path=None):
    global EXP
    T = read_table(table_path); EXP = exports(); f = []
    bycard = {d['card']: d for d in T}
    bygrp = collections.defaultdict(list)
    for c, e in EXP.items(): bygrp[(e['round'], e['piece'], e['take'])].append(c)
    grp_cards = lambda rnd, piece, take: bygrp.get((rnd, piece, take), [])
    # 1. each export card against its table row
    for c, e in sorted(EXP.items()):
        d = bycard.get(c)
        if d is None:
            f.append('%s (%s, %s): a real card of the export, not in the table' % (c, e['piece'], e['take'])); continue
        if d['round'] != e['round']: f.append('%s: round %s in the export, %s in the table' % (c, e['round'], d['round']))
        ep = e['piece'].split(' ')
        epiece = ep[0] if len(ep) == 2 and nt(ep[1]) == nt(e['take']) else e['piece']
        if d['piece'] != epiece: f.append('%s: piece %s in the export, %s in the table' % (c, e['piece'], d['piece']))
        a, b = nt(e['take']), nt(d['take'])
        if not a.startswith(b) or (len(a) > len(b) and a[len(b)] not in ' ;'):
            f.append('%s: take %s in the export, %s in the table' % (c, e['take'], d['take']))
        elif a != b and not d['lay']:
            f.append('%s: the export names a variant (%s) and the lay cell of the table is empty' % (c, e['take']))
        if dims(d['size_or_exclusions']) != dims(e['size']): f.append('%s: size %s in the export, %s in the table' % (c, e['size'], d['size_or_exclusions']))
        if d['q1'] != e['q1']: f.append('%s: Q1 %r in the export, %r in the table' % (c, e['q1'], d['q1']))
        if e['q2'] is not None and d['q2'] != e['q2']: f.append('%s: Q2 %r in the export, %r in the table' % (c, e['q2'], d['q2']))
    # 2. results, binding and strict
    rounds_states = set(); seen = set()
    for p in sorted(glob.glob(LIN + 'JR*-RESULT-states.tsv')):
        rnd = os.path.basename(p).split('-')[0]; rounds_states.add(rnd)
        res, ff = states(p, grp_cards); f += ff
        sp = p.replace('-states.tsv', '-states-strict.tsv')
        sres = None
        if os.path.exists(sp):
            sres, ff = states(sp, grp_cards); f += ff
        for c, want in sorted(res.items()):
            if c.startswith('@'): continue
            seen.add(c); d = bycard.get(c)
            if d is None:
                f.append('%s: scored in %s, not in the table' % (c, os.path.basename(p))); continue
            if d['binding'] != want: f.append('%s: %s gives %s, the table says %s' % (c, os.path.basename(p), want, d['binding']))
            if '@' + c in res:
                piece, take, size, q1, q2 = res['@' + c]
                if d['piece'] != piece or nt(d['take']) != nt(take): f.append('%s: %s has %s / %s, the table %s / %s' % (c, os.path.basename(p), piece, take, d['piece'], d['take']))
                if dims(d['size_or_exclusions']) != dims(size): f.append('%s: size %s in %s, %s in the table' % (c, size, os.path.basename(p), d['size_or_exclusions']))
                if d['q1'] != q1 or d['q2'] != q2: f.append('%s: Q1 / Q2 %r / %r in %s, %r / %r in the table' % (c, q1, q2, os.path.basename(p), d['q1'], d['q2']))
            if sres is not None:
                if c not in sres: f.append('%s: not in %s' % (c, os.path.basename(sp)))
                elif d['strict'] != sres[c]: f.append('%s: %s gives strict %s, the table says %s' % (c, os.path.basename(sp), sres[c], d['strict']))
            elif d['strict'] != d['binding']:
                f.append('%s: round %s has no strict export and the table gives a strict result (%s) that is not the binding one (%s)' % (c, rnd, d['strict'], d['binding']))
    for c in sorted(set(EXP) - seen): f.append('%s: a card of the export under no row of a states file' % c)
    for d in T:
        if d['card'] not in seen: f.append('%s: in the table (%s, %s) and scored in no states file' % (d['card'], d['piece'], d['take']))
        if not d['card'].startswith(d['round'] + '-'): f.append('%s: the card name does not begin with its round %s' % (d['card'], d['round']))
        if d['binding'] not in ('clear', 'shows', 'not judged') or d['strict'] not in ('clear', 'shows', 'not judged'):
            f.append('%s: a result word that is none of clear, shows, not judged (%s / %s)' % (d['card'], d['binding'], d['strict']))
    # 3. the entry of each card against the ledger's take rows
    L = rd(LEDGER); pairs = {(r[1].strip(), nt(r[6])) for r in L[1:] if r[0] == 'take'}
    known = {t for _, t in pairs}; epiece = {r[1].strip(): r[2].strip() for r in L[1:] if r[0] == 'entry'}
    for d in T:
        if nt(d['take']) in known:
            if (d['entry'], nt(d['take'])) not in pairs:
                f.append('%s: the ledger has no take row %s under entry %s' % (d['card'], d['take'], d['entry']))
        elif epiece.get(d['entry']) != d['piece']:      # a take the ledger does not know (a bought piece): the entry's own piece must be the card's
            f.append('%s: take %s is no take of the ledger, and entry %s is %s in the ledger, not %s' % (d['card'], d['take'], d['entry'], epiece.get(d['entry']), d['piece']))
    byround = collections.Counter(d['round'] for d in T)
    info = 'cards %d; rounds %d; entries %d; binding %s; strict differs on %d; export cards %d; cards scored in a states file %d' % (len(T), len(byround), len({d['entry'] for d in T}),
            dict(collections.Counter(d['binding'] for d in T)), sum(1 for d in T if d['strict'] != d['binding']), len(EXP), len(seen))
    if report_path:
        B = {r[1] for r in rd(report_path)[1:] if r[0] == 'B'}
        for e in sorted({d['entry'] for d in T} - B): f.append('entry %s of the table is not a part B code of the report' % e)
        info += '; part B codes with a card %d of %d' % (len({d['entry'] for d in T} & B), len(B))
    return info, f
def _selftest(table_path):
    import tempfile
    raw = open(table_path, encoding='utf-8').read(); lines = raw.split('\n')
    def col(line, name, val):
        c = line.split('\t'); c[COLS.index(name)] = val; return '\t'.join(c)
    idx = {l.split('\t')[4]: i for i, l in enumerate(lines) if l and i}
    pick = lambda card: idx[card]
    cases = []
    def case(name, fn):
        L = list(lines); fn(L); cases.append((name, '\n'.join(L)))
    case('a clear card turned to shows (JR10-001)', lambda L: L.__setitem__(pick('JR10-001'), col(L[pick('JR10-001')], 'binding', 'shows')))
    case('a shows card turned to clear (JR14-002)', lambda L: L.__setitem__(pick('JR14-002'), col(L[pick('JR14-002')], 'binding', 'clear')))
    case('a card under another piece (JR10-002)', lambda L: L.__setitem__(pick('JR10-002'), col(L[pick('JR10-002')], 'piece', 'plate.row.selected')))
    case('a size changed (JR19-016 1809 to 1890)', lambda L: L.__setitem__(pick('JR19-016'), L[pick('JR19-016')].replace('1809 x 159', '1890 x 159')))
    case('a card left out (JR17-014)', lambda L: L.pop(pick('JR17-014')))
    case('a strict result dropped (JR19-016)', lambda L: L.__setitem__(pick('JR19-016'), col(L[pick('JR19-016')], 'strict', 'clear')))
    case('a strict result invented where no strict export is (JR10-001)', lambda L: L.__setitem__(pick('JR10-001'), col(L[pick('JR10-001')], 'strict', 'not judged')))
    case('a card filed under another entry (JR14-002 to 2.9)', lambda L: L.__setitem__(pick('JR14-002'), col(L[pick('JR14-002')], 'entry', '2.9')))
    case('a take changed (JR13-016 t2 to t1)', lambda L: L.__setitem__(pick('JR13-016'), col(L[pick('JR13-016')], 'take', 'RT5a_t1')))
    case('a variant lay emptied (JR14-002)', lambda L: L.__setitem__(pick('JR14-002'), col(L[pick('JR14-002')], 'lay', '')))
    case('a Q1 result changed (JR10-002)', lambda L: L.__setitem__(pick('JR10-002'), col(L[pick('JR10-002')], 'q1', 'does not show')))
    case('a bought card filed under another entry (JR1b-003 A1.4 to A1.3)', lambda L: L.__setitem__(pick('JR1b-003'), col(L[pick('JR1b-003')], 'entry', 'A1.3')))
    case('a JR17 card moved to another piece (JR17-025)', lambda L: L.__setitem__(pick('JR17-025'), col(L[pick('JR17-025')], 'piece', 'icon.achievement.all_six_ablaze')))
    tmp = tempfile.mkdtemp(dir='/dev/shm'); caught = 0
    for name, body in cases:
        p = os.path.join(tmp, 't.tsv'); open(p, 'w', encoding='utf-8').write(body)
        try:
            info, f = main(p)
        except AssertionError as e:
            f = ['assert: %s' % e]
        base = BASE
        new = [x for x in f if x not in base]
        print('  %-62s %s' % (name, 'CAUGHT (%d new): %s' % (len(new), new[0][:110]) if new else 'MISSED'))
        caught += bool(new)
    print('self-test: %d of %d made-up faults caught' % (caught, len(cases)))
BASE = []
if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == '--selftest':
        info, BASE = main(sys.argv[2]); _selftest(sys.argv[2])
    else:
        info, f = main(*sys.argv[1:3])
        print(info)
        for x in f[:int(os.environ.get('SHOW', '40'))]: print('  -', x[:240])
        print('FINDINGS', len(f))
