import os
"""kc.py: the kit comparer's sheet maker (kit_against_references_comparer, Nov 30, 2026).

Draws a kit piece at the size in pt of the same thing in a painted reference and puts both side by side at one scale.
It reads parts.json and the kit pictures; it changes nothing outside this folder. It does not use the compose tool.

How a piece is drawn here (the same rules as compose.py, re-written small; differences are named):
- plate: scaled to its height, caps kept, the middle taken from the two ends of the plain run (a use longer than the run:
  the run and its mirror, repeated). Way 3 pieces (laid run) are drawn from the median colour of each row, without grain.
  face_from pieces are drawn with their own painted face (compose crops the face from floor.iron; the rim is the same).
- frame: nine-slice at parts.json slice_pt, floor (floor.iron or floor.parchment at its px_per_pt) inside, inset floor_inset_pt.
  The inner shadow that compose adds by CSS is drawn as a soft dark edge of inner_shadow_pt.
- piece: scaled whole.
The glow and drop shadow that compose adds by code (parts.json "effect") are NOT drawn: the sheets show the painted piece only.

Both pictures are brought to the reference's own px per pt first and then enlarged together, so neither is sharper by scale.
"""
import json, os, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter
LANCZOS = Image.LANCZOS
HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open('/home/user/workspace/dk_compose/parts/parts.json'))
REFS = json.load(open(os.path.join(HERE, 'refs.json')))
GROUND = (24, 26, 26)
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
except Exception: F = FB = ImageFont.load_default()
_cache = {}

def ref(key):
    if key not in _cache:
        im = Image.open(REFS[key]).convert('RGB'); _cache[key] = (im, (im.size[1] if im.size[0] > im.size[1] else im.size[0]) / 393.0)   # a lying phone picture: 393 pt is its height
    return _cache[key]

def src(pid):
    e = P[pid]
    if 'copy_of' in e: return src(e['copy_of'])
    k = ('s', pid)
    if k not in _cache: _cache[k] = Image.open(e['file'] if os.path.isabs(e['file']) else os.path.join('/home/user/workspace/dk_compose/parts', e['file'])).convert('RGBA')
    return _cache[k]

def ent(pid):
    e = P[pid]
    return P[e['copy_of']] if 'copy_of' in e else e

def run_piece(run, need, out_size, axis=0):
    """need: length in source px along axis. Short: the two ends of the run joined at the middle. Long: run and mirror repeated."""
    L = run.width if axis == 0 else run.height
    if axis == 1: run = run.transpose(Image.ROTATE_90); out_size = (out_size[1], out_size[0])
    W, H = out_size
    if need <= L + 0.5:
        hl = W // 2; hr = W - hl; s = W / need
        a = run.resize((max(1, hl), H), LANCZOS, box=(0, 0, max(1, min(L, hl / s)), run.height))
        b = run.resize((max(1, hr), H), LANCZOS, box=(max(0, L - hr / s), 0, L, run.height))
        out = Image.new('RGBA', (W, H)); out.paste(a, (0, 0)); out.paste(b, (hl, 0))
    else:
        n = int(math.ceil(need / L)); big = Image.new('RGBA', (L * n, run.height))
        for i in range(n): big.paste(run if i % 2 == 0 else ImageOps.mirror(run), (i * L, 0))
        out = big.resize((W, H), LANCZOS, box=(0, 0, need, run.height))
    if axis == 1: out = out.transpose(Image.ROTATE_270)
    return out

def plate(pid, w, h, k, tint=None):
    e = ent(pid); s0 = src(pid); sw, sh = s0.size; W, H = max(1, round(w * k)), max(1, round(h * k)); s = H / sh; cl, cr = e['caps']
    fl, fr = max(1, round(cl * s)), max(1, round(cr * s)); lw, rw = fl, fr
    if lw + rw > W: lw = W // 2; rw = W - lw
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    out.paste(s0.resize((fl, H), LANCZOS, box=(0, 0, cl, sh)).crop((0, 0, lw, H)), (0, 0))
    out.paste(s0.resize((fr, H), LANCZOS, box=(sw - cr, 0, sw, sh)).crop((fr - rw, 0, fr, H)), (W - rw, 0))
    mw = W - lw - rw
    if mw > 0:
        run = s0.crop((cl, 0, sw - cr, sh))
        if e.get('way') == 3:
            R = np.asarray(run).astype(float); col = np.median(R, axis=1)[:, None, :]
            mid = Image.fromarray(np.repeat(col, 4, axis=1).clip(0, 255).astype('uint8'), 'RGBA').resize((mw, H), LANCZOS)
        else: mid = run_piece(run, mw / s, (mw, H))
        out.paste(mid, (lw, 0))
    if tint or P[pid].get('tint'):
        out = tint_face(out, tint or P[pid]['tint'])
    return out

def tint_face(im, hexc):
    """button.danger / button.warn: the grey face recoloured (compose does it inside the face mask; here: every low-saturation pixel)."""
    A = np.asarray(im).astype(float); rgb = A[..., :3]; mx, mn = rgb.max(axis=2), rgb.min(axis=2); sat = (mx - mn) / np.maximum(mx, 1)
    t = np.array([int(hexc[i:i + 2], 16) for i in (1, 3, 5)], float); lum = rgb @ [0.299, 0.587, 0.114]
    face = (sat < 0.22) & (lum < 110); fl = np.median(lum[face]) if face.any() else 50
    new = np.clip(lum[..., None] / max(fl, 1) * t, 0, 255); A[..., :3] = np.where(face[..., None], new, rgb)
    return Image.fromarray(A.astype('uint8'), 'RGBA')

def floor_crop(fid, W, H, k):
    fe = P[fid]; fpp = fe.get('px_per_pt', 2); f = src(fid).convert('RGB'); cw, ch = max(1, round(W / k * fpp)), max(1, round(H / k * fpp))
    t = Image.new('RGB', (2 * f.width, 2 * f.height)); t.paste(f, (0, 0)); t.paste(ImageOps.mirror(f), (f.width, 0)); t.paste(ImageOps.flip(f), (0, f.height)); t.paste(ImageOps.flip(ImageOps.mirror(f)), (f.width, f.height))
    cx, cy = max(0, (f.width - cw) // 2), max(0, (f.height - ch) // 2)
    return t.crop((cx, cy, min(t.width, cx + cw), min(t.height, cy + ch))).resize((W, H), LANCZOS)

def frame(pid, w, h, k, slice_pt=None, floor=True):
    e = ent(pid); s0 = src(pid); sw, sh = s0.size; sl = e['slice']; l, t, r, b = sl['left'], sl['top'], sl['right'], sl['bottom']
    W, H = max(1, round(w * k)), max(1, round(h * k)); own = e.get('slice_pt') or 8; sp = slice_pt or own
    s = min(sp * k / t, W / (l + r), H / (t + b)); factor = (sp / own) * (s / (sp * k / t))
    lw, rw, th, bh = round(l * s), round(r * s), round(t * s), round(b * s); out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if floor and (e.get('floor') or e.get('floor_fill')):
        ins = round(e.get('floor_inset_pt', 2) * factor * k)
        if e.get('floor'): fl = floor_crop(e['floor'], W - 2 * ins, H - 2 * ins, k).convert('RGBA')
        else:
            c = e['floor_fill']
            if c.startswith('#'): col = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
            else: v = c[c.index('(') + 1:c.index(')')].split(','); col = (int(v[0]), int(v[1]), int(v[2]), int(float(v[3]) * 255))
            fl = Image.new('RGBA', (W - 2 * ins, H - 2 * ins), col)
        bl = e.get('inner_shadow_pt', 0) * factor * k
        if bl > 0:   # the inner shadow compose adds by CSS: inset 0 0 blur rgba(0,0,0,.6)
            m = Image.new('L', fl.size, 0); ImageDraw.Draw(m).rectangle((0, 0, fl.width - 1, fl.height - 1), outline=255, width=max(1, round(bl / 2)))
            m = m.filter(ImageFilter.GaussianBlur(bl / 2.5)); dark = Image.new('RGBA', fl.size, (0, 0, 0, 255)); fl = Image.composite(Image.blend(fl, dark, 0.6), fl, m)
        out.paste(fl, (ins, ins))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    def put(box, size, at):
        if size[0] > 0 and size[1] > 0: lay.paste(s0.resize(size, LANCZOS, box=box), at)
    put((0, 0, l, t), (lw, th), (0, 0)); put((sw - r, 0, sw, t), (rw, th), (W - rw, 0)); put((0, sh - b, l, sh), (lw, bh), (0, H - bh)); put((sw - r, sh - b, sw, sh), (rw, bh), (W - rw, H - bh))
    mw, mh = W - lw - rw, H - th - bh
    if mw > 0:
        for box, hh, y in (((l, 0, sw - r, t), th, 0), ((l, sh - b, sw - r, sh), bh, H - bh)):
            if hh > 0: lay.paste(run_piece(s0.crop(box), mw / s, (mw, hh)), (lw, y))
    if mh > 0:
        for box, ww, x in (((0, t, l, sh - b), lw, 0), ((sw - r, t, sw, sh - b), rw, W - rw)):
            if ww > 0: lay.paste(run_piece(s0.crop(box), mh / s, (ww, mh), axis=1), (x, th))
    out.alpha_composite(lay); return out

def piece(pid, w, h, k, fit='h'):
    s0 = src(pid)
    if fit == 'h': H = max(1, round(h * k)); W = max(1, round(s0.width * H / s0.height))
    elif fit == 'w': W = max(1, round(w * k)); H = max(1, round(s0.height * W / s0.width))
    else: W, H = max(1, round(w * k)), max(1, round(h * k))
    return s0.resize((W, H), LANCZOS)

def draw_kit(spec, w, h, k):
    kind, pid = spec[0], spec[1]; opt = spec[2] if len(spec) > 2 else {}
    if kind == 'plate':
        if ent(pid).get('turned') and h > w: return plate(pid, h, w, k, opt.get('tint')).transpose(Image.ROTATE_270)   # a turned piece: drawn lying, then stood up
        return plate(pid, w, h, k, opt.get('tint'))
    if kind == 'frame': return frame(pid, w, h, k, opt.get('slice_pt'), opt.get('floor', True))
    return piece(pid, w, h, k, opt.get('fit', 'h'))

def stats(im, face, x_at=None):
    """im: RGB(A) of the piece alone (its box). face: (fx0, fy0, fx1, fy1) as shares of the box.
    -> mean RGB of the face, luminance spread of the face, rim top and bottom in px (edge of the box to where the face colour begins)."""
    A = np.asarray(im.convert('RGB')).astype(float); H, W = A.shape[:2]
    x0, y0, x1, y1 = int(face[0] * W), int(face[1] * H), max(int(face[0] * W) + 1, int(face[2] * W)), max(int(face[1] * H) + 1, int(face[3] * H))
    reg = A[y0:y1, x0:x1].reshape(-1, 3); mean = reg.mean(axis=0); lum = reg @ [0.299, 0.587, 0.114]; sd = float(lum.std())
    col = np.median(A[:, x0:x1], axis=1); d = np.abs(col - np.median(reg, axis=0)).max(axis=1); thr = max(22.0, 2.2 * float(np.abs(reg - np.median(reg, axis=0)).max(axis=1).std()) + 14)
    like = d < thr; top = next((y for y in range(H // 2) if like[y:y + 3].all()), None); bot = next((y for y in range(H - 1, H // 2, -1) if like[y - 2:y + 1].all()), None)
    return dict(mean=tuple(int(round(v)) for v in mean), sd=round(sd, 1), rim_top=top, rim_bot=(H - 1 - bot) if bot is not None else None, H=H)

def profile(im, face, k, share=0.27):
    """the colour down the column band of the face sample, from the top edge of the box, one value per 0.5 pt: 'pt:RRGGBB'"""
    A = np.asarray(im.convert('RGB')).astype(float); H, W = A.shape[:2]; x0, x1 = int(face[0] * W), max(int(face[0] * W) + 1, int(face[2] * W))
    col = np.median(A[:, x0:x1], axis=1); out = []; p = 0.0
    while p * k < H * share:
        a, b = int(round(p * k)), max(int(round(p * k)) + 1, int(round((p + 0.5) * k))); c = col[a:b].mean(axis=0); out.append(f'{p:g}:%02x%02x%02x' % tuple(int(v) for v in c)); p += 0.5
    return ' '.join(out)

def snap(im, k, box, win=4.0):
    """box in pt, read by eye from a 10 pt grid -> the same box with each edge moved (within win pt) to the outermost strong step in colour."""
    A = np.asarray(im).astype(float); x0, y0, x1, y1 = box; out = []
    def edge(axis, at, a, b, outward):
        lo, hi = int(round((at - win) * k)), int(round((at + win) * k)); a_, b_ = int(round((a + (b - a) * 0.2) * k)), int(round((a + (b - a) * 0.8) * k))
        lo, hi = max(1, lo), min((A.shape[0] if axis == 0 else A.shape[1]) - 1, hi)
        if hi - lo < 3: return at
        if axis == 0: med = np.median(A[lo - 1:hi + 1, a_:b_], axis=1)
        else: med = np.median(A[a_:b_, lo - 1:hi + 1], axis=0)
        g = np.abs(np.diff(med, axis=0)).max(axis=1); thr = 0.5 * g.max()
        if g.max() < 12: return at
        idx = np.nonzero(g >= thr)[0]; i = idx[0] if outward < 0 else idx[-1]
        return (lo - 1 + i + 1) / k
    return (edge(1, x0, y0, y1, -1), edge(0, y0, x0, x1, -1), edge(1, x1, y0, y1, 1), edge(0, y1, x0, x1, 1))

def wrap(d, text, width):
    words = text.split(' '); lines = []; cur = ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=F) <= width or not cur: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def mark(im_rgb, Z, k, box_px, face=None, st=None):
    """the picture enlarged to Z px per pt (k: its own px per pt), the piece's box marked by cyan ticks in a margin, a pt ruler from the box's top left
    (short tick 1 pt, longer 5 and 10), the face sample in green, where the face colour begins in magenta."""
    z = Z / k; W, H = im_rgb.size; big = im_rgb.resize((max(1, round(W * z)), max(1, round(H * z))), LANCZOS); M = 9
    c = Image.new('RGB', (big.width + 2 * M, big.height + 2 * M), (46, 46, 50)); c.paste(big, (M, M)); d = ImageDraw.Draw(c)
    x0, y0, x1, y1 = [v * z + M for v in box_px]
    for x in (x0, x1): d.line([(x, 0), (x, M - 2)], fill=(0, 255, 255)); d.line([(x, big.height + M + 2), (x, c.height)], fill=(0, 255, 255))
    for y in (y0, y1): d.line([(0, y), (M - 2, y)], fill=(0, 255, 255)); d.line([(big.width + M + 2, y), (c.width, y)], fill=(0, 255, 255))
    if Z >= 2.4:
        p = 0
        while x0 + p * Z <= big.width + M:
            L = 6 if p % 10 == 0 else 4 if p % 5 == 0 else 2
            if x0 + p * Z >= M: d.line([(x0 + p * Z, big.height + M - L), (x0 + p * Z, big.height + M)], fill=(255, 255, 255))
            p += 1
        p = 0
        while y0 + p * Z <= big.height + M:
            L = 6 if p % 10 == 0 else 4 if p % 5 == 0 else 2
            if y0 + p * Z >= M: d.line([(M, y0 + p * Z), (M + L, y0 + p * Z)], fill=(255, 255, 255))
            p += 1
    if face and st:
        d.rectangle([x0 + (x1 - x0) * face[0], y0 + (y1 - y0) * face[1], x0 + (x1 - x0) * face[2], y0 + (y1 - y0) * face[3]], outline=(0, 255, 0))
        if st.get('rim_top') is not None and st.get('rim_bot') is not None:
            fx = x0 + (x1 - x0) * (face[0] + face[2]) / 2
            for yy in (y0 + st['rim_top'] * z, y1 - st['rim_bot'] * z): d.line([(fx - 8, yy), (fx + 8, yy)], fill=(255, 0, 255))
    return c

def sheet(name, rows, Z=None, out_dir=None, maxpx=990000, wmax=1560, zmax=8.0, whole_w=250):
    """rows: dicts with ref (key), box (x0, y0, x1, y1 in pt of the piece in the reference), kit (spec or None), label; optional
    clip (window in pt from the box's top left, shown close up; the whole piece is then also shown small), pad (pt), face (shares of the box
    where the face is plain), kit_box (w, h in pt if the kit is drawn at another box), snap False, measure False, note."""
    out_dir = out_dir or os.path.join(HERE, 'sheets'); res = []
    def build(Z):
        blocks = []; res.clear()
        for r in rows:
            im, k = ref(r['ref']); x0, y0, x1, y1 = [float(v) for v in (r['box'] if r.get('snap') is False else snap(im, k, r['box'], r.get('win', 4.0)))]
            pad = r.get('pad', 3); face = r.get('face', (0.14, 0.32, 0.24, 0.68)); w, h = x1 - x0, y1 - y0; clip = r.get('clip')
            if r.get('face_pt'): fp = r['face_pt']; face = (fp[0] / w, fp[1] / h, fp[2] / w, fp[3] / h)
            def window(win_pt, pad):
                bx = [round((x0 + win_pt[0] - pad) * k), round((y0 + win_pt[1] - pad) * k), round((x0 + win_pt[2] + pad) * k), round((y0 + win_pt[3] + pad) * k)]
                return [max(0, bx[0]), max(0, bx[1]), min(im.width, bx[2]), min(im.height, bx[3])]
            piece_ = im.crop((round(x0 * k), round(y0 * k), round(x1 * k), round(y1 * k))); rs = stats(piece_, face); rs['profile'] = profile(piece_, face, k)
            ki = ks = None
            if r.get('kit'):
                kw, kh = r.get('kit_box', (w, h)); ki = draw_kit(r['kit'], kw, kh, k); kflat = Image.alpha_composite(Image.new('RGBA', ki.size, GROUND + (255,)), ki)
                ks = stats(kflat, face); ks['profile'] = profile(kflat, face, k)
            def pairimg(win_pt, pad, Zp, marks):
                bx = window(win_pt, pad); crop = im.crop(bx); pb = (x0 * k - bx[0], y0 * k - bx[1], x1 * k - bx[0], y1 * k - bx[1])
                a = mark(crop, Zp, k, pb, face if marks else None, rs if marks else None)
                if ki is None: return a
                g = Image.new('RGBA', crop.size, GROUND + (255,)); ox = round(pb[0] + ((pb[2] - pb[0] - ki.width) / 2 if not r.get('kit_left') else 0)); oy = round(pb[1] + (pb[3] - pb[1] - ki.height) / 2)
                g.alpha_composite(ki, (ox, oy)); b = mark(g.convert('RGB'), Zp, k, (ox, oy, ox + ki.width, oy + ki.height), face if marks else None, ks if marks else None)
                p = Image.new('RGB', (a.width + b.width + 4, max(a.height, b.height)), (20, 20, 22)); p.paste(a, (0, 0)); p.paste(b, (a.width + 4, 0)); return p
            top = pairimg(clip or (0, 0, w, h), pad, Z * r.get('zoom', 1), r.get('measure', True)); parts_ = [top]
            if clip and r.get('whole', True):
                zw = min(Z, (max(top.width, 2 * whole_w) / 2 - 24) / (w + 2 * pad)); parts_.append(pairimg((0, 0, w, h), pad, zw, False))
            bw = max(p.width for p in parts_); _d = ImageDraw.Draw(Image.new('RGB', (4, 4)))
            def fmt(s):
                rt = f"rim {s['rim_top'] / s['H']:.2f} ({s['rim_top'] / k:.1f} pt) top, {s['rim_bot'] / s['H']:.2f} ({s['rim_bot'] / k:.1f} pt) bottom" if s['rim_top'] is not None and s['rim_bot'] is not None else 'rim not found'
                return f"face RGB {s['mean']}, spread {s['sd']}; {rt}"
            txt = [f"LEFT: REFERENCE {r['ref']}, {r.get('label', '')}: {w:.1f} x {h:.1f} pt at ({x0:.1f}, {y0:.1f})"]
            if r.get('measure', True): txt.append('  ' + fmt(rs))
            if ki is not None:
                txt.append(f"RIGHT: KIT {r['kit'][1]} drawn {ki.width / k:.1f} x {ki.height / k:.1f} pt")
                if r.get('measure', True): txt.append('  ' + fmt(ks))
            if r.get('note'): txt.append(r['note'])
            lines = [(i == 0 or t.startswith('RIGHT'), l2) for i, t in enumerate(txt) for l2 in wrap(_d, t, max(bw, 200) - 6)]
            blk = Image.new('RGB', (max(bw, 200), sum(p.height + 3 for p in parts_) + 15 * len(lines) + 6), (30, 30, 34)); y = 0; d = ImageDraw.Draw(blk)
            for p in parts_: blk.paste(p, (0, y)); y += p.height + 3
            for hd, l in lines: d.text((3, y), l, fill=(255, 230, 120) if hd else (225, 225, 225), font=F); y += 15
            blocks.append(blk); res.append(dict(label=r.get('label', ''), ref=r['ref'], box=[round(v, 1) for v in (x0, y0, x1, y1)], ref_stats=rs, kit=r['kit'][1] if r.get('kit') else None, kit_stats=ks))
        lines = []; cur = []; cw = 0
        for p in blocks:
            if cur and cw + p.width + 10 > wmax: lines.append(cur); cur = []; cw = 0
            cur.append(p); cw += p.width + 10
        if cur: lines.append(cur)
        Wt = max(sum(p.width + 10 for p in ln) for ln in lines); Ht = sum(max(p.height for p in ln) + 8 for ln in lines)
        sh = Image.new('RGB', (Wt, Ht), (20, 20, 22)); y = 0
        for ln in lines:
            x = 0
            for p in ln: sh.paste(p, (x, y)); x += p.width + 10
            y += max(p.height for p in ln) + 8
        return sh
    best = None
    for z in ([Z] if Z else [8, 7, 6, 5.2, 4.5, 4, 3.5, 3.1, 2.8, 2.5, 2.2, 2, 1.8, 1.6, 1.4, 1.2, 1.0, 0.8]):
        if z > zmax: continue
        sh = build(z)
        if sh.width * sh.height <= maxpx: best = (z, sh); break
    Z, sh = best if best else (z, sh)
    p = os.path.join(out_dir, name + '.png'); sh.save(p); print(p, sh.size, sh.width * sh.height, f'{Z:.2f} px per pt')
    for r in res:
        rs, ks = r['ref_stats'], r.get('kit_stats'); print(' ', r['label'], '| REF', r['ref'], r['box'], {a: b for a, b in rs.items() if a != 'profile'})
        print('     ref top', rs['profile'])
        if ks: print('     KIT', r.get('kit'), {a: b for a, b in ks.items() if a != 'profile'}); print('     kit top', ks['profile'])
    json.dump(res, open(os.path.join(HERE, 'sheets', name + '.json'), 'w'), indent=0, default=str)
    return res

def grid(key, out, wpx=600, crop=None):
    """the whole reference (or a crop in pt) with a pt grid: faint every 10 pt, labelled every 50 (or every 10 on a crop)."""
    im, k = ref(key)
    if crop:
        x0, y0, x1, y1 = crop; c = im.crop((round(x0 * k), round(y0 * k), round(x1 * k), round(y1 * k))); z = wpx / (x1 - x0)
    else:
        x0, y0, x1, y1 = 0, 0, 393, im.height / k; c = im; z = wpx / 393
    big = c.resize((round((x1 - x0) * z), round((y1 - y0) * z)), LANCZOS); M = 26; s = Image.new('RGB', (big.width + M, big.height + M), (20, 20, 20)); s.paste(big, (M, M)); d = ImageDraw.Draw(s, 'RGBA')
    step = 10 if not crop or (x1 - x0) > 120 else 5; major = 50 if not crop or (x1 - x0) > 200 else (20 if (x1 - x0) > 120 else 10)
    v = math.ceil(x0 / step) * step
    while v <= x1:
        px = M + (v - x0) * z; mj = v % major == 0; d.line([(px, M), (px, s.height)], fill=(255, 0, 255, 140 if mj else 45))
        if mj: d.text((px - 9, 6), f'{v:g}', fill=(255, 255, 255), font=F)
        v += step
    v = math.ceil(y0 / step) * step
    while v <= y1:
        py = M + (v - y0) * z; mj = v % major == 0; d.line([(M, py), (s.width, py)], fill=(255, 0, 255, 140 if mj else 45))
        if mj: d.text((1, py - 6), f'{v:g}', fill=(255, 255, 255), font=F)
        v += step
    s.save(out); print(out, s.size)

if __name__ == '__main__':
    if sys.argv[1] == 'grid':
        for a in sys.argv[2:]:
            parts = a.split(':'); key = parts[0]; crop = tuple(float(v) for v in parts[1].split(',')) if len(parts) > 1 else None
            grid(key, f"/tmp/kc/g_{key.replace(' ', '_')}{'_' + parts[1].replace(',', '_') if crop else ''}.png", crop=crop)
