#!/usr/bin/env python3
"""Sets the Longbow's arrow, as the picture tool returned it (original/t1_arrow.png, bytes untouched), on a
canvas of its own (pieces/arrow.png).

Run from the repository's root or from this folder: python3 assets-src/fx-longbow/cut.py

What it does, and nothing else:
  1. the sheet has a true transparent ground; the haze of alpha under ALPHA_FLOOR the tool leaves over it is
     set to nothing (as assets-src/fx-steel/cut.py does);
  2. the arrow is shrunk to ARROW_LEN pixels long (the arrow is painted 1,942 long and its head's root must
     lie on the canvas's middle; at the game's size it is under 100) and to THICK times that share across:
     painted true, its shaft is under 2 pixels wide at the game's size and is lost on the grass; its alpha is
     kept true (premultiplied);
  3. it is set on a square canvas (CANVAS) with the root of its steel head, on the shaft's line, on the
     canvas's middle: that is where the rules' disc lies (the head leads the disc's middle by its own length);
     the head's root is the foremost column where the paint is as thin as the shaft behind it;
  4. writes pieces/arrow.png and pieces/index.json: the boxes, the lengths, the sheet's sha256.
No colour is repainted and nothing is painted in or out.
"""
import hashlib, json, os
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = 'original/t1_arrow.png'
CANVAS = 1024
ALPHA_FLOOR = 12
SEEN = 24
THICK = 2.0          # PICK: twice as thick as painted, to be seen at the game's size
ARROW_LEN = 480      # PICK: the arrow whole to the left of the canvas's middle; five times what the game shows


def main():
    path = os.path.join(HERE, SHEET)
    sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    px = np.array(Image.open(path).convert('RGBA'))
    px[px[:, :, 3] < ALPHA_FLOOR] = 0
    ys, xs = np.nonzero(px[:, :, 3] > SEEN)
    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    arrow = px[y0:y1, x0:x1]
    k = ARROW_LEN / arrow.shape[1]
    small = np.array(Image.fromarray(arrow, 'RGBA').convert('RGBa').resize((ARROW_LEN, round(arrow.shape[0] * k * THICK)), Image.LANCZOS).convert('RGBA'))
    tall = (small[:, :, 3] > SEEN).sum(axis=0)
    shaft = int(np.median(tall[ARROW_LEN // 3: 2 * ARROW_LEN // 3]))
    # from the point backward: the head ends where the paint is first no taller than the shaft and its binding
    root = ARROW_LEN - 1
    while root > 0 and tall[root] <= shaft * 1.6:
        root -= 1          # the point itself is thin: walk back into the head
    while root > 0 and tall[root] > shaft * 1.6:
        root -= 1
    rows = np.nonzero(small[:, ARROW_LEN // 2, 3] > SEEN)[0]
    line = (int(rows.min()) + int(rows.max()) + 1) / 2.0
    canvas = np.zeros((CANVAS, CANVAS, 4), np.uint8)
    dx, dy = round(CANVAS / 2 - root), round(CANVAS / 2 - line)
    h, w = small.shape[:2]
    if dx < 0 or dy < 0 or dx + w > CANVAS or dy + h > CANVAS:
        raise SystemExit('the arrow falls off the canvas')
    canvas[dy:dy + h, dx:dx + w] = small
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    Image.fromarray(canvas, 'RGBA').save(os.path.join(HERE, 'pieces', 'arrow.png'))
    index = {'sheet': SHEET, 'sha256': sha, 'canvas': CANVAS, 'arrowBox': [x0, y0, x1, y1], 'arrowPxPainted': int(arrow.shape[1]), 'arrowPx': ARROW_LEN, 'thick': THICK,
             'heightPx': int(h), 'shaftPx': shaft, 'headRootPx': int(root), 'headPx': int(ARROW_LEN - root), 'linePx': line}
    json.dump(index, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'pieces', 'index.json'), 'a').write('\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
