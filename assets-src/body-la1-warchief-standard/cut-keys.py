#!/usr/bin/env python3
"""Cuts the sheets the picture tool returned (original/, bytes untouched) into one file a key (keys/).

Run from the repository's root or from this folder: python3 assets-src/body-la1-warchief-standard/cut-keys.py

What it does, and nothing else:
  1. reads keys.json: which key stands where on each sheet, left to right ('cal' is the scale figure,
     'unused' a pose of a kept sheet that is no key, 'planted' the planted standard as the scale figure of a
     sheet that holds no Warchief, keys.json `scaleBy`: that sheet is scaled so its planted figure stands as tall
     as the key named there stands on the part's canvas);
  2. splits a sheet into its poses at the columns that hold no paint (alpha), so nothing is cut by eye;
  3. scales the whole sheet by one factor, so that the BODY of its first pose (asked as an unchanged copy of the
     Skull-Banner Warchief of EN5, EN5-2) is as tall as the scale this part keeps for it (keys.json,
     reference.heightPx): one scale a sheet, the standard at the Warchief's own scale in every key. The body is measured from the top of
     his fur mantle to his boots, not to the skull of the standard he holds, which the tool holds higher on one
     sheet than on another: its top is the highest paint left of the banner, and the banner begins at the first
     column where the paint's top leaps up by more than LEAP of the figure's height (`body_top`);
  4. sets each key on one canvas with its feet on one line and the middle of its stance on one column,
     so the code can swap key for key without a jump. The stance is read on the body alone (the largest
     island of paint), so a scimitar that has left his hand does not move it; where a thing
     stands on the ground beside the boots, keys.json names the boots' own columns on the sheet (`stance`),
     or the ground line's row where a pose lies below its neighbours (`ground`); the keys of a clip keys.json
     names `steady` (the walk) stand by their upper body where it stands over the boots on the mean of the clip's keys;
     a key keys.json names in `like` (one boot in the air) stands by its upper body as the named key of its sheet does;
  5. writes keys/<name>.png and keys/index.json (the box of the paint, the factor, the sheet, its sha256).
A clip whose keys do not fit the part's canvas stands on a larger one of its own, named in keys.json (`canvases`, by
the clip's name): its keys' index lines say that canvas, and make-part.py gives their frames its foot as their
anchor, so no key of the part's own canvas moves by a byte when a taller or a longer key is added.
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
LEAP = 0.12         # the paint's top leaps up by more than this share of the figure's height where the banner begins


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


def body_top(pa):
    """The row of the top of the body of a figure that holds the standard: the highest paint left of the banner."""
    h = pa.shape[0]
    tops = [int(np.argmax(pa[:, x] > ALPHA_MIN)) if (pa[:, x] > ALPHA_MIN).any() else h for x in range(pa.shape[1])]
    best = h
    for x, t in enumerate(tops):
        if best < h and best - t > LEAP * h:
            return best
        best = min(best, t)
    raise SystemExit('the scale figure holds no standard: no leap of its top was found')


def upper(pa):
    """The middle column of the upper body: of the upper half of the paint's rows."""
    rows_b = np.where((pa > ALPHA_MIN).sum(axis=1) > 0)[0]
    half = pa[rows_b[0]:rows_b[0] + (rows_b[-1] + 1 - rows_b[0]) // 2, :]
    xs = np.where((half > ALPHA_MIN).sum(axis=0) > 0)[0]
    return (int(xs[0]) + int(xs[-1]) + 1) / 2


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    larger = spec.get('canvases', {})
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
                if len(bodies) == len(names):
                    bodies.sort(key=lambda i: ndimage.center_of_mass(lab == i)[1])
                    core = np.zeros(a.shape, dtype=int)
                    for k, i in enumerate(bodies):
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
        by = spec.get('scaleBy', {}).get(sheet)
        if by:
            # A sheet that holds no Warchief (keys.json `scaleBy`): its scale figure is the planted standard itself
            # ('planted', no key), and the sheet is scaled so that figure stands as tall as the key named stands on
            # the part's canvas, cut from an earlier sheet of this list. One standard, one size, whichever sheet.
            cal = boxes[names.index('planted')]
            cal_body = cal[3] - cal[1]
            factor = index[by]['box'][3] / cal_body
        else:
            cal = boxes[names.index('cal')]
            cal_a = np.array(parts[names.index('cal')][1])[:, :, 3]
            cal_body = cal_a.shape[0] - body_top(cal_a)
            factor = ref_h / cal_body
        for name, ((x0, y0, x1, y1), part) in zip(names, parts):
            if name in ('cal', 'unused', 'planted'):
                continue
            cv = larger.get(name.rsplit('-', 1)[0], spec['canvas'])
            sheet_factor = factor
            tall = spec.get('reach', {}).get(name)
            if tall:
                # A toppled key the tool painted smaller than the planted one (keys.json `reach`): it is cut so that it
                # reaches as far from its foot as the named planted key of its own sheet stands tall over its foot, by
                # the two figures' own px on the sheet. One thing that falls: it does not change length as it lands.
                foot = spec['stance'][name]
                reach_px = x1 - (foot[0] + foot[1]) / 2
                # on a sheet scaled by its own planted figure (`scaleBy`) that figure stands for the named key
                tall_px = parts[names.index('planted' if by else tall)][1].height
                factor = sheet_factor * tall_px / reach_px
            w, h = max(1, round(part.width * factor)), max(1, round(part.height * factor))
            part = part.resize((w, h), Image.LANCZOS)
            # A pose the tool painted facing the other way is turned over (keys.json `mirror`): the game turns a
            # body over by its facing all the same, so no hand and no side is held by a key.
            turned = name in spec.get('mirror', [])
            if turned:
                part = part.transpose(Image.FLIP_LEFT_RIGHT)
            pa = np.array(part)[:, :, 3]
            named = spec.get('stance', {}).get(name)
            if named:
                stance = ((named[0] + named[1]) / 2 - x0) * factor
                if turned:
                    stance = w - stance
            elif name in spec.get('like', {}):
                # A key with one boot in the air (the stamp): its upper body stands where the named key of its own
                # sheet stands over its boots, so the stamp does not throw him a step to the side.
                other = spec['like'][name]
                op = parts[names.index(other)][1]
                op = op.resize((max(1, round(op.width * factor)), max(1, round(op.height * factor))), Image.LANCZOS)
                oa = np.array(op)[:, :, 3]
                stance = upper(pa) - (upper(oa) - boots(oa))
            elif name.rsplit('-', 1)[0] in spec.get('steady', []):
                # A clip whose keys keep one upper body and differ in the legs alone (the walk): the upper body
                # stands in every key where it stands, on the mean of the clip's own keys, over the boots, so the
                # body does not shake from key to key as the boots change places.
                clip = name.rsplit('-', 1)[0]
                offs = []
                for other, (_, op) in zip(names, parts):
                    if other.rsplit('-', 1)[0] != clip:
                        continue
                    op = op.resize((max(1, round(op.width * factor)), max(1, round(op.height * factor))), Image.LANCZOS)
                    oa = np.array(op)[:, :, 3]
                    offs.append(upper(oa) - boots(oa))
                stance = upper(pa) - sum(offs) / len(offs)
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
                           'factor': round(factor, 5), 'calBodyPx': int(cal_body), 'calPx': int(cal[3] - cal[1]), 'box': [ox, oy, w, h], 'stance': round(float(stance), 1)}
            if tall:
                index[name]['reach'] = {'as': tall, 'sheetFactor': round(sheet_factor, 5), 'tallPx': int(tall_px), 'reachPx': round(float(reach_px), 1)}
                if by:
                    index[name]['reach']['scaleBy'] = by
                factor = sheet_factor
            if turned:
                index[name]['mirrored'] = True
            if cv is not spec['canvas']:
                index[name]['canvas'] = cv
    json.dump({'canvas': spec['canvas'], 'keys': index}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    print(f'{len(index)} keys written')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
