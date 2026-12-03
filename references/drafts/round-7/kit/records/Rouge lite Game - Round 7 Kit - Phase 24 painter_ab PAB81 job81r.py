# job81r.py: a new file; job81.py (its row-32 run renamed _NOT-PROVED-a-plants-overlapped-unresolved-and-UF) is not edited. Changes: a.'s plants each in one mask only (unresolved and UF share 20 px on row 32);
# masks line adds body&UF and unresolved&UF; registration anchors on a 150 px grid (10 fixed spots gave m12 only 2 anchors); lane/stroke/tint hits on each moment in fp given with places;
# the moment-difference reader kept as an unproved locator (the two moments differ by sigma-1 dE76 > 10 on 620-1018 px of untouched floor of fp size).
# PAB81: rows 32, 33, 34 (AT4-3_m1/m2/m3_t1 bare_r1_t1) against parent, the five _r1 masks, the painter's key and the moments m12 and m9. painter_ab.
# Built from pab75/job75b.py (unedited there). Changes: unsupported_floor (UF) in place of the staying cue, counted and planted in a.; ring split into no mask / body / unresolved / UF;
# UF and key hits counted apart in b.; definition-03 registration of both moments; the join of the two moments (found by exact equality of the still to each moment, row 32 after a
# per-column offset); the laid offset by channel; key-piece steps; a moment-difference locator in d. Run: python3 -B job81.py ROW32|ROW33|ROW34. Writes only under r6/marks/out/pab81/.
import sys, os, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image
from load81 import *
JK = sys.argv[1]; J = JOBS[JK]; SN = J['still']; OUT = W + 'r6/marks/out/pab81/'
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
TA, P, M, MO, info, modes, lossless = load(J); H, Wd = P.shape[:2]
for n_, b_, s_ in info: t('inputs', n_, '%d B sha256 %s' % (b_, s_))
t('inputs', 'grid', 'still, parent, five masks and key all %dx%d; masks and key binary 0/255; still %s; sha and size as ordered (asserted); mask modes %s' % (Wd, H, lossless, modes))
B, O, F, U, UF, K = (M[k] for k in MASKS + ('key',))
for k in MASKS + ('key',): t('masks', k, '%d px, box %s' % (cnt(M[k]), bx(M[k])))
t('masks', 'shared px: fp&body, fp&unresolved, fp&UF, body&unresolved, body&UF, unresolved&UF, key outside fp', '%d, %d, %d, %d, %d, %d, %d' % (cnt(F & B), cnt(F & U), cnt(F & UF), cnt(B & U), cnt(B & UF), cnt(U & UF), cnt(K & ~F)))
t('masks', 'old_mark: in fp / in UF / in neither (box)', '%d / %d / %d %s' % (cnt(O & F), cnt(O & UF), cnt(O & ~F & ~UF), bx(O & ~F & ~UF)))
WX0, WY0, WX1, WY1 = J['WIN']; WIN = np.zeros((H, Wd), bool); WIN[WY0:WY1, WX0:WX1] = True
LP, LT = lab(P), lab(TA)
# moments padded to the grid; a missing column is no support (no stretch)
SUP = {}; MOP = {}
for k, A in MO.items():
    A2 = np.full_like(P, -1); A2[:, :A.shape[1]] = A; MOP[k] = A2; s = np.zeros((H, Wd), bool); s[:, :A.shape[1]] = True; SUP[k] = s
    if A.shape[1] < Wd: t('inputs', k + ' width', '%d of %d columns; column(s) %d..%d have no support, not stretched' % (A.shape[1], Wd, A.shape[1], Wd - 1))
# ---- definition 03: register each moment on the parent
g = lambda A: cv2.cvtColor(np.clip(A, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
GP0 = g(P)
for k, A in MOP.items():
    pose = cv2.GaussianBlur(np.sqrt(((lab(A) - LP) ** 2).sum(-1)), (0, 0), 3) > 15   # where the moment's own pose / glob / splash stands
    bad = nd.binary_dilation(B | F | O | U | UF | pose | ~SUP[k], iterations=40)
    GA = g(A); anc = []
    for (x0, y0) in [(x, y) for y in range(20, H - 116, 150) for x in range(20, Wd - 116, 150)]:
        if bad[y0:y0 + 96, x0:x0 + 96].any(): continue
        best = sorted((float(np.abs(GP0[y0:y0 + 96, x0:x0 + 96] - GA[y0 + dy:y0 + dy + 96, x0 + dx:x0 + dx + 96]).mean()), dx, dy) for dy in range(-6, 7) for dx in range(-6, 7))
        anc.append(((x0, y0), best[0][1], best[0][2], round(best[0][0], 2), round(best[1][0], 2)))
    resid = max(max(abs(a[1]), abs(a[2])) for a in anc) if anc else None
    quiet = ~nd.binary_dilation(B | F | O | U | UF | pose | ~SUP[k], iterations=30)
    bl = lambda X: cv2.GaussianBlur(np.clip(X, 0, 255).astype(np.float32), (0, 0), 25)
    mad = np.abs(bl(A) - bl(P))[quiet].mean(0)
    ok = len(anc) >= 3 and resid is not None and resid <= 1 and float(mad.max()) <= 9
    t('register ' + k, 'anchors (96 px patch at x,y: best dx, dy, mean |gray diff|, next best) on floor 40+ px from both poses, masks and marks', anc)
    t('register ' + k, 'translation used / anchors / largest anchor residual from it (px) / quiet-floor mean |RGB diff| after sigma-25 blur, per channel (0-255), on %d px' % cnt(quiet),
      '0,0 / %d / %s / %s -> %s' % (len(anc), resid, [round(float(v), 2) for v in mad], 'registered (definition 03)' if ok else 'NOT registered'))
    t('register ' + k, 'pose / glob / splash locator of the moment (sigma-3 dE76 to parent > 15) px', '%d, box %s' % (cnt(pose), bx(pose)))
# ---- a. changed px
chg = lambda A: (A != P).any(-1)
C = chg(TA)
f = P.copy(); pts = {}
for nm, m in (('floor in no mask', ~F & ~B & ~U & ~UF), ('body only', B & ~U & ~UF), ('unresolved only', U & ~B & ~UF), ('UF only', UF & ~B & ~U), ('inside fp', F)):
    y, x = np.argwhere(m)[len(np.argwhere(m)) // 3]; f[y, x] = (f[y, x] + 9) % 256; pts[nm] = (int(x), int(y))
Cf = chg(f); proof_a = dict(outside_fp=cnt(Cf & ~F), body=cnt(Cf & B), unresolved=cnt(Cf & U), uf=cnt(Cf & UF), inside_fp=cnt(Cf & F), equal_in_fp=cnt(F & ~Cf))
ok_a = proof_a == dict(outside_fp=4, body=1, unresolved=1, uf=1, inside_fp=1, equal_in_fp=cnt(F) - 1)
t('a proof', 'one px planted on a parent copy in each of %s; must read outside fp 4, body 1, unresolved 1, UF 1, inside fp 1, fp px equal to the parent %d' % (pts, cnt(F) - 1), str(proof_a) + (' proved' if ok_a else ' NOT proved'))
co, cb, cu, cf_, ci = cnt(C & ~F), cnt(C & B), cnt(C & U), cnt(C & UF), cnt(C & F)
t('a', 'changed px outside paint_fp (rule 0)', '%d%s' % (co, (' ' + pls(C & ~F)) if co else ''))
t('a', 'changed px in body_matte (rule 0)', cb); t('a', 'changed px in unresolved (rule 0)', cu); t('a', 'changed px in unsupported_floor (rule 0)', cf_)
t('a', 'changed px inside paint_fp', '%d of %d' % (ci, cnt(F)))
t('a', 'fp px equal to the parent (all three channels)', pls(F & ~C, 12))
t('a', 'fp px equal to the parent: on the key / off the key; key px changed', '%d / %d; %d of %d' % (cnt(F & ~C & K), cnt(F & ~C & ~K), cnt(K & C), cnt(K)))
bin_a = 'not judged' if not ok_a else ('passed' if co == cb == cu == cf_ == 0 else 'fault')
t('a bin', 'definition 02 / 04', bin_a)
# ---- join: which moment the still shows at each fp px
EQ = {}; OFF = {}
for k, A in MOP.items():
    d = TA - A; e = (d == 0).all(-1) & SUP[k]
    if JK == 'ROW32':   # offset along x only: per column median of still - moment over fp px, px within 1 of it in every channel
        med = np.zeros((Wd, 3)); ys, xs = np.nonzero(F)
        for x in np.unique(xs): med[x] = np.median(d[ys[xs == x], x], 0)
        OFF[k] = med; e = (np.abs(d - med[None, :, :]) <= 1).all(-1) & SUP[k]
    EQ[k] = e & F
R12 = EQ['m12'] & ~EQ['m9']; R9 = EQ['m9'] & ~EQ['m12']; RB = EQ['m12'] & EQ['m9']; RN = F & ~EQ['m12'] & ~EQ['m9']
how = 'exact equality of all three channels' if JK != 'ROW32' else 'still - moment within 1 of that moment\'s per-column median of still - moment over fp px, every channel'
t('join', 'fp px the still shows as m12 only / m9 only / both (the moments agree) / neither, by %s' % how, '%d %s / %d %s / %d / %d' % (cnt(R12), bx(R12), cnt(R9), bx(R9), cnt(RB), cnt(RN)))
t('join', 'neither px: on key / off key (places)', '%d / %s' % (cnt(RN & K), pls(RN & ~K)))
J12 = R12 | (RB & (nd.distance_transform_edt(~R12) < nd.distance_transform_edt(~R9)))  # 'both' px go to the nearer side
J9 = (R9 | RB) & ~J12
b12 = J12 & (dist(J9) <= 4); b9 = J9 & (dist(J12) <= 4)
t('join', 'join line: m12 px within 4 px of m9 px / m9 px within 4 px of m12 px (both-px go to the nearer side)', '%d %s / %d %s' % (cnt(b12), bx(b12), cnt(b9), bx(b9)))
GT1 = cv2.GaussianBlur(LT[..., 0], (0, 0), 1.0); GP1 = cv2.GaussianBlur(LP[..., 0], (0, 0), 1.0)
if cnt(b12) and cnt(b9):
    t('c', 'join step L* (m9 band minus m12 band, sigma-1) / mean RGB m12 band / mean RGB m9 band', '%.2f / %s / %s' % (GT1[b9].mean() - GT1[b12].mean(), [round(float(v), 1) for v in TA[b12].mean(0)], [round(float(v), 1) for v in TA[b9].mean(0)]))
if JK == 'ROW32':
    for k, R in (('m12', R12 | RB), ('m9', R9 | RB)):
        d = (TA - MOP[k])[R]
        t('c offset', 'still - %s on the px it shows (%d): mean R,G,B / min / max / largest |.|' % (k, cnt(R)), '%s / %s / %s / %s' % ([round(float(v), 2) for v in d.mean(0)], d.min(0).tolist(), d.max(0).tolist(), np.abs(d).max(0).tolist()))
    for k in OFF:
        xs = np.nonzero(F.any(0))[0]; o = OFF[k][xs]
        t('c offset', 'per-column offset still - %s over fp columns %d..%d: R, G, B at every 100th column' % (k, xs[0], xs[-1]), [(int(x), o[i].round(1).tolist()) for i, x in enumerate(xs) if i % 100 == 0])
# ---- b. lane colour, white stroke and white tint
lane = lambda L: comp((L[..., 1] >= 22) & (L[..., 2] < L[..., 1] - 2), 4)
stroke = lambda L: comp((L[..., 0] >= 70) & (L[..., 1] >= 6) & (L[..., 2] <= 8) & (L[..., 2] >= -8), 4)
tint = lambda L: comp((L[..., 0] >= 62) & (L[..., 0] < 70) & (L[..., 1] >= 6) & (L[..., 2] <= 8) & (L[..., 2] >= -8), 4)
clean = ~F & ~UF & ~O & (dist(B) >= 6) & (dist(U) >= 6) & (dist(F) > 30) & (dist(UF) > 30)
cleanW = clean & (dist(WIN) <= 60)
DET = (('lane colour (a* >= 22, b* < a* - 2, in 8-connected runs of 4+ px)', lane), ('white stroke (L* >= 70, a* >= 6, |b*| <= 8, runs of 4+ px)', stroke), ('white tint (62 <= L* < 70, a* >= 6, |b*| <= 8, runs of 4+ px)', tint))
proved = {}
for nm, fn in DET:
    hp = fn(LP); mf, mp, al = cnt(O & hp), cnt(cleanW & hp), cnt(clean & hp)
    ok = mf >= 100 and mp == 0
    proved[nm] = ok
    t('b proof', nm + ': must-fail inside old_mark on this parent; must-pass on clean floor near the window (%d px: 30+ px from fp and UF, 6+ px from body and unresolved, within 60 px of the window)' % cnt(cleanW), 'old_mark %d of %d hit; clean floor %d hit: %s' % (mf, cnt(O), mp, 'proved' if ok else 'NOT proved'))
    t('b proof', nm + ': the same on all clean floor of the frame (%d px), for spread: its limit' % cnt(clean), '%d hit' % al)
    for k, A in MOP.items(): t('b proof', nm.split(' (')[0] + ': hits on moment %s inside fp (the source floor; a mark carried over would show here): all; in the part the still shows from it' % k, '%s; %d' % (pls(fn(lab(A)) & F & SUP[k]), cnt(fn(lab(A)) & F & SUP[k] & (EQ[k]))))
ring = (dist(F) <= 12) & ~F
REG = (('inside fp', F), ('inside fp, off key', F & ~K), ('inside fp, on key (apart)', F & K), ('inside fp, m12 part', F & J12 & ~K), ('inside fp, m9 part', F & J9 & ~K), ('inside fp, neither part', RN & ~K),
       ('12 px ring, no mask', ring & ~B & ~U & ~UF), ('12 px ring, body px', ring & B), ('12 px ring, unresolved px', ring & U & ~B), ('12 px ring, UF px (apart: far end held on purpose)', ring & UF & ~B & ~U),
       ('UF, all (apart)', UF), ('body px in window', B & WIN), ('unresolved px in window', U & WIN))
res = {}
for nm, fn in DET:
    ht, hp = fn(LT), fn(LP)
    for rn, m in REG:
        res[(nm, rn)] = (cnt(m & ht), cnt(m & hp), cnt(m & ht & ~C))
        t('b', '%s, %s: still hits / parent hits / still hits on unchanged px; of px' % (nm.split(' (')[0], rn), '%d / %d / %d; of %d' % (res[(nm, rn)] + (cnt(m),)))
    for rn, m in (REG[1], REG[2], REG[6], REG[10]):
        if cnt(m & ht): t('b places', '%s, %s, still hits' % (nm.split(' (')[0], rn), pls(m & ht))
bins_b = {}
for nm, fn in DET:
    paint_hits = res[(nm, 'inside fp, off key')][0] + res[(nm, '12 px ring, no mask')][0] - res[(nm, '12 px ring, no mask')][2]
    bins_b[nm] = ('not judged' if nm.startswith('lane') else 'UNKNOWN (measure not proved)') if not proved[nm] else ('fault' if paint_hits else 'passed')
    t('b bin', nm.split(' (')[0] + ' (definition 02; key px and UF counted apart; hits on px the paint did not change are the parent\'s own and move no bin)', bins_b[nm])
# ---- c. edge step by side, key-piece steps, texture, with two yardsticks
ys_, xs_ = np.nonzero(F); x0, x1 = int(xs_.min()), int(xs_.max()) + 1
yy, xx = np.mgrid[:H, :Wd]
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
def kstep(A, G, Fm, Km):
    dk, dnk = nd.distance_transform_edt(Km), dist(Km)
    gi = Fm & Km & (dk <= 4); mo = Fm & ~Km & (dnk <= 4)
    if not cnt(gi) or not cnt(mo): return None
    return dict(step=round(float(G[gi].mean() - G[mo].mean()), 2), key_px=cnt(gi), painted_px=cnt(mo), key_rgb=[round(float(v), 1) for v in A[gi].mean(0)], painted_rgb=[round(float(v), 1) for v in A[mo].mean(0)])
def texture(A, Fm, part, okm):
    L = lab(A)[..., 0]; hp = L - cv2.GaussianBlur(L, (0, 0), 2.0)
    rg = (dist(Fm) <= 12) & ~Fm & okm; inn = Fm & part & okm & (nd.distance_transform_edt(Fm) > 2)
    if not cnt(inn) or not cnt(rg): return None
    return round(float(hp[inn].std()), 3), round(float(hp[rg].std()), 3), round(float(hp[inn].std() / hp[rg].std()), 3), cnt(inn)
bad = B | U | F | O | UF | (dist(F) <= 16) | (dist(UF) <= 16)
Fn = dist(F) <= 16; fy, fx = np.nonzero(Fn)
good = []
for oy in range(-int(fy.min()), H - int(fy.max()), 4):
    for ox in range(-int(fx.min()), Wd - int(fx.max()), 4):
        if abs(oy) < 40 and abs(ox) < 120: continue
        if not bad[fy + oy, fx + ox].any(): good.append((ox, oy))
good.sort(key=lambda o: abs(o[0]) + abs(o[1])); yard = []
for gg in good:
    if all(abs(gg[0] - y[0]) + abs(gg[1] - y[1]) > 150 for y in yard): yard.append(gg)
    if len(yard) == 2: break
t('c', 'yardstick places (fp, key and join shapes moved by dx,dy onto parent floor clean of body, unresolved, fp, UF and old mark, 16 px ring too)', '%d clean offsets found; used %s' % (len(good), yard))
okf = ~B & ~U & ~UF
t('c', 'L* edge step (4 px in minus 4 px out, floor only, UF left out, sigma-1 blur) by side, still: (step, in px, out px)', steps(GT1, F, okf))
t('c', 'the same, parent (old mark inside), for reference', steps(GP1, F, okf))
lbK, nK = nd.label(K, np.ones((3, 3)))
for i in range(1, nK + 1):
    Ki = lbK == i
    t('c', 'key piece %d %s %d px: step (4 px kept-parent side minus 4 px painted side), with mean RGB of each band, still' % (i, bx(Ki), cnt(Ki)), kstep(TA, GT1, F, Ki))
    for j, (ox, oy) in enumerate(yard): t('c', 'yardstick %d: key piece %d shape moved, the same on untouched parent floor' % (j + 1, i), kstep(P, GP1, shift(F, ox, oy), shift(Ki, ox, oy)))
for j, (ox, oy) in enumerate(yard):
    Fy = shift(F, ox, oy)
    t('c', 'yardstick %d at dx %+d dy %+d, untouched parent floor: edge step by side' % (j + 1, ox, oy), steps(GP1, Fy, okf, ox, oy))
    a_, b_ = shift(b12, ox, oy), shift(b9, ox, oy)
    if cnt(a_) and cnt(b_): t('c', 'yardstick %d: join bands moved, step / mean RGB / mean RGB' % (j + 1), '%.2f / %s / %s' % (GP1[b_].mean() - GP1[a_].mean(), [round(float(v), 1) for v in P[a_].mean(0)], [round(float(v), 1) for v in P[b_].mean(0)]))
for pn, pm in (('m12 part', J12 & ~K), ('m9 part', J9 & ~K), ('whole fp', np.ones_like(F))):
    t('c', 'texture, high-pass L* std inside fp (2+ px in) / 12 px ring / ratio / inside px, still, %s' % pn, texture(TA, F, pm, okf))
    for j, (ox, oy) in enumerate(yard):
        t('c', 'yardstick %d texture, %s (shape moved): inside / ring / ratio / px' % (j + 1, pn), texture(P, shift(F, ox, oy), shift(pm, ox, oy), okf))
t('c', 'texture, parent whole fp (mark inside), for reference', texture(P, F, np.ones_like(F), okf))
t('c bin', 'measured and not judged; whether the floor reads as a patch is a look question for blind seats', 'not judged')
# ---- d. anything in fp the parent does not show: novel colour, dark patch, and moment-difference (carried-over) readers, proved with plants
ringP = (dist(F) <= 40) & (dist(F) > 4) & ~B & ~U & ~O & ~UF
tree = cKDTree(LP[ringP])
def novel(L, Fm, tr):
    d, _ = tr.query(L[Fm], k=1); out = np.zeros(Fm.shape, bool); out[Fm] = d > 15; return comp(out, 4)
def darkp(A, Fm, rg):
    Lg = cv2.GaussianBlur(lab(A)[..., 0], (0, 0), 4.0); thr = np.percentile(Lg[rg], 0.5) - 3
    return comp(Fm & (Lg < thr) & (nd.distance_transform_edt(Fm) > 3), 25), round(float(thr), 2)
ringD = ringP & (dist(B) >= 12) & (dist(U) >= 12)
# moment-difference locator: px in fp where the still differs (sigma-1 dE76 > 10) from the moment it does NOT show there, runs of 9+ px: a place one moment shows and the other does not
L12, L9 = cv2.GaussianBlur(lab(MOP['m12']), (0, 0), 1.0), cv2.GaussianBlur(lab(MOP['m9']), (0, 0), 1.0)
def mdiff(A, Fm):
    LA = cv2.GaussianBlur(lab(A), (0, 0), 1.0); d12 = np.sqrt(((LA - L12) ** 2).sum(-1)); d9 = np.sqrt(((LA - L9) ** 2).sum(-1))
    return comp(Fm & (np.maximum(d12, d9) > 10) & SUP['m12'], 9)
nov = novel(LT, F, tree); dk, dthr = darkp(TA, F, ringD); md = mdiff(TA, F)
ys2, xs2 = np.nonzero(F & (nd.distance_transform_edt(F) > 10)); cy0 = int(np.median(ys2)); xs_ok = np.sort(np.unique(xs2[ys2 == cy0]))
pp = [int(xs_ok[int(len(xs_ok) * q)]) for q in (0.15, 0.35, 0.55, 0.8, 0.95)]
pl = TA.copy(); plm = {}
def put(nm, x, w, h, val):
    m = np.zeros((H, Wd), bool); m[cy0 - h // 2:cy0 - h // 2 + h, x:x + w] = True; m &= F; plm[nm] = m
    if isinstance(val, str): pl[m] = (pl[m] * 0.55).astype(np.int16)
    else: pl[m] = val[m] if hasattr(val, 'shape') else val
put('yellow', pp[0], 6, 6, (230, 220, 40)); put('blue', pp[1], 5, 5, (40, 70, 200))
by_, bx_ = np.argwhere(B & (nd.distance_transform_edt(B) > 8))[0]; bp = np.zeros_like(P); bp[cy0 - 4:cy0 + 4, pp[2]:pp[2] + 8] = P[by_ - 4:by_ + 4, bx_:bx_ + 8]; put('body patch', pp[2], 8, 8, bp)
put('cast shadow', pp[3], 20, 14, 'shadow')
# a 10x10 piece of moment m12's own pose (its toad / glob / splash, where it differs most from the parent, away from fp), planted in fp: the carried-over must-fail
pose12 = cv2.GaussianBlur(np.sqrt(((lab(MOP['m12']) - LP) ** 2).sum(-1)), (0, 0), 3) * (dist(F) > 40) * SUP['m12']
py_, px_ = np.unravel_index(np.argmax(pose12), pose12.shape); mp_ = np.zeros_like(P); mp_[cy0 - 5:cy0 + 5, pp[4] - 10:pp[4]] = MOP['m12'][py_ - 5:py_ + 5, px_ - 5:px_ + 5]
put('m12 pose piece from (%d,%d)' % (px_, py_), pp[4] - 10, 10, 10, mp_)
nl_ = novel(lab(pl), F, tree); dl_, _ = darkp(pl, F, ringD); ml_ = mdiff(pl, F)
got = {k_: (cnt(nl_ & m), cnt(dl_ & m), cnt(ml_ & m), cnt(m)) for k_, m in plm.items()}
mp = []
for ox, oy in yard:
    Fy = shift(F, ox, oy); rg = (dist(Fy) <= 40) & (dist(Fy) > 4) & ~B & ~U & ~O & ~UF
    n_ = novel(LP, Fy, cKDTree(LP[rg])); d_, _ = darkp(P, Fy, rg & (dist(B) >= 12) & (dist(U) >= 12)); mp.append((cnt(n_), cnt(d_), cnt(Fy)))
# must-pass for the moment-difference locator: the still's own px, where both moments agree (RB), cannot differ from both; and the moments themselves on a yardstick place where neither moves
mdy = []
for ox, oy in yard:
    Fy = shift(F, ox, oy); mdy.append((cnt(mdiff(MOP['m12'], Fy) & mdiff(MOP['m9'], Fy)), cnt(comp(Fy & (np.sqrt(((L12 - L9) ** 2).sum(-1)) > 10), 9)), cnt(Fy)))
pk = [k_ for k_ in plm if k_.startswith('m12 pose')][0]
nov_ok = got['yellow'][0] > 0 and got['blue'][0] > 0 and got['body patch'][0] > 0 and all(m_[0] <= 0.001 * m_[2] for m_ in mp)
dark_ok = got['cast shadow'][1] > 0 and all(m_[1] == 0 for m_ in mp)
md_ok = got[pk][2] > 0 and got['yellow'][2] > 0 and all(m_[1] <= 0.001 * m_[2] for m_ in mdy)
t('d proof', 'plants in fp (on a copy of the still): (novel-colour px, dark-patch px, moment-difference px, planted px)', got)
t('d proof', 'must-pass on the two yardstick places (each against its own ring): (novel px, dark px, of px)', mp)
t('d proof', 'moment-difference must-pass on the two yardstick places: (m12 vs m9 places of 9+ px at dE > 10 there; the same count; of px)', mdy)
t('d proof', 'novel-colour reader (dE76 > 15 from every parent ring-floor colour, runs of 4+ px)', 'proved' if nov_ok else 'NOT proved')
t('d proof', 'dark-patch reader (sigma-4 L* below the 0.5 percentile, minus 3, of ring floor 12+ px from body and unresolved, here %.2f, 3+ px inside fp, runs of 25+ px)' % dthr, 'proved' if dark_ok else 'NOT proved')
t('d proof', 'moment-difference reader (sigma-1 dE76 > 10 from either moment, runs of 9+ px)', ('proved' if md_ok else 'NOT proved: a locator only; its counts move no bin'))
t('d', 'still px in fp with a colour the parent ring floor does not show', pls(nov))
t('d', 'of them on the key / off the key', '%d / %d' % (cnt(nov & K), cnt(nov & ~K)))
t('d', 'still dark patches in fp (cast-shadow reader)', pls(dk))
t('d', 'still px in fp off the key differing from one of the moments (moment-difference reader): all / in the m12 part / in the m9 part / neither part', '%s / %d / %d / %d' % (pls(md & ~K), cnt(md & ~K & J12), cnt(md & ~K & J9), cnt(md & ~K & RN)))
LgP4 = cv2.GaussianBlur(LP[..., 0], (0, 0), 4.0); om10 = np.percentile(LgP4[O], 10)
for s_, b_ in places(dk, 10)[0]:
    m = np.zeros((H, Wd), bool); m[b_[1]:b_[3], b_[0]:b_[2]] = True; m &= dk
    t('d', 'dark place [%d,%d,%d,%d) %d px: share where the parent is also dark (sigma-4 L* < old-mark p10 %.1f); share next to body (within 12 px)' % (tuple(b_) + (s_, om10)), '%.2f; %.2f' % (cnt(m & (LgP4 < om10)) / s_, cnt(m & (dist(B) <= 12)) / s_))
big = [p_ for p_ in places(nov & ~K, 20)[0] if p_[0] >= 9] + [p_ for p_ in places(dk & ~K, 20)[0]]
if not (nov_ok and dark_ok): bin_d = 'not judged'
elif big: bin_d = 'not judged (places to attribute at 200%%: %s)' % big
else: bin_d = 'passed'
t('d bin', 'definition 02 (novel colour and dark patch; a locator is not ownership; places of 9+ px, and any dark patch, need a 200% attribution)', bin_d)
t('d bin', 'moment-difference places (a locator of where the two moments disagree; not a bin by itself)', ('not proved' if not md_ok else ('%d places to see at 200%%' % places(md & ~K)[1] if cnt(md & ~K) else 'none found')))
# ---- crops: 200%, parent | still
CR = []
def crop(name, b_, pad=6):
    a0, b0, a1, b1 = max(0, b_[0] - pad), max(0, b_[1] - pad), min(Wd, b_[2] + pad), min(H, b_[3] + pad)
    sep = np.full((b1 - b0, 2, 3), 255, np.uint8)
    im = np.concatenate([P[b0:b1, a0:a1].astype(np.uint8), sep, TA[b0:b1, a0:a1].astype(np.uint8)], 1)
    im = cv2.resize(im, (im.shape[1] * 2, im.shape[0] * 2), interpolation=cv2.INTER_NEAREST)
    p = OUT + 'PAB81-%s-%s_bare_r1_t1-%s-200pct-native-%d-%d-%d-%d.png' % (JK, SN, name, a0, b0, a1, b1); assert not os.path.exists(p)
    Image.fromarray(im).quantize(128).save(p, optimize=True); CR.append(os.path.basename(p))
jb = np.nonzero((b12 | b9).any(0))[0]
if len(jb): jx = int(np.median(jb)); crop('join-parent-still', [jx - 60, WY0, jx + 60, WY1], 0)
crop('left-end-parent-still', [WX0, WY0, WX0 + 150, WY1], 0)
crop('right-end-UF-parent-still', [WX1 - 120, WY0, min(Wd, int(np.nonzero(UF.any(0))[0].max()) + 12), WY1], 0)
for i, (s_, b_) in enumerate(big[:2]): crop('d-place%d-parent-still' % (i + 1), b_, 8)
t('crops', 'files (left parent, right still, 2 px white bar)', CR)
st = os.statvfs('/'); t('disk', 'free bytes on / (statvfs, at end of run)', st.f_bavail * st.f_frsize)
t('clock', 'start / end', '%s / %s' % (T0, clock()))
p = OUT + 'PAB81-%s.tsv' % JK; assert not os.path.exists(p); open(p, 'w').write('\n'.join(T) + '\n')
print('\n'.join(T[1:]))
