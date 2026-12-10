#!/usr/bin/env python3
"""
THE WILD HUNT AS THE GAME DRAWS IT, the sheet of the look (the lead's order of Dec 9, 2026, 3:57 AM MT: "ONE sheet
of stills of the game (the darkest floor and the palest paving, the computer and the upright phone at true size,
alone, in a crowd, under a foes danger mark)"). A WORKING LOOK under the guard of his fx20 (1:51 PM MT).

  python3 assets-src/fx-hunt/hunt_sheet.py out/work/hunt/cells --main 988badfc --head <sha> --out assets-src/fx-hunt/proof

Reads the cells cut by assets-src/fx-falcon/falcon_stills.py (the moments: hunt_moments.py) from TWO builds of the
game's own page at the same steps of the same rides: <cells>/with (the head named) and <cells>/without (THE TWIN:
the same head with the look's line laying nothing; a scratch, never committed). PROVES before a leaf is written,
and breaks if a proof fails:
  1. no two cells shown are equal pixel for pixel, and every cell shown differs from its twin without the look;
  2. each still stood at the step and the world tick the ride's own reading names, on the level's screen, its
     state held against the ride by the page; the twin stood at the same step of the same ride, cut by the same box;
  3. THE ARROW IS MEASURED ON THE STILL: the pixels the look lays (those that differ from the twin by more than
     SEEN on a channel), read along the arrow's way of that step (the rules' capsule, its far end the place). The
     arrow's POINT is the foremost laid pixel within the shaft's width of the way's line, against where the
     picture's own point stands ahead of the place; across the way, the middle of the laid pixels of the head.
     The two together are the offset (0 wanted). A picture in which fewer pixels are laid inside the arrow's own
     box than a third of the arrow's solid paint at that size is FAINT OR COVERED: it is not read for the place
     and is named with its raw offset. The script breaks when more than a tenth of a window's pictures are;
  4. THE BIRD IS MEASURED as the Falcons' sheet measures it (assets-src/fx-falcon/falcon_sheet.py, 3): the middle
     of the laid pixels that are not darker than the twin, inside the circle that hits, against the rules' place
     lifted by the height the painter flies it at.
Then the leaves: a floor and a window a leaf; a case a row; four steps of ONE arrow and two of the dive that
strikes nearest in time to it the columns; every cell at the window's own pixels. A leaf is a JPG at the highest
quality that stays under 3,000,000 B.
"""
import glob
import hashlib
import json
import math
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PARTNER = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
GROUND = (16, 16, 20)
INK = (232, 228, 216)
DIM = (168, 164, 152)
WARN = (236, 190, 96)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
LIMIT = 3_000_000
SEEN = 24      # PICK: a pixel is the look's where it differs from the twin by more than this of 255 on a channel
AHEAD = 0.25   # PICK: the point is looked for no farther ahead of the place than this share of the arrow's own length
SOLID = 127    # a pixel of the arrow's piece is solid paint over this alpha of 255
CASES = ['alone', 'crowd', 'mark']
CASE_WORDS = {'alone': 'ALONE', 'crowd': 'IN A CROWD', 'mark': "IN A FOE'S DANGER MARK"}
COLS = ['arrow-2nd', 'arrow-third', 'arrow-2thirds', 'arrow-last', 'dive-flight', 'dive-strike']
COL_WORDS = {'arrow-2nd': 'an arrow, its 2nd step', 'arrow-third': 'the arrow, a third of its flight', 'arrow-2thirds': 'the arrow, two thirds', 'arrow-last': 'the arrow, its last step',
             'dive-flight': 'a falcon in flight, its last step', 'dive-strike': 'the falcon\'s strike, middle step'}
WINDOW_WORDS = {'wide': 'the computer (wide screen)', 'phoneUpright': 'the upright phone'}
FLOOR_WORDS = {'LA1.1': 'the darkest floor (the grass, level 1 of land 1)', 'LA1.5': 'the palest paving (level 5 of land 1)'}
FLOOR_NAME = {'LA1.1': 'the darkest floor', 'LA1.5': 'the palest paving'}


def named():
    """The numbers the measure needs, each read by name: the plan's from src/data, the painters' picks from their own files, the pictures' from the pack and the pieces."""
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    falcons = open(os.path.join(ROOT, 'src/world/effects/falcons.ts')).read()
    pick = lambda name: float(re.search(r'^\s+' + name + r': ([0-9.]+),$', falcons, re.M).group(1))
    index = json.load(open(os.path.join(ROOT, 'assets-src/fx-falcon/pieces/index.json')))
    frames = json.load(open(os.path.join(ROOT, 'public/assets/common/pack.json')))['frames']
    arrow = frames['fx-longbow/arrow']
    part = json.load(open(os.path.join(ROOT, 'assets-src/fx-longbow/part.json')))
    piece = np.asarray(Image.open(os.path.join(ROOT, 'assets-src/fx-longbow', part['frames'][0]['file'])).convert('RGBA'))[..., 3]
    radius_l = settings[part['size']['setting']]['value']
    return {'height': settings['shot_flight_height_L']['value'], 'low': pick('low'), 'strikeLow': pick('strikeLow'),
            'falconSolid': index['solidAreaPx'], 'falconPartRadiusPx': index['partRadiusPx'],
            'arrowRadiusL': radius_l, 'arrowWL': arrow['wL'], 'arrowHL': arrow['hL'], 'arrowAx': arrow['ax'],
            'arrowSolid': int((piece > SOLID).sum()), 'arrowPartRadiusPx': part['size']['px']}


def fit_text(draw, text, font_path, size, width):
    f = ImageFont.truetype(font_path, size)
    while size > 9 and draw.textlength(text, font=f) > width:
        size -= 1
        f = ImageFont.truetype(font_path, size)
    return f


def save_under(im, path):
    for q in range(95, 39, -1):
        im.save(path, 'JPEG', quality=q, subsampling=0 if q >= 80 else 1, optimize=True)
        if os.path.getsize(path) <= LIMIT - 40_000:
            return q
    raise SystemExit(f'hunt sheet: {path} does not come under {LIMIT} B at any quality kept')


def arrow_measure(c, n, diff):
    s = c['pxPerL']
    k = c['r'] / n['arrowRadiusL']
    way = c['own']['way']
    ex, ey = c['place']
    long = n['arrowWL'] * k * s
    tip, tail, half = long * (1 - n['arrowAx']), long * n['arrowAx'], n['arrowHL'] * k * s / 2
    ys, xs = np.nonzero(diff > SEEN)
    dx, dy = xs + 0.5 - ex, ys + 0.5 - ey
    along = dx * math.cos(way) + dy * math.sin(way)
    across = -dx * math.sin(way) + dy * math.cos(way)
    box = (along >= -tail) & (along <= tip + 1) & (np.abs(across) <= half)
    own = n['arrowSolid'] * (c['r'] * s / n['arrowPartRadiusPx']) ** 2
    m = {'wanted': [ex, ey], 'way': way, 'pointAheadPx': tip, 'inBox': int(box.sum()), 'arrowSolidPx': own}
    ahead = (np.abs(across) <= c['r'] * s) & (along >= -tail) & (along <= tip + AHEAD * long)
    head = ahead & (along >= 0)
    if ahead.sum() > 0 and head.sum() > 0:
        off_along = float(along[ahead].max()) - tip
        off_across = float(across[head].mean())
        m.update({'offset': [off_along, off_across], 'offsetPx': math.hypot(off_along, off_across)})
    m['read'] = bool(box.sum() >= own / 3 and 'offsetPx' in m)
    return m


def bird_measure(c, n, rgb, bare, diff):
    laid = (diff > SEEN) & ~((bare.astype(int) - rgb.astype(int)).min(axis=2) > 0)
    s = c['pxPerL']
    radius = c['r'] * s
    lift = n['height'] * (n['low'] if c['flight'] else n['strikeLow']) * s
    ex, ey = c['place'][0], c['place'][1] - lift
    ys, xs = np.nonzero(laid)
    inside = np.hypot(xs + 0.5 - ex, ys + 0.5 - ey) <= radius
    own = n['falconSolid'] * (radius / n['falconPartRadiusPx']) ** 2
    m = {'wanted': [ex, ey], 'radiusPx': radius, 'liftPx': lift, 'inCircle': int(inside.sum()), 'birdSolidPx': own}
    if inside.sum() > 0:
        cx, cy = float(xs[inside].mean() + 0.5), float(ys[inside].mean() + 0.5)
        m.update({'offset': [cx - ex, cy - ey], 'offsetPx': math.hypot(cx - ex, cy - ey)})
    m['read'] = bool(inside.sum() >= own / 3)
    return m


def main():
    src = sys.argv[1]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    head_sha = sys.argv[sys.argv.index('--head') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    stem = 'hunt-in-game'
    os.makedirs(out, exist_ok=True)
    n = named()
    records, twins, pages = [], {}, {}
    for which in ('with', 'without'):
        for f in sorted(glob.glob(os.path.join(src, which, '*.cells.json'))):
            d = json.load(open(f))
            pages.setdefault(which, {})[os.path.basename(f)[:-len('.cells.json')]] = d['page']
            for c in d['cells']:
                if which == 'with':
                    records.append(c)
                else:
                    twins[c['file']] = c
    seen = {}
    for c in records:
        t = twins.get(c['file'])
        if t is None:
            raise SystemExit(f"hunt sheet: {c['file']} has no twin without the look")
        for k in ('step', 'tick', 'replaySha256', 'cut', 'stillSize'):
            if c[k] != t[k]:
                raise SystemExit(f"hunt sheet: {c['file']}: the twin's {k} is {t[k]}, not {c[k]}")
        for who in (c, t):
            if who['screen'] not in ('hud', 'boss_bar', 'boss_warning'):
                raise SystemExit(f"hunt sheet: {who['file']} was kept on the screen {who['screen']}")
            if who['stateEqual'] is None:
                raise SystemExit(f"hunt sheet: {who['file']}: the page's state was not held against the ride")
        rgb = np.asarray(Image.open(os.path.join(src, 'with', c['file'])).convert('RGB'))
        bare = np.asarray(Image.open(os.path.join(src, 'without', c['file'])).convert('RGB'))
        c['_rgb'] = rgb
        key = hashlib.sha256(rgb.tobytes()).hexdigest() + str(rgb.shape)
        if key in seen:
            raise SystemExit(f"hunt sheet: {c['file']} and {seen[key]} are equal pixel for pixel")
        seen[key] = c['file']
        c['pixelsSha256'] = key[:64]
        c['twinPixelsSha256'] = hashlib.sha256(bare.tobytes()).hexdigest()
        diff = np.abs(rgb.astype(int) - bare.astype(int)).max(axis=2)
        c['differPx'] = int((diff > 0).sum())
        if c['differPx'] == 0:
            raise SystemExit(f"hunt sheet: {c['file']} is its twin without the look, pixel for pixel")
        c['laidPx'] = int((diff > SEEN).sum())
        c['measured'] = arrow_measure(c, n, diff) if c['own']['kind'] == 'arrow' else bird_measure(c, n, rgb, bare, diff)
        lum = 0.2126 * bare[..., 0] + 0.7152 * bare[..., 1] + 0.0722 * bare[..., 2]
        c['floorLight'] = float(np.median(lum))
    covered = {}
    for c in records:
        covered.setdefault(c['window'], []).append(not c['measured']['read'])
    for window, flags in covered.items():
        print(f'hunt sheet: {window}: {sum(flags)} of {len(flags)} pictures faint or covered')
    offsets = {}
    for k, cs in (('the arrow', [c for c in records if c['measured']['read'] and c['own']['kind'] == 'arrow']),
                  ('the falcon', [c for c in records if c['measured']['read'] and c['own']['kind'] == 'dive'])):
        if cs:
            offs = [c['measured']['offsetPx'] for c in cs]
            offsets[k] = {'pictures': len(cs), 'worstPx': max(offs), 'meanPx': float(np.mean(offs))}
            print(f"hunt sheet: {k}: {len(cs)} pictures read; offset worst {max(offs):.2f} px, mean {np.mean(offs):.2f} px (0 wanted)")
    print(f"hunt sheet: {len(records)} cells, none equal to another, each unlike its twin: the fewest pixels that differ {min(c['differPx'] for c in records)}")
    over = {w: f for w, f in covered.items() if sum(f) > len(f) / 10}
    if over:
        raise SystemExit(f"hunt sheet: BROKEN: more than a tenth of the pictures are faint or covered in {', '.join(over)}")

    leaves = []
    groups = {}
    for c in records:
        groups.setdefault((c['level'], c['window']), []).append(c)
    for (level, window), cells in sorted(groups.items()):
        cw, ch = cells[0]['cut'][2], cells[0]['cut'][3]
        rows = [case for case in CASES if any(c['case'] == case for c in cells)]
        head, strip, gap = 264, 70, 6
        W = len(COLS) * cw + (len(COLS) - 1) * gap
        H = head + len(rows) * (strip + ch) + (len(rows) - 1) * gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        title = f"DUSK KNIGHT  ·  THE WILD HUNT AS THE GAME DRAWS IT, A WORKING LOOK  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size"
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        lights = [c['floorLight'] for c in cells]
        until = [c for c in cells if '-until-' in c['replay']]
        lines = [
            (f"The game's own built page of {head_sha} (over main {main_sha}); every picture of the look stands in the common pack as the packer committed it; no take. The real rules, seed 20261202, the fusion as the starter"
             + (" (a ride cut one step before the chest at which a fusion as a starter ends it)." if until else "."), INK),
            ("The fusion of the Storm Falcons and the Longbow: the falcons dive as the Falcons' own; the arrows are the Longbow's arrow with a short storm trace behind it and a crackle riding on its shaft. NOT SHOWN: the mark a dive lays on its foe (the rules list no shape for it).", INK),
            (f"Every cell is the window's own pixels about the place the rules list for the arrow or the bird on that step, at no other scale; the leaf is a JPG for its size limit, the cells' own pixels are held by sha256 in {stem}.measures.json. The floor's light in these cells: {min(lights):.0f} to {max(lights):.0f} of 255.", DIM),
            ("A row is ONE arrow at four steps of its flight, and the dive that strikes nearest in time to it at two. Over each cell: the step and world tick the page stood at; bodies about the place; the foe's mark the place lies in; and what the STILL ITSELF measures against its twin, the same step drawn with the look laying nothing.", DIM),
            (f"laid = pixels the look changes by more than {SEEN} of 255;  the arrow: its foremost laid pixel against where the picture's point stands ahead of the rules' place, and the head's middle across its way;  the falcon: the middle of the laid pixels not darker than the twin in the circle that hits, against the place lifted (0 wanted).", DIM),
            (PARTNER, INK),
        ]
        for li, (t, ink) in enumerate(lines):
            dr.text((16, 62 + li * 32), t, font=fit_text(dr, t, FONT, 22, W - 32), fill=ink)
        for ri, case in enumerate(rows):
            line = sorted([c for c in cells if c['case'] == case], key=lambda c: c['n'])
            y = head + ri * (strip + ch + gap)
            for c in line:
                x = COLS.index(c['col']) * (cw + gap)
                l1 = f"{CASE_WORDS[case]} · {COL_WORDS[c['col']]}"
                marks = ', '.join(sorted({m[0] for m in c['marks']}))
                l2 = f"step {c['step']}, tick {c['tick']} · {c['pxPerL']:.1f} px a L · bodies about {c['near']}" + (f" · in the mark of {marks}" if marks else '')
                m = c['measured']
                if m['read']:
                    l3 = f"MEASURED: {c['laidPx']} px laid; offset {m['offsetPx']:.1f} px ({m['offset'][0]:+.1f}, {m['offset'][1]:+.1f})"
                elif 'offsetPx' in m:
                    l3 = f"MEASURED: FAINT OR COVERED, not read for the place: raw offset {m['offsetPx']:.1f} px ({c['laidPx']} px laid in the cell)"
                else:
                    l3 = f"MEASURED: FAINT OR COVERED, not read for the place: no pixel laid at the place ({c['laidPx']} px laid in the cell)"
                dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, cw - 12), fill=INK)
                dr.text((x + 6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 46), l3, font=fit_text(dr, l3, FONT, 15, cw - 12), fill=INK if m['read'] else WARN)
                im.paste(Image.fromarray(c['_rgb']), (x, y + strip))
        what = f"The Wild Hunt in the game, a working look, {FLOOR_NAME[level]}, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}"
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - {what} - main {main_sha} - {W}x{H}.jpg"
        os.replace(tmp, os.path.join(out, name))
        back = Image.open(os.path.join(out, name))
        if back.size != (W, H):
            raise SystemExit(f'hunt sheet: {name} is {back.size}, not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'cells': len(cells), 'level': level, 'window': window,
                       'floorLight': [min(lights), max(lights)]})
        print(f"hunt sheet: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(cells)} cells")
    for c in records:
        del c['_rgb']
    json.dump({'main': main_sha, 'head': head_sha, 'pages': pages, 'partner': PARTNER, 'named': n, 'seen': SEEN, 'leaves': leaves,
               'covered': {w: [sum(f), len(f)] for w, f in covered.items()}, 'offsets': offsets,
               'fewestPxUnlikeTheTwin': min(c['differPx'] for c in records), 'cells': records}, open(os.path.join(out, stem + '.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
