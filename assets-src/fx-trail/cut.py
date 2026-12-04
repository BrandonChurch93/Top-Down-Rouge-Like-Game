#!/usr/bin/env python3
"""Cuts one length of the fire line's trail out of the picture the tool returned (original/t1_trail.png, bytes
untouched): a straight band of burning ground on flat black, running from the left edge to the right.

Run from the repository's root or from this folder: python3 assets-src/fx-trail/cut.py

What it does, and nothing else:
  1. the sheet is warm light painted on flat black: alpha from the light, the colour divided by it (as
     assets-src/fx-steel/cut.py does); a dark line shut in by flame keeps the alpha of the flame round it;
  2. the band is MEASURED: its middle is the row with the most white-hot light, its two sides the outermost
     rows whose mean alpha is LEVEL of the most (the ragged flame tips and the sparks lie outside them);
  3. the band's width is taken evenly about the white-hot middle (the wider of the two measured halves, twice);
  3b. the alpha of the frame is lifted by GAIN (the colour is untouched; no pixel without paint gets any);
  4. writes pieces/trail.png: LENGTH band widths of the sheet's middle long and FRAME band widths high, the
     white-hot line on the frame's middle row, and pieces/index.json.
  5. MEASURES the rows of the frame that hold any paint at all (paintedRows) and the share of the frame's
     height, taken evenly about its middle, that holds them (paintedOfFrame): outside it two lengths of
     trail share no paint (src/world/effects/mutations.ts, TRAIL.painted).
Nothing is scaled, no colour is repainted and nothing is painted in or out.
"""
import hashlib, json, os
from PIL import Image, ImageFilter
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHEET = 'original/t1_trail.png'
BLACK_FLOOR = 6      # the sheet's black is 0 to 2; 6 leaves the faintest haze out
CLOSE = 5            # a dark line shut in by paint within this many pixels stays dark paint
LEVEL = 0.5          # a row belongs to the band while its mean alpha is this share of the most of any row
LENGTH = 1.5         # PICK: the frame's length in band widths (a stamp of the trail is about that long, see RECIPE.md)
FRAME = 2            # PICK: the frame's height in band widths: the band is one half of it (mutations.ts, TRAIL.band)
GAIN = 2.0           # PICK: the faint paint is lifted, alpha to 1 - (1 - alpha) ** GAIN, AFTER the band is measured on the
                     # light as painted: under the ground's cap the band's soft sides were not told from the floor
                     # (assets-src/fx-trail/told.py; RECIPE.md, "The weak half"). 1 leaves the alpha as painted.


def glow_to_alpha(rgb, close=0):
    m = rgb.max(axis=2).astype(np.float32)
    a = np.clip((m - BLACK_FLOOR) / (255.0 - BLACK_FLOOR), 0.0, 1.0)
    if close > 1:
        im = Image.fromarray(np.round(a * 255).astype(np.uint8), 'L')
        shut = im.filter(ImageFilter.MaxFilter(close)).filter(ImageFilter.MinFilter(close))
        a = np.maximum(a, np.asarray(shut).astype(np.float32) / 255.0)
    out = np.zeros(rgb.shape[:2] + (4,), np.float32)
    safe = np.maximum(a, 1e-6)[:, :, None]
    scaled = np.clip(rgb.astype(np.float32) - BLACK_FLOOR, 0, None) / (255.0 - BLACK_FLOOR) * 255.0
    out[:, :, :3] = np.clip(scaled / safe, 0, 255)
    out[:, :, 3] = a * 255.0
    out[a <= 0] = 0
    return np.round(out).astype(np.uint8)


def main():
    path = os.path.join(HERE, SHEET)
    sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    rgb = np.array(Image.open(path).convert('RGB'))
    px = glow_to_alpha(rgb, CLOSE)
    h, w = px.shape[:2]
    rows = px[:, :, 3].astype(np.float32).mean(axis=1) / 255.0
    middle = int(np.argmax(rgb.min(axis=2).astype(np.float32).mean(axis=1)))
    inside = np.nonzero(rows >= LEVEL * rows.max())[0]
    top, bottom = int(inside.min()), int(inside.max()) + 1
    half = max(middle - top, bottom - middle)
    band = 2 * half
    length = int(round(LENGTH * band))
    x0 = (w - length) // 2
    y0 = middle - (FRAME * band) // 2
    if y0 < 0 or y0 + FRAME * band > h or x0 < 0:
        raise SystemExit('the frame falls off the sheet')
    piece = px[y0:y0 + FRAME * band, x0:x0 + length].copy()
    as_painted = piece[:, :, 3].astype(np.float32) / 255.0
    piece[:, :, 3] = np.round((1.0 - (1.0 - as_painted) ** GAIN) * 255.0).astype(np.uint8)
    # of the band's painted pixels, the share under half alpha: as painted, and as the frame is written
    in_band = np.zeros(piece.shape[:2], dtype=bool)
    in_band[(FRAME * band) // 2 - half:(FRAME * band) // 2 + half] = True
    faint_of = lambda a: round(float(((a > 0) & (a < 0.5) & in_band).sum() / max(1, ((a > 0) & in_band).sum())), 4)
    band_faint = [faint_of(as_painted), faint_of(piece[:, :, 3].astype(np.float32) / 255.0)]
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    Image.fromarray(piece, 'RGBA').save(os.path.join(HERE, 'pieces', 'trail.png'))
    painted = np.nonzero(piece[:, :, 3].max(axis=1) > 0)[0]
    frame_h = FRAME * band
    painted_rows = [int(painted.min()), int(painted.max()) + 1]
    painted_half = max(frame_h / 2 - painted_rows[0], painted_rows[1] - frame_h / 2)
    index = {'sheet': SHEET, 'sha256': sha, 'sheetSize': [w, h], 'middleRow': middle, 'bandRows': [top, bottom], 'bandPx': band,
             'frame': [length, FRAME * band], 'frameAt': [x0, y0], 'bandOfFrame': 1 / FRAME, 'lengthInBands': LENGTH,
             'gain': GAIN, 'bandFaintAsPainted': band_faint[0], 'bandFaint': band_faint[1], 'paintedRows': painted_rows, 'paintedOfFrame': round(2 * painted_half / frame_h, 4),
             'rowsPaintedShare': [round(float(rows[middle - half:middle + half].mean()), 3), round(float(rows[y0:middle - half].mean()), 3), round(float(rows[middle + half:y0 + FRAME * band].mean()), 3)]}
    json.dump(index, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'pieces', 'index.json'), 'a').write('\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
