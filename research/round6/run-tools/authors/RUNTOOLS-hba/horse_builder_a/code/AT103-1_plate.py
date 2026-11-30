#!/usr/bin/env python3
"""AT103-1 plate (by code, horse_builder_a): M2 Tracking Burst of the Brigand Quarrelmaster at 96.4 px per L on LA1.
Floor: the LA1 Round 3 clean (mark_paint.floor_source), fitted to 1400 x 1400 (mark_paint.prepare_floor), arena centre C (700, 700),
ring wall at 6 L (as the AT102-2 plate; the wall is not drawn).
Body: r5/refs/cut3/EN4-2.png (the hooded crossbowman, bow to the right), scaled so the larger side of its opaque box (its height) is
1.85 L, the box centred on the ground point C in x, its bottom 0.15 L below it (working pick, as AT102-2). Placed by code; no body
pixel is drawn.
Marks (card M2), lay6 rev 3, palette default:
  three Bolt lines (shape bolt, width 0.25 L), shown at t = 0, 0.5, 1.0 s, each aimed where the rider was when it appeared:
  headings -25, 0, +25 deg (clockwise from east; working pick: a rider riding one way round, as the card asks; not drawn).
  Each line starts at the bow's mouth where the bow was when the line appeared: C + r along the line's heading, r = the horizontal
  distance from the body box's centre to the mouth (the rightmost opaque pixel of the cut-out) = MOUTH_L (MEASURED from the
  cut-out); so each line keeps its own origin as the bow turns. Each line runs to the ring wall (6 L from C).
  fill: the line's tick runs from the bow outward over 0.9 s (progress = (t - shown) / 0.9, f = progress).
  in flight: fired 0.9 s after it appears; the bolt runs the line in 0.25 s (shape released-shot, width 0.25 L, tail 0.26) and
  the line is not shown in flight (working pick: FX8-5 before release, FX6-1 in flight).
Pictures: plate1 layout (three lines full, no tick); plate2..plate5 at t = 0.45, 0.95, 1.45, 1.95 s.
Exact mask: lay6 rev 3 strokes a bolt with PIL (line width round(W x ppl) plus end disks drawn with inclusive bounds), which MEASURED
gives 26 px across at heading 0 for 0.25 L = 24.1 px (+7.9%). So each line's mask is made here exactly (every pixel whose centre
(x + 0.5, y + 0.5) lies within W / 2 across the segment and between its ends: flat ends, so the sides are parallel along the whole
length from the mouth to the wall; lay6's bolt has round ends, a working pick of the author's to differ) and laid with lay6 --mask, the card's numbers unchanged; the tick (the
fill head) and the in-flight bolt's head tick are lay6's own, taken from a shape bolt / released-shot render by difference against
motion none and composited inside the line.
Test numbers: width of each line's own mask (--mask-only) across its axis, sampled every 1 px along the whole length at 0.05 px.
usage: python3 r6/code/AT103-1_plate.py   (run in the workspace)"""
import subprocess, json, math, sys, numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage
sys.path.insert(0, 'game/research/round6/tools'); from mark_paint import floor_source, prepare_floor
PPL = 96.4; C = np.array([700.0, 700.0]); T = 'r6/tmp/pc'; W = 0.25; WALL = 6.0; SIZE = (1400, 1400)
HEAD = (-25.0, 0.0, 25.0); SHOW = (0.0, 0.5, 1.0); TELL = 0.9; FLY = 0.25; TIMES = (0.45, 0.95, 1.45, 1.95)
src, srcname = floor_source(Path('game'), 'LA1'); FLOOR = f'{T}/AT103-1_floor.png'; Image.fromarray(prepare_floor(src, SIZE)).save(FLOOR)
body = Image.open('r5/refs/cut3/EN4-2.png').convert('RGBA'); al = np.asarray(body)[..., 3] > 128; ys, xs = np.nonzero(al)
body = body.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); bh = round(1.85 * PPL); body = body.resize((round(body.width * bh / body.height), bh), Image.LANCZOS)
MOUTH_L = round(body.width / 2 / PPL, 3)
def u(a): return np.array([math.cos(math.radians(a)), math.sin(math.radians(a))])
LEN = WALL - MOUTH_L  # from the mouth to the wall along a radius of C
def geo(i, shape='bolt'):
    o = C + MOUTH_L * PPL * u(HEAD[i]); c = np.round(o + LEN / 2 * PPL * u(HEAD[i]))  # lay6 takes a whole-pixel centre
    o = c - LEN / 2 * PPL * u(HEAD[i])  # the origin as laid (within 0.5 px of the mouth)
    return ['--shape', shape, '--length', f'{LEN}', '--width', f'{W}', '--angle', f'{HEAD[i]}', '--center', f'{c[0]:.0f},{c[1]:.0f}', '--f-start', '0', '--f-span', '1'], o
YY, XX = np.mgrid[0:SIZE[1], 0:SIZE[0]]
def seg_mask(o, e):
    # flat ends: pixel centres within W / 2 across the axis and between o and e along it (parallel sides along the whole length)
    d = e - o; ln = float(np.hypot(*d)); dh = d / ln; px, py = XX + 0.5 - o[0], YY + 0.5 - o[1]; t = px * dh[0] + py * dh[1]
    return (np.abs(-px * dh[1] + py * dh[0]) <= W / 2 * PPL) & (t >= 0) & (t <= ln)
def mask_file(i, a=0.0, b=1.0, tag='line'):
    _, o = geo(i); d = u(HEAD[i]) * LEN * PPL; m = seg_mask(o + a * d, o + b * d); f = f'{T}/AT103-1_{tag}{i + 1}_{a:.3f}_{b:.3f}_mask.png'
    Image.fromarray(np.uint8(m) * 255).save(f); return f, m
def lay_exact(srcf, out, i, p, shape='bolt'):
    g, o = geo(i, shape)
    a, b = (max(0.0, p - 0.26), p) if shape == 'released-shot' else (0.0, 1.0)
    mf, _ = mask_file(i, a, b, 'shot' if shape == 'released-shot' else 'line'); base = f'{T}/AT103-1_tmp_base.png'
    lay(srcf, base, ['--mask', mf, '--center', g[g.index('--center') + 1]], p)
    t1, t0 = f'{T}/AT103-1_tmp_t1.png', f'{T}/AT103-1_tmp_t0.png'; x = ['--shot-tail', '0.26'] if shape == 'released-shot' else []
    lay(srcf, t1, g, p, *x); lay(srcf, t0, g, p, '--motion', 'none', *x)
    A, B1, B0 = (np.asarray(Image.open(f).convert('RGB')) for f in (base, t1, t0)); tick = (np.abs(B1.astype(int) - B0.astype(int)).sum(2) > 0)
    o_ = A.copy(); o_[tick] = B1[tick]; Image.fromarray(o_).save(out); return int(tick.sum())
def run(a): return subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', *a], check=True, capture_output=True)
def lay(srcf, out, g, p, *x): run([srcf, *g, '--scale', str(PPL), '--progress', f'{p:.4f}', '--palette', 'default', *x, '--out', out])
def width_profile(m, i, o):
    d = u(HEAD[i]); n = np.array([-d[1], d[0]]); mf = m.astype(float); st = np.arange(0.5, LEN * PPL - 0.5, 1.0); off = np.arange(-30, 30.0001, 0.05); w = []
    for s in st:
        p = o[None, :] + s * d[None, :] + off[:, None] * n[None, :]  # pixel-centre coordinates (x + 0.5): sample at p - 0.5
        v = ndimage.map_coordinates(mf, [p[:, 1] - 0.5, p[:, 0] - 0.5], order=0, mode='constant'); w.append(v.sum() * 0.05)
    w = np.array(w); return dict(stations=len(w), min_px=round(float(w.min()), 2), max_px=round(float(w.max()), 2), median_px=round(float(np.median(w)), 2),
        min_L=round(float(w.min()) / PPL, 4), max_L=round(float(w.max()) / PPL, 4), err_pct=[round(100 * (float(w.min()) / PPL - W) / W, 2), round(100 * (float(w.max()) / PPL - W) / W, 2)])
def width_area(m, i, o, win=W * PPL):
    # width as mask area per length: the pixels whose centres lie in a slab win px long across the line, divided by win; the slab
    # stepped every 1 px from the mouth to the wall (a raster diagonal's stair-steps average out over a slab as long as the width)
    d = u(HEAD[i]); ys, xs = np.nonzero(m); t = np.sort((xs + 0.5 - o[0]) * d[0] + (ys + 0.5 - o[1]) * d[1]); st = np.arange(0, LEN * PPL - win + 1e-6, 1.0)
    w = (np.searchsorted(t, st + win, 'left') - np.searchsorted(t, st, 'left')) / win
    return dict(slab_px=round(win, 2), slabs=len(w), min_L=round(float(w.min()) / PPL, 4), max_L=round(float(w.max()) / PPL, 4), err_pct=[round(100 * (float(w.min()) / PPL - W) / W, 2), round(100 * (float(w.max()) / PPL - W) / W, 2)])
def extent(m, i, o):
    ys, xs = np.nonzero(m); t = (xs + 0.5 - o[0]) * u(HEAD[i])[0] + (ys + 0.5 - o[1]) * u(HEAD[i])[1]
    return round(float(t.min()) / PPL, 3), round(float(t.max()) / PPL, 3)
def paste(f, out):
    im = Image.open(f).convert('RGBA'); x, y = round(C[0] - body.width / 2), round(C[1] + 0.15 * PPL - body.height); im.alpha_composite(body, (x, y)); im.convert('RGB').save(out)
    a = np.zeros(SIZE[::-1], np.uint8); a[y:y + body.height, x:x + body.width] = np.asarray(body)[..., 3]; af = f'{T}/{Path(out).stem}_alpha.png'; Image.fromarray(a).save(af)
    return dict(box=[x, y, x + body.width, y + body.height], alpha=af)
rec = dict(ppl=PPL, floor=srcname, size=SIZE, centre=C.tolist(), wall_L=WALL, mouth_L=MOUTH_L, line_len_L=round(LEN, 3), headings=HEAD,
    body=dict(src='r5/refs/cut3/EN4-2.png', w=body.width, h=body.height, h_L=round(bh / PPL, 3)), lines=[], pictures={})
for i in range(3):
    g, o = geo(i); f, _ = mask_file(i); f2 = f'{T}/AT103-1_line{i + 1}_mask.png'; run([FLOOR, '--mask', f, '--scale', str(PPL), '--mask-only', '--out', f2]); m = np.asarray(Image.open(f2).convert('L')) > 127
    a, b = extent(m, i, o); r = dict(n=i + 1, heading=HEAD[i], shown_s=SHOW[i], fired_s=SHOW[i] + TELL, origin=[round(float(v), 1) for v in o], along_L=[a, b], end_from_C_L=round(float(np.linalg.norm(o + b * PPL * u(HEAD[i]) - C)) / PPL, 3), px=int(m.sum()))
    r['width_normal_sample'] = width_profile(m, i, o); r['width_area'] = width_area(m, i, o); rec['lines'].append(r)
cur = FLOOR
for i in range(3): nxt = f'{T}/AT103-1_p1_{i}.png'; g, _ = geo(i); lay(cur, nxt, ['--mask', mask_file(i)[0], '--center', g[g.index('--center') + 1]], 1.0); cur = nxt
rec['pictures']['AT103-1_plate1_t1'] = dict(state='layout: three lines full', **paste(cur, 'r6/gen/AT103-1_plate1_t1.png'))
for k, tt in enumerate(TIMES, 2):
    cur = FLOOR; shown = []
    for i in range(3):
        dt = tt - SHOW[i]
        if dt < 0 or dt >= TELL + FLY: continue
        nxt = f'{T}/AT103-1_p{k}_{i}.png'
        if dt < TELL: p = dt / TELL; n = lay_exact(cur, nxt, i, p); shown.append(dict(line=i + 1, state='fill', progress=round(p, 3), tick_px=n))
        else: p = (dt - TELL) / FLY; n = lay_exact(cur, nxt, i, p, 'released-shot'); shown.append(dict(line=i + 1, state='in flight', progress=round(p, 3), tick_px=n))
        cur = nxt
    name = f'AT103-1_plate{k}_t1'; rec['pictures'][name] = dict(state=f't = {tt} s', t=tt, lines=shown, **paste(cur, f'r6/gen/{name}.png'))
json.dump(rec, open(f'{T}/AT103-1_plate_record.json', 'w'), indent=1); print(json.dumps(rec, indent=1))
