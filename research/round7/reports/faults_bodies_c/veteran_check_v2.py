#!/usr/bin/env python3
"""Veteran outline test, version 2: the frame is held (PIL and numpy only). PROPOSAL.

usage, from anywhere:
  veteran_check_v2.py PLAIN NEW --frame OLD [--replace x0,y0,x1,y1] [--offset dx,dy]
                      [--fit-scale] [--line 0.035] [--piece 0.005] [--max-lost 0.02] [--px 130] [--jitter]
  veteran_check_v2.py PLAIN VETERAN --legacy [--line 0.035] [--px 130]

PLAIN  the plain form's cut-out (alpha), one body; a sheet is cut with PATH@x0,y0,x1,y1.
OLD    the veteran cut-out that was passed in to be edited (the Round 5 veteran).
NEW    the veteran cut-out under test: OLD plus one added part. It may sit on a larger
       canvas or be moved inside it. A picture composed by code is at OLD's pixel scale.
       A generator take may have drawn the whole figure at another size: give --fit-scale
       and the script first finds the size k of NEW's body against OLD's (0.60 to 1.40, the
       best outline match) and resizes NEW by 1/k. Without --fit-scale k is 1 and a body
       drawn smaller counts as lost. The scale used is printed; a by-code picture reads 1.

What version 1 did, and why it is replaced: it scaled NEW to its OWN long side, so a part
that lengthened the figure shrank the body and was counted as loss; and it counted only the
largest single connected piece, so four spikes counted as one spike.

What this version measures, with --frame:
  1. Scale. s = --px / the long side of OLD's alpha box (1.35 L x 96.4 px per L = 130 px).
     OLD and NEW are both scaled by s. NEW's own size never sets the scale.
  2. Place. NEW is laid over OLD by the whole-pixel shift (in the pictures' own pixels) that
     gives the most overlap, or by --offset dx,dy (NEW pixel = OLD pixel + offset) when the
     picture was composed by code and the shift is known. PLAIN is scaled to its own long
     side and set against OLD's alpha box by box centre or by feet, whichever gives the
     smaller outline difference between PLAIN and OLD (the rule of version 1).
  3. part = the SUM of the connected pieces of NEW that lie more than 2 px outside the
     PLAIN mask, each piece at least --piece (0.005) of the plain area, as a share of the
     plain area. Smaller pieces (slivers from small pose shifts) do not count.
     With --replace BOX (a head that replaces a head; BOX in OLD's own pixels, drawn round
     the old head): part = the same sum for the pieces of NEW more than 2 px outside OLD's
     mask, because the new head stands where the plain head already is.
  4. lost_old = OLD's pixels that NEW no longer has, as a share of OLD's area. With
     --replace BOX, OLD's pixels inside BOX are not counted (the old head may go).
  PASS when part >= --line (0.035) AND lost_old <= --max-lost (0.02).
Also printed, not gates: base (the same part sum for OLD itself against PLAIN: what was
there before the edit), new (pieces of NEW outside both PLAIN by 2 px and OLD by 1 px:
what this edit added), pieces (how many counted), added_old (NEW outside OLD, share of
OLD's area), shift (the placement used, in the pictures' own pixels).
--jitter repeats the measure with NEW moved 1 px each way, once in the picture's own pixels
and once at test size, and prints the range of part and lost_old.

With --legacy the script runs version 1 unchanged and prints version 1's line, so old
numbers can be reproduced: outline_diff = 1 - IoU (best of centre and feet), added and lost
against PLAIN as shares of the plain area, part = the largest single piece more than 2 px
outside PLAIN; PASS when part >= line and added >= lost.
"""
import re, sys, math, numpy as np
from PIL import Image

# ---------- version 1, unchanged ----------
def split_box(spec):
    m = re.fullmatch(r'(.+)@(\d+),(\d+),(\d+),(\d+)', spec)
    return (m.group(1), tuple(int(v) for v in m.groups()[1:])) if m else (spec, None)
def mask(path, px):
    path, box = split_box(path)
    im = Image.open(path).convert('RGBA')
    if box: im = im.crop(box)
    a = np.array(im)[:, :, 3]
    ys, xs = np.where(a >= 128); im = im.crop((xs.min(), ys.min(), xs.max()+1, ys.max()+1))
    s = px / max(im.size); im = im.resize((max(1, round(im.width*s)), max(1, round(im.height*s))), Image.LANCZOS)
    m = np.array(im)[:, :, 3] >= 128
    if largest(m) < 0.6 * m.sum():
        print(path + ': more than one body in the picture; give one body, as PATH@x0,y0,x1,y1', file=sys.stderr); sys.exit(2)
    return m
def place(m, N, how):
    c = np.zeros((N, N), bool); h, w = m.shape; x = (N-w)//2
    y = (N-h)//2 if how == 'centre' else N-h-10
    c[y:y+h, x:x+w] = m; return c
def dilate(m, r):
    o = m.copy()
    for dy in range(-r, r+1):
        for dx in range(-r, r+1):
            o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
def sizes(m):
    """Sizes of the 8-connected pieces of a mask, largest first."""
    seen = np.zeros_like(m); out = []; H, W = m.shape
    for y0, x0 in zip(*np.where(m)):
        if seen[y0, x0]: continue
        st = [(y0, x0)]; seen[y0, x0] = True; n = 0
        while st:
            y, x = st.pop(); n += 1
            for yy, xx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1), (y+1, x+1), (y-1, x-1), (y+1, x-1), (y-1, x+1)):
                if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not seen[yy, xx]:
                    seen[yy, xx] = True; st.append((yy, xx))
        out.append(n)
    return sorted(out, reverse=True)
def largest(m):
    s = sizes(m); return s[0] if s else 0
def compare(p, v, px=130):
    P, V = mask(p, px), mask(v, px); N = px+40; best = None
    for how in ('centre', 'feet'):
        a, b = place(P, N, how), place(V, N, how)
        inter = (a & b).sum(); uni = (a | b).sum()
        r = (1-inter/uni, (b & ~a).sum()/a.sum(), (a & ~b).sum()/a.sum(), how, largest(b & ~dilate(a, 2))/a.sum())
        if best is None or r[0] < best[0]: best = r
    return best

# ---------- version 2 ----------
def rgba(spec):
    path, box = split_box(spec); im = Image.open(path).convert('RGBA')
    return im.crop(box) if box else im
def overlap(A, B, dx, dy):
    """Count of pixels where A[y, x] and B[y+dy, x+dx] are both set."""
    ha, wa = A.shape; hb, wb = B.shape
    x0 = max(0, -dx); x1 = min(wa, wb-dx); y0 = max(0, -dy); y1 = min(ha, hb-dy)
    if x1 <= x0 or y1 <= y0: return 0
    return int((A[y0:y1, x0:x1] & B[y0+dy:y1+dy, x0+dx:x1+dx]).sum())
def register(old, new, s, k=1.0):
    """Whole-pixel shift (dx, dy), in the pictures' own pixels, with NEW pixel = OLD pixel + shift, of most overlap.
    Returns (dx, dy, IoU at the coarse search size). k is the size of NEW's body against OLD's (1 = same)."""
    c = min(1.0, 2*s)
    def small(im, c): return np.array(im.resize((max(1, round(im.width*c)), max(1, round(im.height*c))), Image.LANCZOS))[:, :, 3] >= 128
    A, B = small(old, c), small(new, c/k); H = A.shape[0]+B.shape[0]; Wd = A.shape[1]+B.shape[1]
    fa = np.fft.rfft2(A.astype(float), (H, Wd)); fb = np.fft.rfft2(B.astype(float), (H, Wd))
    cc = np.fft.irfft2(fb*np.conj(fa), (H, Wd)); dy, dx = np.unravel_index(np.argmax(cc), cc.shape); inter = cc[dy, dx]
    if dy > H//2: dy -= H
    if dx > Wd//2: dx -= Wd
    return dx/c, dy/c, inter/(A.sum()+B.sum()-inter)
def refine(old, new, gx, gy, s):
    c = min(1.0, 2*s); Af = np.array(old)[:, :, 3] >= 128; Bf = np.array(new)[:, :, 3] >= 128
    gx, gy = round(gx), round(gy); r = math.ceil(1/c)+1; best = None
    for ey in range(gy-r, gy+r+1):
        for ex in range(gx-r, gx+r+1):
            n = overlap(Af, Bf, ex, ey)
            if best is None or n > best[0]: best = (n, ex, ey)
    return best[1], best[2]
def fit_scale(old, new, s):
    """The size k of NEW's body against OLD's that gives the best outline match (IoU) after the best shift."""
    best = (-1, 1.0)
    for k in [0.60+0.01*i for i in range(81)]:
        v = register(old, new, s, k)[2]
        if v > best[0]: best = (v, k)
    for k in [best[1]-0.0075+0.0025*i for i in range(7)]:
        v = register(old, new, s, k)[2]
        if v > best[0]: best = (v, k)
    return round(best[1], 4)
def frame_masks(plain, old, new, px, offset=None, fit=False):
    """Masks of PLAIN, OLD and NEW on one canvas at test size, with the frame held from OLD."""
    P = mask(plain, px); o_im = rgba(old); n_im = rgba(new); k = 1.0
    a = np.array(o_im)[:, :, 3] >= 128; ys, xs = np.where(a)
    bx0, by0, bx1, by1 = int(xs.min()), int(ys.min()), int(xs.max())+1, int(ys.max())+1
    long_side = max(bx1-bx0, by1-by0); s = px/long_side; m = long_side     # margin: one long side all round
    if fit:
        k = fit_scale(o_im, n_im, s)
        if k != 1.0: n_im = n_im.resize((max(1, round(n_im.width/k)), max(1, round(n_im.height/k))), Image.LANCZOS)
    if offset is not None: dx, dy = offset
    else:
        gx, gy, _ = register(o_im, n_im, s); dx, dy = refine(o_im, n_im, gx, gy, s)
    def render(im, ox, oy):
        c = im.crop((bx0-m+ox, by0-m+oy, bx1+m+ox, by1+m+oy))            # outside the picture is clear
        c = c.resize((max(1, round(c.width*s)), max(1, round(c.height*s))), Image.LANCZOS)
        return np.array(c)[:, :, 3] >= 128
    O = render(o_im, 0, 0)
    def new_mask(jx=0, jy=0, own=False):   # extra shift for --jitter: in test pixels, or in the picture's own pixels
        return render(n_im, dx+(jx if own else round(jx/s)), dy+(jy if own else round(jy/s)))
    oy_, ox_ = np.where(O); ox, oy = int(ox_.min()), int(oy_.min()); wO, hO = int(ox_.max())+1-ox, int(oy_.max())+1-oy
    hP, wP = P.shape; N = px+40; best = None
    for how in ('centre', 'feet'):
        x = ox + ((N-wP)//2 - (N-wO)//2)
        y = oy + ((N-hP)//2 - (N-hO)//2) if how == 'centre' else oy + hO - hP
        A = np.zeros_like(O); A[y:y+hP, x:x+wP] = P
        d = 1 - (A & O).sum()/(A | O).sum()
        if best is None or d < best[0]: best = (d, how, A)
    return best[2], O, new_mask, dict(align=best[1], shift=(dx, dy), s=s, box=(bx0, by0, bx1, by1), m=m, scale=k)
def measure(A, O, B, info, piece=0.005, replace=None):
    ap = A.sum(); ao = O.sum(); floor = piece*ap
    def psum(mk):
        ss = [n for n in sizes(mk) if n >= floor]; return sum(ss)/ap, len(ss)
    keep = np.ones_like(O)
    if replace:   # box in OLD's own pixels -> canvas pixels
        bx0, by0, _, _ = info['box']; m = info['m']; s = info['s']
        x0, y0, x1, y1 = [(v - (bx0-m if i % 2 == 0 else by0-m))*s for i, v in enumerate(replace)]
        keep[max(0, math.floor(y0)):math.ceil(y1), max(0, math.floor(x0)):math.ceil(x1)] = False
    vs_plain, n_pl = psum(B & ~dilate(A, 2)); vs_old, n_old = psum(B & ~dilate(O, 2))
    new, _ = psum(B & ~dilate(A, 2) & ~dilate(O, 1)); base, _ = psum(O & ~dilate(A, 2))
    part, n = (vs_old, n_old) if replace else (vs_plain, n_pl)
    return dict(part=part, pieces=n, lost_old=(O & ~B & keep).sum()/ao, base=base, new=new,
                part_vs_plain=vs_plain, part_vs_old=vs_old, added_old=(B & ~O).sum()/ao)
def check(plain, new, old, px=130, line=0.035, piece=0.005, max_lost=0.02, replace=None, offset=None, jitter=False, fit=False):
    A, O, new_mask, info = frame_masks(plain, old, new, px, offset, fit)
    r = measure(A, O, new_mask(), info, piece, replace); r.update(align=info['align'], shift=info['shift'], scale=info['scale'])
    r['ok'] = bool(r['part'] >= line and r['lost_old'] <= max_lost)
    if jitter:
        js = [measure(A, O, new_mask(jx, jy), info, piece, replace) for jx, jy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
        r['jitter_part'] = (min(j['part'] for j in js), max(j['part'] for j in js))
        r['jitter_lost'] = (min(j['lost_old'] for j in js), max(j['lost_old'] for j in js))
        js = [measure(A, O, new_mask(jx, jy, True), info, piece, replace) for jx, jy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
        r['jitter1_part'] = (min(j['part'] for j in js), max(j['part'] for j in js))
        r['jitter1_lost'] = (min(j['lost_old'] for j in js), max(j['lost_old'] for j in js))
    return r
if __name__ == '__main__':
    args = sys.argv[1:]; opt = {}
    def take(flag, conv, default=None):
        if flag in args:
            i = args.index(flag); v = conv(args[i+1]); del args[i:i+2]; return v
        return default
    line = take('--line', float, 0.035); px = take('--px', int, 130); piece = take('--piece', float, 0.005)
    max_lost = take('--max-lost', float, 0.02); old = take('--frame', str)
    replace = take('--replace', lambda v: tuple(int(x) for x in v.split(',')))
    offset = take('--offset', lambda v: tuple(int(x) for x in v.split(',')))
    legacy = '--legacy' in args; jitter = '--jitter' in args; fit = '--fit-scale' in args
    args = [a for a in args if a not in ('--legacy', '--jitter', '--fit-scale')]
    if len(args) != 2 or (not legacy and not old): print(__doc__); sys.exit(2)
    if legacy:
        d, add, lost, how, part = compare(args[0], args[1], px); ok = part >= line and add >= lost
        print(f"part {part:.3f}  outline_diff {d:.3f}  added {add:.3f}  lost {lost:.3f}  align {how}  line {line}  {'PASS' if ok else 'FAIL'}")
    else:
        r = check(args[0], args[1], old, px, line, piece, max_lost, replace, offset, jitter, fit)
        print(f"part {r['part']:.3f} ({r['pieces']} pieces{', against OLD' if replace else ''})  lost_old {r['lost_old']:.3f}  "
              f"base {r['base']:.3f}  new {r['new']:.3f}  added_old {r['added_old']:.3f}  align {r['align']}  shift {r['shift'][0]},{r['shift'][1]}  scale {r['scale']:.4f}  "
              f"line {line}  max_lost {max_lost}  {'PASS' if r['ok'] else 'FAIL'}")
        if jitter:
            print(f"jitter, NEW moved 1 px of its own pixels: part {r['jitter1_part'][0]:.3f} to {r['jitter1_part'][1]:.3f}  lost_old {r['jitter1_lost'][0]:.3f} to {r['jitter1_lost'][1]:.3f}")
            print(f"jitter, NEW moved 1 px at test size:      part {r['jitter_part'][0]:.3f} to {r['jitter_part'][1]:.3f}  lost_old {r['jitter_lost'][0]:.3f} to {r['jitter_lost'][1]:.3f}")
