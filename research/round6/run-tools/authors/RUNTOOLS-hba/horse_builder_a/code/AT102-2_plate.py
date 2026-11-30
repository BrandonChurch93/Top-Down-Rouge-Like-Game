#!/usr/bin/env python3
"""AT102-2 plate (by code, horse_builder_a): B3 Quake Stomp of the Siege-Breaker Ogre at 96.4 px per L on the LA1 floor.
Floor: the LA1 Round 3 clean (mark_paint.floor_source), fitted to a 1400 x 1400 square (mark_paint.prepare_floor), Ogre at (700, 700).
Body: r5/refs/cut3/EN4-1.png, scaled so the larger side of its opaque box (its height) is 1.85 L = 178 px, the box centred on the
Ogre's ground point in x, its bottom 0.15 L below it (working pick). The cut-out is placed by code; no body pixel is drawn.
Mark (card B3 Tell and Strike), lay6 rev 3, palette default, at the card's numbers:
  path   shape shockwave, inner radius 1 L, outer 6 L (the ring wall), gap 70 deg; way A ticks run outward (motion ticks);
  live   the 0.6 L band (opaque core): at the strike's start 1.0-1.6 L, and halfway (t = 0.5 s of the 1.0 s strike) 3.2-3.8 L
         (working pick: the band's inner edge runs 1 -> 5.4 L at constant speed, so its outer edge meets 6 L at 1.0 s).
Gap heading 0 deg (east): the rider is taken to be due south of the Ogre and the gap sits 90 degrees round (working pick; the card's
odd/even loop side is not drawn; the rider is not drawn).
Pictures: AT102-2_plate1_t1..plate3_t1 the tell at t = 0.25, 0.50, 0.75 s (progress = t / 1.0 s); plate4_t1 the strike at 0 s
(live band at 1 L), plate5_t1 the strike at 0.5 s (live band halfway). In the strike pictures the full path stays shown at progress 1
behind the live band (working pick).
Test numbers from the masks (--mask-only): radii from the mask's radial extent off the gap, the gap from the largest empty angular run.
usage: python3 r6/code/AT102-2_plate.py   (run in the workspace)"""
import subprocess, json, math, sys, numpy as np
from pathlib import Path
from PIL import Image
sys.path.insert(0, 'game/research/round6/tools'); from mark_paint import floor_source, prepare_floor
PPL = 96.4; C = (700, 700); T = 'r6/tmp/pc'; GAP_H = 0
src, srcname = floor_source(Path('game'), 'LA1'); FLOOR = f'{T}/AT102-2_floor.png'; Image.fromarray(prepare_floor(src, (1400, 1400))).save(FLOOR)
PATH = ['--shape', 'shockwave', '--inner-radius', '1', '--radius', '6', '--gap-deg', '70', '--gap-heading', str(GAP_H), '--center', f'{C[0]},{C[1]}']
def band(r0): return ['--shape', 'shockwave', '--inner-radius', f'{r0}', '--radius', f'{r0 + 0.6:.2f}', '--gap-deg', '70', '--gap-heading', str(GAP_H), '--center', f'{C[0]},{C[1]}']
def lay(srcf, out, g, p, *x): subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', srcf, *g, '--scale', str(PPL), '--progress', f'{p}', '--palette', 'default', *x, '--out', out], check=True, capture_output=True)
def mask(g, name):
    f = f'{T}/AT102-2_{name}_mask.png'; subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', FLOOR, *g, '--scale', str(PPL), '--mask-only', '--out', f], check=True, capture_output=True)
    return np.asarray(Image.open(f).convert('L')) > 127
def measure(m):
    # pixel centres (x + 0.5, y + 0.5) against the centre C; per 1-degree sector off the gap, the nearest and farthest pixel centre;
    # radii = the medians of those (robust to the stair-step of the raster); gap = the largest empty angular run (0.1 deg bins)
    ys, xs = np.nonzero(m); dx, dy = xs + 0.5 - C[0], ys + 0.5 - C[1]; r = np.hypot(dx, dy); a = (np.degrees(np.arctan2(dy, dx)) + 360) % 360
    off = np.abs(((a - GAP_H + 180) % 360) - 180) > 60; ins, outs = [], []
    for d in range(360):
        s_ = off & (a >= d) & (a < d + 1)
        if s_.any(): ins.append(r[s_].min()); outs.append(r[s_].max())
    hist = np.zeros(3600, bool); hist[(a * 10).astype(int) % 3600] = True; run = best = 0
    for v_ in np.r_[hist, hist]:
        run = 0 if v_ else run + 1; best = max(best, run)
    ri, ro = float(np.median(ins)), float(np.median(outs))
    return dict(inner_px=round(ri, 2), outer_px=round(ro, 2), inner_L=round(ri / PPL, 4), outer_L=round(ro / PPL, 4), band_L=round((ro - ri) / PPL, 4), gap_deg=round(min(best, 3600) / 10, 1), px=int(m.sum()), method='median per-degree min/max of pixel centres')
body = Image.open('r5/refs/cut3/EN4-1.png').convert('RGBA'); al = np.asarray(body)[..., 3] > 128; ys, xs = np.nonzero(al)
body = body.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); bh = round(1.85 * PPL); body = body.resize((round(body.width * bh / body.height), bh), Image.LANCZOS)
def paste(f, out):
    im = Image.open(f).convert('RGBA'); x, y = round(C[0] - body.width / 2), round(C[1] + 0.15 * PPL - body.height); im.alpha_composite(body, (x, y)); im.convert('RGB').save(out); return [x, y, x + body.width, y + body.height]
rec = dict(ppl=PPL, floor=srcname, centre=C, gap_heading=GAP_H, body=dict(src='r5/refs/cut3/EN4-1.png', w=body.width, h=body.height, h_L=round(bh / PPL, 3)), pictures={})
rec['path'] = measure(mask(PATH, 'path')); rec['live_start'] = measure(mask(band(1.0), 'live0')); rec['live_half'] = measure(mask(band(3.2), 'live5'))
for k, t in enumerate((0.25, 0.50, 0.75), 1):
    o = f'{T}/AT102-2_p{k}.png'; lay(FLOOR, o, PATH, t, '--motion', 'ticks'); name = f'AT102-2_plate{k}_t1'
    rec['pictures'][name] = dict(state='tell', t=t, progress=t, body_box=paste(o, f'r6/gen/{name}.png'))
for k, (t, r0) in enumerate(((0.0, 1.0), (0.5, 3.2)), 4):
    o = f'{T}/AT102-2_p{k}a.png'; lay(FLOOR, o, PATH, 1.0, '--motion', 'ticks'); o2 = f'{T}/AT102-2_p{k}.png'; lay(o, o2, band(r0), 1.0, '--opaque-core', '--motion', 'none')
    name = f'AT102-2_plate{k}_t1'; rec['pictures'][name] = dict(state='strike', t=t, live_band_L=[r0, round(r0 + 0.6, 2)], body_box=paste(o2, f'r6/gen/{name}.png'))
json.dump(rec, open(f'{T}/AT102-2_plate_record.json', 'w'), indent=1); print(json.dumps(rec, indent=1))
