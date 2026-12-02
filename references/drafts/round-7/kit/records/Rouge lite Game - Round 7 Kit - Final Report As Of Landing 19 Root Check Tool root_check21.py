#!/usr/bin/env python3
"""root_check21.py - root's own check of painter_ab's hand-in PAB-REDRAW-42 (r6/kit/out/pab70/) before landing 21.
Read only. Run from /home/user/workspace with python3 -B. Prints findings; writes nothing."""
import collections, csv, difflib, hashlib, io, os, re, sys
W = '/home/user/workspace/'
P = 'r6/kit/out/pab70/'
rb = lambda p: open(W + p, 'rb').read()
rt = lambda p: rb(p).decode('utf-8')
sha = lambda b: hashlib.sha256(b).hexdigest()
F = []
def chk(ok, what):
    print(('ok    ' if ok else 'FAULT ') + what)
    if not ok: F.append(what)
def tab(b):
    r = list(csv.reader(io.StringIO(b.decode('utf-8')), delimiter='\t', quoting=csv.QUOTE_NONE))
    return r[0], r[1:]
# a. his sums
sums = [l.split('  ', 1) for l in rt(P + 'SHA256SUMS').splitlines() if l.strip()]
chk(len(sums) == 14 and all(sha(rb(P + n)) == h for h, n in sums), 'a. SHA256SUMS: 14 files, all equal')
# b. the data table against the landed one of landing 16
RD = 'r6/kit/out/root_r17/land_r17b/Rouge lite Game - Round 7 Kit - Final Report As Of Landing 16 painter_ab - Data.tsv'
h0, r0 = tab(rb(RD)); h1, r1 = tab(rb(P + 'FINAL-KIT-REPORT-DRAFT22.tsv'))
print('   data rows: landed', len(r0), 'draft 22', len(r1), '; columns', len(h0), len(h1), 'same header' if h0 == h1 else 'HEADER DIFFERS')
k0 = {(x[0], x[1]): x for x in r0}; k1 = {(x[0], x[1]): x for x in r1}
chk(len(k0) == len(r0) and len(k1) == len(r1), 'b. data keys (part, code) unique in both')
chk([tuple(x[:2]) for x in r0] == [tuple(x[:2]) for x in r1[:len(r0)]], 'b. the 167 landed rows keep their order and keys')
extra = [x for x in r1 if (x[0], x[1]) not in k0]
print('   rows added in draft 22:', len(extra), [(x[0], x[1], x[3]) for x in extra][:10])
bi = h0.index('bin')
moved = [(k, k0[k][bi], k1[k][bi]) for k in k0 if k in k1 and k0[k][bi] != k1[k][bi]]
chk(not moved, 'b. no bin differs from the landed data table (%d)' % len(moved))
dc = collections.Counter()
for k in k0:
    if k in k1:
        for i, c in enumerate(h0):
            if i < len(k1[k]) and i < len(h1) and k0[k][i] != k1[k][h1.index(c)] if c in h1 else True:
                dc[c] += 1
print('   cells that differ from the landed table, by column:', dict(dc))
A = [x for x in r1 if x[0] == 'A']; B = [x for x in r1 if x[0] == 'B']
ca = collections.Counter(x[bi] for x in A); cb = collections.Counter(x[bi] for x in B)
chk(len(A) == 31 and (ca['passed'], ca['fault'], ca['not judged']) == (6, 10, 15), 'b. A rows 31 = 6 / 10 / 15')
chk(len(B) == 136 and (cb['passed'], cb['fault'], cb['not judged']) == (0, 15, 121), 'b. B rows 136 = 0 / 15 / 121')
chk(set(x[bi] for x in r1) <= {'passed', 'fault', 'not judged', 'not binned', '-'} , 'b. bins used: %s' % sorted(set(x[bi] for x in r1)))
# c. the page against the landed page
RM = 'r6/kit/out/root_r17/land_r17b/Rouge lite Game - Round 7 Kit - Final Report As Of Landing 16 painter_ab.md'
m0 = rt(RM).split('\n'); m1 = rt(P + 'FINAL-KIT-REPORT-DRAFT22.md').split('\n')
sm = difflib.SequenceMatcher(None, m0, m1, autojunk=False)
rem = add = 0; removed = []
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag in ('replace', 'delete'): rem += i2 - i1; removed += m0[i1:i2]
    if tag in ('replace', 'insert'): add += j2 - j1
print('   page lines: landed', len(m0), 'draft 22', len(m1), '; landed lines not kept as they were', rem, '; lines new or changed', add)
for l in removed[:40]:
    print('      - ' + l[:150])
md = '\n'.join(m1)
q22 = 'An owed measure is read on the picture my composer lays, and on no other. A pilot take that the composer does not lay keeps its reading as history and moves no bin.'
chk(q22 in md, 'c. Planner Mail 22 point 4, word for word')
chk('A count is not an approval' in md and 'Only Brandon approves a look' in md, 'c. the two standing lines')
for h in ('2aec0915f7f8dec012e843b399abbd59adc56d65500cf3486c35959a75a7214a',):
    chk(h in md, 'c. names pass 16 by its sha256')
tw = ['K01', 'K02', 'K03', 'K06', 'K07', 'K17', 'K18', 'K20', 'K21', 'K22', 'K29', 'K30']
hit = [l for l in m1 if all(k in l for k in ('K01', 'K18', 'K22')) and ('twelve' in l.lower() or '12' in l)]
chk(bool(hit), 'c. the cutter\'s twelve are named beside the nine (%d lines)' % len(hit))
for l in hit[:2]: print('      > ' + l[:400])
ap = [l for l in m1 if re.search(r'approved|approves|approval', l)]
bad = [l for l in ap if re.search(r'Brandon (has )?approved|approved by Brandon', l) and not re.search(r'not|never|no |nothing|only', l, re.I)]
chk(not bad, 'c. no line says Brandon approved a look (%d lines with the word, %d suspect)' % (len(ap), len(bad)))
for l in bad[:5]: print('      ? ' + l[:300])
i = m1.index('## b. Pieces made since landing 16 that are not in the parts list')
j = next(k for k in range(i + 1, len(m1)) if m1[k].startswith('## '))
sec = m1[i:j]
print('   section b: %d lines; lines with "moves no bin": %d' % (len(sec), sum('moves no bin' in l for l in sec)))
for l in sec[1:14]: print('      | ' + l[:260])
# d. path to done
hp, rp = tab(rb(P + 'PATH-TO-DONE-L19.tsv'))
oc = collections.Counter(x[0] for x in rp)
chk(len(rp) == 142, 'd. path rows 142 (%d)' % len(rp)); print('   owners:', dict(oc))
# e. the plan
plan = rt(P + 'STAGE-PLAN-R21.md')
rows = re.findall(r'(?m)^\| (Rouge[^|]*?) \| `([0-9a-f]{64})` \| ([\d,]+) \| ([^|]*?) \| `([^`]*)` \|', plan)
on = set(rt('r6/kit/out/root_l19/RECORDS-NAMES-ON-MAIN-at-c672ecd2.txt').splitlines()) | set(os.listdir(W + 'r6/kit/out/root_l20/land_l20'))
tot = 0; okr = True
for n, h, b, px, pth in rows:
    d = rb('r6/kit/' + pth); tot += len(d)
    okr &= sha(d) == h and len(d) == int(b.replace(',', '')) and n not in on
chk(len(rows) == 15 and okr and tot == 4436174 and len({r[0].lower() for r in rows}) == 15, 'e. plan: 15 rows, sha256 and bytes equal the files, %s B, names new against main after landing 20' % format(tot, ','))
print('FINDINGS', len(F))
