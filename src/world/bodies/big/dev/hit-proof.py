#!/usr/bin/env python3
"""One sheet of what hit.mjs wrote: a hit on the three big bodies, left to right with the player's `flashing`
on, reduced and off; each body's row holds the three at 100 percent of the wide window and then at 400 percent.

  python3 src/world/bodies/big/dev/hit-proof.py [out/work/giants/hit]

Laid by script from the page's own drawings; nothing is generated. The sheet is written, JPEG at quality 92
(a side by side sheet), into the giant's proof/ (the first body's part), its name saying what it holds.
"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
SRC = sys.argv[1] if len(sys.argv) > 1 else 'out/work/giants/hit'
PAD = 16
WHAT = 'Work In Progress - A hit on the Giant Boar Raider, the Siege-Breaker Ogre and the Ironclad Captain with flashing on then reduced then off at 100 and 400 percent of the wide window'


def main():
    facts = json.load(open(os.path.join(ROOT, SRC, 'FACTS-hit.json')))
    rows, ground = [], None
    for s in facts['stills']:
        im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
        ground = ground or im.getpixel((0, 0))
        if s['zoom'] == 1:
            rows.append([im])
        else:
            rows[-1].append(im)
    w1 = max(r[0].width for r in rows)
    w = PAD * 3 + w1 + max(r[1].width for r in rows)
    h = PAD + sum(max(i.height for i in r) + PAD for r in rows)
    sheet = Image.new('RGB', (w, h), ground)
    y = PAD
    for small, big in rows:
        sheet.paste(small, (PAD, y))
        sheet.paste(big, (PAD * 2 + w1, y))
        y += max(small.height, big.height) + PAD
    proof = os.path.join(ROOT, 'assets-src', facts['stills'][0]['part'], 'proof')
    for old in os.listdir(proof):
        if old.startswith(f'Dusk Knight - {WHAT} - '):
            os.remove(os.path.join(proof, old))
    name = f'Dusk Knight - {WHAT} - {sheet.width}x{sheet.height}.jpg'
    sheet.save(os.path.join(proof, name), quality=92)
    print(f'{name}  {os.path.getsize(os.path.join(proof, name))} bytes')


if __name__ == '__main__':
    main()
