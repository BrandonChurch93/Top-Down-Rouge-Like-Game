#!/usr/bin/env python3
"""AT114-1 plate (by code, horse_builder_a): Sand Ridges after the Dune Scorpion's Ram, at 96.4 px per L on LA4.
Floor: the LA4 Round 3 clean (mark_paint.floor_source), fitted to 900 x 700 (mark_paint.prepare_floor).
Body: r5/refs/cut3/EN17-1.png (claws to the right), scaled so the larger side of its opaque box (its width) is 1.05 L = 101 px, the
box centred on the stopped feet S in x and y (working pick: the body circle of radius 0.525 L about S is the box's half width). Placed
by code; no body pixel is drawn.
Mark (card Sand Ridges, Tell): lay6 rev 3 shape sand-brackets (the neutral broken tan bracket: four corner pieces, 1.50 L across by
0.45 L along in the shape's own frame), palette auto (neutral), static. Ram bearing east (working pick); the shape is turned 90 deg so
its 1.50 L side lies across the bearing. Near face one body radius plus 0.05 L ahead of S: 0.525 + 0.05 = 0.575 L; the bracket's centre
0.575 + 0.225 = 0.800 L ahead of S.
Picture: AT114-1_plate1_t1.
Test numbers from the mark's own mask (--mask-only), pixel centres (x + 0.5).
usage: python3 r6/code/AT114-1_plate.py   (run in the workspace)"""
import subprocess, json, sys, numpy as np
from pathlib import Path
from PIL import Image
sys.path.insert(0, 'game/research/round6/tools'); from mark_paint import floor_source, prepare_floor
PPL = 96.4; T = 'r6/tmp/pc'; SIZE = (900, 700); S = (380, 370); BODY = 1.05; R = BODY / 2; NEAR = R + 0.05; ALONG = 0.45
src, srcname = floor_source(Path('game'), 'LA4'); FLOOR = f'{T}/AT114-1_floor.png'; Image.fromarray(prepare_floor(src, SIZE)).save(FLOOR)
cx = round(S[0] + (NEAR + ALONG / 2) * PPL); G = ['--shape', 'sand-brackets', '--angle', '90', '--center', f'{cx},{S[1]}']
def run(a): return subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', *a], check=True, capture_output=True, text=True)
mf = f'{T}/AT114-1_bracket_mask.png'; run([FLOOR, *G, '--scale', str(PPL), '--mask-only', '--out', mf]); m = np.asarray(Image.open(mf).convert('L')) > 127
ys, xs = np.nonzero(m); along = (xs.max() + 1) - xs.min(); across = (ys.max() + 1) - ys.min()
near_px = xs.min() - S[0]  # pixel left edges: S is a pixel corner position; the near face is the left edge of the leftmost column
lay_o = f'{T}/AT114-1_lay.png'; res = run([FLOOR, *G, '--scale', str(PPL), '--palette', 'auto', '--out', lay_o, '--json'])
body = Image.open('r5/refs/cut3/EN17-1.png').convert('RGBA'); al = np.asarray(body)[..., 3] > 128; by, bx = np.nonzero(al)
body = body.crop((bx.min(), by.min(), bx.max() + 1, by.max() + 1)); bw = round(BODY * PPL); body = body.resize((bw, round(body.height * bw / body.width)), Image.LANCZOS)
im = Image.open(lay_o).convert('RGBA'); x, y = round(S[0] - body.width / 2), round(S[1] - body.height / 2); im.alpha_composite(body, (x, y)); im.convert('RGB').save('r6/gen/AT114-1_plate1_t1.png')
a = np.zeros(SIZE[::-1], np.uint8); a[y:y + body.height, x:x + body.width] = np.asarray(body)[..., 3]; Image.fromarray(a).save(f'{T}/AT114-1_plate1_t1_alpha.png')
rec = dict(ppl=PPL, floor=srcname, size=SIZE, stopped_feet=S, bearing_deg=0, body=dict(src='r5/refs/cut3/EN17-1.png', w=body.width, h=body.height, w_L=round(body.width / PPL, 3), box=[x, y, x + body.width, y + body.height]),
    body_circle=dict(radius_L=R, radius_px=round(R * PPL, 2), edge_x=round(S[0] + R * PPL, 2)), bracket=dict(command=' '.join(G), centre=[cx, S[1]], bbox=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
    across_px=int(across), along_px=int(along), near_face_from_S_px=int(near_px), near_face_from_S_L=round(near_px / PPL, 4), near_face_beyond_circle_px=round(near_px - R * PPL, 2), mask_px=int(m.sum())),
    lay=json.loads(res.stdout[res.stdout.index('{'):]))
json.dump(rec, open(f'{T}/AT114-1_plate_record.json', 'w'), indent=1); print(json.dumps({k: v for k, v in rec.items() if k != 'lay'}, indent=1))
