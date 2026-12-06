#!/usr/bin/env python3
"""Cuts the take of the single crow (original/, bytes untouched) into one file a key (keys/).

Run from the repository's root or from this folder: python3 assets-src/body-la1-carrion-crow-swarm/cut-keys.py

What it does, and nothing else:
  1. reads keys.json: which figure stands where on the sheet, left to right ('cal' is the scale figure, no key);
  2. parts the sheet into its figures by the islands of its firm paint (the Rookery Gargoyle's way,
     assets-src/body-la1-rookery-gargoyle/cut-keys.py, `figures`: a loose crumb is left out and counted);
  3. scales EVERY figure by a factor of its own so that it is as long, beak to tail (its paint's width: the crow is
     painted heading right), as the cal figure is on the sheet: ONE LENGTH a crow, whatever its wings do;
  4. sets each key on one square canvas: along its heading the one length's middle on the canvas' middle column;
     across it the HEAD's middle (the weight of the paint in the foremost HEAD_SHARE of the length) on the canvas'
     middle row, so that the beak and the tail stand still from key to key and the wings alone move. The canvas'
     middle is the point the painter turns the crow about;
  5. writes keys/<name>.png and keys/index.json (the box of the paint, the factor, the sheet, its sha256).
No colour is changed and nothing is painted in.
"""
import hashlib, importlib.util, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
HEAD_SHARE = 0.2   # the foremost part of the length that is the head and the beak: the cutter's own
_spec = importlib.util.spec_from_file_location('rookery_cut', os.path.join(HERE, '..', 'body-la1-rookery-gargoyle', 'cut-keys.py'))
rookery = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(rookery)


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
    index, sheets, bad = {}, {}, 0
    for sheet, names in spec['sheets'].items():
        path = os.path.join(HERE, 'original', sheet)
        sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
        parts, left = rookery.figures(Image.open(path).convert('RGBA'), len(names))
        if len(parts) != len(names):
            sys.exit(f'{sheet}: {len(parts)} figures found, {len(names)} named')
        length = parts[names.index('cal')][1].width
        sheets[sheet] = {'sha256': sha, 'lengthPx': length, 'leftOut': left}
        for name, (box, fig) in zip(names, parts):
            if name == 'cal':
                continue
            factor = length / fig.width
            part = fig.resize((length, max(1, round(fig.height * factor))), Image.LANCZOS)
            # along: the one length's middle on the canvas' middle; across: the head's own middle (the paint's weight
            # in the foremost HEAD_SHARE of the length: the beak and the head, which no wing covers) on the middle row
            head = np.array(part)[:, round(length * (1 - HEAD_SHARE)):, 3]
            _, my = rookery.weight_middle(head)
            ox, oy = round((cv['width'] - length) / 2), round(cv['height'] / 2 - my)
            if ox < 0 or oy < 0 or ox + part.width > cv['width'] or oy + part.height > cv['height']:
                print(f'{name}: does not fit the canvas ({ox},{oy},{part.width},{part.height})', file=sys.stderr)
                bad += 1
            canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            canvas.paste(part, (ox, oy))
            canvas.save(os.path.join(HERE, 'keys', name + '.png'), optimize=True)
            index[name] = {'sheet': 'original/' + sheet, 'sheetSha256': sha, 'sheetBox': list(box), 'factor': round(factor, 5), 'box': [ox, oy, part.width, part.height]}
    json.dump({'canvas': cv, 'sheets': sheets, 'keys': index}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    print('; '.join(f"{k} factor {v['factor']} box {v['box']}" for k, v in index.items()) + '; one length ' + ', '.join(str(s['lengthPx']) for s in sheets.values()) + ' px; left out ' + ', '.join(str(len(s['leftOut'])) for s in sheets.values()))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
