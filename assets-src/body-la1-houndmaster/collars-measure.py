#!/usr/bin/env python3
"""Do the three collars read at the game's size? The painter's measure of the Houndmaster's sheets.

Run: python3 assets-src/body-la1-houndmaster/collars-measure.py <FACTS of a still> original/<sheet>.png [...]
     python3 assets-src/body-la1-houndmaster/collars-measure.py <FACTS of a still> --keys
Writes proof/collars-measures.json (one row a sheet named, added to the rows already there) and prints them; with
--keys, proof/collars-keys.json: every CUT key of keys/ at the game's size (part.json's scale), its holes of at least
half of FLOOR, since a collar seen partly edge on shows a smaller hole than one seen flat.

THE MEASURE (RECIPE.md, "Do the collars read at the game's size?"): every figure of a sheet is brought to the game's
size by the sheet's first figure (the approved pose asked as an unchanged copy: the plan's drawn length of an Elite
in the still's pixels a L), and its HOLES are counted: the clear places wholly ringed by paint. A collar that reads
shows its hole; a collar laid over his body shows none. The holes of at least FLOOR px are listed, largest first.
FLOOR is the smallest hole of a collar on the approved figure at this size, halved: nothing typed from the game.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CLASS = 'Elite'
SPECK = 0.02


def plan_length():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    for table in t['tables']:
        head = table['header']
        if 'Drawn length (L)' in head:
            for row in table['rows']:
                if row[0] == CLASS:
                    return float(row[head.index('Drawn length (L)')])
    sys.exit(f'The plan gives no drawn length for {CLASS}')


def figures(im):
    a = np.asarray(im)
    lab, n = nd.label(a[..., 3] > 8)
    boxes = nd.find_objects(lab)
    sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
    keep = [i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)]
    out = []
    for i in sorted(keep, key=lambda i: boxes[i][1].start):
        ys, xs = boxes[i]
        cut = a[ys, xs].copy()
        cut[lab[ys, xs] != i + 1] = 0
        out.append(Image.fromarray(cut, 'RGBA'))
    return out


def holes(fig, scale):
    w, h = max(1, round(fig.width * scale)), max(1, round(fig.height * scale))
    a = np.asarray(fig.resize((w, h), Image.LANCZOS))[..., 3]
    clear = np.pad(a <= 96, 1, constant_values=True)
    lab, n = nd.label(clear)
    outside = lab[0, 0]
    return sorted((int((lab == i).sum()) for i in range(1, n + 1) if i != outside), reverse=True)


def main():
    facts = json.load(open(sys.argv[1]))
    px_l = next(s for s in facts['stills'] if s.get('window') == 'wide' and s.get('painter') == 'item')['pxPerL']
    target = plan_length() * px_l
    approved = Image.open(os.path.join(HERE, 'passed-in', 'EN3-2-crop-alpha.png')).convert('RGBA')
    fa = figures(approved)[0]
    ha = holes(fa, target / fa.height)
    floor = ha[2] / 2 if len(ha) > 3 else ha[-1] / 2
    out_path = os.path.join(HERE, 'proof', 'collars-measures.json')
    out = json.load(open(out_path)) if os.path.exists(out_path) else {}
    out['_how'] = {'gameHeightPx': round(target, 1), 'approvedHolesPx': ha[:6], 'floorPx': floor,
                   'note': 'holes: clear places wholly ringed by paint, in px at the game size, largest first; '
                           'the largest of a figure may be the gap between his arm and the chains'}
    print('approved', ha[:6], 'floor', floor)
    if sys.argv[2:] == ['--keys']:
        part = json.load(open(os.path.join(HERE, 'part.json')))
        k = target / part['size']['px']
        rows = {}
        for clip, names in part['looks'][0]['sets'].items():
            for n in names:
                key = Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA')
                key = key.crop(key.getbbox())
                rows[n] = {'heightPx': round(key.height * k, 1), 'holesPx': [x for x in holes(key, k) if x >= floor / 2]}
                print(n, rows[n])
        json.dump({'_how': {'gameHeightPx': round(target, 1), 'approvedHolesPx': ha[:6], 'floorPx': floor / 2,
                            'note': 'every cut key at the game size by part.json; holes: clear places wholly ringed by paint, in px, largest first; '
                                    'the largest of a key may be the gap between his arm and the chains or between his legs'},
                   'keys': rows}, open(os.path.join(HERE, 'proof', 'collars-keys.json'), 'w'), indent=1)
        return
    for path in sys.argv[2:]:
        figs = figures(Image.open(os.path.join(HERE, path)).convert('RGBA'))
        scale = target / figs[0].height
        rows = []
        for i, f in enumerate(figs):
            hs = [x for x in holes(f, scale) if x >= floor]
            rows.append({'figure': i + 1, 'heightPx': round(f.height * scale, 1), 'holesPx': hs})
            print(path, i + 1, round(f.height * scale, 1), hs)
        out[path] = rows
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    json.dump(out, open(out_path, 'w'), indent=1)


if __name__ == '__main__':
    main()
