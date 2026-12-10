#!/usr/bin/env python3
"""Writes part.json from keys.json and keys/index.json: every key and its dark edge as a frame, each with the tool's
untouched file it was cut from. Run after cut-keys.py and derive.py.

Run: python3 assets-src/body-la1-great-barrel/make-part.py

WHO LAYS IT: the effects' painter, by the third of the tell, frame by name (src/world/effects/great.ts, greatBarrel:
`body-la1-great-barrel/fuse-<n>` and its dark edge `body-la1-great-barrel/edge-fuse-<n>`; the lead's ruling of
Dec 5, 2026, 4:07 PM MT). The barrel set on the ground is no body of the rules, so the part names no look and no set.

NO FLASH FRAME (the lead's ruling of Dec 5, 2026, 8:48 PM MT: "NOTHING A PLAYER CANNOT SEE IS PACKED"): nothing
strikes the barrel, so its white shape (flash/) is no frame of the part. The files stay beside the keys.

THE SIZE is not typed here: it is the Powder-Badger's own (assets-src/body-la1-powder-badger/part.json, size), at
whose scale cut-keys.py cuts the barrel (keys.json, reference) and derive.py draws its edge.
tests/world/bodies/big/great-barrel.test.ts holds this file's part.json to all of it."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
INDEX = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
BADGER = 'assets-src/body-la1-powder-badger/part.json'
NO_KEY = ('cal', 'unused')


def main():
    badger = json.load(open(os.path.join(ROOT, BADGER)))
    px, L = badger['size']['px'], badger['size']['L']
    names = [n for sheet in SPEC['sheets'].values() for n in sheet if n not in NO_KEY]
    frames = []
    for sub, pre in (('keys', ''), ('edge', 'edge-')):
        for n in names:
            frames.append({'name': pre + n, 'file': f'{sub}/{n}.png', 'from': INDEX[n]['sheet']})
    part = {
        'part': os.path.basename(HERE), 'pack': badger['pack'],
        'size': {'px': px, 'L': L,
                 'pick': f"{BADGER}, size: {px} px for {L} L, the Powder-Badger's own scale, read from his part by make-part.py and typed nowhere. "
                         "The barrel is cut at that scale (keys.json, reference: the approved sheets EN4 and EN9 are one size and draw the Badger at one scale, "
                         "so the stronger Badger EN9-3, the scale figure of the barrel's sheet, keeps the factor his part keeps for EN4-3), so it stands in the game as large "
                         "beside him as EN9-3 shows it on his back. tests/world/bodies/big/great-barrel.test.ts fails if this size parts from his."},
        'anchor': [SPEC['canvas']['footX'], SPEC['canvas']['footY']],
        'frames': frames,
    }
    with open(os.path.join(HERE, 'part.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(part, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f"part.json: {len(frames)} frames ({len(names)} keys, each with its edge), pack {part['pack']}, {px} px for {L} L")


if __name__ == '__main__':
    main()
