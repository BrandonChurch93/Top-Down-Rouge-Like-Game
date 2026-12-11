#!/usr/bin/env python3
"""THE ROAD OF THE WORLD MAP (KIT 146, the keeper's row O1425): `road/road.strip.png` and `road/road.json`.

    python3 assets-src/ui-kit/road/make.py            writes the strip and the record
    python3 assets-src/ui-kit/road/make.py --check    writes nothing; exit 1 when the strip is not what this script makes

A WORKING PICTURE, NOT APPROVED: made by code from ONE take (`original/takes/road_strip_t1.png`, model
`gpt_image_2_6_flare`, RECIPE.md "KIT 146"; Brandon has not seen it). A FILE OF THIS FOLDER AND NO ROW OF THE KIT: no
layout names it and no code of the page lays it (the carried files of the World Map draw the road by code, 84 straight
lines of one flat sand end to end, their note: "STAND-IN, art owed (road): drawn by code in pieces; it belongs to the
realm painting"). The laying is the screens'.

WHAT IT IS: ONE STRAIGHT LENGTH OF THE ROAD, seen from straight above, running from the strip's left side to its
right, clear above and below its two ragged edges; it REPEATS along its length, so that a rule of the page can lay it
along a line of any length and course (the carried files hold the line in 14 courses, by family and Text size).

HOW IT IS MADE, of the take alone, no px painted by hand, none scaled, and no net:
(1) THE TAKE'S ROAD is found by its clear rows (a px is drawn where its alpha is over `DRAWN`): one band of rows,
    drawn in every column from the take's left side to its right; the script refuses a take that is not so.
(2) IT IS MADE TO REPEAT without a seam along its length: the last `BAND` part of the length is laid over the first
    and the two are faded into one another (colour weighed by its alpha), so that what follows the strip's last column
    is its first. The strip is the take's band less that part.
(3) THE ALPHA IS SET: a px as near whole as the tool leaves an inside (`WHOLE` or more) is made whole, and a px not
    drawn (`DRAWN` or less: the tool's haze) is made clear, colour and all.
(4) THE ROAD PROPER IS WHOLE: a row whose every px is nearly whole (`FIRM` or more: the tool leaves a few px of an
    inside a level or two under `WHOLE`) is made whole from side to side. THE RECORD says the strip's size and
    `firm`, the first and the last of these rows (the road between its ragged edges); the script refuses a strip
    where they are not one band.

--check holds: the take by sha256; the strip px for px what this script makes now, its file's sha256 and bytes as the
record says; the record as this script writes it; THAT THE STRIP REPEATS: the step from its last column to its first
is no more than `SEAM` times the mean step between two columns that lie side by side inside it. Reads no clock and no
random number. Needs Pillow and numpy.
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
TAKE = 'original/takes/road_strip_t1.png'
TAKE_SHA256 = '1e95e45a8e5ed6771be3ef21ca30dc15bbc60f822c0c381d52ea4dc41626d0d3'
MODEL = 'gpt_image_2_6_flare'
STRIP = 'road.strip.png'
RECORD = 'road.json'
# Levels of a px's alpha, of 255 (ways of cutting, no size of the game; as pieces/make.py and flags/make.py have them).
WHOLE = 250
DRAWN = 8
# The least alpha of every px of a row of the road proper, of 255 (a way of cutting, the maker's alone).
FIRM = 240
# Ways of making, the maker's alone (no size, colour or time of the game; `BAND` and `SEAM` as fog/make.py has them).
BAND = 8           # the part of the length that is faded into the other end: one part in this many
SEAM = 2.0         # the step over the seam may be this many times the mean step inside, no more
FULL = 255
NOTE = ('Written by `python3 assets-src/ui-kit/road/make.py`; never by hand. The road of the World Map (KIT 146, '
        'O1425), a WORKING PICTURE, NOT APPROVED: one straight length of the road seen from above, made by code from '
        'one take, repeating along its length. A file of this folder and no row of the kit: no layout names it. '
        '`size` is the strip\'s, `firm` the first and the last row whole in every column (the road between its ragged '
        'edges; made whole by the script where the take left them nearly whole), `repeats` what was measured of the seam (the mean step of a px\'s four values, of 255, between two '
        'columns side by side inside the strip and from its last column to its first), `sha256` and `bytes` the file\'s.')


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


def band_of(take):
    """The take's road: its px inside the one band of drawn rows, as numbers of 0 to 255."""
    px = np.asarray(take.convert('RGBA')).astype(np.float64)
    drawn = px[..., 3] > DRAWN
    rows = runs(drawn.any(axis=1))
    if len(rows) != 1: sys.exit(f'road: the take holds {len(rows)} bands of drawn rows, not one road')
    if not drawn.any(axis=0).all(): sys.exit('road: the take\'s road does not run from its left side to its right')
    return px[rows[0][0]:rows[0][1] + 1]


def repeating(px):
    """The band made to repeat along its length (the head, (2))."""
    n = px.shape[1]
    band = n // BAND
    kept = n - band
    out = px[:, :kept].copy()
    share = (np.arange(band) / band)[None, :, None]            # the first column is wholly what follows the last
    alpha = px[..., 3:4] / FULL
    here, after = px[:, :band, :3] * alpha[:, :band], px[:, kept:, :3] * alpha[:, kept:]
    a = alpha[:, :band] * share + alpha[:, kept:] * (1 - share)
    colour = here * share + after * (1 - share)
    out[:, :band, :3] = np.where(a > 0, colour / np.maximum(a, 1e-9), 0)
    out[:, :band, 3:4] = a * FULL
    return out


def steps(px):
    """The mean step between two columns side by side inside, and from the last column to the first."""
    inside = float(np.abs(np.diff(px, axis=1)).mean())
    over = float(np.abs(px[:, 0] - px[:, -1]).mean())
    return inside, over


def made():
    """The strip and the record without the file's own bytes and hash."""
    take_bytes = (KIT / TAKE).read_bytes()
    if hashlib.sha256(take_bytes).hexdigest() != TAKE_SHA256: sys.exit(f'road: {TAKE} is not the take this script was written on')
    px = np.clip(np.rint(repeating(band_of(Image.open(io.BytesIO(take_bytes))))), 0, FULL).astype(np.uint8)
    px[px[..., 3] >= WHOLE, 3] = FULL
    px[px[..., 3] <= DRAWN] = 0
    whole = np.flatnonzero((px[..., 3] >= FIRM).all(axis=1))
    if whole.size == 0 or whole[-1] - whole[0] + 1 != whole.size: sys.exit('road: no one band of rows nearly whole in every column')
    px[whole, :, 3] = FULL
    inside, over = steps(px.astype(np.float64))
    if over > SEAM * inside: sys.exit(f'road: the strip does not repeat: the step over the seam {over:.3f} against {inside:.3f} inside')
    high, wide = px.shape[:2]
    record = {'note': NOTE, 'take': TAKE, 'take_sha256': TAKE_SHA256, 'model': MODEL, 'status': 'not approved', 'strip': STRIP,
              'size': [wide, high], 'firm': [int(whole[0]), int(whole[-1])],
              'repeats': {'band': f'1 part in {BAND} of the length', 'seam_at_most': SEAM, 'step_inside': round(inside, 3), 'step_over_the_seam': round(over, 3)}}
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
        path = HERE / STRIP
        if not path.exists(): faults.append(f'{STRIP}: not there')
        else:
            lying = path.read_bytes()
            there = Image.open(io.BytesIO(lying)).convert('RGBA')
            if there.size != picture.size or there.tobytes() != picture.tobytes(): faults.append(f'{STRIP}: not px for px what the script makes')
            if [said.get('sha256'), said.get('bytes')] != [hashlib.sha256(lying).hexdigest(), len(lying)]: faults.append(f'{STRIP}: the record says another file')
        record.update({'sha256': said.get('sha256'), 'bytes': said.get('bytes')})
        if said != record: faults.append(f'{RECORD}: not as the script writes it')
        for fault in faults: print(f'road: FAULT {fault}')
        print(f'road: 1 strip of {TAKE}, {len(faults)} faults')
        sys.exit(1 if faults else 0)
    data = png(picture)
    (HERE / STRIP).write_bytes(data)
    record.update({'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)})
    (HERE / RECORD).write_text(json.dumps(record, indent=1) + '\n')
    print(f'road: {STRIP} written, {record["size"][0]} x {record["size"][1]}, {record["bytes"]} B, firm rows {record["firm"]}, the seam {record["repeats"]["step_over_the_seam"]} against {record["repeats"]["step_inside"]} inside')


if __name__ == '__main__':
    main()
