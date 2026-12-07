#!/usr/bin/env python3
"""
THE OGRE'S TRIP IN THE GAME: ONE SHEET, T AS IT IS BESIDE ITS TWIN AND TWO OFFERS (the lead's order of Dec 7, 2026, 9:44 AM MT: "ONE sheet of the trip in
the game (the same ride and steps, computer and upright phone, true size and the place enlarged, beside the twin) with at most two offers of yours by which
the three steps are told apart and found at a glance among the knights own effects, with your own faults of each; no flash, and nothing that reads as a
danger mark."). NOTHING BUILT: the offers are a scratch of the painter (src/world/effects/ogre.ts, SHUFFLE_OFFER), named on the dev page for one picture.

THE STILLS (src/world/effects/dev/trip-stills.mjs: the scene builder's own ride and steps of his 38f73fcc, his dev page; for each of the three quick steps
the same ride again to ON ticks after the step; four pictures of the whole window at 100 percent: the game as it is, the twin, offer A, offer B):
  node src/world/effects/dev/trip-stills.mjs --window wide
  node src/world/effects/dev/trip-stills.mjs --window phoneUpright
    (the two at once, never beside a tsc or a packer)
  DK_MAIN=<the landed main under the tree> DK_HEAD=<this tree's head> python3 -u assets-src/fx-ogre/trip_sheet.py

WHAT THE SCRIPT PROVES before it writes the sheet, ON THE DRAWN PICTURES ALONE, for every window and step (it stops where one fails):
  THEY DIFFER  T, A and B are each not the twin, A is not T, B is not A, pixel for pixel
  ONE RIDE     outside FAR radii of his about his ground point each of the three IS the twin, pixel for pixel
  THE PLACE    the middle of the change each makes against the twin (every px that differs, weighted by its change of light), from his ground point, in px
               and in his radii: A's and B's must lie outside his rim (more than one radius), as the sheet claims
  APART        how far the middle moves round him from one step to the next, T beside A and B
  THE EDGE     B is darker than A (by FOUND or more) on some px: the dark edge is in the picture
It writes proof/trip-measures.json and the sheet (cuts at 100 percent and the place at ENLARGE times, nearest px: said on the sheet) under proof/ and in
out/work/mail.
"""
import json
import math
import os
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
FOUND = 8      # PICK: a px is lighter or darker where the sum of its three colours stands this much off the twin's (of 765)
FAR = 4.0      # PICK: radii of his about his ground point outside which a still must be its twin
# PICK: the cut at true size and the place enlarged, px of each window (small, so that the one sheet stays under 3,000,000 B with no lossy step:
# the scene builder's still of 9:42 AM shows the whole fight about him at true size)
CUTS = {'wide': (220, 144), 'phoneUpright': (220, 180)}
PLACES = {'wide': (124, 72), 'phoneUpright': (136, 124)}
ENLARGE = 2          # PICK: times (nearest px)
PARTNER = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
BG, INK, DIM, WARM = (24, 24, 28), (236, 232, 222), (170, 166, 158), (255, 214, 140)
WINDOWS = [('wide', 'THE COMPUTER, 1920x1080'), ('phoneUpright', 'THE UPRIGHT PHONE, 1179x2556')]
STATES = [('twin', 'NO DUST', 'the twin: the puffs held aside'), ('asitis', 'THE GAME AS IT IS', 'T, as it rides T57'), ('A', 'OFFER A: THE KICK', 'thrown out past his rim, small, whole then gone'), ('B', 'OFFER B: A, DARK EDGE', 'A with the bodies\' dark edge colour under it')]


def die(msg):
    print('STOPPED: ' + msg)
    sys.exit(1)


def font(size, bold=False):
    for p in (f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    die('no font')


def load(p):
    return np.asarray(Image.open(ROOT / p).convert('RGB')).astype(np.int32)


def against(pic, twin, ox, oy, rpx):
    diff = (pic != twin).any(axis=2)
    n = int(diff.sum())
    if n == 0:
        return None
    rise = (pic - twin).sum(axis=2)
    change = np.abs(pic - twin).sum(axis=2) / 3.0
    ys, xs = np.nonzero(diff)
    w = change[diff]
    mx, my = float((xs * w).sum() / w.sum()), float((ys * w).sum() / w.sum())
    far = np.hypot(xs - ox, ys - oy).max() / rpx
    return {'differPx': n, 'lighterPxByFound': int((rise >= FOUND).sum()), 'darkerPxByFound': int((rise <= -FOUND).sum()),
            'meanChangeOfLightOf255': round(float(w.mean()), 1), 'mostChangeOf255': round(float(w.max()), 1),
            'box': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], 'breadthPx': int(xs.max() - xs.min() + 1),
            'middle': [round(mx, 1), round(my, 1)], 'middleFromHisGroundPointPx': [round(mx - ox, 1), round(my - oy, 1)],
            'middleFromHisGroundPointRadii': round(math.hypot(mx - ox, my - oy) / rpx, 2), 'farthestDifferingPxRadii': round(float(far), 2),
            'darker': (rise <= -FOUND)}


def crop(pic, cx, cy, size):
    h, w = pic.shape[:2]
    x0 = int(round(min(max(cx - size[0] / 2, 0), w - size[0])))
    y0 = int(round(min(max(cy - size[1] / 2, 0), h - size[1])))
    return Image.fromarray(pic[y0:y0 + size[1], x0:x0 + size[0]].astype(np.uint8)), (x0, y0)


def main():
    if len(MAIN) != 40 or len(HEAD) != 40:
        die('DK_MAIN and DK_HEAD are the two full shas')
    out = {'main': MAIN, 'head': HEAD, 'picks': {'FOUND_of_765': FOUND, 'FAR_radii': FAR, 'CUT_px': CUTS, 'PLACE_px': PLACES, 'ENLARGE': ENLARGE}, 'windows': {}}
    cells = {}
    for name, _ in WINDOWS:
        CUT, PLACE = CUTS[name], PLACES[name]
        facts = json.loads((WORK / 'trip' / name / 'facts.json').read_text())
        W = {'level': facts['level'], 'ride': facts['ride'], 'seed': facts['seed'], 'ticksAfterTheStep': facts['on'], 'theStepsTicks': [s['stepTick'] for s in facts['stills']],
             'hisStillsTick': facts['his']['tick'], 'riderTakenOverAtTick': facts['his']['takenAt'], 'pxPerL': facts['stills'][0]['pxPerL'], 'steps': []}
        for s in facts['stills']:
            ox, oy, rpx = s['ogreX'], s['ogreY'], s['ogreR'] * s['pxPerL']
            pics = {k: load(v) for k, v in s['files'].items()}
            if tuple(pics['twin'].shape[:2]) != (facts['height'], facts['width']):
                die(f'{name} step {s["step"]}: the still is not the window\'s size')
            what = f'{name} step {s["step"]}'
            m = {}
            for k in ('asitis', 'A', 'B'):
                r = against(pics[k], pics['twin'], ox, oy, rpx)
                if r is None:
                    die(f'{what}: {k} IS its twin, pixel for pixel')
                if r['farthestDifferingPxRadii'] > FAR:
                    die(f'{what}: {k} differs from the twin {r["farthestDifferingPxRadii"]} radii from him: not one ride')
                m[k] = r
            a_t = int((pics['A'] != pics['asitis']).any(axis=2).sum())
            b_a = int((pics['B'] != pics['A']).any(axis=2).sum())
            if a_t == 0 or b_a == 0:
                die(f'{what}: A is T ({a_t} px differ) or B is A ({b_a} px differ)')
            for k in ('A', 'B'):
                if m[k]['middleFromHisGroundPointRadii'] <= 1:
                    die(f'{what}: the middle of {k} lies {m[k]["middleFromHisGroundPointRadii"]} radii from his ground point: not outside his rim')
            edge = int(((pics['A'] - pics['B']).sum(axis=2) >= FOUND).sum())
            if edge == 0:
                die(f'{what}: B is darker than A on no px: no dark edge in the picture')
            for k in m:
                del m[k]['darker']
            W['steps'].append({'step': s['step'], 'theStepsTick': s['stepTick'], 'tick': s['tick'], 'puffsTheSceneListed': s['puffs'], 'theirSteps': s['since'], 'ways': s['ways'],
                               'hisPose': s['pose'], 'hisGroundPointPx': [round(ox, 1), round(oy, 1)], 'hisRadiusPx': round(rpx, 2),
                               'T': m['asitis'], 'A': m['A'], 'B': m['B'], 'pxAdiffersFromT': a_t, 'pxBdiffersFromA': b_a, 'pxWhereBisDarkerThanAbyFound': edge})
            # the place enlarged: about the middle of the box all three change
            bx = [m[k]['box'] for k in m]
            ux, uy = (min(b[0] for b in bx) + max(b[2] for b in bx)) / 2, (min(b[1] for b in bx) + max(b[3] for b in bx)) / 2
            union = (max(b[2] for b in bx) - min(b[0] for b in bx) + 1, max(b[3] for b in bx) - min(b[1] for b in bx) + 1)
            W['steps'][-1]['theBoxAllThreeChangePx'] = list(union)
            if union[0] > PLACE[0] or union[1] > PLACE[1]:
                die(f'{what}: the box all three change ({union[0]}x{union[1]}) is larger than the place shown ({PLACE[0]}x{PLACE[1]})')
            # the cut at true size: about him, moved no further than keeps the box inside
            cx = min(max(ox, ux + union[0] / 2 - CUT[0] / 2 + 4), ux - union[0] / 2 + CUT[0] / 2 - 4) if union[0] + 8 <= CUT[0] else ux
            cy = min(max(oy, uy + union[1] / 2 - CUT[1] / 2 + 4), uy - union[1] / 2 + CUT[1] / 2 - 4) if union[1] + 8 <= CUT[1] else uy
            for k, _, _ in STATES:
                true, _ = crop(pics[k], cx, cy, CUT)
                place, _ = crop(pics[k], ux, uy, PLACE)
                cells[(name, s['step'], k)] = (true, place.resize((PLACE[0] * ENLARGE, PLACE[1] * ENLARGE), Image.NEAREST))
        # APART: how far the middle moves round him from one step to the next (from his ground point, so the camera's own move is out of it)
        for k in ('T', 'A', 'B'):
            W[f'{k}_middleMovesFromStepToStepPx'] = [round(math.hypot(W['steps'][i + 1][k]['middleFromHisGroundPointPx'][0] - W['steps'][i][k]['middleFromHisGroundPointPx'][0],
                                                                      W['steps'][i + 1][k]['middleFromHisGroundPointPx'][1] - W['steps'][i][k]['middleFromHisGroundPointPx'][1]), 1) for i in range(len(W['steps']) - 1)]
        out['windows'][name] = W

    for name, _ in WINDOWS:
        Wn = out['windows'][name]
        for st in Wn['steps']:
            print(name, 'step', st['step'], 'tick', st['tick'], *[f"{k}: {st[k]['differPx']} px, mean {st[k]['meanChangeOfLightOf255']}, middle {st[k]['middleFromHisGroundPointRadii']} r, breadth {st[k]['breadthPx']}, darker {st[k]['darkerPxByFound']};" for k in ('T', 'A', 'B')])
        print(name, 'moves', {k: Wn[f'{k}_middleMovesFromStepToStepPx'] for k in ('T', 'A', 'B')})
        print(name, 'the box all three change', [st['theBoxAllThreeChangePx'] for st in Wn['steps']])

    # THE SHEET
    f_t, f_h, f_s = font(17, True), font(13, True), font(12)
    LAB = 200
    cws = {n: CUTS[n][0] + 4 + PLACES[n][0] * ENLARGE for n, _ in WINDOWS}
    chs = {n: max(CUTS[n][1], PLACES[n][1] * ENLARGE) for n, _ in WINDOWS}
    Wd = LAB + 3 * (max(cws.values()) + 10) + 6
    foot = [
        f'Each cell: left, the window cut at 100 percent (true size); right, the place of the dust at {ENLARGE * 100} percent (nearest px). The same ride and steps as the scene builder\'s still of 9:42 AM (his 38f73fcc):',
        'a player\'s ride of judged/, then round the Ogre; his still shows the whole fight about him at true size. MEASURED by the script on these stills before the sheet was made: T, A and B each differ from the twin,',
        'A from T and B from A, pixel for pixel; outside 4 of his radii each IS the twin; the middle of A and of B lies outside his rim; B is darker than A on some px (the edge).',
        'A SCRATCH of the painter, named on the dev page for one picture. NOTHING BUILT. No take: the two kept dust pieces of the pack, by paint alone. No flash: nothing is laid by adding light.',
        f'main {MAIN[:8]} under the scene builder\'s 38f73fcc and the scratch {HEAD[:8]}.',
        PARTNER,
    ]
    H = 44 + sum(70 + 4 * (chs[n] + 6) for n, _ in WINDOWS) + 12 + len(foot) * 18 + 10
    im = Image.new('RGB', (Wd, H), BG)
    d = ImageDraw.Draw(im)
    d.text((12, 12), 'THE OGRE\'S THREE QUICK STEPS OF WRONG FOOT IN THE GAME: no dust, the game as it is (T), and two offers', font=f_t, fill=INK)
    y = 44
    for name, said in WINDOWS:
        Wn = out['windows'][name]
        CUT, PLACE, cw, ch = CUTS[name], PLACES[name], max(cws.values()), chs[name]
        d.text((12, y + 6), said, font=f_h, fill=WARM)
        y += 20
        for i, st in enumerate(Wn['steps']):
            x = LAB + i * (cw + 10)
            d.text((x, y + 6), f'{Wn["ticksAfterTheStep"]} ticks after STEP {st["step"]} (tick {st["tick"]}; {st["puffsTheSceneListed"]} listed; pose {st["hisPose"]})', font=f_s, fill=INK)
        y += 30
        d.text((LAB, y), 'true size', font=f_s, fill=DIM)
        d.text((LAB + CUT[0] + 4, y), f'the place at {ENLARGE * 100} percent', font=f_s, fill=DIM)
        y += 20
        for k, title, sub in STATES:
            d.text((12, y + 4), title, font=f_h, fill=INK)
            for j, line in enumerate(wrap(d, sub, f_s, LAB - 20)):
                d.text((12, y + 24 + j * 15), line, font=f_s, fill=DIM)
            if k != 'twin':
                key = 'T' if k == 'asitis' else k
                d.text((12, y + 74), 'the middle moves from', font=f_s, fill=DIM)
                d.text((12, y + 89), 'step to step, px:', font=f_s, fill=DIM)
                d.text((12, y + 104), ', '.join(str(v) for v in Wn[f'{key}_middleMovesFromStepToStepPx']), font=f_s, fill=INK)
            for i, st in enumerate(Wn['steps']):
                x = LAB + i * (cw + 10)
                true, place = cells[(name, st['step'], k)]
                im.paste(true, (x, y))
                im.paste(place, (x + CUT[0] + 4, y))
            y += ch + 6
    y += 12
    for line in foot:
        if d.textlength(line, font=f_s) > Wd - 24:
            die(f'a line of the foot is wider than the sheet: {line[:60]}')
        d.text((12, y), line, font=f_s, fill=DIM)
        y += 18
    PROOF.mkdir(exist_ok=True)
    MAIL.mkdir(parents=True, exist_ok=True)
    fname = f'Dusk Knight - The Ogres three quick steps of Wrong Foot IN THE GAME, no dust, T as it is and two offers, computer and upright phone at true size and the place enlarged, a scratch - main {MAIN[:8]} - {Wd}x{H}.png'
    im.save(PROOF / fname, optimize=True)
    size = (PROOF / fname).stat().st_size
    if size > 3_000_000:
        die(f'the sheet is {size} B, over 3,000,000')
    (MAIL / fname).write_bytes((PROOF / fname).read_bytes())
    out['sheet'] = {'file': fname, 'bytes': size, 'size': [Wd, H]}
    (PROOF / 'trip-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    print(fname, size, 'B')


def wrap(d, text, f, width):
    lines, cur = [], ''
    for word in text.split():
        t = (cur + ' ' + word).strip()
        if d.textlength(t, font=f) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = word
    return lines + [cur]


if __name__ == '__main__':
    main()
