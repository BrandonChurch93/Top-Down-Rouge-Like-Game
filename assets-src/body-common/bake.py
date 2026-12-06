#!/usr/bin/env python3
"""THE DARK EDGE BAKED INTO ITS KEY (the lead's ruling of Dec 6, 2026, 12:49 AM MT; no picture is generated here).

  python3 assets-src/body-common/bake.py <part folder> [<part folder> ...]          bake
  python3 assets-src/body-common/bake.py --undo <part folder> [<part folder> ...]   the edge a frame of its own again
  python3 assets-src/body-common/bake.py --again <part folder> [<part folder> ...]  after the part's own scripts ran anew

AFTER A PART'S OWN SCRIPTS (a regular's derive.py; an elite's make.py and crest.py) write its keys, its edge or its
part.json anew, `--again` bakes it anew: it takes back the bake where the part still says the word, and bakes. A
regular's derive.py keeps the word and leaves baked/ stale; an elite's make.py writes the pair of frames again and
drops the word. tests/world/bodies/baked.test.ts holds each baked file to its two files pixel for pixel, and the list
of the parts that are baked, so a part left stale or unbaked is red.

A body's outline is, as its derive script makes it, a frame of its own (`edge-<key>`, edge/<key>.png) as large as its
key, which the painter lays over the key at the same place, colour and opacity (src/world/bodies/regular.ts). Baked,
the pack holds ONE frame a key: this script lays edge/<key>.png over keys/<key>.png on the key's own canvas (the plain
"over" of two pictures with straight alpha, as the game's draw lays them) into baked/<key>.png, and rewrites the
part's part.json by script: the key's frame names baked/<key>.png (`of`: the two files it is made of), the `edge-`
frames are dropped, and the part says the word `"edge": "baked"`, which the packer copies into the pack and the
painter reads (the sheets builder's, agent/world-sheets-t51). keys/ and edge/ stay as they are: the derive script,
the outline's judge and the tests read them. Other layers of a key (an elite's `head-`, `nohead-` and their flash
frames) are not touched: they hold their share of the outline already (crest.py).
marks.json gains each baked file with its key's original. No number of the game is typed here.
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
ROOT = os.path.dirname(SRC)
WORD, BAKED, EDGE = 'edge', 'baked', 'edge-'
ME = '../body-common/bake.py'


def over(top, under):
    """`top` over `under`, both straight-alpha RGBA of one size, as 8 bits a channel."""
    t, u = np.asarray(top, float) / 255, np.asarray(under, float) / 255
    ta, ua = t[..., 3:4], u[..., 3:4]
    a = ta + ua * (1 - ta)
    rgb = np.where(a > 0, (t[..., :3] * ta + u[..., :3] * ua * (1 - ta)) / np.maximum(a, 1e-12), 0)
    return Image.fromarray(np.rint(np.concatenate([rgb, a], axis=-1) * 255).astype(np.uint8), 'RGBA')


def write(folder, part, marks):
    with open(os.path.join(folder, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    if marks is not None:
        with open(os.path.join(folder, 'marks.json'), 'w') as f:
            json.dump(marks, f, indent=1)
            f.write('\n')


def bake(folder):
    part = json.load(open(os.path.join(folder, 'part.json')))
    if part.get(WORD) == BAKED:
        raise SystemExit(f'{part["part"]}: its part.json says "{WORD}": "{BAKED}" already')
    by_name = {f['name']: f for f in part['frames']}
    edges = [f for f in part['frames'] if f['name'].startswith(EDGE) and f['name'][len(EDGE):] in by_name]
    if not edges:
        raise SystemExit(f'{part["part"]}: no frame named {EDGE}<key> beside its key: nothing to bake')
    os.makedirs(os.path.join(folder, BAKED), exist_ok=True)
    # no file of an earlier bake stays that is no key's of this one
    keep = {f'{e["name"][len(EDGE):]}.png' for e in edges}
    for old in os.listdir(os.path.join(folder, BAKED)):
        if old not in keep:
            os.remove(os.path.join(folder, BAKED, old))
    marks_file = os.path.join(folder, 'marks.json')
    marks = json.load(open(marks_file)) if os.path.exists(marks_file) else None
    rel = os.path.relpath(folder, ROOT).replace(os.sep, '/')
    for e in edges:
        key = by_name[e['name'][len(EDGE):]]
        k, d = Image.open(os.path.join(folder, key['file'])).convert('RGBA'), Image.open(os.path.join(folder, e['file'])).convert('RGBA')
        if k.size != d.size:
            raise SystemExit(f'{part["part"]}: {key["file"]} is {k.size}, {e["file"]} is {d.size}: the two must lie on one canvas')
        out = f'{BAKED}/{key["name"]}.png'
        over(d, k).save(os.path.join(folder, out), optimize=True)
        if marks is not None:
            mark = marks['files'].get(f'{rel}/{key["file"]}')
            if mark is None:
                raise SystemExit(f'{part["part"]}: marks.json names no original for {key["file"]}')
            marks['files'][f'{rel}/{out}'] = dict(mark)
        key['of'] = [key['file'], e['file']]
        key['file'] = out
    part['frames'] = [f for f in part['frames'] if f not in edges]
    part = {k: v for k, v in part.items() if k != 'frames' and k != 'looks'} | {WORD: BAKED, 'frames': part['frames']} | ({'looks': part['looks']} if 'looks' in part else {})
    if marks is not None and ME not in marks['made_by']:
        marks['made_by'].append(ME)
    write(folder, part, marks)
    print(f'{part["part"]}: {len(edges)} keys baked into {BAKED}/, {len(edges)} frames named {EDGE}<key> dropped from part.json, the word "{WORD}": "{BAKED}" written')


def undo(folder):
    part = json.load(open(os.path.join(folder, 'part.json')))
    if part.get(WORD) != BAKED:
        raise SystemExit(f'{part["part"]}: its part.json does not say "{WORD}": "{BAKED}"')
    marks_file = os.path.join(folder, 'marks.json')
    marks = json.load(open(marks_file)) if os.path.exists(marks_file) else None
    rel = os.path.relpath(folder, ROOT).replace(os.sep, '/')
    back, last = [], -1
    for n, f in enumerate(part['frames']):
        if 'of' not in f:
            continue
        baked = f['file']
        f['file'], edge = f.pop('of')
        back.append({'name': EDGE + f['name'], 'file': edge} | ({'from': f['from']} if 'from' in f else {}))
        last = n
        if os.path.exists(os.path.join(folder, baked)):
            os.remove(os.path.join(folder, baked))
        if marks is not None:
            marks['files'].pop(f'{rel}/{baked}', None)
    part['frames'][last + 1:last + 1] = back
    del part[WORD]
    if marks is not None and ME in marks['made_by']:
        marks['made_by'].remove(ME)
    if not os.listdir(os.path.join(folder, BAKED)):
        os.rmdir(os.path.join(folder, BAKED))
    write(folder, part, marks)
    print(f'{part["part"]}: {len(back)} frames named {EDGE}<key> back in part.json, {BAKED}/ removed, the word gone')


if __name__ == '__main__':
    args = sys.argv[1:]
    back = bool(args) and args[0] == '--undo'
    again = bool(args) and args[0] == '--again'
    names = args[1:] if back or again else args
    if not names:
        raise SystemExit(__doc__)
    for name in names:
        folder = os.path.join(SRC, name)
        if not os.path.exists(os.path.join(folder, 'part.json')):
            raise SystemExit(f'assets-src/{name} holds no part.json')
        if again and json.load(open(os.path.join(folder, 'part.json'))).get(WORD) == BAKED:
            undo(folder)
        (undo if back else bake)(folder)
