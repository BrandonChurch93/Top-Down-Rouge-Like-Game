# PAB81 probe b (a record, judges nothing): which integer shift of m12 / m9 the still's footprint equals.
import sys; sys.path.insert(0, '.')
from load81 import *
for JK in ('ROW32', 'ROW33', 'ROW34'):
    TA, P, M, MO, info, modes, ll = load(JOBS[JK]); F = M['paint_fp']; H, Wd = F.shape
    for k, A in MO.items():
        A2 = np.zeros_like(P); A2[:, :A.shape[1]] = A
        res = []
        for dy in range(-3, 4):
            for dx in range(-3, 4):
                S = np.roll(np.roll(A2, -dy, 0), -dx, 1)   # S[y,x] = A[y+dy, x+dx]
                eq = (S == TA).all(-1) & F
                d = (TA - S).astype(np.float32)
                # column-median residual (row 32: offset along x only)
                r = np.zeros((H, Wd), np.float32)
                ys, xs = np.nonzero(F)
                dd = d[ys, xs]; cm = {}
                for c in range(3):
                    med = np.zeros(Wd); 
                    for x in np.unique(xs): med[x] = np.median(dd[xs == x, c])
                    cm[c] = med
                resid = np.abs(dd - np.stack([cm[c][xs] for c in range(3)], 1)).max(1)
                res.append((int(eq.sum()), int((resid <= 1).sum()), dx, dy))
        res.sort(reverse=True, key=lambda r: max(r[0], r[1])); print(JK, k, res[:3])
