#!/usr/bin/env python3
"""The kit's pictures that no window draws as large as they are cut, made smaller once: for every row of
asked.json (the plan, written by pipeline/art/ui_kit.trim.mjs from the game's own composer), a file of the same
name in this folder. Nothing is generated: the file the kit ships today is read, and it is never written.

    python3 assets-src/ui-kit/trim/make.py            writes the trimmed pictures, the masks and trim.json
    python3 assets-src/ui-kit/trim/make.py --check    writes nothing; exit 1 when a file or trim.json is not
                                                      what the plan and its pictures give now

THE ORDER (the lead, Dec 5, 2026, 2:12 AM MT): "TRIM THE 51 TO THEIR WIDEST DRAW ...: no picture under its
widest draw of the table (round up so every slice of binds.json stays a whole px), the slices scaled with it".

HOW. The plan gives each picture its cut lines (`x`, `y`: where each lies on the file, and where it comes to lie
on the made file): a frame's four slices, a plate's two caps. Every block between two lines across and two
lines down is made by itself, with Pillow's Lanczos filter, on colour multiplied by its alpha (so that no colour
of a clear pixel bleeds into its neighbour), to the whole px the plan gives it, and the blocks are set side by
side. So a cut lies on a whole px at the very place of the picture it lay on before, nothing of a run is mixed
into a corner, and the painter cuts the made file where it cut the other. No size is worked out here: every one
is the plan's.

A WELL'S MASK is made by its track's lines, then set whole or clear again by its half (a pixel half there or
more is of the well: the mask the painter lays is white and whole where the well is and clear elsewhere, as
assets-src/ui-kit/wells/make.py writes it). Its bounds, read on the made mask (px in from each side, as the
wells' index writes them), are written as the track's `well`.

Needs Pillow and numpy. Reads no clock and no random number: the same sources give the same pixels.
"""
import hashlib
import io
import json
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
ROOT = os.path.dirname(os.path.dirname(SRC))
FOLDER = 'trim'
ASKED = 'asked.json'
INDEX = 'trim.json'
# A pixel of a mask this much there or more is of the well: the half of a whole alpha.
HALF = 128
NOTE = ('Written by `python3 assets-src/ui-kit/trim/make.py`; never by hand. Every picture of asked.json made smaller once: '
        '`file` in this folder with its sha256, made of `of` (untouched), each block between two cut lines by itself (`x`, `y`: '
        'px of the file, px of the made file). `rows` are the numbers of each row that draws the picture, in the made file\'s px; '
        'the `well` of a track with a mask is read on the made mask. The rest is the plan\'s own (pipeline/art/ui_kit.trim.mjs).')


def sha256(b):
    return hashlib.sha256(b).hexdigest()


def encode(img, ext):
    out = io.BytesIO()
    if ext == '.png':
        img.save(out, format='PNG', optimize=True)
    elif ext == '.webp':
        img.save(out, format='WEBP', lossless=True, quality=100, method=6, exact=True)
    else:
        raise SystemExit(f'{ext}: neither a PNG nor a WebP')
    return out.getvalue()


def pixels(b):
    return np.asarray(Image.open(io.BytesIO(b)).convert('RGBA'))


def smaller(rgba, xs, ys):
    """The picture made by the plan's lines: every block by itself."""
    out = Image.new('RGBA', (xs[-1][1], ys[-1][1]), (0, 0, 0, 0))
    for (x0, u0), (x1, u1) in zip(xs, xs[1:]):
        for (y0, v0), (y1, v1) in zip(ys, ys[1:]):
            block = rgba.crop((x0, y0, x1, y1))
            size = (u1 - u0, v1 - v0)
            if size[0] < 1 or size[1] < 1:
                raise SystemExit(f'a block of {size[0]} x {size[1]} px: the plan leaves it no px')
            if block.size != size:
                block = block.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
            out.paste(block, (u0, v0))
    return out


def make(encoded=True):
    """The made pictures and their index. `encoded` False (a check) makes the pixels and not the files' bytes: a
    check holds the files on disk to the pixels made now, never to bytes an encoder gives (as narrow/make.py)."""
    asked = json.load(open(os.path.join(HERE, ASKED), encoding='utf8'))
    rows, files = {}, {}
    for out in sorted(asked['rows']):
        a = asked['rows'][out]
        raw = open(os.path.join(ROOT, a['of']), 'rb').read()
        if sha256(raw) != a['of_sha256']:
            raise SystemExit(f'{out}: {a["of"]} is not the file {FOLDER}/{ASKED} holds (sha256: run pipeline/art/ui_kit.trim.mjs)')
        img = Image.open(io.BytesIO(raw)).convert('RGBA')
        if list(img.size) != a['from']:
            raise SystemExit(f'{out}: {a["of"]} is {img.size[0]} x {img.size[1]}, the plan says {a["from"][0]} x {a["from"][1]}')
        xs, ys = a['x'], a['y']
        if xs[0] != [0, 0] or ys[0] != [0, 0] or xs[-1][0] != img.size[0] or ys[-1][0] != img.size[1] or [xs[-1][1], ys[-1][1]] != a['size']:
            raise SystemExit(f'{out}: the plan\'s lines do not span the picture and the made size')
        made = smaller(img, xs, ys)
        row = dict(a)
        if a.get('mask'):
            m = np.asarray(made)
            there = m[:, :, 3] >= HALF
            if not there.any():
                raise SystemExit(f'{out}: the made mask holds no well')
            m = np.zeros_like(m)
            m[there] = 255
            made = Image.fromarray(m, 'RGBA')
            cols, lines = np.where(there.any(axis=0))[0], np.where(there.any(axis=1))[0]
            row['well'] = [int(cols[0]), int(lines[0]), int(made.size[0] - 1 - cols[-1]), int(made.size[1] - 1 - lines[-1])]
        ext = os.path.splitext(out)[1].lower()
        file = f'{FOLDER}/{os.path.basename(out)}'
        data = encode(made, ext) if encoded else None
        if encoded and not np.array_equal(pixels(data), np.asarray(made)):
            raise SystemExit(f'{file}: the file read back is not the picture made')
        files[file] = (data, np.asarray(made))
        row['file'] = file
        row['sha256'] = sha256(data) if encoded else None
        rows[out] = row
    # The bounds of a track's well are those of its made mask.
    for out, row in rows.items():
        if row.get('mask'):
            track = rows.get(row['follows'])
            if track is None or row['track'] not in track.get('rows', {}):
                raise SystemExit(f'{out}: a mask whose track {row["follows"]} is not in the plan')
            track['rows'][row['track']]['well'] = row['well']
    return {'note': NOTE, 'rows': rows}, files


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
            # The files' own bytes may differ from one build of the encoder to another; their pixels may not.
            def bare(i):
                i = json.loads(json.dumps(i))
                for r in i['rows'].values():
                    r.pop('sha256', None)
                return i
            if bare(held) != bare(index):
                faults.append(f'{FOLDER}/{INDEX} is not what the plan and its pictures give now')
            for r in held['rows'].values():
                path = os.path.join(SRC, r['file'])
                if not os.path.exists(path):
                    faults.append(f'{r["file"]} is not there')
                    continue
                data = open(path, 'rb').read()
                if sha256(data) != r['sha256']:
                    faults.append(f'{r["file"]} is not the file {FOLDER}/{INDEX} holds (sha256)')
                if r['file'] not in files or not np.array_equal(pixels(data), files[r['file']][1]):
                    faults.append(f'{r["file"]} is not the picture the plan gives now, pixel for pixel')
        on_disk = sorted(f'{FOLDER}/{n}' for n in os.listdir(HERE) if n.lower().endswith(('.png', '.webp')))
        for f in on_disk:
            if f not in files:
                faults.append(f'{f} is a picture of this folder the plan does not ask')
        for f in faults:
            print(f'trim: {f}')
        if faults:
            return 1
    else:
        for n in os.listdir(HERE):
            if n.lower().endswith(('.png', '.webp')) and f'{FOLDER}/{n}' not in files:
                os.remove(os.path.join(HERE, n))
        for f, (data, _) in files.items():
            with open(os.path.join(SRC, f), 'wb') as o:
                o.write(data)
        with open(index_path, 'w', encoding='utf8') as o:
            o.write(json.dumps(index, indent=2) + '\n')
    n = len(index['rows'])
    m = sum(1 for r in index['rows'].values() if r.get('mask'))
    was = sum(r['from'][0] * r['from'][1] * 4 for r in index['rows'].values())
    now = sum(r['size'][0] * r['size'][1] * 4 for r in index['rows'].values())
    print(f'trim: {n} pictures ({m} of them masks), {was} bytes loaded before, {now} after' + (', whole' if check else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
