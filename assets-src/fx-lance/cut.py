#!/usr/bin/env python3
"""Cuts the Knight's Lance's thrust out of the sheet the picture tool returned (original/t1_lance.png, bytes
untouched) into three pieces (pieces/): the point, the streak behind it, the afterimage.

Run from the repository's root or from this folder: python3 assets-src/fx-lance/cut.py

What it does, and nothing else:
  1. the sheet is light painted on flat black, to be laid added to what lies under it and as paint: alpha is
     the brightest of the three channels less the floor of the black, and the colour is divided by that alpha,
     so that colour times alpha is the painted pixel again (as assets-src/fx-steel/cut.py does);
  2. the upper half is the thrust, the lower half its afterimage (the prompt's two pieces);
  3. the thrust is parted at TIP_BACK pixels behind the flare's heart: what is in front is `thrust-tip`, laid
     TIP_LEN pixels long (its long fore ray shortened, so the point is not most of a short lane; its height
     untouched); what is behind is `thrust-body`, which the code stretches to the lane's length, so the script
     lays it BODY_LEN pixels long (shrunk along its length only; its height untouched);
  4. the afterimage is laid AFTER_LEN pixels long the same way;
  5. each piece is set on one square canvas (CANVAS) with its origin on the canvas's middle: the tip's origin
     is its foremost painted point, level with the streak's middle line (the lane's end); the body's and the
     afterimage's is the middle of their front edge (where the tip begins; the lane's end);
  6. writes pieces/<name>.png and pieces/index.json (boxes, lengths, the sheet's sha256).
No colour is repainted and nothing is painted in or out.
"""
import hashlib, json, os
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = 'original/t1_lance.png'
CANVAS = 1024
BLACK_FLOOR = 6      # MEASURED on the sheet: its black is 0 to 1; 6 leaves the faintest haze out
SEEN = 24            # an alpha that counts as paint when a box is measured
TIP_BACK = 60        # PICK: the tip is the flare and this many pixels of the streak behind its heart
TIP_LEN = 128        # PICK: two thirds of the painted 191: the fore ray shortened
BODY_LEN = 480       # PICK: under half the canvas, so the body lies whole to the left of its origin
AFTER_LEN = 480


def glow_to_alpha(rgb, floor):
    m = rgb.max(axis=2).astype(np.float32)
    a = np.clip((m - floor) / (255.0 - floor), 0.0, 1.0)
    out = np.zeros(rgb.shape[:2] + (4,), np.float32)
    safe = np.maximum(a, 1e-6)[:, :, None]
    scaled = np.clip(rgb.astype(np.float32) - floor, 0, None) / (255.0 - floor) * 255.0
    out[:, :, :3] = np.clip(scaled / safe, 0, 255)
    out[:, :, 3] = a * 255.0
    out[a <= 0] = 0
    return np.round(out).astype(np.uint8)


def box(px):
    ys, xs = np.nonzero(px[:, :, 3] > SEEN)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def squeeze(px, length):
    """The piece `length` pixels long, its height untouched (premultiplied, so no dark fringe)."""
    im = Image.fromarray(px, 'RGBA').convert('RGBa').resize((length, px.shape[0]), Image.LANCZOS).convert('RGBA')
    return np.array(im)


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
    px = glow_to_alpha(np.array(Image.open(path).convert('RGB')), BLACK_FLOOR)
    half = px.shape[0] // 2
    upper, lower = px[:half], px[half:]
    x0, y0, x1, y1 = box(upper)
    thrust = upper[y0:y1, x0:x1]
    # the flare's heart: the column where the paint stands tallest; the streak's middle line: the brightest row
    tall = (thrust[:, :, 3] > SEEN).sum(axis=0)
    heart = int(np.argmax(tall))
    mid = int(np.argmax(thrust[:, :heart - TIP_BACK, 3].astype(np.int64).sum(axis=1)))
    # the streak's height where the tip begins (alpha over a sixth: the band, not its haze): the code's measure
    band = int((thrust[:, heart - TIP_BACK, 3] > 42).sum())
    cut = heart - TIP_BACK
    tip, body = thrust[:, cut:], thrust[:, :cut]
    ax0, ay0, ax1, ay1 = box(lower)
    after = lower[ay0:ay1, ax0:ax1]
    after_mid = int(np.argmax(after[:, :, 3].astype(np.int64).sum(axis=1)))
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    pieces = {
        'thrust-tip': place(squeeze(tip, TIP_LEN), TIP_LEN, mid),
        'thrust-body': place(squeeze(body, BODY_LEN), BODY_LEN, mid),
        'after': place(squeeze(after, AFTER_LEN), AFTER_LEN, after_mid),
    }
    index = {'sheet': SHEET, 'sha256': sha, 'canvas': CANVAS, 'thrustBox': [x0, y0, x1, y1], 'heart': x0 + heart, 'middleRow': y0 + mid,
             'bandPx': band, 'tipPxPainted': int(tip.shape[1]), 'tipPx': TIP_LEN, 'bodyPxPainted': int(body.shape[1]), 'bodyPx': BODY_LEN,
             'afterBox': [ax0, ay0 + half, ax1, ay1 + half], 'afterPxPainted': int(after.shape[1]), 'afterPx': AFTER_LEN, 'pieces': {}}
    for name, canvas in pieces.items():
        Image.fromarray(canvas, 'RGBA').save(os.path.join(HERE, 'pieces', name + '.png'))
        index['pieces'][name] = {'paintBox': list(box(canvas))}
    json.dump(index, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'pieces', 'index.json'), 'a').write('\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
