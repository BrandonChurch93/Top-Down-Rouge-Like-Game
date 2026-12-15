#!/usr/bin/env python3
"""The rider's STAND-IN for the Title's working sheet, and the trial's rows with it (the lead's word of Dec 4,
2026, 11:41 PM MT: "the picked knight KN1-1 laid in the riders box through the same trial, NAMED AS A STAND-IN on
the sheet, on the sheet alone: nothing of it is bound in the game").

    python3 assets-src/ui-kit/title/standin.py     writes out/work/title/rider.standin.png and out/work/title/trial.json

The layouts of the Title name the rider's picture `art/cache/knight_1280.webp`, the planning's cache, which the
repo does not hold. Its making is in the record: research/round7/compose/art/art_index.json, the row `knight`
(the path of the picked sheet KN1, Round 3, clean; its `box`; `alpha`; `join`), cut by research/round7/compose/
art/artlib.py `piece` (the box of the sheet, the paint of a neighbouring figure that reaches into it cleared).
This does the same, reading the row and the picture out of git (at HEAD, the commit the seat stands on: KIT 195, row
O2899, the PICK at `take` of pipeline/art/ui_kit.mjs; neither is checked out here):
nothing of the cut is typed. Both files are written OUTSIDE the tree's committed folders: a stand-in of a
sheet is no picture of the kit. Needs Pillow, numpy, scipy. Reads no clock and no random number.
"""
import io, json, os, subprocess
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
REV = 'HEAD'
INDEX = 'research/round7/compose/art/art_index.json'
ID = 'knight'
OUT = os.path.join(ROOT, 'out', 'work', 'title')
ALPHA_FROM = 8  # artlib.py l.41: `g = a > 8`


def blob(path):
    return subprocess.check_output(['git', '-C', ROOT, 'show', f'{REV}:{path}'])


def piece():
    row = next(p for p in json.loads(blob(INDEX))['pieces'] if p['id'] == ID)
    im = Image.open(io.BytesIO(blob(row['path'])))
    im.load()
    x, y, w, h = row['box']
    if row.get('alpha') and im.mode == 'RGBA':
        a = np.array(im.getchannel('A'))
        g = a > ALPHA_FROM
        j = row.get('join', 6)
        lab, _ = ndi.label(ndi.binary_dilation(g, iterations=j) if j > 0 else g)
        keep = np.zeros(g.shape, bool)
        for i, sl in enumerate(ndi.find_objects(lab), 1):
            m = (lab[sl] == i) & g[sl]
            if not m.any():
                continue
            ys, xs = np.where(m)
            x0, x1, y0, y1 = sl[1].start + xs.min(), sl[1].start + xs.max(), sl[0].start + ys.min(), sl[0].start + ys.max()
            if x0 >= x and y0 >= y and x1 < x + w and y1 < y + h:
                keep[sl] |= (lab[sl] == i)
        im = im.copy()
        im.putalpha(Image.fromarray(np.where(keep, a, 0).astype('uint8')))
    return im.crop((x, y, x + w, y + h)), row


if __name__ == '__main__':
    im, row = piece()
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, 'rider.standin.png')
    im.save(path)
    trial = json.load(open(os.path.join(HERE, 'trial.json')))
    trial['note'] += ' With the rider\'s STAND-IN for the working sheet (title/standin.py): the picked knight ' + row['tile'] + ', on the sheet alone.'
    trial['parts']['sheet.rider.standin'] = {'file': 'trial/rider.standin.png', 'size': list(im.size), 'frame': {'x': 0, 'y': 0, 'w': im.size[0], 'h': im.size[1]}, 'kind': 'piece', 'status': 'a stand-in of the sheet', 'from': os.path.relpath(path, ROOT)}
    json.dump(trial, open(os.path.join(OUT, 'trial.json'), 'w'), indent=1)
    print(f'{os.path.relpath(path, ROOT)}: {im.size[0]} x {im.size[1]}, {im.mode}; {row["tile"]} of {row["path"]}, box {row["box"]}')
