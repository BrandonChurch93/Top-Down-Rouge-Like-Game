#!/usr/bin/env python3
"""stated.py <build> [outdir]: check 5, first half. Every code-marked passage in a STATED sentence of SOUND.md
sections 4.1 and 5 that names a plan file: do the words stand in that file, and at the line named?
Writes stated.tsv. Passages given to a web page are listed as `page` (not opened here)."""
import sys, os, re, glob
from lib import write_tsv
b = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else b.rstrip('/') + '_out'
from lib import PLAN
files = {}
for p in glob.glob(PLAN + '/**/*.md', recursive=True):
    files.setdefault(os.path.basename(p), []).append(p)
def nrm(s): return re.sub(r'\s+', ' ', s.replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"')).strip().lower()
def find(q, path):
    L = open(path, encoding='utf-8').read().split('\n'); qn = nrm(q)
    for i, l in enumerate(L, 1):
        if qn in nrm(l): return i
    return 0
S = open(os.path.join(b, 'SOUND.md'), encoding='utf-8').read().split('\n')
start = next(i for i, l in enumerate(S) if l.startswith('### 4.1')); end = next(i for i, l in enumerate(S) if l.startswith('## 6.'))
files.setdefault('PRACTICE.md', []).append('/home/user/workspace/dk_decisions/round7/sound_practice_researcher/PRACTICE.md')
rows = []
for i in range(start, end):
    l = S[i]
    if 'STATED' not in l: continue
    # split the line into sentences that start at a label
    parts = re.split(r'(?=\b(?:STATED|PROPOSAL|MEASURED|UNKNOWN)\b)', l)
    for part in parts:
        if not part.startswith('STATED'): continue
        named = [f for f in re.findall(r'`([A-Za-z0-9_/.-]+\.md)`', part)]
        quotes = [q for q in re.findall(r'`([^`]+)`', part) if not q.endswith('.md') and (' ' in q) and len(q) >= 12 and not q.startswith('###')]
        ln = [int(x) for x in re.findall(r'\blines? (\d+)', part)]
        page = bool(re.search(r'\]\(https?://', part))
        for q in quotes:
            if not named:
                if page: rows.append([i + 1, 'page', '', '', '', q[:140]]); continue
                other = None
                for fl in files.values():
                    for p in fl:
                        n = find(q, p)
                        if n: other = (os.path.relpath(p, PLAN), n); break
                    if other: break
                rows.append([i + 1, 'stands (the file is named by words, not by its name)' if other else 'NOT FOUND in the plan', other[0] if other else '', other[1] if other else '', '', q[:140]]); continue
            hit = None
            for f in named:
                for p in files.get(os.path.basename(f), []):
                    n = find(q, p)
                    if n: hit = (os.path.relpath(p, PLAN), n); break
                if hit: break
            if hit:
                ok = 'stands' if (not ln or hit[1] in ln or any(abs(hit[1] - x) <= 0 for x in ln)) else 'stands, at another line than named'
                rows.append([i + 1, ok, hit[0], hit[1], ' '.join(map(str, ln)), q[:140]])
            else:
                other = None
                for fl in files.values():
                    for p in fl:
                        n = find(q, p)
                        if n: other = (os.path.relpath(p, PLAN), n); break
                    if other: break
                if other: rows.append([i + 1, 'stands in another file than named', other[0], other[1], ' '.join(named), q[:140]])
                else: rows.append([i + 1, 'page' if page else 'NOT FOUND in the plan', ' '.join(named), '', ' '.join(map(str, ln)), q[:140]])
write_tsv(os.path.join(out, 'stated.tsv'), ['sound_md_line', 'result', 'plan_file', 'plan_line', 'named', 'words'], rows)
from collections import Counter
print('passages checked:', len(rows), dict(Counter(r[1] for r in rows)))
for r in rows:
    if r[1] not in ('stands', 'page'): print(' ', r[0], '|', r[1], '|', r[2], r[3], '| named:', r[4], '|', r[5][:110])
