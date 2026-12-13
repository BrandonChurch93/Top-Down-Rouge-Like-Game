#!/usr/bin/env python3
"""THE EIGHT LORD FLAGS OF THE WORLD MAP (KIT 142, the keeper's row O1425): `flags/flag.lord.<the land's code>.png`
and `flags/flags.json`.

    python3 assets-src/ui-kit/flags/make.py            writes the eight pieces and the record
    python3 assets-src/ui-kit/flags/make.py --check    writes nothing; exit 1 when a piece is not what this script makes

WORKING PICTURES, NOT APPROVED: cut by code from ONE take (`original/takes/flags_lords_t1.png`, model
`gpt_image_2_6_flare`, RECIPE.md "KIT 142"; Brandon has seen none of it). FILES OF THIS FOLDER AND NO ROW OF THE KIT:
no layout names them and no code of the page lays them (the carried files of the World Map name a cut of the
composing's own picture on a pole drawn by code, their note: "STAND-IN, art owed (lord flags) ... painter order: lord
flag LA<n> (...), a cut-out with a clear ground on its pole, the cloth 73 across or more"). The laying is the screens'.

HOW EACH IS MADE, of the take alone, no px painted, scaled or moved against its neighbours:
(1) THE TAKE'S EIGHT FIGURES are found by its clear columns and rows (a px is drawn where its alpha is over `DRAWN`):
    `ACROSS` across, in the order the take was asked in (`ORDER`: UI70-1's, the second row right to left); the script
    refuses a take that does not part so.
(2) THE ALPHA ALONE IS SET: a px as near whole as the tool leaves an inside (`WHOLE` or more) is made whole, and a px
    not drawn (`DRAWN` or less: the tool's haze) is made clear, colour and all. Every other px is the take's.
(3) THE POLE is found in each figure: the columns drawn over nearly their whole height (`POLE_SHARE` of it). All eight
    are laid on canvases of ONE size with the pole's left side in one column and the finial's top in the first row, so
    that one rule of laying fits the eight; a shorter figure leaves clear rows at its foot.
(4) THE RECORD says of each piece where the pole stands (`pole`: its first and last column, its last row) and where
    the cloth with its arm lies (`cloth`: the box of what is drawn farther right of the pole than the pole is wide),
    and `cloth_across`, the cloth's own width (the middle value of the drawn run right of the pole over the middle
    half of that box's rows).

--check holds: the take by sha256; each piece px for px what this script makes now, its file's sha256 and bytes as
the record says; the record as this script writes it. Reads no clock and no random number. Needs Pillow and numpy.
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
TAKE = 'original/takes/flags_lords_t1.png'
TAKE_SHA256 = '7be15eadc889c77e95d66954e15f23b796c472000245e178a17bebfbc4aef87f'
MODEL = 'gpt_image_2_6_flare'
# The order the take was asked in (RECIPE.md, KIT 142): UI70-1's, four over four, the second row right to left.
ORDER = ('LA1', 'LA2', 'LA3', 'LA4', 'LA8', 'LA7', 'LA6', 'LA5')
ACROSS = 4
# The plan's words of each flag (game-plan/SCREENS-menus.md l.499, a PROPOSAL by the plan's own word).
EMBLEMS = {
    'LA1': 'white tower on blue-brass',
    'LA2': 'bone stag antlers on moss-bronze',
    'LA3': 'rusted two-fluke anchor on green-bronze',
    'LA4': 'gold-turquoise split crown mask on sand-ochre',
    'LA5': 'ice-spire crown on frost blue',
    'LA6': 'spiked iron censer on blackened steel',
    'LA7': 'silver-birch split crown on bruised teal',
    'LA8': 'aged-gold double halo and stone wing on marble white-grey',
}
# Levels of a px's alpha, of 255 (ways of cutting, no size of the game; `WHOLE` and `DRAWN` as pieces/make.py has them).
WHOLE = 250
DRAWN = 8
# The share of a figure's height a column of the pole is drawn over, at the least.
POLE_SHARE = 0.9
HEAD = 'flag.lord.'
RECORD = 'flags.json'
NOTE = ('Written by `python3 assets-src/ui-kit/flags/make.py`; never by hand. The eight lord flags of the World Map '
        '(KIT 142, O1425), WORKING PICTURES, NOT APPROVED: each cut by code from one take, its alpha alone set. Files of '
        'this folder and no row of the kit: no layout names them. Of each piece: `land`, `emblem` (the plan\'s words, '
        'game-plan/SCREENS-menus.md l.499, a PROPOSAL), its sha256, bytes and size, `pole` (the first and last column '
        'of the pole and its last row, in the piece\'s px), `cloth` (x, y, width, height of the cloth with its arm) and '
        '`cloth_across` (the cloth\'s own width in px).')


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


def figures(take):
    """The take's figures in reading order: each the take's px inside the figure's drawn box, its alpha set."""
    px = np.array(take.convert('RGBA'))
    alpha = px[..., 3]
    px[alpha >= WHOLE, 3] = 255
    px[alpha <= DRAWN] = 0
    drawn = px[..., 3] > 0
    rows = runs(drawn.any(axis=1))
    found = []
    for top, foot in rows:
        for left, right in runs(drawn[top:foot + 1].any(axis=0)):
            box = drawn[top:foot + 1, left:right + 1]
            own = np.flatnonzero(box.any(axis=1))
            found.append(px[top + own[0]:top + own[-1] + 1, left:right + 1].copy())
    if len(rows) * ACROSS != len(ORDER) or len(found) != len(ORDER):
        sys.exit(f'flags: the take parts into {len(found)} figures in {len(rows)} rows, not {len(ORDER)} with {ACROSS} across')
    return found


def pole_of(figure):
    """The pole's first and last column in a figure: the columns drawn over nearly its whole height."""
    drawn = figure[..., 3] > 0
    at = np.flatnonzero(drawn.sum(axis=0) >= POLE_SHARE * figure.shape[0])
    if at.size == 0 or at[-1] - at[0] + 1 != at.size: sys.exit('flags: a figure with no pole, or with two')
    return int(at[0]), int(at[-1])


def made():
    """The eight pieces and the record: ({file name: picture}, record without the files' own bytes and hashes)."""
    take_bytes = (KIT / TAKE).read_bytes()
    if hashlib.sha256(take_bytes).hexdigest() != TAKE_SHA256: sys.exit(f'flags: {TAKE} is not the take this script was written on')
    cut = figures(Image.open(io.BytesIO(take_bytes)))
    poles = [pole_of(f) for f in cut]
    before = max(p[0] for p in poles)
    wide = before + max(f.shape[1] - p[0] for f, p in zip(cut, poles))
    high = max(f.shape[0] for f in cut)
    pieces, rows = {}, {}
    for land, figure, (first, last) in zip(ORDER, cut, poles):
        canvas = np.zeros((high, wide, 4), dtype=np.uint8)
        left = before - first
        canvas[:figure.shape[0], left:left + figure.shape[1]] = figure
        drawn = canvas[..., 3] > 0
        pole = (left + first, left + last)
        past = pole[1] + (pole[1] - pole[0] + 1)
        side = drawn[:, past + 1:]
        ys, xs = np.flatnonzero(side.any(axis=1)), np.flatnonzero(side.any(axis=0))
        cloth = (past + 1 + int(xs[0]), int(ys[0]), int(xs[-1] - xs[0] + 1), int(ys[-1] - ys[0] + 1))
        middle = range(cloth[1] + cloth[3] // 4, cloth[1] + cloth[3] - cloth[3] // 4)
        across = []
        for y in middle:
            on = np.flatnonzero(drawn[y, pole[1] + 1:])
            if on.size: across.append(int(on[-1] - on[0] + 1))
        name = f'{HEAD}{land}.png'
        pieces[name] = Image.fromarray(canvas, 'RGBA')
        rows[name] = {'land': land, 'emblem': EMBLEMS[land], 'size': [wide, high], 'pole': [pole[0], pole[1], figure.shape[0] - 1],
                      'cloth': list(cloth), 'cloth_across': int(np.median(across))}
    record = {'note': NOTE, 'take': TAKE, 'take_sha256': TAKE_SHA256, 'model': MODEL, 'status': 'not approved', 'size': [wide, high], 'pieces': rows}
    return pieces, record


def png(picture):
    out = io.BytesIO()
    picture.save(out, 'PNG', optimize=False, compress_level=9)
    return out.getvalue()


def main():
    check = '--check' in sys.argv[1:]
    pieces, record = made()
    if check:
        faults = []
        said = json.loads((HERE / RECORD).read_text()) if (HERE / RECORD).exists() else {'pieces': {}}
        for name, picture in pieces.items():
            path = HERE / name
            if not path.exists():
                faults.append(f'{name}: not there')
                continue
            lying = path.read_bytes()
            there = Image.open(io.BytesIO(lying)).convert('RGBA')
            if there.size != picture.size or there.tobytes() != picture.tobytes(): faults.append(f'{name}: not px for px what the script makes')
            row = said['pieces'].get(name, {})
            if [row.get('sha256'), row.get('bytes')] != [hashlib.sha256(lying).hexdigest(), len(lying)]: faults.append(f'{name}: the record says another file')
            record['pieces'][name].update({'sha256': row.get('sha256'), 'bytes': row.get('bytes')})
        if said != record: faults.append(f'{RECORD}: not as the script writes it')
        for fault in faults: print(f'flags: FAULT {fault}')
        print(f'flags: {len(pieces)} pieces of {TAKE}, {len(faults)} faults')
        sys.exit(1 if faults else 0)
    for name, picture in pieces.items():
        data = png(picture)
        (HERE / name).write_bytes(data)
        record['pieces'][name].update({'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)})
    (HERE / RECORD).write_text(json.dumps(record, indent=1) + '\n')
    print(f'flags: {len(pieces)} pieces written, each {record["size"][0]} x {record["size"][1]}, {sum(r["bytes"] for r in record["pieces"].values())} B')


if __name__ == '__main__':
    main()
