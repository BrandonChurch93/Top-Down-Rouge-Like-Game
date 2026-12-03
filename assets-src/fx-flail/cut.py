#!/usr/bin/env python3
"""Cuts the Spiked Flail's ball and a length of its chain out of the sheet the picture tool returned
(original/t1_flail.png, bytes untouched) into two pieces (pieces/).

Run from the repository's root or from this folder: python3 assets-src/fx-flail/cut.py

What it does, and nothing else:
  1. the sheet has a true transparent ground; the haze of alpha under ALPHA_FLOOR the tool leaves over it is
     set to nothing (as assets-src/fx-steel/cut.py does);
  2. the paint left of the widest clear gap is the ball, right of it the chain;
  3. the ball is set on a square canvas (CANVAS) with the middle of its painted box on the canvas's middle
     (the ball is round: the box's middle is the ball's);
  4. the chain is shrunk whole to CHAIN_SHARE of its painted size (painted as thick as a third of the ball,
     it would be a cable beside it; the code lays it at the size the pack gives, so the share is taken here)
     and set with the middle of its painted box on the canvas's middle: the code lays lengths of it end to end
     from the knight to the ball, each by its middle;
  5. writes pieces/ball.png, pieces/chain.png and pieces/index.json: the boxes, the ball's two radii (to the
     spikes' points, and of the iron round alone: the widest run of paint through rows clear of a spike's
     point), the chain's length and height, the sheet's sha256.
No colour is repainted and nothing is painted in or out.
"""
import hashlib, json, os
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = 'original/t1_flail.png'
CANVAS = 1024
ALPHA_FLOOR = 12
SEEN = 24
CHAIN_SHARE = 0.5    # PICK: the chain half as thick as painted beside the ball


def box(px):
    ys, xs = np.nonzero(px[:, :, 3] > SEEN)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def place(px, ox, oy):
    canvas = np.zeros((CANVAS, CANVAS, 4), np.uint8)
    dx, dy = round(CANVAS / 2 - ox), round(CANVAS / 2 - oy)
    h, w = px.shape[:2]
    if dx < 0 or dy < 0 or dx + w > CANVAS or dy + h > CANVAS:
        raise SystemExit('a piece falls off the canvas')
    canvas[dy:dy + h, dx:dx + w] = px
    return canvas


def main():
    path = os.path.join(HERE, SHEET)
    sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    px = np.array(Image.open(path).convert('RGBA'))
    px[px[:, :, 3] < ALPHA_FLOOR] = 0
    cols = np.nonzero((px[:, :, 3] > SEEN).any(axis=0))[0]
    gap = int(np.argmax(np.diff(cols)))
    split = (int(cols[gap]) + int(cols[gap + 1])) // 2
    left, right = px[:, :split], px[:, split:]
    bx0, by0, bx1, by1 = box(left)
    ball = left[by0:by1, bx0:bx1]
    cx0, cy0, cx1, cy1 = box(right)
    chain = right[cy0:cy1, cx0:cx1]
    painted = chain.shape[:2]
    chain = np.array(Image.fromarray(chain, 'RGBA').convert('RGBa').resize((round(painted[1] * CHAIN_SHARE), round(painted[0] * CHAIN_SHARE)), Image.LANCZOS).convert('RGBA'))
    # the iron round alone: the paint's run across the ball's middle rows, between the side spikes' roots, is
    # hard to tell from the spikes; the diagonal through the middle crosses no rim spike's point on this ball,
    # so the round is measured there, at 45 degrees, and the spikes' reach along the box
    h, w = ball.shape[:2]
    reach = max(w, h) / 2.0
    mx, my = w / 2.0, h / 2.0
    a = ball[:, :, 3] > SEEN
    runs = []
    for ang in np.arange(0, 360, 5):
        r = 0
        while True:
            x, y = int(round(mx + np.cos(np.radians(ang)) * r)), int(round(my + np.sin(np.radians(ang)) * r))
            if x < 0 or y < 0 or x >= w or y >= h or not a[y, x]:
                break
            r += 1
        runs.append(r)
    round_r = float(np.percentile(runs, 25))   # a quarter of the rays end on the round between two spikes
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    Image.fromarray(place(ball, w / 2.0, h / 2.0), 'RGBA').save(os.path.join(HERE, 'pieces', 'ball.png'))
    Image.fromarray(place(chain, chain.shape[1] / 2.0, chain.shape[0] / 2.0), 'RGBA').save(os.path.join(HERE, 'pieces', 'chain.png'))
    index = {'sheet': SHEET, 'sha256': sha, 'canvas': CANVAS, 'ballBox': [bx0, by0, bx1, by1], 'ballReachPx': reach, 'ballRoundPx': round_r,
             'chainBox': [cx0 + split, cy0, cx1 + split, cy1], 'chainPainted': [int(painted[1]), int(painted[0])], 'chainShare': CHAIN_SHARE, 'chainLenPx': int(chain.shape[1]), 'chainHeightPx': int(chain.shape[0])}
    json.dump(index, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'pieces', 'index.json'), 'a').write('\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
