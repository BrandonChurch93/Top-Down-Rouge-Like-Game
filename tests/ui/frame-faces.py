#!/usr/bin/env python3
"""frame-faces.py: where the FACE of a frame of the kit begins under its top band and ends over its foot band.

    python3 tests/ui/frame-faces.py            writes src/ui/frame-faces.json
    python3 tests/ui/frame-faces.py --check    writes nothing; exit 1 if the file on hand differs
    python3 tests/ui/frame-faces.py --check --kit=<folder>    the same of another kit's folder (a test's copy)

src/ui/part-edges.json (tests/ui/fit/part-edges.py) tells the face of a PLATE and the paint of a PIECE; of a part the
register calls a frame (a row of the settings, plate.row) it tells nothing, so a word on a frame could be laid by
the frame's box alone. The check of the words' middles (tests/ui/words-middle-inpage.js `reach`) reads the face of
whatever a word stands on from the built page: from the word outward, each pixel the mean of itself and two at each
side, until a channel steps by more than 40 from the mean of the last twelve. This script walks the same way, in the
picture's OWN pixels, from the picture's middle row up and down, along the columns of the run between the frame's
corners (`slice`), and writes for every frame that paints its own middle (`middle: own`) and is of one file:

    `size` [wide, high]: the picture's own, so a reader can tell its scale as drawn;
    `top`, `foot`: how many rows in from the picture's top and from its foot the face begins, the middle one of the
        columns walked.

A frame whose walk meets no step before the picture's edge at a side (it has no band there) is not written.
"""
import json
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kit-register'))
import strips  # noqa: E402  (tests/ui/kit-register/strips.py: a row written as strips is read as the whole it stands for)

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
OWN_KIT = os.path.join(ROOT, 'public', 'assets', 'ui')
# The kit's folder: the game's own, or another named by --kit=<folder> (a test's copy; the table is then only checked, never written).
KIT = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--kit=')), OWN_KIT)
REGISTER = os.path.join(KIT, 'kit', 'register.json')
OUT = os.path.join(ROOT, 'src', 'ui', 'frame-faces.json')

# The check's own walk (tests/ui/words-middle-inpage.js): the step of a channel that ends the ground, the pixels
# behind whose mean it is told from, the pixels at each side a pixel is taken with, and the columns walked.
STEP = 40
WINDOW = 12
SMOOTH = 2
COLUMNS = 24


def median(values):
    s = sorted(values)
    return s[(len(s) - 1) // 2] if len(s) % 2 else (s[len(s) // 2 - 1] + s[len(s) // 2]) / 2


def walk(px, wide, high, x, y, dy):
    """How many rows the ground runs from (x, y) up (dy -1) or down (dy 1) before the paint steps; None at the picture's edge."""
    def smooth(yy):
        cols = [c for c in range(x - SMOOTH, x + SMOOTH + 1) if 0 <= c < wide]
        return [sum(px[c, yy][k] for c in cols) / len(cols) for k in range(3)]
    behind = [smooth(y)]
    count = 0
    while True:
        y += dy
        if y < 0 or y >= high:
            return None
        last = behind[-WINDOW:]
        mean = [sum(p[k] for p in last) / len(last) for k in range(3)]
        here = smooth(y)
        if max(abs(here[k] - mean[k]) for k in range(3)) > STEP:
            return count
        behind.append(here)
        count += 1


def face(im, row):
    wide, high = im.size
    # Over black: what a clear pixel shows is not the frame's.
    ground = Image.new('RGBA', im.size, (0, 0, 0, 255))
    px = Image.alpha_composite(ground, im.convert('RGBA')).load()
    cut = row['slice']
    left, right = cut['left'], wide - cut['right']
    if right - left < 1:
        return None
    mid = high // 2
    xs = sorted({left + round((right - 1 - left) * n / (COLUMNS - 1)) for n in range(COLUMNS)})
    ups = [walk(px, wide, high, x, mid, -1) for x in xs]
    downs = [walk(px, wide, high, x, mid, 1) for x in xs]
    if any(v is None for v in ups) or any(v is None for v in downs):
        return None
    return {'size': [wide, high], 'top': mid - median(ups), 'foot': high - 1 - (mid + median(downs))}


def main():
    if KIT != OWN_KIT and '--check' not in sys.argv[1:]:
        print('src/ui/frame-faces.json is written from the game\'s own kit only: name --check with --kit.')
        sys.exit(1)
    with open(REGISTER, encoding='utf8') as f:
        register = json.load(f)
    parts = {}
    for name in sorted(register['parts']):
        row = register['parts'][name]
        if row.get('kind') != 'frame' or row.get('middle') != 'own' or 'slice' not in row or not isinstance(row.get('file'), str):
            continue
        path = os.path.join(KIT, row['file'])
        if not os.path.isfile(path):
            continue
        # A row written as the strips of its band names a pack: measured as the whole picture it stands for (R210).
        with strips.whole_of(path, row) as im:
            if list(im.size) != list(row['size']):
                continue
            told = face(im, row)
        if told is not None:
            parts[name] = told
    note = ('Made by tests/ui/frame-faces.py from the pictures of public/assets/ui/kit: of every frame that paints its own middle, how many rows in from the '
            "picture's top and from its foot its face begins, in the picture's own pixels, walked as the check of the words' middles walks the built page. Not typed by hand.")
    rows = ',\n'.join(f'  {json.dumps(name)}: {json.dumps(parts[name])}' for name in parts)
    text = '{\n "note": ' + json.dumps(note, ensure_ascii=False) + ',\n "parts": {\n' + rows + '\n }\n}\n'
    if '--check' in sys.argv[1:]:
        on_hand = open(OUT, encoding='utf8').read() if os.path.exists(OUT) else ''
        if on_hand != text:
            print('src/ui/frame-faces.json is not what tests/ui/frame-faces.py reads from the pictures: run the script and commit the file.')
            sys.exit(1)
        print(f'src/ui/frame-faces.json: {len(parts)} frames, as the pictures tell them.')
        return
    with open(OUT, 'w', encoding='utf8') as f:
        f.write(text)
    print(f'wrote src/ui/frame-faces.json: {len(parts)} frames.')


if __name__ == '__main__':
    main()
