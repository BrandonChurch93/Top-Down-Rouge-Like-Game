#!/usr/bin/env python3
"""Books one take of a prepared giant: lays the picture tool's file, bytes untouched, under the folder's original/
(a take booked `not` under original/not-kept/: it gets no row of ASSETS.md, the keeper's row O2152, Dec 12, 2026)
and writes its line into the folder's takes.json (the painter's book that prepare.py reads).

  python3 src/world/bodies/big/dev/book.py <folder> <take, as t2_move> <the tool's file> <kept|not> "<when, MT>" "<why>"
          [--passed <path> ...]   the pictures passed in, when they are not the planned ones

It measures what it books and says it: the file's size, whether a solid pixel stands on a canvas edge, how many
figures stand apart on it, and the model the file's own content credentials name (the bytes of its caBX block).
It refuses a take whose file names another model than the one booked, a take number that is not the piece's next,
and a file already booked. Nothing is generated here: the take is made by hand of the painter, with the model
named in the call."""
import hashlib, json, os, re, shutil, sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

MODELS = {'gpt_image_2_6_flare': b'gpt-image-2.6-flare', 'gpt_image_2_6_sunburst': b'gpt-image-2.6-sunburst',
          'nano_banana_2_1': None, 'nano_banana_pro': None}
SOLID = 24
TRIPWIRE = 12   # ASSETS.md, The tripwire of takes


def measure(path):
    a = np.array(Image.open(path).convert('RGBA'))[..., 3]
    edge = int((a[0] > SOLID).sum() + (a[-1] > SOLID).sum() + (a[:, 0] > SOLID).sum() + (a[:, -1] > SOLID).sum())
    lab, n = ndi.label(a > SOLID)
    sizes = ndi.sum(a > SOLID, lab, range(1, n + 1)) if n else []
    boxes = sorted((s[1].start, s[0].start, s[1].stop, s[0].stop) for s, z in zip(ndi.find_objects(lab), sizes) if z > 2000)
    return a.shape[1], a.shape[0], edge, boxes


def main():
    args = sys.argv[1:]
    passed = None
    if '--passed' in args:
        i = args.index('--passed')
        passed, args = args[i + 1:], args[:i]
    folder, take, src, kept, at, why = args
    model = 'gpt_image_2_6_flare'
    m = re.fullmatch(r't(\d+)_([a-z]+)', take)
    if not m or kept not in ('kept', 'not'):
        raise SystemExit(__doc__)
    plan = json.load(open(os.path.join(folder, 'prepared.json'), encoding='utf8'))
    planned = {t['file']: t for t in plan['takes']}.get('t1_' + m.group(2))
    if planned is None:
        raise SystemExit(f'{take}: the take of no planned piece')
    book_path = os.path.join(folder, 'takes.json')
    book = json.load(open(book_path, encoding='utf8')) if os.path.exists(book_path) else []
    if any(b['file'] == take for b in book):
        raise SystemExit(f'{take}: booked already')
    n = 1 + sum(1 for b in book if b['piece'] == planned['piece'])
    if int(m.group(1)) != n:
        raise SystemExit(f"{take}: the next take of {planned['piece']} is take {n}")
    if n > TRIPWIRE:
        raise SystemExit(f"{take}: past the tripwire of {TRIPWIRE} takes a piece")
    data = open(src, 'rb').read()
    mark = MODELS[model]
    if mark is not None and mark not in data:
        raise SystemExit(f'{src}: its own block does not name {model}')
    where = 'original' if kept == 'kept' else os.path.join('original', 'not-kept')
    for there in ('original', os.path.join('original', 'not-kept')):
        if os.path.exists(os.path.join(folder, there, take + '.png')):
            raise SystemExit(f'{os.path.join(folder, there, take + ".png")} stands already')
    os.makedirs(os.path.join(folder, where), exist_ok=True)
    dst = os.path.join(folder, where, take + '.png')
    shutil.copyfile(src, dst)
    w, h, edge, boxes = measure(dst)
    said = f" MEASURED: the tool gave {w}x{h} where {planned['aspect_ratio']} was asked; {len(boxes)} figures stand apart; " + \
           ('no solid pixel on a canvas edge.' if edge == 0 else f'{edge} solid pixels on a canvas edge.')
    line = {'file': take, 'piece': planned['piece'], 'take': n, 'at': at, 'model': model, 'kept': kept == 'kept',
            'why': why.rstrip() + said}
    if passed is not None:
        line['passedIn'] = passed
    book.append(line)
    with open(book_path, 'w', encoding='utf8') as f:
        json.dump(book, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f"{take}: {w}x{h}, {len(data)} bytes, sha256 {hashlib.sha256(data).hexdigest()}, {len(boxes)} figures, edge {edge}, "
          f"asked {planned['figures']} figures")
    if len(boxes) != planned['figures']:
        print(f"  NOTE: {len(boxes)} figures stand apart, {planned['figures']} were asked", file=sys.stderr)


if __name__ == '__main__':
    main()
