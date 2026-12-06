#!/usr/bin/env python3
"""THE 25 WHITE SHAPES OUT OF THE PACK, PROVEN ON THE BUILT PAGE (the lead's ruling of Dec 4, 2026, 11:03 PM MT:
`THE 25 FLASH FRAMES: YES. Out of the PACK, the files kept in assets-src, red first`).

  on the tree BEFORE the change (its own public/assets, as committed):
    node src/world/rider/dev/proof.mjs --states 90 --after 100 --limit 8000 ; mv out/work/rider/states out/work/rider/states-before26
  on the tree WITH it, after `npm run art`:
    node src/world/rider/dev/proof.mjs --states 90 --after 100 --limit 8000 ; mv out/work/rider/states out/work/rider/states-out26
  python3 assets-src/rider/flash-out-proof.py <rev before>

MY OWN RIDES, the same in both (halt, turn, hit, gallop inside the hurt's safety, down; the four windows). The
script stops with NOT PROVEN unless every still of the one is the still of the other pixel for pixel, the pack of
the tree holds no `flash-` frame of the two parts but the frost's, and the pack before held them. Writes
proof/flash-out.json: each still's sha256 in both, and the common pack's frames and sheet before and now.
"""
import hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
A, B = (os.path.join(ROOT, 'out/work/rider', d) for d in ('states-before26', 'states-out26'))
PARTS = ('rider/', 'mount-destrier/')


def stop(why):
    print(f'NOT PROVEN: {why}')
    sys.exit(1)


def pack_facts(d):
    names = list(d['frames'].keys()) if isinstance(d['frames'], dict) else [f['name'] for f in d['frames']]
    mine = [n for n in names if n.startswith(PARTS) and n.split('/')[1].startswith('flash-')]
    return dict(frames=len(names), flashOfTheTwoParts=len(mine), flashNotTheFrosts=sorted(n for n in mine if '/flash-frost-' not in n),
                sheets=[dict(file=s['file'], width=s['width'], height=s['height'], bytes=s['bytes'], loadedBytes=s['width'] * s['height'] * 4) for s in d['sheets']])


def main():
    before = sys.argv[1] if len(sys.argv) > 1 else stop('name the rev before the change')
    old = pack_facts(json.loads(subprocess.run(['git', 'show', f'{before}:public/assets/common/pack.json'], cwd=ROOT, capture_output=True, text=True, check=True).stdout))
    new = pack_facts(json.load(open(os.path.join(ROOT, 'public/assets/common/pack.json'))))
    if new['flashNotTheFrosts']:
        stop(f"the pack of this tree holds {new['flashNotTheFrosts']}")
    if not old['flashNotTheFrosts']:
        stop('the pack before held none: nothing left it')
    stills = []
    names = sorted(f for f in os.listdir(A) if f.endswith('.png'))
    if names != sorted(f for f in os.listdir(B) if f.endswith('.png')) or not names:
        stop('the two folders do not hold the same stills')
    for f in names:
        a, b = (np.asarray(Image.open(os.path.join(d, f)).convert('RGBA')).astype(int) for d in (A, B))
        if a.shape != b.shape:
            stop(f'{f}: sizes differ')
        apart = int((np.abs(a - b).max(axis=2) > 0).sum())
        if apart:
            stop(f'{f}: {apart} px differ')
        stills.append(dict(still=f, size=[a.shape[1], a.shape[0]], differPx=apart,
                           sha256Before=hashlib.sha256(open(os.path.join(A, f), 'rb').read()).hexdigest(), sha256Now=hashlib.sha256(open(os.path.join(B, f), 'rb').read()).hexdigest()))
    facts = {k: json.load(open(os.path.join(B, f'{k}.json'))) for k in ('wide', 'ipad', 'phoneUpright', 'phoneSideways') if os.path.exists(os.path.join(B, f'{k}.json'))}
    out = dict(note='MADE BY assets-src/rider/flash-out-proof.py. The stills of my own rides (proof.mjs --states 90 --after 100 --limit 8000) on the tree before the 25 white shapes of the whole keys left the pack and on the tree with them out, compared pixel for pixel on the PNGs; and the common pack of both trees, read from pack.json.',
               before=before, stills=stills, equal=len(stills), packBefore={k: v for k, v in old.items() if k != 'flashNotTheFrosts'} | dict(flashNotTheFrosts=len(old['flashNotTheFrosts'])),
               packNow={k: v for k, v in new.items() if k != 'flashNotTheFrosts'} | dict(flashNotTheFrosts=0),
               steps={k: dict(replay=v['replay'], **{s: shot['step'] for s, shot in v['shots'].items()}) for k, v in facts.items()})
    with open(os.path.join(HERE, 'proof', 'flash-out.json'), 'w') as f:
        json.dump(out, f, indent=1)
        f.write('\n')
    print(f"PROVEN: {len(stills)} of {len(stills)} stills equal pixel for pixel; pack {old['frames']} -> {new['frames']} frames; sheet {old['sheets'][0]['width']}x{old['sheets'][0]['height']} -> {new['sheets'][0]['width']}x{new['sheets'][0]['height']}")


main()
