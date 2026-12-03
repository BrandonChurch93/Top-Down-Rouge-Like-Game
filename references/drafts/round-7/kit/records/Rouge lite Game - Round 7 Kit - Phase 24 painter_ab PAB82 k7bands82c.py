# k7bands82c.py: PAB82-A row 32, a. key line for K7, proved by plants. Reads only; writes PAB82-ROW32-K7BANDS.tsv under pab82/ only.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load82r32 import *
from scipy import ndimage as nd
from collections import Counter
D, _, _ = load(JOBS['ROW32']); K = D['K7']; M7 = D['M7']; T3 = D['T3']; T = ['part\titem\tvalue\tlabel']
def t(i, v): T.append('a K7\t%s\t%s\tMEASURED' % (i, v))
def best(A):   # best single offset (joint mode of A - m7 on K7) and px equal to m7 + it
    c = Counter(map(tuple, (A - M7)[K])).most_common(1)[0][0]; return c, int(((A - M7)[K] == np.array(c)).all(-1).sum())
# plants: must-pass, a copy laid exactly as m7 + one offset; must-fail, the same copy with 1 px and with one 40 px band moved by 1 in B
P1 = T3.copy(); P1[K] = np.clip(M7[K] + [-3, -6, -5], 0, 255); o, n = best(P1); ok1 = n == int(K.sum())
P2 = P1.copy(); y, x = np.argwhere(K)[100]; P2[y, x, 2] += 1; o2, n2 = best(P2); ok2 = n2 == int(K.sum()) - 1
P3 = P1.copy(); B3 = K.copy(); B3[:, :1300] = False; B3[:, 1340:] = False; P3[B3, 2] += 1; o3, n3 = best(P3); ok3 = n3 == int(K.sum()) - int(B3.sum())
t('plants: one offset everywhere / 1 px off / one band of %d px off by 1 in B: px matching the best single offset' % int(B3.sum()), '%d of %d / %d / %d: %s' % (n, int(K.sum()), n2, n3, 'proved' if ok1 and ok2 and ok3 else 'NOT proved'))
o, n = best(T3); t('third file: best single offset (joint mode) and px equal to m7 + it at shift (0,0)', '%s; %d of %d' % (tuple(int(v) for v in o), n, int(K.sum())))
d = T3 - M7
for off, k in Counter(map(tuple, d[K])).most_common():
    m = K & (d == np.array(off)).all(-1); lb, nc = nd.label(m, np.ones((3, 3))); sl = nd.find_objects(lb); sz = nd.sum(m, lb, range(1, nc + 1))
    t('offset %s' % (tuple(int(v) for v in off),), '%d px in %d places; %s' % (k, nc, '; '.join('[%d,%d,%d,%d) %d' % (q[1].start, q[0].start, q[1].stop, q[0].stop, s) for s, q in sorted(zip(sz, sl), key=lambda z: -z[0]))))
t('per channel range of third file - m7 on K7 (R, G, B)', '%s .. %s' % (d[K].min(0).tolist(), d[K].max(0).tolist()))
t('second file take 2 equals the third file on K7', '%d of %d' % (int((D['T2'][K] == T3[K]).all(-1).sum()), int(K.sum())))
p = os.path.dirname(os.path.abspath(__file__)) + '/PAB82-ROW32-K7BANDS.tsv'; assert not os.path.exists(p); open(p, 'w').write('\n'.join(T) + '\n'); print('\n'.join(T[1:]))
