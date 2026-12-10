#!/usr/bin/env python3
"""KIT 121, A LOOK OF THE HANDS' NEW ROWS THROUGH THE GAME'S OWN COMPOSER AND PAINTER, before a binder lays them.

    python3 assets-src/ui-kit/proof_hands_lay.py <out file>

Writes the file that `node tests/world/kit/stills.mjs --lay <out file> --out <folder> <screen>/<moment> ...` reads:
for every carried layout of the moments of proof_hands_lay.json (every shape and every Text size), the layout's own
elements with ONE change: each element the look names is drawn as the kit's row, without the fields by which it
draws itself by code today, and where the look says a least height, its box is that high about its own middle.
The same stills with `--source` and no `--lay` are the BEFORE; proof_swap.py sets the two side by side and proves
they differ. NOTHING IS BOUND and no file of src/ or public/ is written: the tool's trial, NOT a moment of the game.
Reads no clock and no random number. Prints, per layout, how many elements it changed; a moment's shape with none
is said so (an upright phone's Settings holds no lined well).
"""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def main(argv):
    if len(argv) != 1:
        raise SystemExit(__doc__)
    look = json.loads((HERE / 'proof_hands_lay.json').read_text(encoding='utf8'))
    out, said = {}, []
    for row in look['looks']:
        word = row['named']
        for moment in row['moments']:
            screen, stem = moment.split('/')
            for path in sorted((ROOT / look['layouts'] / screen).glob(stem + '_*.json')):
                layout = json.loads(path.read_text(encoding='utf8'))
                # the moment's own files alone: the stem, then the layout's shape, then a Text size or nothing
                rest = path.stem[len(stem) + 1:]
                if not (rest == layout.get('shape') or rest.startswith(str(layout.get('shape')) + '_t')):
                    continue
                changed = 0

                def walk(e):
                    nonlocal changed
                    name = e.get('name')
                    if isinstance(name, str) and (name == word or name.endswith(' ' + word)) and 'part' not in e and 'box' in e:
                        for field in row['drop']:
                            e.pop(field, None)
                        e['part'] = row['part']
                        least = row.get('least_h')
                        if least is not None and e['box'][3] < least:
                            x, y, w, h = e['box']
                            e['box'] = [x, y + h / 2 - least / 2, w, least]
                        changed += 1
                    for c in e.get('children') or []:
                        walk(c)

                for e in layout.get('elements') or []:
                    walk(e)
                said.append(f'{path.stem}: {changed} drawn as {row["part"]}' if changed else f'{path.stem}: NONE named "{word}", as it is')
                if changed:
                    out[path.stem] = layout['elements']
    Path(argv[0]).parent.mkdir(parents=True, exist_ok=True)
    Path(argv[0]).write_text(json.dumps(out), encoding='utf8')
    print('\n'.join(said))
    print(f'{len(out)} layouts laid anew in {argv[0]}')


if __name__ == '__main__':
    main(sys.argv[1:])
