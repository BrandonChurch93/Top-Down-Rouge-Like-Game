#!/usr/bin/env python3
"""
THE SHEET OF THE LIGHT BEGUN AT THE WING (the lead's rulings of Dec 7, 2026, 5:29 AM MT, (b), and 9:17 AM MT): the Holy line's sweep AS BUILT beside
ONE OFFER by paint alone, at the gallop and standing, both ways, on the darkest floor and the palest paving, on the computer and the upright phone at
true size. NOTHING BUILT: the offer lives on the dev page alone (src/world/effects/dev/wings.ts, wingRooted; dev.ts, wingsRooted; still.mjs
--wingsrooted). The stills are made by wing_rooted_stills.sh, which says what in them is of the game and what is not.

  python3 assets-src/fx-flare/wing_rooted_sheet.py cut <a job's folder> <the sweep's tick>     (the stills script calls it as each job ends)
  python3 assets-src/fx-flare/wing_rooted_sheet.py plume                                       (the plume piece's long line, read on the game's pack)
  python3 assets-src/fx-flare/wing_rooted_sheet.py sheet <main sha, short> <the sha under the work, short>

THE SHEET IS WRITTEN ONLY AFTER THE STILLS ARE PROVED (the script breaks otherwise), each proof on the stills themselves:
  (1) on every step before the wing's closing step the still as built, the offer's and the twin's (the wing alone, the light painted by nothing) are
      three unlike pictures, px for px; on the closing step all three are one picture (nothing of either light is left);
  (2) THE OFFER BEGINS AT THE WING: the px of floor between its light (the offer's still less the twin) and the knight's drawn wing (the twin less the
      still of the job with no wing): 0 wanted, the number said, and the script breaks over BETWEEN_MOST; the same for the light as built, for the eye
      to set beside;
  (3) THE OFFER IS NO LONGER THAN THE HORSE: its farthest seen px from the middle of the drawn wing, against the horse's drawn length (the frame's
      width by name in the game's pack, by the still's own px to a unit: that length is STATED by the pack, the light's is MEASURED);
  (4) on every step after the sweep's tick the offer lies to his rear (the middle of its light against the middle of the drawn wing, by the way the
      still's facts say he faces) and is PALEST AT ITS TIPS (the mean strength of its light in the outer third of its reach under that of the inner
      third and of the middle third). On the sweep's own tick the light is short and most of it under the horse: its numbers are said, not held;
  (5) the show of a hit is on him in no picture (the facts' word of his state, and the tick past his safety). A picture in which it is on him is
      COVERED: it is not read for the place, it is named with its raw numbers, and the script breaks over a tenth of a window's pictures (the ruling
      of Dec 7, 7:02 PM MT). A hit long past leaves his bar short and nothing on him: the last hit's tick and his bar are said in the measures.
PICKS of this script (none a number of the game): SEEN, WING_SEEN (how many steps of 255 make a px count as light, as wing), the panes, the steps
shown, the picture's quality. The beat's steps are read by name (wings_last_beat.py), the two sweeps' ticks from the stills script's note.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
PROOF = HERE / 'proof'
PACK = ROOT / 'public/assets/common'
# PICKS (the disk alone): half the pane cut about the knight's point, px each way; the job `none` is read for the wing's own px alone and is cut closer
PANE = {'wide': (200, 260), 'phoneUpright': (240, 310)}
PANE_NONE = {'wide': (130, 130), 'phoneUpright': (160, 160)}
# PICKS of the sheet: a pane of the sheet about his point, px toward his rear, toward his front, up and down; riding right, then riding left (there
# he rides up the window too, the two leaves of the built light lie aslant, and the pane is cut evenly about him to hold both whole)
SHOWN = {'wide': {'R': (150, 120, 200, 200), 'L': (135, 135, 200, 200)}, 'phoneUpright': {'R': (180, 144, 236, 236), 'L': (162, 162, 236, 236)}}
SEEN, WING_SEEN, BETWEEN_MOST = 10, 24, 2
FLOORS = {'d': ('the darkest floor', 1.1), 'p': ('the palest paving', 1.5)}
WINDOWS = {'wide': 'computer', 'phoneUpright': 'upright phone'}
WAYS = {'R': 'riding right', 'L': 'riding left'}
GAITS = {'g': 'at the gallop', 's': 'standing'}
PARTNER = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright '
           'line before Brandon\'s word in writing.')
GROUND = (16, 16, 20)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def die(why):
    print('BROKEN: ' + why); sys.exit(1)


def cut(folder, at):
    """Each still of a job cut, lossless and unscaled, to a pane about the knight's point as the still's facts say it; the full stills removed."""
    folder = Path(folder)
    facts = json.load(open(next(folder.glob('FACTS-*.json'))))
    out = {'at': int(at), 'seed': facts.get('seed'), 'replay': facts.get('replay'), 'stills': []}
    for s in facts['stills']:
        f = ROOT / s['file']
        if 'standin' in f.name or s['tick'] < int(at):
            f.unlink(missing_ok=True); continue
        k = s['knight'][0]; hw, hh = (PANE_NONE if folder.name.endswith('_none') else PANE)[s['window']]
        im = Image.open(f).convert('RGB')
        x0, y0 = int(round(k['px'])) - hw, int(round(k['py'])) - hh
        box = (max(0, x0), max(0, y0), min(im.width, x0 + 2 * hw), min(im.height, y0 + 2 * hh))
        name = f'step{s["tick"] - int(at):02d}.png'
        im.crop(box).save(folder / name)
        out['stills'].append({'file': name, 'step': s['tick'] - int(at), 'tick': s['tick'], 'window': s['window'], 'width': s['width'], 'height': s['height'],
                              'pxPerL': s['pxPerL'], 'knight': [k['px'], k['py']], 'look': k.get('look'), 'cut': list(box), 'riderHurt': s.get('riderHurt'),
                              'wingBeat': s.get('wingBeat'), 'wingsRooted': s.get('wingsRooted'), 'wingsRootedSeen': s.get('wingsRootedSeen'),
                              'holy': [q for q in (s.get('shapes') or []) if 'holy' in json.dumps(q)][:4], 'sha256': s.get('sha256')})
        f.unlink()
    json.dump(out, open(folder / 'cut.json', 'w'), indent=1)
    for f in folder.glob('FACTS-*.json'): f.unlink()


def plume():
    """The plume piece's long line, read on the game's pack: the line through the middle of its paint along which the paint lies longest."""
    src = (ROOT / 'src/world/effects/dev/wings.ts').read_text()
    name = src.split("plume: '")[1].split("'")[0]
    picks = [[float(v) for v in src.split(key + ': [')[1].split(']')[0].split(',')] for key in ('plumeFrom', 'plumeTo')]
    pack = json.loads((PACK / 'pack.json').read_text()); f = pack['frames'][name]
    a = np.asarray(Image.open(PACK / pack['sheets'][f['sheet']]['file']).convert('RGBA'))[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w'], 3].astype(float)
    ys, xs = np.nonzero(a > 0); w = a[ys, xs]
    cx, cy = (xs * w).sum() / w.sum(), (ys * w).sum() / w.sum()
    X = np.stack([xs - cx, ys - cy], 1)
    ax = np.linalg.eigh((X * w[:, None]).T @ X / w.sum())[1][:, 1]
    if ax[1] < 0: ax = -ax
    pr = X @ ax
    ends = [[round(float((cx + ax[0] * p + 0.5) / f['w']), 3), round(float((cy + ax[1] * p + 0.5) / f['h']), 3)] for p in (pr.min(), pr.max())]
    off = [round(float(abs((p[0] * f['w'] - 0.5 - cx) * -ax[1] + (p[1] * f['h'] - 0.5 - cy) * ax[0])), 1) for p in picks]
    return {'frame': name, 'px': [f['w'], f['h']], 'theLongLineOfItsPaintAsSharesOfTheFrame': ends, 'thePicksOfWingsTs': picks,
            'pxOfTheFrameFromEachPickToThatLine': off}


def job(ride, name):
    folder = WORK / f'wr_{ride}_{name}'
    c = json.load(open(folder / 'cut.json'))
    return {s['step']: (np.asarray(Image.open(folder / s['file']).convert('RGB')).astype(np.int16), s) for s in c['stills']}


def at_of(ride):
    """The tick of a ride's sweep, as its four jobs were told it."""
    ats = {json.load(open(WORK / f'wr_{ride}_{n}' / 'cut.json'))['at'] for n in ('built', 'offer', 'wing', 'none')}
    if len(ats) != 1: die(f'{ride}: its four jobs are not of one tick {sorted(ats)}')
    return ats.pop()


def measure(ride, close):
    """One ride's four jobs, step by step, on the stills themselves."""
    from scipy import ndimage
    B, O, T, N = [job(ride, n) for n in ('built', 'offer', 'wing', 'none')]
    if not (sorted(B) == sorted(O) == sorted(T) == sorted(N)): die(f'{ride}: the four jobs do not hold the same steps')
    rows = []
    for st in sorted(T):
        (b, mb), (o, mo), (t, mt), (n, mn) = B[st], O[st], T[st], N[st]
        if not (mb['cut'] == mo['cut'] == mt['cut'] and mb['knight'] == mo['knight'] == mt['knight'] == mn['knight']):
            die(f'{ride} step {st}: the four jobs are not one ride (his point or the pane differs)')
        kx, ky = mt['knight'][0] - mt['cut'][0], mt['knight'][1] - mt['cut'][1]
        hurt = mt['riderHurt'] or {}
        covered = hurt.get('state') not in (None, 'undefined') or (hurt.get('safetyUntil') or 0) >= mt['tick']
        row = {'step': st, 'tick': mt['tick'], 'pxPerL': mt['pxPerL'], 'hisPointInTheWindow': mt['knight'], 'lastHitAtTick': hurt.get('hitAt'), 'hp': [hurt.get('hp'), hurt.get('maxHp')], 'covered': bool(covered),
               'pxUnlike': {'builtAndTwin': int((b != t).any(2).sum()), 'offerAndTwin': int((o != t).any(2).sum()), 'builtAndOffer': int((b != o).any(2).sum())}}
        x0, y0 = mn['cut'][0] - mt['cut'][0], mn['cut'][1] - mt['cut'][1]
        wing = np.zeros(t.shape[:2], bool)
        wing[y0:y0 + n.shape[0], x0:x0 + n.shape[1]] = np.abs(t[y0:y0 + n.shape[0], x0:x0 + n.shape[1]] - n).max(2) >= WING_SEEN
        row['wingPx'] = int(wing.sum())
        seen = mo.get('wingsRootedSeen')
        if row['wingPx'] < 50: die(f'{ride} step {st}: the wing is not seen on the twin ({row["wingPx"]} px)')
        ys, xs = np.nonzero(wing)
        mx, my = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
        row['theDrawnWingsMiddleFromHisPoint'] = [round(float(mx - kx), 1), round(float(my - ky), 1)]
        if seen:
            row['facingSaid'] = seen['facing']; row['horsePxStatedByThePack'] = None
            row['theRootThePageLaidFromTheDrawnWingsMiddle'] = [round(float(seen['px'] - mo['cut'][0] - mx), 1), round(float(seen['py'] - mo['cut'][1] - my), 1)]
        near = ndimage.distance_transform_edt(~wing)
        yy, xx = np.mgrid[0:t.shape[0], 0:t.shape[1]]
        far = np.hypot(xx + 0.5 - mx, yy + 0.5 - my); tip = np.hypot(xx + 0.5 - kx, yy + 0.5 - ky)
        for nm, pic in (('offer', o), ('built', b)):
            strong = np.abs(pic - t).max(2); light = strong >= SEEN
            if not light.any(): row[nm] = None; continue
            ly, lx = np.nonzero(light); reach = float(far[light].max())
            thirds = [float(strong[light & (far >= reach * i / 3) & (far < reach * (i + 1) / 3 + (1e-6 if i == 2 else 0))].mean()) if (light & (far >= reach * i / 3) & (far < reach * (i + 1) / 3 + (1e-6 if i == 2 else 0))).any() else 0.0 for i in range(3)]
            row[nm] = {'lightPx': int(light.sum()), 'strongestStepOf255': int(strong.max()),
                       'pxOfFloorBetweenTheLightAndTheWing': int(max(0, round(float(near[light].min())) - 1)),
                       'farthestLightFromTheDrawnWingsMiddlePx': round(reach, 1), 'farthestLightFromHisPointPx': round(float(tip[light].max()), 1),
                       'theLightsMiddleFromTheDrawnWingsMiddle': [round(float(lx.mean() + 0.5 - mx), 1), round(float(ly.mean() + 0.5 - my), 1)],
                       'meanStrengthByThirdsOutward': [round(v, 1) for v in thirds]}
        rows.append(row)
    return rows


def wrap(draw, text, font, width):
    out, line = [], ''
    for word in text.split(' '):
        trial = (line + ' ' + word).strip()
        if draw.textlength(trial, font=font) <= width or not line: line = trial
        else: out.append(line); line = word
    if line: out.append(line)
    return out


def sheet(main, under):
    note = Path(os.environ.get('WR_LOGS', '/tmp/wr/logs')) / 'beat.txt'
    r_at, l_at, beat, spread, close, stage, halt_before = [int(v) for v in note.read_text().split()]
    pack = json.loads((PACK / 'pack.json').read_text())
    src = (ROOT / 'src/world/effects/dev/wings.ts').read_text()
    horse = pack['frames'][src.split("horseFrame: '")[1].split("'")[0]]
    share = float(src.split('WING_ROOTED = {')[1].split('reach: ')[1].split(',')[0])
    shown = (0, 4, spread, 20)
    said = {'what': 'the light begun at the wing: the Holy line\'s sweep as built beside one offer by paint alone; nothing built',
            'main': main, 'under': under, 'picks': {'SEEN': SEEN, 'WING_SEEN': WING_SEEN, 'stepsShown': list(shown)},
            'theBeat': {'steps': beat, 'spreadFrom': spread, 'closingFrom': close, 'stage': stage}, 'theSweepsTicks': {'R': r_at, 'L': l_at},
            'standing': f'halted {halt_before} ticks before the sweep', 'thePlume': plume(),
            'theHorse': {'frame': src.split("horseFrame: '")[1].split("'")[0], 'wL': horse['wL']}, 'theOffersReachAsAShareOfTheHorse': share, 'rides': {}, 'leaves': []}
    leaves = []
    for F in FLOORS:
        for W in WINDOWS:
            total = covered = 0; got = {}
            sums = {'offerBetween': [], 'builtBetween': [], 'offerFar': [], 'builtFar': [], 'offerTip': [], 'builtTip': [], 'rootOff': [], 'offerThirds': [], 'builtThirds': [], 'horse': None, 'unlike': 0, 'equalAtClose': 0}
            for WAY in WAYS:
                for G in GAITS:
                    ride = f'{F}_{W}_{WAY}_{G}'
                    rows = measure(ride, close); got[ride] = rows; said['rides'][ride] = {'theSweepsTick': at_of(ride), 'steps': rows}
                    for row in rows:
                        total += 1
                        horse_px = horse['wL'] * row['pxPerL']; row['horsePxStatedByThePack'] = round(horse_px, 2); sums['horse'] = round(horse_px, 1)
                        if row['covered']:
                            covered += 1; print(f'COVERED, not read for the place: {ride} step {row["step"]}: {json.dumps(row)}'); continue
                        u = row['pxUnlike']
                        if row['step'] < close:
                            # (1)
                            if not (u['builtAndTwin'] > 0 and u['offerAndTwin'] > 0 and u['builtAndOffer'] > 0): die(f'{ride} step {row["step"]}: the three stills are not three unlike pictures {u}')
                            sums['unlike'] += 1
                            o, b = row['offer'], row['built']
                            if not o or not b: die(f'{ride} step {row["step"]}: no light seen')
                            # (2)
                            if o['pxOfFloorBetweenTheLightAndTheWing'] > BETWEEN_MOST: die(f'{ride} step {row["step"]}: the offer does not begin at the wing: {o["pxOfFloorBetweenTheLightAndTheWing"]} px of floor between')
                            # (3)
                            if o['farthestLightFromTheDrawnWingsMiddlePx'] > horse_px: die(f'{ride} step {row["step"]}: the offer is longer than the horse: {o["farthestLightFromTheDrawnWingsMiddlePx"]} px against {horse_px:.1f}')
                            # (4)
                            want = 'R' if row['facingSaid'] == 1 else 'L'
                            if want != WAY: die(f'{ride} step {row["step"]}: he faces {row["facingSaid"]} in a ride named {WAY}')
                            if row['step'] > 0:
                                if o['theLightsMiddleFromTheDrawnWingsMiddle'][0] * row['facingSaid'] >= 0: die(f'{ride} step {row["step"]}: the offer does not lie to his rear')
                                m3 = o['meanStrengthByThirdsOutward']
                                if not (m3[2] < m3[0] and m3[2] < m3[1]): die(f'{ride} step {row["step"]}: the offer is not palest at its tips {m3}')
                                if row['step'] == spread: sums['offerThirds'].append(m3); sums['builtThirds'].append(b['meanStrengthByThirdsOutward'])
                            sums['offerBetween'].append(o['pxOfFloorBetweenTheLightAndTheWing']); sums['builtBetween'].append(b['pxOfFloorBetweenTheLightAndTheWing'])
                            sums['offerFar'].append(o['farthestLightFromTheDrawnWingsMiddlePx']); sums['builtFar'].append(b['farthestLightFromTheDrawnWingsMiddlePx'])
                            sums['offerTip'].append(o['farthestLightFromHisPointPx']); sums['builtTip'].append(b['farthestLightFromHisPointPx'])
                            if row['step'] >= spread: sums['rootOff'].append(float(np.hypot(*row['theRootThePageLaidFromTheDrawnWingsMiddle'])))
                        else:
                            if not (u['builtAndTwin'] == 0 and u['offerAndTwin'] == 0): die(f'{ride} step {row["step"]}: light is left on the closing step {u}')
                            sums['equalAtClose'] += 1
            if covered * 10 > total: die(f'{F} {W}: {covered} of {total} pictures covered: over a tenth')
            leaf = {'floor': FLOORS[F][0], 'window': WINDOWS[W], 'pictures': total, 'covered': covered, 'stepsWithThreeUnlikePictures': sums['unlike'], 'closingStepsWhereAllThreeAreOnePicture': sums['equalAtClose'],
                    'offer': {'pxOfFloorBetweenTheLightAndTheWing': [min(sums['offerBetween']), max(sums['offerBetween'])], 'farthestLightFromTheDrawnWingsMiddlePx': max(sums['offerFar']), 'farthestLightFromHisPointPx': max(sums['offerTip']), 'meanStrengthByThirdsOutwardAtTheSpreadStep': [round(float(v), 1) for v in np.mean(sums['offerThirds'], axis=0)]},
                    'built': {'pxOfFloorBetweenTheLightAndTheWing': [min(sums['builtBetween']), max(sums['builtBetween'])], 'farthestLightFromTheDrawnWingsMiddlePx': max(sums['builtFar']), 'farthestLightFromHisPointPx': max(sums['builtTip']), 'meanStrengthByThirdsOutwardAtTheSpreadStep': [round(float(v), 1) for v in np.mean(sums['builtThirds'], axis=0)]},
                    'horsePxStatedByThePack': sums['horse'], 'theRootThePageLaidFromTheDrawnSpreadWingsMiddlePx': [round(min(sums['rootOff']), 1), round(max(sums['rootOff']), 1)]}
            leaves.append((F, W, got, leaf)); print(json.dumps(leaf))
    # every still is proved: the leaves
    PROOF.mkdir(exist_ok=True)
    for F, W, got, leaf in leaves:
        back, front, up, down = SHOWN[W]['R']; pw, ph = back + front, up + down
        f15, f17, b17, b22 = ImageFont.truetype(FONT, 15), ImageFont.truetype(FONT, 17), ImageFont.truetype(BOLD, 17), ImageFont.truetype(BOLD, 22)
        gap, mid, left, pad = 4, 28, 150, 18
        width = pad + left + 8 * pw + 6 * gap + mid + pad
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        o, b = leaf['offer'], leaf['built']
        head = [
            (b22, (240, 226, 170), f'THE LIGHT BEGUN AT THE WING: the Holy line\'s sweep AS BUILT beside ONE OFFER by paint alone. NOTHING BUILT.'),
            (b17, (230, 230, 235), f'{FLOORS[F][0].capitalize()}, {WINDOWS[W]}, at true size (one px of the sheet is one px of the window). Main {main} under {under}. The steps are counted from the sweep\'s tick; the wing\'s beat is {beat} steps, spread from {spread}, closing from {close}.'),
            (f17, (205, 205, 212), f'AS BUILT (left): the game\'s own painter on the scene\'s own listing: two leaves of light across his way, the sweep then the whole crescent thinning to nothing at the closing step.'),
            (f17, (240, 226, 170), f'THE OFFER, MY PICK, the one offer no longer than the horse (right): the light begins at the middle of his spread wing and fans to his rear on both sides of his way, three soft plumes under five feathers of unlike length, the longest {share:g} of the horse\'s drawn length, palest at the tips, thinning to nothing at the closing step.'),
            (f17, (240, 226, 170), f'MY WORD ON (c): NEITHER WAITS. THE LIGHT OPENS WITH THE WING: on the sweep\'s tick, where the hit stays, a short light at the root; it unfolds as the wing does and is whole when the wing is spread; then it thins.'),
            (f17, (205, 205, 212), f'OF THE GAME: the floor, the knight and his wing (his painter, the game\'s pack), the scene\'s listing of the sweep and, on the left, the built painter. NOT OF THE GAME: the offer (a dev page\'s painter on that same listing; it reads the way he faces from the state, which a build would ask of the scene), and the dev page telling the scene one sweep and the rider\'s painter the stage and the sweep\'s tick, since no ride of the page reaches the Holy line. Standing: halted {halt_before} ticks before the sweep. The sweeps: riding right at tick {r_at}, riding left (and up the window) at tick {l_at} of the page\'s own ride, seed 20261202.'),
            (f17, (170, 215, 170), f'MEASURED on these stills ({leaf["pictures"]} pictures, {leaf["covered"]} covered; a px counts as light where it differs from the twin, the wing alone, by {SEEN} steps of 255 or more): as built, the offer and the twin are three unlike pictures on all {leaf["stepsWithThreeUnlikePictures"]} steps before the closing step and one picture on all {leaf["closingStepsWhereAllThreeAreOnePicture"]} closing steps. Px of floor between the light and the drawn wing, 0 wanted: THE OFFER {o["pxOfFloorBetweenTheLightAndTheWing"][0]} to {o["pxOfFloorBetweenTheLightAndTheWing"][1]}; as built {b["pxOfFloorBetweenTheLightAndTheWing"][0]} to {b["pxOfFloorBetweenTheLightAndTheWing"][1]}. Farthest light from the middle of the drawn wing: THE OFFER {o["farthestLightFromTheDrawnWingsMiddlePx"]:.1f} px; as built {b["farthestLightFromTheDrawnWingsMiddlePx"]:.1f} px; the horse\'s drawn length {leaf["horsePxStatedByThePack"]:.1f} px (STATED: the frame\'s width in the game\'s pack by the still\'s px to a unit). Mean strength of the light by thirds of its reach outward from the wing, at the spread step, in steps of 255: THE OFFER {o["meanStrengthByThirdsOutwardAtTheSpreadStep"][0]:.0f}, {o["meanStrengthByThirdsOutwardAtTheSpreadStep"][1]:.0f}, {o["meanStrengthByThirdsOutwardAtTheSpreadStep"][2]:.0f}; as built {b["meanStrengthByThirdsOutwardAtTheSpreadStep"][0]:.0f}, {b["meanStrengthByThirdsOutwardAtTheSpreadStep"][1]:.0f}, {b["meanStrengthByThirdsOutwardAtTheSpreadStep"][2]:.0f}. The root the page laid lies {leaf["theRootThePageLaidFromTheDrawnSpreadWingsMiddlePx"][0]:.1f} to {leaf["theRootThePageLaidFromTheDrawnSpreadWingsMiddlePx"][1]:.1f} px from the middle of the drawn spread wing.'),
            (f17, (205, 205, 212), f'NOT SHOWN: Reduced and Off (the offer lays its paint whole and no added light there, as the ruling for the built light), the iPad, the sideways phone, the light over foes. No picture here is a film: how it moves is not shown.'),
            (f15, (160, 160, 168), PARTNER),
        ]
        lines = []
        for font, colour, text in head:
            for ln in wrap(probe, text, font, width - 2 * pad): lines.append((font, colour, ln))
            lines.append((None, None, None))
        top = pad + sum((8 if f is None else f.size + 7) for f, _, _ in lines) + 30
        height = top + 4 * (ph + 26) + pad
        im = Image.new('RGB', (width, height), GROUND); d = ImageDraw.Draw(im)
        y = pad
        for font, colour, ln in lines:
            if font is None: y += 8; continue
            d.text((pad, y), ln, font=font, fill=colour); y += font.size + 7
        xb, xo = pad + left, pad + left + 4 * pw + 3 * gap + mid
        d.text((xb, top - 26), 'AS BUILT', font=b17, fill=(230, 230, 235)); d.text((xo, top - 26), 'THE OFFER, MY PICK', font=b17, fill=(240, 226, 170))
        y = top
        for WAY in WAYS:
            for G in GAITS:
                ride = f'{F}_{W}_{WAY}_{G}'
                B, O = job(ride, 'built'), job(ride, 'offer')
                back, front, up, down = SHOWN[W][WAY]
                if (back + front, up + down) != (pw, ph): die('the panes of the two ways are not of one size')
                d.text((pad, y + ph // 2 - 22), WAYS[WAY], font=b17, fill=(230, 230, 235)); d.text((pad, y + ph // 2 + 2), GAITS[G], font=f17, fill=(205, 205, 212))
                if at_of(ride) != (r_at if WAY == 'R' else l_at):
                    for i, ln in enumerate((f'this ride\'s sweep', f'is at tick {at_of(ride)},', f'not {r_at if WAY == "R" else l_at}: there a', 'foe hits him as', 'he stands')):
                        d.text((pad, y + ph // 2 + 30 + i * 19), ln, font=f15, fill=(170, 170, 178))
                for i, st in enumerate(shown):
                    for x, J in ((xb, B), (xo, O)):
                        a, m = J[st]
                        kx, ky = int(round(m['knight'][0])) - m['cut'][0], int(round(m['knight'][1])) - m['cut'][1]
                        x0 = kx - back if WAY == 'R' else kx - front
                        pane = Image.fromarray(a[ky - up:ky + down, x0:x0 + pw].astype(np.uint8))
                        if pane.size != (pw, ph): die(f'{ride} step {st}: the pane of the sheet is not inside the cut')
                        im.paste(pane, (x + i * (pw + gap), y))
                        label = 'the sweep\'s tick' if st == 0 else (f'step {st}, the wing spread' if st == spread else f'step {st}')
                        d.text((x + i * (pw + gap) + 2, y + ph + 3), label, font=f15, fill=(170, 170, 178))
                y += ph + 26
        what = f'Dusk Knight - The light begun at the wing, as built beside one offer by paint alone, at the gallop and standing, both ways, {FLOORS[F][0]}, {WINDOWS[W]} at true size, nothing built - main {main} under {under} - {width}x{height}'
        for old in PROOF.glob(what.rsplit(' - ', 1)[0].replace('[', '[[]') + ' - *'): old.unlink()
        out = PROOF / (what + '.png'); im.save(out, optimize=True)
        if out.stat().st_size > 3_000_000:
            out.unlink(); out = PROOF / (what + '.jpg')
            for q in (92, 90, 88, 86):
                im.save(out, quality=q, subsampling=0); leaf['jpgQuality'] = q
                if out.stat().st_size <= 3_000_000: break
            else: die('the leaf is over 3,000,000 B')
        if len(out.name.encode()) > 255: die('the name is too long')
        leaf['file'] = out.name; leaf['bytes'] = out.stat().st_size; said['leaves'].append(leaf)
        print(out.name, out.stat().st_size)
    json.dump(said, open(PROOF / 'wing-rooted-measures.json', 'w'), indent=1)


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == 'cut':
        cut(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 2 and sys.argv[1] == 'plume':
        print(json.dumps(plume(), indent=1))
    elif len(sys.argv) >= 4 and sys.argv[1] == 'sheet':
        sheet(sys.argv[2], sys.argv[3])
    else:
        print(__doc__)
