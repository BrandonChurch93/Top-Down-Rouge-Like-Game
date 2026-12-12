#!/usr/bin/env python3
"""Writes part.json from keys.json and keys/index.json: every key and its edge as a frame, each with the tool's
untouched file it was cut from; the sets the painter asks by clip (the rider's layer's keys are frames like any
other, their sets named `rider-<clip>`; layers.json says which lies over which). Run after cut-keys.py, before
derive.py. The way is the giants' painter's (assets-src/body-la1-siege-breaker-ogre/make-part.py).
THE COIN (keys/index.json, `coins`; Dec 10, 2026): the one coin of the laying's layer is a key like any other, the
one key of its set, and its frame and its edge say the anchor it hangs by (a layer cut on the body's canvas).
The size is the class's drawn length, read from the plan's table by its row, not typed: game-plan/BALANCE-feel.md,
table Enemy class, row Boss, column Drawn length (L)."""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
INDEX = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
BODY_ID, FORM, CLASS = 'enemy_la1_fox_plunder_rider', 'boss', 'Boss'


def drawn_length():
    path = os.path.join(ROOT, 'game-plan', 'BALANCE-feel.md')
    lines = open(path, encoding='utf-8').read().split('\n')
    head = next(i for i, l in enumerate(lines) if l.startswith('| Enemy class |') and 'Drawn length (L)' in l)
    col = [c.strip() for c in lines[head].strip('|').split('|')].index('Drawn length (L)')
    for i in range(head + 2, len(lines)):
        if not lines[i].startswith('|'):
            break
        cells = [c.strip() for c in lines[i].strip('|').split('|')]
        if cells[0] == CLASS:
            return float(cells[col]), i + 1
    raise SystemExit('the plan gives no drawn length for ' + CLASS)


def main():
    L, line = drawn_length()
    names = list(INDEX)          # every cut key, the boar's layer first, as cut-keys.py wrote them
    frames, sets = [], {}
    # The key's white shape (flash/<key>.png) is no frame of the part since Dec 4, 2026, 11:18 PM MT (the lead's ruling): the
    # painters make it at the draw from the key's own frame (src/world/bodies/big/shape.ts), so no sheet holds it. The file
    # is still written beside the key and held to the key byte for byte (tests/world/bodies/big/flash.test.ts).
    for sub, pre in (('keys', ''), ('edge', 'edge-')):
        for n in names:
            # a key that hangs by an anchor of its own (the coin: keys/index.json, `coins`) says it on its frame and on its edge
            frames.append({'name': pre + n, 'file': f'{sub}/{n}.png', 'from': INDEX[n]['sheet'], **({'anchor': INDEX[n]['anchor']} if 'anchor' in INDEX[n] else {})})
    for n in names:
        sets.setdefault(n.rsplit('-', 1)[0], []).append(n)
    for keys in sets.values():
        keys.sort(key=lambda n: int(n.rsplit('-', 1)[1]))   # a clip's keys by their number, whichever sheet holds them
    part = {
        'part': os.path.basename(HERE), 'pack': 'la1',
        # the body test at the game's cut size (game-plan/GAME-PLAN-settings.md, `Body test`): measured and cured by the
        # sheets' builder's packer where a part says this word; the owner of a part says it (Dec 12, 2026).
        'dangerTest': True,
        'size': {'px': SPEC['reference']['heightPx'], 'L': L,
                 'pick': f"game-plan/BALANCE-feel.md l.{line}: {CLASS}, drawn length {L} L, and no setting holds it; "
                         f"{SPEC['reference']['heightPx']} px is the height of the Fox Plunder-Rider's approved body (EN5-3, "
                         "passed-in/EN5-3-fox-plunder-rider-cut.png) from its lowest hoof to the top of the hoard, over which "
                         "cut-keys.py lays the rider and the boar to find each layer's one factor."},
        'anchor': [SPEC['canvas']['footX'], SPEC['canvas']['footY']],
        'frames': frames,
        'looks': [{'kind': 'enemy', 'look': BODY_ID, 'form': FORM, 'sets': sets}],
    }
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    print(len(frames), 'frames,', len(sets), 'sets,', L, 'L at line', line)


if __name__ == '__main__':
    main()
