#!/usr/bin/env python3
"""knight_builder_b, KBB28: corner-join check v1, a PROPOSAL (judges nothing until Planner accepts it).

What a corner join fault is (one line): across a seam where a corner slice meets a run slice, the band's edge lines (outer edge and
inner edge) step in position by E_P px or the band's thickness steps by E_T px, or its mean colour steps by E_C of 255, MORE than the
painting itself steps at the same seam.

Seams read: the eight corner seams of a nine-slice lay (each of the four corner boxes meets two runs): top-left, top-right,
bottom-left, bottom-right (on the top and bottom rails), left-top, left-bottom, right-top, right-bottom (on the side rails).

Readings at a seam s (along the rail; ruler px of the lay picture):
  windows W px wide on each side, leaving G px at the seam: corner side [s-G-W, s-G), run side [s+G, s+G+W) (mirrored at the far end);
  across: from 8 px outside the band's outer line to 8 px past the corner box's depth; profile = median L* (CIELAB D65) over the window.
  One profile is laid on another by a shift and a stretch about the outer line, y -> o + a + b (y - o), the pair (a, b) that leaves the
  least mean square L* difference over the rows o-3 .. o+depth+3 (a in -8..8 px, b in 0.6..1.6; grid, then refined). The edge lines are
  read as one pattern, not as single peaks: displacement at the outer line u_outer = a, at the inner line u_inner = a + (b-1) depth.
  The painting's own seam: the corner box and the next W+G+2 px of run drawn from the painted part as one piece (scale s and LANCZOS
  with a source box, as compose.py draws a corner), so the run px next to the corner are the px painted next to it, laid over the
  under-layer: the same lay laid by the same tool with the frame part made clear (ground and floor only; no frame, so no frame shadow).
  On each side of the seam, the lay's window is laid on the same window of the painting's own seam: u_corner, u_run, and the colour
  difference (mean RGB over rows o .. o+depth, lay - painting). Excess step at the seam:
  E_P = max(|u_run_outer - u_corner_outer|, |u_run_inner - u_corner_inner|); E_T = |(u_run_inner - u_run_outer) - (u_corner_inner -
  u_corner_outer)|; E_C = max over R, G, B of |colour_run - colour_corner|.
Tolerance, from the same rail of the same lay: the step across ordinary places along the run, where the paint is whole (every 2 px, more
  than 30 px from any made join and from the run's ends): the run-side window laid on the window before it, P = max(|u_outer|, |u_inner|),
  T = |u_inner - u_outer|, C = max over R, G, B of |colour after - colour before|; q75 and q95 of each over the rail.
  Per reading: fault if E > q95 and E >= A; pass if E <= q75 or E < A / 2; otherwise a tie (to three blind readers).
  A = 1.0 px for E_P and E_T, 12 of 255 for E_C. The seam is a fault if any reading is a fault, passed if all three pass, else a tie.
Not judged: a made run join within W + G + 8 px of the seam on the run side; fewer than 30 ordinary places; a painting's-own profile
  with less than 10 L* between its darkest and lightest rows on either side (no edge to read).
Pictures are read only; the reference is made in memory."""
import json, numpy as np
from PIL import Image
from skimage.color import rgb2lab
W, G, A_P, A_T, A_C, MINPK, NORD, FAR = 3, 1, 1.0, 1.0, 12.0, 10.0, 30, 30
SEAMS = ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'left-top', 'left-bottom', 'right-top', 'right-bottom']

def orient(arr, rail):
    """-> view with axis 0 = across (0 at the outer side), axis 1 = along (increasing as the picture's x or y)"""
    if rail == 'top': return arr
    if rail == 'bottom': return arr[::-1]
    if rail == 'left': return arr.transpose(1, 0, *range(2, arr.ndim))
    if rail == 'right': return arr.transpose(1, 0, *range(2, arr.ndim))[::-1]

def geom(frame, band, rail, shape):
    """-> (outer line index in the oriented array, box depth px, run start, run end along)"""
    x, y, Wd, Hd = frame; Hh, Ww = shape
    if rail == 'top': return y, band['top'], x + band['left'], x + Wd - band['right']
    if rail == 'bottom': return Hh - 1 - (y + Hd - 1), band['bottom'], x + band['left'], x + Wd - band['right']
    if rail == 'left': return x, band['left'], y + band['top'], y + Hd - band['bottom']
    if rail == 'right': return Ww - 1 - (x + Wd - 1), band['right'], y + band['top'], y + Hd - band['bottom']

def profile(L, o, depth, a0, a1):
    r0 = max(0, o - 8); return r0, np.median(L[r0:o + depth + 8, a0:a1], axis=1)

AG = np.arange(-8, 8.001, 0.25); BG = np.arange(0.6, 1.6001, 0.02)
def register(pc, pr, r0, o, depth):
    """-> (a, b, rms): run profile pr laid on corner profile pc by y -> o + a + b (y - o)"""
    ys = np.arange(o - 3, o + depth + 4).astype(float); yr = pr[(ys - r0).astype(int)]; idx = np.arange(len(pc)) + r0
    def cost(A, B):
        q = o + A[..., None] + B[..., None] * (ys - o); return np.mean((np.interp(q, idx, pc) - yr) ** 2, axis=-1)
    AA, BB = np.meshgrid(AG, BG, indexing='ij'); c = cost(AA, BB); i, j = np.unravel_index(np.argmin(c), c.shape); a, b = AG[i], BG[j]
    fa = np.arange(a - 0.3, a + 0.3001, 0.02); fb = np.arange(b - 0.025, b + 0.02501, 0.002); AA, BB = np.meshgrid(fa, fb, indexing='ij')
    c = cost(AA, BB); i, j = np.unravel_index(np.argmin(c), c.shape); return float(fa[i]), float(fb[j]), float(np.sqrt(c[i, j]))

def step(L, RGB, o, depth, s, side):
    """d = run side - corner side at seam s; side +1: corner before s (run after), -1: corner after s"""
    lo, hi = (s - G - W, s - G), (s + G, s + G + W)
    cw, rw = (lo, hi) if side > 0 else (hi, lo)
    r0, pc = profile(L, o, depth, *cw); _, pr = profile(L, o, depth, *rw); a, b, rms = register(pc, pr, r0, o, depth)
    cc = RGB[o:o + depth, cw[0]:cw[1]].reshape(-1, 3).mean(0); rc = RGB[o:o + depth, rw[0]:rw[1]].reshape(-1, 3).mean(0)
    return dict(d_outer=a, d_inner=a + (b - 1) * depth, d_thick=(b - 1) * depth, d_colour=rc - cc, strength=float(pc.max() - pc.min()), rms=rms)

def excess(L, RGB, Lr, RGBr, o, depth, s, side):
    """seam s against the painting's own seam: each side of the lay laid on the same side of the reference (shift and stretch);
    the excess step is the run side's displacement less the corner side's displacement, at the outer and inner lines"""
    lo, hi = (s - G - W, s - G), (s + G, s + G + W); cw, rw = (lo, hi) if side > 0 else (hi, lo); out = {}
    for name, w in (('corner', cw), ('run', rw)):
        r0, pl = profile(L, o, depth, *w); _, pr = profile(Lr, o, depth, *w); a, b, rms = register(pr, pl, r0, o, depth)
        col = RGB[o:o + depth, w[0]:w[1]].reshape(-1, 3).mean(0) - RGBr[o:o + depth, w[0]:w[1]].reshape(-1, 3).mean(0)
        out[name] = dict(u_outer=a, u_inner=a + (b - 1) * depth, rms=rms, col=col, strength=float(pr.max() - pr.min()))
    c, r = out['corner'], out['run']
    return dict(E_P=max(abs(r['u_outer'] - c['u_outer']), abs(r['u_inner'] - c['u_inner'])),
                E_T=abs((r['u_inner'] - r['u_outer']) - (c['u_inner'] - c['u_outer'])), E_C=float(np.max(np.abs(r['col'] - c['col']))),
                sides=out, strength=min(c['strength'], r['strength']))

def reference(under, part, e, frame, band, seam):
    """the painting's own seam: this seam's corner box and the next W+G+2 px of run drawn from the painted part as one piece, over the
    under-layer (the same lay laid by the same tool with the frame part made clear, so ground and floor only)"""
    src = Image.open(part).convert('RGBA'); sw, sh = src.size; sl = e['slice']; l, t, r, b = sl['left'], sl['top'], sl['right'], sl['bottom']
    s = band['scale']; x, y, Wd, Hd = frame; lw, rw, th, bh = band['left'], band['right'], band['top'], band['bottom']; m = W + G + 2; ms = m / s
    rail, end = seam.split('-')
    if rail in ('top', 'bottom'):
        yy0, yy1, py = (0, t, y) if rail == 'top' else (sh - b, sh, y + Hd - bh); hh = th if rail == 'top' else bh
        if end == 'left': box, size, at = (0, yy0, l + ms, yy1), (lw + m, hh), (x, py)
        else: box, size, at = (sw - r - ms, yy0, sw, yy1), (rw + m, hh), (x + Wd - rw - m, py)
    else:
        xx0, xx1, px = (0, l, x) if rail == 'left' else (sw - r, sw, x + Wd - rw); ww = lw if rail == 'left' else rw
        if end == 'top': box, size, at = (xx0, 0, xx1, t + ms), (ww, th + m), (px, y)
        else: box, size, at = (xx0, sh - b - ms, xx1, sh), (ww, bh + m), (px, y + Hd - bh - m)
    piece = src.resize(size, Image.LANCZOS, box=box); out = under.convert('RGBA').copy(); reg = out.crop((at[0], at[1], at[0] + size[0], at[1] + size[1]))
    out.paste(Image.alpha_composite(reg, piece), at); return out.convert('RGB')

def arrays(img, rail):
    RGB = np.asarray(img.convert('RGB')).astype(float); L = rgb2lab(RGB / 255.0)[..., 0]; return orient(L, rail), orient(RGB, rail)

def verdict(E, q75, q95, A):
    if E > q95 and E >= A: return 'fault'
    if E <= q75 or E < A / 2: return 'pass'
    return 'tie'

def read_lay(picture, lay, part_file, part_entry, under_picture):
    """lay: an entry of kbb22_lay's lays.json (frame_px_in_picture, band, made_joins). -> one row per seam"""
    img = Image.open(picture).convert('RGB'); under = Image.open(under_picture).convert('RGB'); fr, band = lay['frame_px_in_picture'], lay['band']; rows = []; cache = {}
    for seam in SEAMS:
        rail, end = seam.split('-'); side = +1 if end in ('left', 'top') else -1
        L, RGB = arrays(img, rail); o, depth, a0, a1 = geom(fr, band, rail, np.asarray(img).shape[:2])
        s = a0 if side > 0 else a1
        runj = [ (j['a'][0] if rail in ('top', 'bottom') else j['a'][1]) for j in lay['made_joins'] if j['rail'] == rail and j['kind'] == 'run']
        allj = [a0, a1] + runj
        row = dict(seam=seam, seam_px=int(s))
        near = [j for j in runj if 0 < (j - s) * side <= W + G + 8]
        if rail not in cache:      # ordinary places on this rail
            P, T, C = [], [], []
            for t in range(a0 + FAR, a1 - FAR, 2):
                if min(abs(t - j) for j in allj) <= FAR: continue
                d = step(L, RGB, o, depth, t, +1)
                if d['strength'] < MINPK: continue
                P.append(max(abs(d['d_outer']), abs(d['d_inner']))); T.append(abs(d['d_thick'])); C.append(float(np.max(np.abs(d['d_colour']))))
            cache[rail] = (np.array(P), np.array(T), np.array(C))
        P, T, C = cache[rail]
        if near: row.update(bin='not judged', why=f'a made run join {near[0]:.1f} within {W + G + 8} px of the seam'); rows.append(row); continue
        if len(P) < NORD: row.update(bin='not judged', why=f'{len(P)} ordinary places (< {NORD})'); rows.append(row); continue
        Lr, RGBr = arrays(reference(under, part_file, part_entry, fr, band, seam), rail); x = excess(L, RGB, Lr, RGBr, o, depth, s, side)
        if x['strength'] < MINPK: row.update(bin='not judged', why=f"profile range {x['strength']:.1f} L* < {MINPK}"); rows.append(row); continue
        EP, ET, EC = x['E_P'], x['E_T'], x['E_C']
        q = {k: (float(np.percentile(v, 75)), float(np.percentile(v, 95))) for k, v in (('P', P), ('T', T), ('C', C))}
        vs = dict(P=verdict(EP, *q['P'], A_P), T=verdict(ET, *q['T'], A_T), C=verdict(EC, *q['C'], A_C))
        b = 'fault' if 'fault' in vs.values() else ('passed' if all(v == 'pass' for v in vs.values()) else 'tie')
        sd = {k: dict(u_outer=round(v['u_outer'], 3), u_inner=round(v['u_inner'], 3), rms=round(v['rms'], 2), colour=[round(float(c), 1) for c in v['col']]) for k, v in x['sides'].items()}
        row.update(E_P=round(EP, 3), E_T=round(ET, 3), E_C=round(EC, 2), tol_P=[round(v, 3) for v in q['P']], tol_T=[round(v, 3) for v in q['T']], tol_C=[round(v, 2) for v in q['C']],
                   n_ordinary=int(len(P)), lay_vs_painting=sd, per_reading=vs, bin=b)
        rows.append(row)
    return rows
