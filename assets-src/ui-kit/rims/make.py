#!/usr/bin/env python3
"""The rim of a bar's track and the shape its fill is kept in: two pictures for every track the kit ships with
the shape of its well (`well_mask`), made of the track's picture and that shape AS THE KIT SHIPS THEM
(pipeline/art/ui_kit.mjs, `build`, asked with no rims: the redrawn, the narrowed or the record's file, whichever
ships). Nothing is generated, and no picture of another folder is written.

    python3 assets-src/ui-kit/rims/make.py            writes the pictures and rims.json
    python3 assets-src/ui-kit/rims/make.py --check    writes nothing; exit 1 when a picture or rims.json is not
                                                      what the shipped track and its shape give now

WHY (row O1446 of the list of what is owed; the lead's rulings of Dec 5, 2026, 7:36 AM MT, "make the rim picture
in the same child", and of 7:48 AM MT, "bar.boss.dread stays as it is; no tile for the floor"). Today a fill is
laid OVER its track and shown inside the shape of the well. Where the well meets the rim the screen's px holds a
part of a px of the rim and a part of a px of the well, and under the part the fill does not cover lies the
track's own dark floor: a dark row along the fill's edge (the planning's finding on Settings, Sound: a slider's
fill). The cure keeps the track where it is and puts TWO things in the fill's holder, both shown only inside one
shape: the fill, in a box grown toward the well's walls, and OVER it the rim, in the track's place and no farther
along the run than the fill lies. The shape's own soft edge then lies where rim lies over the same rim of the
track, and shows nothing; at the well's edge the fill lies whole under the rim, and nothing dark is left.

THE TWO, each a file beside this script, named by the track:

  <track>.rim.png          The track with its well cut clear: every px outside the shape of the well as the track
                           holds it; every px of the well clear. The track's size, laid in the track's slices.
  <track>.well.under.png   The shape the two are kept in: white and whole where they may show, clear elsewhere,
                           as the shape of a well is. It is the well grown by `under` px in the track's two ends,
                           and between them ONE column all along (the rows every column of the run holds), so the
                           picture is the two ends px for px and `MIDDLE` columns between them: the painter lays
                           a shape in its track's own slices and stretches the middle in any case.

WHAT WAS MEASURED BEFORE THIS WAS PICKED (the kit's test of the rims, tests/world/kit/ui_kit.rims.test.ts, and
its sampler; the figures are the most a channel stands off the track with the fill painted into its well px for
px, of 255, on the six tracks):

  fill and rim inside the shape, over the track    0, bar full; bar empty is the track alone.
  the rim over the track, not kept in the shape    63.75, bar full: the track's soft outer edge is laid twice.
  a floor of the well in the track's place (the    5.9 to 15.9, bar empty, at the slanted ends: a px of the
  well's px, its edge colours carried outward      screen holds two or three px of the well of different colours
  beneath the rim), the track's picture gone       and one of the rim; no carried colour answers every part.
  the way of today                                 99 to 117, bar full (the four tracks that are PNG files).

So no floor is made and the track's own picture stays.

THE COUNTS, measured on the pictures:

  room     how far the well could be grown so that the rim over it is whole a px further still: the px of the
           track around the well that are whole, counted outward with slanted neighbours, less one. The
           picture's border counts as clear.
  under    how far the shape holds the well grown: `GROWN` px, or `room` where there is less, or less still
           where the well's edge wavers along the run and the one column of the middle holds less. The px the
           painter grows a fill's box by, toward the well's walls, in the track's px. One px is what the
           screen's reading needs (a px of the screen that reads a px of the well reads no px farther than one
           from it), and the shape's soft edge must lie where the track is whole and no px of the well is read.

A TRACK GETS NEITHER, and rims.json says why by name, where its well holds a px that is not whole (a hollow
track, whose floor is a row of its own: bar.boss.dread) or where no room is left under the rim.

A picture the record marks `turned` is read lying down, its top its left end (as the painter cuts it:
src/ui/paint.ts l.1589), and turned back, so that each file lies as its track's file lies.

Needs Pillow and numpy, and node for the kit's own build. Reads no clock and no random number: the same sources
give the same pixels.
"""
import base64
import hashlib
import io
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
ROOT = os.path.dirname(os.path.dirname(SRC))
SCRIPT = 'pipeline/art/ui_kit.mjs'
FOLDER = 'rims'
INDEX = 'rims.json'
# The columns of the run a narrow shape keeps between its two ends: one would do; two, so that a px of the
# screen in the middle of the run reads the run's own column on either side of it.
MIDDLE = 2
# The px kept whole beyond the shape under the rim: the one the shape's own edge takes as the screen samples it.
BEYOND = 1
# The px the shape holds the well grown by, where there is room: one the screen's reading needs, one to spare.
GROWN = 2
WHOLE = 255
KEYS = ('rim', 'shape')
NOTE = ('Written by `python3 assets-src/ui-kit/rims/make.py`; never by hand. For every track the kit ships with the '
        'shape of its well: `rim` (the track with its well cut clear, laid over the fill in the track\'s place, '
        'inside the shape as the fill is, as far along the run as the fill lies) and `shape` (where the two may '
        'show: the well grown by `under` px in the two ends, one column all along between them, kept `middle` '
        'columns wide). `room` is how far it could '
        'be grown under the whole rim. '
        '`under` is how far the painter may grow a fill\'s box toward the well\'s walls, in the track\'s px. `of` and '
        '`mask` are the shipped track and the shipped shape of its well the two were made of. `none` names the '
        'tracks that get neither, and why.')
HOLLOW = 'its well holds px that are not whole: a hollow track, its floor a row of its own; it stays as it is'
NO_ROOM = 'no room under its rim: the px beside its well are not whole'
TILE = 'a tile, laid whole and not along a run: its own picture is its rim, and nothing of it is filled by an amount; the shape of its well cuts the picture laid in it'

# What the kit ships for each track with the shape of a well, asked of the kit's own build with no rims.
ASK = r'''
const m = await import(process.env.KIT_SCRIPT);
const made = m.build(m.ROOT, { rims: {} });
const out = {};
for (const [name, row] of Object.entries(made.register.parts)) {
  if (typeof row.well_mask !== 'string' || row.copy_of !== undefined) continue;
  out[name] = { file: row.file, mask: row.well_mask, kind: row.kind, caps: row.caps ?? null, turned: row.turned === true,
    bytes: Buffer.from(made.files.get(row.file)).toString('base64'), mask_bytes: Buffer.from(made.files.get(row.well_mask)).toString('base64') };
}
process.stdout.write(JSON.stringify({ faults: made.faults, tracks: out }));
'''


def sha256(b):
    return hashlib.sha256(b).hexdigest()


def encode(arr):
    out = io.BytesIO()
    Image.fromarray(arr, 'RGBA').save(out, format='PNG', optimize=True)
    return out.getvalue()


def pixels(b):
    return np.asarray(Image.open(io.BytesIO(b)).convert('RGBA'))


def shipped():
    # (The script's path goes by the environment: named as an argument, the script would take itself for the one that was run.)
    ran = subprocess.run(['node', '--input-type=module', '-e', ASK], capture_output=True, text=True, cwd=ROOT, env={**os.environ, 'KIT_SCRIPT': os.path.join(ROOT, SCRIPT)})
    if ran.returncode != 0:
        raise SystemExit(f'{SCRIPT} did not build: {ran.stderr.strip()[-600:]}')
    got = json.loads(ran.stdout)
    if got['faults']:
        raise SystemExit(f'{SCRIPT} builds with faults, the first: {got["faults"][0]}')
    return got['tracks']


def grown(mask, by):
    """The mask grown `by` px, slanted neighbours with the straight ones; nothing grows past the picture."""
    out = mask
    for _ in range(by):
        p = np.pad(out, 1)
        h, w = out.shape
        out = np.zeros_like(out)
        for dy in range(3):
            for dx in range(3):
                out = out | p[dy:dy + h, dx:dx + w]
    return out


def two(name, track, mask, caps):
    """The rim and the narrow shape of one track read lying down; or the reason it gets neither."""
    well = mask[..., 3] > 0
    h, w = well.shape
    whole = track[..., 3] == WHOLE
    if not whole[well].all():
        return None, HOLLOW
    # The picture's border counts as clear: a rim cut by the picture's edge gives no room past it.
    edge = BEYOND + 1
    pw, pwhole = np.pad(well, edge), np.pad(whole, edge)
    most = max(h, w)
    room = -1
    ring = grown(pw, BEYOND)
    while room < most and pwhole[ring & ~pw].all():
        room += 1
        ring = grown(ring, 1)
    if room < 1:
        return None, NO_ROOM
    left, right = caps
    if left + right + 1 > w:
        raise SystemExit(f'{name}: its two ends ({left} and {right} px) leave no run in {w} px')
    wide = grown(well, min(room, GROWN))
    # Between the ends one column all along: the rows every column of the run holds.
    column = wide[:, left:w - right].all(axis=1)
    shape = wide.copy()
    shape[:, left:w - right] = column[:, None]
    under = 0
    reach = grown(well, 1)
    while under < min(room, GROWN) and not (reach & ~shape).any():
        under += 1
        reach = grown(reach, 1)
    if under < 1:
        return None, NO_ROOM
    narrow = np.concatenate([shape[:, :left], np.repeat(column[:, None], MIDDLE, axis=1), shape[:, w - right:]], axis=1)
    shape_px = np.zeros(narrow.shape + (4,), np.uint8)
    shape_px[narrow] = WHOLE
    rim = track.copy()
    rim[well] = 0
    # What is made is what was asked: the rim is the track outside the well, px for px; the shape lies under whole rim.
    if not np.array_equal(rim[~well], track[~well]):
        raise SystemExit(f'{name}: the rim is not the track outside its well, px for px')
    if not whole[grown(shape, BEYOND) & ~well].all():
        raise SystemExit(f'{name}: the shape runs out from under the whole rim')
    return {'rim': rim, 'shape': shape_px, 'room': room, 'under': under}, None


def lying(arr, turned):
    return np.swapaxes(arr, 0, 1) if turned else arr


def make(encoded=True):
    """The pictures and their index. `encoded` False (a check) makes the pixels and not the files' bytes: a check
    holds the files on disk to the pixels made now, never to bytes an encoder gives."""
    rows, none, files = {}, {}, {}
    for name, t in sorted(shipped().items()):
        raw, mraw = base64.b64decode(t['bytes']), base64.b64decode(t['mask_bytes'])
        track, mask = pixels(raw), pixels(mraw)
        if track.shape != mask.shape:
            raise SystemExit(f'{name}: {t["mask"]} is {mask.shape[1]} x {mask.shape[0]}, its track {track.shape[1]} x {track.shape[0]}')
        if not np.isin(mask[..., 3], (0, WHOLE)).all():
            raise SystemExit(f'{name}: {t["mask"]} holds px that are neither whole nor clear')
        if t['kind'] == 'piece' and t['caps'] is None:
            # A tile with the shape of its well (assets-src/ui-kit/wells/make.py, THE THREE TILES; KIT 154): laid
            # whole, never along a run, and nothing of it is filled by an amount.
            none[name] = TILE
            continue
        if not (isinstance(t['caps'], list) and len(t['caps']) == 2):
            raise SystemExit(f'{name}: a track with the shape of a well and no two ends: no rim is made of it by this script')
        made, why = two(name, lying(track, t['turned']), lying(mask, t['turned']), [int(c) for c in t['caps']])
        if made is None:
            none[name] = why
            continue
        row = {'of': t['file'], 'of_sha256': sha256(raw), 'mask': t['mask'], 'mask_sha256': sha256(mraw),
               'size': [track.shape[1], track.shape[0]], 'room': made['room'], 'under': made['under'], 'middle': MIDDLE}
        if t['turned']:
            row['turned'] = True
        for key, tail in (('rim', 'rim'), ('shape', 'well.under')):
            px = np.ascontiguousarray(lying(made[key], t['turned']))
            file = f'{FOLDER}/{name}.{tail}.png'
            data = encode(px) if encoded else None
            if encoded and not np.array_equal(pixels(data), px):
                raise SystemExit(f'{file}: the file read back is not the picture made')
            files[file] = (data, px)
            row[key] = {'file': file, 'sha256': sha256(data) if encoded else None, 'size': [px.shape[1], px.shape[0]]}
        rows[name] = row
    return {'note': NOTE, 'rows': rows, 'none': none}, files


def bare(index):
    """The index without the files' own sha256: bytes may differ from one build of the encoder to another; pixels may not."""
    index = json.loads(json.dumps(index))
    for row in index['rows'].values():
        for key in KEYS:
            row[key].pop('sha256', None)
    return index


def main(argv):
    check = '--check' in argv
    index, files = make(encoded=not check)
    index_path = os.path.join(HERE, INDEX)
    if check:
        faults = []
        held = json.load(open(index_path, encoding='utf8')) if os.path.exists(index_path) else None
        if held is None:
            faults.append(f'{FOLDER}/{INDEX} is not there')
        else:
            if bare(held) != bare(index):
                faults.append(f'{FOLDER}/{INDEX} is not what the shipped tracks and their shapes give now')
            for row in held['rows'].values():
                for key in KEYS:
                    f, s = row[key]['file'], row[key]['sha256']
                    path = os.path.join(SRC, f)
                    if not os.path.exists(path):
                        faults.append(f'{f} is not there')
                        continue
                    data = open(path, 'rb').read()
                    if sha256(data) != s:
                        faults.append(f'{f} is not the file {FOLDER}/{INDEX} holds (sha256)')
                    if f not in files or not np.array_equal(pixels(data), files[f][1]):
                        faults.append(f'{f} is not the picture the shipped track gives now, pixel for pixel')
        for f in sorted(f'{FOLDER}/{n}' for n in os.listdir(HERE) if n.lower().endswith('.png')):
            if f not in files:
                faults.append(f'{f} is a picture of this folder no track gives')
        for f in faults:
            print(f'rims: {f}')
        if faults:
            return 1
    else:
        for n in os.listdir(HERE):
            if n.lower().endswith('.png') and f'{FOLDER}/{n}' not in files:
                os.remove(os.path.join(HERE, n))
        for f, (data, _) in files.items():
            with open(os.path.join(SRC, f), 'wb') as o:
                o.write(data)
        with open(index_path, 'w', encoding='utf8') as o:
            o.write(json.dumps(index, indent=2) + '\n')
    print(f'rims: {len(index["rows"])} tracks with a rim and a shape; {len(index["none"])} with neither' + (', whole' if check else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
