#!/usr/bin/env python3
"""AT115-1 plate (by code, horse_builder_a): Single Bolt of the Will-o'-Wisp at the copy's place (Fae Glamour), 96.4 px per L on LA7.
Floor: the LA7 Round 4 clean (mark_paint.floor_source), fitted to 900 x 560 (mark_paint.prepare_floor).
Body: r6/refs/r5c/EN30-4/m1.png (the cut-out of the Round 5 EN30-4 clean), scaled so the larger side of its opaque box (its height)
is 0.70 L = 67 px; placed so the lantern's glow centre (MEASURED on the cut-out: the mean of its gold pixels) sits on the line's
origin O. Placed by code; no body pixel is drawn.
Mark (card Single Bolt, Tell): one straight Bolt line from the lantern, 0.22 L wide (the moving disk's diameter), 5.00 L long (the
projectile's travel), heading 15 deg (clockwise from east; working pick, near the painted line's general direction in m3), with the
moving tip half way (progress 0.5, working pick). The line's mask is made exactly by code (pixel centres within 0.11 L across the
segment and between its ends: flat ends, parallel sides) and laid with lay6 rev 3 --mask, palette default, because lay6's bolt stroke
MEASURED wider than its width (AT103-1); the tip tick is lay6's own (shape bolt, by difference against motion none).
Picture: AT115-1_plate1_t1.
Test: the line's middle (the mean of the across-offsets of the mask's pixel centres in each 1 px slab along the axis) against the
straight segment between its two ends (the ends measured on the mask), along its whole length.
usage: python3 r6/code/AT115-1_plate.py   (run in the workspace)"""
import subprocess, json, math, sys, numpy as np
from pathlib import Path
from PIL import Image
sys.path.insert(0, 'game/research/round6/tools'); from mark_paint import floor_source, prepare_floor
PPL = 96.4; T = 'r6/tmp/pc'; SIZE = (900, 560); O = np.array([190.0, 170.0]); HEAD = 15.0; W = 0.22; LEN = 5.00; BODY = 0.70
src, srcname = floor_source(Path('game'), 'LA7'); FLOOR = f'{T}/AT115-1_floor.png'; Image.fromarray(prepare_floor(src, SIZE)).save(FLOOR)
d = np.array([math.cos(math.radians(HEAD)), math.sin(math.radians(HEAD))]); n_ = np.array([-d[1], d[0]])
c = np.round(O + LEN / 2 * PPL * d); O = c - LEN / 2 * PPL * d; E = O + LEN * PPL * d  # lay6 takes a whole-pixel centre
YY, XX = np.mgrid[0:SIZE[1], 0:SIZE[0]]; px, py = XX + 0.5 - O[0], YY + 0.5 - O[1]; t = px * d[0] + py * d[1]; s = px * n_[0] + py * n_[1]
m = (np.abs(s) <= W / 2 * PPL) & (t >= 0) & (t <= LEN * PPL); mf = f'{T}/AT115-1_line_mask.png'; Image.fromarray(np.uint8(m) * 255).save(mf)
def run(a): return subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', *a], check=True, capture_output=True, text=True)
G = ['--shape', 'bolt', '--length', f'{LEN}', '--width', f'{W}', '--angle', f'{HEAD}', '--center', f'{c[0]:.0f},{c[1]:.0f}', '--f-start', '0', '--f-span', '1']
base, t1, t0 = f'{T}/AT115-1_base.png', f'{T}/AT115-1_t1.png', f'{T}/AT115-1_t0.png'; P = '0.5'
run([FLOOR, '--mask', mf, '--center', f'{c[0]:.0f},{c[1]:.0f}', '--scale', str(PPL), '--progress', P, '--palette', 'default', '--out', base])
run([FLOOR, *G, '--scale', str(PPL), '--progress', P, '--palette', 'default', '--out', t1]); run([FLOOR, *G, '--scale', str(PPL), '--progress', P, '--palette', 'default', '--motion', 'none', '--out', t0])
A, B1, B0 = (np.asarray(Image.open(f).convert('RGB')) for f in (base, t1, t0)); tick = np.abs(B1.astype(int) - B0.astype(int)).sum(2) > 0; out = A.copy(); out[tick] = B1[tick]
# Test numbers on the laid mask (lay6 --mask-only reads it back unchanged)
mf2 = f'{T}/AT115-1_line_mask_laid.png'; run([FLOOR, '--mask', mf, '--scale', str(PPL), '--mask-only', '--out', mf2]); M = np.asarray(Image.open(mf2).convert('L')) > 127
ys, xs = np.nonzero(M); tt = (xs + 0.5 - O[0]) * d[0] + (ys + 0.5 - O[1]) * d[1]; ss = (xs + 0.5 - O[0]) * n_[0] + (ys + 0.5 - O[1]) * n_[1]
bins = np.floor(tt).astype(int); k = np.unique(bins); mid = np.array([ss[bins == b].mean() for b in k]); wid = np.array([np.ptp(ss[bins == b]) + 1 for b in k])
# the ends: the middle of the first and last slab; the straight segment between them; offset of every slab's middle from it
p0 = np.array([k[0] + 0.5, mid[0]]); p1 = np.array([k[-1] + 0.5, mid[-1]]); line_at = p0[1] + (k + 0.5 - p0[0]) * (p1[1] - p0[1]) / (p1[0] - p0[0]); dev = mid - line_at
body = Image.open('r6/refs/r5c/EN30-4/m1.png').convert('RGBA'); al = np.asarray(body)[..., 3] > 128; by, bx = np.nonzero(al); x0, y0 = bx.min(), by.min()
rgbb = np.asarray(body.convert('RGB')).astype(int); g = (rgbb[..., 0] > 180) & (rgbb[..., 1] > 140) & (rgbb[..., 2] < 120) & al; gy, gx = np.nonzero(g); glow = (gx.mean() + 0.5 - x0, gy.mean() + 0.5 - y0)
body = body.crop((x0, y0, bx.max() + 1, by.max() + 1)); sc = round(BODY * PPL) / body.height; body = body.resize((round(body.width * sc), round(BODY * PPL)), Image.LANCZOS)
gxp, gyp = glow[0] * sc, glow[1] * sc; bxp, byp = round(O[0] - gxp), round(O[1] - gyp)
im = Image.fromarray(out).convert('RGBA'); im.alpha_composite(body, (bxp, byp)); im.convert('RGB').save('r6/gen/AT115-1_plate1_t1.png')
a = np.zeros(SIZE[::-1], np.uint8); a[byp:byp + body.height, bxp:bxp + body.width] = np.asarray(body)[..., 3]; Image.fromarray(a).save(f'{T}/AT115-1_plate1_t1_alpha.png')
rec = dict(ppl=PPL, floor=srcname, size=SIZE, heading=HEAD, origin=O.round(2).tolist(), end=E.round(2).tolist(), width_L=W, length_L=LEN,
    body=dict(src='r6/refs/r5c/EN30-4/m1.png', w=body.width, h=body.height, h_L=round(body.height / PPL, 3), box=[bxp, byp, bxp + body.width, byp + body.height], lantern_glow_on_plate=[round(bxp + gxp, 1), round(byp + gyp, 1)]),
    line=dict(mask_px=int(M.sum()), slabs=len(k), along_px=[int(k[0]), int(k[-1]) + 1], along_L=round((k[-1] + 1 - k[0]) / PPL, 4), middle_dev_px=dict(max_abs=round(float(np.abs(dev).max()), 3), mean=round(float(dev.mean()), 3)),
        width_px=dict(min=round(float(wid.min()), 2), max=round(float(wid.max()), 2), median=round(float(np.median(wid)), 2)), tick_px=int(tick.sum())))
json.dump(rec, open(f'{T}/AT115-1_plate_record.json', 'w'), indent=1); print(json.dumps(rec, indent=1))
