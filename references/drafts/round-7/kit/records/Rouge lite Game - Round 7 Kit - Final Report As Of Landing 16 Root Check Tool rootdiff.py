#!/usr/bin/env python3
"""rootdiff.py - root, Dec 1 2026. Root's own list, made by code, of every difference between two drafts of the report set.
usage: rootdiff.py <out.tsv> <old.md> <new.md> [...pairs]; a pair of .md files is compared line by line, a pair of .tsv files cell by cell
(rows joined by their key cells; an added or dropped column is one row per cell). Reads the drafts only; writes <out.tsv>."""
import sys, difflib, os
def md_rows(a, b):
    A = open(a, encoding='utf-8').read().split('\n'); B = open(b, encoding='utf-8').read().split('\n')
    out = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag == 'equal': continue
        if tag == 'replace' and i2 - i1 == j2 - j1:
            for k in range(i2 - i1): out.append(('line changed', 'line %d' % (j1 + k + 1), '-', A[i1 + k], B[j1 + k]))
        else:
            for k in range(i1, i2): out.append(('line dropped', 'old line %d' % (k + 1), '-', A[k], ''))
            for k in range(j1, j2): out.append(('line added', 'line %d' % (k + 1), '-', '', B[k]))
    return out
def tsv_rows(a, b, nkey):
    A = [l.split('\t') for l in open(a, encoding='utf-8').read().split('\n') if l != '']
    B = [l.split('\t') for l in open(b, encoding='utf-8').read().split('\n') if l != '']
    ha, hb = A[0], B[0]; out = []
    key = lambda r: ' | '.join(r[:nkey])
    ka = {}; 
    for r in A[1:]:
        assert key(r) not in ka, 'key twice in %s: %s' % (a, key(r)); ka[key(r)] = r
    kb = {}
    for r in B[1:]:
        assert key(r) not in kb, 'key twice in %s: %s' % (b, key(r)); kb[key(r)] = r
    n = min(len(ha), len(hb))
    for i in range(n):
        if ha[i] != hb[i]: out.append(('header cell changed', 'header', 'column %d' % (i + 1), ha[i], hb[i]))
    for i in range(n, len(hb)): out.append(('column added', 'header', hb[i], '', hb[i]))
    for i in range(n, len(ha)): out.append(('column dropped', 'header', ha[i], ha[i], ''))
    for k, r in kb.items():
        if k not in ka:
            out.append(('row added', k, '-', '', '\\t'.join(r))); continue
        o = ka[k]
        for i in range(n):
            if o[i] != r[i]: out.append(('cell changed', k, hb[i], o[i], r[i]))
        for i in range(n, len(hb)): out.append(('column added', k, hb[i], '', r[i]))
        for i in range(n, len(ha)): out.append(('column dropped', k, ha[i], o[i], ''))
    for k in ka:
        if k not in kb: out.append(('row dropped', k, '-', '\\t'.join(ka[k]), ''))
    if [key(r) for r in A[1:] if key(r) in kb] != [key(r) for r in B[1:] if key(r) in ka]:
        out.append(('row order changed', '-', '-', '', ''))
    return out
def main(outp, pairs, nkeys):
    rows = []; counts = []
    for (a, b), nk in zip(pairs, nkeys):
        r = md_rows(a, b) if b.endswith('.md') else tsv_rows(a, b, nk)
        counts.append((os.path.basename(b), len(r)))
        rows += [(os.path.basename(a), os.path.basename(b)) + x for x in r]
    with open(outp, 'w', encoding='utf-8') as f:
        f.write('old file\tnew file\tkind\trow key or line\tcolumn\told\tnew\n')
        for r in rows:
            assert all('\t' not in c and '\n' not in c for c in r), r[:4]
            f.write('\t'.join(r) + '\n')
    return rows, counts
if __name__ == '__main__':
    outp = sys.argv[1]; rest = sys.argv[2:]
    pairs = [(rest[i], rest[i + 1]) for i in range(0, len(rest), 2)]
    nkeys = [3 if ('PATH-TO-DONE' in b or 'K-PATHS' in b) else 2 for a, b in pairs]
    rows, counts = main(outp, pairs, nkeys)
    import collections
    for name, n in counts: print('%-44s %d' % (name, n))
    c = collections.Counter((r[1], r[2]) for r in rows)
    for k, v in sorted(c.items()): print('   %-44s %-22s %d' % (k[0], k[1], v))
    print('rows written', len(rows))
