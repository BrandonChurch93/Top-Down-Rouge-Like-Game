#!/usr/bin/env python3
"""Six-place ruler check rebuilt (GAME-PLAN-systems.md section 7, LR112) at 91 px rig height.
For each place: a region (bare coat, any opaque body, or clear air) inside a hand-set window;
the asked box a x b is fitted at every 5 degrees; 'found' is the largest multiple of the asked box that fits."""
from six_common import *
import math, json
PAD = 36
def lab(rgb): return cv.cvtColor(rgb.reshape(-1, 1, 3), cv.COLOR_RGB2LAB).reshape(rgb.shape).astype(np.float32) - np.array([0, 128, 128], np.float32)
def fits(M, a, b):
    if a < 1 or b < 1: return True
    for th in range(0, 180, 5):
        c, s = math.cos(math.radians(th)), math.sin(math.radians(th)); n = int(math.hypot(a, b)) + 4
        pts = np.array([[c * x - s * y, s * x + c * y] for x, y in ((-(a - 1) / 2, -(b - 1) / 2), ((a - 1) / 2, -(b - 1) / 2), ((a - 1) / 2, (b - 1) / 2), (-(a - 1) / 2, (b - 1) / 2))]) + n
        k = np.zeros((2 * n + 1, 2 * n + 1), np.uint8); cv.fillConvexPoly(k, np.round(pts).astype(np.int32), 1)
        if cv.erode(M.astype(np.uint8), k, borderType=cv.BORDER_CONSTANT, borderValue=0).any(): return True
    return False
def best(M, a, b):
    s = 0.0
    for t in np.arange(0.2, 6.01, 0.05):
        if fits(M, a * t, b * t): s = t
        else:
            if t > s + 0.3: break
    return s
# windows in 91 px picture coordinates (x0,y0,x1,y1), read off grid_<code>.png. kind: coat / body / air
W = {
 'hart': dict(span=(33, 104), rider=(52, 36, 65, 65), neutral=True, win={
   'fire_hind': ('body', (20, 62, 46, 84)), 'fire_fore': ('body', (78, 68, 102, 91)), 'fire_ground': ('air', (-34, 74, 26, 86)),
   'storm_ridge': ('coat', (66, 28, 94, 50)), 'storm_ridge_croup': ('coat', (30, 44, 50, 56)), 'storm_tail': ('body', (26, 44, 37, 56)),
   'steel_breast': ('coat', (70, 40, 96, 70)), 'steel_rump': ('coat', (30, 46, 52, 68)), 'blight_flank': ('coat', (36, 54, 82, 72)),
   'frost_muzzle': ('coat', (86, 32, 106, 50)), 'frost_brow_air': ('air', (92, 31, 127, 52)), 'frost_brow_air_above_lance': ('air', (76, 0, 114, 28)), 'frost_breath': ('air', (103, 34, 140, 52)),
   'holy_root': ('coat', (64, 38, 90, 62)), 'holy_air': ('air', (62, 29, 94, 48)), 'holy_air_above_lance': ('air', (66, 0, 96, 28))}),
 'wolf': dict(span=(33, 118), rider=(54, 38, 69, 67), neutral=True, win={
   'fire_hind': ('body', (6, 62, 46, 90)), 'fire_fore': ('body', (84, 68, 128, 91)), 'fire_ground': ('air', (-34, 78, 12, 90)),
   'storm_ridge': ('coat', (68, 36, 100, 56)), 'storm_ridge_croup': ('coat', (26, 44, 48, 58)), 'storm_tail': ('body', (0, 44, 34, 64)),
   'steel_breast': ('coat', (70, 52, 110, 76)), 'steel_rump': ('coat', (26, 46, 48, 70)), 'blight_flank': ('coat', (34, 58, 84, 78)),
   'frost_muzzle': ('coat', (98, 46, 122, 66)), 'frost_brow_air': ('air', (100, 31, 131, 52)), 'frost_brow_air_above_lance': ('air', (76, 0, 131, 24)), 'frost_breath': ('air', (117, 48, 160, 68)),
   'holy_root': ('coat', (68, 48, 94, 70)), 'holy_air': ('air', (66, 29, 102, 46)), 'holy_air_above_lance': ('air', (70, 0, 110, 24))}),
 'horse': dict(span=(27, 98), rider=(49, 34, 61, 64), neutral=False, win={
   'fire_hind': ('body', (22, 62, 46, 91)), 'fire_fore': ('body', (52, 60, 92, 78)), 'fire_ground': ('air', (-34, 78, 34, 91)),
   'storm_ridge': ('coat', (64, 24, 94, 44)), 'storm_ridge_croup': ('coat', (24, 40, 44, 54)), 'storm_tail': ('body', (0, 42, 28, 62)),
   'steel_breast': ('coat', (72, 40, 96, 70)), 'steel_rump': ('coat', (24, 42, 44, 66)), 'blight_flank': ('coat', (32, 54, 80, 74)),
   'frost_muzzle': ('coat', (84, 36, 100, 56)), 'frost_brow_air': ('air', (86, 23, 117, 44)), 'frost_brow_air_above_lance': ('air', (72, 0, 117, 19)), 'frost_breath': ('air', (97, 40, 135, 60)),
   'holy_root': ('coat', (60, 38, 88, 66)), 'holy_air': ('air', (62, 22, 94, 36)), 'holy_air_above_lance': ('air', (66, 0, 100, 19))}),
}
ASK = {'fire_hind': (.12, 2), 'fire_fore': (.12, 2), 'fire_ground': (.35, 2), 'storm_ridge': (.16, .05), 'storm_ridge_croup': (.16, .05), 'storm_tail': (.06, 2),
       'steel_breast': (.15, .09), 'steel_rump': (.15, .09), 'blight_flank': (.20, .12), 'frost_muzzle': (.12, 2), 'frost_brow_air': (.14, .10),
       'frost_brow_air_above_lance': (.14, .10), 'frost_breath': (.25, 2), 'holy_root': (.12, .10), 'holy_air': (.18, .10), 'holy_air_above_lance': (.18, .10)}
MOUNTS = [('MO15-1', 'hart'), ('MO16-1', 'hart'), ('MO1-1', 'horse'), ('MO4-1', 'wolf')]
R = rigs([m for m, _ in MOUNTS]); res = {}
for code, key in MOUNTS:
    rgb, a = R[code]; cfg = W[key]; h, w = a.shape; op = a >= .5
    L = lab(rgb); C = np.hypot(L[..., 1], L[..., 2])
    red = (L[..., 1] > 28) & (C > 36); gold = (L[..., 2] > 34) & (L[..., 1] < 26) & (L[..., 0] > 45)
    tack = red | gold | ((C > 17) if cfg['neutral'] else np.zeros_like(red))
    rx0, ry0, rx1, ry1 = cfg['rider']; rid = np.zeros_like(op); rid[ry0:ry1, rx0:rx1] = True
    coat = op & ~tack & ~rid
    P = lambda m, fill=False: np.pad(m, PAD, constant_values=fill)
    reg = {'coat': P(coat), 'body': P(op & ~red & ~gold), 'air': P(~op, True)}
    B = cfg['span'][1] - cfg['span'][0]; res[code] = {'B': B}; boxes = []
    print(f'\n{code} ({key}) B = {B} px, picture {w}x{h}')
    for place, (kind, (x0, y0, x1, y1)) in cfg['win'].items():
        fa, fb = ASK[place]; A = math.ceil(fa * B - 1e-9); Bb = 2 if fb == 2 else math.ceil(fb * B - 1e-9)
        M = np.zeros_like(reg[kind]); M[y0 + PAD:y1 + PAD, x0 + PAD:x1 + PAD] = reg[kind][y0 + PAD:y1 + PAD, x0 + PAD:x1 + PAD]
        s = best(M, A, Bb); ok = s >= 0.999
        res[code][place] = dict(ask=f'{A}' if fb == 2 else f'{A}x{Bb}', found=(f'{A*s:.0f}' if fb == 2 else f'{A*s:.0f}x{Bb*s:.0f}'), scale=round(float(s), 2), ok=bool(ok), kind=kind, px=int(M.sum()))
        print(f'  {place:28} {kind:5} ask {res[code][place]["ask"]:>6}  largest that fits {res[code][place]["found"]:>6} (x{s:.2f})  region {int(M.sum()):4d} px  {"PASS" if ok else "FAIL"}')
        boxes.append((x0, y0, x1, y1, (90, 255, 120) if ok else (255, 80, 80), place.replace('_above_lance', '^').replace('_croup', '2')))
    tint = rgb.astype(np.float32).copy(); tint[coat] = tint[coat] * .45 + np.array([0, 200, 255]) * .55
    grid_picture(tint.astype(np.uint8), a, boxes=boxes).save(f'six_{code}.png')
json.dump(res, open('six_results.json', 'w'), indent=1)
