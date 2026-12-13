#!/usr/bin/env python3
"""Cuts the sheets the picture tool returned (original/, bytes untouched) into one file a key (keys/).

Run from the repository's root or from this folder: python3 assets-src/body-la1-warhorn-herald/cut-keys.py

What it does, and nothing else:
  1. reads keys.json: which key stands where on each sheet, left to right ('cal' is the scale figure,
     'unused' a pose of a kept sheet that is no key);
  2. splits a sheet into its poses at the columns that hold no paint (alpha), so nothing is cut by eye;
  3. scales the whole sheet by one factor, so that THE SOLDIER of its first pose (asked as an unchanged copy
     of EN2-1), helm to boots, is as tall as EN2-1's soldier on the approved sheet (keys.json,
     reference.soldierPx): one scale a sheet, the same man in every key. THE FIRST CHANGE of this copy beyond the
     names (the lead's ruling of Dec 4, 2026, 9:32 AM MT: the factor is from the soldier; the banner and the
     horn stand over his helm and a take draws them at other heights): the helm's top is the highest paint in
     the share of the first pose's box that keys.json names (calHelmBand), not the box's top;
  4. sets each key on one canvas with its feet on one line and, on one column, the middle of its stance (the
     bodies' builder's way) or the middle of its paint's weight, as keys.json says for its sheet (`anchor`, a
     word or a word a sheet), so the code can swap key for key without a jump. THE SECOND CHANGE (said to the
     bodies' builder, Dec 4, 2026, 10:08 AM MT; its answer: the loader reads neither keys.json nor the stance's
     column): on a passing key of the walk this man stands on the rear boot with the body ahead of it, and on
     the stance's middle his head jolts 4.9 px at the game's size from key to key (MEASURED by loop-sheet.py),
     on the paint's weight 1.6 px; the lead ruled at 10:30 AM MT that the keys are set on the middle of the
     paint's weight. MEASURED on the keys so cut (10:30 AM MT): over the 20 keys that are not the death the middle
     of his mustard skirt at the hips stands -0.7 to +5.7 px, at the game's size, from that column;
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


# PICK (the mapper's row O1780; the knight's painter's, Dec 9, 2026): NO CHANGE OF HIS KEYS. The regular Warhorn Herald
# stands under the outline judge's gate in front of a solid at the closer view (the bodies' builder's measure, 1.83 to
# 1.93 against 2.0, STATED; tests/world/bodies/closer-line.test.ts holds his record of it). The plan's line:
# game-plan/BALANCE-feel.md l.220, `Enemy body edge and contact shadow`. The keys the function below cuts are left as
# they are: his dark steel and cloth are the approved soldier's, and the edge that sets a body off a solid is the bodies'
# builder's laying, whose judge is his test. TO UNDO: on the lead's word, a take of lighter keys cut here again, or a
# broader edge in the bodies' builder's laying.
def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    ref_h = spec['reference']['soldierPx']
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
            # Two poses share a column (a raised blade over a neighbour's shield): part them by the islands of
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
        band = spec['calHelmBand'].get(sheet, spec['calHelmBand']['default'])
        cal_part = np.array(parts[names.index('cal')][1])[:, :, 3] > ALPHA_MIN
        helm = int(np.where(cal_part[:, round(band[0] * cal_part.shape[1]):round(band[1] * cal_part.shape[1])].any(1))[0][0])
        factor = ref_h / (cal[3] - cal[1] - helm)
        for name, ((x0, y0, x1, y1), part) in zip(names, parts):
            if name == 'cal' or name == 'unused':
                continue
            w, h = max(1, round(part.width * factor)), max(1, round(part.height * factor))
            part = part.resize((w, h), Image.LANCZOS)
            pa = np.array(part)[:, :, 3]
            foot_rows = pa[int(h * 0.88):, :]
            xs = np.where((foot_rows > ALPHA_MIN).sum(axis=0) > 0)[0]
            stance = (int(xs[0]) + int(xs[-1]) + 1) / 2
            anchor = spec.get('anchor')
            if (anchor.get(sheet, anchor.get('default')) if isinstance(anchor, dict) else anchor) == 'weight':
                wa = pa.astype(float).sum(axis=0)
                stance = float((wa * (np.arange(w) + 0.5)).sum() / wa.sum())
            ox, oy = round(cv['footX'] - stance), cv['footY'] - h
            canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            canvas.paste(part, (ox, oy))
            if x0 <= 0 or x1 >= im.width or y0 <= 0 or y1 >= im.height:
                print(f'{name}: touches the edge of its sheet', file=sys.stderr)
            if ox < 0 or oy < 0 or ox + w > cv['width']:
                print(f'{name}: does not fit the canvas ({ox},{oy},{w},{h})', file=sys.stderr)
                bad += 1
            canvas.save(os.path.join(HERE, 'keys', name + '.png'), optimize=True)
            index[name] = {'sheet': 'original/' + sheet, 'sheetSha256': sha, 'sheetBox': [x0, y0, x1, y1],
                           'factor': round(factor, 5), 'box': [ox, oy, w, h], 'calHelmRow': helm, 'calBox': list(cal)}
    json.dump({'canvas': cv, 'keys': index}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    print(f'{len(index)} keys written')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
