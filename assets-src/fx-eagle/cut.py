#!/usr/bin/env python3
"""Cuts the Storm Eagles' bird out of the picture the tool returned (original/t1_eagle_dive.png, bytes
untouched; one take, RECIPE.md) into one piece, pieces/dive.png, and MAKES, of the bird's own outline and of
the falcon's (assets-src/fx-falcon/pieces/dive.png, as it stands: that part is not touched), a pale edge of
storm light each: pieces/rim.png and pieces/falcon-rim.png. Writes pieces/index.json and part.json.

Run from the repository's root or from this folder: python3 assets-src/fx-eagle/cut.py

What it does, and nothing else:
  1. the tool's picture is trimmed to its paint (alpha over SEEN). MEASURED on it, as assets-src/fx-falcon/cut.py
     measures the falcon: the middle of its solid paint (the point laid on the rules' place of the dive), the
     farthest solid paint from it, the beak (the solid paint farthest to the picture's right: the bird stoops to
     the lower right) and `ownRad`, the turn of the line from the middle to the beak. Where the picture's paint
     touches the tool's upper edge (faint glow of a wing tip's lightning, no solid paint), the alpha of its upper
     TOP rows is thinned evenly, from nothing on the first row to whole on the last of them, so that no straight
     cut shows; no colour is changed;
  2. the part's size: the eagle is a larger bird than the falcon (game-plan/GAME-PLAN-catalogue.md l.191, the
     Storm Eagles): its farthest solid paint stands WIDER of the circle that hits (`w_falcons_strike_radius_L`),
     where the falcon's stands inside it;
  3. THE EDGE (the lead's lean of Dec 9, 2026, 6:30 AM MT: "on the computer the bird keeps through its flight
     the pale blue edge it wears at the strike on the phone leaf, so that it is told from a hound"): a band of
     one colour about the bird's solid outline: whole for EDGE of the part's radius outside the outline, then
     falling evenly to nothing over SOFT of it; UNDER of it inside the outline, so that no gap shows between the
     bird and its edge, and nothing within. The colour is MEASURED, not typed: the middle colour of the
     brightest paint (alpha of BRIGHT or over) of the storm's own crackle: the Thunder Bell's strike
     (assets-src/fx-bell/pieces/strike.png) for the falcon, the Eagles' own (assets-src/fx-eaglebolt/pieces/
     strike.png) for the eagle. The falcon's edge is made at THIS part's pixels a radius (its outline scaled by
     the two parts' sizes), so that the two edges ride in one part.
No colour of the bird is repainted and the bird is not scaled.
"""
import hashlib
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PART = 'fx-eagle'
SETTING = 'w_falcons_strike_radius_L'
TAKE = 'original/t1_eagle_dive.png'
FALCON = ROOT / 'assets-src/fx-falcon'
SEEN = 8       # the items' own rule (assets-src/items/RECIPE.md): the paint is every pixel whose alpha is over 8
SOLID = 128    # an alpha that counts as the bird itself when it is measured
RIM = 0.04     # the falcon's own: the farthest solid paint stands this share of the radius inside it
WIDER = 1.3    # PICK: the eagle's farthest solid paint stands this many times the circle that hits (the falcon's: once)
BEAK = 0.02    # the falcon's own: the beak is the solid paint in this share of the picture's width at its right edge
TOP = 16       # PICK: rows over which paint cut by the tool's upper edge thins to nothing
EDGE = 0.07    # PICK: the edge is whole for this share of the part's radius outside the bird's outline
SOFT = 0.12    # PICK: and falls to nothing over this share more
UNDER = 0.03   # PICK: and lies this share under the outline
BRIGHT = 250   # PICK: the crackle's paint that counts as its brightest
PEAK = 0.85    # REV 3, the trial: the soft light's most, on the outline itself


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def crackle_colour(path):
    px = np.array(Image.open(path).convert('RGBA')).astype(int)
    m = px[:, :, 3] >= BRIGHT
    if m.sum() == 0:
        raise SystemExit(f'cut.py: no bright paint in {path}')
    return [int(np.median(px[:, :, c][m])) for c in range(3)], int(m.sum())


def edge_of(alpha, radius_px, colour):
    """The band about the solid outline of `alpha` (0 to 255), on a canvas grown by the band's reach on every
    side. Returns (pixels, pad)."""
    pad = int(math.ceil((EDGE + SOFT) * radius_px)) + 2
    a = np.pad(alpha, pad)
    solid = a >= SOLID
    out_d = ndimage.distance_transform_edt(~solid)
    in_d = ndimage.distance_transform_edt(solid)
    band = np.clip(1 - (out_d - EDGE * radius_px) / (SOFT * radius_px), 0, 1)
    band[solid] = np.clip(1 - in_d[solid] / (UNDER * radius_px), 0, 1)
    px = np.zeros(a.shape + (4,), np.uint8)
    px[:, :, 0], px[:, :, 1], px[:, :, 2] = colour
    px[:, :, 3] = np.round(band * 255).astype(np.uint8)
    px[px[:, :, 3] == 0] = 0
    return px, pad


def soft_of(alpha, radius_px, colour):
    """REV 3, A TRIAL FOR THE LEAD'S PICK (his ruling of Dec 9, 2026, 7:56 AM MT, (4): "it is to read as a light on
    the bird and not as a line round it: no solid band, the fall-off begun at the outline, the dark outline of
    the picture left to carry the form"): the edge as a SOFT LIGHT. No band is whole anywhere: the light is at
    its most (PEAK) ON the outline and falls from there to nothing over the same reach the band had (EDGE + SOFT
    of the part's radius), by the square of what is left of the way. On the same canvas as the band, so the
    frame's anchor is the band's. Returns (pixels, pad)."""
    pad = int(math.ceil((EDGE + SOFT) * radius_px)) + 2
    a = np.pad(alpha, pad)
    solid = a >= SOLID
    out_d = ndimage.distance_transform_edt(~solid)
    in_d = ndimage.distance_transform_edt(solid)
    light = PEAK * np.clip(1 - out_d / ((EDGE + SOFT) * radius_px), 0, 1) ** 2
    light[solid] = PEAK * np.clip(1 - in_d[solid] / (UNDER * radius_px), 0, 1)
    px = np.zeros(a.shape + (4,), np.uint8)
    px[:, :, 0], px[:, :, 1], px[:, :, 2] = colour
    px[:, :, 3] = np.round(light * 255).astype(np.uint8)
    px[px[:, :, 3] == 0] = 0
    return px, pad


def main():
    take = HERE / TAKE
    px = np.array(Image.open(take).convert('RGBA'))
    paint = px[:, :, 3] > SEEN
    ys, xs = np.nonzero(paint)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    h, w = px.shape[:2]
    touches = {'top': int(paint[0].sum()), 'bottom': int(paint[-1].sum()), 'left': int(paint[:, 0].sum()), 'right': int(paint[:, -1].sum())}
    solid_at_edge = int((px[0, :, 3] >= SOLID).sum() + (px[-1, :, 3] >= SOLID).sum() + (px[:, 0, 3] >= SOLID).sum() + (px[:, -1, 3] >= SOLID).sum())
    if solid_at_edge or touches['bottom'] or touches['left'] or touches['right']:
        raise SystemExit(f'cut.py: the bird is cut by the picture\'s edge ({touches}, solid {solid_at_edge})')
    out = px[y0:y1, x0:x1].copy()
    if touches['top']:
        ramp = np.clip(np.arange(out.shape[0]) / float(TOP), 0.0, 1.0)[:, None]
        out[:, :, 3] = np.round(out[:, :, 3] * ramp).astype(np.uint8)
    solid = out[:, :, 3] >= SOLID
    sy, sx = np.nonzero(solid)
    mx, my = float(sx.mean() + 0.5), float(sy.mean() + 0.5)
    far = float(np.hypot(sx + 0.5 - mx, sy + 0.5 - my).max())
    at_beak = sx >= out.shape[1] * (1 - BEAK)
    bx, by = float(sx[at_beak].mean() + 0.5), float(sy[at_beak].mean() + 0.5)
    own = math.atan2(by - my, bx - mx)
    if not (0 < own < math.pi / 2):
        raise SystemExit(f'cut.py: the bird does not stoop to the lower right ({own:.3f} rad)')
    part_px = round(far / ((1 - RIM) * WIDER), 2)
    (HERE / 'pieces').mkdir(exist_ok=True)
    Image.fromarray(out, 'RGBA').save(HERE / 'pieces/dive.png', optimize=True)

    # the eagle's edge, in the Eagles' own crackle's colour
    own_crackle = ROOT / 'assets-src/fx-eaglebolt/pieces/strike.png'
    violet, violet_n = crackle_colour(own_crackle)
    rim, pad = edge_of(out[:, :, 3], part_px, violet)
    Image.fromarray(rim, 'RGBA').save(HERE / 'pieces/rim.png', optimize=True)

    # the falcon's edge, in the Thunder Bell's crackle's colour, at this part's pixels a radius
    fpart = json.loads((FALCON / 'part.json').read_text())
    fframe = fpart['frames'][0]
    # the falcon's untouched original stands in this part's original/ too (the packer wants a frame's `from` inside its part): the same bytes
    if sha(HERE / fframe['from']) != sha(FALCON / fframe['from']):
        raise SystemExit('cut.py: original/ does not hold the falcon\'s own original')
    falcon = Image.open(FALCON / fframe['file']).convert('RGBA')
    k = part_px / fpart['size']['px']
    fw, fh = max(1, round(falcon.size[0] * k)), max(1, round(falcon.size[1] * k))
    falpha = np.array(falcon.getchannel('A').resize((fw, fh), Image.LANCZOS))
    blue, blue_n = crackle_colour(ROOT / 'assets-src/fx-bell/pieces/strike.png')
    frim, fpad = edge_of(falpha, part_px, blue)
    Image.fromarray(frim, 'RGBA').save(HERE / 'pieces/falcon-rim.png', optimize=True)
    fax, fay = fframe['anchor'][0] * fw / falcon.size[0] + fpad, fframe['anchor'][1] * fh / falcon.size[1] + fpad

    if '--trial' in sys.argv:
        # the two edges as the soft light, in out/work/falcon/edge/ (kept by no commit) and not among the pieces: for a
        # scratch pack of a sheet (assets-src/fx-falcon/sheet_pack.mjs --edge soft); pieces/index.json and part.json are not written
        trial = ROOT / 'out/work/falcon/edge'
        trial.mkdir(parents=True, exist_ok=True)
        srim, spad = soft_of(out[:, :, 3], part_px, violet)
        sfrim, sfpad = soft_of(falpha, part_px, blue)
        if spad != pad or sfpad != fpad or srim.shape != rim.shape or sfrim.shape != frim.shape:
            raise SystemExit('cut.py: the soft light does not stand on the band\'s canvas')
        Image.fromarray(srim, 'RGBA').save(trial / 'rim.png', optimize=True)
        Image.fromarray(sfrim, 'RGBA').save(trial / 'falcon-rim.png', optimize=True)
        print(json.dumps({'trial': 'the edge as a soft light', 'peak': PEAK, 'reach': EDGE + SOFT, 'rim': sha(trial / 'rim.png'), 'falcon-rim': sha(trial / 'falcon-rim.png')}))
        return

    hexof = lambda c: '0x' + ''.join(f'{v:02x}' for v in c)
    index = {
        'made': f'{PART}/cut.py; one take (RECIPE.md)',
        'take': TAKE, 'sha256': sha(take), 'takePx': [w, h],
        'paintBox': [x0, y0, x1, y1], 'paintOnTheToolsEdgePx': touches, 'solidPaintOnTheToolsEdgePx': solid_at_edge,
        'topRowsThinned': TOP if touches['top'] else 0,
        'file': 'pieces/dive.png', 'fileSha256': sha(HERE / 'pieces/dive.png'),
        'frame': [int(out.shape[1]), int(out.shape[0])], 'solidAreaPx': int(solid.sum()),
        'middlePx': [round(mx, 1), round(my, 1)],
        'farthestSolidPaintPx': round(far, 2), 'rim': RIM, 'wider': WIDER, 'partRadiusPx': part_px,
        'beakPx': [round(bx, 1), round(by, 1)],
        'ownRad': round(own, 6),
        'ownSays': 'the turn of the line from the middle of the paint to the beak in the picture, radians clockwise on the screen from the picture\'s right',
        'edge': {
            'whole': EDGE, 'soft': SOFT, 'under': UNDER, 'bright': BRIGHT,
            'rim': {'file': 'pieces/rim.png', 'fileSha256': sha(HERE / 'pieces/rim.png'), 'frame': [int(rim.shape[1]), int(rim.shape[0])], 'pad': pad,
                    'anchorPx': [round(mx + pad, 1), round(my + pad, 1)], 'colour': hexof(violet), 'colourOf': 'assets-src/fx-eaglebolt/pieces/strike.png', 'colourOfPx': violet_n},
            'falcon-rim': {'file': 'pieces/falcon-rim.png', 'fileSha256': sha(HERE / 'pieces/falcon-rim.png'), 'frame': [int(frim.shape[1]), int(frim.shape[0])], 'pad': fpad,
                           'anchorPx': [round(fax, 1), round(fay, 1)], 'colour': hexof(blue), 'colourOf': 'assets-src/fx-bell/pieces/strike.png', 'colourOfPx': blue_n,
                           'outlineOf': 'assets-src/fx-falcon/' + fframe['file'], 'outlineSha256': sha(FALCON / fframe['file']),
                           'falconPartPx': fpart['size']['px'], 'scaled': round(k, 6)},
        },
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(index, indent=1) + '\n')
    part = {
        'part': PART, 'pack': 'common',
        'size': {'px': part_px, 'setting': SETTING, 'closer': 'field_zoom_start'},
        'anchor': 'centre', 'alpha': 'asis',
        'frames': [
            {'name': 'dive', 'anchor': [round(mx, 1), round(my, 1)], 'file': 'pieces/dive.png', 'from': TAKE},
            {'name': 'rim', 'anchor': index['edge']['rim']['anchorPx'], 'file': 'pieces/rim.png', 'from': TAKE},
            {'name': 'falcon-rim', 'anchor': index['edge']['falcon-rim']['anchorPx'], 'file': 'pieces/falcon-rim.png', 'from': fframe['from']},
        ],
    }
    (HERE / 'part.json').write_text(json.dumps(part, indent=2) + '\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
