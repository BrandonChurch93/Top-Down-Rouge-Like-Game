#!/usr/bin/env python3
"""Writes part.json from keys.json and keys/index.json: every key, its edge, its flash and its elite rim as a frame, each with the
tool's untouched file it was cut from; the sets the painter asks by clip. Run after cut-keys.py, before derive.py.
The size is the class's drawn length, read from the plan's table by its row, not typed: game-plan/BALANCE-feel.md,
table Enemy class, row Elite, column Drawn length (L)."""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
INDEX = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
BODY_ID, FORM, CLASS = 'enemy_la1_ironclad_captain', 'namedElite', 'Elite'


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
    names = [n for sheet in SPEC['sheets'].values() for n in sheet if n not in ('cal', 'unused')]
    frames, sets = [], {}
    # The key's white shape (flash/<key>.png) is no frame of the part since Dec 4, 2026, 11:18 PM MT (the lead's ruling): the
    # painters make it at the draw from the key's own frame (src/world/bodies/big/shape.ts), so no sheet holds it. The file
    # is still written beside the key and held to the key byte for byte (tests/world/bodies/big/flash.test.ts).
    for sub, pre in (('keys', ''), ('edge', 'edge-'), ('rim', 'rim-')):
        for n in names:
            frames.append({'name': pre + n, 'file': f'{sub}/{n}.png', 'from': INDEX[n]['sheet']})
    for n in names:
        sets.setdefault(n.rsplit('-', 1)[0], []).append(n)
    for keys in sets.values():
        keys.sort(key=lambda n: int(n.rsplit('-', 1)[1]))   # a clip's keys by their number, whichever sheet holds them
    # "dangerTest": the owner's word that this part is a body of the plan's body test (game-plan/GAME-PLAN-settings.md,
    # Body test, point (c): measured and recoloured at the final cut size). tests/world/bodies/big/danger-word.test.ts holds it.
    part = {
        'part': os.path.basename(HERE), 'pack': 'la1', 'dangerTest': True,
        'size': {'px': SPEC['reference']['heightPx'], 'L': L,
                 'pick': f"game-plan/BALANCE-feel.md l.{line}: {CLASS}, drawn length {L} L, and no setting holds it; "
                         f"{SPEC['reference']['heightPx']} px is the height this part gives the Ironclad Captain as he stands on the "
                         "approved sheet EN3 (EN3-1, from the falchion's raised tip to his boots), to which cut-keys.py scales every key. "
                         "tests/world/bodies/big/keys.test.ts reads the plan's table in src/data and fails if this number parts from it."},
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
