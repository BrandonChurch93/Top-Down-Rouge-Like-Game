#!/usr/bin/env python3
"""KIT 106, AN OFFER ON A SHEET, NOTHING CUT IN: the name plate of the boss's bar with POINTED ENDS, its studs at
their own size and ONE rim, at the kept plate's own height and with a lit flat face no smaller than KIT 105's.

The lead's order of Dec 7, 2026, 12:39 PM MT: "one offer of the boss name plate at the same outer height and with a
lit face no smaller than KIT 105, that carries the pointed ends and the diamond studs of the approved picture and
ONE rim in place of the double rim ... a new cut of the kept painting if that can give it, else at most ONE
generated take, and say which."

    PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/point/make.py [--check]

WHICH: A NEW CUT OF THE KEPT PAINTING BY CODE, no call of a picture tool. Makes
`plate.boss_name.point.not_approved.png`, `trial.json` and `edges.json` of this folder from the record's picture of
`plate.boss_name` (assets-src/ui-kit/original/, which stays as it came) by the numbers of `cut.json`.

WHAT IS THE PAINTING'S AND WHAT THE CODE LAYS ANEW (said on the sheet too):
 (1) THE FIELD (every column between the two ends, `cap` columns in from each): EVERY PX IS A PX OF THE SAME COLUMN
     OF THE TAKE (held below). Rows left out and rows laid again, none painted, mixed or stretched:
     - ONE RIM: of the take's bevelled rim the code keeps the dark outline, the gold rows about its light (`rim`)
       and the black line under it (`line`); the bevel's dark half and the thin inner gold line over the lower rim
       are left out.
     - THE FACE: the rows of the flat face within `within` levels of its own light stay where they are; over and
       under them the same rows lie again, mirrored at the first and the last of them, so each lies beside its own
       neighbour. No soft shade stands under the rims (as in KIT 105 between the studs).
 (2) THE ENDS (`cap` columns each), LAID ANEW BY CODE of the take's own px: the outline is a POINT, two slants of
     one px over for one px down that meet at the middle row. Along the top and the bottom the rows are the field's.
     Across each slant the same rim rows are laid by their distance from the slant, and a px that stands between
     two rows is their mix by its share (the only mixed px of the offer: without it a slant would be a stair); the
     outer edge of a slant is thinned the same way (alpha). The face of an end is the field's, mirrored at the
     end's last column.
 (3) THE STUDS: each of the take's two studs with its dark ring, px for px, as a disc moved toward the middle so
     that it stands inside the point (the disc's last px thinned at its edge).

A WORKING PICTURE, NOT APPROVED: in no register, no pack, no layout. Reads no clock and no random number.
"""
import importlib.util
import io
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
SRC = HERE.parent
ROOT = SRC.parents[1]
STATUS = 'not approved'
HALF = 0.5          # the middle of a px
ROOT2 = math.sqrt(2.0)


def helper():
    """The third screens helper's measure of a plate's face, read as it stands (never written by the kit)."""
    spec = importlib.util.spec_from_file_location('part_edges', ROOT / 'tests/ui/fit/part-edges.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def span(first, last):
    """The rows from `first` to `last`, both of them, up or down."""
    return list(range(first, last + 1)) if first <= last else list(range(first, last - 1, -1))


def rows_of(side):
    """The rows of one rim from the outer edge inward: outline, gold, black line."""
    line = span(*side['line']) if 'line_step' not in side else list(range(side['line'][0], side['line'][1] - 1, -side['line_step']))
    return span(*side['edge']) + span(*side['rim']) + line


def make(im, numbers, edges):
    a = np.asarray(im).astype(np.float64)
    high, wide = a.shape[:2]
    cap = numbers['cap']
    light = lambda y: float(np.median((a[y, cap:wide - cap, :3] * np.array(edges.LIGHT)).sum(1)))
    lights = [light(y) for y in range(high)]
    upper, lower = rows_of(numbers['upper']), rows_of(numbers['lower'])
    # the face's own light: the median of the rows between the two black lines' inner thirds
    inner = range(upper[-1] + 1, lower[-1])
    third = len(inner) // 3
    own = float(np.median([lights[y] for y in list(inner)[third:-third]]))
    first = next(y for y in inner if lights[y] >= own - numbers['within'])
    last = next(y for y in reversed(inner) if lights[y] >= own - numbers['within'])
    top, foot = len(upper), high - len(lower)          # the face of the offer: rows top .. foot - 1
    def face_row(y):
        if y < first: return first + (first - 1 - y)
        if y > last: return last - (y - last - 1)
        return y
    rowmap = upper + [face_row(y) for y in range(top, foot)] + lower[::-1]
    if not all(first <= r <= last for r in rowmap[top:foot]): raise SystemExit('point: the flat face has too few rows to lie again once over and once under itself')
    # (1) THE FIELD AND THE TOP AND BOTTOM OF THE ENDS: rows of the same column
    out = a[rowmap, :, :].copy()
    # the columns an end reads: the field's, mirrored at the end's last column
    xs = np.arange(wide)
    xs[:cap] = 2 * cap - 1 - xs[:cap]
    xs[wide - cap:] = 2 * (wide - cap) - 1 - xs[wide - cap:]
    out = out[:, xs, :]
    # (2) THE SLANTS
    mid = high / 2.0
    U = np.stack([a[r] for r in upper])                # rim rows by the column of the take
    L = np.stack([a[r] for r in lower])
    mixed = np.zeros((high, wide), bool)
    for x in list(range(cap)) + list(range(wide - cap, wide)):
        ex = (x + HALF) if x < cap else (wide - x - HALF)          # how far the px stands in from its end
        for y in range(high):
            up = y + HALF < mid
            ey = (y + HALF) if up else (high - y - HALF)           # how far from its own side (top or bottom)
            slant = (ex + ey - mid) / ROOT2                        # how far inside its slant
            if slant >= ey: continue                               # nearer the top or the bottom: the row as it lies
            prof = U if up else L
            n = prof.shape[0]
            t = slant - HALF
            src_x = xs[x]
            face = a[rowmap[y] if top <= y < foot else (first if up else last), src_x]
            def at(k):
                return prof[min(max(k, 0), n - 1), src_x] if k < n else face
            k = math.floor(t)
            share = t - k
            px = at(k) * (1 - share) + at(k + 1) * share if t > 0 else at(0).copy()
            cover = min(max(slant + HALF, 0.0), 1.0)
            px = px.copy(); px[3] = px[3] * cover
            if cover <= 0: px[:] = 0
            out[y, x] = px
            mixed[y, x] = True
    # (3) THE STUDS
    sx, sy = numbers['stud']['at']
    radius, to = numbers['stud']['radius'], numbers['stud']['to']
    reach = int(math.ceil(radius)) + 1
    studs = []
    for from_x, to_x in ((sx, to), (wide - 1 - sx, wide - 1 - to)):
        for dy in range(-reach, reach + 1):
            for dx in range(-reach, reach + 1):
                r = math.hypot(dx, dy)
                cover = min(max(radius - r + HALF, 0.0), 1.0)
                if cover <= 0: continue
                y, x = sy + dy, to_x + dx
                out[y, x] = a[sy + dy, from_x + dx] * cover + out[y, x] * (1 - cover)
                mixed[y, x] = cover < 1 or mixed[y, x]
        studs.append((from_x, to_x))
    offer = Image.fromarray(np.clip(np.rint(out), 0, 255).astype(np.uint8), 'RGBA')
    return offer, {'upper': upper, 'lower': lower, 'first': first, 'last': last, 'top': top, 'foot': foot, 'own': own, 'mixed': mixed, 'studs': studs, 'rowmap': rowmap}


def png(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return b.getvalue()


def read(im, caps, edges):
    row = {'caps': caps}
    face, _ = edges.plate(im, row)
    if face is None: return None, None, None
    return face, edges.flat(im, face, row), edges.flat_ends(im, face, row)


def main():
    check = '--check' in sys.argv
    numbers = json.loads((HERE / 'cut.json').read_text())
    kit = json.loads((SRC / 'kit.json').read_text())
    of = numbers['of']
    base = kit['rows'][of].get('record_row', kit['rows'][of])      # the record's picture (KIT 105: `record_row`)
    faults = []
    im = Image.open(SRC / base['original']).convert('RGBA')
    if list(im.size) != base['size']: faults.append(f'{of}: its original is not of the size kit.json says')
    edges = helper()
    offer, m = make(im, numbers, edges)
    a, o = np.asarray(im), np.asarray(offer)
    high, wide = a.shape[:2]
    cap, sx, sy, radius, to = numbers['cap'], *numbers['stud']['at'], numbers['stud']['radius'], numbers['stud']['to']
    # the field: every px a px of the same column of the take, and of the row the make says
    field = slice(cap, wide - cap)
    if not (o[:, field] == a[m['rowmap']][:, field]).all(): faults.append('a px of the field is not the px of its own column and of the row the cut names')
    # the rim: its gold rows hold the lightest row of the take's rim on each side; its line rows the darkest between rim and face
    lights = [float(np.median((a[y, field, :3] * np.array(edges.LIGHT)).sum(1))) for y in range(high)]
    took = {}
    for name, rows, side in (('upper', m['upper'], numbers['upper']), ('lower', m['lower'], numbers['lower'])):
        rim = span(*side['rim'])
        between = sorted((span(*side['edge'])[-1], span(*side['line'])[0] if 'line_step' not in side else side['line'][0]))
        thick = list(range(between[0] + 1, between[1]))             # the take's rim: its rows between the outline and the black line
        if max(thick, key=lambda y: lights[y]) not in rim: faults.append(f'the {name} rim does not hold the lightest row of the take\'s rim')
        if not set(rim) < set(thick): faults.append(f'the {name} rim is not rows of the take\'s rim, and fewer')
        took[name] = (len(rim), len(thick))
    # the studs: the disc's inner px are the take's, px for px, moved
    reach = int(radius) - 1
    for from_x, to_x in m['studs']:
        for dy in range(-reach, reach + 1):
            for dx in range(-reach, reach + 1):
                if math.hypot(dx, dy) <= radius - 1 and not (o[sy + dy, to_x + dx] == a[sy + dy, from_x + dx]).all():
                    faults.append(f'the stud moved to column {to_x} is not px for px the take\'s'); break
            else: continue
            break
    # left and right alike in shape: the alpha of the offer is its own mirror
    if not ((o[:, :, 3] > 0) == (o[:, ::-1, 3] > 0)).all(): faults.append('the outline is not its own mirror')
    name = numbers['name']
    caps = [to + int(math.ceil(radius)) + 1] * 2
    oface, oflat, oends = read(offer, caps, edges)
    bface, bflat, _ = read(im, base['caps'], edges)
    if oface is None or oflat is None: faults.append('the offer\'s lit flat face cannot be told by the helper\'s measure')
    data = png(offer)
    path = HERE / f'{name}.png'
    trial = {
        'note': 'KIT 106, an offer on a sheet, nothing cut in: the row of the kit\'s trial of the painter (tests/world/kit/stills.mjs --trial). A WORKING PICTURE, NOT APPROVED. Written by point/make.py.',
        'parts': {name: {'file': f'trial/{name}.png', 'size': list(offer.size), 'frame': {'x': 0, 'y': 0, 'w': offer.width, 'h': offer.height}, 'kind': 'plate', 'caps': caps, 'status': STATUS, 'from': f'assets-src/ui-kit/point/{name}.png'}},
    }
    text = json.dumps(trial, indent=1) + '\n'
    edge = {'size': list(offer.size)}
    paint, paint_rows = edges.piece(offer)
    if paint is not None: edge['paint'] = paint
    if paint_rows is not None: edge['paint_rows'] = paint_rows
    face_o, face_rows = edges.plate(offer, {'caps': caps})
    if face_o is not None: edge['face'] = face_o
    if face_rows is not None: edge['face_rows'] = face_rows
    if oflat is not None: edge['flat'] = oflat
    if oends is not None: edge['flat_ends'] = oends
    edge_text = json.dumps({'note': 'KIT 106: the row src/ui/part-edges.json would carry of the picture whole, by the third screens helper\'s own functions (read, never written). Written by point/make.py.', 'row': edge}, indent=1) + '\n'
    if check:
        if not path.exists() or path.read_bytes() != data: faults.append(f'{name}.png is not what {base["original"]} gives now')
        if not (HERE / 'trial.json').exists() or (HERE / 'trial.json').read_text() != text: faults.append('trial.json is not what the make writes now')
        if not (HERE / 'edges.json').exists() or (HERE / 'edges.json').read_text() != edge_text: faults.append('edges.json is not what the make writes now')
    else:
        path.write_bytes(data)
        (HERE / 'trial.json').write_text(text)
        (HERE / 'edges.json').write_text(edge_text)
    lit_take = high - bflat[0] - bflat[1]
    lit_offer = (high - oflat[0] - oflat[1]) if oflat else 0
    print(f'point: the take {base["original"]} {wide} x {high}: lit flat face {lit_take} rows ({100 * lit_take / high:.1f} %) by the helper\'s measure; its own light {m["own"]:.1f}, rows {m["first"]}..{m["last"]} within {numbers["within"]} of it')
    print(f'point: ONE RIM: over, rows {m["upper"]} of the take ({len(m["upper"])} rows of the offer); under, rows {m["lower"][::-1]} ({len(m["lower"])} rows); the face of the offer rows {m["top"]}..{m["foot"] - 1} ({m["foot"] - m["top"]} rows); rows kept of the take\'s rim: {took["upper"][0]} of {took["upper"][1]} over, {took["lower"][0]} of {took["lower"][1]} under')
    print(f'point: {name}.png {offer.width} x {offer.height}: the field (columns {cap}..{wide - cap - 1}) px for px of the take\'s own columns; {int(m["mixed"].sum()):,} px of the two ends laid by the slants and the studs\' edges ({100 * m["mixed"].sum() / (wide * high):.2f} % of the picture); caps {caps}')
    if oflat: print(f'point: the offer by the helper\'s measure: face {oface}, lit flat face rows {oflat[0]}..{high - 1 - oflat[1]} ({lit_offer} rows, {100 * lit_offer / high:.1f} % of its height), flat_ends {oends}')
    print(f'point: the same height as the take: the studs are the take\'s own size; {len(data):,} B on disk, {offer.width * offer.height * 4:,} B loaded whole')
    print(f'point: {"checked" if check else "made"}, {len(faults)} faults')
    for f in faults: print(f'  FAULT: {f}')
    sys.exit(1 if faults else 0)


if __name__ == '__main__': main()
