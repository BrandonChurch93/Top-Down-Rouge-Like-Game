#!/usr/bin/env python3
"""AT100-4 plate (by code, horse_builder_a): G2 Pounce Chain of the Giant Gargoyle Hound at 96.4 px per L on the LA1 floor.
Floor: r3/refs/LA1_pick.jpg (1672 x 941). Body: r5/refs/cut3/EN3-4.png (the lunge pose, facing right), scaled so its opaque
width (alpha > 128) is the card body length 1.85 L = 178 px (ENEMIES-bosses.md section 2: Boss and Giant body length 1.85 L).
Lanes (card G2 Tell): three Charge lanes 2.25 L long and 1.30 L wide, lay6 rev 3 shape lane, palette default. Lane 1 starts at the
hound's ground centre P0 and aims at the rider; lane 2 starts at lane 1's end, lane 3 at lane 2's end. Headings -15, +25, -20 deg
(working pick: a rider who turns after each lunge, as the card's 'What the rider does' asks; the rider is not drawn).
Landings: the body's ground centre sits at the lane ends (P1, P2, P3). The cut-out is placed by code (no body pixel is drawn), its box
centred on the ground point in x with its bottom 0.20 L below it (working pick: the belly over the lane centre line).
Pictures:
  AT100-4_plate1_t1      layout: all three lanes full (progress 1), the hound at P0.
  AT100-4_plate<k+1>_t1 (k = 1..6) the card timeline: t = 0, 0.45, 0.90, 1.35, 1.80, 2.10 s.
    progress of lane i = clamp((t - show_i) / 0.9), show = 0, 0.45, 0.90; a lane is laid from its show time until its lunge ends
    (lunges 0.9-1.2, 1.35-1.65, 1.8-2.1 s) and not after (working pick: the card does not say how long a run lane stays; UNKNOWN).
    The hound stands at P0 until 0.9 s, at P1 at 1.35 s (landed 1.2, crouch to 1.35), at P2 at 1.80 s, at P3 at 2.10 s.
Test numbers from each lane's own mask (--mask-only), PCA axis, on the layout picture's geometry.
usage: python3 r6/code/AT100-4_plate.py   (run in the workspace)"""
import subprocess, json, math, numpy as np
from PIL import Image
PPL = 96.4; FLOOR = 'r3/refs/LA1_pick.jpg'; T = 'r6/tmp/pc'; L, W = 2.25, 1.30
P0 = (530.0, 500.0); HEAD = (-15, 25, -20); SHOW = (0.0, 0.45, 0.90); RUN_END = (1.2, 1.65, 2.1)
TIMES = (0.0, 0.45, 0.90, 1.35, 1.80, 2.10)
pts = [P0]
for a in HEAD: x, y = pts[-1]; pts.append((x + L * PPL * math.cos(math.radians(a)), y + L * PPL * math.sin(math.radians(a))))
def geo(i):
    (x0, y0), (x1, y1) = pts[i], pts[i + 1]
    return ['--shape', 'lane', '--length', str(L), '--width', str(W), '--angle', str(HEAD[i]), '--center', f'{round((x0 + x1) / 2)},{round((y0 + y1) / 2)}']
def lay(src, out, g, p): subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', src, *g, '--scale', str(PPL), '--progress', f'{p:.3f}', '--palette', 'default', '--out', out], check=True, capture_output=True)
body = Image.open('r5/refs/cut3/EN3-4.png').convert('RGBA'); a = np.asarray(body)[..., 3] > 128; ys, xs = np.nonzero(a)
body = body.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); bw = round(1.85 * PPL); body = body.resize((bw, round(body.height * bw / body.width)), Image.LANCZOS)
def paste(img, p):
    im = Image.open(img).convert('RGBA'); x, y = round(p[0] - body.width / 2), round(p[1] + 0.20 * PPL - body.height)
    im.alpha_composite(body, (x, y)); return im.convert('RGB'), [x, y, x + body.width, y + body.height]
rec = dict(ppl=PPL, floor=FLOOR, points=[[round(v, 1) for v in p] for p in pts], headings=HEAD, body=dict(src='r5/refs/cut3/EN3-4.png', w=body.width, h=body.height, w_L=round(body.width / PPL, 3)), lanes=[], pictures={})
# layout
cur = FLOOR
for i in range(3): nxt = f'{T}/AT100-4_pl_l{i}.png'; lay(cur, nxt, geo(i), 1.0); cur = nxt
im, box = paste(cur, P0); im.save('r6/gen/AT100-4_plate1_t1.png'); rec['pictures']['AT100-4_plate1_t1'] = dict(t='layout, all lanes full', body_at='P0', body_box=box)
# masks and test numbers
ends = []
for i in range(3):
    mf = f'{T}/AT100-4_pl_l{i}_mask.png'; subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', FLOOR, *geo(i), '--scale', str(PPL), '--mask-only', '--out', mf], check=True, capture_output=True)
    m = np.asarray(Image.open(mf).convert('L')) > 127; ys, xs = np.nonzero(m); c = np.c_[xs - xs.mean(), ys - ys.mean()]
    w, v = np.linalg.eigh(np.cov(c.T)); d = v[:, 1]
    if d @ np.array([math.cos(math.radians(HEAD[i])), math.sin(math.radians(HEAD[i]))]) < 0: d = -d
    t = c @ d; n = np.array([-d[1], d[0]]); acr = c @ n
    mid = abs(acr) < 3; ln = t[mid].max() - t[mid].min() + 1; wid = acr[abs(t) < 3].max() - acr[abs(t) < 3].min() + 1
    cen = np.array([xs.mean(), ys.mean()]); s = cen + d * (t[mid].min() - 0.5); e = cen + d * (t[mid].max() + 0.5); ends.append((s, e))
    rec['lanes'].append(dict(n=i + 1, heading_set=HEAD[i], heading_measured=round(math.degrees(math.atan2(d[1], d[0])), 2), length_px=round(ln, 1), length_L=round(ln / PPL, 4),
        length_err_pct=round(100 * (ln / PPL - L) / L, 2), width_px=round(wid, 1), width_L=round(wid / PPL, 4), width_err_pct=round(100 * (wid / PPL - W) / W, 2),
        start=[round(v, 1) for v in s], end=[round(v, 1) for v in e], mask_px=int(m.sum())))
for i in (1, 2): rec['lanes'][i]['start_off_prev_end_px'] = round(float(np.linalg.norm(ends[i][0] - ends[i - 1][1])), 2)
rec['lanes'][0]['start_off_P0_px'] = round(float(np.linalg.norm(ends[0][0] - np.array(P0))), 2)
# timeline
for k, tt in enumerate(TIMES, 1):
    cur = FLOOR; shown = []
    for i in range(3):
        if SHOW[i] <= tt + 1e-9 and tt < RUN_END[i] - 1e-9:
            p = min(1.0, max(0.0, (tt - SHOW[i]) / 0.9)); nxt = f'{T}/AT100-4_pl_m{k}_l{i}.png'; lay(cur, nxt, geo(i), p); cur = nxt; shown.append(dict(lane=i + 1, progress=round(p, 3)))
    at = 0 if tt < 1.2 else (1 if tt < 1.65 else (2 if tt < 2.1 - 1e-9 else 3))
    im, box = paste(cur, pts[at]); name = f'AT100-4_plate{k + 1}_t1'; im.save(f'r6/gen/{name}.png')
    rec['pictures'][name] = dict(t=tt, lanes=shown, body_at=f'P{at}', body_box=box)
json.dump(rec, open(f'{T}/AT100-4_plate_record.json', 'w'), indent=1); print(json.dumps(rec, indent=1))
