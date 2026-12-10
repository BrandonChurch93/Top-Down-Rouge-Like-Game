#!/usr/bin/env python3
"""RUNE STONES, THE SECOND SHEET: the take's stone (seen from straight above) laid by script, and the lead's ask of
Dec 6, 2:48 AM MT: "On your next sheet show both side by side: the stone drawn at the hit circle, and at two thirds
with the circle shown as the rim of its shadow; I rule on that sheet." With my pick as ruled the same minute: "the
trace short, broken and tinted toward violet (not the bell's), the flash smaller than the stone and gone in six steps".

  DK_MAIN=<the main the branch holds> python3 assets-src/fx-stone/sheet_take.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/stone_look2 (to be looked at before faults/take.txt is written)

THE DRAFT IS LAID BY THIS SCRIPT ON BARE STILLS OF THE DEV PAGE, not by the game's painter. It uses the first sheet's
own laying, walk and stills (sheet.py, imported, not changed), reads every size, speed and time of the game by name,
dies if a picture would be drawn larger than its file, proves every two stills of a row differ pixel for pixel, and
measures on the drawn picture each size it claims: both stones at both sizes in the four windows, and the rim.
"""
import importlib.util
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('stone_sheet', HERE / 'sheet.py')
T = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(T)
S = T.S

# THE DRAFT'S PICKS (looks; none a number of the game)
SMALL = 2 / 3        # the lead's "two thirds"
SPIN = T.SPIN        # turns a second, as on the first sheet
BITS = 3             # the trace: this many cut lengths of the bell's bolt
BIT_L = 0.2          # one length, in L
GAP_L = 0.12         # the gap between two, in L
BIT_FALL = (0.85, 0.6, 0.35)   # the strength of each, the stone's first
TOWARD_VIOLET = (176, 150, 255)   # the trace's tint (the bell's own bolt is white-blue)
FLASH_OF_STONE = 0.8   # the flash's radius as a multiple of the stone's hit radius: smaller than the stone
FLASH_IN = 0.65      # the flash draws in by this share of its size over its life, and keeps its colour
RIM_FILL = 0.2       # the shadow's disc: the strength of its black
RIM_LINE = 0.5       # and of its rim
RIM_PX = 1.5         # the rim's width at 100 percent


def disc(f, x, y, r):
    """The hit circle on the ground as a shadow: a faint dark disc of radius r with a darker rim. Drawn by the script (4 by 4 a pixel)."""
    R = int(math.ceil(r)) + 3
    n = 4
    m = Image.new('L', (2 * R * n, 2 * R * n), 0)
    d = ImageDraw.Draw(m)
    cx, cy = (x - math.floor(x) + R) * n, (y - math.floor(y) + R) * n
    d.ellipse((cx - r * n, cy - r * n, cx + r * n, cy + r * n), fill=round(255 * RIM_LINE))
    ri = (r - RIM_PX) * n
    d.ellipse((cx - ri, cy - ri, cx + ri, cy + ri), fill=round(255 * RIM_FILL))
    al = np.asarray(m.resize((2 * R, 2 * R), Image.BOX), dtype=np.float64)[:, :, None] / 255.0
    x0, y0 = int(math.floor(x)) - R, int(math.floor(y)) - R
    H, W = f.shape[:2]
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + 2 * R, W), min(y0 + 2 * R, H)
    if xa < xb and ya < yb:
        f[ya:yb, xa:xb] *= 1 - al[ya - y0:yb - y0, xa - x0:xb - x0]


def box_of(f, a):
    d = np.any(np.clip(np.round(f), 0, 255).astype(np.uint8) != a, axis=2)
    ys, xs = np.nonzero(d)
    if not len(xs):
        S.die('a thing laid changes no pixel')
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    hz = S.setting('sim_step_hz')
    radius = S.setting('w_runestones_radius_L')
    speed = S.setting('w_runestones_speed_L_s')[T.RANK - 1]
    count = S.setting('w_runestones_count')[T.RANK - 1]
    half_fan = S.setting('w_runestones_fan_deg')[count - 1]
    reach = S.setting('w_runestones_bounce_reach_L')
    box = S.setting('w_runestones_box_L')
    bounces = S.setting('w_runestones_bounces')[T.RANK - 1]
    life = round(S.setting('w_runestones_life_s') * hz)
    lift_l = S.setting('shot_flight_height_L') * T.LIFT
    area_cap = S.setting('area_mult_cap')
    zooms = S.setting('field_zoom_start_choices')
    bell_r_px = json.loads((T.ROOT / 'assets-src/fx-bell/part.json').read_text())['size']['px']

    index = json.loads((HERE / 'pieces/index-above.json').read_text())
    stones = []
    for name in ('above-a', 'above-b'):
        i = index['stones'][name]
        im = Image.open(HERE / i['file']).convert('RGBA')
        stones.append((name, im, (i['middle'][0] * im.width, i['middle'][1] * im.height), i['roundRadiusPx']))
    icon_i = json.loads((HERE / 'pieces/index.json').read_text())
    icon = Image.open(HERE / 'pieces/stone.png').convert('RGBA')
    icon_mid = (icon_i['middle'][0] * icon.width, icon_i['middle'][1] * icon.height)
    bolt = Image.open(T.ROOT / 'assets-src/fx-bell/pieces/bolt.png').convert('RGBA')
    strike = Image.open(T.ROOT / 'assets-src/fx-bell/pieces/strike.png').convert('RGBA')
    bb = bolt.getbbox()
    bolt_c, bolt_foot = bolt.crop(bb), (bolt.width / 2 - bb[0], bolt.height / 2 - bb[1])
    sb = strike.getbbox()
    strike_c, strike_mid = strike.crop(sb), (strike.width / 2 - sb[0], strike.height / 2 - sb[1])
    bit_h = bolt_c.height // BITS
    bits = [bolt_c.crop((0, bolt_c.height - (j + 1) * bit_h, bolt_c.width, bolt_c.height - j * bit_h)) for j in range(BITS)]

    def wh(n, k, share=1.0):
        _, im, _, rr = stones[n]
        s = share * radius * k / rr
        return im.width * s, im.height * s

    measures, rows, sizes = [], [], []
    for window, name, folder in T.WINDOWS4:
        s, a, _ = T.bare_of(window, folder)
        k = s['rider']['pxPerL']
        px, py = s['rider']['px'], s['rider']['py'] - 3 * k
        got = {'window': window, 'width': s['width'], 'height': s['height'], 'pxPerL': k}
        for n, (sname, im, mid, rr) in enumerate(stones):
            for share, key in ((1.0, 'hit'), (SMALL, 'twoThirds')):
                sx, sy = wh(n, k, share)
                f = a.astype(np.float64)
                T.lay(f, im, mid, px, py, sx, sy)
                x0, y0, x1, y1 = box_of(f, a)
                g = {'askedPx': [round(sx, 1), round(sy, 1)], 'drawnPx': [x1 - x0, y1 - y0],
                     'offPx': [round((x0 + x1) / 2 - (px - mid[0] * sx / im.width + sx / 2), 2), round((y0 + y1) / 2 - (py - mid[1] * sy / im.height + sy / 2), 2)]}
                if abs(g['drawnPx'][0] - sx) > 2 or abs(g['drawnPx'][1] - sy) > 2 or max(abs(v) for v in g['offPx']) > 1:
                    S.die(f'{window} {sname} {key}: the stone as drawn is not the size or at the place asked: {g}')
                got[f'{sname} {key}'] = g
            big = [round(v * (zooms[1] / min(zooms)) * area_cap, 1) for v in wh(n, k)]
            if big[0] > im.width or big[1] > im.height:
                S.die(f'{window}: {sname} at its largest is drawn larger than its file: {big}')
            got[f'{sname} largestPx'] = big
        # the rim, alone, on the drawn picture
        f = a.astype(np.float64)
        disc(f, px, py, radius * k)
        x0, y0, x1, y1 = box_of(f, a)
        got['rim'] = {'askedRadiusPx': round(radius * k, 2), 'drawnWidthPx': x1 - x0, 'drawnHeightPx': y1 - y0, 'offPx': [round((x0 + x1) / 2 - px, 2), round((y0 + y1) / 2 - py, 2)]}
        if abs((x1 - x0) / 2 - radius * k) > 1.5 or abs((y1 - y0) / 2 - radius * k) > 1.5 or max(abs(v) for v in got['rim']['offPx']) > 1:
            S.die(f'{window}: the rim as drawn is not the hit circle: {got["rim"]}')
        sizes.append((name, got))
        measures.append(got)

    def draw(a, k, paths, t, share=1.0, rim=False, trace=True, flash=True, lifted=True, only=None, piece=None):
        f = a.astype(np.float64)
        lift = lift_l * k if lifted else 0.0
        for n, (path, corners) in enumerate(paths):
            if t >= len(path) or (only is not None and n != only):
                continue
            x, y, way = path[t]
            _, im, mid, _ = stones[n] if piece is None else piece
            sx, sy = wh(n, k, share) if piece is None else (icon.width * radius * k / icon_i['roundRadiusPx'], icon.height * radius * k / icon_i['roundRadiusPx'])
            turn = SPIN * 2 * math.pi * t / hz + n * 2.1
            if rim:
                disc(f, x, y, radius * k)
            elif lifted:
                T.lay(f, im, mid, x, y, sx, sy, turn, T.SHADOW, tint=(0, 0, 0))
            if trace:
                since = min([t - c[0] for c in corners if c[0] <= t] + [t + 1]) * speed / hz * k
                d = share * radius * k * 0.85
                for j in range(BITS):
                    far = d + BIT_L * k
                    if far > since:
                        break
                    bw = bits[j].width * BIT_L * k / bits[j].height * 0.6
                    for add, al in ((False, 0.8), (True, 0.4)):
                        T.lay(f, bits[j], (bolt_foot[0], bits[j].height), x - math.cos(way) * d, y - lift - math.sin(way) * d, bw, BIT_L * k, way - math.pi / 2, al * BIT_FALL[j], tint=TOWARD_VIOLET, add=add)
                    d = far + GAP_L * k
            T.lay(f, im, mid, x, y - lift, sx, sy, turn)
        if flash:
            for n, (path, corners) in enumerate(paths):
                if only is not None and n != only:
                    continue
                for ct, cx, cy, way, _ in corners:
                    age = t - ct
                    if age < 0 or age >= T.FLASH_TICKS:
                        continue
                    left = 1 - age / T.FLASH_TICKS
                    fs = FLASH_OF_STONE * radius * k * (1 - FLASH_IN * age / T.FLASH_TICKS) / bell_r_px
                    for add, al in ((False, 0.9 * (0.6 + 0.4 * left)), (True, 0.6 * left)):
                        T.lay(f, strike_c, strike_mid, cx, cy - lift, strike_c.width * fs, strike_c.height * fs, 0.6 * (ct % 7), al, add=add)
                    tl = T.TICK_L * k
                    T.lay(f, bolt_c, bolt_foot, cx + math.cos(way) * tl, cy - lift + math.sin(way) * tl, bolt_c.width * tl / bolt_c.height * 0.45, tl, way - math.pi / 2, 0.95 * left ** 0.5, tint=T.VIOLET)
        return np.clip(np.round(f), 0, 255).astype(np.uint8)

    def cut(c, x, y, hw, hh, scale=1):
        H, W = c.shape[:2]
        x0 = int(min(max(round(x) - hw, 0), W - 2 * hw))
        y0 = int(min(max(round(y) - hh, 0), H - 2 * hh))
        p = c[y0:y0 + 2 * hh, x0:x0 + 2 * hw]
        return np.asarray(Image.fromarray(p).resize((p.shape[1] * scale, p.shape[0] * scale), Image.NEAREST)) if scale != 1 else p

    starts = {}
    for window, name, folder in (T.WINDOWS4[0], T.WINDOWS4[2]):
        starts[window] = len(rows)
        s, a, ride = T.bare_of(window, folder)
        k = s['rider']['pxPerL']
        r = s['rider']
        paths = T.walk(s, k, speed, radius, reach, box, hz, bounces, half_fan, life)
        every = sorted(c for _, cs in paths for c in cs)
        inside = [c for c in every if 20 < c[1] < s['width'] - 20 and 20 < c[2] < s['height'] - 20]
        foe = next((c for c in inside if c[4] == 'foe'), None)
        if not inside or foe is None:
            S.die(f'{window}: the walk meets no corner at a foe inside the window: {every}')
        if window == 'wide':
            take = Image.open(HERE / index['original']).convert('RGBA')
            first = [(f'THE TAKE, the tool\'s file whole, shown at HALF its size ({take.width}x{take.height} px; gpt_image_2_6_flare; sha256 {index["sha256"][:12]}...; the icon\'s cut passed in for its design). WORKING PICTURE, not approved. The two cuts: {stones[0][1].width}x{stones[0][1].height} and {stones[1][1].width}x{stones[1][1].height} px, no pixel repainted or scaled.', S.on_grey(take, 0.5))]
            rows.append(('THE TAKE: one flat stone seen from straight above, twice (two outlines for the two stones of a throw)', first))
            for label, piece in (('THE ICON\'S STONE (the first sheet)', ('icon', icon, icon_mid, icon_i['roundRadiusPx'])), ('THE TAKE\'S STONE (the left one)', None)):
                turns = []
                for i in range(8):
                    f = a[int(r['py']) - 300:int(r['py']) - 210, int(r['px']) - 45:int(r['px']) + 45].astype(np.float64)
                    if piece is None:
                        sx, sy = wh(0, k)
                        T.lay(f, stones[0][1], stones[0][2], 45, 45, sx, sy, i * math.pi / 4)
                    else:
                        sc = radius * k / piece[3]
                        T.lay(f, piece[1], piece[2], 45, 45, piece[1].width * sc, piece[1].height * sc, i * math.pi / 4)
                    turns.append((f'{i * 45} deg', np.asarray(Image.fromarray(np.clip(np.round(f), 0, 255).astype(np.uint8)).resize((270, 270), Image.NEAREST))))
                S.differ(turns, 'turns')
                rows.append((f'COMPUTER: {label} TURNED WHOLE, at the hit circle\'s size, each pixel 3 by 3', turns))
        # THE PAIR the lead asked for, in flight and at a foe
        for t, where, at in ((24, 'IN FLIGHT (24 ticks after the throw)', None), (foe[0] + 1, 'THE TICK AFTER THE FIRST CORNER AT A FOE inside the window', foe)):
            n_at = 0 if at is None else next(n for n, (_, cs) in enumerate(paths) if at in cs)
            x, y, _ = paths[n_at][0][t]
            if at is None:
                x, y = (paths[0][0][t][0] + paths[1][0][t][0]) / 2, (paths[0][0][t][1] + paths[1][0][t][1]) / 2
            y -= 0.35 * k   # the cell's middle: between the lifted stones and their shadows
            hit = draw(a, k, paths, t)
            two = draw(a, k, paths, t, share=SMALL, rim=True)
            pair = [(f'AT THE HIT CIRCLE ({radius} L, w_runestones_radius_L), its own shape as its shadow. 100 percent.', cut(hit, x, y, 190, 150)),
                    (f'AT TWO THIRDS, the hit circle shown as the rim of its shadow. 100 percent.', cut(two, x, y, 190, 150)),
                    ('At the hit circle, each pixel 3 by 3.', cut(hit, x, y, 95, 75, 3)),
                    ('At two thirds with the rim, each pixel 3 by 3.', cut(two, x, y, 95, 75, 3))]
            S.differ(pair[:2], f'{window} pair {t}')
            S.differ(pair[2:], f'{window} pair near {t}')
            g = dict(sizes)[name]
            rows.append((f'{name.upper()}: THE TWO SIZES SIDE BY SIDE, {where}. MEASURED on the drawn picture in this window: the left stone {g["above-a hit"]["drawnPx"][0]}x{g["above-a hit"]["drawnPx"][1]} px at the hit circle, '
                         f'{g["above-a twoThirds"]["drawnPx"][0]}x{g["above-a twoThirds"]["drawnPx"][1]} px at two thirds; the rim {g["rim"]["drawnWidthPx"]} px across ({2 * g["rim"]["askedRadiusPx"]:.1f} asked)', pair))
        moments = [(6, 'just thrown'), (24, 'in flight: the trace in three cut lengths'), (inside[0][0] + 1, f'the tick after the first corner inside the window ({"a foe" if inside[0][4] == "foe" else "the box\'s edge"}): the flash whole'),
                   (inside[0][0] + 4, 'three ticks on: the flash drawn in, the trace begun anew')]
        whole, near = [], []
        for t, what in moments:
            c = draw(a, k, paths, t)
            moved = int(np.any(c != a, axis=2).sum())
            if not moved:
                S.die(f'{window} tick {t}: the draft changes no pixel of the bare still')
            measures.append({'window': window, 'tick': t, 'what': what, 'movedPx': moved})
            hw, hh = (380, 205) if window == 'wide' else (340, 250)
            mx = (paths[0][0][t][0] + r['px']) / 2 if t <= 24 else inside[0][1]
            my = r['py'] if t <= 24 else (inside[0][2] + r['py']) / 2
            if window != 'wide' and t > 24:
                mx, my = inside[0][1], inside[0][2]
            whole.append((f'{t} ticks after the throw: {what}. {moved} px differ from the bare still.', cut(c, mx, my, hw, hh)))
            fx, fy = (inside[0][1], inside[0][2]) if t > 24 else (paths[0][0][t][0] + 30, (paths[0][0][t][1] + paths[1][0][t][1]) / 2)
            near.append((f'{t} ticks: 3 by 3.', cut(c, fx, fy - lift_l * k / 2, 75, 60, 3)))
        S.differ(whole, f'{window} moments')
        S.differ(near, f'{window} near')
        rows.append((f'{name.upper()} {s["width"]}x{s["height"]}, the closer view, {k:.1f} px a L STATED by the page: FOUR MOMENTS OF ONE THROW at the hit circle\'s size, 100 percent; the page\'s own rider, level 1.5, seed 20261202, tick {s["tick"]}; rank {T.RANK}', whole))
        rows.append((f'{name.upper()}: THE SAME FOUR MOMENTS, each pixel 3 by 3 (no smoothing)', near))

    if S.LOOK:
        out = Path('/tmp/lvl/stone_look2')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:260])
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'  row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c[:160]}')
        print(json.dumps(sizes)[:3000])
        return
    faults_file = HERE / 'faults' / 'take.txt'
    if not faults_file.exists():
        S.die('faults/take.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    A, B = stones[0][1], stones[1][1]
    head = [f'THE STONE\'S DRAWN SIZE beside the cuts\' own {A.width}x{A.height} px (left) and {B.width}x{B.height} px (right), at the closer view, MEASURED on the drawn picture; at the hit circle, then at two thirds, then the largest the game can ask (the closest start view {min(zooms)} and Area at its cap {area_cap}; STATED, by sum): '
            + '; '.join(f'{name} {g["width"]}x{g["height"]}: left {g["above-a hit"]["drawnPx"][0]}x{g["above-a hit"]["drawnPx"][1]}, {g["above-a twoThirds"]["drawnPx"][0]}x{g["above-a twoThirds"]["drawnPx"][1]}, at most {g["above-a largestPx"][0]:.0f}x{g["above-a largestPx"][1]:.0f}; '
                        f'right {g["above-b hit"]["drawnPx"][0]}x{g["above-b hit"]["drawnPx"][1]}, {g["above-b twoThirds"]["drawnPx"][0]}x{g["above-b twoThirds"]["drawnPx"][1]}, at most {g["above-b largestPx"][0]:.0f}x{g["above-b largestPx"][1]:.0f}' for name, g in sizes)
            + '. In no window is a picture drawn larger than its file; the script refuses to lay one that would be.',
            S.LINE,
            f'Made by assets-src/fx-stone/sheet_take.py on bare stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). THE DRAFT IS LAID BY THE SCRIPT, NOT BY THE GAME\'S PAINTER: no line of src/world/effects/ draws a stone yet. ONE TAKE (the stone seen from above; assets-src/fx-stone/RECIPE.md). '
            f'The trace is {BITS} cut lengths of the Thunder Bell\'s kept bolt tinted toward violet, the flash its kept strike at {FLASH_OF_STONE} of the stone\'s hit radius, drawing in over {T.FLASH_TICKS} ticks; the rim is drawn by the script. THE PATHS ARE THE SHEET\'S OWN WALK by the plan\'s words, not the rules\' flight. Flat ground of the dev level, the horse without the knight.',
            'THE LEAD, Dec 6, 2:48 AM MT: "On your next sheet show both side by side: the stone drawn at the hit circle, and at two thirds with the circle shown as the rim of its shadow; I rule on that sheet."',
            'MEASURED by this script before the sheet was written: every two stills of a row differ pixel for pixel and every moment differs from the bare still; each stone alone as drawn is the size asked within 2 px and at the place asked within 1 px in all four windows, at both sizes (the left stone\'s offsets at the hit circle: '
            + ', '.join(f'{g["above-a hit"]["offPx"][0]:+} and {g["above-a hit"]["offPx"][1]:+} px on the {name}' for name, g in sizes) + '; 0 wanted); the rim alone as drawn: '
            + ', '.join(f'{g["rim"]["drawnWidthPx"]}x{g["rim"]["drawnHeightPx"]} px of {2 * g["rim"]["askedRadiusPx"]:.1f} on the {name}' for name, g in sizes) + '. All numbers: proof/stone-take-measures.json.']
    sheets = []
    order = list(starts)
    label = dict((w, nm) for w, nm, _ in T.WINDOWS4)
    for n, window in enumerate(order):
        mine = rows[starts[window]:starts[order[n + 1]] if n + 1 < len(order) else len(rows)]
        other = ', '.join(label[w] for w in order if w != window)
        im = S.build_sheet(f'DUSK KNIGHT. RUNE STONES: THE TAKE\'S STONE, AND THE TWO SIZES SIDE BY SIDE; A DRAFT LAID BY SCRIPT, BEFORE THE BUILD. THE {label[window].upper()} (the {other}: its own sheet, made by the same run)', head, mine, faults)
        fname, size = S.save(im, f'Dusk Knight - Rune Stones the stone of the take, at the hit circle beside two thirds with the rim, {label[window]} at the closer view - main {S.MAIN}')
        sheets.append({'sheet': fname, 'bytes': size})
    (S.OUT / 'stone-take-measures.json').write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'take': index, 'measures': measures}, indent=1) + '\n')
    for name, g in sizes:
        print(name, json.dumps(g)[:400])


if __name__ == '__main__':
    main()
