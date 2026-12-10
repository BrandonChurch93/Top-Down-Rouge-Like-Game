#!/usr/bin/env python3
"""THE RIME GLAIVE'S TRACE, BUILT TODAY BESIDE THE SLIVER: one sheet of the GAME'S painter (src/world/effects/glaive.ts)
on the dev page's ride (the lead's ruling of Dec 6, 2026, 5:22 AM MT: "each stroke a sliver pointed at both ends (widest
at its middle, no square end), a pale core in the blade's own deep blue, fading toward the tail; NO black edge. If the
pale floor of land 5 eats it, the deep blue grows, not a box. ONE sheet before it rides: built today beside the sliver,
palest floor of land 5 and darkest of land 1, computer and upright phone, 100 and 300 percent."). NO TAKE.

  DK_MAIN=<the main the branch that made the stills holds> python3 -u assets-src/fx-glaive/sheet_sliver.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/sliver_look (to be looked at before the faults are written)

The stills: src/world/effects/dev/still.mjs --keys, one still a run: `glaiveOt26R` at tick 616 of level 3 of land 5 and
`glaiveOt26L` at tick 1200 of level 3 of land 1, each with the painter AS BUILT TODAY (the branch at 6e77c162: bars
0.06 L wide over a 1 px dark edge), with THE SLIVER (the working tree of this script's commit), and with nothing laid
(--bare). THE STAND-IN IS THE PAGE'S: no ride of the page's rider reaches the glaive's card, so the page lays the rules'
own circle with the data's numbers 26 ticks after its throw and writes `size2` 1 and `angle` into the item as the scene
will from T52 (the contract's line (B)).

The script PROVES that the two stills of a pair differ and that each differs from its bare twin, and MEASURES ON THE
DRAWN STILLS, against the bare one: where each whole sliver begins and ends on the row the glaive's middle flew along
against where the painter's picks put it (its middle's offset, 0 wanted; its paint as long as from tip to tip at
the most and as from where it is 1 px across at the least: a point narrower than a pixel may not be drawn); how many rows the strongest whole sliver is across at
five places along it (pointed at both ends, widest at its middle); the paint at its middle and between its heart and
its edge; and how many px of the trace are darker than both the floor under them and the blade's deep blue (a dark
edge: some today, 0 for the sliver). It reads every size of the game by name and the picks from glaive.ts itself.
"""
import json
import os
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402  the sheet's frame, the cap, the line every sheet carries

ROOT = S.ROOT
SEEN = 9          # a pixel is the paint's where a channel of it is this far from the bare still's (of 255)
ALLOW_PX = 1.5    # a measured size or place may stand this far from the wanted (a pixel's rounding at each end)
DARKER = 12       # a pixel is a dark edge's where it is this much darker (of 255, by luminance) than both the floor under it and the deep blue
AGE = 26
LUM = np.array([0.2126, 0.7152, 0.0722])
# (land's words, level, tick, key, the side of the knight the glaive flies to, the stills' folders: today, the sliver, bare; the bare still's file ending)
PLACES = [
    ('LAND 5, ITS PALEST FLOOR (a pale oval of the land\'s floor as it stands on this main: flat tones, no painted floor yet)', '5.3', 616, 'glaiveOt26R', 1,
     {'wide': ('sl_today_w5', 'sl_v3_w5', 'sl_bare_w5'), 'phoneUpright': ('sl_today_p5', 'sl_v3_p5', 'sl_bare_p5')}),
    ('LAND 1, ITS DARKEST GROUND ON THIS RIDE (the dark grass; of the 16 moments tried, 60 ticks apart, the strip the trace lies on is darkest here)', '1.3', 1200, 'glaiveOt26L', -1,
     {'wide': ('sl_today_w1', 'sl_v3_w1', 'tr_w1_bare'), 'phoneUpright': ('sl_today_p1', 'sl_v3_p1', 'tr_p1_bare')}),
]
WINDOWS = [('wide', 'computer'), ('phoneUpright', 'upright phone')]


def pick(name):
    """A pick of glaive.ts by its name, read from the file itself."""
    m = re.search(r'^\s+' + name + r': ([0-9./ ]+),', (ROOT / 'src/world/effects/glaive.ts').read_text(), re.M)
    if not m:
        S.die(f'glaive.ts holds no pick `{name}`')
    return float(eval(m.group(1), {'__builtins__': {}}))  # a number or a share written as a / b


def still(folder, window, tick, bare=False):
    j = json.loads((S.WORK / folder / f'keys-{window}{"-bare" if bare else ""}.json').read_text())
    s = next((x for x in j['stills'] if x['tick'] == tick), None)
    if s is None or not (ROOT / s['file']).exists():
        S.die(f'{folder}: no still of tick {tick}')
    return s, np.array(Image.open(ROOT / s['file']).convert('RGB'))


def runs_of(row, x0):
    out, start = [], None
    for i, on in enumerate(list(row) + [False]):
        if on and start is None:
            start = i
        if not on and start is not None:
            out.append((start + x0, i + x0))
            start = None
    return out


def measure(pic, bare, s, side, sliver):
    """The trace on the DRAWN still. `side`: 1 the glaive flies to the right of the knight, -1 to the left."""
    k = s['rider']['pxPerL']
    shape = s['laid'][0]['shape']
    gx = s['rider']['px'] + (shape['x'] - s['rider']['x']) * k
    gy = s['rider']['py'] + (shape['y'] - s['rider']['y']) * k
    kx = gx - side * AGE * STEP * k                      # the knight's place of the tick it was laid (the page lays it AGE steps from him)
    cy = gy - S.setting('shot_flight_height_L') * LOW * k
    seen = np.abs(pic.astype(np.int16) - bare.astype(np.int16)).max(axis=2) >= SEEN
    r = shape['r'] * k
    # the band the trace lies in: from past the pick's length of the saddle's rise (on the lane) to the glaive's hit circle
    b0, b1 = sorted((int(round(kx + side * EASE * k)), int(round(gx - side * (r + 2)))))
    half = int(round(0.12 * k))
    c = int(round(cy))
    band = seen[c - half:c + half + 1, b0:b1]
    got = {'pxPerL': round(k, 3), 'glaiveGround': [round(gx, 2), round(gy, 2)], 'rowOfTheTrace': round(cy, 2), 'seenPxInTheBand': int(band.sum())}
    # a dark edge: paint darker than both the floor under it and the blade's deep blue
    lum, floor = pic[c - half:c + half + 1, b0:b1] @ LUM, bare[c - half:c + half + 1, b0:b1] @ LUM
    got['pxDarkerThanTheFloorAndTheDeepBlue'] = int((band & (lum < np.minimum(floor, DEEP @ LUM) - DARKER)).sum())
    rows = np.nonzero(band.any(axis=1))[0]
    got['rowsAcrossAll'] = int(rows.max() - rows.min() + 1) if rows.size else 0
    if not sliver:
        runs = runs_of(seen[c - 1:c + 2, b0:b1].any(axis=0), b0)
        got['runsOnTheRow'] = len(runs)
        return got
    # THE SLIVERS wanted whole in the band: stroke n flew from n * every to n * every + on ticks after the throw
    wanted = []
    n = 0
    while n * EVERY < AGE:
        a0, a1 = n * EVERY, min(n * EVERY + ON, AGE)
        old = AGE - a1
        x0, x1 = sorted((kx + side * a0 * STEP * k, kx + side * a1 * STEP * k))
        if old < TICKS and a1 - a0 >= ON - 1e-9 and x0 >= b0 - 0.5 and x1 <= b1 + 0.5:
            wanted.append({'n': n, 'from': round(x0, 2), 'to': round(x1, 2), 'alpha': round(1 - old / TICKS, 3)})
        n += 1
    runs = runs_of(seen[c - 1:c + 2, b0:b1].any(axis=0), b0)
    got['sliversWantedWhole'], got['runsOnTheRow'] = len(wanted), len(runs)
    worst = 0.0
    for w in wanted:
        near = [q for q in runs if q[1] > w['from'] and q[0] < w['to']]
        if len(near) != 1:
            S.die(f'{s["file"]}: {len(near)} runs of paint where sliver {w["n"]} is wanted ({w}); runs {runs}')
        w['seenFrom'], w['seenTo'] = near[0]
        # a point narrower than a pixel is not drawn: the paint is wanted from where the sliver is 1 px across
        thin = (w['to'] - w['from']) / 2 / (TRACE * k)
        w['onePxAcrossFrom'], w['onePxAcrossTo'] = round(w['from'] + thin, 2), round(w['to'] - thin, 2)
        w['middleOffPx'] = round((near[0][0] + near[0][1]) / 2 - (w['from'] + w['to']) / 2, 2)
        w['longSeen'], w['longFromOnePxAcross'], w['longTipToTip'] = near[0][1] - near[0][0], round(w['to'] - w['from'] - 2 * thin, 2), round(w['to'] - w['from'], 2)
        if not (w['longFromOnePxAcross'] - ALLOW_PX <= w['longSeen'] <= w['longTipToTip'] + ALLOW_PX):
            S.die(f'{s["file"]}: sliver {w["n"]} is {w["longSeen"]} px of paint long; between {w["longFromOnePxAcross"]} (where it is 1 px across) and {w["longTipToTip"]} (tip to tip) wanted')
        worst = max(worst, abs(w['middleOffPx']))
    got['slivers'], got['worstMiddleOffPx'] = wanted, round(worst, 2)
    # the strongest whole sliver: how many rows across at five places along it, and its paint
    first = max(wanted, key=lambda w: w['alpha'])
    across = []
    for share in (0.1, 0.3, 0.5, 0.7, 0.9):
        x = int(first['from'] + (first['to'] - first['from']) * share)
        on = np.nonzero(seen[c - 3 * half:c + 3 * half + 1, x])[0]
        across.append(int(on.max() - on.min() + 1) if on.size else 0)
    mid = int((first['from'] + first['to']) / 2)
    on = np.nonzero(seen[c - 3 * half:c + 3 * half + 1, mid])[0]
    row_mid = (on.min() + on.max()) / 2 + c - 3 * half
    wide = TRACE * k
    ring = int(round(wide * (1 + CORE) / 4))      # halfway between the heart's edge and the sliver's edge at its middle
    got['strongest'] = {'n': first['n'], 'alpha': first['alpha'], 'acrossAtTenths1_3_5_7_9': across, 'acrossWantedAtTheMiddle': round(wide, 2),
                        'longSeen': first['seenTo'] - first['seenFrom'], 'longWanted': round(first['to'] - first['from'], 2),
                        'middleRowOff': round(row_mid + 0.5 - cy, 2),
                        'paintAtTheMiddle': [int(v) for v in pic[int(round(row_mid)), mid]],
                        'paintBetweenHeartAndEdge': [int(v) for v in pic[int(round(row_mid)) - ring, mid]],
                        'floorAtTheMiddle': [int(v) for v in bare[int(round(row_mid)), mid]]}
    got['stripOfTheFloorLum'] = round(float((bare[c - half:c + half + 1, b0:b1] @ LUM).mean()), 1)
    return got


def piece(pic, s, side, times):
    """The piece shown: the trace and the glaive; at 100 percent with the knight in it, at 300 percent the trace and the glaive alone."""
    k = s['rider']['pxPerL']
    px, py = s['rider']['px'], s['rider']['py']
    if times == 1:
        x0, x1 = sorted((px - side * 0.9 * k, px + side * 4.2 * k))
        y0, y1 = py - 1.3 * k, py + 0.6 * k
    else:
        x0, x1 = sorted((px + side * 0.95 * k, px + side * 4.05 * k))
        y0, y1 = py - 0.62 * k, py + 0.24 * k
    c = pic[int(y0):int(y1), int(x0):int(x1)]
    return np.array(Image.fromarray(c).resize((c.shape[1] * times, c.shape[0] * times), Image.NEAREST)) if times != 1 else c


def main():
    global STEP, LOW, EASE, EVERY, ON, TICKS, TRACE, CORE, DEEP
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    speed = S.setting('w_glaive_speed_L_s')
    STEP = (speed[0] if isinstance(speed, list) else speed) / S.setting('sim_step_hz')
    LOW, EASE, EVERY, ON, TICKS, TRACE, CORE = (pick(n) for n in ('low', 'easeL', 'dashEvery', 'dashOn', 'traceTicks', 'traceL', 'traceCore'))
    deep = json.loads((HERE / 'pieces/deep.json').read_text())
    DEEP = np.array(deep['iceDeepRgb'], dtype=float)
    src = (ROOT / 'src/world/effects/glaive.ts').read_text()
    if f'deep: 0x{deep["iceDeepRgb"][0]:02x}{deep["iceDeepRgb"][1]:02x}{deep["iceDeepRgb"][2]:02x}' not in src or "'box'" in src.split('THE TRACE, on the way out alone')[1].split('THE CHIPS')[0]:
        S.die('glaive.ts is not the sliver\'s painter (the deep blue of pieces/deep.json, no box in the trace)')
    S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
    rows, measures, least, lines = [], {}, None, []
    for land, level, tick, key, side, folders in PLACES:
        for window, said in WINDOWS:
            f_today, f_sliver, f_bare = folders[window]
            st, today = still(f_today, window, tick)
            ss, sliver = still(f_sliver, window, tick)
            sb, bare = still(f_bare, window, tick, True)
            for a in (st, ss):
                if a['what'] != key or a['tick'] != sb['tick'] or abs(a['rider']['px'] - sb['rider']['px']) > 1e-6 or abs(a['rider']['x'] - sb['rider']['x']) > 1e-9:
                    S.die(f'{a["file"]}: not the bare twin\'s moment')
            if today.shape != sliver.shape or today.shape != bare.shape:
                S.die(f'{key} ({window}): the stills are not of one size')
            n_pair = int(np.any(today != sliver, axis=2).sum())
            n_today, n_sliver = int(np.any(today != bare, axis=2).sum()), int(np.any(sliver != bare, axis=2).sum())
            if not (n_pair and n_today and n_sliver):
                S.die(f'{key} ({window}): two stills set side by side are equal pixel for pixel ({n_pair}, {n_today}, {n_sliver})')
            least = min(n_pair, n_today, n_sliver) if least is None else min(least, n_pair, n_today, n_sliver)
            mt, ms = measure(today, bare, st, side, False), measure(sliver, bare, ss, side, True)
            g = ms['strongest']
            if ms['worstMiddleOffPx'] > ALLOW_PX:
                S.die(f'{key} ({window}): a sliver\'s middle stands {ms["worstMiddleOffPx"]} px from where the picks put it ({ALLOW_PX} allowed): {json.dumps(ms)}')
            a = g['acrossAtTenths1_3_5_7_9']
            if not (a[0] < a[1] < a[2] > a[3] > a[4]) or abs(a[2] - g['acrossWantedAtTheMiddle']) > ALLOW_PX or abs(g['middleRowOff']) > ALLOW_PX:
                S.die(f'{key} ({window}): the strongest sliver is not pointed at both ends and widest at its middle, or not at its size or row: {json.dumps(g)}')
            if ms['pxDarkerThanTheFloorAndTheDeepBlue'] != 0 or mt['pxDarkerThanTheFloorAndTheDeepBlue'] == 0:
                S.die(f'{key} ({window}): the dark edge: {mt["pxDarkerThanTheFloorAndTheDeepBlue"]} px today, {ms["pxDarkerThanTheFloorAndTheDeepBlue"]} for the sliver (some and none wanted)')
            pm, pe = np.array(g['paintAtTheMiddle'], dtype=float), np.array(g['paintBetweenHeartAndEdge'], dtype=float)
            if not (pm @ LUM > pe @ LUM and pe[2] > pe[0]):
                S.die(f'{key} ({window}): the heart is not paler than the blue round it, or the blue is not blue: {json.dumps(g)}')
            measures[f'land {level[0]} {window}'] = {'level': level, 'tick': tick, 'key': key, 'pxDifferTodayFromSliver': n_pair, 'pxDifferTodayFromBare': n_today, 'pxDifferSliverFromBare': n_sliver,
                                                     'today': mt, 'sliver': ms, 'rideAs': ss and json.loads((S.WORK / f_sliver / f'keys-{window}.json').read_text()).get('rideAs')}
            k = ss['rider']['pxPerL']
            hexo = lambda c: '#%02x%02x%02x' % tuple(c)  # noqa: E731
            lines.append(f'land {level[0]} {said} ({k:.1f} px a L): the floor under the trace {ms["stripOfTheFloorLum"]:.0f} of 255; {ms["sliversWantedWhole"]} whole slivers, every middle within {ms["worstMiddleOffPx"]:.2f} px of its place along the way (0 wanted, {ALLOW_PX} allowed); '
                         f'the strongest {a[0]}, {a[1]}, {a[2]}, {a[3]}, {a[4]} px across at 1, 3, 5, 7, 9 tenths of its length ({g["acrossWantedAtTheMiddle"]:.1f} wanted at the middle), {g["longSeen"]} px of paint long ({g["longWanted"]:.1f} tip to tip by the picks), its middle row off {g["middleRowOff"]:+.1f}; '
                         f'its paint {hexo(g["paintAtTheMiddle"])} at the heart and {hexo(g["paintBetweenHeartAndEdge"])} round it on a floor of {hexo(g["floorAtTheMiddle"])}; px of a dark edge: {mt["pxDarkerThanTheFloorAndTheDeepBlue"]} today, {ms["pxDarkerThanTheFloorAndTheDeepBlue"]} the sliver; '
                         f'{n_pair} px differ between the two')
            pics = [
                (f'BUILT TODAY, 100 percent of the still. Tick {tick}, `{key}`.', piece(today, st, side, 1)),
                ('THE SLIVER, 100 percent of the still. The same tick and key.', piece(sliver, ss, side, 1)),
                ('BUILT TODAY, 3 times as large, each pixel a square (to judge the paint; not a size of the game).', piece(today, st, side, 3)),
                ('THE SLIVER, 3 times as large, each pixel a square.', piece(sliver, ss, side, 3)),
            ]
            rows.append((f'{land}. {said.upper()}, {ss["width"]}x{ss["height"]}, the closer view ({S.setting("field_zoom_start")}), {k:.1f} px a L, level {level[2]} of land {level[0]}', pics))
    head = [
        f'Main {S.MAIN}. The dev page\'s own rider, seed 20261202; the glaive is the page\'s stand-in (the rules\' circle with the data\'s numbers, {AGE} ticks after its throw, its way told as the scene will tell it from T52); what is measured is read back from the DRAWN stills against their bare twins.',
        f'THE SLIVER\'S PICKS (src/world/effects/glaive.ts, GLAIVE): one every {EVERY:g} ticks of flight, {ON:g} ticks long tip to tip, {TRACE:g} L wide at its middle, its pale heart {CORE:g} of it both ways, thinning over {TICKS:g} ticks; '
        f'the deep blue #{int(DEEP[0]):02x}{int(DEEP[1]):02x}{int(DEEP[2]):02x} read off the blade in flight by assets-src/fx-glaive/deep.py. TODAY\'S: a bar every 3 ticks, 1.5 ticks long, 0.06 L wide over 1 px of dark each side. By code: no frame, no megabyte.',
        'MEASURED by this script: ' + ' | '.join(lines) + f'. The least two stills of a pair differ by: {least} px.',
        S.LINE,
    ]
    if S.LOOK:
        out = Path('/tmp/lvl/sliver_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            for jx, (cap, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'{i}-{jx}.png')
        print(json.dumps(measures, indent=1))
        print('\n'.join(head))
        return
    faults_file = HERE / 'faults' / 'sliver.txt'
    if not faults_file.exists():
        S.die(f'{faults_file} is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().splitlines() if l.strip()]
    name = 'Rime Glaive trace built today beside the sliver, palest floor of land 5 and darkest ground of land 1'
    im = S.build_sheet(f'DUSK KNIGHT, {name.upper()}', head, rows, faults)
    file, size = S.save(im, f'Dusk Knight - {name}, computer and upright phone at 100 and 300 percent - main {S.MAIN}')
    (S.OUT / 'sliver-measures.json').write_text(json.dumps({'sheet': file, 'bytes': size, 'main': S.MAIN, 'seenFrom': SEEN, 'allowPx': ALLOW_PX, 'darker': DARKER, 'measures': measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
