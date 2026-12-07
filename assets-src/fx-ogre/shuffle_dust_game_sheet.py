#!/usr/bin/env python3
"""
THE OGRE'S SHUFFLE DUST IN THE GAME: ONE SHEET OF STILLS AT TRUE SIZE (the lead's order of Dec 7, 2026, 8:42 AM MT: "WITH IT: one still of the GAME at true
size, a real step of the Siege-Breaker Ogre in a ride of land 1 ..., on the darkest floor and the palest paving, computer and upright phone, and your own list
of faults."). The painter is the game's own (src/world/effects/ogre.ts, shuffleDust, named in src/world/effects/index.ts for the ring of the look
`shuffleDust`); the ring is the scene's own item (the scene builder's DUST rev 1). No take.

THE STILLS (src/world/effects/dev/still.mjs; one ride of the page a window, seed 20261202; each still with its TWIN, the same tick with the look painted by
nothing):
  THE REAL FIGHT, level 1.3: the Ogre's own steps, the rings the SCENE listed (--dustride: every tick of the ride where a ring of the look is 4 or 10 ticks old)
    node src/world/effects/dev/still.mjs --windows wide --level 1.3 --zoom 0.75 --packed public/assets --dustride 15380:300 --dustages 4,10 --out out/work/dg_w
    node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.3 --zoom 0.75 --packed public/assets --dustride 15380:300 --dustages 4,10 --out out/work/dg_p
  THE TWO OTHER FLOORS, A STAND-IN STEP, NO OGRE STANDS (the page's ride of those levels reaches no Ogre: MEASURED on the earlier sheets by a scan to ticks
  30000 and 45000, 0 steps heard). One step laid beside the rider inside that level's first fight (dev.ts, shuffleStandHere): a twin ring shown to the scene's
  draw in a copy of the state, THE GAME'S OWN PAINTER laid on it with an item worded as the scene words its own. Nothing of the stand-in is in the game.
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level 1.1 --zoom 0.75 --packed public/assets --duststand 18480 --dustoff 2.2,-0.6 --dustages 4,10 --out out/work/dg_f1
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level 1.5 --zoom 0.75 --packed public/assets --duststand 13080 --dustoff -2.6,0.6 --dustages 4,10 --out out/work/dg_f5
    (two at once at the most, each its own --out, never beside a tsc or a packer)
  DK_MAIN=<the landed main under the tree> DK_HEAD=<this tree's head> python3 -u assets-src/fx-ogre/shuffle_dust_game_sheet.py

WHAT THE SCRIPT PROVES before it writes the sheet, ON THE DRAWN PICTURES ALONE, for every set (it stops where one fails):
  THE STEP     real fight: the scene listed a ring of the look of the age the set claims, its flags 0; stand-in: the scene listed NO ring of the look (so the
               dust of that still is the stand-in's alone)
  THEY DIFFER  the still is not its twin, pixel for pixel
  ONE RIDE     outside FAR radii of his about the boot the still IS its twin, pixel for pixel
  THE PLACE    the middle of the light the dust adds (every px lighter than the twin by FOUND or more, weighted by its rise) against the place the painter
               lays it by the item's own words, drawn through the scene's camera: the offset in px (0 wanted; held under PLACE_MOST radii)
  THE BREADTH  the breadth of those px against the most the look may lay (its share of his radius, read from ogre.ts)
  THE FLOOR    the light of the floor under the dust (the median of the twin in the dust's box), so that "darkest" and "palest" are measured
  SAME SIZE    a stand-in is drawn at the px a L and the radius in px of the real fight of that window
It writes proof/shuffle-dust-game-measures.json and one sheet of cuts at 100 percent (no picture drawn larger than its file) under proof/ and in out/work/mail.
"""
import json
import math
import os
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
PROOF = HERE / 'proof'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
FOUND = 8         # PICK: a px is lighter where the sum of its three colours stands this much over the twin's (of 765)
FAR = 4.0         # PICK: radii of his about the boot outside which the still must be its twin
PLACE_MOST = 0.5  # PICK: radii of his the measured middle may stand off the laid place (a soft, lopsided piece has no exact middle)
SLACK = 2         # PICK: px of leave on the breadth (a soft rim's rounding)
CUT = 4.2         # PICK: the side of a cut, in L
PARTNER = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
BG, INK, DIM, WARM = (24, 24, 28), (236, 232, 222), (170, 166, 158), (255, 214, 140)
WINDOWS = [('wide', 'THE COMPUTER'), ('phoneUpright', 'THE UPRIGHT PHONE')]
REAL = {'wide': 'dg_w', 'phoneUpright': 'dg_p'}
FLOORS = [('dg_f1', 'level 1.1'), ('dg_f5', 'level 1.5')]
AGES = (4, 10)


def die(msg):
    sys.exit(f'shuffle_dust_game_sheet.py: {msg}')


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def load(p):
    return np.asarray(Image.open(p).convert('RGB')).astype(np.int16)


def picks():
    """The look's shares, read from the painter's own file (never typed here)."""
    src = (ROOT / 'src/world/effects/ogre.ts').read_text()
    body = src[src.index('export const SHUFFLE_DUST = {'):]
    body = body[:body.index('} as const;')]
    out = {}
    for name in ('side', 'flat', 'back', 'rise', 'wide', 'born', 'pieceFrom', 'pieceBy'):
        m = re.search(rf'\b{name}: ([0-9./ ]+?)[,\n]', body)
        if not m:
            die(f'ogre.ts: no share `{name}`')
        out[name] = float(eval(m.group(1), {'__builtins__': {}}))  # a number or a share such as 1 / 3
    return out


def life_ticks():
    """The step's cue's length in ticks, read from the data by name (src/scenes/level/kinds.ts, shuffleDustTicks: the cue B016's length_s by the rules' rate)."""
    cue = json.loads((ROOT / 'src/data/sound.json').read_text())['cues']['B016']['length_s']
    hz = json.loads((ROOT / 'src/data/settings.json').read_text())['sim_step_hz']['value']
    return int(round(float(cue) * float(hz)))


def one_set(what, folder, game, twin, d, age, life, share, P):
    """d: the item's words and its two places in the picture (atPx, bootPx, radiusPx, angle, facing)."""
    g, t = load(folder / game), load(folder / twin)
    if g.shape != t.shape:
        die(f'{what}: the still and its twin are not of one size')
    H, W = g.shape[:2]
    diff = (g != t).any(2)
    if not diff.any():
        die(f'{what}: the still IS its twin, pixel for pixel')
    r = d['radiusPx']
    boot = d['bootPx']
    ys, xs = np.nonzero(diff)
    if xs.min() < boot['px'] - FAR * r or xs.max() > boot['px'] + FAR * r or ys.min() < boot['py'] - FAR * r or ys.max() > boot['py'] + FAR * r:
        die(f'{what}: the still differs from its twin outside {FAR} radii of the boot')
    rise = (g - t).sum(2)
    lit = rise >= FOUND
    if not lit.any():
        die(f'{what}: the dust adds no light of FOUND or more')
    ly, lx = np.nonzero(lit)
    wgt = rise[lit].astype(np.float64)
    mid = (float((lx * wgt).sum() / wgt.sum()), float((ly * wgt).sum() / wgt.sum()))
    # the place the painter lays it by the item's own words (ogre.ts): from the boot, back along the way it went and up, by the share thrown
    out = 1 - (1 - share) * (1 - share)
    sign = -1 if d['facing'] < 0 else 1
    wx, wy = -math.sin(d['angle']) * sign, math.cos(d['angle']) * sign
    laid = (boot['px'] - wx * r * P['back'] * out, boot['py'] - wy * r * P['back'] * out * P['flat'] - r * P['rise'] * out)
    off = (mid[0] - laid[0], mid[1] - laid[1])
    if math.hypot(*off) > PLACE_MOST * r:
        die(f'{what}: the middle of the dust stands {math.hypot(*off):.1f} px off the place it is laid (over {PLACE_MOST} radii, {PLACE_MOST * r:.1f} px)')
    wide = int(lx.max() - lx.min() + 1)
    may = P['wide'] * r
    if wide > may + SLACK:
        die(f'{what}: the dust is {wide} px broad, over the most the look may lay ({may:.1f})')
    fl = t[ly.min():ly.max() + 1, lx.min():lx.max() + 1]
    m = {'what': what, 'game': game, 'twin': twin, 'age': age, 'lifeTicks': life, 'radiusPx': round(r, 2),
         'shareOfTheLifeTheItemSaid': round(share, 4), 'differPx': int(diff.sum()), 'lighterPx': int(lit.sum()), 'darkerPxByFoundOrMore': int((rise <= -FOUND).sum()),
         'greatestRiseOf765': int(rise.max()), 'meanRiseOf255': round(float(wgt.mean()) / 3, 1),
         'bootPx': [round(boot['px'], 2), round(boot['py'], 2)], 'laidPx': [round(laid[0], 2), round(laid[1], 2)], 'middlePx': [round(mid[0], 2), round(mid[1], 2)],
         'offPx': [round(off[0], 2), round(off[1], 2)], 'offLongPx': round(math.hypot(*off), 2),
         'widePx': wide, 'mayBeWidePx': round(may, 1), 'tallPx': int(ly.max() - ly.min() + 1),
         'floorLightOf255': round(float(np.median(fl[..., 0] * 0.299 + fl[..., 1] * 0.587 + fl[..., 2] * 0.114)), 1), 'floorRGB': [int(np.median(fl[..., c])) for c in range(3)]}
    return m, g, t


def cut_of(pic, cx, cy, side):
    H, W = pic.shape[:2]
    x0, y0 = min(max(int(round(cx)) - side // 2, 0), W - side), min(max(int(round(cy)) - side // 2, 0), H - side)
    return Image.fromarray(pic[y0:y0 + side, x0:x0 + side].astype(np.uint8))


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD name the landed main under the tree and this tree\'s head')
    P = picks()
    life = life_ticks()
    PROOF.mkdir(parents=True, exist_ok=True)
    MAIL.mkdir(parents=True, exist_ok=True)
    out = {'main': MAIN, 'head': HEAD, 'picks': {'FOUND': FOUND, 'FAR_radii': FAR, 'PLACE_MOST_radii': PLACE_MOST, 'SLACK': SLACK, 'CUT_L': CUT}, 'read_from_ogre_ts': P, 'lifeTicks_read_from_src_data': life, 'windows': {}}
    blocks = []
    for name, plain in WINDOWS:
        w = out['windows'][name] = {'realFight': [], 'standIn': []}
        folder = WORK / REAL[name]
        facts = json.loads((folder / f'dust-{name}.json').read_text())
        w['stepsTheSceneListed'] = facts['steps']
        ppl = None
        sets = []
        # the first step of the ride that has a still of each age with ONE living ring (its dust alone in the picture)
        by_step = {}
        for s in facts['stills']:
            if len(s['dust']) != 1:
                continue
            d = s['dust'][0]
            if d['age'] in AGES:
                by_step.setdefault(d['stateSince'], {})[d['age']] = (s, d)
        whole = sorted(k for k, v in by_step.items() if all(a in v for a in AGES))
        if not whole:
            die(f'{name}: no step of the ride has a still of each age with one living ring')
        step = whole[-1] if os.environ.get('DK_STEP') is None else int(os.environ['DK_STEP'])
        w['stepsWithBothAges'] = whole
        w['stepShown'] = step
        for age in AGES:
            s, d = by_step[step][age]
            if d['flags'] != 0:
                die(f'{name} tick {s["tick"]}: the scene\'s ring carries flags {d["flags"]}')
            m, g, t = one_set(f'{name} real fight tick {s["tick"]}', folder, s['file'], s['twin'], d, age, life, d['t'], P)
            m.update({'tick': s['tick'], 'level': s['level'], 'pxPerL': s['pxPerL'], 'stepTick': d['stateSince'], 'itemT': d['t'], 'facing': d['facing'], 'unpainted': s['unpainted']})
            ppl = s['pxPerL']
            w['realFight'].append(m)
            side = int(round(CUT * ppl))
            sets.append((f'HIS REAL STEP, level 1.3, tick {s["tick"]}: {age} ticks on of {life}', m, cut_of(t, *m['bootPx'], side), cut_of(g, *m['bootPx'], side)))
        radius = w['realFight'][0]['radiusPx']
        for fold, level in FLOORS:
            folder = WORK / fold
            facts = json.loads((folder / f'duststand-{name}.json').read_text())
            for s in facts['stills']:
                d, age = s['stood'], s['age']
                if s['listedByTheScene'] != 0:
                    die(f'{fold} {name}: the scene lists {s["listedByTheScene"]} ring of the look beside the stand-in')
                if abs(s['pxPerL'] - ppl) > 1e-6 or abs(d['radiusPx'] - radius) > 0.01:
                    die(f'{fold} {name}: the stand-in is drawn at {s["pxPerL"]} px a L, radius {d["radiusPx"]} px; the real fight at {ppl}, {radius}')
                if d['lifeTicks'] != life:
                    die(f'{fold} {name}: the stand-in lives {d["lifeTicks"]} ticks, the scene\'s ring {life}')
                m, g, t = one_set(f'{name} stand-in {level} age {age}', folder, s['file'], s['twin'], d, age, life, d['t'], P)
                m.update({'tick': s['tick'], 'level': s['level'], 'pxPerL': s['pxPerL'], 'standIn': True, 'facing': d['facing']})
                w['standIn'].append(m)
                side = int(round(CUT * ppl))
                sets.append((f'A STAND-IN STEP, NO OGRE, {level}, tick {s["tick"]}: {age} ticks on of {d["lifeTicks"]}', m, cut_of(t, *m['bootPx'], side), cut_of(g, *m['bootPx'], side)))
        lights = [m['floorLightOf255'] for m in w['realFight'] + w['standIn']]
        w['floorLightDarkest'], w['floorLightPalest'] = min(lights), max(lights)
        blocks.append((plain, ppl, sets))

    # THE SHEET: a window a block; in it a set a pair (twin | game), three pairs a row
    PAD, GAP, LINE, PER = 8, 14, 15, 3
    f, fb, fs = font(13), font(17), font(12)
    head = ['THE OGRE\'S SHUFFLE DUST IN THE GAME: the game\'s own painter on the scene\'s own ring. Cuts at 100 percent, true size. In each pair: LEFT the twin (the look painted by nothing), RIGHT THE GAME.',
            f'Over main {MAIN[:8]}, the scene\'s DUST rev 1 350c7457, head {HEAD[:8]}. Seed 20261202. The first two pairs of a window are HIS REAL STEP in his own fight (the arena\'s floor as the game has it);',
            'the other four are A STAND-IN STEP on the dev page with NO OGRE (the page\'s ride reaches none on those floors): the same painter on a twin ring, read back from the drawn picture.',
            PARTNER]
    widths, heights = [], []
    for plain, ppl, sets in blocks:
        side = int(round(CUT * ppl))
        widths.append(PER * (2 * side + 4) + (PER - 1) * GAP)
        heights.append(30 + math.ceil(len(sets) / PER) * (side + 4 * LINE + 10))
    Wd = max(widths) + 2 * PAD
    Hd = PAD + len(head) * (LINE + 3) + 8 + sum(heights) + PAD
    sheet = Image.new('RGB', (Wd, Hd), BG)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for i, line in enumerate(head):
        dr.text((PAD, y), line, font=fb if i == 0 else f, fill=WARM if i == len(head) - 1 else INK)
        y += LINE + 3 + (4 if i == 0 else 0)
    y += 4
    for plain, ppl, sets in blocks:
        side = int(round(CUT * ppl))
        dr.text((PAD, y + 6), f'{plain}, {ppl:.2f} px a L: each cut {side} px a side', font=fb, fill=INK)
        y += 30
        for i, (title, m, a, b) in enumerate(sets):
            col, row = i % PER, i // PER
            x = PAD + col * (2 * side + 4 + GAP)
            yy = y + row * (side + 4 * LINE + 10)
            dr.text((x, yy), title, font=fs, fill=WARM if m.get('standIn') else INK)
            sheet.paste(a, (x, yy + LINE + 2))
            sheet.paste(b, (x + side + 4, yy + LINE + 2))
            ty = yy + LINE + 2 + side + 2
            dr.text((x, ty), f'MEASURED on the still: differs from its twin in {m["differPx"]} px, all within {FAR:g} radii of the boot; lighter px {m["lighterPx"]}', font=fs, fill=DIM)
            dr.text((x, ty + LINE), f'place: {m["offLongPx"]} px off where it is laid (0 wanted); breadth {m["widePx"]} px of {m["mayBeWidePx"]} allowed; floor light {m["floorLightOf255"]} of 255', font=fs, fill=DIM)
        y += math.ceil(len(sets) / PER) * (side + 4 * LINE + 10)
    name = f'Dusk Knight - The Ogres shuffle dust IN THE GAME, his real step and a stand-in step on the darkest floor and the palest paving of land 1, computer and upright phone at true size - main {MAIN[:8]} - {Wd}x{Hd}.png'
    out['sheet'] = name
    for dst in (PROOF, MAIL):
        sheet.save(dst / name, optimize=True)
    (PROOF / 'shuffle-dust-game-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    size = (PROOF / name).stat().st_size
    print(name, size, 'B')
    if size > 3_000_000:
        die(f'the sheet is {size} B, over 3,000,000')
    for wn, w in out['windows'].items():
        for m in w['realFight'] + w['standIn']:
            print(wn, m['what'], 'differ', m['differPx'], 'lighter', m['lighterPx'], 'off', m['offPx'], 'wide', m['widePx'], '/', m['mayBeWidePx'], 'floor', m['floorLightOf255'], 'rise', m['greatestRiseOf765'], m['meanRiseOf255'])


if __name__ == '__main__':
    main()
