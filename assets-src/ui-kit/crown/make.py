#!/usr/bin/env python3
"""THE CROWN'S GROUND OF THE LAND VIEW (KIT 145, the keeper's row O1425): `crown/ground.crown.png` and
`crown/crown.json`.

    python3 assets-src/ui-kit/crown/make.py            writes the piece and the record
    python3 assets-src/ui-kit/crown/make.py --check    writes nothing; exit 1 when the piece is not what this script makes

A WORKING PICTURE, NOT APPROVED: cut by code from ONE take (`original/takes/crown_ground_t1.png`, model
`gpt_image_2_6_flare`, RECIPE.md "KIT 145"; Brandon has not seen it). A FILE OF THIS FOLDER AND NO ROW OF THE KIT: no
layout names it and no code of the page lays it (the carried files of the Land view lay the kit's `icon.crown` on the
wax `seal`, their note: "STAND-IN (K): icon.crown, its ground: painted on a dark red disc with a gold rim, not in the
kit; the wax `seal` stands in (P2C-147 (i))"). The laying is the screens'.

HOW IT IS MADE, of the take alone, no px painted, scaled or moved:
(1) THE TAKE'S ONE FIGURE is found by its clear columns and rows (a px is drawn where its alpha is over `DRAWN`); the
    script refuses a take that holds two.
(2) THE ALPHA ALONE IS SET: a px as near whole as the tool leaves an inside (`WHOLE` or more) is made whole, and a px
    not drawn (`DRAWN` or less: the tool's haze) is made clear, colour and all. Every other px is the take's. The piece
    is the figure's drawn box.
(3) THE RECORD says where the red face lies inside the gold rim (`face`: x, y, width, height in the piece's px): on
    the piece's middle row and middle column, from each side, the rim ends after the last px of gold in the first
    quarter (a px is gold where its green is over a third of its red and over `GOLD_LEAST`, and its blue under half
    its green: the rim and its thin inner line are, the red face and its pale highlight are not).
(4) THE FACE IS EMPTY, MEASURED and refused otherwise: inside the oval of `face`, drawn in by `INSIDE` of its size, no
    px is gold (the kit's `icon.crown` is gold by the same rule in most of its px: a crown painted on the face would
    be found) and every px is whole.

--check holds: the take by sha256; the piece px for px what this script makes now, its file's sha256 and bytes as the
record says; the record as this script writes it. Reads no clock and no random number. Needs Pillow and numpy.
"""
import hashlib
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
KIT = HERE.parent
TAKE = 'original/takes/crown_ground_t1.png'
TAKE_SHA256 = 'fc41e959f1f33f5b5d36fa58716878c9d6d8315949308526a456554df9d7b610'
MODEL = 'gpt_image_2_6_flare'
# Levels of a px's alpha, of 255 (ways of cutting, no size of the game; as pieces/make.py and flags/make.py have them).
WHOLE = 250
DRAWN = 8
# The least green of a px of gold, of 255 (a way of telling the rim from the face, no size of the game).
GOLD_LEAST = 40
# How far the oval the face is asked empty in is drawn in from the face's box (its share of the box).
INSIDE = 0.98
NAME = 'ground.crown.png'
RECORD = 'crown.json'
NOTE = ('Written by `python3 assets-src/ui-kit/crown/make.py`; never by hand. The crown\'s ground of the Land view '
        '(KIT 145, O1425), a WORKING PICTURE, NOT APPROVED: cut by code from one take, its alpha alone set. A file of '
        'this folder and no row of the kit: no layout names it. `size` is the piece\'s, `face` the red face inside the '
        'gold rim (x, y, width, height in the piece\'s px), `gold_in_face` the px of gold found inside the face (the '
        'script refuses any), `sha256` and `bytes` the file\'s.')


def runs(flags):
    """The stretches of a row of yes and no that are yes: (first, last) of each."""
    found, start = [], None
    for at, yes in enumerate(flags):
        if yes and start is None: start = at
        if not yes and start is not None:
            found.append((start, at - 1))
            start = None
    if start is not None: found.append((start, len(flags) - 1))
    return found


def figure(take):
    """The take's one figure: the take's px inside its drawn box, the alpha set."""
    px = np.array(take.convert('RGBA'))
    alpha = px[..., 3]
    px[alpha >= WHOLE, 3] = 255
    px[alpha <= DRAWN] = 0
    drawn = px[..., 3] > 0
    rows, columns = runs(drawn.any(axis=1)), runs(drawn.any(axis=0))
    if len(rows) != 1 or len(columns) != 1: sys.exit(f'crown: the take parts into {len(rows)} rows and {len(columns)} columns of figures, not one figure')
    (top, foot), (left, right) = rows[0], columns[0]
    return px[top:foot + 1, left:right + 1].copy()


def gold_of(px):
    """Where a figure's px are gold (the head, (3))."""
    r, g, b = (px[..., at].astype(np.int32) for at in range(3))
    return (3 * g > r) & (g > GOLD_LEAST) & (2 * b < g) & (px[..., 3] > 0)


def rim(line):
    """How many px of a line, from its start, the rim takes: to the last px of gold in the line's first quarter."""
    at = np.flatnonzero(line[:len(line) // 4])
    if at.size == 0: sys.exit('crown: a side of the figure with no rim of gold')
    return int(at[-1]) + 1


def made():
    """The piece and the record without the file's own bytes and hash."""
    take_bytes = (KIT / TAKE).read_bytes()
    if hashlib.sha256(take_bytes).hexdigest() != TAKE_SHA256: sys.exit(f'crown: {TAKE} is not the take this script was written on')
    px = figure(Image.open(io.BytesIO(take_bytes)))
    high, wide = px.shape[:2]
    gold = gold_of(px)
    left, right = rim(gold[high // 2]), rim(gold[high // 2][::-1])
    top, foot = rim(gold[:, wide // 2]), rim(gold[:, wide // 2][::-1])
    face = [left, top, wide - left - right, high - top - foot]
    ys, xs = np.mgrid[0:high, 0:wide]
    oval = ((xs - (face[0] + face[2] / 2 - 0.5)) / (INSIDE * face[2] / 2)) ** 2 + ((ys - (face[1] + face[3] / 2 - 0.5)) / (INSIDE * face[3] / 2)) ** 2 <= 1
    found = int((gold & oval).sum())
    if found: sys.exit(f'crown: {found} px of gold inside the face: the ground is not empty')
    if (px[..., 3][oval] != 255).any(): sys.exit('crown: the face is not whole')
    record = {'note': NOTE, 'take': TAKE, 'take_sha256': TAKE_SHA256, 'model': MODEL, 'status': 'not approved', 'piece': NAME,
              'size': [wide, high], 'face': face, 'gold_in_face': found}
    return Image.fromarray(px, 'RGBA'), record


def png(picture):
    out = io.BytesIO()
    picture.save(out, 'PNG', optimize=False, compress_level=9)
    return out.getvalue()


def main():
    check = '--check' in sys.argv[1:]
    picture, record = made()
    if check:
        faults = []
        said = json.loads((HERE / RECORD).read_text()) if (HERE / RECORD).exists() else {}
        path = HERE / NAME
        if not path.exists(): faults.append(f'{NAME}: not there')
        else:
            lying = path.read_bytes()
            there = Image.open(io.BytesIO(lying)).convert('RGBA')
            if there.size != picture.size or there.tobytes() != picture.tobytes(): faults.append(f'{NAME}: not px for px what the script makes')
            if [said.get('sha256'), said.get('bytes')] != [hashlib.sha256(lying).hexdigest(), len(lying)]: faults.append(f'{NAME}: the record says another file')
        record.update({'sha256': said.get('sha256'), 'bytes': said.get('bytes')})
        if said != record: faults.append(f'{RECORD}: not as the script writes it')
        for fault in faults: print(f'crown: FAULT {fault}')
        print(f'crown: 1 piece of {TAKE}, {len(faults)} faults')
        sys.exit(1 if faults else 0)
    data = png(picture)
    (HERE / NAME).write_bytes(data)
    record.update({'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)})
    (HERE / RECORD).write_text(json.dumps(record, indent=1) + '\n')
    print(f'crown: {NAME} written, {record["size"][0]} x {record["size"][1]}, {record["bytes"]} B, the face {record["face"]}')


if __name__ == '__main__':
    main()
