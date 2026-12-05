#!/usr/bin/env python3
"""Cuts the sheets the picture tool returned (original/, bytes untouched) into one file a key (keys/).

The Battering Rammer's (`enemy_la1_battering_rammer`, EN2-2). /root/bodies_builder's cut-keys.py of the Gargoyle
Hound (assets-src/body-la1-gargoyle-hound/ at 977a6dbb), its rules unchanged, so that a regular painted by the
giants' painter is cut as the bodies' builder's own are; what parts from it is said where it stands.

Run from the repository's root or from this folder: python3 assets-src/body-la1-battering-rammer/cut-keys.py

What it does, and nothing else:
  1. reads keys.json: which key stands where on each sheet, left to right ('cal' is the scale figure,
     'unused' a pose of a kept sheet that is no key);
  2. splits a sheet into its poses at the columns that hold no paint (alpha), so nothing is cut by eye;
  3. scales the whole sheet by one factor, so that its first pose (asked as an unchanged copy of EN2-2)
     is as long, rear heel to helmet's point, as EN2-2's lunge on the approved sheet (keys.json,
     reference.lengthPx): one scale a sheet and ONE factor of the body for all its keys (the lead's ruling of
     Dec 4, 2026, 9:21 AM MT: "ONE factor for all 27 keys, from EN2-2's lunge length (a body never changes its
     scale between clips; the charge's keys are the lunge itself)"), the same man in every key;
  4. sets each key on one canvas with its lowest paint on one line and the middle of its paint's weight
     (the mean column of its alpha) on one column, so the code can swap key for key without a jump: his
     legs part far in the lunge and close in the walk, so the middle of his stance would throw the body to and fro;
  5. writes keys/<name>.png and keys/index.json (the box of the paint, the factor, the sheet, its sha256).
No colour is changed and nothing is painted in or out.
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 24      # a column or a row "holds paint" above this alpha
GAP_MIN = 6         # empty columns that part two poses


def runs(mask, gap):
    """Spans of true values, joined across gaps shorter than `gap`."""
    out, start, last = [], None, None
    for i, v in enumerate(mask):
        if v:
            if start is None:
                start = i
            elif i - last > gap:
                out.append((start, last + 1))
                start = i
            last = i
    if start is not None:
        out.append((start, last + 1))
    return out


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    ref_len = spec['reference']['lengthPx']
    os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
    index = {}
    bad = 0
    for sheet, names in spec['sheets'].items():
        path = os.path.join(HERE, 'original', sheet)
        raw = open(path, 'rb').read()
        sha = hashlib.sha256(raw).hexdigest()
        im = Image.open(path).convert('RGBA')
        a = np.array(im)[:, :, 3]
        cols = runs((a > ALPHA_MIN).sum(axis=0) > 1, GAP_MIN)
        cols = [c for c in cols if c[1] - c[0] > 40]
        parts = []
        if len(cols) == len(names):
            for (x0, x1) in cols:
                rows = np.where((a[:, x0:x1] > ALPHA_MIN).sum(axis=1) > 1)[0]
                box = (x0, int(rows[0]), x1, int(rows[-1]) + 1)
                parts.append((box, im.crop(box)))
        else:
            # Two poses share a column, or a pose has broken into pieces (the death): part them by the islands of
            # paint instead. The largest islands are the bodies; a small island joins the body nearest to it.
            from scipy import ndimage
            lab, n = ndimage.label(a > ALPHA_MIN)
            sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
            order = np.argsort(-sizes)
            bodies = sorted([int(i) + 1 for i in order[:len(names)]], key=lambda i: ndimage.center_of_mass(lab == i)[1])
            centres = [ndimage.center_of_mass(lab == i)[1] for i in bodies]
            owner = np.zeros(n + 1, dtype=int)
            for i in range(1, n + 1):
                cx = ndimage.center_of_mass(lab == i)[1] if sizes[i - 1] > 12 else -1
                owner[i] = -1 if cx < 0 else int(np.argmin([abs(cx - c) for c in centres]))
            owner[0] = -1
            own = owner[lab]
            if len(bodies) != len(names):
                print(f'{sheet}: {len(bodies)} poses found, {len(names)} named', file=sys.stderr)
                bad += 1
                continue
            for k in range(len(names)):
                m = own == k
                ys, xs = np.where(m)
                box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
                px = np.array(im.crop(box))
                px[~m[box[1]:box[3], box[0]:box[2]]] = 0
                parts.append((box, Image.fromarray(px, 'RGBA')))
        boxes = [p[0] for p in parts]
        cal = boxes[names.index('cal')]
        factor = ref_len / (cal[2] - cal[0])
        for name, ((x0, y0, x1, y1), part) in zip(names, parts):
            if name == 'cal' or name == 'unused':
                continue
            w, h = max(1, round(part.width * factor)), max(1, round(part.height * factor))
            part = part.resize((w, h), Image.LANCZOS)
            pa = np.array(part)[:, :, 3]
            weight = pa.astype(float).sum(axis=0)
            stance = float((weight * (np.arange(w) + 0.5)).sum() / weight.sum())
            ox, oy = round(cv['footX'] - stance), cv['footY'] - h
            canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            canvas.paste(part, (ox, oy))
            if ox < 0 or oy < 0 or ox + w > cv['width']:
                print(f'{name}: does not fit the canvas ({ox},{oy},{w},{h})', file=sys.stderr)
                bad += 1
            canvas.save(os.path.join(HERE, 'keys', name + '.png'), optimize=True)
            index[name] = {'sheet': 'original/' + sheet, 'sheetSha256': sha, 'sheetBox': [x0, y0, x1, y1],
                           'factor': round(factor, 5), 'box': [ox, oy, w, h]}
    json.dump({'canvas': cv, 'keys': index}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    print(f'{len(index)} keys written')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
