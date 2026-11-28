"""Ink pass (system python3 + Pillow + numpy). Deterministic: the same inputs always give the same pixels.
    python3 tools/post.py out/x [--jobs 2]  # inks every <DIR>_<ff>.png in out/x from out/x/passes/*
    python3 tools/post.py out/x --debug    # also writes passes/<name>_ink.png (line mask)
    python3 tools/post.py --emblem         # (re)draw bt/tex/emblem.png
Reads the raw colour from passes/<name>_C.png (so running twice gives the same result) and writes <name>.png.

Lines (radius in px at 704 px frame; game shows frames at ~0.37x):
  silhouette (figure vs empty)            R_SIL      thick outer contour, mostly outside the figure
  between different parts (object index)  R_PART     scaled up with the depth gap between the two parts
  same part, depth fold (cloak over itself) R_FOLD
  same part, sharp crease (normal break)  R_CREASE
  every line is a little heavier where the surface faces away from the light (classic brush inking).
"""
import sys, os, glob, math
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

LIGHT = np.array([-0.45, -0.55, 0.70]); LIGHT = LIGHT / np.linalg.norm(LIGHT)
Z_NEAR, Z_FAR, I_SCALE = 20.0, 40.0, 1000.0
INK = np.array([18, 6, 5], np.float32) / 255.0
R_SIL, R_PART, R_FOLD, R_CREASE = 1.05, 0.8, 0.7, 0.6
SHADOW_EXTRA = 0.45          # extra radius on the side away from the light
PART_GAP_M = 0.25            # depth gap (m) at which a part line reaches full R_SIL weight
FOLD_D2 = 0.045              # |second difference of depth| (m) that counts as a fold
CREASE_DOT = 0.80            # neighbour normals with dot below this make a crease line
INTERIOR_TINT = 0.25         # interior lines borrow this much of the local deep colour (painted lines are not pure black)
RMAX = 4

def _load(path, kind):
    im = Image.open(path)
    a = np.array(im)
    if kind == 'C': return a.astype(np.float32) / 255.0
    if kind == 'N':     # Blender sRGB-encodes colour sockets in PNG; undo it, then n = 2c - 1
        v = a[..., :3].astype(np.float32) / 255.0
        v = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
        n = v * 2.0 - 1.0
        return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6)
    v = a.astype(np.float32) / 65535.0
    if kind == 'Z': return Z_NEAR + v * (Z_FAR - Z_NEAR)
    if kind == 'I': return np.rint(v * I_SCALE).astype(np.int32)

def _shift(a, dy, dx, fill):
    out = np.full_like(a, fill)
    H, W = a.shape[:2]
    ys, yd = (slice(dy, H), slice(0, H - dy)) if dy >= 0 else (slice(0, H + dy), slice(-dy, H))
    xs, xd = (slice(dx, W), slice(0, W - dx)) if dx >= 0 else (slice(0, W + dx), slice(-dx, W))
    out[yd, xd] = a[ys, xs]
    return out

def edge_radius(C, N, Z, I):
    """Per-pixel line radius (0 = no line). Every boundary marks the pixel on BOTH sides, the line is centred on it."""
    A = C[..., 3]
    fg = (I > 0) | (A > 0.5)
    lam = np.clip((N * LIGHT).sum(-1), -1, 1)
    r = np.zeros(A.shape, np.float32)
    kind = np.zeros(A.shape, np.int8)          # 1 silhouette, 2 interior
    for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        fq = _shift(fg, dy, dx, False); Iq = _shift(I, dy, dx, 0); Zq = _shift(Z, dy, dx, Z_FAR)
        Nq = _shift(N, dy, dx, 0.0)
        sil = fg != fq
        r = np.where(sil, np.maximum(r, R_SIL), r); kind[sil] = 1
        both = fg & fq
        part = both & (Iq != I)
        gap = np.abs(Zq - Z)
        rp = R_PART + (R_SIL - R_PART) * np.clip(gap / PART_GAP_M, 0, 1)
        r = np.where(part, np.maximum(r, rp), r)
        same = both & (Iq == I)
        # fold: depth second difference along this axis
        Zm = _shift(Z, -dy, -dx, Z_FAR)
        d2 = np.abs(Zq + Zm - 2 * Z)
        fold = same & (d2 > FOLD_D2) & (_shift(I, -dy, -dx, 0) == I)
        r = np.where(fold, np.maximum(r, R_FOLD), r)
        crease = same & ((N * Nq).sum(-1) < CREASE_DOT)
        r = np.where(crease, np.maximum(r, R_CREASE), r)
        kind[(part | fold | crease) & (kind == 0)] = 2
    # heavier on the shadow side (use the lit-ness of the figure pixel; background pixels borrow from neighbours)
    lam_f = np.where(fg, lam, 0.0)
    shade = np.clip((0.25 - lam_f) / 0.9, 0, 1)
    r = np.where(r > 0, r + SHADOW_EXTRA * shade, r)
    return r, kind, fg

def coverage(r):
    """Anti-aliased union of discs: cov(x) = max over edge pixels e near x of clamp(r(e) + 0.5 - |x - e|, 0, 1)."""
    cov = np.clip(r, 0, 1) * (r > 0)
    owner_r = r.copy()
    for dy in range(-RMAX, RMAX + 1):
        for dx in range(-RMAX, RMAX + 1):
            d = math.hypot(dx, dy)
            if d == 0 or d > RMAX + 0.5: continue
            rs = _shift(r, dy, dx, 0.0)
            c = np.clip(rs + 0.5 - d, 0, 1) * (rs > 0)
            cov = np.maximum(cov, c)
    return cov

def ink_frame(png_path, debug=False):
    d, b = os.path.split(png_path); name = os.path.splitext(b)[0]
    P = os.path.join(d, 'passes', name + '_%s.png')
    if not os.path.exists(P % 'C'):
        print('no passes for', png_path); return False
    C = _load(P % 'C', 'C'); N = _load(P % 'N', 'N'); Z = _load(P % 'Z', 'Z'); I = _load(P % 'I', 'I')
    r, kind, fg = edge_radius(C, N, Z, I)
    r_sil = np.where(kind == 1, r, 0.0); r_int = np.where(kind == 1, 0.0, r)
    cov_s = coverage(r_sil); cov_i = coverage(r_int)
    A = C[..., 3:4]; rgb = C[..., :3]
    # interior ink: warm black tinted by the local colour
    ink_i = INK * (1 - INTERIOR_TINT) + rgb * 0.35 * INTERIOR_TINT
    col = rgb * (1 - cov_i[..., None]) + ink_i * cov_i[..., None]
    cs = cov_s[..., None]
    out_a = cs + A * (1 - cs)
    out_rgb = (INK * cs + col * A * (1 - cs)) / np.maximum(out_a, 1e-6)
    out = np.concatenate([out_rgb, out_a], -1)
    tmp = png_path + '.tmp%d.png' % os.getpid()      # write then rename: safe with parallel workers / readers
    Image.fromarray(np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8), 'RGBA').save(tmp)
    os.replace(tmp, png_path)
    if debug:
        Image.fromarray((np.maximum(cov_s, cov_i) * 255).astype(np.uint8)).save(P % 'ink')
    return True

def main():
    args = sys.argv[1:]
    if '--emblem' in args:
        from bt import look
        p = os.path.join(look.TEX_DIR, 'emblem.png')
        if os.path.exists(p): os.remove(p)
        print('wrote', look.emblem_path()); return
    import time
    debug = '--debug' in args
    jobs = int(args[args.index('--jobs') + 1]) if '--jobs' in args else 2
    srcs = [a for i, a in enumerate(args) if not a.startswith('--') and not (i and args[i - 1] == '--jobs')]
    for src in srcs:
        files = sorted(f for f in glob.glob(os.path.join(src, '*.png')) if os.path.exists(
            os.path.join(src, 'passes', os.path.basename(f)[:-4] + '_C.png')))
        t0 = time.time()
        if jobs > 1 and len(files) > 1:
            from multiprocessing import Pool
            with Pool(jobs) as pool:
                pool.starmap(ink_frame, [(f, debug) for f in files])
        else:
            for f in files: ink_frame(f, debug)
        dt = time.time() - t0
        print('inked %d frames in %s, %.2f s wall, %.3f s per frame (%d jobs)' % (len(files), src, dt, dt / max(1, len(files)), jobs))

if __name__ == '__main__':
    main()
