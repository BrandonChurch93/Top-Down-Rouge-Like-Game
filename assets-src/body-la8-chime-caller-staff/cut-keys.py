#!/usr/bin/env python3
"""Cuts the sheet the picture tool returned (original/, bytes untouched) into one file a key (keys/), and plants
the staff in the keys the tool drew unplanted.

Run from the repository's root or from this folder: python3 assets-src/body-la8-chime-caller-staff/cut-keys.py

What it does, and nothing else:
  1. reads keys.json: which key stands where on the sheet, left to right ('cal' is the scale figure);
  2. splits the sheet into its pictures at the columns that hold no paint (alpha), so nothing is cut by eye;
  3. scales the whole sheet by one factor, so that its first picture (asked as an unchanged copy of the staff of
     EN94-4) is as tall as the staff is by cut-approved.py (keys.json, reference.heightPx);
  4. sets each key on one canvas with its lowest paint on one line and its axis on one column, so the code can
     swap key for key without a jump. The axis of a key that stands (keys.json, axis.shaft) is the middle of its
     paint's weight over a band of the bare shaft (BAND, shares of the staff's length above the key's lowest
     paint); rays, arcs, sparks and a head that tips over do not move it. The axis of a key with nothing standing
     (axis.foot) is the middle of the weight of its lowest rows (FOOT);
  5. THE PLANTING, a composing of pictures in hand and no take: the tool drew the chips of marble and the cracks
     round the foot in `windup-1` and in the three keys of the break, and drew the keys named in keys.json,
     `plant`, with the spear-point bare on the ground line: a staff that is planted, pulls free for four keys and
     is planted again. The foot of `windup-1` (its rows from the lowest up to the first row, above the widest row
     under the band of the bare shaft, where the paint is no wider than WIDE times the bare shaft: the chips, the
     cracks and the point between them) is laid over the
     same rows of each of those keys, whole rows, on the common axis and line;
  6. writes keys/<name>.png and keys/index.json (the box of the paint, the factor, the sheet, its sha256, and
     for a planted key the rows laid in).
No colour is changed and nothing else is painted in or out.
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 24        # a column or a row "holds paint" above this alpha
GAP_MIN = 3           # empty columns that part two pictures
BAND = (0.16, 0.30)   # the band of the bare shaft, in shares of the staff's length above the lowest paint
FOOT = 0.06           # the lowest rows of a key with nothing standing, the same share
WIDE = 1.5            # the foot ends where the paint is no wider than this many shafts


def runs(mask, gap):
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


def centre(alpha_rows):
    weight = alpha_rows.astype(float).sum(axis=0)
    return float((weight * (np.arange(weight.size) + 0.5)).sum() / weight.sum())


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    ref_h = spec['reference']['heightPx']
    os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
    index, made, bad = {}, {}, 0
    for sheet, names in spec['sheets'].items():
        path = os.path.join(HERE, 'original', sheet)
        sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
        im = Image.open(path).convert('RGBA')
        a = np.array(im)[:, :, 3]
        cols = [c for c in runs((a > ALPHA_MIN).sum(axis=0) > 1, GAP_MIN) if c[1] - c[0] > 40]
        if len(cols) != len(names):
            sys.exit(f'{sheet}: {len(cols)} pictures found, {len(names)} named')
        boxes = []
        for (x0, x1) in cols:
            rows = np.where((a[:, x0:x1] > ALPHA_MIN).sum(axis=1) > 1)[0]
            boxes.append((x0, int(rows[0]), x1, int(rows[-1]) + 1))
        cal = boxes[names.index('cal')]
        factor = ref_h / (cal[3] - cal[1])
        for name, (x0, y0, x1, y1) in zip(names, boxes):
            if name == 'cal':
                continue
            part = im.crop((x0, y0, x1, y1))
            w, h = max(1, round(part.width * factor)), max(1, round(part.height * factor))
            part = part.resize((w, h), Image.LANCZOS)
            pa = np.array(part)[:, :, 3]
            if name in spec['axis']['shaft']:
                lo, hi = h - round(BAND[1] * ref_h), h - round(BAND[0] * ref_h)
                axis = centre(pa[lo:hi])
            elif name in spec['axis']['foot']:
                axis = centre(pa[h - round(FOOT * ref_h):])
            else:
                sys.exit(f'{name}: keys.json names no axis for it')
            ox, oy = round(cv['footX'] - axis), cv['footY'] - h
            canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            canvas.paste(part, (ox, oy))
            if ox < 0 or oy < 0 or ox + w > cv['width']:
                print(f'{name}: does not fit the canvas ({ox},{oy},{w},{h})', file=sys.stderr)
                bad += 1
            made[name] = canvas
            index[name] = {'sheet': 'original/' + sheet, 'sheetSha256': sha, 'sheetBox': [x0, y0, x1, y1],
                           'factor': round(factor, 5), 'box': [ox, oy, w, h]}
    # 5. the planting
    src = np.array(made[spec['plant']['from']])
    alpha = src[:, :, 3] > ALPHA_MIN
    lo, hi = cv['footY'] - round(BAND[1] * ref_h), cv['footY'] - round(BAND[0] * ref_h)
    shaft = float(np.median(alpha[lo:hi].sum(axis=1)))
    low = cv['footY'] - round(BAND[0] * ref_h)
    top = low + int(np.argmax(alpha[low:cv['footY']].sum(axis=1)))
    while top > 0 and alpha[top - 1].sum() > WIDE * shaft:
        top -= 1
    for name in spec['plant']['keys']:
        px = np.array(made[name])
        seam = int(np.abs(px[top - 1, :, 3].astype(int) - src[top - 1, :, 3].astype(int)).__gt__(64).sum())
        px[top:cv['footY']] = src[top:cv['footY']]
        made[name] = Image.fromarray(px, 'RGBA')
        box = made[name].getchannel('A').point(lambda v: 255 if v > ALPHA_MIN else 0).getbbox()
        index[name]['box'] = [box[0], box[1], box[2] - box[0], box[3] - box[1]]
        index[name]['planted'] = {'from': spec['plant']['from'], 'rows': [int(top), cv['footY']], 'shaftPx': shaft, 'seamPxApart': seam}
    for name, canvas in made.items():
        canvas.save(os.path.join(HERE, 'keys', name + '.png'), optimize=True)
    json.dump({'canvas': cv, 'keys': index}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    print(f'{len(index)} keys written; the foot is rows {top} to {cv["footY"]}, the shaft {shaft:g} px wide; the seam row differs by ' + ', '.join(f"{index[n]['planted']['seamPxApart']} px ({n})" for n in spec['plant']['keys']))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
