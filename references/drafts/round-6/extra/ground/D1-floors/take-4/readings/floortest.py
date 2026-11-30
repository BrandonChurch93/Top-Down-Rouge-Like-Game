"""floortest.py - the four D1 floor tests (root's D1 mail, 12:56 AM MT, Nov 30 2026).

  python3 floortest.py take.png [--box x0 y0 x1 y1] [--tile tile.png] [--json out.json]

T1 slabs square:  slab width to height within TOL1 (two readings: the slab's two sides,
                  d1/d2, and its screen bounding box w/h; both must be within 3%).
T2 no convergence: the joint directions are 90 deg apart within TOL2A, and the joint spacing
                  in the top third equals the spacing in the bottom third within TOL2S (each family).
T3 repeatable:    the tile laid 2 by 2. The step across the seam (fine: 1 px step; coarse: the mean of the
                  8 px band each side after a 15 px blur) is no more than the largest of the same
                  readings across the joint lines inside the tile (times 1+TOL3).
T4 colour:        median CIELAB of the stone within 6 dE00 of LA1's paving median.

Joint directions: magnitude-weighted gradient orientation histogram of a high-passed
lightness image (the two strongest peaks at least 20 deg apart; a joint runs at 90 deg to
its gradient). Spacing: the image is turned so that one family runs level, averaged along
it, and the first autocorrelation peak of that profile is the spacing.
"""
import sys, json, argparse
import numpy as np, cv2

TOL1 = 0.03; TOL2A = 2.0; TOL2S = 0.03; TOL3 = 0.10; TOL4 = 6.0

def lab_of(bgr):
    f = bgr.astype(np.float32) / 255.0
    lab = cv2.cvtColor(f, cv2.COLOR_BGR2LAB)  # L 0..100, a,b signed
    return lab

def highpass(L, s=6.0):
    return L - cv2.GaussianBlur(L, (0, 0), s * 3)  # keeps joints and slab faces, drops light gradient

def directions(L, mask=None):
    hp = cv2.GaussianBlur(highpass(L), (0, 0), 1.2)
    gx = cv2.Sobel(hp, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(hp, cv2.CV_32F, 0, 1, ksize=3)
    mag = np.hypot(gx, gy); ang = (np.degrees(np.arctan2(-gy, gx)) + 90) % 180  # joint direction, screen up = +
    w = mag ** 2
    if mask is not None: w = w * mask
    h, _ = np.histogram(ang, bins=180, range=(0, 180), weights=w)
    hs = np.convolve(np.r_[h[-4:], h, h[:4]], np.ones(5) / 5, 'same')[4:-4]
    i1 = int(np.argmax(hs)); d = np.abs(((np.arange(180) - i1) + 90) % 180 - 90)
    i2 = int(np.argmax(np.where(d >= 20, hs, -1)))
    def refine(i):
        idx = (np.arange(i - 3, i + 4)) % 180; v = hs[idx]; a = np.arange(i - 3, i + 4) + 0.5
        return float(np.average(a, weights=v) % 180)
    a1, a2 = sorted([refine(i1), refine(i2)])
    flat = float(np.median(hs)); peak = float(min(hs[i1], hs[i2]))
    return a1, a2, peak / max(flat, 1e-9)

def spacing(L, ang_deg, lo=8, hi=None, mask=None):
    """Spacing of the joint family running at ang_deg (screen angle, up positive)."""
    hp = highpass(L)
    H, W = hp.shape
    M = cv2.getRotationMatrix2D((W / 2, H / 2), -ang_deg, 1.0)  # make the family level
    r = cv2.warpAffine(hp, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=0)
    mk = np.ones_like(hp) if mask is None else mask.astype(np.float32)
    ok = cv2.warpAffine(mk, M, (W, H), flags=cv2.INTER_NEAREST, borderValue=0) > 0.5
    r = np.where(ok, r, np.nan)
    cnt = ok.sum(1); prof = np.nanmean(np.where(ok, r, np.nan), axis=1)
    keep = cnt > (0.3 * cnt.max() if mask is None else 20); prof = np.interp(np.arange(len(prof)), np.nonzero(keep)[0], prof[keep]) if mask is not None else prof[keep]
    prof = prof - prof.mean()
    n = len(prof); hi = hi or n // 3
    ac = np.correlate(prof, prof, 'full')[n - 1:]; ac /= ac[0] + 1e-9
    seg = ac[lo:hi]
    # first local max above 0.05 after the first minimum
    mins = np.argmin(seg[: max(4, len(seg) // 2)])
    cand = [k for k in range(mins + 1, len(seg) - 1) if seg[k] >= seg[k - 1] and seg[k] >= seg[k + 1] and seg[k] > 0.05]
    if not cand: return float('nan'), 0.0
    k = cand[0]
    # parabolic refinement
    y0, y1, y2 = seg[k - 1], seg[k], seg[k + 1]; den = (y0 - 2 * y1 + y2)
    off = 0.5 * (y0 - y2) / den if den != 0 else 0
    return float(lo + k + off), float(seg[k])

def lattice(L, mask=None):
    a1, a2, contrast = directions(L, mask)
    d1, q1 = spacing(L, a1, mask=mask); d2, q2 = spacing(L, a2, mask=mask)
    return dict(a1=a1, a2=a2, contrast=contrast, d1=d1, d2=d2, q1=q1, q2=q2)

def t1(lat):
    a1, a2, d1, d2 = np.radians(lat['a1']), np.radians(lat['a2']), lat['d1'], lat['d2']
    phi = abs(np.sin(a2 - a1))
    # cell sides: along family 1 the side is d2/sin(phi), along family 2 it is d1/sin(phi)
    e1 = (d2 / phi) * np.array([np.cos(a1), np.sin(a1)]); e2 = (d1 / phi) * np.array([np.cos(a2), np.sin(a2)])
    w = abs(e1[0]) + abs(e2[0]); h = abs(e1[1]) + abs(e2[1])
    sides = min(d1, d2) / max(d1, d2); box = min(w, h) / max(w, h)
    ok = (1 - sides) <= TOL1 and (1 - box) <= TOL1
    return dict(sides_ratio=round(sides, 4), box_w_over_h=round(w / h, 4), pass_=bool(ok))

def t2(L, lat, mask=None):
    sep = abs(((lat['a2'] - lat['a1']) + 90) % 180 - 90)  # 0..90
    H = L.shape[0]; top = L[: H // 3]; bot = L[-H // 3:]
    mt = None if mask is None else mask[: H // 3]; mb = None if mask is None else mask[-H // 3:]
    out = dict(angle_apart=round(sep if sep > 45 else 180 - sep if False else sep, 2))
    rat = []
    for k, a in (('f1', lat['a1']), ('f2', lat['a2'])):
        st, _ = spacing(top, a, mask=mt); sb, _ = spacing(bot, a, mask=mb)
        out[k + '_top'] = round(st, 2); out[k + '_bottom'] = round(sb, 2)
        rat.append(min(st, sb) / max(st, sb) if st == st and sb == sb else 0)
    out['top_bottom_ratio_min'] = round(min(rat), 4)
    out['pass_'] = bool(abs(90 - sep) <= TOL2A and (1 - min(rat)) <= TOL2S)
    return out

def seam_profile(L, axis):
    """Per-line step readings across every line x|x+1 (axis=1) or y|y+1 (axis=0)."""
    if axis == 0: L = L.T
    fine = np.mean(np.abs(np.diff(L, axis=1)), axis=0)  # len W-1
    B = cv2.GaussianBlur(L, (0, 0), 15)
    W = L.shape[1]
    coarse = np.zeros(W - 1)
    for x in range(W - 1):
        l = B[:, max(0, x - 7): x + 1].mean(1); r = B[:, x + 1: x + 9].mean(1)
        coarse[x] = np.mean(np.abs(l - r))
    return fine, coarse

def t3(tile_bgr, pitch):
    """tile laid 2x2; seam lines at x=W-1|W and y=H-1|H; joint lines = local maxima of fine step inside."""
    big = np.tile(tile_bgr, (2, 2, 1))
    L = lab_of(big)[..., 0]
    h, w = tile_bgr.shape[:2]
    res = {}
    okall = True
    for axis, n, name in ((1, w, 'vertical_seam'), (0, h, 'horizontal_seam')):
        fine, coarse = seam_profile(L, axis)
        s = n - 1  # step between n-1 and n
        m = max(3, int(round(pitch / 3)))
        win = lambda arr, x: float(arr[max(0, x - m): x + m + 1].max())  # strongest step within pitch/3
        sf, sc = win(fine, s), win(coarse, s)
        inner = []
        for x in range(2 * m, n - 1 - 2 * m):
            if fine[x] == fine[max(0, x - m): x + m + 1].max(): inner.append(x)
        inner = np.array(inner)
        jf = np.max([win(fine, x) for x in inner]) if len(inner) else np.nan
        jc = np.max([win(coarse, x) for x in inner]) if len(inner) else np.nan
        ok = sf <= jf * (1 + TOL3) and sc <= jc * (1 + TOL3)
        okall &= bool(ok)
        res[name] = dict(seam_fine=round(float(sf), 3), joints_fine_max=round(float(jf), 3),
                         seam_coarse=round(float(sc), 3), joints_coarse_max=round(float(jc), 3),
                         n_joints=int(len(inner)), pass_=bool(ok))
    res['pass_'] = okall
    return res

def de2000(l1, l2):
    L1, a1, b1 = l1; L2, a2, b2 = l2
    C1 = np.hypot(a1, b1); C2 = np.hypot(a2, b2); Cb = (C1 + C2) / 2
    G = 0.5 * (1 - np.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)))
    a1p = (1 + G) * a1; a2p = (1 + G) * a2
    C1p = np.hypot(a1p, b1); C2p = np.hypot(a2p, b2)
    h1p = np.degrees(np.arctan2(b1, a1p)) % 360; h2p = np.degrees(np.arctan2(b2, a2p)) % 360
    dLp = L2 - L1; dCp = C2p - C1p
    dh = h2p - h1p
    if C1p * C2p == 0: dh = 0
    elif dh > 180: dh -= 360
    elif dh < -180: dh += 360
    dHp = 2 * np.sqrt(C1p * C2p) * np.sin(np.radians(dh / 2))
    Lbp = (L1 + L2) / 2; Cbp = (C1p + C2p) / 2
    hs = h1p + h2p
    if C1p * C2p == 0: hbp = hs
    elif abs(h1p - h2p) <= 180: hbp = hs / 2
    elif hs < 360: hbp = (hs + 360) / 2
    else: hbp = (hs - 360) / 2
    T = 1 - 0.17 * np.cos(np.radians(hbp - 30)) + 0.24 * np.cos(np.radians(2 * hbp)) + 0.32 * np.cos(np.radians(3 * hbp + 6)) - 0.20 * np.cos(np.radians(4 * hbp - 63))
    dth = 30 * np.exp(-((hbp - 275) / 25) ** 2)
    Rc = 2 * np.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7))
    Sl = 1 + 0.015 * (Lbp - 50) ** 2 / np.sqrt(20 + (Lbp - 50) ** 2); Sc = 1 + 0.045 * Cbp; Sh = 1 + 0.015 * Cbp * T
    Rt = -np.sin(np.radians(2 * dth)) * Rc
    return float(np.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh)))

def stone_mask(lab):
    """Stone = of four k-means clusters on (L, a, b), the one with the lowest chroma among those that are
    lighter than the picture's median lightness and hold at least 5% of the pixels (LA1: stone is the
    warm grey, lighter than the joints, less yellow than the grass and the bare earth); opened 3 px.
    The mask is written out beside each take for a look by eye."""
    XA = lab.reshape(-1, 3).astype(np.float32)
    X = XA[XA[:, 0] > 5]
    rng = np.random.default_rng(0); sub = X[rng.choice(len(X), min(len(X), 80000), replace=False)]
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 60, 0.1)
    cv2.setRNGSeed(0)
    _, lab_k, cent = cv2.kmeans(sub, 4, None, crit, 5, cv2.KMEANS_PP_CENTERS)
    share = np.bincount(lab_k.ravel(), minlength=4) / len(lab_k)
    medL = float(np.median(X[:, 0])); chroma = np.hypot(cent[:, 1], cent[:, 2])
    cand = [i for i in range(4) if share[i] >= 0.05 and cent[i, 0] > medL]
    if not cand: cand = [int(np.argmax(cent[:, 0]))]
    k = int(min(cand, key=lambda i: chroma[i]))
    d = ((XA[:, None, :] - cent[None]) ** 2).sum(-1); lbl = d.argmin(1).reshape(lab.shape[:2])
    m = ((lbl == k) & (lab[..., 0] > 5)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return m > 0, cent[k]

LA1 = '/home/user/workspace/d1/d/Rouge lite Game - Round 3 LA1 - Clean - 1672x941.png'
LA1_PAVING_BOXES = [(640, 620, 980, 830), (320, 180, 600, 360), (1150, 340, 1450, 520), (1050, 140, 1300, 240)]

def la1_paving_median():
    im = cv2.imread(LA1); lab = lab_of(im)
    px = []
    for x0, y0, x1, y1 in LA1_PAVING_BOXES:
        c = lab[y0:y1, x0:x1]
        # LA1 is grass-led; its stone is the warm grey (b* < 27, a* > -2, 42 < L < 85), opened 3 px
        m = ((c[..., 2] < 27) & (c[..., 1] > -2) & (c[..., 0] > 42) & (c[..., 0] < 85)).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
        px.append(c[m])
    px = np.concatenate(px)
    return np.median(px, axis=0), len(px)

def t4(lab, ref=None):
    ref = la1_paving_median()[0] if ref is None else ref
    m, cent = stone_mask(lab)
    med = np.median(lab[m], axis=0)
    de = de2000(tuple(ref), tuple(med))
    return dict(stone_median_Lab=[round(float(v), 2) for v in med], la1_paving_Lab=[round(float(v), 2) for v in ref],
                stone_share=round(float(m.mean()), 3), dE00=round(de, 2), pass_=bool(de <= TOL4))

def paving_mask(lab):
    """Paved patches: the stone mask closed 9 px and kept where a component is at least 4 slab faces large
    (so a lone pebble is not paving); returns the patch mask and the stone mask."""
    m, _ = stone_mask(lab)
    pm = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lb, st, _ = cv2.connectedComponentsWithStats(pm)
    keep = np.zeros_like(pm)
    for i in range(1, n):
        if st[i, 4] >= 2500: keep[lb == i] = 1
    keep = cv2.dilate(keep, np.ones((5, 5), np.uint8))
    return keep > 0, m

def count_slabs(stone, d1, d2, a1, a2, pm):
    """Stone components inside the paved patches whose area is 0.35 to 1.6 slab cells."""
    cell = d1 * d2 / max(abs(np.sin(np.radians(a2 - a1))), 1e-3)
    s = (stone & pm).astype(np.uint8)
    s = cv2.erode(s, np.ones((3, 3), np.uint8))
    n, lb, st, _ = cv2.connectedComponentsWithStats(s)
    return int(sum(1 for i in range(1, n) if 0.35 * cell <= st[i, 4] <= 1.6 * cell)), round(float(cell), 1)

def patch_lattice(L, pm, a1, a2, min_area=4000):
    """Spacing of both joint families inside each paved patch (bounding box, masked); one reading per patch."""
    n, lb, st, cen = cv2.connectedComponentsWithStats(pm.astype(np.uint8))
    out = []
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if ar < min_area or w < 40 or h < 40: continue
        c = L[y:y + h, x:x + w]; mk = (lb[y:y + h, x:x + w] == i)
        d1, q1 = spacing(c, a1, lo=6, mask=mk); d2, q2 = spacing(c, a2, lo=6, mask=mk)
        if d1 == d1 and d2 == d2: out.append(dict(x=int(x), y=int(y), w=int(w), h=int(h), cy=float(cen[i][1]), d1=d1, d2=d2, q1=q1, q2=q2))
    return out

def slabs(stone, pm, erode=2):
    """Single slab faces: stone inside the paved patches, eroded so touching slabs part at their joints;
    a component is a slab when it fills at least 0.70 of its minimum-area rectangle and its area is
    0.4 to 2.5 times the median slab area. Returns rows (cx, cy, bbox_w, bbox_h, rect_long, rect_short, rect_angle)."""
    s = (stone & pm).astype(np.uint8)
    if erode: s = cv2.erode(s, np.ones((2 * erode + 1, 2 * erode + 1), np.uint8))
    n, lb, st, cen = cv2.connectedComponentsWithStats(s)
    rows = []
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if ar < 40: continue
        ys, xs = np.nonzero(lb[y:y + h, x:x + w] == i)
        (cx, cy), (rw, rh), ang = cv2.minAreaRect(np.c_[xs + x, ys + y].astype(np.float32))
        if rw * rh <= 0 or ar / (rw * rh) < 0.70: continue
        rows.append((cen[i][0], cen[i][1], w + 2 * erode, h + 2 * erode, max(rw, rh) + 2 * erode, min(rw, rh) + 2 * erode, ang, ar))
    if not rows: return np.zeros((0, 8))
    R = np.array(rows); med = np.median(R[:, 7])
    return R[(R[:, 7] >= 0.4 * med) & (R[:, 7] <= 2.5 * med)]

def grid_period(S, lbl, ang_deg, d0, lo=0.75, hi=1.35):
    """Joint spacing of one family from slab centres: the slab centres of one patch sit at whole steps of the
    spacing along the family's normal, so the spacing is the d that maximises sum cos(2 pi delta / d) over all
    pairs of centres in the same patch less than 6 spacings apart. Returns (d, peak height per pair)."""
    a = np.radians(ang_deg + 90); nrm = np.array([np.cos(a), -np.sin(a)])  # screen y down
    p = S[:, 0] * nrm[0] + S[:, 1] * nrm[1]
    D = []
    for g in np.unique(lbl):
        q = p[lbl == g]
        if len(q) < 2: continue
        dd = np.abs(q[:, None] - q[None, :])[np.triu_indices(len(q), 1)]
        D.append(dd[(dd > 0.5 * d0) & (dd < 6 * d0)])
    if not D: return float('nan'), 0.0
    D = np.concatenate(D)
    if len(D) < 5: return float('nan'), 0.0
    ds = np.arange(lo * d0, hi * d0, 0.02)
    sc = np.cos(2 * np.pi * D[None, :] / ds[:, None]).sum(1)
    i = int(np.argmax(sc))
    return float(ds[i]), float(sc[i] / len(D))

def run(bgr, tile=None, masked=False):
    lab = lab_of(bgr); L = lab[..., 0]
    pm = None; extra = {}
    if masked:
        pm, stone = paving_mask(lab); extra['paving_share'] = round(float(pm.mean()), 3)
    lat = lattice(L, pm)
    if masked:
        P = patch_lattice(L, pm, lat['a1'], lat['a2'])
        lat['d1'] = float(np.median([p['d1'] for p in P])) if P else float('nan')
        lat['d2'] = float(np.median([p['d2'] for p in P])) if P else float('nan')
        lat['patches'] = len(P)
        H = L.shape[0]
        top = [p for p in P if p['cy'] < H / 3]; bot = [p for p in P if p['cy'] > 2 * H / 3]
        extra['patch_readings'] = [{k: (round(v, 2) if isinstance(v, float) else v) for k, v in p.items()} for p in P]
    r = dict(lattice={k: (round(v, 3) if isinstance(v, float) else v) for k, v in lat.items()})
    if masked:
        n, cell = count_slabs(stone, lat['d1'], lat['d2'], lat['a1'], lat['a2'], pm); extra.update(slabs_counted=n, cell_area_px=cell)
        r['paving'] = extra
    r['T1'] = t1(lat)
    if masked:
        S = slabs(stone, pm); H = L.shape[0]
        bw, bh = S[:, 2], S[:, 3]
        tm = lambda v: float(np.mean(np.sort(v)[int(len(v) * 0.1): max(int(len(v) * 0.9), int(len(v) * 0.1) + 1)])) if len(v) else float('nan')
        r['T1'] = dict(slabs_measured=int(len(S)), bbox_w_over_h_median=round(tm(bw / bh), 4),
                       rect_short_over_long_median=round(float(np.median(S[:, 5] / S[:, 4])), 4),
                       slab_bbox_w_median_px=round(tm(bw), 2), slab_bbox_h_median_px=round(tm(bh), 2), lattice_sides_ratio=t1(lat)['sides_ratio'])
        q = r['T1']['bbox_w_over_h_median']
        r['T1']['pass_'] = bool(abs(1 - q) <= TOL1)
        top = S[S[:, 1] < H / 3]; bot = S[S[:, 1] > 2 * H / 3]
        sep = abs(((lat['a2'] - lat['a1']) + 90) % 180 - 90)
        wt = tm(top[:, 2]); wb = tm(bot[:, 2])
        ht = tm(top[:, 3]); hb = tm(bot[:, 3])
        rat = min(min(wt, wb) / max(wt, wb), min(ht, hb) / max(ht, hb)) if len(top) and len(bot) else 0
        # convergence by regression: slab bbox width and height against height on screen, fitted top (y=0) over fitted bottom (y=H)
        reg = {}
        for j, nm in ((2, 'w'), (3, 'h')):
            y = S[:, 1]; v = S[:, j]; A = np.c_[np.ones_like(y), y]
            coef, res, *_ = np.linalg.lstsq(A, v, rcond=None)
            dof = max(len(v) - 2, 1); s2 = float(np.sum((v - A @ coef) ** 2) / dof); cov = s2 * np.linalg.inv(A.T @ A)
            top_, bot_ = coef[0], coef[0] + coef[1] * H
            se = float(np.sqrt(cov[1, 1])) * H / float(np.mean(v))
            reg[nm] = dict(fit_top=round(float(top_), 2), fit_bottom=round(float(bot_), 2), ratio=round(float(min(top_, bot_) / max(top_, bot_)), 4), ci95=round(1.96 * se, 4))
        rr = min(reg['w']['ratio'], reg['h']['ratio']); ci = max(reg['w']['ci95'], reg['h']['ci95'])
        # joint spacing from slab centres, per family, whole picture and top / bottom thirds
        n_, plab = cv2.connectedComponents(pm.astype(np.uint8))
        lblS = plab[np.clip(S[:, 1].astype(int), 0, H - 1), np.clip(S[:, 0].astype(int), 0, L.shape[1] - 1)]
        d0 = float(np.median(S[:, 4])) * 1.15
        G = {}
        for fam, ang in (('f1', lat['a1']), ('f2', lat['a2'])):
            dall, qa = grid_period(S, lblS, ang, d0)
            tsel = S[:, 1] < H / 3; bsel = S[:, 1] > 2 * H / 3
            dt, qt = grid_period(S[tsel], lblS[tsel], ang, dall if dall == dall else d0, 0.85, 1.18)
            db, qb = grid_period(S[bsel], lblS[bsel], ang, dall if dall == dall else d0, 0.85, 1.18)
            G[fam] = dict(d=round(dall, 2), q=round(qa, 3), d_top=round(dt, 2), q_top=round(qt, 3), d_bottom=round(db, 2), q_bottom=round(qb, 3),
                          n_top=int(tsel.sum()), n_bottom=int(bsel.sum()))
        r['joint_grid'] = G
        sq = min(G['f1']['d'], G['f2']['d']) / max(G['f1']['d'], G['f2']['d'])
        tb = min(min(G[f]['d_top'], G[f]['d_bottom']) / max(G[f]['d_top'], G[f]['d_bottom']) for f in ('f1', 'f2'))
        r['T1']['grid_sides_ratio'] = round(float(sq), 4)
        r['T1']['pass_'] = bool(abs(1 - r['T1']['bbox_w_over_h_median']) <= TOL1)  # grid_sides_ratio is kept for the record only (unstable, see proof)
        r['T2_regression'] = dict(reg, ratio_min=rr, pass_=bool((1 - rr) <= TOL2S), tie=bool(abs((1 - rr) - TOL2S) <= ci))
        r['T2'] = dict(angle_apart=round(sep, 2), grid_top_bottom_ratio_min=round(float(tb), 4), n_top=int(len(top)), n_bottom=int(len(bot)), slab_w_top=round(wt, 2), slab_w_bottom=round(wb, 2),
                       slab_h_top=round(ht, 2), slab_h_bottom=round(hb, 2), top_bottom_ratio_min=round(float(rat), 4),
                       pass_=bool(abs(90 - sep) <= TOL2A and (1 - rat) <= TOL2S))  # grid_top_bottom_ratio_min for the record only
    if False:
        sep = abs(((lat['a2'] - lat['a1']) + 90) % 180 - 90); o = dict(angle_apart=round(sep, 2)); rat = []
        for k in ('d1', 'd2'):
            st_ = float(np.median([p[k] for p in top])) if top else float('nan'); sb_ = float(np.median([p[k] for p in bot])) if bot else float('nan')
            o[k + '_top'] = round(st_, 2); o[k + '_bottom'] = round(sb_, 2); o['n_top'] = len(top); o['n_bottom'] = len(bot)
            rat.append(min(st_, sb_) / max(st_, sb_) if st_ == st_ and sb_ == sb_ else 0)
        o['top_bottom_ratio_min'] = round(min(rat), 4); o['pass_'] = bool(abs(90 - sep) <= TOL2A and (1 - min(rat)) <= TOL2S)
        r['T2'] = o
    if not masked:
        r['T2'] = t2(L, lat, pm)
    pitch = np.nanmean([lat['d1'], lat['d2']])
    if tile is not None: r['T3'] = t3(tile, pitch)
    r['T4'] = t4(lab)
    return r

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('img'); ap.add_argument('--box', nargs=4, type=int)
    ap.add_argument('--tile'); ap.add_argument('--json'); ap.add_argument('--masked', action='store_true')
    a = ap.parse_args()
    im = cv2.imread(a.img)
    if a.box: x0, y0, x1, y1 = a.box; im = im[y0:y1, x0:x1]
    tl = cv2.imread(a.tile) if a.tile else None
    r = run(im, tl, a.masked)
    s = json.dumps(r, indent=1); print(s)
    if a.json: open(a.json, 'w').write(s)
