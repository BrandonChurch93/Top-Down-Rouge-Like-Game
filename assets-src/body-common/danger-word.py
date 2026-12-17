#!/usr/bin/env python3
"""THE BODY TEST'S WORDS IN THIS BUILDER'S PARTS (the keeper's row O3229).

    python3 assets-src/body-common/danger-word.py                 every part of PARTS
    python3 assets-src/body-common/danger-word.py <part> ...      the parts named (an elite's make.py ends so)
    python3 assets-src/body-common/danger-word.py --check ...     writes nothing; exit 1 if a file would change

THE PLAN: game-plan/GAME-PLAN-settings.md, the body test (`A body passes at no more than ... of its body pixels in
the window`), its point (c) (`It is measured when the build cuts its sprites, and recoloured by the same script if
it is over the line`) and its point (a) (`A part that the body's card names as a danger source it holds or throws
... is not counted, and it must be there: give its box to the script`).
WHO MEASURES: the packer (pipeline/art/pack.mjs, the sheets builder's; his words of Dec 12, 2026, 2:08 and 2:26 AM
MT). A part says `"dangerTest": true` at the top of its part.json to be measured and recoloured at the cut; a row of
`frames` names the boxes left out as `"dangerExclude": [[x0, y0, x1, y1]]`, in the pixels of the row's own `file`,
right and bottom not included.
WHAT THIS SCRIPT DOES, and nothing else in a part.json:
  1. sets the word in each part of PARTS (every part of this builder's that holds a body that can hurt the knight);
  2. on a part of HOLDS (a body whose card names a danger source it holds: the elite Brigand Crossbowman's crimson
     quarrel, ruled to stay crimson; the lead's pr143 (3) of Dec 12, 2026: "a part that holds such a crimson
     carries its box, as the knight writes it for the quarrel"), reads the record the part's OWN MAKER keeps of that
     source, <part>/keys/quarrel.json (written by assets-src/body-la1-brigand-crossbowman/quarrel.py, which the
     elite's make.py runs on its folder: on each key whether the quarrel is on it, and its box after the maker's
     own mend, `keys.<name>.after.box`, in the key's own pixels, right and bottom not included), and writes that
     box on the key's row and on the row of each layer of that key that holds a window pixel inside it. It measures
     no box of its own and keeps no record of its own.
WHERE IT RUNS: an elite's make.py writes part.json anew from its regular's and its crest.py writes the layers' rows
anew, so make.py ENDS by running this script on its own part: the maker run again leaves the word and the boxes
(bake.py keeps a row's words and the top of the file). tests/world/bodies/danger.test.ts fails where a word or a
box is lost.
No number of the game is typed: the window and the body's alpha are read out of the plan's own sentence.
PIL and numpy only.
"""
import json
import os
import re
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(ROOT, 'assets-src')
PLAN = 'game-plan/GAME-PLAN-settings.md'

PARTS = (
    'body-la1-boar-raider', 'body-la1-boar-raider-elite',
    'body-la1-gargoyle-hound', 'body-la1-gargoyle-hound-elite',
    'body-la1-ogre-knight', 'body-la1-ogre-knight-elite',
    'body-la1-brigand-crossbowman-elite', 'body-la1-siege-sapper',
)
HOLDS = ('body-la1-brigand-crossbowman-elite',)
RECORD = 'keys/quarrel.json'
WORD, BOXES = 'dangerTest', 'dangerExclude'
LAYERS = ('flash-nohead-', 'flash-head-', 'nohead-', 'head-')


def plan_window():
    text = open(os.path.join(ROOT, PLAN), encoding='utf8').read()
    m = re.search(r'body = alpha over (\d+);[^\n]*?CIELAB dE76 is under (\d+(?:\.\d+)?) \(strictly less\) from the '
                  r'default core stroke `#([0-9A-Fa-f]{6})` or fill `#([0-9A-Fa-f]{6})`', text)
    if not m:
        raise SystemExit(f'{PLAN}: the body test\'s sentence is not found')
    line = text[:m.start()].count('\n') + 1
    return int(m.group(1)), float(m.group(2)), (m.group(3), m.group(4)), line


def to_lab(rgb):
    """sRGB, 8 bits a channel, to CIELAB under D65, as the plan's script converts it (danger_check.py, to_lab)."""
    c = rgb.astype(np.float64) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def window_of(path, over, within, danger):
    a = np.asarray(Image.open(path).convert('RGBA'))
    body = a[..., 3] > over
    lab = to_lab(a[..., :3])
    d = np.min([np.sqrt(((lab - c) ** 2).sum(-1)) for c in danger], 0)
    return body, body & (d < within)


def key_of(name):
    for pre in LAYERS:
        if name.startswith(pre):
            return name[len(pre):]
    return name


def boxes_of(part, here, over, within, danger):
    """The rows' boxes of a part that holds a danger source: the maker's own record of it, carried to the rows."""
    rec = json.load(open(os.path.join(here, RECORD)))['keys']
    rows = {f['name']: f for f in part['frames']}
    names = {k for look in part['looks'] for keys in look['sets'].values() for k in keys}
    if set(rec) != names:
        raise SystemExit(f'{part["part"]}: {RECORD} and the sets of part.json name {sorted(set(rec) ^ names)} apart')
    out = {}
    for key in sorted(names):
        if rec[key]['quarrel'] != 'on':
            continue
        box = [int(v) for v in rec[key]['after']['box']]
        _, hit = window_of(os.path.join(here, rows[key]['file']), over, within, danger)
        if not hit[box[1]:box[3], box[0]:box[2]].any():
            raise SystemExit(f'{part["part"]}/{key}: {RECORD} says the source is on it, and its box {box} holds no pixel in the window')
        out[key] = [box]
        for pre in LAYERS:
            row = rows.get(pre + key)
            if row is None:
                continue
            _, lhit = window_of(os.path.join(here, row['file']), over, within, danger)
            if lhit[box[1]:box[3], box[0]:box[2]].any():
                out[pre + key] = [box]
    return out


def dump(obj):
    return json.dumps(obj, indent=2) + '\n'


def main(names=(), check=False):
    """Sets the words in the parts named (all of PARTS where none is named). Returns 1 where `check` and a file would change."""
    for name in names:
        if name not in PARTS:
            raise SystemExit(f'{name} is no part of PARTS')
    over, within, hexes, _ = plan_window()
    danger = [to_lab(np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)]], np.uint8))[0] for h in hexes]
    changed = []
    for name in names or PARTS:
        here = os.path.join(SRC, name)
        path = os.path.join(here, 'part.json')
        before = open(path).read()
        part = json.loads(before)
        # the word beside "part" and "pack", the rest of the file in its own order
        part = {k: v for k, v in part.items() if k != WORD}
        part = dict([*list(part.items())[:2], (WORD, True), *list(part.items())[2:]])
        for f in part['frames']:
            f.pop(BOXES, None)
        if name in HOLDS:
            boxes = boxes_of(part, here, over, within, danger)
            # the box stands right behind the row's "file", whatever a later step adds to the row (bake.py: "of"), so
            # the file is the same bytes whether this ran before the bake or after it
            part['frames'] = [f if f['name'] not in boxes else
                              {k: v for k, v in f.items() if k in ('name', 'file')} | {BOXES: boxes[f['name']]} |
                              {k: v for k, v in f.items() if k not in ('name', 'file')} for f in part['frames']]
            print(f'{name}: {sum(1 for n in boxes if key_of(n) == n)} keys with the source on them, {len(boxes)} rows boxed')
        if before != dump(part):
            changed.append(os.path.relpath(path, ROOT))
            if not check:
                open(path, 'w').write(dump(part))
    print(('would change: ' if check else 'changed: ') + (', '.join(changed) or 'nothing'))
    return 1 if check and changed else 0


if __name__ == '__main__':
    sys.exit(main([a for a in sys.argv[1:] if a != '--check'], '--check' in sys.argv[1:]))
