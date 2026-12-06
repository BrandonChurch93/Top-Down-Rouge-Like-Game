#!/usr/bin/env python3
"""The crank's turn: the level layer (layers/bow.png) in four pictures, the handle turned about its shaft.

Run after cut-layers.py: python3 assets-src/body-la1-brigand-quarrelmaster/turn-crank.py

layers.json, `crank`, says what is read: the handle's outline on the keys' canvas, the knuckle where it meets the
shaft, a second point of the shaft's line, and how wide the handle shows across that line in each picture (1: as
painted). The arm's own pixels are lifted by its outline and laid back squashed ACROSS the shaft's line about the
knuckle; along the line nothing moves, so the arm stays on its shaft. The grip lies along the shaft, so it keeps its
thickness: its pixels are moved, unscaled, across the line by as much as the arm's end moves. Nothing is painted in
and no colour is changed but by the resampling of the arm. The first picture is layers/bow.png itself, byte for byte.

  layers/bow-2.png, bow-3.png, bow-4.png   the level layer with the handle at the other three places of its turn
  layers/index.json, `crank`               the files, and how many pixels of each differ from layers/bow.png
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    # the plain form's level layer, and his stronger form's (layers.json, `dreadCrank`, layers/dreadbow.png)
    for key, layer in (('crank', 'bow'), ('dreadCrank', 'dreadbow')):
        turn(key, layer)


def turn(key, layer):
    spec = json.load(open(os.path.join(HERE, 'layers.json'))).get(key)
    if spec is None:
        return
    index_path = os.path.join(HERE, 'layers', 'index.json')
    index = json.load(open(index_path))
    bow = Image.open(os.path.join(HERE, 'layers', layer + '.png')).convert('RGBA')
    def lifted(outline):
        mask = Image.new('L', bow.size, 0)
        ImageDraw.Draw(mask).polygon([tuple(p) for p in outline], fill=255)
        piece = Image.new('RGBA', bow.size, (0, 0, 0, 0))
        piece.paste(bow, (0, 0), mask)
        return piece, np.array(mask) > 0

    arm, arm_mask = lifted(spec['arm'])
    grip, grip_mask = lifted(spec['grip'])
    bare = np.array(bow)
    bare[arm_mask | grip_mask] = 0
    bare = Image.fromarray(bare, 'RGBA')
    k = np.array(spec['knuckle'], float)
    u = np.array(spec['shaftTo'], float) - k
    u /= np.hypot(*u)
    n = np.array([-u[1], u[0]])
    made = {layer + '-1': {'file': f'layers/{layer}.png', 'across': spec['across'][0], 'differs': 0}}
    if spec['across'][0] != 1:
        raise SystemExit('the first picture of the turn is the layer as painted: across 1')
    base = np.array(bow)[..., :3].astype(int)
    for i, c in enumerate(spec['across'][1:], start=2):
        # a pixel q of the picture shows the arm's pixel p = k + A (q - k), A = u u' + n n' / c
        a = np.outer(u, u) + np.outer(n, n) / c
        off = k - a @ k
        turned = arm.transform(bow.size, Image.AFFINE, (a[0, 0], a[0, 1], off[0], a[1, 0], a[1, 1], off[1]), resample=Image.BICUBIC)
        # the grip: moved across the line by what the arm's end moves, (c - 1) times its middle's distance from the line
        move = (c - 1) * float((np.array(spec['gripMiddle'], float) - k) @ n) * n
        moved = grip.transform(bow.size, Image.AFFINE, (1, 0, -move[0], 0, 1, -move[1]), resample=Image.BICUBIC)
        out = Image.alpha_composite(Image.alpha_composite(bare, turned), moved)
        px = np.array(out)
        px[px[..., 3] == 0] = 0
        Image.fromarray(px, 'RGBA').save(os.path.join(HERE, 'layers', f'{layer}-{i}.png'), optimize=True)
        differs = int((np.abs(px[..., :3].astype(int) - base).max(axis=2) > 0).sum())
        if differs == 0:
            raise SystemExit(f'{layer}-{i}: no pixel differs from the layer as painted')
        made[f'{layer}-{i}'] = {'file': f'layers/{layer}-{i}.png', 'across': c, 'differs': differs}
    index[key] = {'handlePixels': int((np.array(arm)[..., 3] > 0).sum() + (np.array(grip)[..., 3] > 0).sum()), 'shaftDeg': round(float(np.degrees(np.arctan2(u[1], u[0]))), 1), 'frames': made, 'turn': spec['turn']}
    json.dump(index, open(index_path, 'w'), indent=1)
    print(json.dumps(index[key]))


if __name__ == '__main__':
    main()
