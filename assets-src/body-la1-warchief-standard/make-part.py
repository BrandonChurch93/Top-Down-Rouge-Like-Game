#!/usr/bin/env python3
"""Writes part.json from keys.json and keys/index.json: every key, its edge and its flash as a frame, each with the
tool's untouched file it was cut from; the sets the painter asks by clip. Run after cut-keys.py, before derive.py.
A key of a clip that stands on a canvas of its own (keys.json, `canvases`) whose foot is not the part's carries that
canvas's foot as its frame's own `anchor` and the clip's name as its `canvas`; every other frame stands on the part's. The size is the class's drawn length, read from the plan's table by its row, not typed: game-plan/BALANCE-feel.md,
table Enemy class, row Boss, column Drawn length (L).

The scene draws both forms. Keep the stronger frames and sets last, matching the
former part.json + further.json order used by the painter's key and top tables."""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
INDEX = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
BODY_ID, FORM, CLASS = 'enemy_la1_skull_banner_warchief', 'part', 'Boss'
STRONGER_SETS = ('dreadstand', 'dreadlie')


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


def stronger_set(clip):
    return clip in STRONGER_SETS


def stronger_frame(frame):
    return stronger_set(frame['name'].removeprefix('edge-').rsplit('-', 1)[0])


def main():
    L, line = drawn_length()
    names = [n for sheet in SPEC['sheets'].values() for n in sheet if n not in ('cal', 'unused', 'planted')]
    frames, sets = [], {}
    # The key's white shape (flash/<key>.png) is no frame of the part since Dec 4, 2026, 11:18 PM MT (the lead's ruling): the
    # painters make it at the draw from the key's own frame (src/world/bodies/big/shape.ts), so no sheet holds it. The file
    # is still written beside the key and held to the key byte for byte (tests/world/bodies/big/flash.test.ts).
    for sub, pre in (('keys', ''), ('edge', 'edge-')):
        for n in names:
            frames.append({'name': pre + n, 'file': f'{sub}/{n}.png', 'from': INDEX[n]['sheet']})
            clip = n.rsplit('-', 1)[0]
            cv = SPEC.get('canvases', {}).get(clip)
            if cv and [cv['footX'], cv['footY']] != [SPEC['canvas']['footX'], SPEC['canvas']['footY']]:
                # `canvas` says the anchor is this frame's ground point (src/world/bodies/big/tops.mjs, groundOf)
                frames[-1]['canvas'] = clip
                frames[-1]['anchor'] = [cv['footX'], cv['footY']]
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
                         f"{SPEC['reference']['heightPx']} px is the height this part gives the Skull-Banner Warchief's BODY, beside whom the standard is cut at his own scale, as he stands on the "
                         "approved sheet EN5 (EN5-2, the mantle's top to the boots), so the standard stands as tall beside him as it does there; to that body's height cut-keys.py scales every key. "
                         "tests/world/bodies/big/keys.test.ts reads the plan's table in src/data and fails if this number parts from it."},
        'anchor': [SPEC['canvas']['footX'], SPEC['canvas']['footY']],
        'frames': frames,
        'looks': [{'kind': 'enemy', 'look': BODY_ID, 'form': FORM, 'sets': sets}],
    }
    # Stable partition: do not change the order within either form.
    part['frames'] = sorted(frames, key=stronger_frame)
    part['looks'][0]['sets'] = {clip: sets[clip] for clip in sorted(sets, key=stronger_set)}
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    print(len(frames), 'frames,', len(sets), 'sets,', L, 'L at line', line)


if __name__ == '__main__':
    main()
