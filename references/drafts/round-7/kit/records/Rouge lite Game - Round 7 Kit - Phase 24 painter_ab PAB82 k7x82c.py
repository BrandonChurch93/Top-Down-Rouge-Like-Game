# k7x82c.py: PAB82-B item 1. Row 32, line a., clause on the px keyed from m7, read in the maker's words:
# third file = m7 at shift (0,0) + an offset per channel that is the same for every keyed px of one column x and changes smoothly along x
# (step between neighbouring keyed columns at most 1 of 255; columns across a gap in x are not neighbours). Reads only; writes PAB82-ROW32-K7X.tsv under pab82/ only.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load82r32 import *
from collections import Counter
D, _, _ = load(JOBS['ROW32']); K = D['K7']; M7 = D['M7']; T3 = D['T3']; T = ['part\titem\tvalue\tlabel']
def t(i, v, lab='MEASURED'): T.append('a K7X\t%s\t%s\t%s' % (i, v, lab))
cols = np.nonzero(K.any(0))[0]
def read(A):
    d = A - M7; off = {}; bad = []; 
    for x in cols:
        ys = np.nonzero(K[:, x])[0]; dv = d[ys, x]; m = Counter(map(tuple, dv)).most_common(1)[0][0]; off[x] = np.array(m)
        for y, v in zip(ys, dv):
            if tuple(v) != m: bad.append((int(x), int(y)))
    steps = {c: [] for c in range(3)}; gaps = []
    for a, b in zip(cols[:-1], cols[1:]):
        if b != a + 1: gaps.append((int(a), int(b))); continue
        for c in range(3): steps[c].append((abs(int(off[b][c] - off[a][c])), int(a), int(b)))
    return off, bad, steps, gaps
def summ(steps): return {c: (max(s for s, _, _ in steps[c]), sum(1 for s, _, _ in steps[c] if s == 1), sum(1 for s, _, _ in steps[c] if s > 1)) for c in range(3)}
# plants: base = m7 + (-3,-6,-5) on all keyed px; P_a: one px set +1 off in G; P_b: base + 2 in B on columns >= x0 (a neighbour pair inside a run)
base = T3.copy(); base[K] = np.clip(M7[K] + [-3, -6, -5], 0, 255)
assert ((base - M7)[K] == [-3, -6, -5]).all()
xs_multi = [x for x in cols if K[:, x].sum() >= 3]; xa = xs_multi[len(xs_multi) // 2]; ya = np.nonzero(K[:, xa])[0][1]
Pa = base.copy(); Pa[ya, xa, 1] += 1
x0 = [x for x in cols if x - 1 in set(cols) and x > 1200][0]; Pb = base.copy(); sel = K.copy(); sel[:, :x0] = False; Pb[sel, 2] += 2
_, b0, s0, _ = read(base); _, ba, sa, _ = read(Pa); _, bb, sb, _ = read(Pb)
S0, Sa, Sb = summ(s0), summ(sa), summ(sb)
ok = len(b0) == 0 and S0 == {0: (0, 0, 0), 1: (0, 0, 0), 2: (0, 0, 0)} and ba == [(int(xa), int(ya))] and Sa == S0 and len(bb) == 0 and Sb[2] == (2, 0, 1) and Sb[0] == Sb[1] == (0, 0, 0)
t('plants: base (one offset) off px / steps; one px off at (%d,%d) in G; step of 2 in B planted between columns %d and %d' % (xa, ya, x0 - 1, x0),
  'base %d / %s; one px: %s / %s; step: off %d, %s: %s' % (len(b0), S0, ba, Sa, len(bb), Sb, 'proved' if ok else 'NOT proved'))
off, bad, steps, gaps = read(T3); S = summ(steps)
t('keyed px / keyed columns', '%d / %d, x %d..%d' % (int(K.sum()), len(cols), cols[0], cols[-1]))
t('gaps in x (columns with no keyed px between keyed columns): count; where [last keyed x, next keyed x]', '%d; %s' % (len(gaps), gaps))
t('keyed px that do not carry their column offset (rule 0)', '%d; %s' % (len(bad), bad[:40]))
for c, nm in enumerate('RGB'):
    big = [(a, b, s) for s, a, b in steps[c] if s > 1]
    t('channel %s: largest step between neighbouring keyed columns (rule <= 1) / steps of 1 / steps > 1 / neighbour pairs' % nm, '%d / %d / %d / %d; steps > 1 at %s' % (S[c][0], S[c][1], S[c][2], len(steps[c]), big))
t('column offsets (x: R,G,B), runs of equal offset', '; '.join('%d-%d: %s' % r for r in (lambda L: L)([(a, b, v) for a, b, v in (lambda o: (lambda R: R)([]))(off)]) ) or 'see next line')
runs = []; px = None
for x in cols:
    v = tuple(int(q) for q in off[x])
    if runs and v == runs[-1][2] and x == runs[-1][1] + 1: runs[-1][1] = x
    else: runs.append([int(x), int(x), v])
T.pop(); t('column offsets, runs of equal offset (x0-x1: R,G,B)', '; '.join('%d-%d: %s' % (a, b, v) for a, b, v in runs))
rule = len(bad) == 0 and all(S[c][0] <= 1 for c in range(3))
t('clause bin (maker\'s words)', ('passed' if rule else 'fault') if ok else 'not judged')
p = os.path.dirname(os.path.abspath(__file__)) + '/PAB82-ROW32-K7X.tsv'; assert not os.path.exists(p); open(p, 'w').write('\n'.join(T) + '\n'); print('\n'.join(T[1:]))
