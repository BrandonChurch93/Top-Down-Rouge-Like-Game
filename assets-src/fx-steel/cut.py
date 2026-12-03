#!/usr/bin/env python3
"""Cuts the two sheets the picture tool returned (original/, bytes untouched) into one file a piece (pieces/).

Run from the repository's root or from this folder: python3 assets-src/fx-steel/cut.py

What it does, and nothing else:
  1. reads pieces.json: which piece stands in which cell of each sheet (3 columns by 2 rows, reading order),
     whether the sheet is a glow on black, and which point of the piece is its origin;
  2. a glow sheet (painted on flat black, to be laid added to what lies under it): alpha is the brightest of
     the three channels less the floor of the black, and the colour is divided by that alpha, so that
     colour times alpha is the painted pixel again; a matter sheet (transparent ground) keeps its pixels,
     but for the haze of alpha under 12 the tool leaves over the clear ground, which is set to nothing;
  3. sets each piece on one square canvas with its origin on the canvas's middle, so the code can turn,
     scale and swap pieces about one point;
  4. writes pieces/<name>.png and pieces/index.json (the cell, the origin found, the sheet, its sha256).
No colour is repainted and nothing is painted in or out.
"""
import hashlib, json, os
from PIL import Image, ImageFilter
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_FLOOR = 12    # as the pack's own cleaning (pipeline/art/PACK.md, Clean: alpha 12..236)


def glow_to_alpha(rgb, floor):
    m = rgb.max(axis=2).astype(np.float32)
    a = np.clip((m - floor) / (255.0 - floor), 0.0, 1.0)
    out = np.zeros(rgb.shape[:2] + (4,), np.float32)
    safe = np.maximum(a, 1e-6)[:, :, None]
    scaled = np.clip(rgb.astype(np.float32) - floor, 0, None) / (255.0 - floor) * 255.0
    out[:, :, :3] = np.clip(scaled / safe, 0, 255)
    out[:, :, 3] = a * 255.0
    out[a <= 0] = 0
    return np.round(out).astype(np.uint8)


def origin_of(cell, how):
    a = cell[:, :, 3].astype(np.float64)
    ys, xs = np.nonzero(a > 24)
    if how == 'box':
        return (xs.min() + xs.max()) / 2.0, (ys.min() + ys.max()) / 2.0
    if how == 'mass':
        w = a.sum()
        return (a.sum(axis=0) * np.arange(a.shape[1])).sum() / w, (a.sum(axis=1) * np.arange(a.shape[0])).sum() / w
    if how == 'core':
        # the middle of the brightest tenth of the paint: the white heart of a spark
        lum = cell[:, :, :3].astype(np.float64).sum(axis=2) * a
        t = np.quantile(lum[lum > 0], 0.9)
        cy, cx = np.nonzero(lum >= t)
        return cx.mean(), cy.mean()
    if how == 'root':
        # the foot of a spray thrown to the upper right: the lowest tenth of its paint, its left end
        cut = ys.max() - (ys.max() - ys.min()) * 0.1
        sel = ys >= cut
        return xs[sel].mean(), ys[sel].mean()
    raise SystemExit('unknown origin ' + how)


def soften(rgba, radius):
    # 'RGBa' is PIL's premultiplied mode: colour and alpha are blurred together and no dark fringe is left
    return np.array(Image.fromarray(rgba, 'RGBA').convert('RGBa').filter(ImageFilter.GaussianBlur(radius)).convert('RGBA'))


def main():
    spec = json.load(open(os.path.join(HERE, 'pieces.json')))
    side = spec['canvas']
    cols, rows = spec['grid']
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    index = {}
    for sheet, s in spec['sheets'].items():
        path = os.path.join(HERE, 'original', sheet)
        sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
        im = Image.open(path)
        if s['glow']:
            px = glow_to_alpha(np.array(im.convert('RGB')), s['blackFloor'])
        else:
            px = np.array(im.convert('RGBA'))
            # the tool leaves a faint haze (alpha under ALPHA_FLOOR) over the clear ground: set to nothing
            px[px[:, :, 3] < ALPHA_FLOOR] = 0
        h, w = px.shape[:2]
        for i, piece in enumerate(s['pieces']):
            c, r = i % cols, i // cols
            x0, x1 = round(w * c / cols), round(w * (c + 1) / cols)
            y0, y1 = round(h * r / rows), round(h * (r + 1) / rows)
            cell = px[y0:y1, x0:x1]
            ox, oy = origin_of(cell, piece['origin'])
            canvas = np.zeros((side, side, 4), np.uint8)
            dx, dy = round(side / 2 - ox), round(side / 2 - oy)
            ch, cw = cell.shape[:2]
            sx0, sy0 = max(0, -dx), max(0, -dy)
            sx1, sy1 = min(cw, side - dx), min(ch, side - dy)
            canvas[sy0 + dy:sy1 + dy, sx0 + dx:sx1 + dx] = cell[sy0:sy1, sx0:sx1]
            lost = int((cell[:, :, 3] > 24).sum() - (canvas[:, :, 3] > 24).sum())
            if lost:
                raise SystemExit(f"{piece['name']}: {lost} painted pixels fall off the canvas")
            if piece.get('soften'):
                # the approved dust is soft (FX4-2_m2): the painted lobes' dark rim is blurred away, colour and
                # alpha together (premultiplied, so no dark fringe), by `soften` pixels of the canvas
                canvas = soften(canvas, piece['soften'])
            Image.fromarray(canvas, 'RGBA').save(os.path.join(HERE, 'pieces', piece['name'] + '.png'))
            ys, xs = np.nonzero(canvas[:, :, 3] > 24)
            index[piece['name']] = {
                'sheet': 'original/' + sheet, 'sha256': sha, 'cell': [x0, y0, x1, y1],
                'origin': [round(float(ox), 1), round(float(oy), 1)], 'how': piece['origin'], 'glow': s['glow'],
                'paintBox': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
            }
            if piece.get('soften'):
                index[piece['name']]['soften'] = piece['soften']
    json.dump(index, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'pieces', 'index.json'), 'a').write('\n')
    for k, v in index.items():
        print(k, v['paintBox'], v['origin'])


if __name__ == '__main__':
    main()
