#!/usr/bin/env python3
"""The rider's states in the four windows, each window at its own pixels: what is painted, and what is not yet.

Reads the pictures and facts that
  node src/world/rider/dev/proof.mjs --states <halt step> --after <step> --limit <steps>
wrote to out/work/rider/states/ (MY OWN RIDE in each window: the replay's inputs on this tree's rules; after the
gallop's picture the stick is let go for good and the ride runs to his death) and writes, with no word on either:

  proof/Dusk Knight - Rider states in the four windows at 100 percent, own ride of <replay> - <W>x<H>.png
      a row a window (wide screen, iPad, upright phone, sideways phone, from the top), in each the rider cut out
      at the window's own pixels: gallop, halt, turn (the third tick of the flip), hit (the tick after it:
      the white shape and the throw), down (no health: still and faint, no fall yet)
  proof/Dusk Knight - Rider states in the wide window at 400 percent, own ride of <replay> - <W>x<H>.png
      the wide window's five, each pixel four times, no smoothing
and proof/states.json: the steps, the windows, the end of each ride.
"""
import json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof as keys
level = __import__('level-proof')

PROOF = os.path.join(HERE, 'proof')
DIR = os.path.join(keys.ROOT, 'out/work/rider/states')
WINDOWS = ('wide', 'ipad', 'phoneUpright', 'phoneSideways')
STATES = ('gallop', 'halt', 'turn', 'hit', 'down')
GAP, BOX_L = level.GAP, level.BOX_L


def cut(key, state, fact):
    r = fact['shots'][state]['rider']
    px = r['pxPerL']
    box = tuple(int(round(v)) for v in (r['x'] + BOX_L[0] * px, r['y'] + BOX_L[1] * px, r['x'] + BOX_L[2] * px, r['y'] + BOX_L[3] * px))
    return Image.open(os.path.join(DIR, f'{key}-{state}.png')).convert('RGB').crop(box)


def main():
    have = [k for k in sorted(os.path.splitext(f)[0] for f in os.listdir(DIR) if f.endswith('.json'))]
    order = [k for k in WINDOWS if k in have] + [k for k in have if k not in WINDOWS]
    facts = {k: json.load(open(os.path.join(DIR, k + '.json'))) for k in order}
    cuts = {k: [cut(k, s, facts[k]) for s in STATES] for k in order}
    cw = max(c.width for row in cuts.values() for c in row)
    W = len(STATES) * cw + (len(STATES) - 1) * GAP
    H = sum(cuts[k][0].height for k in order) + (len(order) - 1) * GAP
    sheet = Image.new('RGB', (W, H), keys.GROUND[:3])
    y = 0
    for k in order:
        for i, c in enumerate(cuts[k]):
            sheet.paste(c, (i * (cw + GAP) + (cw - c.width) // 2, y))
        y += cuts[k][0].height + GAP
    replay = os.path.basename(facts[order[0]]['replay']).replace('.json', '')
    for old in os.listdir(PROOF):
        if old.startswith('Dusk Knight - Rider states in '):
            os.remove(os.path.join(PROOF, old))
    a = f'Dusk Knight - Rider states in the four windows at 100 percent, own ride of {replay} - {W}x{H}.png'
    sheet.save(os.path.join(PROOF, a), optimize=True)
    first = cuts[order[0]]
    w, h = first[0].size
    big = Image.new('RGB', (len(STATES) * 4 * w + (len(STATES) - 1) * GAP, 4 * h), keys.GROUND[:3])
    for i, c in enumerate(first):
        big.paste(c.resize((4 * w, 4 * h), Image.NEAREST), (i * (4 * w + GAP), 0))
    b = f'Dusk Knight - Rider states in the wide window at 400 percent, own ride of {replay} - {big.width}x{big.height}.png'
    big.save(os.path.join(PROOF, b), optimize=True)
    out = dict(note='MADE BY assets-src/rider/states-proof.py from src/world/rider/dev/proof.mjs --states. MY OWN RIDE in each window, not the committed replay played back.',
               columns=list(STATES), rows=[facts[k]['window'] for k in order], sheets=[a, b],
               windows={k: {n: facts[k][n] for n in ('window', 'width', 'height', 'replay', 'treeData', 'sameData', 'field', 'stickLetGoAt', 'end', 'hpAtEnd')} | {'steps': {s: facts[k]['shots'][s]['step'] for s in STATES}, 'pxPerL': facts[k]['shots']['gallop']['rider']['pxPerL']} for k in order})
    json.dump(out, open(os.path.join(PROOF, 'states.json'), 'w'), indent=1)
    print(a); print(b)


if __name__ == '__main__':
    main()
