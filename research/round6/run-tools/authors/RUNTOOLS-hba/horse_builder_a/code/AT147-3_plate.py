#!/usr/bin/env python3
"""AT147-3 m3 full arena plate (by code, horse_builder_a): the Pharaoh of Dust's second gate, after key (1.70 s), at 96.4 px per L.
Arena: the round's full arena plate frame (as research/round6/tools/arena_mark_plates.py draws it): 1680 x 1680, the 16 L arena
(radius 8 L = 771.2 px) about C = (840, 840) on the LA4 floor (mark_paint.floor_source / prepare_floor), the floor toned
x 0.55 + #303236 x 0.45 inside the rim, #1A1C1F outside, rim outline #F7F0D5 2 px, the 1179 px portrait guides dashed, a 1 L bar.
Body: r6/refs/r5c/EN61-2/m1.png (the cut-out of the Round 5 EN61-2 clean: horizontal pillars, split wraps, low funnel, the neutral
gold cap glints), scaled so its opaque height (crown to funnel tip) is 2.20 L (LR146: lord 2.20 L head to feet), the funnel tip on
the ground point P = C (working pick). Placed by code; no body pixel is drawn.
Cue layer (the harmless etched floor axes; card: gate table, 'both hang horizontal as harmless etched axes catch light'):
  two bone-gold lines crossing at X = P + 0.30 L ahead (south, toward the camera): the crossing as AT57-3 m3 has it, about 48 px
  ahead of the funnel tip at about 277 px per L on the picture, 0.17 L, / 0.57 squash = 0.30 L (MEASURED on m3, the squash assumed).
  axis 1 east-west through X, axis 2 north-south through X; each stops at the arena boundary: its round end inside the rim (the
  core's centre line ends 0.5 x core width + 1 px inside the 8 L rim).
  line look as m3 (MEASURED on AT57-3 m3 at 1672 px: core about 3 px of #FFF4A5, a glow about 5 px each side of about #F0B45A):
  core 3 px #FFF4A5; glow to 6 px from the centre line, #F0B45A at alpha 0.55 falling linearly to 0. No red fill; the whole cue layer
  inside the rim.
Picture: AT147-3_m3_plate1_t1.
Test numbers: the four endpoints from the cue layer's core mask (the farthest core pixel centre along each half axis, distance from C);
the cue layer's pixels within 8 levels of #CD2449 / #E63962.
usage: python3 r6/code/AT147-3_plate.py   (run in the workspace)"""
import json, math, sys, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw
sys.path.insert(0, 'game/research/round6/tools'); from mark_paint import floor_source, prepare_floor
PPL = 96.4; W = 1680; C = np.array([840.0, 840.0]); R = 8 * PPL; T = 'r6/tmp/pc'; PHONE_W = 1179
P = C.copy(); X = P + np.array([0, 0.30 * PPL]); CORE = 3.0; GLOW = 6.0; COREC = np.array([0xFF, 0xF4, 0xA5]); GLOWC = np.array([0xF0, 0xB4, 0x5A])
src, srcname = floor_source(Path('game'), 'LA4'); floor = prepare_floor(src, (W, W)).astype(np.float32)
YY, XX = np.mgrid[0:W, 0:W]; cx, cy = XX + 0.5, YY + 0.5; rim = np.hypot(cx - C[0], cy - C[1]) <= R
field = np.full((W, W, 3), (26, 28, 31), np.float32); toned = floor * 0.55 + np.array([0x30, 0x32, 0x36]) * 0.45; field[rim] = toned[rim]
# the two axes: segments through X, ends where the core's centre line stops inside the rim
stop = R - (CORE / 2 + 1)
def chord(d):
    # solve |X + t d - C| = stop for t (both roots)
    o = X - C; b = o @ d; c = o @ o - stop ** 2; s = math.sqrt(b * b - c); return -b - s, -b + s
axes = []
for d in (np.array([1.0, 0.0]), np.array([0.0, 1.0])):
    t0, t1 = chord(d); axes.append((X + t0 * d, X + t1 * d, d))
dist = np.full((W, W), 1e9)
for a, b, d in axes:
    t = np.clip((cx - a[0]) * d[0] + (cy - a[1]) * d[1], 0, (b - a) @ d); qx, qy = a[0] + t * d[0], a[1] + t * d[1]; dist = np.minimum(dist, np.hypot(cx - qx, cy - qy))
core = (dist <= CORE / 2) & rim; glow = (dist <= GLOW) & ~core & rim; ga = np.clip(0.55 * (1 - (dist - CORE / 2) / (GLOW - CORE / 2)), 0, 0.55)
cue = np.zeros((W, W, 4), np.float32)
cue[glow, :3] = GLOWC; cue[glow, 3] = ga[glow]; cue[core, :3] = COREC; cue[core, 3] = 1.0
out = field * (1 - cue[..., 3:]) + cue[..., :3] * cue[..., 3:]
img = Image.fromarray(np.uint8(np.rint(np.clip(out, 0, 255)))); dr = ImageDraw.Draw(img)
dr.ellipse((C[0] - R, C[1] - R, C[0] + R, C[1] + R), outline='#f7f0d5', width=2)
xl = (W - PHONE_W) // 2
for x in (xl, xl + PHONE_W):
    for y in range(68, W - 70, 28): dr.line([(x, y), (x, y + 11)], fill='#b9cbdc', width=2)
x0, y0 = 32, W - 34; dr.line([(x0, y0), (x0 + PPL, y0)], fill='white', width=2)
for x in (x0, x0 + PPL): dr.line([(x, y0 - 5), (x, y0 + 5)], fill='white', width=2)
body = Image.open('r6/refs/r5c/EN61-2/m1.png').convert('RGBA'); al = np.asarray(body)[..., 3] > 128; by, bx = np.nonzero(al)
body = body.crop((bx.min(), by.min(), bx.max() + 1, by.max() + 1)); bh = round(2.20 * PPL); body = body.resize((round(body.width * bh / body.height), bh), Image.LANCZOS)
bxp, byp = round(P[0] - body.width / 2), round(P[1] - body.height); im = img.convert('RGBA'); im.alpha_composite(body, (bxp, byp)); im.convert('RGB').save('r6/gen/AT147-3_m3_plate1_t1.png')
alpha = np.zeros((W, W), np.uint8); alpha[byp:byp + body.height, bxp:bxp + body.width] = np.asarray(body)[..., 3]; Image.fromarray(alpha).save(f'{T}/AT147-3_m3_plate1_t1_alpha.png')
Image.fromarray(np.uint8(np.rint(np.clip(cue, 0, 1) * [1, 1, 1, 255] if False else np.dstack([cue[..., :3], cue[..., 3:] * 255])))).save(f'{T}/AT147-3_cue_layer.png')
# Test numbers
ys, xs = np.nonzero(core); pc = np.c_[xs + 0.5, ys + 0.5]; ends = []
for name, d, sgn in (('west', np.array([1.0, 0]), -1), ('east', np.array([1.0, 0]), 1), ('north', np.array([0, 1.0]), -1), ('south', np.array([0, 1.0]), 1)):
    n = np.array([-d[1], d[0]]); on = np.abs((pc - X) @ n) <= CORE / 2; t = (pc[on] - X) @ d; k = np.argmax(sgn * t); q = pc[on][k]
    ends.append(dict(end=name, px=[round(float(v), 1) for v in q], from_C_px=round(float(np.linalg.norm(q - C)), 2), from_C_L=round(float(np.linalg.norm(q - C)) / PPL, 4), inside_rim_px=round(float(R - np.linalg.norm(q - C)), 2)))
cue_on = cue[..., 3] > 0; cue_rgb = np.rint(cue[..., :3]).astype(int); near = np.zeros((W, W), bool)
for dc in ([0xCD, 0x24, 0x49], [0xE6, 0x39, 0x62]): near |= np.abs(cue_rgb - np.array(dc)).max(2) <= 8
pic = np.asarray(Image.open('r6/gen/AT147-3_m3_plate1_t1.png').convert('RGB')).astype(int); nearp = np.zeros((W, W), bool)
for dc in ([0xCD, 0x24, 0x49], [0xE6, 0x39, 0x62]): nearp |= np.abs(pic - np.array(dc)).max(2) <= 8
rec = dict(ppl=PPL, floor=srcname, size=[W, W], centre=C.tolist(), rim_px=R, ground_point=P.tolist(), crossing=X.tolist(), crossing_ahead_L=0.30,
    body=dict(src='r6/refs/r5c/EN61-2/m1.png', w=body.width, h=body.height, h_L=round(body.height / PPL, 3), box=[bxp, byp, bxp + body.width, byp + body.height]),
    cue=dict(core_px=int(core.sum()), glow_px=int(glow.sum()), outside_rim_px=int((cue_on & ~rim).sum()), danger_on_cue_px=int((near & cue_on).sum()), danger_on_plate_px=int(nearp.sum()),
        core_colour='#FFF4A5', glow_colour='#F0B45A', core_px_wide=CORE, glow_px_reach=GLOW), endpoints=ends)
json.dump(rec, open(f'{T}/AT147-3_plate_record.json', 'w'), indent=1); print(json.dumps(rec, indent=1))
