#!/usr/bin/env python3
"""RUNE STONES, THE FOURTH SHEET: THE BOUNCE AS BUILT, laid by the GAME'S painters (src/world/effects/stones.ts:
stoneBounce, runeStone with its trace) on the dev page's ride, on the computer at the start view of the data
(the lead's row of Dec 6, 5:14 PM MT: "the next open row of the mappers list, red first"; the sheet's picks,
sheet_take.py l.141 to l.180, RECIPE.md l.33 and l.44: the trace short and broken, the flash at the corner at
two thirds of the drawn stone, the violet-indigo tick of the new way).

  DK_MAIN=<the main the branch holds> python3 assets-src/fx-stone/sheet_bounce.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/stone_look4 (to be looked at before faults/bounce.txt is written)

ONE STONE of the dev page (the keys stoneCornerA<age>[W|N|T], src/world/effects/dev/dev.ts) `age` ticks after it
bounced at a corner beside the knight, of ONE ride, four stills a tick: T the stone alone (no way told, no
event); N the stone with its way told (the trace); the plain key, N and the rules' own event of the bounce
handed to the scene, which lists the ring itself (the flash); W the same with the new way written into the
ring by the page (the tick: a STAND-IN for the scene's line, which reads no way of the event on this main).
Then the same under Flashing reduced, Flashing off and Reduce Motion.

THE SCRIPT PROVES BEFORE IT WRITES: the stills of a tick are of one ride and differ nowhere but about the
corner; every two set side by side differ pixel for pixel; and MEASURES ON THE DRAWN STILLS, never from the
state: the flash's middle against the corner at the height a stone flies at; its width against the frame
laid; the tick's far end, near end and its side of the new way's line; the trace's far end behind the DRAWN
stone and its side of the line; under Flashing off that the flash is NOT laid (0 pixels, wanted) and under
reduced that it is paint alone and no brighter; under Reduce Motion that it does not draw in.
"""
import importlib.util
import json
import math
import os
import re
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('stone_sheet', HERE / 'sheet.py')
T = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(T)
S = T.S
ROOT = S.ROOT

WINDOW, SAID = 'wide', 'computer'
AGES = [(900, 0), (960, 2), (1020, 4), (1140, 6), (1200, 8), (1260, 9)]   # the tick of the ride each still is laid at, and the stone's ticks since its bounce
SET_AGES = [(900, 960, 0), (1020, 1140, 4), (1200, 1260, 8)]              # under a setting: the tick of the plain key, the tick of W, the age
SEEN = 9          # a pixel is the paint's where a channel of it is this far from the still beside it (of 255)
FAINT = 3         # the same for the trace, which is faint by its pick
BOX_L = 2.2       # the stills of a tick may differ only this near the corner, in L (the stone, its trace, the flash, the tick)
ALLOW_PX = 2.5    # a measured place may stand this far from the wanted (a spark is no circle; a pixel's rounding)
ALLOW_END_PX = 4.0   # a measured far end of a bolt (its foot)
ALLOW_NEAR_PX = 6.0  # a measured near end of the tick: the bolt's head thins to nothing there and falls under SEEN as it goes out


def game_words():
    """The pack's own frames of the bell and the painter's picks, read from the game's files (not typed here)."""
    js = r"""
import { join } from 'node:path';
import { ROOT, buildPart, readPart, sharpest } from '../../pipeline/art/pack.mjs';
const read = readPart(join(ROOT, 'assets-src', 'fx-bell'));
const b = buildPart(read.part, sharpest().pxPerL);
console.log(JSON.stringify({ sharpest: sharpest(), frames: b.frames.map((f) => ({ key: f.key, wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, w: f.img.width, h: f.img.height })) }));
"""
    p = ROOT / 'out/work/.bounce_words.mjs'
    p.write_text(js)
    try:
        out = subprocess.run(['node', str(p)], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    finally:
        p.unlink()
    words = json.loads(out.strip().splitlines()[-1])
    src = (ROOT / 'src/world/effects/stones.ts').read_text()

    def pick(name):
        m = re.search(r'^\s+' + name + r': ([0-9./ ]+),', src, re.M)
        if not m:
            S.die(f'stones.ts: the pick {name} is not found')
        return eval(m.group(1), {'__builtins__': {}})
    for name in ('share', 'low', 'ofStone', 'drawsIn', 'tickOfHit', 'bits', 'bitOfHit', 'gapOfHit', 'fromStone'):
        words[name] = pick(name)
    dev = (ROOT / 'src/world/effects/dev/dev.ts').read_text()
    m = re.search(r'^const STONE_CORNER: readonly \[number, number\] = \[(-?[0-9.]+), (-?[0-9.]+)\];\nconst STONE_CORNER_NEW_WAY = (-?[0-9.]+);', dev, re.M)
    if not m:
        S.die('dev.ts: the corner of the page\'s stone is not found')
    words['corner'], words['way'] = (float(m.group(1)), float(m.group(2))), float(m.group(3))
    m = re.search(r'^\s+spark: ([0-9.]+),', (ROOT / 'src/scenes/level/standin-style.ts').read_text(), re.M)
    if not m:
        S.die('standin-style.ts: the life of the scene\'s spark is not found')
    words['sparkTicks'] = math.ceil(float(m.group(1)) * S.setting('sim_step_hz') - 1e-9)
    words['strike'] = next(f for f in words['frames'] if f['key'].endswith('strike'))
    words['bolt'] = next(f for f in words['frames'] if f['key'].endswith('bolt'))
    return words


def stills(folder, bare=False):
    j = json.loads((S.WORK / folder / f'keys-{WINDOW}{"-bare" if bare else ""}.json').read_text())
    got = {}
    for s in j['stills']:
        got[(s['laidAt'], s['what'])] = s
    return got


def pic(s):
    return np.array(Image.open(ROOT / s['file']).convert('RGB'))


def one_ride(ss, where):
    a = ss[0]
    for b in ss[1:]:
        if b['tick'] != a['tick'] or abs(b['rider']['px'] - a['rider']['px']) > 1e-6 or abs(b['rider']['py'] - a['rider']['py']) > 1e-6 or abs(b['rider']['x'] - a['rider']['x']) > 1e-9:
            S.die(f'{where}: the stills are not of one ride at one tick')


def delta(a, b):
    return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2)


def only_near(d, cx, cy, k, where):
    """The two stills differ nowhere but within BOX_L of the corner: else they are not one state but for the thing set side by side."""
    r = int(BOX_L * k)
    far = d.copy()
    far[max(int(cy) - r, 0):int(cy) + r, max(int(cx) - r, 0):int(cx) + r] = 0
    n = int((far > 0).sum())
    if n:
        S.die(f'{where}: {n} pixels differ further than {BOX_L} L from the corner: the two stills are not one state')


def flash_of(d, cx, cy):
    """The flash on the drawn still: the pixels that differ between the still with the bounce and the still without."""
    m = d >= SEEN
    if not m.any():
        return None
    ys, xs = np.nonzero(m)
    w = d[ys, xs].astype(float)
    return {'px': int(m.sum()), 'middle': [round(float((xs * w).sum() / w.sum()) + 0.5, 2), round(float((ys * w).sum() / w.sum()) + 0.5, 2)],
            'off': [round(float((xs * w).sum() / w.sum()) + 0.5 - cx, 2), round(float((ys * w).sum() / w.sum()) + 0.5 - cy, 2)],
            'wide': int(xs.max() - xs.min() + 1), 'tall': int(ys.max() - ys.min() + 1), 'most': int(d.max())}


def along(d, ox, oy, way, least):
    """The pixels that differ, on the line from (ox, oy) along `way`: the far end, the near end, and how far the paint's middle lies off the line."""
    m = d >= least
    if not m.any():
        return None
    ys, xs = np.nonzero(m)
    ux, uy = math.cos(way), math.sin(way)
    p = (xs + 0.5 - ox) * ux + (ys + 0.5 - oy) * uy
    q = -(xs + 0.5 - ox) * uy + (ys + 0.5 - oy) * ux
    w = d[ys, xs].astype(float)
    return {'px': int(m.sum()), 'far': round(float(p.max()), 2), 'near': round(float(p.min()), 2), 'side': round(float((q * w).sum() / w.sum()), 2), 'widest': round(float(np.abs(q).max()), 2), 'most': int(d.max())}


def stone_of(d, gx, gy, r, lift, stone_r):
    """The DRAWN stone: its top in the columns through its middle half, its sides on the row through its wanted middle (above the plan's shadow)."""
    m = d >= SEEN
    c = int(round(gx))
    half = max(int(stone_r / 2), 2)
    lo, hi = int(math.floor(gy - lift - stone_r)) - 5, int(round(gy - lift))
    col = m[lo:hi, c - half:c + half + 1].any(axis=1)
    if not col.any():
        S.die(f'nothing is drawn at the stone laid at {gx:.1f}, {gy:.1f}')
    top = int(np.nonzero(col)[0].min()) + lo
    row = np.nonzero(m[int(round(gy - lift)), int(gx - 2 * r):int(gx + 2 * r)])[0]
    left, right = int(row.min()) + int(gx - 2 * r), int(row.max()) + 1 + int(gx - 2 * r)
    return {'top': top, 'topWanted': round(gy - lift - stone_r, 2), 'middle': [round((left + right) / 2, 2), round(top + (right - left) / 2, 2)], 'wide': right - left, 'wideWanted': round(2 * stone_r, 2)}


def at(p, x, y, half_w, half_h, times):
    x, y = int(round(x)), int(round(y))
    c = p[max(y - half_h, 0):y + half_h, max(x - half_w, 0):x + half_w]
    return np.array(Image.fromarray(c).resize((c.shape[1] * times, c.shape[0] * times), Image.NEAREST)) if times != 1 else c


def main():
    if not S.MAIN:
        S.die('say which main the stills were made on: DK_MAIN=<sha>')
    words = game_words()
    game, wset, bare = stills('sb_game'), stills('sb_w'), stills('sb_bare', True)
    lift_L = S.setting('shot_flight_height_L') * words['low']
    r_L = S.setting('w_runestones_radius_L')
    light_L = S.setting('w_bell_strike_radius_L')
    closest = min(S.setting('field_zoom_start_choices'))
    way = words['way']
    out = {'main': S.MAIN, 'window': WINDOW, 'picks': {n: words[n] for n in ('share', 'low', 'ofStone', 'drawsIn', 'tickOfHit', 'bits', 'bitOfHit', 'gapOfHit', 'fromStone')},
           'corner': words['corner'], 'newWay': way, 'sparkTicks': words['sparkTicks'], 'ages': {}, 'settings': {}}
    rows, worst = [], {'flash': 0.0, 'tickEnd': 0.0, 'tickSide': 0.0, 'traceEnd': 0.0, 'traceSide': 0.0, 'stone': 0.0, 'tickNear': 0.0}
    k = None
    lay_k = r_L * words['share'] * words['ofStone'] / light_L           # the strike's scale, as the painter lays it at the bounce's first tick
    trace_far_L = r_L * words['share'] * words['fromStone'] + words['bits'] * words['bitOfHit'] * r_L + (words['bits'] - 1) * words['gapOfHit'] * r_L
    tick_L = words['tickOfHit'] * r_L
    shown = {}
    for tick, age in AGES:
        sT, sN, sP, sW, sB = game[(tick, f'stoneCornerA{age}T')], game[(tick, f'stoneCornerA{age}N')], game[(tick, f'stoneCornerA{age}')], wset[(tick, f'stoneCornerA{age}W')], bare[(tick, f'stoneCornerA{age}T')]
        one_ride([sT, sN, sP, sW, sB], f'tick {tick}')
        k = sP['rider']['pxPerL']
        cx = sP['rider']['px'] + words['corner'][0] * k
        gy = sP['rider']['py'] + words['corner'][1] * k
        cy = gy - lift_L * k                                             # the flash's middle, wanted: the corner at the height a stone flies at
        pT, pN, pP, pW, pB = pic(sT), pic(sN), pic(sP), pic(sW), pic(sB)
        d_trace, d_flash, d_tick = delta(pN, pT), delta(pP, pN), delta(pW, pP)
        for d, name in ((d_trace, 'the trace'), (d_flash, 'the flash'), (d_tick, 'the tick')):
            only_near(d, cx, gy, k, f'tick {tick}, {name}')
        shape = sT['laid'][0]['shape']
        sx = sT['rider']['px'] + (shape['x'] - sT['rider']['x']) * k
        sy = sT['rider']['py'] + (shape['y'] - sT['rider']['y']) * k
        stone = stone_of(delta(pT, pB), sx, sy, shape['r'] * k, lift_L * k, shape['r'] * k * words['share'])
        worst['stone'] = max(worst['stone'], abs(stone['top'] - stone['topWanted']))
        spent = age / words['sparkTicks']
        got = {'tick': tick, 'pxPerL': k, 'corner': [round(cx, 2), round(gy, 2)], 'stone': stone, 'spentOfTheRing': round(spent, 3),
               'differ': {'traceVsNone': int((d_trace > 0).sum()), 'bounceVsNone': int((d_flash > 0).sum()), 'tickVsNone': int((d_tick > 0).sum())}}
        f = flash_of(d_flash, cx, cy)
        if spent < 1:
            if f is None:
                S.die(f'tick {tick}: the flash is not drawn {age} ticks after the bounce')
            f['wideWanted'] = round(words['strike']['wL'] * lay_k * (1 - words['drawsIn'] * spent) * k, 2)
            f['tallWanted'] = round(words['strike']['hL'] * lay_k * (1 - words['drawsIn'] * spent) * k, 2)
            worst['flash'] = max(worst['flash'], math.hypot(*f['off']))
            t = along(d_tick, cx, cy, way, SEEN)
            if t is None:
                S.die(f'tick {tick}: the tick of the new way is not drawn {age} ticks after the bounce')
            t['farWanted'] = round(tick_L * k, 2)
            worst['tickEnd'] = max(worst['tickEnd'], abs(t['far'] - t['farWanted']))
            worst['tickNear'] = max(worst['tickNear'], abs(t['near']))
            worst['tickSide'] = max(worst['tickSide'], abs(t['side']))
            got['flash'], got['tick'] = f, t
            got['tickOfRide'] = tick
        else:
            # the ring's life is spent: neither is laid, and the stills are equal pixel for pixel (said, not set side by side)
            if int((d_flash > 0).sum()) or int((d_tick > 0).sum()):
                S.die(f'tick {tick}: a flash or a tick is still drawn {age} ticks after the bounce, past the ring\'s life')
            got['flash'], got['tickOfRide'] = None, tick
        tr = along(d_trace, stone['middle'][0], stone['middle'][1], way + math.pi, FAINT)
        if tr is None:
            S.die(f'tick {tick}: the trace is not drawn')
        tr['farWanted'] = round(trace_far_L * k, 2)
        worst['traceEnd'] = max(worst['traceEnd'], abs(tr['far'] - tr['farWanted']))
        worst['traceSide'] = max(worst['traceSide'], abs(tr['side']))
        got['trace'] = tr
        out['ages'][str(age)] = got
        shown[age] = (pB, pT, pN, pP, pW, cx, gy, cy)
    # never larger than the frame the pack makes of it, at the closest start view in the sharpest window
    sharp = words['sharpest']['pxPerL'] / closest
    for f, scale in ((words['strike'], lay_k), (words['bolt'], None)):
        if scale is None:
            drawn = (tick_L / f['hL'] * f['wL'] * sharp, tick_L * sharp)   # the bolt laid to the tick's length (its width is thinned further by the pick)
        else:
            drawn = (f['wL'] * scale * sharp, f['hL'] * scale * sharp)
        if drawn[0] > f['w'] + 1e-9 or drawn[1] > f['h'] + 1e-9:
            S.die(f'{f["key"]} is drawn {drawn[0]:.1f}x{drawn[1]:.1f} px, larger than its frame of {f["w"]}x{f["h"]} px')
        out.setdefault('drawnAtSharpest', {})[f['key']] = [round(drawn[0], 1), round(drawn[1], 1), f['w'], f['h']]

    # the settings
    sets = {}
    for folder, name in (('sb_red', 'reduced'), ('sb_off', 'off'), ('sb_sr', 'reduceMotion')):
        ss = stills(folder)
        res = {}
        for tp, tw, age in SET_AGES:
            sN, sP, sN2, sW = ss[(tp, f'stoneCornerA{age}N')], ss[(tp, f'stoneCornerA{age}')], ss[(tw, f'stoneCornerA{age}N')], ss[(tw, f'stoneCornerA{age}W')]
            one_ride([sN, sP], f'{name}, tick {tp}')
            one_ride([sN2, sW], f'{name}, tick {tw}')
            kk = sP['rider']['pxPerL']
            cx, gy = sP['rider']['px'] + words['corner'][0] * kk, sP['rider']['py'] + words['corner'][1] * kk
            cx2, gy2 = sW['rider']['px'] + words['corner'][0] * kk, sW['rider']['py'] + words['corner'][1] * kk
            pN, pP, pN2, pW = pic(sN), pic(sP), pic(sN2), pic(sW)
            d_flash, d_both = delta(pP, pN), delta(pW, pN2)
            only_near(d_flash, cx, gy, kk, f'{name}, tick {tp}')
            only_near(d_both, cx2, gy2, kk, f'{name}, tick {tw}')
            f = flash_of(d_flash, cx, gy - lift_L * kk)
            t = along(d_both, cx2, gy2 - lift_L * kk, way, SEEN)
            res[str(age)] = {'flash': f, 'flashAndTick': t, 'differ': {'bounceVsNone': int((d_flash > 0).sum()), 'bounceWithItsWayVsNone': int((d_both > 0).sum())}}
            sets[(name, age)] = (pN, pP, pN2, pW, cx, gy, cx2, gy2)
        out['settings'][name] = res
    on = out['ages']
    red, off, rm = out['settings']['reduced'], out['settings']['off'], out['settings']['reduceMotion']
    for age in ('0', '4', '8'):
        if off[age]['differ']['bounceVsNone'] != 0:
            S.die(f'Flashing off, age {age}: a flash is laid ({off[age]["differ"]["bounceVsNone"]} pixels differ; 0 wanted)')
        if off[age]['flashAndTick'] is None:
            S.die(f'Flashing off, age {age}: the tick of the new way is not drawn')
        if red[age]['flash'] is None or red[age]['flash']['most'] > on[age]['flash']['most']:
            S.die(f'Flashing reduced, age {age}: the flash is not drawn, or is brighter than with Flashing on')
        if rm[age]['flash'] is None:
            S.die(f'Reduce Motion, age {age}: the flash is not drawn')
    out['worst'] = {n: round(v, 2) for n, v in worst.items()}

    # the rows
    hw, hh = int(1.45 * k), int(1.0 * k)
    def crop(p, cx, gy, times=2, w=hw, h=hh, dx=-0.35, dy=-0.35):
        return at(p, cx + dx * k, gy + dy * k, w, h, times)
    for age in (0, 2, 4, 6, 8):
        pB, pT, pN, pP, pW, cx, gy, cy = shown[age]
        g = on[str(age)]
        rows.append((f'{age} TICKS AFTER THE BOUNCE (tick {g["tickOfRide"]} of the ride), at 200 percent. MEASURED: the flash\'s middle {g["flash"]["off"][0]:+.2f}, {g["flash"]["off"][1]:+.2f} px off the corner at the stone\'s height (0 wanted), '
                     f'{g["flash"]["wide"]}x{g["flash"]["tall"]} px (its frame laid {g["flash"]["wideWanted"]}x{g["flash"]["tallWanted"]}, turned); the tick\'s far end {g["tick"]["far"]} px of {g["tick"]["farWanted"]}; '
                     f'the trace\'s far end {g["trace"]["far"]} px behind the drawn stone of {g["trace"]["farWanted"]}',
                     [('the stone alone, as on main (no way told)', crop(pT, cx, gy)), ('BUILT: the trace behind it (its way told)', crop(pN, cx, gy)),
                      ('BUILT: the flash at the corner (the scene\'s ring of this main: no way told)', crop(pP, cx, gy)), ('BUILT: the tick of the new way (STAND-IN: the page tells the ring its way)', crop(pW, cx, gy))]))
    pB, pT, pN, pP, pW, cx, gy, cy = shown[2]
    fw, fh = int(4.4 * k), int(2.2 * k)
    rows.append(('THE FIELD AT THE GAME\'S OWN SIZE (100 percent), 2 ticks after the bounce: the knight at the left, the corner right of him',
                 [('nothing laid', at(pB, cx - 1.7 * k, gy + 0.3 * k, fw, fh, 1)), ('BUILT: stone, trace, flash and tick', at(pW, cx - 1.7 * k, gy + 0.3 * k, fw, fh, 1))]))
    q = int(0.5 * k)
    p0, p4 = shown[0], shown[4]
    rows.append(('THE CORNER at 400 percent (each pixel four times, not smoothed)',
                 [('at the bounce\'s tick: no bounce told', at(p0[2], p0[5], p0[7], q, q, 4)), ('the flash', at(p0[3], p0[5], p0[7], q, q, 4)), ('the flash and the tick', at(p0[4], p0[5], p0[7], q, q, 4)),
                  ('4 ticks on: the flash', at(p4[3], p4[5], p4[7], q, q, 4)), ('4 ticks on: the flash and the tick', at(p4[4], p4[5], p4[7], q, q, 4))]))
    rows2 = []
    for name, said, law in (('reduced', 'FLASHING REDUCED', 'the flash is paint alone, no light over it, and no stronger than the cap'),
                            ('off', 'FLASHING OFF', 'the flash is NOT laid; the tick alone tells the bounce, as paint; the trace is paint alone'),
                            ('reduceMotion', 'REDUCE MOTION', 'the flash does not draw in: it stands at one size and goes out')):
        pics = []
        for age in (0, 4, 8):
            pN, pP, pN2, pW, cx, gy, cx2, gy2 = sets[(name, age)]
            if name == 'off':
                pics += [(f'{age} ticks: the bounce told (equal to no bounce told, pixel for pixel: 0 differ)', crop(pP, cx, gy, 2, int(1.0 * k), int(0.8 * k))), (f'{age} ticks: the bounce with its way', crop(pW, cx2, gy2, 2, int(1.0 * k), int(0.8 * k)))]
            else:
                pics += [(f'{age} ticks: the flash', crop(pP, cx, gy, 2, int(1.0 * k), int(0.8 * k))), (f'{age} ticks: with the tick', crop(pW, cx2, gy2, 2, int(1.0 * k), int(0.8 * k)))]
        r = out['settings'][name]
        if name == 'reduced':
            m = f'MEASURED: the most a pixel of the flash stands from the still without it {r["0"]["flash"]["most"]}, {r["4"]["flash"]["most"]}, {r["8"]["flash"]["most"]} of 255 at 0, 4, 8 ticks (Flashing on: {on["0"]["flash"]["most"]}, {on["4"]["flash"]["most"]}, {on["8"]["flash"]["most"]})'
        elif name == 'off':
            m = f'MEASURED: the still with the bounce told and the still without differ in {r["0"]["differ"]["bounceVsNone"]}, {r["4"]["differ"]["bounceVsNone"]}, {r["8"]["differ"]["bounceVsNone"]} pixels (0 wanted); with its way told in {r["0"]["differ"]["bounceWithItsWayVsNone"]}, {r["4"]["differ"]["bounceWithItsWayVsNone"]}, {r["8"]["differ"]["bounceWithItsWayVsNone"]}'
        else:
            m = f'MEASURED: the flash {r["0"]["flash"]["wide"]}x{r["0"]["flash"]["tall"]}, {r["4"]["flash"]["wide"]}x{r["4"]["flash"]["tall"]}, {r["8"]["flash"]["wide"]}x{r["8"]["flash"]["tall"]} px at 0, 4, 8 ticks (moving: {on["0"]["flash"]["wide"]}x{on["0"]["flash"]["tall"]}, {on["4"]["flash"]["wide"]}x{on["4"]["flash"]["tall"]}, {on["8"]["flash"]["wide"]}x{on["8"]["flash"]["tall"]})'
        rows2.append((f'{said}: {law}. At 200 percent. {m}', pics))
    for title, pics in rows + [r for r in rows2 if not r[0].startswith('FLASHING OFF')]:
        S.differ(pics, f'{title[:40]}')
    off_row = next(r for r in rows2 if r[0].startswith('FLASHING OFF'))
    for i in range(0, 6, 2):
        S.differ(off_row[1][i:i + 2], 'Flashing off')
    g0 = on['0']
    st, bo = words['strike'], words['bolt']
    head = [
        f'{SAID}, the start view of the data ({k:.2f} px a L), level 1.5, main {S.MAIN[:8]}; painted by src/world/effects/stones.ts. Every row is of one ride at one tick. The stone is a stand-in of the dev page (the rules\' circle, its way written by the page as the scene tells a flown circle); '
        f'the bounce is the rules\' own event handed to the scene, which lists the ring itself; the ring\'s way is the page\'s stand-in (the scene reads no way of the event on this main). All read back from the DRAWN stills.',
        f'PROVED: in every row the stills differ pixel for pixel, and nowhere further than {BOX_L} L from the corner. At the bounce\'s tick: the trace {g0["differ"]["traceVsNone"]} pixels, the flash {g0["differ"]["bounceVsNone"]}, the tick {g0["differ"]["tickVsNone"]}. '
        f'{AGES[-1][1]} ticks after the bounce (the ring\'s life of {words["sparkTicks"]} ticks spent) the flash and the tick are gone: 0 pixels differ.',
        f'MEASURED on the drawn stills, all five ages: the flash\'s middle at most {worst["flash"]:.2f} px off the corner at the stone\'s height (0 wanted); the tick\'s far end at most {worst["tickEnd"]:.2f} px off ({tick_L * k:.1f} px wanted), its near end within {worst["tickNear"]:.2f} px of the corner (the bolt thins to nothing at its head and goes out), its paint\'s middle '
        f'{worst["tickSide"]:.2f} px off the new way\'s line; the trace\'s far end at most {worst["traceEnd"]:.2f} px off ({trace_far_L * k:.1f} px behind the drawn stone wanted), its middle {worst["traceSide"]:.2f} px off the line; the stone\'s top {worst["stone"]:.2f} px off.',
        f'NEVER LARGER THAN ITS FILE: at the closest start view ({closest}) in the sharpest window ({words["sharpest"]["name"]}) the strike is laid {out["drawnAtSharpest"][st["key"]][0]}x{out["drawnAtSharpest"][st["key"]][1]} px on a frame of {st["w"]}x{st["h"]}; '
        f'the bolt of the tick {out["drawnAtSharpest"][bo["key"]][1]} px long on a frame {bo["h"]} long. No new frame: the Thunder Bell\'s two kept pieces of the shared pack.',
        'THE FLASH LIVES THE RING\'S LIFE on this main: the scene\'s ring tells no tick of its bounce (stateSince), so the painter goes by the share of the ring\'s life the scene tells; with the tick told it lives the pick\'s six ticks.',
        S.LINE,
    ]
    head2 = [
        f'{SAID}, the start view of the data ({k:.2f} px a L), level 1.5, main {S.MAIN[:8]}; the same stone and the same corner as the first page, under each word of the player\'s. Each pair is of one ride at one tick; the still with the tick is of another tick than the still beside it (one bounce a tick).',
        f'PROVED: under Flashing off the still with the bounce told equals the still without it pixel for pixel at 0, 4 and 8 ticks (0 pixels; the flash is not laid), and the still with its way told differs from it (the tick alone). Under reduced the flash is no brighter than with Flashing on at any of the three.',
        S.LINE,
    ]
    faults_file = HERE / 'faults/bounce.txt'
    faults = [l for l in faults_file.read_text().splitlines() if l.strip()] if faults_file.exists() else ['(the faults are written after the rows are looked at)']
    if S.LOOK:
        look = Path('/tmp/lvl/stone_look4')
        look.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows + rows2):
            w = sum(p.shape[1] for _, p in pics) + 8 * (len(pics) - 1)
            h = max(p.shape[0] for _, p in pics)
            im = Image.new('RGB', (w, h), (40, 40, 44))
            x = 0
            for _, p in pics:
                im.paste(Image.fromarray(p), (x, 0))
                x += p.shape[1] + 8
            im.save(look / f'row{i}.png')
        (look / 'measures.json').write_text(json.dumps(out, indent=1))
        print('worst', out['worst'])
        return
    for name, lim in (('flash', ALLOW_PX), ('tickSide', ALLOW_PX), ('traceSide', ALLOW_PX), ('stone', ALLOW_PX), ('tickEnd', ALLOW_END_PX), ('traceEnd', ALLOW_END_PX), ('tickNear', ALLOW_NEAR_PX)):
        if worst[name] > lim:
            S.die(f'{name}: {worst[name]:.2f} px from the wanted (more than {lim})')
    out['sheets'] = []
    for title, hd, rs, stem in (('Dusk Knight - Rune Stones, the bounce as built: the trace, the flash and the tick', head, rows, 'the bounce as built, the trace, the flash at the corner and the tick of the new way'),
                                ('Dusk Knight - Rune Stones, the bounce under Flashing reduced, Flashing off and Reduce Motion', head2, rows2, 'the bounce as built under Flashing reduced, Flashing off and Reduce Motion')):
        im = S.build_sheet(f'{title} - {SAID} at the start view', hd, rs, faults)
        name, size = S.save(im, f'Dusk Knight - Rune Stones {stem}, {SAID} at the start view - main {S.MAIN[:8]}')
        out['sheets'].append({'file': name, 'bytes': size})
    (S.OUT / 'stone-bounce-measures.json').write_text(json.dumps(out, indent=1) + '\n')


if __name__ == '__main__':
    main()
