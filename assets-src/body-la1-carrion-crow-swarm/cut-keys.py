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

Since the takes 3 to 5 (the wind-up; the recovery and the hit; the death), by keys.json:
  - `oneLength`: THE one length of the crow is the cal figure's of the first sheet, for every sheet: a sheet
    without a cal figure is scaled to it all the same, each figure by its own width;
  - `scaleAs`: a key in which the crow is turned or bent (it banks, it is struck, it tumbles) is not as wide as
    it is long: it takes the factor of the straight key named for it, a figure of its own sheet, and is set with
    the weight of its whole paint on the canvas' middle;
  - `grey`: a key whose open beak shows a dull red inside has those pixels set to their own lightness in grey
    (no red on a body); their number is written to the index. No other colour is changed and nothing is painted in.
"""
import hashlib, importlib.util, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
HEAD_SHARE = 0.2   # the foremost part of the length that is the head and the beak: the cutter's own
# a dull red: red well over green and blue (the cutter's own; the amber of the eye passes it too, so a key is named for it)
RED_MIN, RED_OVER_GREEN, RED_OVER_BLUE, GREEN_MAX = 90, 45, 30, 90
_spec = importlib.util.spec_from_file_location('rookery_cut', os.path.join(HERE, '..', 'body-la1-rookery-gargoyle', 'cut-keys.py'))
rookery = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(rookery)


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
    index, sheets, bad = {}, {}, 0
    one, scale_as, grey, one_length = spec['oneLength'], spec.get('scaleAs', {}), spec.get('grey', []), None
    for sheet, names in spec['sheets'].items():
        path = os.path.join(HERE, 'original', sheet)
        sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
        parts, left = rookery.figures(Image.open(path).convert('RGBA'), len(names))
        if len(parts) != len(names):
            sys.exit(f'{sheet}: {len(parts)} figures found, {len(names)} named')
        if sheet == one['sheet']:
            length = parts[names.index(one['figure'])][1].width
            if one_length is None:
                one_length = length
        if one_length is None:
            sys.exit(f'{sheet}: the sheet of the one length ({one["sheet"]}) must stand first in keys.json')
        length = one_length
        sheets[sheet] = {'sha256': sha, 'lengthPx': length, 'leftOut': left}
        by_name = dict(zip(names, parts))
        for name, (box, fig) in zip(names, parts):
            if name == 'cal':
                continue
            like = scale_as.get(name)
            if like is not None and like not in by_name:
                sys.exit(f'{name}: scaled as {like}, which is no figure of {sheet}')
            factor = length / (by_name[like][1].width if like is not None else fig.width)
            part = fig.resize((max(1, round(fig.width * factor)), max(1, round(fig.height * factor))), Image.LANCZOS)
            greyed = 0
            if name in grey:
                px = np.array(part).astype(int)
                r, g, b_, al = px[..., 0], px[..., 1], px[..., 2], px[..., 3]
                m = (al > 0) & (r > RED_MIN) & (r - g > RED_OVER_GREEN) & (r - b_ > RED_OVER_BLUE) & (g < GREEN_MAX)
                luma = np.rint(0.2126 * r + 0.7152 * g + 0.0722 * b_).astype(int)
                for c in range(3):
                    px[..., c] = np.where(m, luma, px[..., c])
                greyed = int(m.sum())
                part = Image.fromarray(px.astype(np.uint8), 'RGBA')
            if like is None:
                # along: the one length's middle on the canvas' middle; across: the head's own middle (the paint's weight
                # in the foremost HEAD_SHARE of the length: the beak and the head, which no wing covers) on the middle row
                head = np.array(part)[:, round(part.width * (1 - HEAD_SHARE)):, 3]
                _, my = rookery.weight_middle(head)
                ox, oy = round((cv['width'] - part.width) / 2), round(cv['height'] / 2 - my)
            else:
                # a turned or bent crow: the weight of its whole paint on the canvas' middle
                mx, my = rookery.weight_middle(np.array(part)[:, :, 3])
                ox, oy = round(cv['width'] / 2 - mx), round(cv['height'] / 2 - my)
            if ox < 0 or oy < 0 or ox + part.width > cv['width'] or oy + part.height > cv['height']:
                print(f'{name}: does not fit the canvas ({ox},{oy},{part.width},{part.height})', file=sys.stderr)
                bad += 1
            canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            canvas.paste(part, (ox, oy))
            canvas.save(os.path.join(HERE, 'keys', name + '.png'), optimize=True)
            index[name] = {'sheet': 'original/' + sheet, 'sheetSha256': sha, 'sheetBox': list(box), 'factor': round(factor, 5), 'box': [ox, oy, part.width, part.height]}
            if like is not None:
                index[name]['scaledAs'] = like
            if name in grey:
                index[name]['greyedPx'] = greyed
    json.dump({'canvas': cv, 'sheets': sheets, 'keys': index}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    print('; '.join(f"{k} factor {v['factor']} box {v['box']}" for k, v in index.items()) + '; one length ' + ', '.join(str(s['lengthPx']) for s in sheets.values()) + ' px; left out ' + ', '.join(str(len(s['leftOut'])) for s in sheets.values()))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
