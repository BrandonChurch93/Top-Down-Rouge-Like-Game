#!/usr/bin/env python3
"""AT114-3 plate 1 (by code, horse_builder_a): Shatter Shards from the Rime Javelineer's bolt stop, at 96.4 px per L on the LA5 floor.
Floor: r3/refs/LA5_pick.jpg (1672 x 941). Body: r5/refs/cut3/EN18-4.png, scaled so its opaque height (alpha > 128) is 0.70 L = 67.5 px,
feet at (420, 520), facing the bearing (0 deg, to the right; the cut-out is mirrored if it faces left: it faces right as drawn).
Parent Bolt line (card Single Bolt): 0.22 L wide, from the body's ground centre (420, 520) to the stop at 5.00 L (the full flight with
no impact; working pick, the entry gives no length) = stop (902, 520). Laid first at progress 1 so it ends at the stop; in play it has
faded from the tail by the time the shards show; on the plate it stands for where the javelin flew.
Shards (card Shatter Shards Tell): three Bolt lines of 2.30 L (221.7 px) by 0.18 L (the shard disk), from the stop, at 0 and +-35 deg,
lay6 shape bolt (--length is the centre line; the round ends add 0.09 L at each end), progress 1 (bright tips at the ends), lay6 rev 3.
The body is pasted last (a cut-out placed by code; no body pixel is drawn). Test numbers from each shard's own mask (PCA axis).
usage: python3 r6/code/AT114-3_plate.py   (run in the workspace)"""
import subprocess, json, math, numpy as np
from PIL import Image
PPL = 96.4; FEET = (420, 520); STOP = (FEET[0] + round(5.0 * PPL), 520); T = 'r6/tmp/pc'; OUT = 'r6/gen/AT114-3_plate1_t1.png'
def lay(src, out, *a): subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', src, *a, '--scale', str(PPL), '--out', out], check=True, capture_output=True)
def cen(L, ang, start): return f'{round(start[0] + L * PPL / 2 * math.cos(math.radians(ang)))},{round(start[1] + L * PPL / 2 * math.sin(math.radians(ang)))}'
cmds = []; cur = 'r3/refs/LA5_pick.jpg'
geo = ['--shape', 'bolt', '--length', '5.0', '--width', '0.22', '--angle', '0', '--center', cen(5.0, 0, FEET)]
lay(cur, f'{T}/AT114-3_p_parent.png', *geo, '--progress', '1.0', '--palette', 'default'); cmds.append(geo); cur = f'{T}/AT114-3_p_parent.png'
rec = dict(ppl=PPL, feet=FEET, stop=STOP, shards=[])
for i, ang in enumerate((-35, 0, 35)):
    geo = ['--shape', 'bolt', '--length', '2.3', '--width', '0.18', '--angle', str(ang), '--center', cen(2.3, ang, STOP)]
    nxt = f'{T}/AT114-3_p_s{i}.png'; lay(cur, nxt, *geo, '--progress', '1.0', '--palette', 'default'); cur = nxt; cmds.append(geo)
    lay('r3/refs/LA5_pick.jpg', f'{T}/AT114-3_p_s{i}_mask.png', *geo, '--mask-only')
    m = np.asarray(Image.open(f'{T}/AT114-3_p_s{i}_mask.png').convert('L')) > 127; ys, xs = np.nonzero(m)
    c = np.c_[xs - xs.mean(), ys - ys.mean()]; w, v = np.linalg.eigh(np.cov(c.T)); d = v[:, 1]
    if d @ np.array([math.cos(math.radians(ang)), math.sin(math.radians(ang))]) < 0: d = -d
    t = c @ d; across = c @ np.array([-d[1], d[0]]); width = across.max() - across.min() + 1; outer = t.max() - t.min() + 1
    tail = np.array([xs.mean(), ys.mean()]) + d * t.min(); start = tail + d * width / 2  # centre line start = tail cap minus its radius
    rec['shards'].append(dict(angle_set=ang, angle_measured=round(math.degrees(math.atan2(d[1], d[0])), 2), outer_len_px=round(outer, 1),
        width_px=round(width, 1), centre_line_len_px=round(outer - width, 1), start=[round(start[0], 1), round(start[1], 1)],
        start_off_stop_px=round(math.dist(start, STOP), 2)))
im = Image.open(cur).convert('RGBA'); body = Image.open('r5/refs/cut3/EN18-4.png').convert('RGBA')
a = np.asarray(body)[..., 3] > 128; ys, xs = np.nonzero(a); body = body.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
h = round(0.70 * PPL); body = body.resize((max(1, round(body.width * h / body.height)), h), Image.LANCZOS)
im.alpha_composite(body, (FEET[0] - body.width // 2, FEET[1] - body.height)); im.convert('RGB').save(OUT)
rec['body'] = dict(src='r5/refs/cut3/EN18-4.png', height_px=h, height_L=round(h / PPL, 3), box=[FEET[0] - body.width // 2, FEET[1] - body.height, FEET[0] - body.width // 2 + body.width, FEET[1]])
c = [s for s in rec['shards'] if s['angle_set'] == 0][0]['angle_measured']
for s in rec['shards']: s['angle_from_centre'] = round(s['angle_measured'] - c, 2)
rec['commands'] = [' '.join(['python3 r6/tools/lay6.py lay', *g, '--scale', str(PPL), '--progress 1.0 --palette default']) for g in cmds]
json.dump(rec, open(f'{T}/AT114-3_plate_record.json', 'w'), indent=1); print(json.dumps(rec, indent=1))
