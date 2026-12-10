#!/usr/bin/env python3
"""Makes passed-in/whole-five.png: the picture passed in for the BAKED clips' takes (the lead, Dec 5, 2026, 4:27 AM
MT: `every other clip one baked key`): the Fox whole as the game lays him at the run (the boar's first key under,
the rider's first riding key over, set by the saddle mark of layers.json; no derived edge, no shadow), five times in
one row on a transparent sheet of the size the tool returns, each as large as the next and on one ground line.

  python3 assets-src/body-la1-fox-plunder-rider/whole-five.py        from the repo's root, after cut-keys.py

A take then redraws the sheet with figure 1 as it stands (the YARDSTICK: cut-keys.py lays the take's figure 1 over
this sheet's to find the take's one factor) and the same body in four new poses. Writes passed-in/whole-five.json:
the scale the figures were set down at, and each figure's box, so the cut can read them and types nothing.
"""
import json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = (2172, 724)         # the size the tool returns for a 16:9 sheet (every kept take of this part)
COUNT = 5
SHARE = 0.80                # a figure's share of its cell's width
GROUND = 0.84               # the ground line's share of the sheet's height


def main():
    layers = json.load(open(os.path.join(HERE, 'layers.json')))
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    boar, rider = layers['under'] + '-1', layers['over'] + '-ride-1'
    k = Image.open(os.path.join(HERE, 'keys', boar + '.png')).convert('RGBA')
    r = Image.open(os.path.join(HERE, 'keys', rider + '.png')).convert('RGBA')
    dx, dy = (round(layers['saddle'][boar][i] - layers['seat'][i]) for i in (0, 1))
    c = Image.new('RGBA', k.size, (0, 0, 0, 0)); c.paste(r, (dx, dy)); k.alpha_composite(c)
    a = np.asarray(k)[..., 3] > 0
    ys, xs = np.where(a)
    box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    fig = k.crop(box)
    cell = SHEET[0] / COUNT
    s = cell * SHARE / fig.width
    small = fig.resize((round(fig.width * s), round(fig.height * s)), Image.LANCZOS)
    sheet = Image.new('RGBA', SHEET, (0, 0, 0, 0))
    boxes = []
    for i in range(COUNT):
        x, y = round(cell * i + (cell - small.width) / 2), round(SHEET[1] * GROUND) - small.height
        sheet.alpha_composite(small, (x, y)); boxes.append([x, y, small.width, small.height])
    out = os.path.join(HERE, 'passed-in', 'whole-five.png')
    sheet.save(out, optimize=True)
    json.dump({'file': 'passed-in/whole-five.png', 'boar': boar, 'rider': rider, 'scale': s, 'canvasBox': list(box), 'boxes': boxes,
               'footOverLowestPaint': spec['canvas']['footY'] - box[3]},
              open(os.path.join(HERE, 'passed-in', 'whole-five.json'), 'w'), indent=1)
    print('whole-five.png', SHEET, 'scale', round(s, 4), 'figure', small.size)


if __name__ == '__main__':
    main()
