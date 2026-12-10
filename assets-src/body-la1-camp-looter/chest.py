#!/usr/bin/env python3
"""Where the Camp Looter's chest shows its gold, a key: the point a stray coin may leave from (the effects painter's
row; the lead's ruling of Dec 5, 2026, 1:52 PM MT, B: "The stray coins are a row for the effects painter").

Run: python3 assets-src/body-la1-camp-looter/cut-keys.py
     python3 assets-src/body-la1-camp-looter/chest.py [--sheet <file>]

No place is typed; every point is read off the key's own paint: the gold of the chest is the key's opaque pixels in
the hue band of gold (GOLD_HUE, saturated and bright: the script's own reading of the picture, no number of the
game), and THE POINT is where that gold lies thickest (the peak of the gold's mask blurred by a share of the canvas,
BLUR_OF_CANVAS: the scattered glints of fur and buckle fall away, the heap in the chest stays).
Writes chest.json: for each key `atPx` (px of the keys' canvas), `fromFootPx` (px from the canvas's foot point, x to
the right, y down: the body is laid with its foot point on the ground point, mirrored when it faces left) and
`fromFootL` (the same in L, by the part's own px a L), with the count of gold pixels within the blur's reach.
`--sheet` writes a check sheet of the keys with the point ringed (the sheet's own layout).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
GOLD_HUE = (36, 58)        # degrees: the gold of the coins, apart from the fur's orange and the leather's brown
SAT_MIN, VAL_MIN = 0.55, 0.6
OPAQUE = 200
BLUR_OF_CANVAS = 1 / 48    # the blur's sigma as a share of the canvas's width


def main():
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    cv = index['canvas']
    sigma = cv['width'] * BLUR_OF_CANVAS
    px_per_l = part['size']['px'] / part['size']['L']   # the part's own size: so many px of the canvas are the plan's length in L
    out = {'made_by': 'chest.py', 'note': 'Where the gold of the chest lies thickest in each key, read off the paint by chest.py. `fromFootPx`: px of the keys\' canvas from its foot point (x right, y down; mirror x when the body faces left).', 'canvas': cv, 'keys': {}}
    cells = []
    for name in index['keys']:
        rgba = Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA')
        a = np.array(rgba)[:, :, 3]
        hsv = np.array(rgba.convert('RGB').convert('HSV')).astype(float)
        h, s, v = hsv[:, :, 0] * 360 / 255, hsv[:, :, 1] / 255, hsv[:, :, 2] / 255
        gold = (a > OPAQUE) & (h > GOLD_HUE[0]) & (h < GOLD_HUE[1]) & (s > SAT_MIN) & (v > VAL_MIN)
        if not gold.any():
            out['keys'][name] = None
            continue
        dense = nd.gaussian_filter(gold.astype(float), sigma)
        y, x = np.unravel_index(int(dense.argmax()), dense.shape)
        near = int(gold[max(0, y - round(2 * sigma)):y + round(2 * sigma) + 1, max(0, x - round(2 * sigma)):x + round(2 * sigma) + 1].sum())
        row = {'atPx': [int(x), int(y)], 'fromFootPx': [int(x) - cv['footX'], int(y) - cv['footY']], 'goldPxNear': near, 'goldPx': int(gold.sum())}
        row['fromFootL'] = [round(row['fromFootPx'][0] / px_per_l, 4), round(row['fromFootPx'][1] / px_per_l, 4)]
        out['keys'][name] = row
        if '--sheet' in sys.argv:
            cell = Image.new('RGBA', rgba.size, (118, 118, 118, 255))
            cell.alpha_composite(rgba)
            ImageDraw.Draw(cell).ellipse([x - 14, y - 14, x + 14, y + 14], outline=(0, 255, 255, 255), width=3)
            cells.append(cell.convert('RGB').resize((rgba.width // 2, rgba.height // 2), Image.LANCZOS))
    json.dump(out, open(os.path.join(HERE, 'chest.json'), 'w'), indent=1)
    for k, r in out['keys'].items():
        print(k, 'no gold' if r is None else f"{r['atPx']} from the foot {r['fromFootPx']}, {r['goldPxNear']} of {r['goldPx']} gold px near")
    if cells:
        per = 6
        w, hh = cells[0].size
        sheet = Image.new('RGB', (w * per, hh * ((len(cells) + per - 1) // per)), (118, 118, 118))
        for i, c in enumerate(cells):
            sheet.paste(c, ((i % per) * w, (i // per) * hh))
        sheet.save(sys.argv[sys.argv.index('--sheet') + 1], quality=90)


if __name__ == '__main__':
    main()
