#!/usr/bin/env python3
"""RUNE STONES, THE THIRD SHEET: THE BUILT STONE, laid by the GAME'S painter (src/world/effects/stones.ts) on the dev
page's ride, on the computer and the upright phone at the closer view (the lead's order of Dec 6, 12:30 AM MT: "then
built red first, on the computer and the upright phone at the closer view"; his ruling of 3:02 AM MT: "the stone is
drawn at TWO THIRDS of the hit circle, over its shadow as a soft disc of the hit circle's size, with NO LINE").

  DK_MAIN=<the main the branch holds> python3 assets-src/fx-stone/sheet_built.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/stone_look3 (to be looked at before faults/built.txt is written)

Three stills a window, of ONE ride at ONE tick (src/world/effects/dev/still.mjs --keys): nothing laid (--bare); four
stones laid as the rules lay one in flight (the key stones1t20), painted by the game's painter with THE PLAN'S SHADOW
OF A SHOT (game-plan/BALANCE-feel.md l.200); the same with the shadow as a round disc of the hit circle (the key
stones1t20o). The script PROVES the three differ pixel for pixel and MEASURES on the drawn stills, against the bare
one, every size and place it claims: each stone's width, its top and its middle; each shadow's width and its foot.
It reads every size of the game by name and dies where a stone is drawn larger than the frame the pack made of it.
"""
import importlib.util
import json
import math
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
SEEN = 9          # a pixel is the paint's where a channel of it is this far from the bare still's (of 255)
PAD_L = 0.5       # the box about a stone's ground point the measure looks in, in L each way beyond the hit
ALLOW_PX = 1.5    # a measured size or place may stand this far from the wanted (a soft edge, a pixel's rounding)


def game_words():
    """The painter's own picks and the pack's own frames, read from the game's files by node (not typed here)."""
    js = r"""
import { join } from 'node:path';
import { ROOT, buildPart, readPart, sharpest } from './pipeline/art/pack.mjs';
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
    return words


def still(folder, window, what, after, bare=False):
    j = json.loads((S.WORK / folder / f'keys-{window}{"-bare" if bare else ""}.json').read_text())
    for s in j['stills']:
        if s['what'] == what and s['after'] == after:
            return s, np.array(Image.open(ROOT / s['file']).convert('RGB'))
    S.die(f'{folder}: no still of {what} after {after}')


def measure(pic, bare, s, shape, words, round_disc):
    """One stone on the DRAWN still: where its paint and its shadow's lie, against the bare still, and the wanted of each."""
    k = s['rider']['pxPerL']
    gx = s['rider']['px'] + (shape['x'] - s['rider']['x']) * k
    gy = s['rider']['py'] + (shape['y'] - s['rider']['y']) * k
    r = shape['r'] * k
    reach = int(math.ceil(r + PAD_L * k))
    x0, y0 = int(round(gx)) - reach, int(round(gy)) - reach
    a = pic[y0:y0 + 2 * reach, x0:x0 + 2 * reach].astype(np.int16)
    b = bare[y0:y0 + 2 * reach, x0:x0 + 2 * reach].astype(np.int16)
    seen = np.abs(a - b).max(axis=2) >= SEEN
    if not seen.any():
        S.die(f'{s["file"]}: nothing is drawn at the stone laid at {gx:.1f}, {gy:.1f}')
    ys, xs = np.nonzero(seen)
    lift = setting('shot_flight_height_L') * words['low'] * k
    cy = gy - lift                                  # the stone's middle, wanted
    row = int(round(cy)) - y0                       # the row through it: above the plan's shadow, so the paint there is the stone's alone
    on = np.nonzero(seen[row])[0]
    stone_w = int(on.max() - on.min() + 1)
    stone_mid = (on.max() + on.min() + 1) / 2 + x0
    top = int(ys.min()) + y0
    foot = int(ys.max()) + 1 + y0
    # the shadow's width: the widest row of paint below the stone's own foot
    stone_r = r * words['share']
    below = int(math.ceil(cy + stone_r + 1)) - y0
    wide = max((int(np.nonzero(seen[y])[0].max() - np.nonzero(seen[y])[0].min() + 1) for y in range(max(below, 0), 2 * reach) if seen[y].any()), default=0)
    tall = setting('shot_shadow_w_share') if round_disc else setting('shot_shadow_h_share')
    return {
        'ground': [round(gx, 2), round(gy, 2)], 'hitRadiusPx': round(r, 2),
        'stoneWide': stone_w, 'stoneWideWanted': round(2 * stone_r, 2),
        'stoneMiddleOffX': round(stone_mid - gx, 2),
        'stoneTop': top, 'stoneTopWanted': round(cy - stone_r, 2),
        'shadowWide': wide, 'shadowWideWanted': round(2 * r * setting('shot_shadow_w_share'), 2),
        'shadowFoot': foot, 'shadowFootWanted': round(gy + r * tall, 2),
        'floorUnder': round(float(b[reach - 2:reach + 3, reach - 2:reach + 3].mean()), 1),
    }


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
    for window, said, short in WINDOWS:
        sb, bare = still(f'stone_{short}_bare', window, KEY, 0, True)
        sp, plan = still(f'stone_{short}_b', window, KEY, 0)
        sl, later = still(f'stone_{short}_b', window, KEY, 7)
        sl_b, later_bare = still(f'stone_{short}_bare', window, KEY, 7, True)
        so, disc = still(f'stone_{short}_o', window, KEY + 'o', 0)
        for other in (sb, so):
            if abs(other['rider']['px'] - sp['rider']['px']) > 1e-6 or abs(other['rider']['x'] - sp['rider']['x']) > 1e-9 or other['tick'] != sp['tick']:
                S.die(f'{window}: the stills are not of one ride at one tick')
        k = sp['rider']['pxPerL']
        shapes = [l['shape'] for l in sp['laid']]
        got = {'plan': [measure(plan, bare, sp, sh, words, False) for sh in shapes], 'disc': [measure(disc, bare, so, sh, words, True) for sh in [l['shape'] for l in so['laid']]]}
        worst = 0.0
        for which, ms in got.items():
            for m in ms:
                for a, b in (('stoneWide', 'stoneWideWanted'), ('stoneTop', 'stoneTopWanted'), ('shadowWide', 'shadowWideWanted'), ('shadowFoot', 'shadowFootWanted')):
                    off = abs(m[a] - m[b])
                    worst = max(worst, off)
                worst = max(worst, abs(m['stoneMiddleOffX']))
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
        out['windows'][window] = {'pxPerL': k, 'tick': sp['tick'], 'differ': {'builtVsBare': n_pb, 'planShadowVsRoundDisc': n_pd, 'tick0VsTick7': n_pl}, 'worstOffPx': round(worst, 2), **got,
                                  'drawnPx': {f['key']: [round(f['wL'] * words['share'] * k, 1), round(f['hL'] * words['share'] * k, 1)] for f in words['frames']}}
        # the rows
        gs = [m['ground'] for m in got['plan']]
        mid = (sum(g[0] for g in gs[:2]) / 2, sum(g[1] for g in gs[:2]) / 2 - 0.15 * k)
        half = int(round(1.25 * k))
        whole_half = int(round(3.2 * k))
        cx, cy = sp['rider']['px'], sp['rider']['py']
        dark = min(range(len(gs)), key=lambda i: got['plan'][i]['floorUnder'])
        rows = [
            (f'THE FIELD about the knight at 100 percent, tick {sp["tick"]}: the four stones laid by the page as the rules lay one in flight (no ride of the page reaches the card), painted by the game\'s painter',
             [('nothing laid', at(bare, cx, cy, whole_half, 1)), ('BUILT: the stone at two thirds over the plan\'s shadow of a shot (hit-wide, half as tall)', at(plan, cx, cy, whole_half, 1)),
              ('the same over a round disc of the hit circle (the ruling\'s words)', at(disc, cx, cy, whole_half, 1))]),
            ('THE TWO OF ONE THROW at 300 percent (each pixel three times, not smoothed)',
             [('nothing laid', at(bare, *mid, half // 2, 3)), ('BUILT: the plan\'s shadow', at(plan, *mid, half // 2, 3)), ('the round disc', at(disc, *mid, half // 2, 3)), ('BUILT, seven ticks on: turned, the ride gone on', at(later, mid[0] + (sl['rider']['px'] - sp['rider']['px']) - (sl['rider']['x'] - sp['rider']['x']) * k, mid[1] + (sl['rider']['py'] - sp['rider']['py']) - (sl['rider']['y'] - sp['rider']['y']) * k, half // 2, 3))]),
            (f'ON THE DARKEST FLOOR of the four places (the floor under it {got["plan"][dark]["floorUnder"]} of 255 on the bare still) at 400 percent',
             [('nothing laid', at(bare, gs[dark][0], gs[dark][1] - 0.1 * k, half // 3, 4)), ('BUILT: the plan\'s shadow', at(plan, gs[dark][0], gs[dark][1] - 0.1 * k, half // 3, 4)), ('the round disc', at(disc, gs[dark][0], gs[dark][1] - 0.1 * k, half // 3, 4))]),
        ]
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
            f'PROVED: built against bare {n_pb} pixels differ, the two shadows {n_pd}, tick 0 against tick 7 {n_pl}.',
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
            print(window, json.dumps(out['windows'][window])[:1800])
            continue
        if worst > ALLOW_PX:
            S.die(f'{window}: a size or a place stands {worst:.2f} px from the wanted (more than {ALLOW_PX})')
        im = S.build_sheet(f'Dusk Knight - Rune Stones, the built stone - {said} at the closer view', head, rows, faults)
        name, size = S.save(im, f'Dusk Knight - Rune Stones the built stone of the game\'s painter, the plan\'s shadow beside the round disc, {said} at the closer view - main {S.MAIN[:8]}')
        out['windows'][window]['sheet'] = {'file': name, 'bytes': size}
    if not S.LOOK:
        (S.OUT / 'stone-built-measures.json').write_text(json.dumps(out, indent=1) + '\n')


if __name__ == '__main__':
    main()
