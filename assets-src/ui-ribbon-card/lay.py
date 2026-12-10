#!/usr/bin/env python3
"""The files by which the game's OWN composer and painter draw ribbon.card on a Level Up card before it is bound
(tests/world/kit/stills.mjs, `--lay` with `--trial`: "the tool's trial, NOT a moment of the game"). NOTHING IS BOUND:
no file of src/, of the kit or of public/ is written.

    python3 assets-src/ui-ribbon-card/lay.py            writes trial.json here, and lay.json and lay-wider.json
                                                        into out/work/floors/ribbon/
    python3 assets-src/ui-ribbon-card/lay.py --check    writes nothing; exit 1 when trial.json is not what ribbon.json gives

trial.json: the one row of the trial, the plate's numbers of ribbon.json as a row of the kit's register says them.
lay.json: for each layout of `look.layouts` (look.json), the layout's own elements with ONE change: every element
whose name is one of `look.tags` is drawn as the part ribbon.card in the place of the stand-in pill, at the same
box, and its word in the style `look.ink` in the place of the gold of the dark pill.
lay-wider.json: the same, and each of those tags WIDER by what the ribbon's notches take of its room more than the
pill's ends do (twice: the ribbon's `clear_from` at the tag's height, less the stand-in's `clear_from` of
assets-src/ui-kit/kit.json at the same height), so that the word has between the notches' points the room it has
on the pill today; the row of tags over a card is set anew about its own middle with its gaps as they were. It is
a look of what the ribbon asks of a layout, NOT a layout: no file of src/ is written. The stills are then made by
    node tests/world/kit/stills.mjs --source --windows wide,ipad --out out/work/floors/ribbon/before level_up/<moment>
    node tests/world/kit/stills.mjs --windows wide,ipad --lay out/work/floors/ribbon/lay.json \\
        --trial assets-src/ui-ribbon-card/trial.json --out out/work/floors/ribbon/after level_up/<moment>
and the same with lay-wider.json into out/work/floors/ribbon/wider.
Reads no clock and no random number."""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
J = json.loads((HERE / 'ribbon.json').read_text())
LOOK = json.loads((HERE / 'look.json').read_text())
TRIAL = HERE / 'trial.json'
LAY = ROOT / 'out/work/floors/ribbon/lay.json'
WIDER = ROOT / 'out/work/floors/ribbon/lay-wider.json'
KIT = json.loads((ROOT / 'assets-src/ui-kit/kit.json').read_text())['rows']
ROW = 'badge '  # the tags over a card, of its kind and of its state, are its children of this start


def trial():
    wide, high = J['size']
    row = {'file': f"trial/{J['file']}", 'size': J['size'], 'frame': {'x': 0, 'y': 0, 'w': wide, 'h': high}, 'kind': J['kind'], 'caps': J['caps'],
           'run': J['run'], 'clear_from': J['clear_from'], 'status': J['status'], 'from': str((HERE / J['file']).relative_to(ROOT))}
    note = ('ribbon.card, A WORKING PICTURE, NOT APPROVED: the row of the kit\'s trial of the painter (tests/world/kit/stills.mjs --trial), '
            'by which the look sheet was made. Bound in NO row of the game. Written by lay.py from ribbon.json.')
    return json.dumps({'note': note, 'parts': {J['part']: row}}, indent=1) + '\n'


def more(high):
    """How much wider a tag of that height is laid: what the notches take more than the stand-in's ends, both ends."""
    was = KIT[LOOK['stand_in']]
    return sum(J['clear_from']) * high / J['size'][1] - sum(was['clear_from']) * high / was['size'][1]


def laid(wider):
    out, changed = {}, {}
    for name in LOOK['layouts']:
        layout = json.loads((ROOT / LOOK['folder'] / f'{name}.json').read_text())
        count = 0

        def walk(o):
            nonlocal count
            if isinstance(o, list):
                for v in o:
                    walk(v)
            elif isinstance(o, dict):
                if o.get('name') in LOOK['tags']:
                    if o.get('part') != LOOK['stand_in']:
                        sys.exit(f"FAULT: {name}: {o.get('name')} is drawn as {o.get('part')}, not the stand-in {LOOK['stand_in']}")
                    o['part'] = J['part']
                    o['style'] = LOOK['ink']
                    o.pop('note', None)
                    count += 1
                row = sorted((c for c in o.get('children', []) if str(c.get('name', '')).startswith(ROW)), key=lambda c: c['box'][0])
                if wider and any(c['name'] in LOOK['tags'] for c in row):
                    gaps = [b['box'][0] - (a['box'][0] + a['box'][2]) for a, b in zip(row, row[1:])]
                    middle = (row[0]['box'][0] + row[-1]['box'][0] + row[-1]['box'][2]) / 2
                    for c in row:
                        if c['name'] in LOOK['tags']:
                            c['box'][2] += more(c['box'][3])
                    x = middle - (sum(c['box'][2] for c in row) + sum(gaps)) / 2
                    for c, gap in zip(row, gaps + [0]):
                        c['box'][0] = x
                        x += c['box'][2] + gap
                for v in o.values():
                    walk(v)
        walk(layout['elements'])
        if count == 0:
            sys.exit(f'FAULT: {name} holds no state tag')
        out[name], changed[name] = layout['elements'], count
    return json.dumps(out, indent=1) + '\n', changed


def main():
    if '--check' in sys.argv[1:]:
        ok = TRIAL.exists() and TRIAL.read_text() == trial()
        print('trial.json: held' if ok else 'FAULT: trial.json is not what ribbon.json gives')
        sys.exit(0 if ok else 1)
    TRIAL.write_text(trial())
    LAY.parent.mkdir(parents=True, exist_ok=True)
    for path, wider in ((LAY, False), (WIDER, True)):
        text, changed = laid(wider)
        path.write_text(text)
        print(f'wrote {path.relative_to(ROOT)}: the tags drawn as {J["part"]}, a layout a count: {changed}')
    print(f'wrote {TRIAL.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
