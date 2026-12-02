# PAB-REDRAW-32: Redraw Mend 2, by code: clear the key's line on the line positions read as "key line" (PCD32), Mend 1's rule,
# line by line, on the named row or column only. Clears pixels to (0, 0, 0, 0); paints nothing. Sources are read only;
# every mended file is a new file under land_r16/ (redraw/ for references/kit/parts/redraw/, parts_pics/ for references/kit/parts/).
import numpy as np, hashlib, json, os, csv, io
from PIL import Image, ImageDraw
from scipy import ndimage as nd
K6 = '/home/user/workspace/r6/kit'; O = K6 + '/out/pab53/land_r16'; G = '/home/user/workspace/game/'
SCAN = K6 + '/out/pcd32/PCD32-SCAN.tsv'; READS = K6 + '/out/pcd32/PCD32-READS.tsv'; R33 = K6 + '/out/pcd33/PCD33-READS.tsv'
MAN = K6 + '/out/root_scan1/KIT-ON-MAIN-PICTURES.tsv'; KOM = K6 + '/out/root_scan1/kit_on_main/'
R15 = K6 + '/out/pab53/land_r15/redraw/'; VIEW = '/dev/shm/pab_mend2/'
def h(p, k='sha256'): return getattr(hashlib, k)(open(p, 'rb').read()).hexdigest()
MEND1 = {'F047', 'F053'}   # Mend 1's own lines (landing 15): counted as done
BUTTONS = {'references/kit/parts/redraw/button.iron.normal.png': R15 + 'button.iron.normal.png',
           'references/kit/parts/redraw/button.small.gold.normal.png': R15 + 'button.small.gold.normal.png'}
# ---- THE RULE (Mend 1's, in numbers) ----
# magenta key: K when A > 0 and (B - G >= 10, or B - G >= -5 with R - G >= 60)
# green key (the mirror: G is the key's high channel, R and B its low ones): K when A > 0 and (G - R >= 10, or G - R >= -5 with G - B >= 60)
# P: A > 0, not K, inside a K run of the line (K pixels on both sides along the line with a gap of 3 px or less between them),
#    and more than 30 RGB (Euclidean) from the piece's pixel next inward (that pixel must have A > 0; else S).
# S: A > 0, not K, not P: unchanged.  Z: A = 0: unchanged.
# CONTROL (named per picture, before the rule judges it): pixels 10 px or more from every edge AND 4 px or more (Euclidean) from
#   any pixel with A < 255. The rule must flag 0 there. If it flags any, the control FAILS for that picture and only the pixels the
#   scan itself counted on that line (PCD32's rule: magenta A > 0, R - G >= 40, B - G >= 30; green A > 0, G - R >= 40, G - B >= 30) are cleared.
def Kmag(a): R, Gc, B, A = (a[..., i] for i in range(4)); return (A > 0) & (((B - Gc) >= 10) | (((B - Gc) >= -5) & ((R - Gc) >= 60)))
def Kgrn(a): R, Gc, B, A = (a[..., i] for i in range(4)); return (A > 0) & (((Gc - R) >= 10) | (((Gc - R) >= -5) & ((Gc - B) >= 60)))
def Smag(a): R, Gc, B, A = (a[..., i] for i in range(4)); return (A > 0) & ((R - Gc) >= 40) & ((B - Gc) >= 30)
def Sgrn(a): R, Gc, B, A = (a[..., i] for i in range(4)); return (A > 0) & ((Gc - R) >= 40) & ((Gc - B) >= 30)
RULE = {'magenta': (Kmag, Smag), 'green': (Kgrn, Sgrn)}
man = {r['path_on_main']: r for r in csv.DictReader((l for l in open(MAN) if not l.startswith('#')), delimiter='\t')}
reads = {r['id']: r for r in csv.DictReader(open(READS), delimiter='\t')}
rows = [r for r in csv.DictReader(open(SCAN), delimiter='\t') if r['review_ids'] not in ('-', '') and all(reads[i]['sort'] == 'key line' for i in r['review_ids'].split(','))]
assert len(rows) == 76 and len({r['path_on_main'] for r in rows}) == 42
lines = []
for r in rows:
    ids = r['review_ids'].split(',')
    if set(ids) & MEND1: assert set(ids) <= MEND1; continue
    key = 'magenta' if int(r['magenta_count']) > 0 else 'green'
    assert (int(r['magenta_count']) > 0) != (int(r['green_count']) > 0)
    lines.append(dict(ids=ids, path=r['path_on_main'], side=r['side'], depth=int(r['depth_px']), axis=r['fixed_axis'], coord=int(r['fixed_coordinate']), key=key,
                      scan_hits=int(r[key + '_count']), from_='PCD32'))
assert len(lines) == 74
# the two buttons' further-in positions, as painter_cd sorts them at 8x (PCD-REDRAW-33), if on disk
r33_state = 'not on disk at build: the two buttons\' further-in positions are not read and not mended'
if os.path.exists(R33):
    r33 = list(csv.DictReader(open(R33), delimiter='\t')); r33_state = 'read: %d stretches, %d sorted "key line" (%d px); only those are mended, pixel for pixel' % (len(r33), sum(1 for x in r33 if x['sort'] == 'key line'), sum(int(x['pixels']) for x in r33 if x['sort'] == 'key line'))
    for x in r33:
        if x['sort'] != 'key line': continue
        p = 'references/kit/parts/redraw/' + x['file']; assert p in BUTTONS, p
        ax = 'y' if x['axis'] == 'row' else 'x'; fx = int(x['fixed'])
        assert not any(l['from_'] == 'PCD32' and l['path'] == p and l['axis'] == ax and l['coord'] == fx for l in lines), x   # PCD33 left the whole lines out
        lines.append(dict(ids=['PCD33-' + x['view_id']], path=p, side='stretch', depth=int(x['distance_from_nearest_edge']), axis=ax, coord=fx, key='magenta', scan_hits=int(x['pixels']), from_='PCD33', rng=(int(x['from']), int(x['to']))))
bypic = {}
for l in lines: bypic.setdefault(l['path'], []).append(l)
OUT = []; views = []
def enc(arr, fmt, mode):
    b = io.BytesIO(); im = Image.fromarray(arr.astype(np.uint8), mode)
    if fmt == 'WEBP': im.save(b, 'WEBP', lossless=True, exact=True, quality=100, method=6)
    else: im.save(b, 'PNG', optimize=True)
    return b.getvalue()
for path in sorted(bypic):
    src = BUTTONS.get(path) or KOM + path.replace('references/kit/', '')
    rec = dict(path=path, src=os.path.relpath(src, K6), lines=[], status='mended', notes=[])
    mine = G + path
    if path in BUTTONS: assert h(src) == h(mine), path   # landing 15's mended bytes = main
    else:
        m = man[path]; assert h(src) == m['sha256'] and os.path.getsize(src) == int(m['bytes']), path
        assert h(mine) == m['sha256'], ('main differs', path)
    im = Image.open(src); fmt, mode = im.format, im.mode
    if fmt == 'WEBP':
        rec['webp_lossless'] = open(src, 'rb').read()[12:16] == b'VP8L'
    if mode != 'RGBA':
        rec['status'] = 'not mended: mode %s has no alpha; clearing would change the mode' % mode; OUT.append(rec); continue
    a = np.array(im).astype(int); H, W = a.shape[:2]
    yy, xx = np.mgrid[:H, :W]; d = np.minimum.reduce([yy, xx, H - 1 - yy, W - 1 - xx])
    ctl = (d >= 10) & (nd.distance_transform_edt(a[..., 3] == 255) >= 4)
    keys = sorted({l['key'] for l in bypic[path]})
    rec['control'] = {k: dict(px=int(ctl.sum()), flagged=int((RULE[k][0](a) & ctl).sum())) for k in keys}
    if not rec['control'][keys[0]]['px']: rec['control'][keys[0]]['flagged'] = -1
    b = a.copy(); linemask = np.zeros((H, W), bool)
    for l in sorted(bypic[path], key=lambda l: (l['axis'], l['coord'])):
        Kf, Sf = RULE[l['key']]; cf = rec['control'][l['key']]; failed = cf['flagged'] != 0
        if l['axis'] == 'y': pts = [(l['coord'], x) for x in range(W)]; inw = (1 if l['side'] == 'top' else -1, 0)
        else: pts = [(y, l['coord']) for y in range(H)]; inw = (0, 1 if l['side'] == 'left' else -1)
        if l.get('rng'): pts = pts[l['rng'][0]:l['rng'][1] + 1]   # a PCD33 stretch: only its own pixels
        for p in pts: linemask[p] = True
        line = np.array([a[p] for p in pts]); n = len(pts)
        K = (Sf if failed else Kf)(line[None])[0]
        cls = np.array(['Z' if line[i, 3] == 0 else ('K' if K[i] else 'S') for i in range(n)], dtype=object)
        ki = np.flatnonzero(K)
        if l.get('rng'): assert (cls == 'K').all(), ('PCD33 stretch not all K', l)
        if not failed and not l.get('rng'):
            for j in range(len(ki) - 1):
                g0, g1 = ki[j], ki[j + 1]
                if 1 < g1 - g0 <= 4:
                    for i in range(g0 + 1, g1):
                        if cls[i] != 'S': continue
                        q = (pts[i][0] + inw[0], pts[i][1] + inw[1])
                        if 0 <= q[0] < H and 0 <= q[1] < W and a[q][3] > 0 and np.linalg.norm(line[i, :3] - a[q][:3]) > 30: cls[i] = 'P'
        s_between = int(sum(1 for i in range(ki.min(), ki.max() + 1) if cls[i] == 'S')) if len(ki) else 0
        for i in range(n):
            if cls[i] in ('K', 'P'): b[pts[i]] = (0, 0, 0, 0)
        c = {k: int((cls == k).sum()) for k in 'KPSZ'}
        rec['lines'].append(dict(rng=l.get('rng'), ids=l['ids'], side=l['side'], depth=l['depth'], axis=l['axis'], coord=l['coord'], key=l['key'], from_=l['from_'],
                                 control_failed=failed, rule='scan\'s own rule (control failed)' if failed else 'Mend 1 rule' + (' (green mirror)' if l['key'] == 'green' else ''),
                                 scan_hits=l['scan_hits'], classes=c, cleared=c['K'] + c['P'], s_between_k=s_between, span=[int(ki.min()), int(ki.max())] if len(ki) else None,
                                 pts_cleared=[[int(pts[i][0]), int(pts[i][1])] for i in range(n) if cls[i] in ('K', 'P')], pixels=[[int(i)] + list(map(int, line[i])) + [cls[i]] for i in range(n) if cls[i] != 'Z']))
    data = enc(b, fmt, mode)
    sub = 'redraw/' if '/parts/redraw/' in path else 'parts_pics/'
    outp = O + '/' + sub + os.path.basename(path)
    open(outp, 'wb').write(data)
    c2 = np.array(Image.open(outp)).astype(int); m2 = Image.open(outp)
    assert m2.size == im.size and m2.mode == mode and m2.format == fmt
    assert (c2 == b).all(), ('decode differs from intended', path)        # exact, incl. RGB under alpha 0
    diff = (c2 != a).any(2)
    rec.update(size='%dx%d' % (W, H), fmt=fmt, mode=mode, differ_outside=int((diff & ~linemask).sum()), differ_on_lines=int((diff & linemask).sum()),
               before=dict(bytes=os.path.getsize(src), md5=h(src, 'md5'), sha256=h(src)), after=dict(bytes=os.path.getsize(outp), md5=h(outp, 'md5'), sha256=h(outp)), out=os.path.relpath(outp, K6))
    assert rec['differ_outside'] == 0
    if fmt == 'WEBP': assert open(outp, 'rb').read()[12:16] == b'VP8L'
    for L in rec['lines']:
        Kf, Sf = RULE[L['key']]
        pts = [(L['coord'], x) for x in range(W)] if L['axis'] == 'y' else [(y, L['coord']) for y in range(H)]
        if L.get('rng'): pts = pts[L['rng'][0]:L['rng'][1] + 1]
        f = Sf if L['control_failed'] else Kf
        L['K_left'] = int(f(np.array([c2[p] for p in pts])[None])[0].sum())
        # view tiles: windows of 24 px along the line, 7 px across, at the first K, the middle K and the last K
        ks = [tuple(p) for p in L['pts_cleared']]
        if not ks: continue
        cen = [ks[0], ks[len(ks) // 2], ks[-1]]; tiles = []
        for arr in (a, c2):
            for cy, cx in cen:
                if L['axis'] == 'y': y0, x0 = max(0, min(H - 7, cy - 3)), max(0, min(W - 24, cx - 12)); bx = (x0, y0, min(W, x0 + 24), min(H, y0 + 7))
                else: y0, x0 = max(0, min(H - 24, cy - 12)), max(0, min(W - 7, cx - 3)); bx = (x0, y0, min(W, x0 + 7), min(H, y0 + 24))
                t = arr[bx[1]:bx[3], bx[0]:bx[2]].astype(float); al = t[..., 3:4] / 255
                g = (t[..., :3] * al + 128 * (1 - al)).round().astype(np.uint8)
                if L['axis'] == 'x': g = g.transpose(1, 0, 2)   # columns laid flat so every tile is 24 x 7
                tiles.append(np.kron(g, np.ones((8, 8, 1), np.uint8)))
        views.append(('%s %s %s %d (%s)' % (','.join(L['ids']), os.path.basename(path), L['side'], L['depth'], L['key']), tiles, path))
    OUT.append(rec)
# sheets (not landed) in /dev/shm/pab_mend2/, no wider than 2,000 px
def sheet(items, fn):
    tw, th = 192, 56; rowh = th + 22; Wd = 6 * tw + 7 * 8 + 0; Hd = len(items) * rowh + 8
    v = Image.new('RGB', (Wd, Hd), (40, 40, 40)); dr = ImageDraw.Draw(v)
    for i, (lab, tiles, _) in enumerate(items):
        y = 8 + i * rowh; dr.text((8, y), lab + '   before x3 | after x3', fill=(230, 230, 230))
        for j, t in enumerate(tiles):
            tt = t[:th, :tw]; x = 8 + j * (tw + 8) + (8 if j >= 3 else 0)
            v.paste(Image.fromarray(tt), (x - (8 if j >= 3 else 0) + (4 if j >= 3 else 0), y + 14))
    nm = fn + ' - %dx%d.png' % v.size; v.save(nm, optimize=True); return nm
S = []
for grp, sel in (('Buttons', [x for x in views if x[2] in BUTTONS]), ('Parts', [x for x in views if '/redraw/' not in x[2]]), ('Redraw', [x for x in views if '/redraw/' in x[2] and x[2] not in BUTTONS])):
    for k in range(0, len(sel), 12):
        S.append(sheet(sel[k:k + 12], VIEW + 'Rouge lite Game - Round 7 Kit Redraw Mend 2 %s Lines Before And After 8x Sheet %d' % (grp, k // 12 + 1)))
json.dump(dict(pictures=OUT, r33=r33_state, sheets=S), open(O + '/mend2.json', 'w'))
for r in OUT:
    print(r['path'].replace('references/kit/parts/', ''), r['status'], r.get('control'), r.get('differ_outside'), r.get('before', {}).get('bytes'), r.get('after', {}).get('bytes'))
    for L in r['lines']: print('   ', ','.join(L['ids']), L['side'], L['depth'], L['key'], 'FAILED' if L['control_failed'] else '', L['classes'], 'cl', L['cleared'], 'scan', L['scan_hits'], 'Sbetw', L['s_between_k'], 'Kleft', L['K_left'])
print(r33_state); print(S)
