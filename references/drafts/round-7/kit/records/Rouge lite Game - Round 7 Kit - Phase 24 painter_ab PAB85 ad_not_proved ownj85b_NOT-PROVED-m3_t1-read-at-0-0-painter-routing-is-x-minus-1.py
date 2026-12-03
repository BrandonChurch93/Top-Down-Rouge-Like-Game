# ownj85.py: row 39, my own join (before the painters' records): each laid px to the witness nearer by max |RGB diff|; the step across that join, with yardsticks.
# Writes PAB85-ROW39-OWNJ.tsv and .ownj85.npz ('x').
import sys, os, subprocess, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy import ndimage as nd
from load85 import *
J = JOBS['ROW39']; TA, P, M, MO, info, modes = load(J); F = M['paint_fp']; C = (TA != P).any(-1); L = F & C
d2 = np.abs(TA - MO['m3_t2']).max(-1); d1 = np.abs(TA - MO['m3_t1']).max(-1)
A2 = L & (d2 < d1); A1 = L & (d1 < d2); TIE = L & (d1 == d2)
dist = lambda m: nd.distance_transform_edt(~m); cnt = lambda m: int(np.count_nonzero(m))
def bx(m):
    ys, xs = np.nonzero(m); return '[%d,%d,%d,%d)' % (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(xs) else '-'
T = ['part\titem\tvalue\tlabel']
T.append('join\tlaid px nearer to m3_t2 / nearer to m3_t1 / tie (max |RGB diff|)\t%d %s / %d %s / %d\tMEASURED' % (cnt(A2), bx(A2), cnt(A1), bx(A1), cnt(TIE)))
xs2 = np.nonzero(A2.any(0))[0]; xs1 = np.nonzero(A1.any(0))[0]
cols = [(x, cnt(A2[:, x]), cnt(A1[:, x])) for x in range(860, 880)]
T.append('join\tcolumns 860..879: (x, px nearer m3_t2, px nearer m3_t1)\t%s\tMEASURED' % cols)
b2 = A2 & (dist(A1) <= 4); b1 = A1 & (dist(A2) <= 4)
G = cv2.GaussianBlur(lab(TA)[..., 0], (0, 0), 1.0); GP = cv2.GaussianBlur(lab(P)[..., 0], (0, 0), 1.0)
def bs(A, G_, X, Y): return dict(step=round(float(G_[X].mean() - G_[Y].mean()), 2), px=(cnt(X), cnt(Y)), rgb=([round(float(v), 1) for v in A[X].mean(0)], [round(float(v), 1) for v in A[Y].mean(0)])) if cnt(X) and cnt(Y) else None
T.append('c join\tjoin bands (4 px each side): m3_t2 side %d %s / m3_t1 side %d %s\tMEASURED' % (cnt(b2), bx(b2), cnt(b1), bx(b1)))
T.append('c join\tstep L* sigma-1, m3_t1 band minus m3_t2 band / mean RGB each, take\t%s\tMEASURED' % bs(TA, G, b1, b2))
for nm, (ox, oy) in (('yardstick 1', (1, 142)), ('yardstick 2', (17, -194))):
    sh = lambda m: np.roll(np.roll(m, oy, 0), ox, 1)
    T.append('c join\t%s (dx %+d dy %+d, the places job85b.py found for row 39): bands moved onto parent floor, step / RGB\t%s\tMEASURED' % (nm, ox, oy, bs(P, GP, sh(b1), sh(b2))))
T.append('clock\tend\t%s\tMEASURED' % subprocess.run(['date'], env={'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip())
open('PAB85-ROW39-OWNJ.tsv', 'x').write('\n'.join(T) + '\n'); print('\n'.join(T))
np.savez_compressed('.ownj85.npz', A2=A2, A1=A1)
