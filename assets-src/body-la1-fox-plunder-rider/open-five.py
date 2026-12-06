#!/usr/bin/env python3
"""Makes passed-in/open-five.png: the picture passed in for the take that mends the opening pose's breath (my pick,
named to the lead in FOX 6, Dec 5, 2026, 5:58 AM MT: the second opening key of t1_open.png is another pose, not the
first breathing in). The first opening key as the tool painted it (figure 2 of original/t1_open.png, its own
pixels, not made larger or smaller), five times in one row on a transparent sheet of the size the tool returns.

  python3 assets-src/body-la1-fox-plunder-rider/open-five.py        from the repo's root, after cut-keys.py

MADE ONCE, from the keys of FOX 6 (ec8a6175), where the key open-1 was figure 2 of t1_open.png. From FOX 7 on the key
open-1 is the mending take's own figure 1 (keys.json, `yardstickAlso`), so this script stops rather than feed a take
back into itself; passed-in/open-five.json keeps what it read.

A take then redraws the sheet with figure 1 as it stands (the yardstick) and the breath in four steps. Writes
passed-in/open-five.json in the words of whole-five.json, so cut-keys.py reads it the same way and types nothing:
the scale is one px of this sheet over one px of the canvas (one over t1_open.png's factor), the canvas box is where
the key open-1 stands, and the foot's line is its lowest paint.
"""
import importlib.util, json, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = (2172, 724)         # the size the tool returns for a 16:9 sheet (every kept take of this part)
COUNT = 5
GROUND = 0.84               # the ground line's share of the sheet's height
FROM, KEY = 't1_open.png', 'open-1'


def main():
    s = importlib.util.spec_from_file_location('cut', os.path.join(HERE, 'cut-keys.py'))
    cut = importlib.util.module_from_spec(s); s.loader.exec_module(cut)
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    row = index['keys'][KEY]
    if row['sheet'] != 'original/' + FROM:
        raise SystemExit(f"open-five: the key {KEY} is cut from {row['sheet']} now, not from original/{FROM}: this sheet was made once, from the keys of FOX 6")
    sheet_spec = next(x for x in spec['layers']['baked']['sheets'] if x['sheet'] == FROM)
    figs = cut.figures(Image.open(os.path.join(HERE, 'original', FROM)).convert('RGBA'), len(sheet_spec['figures']))
    box, fig, _ = figs[sheet_spec['figures'].index(KEY)]
    if list(box) != row['sheetBox']:
        raise SystemExit(f'open-five: the figure cut now {box} is not the key\'s {row["sheetBox"]}')
    cell = SHEET[0] / COUNT
    sheet = Image.new('RGBA', SHEET, (0, 0, 0, 0))
    boxes = []
    for i in range(COUNT):
        x, y = round(cell * i + (cell - fig.width) / 2), round(SHEET[1] * GROUND) - fig.height
        sheet.alpha_composite(fig, (x, y)); boxes.append([x, y, fig.width, fig.height])
    sheet.save(os.path.join(HERE, 'passed-in', 'open-five.png'), optimize=True)
    x, y, w, h = row['box']
    json.dump({'file': 'passed-in/open-five.png', 'from': 'original/' + FROM, 'key': KEY, 'scale': 1 / row['factor'],
               'canvasBox': [x, y, x + w, y + h], 'boxes': boxes,
               'footOverLowestPaint': spec['canvas']['footY'] - (y + h)},
              open(os.path.join(HERE, 'passed-in', 'open-five.json'), 'w'), indent=1)
    print('open-five.png', SHEET, 'figure', fig.size, 'share of its cell', round(fig.width / cell, 3))


if __name__ == '__main__':
    main()
