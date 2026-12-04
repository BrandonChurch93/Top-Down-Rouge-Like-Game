"""The stills of WALLS 4 (the wall drawn in the real level, on a scratch union) as proof files, and the measure
of the two mends of BUILD-47 on the drawn stills.
  python3 assets-src/walls-la1/proof4.py <dir of the stills after the mends> <the right corner's still before them>
The stills are made by tests/world/floors/dev/walls-still.mjs --own-view (see RECIPE.md); this script changes
no pixel of them but the JPEG's own loss (quality 92). It PROVES before it writes: the right corner's still
before the mends and after them are of one size and not equal pixel for pixel, and it says where they differ.
It writes proof/fourth-stills.json beside the files."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
QUALITY = 92
MOST_B = 3_000_000
STILLS = [('walls-wide-gate-in-the-game.png', 'the map wall drawn in the real level, the upper wall and its gate, wide'),
          ('walls-phoneUpright-gate-in-the-game.png', 'the map wall drawn in the real level, the upper wall and its gate, upright phone'),
          ('walls-wide-right-in-the-game.png', 'the map wall drawn in the real level, the upper right corner after the two mends, wide')]


def main():
    src, before = sys.argv[1], sys.argv[2]
    facts = {'made': 'python3 assets-src/walls-la1/proof4.py', 'quality': QUALITY, 'files': []}
    a = np.asarray(Image.open(before).convert('RGB')).astype(np.int16)
    b = np.asarray(Image.open(os.path.join(src, STILLS[2][0])).convert('RGB')).astype(np.int16)
    assert a.shape == b.shape, (a.shape, b.shape)
    d = np.abs(a - b).max(axis=2)
    ys, xs = np.nonzero(d)
    assert len(ys) > 0, 'the still before the mends and the still after them are equal pixel for pixel'
    facts['mends'] = {'px_that_differ': int(len(ys)), 'of': int(d.size), 'box_px': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
                      'most_step': int(d.max()), 'px_that_differ_by_over_24': int((d > 24).sum())}
    for name, what in STILLS:
        im = Image.open(os.path.join(src, name)).convert('RGB')
        out = f'Dusk Knight - {what} - {im.size[0]}x{im.size[1]}.jpg'
        path = os.path.join(HERE, 'proof', out)
        im.save(path, 'JPEG', quality=QUALITY)
        size = os.path.getsize(path)
        assert size <= MOST_B, (out, size)
        facts['files'].append({'file': out, 'from': name, 'px': list(im.size), 'bytes': size})
        print(f'proof4: {out} {size} B')
    json.dump(facts, open(os.path.join(HERE, 'proof', 'fourth-stills.json'), 'w'), indent=1)
    print('proof4:', json.dumps(facts['mends']))


main()
