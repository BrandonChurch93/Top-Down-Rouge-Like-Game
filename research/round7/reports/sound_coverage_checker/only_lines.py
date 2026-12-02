#!/usr/bin/env python3
"""only_lines.py <older build> <newer build> <outdir> <line> [<line> ...]
One test (ruling SND-23 of Project Planner, point 5): SOUND.md of the newer build differs from SOUND.md of the older
in the lines named and in no other. A line is the line number in the newer file. Writes <outdir>/only_lines.tsv."""
import sys, os, difflib, hashlib
from lib import write_tsv
A, B, out = sys.argv[1].rstrip('/'), sys.argv[2].rstrip('/'), sys.argv[3]
named = sorted(set(int(x) for x in sys.argv[4:]))
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
pa, pb = os.path.join(A, 'SOUND.md'), os.path.join(B, 'SOUND.md')
sa = open(pa, encoding='utf-8').read().split('\n'); sb = open(pb, encoding='utf-8').read().split('\n')
def head(S, i):
    for j in range(min(i, len(S) - 1), -1, -1):
        if S[j].startswith('#'): return S[j].lstrip('# ')[:70]
    return ''
def mid(x, y):
    p = 0
    while p < min(len(x), len(y)) and x[p] == y[p]: p += 1
    q = 0
    while q < min(len(x), len(y)) - p and x[-1 - q] == y[-1 - q]: q += 1
    return 'col %d: ' % (p + 1) + x[max(0, p - 30):len(x) - q + 10][:600], 'col %d: ' % (p + 1) + y[max(0, p - 30):len(y) - q + 10][:600]
rows = []; changed = []; gone = 0
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, sa, sb, autojunk=False).get_opcodes():
    if tag == 'equal': continue
    if tag == 'replace' and i2 - i1 == j2 - j1:
        for d in range(i2 - i1):
            x, y = mid(sa[i1 + d], sb[j1 + d]); n = j1 + d + 1; changed.append(n)
            rows.append([n, i1 + d + 1, 'changed', 'named' if n in named else 'NOT NAMED', head(sb, j1 + d), x, y])
    else:
        for d in range(i1, i2): gone += 1; rows.append(['', d + 1, 'gone', 'NOT NAMED', head(sa, d), sa[d][:600], ''])
        for d in range(j1, j2): changed.append(d + 1); rows.append([d + 1, '', 'new', 'named' if d + 1 in named else 'NOT NAMED', head(sb, d), '', sb[d][:600]])
for n in named:
    if n not in changed: rows.append([n, '', 'named and not changed', 'NAMED, NO DIFFERENCE', head(sb, n - 1), '', ''])
write_tsv(os.path.join(out, 'only_lines.tsv'), ['line_newer', 'line_older', 'what', 'named_by_the_writer', 'section', 'older', 'newer'], rows)
extra = [n for n in changed if n not in named]; missing = [n for n in named if n not in changed]
ok = not extra and not missing and not gone
print('SOUND.md older %s (%d lines, %d bytes) | newer %s (%d lines, %d bytes)' % (sha(pa), len(sa) - (sa[-1] == ''), os.path.getsize(pa), sha(pb), len(sb) - (sb[-1] == ''), os.path.getsize(pb)))
print('lines that differ: %d (%s) | named: %d (%s)' % (len(changed), ', '.join(map(str, changed)) or 'none', len(named), ', '.join(map(str, named)) or 'none'))
print('differ and not named: %d %s | named and not different: %d %s | lines gone: %d' % (len(extra), extra or '', len(missing), missing or '', gone))
print('THE TEST HOLDS' if ok else 'THE TEST DOES NOT HOLD')
for r in rows: print('  line %s | %s | %s | %s' % (r[0] or r[1], r[2], r[3], r[4]))
