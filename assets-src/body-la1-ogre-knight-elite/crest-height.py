#!/usr/bin/env python3
"""THE HEAD'S OVAL OF A KEY CUT TO ANOTHER'S HEIGHT (ROW O3336, Dec 12, 2026): crest.json names each key's head as an
oval, and what stays with the body as polygons, in pixels of the key's canvas AS THE KEY WAS CUT when they were set.
A key that keys.json names under `toHeightOf` is scaled once more at the cut (the regular's cut-keys.py), so its
paint stands in another box of the canvas: the oval and the polygons set on the box before would cut the head's
layer from the wrong place (seen Dec 12, 2026: the layer of windup-1 took the pauldron and left the iron cap).

  python3 assets-src/body-la1-ogre-knight-elite/crest-height.py [--was <a keys/index.json of the cut the ovals were set on>]

A STEP OF THE RECIPE after make.py has cut the keys, before make.py is run once more (crest.py cuts the layers) and
body-common/bake.py --again. For each key under toHeightOf: where crest.json `setOn` holds the box the oval stands
on (or, the first time, --was gives it) and keys/index.json gives another, the oval's middle and half axes and each
corner of `stays` are moved by the scaling that brings the one box onto the other, rounded to whole pixels, and
`setOn` is set to the index's box. Nothing is painted and no pick is made: the oval is the one looked at, on the
key as it is now cut. tests/world/bodies/keys.test.ts holds `setOn` to the index.
No number of the game is typed.
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
NOTE = ("The box of keys/index.json on which the oval (heads) and the polygons (stays) of a key stand, for each key that keys.json names under toHeightOf "
        "(such a key is scaled once more at the cut; crest-height.py moves its oval and polygons with it and writes the box here).")


def main():
    read = lambda f: json.load(open(os.path.join(HERE, f)))
    spec, index, crest = read('keys.json'), read('keys/index.json')['keys'], read('crest.json')
    was = json.load(open(sys.argv[sys.argv.index('--was') + 1]))['keys'] if '--was' in sys.argv else {}
    on = crest.setdefault('setOn', {'note': NOTE, 'keys': {}})
    moved = 0
    for key in sorted(spec.get('toHeightOf', {}).get('keys', {})):
        now = index[key]['box']
        old = on['keys'].get(key) or (was[key]['box'] if key in was else None)
        if old is None:
            raise SystemExit(f'crest-height: {key}: crest.json does not say which box its oval stands on, and no --was is given')
        if old != now:
            sx, sy = now[2] / old[2], now[3] / old[3]
            at = lambda x, y: [round(now[0] + (x - old[0]) * sx), round(now[1] + (y - old[1]) * sy)]
            cx, cy, rx, ry, *lean = crest['heads'][key]
            crest['heads'][key] = [*at(cx, cy), round(rx * sx), round(ry * sy), *lean]
            for what in ('stays', 'rides'):
                if key in crest.get(what, {}):
                    crest[what][key] = [[at(x, y) for x, y in corners] for corners in crest[what][key]]
            moved += 1
            print(f'crest-height: {key}: box {old} to {now}; oval {[cx, cy, rx, ry, *lean]} to {crest["heads"][key]}')
        on['keys'][key] = now
    with open(os.path.join(HERE, 'crest.json'), 'w') as f:
        json.dump(crest, f, indent=1)
        f.write('\n')
    print(f'crest-height: {moved} oval(s) moved, {len(on["keys"])} key(s) under toHeightOf')


if __name__ == '__main__':
    main()
