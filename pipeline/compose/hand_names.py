#!/usr/bin/env python3
"""hand_names.py: the rungs a card's name of the Level up hand may stand on, as a table the game reads.

    python3 -B pipeline/compose/hand_names.py            writes src/ui/binders/g2/hand-names.json
    python3 -B pipeline/compose/hand_names.py --check    writes nothing; exit 1 if the file on hand differs

WHY (the keeper's row O2754, as the lead settled it on Dec 10, 2026, 12:46 PM MT: the ladder): the planning's
module lays a hand's rows for ONE sample hand, and the game binds every card into them; a name told on more lines
than its room holds stood on its own tags and rank words. The planning's rule of it
(research/round7/compose/look/level_up/RULES.md, point 13 (a), the lead, Dec 2, 2026, 7:17 AM MT): "Where a name
of a hand would stand nearer, every name of that hand steps down its ladder together (`name_l` to `name`) ...;
where no rung is left, the names go down together two points at a time, to the size of the card's own words and
no further." Round 4 was the last drawing round, so no module builds the rule and no table of the build holds the
rungs: they stand in the composer's one type scale alone (research/round7/compose/dk/shapes.py `_TYPE`).

NOTHING IS TYPED HERE BUT THE NAMES of the three roles: the name on a choice card, a name, and the card's own
words (the stat lines). Every size is read from the library as it stands (dk.shapes for each shape, the size at
Text size 100%, and whether the role grows with the Text size).

NOT HELD HERE: "two points at a time". The step stands in the rule's sentence alone, in no table and no line of
code, so this table names no rung between `name` and the card's own words; the game goes from the one to the
other. On both phones that IS one step of two points by the scale's own cells; on the iPad and the computer it
passes over the sizes between.

Needs what pipeline/compose/lay.py needs (the planning's composer checked out; no picture is cut: the cache
folder is only named). Nothing is written under research/.
"""
import json, os, sys, tempfile
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(REPO, 'src', 'ui', 'binders', 'g2', 'hand-names.json')
RUNGS = ('name_l', 'name')                     # the ladder of a card's name, largest first (RULES.md point 13 (a))
FLOOR = 'small'                                # the card's own words: the stat lines' role (dk/shapes.py `_TYPE`)


def table(cache=os.path.join('/tmp', 'dk-compose-cache', 'real')):
    sys.path.insert(0, HERE)
    import lay
    lay._stage(os.path.join(REPO, lay.PLANNING), cache)
    from dk import shapes
    out = {}
    for sn in shapes.NAMES:
        S = shapes.get(sn, next(iter(lay.TAGS)))                     # the sizes at Text size 100% (the layout carries them so)
        out[sn] = {'rungs': [S.type_size(role) for role in RUNGS], 'floor': S.type_size(FLOOR)}
    S = shapes.get(shapes.NAMES[0], next(iter(lay.TAGS)))
    return {
        '_note': 'Made by pipeline/compose/hand_names.py from the planning\'s one type scale (research/round7/compose/dk/shapes.py); never edited by hand. Sizes at Text size 100%, in the layout\'s unit, largest rung first; the floor is the size of the card\'s own words.',
        'roles': {'rungs': list(RUNGS), 'floor': FLOOR},
        'scales': {role: bool(S.scales(role)) for role in RUNGS + (FLOOR,)},
        'shapes': out,
    }


def main(argv=None):
    checking = '--check' in (argv or sys.argv[1:])
    if checking:
        with tempfile.TemporaryDirectory(prefix='dk-compose-', dir=os.environ.get('TMPDIR') or None) as cache:
            data = table(cache)
    else:
        data = table()
    text = json.dumps(data, indent=1, sort_keys=True, ensure_ascii=False) + '\n'
    if checking:
        same = False
        if os.path.exists(OUT):
            with open(OUT, encoding='utf-8') as f:
                same = f.read() == text
        print('hand_names.py: the file on hand is what the planning\'s type scale gives' if same else 'hand_names.py: src/ui/binders/g2/hand-names.json is not what the planning\'s type scale gives; run the script and commit the file')
        return 0 if same else 1
    with open(OUT, 'w', encoding='utf-8') as f: f.write(text)
    print(f'hand_names.py: wrote {os.path.relpath(OUT, REPO)}')
    return 0


if __name__ == '__main__': sys.exit(main())
