#!/usr/bin/env python3
"""Cuts the sheets the picture tool returned (original/, bytes untouched) into one file a key (keys/).

Run from the repository's root or from this folder: python3 assets-src/body-la1-brigand-quarrelmaster/cut-keys.py

What it does, and nothing else:
  1. reads keys.json: which key stands where on each sheet, left to right ('cal' is the scale figure,
     'unused' a pose of a kept sheet that is no key);
  2. splits a sheet into its poses at the columns that hold no paint (alpha), so nothing is cut by eye;
  3. scales the whole sheet by one factor, so that its first pose (asked as an unchanged copy of the Quarrelmaster of EN4, EN4-2)
     is as tall as the scale this part keeps for it (keys.json, reference.heightPx): one scale a sheet, the
     same Quarrelmaster in every key;
  4. sets each key on one canvas with its feet on one line and the middle of its stance on one column,
     so the code can swap key for key without a jump. The stance is read on the body alone (the largest
     island of paint), so a crossbow that has left the hands does not move it; where a thing
     stands on the ground beside the boots, keys.json names the boots' own columns on the sheet (`stance`),
     or the ground line's row where a pose lies below its neighbours (`ground`); the keys of a clip keys.json
     names `steady` (the walk) stand by their upper body where the scale figure's stands over its own boots;
  5. writes keys/<name>.png and keys/index.json (the box of the paint, the factor, the sheet, its sha256).
No colour is changed and nothing is painted in; the only paint left out is a stray mark of the tool that is no part
of a figure, named by its box in keys.json (`leaveOut`).
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 24      # a column or a row "holds paint" above this alpha
GAP_MIN = 6         # empty columns that part two poses
BODY_MIN = 5000     # an island of paint larger than this is a body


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


def boots(pa):
    """The middle column of the boots: of the lowest 12 percent of the body's rows (the largest island of paint)."""
    from scipy import ndimage as nd
    lab2, n2 = nd.label(pa > ALPHA_MIN)
    if n2 > 1:
        big = 1 + int(np.argmax(nd.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))))
        pa = np.where(lab2 == big, pa, 0)
    rows_b = np.where((pa > ALPHA_MIN).sum(axis=1) > 0)[0]
    foot_rows = pa[int(rows_b[-1] + 1 - (rows_b[-1] + 1 - rows_b[0]) * 0.12):rows_b[-1] + 1, :]
    xs = np.where((foot_rows > ALPHA_MIN).sum(axis=0) > 0)[0]
    return (int(xs[0]) + int(xs[-1]) + 1) / 2


def upper(pa):
    """The middle column of the upper body: of the upper half of the paint's rows."""
    rows_b = np.where((pa > ALPHA_MIN).sum(axis=1) > 0)[0]
    half = pa[rows_b[0]:rows_b[0] + (rows_b[-1] + 1 - rows_b[0]) // 2, :]
    xs = np.where((half > ALPHA_MIN).sum(axis=0) > 0)[0]
    return (int(xs[0]) + int(xs[-1]) + 1) / 2


def hood_top(spec, sheet, alpha):
    """How far below the top of a scale figure's paint its hood's top stands: 0 on the sheets of his plain form (the
    hood is the top of EN4-2); on a sheet keys.json names in `hoodScale` (his stronger form: the doubled bow's upper
    limb stands above his hood on EN9-2) the first row of paint in the figure's left `share`."""
    scale = spec.get('hoodScale')
    if not scale or sheet not in scale['sheets']:
        return 0
    left = alpha[:, :int(alpha.shape[1] * scale['share'])] > ALPHA_MIN
    return int(np.where(left.any(axis=1))[0][0])


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    ref_h = spec['reference']['heightPx']
    os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
    index = {}
    bad = 0
    for sheet, names in spec['sheets'].items():
        path = os.path.join(HERE, 'original', sheet)
        raw = open(path, 'rb').read()
        sha = hashlib.sha256(raw).hexdigest()
        im = Image.open(path).convert('RGBA')
        left_out = spec.get('leaveOut', {}).get(sheet, [])
        if left_out:
            # Faint stray marks of the tool beside a figure, each named by its box in keys.json: left out of the
            # working copy only (the sheet in original/ keeps its bytes).
            px0 = np.array(im)
            for (bx0, by0, bx1, by1) in left_out:
                px0[by0:by1, bx0:bx1, 3] = 0
            im = Image.fromarray(px0, 'RGBA')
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
            # Two poses share a column (a flaring cloak over a neighbour): part them by the islands of
            # paint instead. The largest islands are the bodies; a small island joins the body nearest to it.
            from scipy import ndimage
            # The bodies are the islands of paint larger than BODY_MIN. Where two figures touch by a few faint
            # pixels of their outlines, the islands are read on the firmer paint (a higher alpha) until there is
            # one a name; every pixel of paint then goes to the body nearest to it, so no paint is left out.
            own = None
            for firm in (ALPHA_MIN, 96, 160, 224):
                lab, n = ndimage.label(a > firm)
                sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
                bodies = [i + 1 for i in range(n) if sizes[i] > BODY_MIN]
                # a thing painted apart from the pose that holds it (keys.json, `joins`): no body of its own
                held, objs = {}, ndimage.find_objects(lab)
                for j in spec.get('joins', {}).get(sheet, []):
                    bx0, by0, bx1, by1 = j['box']
                    for i in list(bodies):
                        sy, sx = objs[i - 1]
                        if sx.start >= bx0 and sy.start >= by0 and sx.stop <= bx1 and sy.stop <= by1:
                            bodies.remove(i)
                            held[i] = names.index(j['to'])
                if len(bodies) == len(names):
                    bodies.sort(key=lambda i: ndimage.center_of_mass(lab == i)[1])
                    core = np.zeros(a.shape, dtype=int)
                    for k, i in enumerate(bodies):
                        core[lab == i] = k + 1
                    for i, k in held.items():
                        core[lab == i] = k + 1
                    _, (iy, ix) = ndimage.distance_transform_edt(core == 0, return_indices=True)
                    own = np.where(a > ALPHA_MIN, core[iy, ix] - 1, -1)
                    break
            if own is None:
                print(f'{sheet}: the poses found are not the {len(names)} named', file=sys.stderr)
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
        factor = ref_h / (cal[3] - cal[1] - hood_top(spec, sheet, np.array(parts[names.index('cal')][1])[:, :, 3]))
        for name, ((x0, y0, x1, y1), part) in zip(names, parts):
            if name == 'cal' or name == 'unused':
                continue
            w, h = max(1, round(part.width * factor)), max(1, round(part.height * factor))
            part = part.resize((w, h), Image.LANCZOS)
            pa = np.array(part)[:, :, 3]
            named = spec.get('stance', {}).get(name)
            if named:
                stance = ((named[0] + named[1]) / 2 - x0) * factor
            elif name.rsplit('-', 1)[0] in spec.get('steady', []):
                # A clip whose keys keep the scale figure's upper body (the walk: the bow up, only the legs differ):
                # the upper body stands in every key where it stands over the scale figure's own boots, so the
                # body does not shake from key to key as the boots change places.
                cal_part = parts[names.index('cal')][1]
                cal_part = cal_part.resize((max(1, round(cal_part.width * factor)), max(1, round(cal_part.height * factor))), Image.LANCZOS)
                ca = np.array(cal_part)[:, :, 3]
                stance = upper(pa) - (upper(ca) - boots(ca))
            else:
                stance = boots(pa)
            ground = spec.get('ground', {}).get(name)
            ox = round(cv['footX'] - stance)
            oy = cv['footY'] - h if ground is None else cv['footY'] - round((ground - y0) * factor)
            canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            canvas.paste(part, (ox, oy))
            if ox < 0 or oy < 0 or ox + w > cv['width'] or oy + h > cv['height']:
                print(f'{name}: does not fit the canvas ({ox},{oy},{w},{h})', file=sys.stderr)
                bad += 1
            canvas.save(os.path.join(HERE, 'keys', name + '.png'), optimize=True)
            index[name] = {'sheet': 'original/' + sheet, 'sheetSha256': sha, 'sheetBox': [x0, y0, x1, y1],
                           'factor': round(factor, 5), 'box': [ox, oy, w, h], 'stance': round(float(stance), 1)}
    json.dump({'canvas': cv, 'keys': index}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    print(f'{len(index)} keys written')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
