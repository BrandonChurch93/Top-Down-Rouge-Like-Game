#!/usr/bin/env python3
"""MEASURED for the ground's cap (game-plan/BALANCE-weapons.md l.1211, `weapon_ground_alpha_max`): the opacity
the ground effects of this folder's painters draw in a ride, kind by kind and where two kinds lie on each other.

Reads <dir>/ground.json (src/world/effects/dev/still.mjs --read: every picture laid by the painters into a sink
that only keeps what is laid, places in L) and the pack's own sheet (<dir>/assets/common/, made by the pack's
script in the same run), and lays each picture's own alpha on a grid of GRID places a L:
  a kind's opacity at a place = 1 - prod(1 - a*p) over its paints + sum(a*p) over its lights
  (a = the alpha it was laid with, p = the picture's own alpha there; the reading of FX 15),
  all kinds together the same over every picture.
Says, for the ride: the pictures read, how many hold each kind, the most each kind draws alone, and for each
pair of kinds: in how many pictures they share a place (both over EPS there), over how much ground, and the
most drawn at a shared place. Writes <dir>/ground-read.json. Nothing of the game is typed here but the cap's
name, read from src/data by the page; the cap itself is given with --cap as the page said it.

  python3 assets-src/fx-trail/ground_read.py out/work/fx16/ground --cap 0.35
"""
import json, math, sys
from itertools import combinations
import numpy as np
from PIL import Image

GRID = 32          # places a L on the reading's grid (a body is about 0.4 L across)
EPS = 0.02         # a kind is at a place where it draws more than this

def main():
    d = sys.argv[1]
    cap = float(sys.argv[sys.argv.index('--cap') + 1])
    run = json.load(open(f'{d}/ground.json'))
    pack = json.load(open(f'{d}/assets/common/pack.json'))
    sheets = {}
    alpha = {}
    def frame(name):
        if name not in alpha:
            f = pack['frames'][name]
            if f['sheet'] not in sheets:
                sheets[f['sheet']] = np.asarray(Image.open(f"{d}/assets/common/{pack['sheets'][f['sheet']]['file'] if isinstance(pack['sheets'][f['sheet']], dict) else pack['sheets'][f['sheet']]}").convert('RGBA'))[:, :, 3].astype(np.float32) / 255
            alpha[name] = sheets[f['sheet']][f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']]
        return alpha[name]
    kinds = sorted({p['kind'] for s in run['samples'] for p in s['laid']})
    out = {'cap': cap, 'grid': GRID, 'eps': EPS, 'pictures': len(run['samples']), 'from': run['from'], 'to': run['endedAt'], 'step': run['step'], 'want': run['want'], 'seed': run['seed'], 'build': run['build'], 'mutation': run['mutation'],
           'kinds': {k: {'pictures': 0, 'most': 0.0, 'mostAtTick': None, 'mostListed': 0} for k in kinds},
           'pairs': {f'{a}+{b}': {'pictures': 0, 'bothListed': 0, 'most': 0.0, 'mostAtTick': None, 'overCapPictures': 0, 'sharedL2Most': 0.0, 'overCapL2Most': 0.0} for a, b in combinations(kinds, 2)},
           'all': {'most': 0.0, 'mostAtTick': None, 'overCapPictures': 0}}
    for s in run['samples']:
        laid = s['laid']
        if not laid: continue
        x0 = min(p['x'] - abs(p['sx']) - abs(p['sy']) for p in laid); x1 = max(p['x'] + abs(p['sx']) + abs(p['sy']) for p in laid)
        y0 = min(p['y'] - abs(p['sx']) - abs(p['sy']) for p in laid); y1 = max(p['y'] + abs(p['sx']) + abs(p['sy']) for p in laid)
        W = int(math.ceil((x1 - x0) * GRID)); H = int(math.ceil((y1 - y0) * GRID))
        clear = {k: np.ones((H, W), np.float32) for k in kinds}
        light = {k: np.zeros((H, W), np.float32) for k in kinds}
        for p in laid:
            a = frame(p['frame']); h, w = a.shape
            sx, sy = abs(p['sx']), abs(p['sy'])
            if not (sx > 0 and sy > 0 and p['alpha'] > 0): continue
            r = math.hypot(sx, sy)
            i0 = max(0, int((p['x'] - r - x0) * GRID)); i1 = min(W, int(math.ceil((p['x'] + r - x0) * GRID)))
            j0 = max(0, int((p['y'] - r - y0) * GRID)); j1 = min(H, int(math.ceil((p['y'] + r - y0) * GRID)))
            if i1 <= i0 or j1 <= j0: continue
            X = x0 + (np.arange(i0, i1) + 0.5) / GRID - p['x']; Y = y0 + (np.arange(j0, j1) + 0.5) / GRID - p['y']
            X, Y = np.meshgrid(X, Y)
            c, sn = math.cos(p['rot']), math.sin(p['rot'])
            u = (X * c + Y * sn) * (1 if p['sx'] > 0 else -1); v = (-X * sn + Y * c) * (1 if p['sy'] > 0 else -1)
            fx = (u / sx + p['ax']) * w; fy = (v / sy + p['ay']) * h
            inside = (fx >= 0) & (fx < w) & (fy >= 0) & (fy < h)
            pa = np.zeros_like(fx, dtype=np.float32)
            pa[inside] = a[np.clip(fy[inside].astype(int), 0, h - 1), np.clip(fx[inside].astype(int), 0, w - 1)]
            if p['add']: light[p['kind']][j0:j1, i0:i1] += p['alpha'] * pa
            else: clear[p['kind']][j0:j1, i0:i1] *= 1 - p['alpha'] * pa
        op = {k: 1 - clear[k] + light[k] for k in kinds}
        allc = np.ones((H, W), np.float32); alll = np.zeros((H, W), np.float32)
        for k in kinds: allc *= clear[k]; alll += light[k]
        allo = 1 - allc + alll
        for k in kinds:
            n = s['listed'].get(k, 0)
            if n: out['kinds'][k]['pictures'] += 1
            m = float(op[k].max())
            if m > out['kinds'][k]['most']: out['kinds'][k].update(most=round(m, 4), mostAtTick=s['tick'])
            out['kinds'][k]['mostListed'] = max(out['kinds'][k]['mostListed'], n)
        m = float(allo.max())
        if m > out['all']['most']: out['all'].update(most=round(m, 4), mostAtTick=s['tick'])
        if m > cap + 1e-4: out['all']['overCapPictures'] += 1
        for a_, b_ in combinations(kinds, 2):
            pr = out['pairs'][f'{a_}+{b_}']
            if s['listed'].get(a_, 0) and s['listed'].get(b_, 0): pr['bothListed'] += 1
            both = (op[a_] > EPS) & (op[b_] > EPS)
            if not both.any(): continue
            pr['pictures'] += 1
            pair = 1 - clear[a_] * clear[b_] + light[a_] + light[b_]
            m = float(pair[both].max())
            if m > pr['most']: pr.update(most=round(m, 4), mostAtTick=s['tick'])
            over = both & (pair > cap + 1e-4)
            if over.any(): pr['overCapPictures'] += 1
            pr['sharedL2Most'] = round(max(pr['sharedL2Most'], float(both.sum()) / GRID ** 2), 3)
            pr['overCapL2Most'] = round(max(pr['overCapL2Most'], float(over.sum()) / GRID ** 2), 3)
    json.dump(out, open(f'{d}/ground-read.json', 'w'), indent=1)
    print(json.dumps(out, indent=1))

main()
