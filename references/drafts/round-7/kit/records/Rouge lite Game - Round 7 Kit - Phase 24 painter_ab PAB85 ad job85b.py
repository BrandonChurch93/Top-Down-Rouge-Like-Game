# job85b.py: as job85.py (its row-38 run moved to ../ad_not_proved/ _NOT-PROVED-body-reader-took-old-mark) with the body-colour reader kept off old-mark colours, and
# 400% crops tiled along the body edge and on small d. places only.
# job85.py: PAB85 job 2, lines a. b. c. d. of PAB81 on the first-pass takes of rows 38 and 39, my own read, written before any painter record is opened.
# painter_ab. Detectors (lane, stroke, tint; novel colour, dark patch, witness difference) as in pab81/job81r.py (not edited there), proved again on each parent.
# New here: key checks (outside fp, changed, pieces, old mark), the witnessed-px check, old mark apart under UF / unresolved / key, steps along laid px touching
# old mark kept outside fp, a body-colour reader proved with plants for d., 400% crops along the body edge. Run: python3 -B job85.py ROW38|ROW39. Writes only under ad/.
import sys, os, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image
from load85 import *
JK = sys.argv[1]; J = JOBS[JK]; SN = J['still']; OUT = os.path.dirname(os.path.abspath(__file__)) + '/'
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
TA, P, M, MO, info, modes = load(J); H, Wd = P.shape[:2]
for n_, p_, b_, s_, c_ in info: t('inputs', '%s %s' % (n_, p_), '%d B sha256 %s (%s)' % (b_, s_, c_))
t('inputs', 'grid and modes', 'take, parent, witnesses, five masks and key all %dx%d; masks and key binary 0/255 (asserted); modes %s' % (Wd, H, modes))
B, O, F, U, UF, K = (M[k] for k in MASKS + ('key',))
for k in MASKS + ('key',): t('masks', k, '%d px, box %s' % (cnt(M[k]), bx(M[k])))
t('masks', 'shared px: fp&body, fp&unresolved, fp&UF, body&unresolved, body&UF, unresolved&UF, fp&old_mark', ', '.join(str(cnt(a & b)) for a, b in ((F, B), (F, U), (F, UF), (B, U), (B, UF), (U, UF), (F, O))))
fy_, fx_ = np.nonzero(F); WX0, WY0, WX1, WY1 = max(0, fx_.min() - 20), max(0, fy_.min() - 20), min(Wd, fx_.max() + 21), min(H, fy_.max() + 21)
WIN = np.zeros((H, Wd), bool); WIN[WY0:WY1, WX0:WX1] = True; t('masks', 'window (fp box + 20 px)', [int(WX0), int(WY0), int(WX1), int(WY1)])
LP, LT = lab(P), lab(TA); MK = list(MO)
# ---- definition 03
g = lambda A: cv2.cvtColor(np.clip(A, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
GP0 = g(P); POSE = {}; REGOK = {}
for k, A in MO.items():
    pose = cv2.GaussianBlur(np.sqrt(((lab(A) - LP) ** 2).sum(-1)), (0, 0), 3) > 15; POSE[k] = pose
    bad = nd.binary_dilation(B | F | O | U | UF | pose, iterations=40); GA = g(A); anc = []
    for (x0, y0) in [(x, y) for y in range(20, H - 116, 150) for x in range(20, Wd - 116, 150)]:
        if bad[y0:y0 + 96, x0:x0 + 96].any(): continue
        best = sorted((float(np.abs(GP0[y0:y0 + 96, x0:x0 + 96] - GA[y0 + dy:y0 + dy + 96, x0 + dx:x0 + dx + 96]).mean()), dx, dy) for dy in range(-6, 7) for dx in range(-6, 7))
        anc.append(((x0, y0), best[0][1], best[0][2], round(best[0][0], 2), round(best[1][0], 2)))
    resid = max(max(abs(a[1]), abs(a[2])) for a in anc) if anc else None
    quiet = ~nd.binary_dilation(B | F | O | U | UF | pose, iterations=30)
    bl = lambda X: cv2.GaussianBlur(np.clip(X, 0, 255).astype(np.float32), (0, 0), 25)
    mad = np.abs(bl(A) - bl(P))[quiet].mean(0); ok = len(anc) >= 3 and resid is not None and resid <= 1 and float(mad.max()) <= 9; REGOK[k] = ok
    t('register ' + k, 'anchors (96 px patch x,y: best dx, dy, mean |gray diff|, next best) on floor 40+ px from masks, marks and both poses', anc)
    t('register ' + k, 'translation / anchors / largest residual px / quiet-floor mean |RGB diff| after sigma-25 blur (0-255) on px', '0,0 / %d / %s / %s on %d -> %s' % (len(anc), resid, [round(float(v), 2) for v in mad], cnt(quiet), 'registered (definition 03)' if ok else 'NOT registered'))
    t('register ' + k, 'witness pose locator (sigma-3 dE76 to parent > 15): px, box; px of it inside fp', '%d %s; %d' % (cnt(pose), bx(pose), cnt(pose & F)))
# ---- a.
chg = lambda A: (A != P).any(-1)
C = chg(TA)
f = P.copy(); pts = {}
for nm, m in (('floor in no mask', ~F & ~B & ~U & ~UF & ~K), ('body only', B & ~U & ~UF), ('unresolved only', U & ~B & ~UF), ('UF only', UF & ~B & ~U), ('inside fp off key', F & ~K), ('on key', K)):
    if not cnt(m): continue
    y, x = np.argwhere(m)[len(np.argwhere(m)) // 3]; f[y, x] = (f[y, x] + 9) % 256; pts[nm] = (int(x), int(y))
Cf = chg(f); proof_a = dict(outside_fp=cnt(Cf & ~F), body=cnt(Cf & B), unresolved=cnt(Cf & U), uf=cnt(Cf & UF), inside_fp=cnt(Cf & F), key_changed=cnt(Cf & K), key_outside_fp=cnt(K & ~F))
want = dict(outside_fp=4, body=1, unresolved=1, uf=1, inside_fp=2 if cnt(K & F) else 1, key_changed=1 if cnt(K) else 0, key_outside_fp=cnt(K & ~F))
ok_a = proof_a == want
t('a proof', 'one px planted on a parent copy in each of %s; must read %s' % (pts, want), str(proof_a) + (' proved' if ok_a else ' NOT proved'))
co, cb, cu, cf_, ci = cnt(C & ~F), cnt(C & B), cnt(C & U), cnt(C & UF), cnt(C & F)
t('a', 'changed px outside paint_fp (rule 0)', '%d%s' % (co, (' ' + pls(C & ~F)) if co else ''))
t('a', 'changed px in body_matte (rule 0)', cb); t('a', 'changed px in unresolved (rule 0)', cu); t('a', 'changed px in unsupported_floor (rule 0)', cf_)
t('a', 'changed px inside paint_fp', '%d of %d' % (ci, cnt(F)))
t('a', 'key px outside the footprint (rule 0)', cnt(K & ~F)); t('a', 'key px changed (rule 0)', '%d of %d' % (cnt(K & C), cnt(K)))
lbK, nK = nd.label(K, np.ones((3, 3)))
t('a', 'key pieces (8-connected): count; each box and px', '%d; %s' % (nK, '; '.join('%s %d' % (bx(lbK == i), cnt(lbK == i)) for i in range(1, nK + 1))))
t('a', 'key px that are old mark (old_mark_r1)', cnt(K & O))
t('a', 'fp px equal to the parent (all three channels)', pls(F & ~C, 12))
t('a', 'fp px equal to the parent: on the key / not on the key (places)', '%d / %s' % (cnt(F & ~C & K), pls(F & ~C & ~K, 12)))
t('a', 'fp px equal to the parent and not on the key: of them where a witness equals the parent there too (the paint may leave them as they are)', '; '.join('%s %d' % (k, cnt(F & ~C & ~K & (MO[k] == P).all(-1))) for k in MK))
bin_a = 'not judged' if not ok_a else ('passed' if co == cb == cu == cf_ == cnt(K & ~F) == cnt(K & C) == 0 else 'fault')
t('a bin', 'definition 02 (0 changed outside fp, in body, unresolved, UF; 0 key px outside fp; 0 key px changed)', bin_a)
# ---- witnessed: which witness the take shows at each laid px (exact, then one offset per channel)
EQ = {}
for k, A in MO.items():
    EQ[k] = (TA == A).all(-1) & F
    d = (TA - A)[F & C]; off = [int(np.bincount(d[:, c] + 300).argmax() - 300) for c in range(3)]
    t('witnessed', 'laid px (in fp, changed) the take shows as %s exactly; mode of take - %s on laid px; px at that offset' % (k, k), '%d of %d; %s; %d' % (cnt(EQ[k] & C), cnt(F & C), off, cnt(F & C & ((TA - A) == np.array(off)).all(-1))))
ANY = np.zeros((H, Wd), bool)
for k in MK: ANY |= EQ[k]
t('witnessed', 'laid px equal to no witness exactly (places)', pls(F & C & ~ANY))
t('witnessed', 'key px where a witness differs from the parent (sigma-0, any channel): per witness', '; '.join('%s %d of %d' % (k, cnt(K & (MO[k] != P).any(-1)), cnt(K)) for k in MK))
if len(MK) == 2:
    k0, k1 = MK; R0 = EQ[k0] & ~EQ[k1] & C; R1 = EQ[k1] & ~EQ[k0] & C; RB = EQ[k0] & EQ[k1] & C
    t('join', 'laid px the take shows as %s only / %s only / both (the witnesses agree), by exact equality of all three channels' % (k0, k1), '%d %s / %d %s / %d' % (cnt(R0), bx(R0), cnt(R1), bx(R1), cnt(RB)))
    J0 = R0 | (RB & (dist(R0) < dist(R1))); J1 = (R1 | RB) & ~J0
    b0 = J0 & (dist(J1) <= 4); b1 = J1 & (dist(J0) <= 4)
    t('join', 'join bands: %s px within 4 px of %s px / the reverse (both-px go to the nearer side)' % (k0, k1), '%d %s / %d %s' % (cnt(b0), bx(b0), cnt(b1), bx(b1)))
else:
    J0 = F & C; J1 = np.zeros_like(F); b0 = b1 = J1; t('join', 'one witness (%s): no join' % MK[0], 'none')
# ---- b. lane colour, white stroke, white tint, proved on this parent
lane = lambda L: comp((L[..., 1] >= 22) & (L[..., 2] < L[..., 1] - 2), 4)
stroke = lambda L: comp((L[..., 0] >= 70) & (L[..., 1] >= 6) & (L[..., 2] <= 8) & (L[..., 2] >= -8), 4)
tint = lambda L: comp((L[..., 0] >= 62) & (L[..., 0] < 70) & (L[..., 1] >= 6) & (L[..., 2] <= 8) & (L[..., 2] >= -8), 4)
clean = ~F & ~UF & ~O & ~U & (dist(B) >= 6) & (dist(U) >= 6) & (dist(F) > 30) & (dist(UF) > 30) & (dist(O) > 30)
cleanW = clean & (dist(WIN) <= 60)
DET = (('lane colour (a* >= 22, b* < a* - 2, in 8-connected runs of 4+ px)', lane), ('white stroke (L* >= 70, a* >= 6, |b*| <= 8, runs of 4+ px)', stroke), ('white tint (62 <= L* < 70, a* >= 6, |b*| <= 8, runs of 4+ px)', tint))
proved = {}
for nm, fn in DET:
    hp = fn(LP); mf, mp, al = cnt(O & hp), cnt(cleanW & hp), cnt(clean & hp); ok = mf >= 100 and mp == 0; proved[nm] = ok
    t('b proof', nm + ': must-fail inside old_mark on this parent; must-pass on clean floor near the window (%d px: 30+ px from fp, UF and old mark, 6+ px from body and unresolved, within 60 px of the window)' % cnt(cleanW), 'old_mark %d of %d hit; clean floor %d hit: %s' % (mf, cnt(O), mp, 'proved' if ok else 'NOT proved'))
    t('b proof', nm + ': the same on all clean floor of the frame (%d px), for spread' % cnt(clean), '%d hit' % al)
    for k, A in MO.items(): t('b proof', nm.split(' (')[0] + ': hits on witness %s inside fp (a mark carried over would show here)' % k, pls(fn(lab(A)) & F))
t('b apart', 'old mark held on purpose: under unsupported_floor_r1 / under unresolved_r1 / together (union) / on the key', '%d / %d / %d / %d' % (cnt(O & UF), cnt(O & U), cnt(O & (UF | U)), cnt(O & K)))
t('b apart', 'old mark under neither UF, unresolved nor the key: inside fp / outside fp', '%d / %d %s' % (cnt(O & ~UF & ~U & ~K & F), cnt(O & ~UF & ~U & ~K & ~F), bx(O & ~UF & ~U & ~K & ~F)))
ring = (dist(F) <= 12) & ~F
REG = (('inside fp', F), ('inside fp, off key', F & ~K), ('inside fp, on key (apart)', F & K), ('12 px ring, no mask', ring & ~B & ~U & ~UF & ~O), ('12 px ring, old mark kept outside fp (no UF, no unresolved)', ring & O & ~U & ~UF),
       ('12 px ring, body px', ring & B), ('12 px ring, unresolved px (apart)', ring & U & ~B), ('12 px ring, UF px (apart)', ring & UF & ~B & ~U), ('UF, all (apart)', UF), ('unresolved, all (apart)', U), ('body px in window', B & WIN))
res = {}
for nm, fn in DET:
    ht, hp = fn(LT), fn(LP)
    for rn, m in REG:
        res[(nm, rn)] = (cnt(m & ht), cnt(m & hp), cnt(m & ht & ~C))
        t('b', '%s, %s: take hits / parent hits / take hits on unchanged px; of px' % (nm.split(' (')[0], rn), '%d / %d / %d; of %d' % (res[(nm, rn)] + (cnt(m),)))
    for rn, m in (REG[1], REG[3]):
        if cnt(m & ht): t('b places', '%s, %s, take hits' % (nm.split(' (')[0], rn), pls(m & ht))
bins_b = {}
for nm, fn in DET:
    paint_hits = res[(nm, 'inside fp, off key')][0] + res[(nm, '12 px ring, no mask')][0] - res[(nm, '12 px ring, no mask')][2]
    bins_b[nm] = ('not judged' if nm.startswith('lane') else 'UNKNOWN (measure not proved)') if not proved[nm] else ('fault' if paint_hits else 'passed')
    t('b bin', nm.split(' (')[0] + ' (definition 02; key, UF and unresolved counted apart; hits on unchanged px are the parent\'s own)', bins_b[nm])
# ---- c. measured, not judged
GT1 = cv2.GaussianBlur(LT[..., 0], (0, 0), 1.0); GP1 = cv2.GaussianBlur(LP[..., 0], (0, 0), 1.0)
yy, xx = np.mgrid[:H, :Wd]; x0, x1 = int(fx_.min()), int(fx_.max()) + 1
colc = np.full(Wd, np.nan)
for x in range(x0, x1):
    c_ = np.nonzero(F[:, x])[0]
    if len(c_): colc[x] = c_.mean()
shift = lambda m, ox, oy: np.roll(np.roll(m, oy, 0), ox, 1)
def side_masks(ox=0, oy=0):
    cc = np.full(Wd, np.nan); lo, hi = max(0, x0 + ox), min(Wd, x1 + ox); cc[lo:hi] = colc[lo - ox:hi - ox] + oy
    cy = cc[np.clip(xx, 0, Wd - 1)]; cy = np.where(np.isnan(cy), -1, cy)
    lt_ = xx < x0 + ox + 25; rt_ = xx >= x1 + ox - 25; mid = ~lt_ & ~rt_
    return dict(top=mid & (yy < cy), bottom=mid & (yy >= cy), left_end=lt_, right_end=rt_)
def steps(G, Fm, okm, ox=0, oy=0):
    di, do = nd.distance_transform_edt(Fm), dist(Fm); ei = Fm & (di <= 4) & okm; eo = ~Fm & (do <= 4) & okm; out = {}
    for s, sm in side_masks(ox, oy).items():
        i, o = ei & sm, eo & sm; out[s] = (round(float(G[i].mean() - G[o].mean()), 2) if cnt(i) and cnt(o) else None, cnt(i), cnt(o))
    return out
def bstep(A, G, Xm, Ym):
    if not cnt(Xm) or not cnt(Ym): return None
    return dict(step=round(float(G[Xm].mean() - G[Ym].mean()), 2), px=(cnt(Xm), cnt(Ym)), rgb=([round(float(v), 1) for v in A[Xm].mean(0)], [round(float(v), 1) for v in A[Ym].mean(0)]))
bad = B | U | F | O | UF | (dist(F) <= 16) | (dist(UF) <= 16) | (dist(O) <= 16) | (dist(U) <= 16)
Fn = dist(F) <= 16; fy, fx = np.nonzero(Fn); good = []
for oy in range(-int(fy.min()), H - int(fy.max()), 4):
    for ox in range(-int(fx.min()), Wd - int(fx.max()), 4):
        if abs(oy) < 40 and abs(ox) < 120: continue
        if not bad[fy + oy, fx + ox].any(): good.append((ox, oy))
good.sort(key=lambda o: abs(o[0]) + abs(o[1])); yard = []
for gg in good:
    if all(abs(gg[0] - y[0]) + abs(gg[1] - y[1]) > 150 for y in yard): yard.append(gg)
    if len(yard) == 2: break
t('c', 'yardstick places (shapes moved by dx,dy onto parent floor clean of body, unresolved, fp, UF and old mark, 16 px ring too)', '%d clean offsets; used %s' % (len(good), yard))
okf = ~B & ~U & ~UF & ~O
t('c', 'L* edge step (4 px in minus 4 px out, floor only: body, unresolved, UF and old mark left out, sigma-1) by side, take: (step, in px, out px)', steps(GT1, F, okf))
t('c', 'the same, parent, for reference', steps(GP1, F, okf))
for j, (ox, oy) in enumerate(yard): t('c', 'yardstick %d at dx %+d dy %+d, parent floor: edge step by side' % (j + 1, ox, oy), steps(GP1, shift(F, ox, oy), okf, ox, oy))
if cnt(b0) and cnt(b1):
    t('c join', 'step across the join, L* sigma-1 (%s band minus %s band) / mean RGB each band, take' % (MK[1], MK[0]), bstep(TA, GT1, b1, b0))
    for j, (ox, oy) in enumerate(yard): t('c join', 'yardstick %d: join bands moved, parent floor' % (j + 1), bstep(P, GP1, shift(b1, ox, oy), shift(b0, ox, oy)))
for i in range(1, nK + 1):
    Ki = lbK == i; gi = Ki & F & (nd.distance_transform_edt(Ki) <= 4); mo = F & ~K & C & (dist(Ki) <= 4)
    t('c key', 'key piece %d %s %d px: step L* sigma-1 (4 px parent-kept side minus 4 px painted side) / mean RGB each, take' % (i, bx(Ki), cnt(Ki)), bstep(TA, GT1, gi, mo))
    for j, (ox, oy) in enumerate(yard[:1]): t('c key', 'yardstick 1: key piece %d shapes moved, parent floor' % i, bstep(P, GP1, shift(gi, ox, oy), shift(mo, ox, oy)))
OK_out = O & ~F & ~UF & ~U          # old mark kept outside fp (not under UF or unresolved)
laidT = F & C & (dist(OK_out) <= 4); omT = OK_out & (dist(F & C) <= 4)
t('c old mark', 'laid px within 4 px of old mark kept outside fp (no UF, no unresolved): laid px / old-mark px; step L* sigma-1 laid minus old mark / mean RGB each, take', '%d %s / %d %s; %s' % (cnt(laidT), bx(laidT), cnt(omT), bx(omT), bstep(TA, GT1, laidT, omT)))
for nmx, Mx in (('UF', UF & O), ('unresolved', U & O)):
    lt = F & C & (dist(Mx) <= 4); om = Mx & ~F & (dist(F & C) <= 4)
    t('c old mark', 'laid px within 4 px of old mark held under %s / that old mark; step L* laid minus mark / mean RGB, take' % nmx, '%d %s / %d %s; %s' % (cnt(lt), bx(lt), cnt(om), bx(om), bstep(TA, GT1, lt, om)))
def texture(A, Fm, okm):
    L = lab(A)[..., 0]; hp = L - cv2.GaussianBlur(L, (0, 0), 2.0); rg = (dist(Fm) <= 12) & ~Fm & okm; inn = Fm & okm & (nd.distance_transform_edt(Fm) > 2)
    if not cnt(inn) or not cnt(rg): return None
    return round(float(hp[inn].std()), 3), round(float(hp[rg].std()), 3), round(float(hp[inn].std() / hp[rg].std()), 3), cnt(inn)
t('c', 'texture, high-pass L* std inside fp (2+ px in) / 12 px ring / ratio / px, take', texture(TA, F, okf))
t('c', 'the same, parent (old mark inside), for reference', texture(P, F, okf))
for j, (ox, oy) in enumerate(yard): t('c', 'yardstick %d texture, parent floor (shape moved)' % (j + 1), texture(P, shift(F, ox, oy), okf))
t('c bin', 'measured and not judged', 'not judged')
# ---- d. novel colour, dark patch, witness-difference, body colour; proved with plants
ringP = (dist(F) <= 40) & (dist(F) > 4) & ~B & ~U & ~O & ~UF
tree = cKDTree(LP[ringP])
def novel(L, Fm, tr):
    d, _ = tr.query(L[Fm], k=1); out = np.zeros(Fm.shape, bool); out[Fm] = d > 15; return comp(out, 4)
def darkp(A, Fm, rg):
    Lg = cv2.GaussianBlur(lab(A)[..., 0], (0, 0), 4.0); thr = np.percentile(Lg[rg], 0.5) - 3
    return comp(Fm & (Lg < thr) & (nd.distance_transform_edt(Fm) > 3), 25), round(float(thr), 2)
ringD = ringP & (dist(B) >= 12) & (dist(U) >= 12)
LW = {k: cv2.GaussianBlur(lab(A), (0, 0), 1.0) for k, A in MO.items()}
def mdiff(A, Fm):
    LA = cv2.GaussianBlur(lab(A), (0, 0), 1.0); d = np.min([np.sqrt(((LA - LW[k]) ** 2).sum(-1)) for k in MK], 0)
    return comp(Fm & (d > 10), 9)
# body-colour reader: a px is body-like where its Lab is nearer (dE76) to the parent's body_matte colours (3+ px in) than to ring floor colours, by 5+, runs of 4+ px
Bin = B & (nd.distance_transform_edt(B) >= 3); sub = lambda m: LP[m][::max(1, cnt(m) // 20000)]
tb = cKDTree(sub(Bin)); tf = cKDTree(sub(ringP)); to = cKDTree(sub(O & ~B))
def bodyish(L, Fm):   # nearer to body colours than to both ring floor and old-mark colours, by 5+, and within 10 of a body colour
    db, _ = tb.query(L[Fm], k=1); df, _ = tf.query(L[Fm], k=1); do_, _ = to.query(L[Fm], k=1); out = np.zeros(Fm.shape, bool); out[Fm] = (db + 5 < np.minimum(df, do_)) & (db < 10); return comp(out, 4)
LAID = F & C
nov = novel(LT, F, tree); dk, dthr = darkp(TA, F, ringD); md = mdiff(TA, LAID); bodP = bodyish(LP, LAID); bodT = bodyish(LT, LAID)
# plants on a copy of the take, inside laid px, spread along x at the fp's middle row
ys2, xs2 = np.nonzero(LAID & (nd.distance_transform_edt(F) > 6)); cy0 = int(np.median(ys2)); xs_ok = np.sort(np.unique(xs2[ys2 == cy0]))
pp = [int(xs_ok[int(len(xs_ok) * q)]) for q in (0.1, 0.3, 0.5, 0.7, 0.9)]
pl = TA.copy(); plm = {}
def put(nm, x, w, h, val):
    m = np.zeros((H, Wd), bool); m[cy0 - h // 2:cy0 - h // 2 + h, x:x + w] = True; m &= LAID; plm[nm] = m
    if isinstance(val, str): pl[m] = (pl[m] * 0.55).astype(np.int16)
    else: pl[m] = val[m] if hasattr(val, 'shape') else val
put('yellow', pp[0], 6, 6, (230, 220, 40)); put('blue', pp[1], 5, 5, (40, 70, 200))
by_, bx_ = np.argwhere(B & (nd.distance_transform_edt(B) > 8))[0]; bp = np.zeros_like(P); bp[cy0 - 4:cy0 + 4, pp[2]:pp[2] + 8] = P[by_ - 4:by_ + 4, bx_:bx_ + 8]; put('body patch', pp[2], 8, 8, bp)
put('cast shadow', pp[3], 20, 14, 'shadow')
k0 = MK[0]; pw = cv2.GaussianBlur(np.sqrt(((lab(MO[k0]) - LP) ** 2).sum(-1)), (0, 0), 3) * (dist(F) > 40)
py_, px_ = np.unravel_index(np.argmax(pw), pw.shape); mp_ = np.zeros_like(P); mp_[cy0 - 5:cy0 + 5, pp[4] - 10:pp[4]] = MO[k0][py_ - 5:py_ + 5, px_ - 5:px_ + 5]
put('%s pose piece from (%d,%d)' % (k0, px_, py_), pp[4] - 10, 10, 10, mp_)
Lpl = lab(pl); nl_ = novel(Lpl, F, tree); dl_, _ = darkp(pl, F, ringD); ml_ = mdiff(pl, LAID); bl_ = bodyish(Lpl, LAID)
got = {k_: (cnt(nl_ & m), cnt(dl_ & m), cnt(ml_ & m), cnt(bl_ & m), cnt(m)) for k_, m in plm.items()}
mp = []
for ox, oy in yard:
    Fy = shift(F, ox, oy); rg = (dist(Fy) <= 40) & (dist(Fy) > 4) & ~B & ~U & ~O & ~UF
    n_ = novel(LP, Fy, cKDTree(LP[rg])); d_, _ = darkp(P, Fy, rg & (dist(B) >= 12) & (dist(U) >= 12)); b_ = bodyish(LP, Fy); m_ = comp(Fy & (np.min([np.sqrt(((cv2.GaussianBlur(LP, (0, 0), 1.0) - LW[k]) ** 2).sum(-1)) for k in MK], 0) > 10), 9)
    mp.append((cnt(n_), cnt(d_), cnt(m_), cnt(b_), cnt(Fy)))
pk = [k_ for k_ in plm if 'pose piece' in k_][0]
nov_ok = got['yellow'][0] > 0 and got['blue'][0] > 0 and got['body patch'][0] > 0 and all(m_[0] <= 0.001 * m_[4] for m_ in mp)
dark_ok = got['cast shadow'][1] > 0 and all(m_[1] == 0 for m_ in mp)
md_ok = got[pk][2] > 0 and got['yellow'][2] > 0 and all(m_[2] <= 0.001 * m_[4] for m_ in mp)
bod_ok = got['body patch'][3] > 0 and got['yellow'][3] == 0 and all(m_[3] <= 0.001 * m_[4] for m_ in mp)
t('d proof', 'plants in laid px on a copy of the take: (novel px, dark px, witness-difference px, body-colour px, planted px)', got)
t('d proof', 'must-pass on the yardstick places of parent floor: (novel, dark, witness-difference on the parent, body-colour, of px)', mp)
t('d proof', 'novel-colour reader (dE76 > 15 from every parent ring-floor colour, runs of 4+)', 'proved' if nov_ok else 'NOT proved')
t('d proof', 'dark-patch reader (sigma-4 L* below ring floor p0.5 minus 3 = %.2f, 3+ px in, runs of 25+)' % dthr, 'proved' if dark_ok else 'NOT proved')
t('d proof', 'witness-difference reader (sigma-1 dE76 > 10 from every witness, runs of 9+)', 'proved' if md_ok else 'NOT proved: a locator only')
t('d proof', 'body-colour reader (dE76 to parent body_matte colours 3+ px in under 10, and 5+ nearer than to ring floor and to old-mark colours, runs of 4+)', 'proved' if bod_ok else 'NOT proved: a locator only')
t('d', 'take px in fp with a colour the parent ring floor does not show (on key / off key)', '%s (%d / %d)' % (pls(nov), cnt(nov & K), cnt(nov & ~K)))
t('d', 'take dark patches in fp', pls(dk))
t('d', 'laid px differing from every witness (carried-over locator)', pls(md))
t('d', 'laid px where the PARENT is body-coloured (body-colour reader on the parent; the place a body, skin or outline was painted over)', pls(bodP, 12))
t('d', 'laid px where the TAKE is body-coloured (carried over or kept)', pls(bodT, 12))
edge = LAID & (dist(B) <= 6)
t('d', 'laid px within 6 px of body_matte (the body edge inside fp): px / box', '%d %s' % (cnt(edge), bx(edge)))
t('d', 'laid px within 6 px of body_matte where the parent is body-coloured', pls(edge & bodP, 12))
big = [p_ for p_ in places(nov & ~K, 20)[0] if p_[0] >= 9] + places(dk, 20)[0] + [p_ for p_ in places(bodP, 20)[0]] + [p_ for p_ in places(md, 20)[0] if p_[0] >= 9]
if not (nov_ok and dark_ok and bod_ok): bin_d = 'not judged (a reader not proved)'
elif big: bin_d = 'not judged until seen at 400%%: places %s' % big[:12]
else: bin_d = 'passed'
t('d bin', 'definition 02 (pending the 400% read)', bin_d)
# ---- crops: 400%, parent | take, along the body edge inside fp and on d. places
CR = []
def crop(name, b_, pad=6, z=4):
    a0, b0_, a1, b1_ = max(0, b_[0] - pad), max(0, b_[1] - pad), min(Wd, b_[2] + pad), min(H, b_[3] + pad)
    sep = np.full((b1_ - b0_, 1, 3), 255, np.uint8)
    im = np.concatenate([P[b0_:b1_, a0:a1].astype(np.uint8), sep, TA[b0_:b1_, a0:a1].astype(np.uint8)], 1)
    im = cv2.resize(im, (im.shape[1] * z, im.shape[0] * z), interpolation=cv2.INTER_NEAREST)
    p = OUT + 'PAB85-%s-%s_bare_r1_t1-%s-parent-take-%dpct-native-%d-%d-%d-%d.png' % (JK, SN, name, z * 100, a0, b0_, a1, b1_); assert not os.path.exists(p)
    Image.fromarray(im).quantize(96).save(p, optimize=True); CR.append(os.path.basename(p))
tiles = []
for s_, b_ in places(edge, 6)[0]:
    for ty in range(b_[1], b_[3], 44):
        for tx in range(b_[0], b_[2], 64):
            tb_ = [tx, ty, min(b_[2], tx + 64), min(b_[3], ty + 44)]
            if cnt(edge[tb_[1]:tb_[3], tb_[0]:tb_[2]]): tiles.append(tb_)
for i, b_ in enumerate(tiles[:8]): crop('body-edge-%d' % (i + 1), b_, 6)
t('crops', 'body-edge tiles (64x44, 400%%): %d made of %d that hold laid px within 6 px of body_matte' % (min(8, len(tiles)), len(tiles)), tiles)
dpl = [p_ for p_ in places(dk, 4)[0]] + [p_ for p_ in places(md, 4)[0]] + [p_ for p_ in places(bodP, 4)[0]] + [p_ for p_ in places(nov, 4)[0] if p_[0] >= 9]
for i, (s_, b_) in enumerate([p_ for p_ in dpl if (p_[1][2] - p_[1][0]) <= 90 and (p_[1][3] - p_[1][1]) <= 70][:6]): crop('d-place-%d' % (i + 1), b_, 8)
for i, (s_, b_) in enumerate(places(K, 3)[0]): crop('key-piece-%d' % (i + 1), b_, 6)
t('crops', 'files (left parent, right take, 1 px white bar, nearest-neighbour)', CR)
st = os.statvfs('/'); t('disk', 'free bytes on / at end of run', st.f_bavail * st.f_frsize)
t('clock', 'start / end', '%s / %s' % (T0, clock()))
p = OUT + 'PAB85-%s-OWN.tsv' % JK; assert not os.path.exists(p); open(p, 'x').write('\n'.join(T) + '\n')
np.savez_compressed(OUT + '.own85-%s.npz' % JK, R0=(EQ[MK[0]] & C), R1=(EQ[MK[-1]] & C), J0=J0, J1=J1) if True else None
print('\n'.join(T[1:]))
