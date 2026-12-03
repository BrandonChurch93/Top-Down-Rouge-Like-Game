# job82d.py: a copy of job82b.py (not edited) for PAB82-B; changes: loads load82t2.py (ROW33-T2, ROW34-T2) and names crops by the third file take (1 place).
# job82b.py: a new file; job82.py (mailed with row 33) is not edited. One change: the d. plants are placed on laid px 4+ px deep (or the deepest), spread along x and asserted 34+ px apart;
# on row 34 job82.py put all four plants on the few deepest px, which overlap, so the later plants overwrote the earlier (its run renamed _NOT-PROVED-d-plants-overlapped).
# PAB82: later pass, third file (bare_r3_t1) of rows 33 and 34, against the first-pass take, the second file, m7, the raw call take, the three keys and the two r2 masks. painter_ab.
# Detectors (lane, stroke, tint, novel colour, dark patch) as in pab81/job81r.py (not edited there), proved again on each parent; new: a. against the first-pass take, key split and key checks,
# definition-03 registration of m7 and the raw call take, a body-colour locator for d. Run: python3 -B job82.py ROW33|ROW34. Read only; writes only under r6/marks/out/pab82/.
import sys, os, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image
from load82t2 import *
J_T3N = JOBS[sys.argv[1]].get('t3name', 'bare_r3_t1')
JK = sys.argv[1]; J = JOBS[JK]; SN = J['still']; OUT = W + 'r6/marks/out/pab82/'
clock = lambda: subprocess.run(['date'], env={'TZ': 'America/Boise'}, capture_output=True, text=True).stdout.strip()
T0 = clock(); T = ['part\titem\tvalue\tlabel']
def t(part, item, value, label='MEASURED'): T.append('\t'.join(str(v).replace('\t', ' ') for v in (part, item, value, label)))
cnt = lambda m: int(np.count_nonzero(m))
def bx(m):
    ys, xs = np.nonzero(m); return '[%d,%d,%d,%d)' % (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(xs) else '-'
def places(m, k=8):
    lb, n = nd.label(m, np.ones((3, 3))); out = []
    for i, s in enumerate(nd.find_objects(lb)): out.append((int((lb[s] == i + 1).sum()), [s[1].start, s[0].start, s[1].stop, s[0].stop]))
    return sorted(out, reverse=True)[:k], n
def pls(m, k=8): p, n = places(m, k); return '%d px in %d places; %s' % (cnt(m), n, '; '.join('[%d,%d,%d,%d) %d' % (tuple(b) + (s,)) for s, b in p) or '-')
dist = lambda m: nd.distance_transform_edt(~m)
def comp(m, s):
    lb, n = nd.label(m, np.ones((3, 3))); sz = np.bincount(lb.ravel()); sz[0] = 0; return (sz >= s)[lb] & m
D, info, modes = load(J); P, T1, T2, T3, R, M7 = (D[k] for k in ('P', 'T1', 'T2', 'T3', 'R', 'M7')); H, Wd = P.shape[:2]
B, O, F1, U, UF = (D[k] for k in R1); FAR, REST, K7, KC, KL = (D[k] for k in ('FAR', 'REST', 'K7', 'KC', 'KL'))
for n_, f_, b_, s_, c_ in info: t('inputs', '%s %s' % (n_, f_), '%d B sha256 %s (%s)' % (b_, s_, c_))
t('inputs', 'grid and modes', 'all %dx%d; masks and keys binary 0/255; modes %s' % (Wd, H, modes))
for k in ('FAR', 'REST', 'K7', 'KC', 'KL') + R1: t('masks', k, '%d px, box %s' % (cnt(D[k]), bx(D[k])))
A2 = FAR | REST
t('masks', 'FAR&REST, FAR&body, REST&body, FAR&unresolved, REST&unresolved, FAR&fp_r1, REST&fp_r1, FAR&UF, REST&UF', ', '.join(str(cnt(a & b)) for a, b in ((FAR, REST), (FAR, B), (REST, B), (FAR, U), (REST, U), (FAR, F1), (REST, F1), (FAR, UF), (REST, UF))))
t('masks', 'old mark in FAR / in REST', '%d / %d' % (cnt(O & FAR), cnt(O & REST)))
# key split
pair = dict(K7_KC=cnt(K7 & KC), K7_KL=cnt(K7 & KL), KC_KL=cnt(KC & KL)); U3 = K7 | KC | KL
t('keys', 'shared px between keys (K7&KC, K7&KL, KC&KL)', pair)
t('keys', 'union of keys vs FAR|REST: in union not in masks / in masks not in union', '%d / %d' % (cnt(U3 & ~A2), cnt(A2 & ~U3)))
t('keys', 'K7 in FAR / in REST; KC in FAR / in REST; KL in FAR / in REST', '%d / %d; %d / %d; %d / %d' % (cnt(K7 & FAR), cnt(K7 & REST), cnt(KC & FAR), cnt(KC & REST), cnt(KL & FAR), cnt(KL & REST)))
t('keys', 'K7 equals FAR px for px / KC|KL equals REST px for px', '%s / %s' % (bool((K7 == FAR).all()), bool(((KC | KL) == REST).all())))
key_ok = sum(pair.values()) == 0 and cnt(U3 & ~A2) == 0 and cnt(A2 & ~U3) == 0
t('keys', 'the three keys split the two masks with nothing shared and nothing missing', 'yes' if key_ok else 'NO')
def offcheck(name, K, S):
    d = (T3 - S)[K]
    if not len(d): t('keys', name, 'key empty: nothing to check'); return
    off = [int(np.bincount(d[:, c] + 300).argmax() - 300) for c in range(3)]
    ok = (d == np.array(off)).all(1); bad = np.zeros((H, Wd), bool); bad[K] = ~ok
    t('keys', name, 'offset R,G,B %s found as the mode of third file - source on the key px; %d of %d px equal source + offset at shift (0,0); off: %s' % (off, int(ok.sum()), cnt(K), pls(bad)))
    if cnt(bad):
        ys, xs = np.nonzero(bad); t('keys', name + ': off px values (x, y, third file, source, source clipped + offset)', [(int(x), int(y), T3[y, x].tolist(), S[y, x].tolist(), np.clip(S[y, x] + off, 0, 255).tolist()) for y, x in zip(ys[:6], xs[:6])])
offcheck('K7: third file = m7 + one offset per channel', K7, M7)
offcheck('KC: third file = raw call take + one offset per channel (nearest px: the call is on the same grid, shift (0,0))', KC, R)
t('keys', 'KL: px equal to the first-pass take', '%d of %d' % (cnt(KL & (T3 == T1).all(-1)), cnt(KL)))
# ---- definition 03
g = lambda A: cv2.cvtColor(np.clip(A, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
LP = lab(P); GP0 = g(P)
for k, A in (('m7', M7), ('raw call take', R)):
    pose = cv2.GaussianBlur(np.sqrt(((lab(A) - LP) ** 2).sum(-1)), (0, 0), 3) > 15
    bad = nd.binary_dilation(B | F1 | O | U | UF | A2 | pose, iterations=40); GA = g(A); anc = []
    for (x0, y0) in [(x, y) for y in range(20, H - 116, 150) for x in range(20, Wd - 116, 150)]:
        if bad[y0:y0 + 96, x0:x0 + 96].any(): continue
        best = sorted((float(np.abs(GP0[y0:y0 + 96, x0:x0 + 96] - GA[y0 + dy:y0 + dy + 96, x0 + dx:x0 + dx + 96]).mean()), dx, dy) for dy in range(-6, 7) for dx in range(-6, 7))
        anc.append(((x0, y0), best[0][1], best[0][2], round(best[0][0], 2), round(best[1][0], 2)))
    resid = max(max(abs(a[1]), abs(a[2])) for a in anc) if anc else None
    quiet = ~nd.binary_dilation(B | F1 | O | U | UF | A2 | pose, iterations=30)
    bl = lambda X: cv2.GaussianBlur(np.clip(X, 0, 255).astype(np.float32), (0, 0), 25)
    mad = np.abs(bl(A) - bl(P))[quiet].mean(0); ok = len(anc) >= 3 and resid is not None and resid <= 1 and float(mad.max()) <= 9
    t('register ' + k, 'anchors (96 px patch x,y: best dx, dy, mean |gray diff|, next best), floor 40+ px from masks, marks and poses', anc)
    t('register ' + k, 'translation / anchors / largest residual px / quiet-floor mean |RGB diff| after sigma-25 blur (0-255) on px', '0,0 / %d / %s / %s on %d -> %s' % (len(anc), resid, [round(float(v), 2) for v in mad], cnt(quiet), 'registered (definition 03)' if ok else 'NOT registered'))
    t('register ' + k, 'pose locator (sigma-3 dE76 to parent > 15) px / box; px of it inside FAR|REST', '%d %s; %d' % (cnt(pose), bx(pose), cnt(pose & A2)))
    t('register ' + k, 'exactly equal to the parent: share of quiet floor', '%.4f' % (cnt(quiet & (A == P).all(-1)) / cnt(quiet)))
# ---- a.
chg = lambda X, Y: (X != Y).any(-1)
C = chg(T3, T1); C32 = chg(T3, T2); C21 = chg(T2, T1)
f = T1.copy(); pts = {}
for nm, m in (('no mask', ~A2 & ~F1 & ~B & ~U & ~UF), ('body', B), ('unresolved, not in masks', U & ~A2), ('fp_r1 outside REST', F1 & ~REST), ('FAR', FAR), ('REST', REST)):
    y, x = np.argwhere(m)[len(np.argwhere(m)) // 3]; f[y, x] = (f[y, x] + 9) % 256; pts[nm] = (int(x), int(y))
Cf = chg(f, T1)
pr = dict(outside=cnt(Cf & ~A2), body=cnt(Cf & B), unres=cnt(Cf & U), f1_not_rest=cnt(Cf & F1 & ~REST), far=cnt(Cf & FAR), rest=cnt(Cf & REST))
ok_a = pr == dict(outside=4, body=1, unres=1, f1_not_rest=1, far=1, rest=1)
t('a proof', 'one px planted on a first-pass copy at %s; must read outside 4, body 1, unresolved 1, fp_r1 outside REST 1, FAR 1, REST 1' % pts, '%s %s' % (pr, 'proved' if ok_a else 'NOT proved'))
co, cb, cu, cf = cnt(C & ~A2), cnt(C & B), cnt(C & U), cnt(C & F1 & ~REST)
t('a', 'third file vs first-pass take: changed px outside FAR|REST (rule 0)', co)
t('a', 'changed px on body_matte_r1 / on unresolved_r1 / on paint_fp_r1 outside REST (rule 0 each)', '%d / %d / %d' % (cb, cu, cf))
t('a', 'FAR: changed / equal', '%d / %d of %d' % (cnt(C & FAR), cnt(FAR & ~C), cnt(FAR)))
t('a', 'REST: changed / equal', '%d / %d of %d' % (cnt(C & REST), cnt(REST & ~C), cnt(REST)))
t('a', 'equal px places: FAR / REST', '%s / %s' % (pls(FAR & ~C), pls(REST & ~C)))
t('a', 'third file vs second file: changed px outside REST (rule 0) / inside REST', '%d / %d' % (cnt(C32 & ~REST), cnt(C32 & REST)))
t('a', 'second file vs first-pass take: changed outside FAR / inside FAR (for the record)', '%d / %d' % (cnt(C21 & ~FAR), cnt(C21 & FAR)))
bin_a = 'not judged' if not (ok_a and key_ok) else ('passed' if co == cb == cu == cf == cnt(C32 & ~REST) == 0 else 'fault')
t('a bin', 'definition 02', bin_a)
# ---- b.
LT = lab(T3)
lane = lambda L: comp((L[..., 1] >= 22) & (L[..., 2] < L[..., 1] - 2), 4)
stroke = lambda L: comp((L[..., 0] >= 70) & (L[..., 1] >= 6) & (L[..., 2] <= 8) & (L[..., 2] >= -8), 4)
tint = lambda L: comp((L[..., 0] >= 62) & (L[..., 0] < 70) & (L[..., 1] >= 6) & (L[..., 2] <= 8) & (L[..., 2] >= -8), 4)
WIN = np.zeros((H, Wd), bool); yy0, xx0 = np.nonzero(F1 | UF); WIN[yy0.min() - 20:yy0.max() + 20, xx0.min() - 20:xx0.max() + 20] = True
clean = ~F1 & ~UF & ~O & ~A2 & (dist(B) >= 6) & (dist(U) >= 6) & (dist(F1 | UF) > 30); cleanW = clean & (dist(WIN) <= 60)
DET = (('lane colour (a* >= 22, b* < a* - 2, runs of 4+ px)', lane), ('white stroke (L* >= 70, a* >= 6, |b*| <= 8, runs of 4+)', stroke), ('white tint (62 <= L* < 70, a* >= 6, |b*| <= 8, runs of 4+)', tint))
proved = {}
for nm, fn in DET:
    hp = fn(LP); mf, mp = cnt(O & hp), cnt(cleanW & hp); proved[nm] = mf >= 100 and mp == 0
    t('b proof', nm + ': must-fail on old_mark of this parent; must-pass on clean floor near the window (%d px)' % cnt(cleanW), 'old mark %d of %d; clean %d; frame clean %d of %d: %s' % (mf, cnt(O), mp, cnt(clean & hp), cnt(clean), 'proved' if proved[nm] else 'NOT proved'))
ring = (dist(A2) <= 12) & ~A2
REG = (('FAR', FAR), ('REST, laid from the call', REST & KC), ('REST, left', REST & KL), ('12 px ring, no mask', ring & ~F1 & ~B & ~U & ~UF), ('12 px ring, fp_r1 (first-pass paint)', ring & F1),
       ('12 px ring, body', ring & B), ('12 px ring, unresolved', ring & U), ('12 px ring, UF not in masks', ring & UF & ~U))
res = {}
for nm, fn in DET:
    ht, hp, h1 = fn(LT), fn(LP), fn(lab(T1))
    for rn, m in REG:
        res[(nm, rn)] = cnt(m & ht)
        t('b', '%s, %s: third-file hits / first-pass hits / parent hits / of px' % (nm.split(' (')[0], rn), '%d / %d / %d / %d' % (cnt(m & ht), cnt(m & h1), cnt(m & hp), cnt(m)))
        if cnt(m & ht): t('b places', '%s, %s' % (nm.split(' (')[0], rn), pls(m & ht))
for nm, fn in DET:
    laid = res[(nm, 'FAR')] + res[(nm, 'REST, laid from the call')] + res[(nm, '12 px ring, no mask')]
    t('b bin', nm.split(' (')[0] + ' (definition 02; REST left px counted apart)', ('not judged' if not proved[nm] else ('fault' if laid else 'passed')))
# ---- c.
L = K7 | KC   # laid px
GT1 = cv2.GaussianBlur(LT[..., 0], (0, 0), 1.0); GP1 = cv2.GaussianBlur(LP[..., 0], (0, 0), 1.0)
okf = ~B & ~U
def band(G, Lm, Nm, okm):
    i = Lm & (dist(~Lm & Nm) <= 4) & okm; o = Nm & ~Lm & (dist(Lm) <= 4) & okm
    return (round(float(G[i].mean() - G[o].mean()), 2) if cnt(i) and cnt(o) else None, cnt(i), cnt(o))
def rgbband(A, Lm, Nm, okm):
    i = Lm & (dist(~Lm & Nm) <= 4) & okm; o = Nm & ~Lm & (dist(Lm) <= 4) & okm
    return ([round(float(v), 1) for v in A[i].mean(0)] if cnt(i) else None, [round(float(v), 1) for v in A[o].mean(0)] if cnt(o) else None)
nomask = ~A2 & ~F1 & ~B & ~U & ~UF
NEI = (('laid vs no-mask floor', nomask), ('laid vs first-pass paint (fp_r1 outside REST)', F1 & ~REST), ('laid vs unresolved-adjacent floor (UF in unresolved)', UF & U), ('m7 px vs call px (join)', None), ('laid vs left px', KL))
shift = lambda m, ox, oy: np.roll(np.roll(m, oy, 0), ox, 1)
bad = B | U | F1 | O | UF | A2 | (dist(F1 | UF) <= 16); Fn = dist(L) <= 16; fy, fx = np.nonzero(Fn); good = []
for oy in range(-int(fy.min()), H - int(fy.max()), 4):
    for ox in range(-int(fx.min()), Wd - int(fx.max()), 4):
        if abs(oy) < 40 and abs(ox) < 120: continue
        if not bad[fy + oy, fx + ox].any(): good.append((ox, oy))
good.sort(key=lambda o: abs(o[0]) + abs(o[1])); yard = []
for gg in good:
    if all(abs(gg[0] - y[0]) + abs(gg[1] - y[1]) > 150 for y in yard): yard.append(gg)
    if len(yard) == 2: break
t('c', 'yardsticks: laid shape moved onto parent floor clean of body, unresolved, fp_r1, UF, old mark and masks (16 px ring too)', '%d clean offsets; used %s' % (len(good), yard))
for nn, Nm in NEI:
    if Nm is None: Li, Nn = K7, KC
    else: Li, Nn = L, Nm
    t('c', 'L* step (sigma-1, 4 px bands, laid side minus other side; body and unresolved left out), %s, third file: (step, in px, out px); mean RGB in / out' % nn, '%s; %s' % (band(GT1, Li, Nn, okf), rgbband(T3, Li, Nn, okf)))
    for j, (ox, oy) in enumerate(yard):
        # on untouched floor the other side is all floor: moved laid shape against everything around it
        Ly = shift(Li, ox, oy); Ny = shift(Nn, ox, oy) if Nm is None or nn.startswith('laid vs left') else ~Ly
        t('c', 'yardstick %d (dx %+d dy %+d), same shape on untouched parent floor, %s' % (j + 1, ox, oy, nn), band(GP1, Ly, Ny, np.ones_like(Ly)))
def texture(A, Lm, okm):
    Lc = lab(A)[..., 0]; hp = Lc - cv2.GaussianBlur(Lc, (0, 0), 2.0); rg = (dist(Lm) <= 12) & ~Lm & okm; inn = Lm & okm
    return (round(float(hp[inn].std()), 3), round(float(hp[rg].std()), 3), round(float(hp[inn].std() / hp[rg].std()), 3), cnt(inn)) if cnt(inn) and cnt(rg) else None
for pn, pm in (('laid from m7', K7), ('laid from the call', KC)):
    t('c', 'texture high-pass L* std, %s / its 12 px ring / ratio / px, third file' % pn, texture(T3, pm, okf))
    for j, (ox, oy) in enumerate(yard): t('c', 'yardstick %d texture, %s shape moved' % (j + 1, pn), texture(P, shift(pm, ox, oy), np.ones_like(pm)))
t('c bin', 'no step or texture test here has a proved must-fail and must-pass: measured, not judged; the look goes to blind seats', 'not judged')
# ---- d.
ringP = (dist(L) <= 40) & (dist(L) > 4) & ~B & ~U & ~O & ~A2 & ~UF
tree = cKDTree(LP[ringP])
def novel(Lab, Fm, tr):
    d, _ = tr.query(Lab[Fm], k=1); out = np.zeros(Fm.shape, bool); out[Fm] = d > 15; return comp(out, 4)
def darkp(A, Fm, rg):
    Lg = cv2.GaussianBlur(lab(A)[..., 0], (0, 0), 4.0); thr = np.percentile(Lg[rg], 0.5) - 3
    return comp(Fm & (Lg < thr), 25), round(float(thr), 2)
ringD = ringP & (dist(B) >= 12) & (dist(U) >= 12)
nov = novel(LT, L, tree); dk, dthr = darkp(T3, L, ringD)
# plants in the laid px of a copy of the third file, at the laid px deepest inside
di = nd.distance_transform_edt(L); cand = np.argwhere(L & (di >= min(4, di.max() - 0.5))); ox_ = sorted(cand.tolist(), key=lambda p: p[1])
pick = [ox_[int(len(ox_) * q)] for q in (0.1, 0.35, 0.6, 0.85)]
assert all(abs(p[1] - q[1]) >= 34 for i, p in enumerate(pick) for q in pick[i + 1:]), pick   # plants may not overlap
pl = T3.copy(); plm = {}
def put(nm, c, w, h, val):
    y, x = c; m = np.zeros((H, Wd), bool); m[y - h // 2:y - h // 2 + h, x - w // 2:x - w // 2 + w] = True; m &= L; plm[nm] = m
    if isinstance(val, str): pl[m] = (pl[m] * 0.55).astype(np.int16)
    else: pl[m] = val[m] if hasattr(val, 'shape') else val
put('yellow', pick[0], 6, 6, (230, 220, 40)); put('blue', pick[1], 5, 5, (40, 70, 200))
by_, bx_ = np.argwhere(B & (nd.distance_transform_edt(B) > 8))[0]; bp = np.zeros_like(P); y, x = pick[2]; bp[y - 4:y + 4, x - 4:x + 4] = P[by_ - 4:by_ + 4, bx_ - 4:bx_ + 4]; put('body patch', pick[2], 8, 8, bp)
put('cast shadow', pick[3], 30, 12, 'shadow')
nl_ = novel(lab(pl), L, tree); dl_, _ = darkp(pl, L, ringD)
got = {k_: (cnt(nl_ & m), cnt(dl_ & m), cnt(m)) for k_, m in plm.items()}
mp = []
for ox, oy in yard:
    Ly = shift(L, ox, oy); rg = (dist(Ly) <= 40) & (dist(Ly) > 4) & ~B & ~U & ~O & ~A2 & ~UF & ~F1
    mp.append((cnt(novel(LP, Ly, cKDTree(LP[rg]))), cnt(darkp(P, Ly, rg & (dist(B) >= 12) & (dist(U) >= 12))[0]), cnt(Ly)))
nov_ok = all(got[k_][0] > 0 for k_ in ('yellow', 'blue', 'body patch')) and all(m_[0] <= 0.001 * m_[2] for m_ in mp)
dark_ok = got['cast shadow'][1] > 0 and all(m_[1] == 0 for m_ in mp)
t('d proof', 'plants in the laid px (copy of the third file): (novel px, dark px, planted px)', got)
t('d proof', 'must-pass on the two yardstick places: (novel, dark, px)', mp)
t('d proof', 'novel-colour reader (dE76 > 15 from every parent ring-floor colour, runs of 4+)', 'proved' if nov_ok else 'NOT proved')
t('d proof', 'dark-patch reader (sigma-4 L* < ring floor 0.5 percentile - 3 = %.2f, runs of 25+)' % dthr, 'proved' if dark_ok else 'NOT proved')
t('d', 'laid px with a colour the parent ring floor does not show: m7 part / call part', '%s / %s' % (pls(nov & K7), pls(nov & KC)))
t('d', 'laid dark patches', pls(dk))
# body locator on the parent: parent colour nearer the body's own colours (body px 2+ px inside the matte) than any ring-floor colour, by 5+ dE76
bodyL = LP[B & (nd.distance_transform_edt(B) >= 2)]; tb = cKDTree(bodyL[::3])
def bodyish(Lab, m):
    db, _ = tb.query(Lab[m], k=1); df, _ = tree.query(Lab[m], k=1); out = np.zeros(m.shape, bool); out[m] = db + 5 < df; return out
edge_in = B & (nd.distance_transform_edt(B) <= 3) & (dist(A2) <= 30)
mf_b, mp_b = cnt(bodyish(LP, edge_in)), [cnt(bodyish(LP, shift(L, ox, oy))) for ox, oy in yard]
body_ok = mf_b >= 0.5 * cnt(edge_in) and all(v <= 0.001 * cnt(L) for v in mp_b)
t('d proof', 'body locator (parent colour 5+ dE76 nearer a body colour than any ring-floor colour): must-fail on body px 1-3 px inside the matte edge within 30 px of the masks / must-pass on the yardsticks', '%d of %d / %s: %s' % (mf_b, cnt(edge_in), mp_b, 'proved' if body_ok else 'NOT proved'))
near = A2 & (dist(B) <= 8)
t('d', 'mask px within 8 px of body_matte_r1: FAR / REST-call / REST-left', '%s / %s / %s' % (pls(near & FAR), pls(near & KC), pls(near & KL)))
bl_ = bodyish(LP, A2)
t('d', 'laid or left px where the parent reads body-like (locator): FAR / REST-call / REST-left', '%s / %s / %s' % (pls(bl_ & FAR), pls(bl_ & KC), pls(bl_ & KL)))
t('d', 'of the body-like px: old mark px (the mark colour, not body) / not old mark', '%d / %d' % (cnt(bl_ & O), cnt(bl_ & ~O)))
big = [p_ for p_ in places(nov, 20)[0] if p_[0] >= 9] + places(dk, 20)[0] + places(bl_ & ~O & (dist(B) <= 8), 20)[0]
bin_d = 'not judged' if not (nov_ok and dark_ok) else ('not judged (places to attribute at 200-400%%: %s)' % big if big else 'passed')
t('d bin', 'definition 02', bin_d)
# ---- crops
CR = []
def crop(name, b_, pad, sc, srcs=(('P', P), ('T3', T3))):
    a0, b0, a1, b1 = max(0, b_[0] - pad), max(0, b_[1] - pad), min(Wd, b_[2] + pad), min(H, b_[3] + pad)
    sep = np.full((b1 - b0, 2, 3), 255, np.uint8); parts = []
    for _, A in srcs: parts += [A[b0:b1, a0:a1].astype(np.uint8), sep]
    im = np.concatenate(parts[:-1], 1); im = cv2.resize(im, (im.shape[1] * sc, im.shape[0] * sc), interpolation=cv2.INTER_NEAREST)
    p = OUT + 'PAB82-%s-%s_%s-%s-%dpct-native-%d-%d-%d-%d.png' % (JK, SN, J_T3N, name, sc * 100, a0, b0, a1, b1); assert not os.path.exists(p)
    Image.fromarray(im).quantize(128).save(p, optimize=True); CR.append(os.path.basename(p))
nb = np.nonzero(near.any(0))[0]; nyy = np.nonzero(near.any(1))[0]
if len(nb): crop('body-edge-parent-third', [int(nb.min()), int(nyy.min()), int(nb.max()) + 1, int(nyy.max()) + 1], 6, 4)
xs = np.nonzero(FAR.any(0))[0]; ys = np.nonzero(FAR.any(1))[0]
crop('far-end-parent-first-third', [int(np.nonzero((FAR & (np.arange(Wd)[None, :] > 1150)).any(0))[0].min()) - 10, int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 8, 2, (('P', P), ('T1', T1), ('T3', T3)))
kx = np.nonzero(KC.any(0))[0]
if len(kx):
    for i, (s_, b_) in enumerate(places(KC, 3)[0]): crop('call-px-%d-parent-first-third' % (i + 1), b_, 10, 4, (('P', P), ('T1', T1), ('T3', T3)))
for i, (s_, b_) in enumerate(big[:2]): crop('d-place%d-parent-third' % (i + 1), b_, 8, 4)
t('crops', 'files', CR)
st = os.statvfs('/'); t('disk', 'free bytes on / at end of run', st.f_bavail * st.f_frsize)
t('clock', 'start / end', '%s / %s' % (T0, clock()))
p = OUT + 'PAB82-%s.tsv' % JK; assert not os.path.exists(p); open(p, 'w').write('\n'.join(T) + '\n')
print('\n'.join(T[1:]))
