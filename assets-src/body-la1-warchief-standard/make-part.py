#!/usr/bin/env python3
"""Writes part.json from keys.json and keys/index.json: every key, its edge and its flash as a frame, each with the
tool's untouched file it was cut from; the sets the painter asks by clip. Run after cut-keys.py, before derive.py.
A key of a clip that stands on a canvas of its own (keys.json, `canvases`) whose foot is not the part's carries that
canvas's foot as its frame's own `anchor` and the clip's name as its `canvas`; every other frame stands on the part's. The size is the class's drawn length, read from the plan's table by its row, not typed: game-plan/BALANCE-feel.md,
table Enemy class, row Boss, column Drawn length (L).

FURTHER.JSON (the lead's ruling of Dec 5, 2026, 8:48 PM MT: "NOTHING A PLAYER CANNOT SEE IS PACKED"): the frames and
the sets of the stronger form (FURTHER_SETS) are written to further.json beside part.json, in part.json's own words,
and part.json names none of them: the game's packer reads part.json alone, so they are in no pack before a scene
draws them. Every tool of this folder and the code's own readers read the two files as
one (src/world/bodies/big/whole-part.mjs). They move into part.json, by emptying FURTHER_SETS, in the round in
which the scene shows the stronger form and the sheets' builder packs it."""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
INDEX = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
BODY_ID, FORM, CLASS = 'enemy_la1_skull_banner_warchief', 'part', 'Boss'
FURTHER_SETS = ('dreadstand', 'dreadlie')   # the stronger form's clips: written to further.json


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


def further_set(clip):
    """Whether a clip is of the stronger form: its frames stand in further.json, not in part.json."""
    return clip in FURTHER_SETS


def is_further(name):
    return further_set((name[len('edge-'):] if name.startswith('edge-') else name).rsplit('-', 1)[0])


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
    # the stronger form's frames and sets stand aside, in the file the packer does not read
    further = {
        'note': 'MADE BY make-part.py of this folder. The frames and the sets of the stronger form, in part.json\'s own words. '
                'The game\'s packer reads part.json alone, so these are in no pack (the lead\'s ruling of Dec 5, 2026, 8:48 PM MT: '
                'nothing a player cannot see is packed); src/world/bodies/big/whole-part.mjs reads the two files as one.',
        'part': part['part'],
        'frames': [f for f in frames if is_further(f['name'])],
        'sets': {clip: keys for clip, keys in sets.items() if further_set(clip)},
    }
    part['frames'] = [f for f in frames if not is_further(f['name'])]
    part['looks'][0]['sets'] = {clip: keys for clip, keys in sets.items() if not further_set(clip)}
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    aside = os.path.join(HERE, 'further.json')
    if further['frames']:
        with open(aside, 'w') as f:
            json.dump(further, f, indent=2)
            f.write('\n')
    elif os.path.exists(aside):
        os.remove(aside)
    print(len(frames), 'frames,', len(sets), 'sets,', L, 'L at line', line)


if __name__ == '__main__':
    main()
