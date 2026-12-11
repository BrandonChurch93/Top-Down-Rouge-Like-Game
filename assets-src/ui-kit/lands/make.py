#!/usr/bin/env python3
"""The saved run's land on its card (KIT 134, O2616): for every land whose picture the menus' pack does not hold,
the approved key picture of the land whole, reduced once to the largest draw of the card's place. WORKING
PICTURES, NOT APPROVED IN THIS PLACE; nothing is generated, cut or repainted, and none is enlarged.

    python3 assets-src/ui-kit/lands/make.py            writes the copies and lands.json
    python3 assets-src/ui-kit/lands/make.py --check    writes nothing; exit 1 when a copy or lands.json is not
                                                       what the takes and the carried files give now

WHY. The binder of the saved run puts the run's own land into the picture of the Resume card and of the panel of
the saved run (src/ui/binders/resume_panel.ts `showLand`), and the page reads the row `picture.<the land's code>`
(src/ui/menu-pictures.ts). The menus' pack holds land 1 alone, so a run saved in another land stood a bare plate.

WHY NOT THE PICTURE AT ITS OWN SIZE. A picture of the menus is loaded with all the others while the menus stand
(src/app/doorways/picture-memory.mjs: "the heavier of the menus and of each land stands beside the base"). Seven
paintings at their own size are more than the menus have room for; the card draws a small part of one. So each
copy is as large as the largest draw of the place and no larger. The painting at the size the Land view, the
World Map and Mount won name is not made here: it waits on a hold by screen.

WHICH LANDS, read: the lands of the data (src/data/levels.json `lands[].code`) less those the menus' pack holds
(public/assets/pictures/pack.json `sheets[].name`). The take of each is its row's in assets-src/ui-kit/binds.json
(`picture.<code>`: `take`, a byte copy of references/approved/ under original/picked/, which stays as it came).

HOW LARGE, read and typed nowhere: THE PLACE is every element of a carried layout that the binder renames (the
names of `PLACE` below, READ in src/ui/binders/resume_panel.ts `LAND_PICTURE`) and that lays a picture of the
planning's cache whole. Its box is in the units of its file's family; a family's px to a unit in its judged window
is src/data/ui/rules.json `shapes.<family>.px_per_pt`. The place lays its picture to cover (the layouts' `fit`;
research/round7/compose/SCHEMA.md l.95: "`cover` (default: fills the box, keeps its shape, crops)"), so the
picture is drawn at the larger of the box's width over the picture's and its height over the picture's: THE SHARE.
The copy is the take at the largest share over all places, rounded up to a whole row; never above 1.
A window larger than the judged ones draws the copy enlarged: NOT CURED here, the judged windows are the measure.

What IS typed is of the file alone (`QUALITY`, `METHOD`: a PICK, the Title's cuts' own, title/make.py).
Needs Pillow with WebP. Reads no clock and no random number. Writes into this folder alone.
"""
import hashlib
import io
import json
import math
import os
import re
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.abspath(os.path.join(HERE, '..'))
ROOT = os.path.abspath(os.path.join(KIT, '..', '..'))
LAYOUTS = os.path.join(ROOT, 'src', 'ui', 'layouts')
QUALITY, METHOD = 90, 6

FOLDER = os.path.basename(HERE)
WHOLE = 'picture.'
SHIPS_AS = '.webp'
RECORD = 'lands.json'
# The place: the names the binder renames, and the planning's cache a carried file names a picture in.
PLACE = re.compile(r'^(?:tile )?(?:saved run|Resume card) picture, ')
CACHE = 'art/cache/'
MANIFEST = 'MANIFEST.json'


def read(*path):
    with open(os.path.join(ROOT, *path), encoding='utf8') as f:
        return json.load(f)


def owed():
    """The codes of the lands whose picture the menus' pack does not hold, in the data's order."""
    held = {s.get('name') for s in read('public', 'assets', 'pictures', 'pack.json').get('sheets', [])}
    return [land['code'] for land in read('src', 'data', 'levels.json')['lands'] if isinstance(land.get('code'), str) and WHOLE + land['code'] not in held]


def places():
    """Every place of the saved run's land in the carried files: (width in px, height in px, the file, the name)."""
    shapes = read('src', 'data', 'ui', 'rules.json')['shapes']
    out = []
    for screen in sorted(os.listdir(LAYOUTS)):
        folder = os.path.join(LAYOUTS, screen)
        if not os.path.isdir(folder):
            continue
        for name in sorted(os.listdir(folder)):
            if not name.endswith('.json') or name == MANIFEST:
                continue
            laid = read('src', 'ui', 'layouts', screen, name)
            stack = list(laid.get('elements', []))
            while stack:
                e = stack.pop()
                stack.extend(e.get('children', []))
                if not (isinstance(e.get('name'), str) and PLACE.match(e['name']) and isinstance(e.get('picture'), str) and e['picture'].startswith(CACHE) and 'crop' not in e):
                    continue
                by = shapes[laid['shape']]['px_per_pt']
                out.append((e['box'][2] * by, e['box'][3] * by, f'{screen}/{name}', e['name']))
    if not out:
        raise SystemExit('no carried file lays the saved run\'s land: nothing to size a copy by')
    return out


def size_of(take, drawn):
    """The copy's size for a take's size: the take at the largest share a place draws it by, rounded up to a whole row; never enlarged."""
    w, h = take
    share, at = max(((max(pw / w, ph / h), (pw, ph, where, name)) for pw, ph, where, name in drawn), key=lambda x: x[0])
    if share >= 1:
        return (w, h), 1.0, at
    rows = math.ceil(h * share)
    return (round(w * rows / h), rows), share, at


def main():
    check = '--check' in sys.argv
    binds = read('assets-src', 'ui-kit', 'binds.json')['rows']
    drawn = places()
    wrong = 0
    lands = {}
    largest = None
    for code in owed():
        row = binds.get(WHOLE + code)
        name = f'{WHOLE}{code}{SHIPS_AS}'
        if row is None or row.get('piece') != f'{FOLDER}/{name}':
            raise SystemExit(f'{WHOLE}{code}: binds.json holds no row of it whose piece is {FOLDER}/{name}')
        raw = open(os.path.join(KIT, row['take']), 'rb').read()
        take = Image.open(io.BytesIO(raw)).convert('RGB')
        size, share, at = size_of(take.size, drawn)
        largest = {'px': [at[0], at[1]], 'file': at[2], 'name': at[3]}
        made = take if size == take.size else take.resize(size, Image.LANCZOS)
        buf = io.BytesIO()
        made.save(buf, 'WEBP', quality=QUALITY, method=METHOD)
        data = buf.getvalue()
        lands[name] = {'take': row['take'], 'take_from': row['take_from'], 'take_sha256': hashlib.sha256(raw).hexdigest(), 'take_size': list(take.size),
                       'size': list(size), 'reduced_to': round(size[1] / take.size[1], 6), 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
        path = os.path.join(HERE, name)
        rel = os.path.relpath(path, ROOT)
        if check:
            same = os.path.exists(path) and open(path, 'rb').read() == data
            wrong += 0 if same else 1
            print(f'{"ok   " if same else "WRONG"} {rel}')
        else:
            open(path, 'wb').write(data)
            print(f'{rel}: {size[0]} x {size[1]}, {len(data)} B; {os.path.basename(row["take"])} ({take.size[0]} x {take.size[1]}) reduced to {size[1] / take.size[1]:.4f}')
    record = json.dumps({
        'note': 'The saved run\'s land on its card (KIT 134, O2616), WORKING PICTURES, NOT APPROVED IN THIS PLACE: the approved key picture of each land the menus\' pack does not hold, whole, reduced once to the largest draw of the place. Written by lands/make.py; never by hand.',
        'quality': QUALITY, 'method': METHOD,
        'place': {'what': 'the largest draw of the saved run\'s land over the carried files, in px of its family\'s judged window; the picture covers it', 'places': len(drawn), **(largest or {})},
        'lands': lands,
    }, indent=2) + '\n'
    rpath = os.path.join(HERE, RECORD)
    if check:
        same = os.path.exists(rpath) and open(rpath, encoding='utf8').read() == record
        wrong += 0 if same else 1
        print(f'{"ok   " if same else "WRONG"} {os.path.relpath(rpath, ROOT)}')
        sys.exit(1 if wrong else 0)
    open(rpath, 'w', encoding='utf8').write(record)


if __name__ == '__main__':
    main()
