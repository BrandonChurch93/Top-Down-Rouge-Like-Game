#!/usr/bin/env python3
"""Cuts the sheets the picture tool returned (original/, bytes untouched) into one file a key (keys/).

Run from the repository's root or from this folder: python3 assets-src/body-la1-ogre-knight/cut-keys.py

The Boar Raider's cut (assets-src/body-la1-boar-raider/cut-keys.py) with two things of this body's own:
  - a sheet is always parted by its islands of paint, never by its empty columns: on the strike sheet a thrust
    shield stands over the next figure's columns, and on the death sheet the dropped mace is a loose piece. The
    largest islands are the figures (as many as keys.json names); a smaller island joins the figure nearest to it;
  - the keys of the sheets keys.json lists under `rearHeel` (the card's wind-up, strike and recovery) are set by the
    rear boot's heel, where the sheet's first figure has it, and not by the middle of the stance: the plan's card
    says the feet anchor does not move while the body goes forward over its front knee.
What it does, and nothing else:
  1. reads keys.json: which key stands where on each sheet, left to right ('cal' is the sheet's first figure);
  2. scales the whole sheet by ONE factor, the one that brings its first figure to the approved figure's height on
     the approved sheet (keys.json, reference.heightPx): one scale a sheet, never one key alone;
  3. sets each key on one canvas with its feet on one line, so the code can swap key for key without a jump;
  4. writes keys/<name>.png and keys/index.json (the box of the paint, the factor, the sheet, its sha256).
ONE KEY ALONE IS SCALED where keys.json says so under `toHeightOf` (the lead's ruling of Dec 6, 2026, 7:09 PM MT: key 1 of
the wind-up is cut to the height of the idle): after its sheet's one factor the key is brought to the height of the
key named, which a sheet before it gave; the index says it (`toHeightOf`, `factor` the two factors' product).
A figure named `unused` is cut off and not written (a sheet of which one key alone is taken: the wind-up's keys 1 and
3 stand on take 5, its key 2 on take 6).
No colour is changed and nothing is painted in or out.
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 24      # a pixel "holds paint" above this alpha (the Boar Raider's cut)
DUST = 12           # an island of fewer pixels is dust of the tool and joins no figure
FEET = 0.88         # the feet are the paint below this share of a figure's height (the Boar Raider's cut)
SOLE = 0.94         # the rear heel is read below this share: the soles alone, clear of a mace hung low


def feet(alpha, share):
    h = alpha.shape[0]
    xs = np.where((alpha[int(h * share):, :] > ALPHA_MIN).sum(axis=0) > 0)[0]
    return int(xs[0]), int(xs[-1]) + 1


def cut(spec, sheet, names, done):
    """The keys of one sheet on the keys' canvas: a list of (name, canvas, facts) and how many did not fit."""
    cv = spec['canvas']
    ref_h = spec['reference']['heightPx']
    path = os.path.join(HERE, 'original', sheet)
    sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    im = Image.open(path).convert('RGBA')
    a = np.array(im)[:, :, 3]
    lab, n = ndimage.label(a > ALPHA_MIN)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    order = np.argsort(-sizes)
    if n < len(names):
        print(f'{sheet}: {n} pieces found, {len(names)} named', file=sys.stderr)
        return [], 1
    bodies = sorted([int(i) + 1 for i in order[:len(names)]], key=lambda i: ndimage.center_of_mass(lab == i)[1])
    centres = [ndimage.center_of_mass(lab == i)[1] for i in bodies]
    owner = np.full(n + 1, -1, dtype=int)
    for i in range(1, n + 1):
        if sizes[i - 1] > DUST:
            owner[i] = int(np.argmin([abs(ndimage.center_of_mass(lab == i)[1] - c) for c in centres]))
    own = owner[lab]
    parts = []
    for k in range(len(names)):
        m = own == k
        ys, xs = np.where(m)
        box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        px = np.array(im.crop(box))
        px[~m[box[1]:box[3], box[0]:box[2]]] = 0
        parts.append((box, Image.fromarray(px, 'RGBA')))
    cal = parts[names.index('cal')][1]
    factor = ref_h / cal.height
    heel = sheet in spec.get('rearHeel', [])
    scaled = []
    for box, part in parts:
        w, h = max(1, round(part.width * factor)), max(1, round(part.height * factor))
        scaled.append(part.resize((w, h), Image.LANCZOS))
    ca = np.array(scaled[names.index('cal')])[:, :, 3]
    x0, x1 = feet(ca, FEET)
    back = (x0 + x1) / 2 - feet(ca, SOLE)[0]   # from the rear heel to the middle of the stance, on the first figure
    out, bad = [], 0
    for name, (box, _), part in zip(names, parts, scaled):
        if name in ('cal', 'unused'):
            continue
        like, own = spec.get('toHeightOf', {}).get('keys', {}).get(name), factor
        if like is not None:
            if like not in done:
                print(f'{name}: is cut to the height of {like}, which no sheet before {sheet} gave', file=sys.stderr)
                bad += 1
                continue
            by = done[like]['box'][3] / part.height
            part = part.resize((max(1, round(part.width * by)), done[like]['box'][3]), Image.LANCZOS)
            own = factor * by
        pa = np.array(part)[:, :, 3]
        if heel:
            stance = feet(pa, SOLE)[0] + back
        else:
            x0, x1 = feet(pa, FEET)
            stance = (x0 + x1) / 2
        ox, oy = round(cv['footX'] - stance), cv['footY'] - part.height
        canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
        canvas.paste(part, (ox, oy))
        if ox < 0 or oy < 0 or ox + part.width > cv['width']:
            print(f'{name}: does not fit the canvas ({ox},{oy},{part.width},{part.height})', file=sys.stderr)
            bad += 1
        out.append((name, canvas, {'sheet': 'original/' + sheet, 'sheetSha256': sha, 'sheetBox': list(box), 'factor': round(own, 5),
                                   'box': [ox, oy, part.width, part.height], 'setBy': 'rear heel' if heel else 'stance',
                                   **({} if like is None else {'toHeightOf': like, 'sheetFactor': round(factor, 5)})}))
    return out, bad


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
    index, bad = {}, 0
    for sheet, names in spec['sheets'].items():
        keys, wrong = cut(spec, sheet, names, index)
        bad += wrong
        for name, canvas, facts in keys:
            canvas.save(os.path.join(HERE, 'keys', name + '.png'), optimize=True)
            index[name] = facts
    json.dump({'canvas': spec['canvas'], 'keys': index}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    print(f'{len(index)} keys written')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
