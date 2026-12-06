"""
THE CLEAN GLINT: the star of `pieces/guard-1.png` alone, without its small arcs and shards (the lead's ruling of
Dec 5, 2026, 7:43 AM MT: "The clean glint as a new cut of the kept take, no take: YES"). No new take: every pixel
kept is a pixel of guard-1, byte for byte; every other pixel is clear.

How: the paint of guard-1 over the alpha OVER is split into joined pieces (at 8 of 255 one arc still hangs on a
ray by its soft edge; at 16 it stands free: MEASURED, the star's piece loses that arc's 400 px there); the piece
that holds the anchor is the star. Kept: the star, and the soft edge within GROW px of it that lies nearer to the
star than to any other piece.

    python3 assets-src/fx-steel/clean_glint.py      # writes pieces/glint.png and says what it measured
"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
OVER, GROW = 16, 6   # of 255, the alpha a pixel must pass to count as paint; px, the soft edge kept round the star


def main():
    part = json.load(open(os.path.join(HERE, 'part.json')))
    ax, ay = part['anchor']
    src = np.asarray(Image.open(os.path.join(HERE, 'pieces', 'guard-1.png')).convert('RGBA'))
    paint = src[..., 3] > OVER
    lab, n = ndimage.label(paint)
    star = lab[ay, ax]
    assert star > 0, 'no paint at the anchor'
    to_star = ndimage.distance_transform_edt(lab != star)
    rest = paint & (lab != star)
    to_rest = ndimage.distance_transform_edt(~rest) if rest.any() else np.full(paint.shape, np.inf)
    keep = (lab == star) | ((to_star <= GROW) & (to_star < to_rest))
    out = np.where(keep[..., None], src, 0).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(os.path.join(HERE, 'pieces', 'glint.png'))
    ys, xs = np.nonzero(out[..., 3] > 0)
    y1, x1 = np.nonzero(src[..., 3] > 0)
    same = bool((out[keep] == src[keep]).all())
    lab2, n2 = ndimage.label(out[..., 3] > OVER)
    print(json.dumps({'piecesOfGuard1': int(n), 'starPx': int((lab == star).sum()), 'keptPx': int((out[..., 3] > 0).sum()), 'guard1Px': int((src[..., 3] > 0).sum()),
                      'box': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'guard1Box': [int(x1.min()), int(y1.min()), int(x1.max()) + 1, int(y1.max()) + 1],
                      'keptPixelsAreGuard1s': same, 'piecesOfTheGlint': int(n2)}))
    assert same and n2 == 1


if __name__ == '__main__':
    main()
