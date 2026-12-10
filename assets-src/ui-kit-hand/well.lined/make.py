#!/usr/bin/env python3
"""The lined well of Settings as a kit piece: `well.lined`, a frame of nine parts, by script and from nothing
but the layouts' own element and two pictures of the kit. A WORKING PICTURE, not called finished before Brandon
approves the look sample (the lead's order sb1 of Dec 9, 2026, 3:02 PM MT; the look sample's line settings.172).

    python3 assets-src/ui-kit-hand/well.lined/make.py            writes well.lined.png and well.lined.json
    python3 assets-src/ui-kit-hand/well.lined/make.py --check    writes nothing; makes both again and compares;
                                                                 exit 1 when either is not what the script gives now

It reads no clock and no random number. It holds no number of its own: each is in make.json beside it, or is
read from the repo by name (the layouts' element, src/data/ui/rules.json, the kit's kit.json).

WHAT IT PAINTS (the kit builder's words of Dec 9, 2026, 3:07 PM MT, and where he says "my pick" his pick kept):
(1) THE FACE keeps the layout's colour and its alpha: the `fill` of the element named in make.json (`layout`,
    `element`) of the shape the piece is painted for. Every lined well of the game must say the same three
    (`fill`, `stroke`, `stroke_w`), or the script fails and names the one that does not. What stands behind a well stays as it is.
(2) THE RIM is the layout's `stroke`, its colour and its alpha, `stroke_w` pt wide at that shape's px per pt,
    laid over the face as the layout's own stroke lies over its fill (source over). ITS RELIEF is the kit's own
    plate's (`plate`, the row plate.lesson): the luminance of that plate's rim, row by row across its width (the
    median of the top run's columns), reduced to the rim's width by whole areas and divided by its mean, so the
    rim's mean tone stays the layout's stroke; the stroke's colour is multiplied by it, no hue is taken.
(3) THE INNER SHADE is the kit's own well's (`well`, the row well.art.field): the dark line that lies inside
    that well's rim and the rise of its face behind it, read on the top run of the picture (the median of its
    columns), px for px, as far as the slice has room inside the rim. A px of the shade is the face's own colour
    laid once more over the face, at the share that px of the kit's well is darker than the px where the shade
    ends; so the shade is none at the slice's inner edge and the middle is one flat field.
(4) THE SHAPE is the layout's box: its corners rounded by the `radius` of that shape's element. One depth from
    the edge rules every px (the rim, then the shade), so every column of the top and bottom runs is alike,
    every row of the side runs is alike, and the middle is one field: no stretch shows a seam. The script
    proves the three on the picture it made and fails by name where one does not hold.

PICKS of this script, each inside the piece (rule 24), to undo by the line named:
 (a) THE RIM LIES INSIDE THE BOX. The layout's stroke is drawn on the box's edge, half of it outside
     (src/ui/paint.ts `shape`: a stroke of the engine stands on its path); a picture cannot paint outside its
     box. To have the rim where the stroke is, the binder lays the piece half a `stroke_w` larger each way.
 (b) ONE RADIUS: that of the shape painted for (make.json `painted_for`). The computer's wells say another
     (the record says both, `radius_pt`); a frame holds one corner.
 (c) THE TOP RUN ALONE is read of both pictures, and its profile is laid round all four sides: the rim reads
     as one bead, lit from outside in. The kit's well is lit from above and its four sides differ.
 (d) THE KIT'S PX ARE TAKEN ONE FOR ONE for the shade (no scale between the well's picture and this piece).
 (e) WHERE THE RIM IS on the plate: the rows of its top slice whose colour is at least `rim_chroma_share` of
     the strongest colour there (largest channel less smallest), which must be one run of rows.
     WHERE THE DARK LINE IS on the well: read from the slice's inner edge outward, the first run of rows
     darker than `line_share` of the face at the slice's inner edge; the shade begins at its outer row.
 (f) LUMINANCE is the three channels as stored, weighted by make.json `luma` (the weights of Rec. 709).
 (g) --check compares the PICTURE BY ITS PX (size, mode and every px), not the file's bytes: the bytes of a PNG
     turn with the library that packs them and the px do not. The record is compared as written.
"""
import hashlib, json, re, sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
HAND = json.loads((HERE / 'make.json').read_text(encoding='utf-8'))
RGBA = re.compile(r'^rgba\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\)$')
WHOLE = np.iinfo(np.uint8).max


def fail(words):
    raise SystemExit(f'well.lined: {words}')


def rel(path):
    return Path(path).resolve().relative_to(ROOT).as_posix()


def ink(words, what):
    """A colour of a layout, `rgba(r,g,b,a)`: its three channels and its alpha as a share of 1."""
    m = RGBA.match(words.strip()) if isinstance(words, str) else None
    if m is None:
        fail(f'{what}: `{words}` is no rgba(r,g,b,a)')
    r, g, b, a = (float(v) for v in m.groups())
    return np.array([r, g, b]), a


def elements(layout):
    """Every element of a layout, the ones inside another too."""
    todo = list(layout.get('elements', []))
    while todo:
        el = todo.pop()
        yield el
        todo.extend(c for c in el.get('children', []) if isinstance(c, dict))


def shapes():
    return json.loads((ROOT / HAND['rules']).read_text(encoding='utf-8'))['shapes']


def wells():
    """The lined wells of the game: in every layout under the roots of make.json, each element whose name ends
    as make.json says and that is drawn by code with a line round it (it names no `part` and has a `stroke`)."""
    out = []
    for root in HAND['layout_roots']:
        for path in sorted((ROOT / root).glob('*/*.json')):
            layout = json.loads(path.read_text(encoding='utf-8'))
            if not isinstance(layout, dict) or not isinstance(layout.get('elements'), list):
                continue
            for el in elements(layout):
                if (isinstance(el.get('name'), str) and el['name'].endswith(HAND['wells_end_in']) and isinstance(el.get('box'), list)
                        and 'part' not in el and el.get('stroke') is not None):
                    out.append({'shape': layout['shape'], 'file': rel(path), 'name': el['name'], 'box': el['box'],
                                'fill': el.get('fill'), 'stroke': el.get('stroke'), 'stroke_w': el.get('stroke_w'), 'radius': el.get('radius')})
    return out


def element(shape):
    """The one element the piece is read from, of the layout of a shape."""
    path = ROOT / HAND['layout'].format(shape=shape)
    found = [el for el in elements(json.loads(path.read_text(encoding='utf-8'))) if el.get('name') == HAND['element']]
    if len(found) != 1:
        fail(f'{rel(path)} holds {len(found)} elements named `{HAND["element"]}`, not one')
    return found[0], rel(path)


def kit_picture(row_name):
    """A picture of the kit by its row of kit.json: the original, held to the row's sha256, and the row's slice."""
    kit = ROOT / HAND['kit']
    row = json.loads((kit / HAND['kit_rows']).read_text(encoding='utf-8'))['rows'].get(row_name)
    if row is None:
        fail(f'{HAND["kit"]}/{HAND["kit_rows"]} holds no row `{row_name}`')
    path = kit / row['original']
    sha = hashlib.sha256(path.read_bytes()).hexdigest()
    if sha != row['sha256']:
        fail(f'{rel(path)} is not the file the row `{row_name}` names (sha256 {sha}, the row says {row["sha256"]})')
    px = np.asarray(Image.open(path).convert('RGBA'), dtype=np.float64)
    return px, row['slice'], {'row': row_name, 'original': rel(path), 'sha256': sha}


def top_run(px, cut):
    """The top run of a frame, row by row from the outside in: the median of its columns, and its luminance."""
    run = np.median(px[:cut['top'], cut['left']:px.shape[1] - cut['right'], :3], axis=1)
    return run, run @ np.array(HAND['luma'])


def relief(rim_px):
    """Pick (e), then (2): the plate's rim, its luminance over its mean, at the rim's width."""
    px, cut, source = kit_picture(HAND['plate']['row'])
    run, light = top_run(px, cut)
    chroma = run.max(axis=1) - run.min(axis=1)
    rows = np.flatnonzero(chroma >= HAND['plate']['rim_chroma_share'] * chroma.max())
    if len(rows) == 0 or not np.array_equal(rows, np.arange(rows[0], rows[-1] + 1)):
        fail(f'the rim of `{source["row"]}` is not one run of rows: {rows.tolist()}')
    rim = light[rows]
    # Reduced by whole areas: each px of the piece's rim takes its share of every row of the plate's rim it covers.
    edges = np.linspace(0, len(rim), rim_px + 1)
    grown = np.concatenate([[0.0], np.cumsum(rim)])
    area = np.interp(edges, np.arange(len(rim) + 1), grown)
    out = np.diff(area) / np.diff(edges)
    out = out / out.mean()
    return out, {**source, 'rim_rows': [int(rows[0]), int(rows[-1])], 'relief': [round(float(v), 4) for v in out]}


def shade(room_px):
    """Pick (e), then (3): the well's dark line and the rise of its face, as shares the face is laid once more."""
    px, cut, source = kit_picture(HAND['well']['row'])
    _, light = top_run(px, cut)
    inner = len(light) - 1
    dark = light < HAND['well']['line_share'] * light[inner]
    last = next((y for y in range(inner, -1, -1) if dark[y]), None)
    if last is None:
        fail(f'`{source["row"]}` holds no dark line inside its rim')
    first = last
    while first > 0 and dark[first - 1]:
        first -= 1
    end = first + room_px
    if end > inner:
        fail(f'the shade of `{source["row"]}` from row {first} asks {room_px} rows and one more; the slice has {inner + 1}')
    out = np.clip(1 - light[first:end] / light[end], 0, 1)
    return out, {**source, 'line_rows': [int(first), int(last)], 'ends_at_row': int(end), 'shade': [round(float(v), 4) for v in out]}


def depth(wide, high, radius):
    """How deep each px's middle lies inside a box of rounded corners, in px; under 0 outside it."""
    x = np.abs(np.arange(wide) + 0.5 - wide / 2)[None, :] - (wide / 2 - radius)
    y = np.abs(np.arange(high) + 0.5 - high / 2)[:, None] - (high / 2 - radius)
    return radius - (np.minimum(np.maximum(x, y), 0) + np.hypot(np.maximum(x, 0), np.maximum(y, 0)))


def paint(wide, high, radius, rim_px, face, rim, bead, dusk):
    """The well at a size, px by px, as (1) to (4) say. `face` and `rim`: a colour and an alpha each."""
    half = 0.5
    deep = depth(wide, high, radius)
    cover = np.clip(deep + half, 0, 1)
    middles = np.arange(rim_px) + half
    tone = np.interp(deep, middles, bead)
    rim_a = rim[1] * np.clip(rim_px - deep + half, 0, 1)
    # The shade: none on the rim's last px, each of its px at that px's middle, none past its last.
    at = np.concatenate([[-half], np.arange(len(dusk)) + half, [len(dusk) + half]])
    share = np.interp(deep - rim_px, at, np.concatenate([[0.0], dusk, [0.0]]))
    face_a = 1 - (1 - face[1]) * (1 - share)
    alpha = rim_a + face_a * (1 - rim_a)
    rgb = (np.clip(rim[0][None, None, :] * tone[:, :, None], 0, WHOLE) * rim_a[:, :, None]
           + face[0][None, None, :] * (face_a * (1 - rim_a))[:, :, None]) / np.maximum(alpha, np.finfo(float).tiny)[:, :, None]
    out = np.dstack([rgb, alpha * cover * WHOLE])
    return np.rint(np.clip(out, 0, WHOLE)).astype(np.uint8)


def read():
    """Everything the piece is made of, read by name."""
    shape = HAND['painted_for']
    scale = shapes()[shape]['px_per_pt']
    el, layout = element(shape)
    face, rim = ink(el['fill'], f'{layout} `fill`'), ink(el['stroke'], f'{layout} `stroke`')
    all_wells = wells()
    # The piece stands for every lined well: each says this face, this rim and this rim's width.
    if not all_wells:
        fail('no lined well was found under the roots of make.json')
    for w in all_wells:
        for key in ('fill', 'stroke', 'stroke_w'):
            if w[key] != el[key]:
                fail(f'{w["file"]} `{w["name"]}` says `{key}` {w[key]}, the piece is read from {el[key]} ({layout})')
    slice_px, run_px = HAND['slice_px'], HAND['run_px']
    rim_px, radius = el['stroke_w'] * scale, el['radius'] * scale
    if rim_px != int(rim_px) or rim_px <= 0:
        fail(f'the rim is {rim_px} px, no whole number of px')
    rim_px = int(rim_px)
    if slice_px < radius + rim_px:
        fail(f'the slice of {slice_px} px does not hold the corner: its radius {radius} px and the rim {rim_px} px')
    bead, plate = relief(rim_px)
    dusk, well = shade(slice_px - rim_px)
    radii = {}
    for w in all_wells:
        radii.setdefault(w['shape'], set()).add(w['radius'])
    return {'shape': shape, 'scale': scale, 'layout': layout, 'el': el, 'face': face, 'rim': rim, 'slice_px': slice_px, 'run_px': run_px,
            'rim_px': rim_px, 'radius': radius, 'bead': bead, 'dusk': dusk, 'plate': plate, 'well': well, 'wells': all_wells,
            'radii': {s: sorted(r) for s, r in sorted(radii.items())}}


def prove(px, cut):
    """(4): the runs alike along their length and the middle one field, on the picture made."""
    high, wide = px.shape[:2]
    top, foot = px[:cut, cut:wide - cut], px[high - cut:, cut:wide - cut]
    left, right = px[cut:high - cut, :cut], px[cut:high - cut, wide - cut:]
    middle = px[cut:high - cut, cut:wide - cut]
    for name, run, along in (('top', top, 1), ('bottom', foot, 1), ('left', left, 0), ('right', right, 0)):
        first = run[:, :1] if along == 1 else run[:1, :]
        if not np.array_equal(run, np.broadcast_to(first, run.shape)):
            fail(f'the {name} run is not alike along its length: a stretch would show a seam')
    if not np.array_equal(middle, np.broadcast_to(middle[:1, :1], middle.shape)):
        fail('the middle is not one flat field')
    for name, turned in (('left to right', px[:, ::-1]), ('top to bottom', px[::-1]), ('about its diagonal', px.transpose(1, 0, 2))):
        if not np.array_equal(px, turned):
            fail(f'the piece is not the same turned {name}')
    return {'middle_rgba': [int(v) for v in middle[0, 0]], 'rim_rgba_from_outside': [[int(v) for v in top[y, 0]] for y in range(cut)]}


def make():
    got = read()
    side = 2 * got['slice_px'] + got['run_px']
    px = paint(side, side, got['radius'], got['rim_px'], got['face'], got['rim'], got['bead'], got['dusk'])
    proof = prove(px, got['slice_px'])
    cut = got['slice_px']
    record = {
        'note': 'Written by assets-src/ui-kit-hand/well.lined/make.py; never by hand. A WORKING PICTURE, not approved. What the binder needs: `part`, `file`, `kind`, `size`, `slice`, `slice_pt`, `middle`. The rest is what the piece was read from and what the script measured on it.',
        'part': HAND['part'], 'file': HAND['file'], 'kind': 'frame', 'middle': 'own', 'status': 'not approved',
        'size': [side, side], 'slice': {'left': cut, 'top': cut, 'right': cut, 'bottom': cut}, 'run': [got['run_px'], got['run_px']],
        'px_per_pt': got['scale'], 'slice_pt': cut / got['scale'], 'painted_for': got['shape'],
        'rim_px': got['rim_px'], 'radius_px': got['radius'],
        'read_from': {'layout': got['layout'], 'element': HAND['element'], 'fill': got['el']['fill'], 'stroke': got['el']['stroke'],
                      'stroke_w': got['el']['stroke_w'], 'radius': got['el']['radius']},
        'wells_held_to_it': len(got['wells']), 'screens': sorted({w['file'].rsplit('/', 2)[-2] for w in got['wells']}), 'radius_pt': got['radii'],
        'plate': got['plate'], 'well': got['well'], 'measured': proof,
        'px_sha256': hashlib.sha256(px.tobytes()).hexdigest(),
    }
    return px, json.dumps(record, indent=2) + '\n', got


def main():
    words = sys.argv[1:]
    if any(w != '--check' for w in words):
        fail(f'unknown word {[w for w in words if w != "--check"]}; the one word is --check')
    px, record, _ = make()
    picture, written = HERE / HAND['file'], HERE / HAND['record']
    if words:
        faults = []
        if not picture.exists():
            faults.append(f'{rel(picture)} is not there')
        else:
            with Image.open(picture) as kept:
                if kept.mode != 'RGBA' or kept.format != 'PNG':
                    faults.append(f'{rel(picture)} is {kept.format} {kept.mode}, not a PNG in RGBA')
                elif not np.array_equal(np.asarray(kept), px):
                    faults.append(f'{rel(picture)} is not the picture the script makes now')
        if not written.exists() or written.read_text(encoding='utf-8') != record:
            faults.append(f'{rel(written)} is not the record the script writes now')
        for line in faults:
            print(f'well.lined: FAIL  {line}')
        print(f'well.lined: {"FAIL" if faults else "PASS"}  --check, {px.shape[1]} x {px.shape[0]} px, px sha256 {hashlib.sha256(px.tobytes()).hexdigest()}')
        return 1 if faults else 0
    Image.fromarray(px, 'RGBA').save(picture, format='PNG', optimize=True)
    written.write_text(record, encoding='utf-8')
    print(f'well.lined: wrote {rel(picture)} ({px.shape[1]} x {px.shape[0]} px, RGBA) and {rel(written)}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
