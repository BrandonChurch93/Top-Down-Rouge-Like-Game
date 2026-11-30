#!/usr/bin/env python3
"""Score the C1 blind reading (Round 6, list item C1).
Three readers each answered inside / on / outside for 225 numbered cells.
A cell passes only when all three readers match the key. '?' marks an unsure answer and is scored as answered.
Run: python3 score_c1_blind.py <key.json> <reader1.txt> <reader2.txt> <reader3.txt> <out_dir>
"""
import json, sys, re, collections, csv, os
key = json.load(open(sys.argv[1]))
readers = sys.argv[2:5]
out = sys.argv[5]
os.makedirs(out, exist_ok=True)
K = {c['n']: c for c in key}
def load(p):
    a = {}
    for line in open(p, encoding='utf-8'):
        line = line.strip()
        if not line: continue
        m = re.match(r'^(\d+)[\s.:,)\-]+(inside|on|outside)\b\s*(\?)?', line, re.I)
        if not m: raise SystemExit(f'unreadable line in {p}: {line!r}')
        a[int(m.group(1))] = (m.group(2).lower(), bool(m.group(3)) or line.endswith('?'))
    return a
R = [load(p) for p in readers]
names = ['reader_1', 'reader_2', 'reader_3']
for i, a in enumerate(R):
    missing = sorted(set(K) - set(a)); extra = sorted(set(a) - set(K))
    if missing or extra: raise SystemExit(f'{names[i]}: missing {missing[:10]} extra {extra[:10]}')
rows = []
for n in sorted(K):
    c = K[n]; ans = [R[i][n][0] for i in range(3)]; uns = [R[i][n][1] for i in range(3)]
    ok = [x == c['answer'] for x in ans]
    rows.append(dict(n=n, page=c['page'], mark=c['mark'], mark_name=c['mark_name'], floor=c['floor'], rig=c['rig'],
                     point=c['point'], anchor_depth_px=c['anchor_depth_px'], plate_cell=c['plate_cell'], key=c['answer'],
                     r1=ans[0], r2=ans[1], r3=ans[2], unsure=sum(uns), correct=sum(ok), all_three=all(ok)))
with open(os.path.join(out, 'C1_blind_scored.csv'), 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
def tally(keyf, sel=lambda r: True):
    t = collections.OrderedDict()
    for r in rows:
        if not sel(r): continue
        k = keyf(r); a = t.setdefault(k, [0, 0, 0, 0, 0]); a[0] += 1; a[1] += r['all_three']
        a[2] += r['r1'] == r['key']; a[3] += r['r2'] == r['key']; a[4] += r['r3'] == r['key']
    return t
L = []
tot = len(rows); p3 = sum(r['all_three'] for r in rows)
L.append(f'# C1 blind reading, scored\n')
L.append(f'Cells: {tot}. All three readers correct: {p3} of {tot} ({100*p3/tot:.1f}%). Cells with at least one wrong reader: {tot-p3}.')
for i in range(3):
    c = sum(r[f"r{i+1}"] == r['key'] for r in rows); u = sum(R[i][n][1] for n in K)
    L.append(f'- {names[i]}: {c} of {tot} correct ({100*c/tot:.1f}%), {u} answers marked unsure.')
pc = [r for r in rows if r['plate_cell']]; npc = [r for r in rows if not r['plate_cell']]
L.append(f'\nPlate cells (the 180 cells of the plate; rim and inside): {sum(r["all_three"] for r in pc)} of {len(pc)} read correctly by all three.')
L.append(f'Outside cells added so the answer is not always inside or on: {sum(r["all_three"] for r in npc)} of {len(npc)} read correctly by all three.')
def table(title, t):
    L.append(f'\n## {title}\n\n| | cells | all three correct | reader 1 | reader 2 | reader 3 |\n|---|---|---|---|---|---|')
    for k, a in t.items(): L.append(f'| {k} | {a[0]} | {a[1]} | {a[2]} | {a[3]} | {a[4]} |')
table('By the true answer', tally(lambda r: r['key']))
table('By floor', tally(lambda r: r['floor']))
table('By rig', tally(lambda r: r['rig']))
table('By floor and true answer', tally(lambda r: f"{r['floor']} / {r['key']}"))
table('By mark', tally(lambda r: f"{r['mark']} {r['mark_name']}"))
table('By point', tally(lambda r: r['point']))
conf = collections.Counter()
for r in rows:
    for i in range(3): conf[(r['key'], r[f'r{i+1}'])] += 1
L.append('\n## What was said against what was true (all three readers, 675 answers)\n\n| true | said inside | said on | said outside |\n|---|---|---|---|')
for k in ('inside', 'on', 'outside'): L.append(f"| {k} | {conf[(k,'inside')]} | {conf[(k,'on')]} | {conf[(k,'outside')]} |")
L.append('\n## Cells not read correctly by all three\n\n| n | page | mark | floor | rig | point | depth px | true | reader 1 | reader 2 | reader 3 |\n|---|---|---|---|---|---|---|---|---|---|---|')
for r in rows:
    if not r['all_three']:
        L.append(f"| {r['n']} | {r['page']} | {r['mark']} {r['mark_name']} | {r['floor']} | {r['rig']} | {r['point']} | {r['anchor_depth_px']} | {r['key']} | {r['r1']} | {r['r2']} | {r['r3']} |")
open(os.path.join(out, 'C1_blind_scored.md'), 'w').write('\n'.join(L) + '\n')
json.dump(dict(cells=tot, all_three=p3, per_reader=[sum(r[f"r{i+1}"] == r['key'] for r in rows) for i in range(3)],
               plate_cells=len(pc), plate_all_three=sum(r['all_three'] for r in pc),
               other_cells=len(npc), other_all_three=sum(r['all_three'] for r in npc)), open(os.path.join(out, 'C1_blind_scored.json'), 'w'), indent=1)
print('\n'.join(L[:9]))
