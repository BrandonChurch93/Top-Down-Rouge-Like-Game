#!/usr/bin/env python3
"""Writes part.json from keys.json and keys/index.json: every key and its edge as a frame, each with the untouched
file it was cut from; the sets the painter asks by clip. Run after cut-keys.py, before derive.py.
The size is the class's drawn length, read from the plan's table by its row, not typed: game-plan/BALANCE-feel.md,
table Enemy class, row Lord, column Drawn length (L). The way is the giants' painter's
(assets-src/body-la1-siege-breaker-ogre/make-part.py)."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
INDEX = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
BODY_ID, FORM, CLASS = 'enemy_la1_castellan_vane', 'boss', 'Lord'   # the form is the scene's word for a lord's item (src/contracts/world.ts, the forms of an enemy; src/scenes/level/bodies.ts)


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
    names = list(SPEC.get('approved', {})) + [n for sh in SPEC['sheets'].values() for n in sh['figures'] if n not in ('yardstick', 'unused')]
    missing = [n for n in names if n not in INDEX]
    if missing:
        raise SystemExit(f'make-part: keys.json names keys the cut did not write: {missing}')
    frames, sets = [], {}
    # the key's white shape (flash/<key>.png) is no frame of the part (the lead's ruling of Dec 4, 2026, 11:18 PM MT, as
    # the giants' painter's parts hold it): the painters make it at the draw from the key's own frame
    for sub, pre in (('keys', ''), ('edge', 'edge-')):
        for n in names:
            frames.append({'name': pre + n, 'file': f'{sub}/{n}.png', 'from': INDEX[n]['sheet']})
    for n in names:
        sets.setdefault(n.rsplit('-', 1)[0], []).append(n)
    for keys in sets.values():
        keys.sort(key=lambda n: int(n.rsplit('-', 1)[1]))
    part = {
        'part': os.path.basename(HERE), 'pack': 'la1',
        # the body test at the game's cut size (game-plan/GAME-PLAN-settings.md, `Body test`): measured and cured by the
        # sheets' builder's packer where a part says this word; the owner of a part says it (Dec 12, 2026).
        'dangerTest': True,
        'size': {'px': SPEC['reference']['heightPx'], 'L': L,
                 'pick': f"game-plan/BALANCE-feel.md l.{line}: {CLASS}, drawn length {L} L, and no setting holds it; "
                         f"{SPEC['reference']['heightPx']} px is the height this part gives Castellan Vane from the top of his helmet to "
                         "his boots as he stands in Phase I on the approved picture EN6, at the px a L of the giants' painter's bosses "
                         "(keys.json, reference.heightPxFrom); cut-keys.py scales every key of all three phases to it."},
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
