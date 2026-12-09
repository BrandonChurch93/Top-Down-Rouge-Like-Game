#!/usr/bin/env python3
"""
THE STORM FALCONS AS THE GAME DRAWS THEM, the sheet for the lead's look (his order of Dec 9, 2026, 3:57 AM MT:
"ONE sheet of stills of the game (the darkest floor and the palest paving, the computer and the upright phone
at true size, alone, in a crowd, under a foes danger mark)").

  python3 assets-src/fx-falcon/falcon_sheet.py out/work/falcon/cells --main 988badfc --out assets-src/fx-falcon/proof [--rev 2]

--rev 4 --head <sha>: THE SHEET FROM THE PACK (the lead's ruling of Dec 9, 2026, 9:05 AM MT, row O2275: "With that
sha one sheet of the games own stills from the pack: computer and upright phone at true size, each bird alone and
at a crowds edge, palest paving and darkest floor, in flight and at the strike"). <cells>/with is cut from the
build of the handed sha ITSELF: the look off the list of looks that wait, its frames those of the common pack as
the packer committed it; no scratch pack. <cells>/without is the same sha with the name put back on the list (a
scratch, never pushed): the twin of the measure. The same dives at the same steps as the leaves of rev 1 and 2,
the cases alone and in a crowd. The edge is counted and printed and breaks nothing: since rev 3 it is a soft light.

--rev 2: THE SHEET OF REV 2 (the Eagles' own bird and lightning, the pale edge both birds keep; the lead's
ruling of Dec 9, 2026, 6:30 AM MT, 4): the same dives at the same steps as the sheet of rev 1, so that a leaf of
rev 2 is laid beside the leaf of rev 1 of the same name; its leaves and its measures are named rev 2 and the
sheet of rev 1 is not made again; an evolved bird is measured against the eagle's own solid paint.

Reads the cells cut by falcon_stills.py from TWO builds of the game's own page at the same steps of the same
rides: <cells>/with (the look's name off the list of looks that wait) and <cells>/without (the list as the head
holds it). PROVES before a leaf is written, and breaks if a proof fails:
  1. no two cells shown are equal pixel for pixel, and every cell shown differs from its twin without the look;
  2. each still stood at the step and the world tick the ride's own reading names, on the level's screen, its
     state held against the ride by the page; the twin stood at the same step of the same ride, cut by the
     same box;
  3. THE BIRD IS MEASURED ON THE STILL: the pixels the look lays (those that differ from the twin by more than
     SEEN on a channel) and that are NOT darker than the twin on every channel, inside the circle that hits,
     laid about the place the rules list for the dive on that step and lifted by the height the painter flies
     it at; the middle of those pixels against that place (the offset, 0 wanted). Why not the darker ones: the
     bird's shadow on the ground under it only darkens, and so does the look's still where the twin shows the
     scene's white stand-in circle of today (SEEN on the first run: with them the middle read 6 to 10 px low in
     flight). The trace behind the bird in flight and the crackle under it at the strike are in the measure.
     A picture in which fewer such pixels stand in that circle than a third of the bird's own solid paint at
     that size is FAINT OR COVERED: it is not read for the place and is named with what was read. The script
     breaks when more than a tenth of a window's pictures are. The last column (the bird let go, swooping on
     while it goes out) claims no place: its laid pixels alone are counted.
Then the leaves: a floor and a window a leaf; a form and a case a row; a step of the dive a column; every cell
at the window's own pixels. A leaf is a JPG at the highest quality that stays under 3,000,000 B.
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
EDGE_NEAR = 56  # of 255, each channel: a pixel this near the edge's own colour is counted as the edge (the sheet's pick)
EDGE_REACH = 1.5  # circles that hit, about the place: where the edge is looked for (the sheet's pick)
SEEN = 24   # PICK: a pixel is the look's where it differs from the twin by more than this of 255 on a channel
CASES = ['alone', 'crowd', 'mark']
CASE_WORDS = {'alone': 'ALONE', 'crowd': 'IN A CROWD', 'mark': "IN A FOE'S DANGER MARK"}
COLS = ['flight-first', 'flight-last', 'strike-first', 'strike-mid', 'strike-last', 'after']
COL_WORDS = {'flight-first': 'in flight, its 2nd step', 'flight-last': 'in flight, its last step', 'strike-first': 'the strike, 1st step', 'strike-mid': 'the strike, middle step',
             'strike-last': 'the strike, last step', 'after': 'let go, 3 steps after'}
WINDOW_WORDS = {'wide': 'the computer (wide screen)', 'phoneUpright': 'the upright phone'}
# STATED (the naming of my sheets since Dec 6, 2026; the light of each is measured and printed on its leaf): the two floors of land 1.
FLOOR_WORDS = {'LA1.1': 'the darkest floor (the grass, level 1 of land 1)', 'LA1.5': 'the palest paving (level 5 of land 1)'}
FLOOR_NAME = {'LA1.1': 'the darkest floor', 'LA1.5': 'the palest paving'}


def named():
    """The numbers the measure needs, each read by name: the plan's from src/data, the painter's picks from its own file, the cut's from its index."""
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    src = open(os.path.join(ROOT, 'src/world/effects/falcons.ts')).read()
    pick = lambda name: float(re.search(r'^\s+' + name + r': ([0-9.]+),$', src, re.M).group(1))
    index = json.load(open(os.path.join(HERE, 'pieces/index.json')))
    eagle = json.load(open(os.path.join(ROOT, 'assets-src/fx-eagle/pieces/index.json')))
    return {'height': settings['shot_flight_height_L']['value'], 'low': pick('low'), 'strikeLow': pick('strikeLow'),
            'solid': index['solidAreaPx'], 'partRadiusPx': index['partRadiusPx'],
            'eagleSolid': eagle['solidAreaPx'], 'eaglePartRadiusPx': eagle['partRadiusPx'],
            'edgeColour': {'base': eagle['edge']['falcon-rim']['colour'], 'evolved': eagle['edge']['rim']['colour']}}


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
    raise SystemExit(f'falcon sheet: {path} does not come under {LIMIT} B at any quality kept')


# REV 4: what the painter says on the leaf itself of the faults the lead named (his ruling of Dec 9, 2026, 9:05 AM MT:
# "say on that sheet in a line each whether a player sees them"), written after the cells were looked at. STATED, not measured.
SAID = []


def main():
    src = sys.argv[1]
    if '--rev' in sys.argv and int(sys.argv[sys.argv.index('--rev') + 1]) >= 4:
        SAID.extend([
            "THE THREE FAULTS THE LEAD NAMED, whether a player sees them (STATED by the painter from these cells; no cure ordered):",
            "5, the violet bolt is thin and lost in the round strike: A PLAYER DOES NOT SEE THE BOLT; he sees the round violet strike, which carries the hit. He misses nothing unless he is told a bolt falls.",
            "6, the trace is a ruled line and no bird circles or rises: A PLAYER SEES IT. The bird is there at the knight and gone at the foe; between dives no bird is in the picture. The straight trace itself reads as speed.",
            "7, the heading turns at the strike and a pale ghost flies on: A PLAYER HARDLY SEES IT. The ghost is faint and is still there three steps after the bird is let go (the last column); the turn is under the light of the strike.",
        ])
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    rev = int(sys.argv[sys.argv.index('--rev') + 1]) if '--rev' in sys.argv else 1
    head_sha = sys.argv[sys.argv.index('--head') + 1] if '--head' in sys.argv else None
    if rev >= 4 and head_sha is None:
        raise SystemExit('falcon sheet: --rev 4 wants --head <the sha the stills are built from>')
    stem = 'falcons-in-game' if rev == 1 else ('falcons-from-the-pack-in-game' if rev >= 4 else f'falcons-rev{rev}-in-game')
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
            raise SystemExit(f"falcon sheet: {c['file']} has no twin without the look")
        # 2. The page's own word, and the twin's.
        for k in ('step', 'tick', 'replaySha256', 'cut', 'stillSize'):
            if c[k] != t[k]:
                raise SystemExit(f"falcon sheet: {c['file']}: the twin's {k} is {t[k]}, not {c[k]}")
        for who in (c, t):
            if who['screen'] not in ('hud', 'boss_bar', 'boss_warning'):
                raise SystemExit(f"falcon sheet: {who['file']} was kept on the screen {who['screen']}")
            if who['stateEqual'] is None:
                raise SystemExit(f"falcon sheet: {who['file']}: the page's state was not held against the ride")
        rgb = np.asarray(Image.open(os.path.join(src, 'with', c['file'])).convert('RGB'))
        bare = np.asarray(Image.open(os.path.join(src, 'without', c['file'])).convert('RGB'))
        c['_rgb'] = rgb
        # 1. No two cells equal; the cell differs from its twin.
        key = hashlib.sha256(rgb.tobytes()).hexdigest() + str(rgb.shape)
        if key in seen:
            raise SystemExit(f"falcon sheet: {c['file']} and {seen[key]} are equal pixel for pixel")
        seen[key] = c['file']
        c['pixelsSha256'] = key[:64]
        c['twinPixelsSha256'] = hashlib.sha256(bare.tobytes()).hexdigest()
        diff = np.abs(rgb.astype(int) - bare.astype(int)).max(axis=2)
        c['differPx'] = int((diff > 0).sum())
        if c['differPx'] == 0:
            raise SystemExit(f"falcon sheet: {c['file']} is its twin without the look, pixel for pixel")
        # 3. The bird measured on the still.
        c['laidPx'] = int((diff > SEEN).sum())
        laid = (diff > SEEN) & ~((bare.astype(int) - rgb.astype(int)).min(axis=2) > 0)
        c['laidNotDarkerPx'] = int(laid.sum())
        s = c['pxPerL']
        radius = c['r'] * s
        lift = n['height'] * (n['low'] if c['flight'] else n['strikeLow']) * s
        ex, ey = c['place'][0], c['place'][1] - lift
        ys, xs = np.nonzero(laid)
        inside = np.hypot(xs + 0.5 - ex, ys + 0.5 - ey) <= radius
        own = n['solid'] * (radius / n['partRadiusPx']) ** 2
        if rev > 1 and c['form'] == 'evolved':
            own = n['eagleSolid'] * (radius / n['eaglePartRadiusPx']) ** 2
        m = {'wanted': [ex, ey], 'radiusPx': radius, 'liftPx': lift, 'inCircle': int(inside.sum()), 'birdSolidPx': own}
        if c['col'] == 'after':
            m['read'] = None
        elif inside.sum() >= own / 3:
            cx, cy = float(xs[inside].mean() + 0.5), float(ys[inside].mean() + 0.5)
            m.update({'read': True, 'offset': [cx - ex, cy - ey], 'offsetPx': math.hypot(cx - ex, cy - ey)})
        else:
            m['read'] = False
            if inside.sum() > 0:
                cx, cy = float(xs[inside].mean() + 0.5), float(ys[inside].mean() + 0.5)
                m.update({'offset': [cx - ex, cy - ey], 'offsetPx': math.hypot(cx - ex, cy - ey)})
        if rev > 1:
            # REV 2, THE EDGE (the lead's ruling of Dec 9, 2026, 6:30 AM MT, 4: the bird keeps through its flight the
            # pale edge): pixels about the place (EDGE_REACH circles that hit) that stand within EDGE_NEAR of the
            # edge's own colour (measured by fx-eagle/cut.py, pieces/index.json), on the still and on its twin.
            hexc = int(n['edgeColour']['evolved' if c['form'] == 'evolved' else 'base'], 16)
            col = np.array([(hexc >> 16) & 255, (hexc >> 8) & 255, hexc & 255])
            yy, xx = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
            about = np.hypot(xx + 0.5 - ex, yy + 0.5 - ey) <= EDGE_REACH * radius
            m['edgePx'] = int((about & (np.abs(rgb.astype(int) - col).max(axis=2) <= EDGE_NEAR)).sum())
            m['twinEdgePx'] = int((about & (np.abs(bare.astype(int) - col).max(axis=2) <= EDGE_NEAR)).sum())
        c['measured'] = m
        lum = 0.2126 * bare[..., 0] + 0.7152 * bare[..., 1] + 0.0722 * bare[..., 2]
        c['floorLight'] = float(np.median(lum))
    covered = {}
    for c in records:
        if c['measured']['read'] is not None:
            covered.setdefault(c['window'], []).append(not c['measured']['read'])
    for window, flags in covered.items():
        print(f'falcon sheet: {window}: {sum(flags)} of {len(flags)} pictures faint or covered')
    reads = [c for c in records if c['measured']['read']]
    kinds = {'in flight': [c for c in reads if c['flight']], 'the strike, base': [c for c in reads if not c['flight'] and c['form'] == 'base'],
             'the strike under the lightning, evolved': [c for c in reads if not c['flight'] and c['form'] == 'evolved']}
    offsets = {}
    for k, cs in kinds.items():
        if cs:
            offs = [c['measured']['offsetPx'] for c in cs]
            offsets[k] = {'pictures': len(cs), 'worstPx': max(offs), 'meanPx': float(np.mean(offs))}
            print(f"falcon sheet: {k}: {len(cs)} pictures read; the laid paint's middle against the rules' place lifted: worst {max(offs):.2f} px, mean {np.mean(offs):.2f} px (0 wanted)")
    print(f"falcon sheet: {len(records)} cells, none equal to another, each unlike its twin: the fewest pixels that differ {min(c['differPx'] for c in records)}")
    edge = None
    if rev > 1:
        edge = {}
        for form in ('base', 'evolved'):
            for where, cs in (('clear of a mark', [c for c in records if c['flight'] and c['form'] == form and not c['marks']]),
                              ('in a mark', [c for c in records if c['flight'] and c['form'] == form and c['marks']])):
                if not cs:
                    continue
                e = {'pictures': len(cs), 'fewestPx': min(c['measured']['edgePx'] for c in cs), 'mostPx': max(c['measured']['edgePx'] for c in cs),
                     'mostInTheTwinPx': max(c['measured']['twinEdgePx'] for c in cs), 'colour': n['edgeColour'][form], 'nearOf255': EDGE_NEAR, 'reachCircles': EDGE_REACH}
                edge[f'{form}, in flight, {where}'] = e
                print(f"falcon sheet: the edge, {form}, in flight, {where}: {e['pictures']} pictures; pixels within {EDGE_NEAR} of 255 of {e['colour']} about the place: {e['fewestPx']} to {e['mostPx']}; in the twins at most {e['mostInTheTwinPx']}")
                if where == 'clear of a mark' and rev < 4:
                    bad = [c['file'] for c in cs if c['measured']['edgePx'] <= c['measured']['twinEdgePx']]
                    if bad:
                        raise SystemExit(f'falcon sheet: no edge read on {bad}')
    over = {w: f for w, f in covered.items() if sum(f) > len(f) / 10}
    if over:
        raise SystemExit(f"falcon sheet: BROKEN: more than a tenth of the pictures are faint or covered in {', '.join(over)}")

    leaves = []
    groups = {}
    for c in records:
        groups.setdefault((c['level'], c['window']), []).append(c)
    for (level, window), cells in sorted(groups.items()):
        cw, ch = cells[0]['cut'][2], cells[0]['cut'][3]
        rows = [(form, case) for form in ('base', 'evolved') for case in CASES if any(c['form'] == form and c['case'] == case for c in cells)]
        head, strip, gap = 264 + 32 * len(SAID), 70, 6
        kept = any(c['replay'].endswith('-kept.json') for c in cells)
        W = len(COLS) * cw + (len(COLS) - 1) * gap
        H = head + len(rows) * (strip + ch) + (len(rows) - 1) * gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        title = f"DUSK KNIGHT  ·  THE STORM FALCONS{'' if rev == 1 else (' FROM THE PACK' if rev >= 4 else f' REV {rev}')} AS THE GAME DRAWS THEM, BASE AND EVOLVED (Storm Eagles)  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size"
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        lights = [c['floorLight'] for c in cells]
        first = [
            (f"The game's own built page of {head_sha} (over main {main_sha}; under it the packer's head 179327d9 and the scene's 3bf2b9b0): the look is OFF the list of looks that wait and its frames are those of the common pack as the packer committed it, no scratch pack; stills by the page's own call; seed 20261202; a ride of the rules with the Storm Falcons as the starting weapon" + (", the knight under the contract's switch of a test (he is hurt and does not die: the plain ride died before the weapon evolved)." if kept else "."), DIM),
            ("AS TAKEN IN REV 3 (742cb148): each bird its own picture with the soft light at its outline, the Eagles' own violet lightning; the same dives at the same steps as the leaves of rev 1 and rev 2 of this floor and window. NOT IN THESE PICTURES: the birds that circle and the rise (the rules list neither apart: asked for kit/REQUESTS.md). THE TWIN, not shown: the same sha with the name back on the list (a scratch, never pushed), which draws the scene's thin white stand-in circle.", DIM),
        ] if rev >= 4 else None
        lines = [
            (f"The game's own built page, my head over main {main_sha} with the look's name off the list of looks that wait and {'its one frame' if rev == 1 else 'the frames of its three parts (fx-falcon, fx-eagle, fx-eaglebolt)'} laid in the common pack by the packer's own hands (a scratch, never pushed); stills by the page's own call; seed 20261202; a ride of the rules with the Storm Falcons as the starting weapon" + (", the knight under the contract's switch of a test (he is hurt and does not die: the plain ride died before the weapon evolved)." if kept else "."), DIM),
            (("" if rev == 1 else "REV 2: the Eagles fly as their own picture (one take) and call their own violet lightning (one take); each bird wears a pale edge made of its own outline by code; the trace has a halo. The same dives at the same steps as the leaf of rev 1 of this name. ") + "NOT IN THESE PICTURES: the birds that circle and the rise (the rules list neither apart: asked for kit/REQUESTS.md). THE TWIN, not shown: the same step in today's game, which draws a thin white stand-in circle for the dive, for its tell at the foe and for the lightning.", DIM),
            (f"Every cell is the window's own pixels about the place the rules list for the dive on that step, at no other scale; the leaf is a JPG for its size limit, the cells' own pixels are held by sha256 in {stem}.measures.json. The floor's light in these cells without the look (median, 0 to 255): {min(lights):.0f} to {max(lights):.0f}.", DIM),
            ("A row is ONE dive of one bird at six of its steps. Over each cell: the step and world tick the page stood at; bodies near the place; the foe's mark the place lies in; and what the STILL ITSELF measures against its twin, the same step drawn without the look:", DIM),
            (f"laid = pixels the look changes by more than {SEEN} of 255;  middle off = the middle of those not darker than the twin (no shadow, no stand-in circle of the twin) inside the circle that hits, against the rules' place lifted by the flight's height (0 wanted; the trace and the crackle are in it).", DIM),
            (PARTNER, INK),
        ]
        if first is not None:
            lines[0:2] = first
        lines[-1:-1] = [(t, INK) for t in SAID]
        for li, (t, ink) in enumerate(lines):
            dr.text((16, 62 + li * 32), t, font=fit_text(dr, t, FONT, 22, W - 32), fill=ink)
        for ri, (form, case) in enumerate(rows):
            line = sorted([c for c in cells if c['form'] == form and c['case'] == case], key=lambda c: c['n'])
            y = head + ri * (strip + ch + gap)
            for c in line:
                x = COLS.index(c['col']) * (cw + gap)
                d = c['dive']
                what = COL_WORDS[c['col']] + (' and the lightning' if form == 'evolved' and c['col'] == 'strike-first' else '')
                l1 = f"{'BASE' if form == 'base' else 'EVOLVED'} · {CASE_WORDS[case]} · {what}"
                marks = ', '.join(sorted({m[0] for m in c['marks']}))
                l2 = f"step {c['step']}, tick {c['tick']} · rank {c['rank']} · {c['pxPerL']:.1f} px a L · bodies near {c['near']}" + (f" · in the mark of {marks}" if marks else '')
                m = c['measured']
                if m['read'] is None:
                    l3 = f"MEASURED: {c['laidPx']} px laid (no place claimed: the bird let go flies on)"
                elif m['read']:
                    l3 = f"MEASURED: {c['laidPx']} px laid; middle off {m['offsetPx']:.1f} px ({m['offset'][0]:+.1f}, {m['offset'][1]:+.1f})"
                elif 'offsetPx' in m:
                    l3 = f"MEASURED: FAINT OR COVERED, not read for the place: raw offset {m['offsetPx']:.1f} px ({m['offset'][0]:+.1f}, {m['offset'][1]:+.1f}) from {m['inCircle']} of {m['birdSolidPx']:.0f} px"
                else:
                    l3 = f"MEASURED: FAINT OR COVERED, not read for the place: no pixel laid in the circle ({c['laidPx']} px laid in the cell)"
                dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, cw - 12), fill=INK)
                dr.text((x + 6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 46), l3, font=fit_text(dr, l3, FONT, 15, cw - 12), fill=INK if m['read'] is not False else WARN)
                im.paste(Image.fromarray(c['_rgb']), (x, y + strip))
        what = f"Storm Falcons{'' if rev == 1 else (' from the pack' if rev >= 4 else f' rev {rev}')} in the game, base and evolved, {FLOOR_NAME[level]}, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}"
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - {what} - main {main_sha} - {W}x{H}.jpg"
        os.replace(tmp, os.path.join(out, name))
        back = Image.open(os.path.join(out, name))
        if back.size != (W, H):
            raise SystemExit(f'falcon sheet: {name} is {back.size}, not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'cells': len(cells), 'level': level, 'window': window,
                       'floorLight': [min(lights), max(lights)]})
        print(f"falcon sheet: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(cells)} cells")
    for c in records:
        del c['_rgb']
    json.dump({'main': main_sha, **({'head': head_sha} if head_sha else {}), 'pages': pages, 'partner': PARTNER, 'named': n, 'seen': SEEN, 'leaves': leaves,
               'covered': {w: [sum(f), len(f)] for w, f in covered.items()}, 'offsets': offsets, **({'edge': edge} if edge is not None else {}),
               'fewestPxUnlikeTheTwin': min(c['differPx'] for c in records), 'cells': records}, open(os.path.join(out, stem + '.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
