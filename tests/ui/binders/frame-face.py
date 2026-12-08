#!/usr/bin/env python3
"""Makes src/ui/binders/g2/frame-face.json from the kit's own pictures: where the PAINTED FACE of a frame begins
under its top rim and ends over its foot rim (the lead's rule of Dec 6, 2026, 1:50 AM MT: a word stands "in the
middle of the plate's PAINTED FACE, the flat face the eye sees inside the rim, the bevel, the studs, the lip and
the shadow, and not in the middle of the picture's box"; the lead's ruling (C) of Dec 7, 2026, 1:05 PM MT: a word
under a picture on its plate stands in the room the picture leaves, which ends at the face's foot).

Run from the repo's root:  python3 tests/ui/binders/frame-face.py          (writes the table)
                           python3 tests/ui/binders/frame-face.py --check  (says whether the table is the one it makes)

src/ui/part-edges.json (tests/ui/fit/part-edges.py) tells the face of the kit's plates and pieces; a FRAME (a
picture laid in nine slices, public/assets/ui/kit/register.json `kind`) has no row there. This table holds the
frames a binder of the menus lays a word by (FRAMES), a row a frame:
  file    the picture, as the register names it
  size    its breadth and height in its own pixels, as the register has them (the script stops where they differ)
  sha256  of the file's bytes: tests/ui/binders/frame-face.test.ts holds the row to the file the tree ships
  face    [top, foot]: how many rows of the picture, from its top and from its foot, are rim and not face.
HOW A ROW OF THE PICTURE IS READ: its light is the middle value (the median) of the light of its pixels over the
frame's run, between its side slices (the corners hold the rounded ends). The face's own light is the middle
value of the rows of the picture's middle third. From the middle row outward, a row is of the face while its
light stands within STEP levels of the face's own; the first row that does not is the rim's (a bevel, a gold
line), and the dark hairline the rim throws on the face is the face's.
Needs Pillow. The numbers here are the measuring's own (levels of light, a third), none of the game.
"""
import hashlib
import json
import os
import sys

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
KIT = os.path.join(ROOT, 'public', 'assets', 'ui')
REGISTER = os.path.join(KIT, 'kit', 'register.json')
TABLE = os.path.join(ROOT, 'src', 'ui', 'binders', 'g2', 'frame-face.json')
FRAMES = ('plate.row',)                     # the frames a binder lays a word by (src/ui/binders/g2/row-ink.ts)
NOTE = ('Made by tests/ui/binders/frame-face.py from the pictures of public/assets/ui/kit; do not edit by hand. '
        'A row a frame of the kit: file, size and sha256 of the picture it was read from; face: [top, foot], how '
        'many rows of the picture, from its top and from its foot, are rim and not the painted face.')
STEP = 16                                   # levels of 255: a row this far off the face's own light is the rim's
THIRD = 3
LIGHT = (0.2126, 0.7152, 0.0722)            # the light of a pixel: the weights of Rec. 709 on its red, green and blue
SEEN = 128                                  # a pixel is painted from this alpha up


def median(values):
    s = sorted(values)
    return s[len(s) // 2]


def face_of(im, row):
    """[top, foot] of a frame's picture, or None where its middle is not painted (a frame about a clear room)."""
    w, h = im.size
    px = im.load()
    cut = row['slice']
    run = range(cut['left'], w - cut['right'])
    if any(px[x, h // 2][3] < SEEN for x in run): return None

    def light(y):
        return median([sum(c * k for c, k in zip(px[x, y][:3], LIGHT)) if px[x, y][3] >= SEEN else float('inf') for x in run])
    own = median([light(y) for y in range(h // THIRD, h - h // THIRD)])
    top = h // 2
    while top - 1 >= 0 and abs(light(top - 1) - own) <= STEP: top -= 1
    foot = h // 2
    while foot + 1 < h and abs(light(foot + 1) - own) <= STEP: foot += 1
    return [top, h - 1 - foot]


def make():
    with open(REGISTER, encoding='utf8') as f:
        parts = json.load(f)['parts']
    out = {}
    for name in FRAMES:
        row = parts.get(name)
        if row is None or row.get('kind') != 'frame' or 'slice' not in row:
            sys.exit(f'frame-face: {name} is no frame of the register')
        path = os.path.join(KIT, row['file'])
        with open(path, 'rb') as f:
            sha = hashlib.sha256(f.read()).hexdigest()
        im = Image.open(path).convert('RGBA')
        if list(im.size) != list(row['size']):
            sys.exit(f'frame-face: {row["file"]} is {im.size[0]} x {im.size[1]}, the register says {row["size"][0]} x {row["size"][1]}')
        face = face_of(im, row)
        if face is None:
            sys.exit(f'frame-face: {name} has no painted middle')
        out[name] = {'file': row['file'], 'size': list(im.size), 'sha256': sha, 'face': face}
    return json.dumps({'_note': NOTE, 'parts': out}, indent=2) + '\n'


if __name__ == '__main__':
    made = make()
    if '--check' in sys.argv[1:]:
        with open(TABLE, encoding='utf8') as f:
            same = f.read() == made
        print(f'frame-face: {len(FRAMES)} frames, {"as carried" if same else "NOT as carried: run tests/ui/binders/frame-face.py"}')
        sys.exit(0 if same else 1)
    with open(TABLE, 'w', encoding='utf8') as f:
        f.write(made)
    print(f'frame-face: {len(FRAMES)} frames written')
