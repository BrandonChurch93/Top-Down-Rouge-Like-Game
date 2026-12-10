#!/usr/bin/env python3
"""RUNE STONES, THE THIRD SHEET: THE BUILT STONE, laid by the GAME'S painter (src/world/effects/stones.ts) on the dev
page's ride, on the computer and the upright phone at the closer view (the lead's order of Dec 6, 12:30 AM MT: "then
built red first, on the computer and the upright phone at the closer view"; his ruling of 3:02 AM MT: "the stone is
drawn at TWO THIRDS of the hit circle, over its shadow as a soft disc of the hit circle's size, with NO LINE").

  DK_MAIN=<the main the branch holds> python3 assets-src/fx-stone/sheet_built.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/stone_look3 (to be looked at before faults/built.txt is written)

Four stills a window, of ONE ride at ONE tick (src/world/effects/dev/still.mjs --keys): nothing laid (--bare); four
stones laid as the rules lay one in flight (the key stones1t20), painted by the game's painter with THE PLAN'S SHADOW
OF A SHOT (game-plan/BALANCE-feel.md l.200); the same with the shadow as a round disc of the hit circle (the key
stones1t20o); the first again with the stones seven ticks further into their flight (stones1t27), for the turn.
The script PROVES the four differ pixel for pixel and MEASURES on the drawn stills, against the bare
one, every size and place it claims: each stone's width, its top and its middle; each shadow's width and its foot.
It reads every size of the game by name and dies where a stone is drawn larger than the frame the pack made of it.
"""
import importlib.util
import json
import math
import os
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

WINDOWS = [('wide', 'computer', 'w'), ('phoneUpright', 'upright phone', 'p')]
KEY = 'stones1t20'
DARK_WINDOW = 'wide'   # the window with the fewest pixels a L: where a faint shadow is lost first
DARK_LEVEL = '2.1'
LATER = 7         # ticks further into the stones' life on the fourth still
KEY_LATER = f'stones1t{20 + LATER}'
SEEN = 9          # a pixel is the paint's where a channel of it is this far from the bare still's (of 255)
PAD_L = 0.5       # the box about a stone's ground point the measure looks in, in L each way beyond the hit
ALLOW_PX = 1.5    # a measured size or place may stand this far from the wanted (a soft edge, a pixel's rounding)
ALLOW_STONE_PX = 3.0   # the stone's own width through its middle: a chipped stone turned is no circle (its paint's round is the wanted)
ROUND_DISC = 0.2  # the round disc's strength, as the dev page lays it (src/world/effects/dev/dev.ts, STONE_ROUND_DISC; checked below)


def game_words():
    """The painter's own picks and the pack's own frames, read from the game's files by node (not typed here)."""
    js = r"""
import { join } from 'node:path';
import { ROOT, buildPart, readPart, sharpest } from '../../pipeline/art/pack.mjs';
const read = readPart(join(ROOT, 'assets-src', 'fx-stone'));
const b = buildPart(read.part, sharpest().pxPerL);
console.log(JSON.stringify({ sharpest: sharpest(), frames: b.frames.map((f) => ({ key: f.key, wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, w: f.img.width, h: f.img.height })) }));
"""
    p = ROOT / 'out/work/.stone_words.mjs'
    p.write_text(js)
    try:
        out = subprocess.run(['node', str(p)], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    finally:
        p.unlink()
    words = json.loads(out.strip().splitlines()[-1])
    src = (ROOT / 'src/world/effects/stones.ts').read_text()
    import re
    def pick(name):
        m = re.search(r'^\s+' + name + r': ([0-9./ ]+),', src, re.M)
        if not m:
            S.die(f'stones.ts: the pick {name} is not found')
        return eval(m.group(1), {'__builtins__': {}})  # a number or a share such as 2 / 3
    words['share'], words['low'], words['turns'] = pick('share'), pick('low'), pick('turnsASecond')
    words['discs'] = int(pick('shadowDiscs'))
    m = re.search(r'^const STONE_ROUND_DISC = ([0-9.]+);', (ROOT / 'src/world/effects/dev/dev.ts').read_text(), re.M)
    if not m or float(m.group(1)) != ROUND_DISC:
        S.die('the dev page lays its round disc at another strength than this script reckons with')
    return words


def still(folder, window, what, after, bare=False):
    j = json.loads((S.WORK / folder / f'keys-{window}{"-bare" if bare else ""}.json').read_text())
    for s in j['stills']:
        if s['what'] == what and s['after'] == after:
            return s, np.array(Image.open(ROOT / s['file']).convert('RGB'))
    S.die(f'{folder}: no still of {what} after {after}')


def measure(pic, bare, s, shape, words, round_disc):
    """One stone on the DRAWN still: where its paint and its shadow's lie, against the bare still, and the wanted of each.
    The stone's top, the shadow's foot and the stone's middle are read in the columns through the stone's middle half (a
    neighbour's paint does not reach there); the stone's width on the row through its middle (with the plan's shadow that
    row lies above the shadow: the paint there is the stone's alone; over a round disc it is not, and is not read); the
    shadow's width on the rows below the stone's own foot. The shadow's wanted edge is where its soft edge first stands
    SEEN from the bare ground: the painter's own discs (stones.ts, layShadow) by the plan's names, reckoned here."""
    k = s['rider']['pxPerL']
    gx = s['rider']['px'] + (shape['x'] - s['rider']['x']) * k
    gy = s['rider']['py'] + (shape['y'] - s['rider']['y']) * k
    r = shape['r'] * k
    reach = int(math.ceil(r + PAD_L * k))
    x0, y0 = int(round(gx)) - reach, int(round(gy)) - reach
    a = pic[y0:y0 + 2 * reach, x0:x0 + 2 * reach].astype(np.int16)
    b = bare[y0:y0 + 2 * reach, x0:x0 + 2 * reach].astype(np.int16)
    seen = np.abs(a - b).max(axis=2) >= SEEN
    lift = setting('shot_flight_height_L') * words['low'] * k
    cy = gy - lift                                  # the stone's middle, wanted
    stone_r = r * words['share']
    wide_share = setting('shot_shadow_w_share')
    tall_share = wide_share if round_disc else setting('shot_shadow_h_share')
    strength = ROUND_DISC if round_disc else setting('shot_shadow_alpha')
    # the shadow's soft edge: the discs from the widest in, each as strong; the first whose sum stands SEEN on this ground
    n = words['discs']
    each = 1 - (1 - strength) ** (1 / n)
    floor = b[reach + int(round(r * tall_share / 2)), reach].astype(float)
    ink = np.array([int(setting('contact_shadow_rgb')[i:i + 2], 16) for i in (1, 3, 5)], dtype=float)
    feather = setting('shot_shadow_feather_L') * k
    grow = None
    for i in range(n):
        if (1 - (1 - each) ** (i + 1)) * np.abs(floor - ink).max() >= SEEN:
            grow = feather * (0.5 - i / (n - 1))
            break
    if grow is None:
        S.die(f'{s["file"]}: the shadow is not seen on this ground at all ({SEEN} of 255 wanted)')
    mid = np.zeros_like(seen)
    half = max(int(stone_r / 2), 2)
    c = int(round(gx)) - x0
    mid[:, c - half:c + half + 1] = seen[:, c - half:c + half + 1]
    # the rows of this stone alone: from a little over its top to a little under its shadow's foot
    lo, hi = int(math.floor(cy - stone_r)) - 4 - y0, int(math.ceil(gy + r * tall_share + grow)) + 4 - y0
    mid[:lo] = False
    mid[hi:] = False
    if not mid.any():
        S.die(f'{s["file"]}: nothing is drawn at the stone laid at {gx:.1f}, {gy:.1f}')
    ys = np.nonzero(mid.any(axis=1))[0]
    top, foot = int(ys.min()) + y0, int(ys.max()) + 1 + y0
    got = {'ground': [round(gx, 2), round(gy, 2)], 'hitRadiusPx': round(r, 2),
           'stoneTop': top, 'stoneTopWanted': round(cy - stone_r, 2),
           'shadowFoot': foot, 'shadowFootWanted': round(gy + r * tall_share + grow, 2)}
    band = np.zeros_like(seen)
    side = int(math.ceil(r * wide_share + feather)) + 3
    band[:, c - side:c + side + 1] = seen[:, c - side:c + side + 1]
    below = max(int(math.ceil(cy + stone_r + 1)) - y0, 0)
    widths = [int(np.nonzero(band[y])[0].max() - np.nonzero(band[y])[0].min() + 1) for y in range(below, hi) if band[y].any()]
    got['shadowWide'] = max(widths, default=0)
    got['shadowWideWanted'] = round(2 * (r * wide_share + grow), 2)
    if not round_disc:
        on = np.nonzero(band[int(round(cy)) - y0])[0]
        got['stoneWide'] = int(on.max() - on.min() + 1)
        got['stoneWideWanted'] = round(2 * stone_r, 2)
        got['stoneMiddleOffX'] = round((on.max() + on.min() + 1) / 2 + x0 - gx, 2)
    q = int(round(r * setting('shot_shadow_h_share') / 2))   # under both shadows and clear of the stone
    got['floorThere'] = round(float(b[reach + q - 1:reach + q + 2, reach - 1:reach + 2].mean()), 1)
    got['shadowThere'] = round(float(a[reach + q - 1:reach + q + 2, reach - 1:reach + 2].mean()), 1)
    return got


def offs(got):
    """The worst a place or a shadow's size stands from the wanted, and the worst the stone's own width does."""
    worst = stone = 0.0
    for ms in got.values():
        for m in ms:
            for a, b in (('stoneTop', 'stoneTopWanted'), ('shadowWide', 'shadowWideWanted'), ('shadowFoot', 'shadowFootWanted')):
                worst = max(worst, abs(m[a] - m[b]))
            if 'stoneWide' in m:
                worst = max(worst, abs(m['stoneMiddleOffX']))
                stone = max(stone, abs(m['stoneWide'] - m['stoneWideWanted']))
    return worst, stone


def setting(name):
    return S.setting(name)


def at(pic, x, y, half, times):
    x, y = int(round(x)), int(round(y))
    c = pic[max(y - half, 0):y + half, max(x - half, 0):x + half]
    return np.array(Image.fromarray(c).resize((c.shape[1] * times, c.shape[0] * times), Image.NEAREST)) if times != 1 else c


def main():
    if not S.MAIN:
        S.die('say which main the stills were made on: DK_MAIN=<sha>')
    words = game_words()
    out = {'main': S.MAIN, 'key': KEY, 'picks': {k: words[k] for k in ('share', 'low', 'turns')}, 'packed': words['frames'], 'windows': {}}
    faults_file = HERE / 'faults/built.txt'
    faults = [l for l in faults_file.read_text().splitlines() if l.strip()] if faults_file.exists() else ['(the faults are written after the rows are looked at)']
    r_l = setting('w_runestones_radius_L')
    closest = min(S.setting('field_zoom_start_choices'))
    only = os.environ.get('DK_ONLY', '')   # one window alone, for a look
    for window, said, short in WINDOWS:
        if only and window != only:
            continue
        sb, bare = still(f'stone_{short}_bare', window, KEY, 0, True)
        sp, plan = still(f'stone_{short}_b', window, KEY, 0)
        sl, later = still(f'stone_{short}_t', window, KEY_LATER, 0)
        so, disc = still(f'stone_{short}_o', window, KEY + 'o', 0)
        for other in (sb, so, sl):
            if abs(other['rider']['px'] - sp['rider']['px']) > 1e-6 or abs(other['rider']['x'] - sp['rider']['x']) > 1e-9 or other['tick'] != sp['tick']:
                S.die(f'{window}: the stills are not of one ride at one tick')
        k = sp['rider']['pxPerL']
        shapes = [l['shape'] for l in sp['laid']]
        got = {'plan': [measure(plan, bare, sp, sh, words, False) for sh in shapes], 'disc': [measure(disc, bare, so, sh, words, True) for sh in [l['shape'] for l in so['laid']]]}
        worst, worst_stone = offs(got)
        # never larger than the frame the pack made of it
        for f in words['frames']:
            drawn = (f['wL'] * words['share'] * k, f['hL'] * words['share'] * k)
            if drawn[0] > f['w'] + 1e-9 or drawn[1] > f['h'] + 1e-9:
                S.die(f'{window}: {f["key"]} is drawn {drawn[0]:.1f}x{drawn[1]:.1f} px, larger than its frame of {f["w"]}x{f["h"]} px')
        n_pb = int(np.any(plan != bare, axis=2).sum())
        n_pd = int(np.any(plan != disc, axis=2).sum())
        n_pl = int(np.any(plan != later, axis=2).sum())
        if not (n_pb and n_pd and n_pl):
            S.die(f'{window}: two stills set side by side are equal pixel for pixel')
        out['windows'][window] = {'pxPerL': k, 'tick': sp['tick'], 'differ': {'builtVsBare': n_pb, 'planShadowVsRoundDisc': n_pd, 'laterInFlight': n_pl}, 'worstOffPx': round(worst, 2), **got,
                                  'drawnPx': {f['key']: [round(f['wL'] * words['share'] * k, 1), round(f['hL'] * words['share'] * k, 1)] for f in words['frames']}}
        # the rows
        gs = [m['ground'] for m in got['plan']]
        mid = (sum(g[0] for g in gs[:2]) / 2, sum(g[1] for g in gs[:2]) / 2 - 0.15 * k)
        half = int(round(1.25 * k))
        whole_half = int(round(3.2 * k))
        cx, cy = sp['rider']['px'], sp['rider']['py']
        one = 3   # the stone above the knight, alone on the ground
        rows = [
            (f'THE FIELD about the knight at 100 percent, tick {sp["tick"]}: the four stones laid by the page as the rules lay one in flight (no ride of the page reaches the card), painted by the game\'s painter',
             [('nothing laid', at(bare, cx, cy, whole_half, 1)), ('BUILT: the stone at two thirds over the plan\'s shadow of a shot (hit-wide, half as tall)', at(plan, cx, cy, whole_half, 1)),
              ('the same over a round disc of the hit circle (the ruling\'s words)', at(disc, cx, cy, whole_half, 1))]),
            ('THE TWO OF ONE THROW at 300 percent (each pixel three times, not smoothed)',
             [('nothing laid', at(bare, *mid, half // 2, 3)), ('BUILT: the plan\'s shadow', at(plan, *mid, half // 2, 3)), ('the round disc', at(disc, *mid, half // 2, 3)), (f'BUILT, the same stones {LATER} ticks further into their flight: turned (a fourth still of the same ride at the same tick, the key {KEY_LATER})', at(later, *mid, half // 2, 3))]),
            ('ONE STONE at 400 percent',
             [('nothing laid', at(bare, gs[one][0], gs[one][1] - 0.1 * k, half // 3, 4)), ('BUILT: the plan\'s shadow', at(plan, gs[one][0], gs[one][1] - 0.1 * k, half // 3, 4)), ('the round disc', at(disc, gs[one][0], gs[one][1] - 0.1 * k, half // 3, 4))]),
        ]
        dark_said = 'THE DARKEST GROUND is on the computer\'s sheet.'
        if window == DARK_WINDOW:
            db, dbare = still(f'stone_d{short}_bare', window, KEY, 0, True)
            dp, dplan = still(f'stone_d{short}_b', window, KEY, 0)
            do, ddisc = still(f'stone_d{short}_o', window, KEY + 'o', 0)
            for other in (db, do):
                if abs(other['rider']['px'] - dp['rider']['px']) > 1e-6 or other['tick'] != dp['tick']:
                    S.die(f'{window}: the stills of the dark ground are not of one ride at one tick')
            dgot = {'plan': [measure(dplan, dbare, dp, l['shape'], words, False) for l in dp['laid']], 'disc': [measure(ddisc, dbare, do, l['shape'], words, True) for l in do['laid']]}
            dw, dws = offs(dgot)
            worst, worst_stone = max(worst, dw), max(worst_stone, dws)
            dg = [m['ground'] for m in dgot['plan']]
            dmid = (sum(g[0] for g in dg[:2]) / 2, sum(g[1] for g in dg[:2]) / 2 - 0.15 * k)
            dcx, dcy = dp['rider']['px'], dp['rider']['py']
            m_p, m_d = dgot['plan'][one], dgot['disc'][one]
            rows += [
                (f'THE DARKEST GROUND I CAN REACH: land 2, level {DARK_LEVEL} (the plan\'s median ground of the eight lands, game-plan/GAME-PLAN-settings.md l.215 to l.222: land 2 the darkest). The field at 100 percent. '
                 f'MEASURED under the shadow, a quarter of the hit below the ground point: the bare ground {m_p["floorThere"]} of 255, the plan\'s shadow {m_p["shadowThere"]}, the round disc {m_d["shadowThere"]}',
                 [('nothing laid', at(dbare, dcx, dcy, whole_half, 1)), ('BUILT: the plan\'s shadow', at(dplan, dcx, dcy, whole_half, 1)), ('the round disc', at(ddisc, dcx, dcy, whole_half, 1))]),
                ('THE SAME, the two of one throw at 300 percent, and one stone at 400 percent',
                 [('nothing laid', at(dbare, *dmid, half // 2, 3)), ('BUILT: the plan\'s shadow', at(dplan, *dmid, half // 2, 3)), ('the round disc', at(ddisc, *dmid, half // 2, 3)),
                  ('BUILT, one stone', at(dplan, dg[one][0], dg[one][1] - 0.1 * k, half // 3, 4)), ('the round disc, one stone', at(ddisc, dg[one][0], dg[one][1] - 0.1 * k, half // 3, 4))]),
            ]
            out['windows'][window]['darkGround'] = {'level': DARK_LEVEL, **dgot}
            dark_said = f'ON THE DARKEST GROUND (land 2): the ground {m_p["floorThere"]} of 255, under the plan\'s shadow {m_p["shadowThere"]}, under the round disc {m_d["shadowThere"]} (MEASURED on the drawn stills).'
        out['windows'][window]['worstOffPx'] = round(worst, 2)
        out['windows'][window]['worstStoneWideOffPx'] = round(worst_stone, 2)
        for title, pics in rows:
            S.differ(pics, f'{window}: {title[:30]}')
        m0 = got['plan'][0]
        frames = words['frames']
        head = [
            f'THE STONE\'S DRAWN SIZE beside its file: here {out["windows"][window]["drawnPx"][frames[0]["key"]][0]:.1f} px wide (MEASURED on the still: {m0["stoneWide"]} px, {m0["stoneWideWanted"]} wanted for the round of its paint) on a frame the pack makes {frames[0]["w"]}x{frames[0]["h"]} and {frames[1]["w"]}x{frames[1]["h"]} px. '
            f'At the closest start view ({closest}) in the sharpest window ({words["sharpest"]["name"]}) it is {frames[0]["wL"] * words["share"] * words["sharpest"]["pxPerL"] / closest:.1f} px: never larger than its file with no Area (a test holds it); with Area at its cap it would be '
            f'{frames[0]["wL"] * words["share"] * words["sharpest"]["pxPerL"] / closest * setting("area_mult_cap"):.1f} px (the packer keeps no pixels for the Area: asked of the sheets builder).',
            f'{said}, the closer view ({k:.2f} px a L), main {S.MAIN[:8]}; painted by src/world/effects/stones.ts. The stills are of one ride at one tick; the stones are stand-ins of the dev page read back from the DRAWN picture against the bare still.',
            f'MEASURED on the drawn stills, both shadows, all four stones: the worst a size or a place stands from the wanted {worst:.2f} px (0 wanted; the soft edge of a shadow and a pixel\'s rounding are in it). '
            f'Stone {m0["stoneWide"]} px wide of {m0["stoneWideWanted"]}; its middle {m0["stoneMiddleOffX"]:+.2f} px off its ground point side to side; the plan\'s shadow {m0["shadowWide"]} px wide of {m0["shadowWideWanted"]} (the hit circle {2 * m0["hitRadiusPx"]:.1f} px). '
            f'PROVED: built against bare {n_pb} pixels differ, the two shadows {n_pd}, the stones {LATER} ticks on {n_pl}.',
            dark_said,
            'NOT ON THIS SHEET: the trace, the flash and the tick of a bounce (the scene tells the painter neither the stone\'s way nor a bounce yet; the two sentences are with the contract builder).',
            S.LINE,
        ]
        if S.LOOK:
            look = Path('/tmp/lvl/stone_look3')
            look.mkdir(parents=True, exist_ok=True)
            for i, (title, pics) in enumerate(rows):
                w = sum(p.shape[1] for _, p in pics) + 8 * (len(pics) - 1)
                h = max(p.shape[0] for _, p in pics)
                im = Image.new('RGB', (w, h), (40, 40, 44))
                x = 0
                for _, p in pics:
                    im.paste(Image.fromarray(p), (x, 0))
                    x += p.shape[1] + 8
                im.save(look / f'{short}-row{i}.png')
            (look / f'{short}.json').write_text(json.dumps(out['windows'][window], indent=1))
            print(window, 'worst', out['windows'][window]['worstOffPx'], 'the stone\'s width', out['windows'][window]['worstStoneWideOffPx'])
            continue
        if worst > ALLOW_PX:
            S.die(f'{window}: a size or a place stands {worst:.2f} px from the wanted (more than {ALLOW_PX})')
        if worst_stone > ALLOW_STONE_PX:
            S.die(f'{window}: a stone\'s width stands {worst_stone:.2f} px from the round of its paint (more than {ALLOW_STONE_PX})')
        im = S.build_sheet(f'Dusk Knight - Rune Stones, the built stone - {said} at the closer view', head, rows, faults)
        name, size = S.save(im, f'Dusk Knight - Rune Stones the built stone of the game\'s painter, the plan\'s shadow beside the round disc, {said} at the closer view - main {S.MAIN[:8]}')
        out['windows'][window]['sheet'] = {'file': name, 'bytes': size}
    if not S.LOOK and not only:
        (S.OUT / 'stone-built-measures.json').write_text(json.dumps(out, indent=1) + '\n')


if __name__ == '__main__':
    main()
