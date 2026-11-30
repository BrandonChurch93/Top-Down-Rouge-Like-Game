#!/usr/bin/env python3
"""Compose one ground-view picture of the pair (LR230, DIRECTION-0038 item D) by code from painted parts.
  python3 -B r6/ground/compose.py tilt FLOOR.png OUT.png [--hud HUD.png]
  python3 -B r6/ground/compose.py flat FLOOR.png OUT.png [--hud HUD.png]
Order (BALANCE-feel.md, rider edge and contact shadow): floor, danger mark, contact shadows, pickups,
standing things sorted by ground anchor height (bodies, and in 'flat' the PR1 props), HUD layer.
The finish is identical in both modes; only the floor, the mark's squash and the props differ.
Mark paint: research/round6/tools/mark_paint.py paint() (dark outer edge 6 px, pale inner edge 3 px, both inside),
FX6-7 growing fill at 60% of its tell. Body edge: the coded edge of mount_proof.py pose() (2 px #141516, 1 px in
and 1 px out, narrow gaps kept open; the knight also takes the 1 px ivory #E7E6E1 companion, LA1 rule).
Shadows: #101112, 35%, 0.052 L feather; the knight's 0.75 x 0.24 L; each enemy's 2.6 x its body radius wide."""
import sys, json, argparse, numpy as np, cv2
from PIL import Image
sys.path.insert(0, 'game/research/round6/tools')
import mark_paint as MP
import mount_proof as MPR
ap = argparse.ArgumentParser(); ap.add_argument('mode', choices=['flat', 'tilt']); ap.add_argument('floor'); ap.add_argument('out')
ap.add_argument('--hud'); ap.add_argument('--nomark', action='store_true')
A = ap.parse_args()
L = json.load(open('r6/ground/work/layout.json')); PPL = L['ppl']; W, H = L['size']
DARK, LIGHT, SHADOW = MPR.DARK.astype(np.float32), MPR.LIGHT.astype(np.float32), MPR.SHADOW.astype(np.float32)
RAD = {'Fodder': 0.20, 'Light': 0.24, 'Medium': 0.24, 'Heavy': 0.34, 'Elite': 0.43}

floor = np.asarray(Image.open(A.floor).convert('RGB'))
assert floor.shape[:2] == (H, W), floor.shape
canvas = floor.copy()

# ---- the mark: 3 L radius, true circle (flat) or squashed by 0.44 (tilt), rim through the knight's anchor
M = L['mark']; cx, cy = M['flat_centre'] if A.mode == 'flat' else M['tilt_centre']; sq = 1.0 if A.mode == 'flat' else M['squash']
R = M['r_px']; f = M['tell']
yy, xx = np.mgrid[:H, :W].astype(np.float32)
rr = np.sqrt(((xx - cx) / R) ** 2 + ((yy - cy) / (R * sq)) ** 2)      # 1.0 on the rim
mask = rr <= 1.0
ri = 0.126 + 0.815 * f                                                  # FX6-7: inner fill r = .17 + 1.10 f of 1.35 L, scaled to the mark
markings = np.where(rr <= ri, 1, 0).astype(np.uint8)
gx_, gy_ = (xx - cx) / R ** 2, (yy - cy) / (R * sq) ** 2
grad = np.sqrt(gx_ ** 2 + gy_ ** 2) / np.maximum(rr, 1e-6)          # |grad rr|, so |rr - ri| / grad is a screen distance in px
motion = np.abs(rr - ri) / np.maximum(grad, 1e-9) <= 2.0
if not A.nomark:
    canvas, outer, pale, overflow = MP.paint(canvas, mask, motion.astype(np.uint8), 'default', f, markings=markings)
    assert overflow == 0

# ---- sprites
def load(file, size_px, measure):
    im = Image.open(file).convert('RGBA'); rig = MPR.transparent_rig(im)
    h, w = rig.shape[:2]; s = size_px / (h if measure == 'h' else max(h, w))
    return MPR.resize_rig(rig, max(2, round(h * s)))
def feet(a):
    m = a >= .5; ys = np.where(m.any(1))[0]; yb = ys.max(); band = m[max(0, yb - max(2, int(.06 * m.shape[0]))):yb + 1]
    return float(np.where(band.any(0))[0].mean()), float(yb)
def edged(rgb, a, light):
    """The coded body edge of mount_proof.pose(), on the sprite's own padded canvas."""
    p = 4; rgb = np.pad(rgb, ((p, p), (p, p), (0, 0))); a = np.pad(a, p)
    m = a >= .5; din, dout = MPR.dt(m), MPR.dt(~m); gaps = MPR.narrow_gap(m, PPL)
    inner = m & (din <= 1.0); outr = ~m & ~gaps & (dout <= 1.0)
    c = rgb.astype(np.float32).copy(); al = a.copy()
    c[inner | outr] = DARK; al[inner | outr] = 1
    if light:
        rim = m & ~inner & (din <= 2)
        near = cv2.dilate(rim.astype(np.uint8), MPR.RADIUS_TWO) > 0
        rim |= outr & ~near
        c[rim] = LIGHT; al[rim] = 1
    return c, al, p
def stamp(dst, c, al, x0, y0, flip=False):
    if flip: c, al = c[:, ::-1], al[:, ::-1]
    h, w = al.shape; x0, y0 = int(round(x0)), int(round(y0))
    X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    if X1 <= X0 or Y1 <= Y0: return
    cc = c[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]; aa = al[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0, None]
    dst[Y0:Y1, X0:X1] = dst[Y0:Y1, X0:X1] * (1 - aa) + cc * aa
def shadow(dst, gx, gy, wL, hL):
    rx, ry = wL * PPL / 2, hL * PPL / 2
    x0, x1, y0, y1 = int(gx - rx - 2), int(gx + rx + 3), int(gy - ry - 2), int(gy + ry + 3)
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
    yv, xv = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    r = np.sqrt(((xv - gx) / rx) ** 2 + ((yv - gy) / ry) ** 2)
    s = np.clip((1 - r) * ry / (.052 * PPL), 0, 1) * .35
    dst[y0:y1, x0:x1] = dst[y0:y1, x0:x1] * (1 - s[..., None]) + SHADOW * s[..., None]

out = canvas.astype(np.float32)
items = []   # (anchor y, draw)
K = L['knight']; krgb, ka = load(K['file'], K['h_px'], 'h'); kc, kal, kp = edged(krgb, ka, True)
kgx, kgy = K['x'], K['y']; kx0 = kgx - K['gx'] * ka.shape[1] - kp; ky0 = kgy - K['gy'] * ka.shape[0] - kp
shadow(out, kgx, kgy, 0.75, 0.24)
items.append((kgy, lambda o: stamp(o, kc, kal, kx0, ky0)))
cache = {}
for b in L['bodies']:
    ro = L['roster'][b['code']]
    if b['code'] not in cache:
        rgb, a = load(f"r5/refs/cut3/{b['code']}.png", ro['L'] * PPL, ro['measure'])
        cache[b['code']] = (edged(rgb, a, False), feet(a))
    (c, al, p), (fx, fy) = cache[b['code']]
    r = RAD[ro['cls'].split(' ')[0]]
    shadow(out, b['x'], b['y'], 2.6 * r, 0.83 * r)
    lift = 0.35 * PPL if b['fly'] else 0
    flip = b['face'] < 0
    x0 = b['x'] - ((al.shape[1] - 1 - (fx + p)) if flip else (fx + p)); y0 = b['y'] - lift - (fy + p)
    items.append((b['y'], (lambda c, al, x0, y0, flip: lambda o: stamp(o, c, al, x0, y0, flip))(c, al, x0, y0, flip)))
for pk in L['pickups']:
    sp = L['pickups_spec'][pk['code']]; rgb, a = load(f"r5/refs/cut3/{pk['code']}.png", sp['L'] * PPL, 'long')
    shadow(out, pk['x'], pk['y'] + 2, sp['L'] * 0.9, sp['L'] * 0.28)
    stamp(out, rgb.astype(np.float32), a, pk['x'] - a.shape[1] / 2, pk['y'] - a.shape[0] + 2)
if A.mode == 'flat':
    for pr in L['props']:
        im = Image.open(pr['file']).convert('RGBA'); rig = MPR.transparent_rig(im)
        s = pr['width_px'] / rig.shape[1]; rgb, a = MPR.resize_rig(rig, round(rig.shape[0] * s)); fx, fy = feet(a)
        items.append((pr['y'], (lambda rgb, a, x0, y0: lambda o: stamp(o, rgb.astype(np.float32), a, x0, y0))(rgb, a, pr['x'] - fx, pr['y'] - fy)))
for _, d in sorted(items, key=lambda t: t[0]): d(out)
img = np.clip(np.rint(out), 0, 255).astype(np.uint8)
if A.hud:
    hud = Image.open(A.hud).convert('RGBA'); assert hud.size == (W, H), hud.size
    base = Image.fromarray(img).convert('RGBA'); base.alpha_composite(hud); img = np.asarray(base.convert('RGB'))
Image.fromarray(img).save(A.out)
print(A.mode, A.out, 'bodies', len(L['bodies']) + 1, 'mark centre', round(cx, 1), round(cy, 1), 'axes', round(2 * R, 1), round(2 * R * sq, 1))
