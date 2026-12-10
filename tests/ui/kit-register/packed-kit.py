"""A COPY OF THE KIT WITH ROWS WRITTEN AS STRIPS, for the test of the readers (strips-readers.test.ts).

    python3 tests/ui/kit-register/packed-kit.py <folder>

Writes <folder>/kit/register.json and every file the register's folder holds: a link to the kit's own file, but
for the rows this script packs, whose file is the pack (`strips.pack`) and whose row carries `strips`:
  every PIECE laid whole whose middle is clear over more than half of its picture (the two page frames are
  such), by `strips.reach`;
  every FRAME that paints its own middle and shares its file with no other row, by two strips that hold the whole picture between them (its upper and
  its lower half), so nothing of a painted middle is lost and the file is still a pack.
Every other number of a row stays as it is. Prints what it packed, as JSON: {"pieces": {name: the pack's [width, height]}, "frames": {...}}.
Nothing of the game is typed here; the kit on hand is not written.
"""
import json
import os
import sys

from PIL import Image

import strips

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
KIT = os.path.join(ROOT, 'public', 'assets', 'ui')
HALF = 2


def main():
    out = sys.argv[1]
    for folder, _dirs, files in os.walk(KIT):
        there = os.path.join(out, os.path.relpath(folder, KIT))
        os.makedirs(there, exist_ok=True)
        for name in files:
            os.symlink(os.path.join(folder, name), os.path.join(there, name))
    with open(os.path.join(KIT, 'kit', 'register.json'), encoding='utf8') as f:
        register = json.load(f)
    packed = {'pieces': {}, 'frames': {}}
    # A file two rows name is left whole: a pack is the file of the one row that tells its strips.
    named = [row.get('file') for row in register['parts'].values()]
    for name in sorted(register['parts']):
        row = register['parts'][name]
        path = os.path.join(KIT, row.get('file', '')) if isinstance(row.get('file'), str) else None
        if path is None or not os.path.isfile(path) or named.count(row['file']) > 1 or row.get('turned') is True or 'ink' in row or 'px_per_pt' in row:
            continue
        with Image.open(path) as im:
            whole = im.convert('RGBA')
        if list(whole.size) != list(row.get('size', [])):
            continue
        w, h = whole.size
        if row.get('kind') == 'piece':
            told = strips.reach(whole)
            if told is None or (w - told['left'] - told['right']) * (h - told['top'] - told['bottom']) * HALF <= w * h:
                continue
            kind = 'pieces'
        elif row.get('kind') == 'frame' and row.get('middle') == 'own':
            told = {'left': 0, 'top': h // HALF, 'right': 0, 'bottom': h - h // HALF}
            kind = 'frames'
        else:
            continue
        row['strips'] = told
        there = os.path.join(out, row['file'])
        os.remove(there)
        pack = strips.pack(whole, told)
        pack.save(there, 'WEBP' if there.endswith('.webp') else 'PNG', lossless=True)
        packed[kind][name] = list(pack.size)
    # The copy's own register: the link to the kit's is taken away first, so the kit on hand is never written through it.
    told_in = os.path.join(out, 'kit', 'register.json')
    os.remove(told_in)
    with open(told_in, 'w', encoding='utf8') as f:
        json.dump(register, f)
    print(json.dumps(packed))


if __name__ == '__main__':
    main()
