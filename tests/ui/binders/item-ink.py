#!/usr/bin/env python3
"""Makes src/ui/item-ink.json from the pictures of public/assets/items (the lead's ruling of Dec 6, 2026,
4:12 PM MT: the shape of a picture's ink is read from "the table your item-shapes.ts holds made from [the pack's
record] by a script"; tests/ui/binders/item-ink.test.ts holds every row to the pack's row).

Run from the repo's root:  python3 tests/ui/binders/item-ink.py          (writes the table)
                           python3 tests/ui/binders/item-ink.py --check  (says whether the table is the one it makes)

A row a file of the pack's `sheets[]`, by the file's name without its ending:
  size    the file's breadth and height in its own pixels, as the pack's row has them
  sha256  of the file's bytes, as the pack's row has it (the script stops where the file is not the pack's)
  aslant  from the picture's middle to its ink's left, top, right and foot, in the picture's own pixels, when the
          picture is turned clockwise till its file's diagonal from the lower left to the upper right stands at
          the half of a quarter turn. Ink is every pixel that is not wholly clear; of the turned picture, every
          pixel the ink covers by the half or more.
Needs Pillow. The numbers here are the measuring's own (a turn's degrees, a byte's half), none of the game.
"""
import hashlib
import json
import math
import os
import sys

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
PACK = os.path.join(ROOT, 'public', 'assets', 'items')
TABLE = os.path.join(ROOT, 'src', 'ui', 'item-ink.json')
NOTE = ('Made by tests/ui/binders/item-ink.py from the pictures of public/assets/items; do not edit by hand. '
        'A row a picture: size and sha256 as the pack\'s row has them; aslant: from the picture\'s middle to its '
        'ink\'s [left, top, right, foot], in the picture\'s own pixels, when the picture is turned clockwise till '
        'its file\'s diagonal from the lower left to the upper right stands at the half of a quarter turn.')
HALF_A_QUARTER_TURN = 45.0
HALF_COVERED = 127


def row_of(sheet):
    path = os.path.join(PACK, sheet['file'])
    with open(path, 'rb') as f:
        sha = hashlib.sha256(f.read()).hexdigest()
    if sha != sheet['sha256']:
        sys.exit(f"{sheet['file']}: the file is {sha}, the pack's row says {sheet['sha256']}")
    picture = Image.open(path).convert('RGBA')
    if list(picture.size) != [sheet['width'], sheet['height']]:
        sys.exit(f"{sheet['file']}: the file is {picture.size}, the pack's row says {sheet['width']} x {sheet['height']}")
    width, height = picture.size
    turn = HALF_A_QUARTER_TURN - math.degrees(math.atan(width / height))
    ink = picture.split()[3].point(lambda v: 255 if v > 0 else 0)
    # Pillow turns counter-clockwise by a positive angle, about the picture's middle, in a box that holds it whole.
    turned = ink.rotate(-turn, expand=True, resample=Image.BICUBIC).point(lambda v: 255 if v > HALF_COVERED else 0)
    box = turned.getbbox()
    if box is None:
        sys.exit(f"{sheet['file']}: no ink")
    mid = (turned.width / 2, turned.height / 2)
    return {'size': [width, height], 'sha256': sha,
            'aslant': [mid[0] - box[0], mid[1] - box[1], box[2] - mid[0], box[3] - mid[1]]}


def main():
    with open(os.path.join(PACK, 'pack.json'), encoding='utf8') as f:
        sheets = json.load(f)['sheets']
    rows = {os.path.splitext(s['file'])[0]: row_of(s) for s in sorted(sheets, key=lambda s: s['file'])}
    lines = ',\n'.join(f'  {json.dumps(name)}: {json.dumps(row)}' for name, row in rows.items())
    text = '{\n "note": ' + json.dumps(NOTE) + ',\n "pictures": {\n' + lines + '\n }\n}\n'
    if '--check' in sys.argv:
        with open(TABLE, encoding='utf8') as f:
            same = f.read() == text
        print(f"item ink: {len(rows)} rows; the table is {'the one this script makes' if same else 'NOT the one this script makes'}")
        sys.exit(0 if same else 1)
    with open(TABLE, 'w', encoding='utf8') as f:
        f.write(text)
    print(f'item ink: {len(rows)} rows written to {os.path.relpath(TABLE, ROOT)}')


if __name__ == '__main__':
    main()
