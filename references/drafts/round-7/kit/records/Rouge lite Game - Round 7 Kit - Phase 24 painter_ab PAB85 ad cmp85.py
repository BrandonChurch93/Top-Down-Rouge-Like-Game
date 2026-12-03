# cmp85.py: after my own counts (PAB85-ROW39-OWN/OWNX/OWNJ.tsv, PAB85-ROW38-OWN.tsv), row 39: the painter's source table (placement runs) read for which px came from which
# witness; the take checked against that routing (m3_t1 looked up at source(x-1,y), the painter's stated (+1,0)); the step across that join with my yardsticks; the laid px
# 8-adjacent to held old mark (to meet the painters' seam figures). Row 38: the 8-adjacent seam figure. Writes PAB85-CMP-ROW38.tsv and PAB85-CMP-ROW39.tsv ('x').
import sys, os, subprocess, re, json, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy import ndimage as nd
from load85 import *
cnt = lambda m: int(np.count_nonzero(m)); dist = lambda m: nd.distance_transform_edt(~m)
def bx(m):
    ys, xs = np.nonzero(m); return '[%d,%d,%d,%d)' % (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(xs) else '-'
clock = lambda: subprocess.run(['date'], env={'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip()
d8 = lambda m: nd.binary_dilation(m, np.ones((3, 3), bool))
def bs(A, G_, X, Y): return dict(step=round(float(G_[X].mean() - G_[Y].mean()), 2), px=(cnt(X), cnt(Y)), rgb=([round(float(v), 1) for v in A[X].mean(0)], [round(float(v), 1) for v in A[Y].mean(0)])) if cnt(X) and cnt(Y) else None
for JK in ('ROW38', 'ROW39'):
    J = JOBS[JK]; TA, P, M, MO, info, modes = load(J); F, O, U, UF, K = M['paint_fp'], M['old_mark'], M['unresolved'], M['unsupported_floor'], M['key']; H, Wd = P.shape[:2]
    C = (TA != P).any(-1); LAIDR = F & ~K; T = ['part\titem\tvalue\tlabel']; T.append('clock\tstart (after my own counts were written)\t%s\tMEASURED' % clock())
    OUTO = O & ~F
    T.append('seam\tlaid px (fp, not key) 8-adjacent to old mark outside fp / to old mark on the key / to either\t%d %s / %d / %d\tMEASURED' % (cnt(LAIDR & d8(OUTO)), bx(LAIDR & d8(OUTO)), cnt(LAIDR & d8(O & K)), cnt(LAIDR & d8(OUTO | (O & K)))))
    T.append('seam\tlaid px 8-adjacent to old mark outside fp under UF / under unresolved\t%d / %d\tMEASURED' % (cnt(LAIDR & d8(OUTO & UF)), cnt(LAIDR & d8(OUTO & U))))
    T.append('seam\tfp px 8-adjacent to old mark outside fp (the fixed seam, laid or not)\t%d\tMEASURED' % cnt(F & d8(OUTO)))
    if JK == 'ROW39':
        src = '/home/user/workspace/r6/marks/inbox/x_hbb_P24_8_row39/AT22-4_m1_t1_bare_r1_t1_source.tsv'; b = open(src, 'rb').read()
        import hashlib; T.append('painter table\t%s\t%d B sha256 %s\tMEASURED' % (src.split('/')[-1], len(b), hashlib.sha256(b).hexdigest()))
        R = {k: np.zeros((H, Wd), bool) for k in ('primary', 'supplemental-only', 'parent-keyed')}
        for l in b.decode().splitlines():
            c = l.split('\t')
            if len(c) > 5 and c[1] == 'placement run':
                x0, y0, x1, y1 = map(int, re.findall(r'-?\d+', c[5])); R[c[2]][y0:y1, x0:x1] = True
        for k, m in R.items(): T.append('painter routing\t%s runs: px / box / px of it in fp / on my key\t%d / %s / %d / %d\tMEASURED (read from their table)' % (k, cnt(m), bx(m), cnt(m & F), cnt(m & K)))
        T.append('painter routing\tshared px between their classes; fp px in none\t%d; %d\tMEASURED' % (cnt(R['primary'] & R['supplemental-only']) + cnt(R['primary'] & R['parent-keyed']) + cnt(R['supplemental-only'] & R['parent-keyed']), cnt(F & ~R['primary'] & ~R['supplemental-only'] & ~R['parent-keyed'])))
        T.append('painter routing\ttheir parent-keyed equals my key px for px\t%s\tMEASURED' % bool((R['parent-keyed'] == K).all()))
        m2 = MO['m3_t2']; m1s = np.full_like(MO['m3_t1'], -1); m1s[:, 1:] = MO['m3_t1'][:, :-1]   # source(x-1, y)
        e2 = (TA == m2).all(-1); e1s = (TA == m1s).all(-1); e10 = (TA == MO['m3_t1']).all(-1)
        T.append('check\tprimary px where the take equals m3_t2 at (0,0)\t%d of %d\tMEASURED' % (cnt(R['primary'] & e2), cnt(R['primary'])))
        T.append('check\tsupplemental px where the take equals m3_t1 at source(x-1,y) / at (0,0)\t%d / %d of %d\tMEASURED' % (cnt(R['supplemental-only'] & e1s), cnt(R['supplemental-only'] & e10), cnt(R['supplemental-only'])))
        T.append('check\tlaid px equal to neither m3_t2 (0,0) nor m3_t1 (x-1,y)\t%d %s\tMEASURED' % (cnt(F & C & ~e2 & ~e1s), bx(F & C & ~e2 & ~e1s)))
        Pm, Sm = R['primary'], R['supplemental-only']; bP = Pm & (dist(Sm) <= 4); bS = Sm & (dist(Pm) <= 4)
        G = cv2.GaussianBlur(lab(TA)[..., 0], (0, 0), 1.0); GP = cv2.GaussianBlur(lab(P)[..., 0], (0, 0), 1.0)
        lb, n = nd.label(bP | bS, np.ones((3, 3), bool))
        T.append('c join (their routing)\tjoin bands, 4 px each side: primary side %d %s / supplemental side %d %s; pieces %d\tMEASURED' % (cnt(bP), bx(bP), cnt(bS), bx(bS), n))
        T.append('c join (their routing)\tstep L* sigma-1 supplemental band minus primary band / mean RGB each, take\t%s\tMEASURED' % bs(TA, G, bS, bP))
        for i, s in enumerate(nd.find_objects(lb)):
            mm = lb == i + 1
            if cnt(mm) < 40: continue
            T.append('c join (their routing)\tjoin piece %s: step supplemental minus primary / RGB, take\t%s\tMEASURED' % (bx(mm), bs(TA, G, bS & mm, bP & mm)))
        for nm, (ox, oy) in (('yardstick 1', (1, 142)), ('yardstick 2', (17, -194))):
            sh = lambda m: np.roll(np.roll(m, oy, 0), ox, 1)
            T.append('c join (their routing)\t%s (dx %+d dy %+d): bands moved onto parent floor, step / RGB\t%s\tMEASURED' % (nm, ox, oy, bs(P, GP, sh(bS), sh(bP))))
        ys, xs = np.nonzero(bP | bS); T.append('c join (their routing)\tjoin columns (x min..max) by row band: rows 474-506 / rows 549-583\t%s / %s\tMEASURED' % (bx((bP | bS) & (np.arange(H)[:, None] < 520)), bx((bP | bS) & (np.arange(H)[:, None] >= 520))))
    T.append('clock\tend\t%s\tMEASURED' % clock())
    open('PAB85-CMP-%s.tsv' % JK, 'x').write('\n'.join(T) + '\n'); print('\n'.join(T))
