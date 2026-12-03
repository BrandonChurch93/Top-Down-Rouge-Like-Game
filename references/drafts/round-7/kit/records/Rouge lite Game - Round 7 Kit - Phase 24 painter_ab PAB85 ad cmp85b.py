# cmp85b.py: after my counts. (1) row 39 witness-difference reader of job85b.py run again with m3_t1 looked up at source(x-1,y) (the painter's routing, which every laid px meets);
# (2) both rows: laid px 8-adjacent to body_matte, split by parent L* (dark outline < 30) and by |take - parent| L*; (3) row 38 dark patch: parent and witness L* there.
# Writes PAB85-CMPB-ROW38.tsv and PAB85-CMPB-ROW39.tsv ('x').
import sys, os, subprocess, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy import ndimage as nd
from load85 import *
cnt = lambda m: int(np.count_nonzero(m))
def bx(m):
    ys, xs = np.nonzero(m); return '[%d,%d,%d,%d)' % (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(xs) else '-'
def comp(m, n):
    lb, k = nd.label(m, np.ones((3, 3), bool)); s = nd.sum(m, lb, range(1, k + 1)); return np.isin(lb, 1 + np.nonzero(s >= n)[0])
def pls(m):
    lb, k = nd.label(m, np.ones((3, 3), bool)); return '%d px in %d places; %s' % (cnt(m), k, '; '.join('%s %d' % (bx(lb == i), cnt(lb == i)) for i in range(1, min(k, 12) + 1)))
clock = lambda: subprocess.run(['date'], env={'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip()
for JK in ('ROW38', 'ROW39'):
    J = JOBS[JK]; TA, P, M, MO, info, modes = load(J); F, B, K = M['paint_fp'], M['body_matte'], M['key']; C = (TA != P).any(-1); LAID = F & C
    T = ['part\titem\tvalue\tlabel', 'clock\tstart\t%s\tMEASURED' % clock()]
    if JK == 'ROW39':
        W = dict(MO); s1 = MO['m3_t1'].copy(); s1[:, 1:] = MO['m3_t1'][:, :-1]; W['m3_t1'] = s1
        LA = cv2.GaussianBlur(lab(TA), (0, 0), 1.0); d = np.min([np.sqrt(((LA - cv2.GaussianBlur(lab(A), (0, 0), 1.0)) ** 2).sum(-1)) for A in W.values()], 0)
        T.append('d again\twitness-difference reader (sigma-1 dE76 > 10 from every witness, runs of 9+), m3_t1 at source(x-1,y): laid px\t%s\tMEASURED' % pls(comp(LAID & (d > 10), 9)))
        T.append('d again\tsame, laid px 3+ px inside fp only\t%s\tMEASURED' % pls(comp(LAID & (d > 10) & (nd.distance_transform_edt(F) > 3), 9)))
    LP = lab(P)[..., 0]; LT = lab(TA)[..., 0]; adj = LAID & nd.binary_dilation(B, np.ones((3, 3), bool))
    T.append('d edge\tlaid px 8-adjacent to body_matte: px / box\t%d %s\tMEASURED' % (cnt(adj), bx(adj)))
    T.append('d edge\tof them, parent L* < 30 (dark outline-like in the parent)\t%s\tMEASURED' % pls(adj & (LP < 30)))
    T.append('d edge\tof those, take L* minus parent L* > 15 (outline made lighter)\t%s\tMEASURED' % pls(adj & (LP < 30) & (LT - LP > 15)))
    if JK == 'ROW38':
        m = np.zeros_like(F); m[357:364, 1238:1248] = True; m &= F
        T.append('d dark\tdark patch box [1238,357,1248,364): mean L* parent / take / m3_t1; laid px equal m3_t1\t%.1f / %.1f / %.1f; %d of %d\tMEASURED' % (LP[m].mean(), LT[m].mean(), lab(MO['m3_t1'])[..., 0][m].mean(), cnt(m & (TA == MO['m3_t1']).all(-1)), cnt(m)))
    T.append('clock\tend\t%s\tMEASURED' % clock()); open('PAB85-CMPB-%s.tsv' % JK, 'x').write('\n'.join(T) + '\n'); print('\n'.join(T))
