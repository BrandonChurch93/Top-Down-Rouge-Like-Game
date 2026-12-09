#!/usr/bin/env python3
"""Cuts the sheets the picture tool returned (original/, bytes untouched) into one file a key (keys/).

Run from the repository's root or from this folder: python3 assets-src/body-la1-powder-badger/cut-keys.py

What it does, and nothing else:
  1. reads keys.json: which key stands where on each sheet, left to right ('cal' is the scale figure,
     'unused' a pose of a kept sheet that is no key);
  2. splits a sheet into its poses at the columns that hold no paint (alpha), so nothing is cut by eye;
  3. scales the whole sheet by one factor, so that its first pose (asked as an unchanged copy of the Powder-Badger of EN4, EN4-3)
     is as tall as the scale this part keeps for it (keys.json, reference.heightPx): one scale a sheet, the
     same Badger in every key;
  4. sets each key on one canvas with its feet on one line and the middle of its stance on one column,
     so the code can swap key for key without a jump. The stance is read on the body alone (the largest
     island of paint), so a keg or a cap that has left him does not move it; where a thing
     stands on the ground beside the boots, keys.json names the boots' own columns on the sheet (`stance`),
     or the ground line's row where a pose lies below its neighbours (`ground`); the keys of a clip keys.json
     names `steady` (the walk) stand by their upper body where it stands over the boots on the mean of the clip's keys;
  5. writes keys/<name>.png and keys/index.json (the box of the paint, the factor, the sheet, its sha256);
  6. lays what keys.json names in `laid` (THE KEG OF THE DEATH, O2024, the lead's order of Dec 8, 2026, 5:59 AM MT: the
     keg his death's last key slumps over stood in neither key before it). A thing is cut from a key of his own that
     holds it WHOLE and apart from him (`of`; the island of paint that holds the point `at` of that key's canvas, less
     the boxes of `leaveOut`: the flame of its fuse), turned (`turn`, degrees, counter-clockwise), scaled (`scale`) and
     laid OVER the key with the middle of its lowest row on `foot`. No pixel of the key's own paint is changed where the
     thing does not lie; keys/index.json says on such a key what was laid, of which key, of which sheet and where.
HIS STRONGER FORM (EN9, EN9-3: one great barrel on his back): the scale figure of its sheets (keys.json `byBody`) is the
pose of EN9-3, taller than EN4-3 by its barrel and its fuses, so such a sheet is scaled by the height of his BODY, the
cap's top to the ground: the top of the paint in the first column right of the greatest leap down of the figure's top
(`body_top`: where the barrel ends and the cap shows). What a body's height is at the part's scale is measured, not
typed: on the approved crop of EN4-3 (passed-in/, keys.json `reference.crop`) the top of the paint within the cap's own
columns (`reference.cap`), over the crop's whole height, times `reference.heightPx`.
No colour is changed and nothing is painted in but what `laid` names, which is the tool's own paint of another key of
his; the only paint left out is a stray mark of the tool that is no part of a figure, named by its box in keys.json
(`leaveOut`).
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 24      # a column or a row "holds paint" above this alpha
GAP_MIN = 6         # empty columns that part two poses
BODY_MIN = 5000     # an island of paint larger than this is a body
SPAN = 0.03         # the share of a figure's width across which a leap of its top is read
LEAP = 0.12         # the top of a figure leaps by more than this share of its height where the great barrel ends and the cap shows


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
    """The row of the cap's top on a figure with the great barrel on its back: right of the greatest leap down of its top."""
    h = pa.shape[0]
    tops = [int(np.argmax(pa[:, x] > ALPHA_MIN)) if (pa[:, x] > ALPHA_MIN).any() else None for x in range(pa.shape[1])]
    # the leap is read across SPAN of the figure's width, so an edge that slants over a few columns is one leap; the
    # first column that holds the greatest leap stands just right of it, on the cap
    span = max(2, round(SPAN * len(tops)))
    best, at = 0, None
    for x in range(span, len(tops)):
        if tops[x] is not None and tops[x - span] is not None and tops[x] - tops[x - span] > best:
            best, at = tops[x] - tops[x - span], x
    if at is None or best < LEAP * h:
        raise SystemExit('the scale figure holds no great barrel: no leap of its top was found')
    return tops[at]


def body_px(spec):
    """The height of his body (the cap's top to the ground) at the part's scale, measured on the approved crop of EN4-3."""
    ref = spec['reference']
    a = np.array(Image.open(os.path.join(HERE, ref['crop'])).convert('RGBA'))[:, :, 3]
    rows = np.where((a > ALPHA_MIN).sum(axis=1) > 0)[0]
    x0, x1 = ref['cap']
    cap = np.where((a[:, x0:x1] > ALPHA_MIN).sum(axis=1) > 0)[0]
    return ref['heightPx'] * (int(rows[-1]) + 1 - int(cap[0])) / (int(rows[-1]) + 1 - int(rows[0]))


def upper(pa):
    """The middle column of the upper body: of the upper half of the paint's rows."""
    rows_b = np.where((pa > ALPHA_MIN).sum(axis=1) > 0)[0]
    half = pa[rows_b[0]:rows_b[0] + (rows_b[-1] + 1 - rows_b[0]) // 2, :]
    xs = np.where((half > ALPHA_MIN).sum(axis=0) > 0)[0]
    return (int(xs[0]) + int(xs[-1]) + 1) / 2


def lay(spec, index):
    """Step 6: lays on a key the thing keys.json names for it in `laid`, cut whole from another key of his."""
    from scipy import ndimage as nd
    bad = 0
    for name, how in spec.get('laid', {}).items():
        if name == 'note':
            continue
        if name not in index or how['of'] not in index or how['of'] in spec['laid']:
            print(f'{name}: laid of {how["of"]}, which is no key cut here or is itself laid on', file=sys.stderr)
            bad += 1
            continue
        src = np.array(Image.open(os.path.join(HERE, 'keys', how['of'] + '.png')).convert('RGBA'))
        lab, _ = nd.label(src[:, :, 3] > ALPHA_MIN)
        ax, ay = how['at']
        own = lab[ay, ax]
        if own == 0:
            print(f'{name}: the point {how["at"]} of {how["of"]} holds no paint', file=sys.stderr)
            bad += 1
            continue
        if nd.sum(np.ones_like(lab), lab, own) > BODY_MIN * 4:
            print(f'{name}: the island at {how["at"]} of {how["of"]} is a body: the thing does not stand apart there', file=sys.stderr)
            bad += 1
            continue
        src[lab != own] = 0
        for (bx0, by0, bx1, by1) in how.get('leaveOut', []):
            src[by0:by1, bx0:bx1] = 0
        ys, xs = np.where(src[:, :, 3] > 0)
        cut = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        # turned and scaled on colour multiplied by its alpha, so no dark rim is drawn in from the clear ground
        thing = Image.fromarray(src, 'RGBA').crop(cut).convert('RGBa')
        if how.get('turn'):
            thing = thing.rotate(how['turn'], resample=Image.BICUBIC, expand=True)
        if how.get('scale', 1) != 1:
            thing = thing.resize((max(1, round(thing.width * how['scale'])), max(1, round(thing.height * how['scale']))), Image.LANCZOS)
        thing = thing.convert('RGBA')
        thing = thing.crop(thing.getbbox())
        fx, fy = how['foot']
        ox, oy = round(fx - thing.width / 2), fy - thing.height
        path = os.path.join(HERE, 'keys', name + '.png')
        key = Image.open(path).convert('RGBA')
        if ox < 0 or oy < 0 or ox + thing.width > key.width or oy + thing.height > key.height:
            print(f'{name}: the thing laid does not fit the canvas ({ox},{oy},{thing.width},{thing.height})', file=sys.stderr)
            bad += 1
            continue
        over = Image.new('RGBA', key.size, (0, 0, 0, 0))
        over.paste(thing, (ox, oy))
        Image.alpha_composite(key, over).save(path, optimize=True)
        index[name]['laid'] = {'of': how['of'], 'sheet': index[how['of']]['sheet'], 'sheetSha256': index[how['of']]['sheetSha256'],
                               'cut': list(cut), 'turn': how.get('turn', 0), 'scale': how.get('scale', 1),
                               'box': [ox, oy, thing.width, thing.height]}
    return bad


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    ref_h = spec['reference']['heightPx']
    ref_body = body_px(spec) if spec.get('byBody') else None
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
        cal = boxes[names.index('cal')]
        if sheet in spec.get('byBody', []):
            cal_a = np.array(parts[names.index('cal')][1])[:, :, 3]
            factor = ref_body / (cal_a.shape[0] - body_top(cal_a))
        else:
            factor = ref_h / (cal[3] - cal[1])
        for name, ((x0, y0, x1, y1), part) in zip(names, parts):
            if name == 'cal' or name == 'unused':
                continue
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
            elif name.rsplit('-', 1)[0] in spec.get('steady', []):
                # A clip whose keys keep one upper body and differ in the legs alone (the walk): the upper body
                # stands in every key where it stands, on the mean of the clip's own keys, over the boots, so the
                # body does not shake from key to key as the boots change places. (The scale figure is no measure
                # here: its paw rests on a keg on the ground, which its boots' rows hold too.)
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
                           'factor': round(factor, 5), 'box': [ox, oy, w, h], 'stance': round(float(stance), 1)}
            if turned:
                index[name]['mirrored'] = True
    bad += lay(spec, index)
    json.dump({'canvas': cv, 'keys': index}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    print(f'{len(index)} keys written, {sum(1 for k in index.values() if "laid" in k)} of them laid on')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
