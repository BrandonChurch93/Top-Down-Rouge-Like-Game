#!/usr/bin/env python3
"""One sheet a body of what state.mjs wrote: the big body frozen, then hit with the player's `flashing` at its
word `reduced`, each cut from the game's own picture of the level at the wide window, at 100 percent and then at
400 percent (nearest pixel).

  python3 src/world/bodies/big/dev/state-proof.py [out/work/giants/state]

Laid by script from the game's own pictures; nothing is generated. No size is typed: the stills' pixels a L, the
body's place and the view are read from FACTS-state.json and the drawn length from the part (part.json). Each
sheet is written, JPEG at quality 92 (a side by side sheet), into its part's proof/, its name saying what it holds.
"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
SRC = sys.argv[1] if len(sys.argv) > 1 else 'out/work/giants/state'
PAD = 16
# The sheet's own: the cut is a square of this many drawn lengths, the body's feet this share of it down.
BOX_LENGTHS = 2.4
FEET_DOWN = 0.75
ORDER = ['frozen', 'hit']
WORDS = {'frozen': 'frozen', 'hit': 'hit with flashing reduced'}
# The bodies' names as their proof pictures carry them (each part's level-proof.py, BODY).
NAMES = {'giant': 'Giant Boar Raider', 'ogre': 'Siege-Breaker Ogre', 'captain': 'Ironclad Captain'}


def cut(s, part):
    im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
    px, v, b = s['pxPerL'], s['view'], s['place']
    x = s['width'] / 2 + (b['x'] - v['x']) * px
    y = s['height'] / 2 + (b['y'] - v['y']) * px
    side = int(round(part['size']['L'] * px * BOX_LENGTHS / 4) * 4)
    left = min(max(round(x - side / 2), 0), s['width'] - side)
    top = min(max(round(y - side * FEET_DOWN), 0), s['height'] - side)
    return im.crop((left, top, left + side, top + side))


def main():
    facts = json.load(open(os.path.join(ROOT, SRC, 'FACTS-state.json')))
    by = {}
    for s in facts['stills']:
        by.setdefault(s['part'], {})[s['state']] = s
    for part_name, stills in by.items():
        part = json.load(open(os.path.join(ROOT, 'assets-src', part_name, 'part.json')))
        have = [k for k in ORDER if k in stills]
        cuts = [cut(stills[k], part) for k in have]
        side = cuts[0].width
        sheet = Image.new('RGB', (PAD + len(cuts) * (side * 5 + PAD * 2), PAD * 2 + side * 4), (0, 0, 0))
        x = PAD
        for c in cuts:
            sheet.paste(c, (x, PAD))
            sheet.paste(c.resize((side * 4, side * 4), Image.NEAREST), (x + side + PAD, PAD))
            x += side * 5 + PAD * 2
        proof = os.path.join(ROOT, 'assets-src', part_name, 'proof')
        who = NAMES[stills[have[0]]['name']]
        what = f"{who} in the level {' then '.join(WORDS[k] for k in have)}, wide, at 100 and 400 percent"
        for old in os.listdir(proof):
            if old.startswith(f'Dusk Knight - {what} - '):
                os.remove(os.path.join(proof, old))
        name = f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.jpg'
        sheet.save(os.path.join(proof, name), quality=92)
        print(f'{name}  {os.path.getsize(os.path.join(proof, name))} bytes')


if __name__ == '__main__':
    main()
