#!/usr/bin/env python3
"""THE HIT'S COLOUR COUNTED IN THE GAME'S OWN STILLS (kit/addenda/047-a-hits-pulse-is-warm-white.md).

  python3 src/world/bodies/big/dev/hit-colour.py <dir> [<dir> ...]

Each dir is what dev/window-moments.mjs --hits wrote for one level (under out/, never committed): its
stills/GIANTS-STILLS.md and the stills of a body's hit, one a word of the player's `flashing`. For every such still
this script says how many of its pixels are EXACTLY the colour of the setting `HitFlash_rgb`, which it asks of
src/data/settings.json by the setting's name: the colour is typed nowhere here (tests/world/bodies/big/pulse.test.ts
reads this file too). A body that lays the whole shape with Flashing on shows many; with Flashing off none is owed.
A count is of the whole still, so a pixel of that colour beside the body is counted with it; the still with
Flashing off of the same step says how many those are.
"""
import json
import os
import re
import sys

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))


def colour():
    row = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['HitFlash_rgb']
    word = row['value'] if isinstance(row, dict) else row
    if not re.fullmatch(r'#[0-9a-fA-F]{6}', str(word)):
        sys.exit(f'hit colour: the setting HitFlash_rgb is no colour in src/data/settings.json: {word}')
    return tuple(int(word[k:k + 2], 16) for k in (1, 3, 5))


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    rgb = colour()
    for folder in sys.argv[1:]:
        window = None
        for line in open(os.path.join(ROOT, folder, 'stills', 'GIANTS-STILLS.md'), encoding='utf8'):
            head = re.match(r'## (\w+):', line)
            if head:
                window = head.group(1)
            cells = [c.strip() for c in line.split('|')]
            if len(cells) < 4 or ' hit, Flashing ' not in cells[1]:
                continue
            im = Image.open(os.path.join(ROOT, folder, 'stills', cells[2])).convert('RGB')
            n = sum(count for count, value in im.getcolors(im.width * im.height) if value == rgb)
            print(f'hit colour: {window}: {cells[1]} (step {cells[4]}): {n} pixels of exactly the setting\'s colour, of {im.width * im.height}')


main()
