#!/usr/bin/env python3
"""The kit's pictures that are wider than the most a side may be, baked narrower: for every original of kit.json
whose file is over `SIDE_MOST` of pipeline/art/ui_kit.mjs (the data's setting `shipped_picture_side_max_px`, read
from src/data/settings.json by the name the script gives; addendum 028, rule 7), a file of the same name in this
folder that is exactly that wide. Nothing is generated: the original is read, and the original is never written.

    python3 assets-src/ui-kit/narrow/make.py            writes the narrowed pictures, the masks and narrow.json
    python3 assets-src/ui-kit/narrow/make.py --check    writes nothing; exit 1 when a file or narrow.json is not
                                                        what the originals and the side give now

THE ORDER (the lead, Dec 4, 2026, 3:05 PM MT, on its ask of 2:58 PM MT): "The nine are BAKED NARROWER as you
pick: the run alone squeezed to a file of 2048 px, caps pixel for pixel, height the same, the two wells' masks
cut. Originals untouched; each row says narrowed and by how much."

HOW. A picture over the side is a plate or a frame with two ends and a run between them (kit.json: a plate's
`caps`, a frame's `slice` left and right). Where two rows share one original (box.block and plate.stat), the
longer end of the two is kept on each side, so that both rows' ends stay whole. The two ends are copied pixel for
pixel; the run between them is made shorter by exactly the px the file is over, with Pillow's Lanczos filter, on
colour multiplied by its alpha (so that no colour of a clear pixel bleeds into its neighbour); the height is not
touched. The painter stretches a plate's run and a frame's middle band along the box in any case: the run is
drawn at another length in every box, and no drawing of the game shows it at its painted length.

A WELL'S MASK (assets-src/ui-kit/wells/) is cut, not squeezed: its run is one column all along (held here: the
script stops where it is not), so the px are taken out of the run and every column left is the column it was.

WHAT IT REFUSES: a picture over the side that has no two ends (a piece), one the record marks `turned`, one that
is too tall, and a run shorter than the px to give. Those are not narrowed by this script and the kit's build
faults on them by name.

The side is read from pipeline/art/ui_kit.mjs by its name; no size is typed here.
"""
import hashlib
import io
import json
import os
import re
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
ROOT = os.path.dirname(os.path.dirname(SRC))
SCRIPT = 'pipeline/art/ui_kit.mjs'
SIDE_NAME = 'SIDE_NAME'
DATA = 'src/data/settings.json'
FOLDER = 'narrow'
INDEX = 'narrow.json'
WELLS = 'wells/wells.json'
NOTE = ('Written by `python3 assets-src/ui-kit/narrow/make.py`; never by hand. Every original of kit.json whose file is '
        'wider than `side` (pipeline/art/ui_kit.mjs, SIDE_MOST), baked to a file of exactly that width: the two ends '
        '(`ends`, px from the left and from the right) pixel for pixel, the run between them (`run`: before, after) '
        'squeezed by `by` px, the height the same. `of` is the original, untouched; `rows` the names of the record '
        'that draw it; `masks` the masks of their wells, cut by the same px out of a run that is one column all along.')


def sha256(b):
    return hashlib.sha256(b).hexdigest()


def side():
    text = open(os.path.join(ROOT, SCRIPT), encoding='utf8').read()
    m = re.search(r"^export const %s = '([a-z_]+)';" % SIDE_NAME, text, re.M)
    if not m:
        raise SystemExit(f'{SCRIPT} names no {SIDE_NAME}')
    row = json.load(open(os.path.join(ROOT, DATA), encoding='utf8')).get(m.group(1))
    if not row or row.get('kind') != 'number' or row.get('unitInValue') != 'px' or not isinstance(row.get('value'), int):
        raise SystemExit(f'{DATA} holds no {m.group(1)} that is a whole number of px')
    return row['value']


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


def ends_of(name, row):
    if isinstance(row.get('caps'), list) and len(row['caps']) == 2:
        return int(row['caps'][0]), int(row['caps'][1])
    if isinstance(row.get('slice'), dict):
        return int(row['slice']['left']), int(row['slice']['right'])
    raise SystemExit(f'{name}: over the side, and neither a plate with two ends nor a frame: not narrowed by this script')


def make(encoded=True):
    """The narrowed pictures and their index. `encoded` False (a check) makes the pixels and not the files' bytes:
    a check holds the files on disk to the pixels made now, never to bytes an encoder gives (they may differ from
    one build of the encoder to another), so the lossless encode at its slowest setting, which was nearly the whole
    of a check's time (MEASURED Dec 5, 2026, alone: 52,629 ms and 51,950 ms a check with it, against the 60,000 ms
    of the test that runs it; 61,509 ms in another agent's whole run), is not made there."""
    most = side()
    kit = json.load(open(os.path.join(SRC, 'kit.json'), encoding='utf8'))['rows']
    wells_path = os.path.join(SRC, WELLS)
    wells = json.load(open(wells_path, encoding='utf8'))['rows'] if os.path.exists(wells_path) else {}
    groups = {}
    for name, row in kit.items():
        if isinstance(row.get('original'), str) and isinstance(row.get('size'), list):
            groups.setdefault(row['original'], []).append(name)
    rows, files = {}, {}
    for original in sorted(groups):
        names = sorted(groups[original])
        raw = open(os.path.join(SRC, original), 'rb').read()
        img = Image.open(io.BytesIO(raw))
        w, h = img.size
        if w <= most and h <= most:
            continue
        for name in names:
            if sha256(raw) != kit[name]['sha256']:
                raise SystemExit(f'{name}: {original} is not the file kit.json holds (sha256)')
            if kit[name].get('turned') is True:
                raise SystemExit(f'{name}: over the side and turned: not narrowed by this script')
        if h > most:
            raise SystemExit(f'{original}: {w} x {h}, too tall: not narrowed by this script')
        ends = [ends_of(n, kit[n]) for n in names]
        left, right = max(e[0] for e in ends), max(e[1] for e in ends)
        by, run = w - most, w - left - right
        if run - by < 1:
            raise SystemExit(f'{original}: a run of {run} px cannot give {by} px')
        rgba = img.convert('RGBA')
        squeezed = rgba.crop((left, 0, w - right, h)).convert('RGBa').resize((run - by, h), Image.LANCZOS).convert('RGBA')
        out = Image.new('RGBA', (most, h))
        out.paste(rgba.crop((0, 0, left, h)), (0, 0))
        out.paste(squeezed, (left, 0))
        out.paste(rgba.crop((w - right, 0, w, h)), (most - right, 0))
        ext = os.path.splitext(original)[1].lower()
        file = f'{FOLDER}/{os.path.basename(original)}'
        data = encode(out, ext) if encoded else None
        # What is written is what was made: the file read back is the picture, pixel for pixel. (A check reads the
        # file on disk back against these pixels instead: main below.)
        if encoded and not np.array_equal(pixels(data), np.asarray(out)):
            raise SystemExit(f'{file}: the file read back is not the picture made')
        a, b = np.asarray(rgba), np.asarray(out)
        if not (np.array_equal(a[:, :left], b[:, :left]) and np.array_equal(a[:, w - right:], b[:, most - right:])):
            raise SystemExit(f'{file}: an end is not the original\'s pixel for pixel')
        files[file] = (data, np.asarray(out))
        row = {'file': file, 'sha256': sha256(data) if encoded else None, 'size': [most, h], 'of': original, 'of_sha256': sha256(raw), 'from': [w, h], 'by': by,
               'ends': [left, right], 'run': [run, run - by], 'rows': names}
        masks = {}
        for name in names:
            well = wells.get(name)
            if not well:
                continue
            mraw = open(os.path.join(SRC, well['file']), 'rb').read()
            if sha256(mraw) != well['sha256']:
                raise SystemExit(f'{name}: {well["file"]} is not the file {WELLS} holds (sha256)')
            mask = Image.open(io.BytesIO(mraw))
            if mask.size != (w, h):
                raise SystemExit(f'{name}: {well["file"]} is {mask.size[0]} x {mask.size[1]}, its track {w} x {h}')
            m = np.asarray(mask.convert('RGBA'))
            if not (m[:, left:w - right] == m[:, left:left + 1]).all():
                raise SystemExit(f'{name}: the run of {well["file"]} is not one column all along: it cannot be cut')
            cut = Image.fromarray(np.concatenate([m[:, :w - right - by], m[:, w - right:]], axis=1), 'RGBA')
            mfile = f'{FOLDER}/{os.path.basename(well["file"])}'
            mdata = encode(cut, '.png') if encoded else None
            files[mfile] = (mdata, np.asarray(cut))
            masks[name] = {'file': mfile, 'sha256': sha256(mdata) if encoded else None, 'of': well['file'], 'of_sha256': well['sha256']}
        if masks:
            row['masks'] = masks
        rows[original] = row
    return {'note': NOTE, 'side': most, 'rows': rows}, files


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
                    for m in r.get('masks', {}).values():
                        m.pop('sha256', None)
                return i
            if bare(held) != bare(index):
                faults.append(f'{FOLDER}/{INDEX} is not what the originals and the side give now')
            for r in held['rows'].values():
                for f, s in [(r['file'], r['sha256'])] + [(m['file'], m['sha256']) for m in r.get('masks', {}).values()]:
                    path = os.path.join(SRC, f)
                    if not os.path.exists(path):
                        faults.append(f'{f} is not there')
                        continue
                    data = open(path, 'rb').read()
                    if sha256(data) != s:
                        faults.append(f'{f} is not the file {FOLDER}/{INDEX} holds (sha256)')
                    if f not in files or not np.array_equal(pixels(data), files[f][1]):
                        faults.append(f'{f} is not the picture the original gives now, pixel for pixel')
        on_disk = sorted(f'{FOLDER}/{n}' for n in os.listdir(HERE) if n.lower().endswith(('.png', '.webp')))
        for f in on_disk:
            if f not in files:
                faults.append(f'{f} is a picture of this folder no original gives')
        for f in faults:
            print(f'narrow: {f}')
        if faults:
            return 1
    else:
        for f, (data, _) in files.items():
            with open(os.path.join(SRC, f), 'wb') as o:
                o.write(data)
        with open(index_path, 'w', encoding='utf8') as o:
            o.write(json.dumps(index, indent=2) + '\n')
    n = len(index['rows'])
    m = sum(len(r.get('masks', {})) for r in index['rows'].values())
    print(f'narrow: {n} pictures and {m} masks at {index["side"]} px' + (', whole' if check else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
