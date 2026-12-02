#!/usr/bin/env python3
# chg.py <dir> <dir before> [file ...]: prints every line of the 16 files that was added, changed or removed since <dir before>,
# old line and new line whole, and inside a changed line the words that came in (+) and went out (-). Reads only the two folders.
import sys, os, difflib, re
d, b = sys.argv[1], sys.argv[2]
files = sys.argv[3:] or ['AGENTS.md', 'config/showcase.json'] + ['kit/' + f for f in sorted(os.listdir(d + '/kit')) if f.endswith(('.md', '.json'))] + ['kit/addenda/README.md']
tot = {'changed': 0, 'added': 0, 'removed': 0}
def words(a, c):
    aw, cw = re.findall(r'\S+', a), re.findall(r'\S+', c)
    sm = difflib.SequenceMatcher(None, aw, cw, autojunk=False); out = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag in ('replace', 'delete'): out.append('    - ' + ' '.join(aw[i1:i2]))
        if tag in ('replace', 'insert'): out.append('    + ' + ' '.join(cw[j1:j2]))
    return out
for f in files:
    A = open(os.path.join(b, f), encoding='utf-8').read().split('\n'); C = open(os.path.join(d, f), encoding='utf-8').read().split('\n')
    sm = difflib.SequenceMatcher(None, A, C, autojunk=False); n = 0
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal': continue
        if n == 0: print(f'\n##### {f}: {len(A)} -> {len(C)} lines')
        n += 1
        if tag == 'replace' and i2 - i1 == j2 - j1:
            for k in range(i2 - i1):
                tot['changed'] += 1
                print(f'\n== {f} line {j1+k+1} (was {i1+k+1}) CHANGED\n  OLD: {A[i1+k]}\n  NEW: {C[j1+k]}')
                print('\n'.join(words(A[i1+k], C[j1+k])))
        else:
            for k in range(i1, i2): tot['removed'] += 1; print(f'\n== {f} old line {k+1} REMOVED\n  OLD: {A[k]}')
            for k in range(j1, j2): tot['added'] += 1; print(f'\n== {f} line {k+1} ADDED\n  NEW: {C[k]}')
print('\nlines changed, added, removed:', tot)
