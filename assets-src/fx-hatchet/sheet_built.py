#!/usr/bin/env python3
"""THE CINDER HATCHETS AND THE RIME GLAIVE, BUILT: two sheets of the GAME'S painters (src/world/effects/hatchets.ts and
glaive.ts) on the dev page's ride, on the computer and the upright phone at the closer view (the lead's ruling of Dec 6,
2026, 4:30 AM MT: the hatchets "THE OTHER ... and the fan born at the saddle", the glaive "B, the short haft ... The trace
twice as wide over a 1 px dark edge ... The chips on the way back stay as drawn"). NO TAKE.

  DK_MAIN=<the main the branch that made the stills holds> python3 -u assets-src/fx-hatchet/sheet_built.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/hg_look (to be looked at before the faults are written)

The stills: src/world/effects/dev/still.mjs --keys (one ride a window, one key a tick, 40 ticks apart so that no kept
shape of a key before stands in a still), and the same ride with nothing laid (--bare). THE STAND-INS ARE THE PAGE'S:
no ride of the page's rider reaches either weapon's card, so the page lays the rules' own shape (a hatchet's capsule,
the glaive's circle) with the data's numbers, and for the glaive's way writes `size2` 1 and `angle` into the item as the
scene will from T52 (the contract's line (B)); the key `glaiveNt14L` tells no way, as the scene of this main.

The script PROVES each still differs from its bare twin and MEASURES ON THE DRAWN STILL, against the bare one: each
shadow's width, its middle and its foot against the place the shape was laid at (the offset, 0 wanted); the farthest
paint of each body from its wanted middle (ahead of it, outside its shadow) against the hit radius; the first stroke
of the glaive's trace across; that no stroke is seen where no way is told. It reads every size of the game by name and
SAYS how many times its file each frame is drawn (the bound: never larger than its file).
"""
import importlib.util
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402  the sheet's frame, the cap, the line every sheet carries

ROOT = S.ROOT
WINDOWS = [('wide', 'computer', 'hg_w'), ('phoneUpright', 'upright phone', 'hg_p')]
PACK = S.WORK / 'hg_pack_common.json'   # the common pack's list as the still's tool packed it from this tree's assets-src
SEEN = 9          # a pixel is the paint's where a channel of it is this far from the bare still's (of 255)
ALLOW_PX = 1.5    # a measured size or place may stand this far from the wanted (a soft edge, a pixel's rounding)
LAND = 'level 3 of land 5 (the dev page\'s own rider; neither weapon is carried in this ride)'
SHEETS = {
    'hatchet': {
        'folder': 'fx-hatchet', 'frame': 'fx-hatchet/flight', 'radius': 'w_hatchets_radius_L',
        'name': 'Cinder Hatchets BUILT the short haft and the fan born at the saddle, by the game\'s painter',
        'keys': [('hatchets1t12R', 'the fan of the first rank 12 ticks after the throw, flying right'),
                 ('hatchets1t12L', 'the same flying left: the picture mirrored top to bottom, the edge still leading over the top'),
                 ('hatchets1t3L', '3 ticks after the throw: born at the saddle, on the way to their lanes (places not measured: eased)')],
        'measured': ['hatchets1t12R', 'hatchets1t12L'], 'zoom': 'hatchets1t12R',
    },
    'glaive': {
        'folder': 'fx-glaive', 'frame': 'fx-glaive/flight', 'radius': 'w_glaive_radius_L',
        'name': 'Rime Glaive BUILT the short haft, the trace twice as wide over a dark edge, the chips on the way back, by the game\'s painter',
        'keys': [('glaiveOt14L', 'on the way out, 14 ticks after the throw, the way told as the scene will tell it from T52: the trace'),
                 ('glaiveBt44L', 'on the way back, 44 ticks after the throw, the way told: the chips'),
                 ('glaiveOt4L', '4 ticks after the throw: leaving the saddle (place not measured: eased)'),
                 ('glaiveNt14L', 'AS THE SCENE OF THIS MAIN HANDS IT, no way told: the glaive and its shadow alone')],
        'measured': ['glaiveOt14L', 'glaiveBt44L', 'glaiveNt14L'], 'zoom': 'glaiveOt14L',
    },
}


def stills(folder, window, bare=False):
    j = json.loads((S.WORK / (folder + ('_bare' if bare else '')) / f'keys-{window}{"-bare" if bare else ""}.json').read_text())
    return {s['what']: (s, np.array(Image.open(ROOT / s['file']).convert('RGB'))) for s in j['stills']}, j


def ground_of(s, shape):
    """Where the page laid the shape, on the picture: a capsule's FIRST end (the still is shown on the tick itself, no share of the next)."""
    k = s['rider']['pxPerL']
    x, y = (shape['x0'], shape['y0']) if shape['kind'] == 'capsule' else (shape['x'], shape['y'])
    way = math.atan2(shape['y1'] - shape['y0'], shape['x1'] - shape['x0']) if shape['kind'] == 'capsule' else None
    return s['rider']['px'] + (x - s['rider']['x']) * k, s['rider']['py'] + (y - s['rider']['y']) * k, shape['r'] * k, way


def measure(pic, bare, s, shape, ahead, others):
    """One body on the DRAWN still. `ahead`: the way it flies (radians on the screen). `others`: the ground points of the
    other bodies laid in the still: what lies in the hit circle about a neighbour's middle or in a neighbour's shadow is
    the neighbour's and is not read; a foot a neighbour's body stands on is said so and not read."""
    k = s['rider']['pxPerL']
    gx, gy, r, _ = ground_of(s, shape)
    seen = np.abs(pic.astype(np.int16) - bare.astype(np.int16)).max(axis=2) >= SEEN
    lift = S.setting('shot_flight_height_L') * 0.5 * k      # hatchets.ts HATCHETS.low and glaive.ts GLAIVE.low (checked in main)
    cy = gy - lift
    sw, sh = r * S.setting('shot_shadow_w_share'), r * S.setting('shot_shadow_h_share')
    feather = S.setting('shot_shadow_feather_L') * k
    # the shadow's soft edge: three discs from the widest in (layShotShadow); the first whose sum stands SEEN on this ground
    strength, n = S.setting('shot_shadow_alpha'), 3
    each = 1 - (1 - strength) ** (1 / n)
    floor = bare[int(round(gy + sh / 2)), int(round(gx))].astype(float)
    hexc = S.setting('contact_shadow_rgb')
    ink = np.array([int(hexc[i:i + 2], 16) for i in (1, 3, 5)], dtype=float)
    grow = next((feather * (0.5 - i / (n - 1)) for i in range(n) if (1 - (1 - each) ** (i + 1)) * np.abs(floor - ink).max() >= SEEN), None)
    if grow is None:
        S.die(f'{s["file"]}: the shadow is not seen on this ground at all')
    side = int(math.ceil(sw + feather)) + 3
    c = int(round(gx))
    # the shadow's width and middle: on the rows from its middle down a little (the body's paint is narrower there)
    rows = range(int(round(gy)), int(round(gy)) + 4)
    spans = [np.nonzero(seen[y, c - side:c + side + 1])[0] for y in rows]
    spans = [(int(on.min()) + c - side, int(on.max()) + 1 + c - side) for on in spans if on.size]
    if not spans:
        S.die(f'{s["file"]}: no shadow is drawn at {gx:.1f}, {gy:.1f}')
    left, right = min(a for a, _ in spans), max(b for _, b in spans)
    col = seen[:, c - 3:c + 4].any(axis=1)
    foot = max(y for y in range(int(round(gy)), int(round(gy + sh + feather)) + 6) if col[y]) + 1
    covered = any(math.hypot(ox - gx, (oy - lift) - (gy + sh + grow)) < r + 2 for ox, oy in others)
    got = {'ground': [round(gx, 2), round(gy, 2)], 'hitRadiusPx': round(r, 2),
           'shadowWide': right - left, 'shadowWideWanted': round(2 * (sw + grow), 2),
           'shadowMiddleOffX': round((left + right) / 2 - gx, 2),
           'shadowFoot': None if covered else foot, 'shadowFootWanted': round(gy + sh + grow, 2), 'footUnderANeighbour': covered}
    # the body: the farthest seen paint from its wanted middle, ahead of the middle and outside the shadow's widest disc
    reach = int(math.ceil(r * 1.6))
    ys, xs = np.nonzero(seen[int(round(cy)) - reach:int(round(cy)) + reach, c - reach:c + reach])
    px, py = xs + c - reach + 0.5 - gx, ys + int(round(cy)) - reach + 0.5 - cy
    front = px * math.cos(ahead) + py * math.sin(ahead) > 0
    out = (px / (sw + feather / 2 + 1)) ** 2 + ((py - lift) / (sh + feather / 2 + 1)) ** 2 > 1
    keep = front & out
    for ox, oy in others:
        qx, qy = px + gx - ox, py + cy - oy
        keep &= (np.hypot(qx, qy + lift) > r + 3) & ((qx / (sw + feather / 2 + 3)) ** 2 + (qy / (sh + feather / 2 + 3)) ** 2 > 1)
    if not keep.any():
        S.die(f'{s["file"]}: no body is drawn at {gx:.1f}, {cy:.1f}')
    got['bodyFarthest'] = round(float(np.hypot(px[keep], py[keep]).max()), 2)
    return got


def strokes(pic, bare, s, shape, towards):
    """The glaive's trace on the DRAWN still: the runs of paint on the row through the glaive's wanted middle, between the
    hit circle and the knight (`towards`: -1 the knight lies to the left of the glaive, 1 to the right); of the first, how
    many rows it is across at its middle. `beyondPx`: the paint on the far side of the glaive from the knight, within 2.5 L of
    its hit circle and 0.6 L over and under its middle: where the chips of the way back lie."""
    gx, gy, r, _ = ground_of(s, shape)
    k = s['rider']['pxPerL']
    cy = int(round(gy - S.setting('shot_flight_height_L') * 0.5 * k))
    seen = np.abs(pic.astype(np.int16) - bare.astype(np.int16)).max(axis=2) >= SEEN
    x0, x1 = sorted((int(round(gx + towards * (r + 3))), int(round(s['rider']['px'] - towards * 0.9 * k))))
    row = seen[cy - 2:cy + 3, x0:x1].any(axis=0)
    runs, start = [], None
    for i, on in enumerate(list(row) + [False]):
        if on and start is None:
            start = i
        if not on and start is not None:
            runs.append((start + x0, i + x0))
            start = None
    if towards < 0:
        runs.reverse()
    across = None
    if runs:
        m = (runs[0][0] + runs[0][1]) // 2
        colm = seen[cy - 30:cy + 30, m]
        on = np.nonzero(colm)[0]
        across = int(on.max() - on.min() + 1)
    half = int(0.6 * k)
    f0, f1 = sorted((int(round(gx - towards * (r + 3))), int(round(gx - towards * (r + 2.5 * k)))))
    return {'runs': len(runs), 'seenPx': int(seen[cy - 12:cy + 13, x0:x1].sum()), 'firstAcross': across,
            'beyondPx': int(seen[cy - half:cy + half, max(f0, 0):f1].sum()),
            'firstLong': (runs[0][1] - runs[0][0]) if runs else None}


def at(pic, x, y, half_w, half_h, times=1):
    x, y = int(round(x)), int(round(y))
    c = pic[max(y - half_h, 0):y + half_h, max(x - half_w, 0):x + half_w]
    return np.array(Image.fromarray(c).resize((c.shape[1] * times, c.shape[0] * times), Image.NEAREST)) if times != 1 else c


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    which = sys.argv[1:] or list(SHEETS)
    pack = json.loads(PACK.read_text())
    for src, word in (('hatchets.ts', 'low: 0.5'), ('glaive.ts', 'low: 0.5'), ('hatchets.ts', 'shadowDiscs: 3'), ('glaive.ts', 'shadowDiscs: 3'), ('glaive.ts', 'traceL: 0.06'), ('glaive.ts', 'edgePx: 1')):
        if word not in (ROOT / 'src/world/effects' / src).read_text():
            S.die(f'{src} no longer says `{word}`: this script reckons with it')
    zooms = S.setting('field_zoom_start_choices')
    for name in which:
        sh = SHEETS[name]
        S.OUT = Path(os.environ.get('DK_OUT', str(HERE.parent / sh['folder'] / 'proof')))
        frame = pack['frames'][sh['frame']]
        radius = S.setting(sh['radius'])
        radius = radius[0] if isinstance(radius, list) else radius
        rows, measures, least, lines = [], {}, None, []
        for window, said, folder in WINDOWS:
            laid, j = stills(folder, window)
            bares, _ = stills(folder, window, True)
            pics, got = [], {}
            for key, cap in sh['keys']:
                s, pic = laid[key]
                sb, bare = bares[key]
                if s['tick'] != sb['tick'] or pic.shape != bare.shape:
                    S.die(f'{key}: the bare twin is not of the same tick and size')
                n = int(np.any(pic != bare, axis=2).sum())
                if n == 0:
                    S.die(f'{key} ({window}): the still is equal to its bare twin pixel for pixel: nothing was drawn')
                least = n if least is None else min(least, n)
                k = s['rider']['pxPerL']
                shapes = [l['shape'] for l in s['laid']]
                grounds = [ground_of(s, shp) for shp in shapes]
                # the piece shown at 100 percent: the knight and every body laid, with room
                xs = [g[0] for g in grounds] + [s['rider']['px']]
                ys = [g[1] for g in grounds] + [s['rider']['py']]
                mx, my = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2 - 0.3 * k
                half_w = int((max(xs) - min(xs)) / 2 + 1.6 * k)
                half_h = int((max(ys) - min(ys)) / 2 + 1.5 * k)
                if key in sh['measured']:
                    got[key] = []
                    for shp, g in zip(shapes, grounds):
                        towards = 1 if s['rider']['px'] > g[0] else -1
                        ahead = g[3] if g[3] is not None else (math.pi if (towards > 0) != key.startswith('glaiveB') else 0.0)
                        m = measure(pic, bare, s, shp, ahead, [(o[0], o[1]) for o in grounds if o is not g])
                        if name == 'glaive':
                            m['trace'] = strokes(pic, bare, s, shp, towards)
                        got[key].append(m)
                pics.append((f'{cap}. Tick {s["tick"]}, {n} px differ from the bare twin.', at(pic, mx, my, half_w, half_h)))
                if key == sh['zoom']:
                    g = grounds[len(grounds) // 2]
                    zx, zy = g[0], g[1] - S.setting('shot_flight_height_L') * 0.5 * k
                    pics.append((f'the same still 3 times as large, each pixel a square (to judge the paint; not a size of the game): the body drawn {k / pack["pxPerL"]:.2f} times its file here', at(pic, zx, zy, int(0.75 * k), int(0.6 * k), 3)))
            k0 = laid[sh['keys'][0][0]][0]['rider']['pxPerL']
            times = k0 / pack['pxPerL']
            rows.append((f'{said.upper()}, {laid[sh["keys"][0][0]][0]["width"]}x{laid[sh["keys"][0][0]][0]["height"]}, the closer view ({S.setting("field_zoom_start")} of {zooms}), {k0:.1f} px a L: each piece at 100 percent of the still', pics))
            measures[window] = {'pxPerL': round(k0, 3), 'drawnTimesItsFile': round(times, 3), 'rideAs': j.get('rideAs'), 'keys': got}
            worst = body = 0.0
            for key, ms in got.items():
                for m in ms:
                    worst = max(worst, abs(m['shadowWide'] - m['shadowWideWanted']), abs(m['shadowMiddleOffX']), 0 if m['shadowFoot'] is None else abs(m['shadowFoot'] - m['shadowFootWanted']))
                    body = max(body, m['bodyFarthest'] / m['hitRadiusPx'])
            measures[window]['worstShadowOffPx'] = round(worst, 2)
            measures[window]['farthestBodyOverHitRadius'] = round(body, 3)
            if worst > ALLOW_PX:
                S.die(f'{name} ({window}): a shadow stands {worst:.2f} px from where its shape was laid ({ALLOW_PX} allowed): {json.dumps(got)}')
            if body > 1 + ALLOW_PX / (radius * k0):
                S.die(f'{name} ({window}): a body\'s paint stands {body:.3f} of the hit radius from its wanted middle: {json.dumps(got)}')
            line = f'{said}: {sum(len(v) for v in got.values())} bodies measured on the drawn stills against their bare twins: every shadow within {worst:.2f} px of the place its shape was laid at (width, middle, foot; 0 wanted, {ALLOW_PX} allowed); the farthest paint of a body {body:.3f} of the hit radius from its wanted middle (1 the bound)'
            if name == 'glaive':
                o, b, nn = (got[key][0]['trace'] for key in ('glaiveOt14L', 'glaiveBt44L', 'glaiveNt14L'))
                wanted = 0.06 * k0 + 2
                if not o['runs'] or abs(o['firstAcross'] - wanted) > ALLOW_PX + 0.5:
                    S.die(f'glaive ({window}): the trace\'s first stroke is {o["firstAcross"]} px across, {wanted:.2f} wanted: {o}')
                if not b['beyondPx'] or o['beyondPx']:
                    S.die(f'glaive ({window}): the chips: {b["beyondPx"]} px behind the glaive on the way back, {o["beyondPx"]} on the way out (some and none wanted)')
                if nn['seenPx'] != 0:
                    S.die(f'glaive ({window}): with no way told {nn["seenPx"]} px of paint stand where a trace would: {nn}')
                line += f'; the trace: {o["runs"]} strokes seen on the row through the glaive\'s middle, the first {o["firstAcross"]} px across ({wanted:.1f} wanted: 0.06 L and 1 px of dark edge each side) and {o["firstLong"]} px long; with no way told 0 px of paint stand there; on the way back {b["beyondPx"]} px of the chips\' paint stand behind the glaive (on the way out: {o["beyondPx"]})'
            line += f'. THE FRAME {sh["frame"]} is {frame["w"]}x{frame["h"]} px in the pack and is drawn {times:.2f} TIMES ITS FILE here'
            lines.append(line)
        head = [
            f'Main {S.MAIN}. {LAND}; seed 20261202. The stand-ins are the dev page\'s (the rules\' own shapes with the data\'s numbers, laid into a copy of the list); what is measured is read back from the DRAWN stills.',
            'MEASURED by this script: ' + ' | '.join(lines) + f'. The least two stills of a pair differ by: {least} px.',
            S.LINE,
        ]
        faults_file = HERE.parent / sh['folder'] / 'faults' / 'built.txt'
        if S.LOOK:
            out = Path('/tmp/lvl/hg_look')
            out.mkdir(parents=True, exist_ok=True)
            for i, (title, pics) in enumerate(rows):
                for jx, (cap, p) in enumerate(pics):
                    Image.fromarray(p).save(out / f'{name}-{i}-{jx}.png')
            print(json.dumps(measures, indent=1))
            print('\n'.join(head))
            continue
        if not faults_file.exists():
            S.die(f'{faults_file} is not written: look at the rows first (DK_LOOK=1)')
        faults = [l for l in faults_file.read_text().splitlines() if l.strip()]
        im = S.build_sheet(f'DUSK KNIGHT, {sh["name"].upper()}', head, rows, faults)
        stem = f'Dusk Knight - {sh["name"]}, computer and upright phone at the closer view - main {S.MAIN}'
        file, size = S.save(im, stem)
        (S.OUT / f'{name}-built-measures.json').write_text(json.dumps({'sheet': file, 'bytes': size, 'main': S.MAIN, 'seenFrom': SEEN, 'allowPx': ALLOW_PX, 'frame': frame, 'packPxPerL': pack['pxPerL'], 'measures': measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
