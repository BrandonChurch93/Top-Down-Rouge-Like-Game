#!/usr/bin/env python3
"""The Unbroken Charge's ready crescent with THE DARK EDGE THE GAME'S BODIES HAVE, measured on the palest floor
of a stored ride in each window (the lead's order of Dec 5, 2026, 2:05 AM MT: "the ready crescent all but lost
on a pale floor (give it the dark edge the game's bodies have, Brandon's pick of Dec 4, and measure it on the
palest floor in the four windows)").

Run from the repository's root, a window at a time (the stills first; --charge lays the sheet's painter's
stand-ins, nothing of it in the game):
    node src/world/effects/dev/still.mjs --charge <T> --cases shield-ready --windows wide --replay <ride> --out out/work/edge_wide
    python3 assets-src/fx-unbroken/edge_proof.py --main <main's short sha> wide:<T> ipad:<T> phoneSideways:<T> phoneUpright:<T>

THE GAUGE is the plan's own for a body's edge (game-plan/BALANCE-feel.md l.216): "the 10th-percentile contour
contrast must be at least `3.0:1` in linear sRGB luminance. From each original contour pixel, find the best
actual rendered ink within 2 px and compare that ink to its nearest visible, unpainted floor pixel". Here:
the contour is the rim of the crescent's paint WITHOUT the edge (the pixels the still without the edge
changed over the bare still, that touch one it did not); the ink is the pixel of the still measured within
2 px of the contour pixel that stands farthest from the floor; the floor is the nearest pixel of that still
that is the bare still's own. The same search on the still without the edge is the value before.

THE SCRIPT PROVES, on the drawn stills alone, before it writes the sheet: the three stills of a window are
not equal pixel for pixel two by two; the edge paints darker than the floor it lies on (some pixels) and
nothing far from the crescent (no pixel farther from the crescent's paint than the edge's reach and a soft
edge's room). The gauge's numbers are SAID, pass or fail: a number under 3.0 is a fact of the sheet.
One PNG into proof/ and the numbers into proof/edge-measured.json. Nothing is repainted.
"""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SEEN = 6             # of 765: a pixel whose three channels changed by more than this in sum counts as painted
NEAR = 2             # px: the plan's "best actual rendered ink within 2 px"
ROOM = 3.0           # px: a soft edge's room past the edge's reach
GAUGE = 3.0          # the plan's pass number (BALANCE-feel.md l.216), the gauge of this sheet and not a number of the game
ZOOM, PAD, BG, INK, DIM = 4, 20, (24, 24, 28), (236, 236, 230), (170, 170, 164)
NAMES = {'wide': 'WIDE 1920x1080', 'ipad': 'IPAD 2048x1536', 'phoneSideways': 'SIDEWAYS PHONE 2556x1179', 'phoneUpright': 'UPRIGHT PHONE 1179x2556'}
LINE = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
SETTINGS = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))


def setting(name):
    s = SETTINGS[name] if name in SETTINGS else SETTINGS['settings'][name]
    return s['value']


def painter():
    """The painter's own shares, read from its file (src/world/effects/dev/unbroken.ts, CHARGE): not typed here."""
    src = open(os.path.join(ROOT, 'src', 'world', 'effects', 'dev', 'unbroken.ts')).read()
    body = src[src.index('export const CHARGE = {'):]
    body = body[:body.index('} as const')]
    code = '\n'.join(line for line in body.split('\n') if not line.strip().startswith(('/', '*')))
    return {name: float(eval(value, {'__builtins__': {}}, {})) for name, value in re.findall(r'(\w+):\s*([0-9][0-9. /]*),', code)}


CHARGE = painter()


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def linear(rgb):
    """Relative luminance in linear sRGB (the plan's "linear sRGB luminance"), 0 to 1."""
    c = rgb.astype(np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin[..., 0] * 0.2126 + lin[..., 1] * 0.7152 + lin[..., 2] * 0.0722


def ratio(a, b):
    hi, lo = np.maximum(a, b), np.minimum(a, b)
    return (hi + 0.05) / (lo + 0.05)


def gauge(still, bare, contour):
    """The plan's contour contrast of `still` at each pixel of `contour` (a list of y, x)."""
    lum = linear(still)
    own = np.abs(still.astype(int) - bare.astype(int)).sum(axis=2) > SEEN      # the still's own paint
    _, (iy, ix) = ndimage.distance_transform_edt(own, return_indices=True)     # the nearest pixel that is the bare still's own
    out = []
    h, w = lum.shape
    for y, x in contour:
        floor = lum[iy[y, x], ix[y, x]]
        y0, y1, x0, x1 = max(0, y - NEAR), min(h, y + NEAR + 1), max(0, x - NEAR), min(w, x + NEAR + 1)
        part, mine = lum[y0:y1, x0:x1], own[y0:y1, x0:x1]
        if not mine.any():
            out.append(1.0)
            continue
        out.append(float(ratio(part[mine], floor).max()))
    return np.array(out)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1] if '--main' in sys.argv else 'UNKNOWN'
    # --tag <t>: the stills of out/work/edge<t>_<window> (--tag 5: land 5's floor, the palest of the plan's eight medians, GAME-PLAN-settings.md l.218; a stand-in floor by code until that land is painted)
    tag = sys.argv[sys.argv.index('--tag') + 1] if '--tag' in sys.argv else ''
    where = 'on the palest floor a stored ride reaches in each window' if not tag else f'on land {tag}\'s floor (the palest land of the plan; the scene\'s stand-in floor by code, that land is not painted), the page\'s own rider'
    out, rows = {}, []
    for arg in args:
        window, tick = arg.split(':')[0], int(arg.split(':')[1])
        folder = os.path.join(ROOT, 'out', 'work', f'edge{tag}_{window}')
        facts = json.load(open(os.path.join(folder, 'FACTS.json')))
        # the charge's stills are told in the folder's own charge-<window>.json (FACTS.json holds the ride's word alone)
        ofs = [s for s in json.load(open(os.path.join(folder, f'charge-{window}.json'))) if s['window'] == window and s['tick'] == tick]
        px = ofs[0]['pxPerL']
        pic = lambda what: np.asarray(Image.open(os.path.join(folder, f'charge-{window}-t{tick}-{what}.png')).convert('RGB'))
        bare, plain, edged = pic('bare'), pic('shield-ready-noedge'), pic('shield-ready')
        crescent = np.abs(plain.astype(int) - bare.astype(int)).sum(axis=2) > SEEN
        with_edge = np.abs(edged.astype(int) - bare.astype(int)).sum(axis=2) > SEEN
        new = np.abs(edged.astype(int) - plain.astype(int)).sum(axis=2) > 0
        # THE PROOFS
        assert crescent.sum() > 0, (window, 'the crescent paints nothing')
        assert new.sum() > 0, (window, 'the still with the edge is the still without it, pixel for pixel')
        assert (np.abs(edged.astype(int) - bare.astype(int)).sum(axis=2) > 0).sum() > 0 and (np.abs(plain.astype(int) - bare.astype(int)).sum(axis=2) > 0).sum() > 0
        darker = (linear(edged) < linear(bare) - 1e-4) & with_edge
        assert darker.sum() > 0, (window, 'the edge paints nothing darker than the floor it lies on')
        # how far the edge reaches is measured from the crescent's paint where it changes the floor AT ALL: on a pale floor the pale crescent changes it by less than the eye's mask asks (the fault this edge cures), and the edge beside such paint read as 5 and 6 px from the crescent (Dec 5)
        away = ndimage.distance_transform_edt(~(np.abs(plain.astype(int) - bare.astype(int)).sum(axis=2) > 0))
        reach_px = float(away[with_edge].max())
        want_px = setting('edge_dark_L') * CHARGE['edgeOut'] * px
        assert reach_px <= want_px + ROOM, (window, 'the edge is painted far from the crescent', reach_px, want_px)
        ys, xs = np.nonzero(crescent)
        box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        contour = np.argwhere(crescent & ~ndimage.binary_erosion(crescent))
        g0, g1 = gauge(plain, bare, contour), gauge(edged, bare, contour)
        # the floor the crescent lies on: the bare still under the crescent's paint and a ring about it
        ring = ndimage.binary_dilation(crescent, iterations=6)
        floor_lum = float(np.median(linear(bare)[ring]))
        floor_255 = float(np.median(bare[ring].mean(axis=1)))
        m = {
            'tick': tick, 'pxPerL': px, 'box': box, 'crescentPx': int(crescent.sum()), 'edgeNewPx': int(new.sum()), 'darkerThanTheFloorPx': int(darker.sum()),
            'edgeReachPx': round(reach_px, 2), 'edgeWantedPx': round(want_px, 2), 'floorLinear': round(floor_lum, 4), 'floorMeanOf255': round(floor_255, 1), 'contourPx': int(len(contour)),
            'without': {'p10': round(float(np.percentile(g0, 10)), 2), 'median': round(float(np.median(g0)), 2), 'shareAtOrOver': round(float((g0 >= GAUGE).mean()), 3)},
            'with': {'p10': round(float(np.percentile(g1, 10)), 2), 'median': round(float(np.median(g1)), 2), 'shareAtOrOver': round(float((g1 >= GAUGE).mean()), 3)},
            'replay': facts.get('replay'), 'main': main_sha,
        }
        m['passes'] = m['with']['p10'] >= GAUGE
        out[window] = m
        rows.append((window, m, bare, plain, edged))
        print(window, json.dumps(m))
    # THE SHEET: a row a window: bare, without the edge, with it, each at 100 percent and enlarged
    CW, CH = 150, 110
    f, small = font(20), font(16)
    head = 170
    cellW = CW * ZOOM + CW + PAD
    sheet = Image.new('RGB', (PAD + 3 * (cellW + PAD), head + len(rows) * (CH * ZOOM + 96 + PAD) + 20), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), f'O961, the Unbroken Charge\'s READY crescent with the dark edge the game\'s bodies have. Seed 20261202, main {main_sha}. A sheet, nothing of it in the game.', font=f, fill=INK)
    d.text((PAD, PAD + 30), f'The floor: {where}.', font=small, fill=INK)
    d.text((PAD, PAD + 52), f'The edge: the crescent\'s own piece laid {CHARGE["edgeCopies"]:g} times under it in the bodies\' edge colour (edge_dark_rgb), pushed out {CHARGE["edgeOut"]:g} of the bodies\' whole dark edge (edge_dark_L), at {CHARGE["edgeAlpha"]:g} of the crescent\'s paint; the crescent over it painted {CHARGE["edgeFill"]:g} of the way from its rest to full. No new frame.', font=small, fill=INK)
    d.text((PAD, PAD + 74), f'MEASURED on these stills by the script, the plan\'s gauge for a body\'s edge (BALANCE-feel.md l.216): the 10th percentile, over the crescent\'s contour, of the contrast of the best ink within {NEAR} px against the nearest bare floor; the plan\'s pass number {GAUGE:g}:1.', font=small, fill=INK)
    d.text((PAD, PAD + 96), LINE, font=small, fill=DIM)
    for i, label in enumerate(('the bare floor', 'the crescent as the sheet of Dec 5 showed it', 'the crescent with the dark edge')):
        d.text((PAD + i * (cellW + PAD), head - 30), label, font=small, fill=INK)
    for j, (window, m, bare, plain, edged) in enumerate(rows):
        y = head + j * (CH * ZOOM + 96 + PAD)
        cx, cy = (m['box'][0] + m['box'][2]) // 2, (m['box'][1] + m['box'][3]) // 2
        x0, y0 = max(0, min(bare.shape[1] - CW, cx - CW // 2)), max(0, min(bare.shape[0] - CH, cy - CH // 2))
        for i, (arr, key) in enumerate(((bare, None), (plain, 'without'), (edged, 'with'))):
            x = PAD + i * (cellW + PAD)
            im = Image.fromarray(arr[y0:y0 + CH, x0:x0 + CW])
            sheet.paste(im.resize((CW * ZOOM, CH * ZOOM), Image.NEAREST), (x, y))
            sheet.paste(im, (x + CW * ZOOM + PAD // 2, y))
            if key is None:
                said = [f'{NAMES.get(window, window)}, tick {m["tick"]}, {m["pxPerL"]:.1f} px a L', f'the floor about the crescent: {m["floorMeanOf255"]:g} of 255 (linear {m["floorLinear"]:g})', 'at 400 and at 100 percent']
            else:
                g = m[key]
                said = [f'contour contrast: 10th percentile {g["p10"]:.2f}:1, median {g["median"]:.2f}:1', f'{g["shareAtOrOver"] * 100:.0f} percent of the contour at or over {GAUGE:g}:1' + ('' if key == 'without' else f'   {"PASSES" if m["passes"] else "FAILS"} the plan\'s gauge'),
                        f'crescent {m["crescentPx"]} px' if key == 'without' else f'the edge changed {m["edgeNewPx"]} px, {m["darkerThanTheFloorPx"]} darker than the floor; reach {m["edgeReachPx"]:g} px of {m["edgeWantedPx"]:g} wanted']
            for k, line in enumerate(said):
                d.text((x, y + CH * ZOOM + 6 + k * 22), line, font=small, fill=INK)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    what = f'O961 Unbroken Charge ready crescent with the bodies dark edge on ' + ('the palest floor of a ride of land 1' if not tag else f'land {tag}s floor the palest of the plan') + f' in {len(rows)} windows - main {main_sha}'
    path = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.png')
    sheet.save(path, optimize=True)
    size = os.path.getsize(path)
    assert size <= 3_000_000, size
    json.dump(out, open(os.path.join(HERE, 'proof', f'edge{tag}-measured.json'), 'w'), indent=1)
    print(os.path.relpath(path, ROOT), size)


if __name__ == '__main__':
    main()
