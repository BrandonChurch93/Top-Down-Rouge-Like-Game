# PAB-REDRAW-31 part 1: Redraw Mend 1, by code: clear the key-tinted line on two landed buttons (Project Planner's P2C-186 (g); root's pick 377).
# Code clears pixels to (0, 0, 0, 0); it paints nothing. Reads the landed files read-only (they and their hard links are never written);
# works on byte copies under land_r15/before/ and writes the mended files to land_r15/redraw/.
import numpy as np, hashlib, json, os, shutil
from PIL import Image
from scipy import ndimage as nd
W = '/home/user/workspace/r6/kit'; O = W + '/out/pab53/land_r15'; G = '/home/user/workspace/game/references/kit/parts/redraw/'
def h(p, k): return getattr(hashlib, k)(open(p, 'rb').read()).hexdigest()
FILES = [dict(name='button.iron.normal.png', src=W + '/redraw/inbox/x_kba_R2.2c_t2_cut/paint.png', line='row 0', md5='3d1e51d9bc3e7092298124dea6f88ec5', sha='4109f0d869da535539822290bcddf481ac2e54e823ef8efe9ac951f796b98a65', bytes=354334, size=(1500, 156)),
         dict(name='button.small.gold.normal.png', src=W + '/redraw/inbox/x_kba_RA2g_t3_cut/paint.png', line='column 0', md5='f09b7e32e39c77886a33dd562f75e1af', sha='be0b1f2b9ee3d2b7f773e2397c964b5592a17ff7dd38506b2d07e486cff88ef3', bytes=196149, size=(1278, 192))]
# THE RULE, in numbers. A pixel "carries the key's tint" (class K) when alpha > 0 and
#   (B - G >= 10)  or  (B - G >= -5 and R - G >= 60).
# The key ground is magenta: blue and red stand above green. Neither piece's own colours do: on the control below the largest
# B - G is 4 (iron) and -4 (gold), and where B - G >= -5 the largest R - G is 45 (iron) and 47 (gold).
# CONTROL (named before the rule judges): the pixels 10 px or more in from every edge of the same file AND 4 px or more
# (Euclidean) from any pixel whose alpha is below 255; that is the piece's own opaque body. The rule must flag 0 there.
# (Root's suggested control, 10 px in from every edge alone, still holds the cut's anti-aliased contour at the rounded corners,
#  where key fringe stands; on it the rule flags 0 iron and 7 gold pixels, all within 4 px of the alpha contour; listed below.)
# THE LINE CLASSES (only the named line is touched):
#   K  key-tinted (the rule)                                    -> cleared to (0, 0, 0, 0)
#   P  iron row 0 only: alpha > 0, not K, between the line's first and last K pixel (root's reading: the run is the line,
#      the pink-grey pixels with it, none of them the rim's colour; checked: no P pixel lies within 30 RGB (Euclidean) of the
#      rim's light line, row 1 below it)                       -> cleared to (0, 0, 0, 0)
#   S  the piece's own colour (alpha > 0, not K, not P): the gold button's soft edge -> unchanged
#   Z  alpha 0 (already clear)                                   -> unchanged (their RGB is left as it is; none is key-tinted)
def K_(a):
    R, Gc, B, A = [a[..., i] for i in range(4)]
    return (A > 0) & (((B - Gc) >= 10) | (((B - Gc) >= -5) & ((R - Gc) >= 60)))
def loose(a):
    R, Gc, B, A = [a[..., i] for i in range(4)]
    return (A > 0) & ((R - Gc) >= 40) & ((B - Gc) >= 20)
out = []
for f in FILES:
    assert h(f['src'], 'md5') == f['md5'] and h(f['src'], 'sha256') == f['sha'] and os.path.getsize(f['src']) == f['bytes']
    assert h(G + f['name'], 'sha256') == f['sha']  # the file on main is these bytes
    bp = O + '/before/' + f['name']
    if not os.path.exists(bp) or h(bp, 'sha256') != f['sha']: shutil.copyfile(f['src'], bp)
    assert os.stat(bp).st_ino != os.stat(f['src']).st_ino and h(bp, 'sha256') == f['sha']
    im = Image.open(bp); assert im.mode == 'RGBA' and im.size == f['size']
    a = np.array(im).astype(int); H, Wd = a.shape[:2]
    yy, xx = np.mgrid[:H, :Wd]; d = np.minimum.reduce([yy, xx, H - 1 - yy, Wd - 1 - xx])
    dc = nd.distance_transform_edt(a[..., 3] == 255); ctl = (d >= 10) & (dc >= 4)
    K = K_(a); Lo = loose(a)
    proof = dict(control_px=int(ctl.sum()), K_on_control=int((K & ctl).sum()), K_on_root_control_10px=int((K & (d >= 10)).sum()),
                 root_control_10px_hits=[(int(y), int(x), tuple(map(int, a[y, x])), round(float(dc[y, x]), 2)) for y, x in np.argwhere(K & (d >= 10))])
    assert proof['K_on_control'] == 0
    iron = f['name'].startswith('button.iron')
    line = (yy == 0) if iron else (xx == 0)
    lp = [(0, x) for x in range(Wd)] if iron else [(y, 0) for y in range(H)]
    # it must flag the pixels root and Project Planner name: root's loose find on the line is a subset of K
    assert not (Lo & line & ~K).any()
    proof['root_loose_on_line'] = int((Lo & line).sum()); proof['K_on_line'] = int((K & line).sum())
    cls = {}
    kk = [p for p in lp if K[p]]
    lo, hi = (min(x for _, x in kk), max(x for _, x in kk)) if iron else (min(y for y, _ in kk), max(y for y, _ in kk))
    rimmed = np.median(a[1, :, :3][a[1, :, 3] == 255], axis=0) if iron else None
    for p in lp:
        A = a[p][3]; i = p[1] if iron else p[0]
        if A == 0: c = 'Z'
        elif K[p]: c = 'K'
        elif iron and lo <= i <= hi:
            c = 'P'; assert np.linalg.norm(a[p][:3] - a[1, p[1], :3]) > 30, p
        else: c = 'S'
        cls[p] = c
    b = a.copy()
    for p, c in cls.items():
        if c in ('K', 'P'): b[p] = (0, 0, 0, 0)
    mp = O + '/redraw/' + f['name']
    Image.fromarray(b.astype(np.uint8), 'RGBA').save(mp, optimize=True)
    m = Image.open(mp); assert m.mode == 'RGBA' and m.size == f['size']
    c2 = np.array(m).astype(int)
    diff = (c2 != a).any(2)
    assert int((diff & ~line).sum()) == 0
    assert all((tuple(c2[p]) == (0, 0, 0, 0)) == (cls[p] in ('K', 'P') or tuple(a[p]) == (0, 0, 0, 0)) for p in lp)
    assert not (K_(c2) & line).any()
    proof.update(size_mode_before='%dx%d %s' % (Wd, H, im.mode), size_mode_after='%dx%d %s' % (m.size[0], m.size[1], m.mode),
                 differ_outside_line=int((diff & ~line).sum()), differ_on_line=int((diff & line).sum()), cleared=sum(1 for c in cls.values() if c in ('K', 'P')),
                 classes={k: sum(1 for c in cls.values() if c == k) for k in 'KPSZ'}, K_on_line_after=int((K_(c2) & line).sum()),
                 run=[int(lo), int(hi)], rim_median=None if rimmed is None else [int(v) for v in rimmed],
                 before=dict(bytes=os.path.getsize(bp), md5=h(bp, 'md5'), sha256=h(bp, 'sha256')), after=dict(bytes=os.path.getsize(mp), md5=h(mp, 'md5'), sha256=h(mp, 'sha256')),
                 Kmed=[int(v) for v in np.median(np.array([a[p][:3] for p in lp if cls[p] == 'K' and a[p][3] == 255]), axis=0)])
    # finds elsewhere (named, not changed): K and root's loose test, by edge and by distance from the nearest edge
    rest = ~line
    edges = {'top row (y = 0)': yy == 0, 'bottom row (y = %d)' % (H - 1): yy == H - 1, 'left column (x = 0)': xx == 0, 'right column (x = %d)' % (Wd - 1): xx == Wd - 1}
    finds = []
    for nm, msk in edges.items():
        for tst, M in (('rule K', K), ('root loose', Lo)):
            q = np.argwhere(M & msk & rest)
            if len(q): finds.append(dict(where=nm, test=tst, count=len(q), span='%s %d to %d' % ('x' if 'row' in nm else 'y', q[:, 1].min() if 'row' in nm else q[:, 0].min(), q[:, 1].max() if 'row' in nm else q[:, 0].max()),
                                         examples=[tuple(map(int, a[y, x])) for y, x in q[[0, len(q) // 2, -1]]], opaque=int((a[q[:, 0], q[:, 1], 3] == 255).sum())))
    for lo_, hi_, nm in ((1, 1, '1 px in'), (2, 3, '2 to 3 px in'), (4, 9, '4 to 9 px in'), (10, 10 ** 6, '10 px or more in')):
        for tst, M in (('rule K', K), ('root loose', Lo)):
            q = np.argwhere(M & (d >= lo_) & (d <= hi_))
            if len(q): finds.append(dict(where=nm + ' from the nearest edge', test=tst, count=len(q), span='near the alpha contour: %d of %d within 4 px of a pixel with alpha < 255' % (int((dc[q[:, 0], q[:, 1]] < 4).sum()), len(q)),
                                         examples=[tuple(map(int, a[y, x])) for y, x in q[[0, len(q) // 2, -1]]], opaque=int((a[q[:, 0], q[:, 1], 3] == 255).sum())))
    # 8x views of the line's two ends and middle, before and after, on mid-grey (128, 128, 128)
    def crop(arr, box):
        x0, y0, x1, y1 = box; t = arr[y0:y1, x0:x1].astype(float); al = t[..., 3:4] / 255
        g = (t[..., :3] * al + 128 * (1 - al)).round().astype(np.uint8)
        return np.kron(g, np.ones((8, 8, 1), dtype=np.uint8))
    boxes = ([(0, 0, 48, 6), (726, 0, 774, 6), (1452, 0, 1500, 6)] if iron else [(0, 0, 6, 48), (0, 72, 6, 120), (0, 144, 6, 192)])
    tiles = [[crop(arr, bx) for bx in boxes] for arr in (a, c2)]
    gap = 8; th, tw = tiles[0][0].shape[:2]
    if iron: Wv, Hv = 3 * tw + 4 * gap, 2 * th + 3 * gap
    else: Wv, Hv = 6 * tw + 7 * gap, th + 2 * gap
    v = np.full((Hv, Wv, 3), 40, np.uint8)
    for r in range(2):
        for c in range(3):
            if iron: y0, x0 = gap + r * (th + gap), gap + c * (tw + gap)
            else: y0, x0 = gap, gap + (r * 3 + c) * (tw + gap)
            v[y0:y0 + th, x0:x0 + tw] = tiles[r][c]
    vn = 'Rouge lite Game - Round 7 Kit Redraw Mend 1 %s Line Before And After 8x - %dx%d.png' % (f['name'][:-4], Wv, Hv)
    Image.fromarray(v).save(O + '/proofs/' + vn, optimize=True)
    out.append(dict(name=f['name'], src=f['src'], line=f['line'], proof=proof, finds=finds, view=vn, view_boxes=boxes,
                    pixels=[dict(i=(p[1] if iron else p[0]), before=tuple(map(int, a[p])), cls=cls[p], after=tuple(map(int, c2[p]))) for p in lp]))
json.dump(out, open(O + '/mend1.json', 'w'), indent=0)
for o in out:
    pr = o['proof']; print(o['name'], {k: pr[k] for k in ('control_px', 'K_on_control', 'K_on_root_control_10px', 'root_loose_on_line', 'K_on_line', 'classes', 'cleared', 'differ_outside_line', 'differ_on_line', 'K_on_line_after', 'run', 'rim_median', 'Kmed', 'size_mode_after')}, pr['before'], pr['after'], o['view'])
    for fd in o['finds']: print('   ', fd['where'], fd['test'], fd['count'], fd['opaque'], fd['span'], fd['examples'])
