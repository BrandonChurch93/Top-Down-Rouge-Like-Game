#!/usr/bin/env python3
"""AT102-3 plate (by code, horse_builder_a): B4 Twin Charge of the Siege-Breaker Ogre (stronger form) at 96.4 px per L on LA1.
Floor: the LA1 Round 3 clean (mark_paint.floor_source), fitted to 1300 x 860 (mark_paint.prepare_floor).
Body: r5/refs/cut3/EN9-1.png (the stronger form, double-headed iron maul), scaled so the larger side of its opaque box (its height)
is 1.85 L = 178 px, the box centred on the Ogre's ground point in x, its bottom 0.15 L below it (working pick, as AT102-2). The
cut-out is placed by code (mirrored for the second run, which heads west); no body pixel is drawn.
Marks (cards B1 and B4), lay6 rev 3, shape lane, palette default, at the card's numbers:
  lane 1  8 L x 1.6 L from the Ogre's ground point P0, heading 0 deg (east): P0 -> P1.
  lane 2  8 L x 1.6 L from P1 (where the first run stopped), heading 150 deg (clockwise from east, so toward the south-west):
          P1 -> P2 (working pick: the rider is taken to be south-west of P1 when the first run ends; the rider is not drawn).
  tell    the lighter sweep fill and the two chevrons at the tell fill (lay6 motion sweep, then the chevrons of motion chevrons
          composited on top by mask: lay6 draws one motion per call).
  run     the full lane (progress 1) with the live slice 1 L deep and 1.6 L wide (opaque core). The slice ends at the Ogre's
          front edge, 0.925 L (half the 1.85 L body length) ahead of its ground point: the front 1 L of the charging body
          (working pick; the card says 'the front 1 L of the lane at that moment' and does not say whether the slice sits on
          the body's front or ahead of it: UNKNOWN).
Timeline (card B4): tell 1 0-1.1 s; run 1 1.1-2.1 s (8 L at 8 L/s); tell 2 2.1-3.2 s; run 2 3.2-4.2 s.
Pictures:
  AT102-3_plate1_t1  layout: both lanes full (progress 1), the Ogre at P0.
  AT102-3_plate2_t1  t = 0.55 s, tell 1 at fill 0.5, the Ogre at P0.
  AT102-3_plate3_t1  t = 1.60 s, run 1 half done: the Ogre 4 L along lane 1, live slice at its front edge.
  AT102-3_plate4_t1  t = 2.65 s, tell 2 at fill 0.5, the Ogre at P1 (lane 1 no longer shown: working pick, the card does not
                     say how long a run lane stays; UNKNOWN).
  AT102-3_plate5_t1  t = 3.70 s, run 2 half done: the Ogre 4 L along lane 2, live slice at its front edge.
Test numbers from each mark's own mask (--mask-only), PCA axis.
usage: python3 r6/code/AT102-3_plate.py   (run in the workspace)"""
import subprocess, json, math, sys, numpy as np
from pathlib import Path
from PIL import Image
sys.path.insert(0, 'game/research/round6/tools'); from mark_paint import floor_source, prepare_floor
PPL = 96.4; T = 'r6/tmp/pc'; L, W, BODY = 8.0, 1.6, 1.85; SIZE = (1300, 860)
P0 = (260.0, 300.0); HEAD = (0.0, 150.0)
src, srcname = floor_source(Path('game'), 'LA1'); FLOOR = f'{T}/AT102-3_floor.png'; Image.fromarray(prepare_floor(src, SIZE)).save(FLOOR)
def u(a): return np.array([math.cos(math.radians(a)), math.sin(math.radians(a))])
P1 = np.array(P0) + L * PPL * u(HEAD[0]); P2 = P1 + L * PPL * u(HEAD[1]); pts = [np.array(P0), P1, P2]
def geo(c, a, ln, w=W): return ['--shape', 'lane', '--length', f'{ln}', '--width', f'{w}', '--angle', f'{a}', '--center', f'{c[0]:.0f},{c[1]:.0f}']
def lane(i): return geo((pts[i] + pts[i + 1]) / 2, HEAD[i], L)
def slice_geo(i, ground):  # live slice: 1 L deep ending at the front edge (ground + 0.925 L)
    front = ground + BODY / 2 * PPL * u(HEAD[i]); return geo(front - 0.5 * PPL * u(HEAD[i]), HEAD[i], 1.0), front
def run(a): return subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', *a], check=True, capture_output=True)
def lay(srcf, out, g, p, *x): run([srcf, *g, '--scale', str(PPL), '--progress', f'{p}', '--palette', 'default', *x, '--out', out])
def mask(g, name):
    f = f'{T}/AT102-3_{name}_mask.png'; run([FLOOR, *g, '--scale', str(PPL), '--mask-only', '--out', f]); return np.asarray(Image.open(f).convert('L')) > 127
def tell(srcf, out, i, p):
    a, b, c = f'{T}/AT102-3_tw_s.png', f'{T}/AT102-3_tw_c.png', f'{T}/AT102-3_tw_n.png'
    lay(srcf, a, lane(i), p, '--motion', 'sweep'); lay(srcf, b, lane(i), p, '--motion', 'chevrons'); lay(srcf, c, lane(i), p, '--motion', 'none')
    A, B, C = (np.asarray(Image.open(f).convert('RGB')) for f in (a, b, c)); chev = np.abs(B.astype(int) - C.astype(int)).sum(2) > 0
    o = A.copy(); o[chev] = B[chev]; Image.fromarray(o).save(out); return int(chev.sum())
def pca(m, a, along=False):
    # along=False: the long axis by PCA; along=True: the axis whose direction is nearest the set heading (for the slice, which is
    # wider across than deep along)
    ys, xs = np.nonzero(m); c = np.c_[xs + 0.5 - (xs + 0.5).mean(), ys + 0.5 - (ys + 0.5).mean()]; w_, v = np.linalg.eigh(np.cov(c.T))
    d = v[:, 1] if np.ptp(c @ v[:, 1]) >= np.ptp(c @ v[:, 0]) else v[:, 0]
    if along: d = v[:, 0] if abs(v[:, 0] @ u(a)) > abs(v[:, 1] @ u(a)) else v[:, 1]
    if d @ u(a) < 0: d = -d
    n = np.array([-d[1], d[0]]); t = c @ d; acr = c @ n; cen = np.array([(xs + 0.5).mean(), (ys + 0.5).mean()])
    mid = np.abs(acr) < 3; ln = t[mid].max() - t[mid].min() + 1; wid = acr[np.abs(t) < 3].max() - acr[np.abs(t) < 3].min() + 1
    return dict(heading_measured=round(math.degrees(math.atan2(d[1], d[0])), 2), length_px=round(float(ln), 1), length_L=round(float(ln) / PPL, 4),
        width_px=round(float(wid), 1), width_L=round(float(wid) / PPL, 4), start=[round(float(v), 1) for v in cen + d * (t[mid].min() - 0.5)],
        end=[round(float(v), 1) for v in cen + d * (t[mid].max() + 0.5)], px=int(m.sum()))
body0 = Image.open('r5/refs/cut3/EN9-1.png').convert('RGBA'); al = np.asarray(body0)[..., 3] > 128; ys, xs = np.nonzero(al)
body0 = body0.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); bh = round(BODY * PPL); body0 = body0.resize((round(body0.width * bh / body0.height), bh), Image.LANCZOS)
def paste(f, out, p, mirror):
    b = body0.transpose(Image.FLIP_LEFT_RIGHT) if mirror else body0
    im = Image.open(f).convert('RGBA'); x, y = round(p[0] - b.width / 2), round(p[1] + 0.15 * PPL - b.height); im.alpha_composite(b, (x, y)); im.convert('RGB').save(out)
    return dict(box=[x, y, x + b.width, y + b.height], mirrored=mirror, alpha=f'{T}/{Path(out).stem}_alpha.png', _a=(b, x, y))
def save_alpha(info):
    b, x, y = info.pop('_a'); a = np.zeros(SIZE[::-1], np.uint8); ba = np.asarray(b)[..., 3]
    x0, y0 = max(x, 0), max(y, 0); x1, y1 = min(x + b.width, SIZE[0]), min(y + b.height, SIZE[1]); a[y0:y1, x0:x1] = ba[y0 - y:y1 - y, x0 - x:x1 - x]
    Image.fromarray(a).save(info['alpha']); return info
rec = dict(ppl=PPL, floor=srcname, size=SIZE, points=[[round(float(v), 1) for v in p] for p in pts], headings=HEAD,
    body=dict(src='r5/refs/cut3/EN9-1.png', w=body0.width, h=body0.height, h_L=round(bh / PPL, 3)), lanes=[], slices=[], pictures={})
for i in range(2):
    r = pca(mask(lane(i), f'lane{i + 1}'), HEAD[i]); r.update(n=i + 1, heading_set=HEAD[i], length_err_pct=round(100 * (r['length_L'] - L) / L, 2), width_err_pct=round(100 * (r['width_L'] - W) / W, 2),
        start_off_set_px=round(float(np.linalg.norm(np.array(r['start']) - pts[i])), 2)); rec['lanes'].append(r)
G = [pts[0] + 4 * PPL * u(HEAD[0]), pts[1] + 4 * PPL * u(HEAD[1])]  # the Ogre's ground point half way through each run (0.5 s at 8 L/s)
for i in range(2):
    g, front = slice_geo(i, G[i]); r = pca(mask(g, f'slice{i + 1}'), HEAD[i], along=True)
    r.update(run=i + 1, ground=[round(float(v), 1) for v in G[i]], front_edge=[round(float(v), 1) for v in front], depth_err_pct=round(100 * (r['length_L'] - 1.0), 2),
        front_side_off_front_edge_px=round(float(np.linalg.norm(np.array(r['end']) - front)), 2)); rec['slices'].append(r)
# pictures
o = f'{T}/AT102-3_p1a.png'; lay(FLOOR, o, lane(0), 1.0); o2 = f'{T}/AT102-3_p1.png'; lay(o, o2, lane(1), 1.0)
rec['pictures']['AT102-3_plate1_t1'] = save_alpha(dict(state='layout, both lanes full', t=None, ground=rec['points'][0], **paste(o2, 'r6/gen/AT102-3_plate1_t1.png', pts[0], False)))
o = f'{T}/AT102-3_p2.png'; n = tell(FLOOR, o, 0, 0.5)
rec['pictures']['AT102-3_plate2_t1'] = save_alpha(dict(state='tell 1, fill 0.5', t=0.55, chevron_px=n, ground=rec['points'][0], **paste(o, 'r6/gen/AT102-3_plate2_t1.png', pts[0], False)))
o = f'{T}/AT102-3_p3a.png'; lay(FLOOR, o, lane(0), 1.0, '--motion', 'none'); o2 = f'{T}/AT102-3_p3.png'; lay(o, o2, slice_geo(0, G[0])[0], 1.0, '--opaque-core', '--motion', 'none')
rec['pictures']['AT102-3_plate3_t1'] = save_alpha(dict(state='run 1, half way', t=1.60, ground=rec['slices'][0]['ground'], **paste(o2, 'r6/gen/AT102-3_plate3_t1.png', G[0], False)))
o = f'{T}/AT102-3_p4.png'; n = tell(FLOOR, o, 1, 0.5)
rec['pictures']['AT102-3_plate4_t1'] = save_alpha(dict(state='tell 2, fill 0.5', t=2.65, chevron_px=n, ground=rec['points'][1], **paste(o, 'r6/gen/AT102-3_plate4_t1.png', pts[1], True)))
o = f'{T}/AT102-3_p5a.png'; lay(FLOOR, o, lane(1), 1.0, '--motion', 'none'); o2 = f'{T}/AT102-3_p5.png'; lay(o, o2, slice_geo(1, G[1])[0], 1.0, '--opaque-core', '--motion', 'none')
rec['pictures']['AT102-3_plate5_t1'] = save_alpha(dict(state='run 2, half way', t=3.70, ground=rec['slices'][1]['ground'], **paste(o2, 'r6/gen/AT102-3_plate5_t1.png', G[1], True)))
json.dump(rec, open(f'{T}/AT102-3_plate_record.json', 'w'), indent=1); print(json.dumps({k: v for k, v in rec.items() if k != 'pictures'}, indent=1))
