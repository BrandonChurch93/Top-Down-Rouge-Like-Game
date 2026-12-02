#!/usr/bin/env python3
"""bdiff.py <older build> <newer build> [outdir]
The difference between two copies of the writer's build, file by file, row by row, line by line.
Writes <outdir>/bdiff.tsv (file, what, place, older, newer). My own script; nothing of the writer's is run."""
import sys, os, hashlib, difflib, re, collections
from lib import tsv, write_tsv
A, B = sys.argv[1].rstrip('/'), sys.argv[2].rstrip('/')
out = sys.argv[3] if len(sys.argv) > 3 else 'out_' + os.path.basename(B)
os.makedirs(out, exist_ok=True)
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def cut(s, n=260): return s if len(s) <= n else s[:n] + ' [...]'
rows = []
names = sorted((set(os.listdir(A)) | set(os.listdir(B))) - {'COPIED_AT.txt'})
same = diff = 0
for f in names:
    pa, pb = os.path.join(A, f), os.path.join(B, f)
    if not (os.path.isfile(pa) or os.path.isfile(pb)): continue
    if not os.path.isfile(pa): rows.append([f, 'file only in the newer', '', '', '%d bytes' % os.path.getsize(pb)]); diff += 1; continue
    if not os.path.isfile(pb): rows.append([f, 'file only in the older', '', '%d bytes' % os.path.getsize(pa), '']); diff += 1; continue
    ha, hb = sha(pa), sha(pb)
    if ha == hb: rows.append([f, 'byte-equal', '', ha[:16], hb[:16]]); same += 1
    else: rows.append([f, 'differs', '', '%s, %d bytes' % (ha[:16], os.path.getsize(pa)), '%s, %d bytes' % (hb[:16], os.path.getsize(pb))]); diff += 1
print('files: byte-equal %d, differ or stand in one only %d' % (same, diff))
for r in rows:
    if r[1] != 'byte-equal': print('  ', r[0], '|', r[1], '|', r[3], '|', r[4])
# cues.tsv, by id and column
ca = {r['id']: r for r in tsv(os.path.join(A, 'cues.tsv'))}; cb = {r['id']: r for r in tsv(os.path.join(B, 'cues.tsv'))}
gone = [i for i in ca if i not in cb]; new = [i for i in cb if i not in ca]; chg = collections.Counter()
for i in gone: rows.append(['cues.tsv', 'row gone', i, cut(ca[i]['name']), ''])
for i in new: rows.append(['cues.tsv', 'row new', i, '', cut(cb[i]['name'])])
for i in ca:
    if i in cb:
        for k in ca[i]:
            if ca[i][k] != cb[i].get(k):
                chg[k] += 1; rows.append(['cues.tsv', 'cell changed: ' + k, i, cut(ca[i][k]), cut(cb[i].get(k, ''))])
print('cues.tsv: rows %d -> %d; gone %d, new %d; cells changed %d %s' % (len(ca), len(cb), len(gone), len(new), sum(chg.values()), dict(chg) or ''))
# music.tsv
if os.path.exists(os.path.join(A, 'music.tsv')) and os.path.exists(os.path.join(B, 'music.tsv')):
    ma = [tuple(r.values()) for r in tsv(os.path.join(A, 'music.tsv'))]; mb = [tuple(r.values()) for r in tsv(os.path.join(B, 'music.tsv'))]
    print('music.tsv: rows %d -> %d; rows that differ %d' % (len(ma), len(mb), len(set(ma) ^ set(mb))))
# coverage.tsv, whole rows as a multiset
def cov(p): return [tuple(r[k] for k in ('thing', 'kind', 'group', 'plan_ref', 'reader_row', 'cue_ids', 'note')) for r in tsv(os.path.join(p, 'coverage.tsv'))]
va, vb = cov(A), cov(B)
ka, kb = collections.Counter(va), collections.Counter(vb)
og = list((ka - kb).elements()); on = list((kb - ka).elements())
# pair the rows that keep thing, kind and reader row: changed, not gone and new
byk = collections.defaultdict(list)
for r in on: byk[(r[0], r[1], r[4])].append(r)
g2 = []; changed = 0
for r in og:
    k = (r[0], r[1], r[4])
    if byk[k]:
        n = byk[k].pop(0); changed += 1
        for j, col in enumerate(('thing', 'kind', 'group', 'plan_ref', 'reader_row', 'cue_ids', 'note')):
            if r[j] != n[j]: rows.append(['coverage.tsv', 'cell changed: ' + col, cut(r[0], 120) + ' (' + r[4] + ')', cut(r[j]), cut(n[j])])
    else: g2.append(r)
n2 = [r for v in byk.values() for r in v]
for r in g2: rows.append(['coverage.tsv', 'row gone', cut(r[0], 160), '%s | %s | %s | %s' % (r[1], r[4], r[5], cut(r[3], 120)), ''])
for r in n2: rows.append(['coverage.tsv', 'row new', cut(r[0], 160), '', '%s | %s | %s | %s' % (r[1], r[4], r[5], cut(r[3], 120))])
def cls(v):
    c = collections.Counter()
    for r in v:
        c['events' if r[1] == 'event' else 'members'] += 1
        c['with a sound' if r[5].strip() else ('left out' if r[6].startswith('left out') else ('rule of play' if 'rule of play' in r[6] else 'no answer'))] += 1
    return c
xa, xb = cls(va), cls(vb)
print('coverage.tsv: rows %d -> %d; gone %d, new %d, changed in a cell %d' % (len(va), len(vb), len(g2), len(n2), changed))
for k in ('events', 'members', 'with a sound', 'rule of play', 'left out', 'no answer'):
    print('   %-14s %5d -> %5d' % (k, xa[k], xb[k])); rows.append(['coverage.tsv', 'count: ' + k, '', xa[k], xb[k]])
rows.append(['coverage.tsv', 'count: rows', '', len(va), len(vb)])
for r in g2[:12]: print('   gone:', cut(r[0], 110), '|', r[1], r[4], r[5])
for r in n2[:12]: print('   new :', cut(r[0], 110), '|', r[1], r[4], r[5])
# SOUND.md line by line
sa = open(os.path.join(A, 'SOUND.md'), encoding='utf-8').read().split('\n'); sb = open(os.path.join(B, 'SOUND.md'), encoding='utf-8').read().split('\n')
def head(S, i):
    for j in range(i, -1, -1):
        if S[j].startswith('#'): return S[j].lstrip('# ')[:60]
    return ''
def mid(x, y):
    p = 0
    while p < min(len(x), len(y)) and x[p] == y[p]: p += 1
    q = 0
    while q < min(len(x), len(y)) - p and x[-1 - q] == y[-1 - q]: q += 1
    p0 = max(0, p - 40)
    return cut('[col %d] ' % (p + 1) + x[p0:len(x) - q + 20], 420), cut('[col %d] ' % (p + 1) + y[p0:len(y) - q + 20], 420)
nch = 0; secs = collections.Counter()
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, sa, sb, autojunk=False).get_opcodes():
    if tag == 'equal': continue
    if tag == 'replace' and i2 - i1 == j2 - j1:
        for d in range(i2 - i1):
            x, y = mid(sa[i1 + d], sb[j1 + d]); nch += 1; secs[head(sb, j1 + d)] += 1
            rows.append(['SOUND.md', 'line changed', 'line %d -> %d, %s' % (i1 + d + 1, j1 + d + 1, head(sb, j1 + d)), x, y])
    else:
        for d in range(i1, i2): nch += 1; secs[head(sa, d)] += 1; rows.append(['SOUND.md', 'line gone', 'line %d, %s' % (d + 1, head(sa, d)), cut(sa[d], 420), ''])
        for d in range(j1, j2): nch += 1; secs[head(sb, d)] += 1; rows.append(['SOUND.md', 'line new', 'line %d, %s' % (d + 1, head(sb, d)), '', cut(sb[d], 420)])
print('SOUND.md: lines %d -> %d; lines changed, gone or new %d' % (len(sa), len(sb), nch))
for k, v in secs.most_common(30): print('   %3d  %s' % (v, k))
write_tsv(os.path.join(out, 'bdiff.tsv'), ['file', 'what', 'place', 'older', 'newer'], rows)
print('written:', os.path.join(out, 'bdiff.tsv'), len(rows), 'rows')
