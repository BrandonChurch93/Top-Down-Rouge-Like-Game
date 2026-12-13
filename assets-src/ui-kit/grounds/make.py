#!/usr/bin/env python3
"""The grounds (KIT 140, O2803): for every land whose picture the menus' pack does not hold, the approved key
picture of the land for the screens that lay it large. WORKING PICTURES, NOT APPROVED IN THEIR PLACES and not
finished before the look sample is approved (the lead's word of Dec 10, 2026, 1:42 and 1:57 PM MT); nothing is
generated, cut or repainted, and none is enlarged. NONE IS A ROW OF THE KIT YET AND NONE IS IN THE PACK: the files
lie here made, with their bytes, so that the rev that may ship a kind brings rows alone.

    python3 assets-src/ui-kit/grounds/make.py            writes the files and grounds.json
    python3 assets-src/ui-kit/grounds/make.py --check    writes nothing; exit 1 when a file or grounds.json is not
                                                         what the takes, the carried files and the data give now

TWO KINDS of each land.

THE MAP'S COPY, `map.<code>.webp`. The World Map stands all the lands at once, a realm's ground each, and a
picture of the menus is loaded with all the others while the menus stand (src/app/doorways/picture-memory.mjs:
"the heavier of the menus and of each land stands beside the base"). So the copy is the take reduced once to the
largest draw of a realm's ground in the carried files of ONE family, `FAMILY` below, and a window of another
family draws it enlarged: NOT CURED here. WHY NO ROW: built into the pack and marked `menus`, the seven lift the
ledger's peak over its danger line (MEASURED on 1a6cd880 with them in, Dec 10, 2026: "FAIL the peak, 309.6 MB
... stands at or over the danger line of 300 MB"). The row waits on the ledger's rule for the menus' side (the
prober's mail of Dec 10, 2026, 2:30 PM MT; the lead's to rule).

THE WHOLE, `ground.<code>.webp`: the take at its own size, or reduced until its longer side is the data's setting
where the take is over it (src/data/settings.json `shipped_picture_side_max_px`; no take is today). For the Land
view, the Land rules and Mount won, which stand one land. WHY NO ROW: seven loaded together with the menus do
not fit, and no hold loads one land's picture alone; the row waits on a word `land` on a pack's row (asked of
the lead for kit/REQUESTS.md, Dec 10, 2026, 2:16 PM MT).

WHICH LANDS, read: the lands of the data (src/data/levels.json `lands[].code`) less those the menus' pack holds
(public/assets/pictures/pack.json `sheets[].name`). The take of each is the one its card's copy is bound to in
assets-src/ui-kit/binds.json (`picture.<code>`: `take`, a byte copy of references/approved/ under
original/picked/, which stays as it came; KIT 134).

HOW LARGE THE MAP'S COPY, read and typed nowhere: THE PLACE is every element of a carried layout named a realm's
ground (`PLACE` below, READ on the World Map's files: "realm ground LA8 (STAND-IN: the land's painting)") that
lays a picture of the planning's cache whole. Its box is in the units of its file's family; a family's px to a
unit in its judged window is src/data/ui/rules.json `shapes.<family>.px_per_pt`. The place lays its picture to
cover (research/round7/compose/SCHEMA.md l.95: "`cover` (default: fills the box, keeps its shape, crops)"), so
the picture is drawn at the larger of the box's width over the picture's and its height over the picture's: THE
SHARE. The copy is the take at the largest share over the places of `FAMILY`, rounded up to a whole row; never
above 1.

What IS typed: `FAMILY` (a PICK, the lead's yes of kt52, Dec 10, 2026, 2:15 PM MT: the family that draws a
realm's ground smallest, so that the lands the map stands together fit beside the menus' other pictures), and of
the file alone `QUALITY`, `METHOD` (a PICK, the Title's cuts' own, title/make.py) and `CHANNELS` (the bytes of a
pixel of a loaded picture, src/app/doorways/picture-memory.mjs `CHANNELS`: red, green, blue, alpha).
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
CHANNELS = 4
FAMILY = 'computer'

MAP = 'map.'
WHOLE = 'ground.'
PACKED = 'picture.'
SHIPS_AS = '.webp'
RECORD = 'grounds.json'
SIDE = 'shipped_picture_side_max_px'
# The place: the name the World Map's carried files give a realm's ground, and the planning's cache a carried file names a picture in.
PLACE = re.compile(r'^realm ground ')
CACHE = 'art/cache/'
MANIFEST = 'MANIFEST.json'


def read(*path):
    with open(os.path.join(ROOT, *path), encoding='utf8') as f:
        return json.load(f)


def owed():
    """The codes of the lands whose picture the menus' pack does not hold, in the data's order."""
    held = {s.get('name') for s in read('public', 'assets', 'pictures', 'pack.json').get('sheets', [])}
    return [land['code'] for land in read('src', 'data', 'levels.json')['lands'] if isinstance(land.get('code'), str) and PACKED + land['code'] not in held]


def places():
    """Every place of a realm's ground in the carried files: (width in px, height in px, the file, the name, the file's family)."""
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
            if laid.get('shape') not in shapes:
                continue
            by = shapes[laid['shape']]['px_per_pt']
            stack = list(laid.get('elements', []))
            while stack:
                e = stack.pop()
                stack.extend(e.get('children', []))
                if isinstance(e.get('name'), str) and PLACE.match(e['name']) and isinstance(e.get('picture'), str) and e['picture'].startswith(CACHE) and 'crop' not in e:
                    out.append((e['box'][2] * by, e['box'][3] * by, f'{screen}/{name}', e['name'], laid['shape']))
    if not any(p[4] == FAMILY for p in out):
        raise SystemExit(f'no carried file of the family {FAMILY} lays a realm\'s ground: nothing to size a copy by')
    return out


def share_of(size, place):
    return max(place[0] / size[0], place[1] / size[1])


def size_of(take, drawn):
    """The map's copy's size for a take's size: the take at the largest share a place of FAMILY draws it by, rounded up to a whole row; never enlarged."""
    w, h = take
    share, at = max(((share_of(take, p), p) for p in drawn if p[4] == FAMILY), key=lambda x: x[0])
    if share >= 1:
        return (w, h), at
    rows = math.ceil(h * share)
    return (round(w * rows / h), rows), at


def webp(picture):
    buf = io.BytesIO()
    picture.save(buf, 'WEBP', quality=QUALITY, method=METHOD)
    return buf.getvalue()


def main():
    check = '--check' in sys.argv
    binds = read('assets-src', 'ui-kit', 'binds.json')['rows']
    side = read('src', 'data', 'settings.json')[SIDE]['value']
    drawn = places()
    families = sorted({p[4] for p in drawn})
    wrong = 0
    maps, wholes = {}, {}
    largest = None

    def lay(name, data):
        nonlocal wrong
        path = os.path.join(HERE, name)
        rel = os.path.relpath(path, ROOT)
        if check:
            same = os.path.exists(path) and open(path, 'rb').read() == data
            wrong += 0 if same else 1
            print(f'{"ok   " if same else "WRONG"} {rel}')
        else:
            open(path, 'wb').write(data)
        return rel

    for code in owed():
        row = binds.get(PACKED + code)
        name = f'{MAP}{code}{SHIPS_AS}'
        if row is None or 'take' not in row or 'take_from' not in row:
            raise SystemExit(f'{PACKED}{code}: binds.json holds no row of it with a take: nothing to make the land\'s grounds from')
        raw = open(os.path.join(KIT, row['take']), 'rb').read()
        take = Image.open(io.BytesIO(raw)).convert('RGB')
        said = {'take': row['take'], 'take_from': row['take_from'], 'take_sha256': hashlib.sha256(raw).hexdigest(), 'take_size': list(take.size)}
        # The map's copy.
        size, at = size_of(take.size, drawn)
        largest = {'px': [at[0], at[1]], 'file': at[2], 'name': at[3]}
        data = webp(take if size == take.size else take.resize(size, Image.LANCZOS))
        # How much each family's largest place enlarges the copy (1 or under: not enlarged).
        enlarged = {f: round(max(share_of(size, p) for p in drawn if p[4] == f), 4) for f in families}
        maps[name] = {**said, 'size': list(size), 'reduced_to': round(size[1] / take.size[1], 6), 'bytes': len(data), 'loaded_bytes': size[0] * size[1] * CHANNELS,
                      'sha256': hashlib.sha256(data).hexdigest(), 'drawn_at_most': enlarged}
        rel = lay(name, data)
        if not check:
            print(f'{rel}: {size[0]} x {size[1]}, {len(data)} B; {os.path.basename(row["take"])} ({take.size[0]} x {take.size[1]}) reduced to {size[1] / take.size[1]:.4f}')
        # The whole.
        by = min(1.0, side / max(take.size))
        full = (round(take.size[0] * by), round(take.size[1] * by))
        data = webp(take if full == take.size else take.resize(full, Image.LANCZOS))
        name = f'{WHOLE}{code}{SHIPS_AS}'
        wholes[name] = {**said, 'size': list(full), 'reduced_to': round(full[1] / take.size[1], 6), 'bytes': len(data), 'loaded_bytes': full[0] * full[1] * CHANNELS, 'sha256': hashlib.sha256(data).hexdigest()}
        rel = lay(name, data)
        if not check:
            print(f'{rel}: {full[0]} x {full[1]}, {len(data)} B')
    total = lambda rows, key: sum(r[key] for r in rows.values())
    record = json.dumps({
        'note': 'The grounds (KIT 140, O2803), WORKING PICTURES, NOT APPROVED IN THEIR PLACES and not finished before the look sample is approved: the approved key picture of each land the menus\' pack does not hold, whole, in two kinds. NONE IS A ROW OF THE KIT YET AND NONE IS IN THE PACK. `map`: reduced once to the largest draw of a realm\'s ground in the carried files of one family, for the World Map, which stands all the lands at once; `drawn_at_most` says by how much the largest place of each family draws the copy (over 1: enlarged, not cured here); marked menus the seven lift the ledger of picture memory over its danger line, so the rows wait on the ledger\'s rule for the menus\' side. `whole`: at the take\'s own size, no side over the data\'s setting; the rows wait on a word `land` on a pack\'s row (one land\'s picture loaded alone). `bytes` is the file\'s; `loaded_bytes` the picture\'s once loaded (its px, four bytes a pixel). Written by assets-src/ui-kit/grounds/make.py; no hand in it.',
        'quality': QUALITY, 'method': METHOD,
        'map': {'family': FAMILY, 'place': {'what': f'the largest draw of a realm\'s ground over the carried files of the family {FAMILY}, in px of its judged window; the picture covers it', 'places': len([p for p in drawn if p[4] == FAMILY]), 'places_of_every_family': len(drawn), **(largest or {})},
                'bytes': total(maps, 'bytes'), 'loaded_bytes': total(maps, 'loaded_bytes'), 'lands': maps},
        'whole': {'side_most': side, 'bytes': total(wholes, 'bytes'), 'loaded_bytes': total(wholes, 'loaded_bytes'), 'lands': wholes},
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
