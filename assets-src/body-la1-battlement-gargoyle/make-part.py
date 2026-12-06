#!/usr/bin/env python3
"""Writes part.json from keys.json, keys/index.json and grip.json: every key and its edge as a frame, each with the
tool's untouched file it was cut from; the carried block and its edge as two frames more (`block`, `edge-block`:
grip.py's block/laid.png, the block on the keys' own canvas, its lowest row on the foot row); the sets the
painter asks by clip; and src/world/bodies/battlement.json, what the painter reads of the part. Run after
cut-keys.py and grip.py, before derive.py. The pattern is the giants' painter's for
the Powder-Badger (assets-src/body-la1-powder-badger/make-part.py; the lead's order of Dec 5, 2026, 4:09 PM MT).

The size is the class's drawn length, read from the plan's table by its row, not typed: game-plan/BALANCE-feel.md,
table Enemy class, row Boss, column Drawn length (L). It is laid ALONG THE WIDTH of this body, wing tip to beak
(the lead's ruling C of Dec 5, 2026, 1:52 PM MT: "size 1.85 L YES"), as the Rookery Gargoyle's is.

No flash frame: the painters make a key's white shape at the draw from the key's own frame (the lead's ruling of
Dec 4, 2026, 11:18 PM MT); derive.py still writes flash/<key>.png beside the key."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
INDEX = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
GRIP = json.load(open(os.path.join(HERE, 'grip.json')))
BODY_ID, FORM, CLASS = 'enemy_la1_battlement_gargoyle', 'boss', 'Boss'
BLOCK = 'block'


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
    px = SPEC['reference']['lengthPx']
    frames, sets = [], {}
    for sub, pre in (('keys', ''), ('edge', 'edge-')):
        for n in names:
            frames.append({'name': pre + n, 'file': f'{sub}/{n}.png', 'from': INDEX[n]['sheet']})
    frames.append({'name': BLOCK, 'file': GRIP['laid']['file'], 'from': GRIP['block']['from']})
    frames.append({'name': 'edge-' + BLOCK, 'file': f'edge/{BLOCK}.png', 'from': GRIP['block']['from']})
    for n in names:
        sets.setdefault(n.rsplit('-', 1)[0], []).append(n)
    for keys in sets.values():
        keys.sort(key=lambda n: int(n.rsplit('-', 1)[1]))   # a clip's keys by their number, whichever sheet holds them
    sets[BLOCK] = [BLOCK]
    part = {
        'part': os.path.basename(HERE), 'pack': 'la1',
        'size': {'px': px, 'L': L,
                 'pick': f"game-plan/BALANCE-feel.md l.{line}: {CLASS}, drawn length {L} L, and no setting holds it; laid along the "
                         f"width of this body, wing tip to beak (the lead's ruling C of Dec 5, 2026, 1:52 PM MT). {px} px is EN5-1's "
                         "width on the approved sheet, measured by cut-keys.py on passed-in/EN5-1-crop-alpha.png, to which it scales "
                         "the scale figure of every sheet. tests/world/bodies/battlement.test.ts reads the plan's table in src/data "
                         "and fails if this number parts from it."},
        'anchor': [SPEC['canvas']['footX'], SPEC['canvas']['footY']],
        'frames': frames,
        'looks': [{'kind': 'enemy', 'look': BODY_ID, 'form': FORM, 'sets': sets}],
    }
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    # WHAT THE PAINTER READS (src/world/bodies/battlement.ts): the part's names, the count of keys of each clip, the
    # size, and where the block frame's anchor lies from the body's in each key that shows it (grip.json, `laid`),
    # in px of the keys' canvas. Made here so that no count and no place is typed in the painter.
    carried = {k: GRIP['laid']['keys'][k] for k in GRIP['keys']}
    stood = {k: GRIP['laid']['keys'][k] for k in GRIP['stood']}
    slim = {
        'made_by': 'assets-src/body-la1-battlement-gargoyle/make-part.py, from keys.json, keys/index.json and grip.json; never edited by hand',
        'part': part['part'], 'pack': part['pack'], 'look': BODY_ID, 'form': FORM,
        'sizePx': px, 'sizeL': L,
        'clips': {clip: len(keys) for clip, keys in sets.items() if clip != BLOCK},
        'block': {'frame': BLOCK, 'carried': carried, 'stood': stood},
    }
    text = json.dumps(slim, indent=1) + '\n'
    with open(os.path.join(ROOT, 'src', 'world', 'bodies', 'battlement.json'), 'w') as f:
        f.write(text)
    print(len(frames), 'frames,', len(sets), 'sets,', L, 'L at line', line, '; src/world/bodies/battlement.json:', len(carried), 'carried keys,', len(stood), 'stood')


if __name__ == '__main__':
    main()
