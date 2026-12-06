"""The sheet of THE BOUND of a swept cone's live part (the lead's ruling of Dec 6, 2026, 10:16 AM MT: "THE PART
THAT HURTS NOW is the strongest thing in the mark ... in the strike the live part wears the live look a lane
has when it strikes (its fill and its pale line)"): the same strike of F1's beam and of A6's head, hand-set on
the dev page (dev/sweep-still.mjs), before the pale line and after, at the game's own size, and a part of each
at three times its size.

    python3 bound-sheet.py --window <wide|phoneUpright> --before <dir> --after <dir> --out <file.png>

`--before` and `--after` each hold f1/LA5-<window>-F1-strike-50.png and a6/LA6-<window>-A6-strike-65.png, the
same stills of the painter as it stood before the cure and as it stands.
PROVED before the sheet is written: every two pictures it sets side by side differ (rows.py, refuse_equal).
READ FROM THE DRAWN PICTURES and said under each: how many pixels the cure changed; the middle light (of 255,
0.2126 R + 0.7152 G + 0.0722 B, the median) of the line (the pixels the cure changed), of the live part's fill
(inside the hull of those pixels, clear of the line) and of the fan's wash beside it (a band about that hull,
clear of it). The band may hold a body or a bare floor's edge: a median, and said as a tool's figure.
No number of the game is typed: the cuts are set by the pixels that changed.
"""
import argparse
import sys

import cv2
import numpy as np
from PIL import Image

from rows import rows

CARDS = (('f1', 'LA5', 'F1-strike-50', "F1 Boreal Sweep's beam, the strike half run"), ('a6', 'LA6', 'A6-strike-65', "A6 Hung Chain's head, the strike 65 hundredths run"))
# The sheet's own, in pixels of a still: the margin of a cut about the changed pixels, the side of a part shown larger, how many times larger.
MARGIN = 110
PART = 150
TIMES = 3
# The band the wash is read in: from so far outside the hull to so far, in pixels.
NEAR, FAR = 10, 34


def light(rgb):
    a = rgb.astype(float)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def main():
    ap = argparse.ArgumentParser()
    for name in ('window', 'before', 'after', 'out'):
        ap.add_argument('--' + name, required=True)
    a = ap.parse_args()
    grid = []
    for card, land, shot, what in CARDS:
        was = np.asarray(Image.open(f'{a.before}/{card}/{land}-{a.window}-{shot}.png').convert('RGB'))
        now = np.asarray(Image.open(f'{a.after}/{card}/{land}-{a.window}-{shot}.png').convert('RGB'))
        if was.shape != now.shape:
            sys.exit(f'bound sheet: {card}: the two stills are not of one size')
        changed = np.any(was != now, axis=2)
        if not changed.any():
            sys.exit(f'bound sheet: REFUSED: {card}, {a.window}: the two stills are one picture')
        ys, xs = np.nonzero(changed)
        hull = np.zeros(changed.shape, np.uint8)
        cv2.fillConvexPoly(hull, cv2.convexHull(np.stack([xs, ys], axis=1).astype(np.int32)), 1)
        k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * n + 1, 2 * n + 1))
        line = cv2.dilate(changed.astype(np.uint8), k(3))
        inside = (hull == 1) & (line == 0)
        band = (cv2.dilate(hull, k(FAR)) == 1) & (cv2.dilate(hull, k(NEAR)) == 0)
        lum = light(now)
        said = f'{int(changed.sum())} px changed; middle light of 255, read from this picture: the line {np.median(lum[changed]):.1f}, the live part\'s fill {np.median(lum[inside]):.1f}, the fan\'s wash beside it {np.median(lum[band]):.1f}'
        x0, x1, y0, y1 = max(0, xs.min() - MARGIN), min(now.shape[1], xs.max() + MARGIN), max(0, ys.min() - MARGIN), min(now.shape[0], ys.max() + MARGIN)
        cut = lambda im: Image.fromarray(im[y0:y1, x0:x1])
        grid.append([(cut(was), f'{what}: BEFORE (the core alone), at the game\'s size'), (cut(now), f'AFTER (the core and the pale line), at the game\'s size. {said}')])
        # A part shown larger: about the changed pixel farthest from the apex side of the cut (the far end of the live part).
        far = np.argmax((xs - xs.mean()) ** 2 + (ys - ys.mean()) ** 2)
        cx = int(min(max(xs[far], PART // 2), now.shape[1] - PART // 2))
        cy = int(min(max(ys[far], PART // 2), now.shape[0] - PART // 2))
        part = lambda im: Image.fromarray(im[cy - PART // 2:cy + PART // 2, cx - PART // 2:cx + PART // 2]).resize((PART * TIMES, PART * TIMES), Image.NEAREST)
        grid.append([(part(was), f'BEFORE, a part at {TIMES} times its size'), (part(now), f'AFTER, the same part at {TIMES} times its size')])
    rows(grid, a.out, f'THE BOUND of a swept cone\'s live part, {a.window}: hand-set strikes on the dev page (no builder writes the word yet), drawn in software; the painter before the pale line and after. Each pair proved different before this sheet was written.')
    im = Image.open(a.out)
    print(f'bound sheet: {a.out} {im.width}x{im.height}')


main()
