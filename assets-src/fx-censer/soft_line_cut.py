#!/usr/bin/env python3
"""SCRATCH, FOR A SHEET (nothing built, NO TAKE; the lead's order of Dec 8, 2026, 10:35 AM MT, (2)): the Censer's curls with a SOFTER LINE,
by paint alone, from the cut's own piece (pieces/curls.png, which cut.py makes from the kept take original/t3_curls.png).

    python3 assets-src/fx-censer/soft_line_cut.py [out folder, default out/work/soft_line]

Writes curls-line<NN>.png for each strength of LINES (NN: the line's strength in hundredths of today's; 100 is today's piece, byte for byte)
and soft-line.json (what was measured on each). The files are committed nowhere.

WHAT A STRENGTH s OF THE LINE DOES (s = 1: today; s = 0: no line), and nothing else:
  1. THE LINE'S INK. A pixel's darkness d is how far its light lies from the curl's own body toward the take's ink (0 body, 1 ink). The body's
     colour at a pixel is the curl's paint smoothed over BODY_BLUR pixels, the ink left out. The pixel's colour is moved toward that body
     colour by (1 - s), weighted by its darkness (twice d, 1 at most): a body pixel keeps its colour and its shading, an ink pixel pales.
  2. THE OUTER EDGE. The paint's alpha is brought down toward the curl's outer edge over FEATHER x (1 - s) pixels (a smooth step of the
     pixel's distance from the nearest clear pixel): the inked rim, which today ends the curl in one step, thins out. Alpha is only ever
     lowered: no pixel is painted in, so every curl still ends on the circle the part is sized by and never past it.
No pixel is moved, no curl is turned or resized, the canvas and the anchor are the piece's own.
THE CURLS ARE INKED BY THE MANAGER'S WORD (BUILD-37 4, the lead, Dec 3, 2026, 10:48 PM MT: "inked shapes and no fog"): a softer line departs
from that word, which is why this is a sheet and nothing is built.
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import cut as C  # noqa: E402

LINES = (1.0, 0.66, 0.33, 0.0)   # PICK of the sheet: today's line and three strengths of it
BODY_BLUR = 14                   # PICK: px of the piece the body's colour is smoothed over (wider than the line, narrower than a curl)
FEATHER = 16                     # PICK: px of the piece the outer edge thins over where the line is gone (about 6 px on the computer's screen)
INK_AT = 2                       # PICK: the percentile of the paint's light taken as the ink's
BODY_AT = 60                     # PICK: the percentile of the paint's light taken as the body's


def light(rgb):
    return rgb[:, :, 0] * 0.299 + rgb[:, :, 1] * 0.587 + rgb[:, :, 2] * 0.114


def soften(px, s):
    rgb = px[:, :, :3].astype(np.float64)
    a = px[:, :, 3].astype(np.float64) / 255.0
    paint = a > C.SEEN / 255.0
    lum = light(rgb)
    ink, body = np.percentile(lum[paint], INK_AT), np.percentile(lum[paint], BODY_AT)
    d = np.clip((body - lum) / (body - ink), 0.0, 1.0) * paint
    # the body's colour: the paint that is not ink, smoothed (a weighted blur: colour x weight over weight)
    w = a * (d < 0.25)
    den = ndimage.gaussian_filter(w, BODY_BLUR)
    body_rgb = np.stack([ndimage.gaussian_filter(rgb[:, :, c] * w, BODY_BLUR) / np.maximum(den, 1e-6) for c in range(3)], axis=2)
    body_rgb[den < 1e-4] = rgb[den < 1e-4]
    move = ((1.0 - s) * np.clip(d * 2.0, 0.0, 1.0))[:, :, None]
    out_rgb = rgb + (body_rgb - rgb) * move
    out_a = a.copy()
    reach = FEATHER * (1.0 - s)
    if reach > 0:
        far = ndimage.distance_transform_edt(a > 0)
        t = np.clip(far / reach, 0.0, 1.0)
        out_a = np.minimum(a, a * t * t * (3.0 - 2.0 * t))
    out = np.zeros_like(px)
    out[:, :, :3] = np.clip(np.round(out_rgb), 0, 255)
    out[:, :, 3] = np.clip(np.round(out_a * 255.0), 0, 255)
    out[out[:, :, 3] == 0] = 0
    facts = {'line': s, 'inkLight': round(float(ink), 1), 'bodyLight': round(float(body), 1),
             'inkPx': int((d > 0.5).sum()), 'darkestLightLeft': round(float(light(out[:, :, :3].astype(np.float64))[out[:, :, 3] > C.SEEN].min()), 1),
             'featherPx': round(reach, 2), 'paintedPx': int((out[:, :, 3] > 0).sum()), 'pxPaintedIn': int(((out[:, :, 3] > 0) & (px[:, :, 3] == 0)).sum()),
             'pxWhoseAlphaRose': int((out[:, :, 3].astype(int) > px[:, :, 3].astype(int)).sum()),
             'alphaSumOfTodays': round(float(out[:, :, 3].astype(np.float64).sum() / px[:, :, 3].astype(np.float64).sum()), 4)}
    return out, facts


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out', 'work', 'soft_line')
    os.makedirs(out_dir, exist_ok=True)
    piece = os.path.join(HERE, 'pieces', 'curls.png')
    raw = open(piece, 'rb').read()
    px = np.array(Image.open(piece).convert('RGBA'))
    said = {'piece': 'assets-src/fx-censer/pieces/curls.png', 'sha256': hashlib.sha256(raw).hexdigest(),
            'picks': {'LINES': LINES, 'BODY_BLUR': BODY_BLUR, 'FEATHER': FEATHER, 'INK_AT': INK_AT, 'BODY_AT': BODY_AT}, 'lines': []}
    for s in LINES:
        name = f'curls-line{round(s * 100):03d}.png'
        if s >= 1:
            open(os.path.join(out_dir, name), 'wb').write(raw)
            got, facts = px, {'line': s, 'todaysPieceByteForByte': True}
        else:
            got, facts = soften(px, s)
            if facts['pxPaintedIn'] or facts['pxWhoseAlphaRose']:
                raise SystemExit(f'line {s}: paint was added ({facts})')
            Image.fromarray(got, 'RGBA').save(os.path.join(out_dir, name))
        facts['file'] = name
        said['lines'].append(facts)
        print(json.dumps(facts))
    open(os.path.join(out_dir, 'soft-line.json'), 'w').write(json.dumps(said, indent=1) + '\n')


if __name__ == '__main__':
    main()
