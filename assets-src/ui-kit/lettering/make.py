#!/usr/bin/env python3
"""KIT 164 (O2371): THE TITLE'S PAINTED LETTERING, THE GIANTS' PAINTER'S CUTS TAKEN BYTE FOR BYTE.

Brandon picked take 1 of the lettering (Dec 9, 2026, 5:23 PM MT; game-plan/LEAD-RULINGS.md LR246 (3): "The game's own
title lettering stays painted art and stays Brandon's to choose"). The giants' painter cut it for the four window
families and wrote his record beside the cuts (references/working/, `RECORD`; its `names`: "the rows of the kit and
public/assets/ are the kit builder's, the hold `menus` as the paintings'"). This script takes what the kit binds:

  - his record, byte for byte, to cuts.json in this folder;
  - each cut the record names, byte for byte, to <the row's name>.png in this folder.

NOTHING IS PAINTED, CUT, SCALED OR SAVED AGAIN: a file is read (from the working tree where it is checked out, else
from the commit by `git show HEAD:<path>`) and its bytes are written. Each copy is then held to the sha256 and the
bytes the record says of it. The take itself is taken by `node pipeline/art/ui_kit.mjs --take` (the binds'
`take_from`) to original/picked/ and is held there to the record's sha256 by `--check` here.

  python3 assets-src/ui-kit/lettering/make.py           take the files, then check them
  python3 assets-src/ui-kit/lettering/make.py --check   write nothing: hold the copies to the record

No size and no number of the game is typed here.
"""
import hashlib
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
HIS = 'references/working'
RECORD = 'Dusk Knight - Working - Title lettering DUSK KNIGHT - take 1 cuts.json'
COPY = 'cuts.json'
PICKED = os.path.join(HERE, '..', 'original', 'picked')


def his(name):
    """The bytes of a file of his folder: the working tree's where it lies there, else the commit's."""
    path = os.path.join(ROOT, HIS, name)
    if os.path.exists(path):
        with open(path, 'rb') as f:
            return f.read()
    return subprocess.run(['git', 'show', f'HEAD:{HIS}/{name}'], cwd=ROOT, check=True, capture_output=True).stdout


def sha(b):
    return hashlib.sha256(b).hexdigest()


def main():
    check = '--check' in sys.argv[1:]
    faults = []
    if not check:
        with open(os.path.join(HERE, COPY), 'wb') as f:
            f.write(his(RECORD))
    with open(os.path.join(HERE, COPY), 'rb') as f:
        said = json.loads(f.read().decode('utf8'))
    for name, cut in sorted(said['cuts'].items()):
        at = os.path.join(HERE, f'{name}.png')
        if not check:
            with open(at, 'wb') as f:
                f.write(his(cut['file']))
        if not os.path.exists(at):
            faults.append(f'{name}: no copy {name}.png')
            continue
        with open(at, 'rb') as f:
            b = f.read()
        if sha(b) != cut['sha256'] or len(b) != cut['bytes']:
            faults.append(f'{name}: the copy is not the cut of the record (sha256 {sha(b)}, {len(b)} B; the record: {cut["sha256"]}, {cut["bytes"]} B)')
        else:
            print(f'{name}: {cut["size"][0]} x {cut["size"][1]} px, {len(b)} B, sha256 {sha(b)}: the cut of the record, byte for byte')
    take = os.path.join(PICKED, said['take']['file'])
    if os.path.exists(take):
        with open(take, 'rb') as f:
            b = f.read()
        if sha(b) != said['take']['sha256']:
            faults.append(f'the take under original/picked/ is not the take of the record (sha256 {sha(b)}; the record: {said["take"]["sha256"]})')
        else:
            print(f'the take: {len(b)} B, sha256 {sha(b)}: the take of the record, byte for byte; its model, as the record says: {said["take"]["model"]}')
    elif check:
        faults.append(f'no take under original/picked/: {said["take"]["file"]}')
    for fault in faults:
        print(f'FAULT: {fault}')
    print('the lettering: ' + ('FAULTS' if faults else 'the copies are the record\'s' if check else 'taken'))
    return 1 if faults else 0


if __name__ == '__main__':
    sys.exit(main())
