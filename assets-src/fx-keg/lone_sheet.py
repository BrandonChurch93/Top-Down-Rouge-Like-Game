#!/usr/bin/env python3
"""THE DEAD FUSE: A CLEAN LONE POP ON THE DARKEST AND THE PALEST FLOOR OF LAND 1, AT 100 AND 300 PERCENT (the lead's ruling
of Dec 6, 2026, 8:14 AM MT, with the build of the keg's older puff: "The width stays one named pick; with the hand-in a
clean lone pop at 100 and 300 percent on the palest and the darkest floor (a ride of your own making, the marks painter's
dashes off), so that "empty" is judged on a picture; I raise it toward 1.2 only on that still").

  DK_MAIN=<the main the branch that made the stills holds> python3 -u assets-src/fx-keg/lone_sheet.py <wide|phoneUpright>
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/lone_look (to be looked at before the faults are written)

THE STILLS are the dev page's (src/world/effects/dev/still.mjs --lonepop "<dx>,<dy>" --lonepopagos ...): a STAND-IN pop
(dev.ts, popHere: the game's own painter, the card's own radius; no Sapper of the ride died for it and the marks' painter
lays no spark on it), so many L from the knight on tick 40 of a level of land 1, a ride at the closer view
(field_zoom_start), before a body is on the field; and the same tick with no pop. In out/work/lone_<w|p>_<floor><state>/:
  floor  dark  land 1 level 1, 3.07 L right and 2.18 L under the knight: the darkest disc of the pop's size in the window
         pale  land 1 level 5, 1.38 L right and 3.89 L over the knight: the palest
         (found on the bare stills of levels 1 to 5 by the mean lightness of every disc of the pop's size on a grid of 12 px;
         levels 1 to 4 start on one and the same floor)
  state  (none)  the build of this head: `fx-keg/puff-2`, DEAD_FUSE.puffWide 1
         12      a trial in the working tree alone, NOT BUILT: puffWide 1.2

THE SCRIPT PROVES BEFORE IT WRITES, on the kept pictures themselves: the pictures with no pop are equal pixel for pixel in
the two states; every picture with a pop differs from the picture with none, and the two states differ; the pop's paint
(the pixels that differ from the picture with none by over OVER) is counted, with its reach from the place laid against
the pop's radius; the puffs are found on the picture as the five largest joined patches of that paint and their breadths
set against each other in the two states by the root of their paint (1.2 wanted); the flash's middle against the place laid (0 wanted).
"""
import json
import os
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402  the sheet's frame, the cap, the line every sheet carries

S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
ROOT, WORK = S.ROOT, S.WORK
OVER = 24          # of 765, as the heap's sheets count the pop's paint
AGES = (1, 6, 13, 20)
PEAK, LATER = 6, 13
FLOORS = (('dark', 'THE DARKEST FLOOR', 'land 1 level 1'), ('pale', 'THE PALEST FLOOR', 'land 1 level 5'))
TILE = 1.08        # a cut's half side, in the pop's radii


def pic(path):
    return np.asarray(Image.open(ROOT / path).convert('RGB'))


def paint(on, bare):
    return np.abs(on.astype(int) - bare.astype(int)).sum(axis=2) > OVER


def puffs_of(mask):
    """The five largest joined patches of the pop's paint (the grit's streaks are smaller): each one's breadth and height in px."""
    lab, n = ndimage.label(mask)
    if n < 5:
        S.die(f'fewer than five patches of paint: {n}')
    areas = ndimage.sum(mask, lab, range(1, n + 1))
    best = np.argsort(areas)[::-1][:5]
    out = []
    for b in best:
        sl = ndimage.find_objects(lab)[b]
        out.append({'px': int(areas[b]), 'wide': sl[1].stop - sl[1].start, 'high': sl[0].stop - sl[0].start})
    return out, int(n)


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    window = sys.argv[1] if len(sys.argv) > 1 else 'wide'
    short = S.SHORT[window]
    src = (ROOT / 'src/world/effects/deadfuse.ts').read_text()
    look = {n: float(re.search(r'\b' + n + r': ([0-9.]+),', src).group(1)) for n in ('puffSize', 'puffLeast', 'puffMost', 'puffPeak', 'puffWide')}
    if look['puffWide'] != 1 or look['puffPeak'] != 0.6 or "DEAD_FUSE_PUFF = 'fx-keg/puff-2'" not in src:
        S.die('the tree is not the build (a trial stands in the working tree?)')
    pack = json.loads((ROOT / 'out/work/pack_now/assets/la1/pack.json').read_text())
    frames = pack['frames'] if 'frames' in pack else pack
    file_w = frames['fx-keg/puff-2']['w']
    rows, measures = [], {'window': window, 'over': OVER, 'floors': {}}
    for key, title, where in FLOORS:
        j = json.loads((WORK / f'lone_{short}_{key}' / f'lone-{window}.json').read_text())
        j12 = json.loads((WORK / f'lone_{short}_{key}12' / f'lone-{window}.json').read_text())
        bare, bare12 = pic(j['bare']['file']), pic(j12['bare']['file'])
        if not np.array_equal(bare, bare12):
            S.die(f'{window} {key}: the picture with no pop is not equal in the two states')
        p, p12 = j['places'][0], j12['places'][0]
        still = {s['ago']: s for s in p['stills']}
        still12 = {s['ago']: s for s in p12['stills']}
        laid = still[PEAK]['laid']
        if (p['dxL'], p['dyL']) != (p12['dxL'], p12['dyL']) or laid['px'] != still12[PEAK]['laid']['px'] or laid['py'] != still12[PEAK]['laid']['py']:
            S.die(f'{window} {key}: the two states are not laid at one place')
        cx, cy, r = laid['px'], laid['py'], laid['rPx']
        half = int(round(r * TILE))
        h, w = bare.shape[:2]
        x0, y0 = int(round(cx)) - half, int(round(cy)) - half
        if x0 < 0 or y0 < 0 or x0 + 2 * half > w or y0 + 2 * half > h:
            S.die(f'{window} {key}: the cut leaves the window: {x0},{y0} +{2 * half} of {w}x{h}')
        cut = lambda a: a[y0:y0 + 2 * half, x0:x0 + 2 * half]  # noqa: E731
        yy, xx = np.mgrid[0:h, 0:w]
        far = np.hypot(xx + 0.5 - cx, yy + 0.5 - cy)
        m = {'what': title, 'where': where, 'fromTheKnightL': [p['dxL'], p['dyL']], 'tick': j['tick'], 'pxPerL': j['pxPerL'], 'floorLightnessInThePopsDisc': p['floorLightness'],
             'laidAtPx': [cx, cy], 'radiusPx': r, 'flashMiddleOffTheLaidPlacePx': still[1]['flashOffLaidPx'], 'flashPx': still[1]['flashPx'], 'built': {}, 'trial12': {}}
        small, big = [], []
        for ago in AGES:
            on = pic(still[ago]['file'])
            mask = paint(on, bare)
            n = int(mask.sum())
            if n == 0:
                S.die(f'{window} {key}: the pop {ago} ticks old is the picture with none')
            reach = float(np.percentile(far[mask], 99.5))
            m['built'][ago] = {'paintPx': n, 'shareOfThePopsDisc': n / (np.pi * r * r), 'reachPx': round(reach, 1), 'reachOfTheRadius': round(reach / r, 3)}
            what = {1: 'the flash at its largest', PEAK: 'the strike\'s end: the puffs full grown, at their peak', LATER: 'a third of the way through the recovery', 20: 'two thirds through the recovery'}[ago]
            small.append((f'THE BUILD, {ago} tick{"" if ago == 1 else "s"} after it went off ({what}). Its paint {n} px = {n / (np.pi * r * r) * 100:.0f} percent of the pop\'s disc; it reaches {reach / r:.2f} of the radius.', cut(on)))
        on6, on6t = pic(still[PEAK]['file']), pic(still12[PEAK]['file'])
        pf, npatch = puffs_of(paint(on6, bare))
        pf12, npatch12 = puffs_of(paint(on6t, bare))
        wide = sorted(q['wide'] for q in pf)
        wide12 = sorted(q['wide'] for q in pf12)
        # the size by the patches' paint: breadth goes as the root of the area (a patch's own box is the worse measure: a wisp joins or leaves a patch by one pixel)
        ratio = float(np.sqrt(sum(q['px'] for q in pf12) / sum(q['px'] for q in pf)))
        n12 = int(paint(on6t, bare).sum())
        m['built'][PEAK]['puffsBreadthPx'] = wide
        m['trial12'][PEAK] = {'paintPx': n12, 'shareOfThePopsDisc': n12 / (np.pi * r * r), 'puffsBreadthPx': wide12, 'breadthOverTheBuilds': round(ratio, 3)}
        m['built'][PEAK]['puffsPaintPx'] = sorted(q['px'] for q in pf)
        m['trial12'][PEAK]['puffsPaintPx'] = sorted(q['px'] for q in pf12)
        if not 1.14 <= ratio <= 1.26:
            S.die(f'{window} {key}: the trial\'s puffs are not a fifth wider on the still: {ratio:.3f} ({wide} | {wide12})')
        if max(wide12) > file_w:
            S.die(f'{window} {key}: a puff is drawn larger than its file: {max(wide12)} px of {file_w}')
        small.append((f'A TRIAL, NOT BUILT: A FIFTH WIDER (1.2), {PEAK} ticks. Its paint {n12} px = {n12 / (np.pi * r * r) * 100:.0f} percent of the disc. Its five puffs MEASURED on the still {wide12[0]} to {wide12[-1]} px broad, '
                      f'the build\'s {wide[0]} to {wide[-1]}; by the root of their paint {ratio:.2f} times the build\'s (1.2 wanted).', cut(on6t)))
        up = lambda a: np.repeat(np.repeat(cut(a), 3, axis=0), 3, axis=1)  # noqa: E731
        big.append((f'THE BUILD (puffWide 1) at the strike\'s end, 300 percent (each pixel made nine, none mixed).', up(on6)))
        big.append((f'THE TRIAL, NOT BUILT (1.2), the same tick, 300 percent.', up(on6t)))
        m['leastPxThatDifferBetweenTwoStills'] = {'at100': S.differ(small, f'{window} {key}'), 'at300': S.differ(big, f'{window} {key} at 300')}
        off = still[1]['flashOffLaidPx']
        rows.append((f'{S.WINDOWS[window].upper()} {w}x{h}, {title}: {where}, tick {j["tick"]}, {p["dxL"]} L right and {abs(p["dyL"])} L {"under" if p["dyL"] > 0 else "over"} the knight; the bare floor\'s mean lightness in the pop\'s disc {p["floorLightness"]} of 255. '
                     f'100 percent. A STAND-IN pop of the dev page, not of a ride: no Sapper, no spark of the marks\' painter, no interface. The pop\'s radius {r} px ({j["pxPerL"]:.1f} px a L, STATED by the page); '
                     f'READ BACK FROM THE DRAWN PICTURE: the flash\'s middle lies {off[0]:+}, {off[1]:+} px from the place laid (0 wanted). The older puff\'s file is {file_w} px broad: no puff here is drawn larger than its file.', small))
        rows.append((f'{S.WINDOWS[window].upper()}, {title}, THE STRIKE\'S END AT 300 PERCENT: is the pop empty?', big))
        measures['floors'][key] = m
    if S.LOOK:
        out = Path('/tmp/lvl/lone_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics_) in enumerate(rows):
            print(title[:600])
            for n2, (c, p_) in enumerate(pics_):
                Image.fromarray(p_).save(out / f'{short}-row{i}-{n2}.png')
                print(f'  {short}-row{i}-{n2} {p_.shape[1]}x{p_.shape[0]}: {c}')
        print(json.dumps(measures)[:3000])
        return
    faults_file = HERE / 'faults' / 'lone.txt'
    if not faults_file.exists():
        S.die('faults/lone.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    head = [S.LINE,
            f'Made by assets-src/fx-keg/lone_sheet.py from stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). NO TAKE. THE BUILD: the keg\'s older puff `fx-keg/puff-2` as wide as the young one was '
            '(DEAD_FUSE.puffWide 1), at the peak 0.6 (the lead\'s ruling of Dec 6, 2026, 8:14 AM MT: "with the hand-in a clean lone pop at 100 and 300 percent on the palest and the darkest floor (a ride of your own making, '
            'the marks painter\'s dashes off), so that "empty" is judged on a picture; I raise it toward 1.2 only on that still"). The 1.2 beside it is a trial in the working tree alone.',
            'THE TWO FLOORS: found on the bare stills of land 1\'s levels 1 to 5 at the level\'s start (the closer view, field_zoom_start; no body on the field yet) as the darkest and the palest disc of the pop\'s size '
            '(mean lightness, a grid of 12 px, the knight\'s own place left out). Levels 1 to 4 start on one and the same floor; level 5\'s is the paler. Land 1 alone: the puff is in no other land\'s pack.',
            'MEASURED by this script before the sheet was written, on the kept pictures: the picture with no pop is equal pixel for pixel in the two states; every still shown differs from every other of its row; the pop\'s '
            f'paint is the pixels that differ from the picture with none by over {OVER} of 765; the puffs\' breadths are those of the five largest joined patches of that paint. STATED: the px a L, the radius in px and the '
            'place laid (the page). All numbers: proof/lone-measures-<window>.json.']
    name = S.WINDOWS[window]
    im = S.build_sheet(f'DUSK KNIGHT. DEAD FUSE, A CLEAN LONE POP ON THE DARKEST AND THE PALEST FLOOR OF LAND 1: {name.upper()}', head, rows, faults)
    nm, size = S.save(im, f'Dusk Knight - Dead Fuse, a clean lone pop with the older puff at 100 and 300 percent on the darkest and the palest floor, the build beside 1.2 wide, {name} - main {S.MAIN}')
    (S.OUT / f'lone-measures-{window}.json').write_text(json.dumps({'sheet': nm, 'bytes': size, 'main': S.MAIN, 'look': look, 'measures': measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
