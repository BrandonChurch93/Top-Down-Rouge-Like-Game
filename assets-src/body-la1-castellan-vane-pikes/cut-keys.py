#!/usr/bin/env python3
"""The pike clump's keys, cut from the tool's sheet (original/t1_look.png) by keys.json.

  python3 assets-src/body-la1-castellan-vane-pikes/cut-keys.py

The sheet holds four figures in a row: the clump breaching, half risen, nearly up and standing. Each is found by
the empty columns between them, held to the standing figure's scale by the pitch of its five pikes (keys.json,
`yardRow`), and laid on the canvas with the middle of its five pikes on footX and the ground line on footY.
Writes keys/<name>.png and keys/index.json (what was measured). Stops on a figure it cannot measure, on paint at
the canvas's edge, and on paint under the ground line that keys.json does not name in `ground`.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 8          # under this a pixel is no paint
APART = 20             # empty columns between two figures
PIKES = 5              # the pikes of a clump: the prompt's own count


def stop(why):
    print('cut-keys: ' + why, file=sys.stderr); sys.exit(1)


def runs_of(row):
    r = np.diff(np.concatenate([[0], row.astype(int), [0]]))
    return list(zip(np.where(r == 1)[0], np.where(r == -1)[0] - 1))


def scaled(im, f):
    w, h = max(1, round(im.width * f)), max(1, round(im.height * f))
    p = np.asarray(im).astype(float)
    p[..., :3] *= p[..., 3:4] / 255.0
    q = [Image.fromarray(p[..., i].astype(np.float32), 'F').resize((w, h), Image.LANCZOS) for i in range(4)]
    q = np.stack([np.asarray(c) for c in q], -1)
    al = np.clip(q[..., 3:4], 0, 255)
    rgb = np.where(al > 0, q[..., :3] * 255.0 / np.maximum(al, 1e-6), 0)
    return Image.fromarray(np.clip(np.round(np.concatenate([rgb, al], -1)), 0, 255).astype(np.uint8), 'RGBA')


def main():
    k = json.load(open(os.path.join(HERE, 'keys.json')))
    im = Image.open(os.path.join(HERE, k['sheet'])).convert('RGBA')
    a = np.asarray(im)[..., 3] >= ALPHA_MIN
    xs = np.where(a.any(0))[0]
    figs = []; s = p = xs[0]
    for x in xs[1:]:
        if x - p > APART: figs.append((int(s), int(p))); s = x
        p = x
    figs.append((int(s), int(p)))
    if len(figs) != len(k['figures']): stop(f"the sheet holds {len(figs)} figures, keys.json names {len(k['figures'])}")
    gy, cv = k['groundY'], k['canvas']
    seen = []
    for name, (x0, x1) in zip(k['figures'], figs):
        # the five pikes on the yard row: a tip's or a shaft's five runs; the nearest row over the line that holds five
        row = None
        for up in range(k['yardRow'], k['yardRow'] + 80):
            r = runs_of(a[gy - up, x0:x1 + 1])
            if len(r) == PIKES: row = r; break
        if row is None: stop(f'{name}: no row of {PIKES} pikes over the ground line')
        mids = [x0 + (s + e) / 2 for s, e in row]
        ys = np.where(a[:, x0:x1 + 1].any(1))[0]
        seen.append(dict(name=name, x0=x0, x1=x1, top=int(ys.min()), bottom=int(ys.max()), mids=mids, pitch=(mids[-1] - mids[0]) / (PIKES - 1), yardUp=up))
    ref = seen[-1]
    if ref['name'] != 'stand-1': stop('the last figure is not the standing clump')
    out = os.path.join(HERE, 'keys'); os.makedirs(out, exist_ok=True)
    index = dict(sheet=k['sheet'], canvas=cv, groundY=gy, keys={})
    for f in seen:
        factor = ref['pitch'] / f['pitch']
        cut = im.crop((f['x0'], f['top'], f['x1'] + 1, f['bottom'] + 1))
        if abs(factor - 1) > 1e-9: cut = scaled(cut, factor)
        mid = (f['mids'][0] + f['mids'][-1]) / 2
        px = round(cv['footX'] - (mid - f['x0']) * factor)
        py = round(cv['footY'] - (gy - f['top']) * factor)
        can = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0)); can.alpha_composite(cut, (px, py))
        al = np.asarray(can)[..., 3] >= ALPHA_MIN
        yy, xx = np.where(al)
        if xx.min() <= 0 or yy.min() <= 0 or xx.max() >= cv['width'] - 1 or yy.max() >= cv['height'] - 1: stop(f"{f['name']}: paint at the canvas's edge")
        under = int(yy.max()) + 1 - cv['footY']
        if under > 0 and f['name'] not in k.get('ground', {}): stop(f"{f['name']}: paint under the ground line and keys.json does not name it in `ground`")
        can.save(os.path.join(out, f['name'] + '.png'))
        index['keys'][f['name']] = dict(box=[int(xx.min()), int(yy.min()), int(xx.max()) + 1, int(yy.max()) + 1], factor=round(factor, 4),
                                        pitchPx=round(f['pitch'] * factor, 2), highPx=int(cv['footY'] - yy.min()), underPx=under,
                                        widePx=int(xx.max() + 1 - xx.min()))
    st = index['keys']['stand-1']
    index['reference'] = dict(heightPx=st['highPx'], say='the standing clump from its ground line to its tallest tip, on the canvas')
    index['clumpPitchPx'] = round(st['pitchPx'] * PIKES, 2)
    index['clumpPitchSay'] = 'five times the pitch of the standing clump\'s pikes: clumps laid this far apart stand as one even row'
    json.dump(index, open(os.path.join(out, 'index.json'), 'w'), indent=1)
    for n, v in index['keys'].items(): print(n, v)
    print('reference', index['reference']['heightPx'], 'clump pitch', index['clumpPitchPx'])


if __name__ == '__main__':
    main()
