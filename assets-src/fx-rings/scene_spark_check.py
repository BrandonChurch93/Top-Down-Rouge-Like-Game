#!/usr/bin/env python3
"""THE SPARK ON A BIG BODY, CHECKED AGAINST THE SCENE'S OWN ITEM AFTER THE MERGE OF T47's MAIN (the lead's word of Dec 5,
2026, 7:12 AM MT: "the spark on big forms waits on nothing of mine: form and size2 ride T47"). Reads the stills of
    node src/world/effects/dev/still.mjs --windows <w> --level 1.1 --slowed <ticks> --out out/work/<dir>
and PROVES on the drawn stills: `spark-scene` (the stand-in hit's item exactly as THIS tree's scene made it, untouched by
the page) equals `spark-after` (the page's own stamp of the body's form and radius) pixel for pixel, is unlike
`spark-before` (the item with no form and no radius: main 5c604899) and unlike the bare still; and says what the
scene's item said of the struck body beside the body the state holds.
    python3 assets-src/fx-rings/scene_spark_check.py --main <sha> wide:<dir> phoneUpright:<dir>
Numbers into proof/scene-spark-measured.json. Stops where a check fails.
"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))


def main():
    args = sys.argv[1:]
    main_sha = args[args.index('--main') + 1]
    out = {'main': main_sha, 'stills': []}
    for arg in [a for a in args if ':' in a]:
        window, name = arg.split(':')
        folder = os.path.join(ROOT, 'out', 'work', name)
        facts = json.load(open(os.path.join(folder, f'slowed-{window}.json')))
        for t in sorted({f['tick'] for f in facts}):
            by = {f['what']: f for f in facts if f['tick'] == t}
            px = {w: np.asarray(Image.open(os.path.join(folder, by[w]['file'])).convert('RGB')).astype(int) for w in ('spark-bare', 'spark-before', 'spark-after', 'spark-scene')}
            unlike = lambda a, b: int((np.abs(px[a] - px[b]).sum(axis=2) > 0).sum())
            said, body = by['spark-scene']['sceneSaid'], by['spark-scene']['body']
            row = {'window': window, 'tick': t, 'body': body['body'], 'form': body['form'], 'sceneSaid': said, 'radiusL': round(by['spark-scene']['spark']['rPx'] / by['spark-scene']['pxPerL'], 4),
                   'sceneUnlikeAfterPx': unlike('spark-scene', 'spark-after'), 'sceneUnlikeBeforePx': unlike('spark-scene', 'spark-before'), 'sceneUnlikeBarePx': unlike('spark-scene', 'spark-bare'), 'guarded': by['spark-scene']['guarded']}
            assert said and said['form'] == body['form'] and abs(said['size2'] - row['radiusL']) < 1e-3, row
            assert row['sceneUnlikeAfterPx'] == 0 and row['sceneUnlikeBeforePx'] > 0 and row['sceneUnlikeBarePx'] > 0, row
            out['stills'].append(row)
            print(json.dumps(row))
    json.dump(out, open(os.path.join(HERE, 'proof', 'scene-spark-measured.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
