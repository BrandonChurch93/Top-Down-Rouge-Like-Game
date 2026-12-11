#!/usr/bin/env python3
"""A PROBE, NOT A MEASURE OF THE GAME: does a STEADY brightening alone raise the one method's count?
  python3 tests/world/light/dev/flash-guide-brighter.py --tool <the effects painter's flash_guide.py> --folder <guide-<name>>
     --window <window> --word nolight --times 1,1.1,1.2,1.3,1.4 --of <words>
It takes the reduced numbers of a film with NO LIGHT (the tool's own `reduce`), multiplies every block's relative
luminance by one factor that never moves (no light comes or goes in it; capped at white) and counts by the tool's own
`count`, at the tool's blocks and at twice their side. Nothing of the game is drawn so: a figure of this probe is
STATED, and says only what the method does with a brighter picture of the same motion. The record is
../proof/flash-guide-brighter, <words>.json."""
import importlib.util, json, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))


def arg(name):
    a = sys.argv[1:]
    return a[a.index(name) + 1]


def main():
    tool = os.path.abspath(arg('--tool'))
    spec = importlib.util.spec_from_file_location('flash_guide', tool)
    fg = importlib.util.module_from_spec(spec)
    argv, sys.argv = sys.argv, [tool]
    spec.loader.exec_module(fg)
    sys.argv = argv
    facts, S, w = fg.load(fg.ROOT / arg('--folder'), arg('--word'), arg('--window'))
    scale, block = w['scale'], facts['blockPx']
    fw, fh = fg.FIELD_CSS[0] * scale, fg.FIELD_CSS[1] * scale
    safe = round(fw * fh * fg.QUARTER)
    said = {'made': 'python3 tests/world/light/dev/flash-guide-brighter.py ' + ' '.join(sys.argv[1:]), 'word': arg('--word'), 'window': arg('--window'),
            'safeArea_px': safe, 'times': {},
            'label': "STATED: a probe of this seat on the tool's reduced numbers of the film with no light; no picture of the game is so bright; counted by the tool's own count."}
    for k in [float(v) for v in arg('--times').split(',')]:
        row = {}
        for c in (1, 2):
            L = np.clip(fg.lum(S if c == 1 else fg.coarser(S, c)) * k, 0, 1)
            g = fg.count(L, fg.hz(), block * c, fw, fh, safe, scale)
            row[f'{fg.BLOCK_CSS * c} css px'] = {'pxOverInOneSecond': g['pxOverInOneSecond'], 'withinOneField_px': g['pxOverInOneSecondInOneField'],
                                                 'shareOfTheSafeArea': round(g['pxOverInOneSecondInOneField'] / safe, 3), 'largeTransitions': g['largeTransitions']}
        said['times'][str(k)] = row
        print(k, json.dumps(row), flush=True)
    json.dump(said, open(os.path.join(HERE, '..', 'proof', f"flash-guide-brighter, {arg('--of')}.json"), 'w'), indent=1)


if __name__ == '__main__':
    main()
