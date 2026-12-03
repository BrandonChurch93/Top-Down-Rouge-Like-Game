# dark83b.py: a new file; dark83.py is kept. Changes: a second plant laid where the parent band has no mark within 20 px (the first plant fell inside a parent place and merged with it;
# that run is kept as PAB83-ROW34-DARK_NOT-PROVED-plant-fell-in-a-parent-place.tsv); laid px within the band distance counted; small places (<= 2x run floor) counted.
# dark83.py: PAB83, row 34 line d. dark patch. The reader of job82d.py, unchanged: sigma-4 Gaussian blur of L*, px under the threshold, 8-connected runs of 25+ px
# inside the read mask. Threshold fixed at row 34's 23.04 (job82d ROW34-T2: 0.5 percentile of the ring floor - 3); each parent's own threshold of that rule shown beside it.
# Reads only (loaders in ../pab82, not edited); writes PAB83-ROW34-DARK.tsv under pab83/ only.
import sys, os, io; sys.path.insert(0, '/home/user/workspace/r6/marks/out/pab82')
from load82r32 import *; from load82t2 import JOBS as J2
from scipy import ndimage as nd
JOBS.update(J2); T = ['part\titem\tvalue\tlabel']
def t(p, i, v, lab='MEASURED'): T.append('%s\t%s\t%s\t%s' % (p, i, v, lab))
cnt = lambda m: int(np.count_nonzero(m)); dist = lambda m: nd.distance_transform_edt(~m)
def comp(m, s):
    lb, n = nd.label(m, np.ones((3, 3))); sz = np.bincount(lb.ravel()); sz[0] = 0; return (sz >= s)[lb] & m
THR = 23.04; RUN = 25
def blur(A): return cv2.GaussianBlur(lab(A)[..., 0], (0, 0), 4.0)
def places(m, Lg):
    lb, n = nd.label(m, np.ones((3, 3))); o = []
    for i, s in enumerate(nd.find_objects(lb)):
        k = lb == i + 1; o.append('[%d,%d,%d,%d) %d px, blurred L* %.2f..%.2f mean %.2f' % (s[1].start, s[0].start, s[1].stop, s[0].stop, cnt(k), Lg[k].min(), Lg[k].max(), Lg[k].mean()))
    return n, o
def reader(A, Fm, thr=THR): Lg = blur(A); return comp(Fm & (Lg < thr), RUN), Lg
def own_thr(D, A):   # job82d's threshold rule on this still (ringD as there)
    B, O, U, UF = D['body_matte'], D['old_mark'], D['unresolved'], D['unsupported_floor']; A2 = D['FAR'] | D['REST']; L = D['K7'] | D['KC']
    ringP = (dist(L) <= 40) & (dist(L) > 4) & ~B & ~U & ~O & ~A2 & ~UF; ringD = ringP & (dist(B) >= 12) & (dist(U) >= 12)
    return round(float(np.percentile(blur(A)[ringD], 0.5) - 3), 2)
# the marked place, re-read on row 34 take 2 (laid px K7|KC)
D34, _, _ = load(JOBS['ROW34-T2']); L34 = D34['K7'] | D34['KC']; mk, Lg34 = reader(D34['T3'], L34)
n, o = places(mk, Lg34); t('0', 'row 34 take 2, laid px (K7|KC): the reader re-run, threshold %.2f run %d' % (THR, RUN), '%d px in %d places; %s' % (cnt(mk), n, '; '.join(o)))
dB34 = dist(D34['body_matte']); dmax = float(dB34[mk].max()); dmin = float(dB34[mk].min())
t('0', 'distance of the marked px from the matte (px outside body_matte_r1, Euclidean): min / max', '%.2f / %.2f' % (dmin, dmax))
def band(D):
    B = D['body_matte']; dB = dist(B)
    return (dB > 0) & (dB <= dmax) & ~D['paint_fp'] & ~D['FAR'] & ~D['REST'] & ~D['old_mark'] & ~D['unresolved'] & ~D['unsupported_floor'] & ~B
t('def', 'band', 'px outside body_matte_r1 with Euclidean distance to the matte <= %.2f (the largest of the marked place), and in none of: paint_fp_r1, paint_fp_far_r2, paint_fp_rest_r2, old_mark_r1, unresolved_r1, unsupported_floor_r1; all the way round the toad' % dmax, 'STATED')
res = {}
for row, JK, img in (('34', 'ROW34-T2', 'P'), ('34 take 2', 'ROW34-T2', 'T3'), ('32', 'ROW32', 'P'), ('33', 'ROW33', 'P')):
    D = D34 if JK == 'ROW34-T2' else load(JOBS[JK])[0]; Bd = band(D); A = D[img]
    m, Lg = reader(A, Bd); n, o = places(m, Lg); res[row] = (cnt(Bd), n, cnt(m))
    ot = own_thr(D, A) if img == 'P' else None
    t(row, 'band px; band box', '%d; [%d,%d,%d,%d)' % ((cnt(Bd),) + (lambda ys, xs: (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))(*np.nonzero(Bd))))
    t(row, '%s: reader marks at threshold %.2f (places; px; per place box, px, blurred L*)' % ('parent' if img == 'P' else 'third file take 2', THR), '%d places; %d px; %s' % (n, cnt(m), '; '.join(o) or '-'))
    t(row, 'places per 1,000 band px', '%.3f' % (1000 * n / cnt(Bd)))
    t(row, 'band px with blurred L* < threshold before the run floor; largest such run', '%d; %d' % (cnt(Bd & (Lg < THR)), int(np.bincount(nd.label(Bd & (Lg < THR), np.ones((3, 3)))[0].ravel())[1:].max()) if (Bd & (Lg < THR)).any() else 0))
    if ot is not None:
        m2, _ = reader(A, Bd, ot); n2, o2 = places(m2, Lg); t(row, 'for the record: this parent own threshold by the job82d rule %.2f: places; px' % ot, '%d; %d; %s' % (n2, cnt(m2), '; '.join(o2) or '-'))
    if row == '34': P34m, P34B = m, Bd
    lb_, n_ = nd.label(m, np.ones((3, 3))); sz_ = np.bincount(lb_.ravel())[1:]; t(row, 'places of %d to %d px (at most twice the run floor): count; sizes' % (RUN, 2 * RUN), '%d; %s' % (int(((sz_ >= RUN) & (sz_ <= 2 * RUN)).sum()), sorted(int(v) for v in sz_ if v <= 2 * RUN)))
    if row == '34 take 2':
        eq = (D34['T3'][Bd] == D34['P'][Bd]).all(-1); t(row, 'take 2 equals the parent on the band px', '%d of %d' % (cnt(eq), cnt(Bd)))
        t(row, 'marks agree with the parent px for px', str(bool((m == P34m).all())))
lw = L34 & (dB34 > 0) & (dB34 <= dmax); t('0', 'laid px (K7|KC) of row 34 take 2 within %.2f px of the matte; places the reader marks there; per 1,000' % dmax, '%d; %d; %.3f' % (cnt(lw), places(mk & lw, Lg34)[0], 1000 * places(mk & lw, Lg34)[0] / max(1, cnt(lw))))
# 4. the must-fail plant (cast shadow, 30x12, x0.55, clipped to the read mask) laid once in the band of the row 34 parent, at the band's densest 30x12 window
Bd = P34B; dens = cv2.boxFilter(Bd.astype(np.float32), -1, (30, 12), normalize=False); dens[~Bd] = -1
far = dist(mk) > 40; dens[~far] = -1; y, x = np.unravel_index(np.argmax(dens), dens.shape)
pm = np.zeros_like(Bd); pm[y - 6:y + 6, x - 15:x + 15] = True; pm &= Bd
pl = D34['P'].copy(); pl[pm] = (pl[pm] * 0.55).astype(np.int16); m, Lg = reader(pl, Bd)
n, o = places(m, Lg); mp = m & pm
t('plant', 'cast-shadow plant (30x12 box at x %d..%d, y %d..%d, x0.55, clipped to the band): planted px; reader marks in band (places; px); of them on the plant' % (x - 15, x + 15, y - 6, y + 6), '%d; %d places; %d px; %d on the plant; %s' % (cnt(pm), n, cnt(m), cnt(mp), '; '.join(o)))
t('plant', 'blurred L* on the plant px: min / mean / max', '%.2f / %.2f / %.2f' % (Lg[pm].min(), Lg[pm].mean(), Lg[pm].max()))
dens2 = cv2.boxFilter(Bd.astype(np.float32), -1, (30, 12), normalize=False); dens2[~Bd] = -1; dens2[dist(P34m) <= 20] = -1; dens2[dist(mk) <= 40] = -1
y, x = np.unravel_index(np.argmax(dens2), dens2.shape); pm = np.zeros_like(Bd); pm[y - 6:y + 6, x - 15:x + 15] = True; pm &= Bd
pl = D34['P'].copy(); pl[pm] = (pl[pm] * 0.55).astype(np.int16); m2, Lg2 = reader(pl, Bd); new = m2 & ~P34m; n, o = places(new, Lg2)
t('plant 2', 'cast-shadow plant where the parent band has no mark within 20 px (30x12 box at x %d..%d, y %d..%d, x0.55, clipped to the band): planted px; marks not in the parent marks (places; px); of them on the plant' % (x - 15, x + 15, y - 6, y + 6), '%d; %d places; %d px; %d on the plant; %s' % (cnt(pm), n, cnt(new), cnt(new & pm), '; '.join(o) or '-'))
t('plant 2', 'blurred L* on the plant px, parent / planted: mean; min', '%.2f / %.2f; %.2f / %.2f' % (Lg34p[pm].mean() if False else blur(D34['P'])[pm].mean(), Lg2[pm].mean(), blur(D34['P'])[pm].min(), Lg2[pm].min()))
for f in (0.85, 0.9, 0.95):   # weaker plants, to show where the reader stops
    pl = D34['P'].copy(); pl[pm] = (pl[pm] * f).astype(np.int16); m3, Lg3 = reader(pl, Bd); new = m3 & ~P34m
    t('plant 2', 'weaker plant x%.2f on the same px: marks not in the parent marks (places; px); planted px blurred L* mean' % f, '%d; %d; %.2f' % (places(new, Lg3)[0], cnt(new), Lg3[pm].mean()))
p = os.path.dirname(os.path.abspath(__file__)) + '/PAB83-ROW34-DARK.tsv'; assert not os.path.exists(p); open(p, 'w').write('\n'.join(T) + '\n'); print('\n'.join(T[1:]))
