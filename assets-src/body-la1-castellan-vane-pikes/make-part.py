#!/usr/bin/env python3
"""Writes part.json from keys.json and keys/index.json: every key as a frame with the untouched file it was cut
from, and the sets the laying asks. Run after cut-keys.py.

The size is the row's height, a marked pick the lead ruled (keys.json, `height`); the px is the standing clump's
height on the canvas (keys.json, reference.heightPx, which cut-keys.py works out from Vane's px a L). The row is a
prop: it has no edge frame and no flash (its dark outline is in the painting), and no shadow. A clump's frames
say that they stand, the band's that they lie flat."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
INDEX = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
# PICK: the kind and the look the row is asked by. The kind is the scene's own for a raised barrier (a solid);
# no plan line names the look; the floors' builder lays the row (the lead, Dec 5, 2026, 8:24 AM MT) and may ask
# another name. To undo: these two words.
KIND, LOOK = 'solid', 'la1_castellan_vane_pikes'


def main():
    keys = {**INDEX['keys'], **INDEX['band']['keys']}
    names = [n for s in SPEC['sets'].values() for n in s]
    missing = [n for n in names if n not in keys]
    if missing: raise SystemExit(f'make-part: keys.json names keys the cut did not write: {missing}')
    if INDEX['reference']['heightPx'] != SPEC['reference']['heightPx']: raise SystemExit('make-part: run cut-keys.py first')
    part = {
        'part': os.path.basename(HERE), 'pack': 'la1',
        # the body test at the game's cut size (game-plan/GAME-PLAN-settings.md, `Body test`): measured and cured by the
        # sheets' builder's packer where a part says this word; the owner of a part says it (Dec 12, 2026).
        'dangerTest': True,
        'size': {'px': SPEC['reference']['heightPx'], 'L': SPEC['height']['L'], 'pick': SPEC['height']['say']},
        'anchor': [SPEC['canvas']['footX'], SPEC['canvas']['footY']],
        # what stands and what lies flat (FrameStand of src/contracts/world.ts): a clump stands, the band lies flat.
        # No `top` is given: the shafts stand apart, and the reader keeps its own way (the frame's box).
        'frames': [{'name': n, 'file': f'keys/{n}.png', 'from': keys[n]['sheet'],
                    'lies': 'flat' if n in SPEC['sets']['band'] else 'stands'} for n in names],
        'looks': [{'kind': KIND, 'look': LOOK, 'form': '*', 'sets': SPEC['sets']}],
    }
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2); f.write('\n')
    print(len(part['frames']), 'frames,', len(SPEC['sets']), 'sets,', part['size'])


if __name__ == '__main__':
    main()
