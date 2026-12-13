#!/usr/bin/env python3
"""THE FOG LAYER OF THE WORLD MAP (KIT 143, the keeper's row O1425): `fog/fog.layer.png` and `fog/fog.json`.

    python3 assets-src/ui-kit/fog/make.py            writes the layer and the record
    python3 assets-src/ui-kit/fog/make.py --check    writes nothing; exit 1 when the layer is not what this script makes

A WORKING PICTURE, NOT APPROVED: made by code from ONE take (`original/takes/fog_layer_t1.png`, model
`gpt_image_2_6_flare`, RECIPE.md "KIT 143"; Brandon has not seen it). A FILE OF THIS FOLDER AND NO ROW OF THE KIT: no
layout names it and no code of the page lays it (the carried files of the World Map draw the fog by code, their note:
"STAND-IN, art owed (fog): drawn by code after UI12-1 and UI70; painter order: fog layer, white on black"). The laying
is the screens'.

HOW IT IS MADE, of the take and of the carried files alone, no px painted by hand and no net:
(1) THE TAKE IS THE ORDER'S "white on black": how white a px is (the mean of its three colours, 0 to 1) says how thick
    the fog is there. The take came with an alpha of its own that was not asked (no px whole), so it is read AS IT
    LIES OVER THE ORDER'S BLACK: a px's white times its alpha. The script refuses a take that is not grey (`GREY`).
(2) IT IS MADE TO REPEAT without a seam, across and down, so that one layer covers a map of any length (the phones'
    maps are several windows long): the last `BAND` part of each side is laid over the first and the two are faded
    into one another, the left side into what follows the right side and the top into what follows the bottom; the
    fade keeps the spread of the values (two fields faded plainly lose contrast: each px's distance from the take's
    mean is divided by the root of the two shares' squares). The layer is the take less that band each way.
(3) THE COLOUR AND THE COVER ARE THE CARRIED FILES' OWN, read and not typed: every box `fog layer (white on black)
    over <land>` of src/ui/layouts/world_map names ONE flat grey with its cover and ONE lighter grey of its patches
    (the script refuses if they are not one and one). A px's colour runs from the flat grey where the fog is thinnest
    to the patches' grey where it is thickest; its alpha is its thickness times one number, found so that the layer's
    MEAN cover is the carried files' cover of the flat grey (so the layer hides as much of a land, on the whole, as
    the fill by code does: thicker on the banks, thinner between them).

--check holds: the take by sha256; the layer px for px what this script makes now, its file's sha256 and bytes as the
record says; the record as this script writes it; THAT THE LAYER REPEATS: the step from its last row to its first and
from its last column to its first is no more than `SEAM` times the mean step between two rows or columns that lie
side by side inside it. Reads no clock and no random number. Needs Pillow and numpy.
"""
import hashlib
import io
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
KIT = HERE.parent
ROOT = KIT.parent.parent
TAKE = 'original/takes/fog_layer_t1.png'
TAKE_SHA256 = '3c0aba939479263f651d6c28a6f5d678fa8308acf273469bb8e7a433d78d82f8'
MODEL = 'gpt_image_2_6_flare'
LAYER = 'fog.layer.png'
RECORD = 'fog.json'
# The carried files of the World Map and the name they give a land's fog (READ on the files).
LAYOUTS = 'src/ui/layouts/world_map'
FOG = 'fog layer (white on black) over '
COLOUR = re.compile(r'rgba\((\d+),(\d+),(\d+),([0-9.]+)\)')
# Ways of making, the maker's alone (no size, colour or time of the game).
GREY = 8           # levels of 255 a px's three colours may lie apart for the take to be read as grey
BAND = 8           # the part of each side that is faded into the other: one part in this many
SEAM = 2.0         # the step over the seam may be this many times the mean step inside, no more
FULL = 255


def carried():
    """The flat grey with its cover, and the patches' grey, that every fog box of the carried files names; and how many boxes were read."""
    flat, patches, read = set(), set(), 0
    for path in sorted((ROOT / LAYOUTS).glob('*.json')):
        layout = json.loads(path.read_text())

        def walk(el):
            nonlocal read
            if el.get('name', '').startswith(FOG) and isinstance(el.get('fill'), str):
                read += 1
                found = COLOUR.findall(el['fill'])
                # The flat grey is the fill's last layer (the one that is no gradient); the others are the patches'.
                if not el['fill'].rstrip().endswith(')') or not found: raise SystemExit(f'{path.name}: {el["name"]}: a fill that is not read')
                flat.add(tuple(float(v) for v in found[-1]))
                last = el['fill'].rfind('rgba(')
                if 'gradient' in el['fill'][last - 2:]: raise SystemExit(f'{path.name}: {el["name"]}: the fill ends in no flat colour')
                for c in found[:-1]: patches.add(tuple(int(v) for v in c[:3]))
            for child in el.get('children', []): walk(child)
        for el in layout.get('elements', []): walk(el)
    if read == 0 or len(flat) != 1 or len(patches) != 1:
        raise SystemExit(f'the carried files name {len(flat)} flat greys and {len(patches)} greys of patches over {read} fog boxes: not one and one')
    (r, g, b, cover), = flat
    return (int(r), int(g), int(b)), cover, next(iter(patches)), read


def thick():
    """The take as thickness, 0 to 1, a px a number: its white as it lies over black."""
    raw = (KIT / TAKE).read_bytes()
    if hashlib.sha256(raw).hexdigest() != TAKE_SHA256: raise SystemExit(f'{TAKE} is not the take this script was written for')
    px = np.asarray(Image.open(io.BytesIO(raw)).convert('RGBA')).astype(np.float64)
    rgb = px[..., :3]
    if (rgb.max(axis=2) - rgb.min(axis=2)).max() > GREY: raise SystemExit(f'the take is not grey: a px\'s colours lie over {GREY} levels apart')
    return rgb.mean(axis=2) / FULL * px[..., 3] / FULL


def repeating(t):
    """The field made to repeat across and then down (the head, point 2)."""
    mean = t.mean()
    for axis in (1, 0):
        n = t.shape[axis]
        band = n // BAND
        keep = n - band
        t = np.moveaxis(t, axis, 0)
        share = (np.arange(band) / band).reshape((band,) + (1,) * (t.ndim - 1))      # 0 at the first line: there the line that follows the last stands whole
        faded = mean + (share * (t[:band] - mean) + (1 - share) * (t[keep:] - mean)) / np.sqrt(share ** 2 + (1 - share) ** 2)
        t = np.moveaxis(np.concatenate([faded, t[band:keep]], axis=0), 0, axis)
    return np.clip(t, 0, 1)


def steps(t):
    """The step over each seam and the mean step inside, across and down: ((seam, inside) down the rows, (seam, inside) across the columns)."""
    return ((float(np.abs(t[0] - t[-1]).mean()), float(np.abs(np.diff(t, axis=0)).mean())),
            (float(np.abs(t[:, 0] - t[:, -1]).mean()), float(np.abs(np.diff(t, axis=1)).mean())))


def made():
    """The layer as bytes of a PNG and what the record says of it."""
    flat, cover, patch, read = carried()
    t = repeating(thick())
    lo, hi = 0.0, 1.0 / max(t.mean(), 1e-9) * 4
    for _ in range(60):                                   # the number that makes the mean cover the carried files' (by halving)
        by = (lo + hi) / 2
        if np.clip(t * by, 0, 1).mean() < cover: lo = by
        else: hi = by
    alpha = np.rint(np.clip(t * by, 0, 1) * FULL).astype(np.uint8)
    px = np.empty(t.shape + (4,), dtype=np.uint8)
    for c in range(3): px[..., c] = np.rint(flat[c] + (patch[c] - flat[c]) * t).astype(np.uint8)
    px[..., 3] = alpha
    out = io.BytesIO()
    Image.fromarray(px, 'RGBA').save(out, 'PNG', optimize=True)
    raw = out.getvalue()
    rows, cols = steps(t)
    record = {
        'note': 'The fog layer of the World Map (KIT 143, O1425), A WORKING PICTURE, NOT APPROVED: made by code from one take (white on black), made to repeat across and down; its colour runs between the two greys the carried files name for the fog, and its mean cover is theirs. NO ROW OF THE KIT AND NOTHING IN THE PACK: no layout names it; the laying is the screens\'. Written by assets-src/ui-kit/fog/make.py; no hand in it.',
        'take': TAKE, 'take_sha256': TAKE_SHA256, 'model': MODEL, 'status': 'not approved',
        'layer': LAYER, 'size': [int(t.shape[1]), int(t.shape[0])], 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest(),
        'carried': {'what': f'every box `{FOG}<land>` of {LAYOUTS}', 'boxes': read, 'flat': list(flat), 'cover': cover, 'patches': list(patch)},
        'cover': {'mean': round(float(alpha.mean() / FULL), 4), 'least': round(float(alpha.min() / FULL), 4), 'whole_share': round(float((alpha == FULL).mean()), 4), 'by': round(by, 4)},
        'repeats': {'band': f'1 part in {BAND} of each side', 'seam_at_most': SEAM,
                    'rows': {'seam': round(rows[0], 5), 'inside': round(rows[1], 5)}, 'columns': {'seam': round(cols[0], 5), 'inside': round(cols[1], 5)}},
    }
    return raw, record, (rows, cols)


def main():
    check = '--check' in sys.argv[1:]
    raw, record, seams = made()
    text = json.dumps(record, indent=2) + '\n'
    faults = []
    for name, (seam, inside) in zip(('rows', 'columns'), seams):
        if seam > SEAM * inside: faults.append(f'the layer does not repeat over its {name}: the step over the seam is {seam:.5f}, over {SEAM} times the {inside:.5f} inside')
    if check:
        if not (HERE / LAYER).exists() or (HERE / LAYER).read_bytes() != raw: faults.append(f'{LAYER} is not what this script makes')
        if not (HERE / RECORD).exists() or (HERE / RECORD).read_text() != text: faults.append(f'{RECORD} is not what this script writes')
    elif not faults:
        (HERE / LAYER).write_bytes(raw)
        (HERE / RECORD).write_text(text)
    for f in faults: print(f'fog: {f}')
    print(f'fog: the layer {record["size"][0]} x {record["size"][1]} of {TAKE}, mean cover {record["cover"]["mean"]} (the carried files\' {record["carried"]["cover"]}), {len(faults)} faults')
    sys.exit(1 if faults else 0)


if __name__ == '__main__':
    main()
