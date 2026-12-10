"""
DEAD FUSE: THE BUILD BESIDE THREE THINGS, ON ONE SHEET OF EIGHT PAGES. A SHEET ONLY, NOTHING BUILT.

The lead's order of Dec 6, 2026, 9:11 AM MT: "ONE sheet, your (d), with three things on it beside the build: a. the rim off or feathered; b. your
pick: each puff laid twice (the second later, larger, weaker) and turning a little, so the lump opens as it thins, and the puffs rising from under
the flash over the first two steps; c. the grit as three to five small solid specks that fly and fade, no dashed line. Both floors, computer and
upright phone, 100 and 300 percent, eight steps each, your fault list on it. Then I pick, you build it once, red first, T53."

  build  the game's own pack and painter (hand-in 2: the grit fading with the smoke, the older puff as wide as the built one, at 0.6)
  a      THE RIM FEATHERED: a working pack of assets-src/fx-keg/rim_pack.py (the one frame fx-keg/puff-2 changed by script in a copy of the pack
         the stills draw: its alpha rising smoothly from 0 at the edge to whole at FEATHER px in); the build's painter
  b      EACH PUFF TWICE AND TURNING, RISING FROM UNDER THE FLASH: trial code laid in the working tree alone by assets-src/fx-keg/trial_code.py
  c      THE GRIT AS SPECKS: trial code of the same script (the code's own discs, no picture)
  all    a, b and c together

THE STILLS (src/world/effects/dev/still.mjs, the dev page of agent/world-effects; no interface), for each state, on the working tree as that
state has it:
  the lone pop   --windows <wide|phoneUpright> --level <1.1|1.5> --zoom 0.75 --tick 40 --lonepop <"3.07,2.18"|"1.38,-3.89">
                 --lonepopagos 0,1,2,3,6,9,13,16 --lonepopid 0 --packed <pack>            to out/work/df_<state>_<w|p>_<dark|pale>
  the heap       --level 1.3 --zoom 0.75 --tick 6384 --heap 10 --heapmarkat 6390 (computer), --tick 7083 ... 7088 (upright phone), --packed <pack>
                                                                                         to out/work/df_<state>_<w|p>_heap

THE MARKS PAINTER'S READ-THROUGH is his own tool, taken by `git show` from his branch at the sha named below into a folder of /tmp with the two
tools/ files it reads, and run on the three stills of each state (on, off, bare). His count is set against the dev tool's own count of the same
pairs; the script dies if they part.

THE SCRIPT PROVES BEFORE IT WRITES, on the kept pictures: the pictures with no pop are equal pixel for pixel in every state; every still set
beside another differs from it pixel for pixel, on the whole cut and on the 300 percent's smaller cut, but for the pairs that SHOULD be equal
(tick 0: no grit is thrown before tick 1, so c is the build and all is b; the script dies if those are NOT equal); the pop's paint is counted on
each still; the flash's middle is read back from the drawn picture against the place laid (0 wanted); the rim is measured on the still itself.

Run from the repo's root:  DK_MAIN=<main's first eight> python3 assets-src/fx-keg/trial_sheet.py     (DK_LOOK=1: the pages to /tmp/lvl/trial_look
as png, no faults read, nothing written to proof/)
"""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
sys.path.insert(0, str(HERE))
import sheet as S  # noqa: E402
import heap_sheet as H  # noqa: E402

S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
ROOT, WORK = S.ROOT, S.WORK
MARKS_SHA = os.environ.get('DK_MARKS', 'dfb4cd032c414e489ea1160b3904f691dd47b6e6')   # agent/world-marks-vane as fetched Dec 6, 2026, 8:58 AM MT
STATES = ('build', 'a', 'b', 'c', 'all')
HEADS = {'build': 'THE BUILD', 'a': 'A: THE RIM FEATHERED', 'b': 'B: EACH PUFF TWICE, TURNING, RISING FROM UNDER THE FLASH', 'c': 'C: THE GRIT AS SPECKS', 'all': 'A, B AND C TOGETHER'}
AGES = (0, 1, 2, 3, 6, 9, 13, 16)
NOTE = {0: 'the flash is born', 1: 'the flash at its largest', 2: 'the flash thin', 3: 'the flash gone', 6: 'the strike\'s end', 9: 'the recovery', 13: 'the thirteenth', 16: 'ghosts'}
EQUAL = {0: (('build', 'c'), ('b', 'all'))}      # the pairs that should be one picture: no grit is thrown before tick 1
FLOORS = (('dark', 'THE DARKEST FLOOR', 'the grass of land 1 level 1, 3.07 L right and 2.18 L under the knight'),
          ('pale', 'THE PALEST FLOOR', 'the paving of land 1 level 5, 1.38 L right and 3.89 L over the knight'))
OVER = 24              # a pixel is paint where it differs from the picture with none by over this, of 765
FLASH_OVER = 60        # as the page's (still.mjs, flashOver)
TILE = 1.08            # the 100 percent's cut: this share of the pop's radius either way from the place laid
CLOSE = (-0.15, -0.7, 0.8, 0.25)   # the 300 percent's cut, in radii from the place laid: the pop's upper right (three puffs, two gaps and their grit, most of the flash)
RIM_PX, DEEP_PX, AROUND = 3, 8, 4


def pic(path):
    return np.asarray(Image.open(ROOT / path).convert('RGB'))


def light(a):
    return a.astype(float) @ np.array([0.2126, 0.7152, 0.0722])


def paint(on, bare):
    return np.abs(on.astype(int) - bare.astype(int)).sum(axis=2) > OVER


def five(mask):
    lab, n = ndimage.label(mask)
    if n < 5:
        S.die(f'fewer than five patches of paint: {n}')
    areas = ndimage.sum(mask, lab, range(1, n + 1))
    return np.isin(lab, np.argsort(areas)[::-1][:5] + 1), n


def marks_tool():
    d = Path(tempfile.mkdtemp(prefix='marks_rt_'))
    for f in ('src/world/marks/dev/read-through.mjs', 'src/world/marks/dev/read-through-of.mjs', 'tools/lib/mark-floor.mjs', 'tools/lib/png.mjs', 'tools/mark-floor.mjs'):
        got = subprocess.run(['git', 'show', f'{MARKS_SHA}:{f}'], cwd=ROOT, capture_output=True)
        if got.returncode != 0:
            S.die(f'git show {MARKS_SHA[:8]}:{f}: {got.stderr.decode()[:200]}')
        (d / f).parent.mkdir(parents=True, exist_ok=True)
        (d / f).write_bytes(got.stdout)
    for f in ('game-plan/GAME-PLAN-settings.md', 'src/data/plan-tables/GAME-PLAN-settings.json'):
        (d / f).parent.mkdir(parents=True, exist_ok=True)
        os.symlink(ROOT / f, d / f)
    return d


def read_through(tool, files):
    got = subprocess.run(['node', str(tool / 'src/world/marks/dev/read-through-of.mjs'), '--on', str(ROOT / files['on']['file']), '--off', str(ROOT / files['off']['file']),
                          '--bare', str(ROOT / files['offBare']['file']), '--json'], capture_output=True, text=True)
    lines = got.stdout.strip().split('\n')
    if len(lines) < 2:
        S.die(f'the marks painter\'s tool said nothing: {got.stderr[:300]}')
    return json.loads(lines[-1]), lines[0]


def prove_differ(tiles, ago, where):
    """tiles: {state: array}. Every two differ, but the pairs that should be equal, which must be equal. The least count of pixels that differ."""
    least = None
    for i, s in enumerate(STATES):
        for t in STATES[i + 1:]:
            n = int(np.any(tiles[s] != tiles[t], axis=2).sum())
            if (s, t) in EQUAL.get(ago, ()):
                if n != 0:
                    S.die(f'{where} tick {ago}: {s} and {t} should be one picture and differ on {n} px')
                continue
            if n == 0:
                S.die(f'{where} tick {ago}: {s} and {t} are equal pixel for pixel')
            least = n if least is None else min(least, n)
    return least


def page(title, head, cols, col_w, grid, foot, faults):
    """One page: the title, the head's lines, a grid (a row a tick, a column a state), the foot's lines, the faults."""
    f, fb, ft = S.label_font(15), S.label_font(15, True), S.label_font(21, True)
    pad, gap, margin = 22, 6, 104
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    width = max(margin + len(cols) * (col_w + gap) - gap, 1100) + 2 * pad
    hl = [l for h in head for l in S.wrap(probe, h, f, width - 2 * pad)]
    cl = [S.wrap(probe, c, fb, col_w) for c in cols]
    fl = [l for h in foot for l in S.wrap(probe, h, f, width - 2 * pad)]
    xl = [l for h in faults for l in S.wrap(probe, h, f, width - 2 * pad)]
    tile_h = grid[0][1][0].shape[0]
    height = pad + 30 + 20 * len(hl) + 10 + 20 * max(len(c) for c in cl) + 6 + len(grid) * (tile_h + gap) + 8 + 20 * len(fl) + 14 + 26 + 20 * len(xl) + pad
    im = Image.new('RGB', (width, height), S.BG)
    d = ImageDraw.Draw(im)
    y = pad
    d.text((pad, y), title, font=ft, fill=S.INK)
    y += 30
    for l in hl:
        d.text((pad, y), l, font=f, fill=S.DIM_INK)
        y += 20
    y += 10
    for i, c in enumerate(cl):
        for k, l in enumerate(c):
            d.text((pad + margin + i * (col_w + gap), y + 20 * k), l, font=fb, fill=S.INK)
    y += 20 * max(len(c) for c in cl) + 6
    for label, tiles in grid:
        for k, l in enumerate(S.wrap(probe, label, fb, margin - 10)):
            d.text((pad, y + 4 + 20 * k), l, font=fb if k == 0 else f, fill=S.INK if k == 0 else S.DIM_INK)
        for i, t in enumerate(tiles):
            im.paste(Image.fromarray(t), (pad + margin + i * (col_w + gap), y))
        y += tile_h + gap
    y += 8
    for l in fl:
        d.text((pad, y), l, font=f, fill=S.DIM_INK)
        y += 20
    y += 14
    d.text((pad, y), 'MY OWN LIST OF FAULTS (by the kinds of kit/FAULTS.md; no picture gets a number), and my pick', font=fb, fill=S.INK)
    y += 26
    for l in xl:
        d.text((pad, y), l, font=f, fill=S.INK)
        y += 20
    return im


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    src = (ROOT / 'src/world/effects/deadfuse.ts').read_text()
    if 'TRIAL' in src or 'gritMeets: 1 / 3' not in src or "DEAD_FUSE_PUFF = 'fx-keg/puff-2'" not in src or 'puffWide: 1,' not in src:
        S.die('the tree is not the build (a trial stands in the working tree?)')
    packs = json.loads((WORK / 'pack_rim.json').read_text())
    trial = json.loads((HERE / 'trial_code.json').read_text())
    tool = marks_tool()
    measures = {'over': OVER, 'flashOver': FLASH_OVER, 'rimPx': RIM_PX, 'deepPx': DEEP_PX, 'marksTool': MARKS_SHA, 'featherPx': packs['featherPx'], 'trialCode': trial, 'lone': {}, 'heap': {}}
    got = subprocess.run(['node', '-e', "import('./tools/mark-floor.mjs').then(m=>{const h=m.howOf(process.cwd());console.log(JSON.stringify({rim:h.rim,bright:h.bright,palette:h.palette,law:h.law}))})"], cwd=ROOT, capture_output=True, text=True)
    if got.returncode != 0:
        S.die(f'tools/mark-floor.mjs, howOf: {got.stderr[:300]}')
    how = json.loads(got.stdout)

    # THE HEAP OVER A DANGER MARK: THE READ-THROUGH, each state, each window (measured, not shown)
    heap_line = {}
    for window, short in (('wide', 'w'), ('phoneUpright', 'p')):
        hj = {s: json.loads((WORK / f'df_{s}_{short}_heap' / f'heap-{window}.json').read_text()) for s in STATES}
        us = {s: hj[s]['standInUnder'] for s in STATES}
        if len({(u['tick'], u['pops']) for u in us.values()}) != 1:
            S.die(f'{window}: the states are not of one tick and one count of pops')
        pics = {s: {k: H.pic(us[s]['files'][k]) for k in ('on', 'off', 'offBare')} for s in STATES}
        for s in STATES[1:]:
            for k in ('off', 'offBare'):
                if not np.array_equal(pics[s][k], pics['build'][k]):
                    S.die(f'{window}: the picture with no pop ({k}) of {s} is not the build\'s')
        mk = us['build']['mark']
        dx, dy, rad, _ = H.fit_circle(pics['build']['off'], pics['build']['offBare'], how['rim'], mk['px'])
        if abs(dx) > 8 or abs(dy) > 8:
            S.die(f'{window}: the stand-in as drawn is not where the page laid it: {dx}, {dy}')
        m = {'tick': us['build']['tick'], 'pops': us['build']['pops'], 'pxPerL': hj['build']['pxPerL'], 'standInAsDrawn': {'middleOffPx': [dx, dy], 'outerEdgeRadiusPx': rad}, 'states': {}}
        on = {s: pics[s]['on'] for s in STATES}
        least = None
        for i, s in enumerate(STATES):
            for t in STATES[i + 1:]:
                n = int(np.any(on[s] != on[t], axis=2).sum())
                if n == 0:
                    S.die(f'{window} the heap: {s} and {t} are equal pixel for pixel')
                least = n if least is None else min(least, n)
        m['leastPxThatDiffer'] = least
        parts = []
        for s in STATES:
            u = us[s]
            rt, line = read_through(tool, u['files'])
            mine = u['readThrough']
            if rt['pairs'] != mine['pairs'] or rt['read'] != mine['readWithTheHeap']:
                S.die(f'{window} {s}: the marks painter\'s count {rt["read"]} of {rt["pairs"]} is not the dev tool\'s {mine["readWithTheHeap"]} of {mine["pairs"]}')
            e = H.edges(pics[s]['on'], pics[s]['off'], pics[s]['offBare'], how)
            m['states'][s] = {'readThrough': rt, 'line': line, 'theDevToolsCount': mine, 'heapPx': u['heapPx'], 'darkEdge': e['darkEdge'], 'paleEdge': e['paleEdge'], 'files': u['files']}
            parts.append(f'{"the build" if s == "build" else ("all three" if s == "all" else s)} {rt["read"]} = {rt["share"] * 100:.1f} in 100, the longest unread run {rt["run"] * 100:.1f} ({"PASS" if rt["passed"] else "FAIL"})')
        measures['heap'][window] = m
        heap_line[window] = (f'THE MARKS PAINTER\'S READ-THROUGH (his tool of {MARKS_SHA[:8]}; 75 in 100 wanted and no unread run over 25, working figures), measured, not shown: a heap of {m["pops"]} pops over a stand-in danger mark in '
                             f'its tell, land 1 level 3, tick {m["tick"]}, of {m["states"]["build"]["readThrough"]["pairs"]} pairs: ' + '; '.join(parts) + f'. His count meets the dev tool\'s pair for pair in every state. '
                             f'The stand-in read back from the drawn picture: its outer edge fits a circle whose middle is {dx:+}, {dy:+} px from where the page laid it (0 wanted; a still drawn at the tick\'s start shows the view one tick late).')

    # THE LONE POP: a page a window, a floor and a percent
    pages = []
    for window, short in (('wide', 'w'), ('phoneUpright', 'p')):
        for key, floor, where in FLOORS:
            js = {s: json.loads((WORK / f'df_{s}_{short}_{key}' / f'lone-{window}.json').read_text()) for s in STATES}
            bares = {s: pic(js[s]['bare']['file']) for s in STATES}
            for s in STATES[1:]:
                if not np.array_equal(bares[s], bares['build']):
                    S.die(f'{window} {key}: the picture with no pop of {s} is not the build\'s')
            bare = bares['build']
            h, w = bare.shape[:2]
            stills = {s: {x['ago']: x for x in js[s]['places'][0]['stills']} for s in STATES}
            laid = stills['build'][AGES[0]]['laid']
            for s in STATES:
                for ago in AGES:
                    l2 = stills[s][ago]['laid']
                    if (l2['px'], l2['py'], l2['rPx'], l2['id'], l2['ago']) != (laid['px'], laid['py'], laid['rPx'], laid['id'], ago):
                        S.die(f'{window} {key} {s} tick {ago}: not laid where the build is')
            cx, cy, r = laid['px'], laid['py'], laid['rPx']
            half = int(round(r * TILE))
            x0, y0 = int(round(cx)) - half, int(round(cy)) - half
            c0 = [int(round(cx + CLOSE[0] * r)), int(round(cy + CLOSE[1] * r))]
            side = int(round((CLOSE[2] - CLOSE[0]) * r))
            if min(x0, y0, c0[0], c0[1]) < 0 or x0 + 2 * half > w or y0 + 2 * half > h or c0[0] + side > w or c0[1] + side > h:
                S.die(f'{window} {key}: a cut leaves the window')
            cut = lambda a: a[y0:y0 + 2 * half, x0:x0 + 2 * half]  # noqa: E731
            close = lambda a: np.repeat(np.repeat(a[c0[1]:c0[1] + side, c0[0]:c0[0] + side], 3, axis=0), 3, axis=1)  # noqa: E731
            dark_bare = light(bare)
            m = {'laidAtPx': [cx, cy], 'radiusPx': r, 'pxPerL': js['build']['pxPerL'], 'floorLightnessInThePopsDisc': js['build']['places'][0]['floorLightness'], 'cut100': [x0, y0, 2 * half], 'cut300': [c0[0], c0[1], side], 'ticks': {}, 'leastPxThatDiffer': {}}
            on = {s: {ago: pic(stills[s][ago]['file']) for ago in AGES} for s in STATES}
            # the flash's middle, read back from the drawn picture where the flash is alone: b at tick 0
            fl = (on['b'][0].astype(int) - bare.astype(int)).sum(axis=2) > FLASH_OVER
            if fl.sum() < 200:
                S.die(f'{window} {key}: no flash on b\'s first still')
            fy, fx = np.nonzero(fl)
            off = [round(float(fx.mean() + 0.5 - cx), 2), round(float(fy.mean() + 0.5 - cy), 2)]
            if abs(off[0]) > 3 or abs(off[1]) > 3:
                S.die(f'{window} {key}: the flash as drawn is not at the place laid: {off}')
            m['flashMiddleOffTheLaidPlacePx'] = off
            m['flashPx'] = int(fl.sum())
            grid100, grid300 = [], []
            for ago in AGES:
                t100 = {s: cut(on[s][ago]) for s in STATES}
                t300 = {s: close(on[s][ago]) for s in STATES}
                m['leastPxThatDiffer'][f'{ago}'] = [prove_differ(t100, ago, f'{window} {key} 100'), prove_differ(t300, ago, f'{window} {key} 300') // 9]
                mt = {}
                bm = None
                if ago >= 3:
                    bm, _ = five(paint(on['build'][ago], bare))
                    dep = ndimage.distance_transform_edt(bm)
                    rim, deep = (dep > 0) & (dep <= RIM_PX), dep >= DEEP_PX
                    zone = ndimage.binary_dilation(bm, iterations=AROUND)
                for s in STATES:
                    pm = paint(on[s][ago], bare)
                    n = int(pm.sum())
                    if n == 0:
                        S.die(f'{window} {key} {s} tick {ago}: the picture with none')
                    q = {'paintPx': n, 'patchesOfPaint': int(ndimage.label(pm)[1])}
                    if bm is not None and deep.any():
                        dk = dark_bare - light(on[s][ago])
                        gy, gx = np.gradient(dk)
                        q.update({'darkerThanTheBareFloorInTheOuter3Px': round(float(dk[rim].mean()), 1), 'darker8PxOrDeeper': round(float(dk[deep].mean()), 1),
                                  'rimOverInside': round(float(dk[rim].mean() / dk[deep].mean()), 3), 'steepestEdgesLevelsAPx': round(float(np.percentile(np.hypot(gx, gy)[zone], 95)), 1)})
                    mt[s] = q
                m['ticks'][str(ago)] = mt
                label = f'TICK {ago}\n{NOTE[ago]}'
                grid100.append((label, [t100[s] for s in STATES]))
                grid300.append((label, [t300[s] for s in STATES]))
            measures['lone'][f'{window} {key}'] = m
            t6, t9 = m['ticks']['6'], m['ticks']['9']
            name = lambda s: 'the build' if s == 'build' else ('all three' if s == 'all' else s)  # noqa: E731
            foot = [f'MEASURED ON THESE STILLS. The pop\'s paint (the pixels over {OVER} of 765 from the picture with none), ticks ' + ', '.join(str(a) for a in AGES) + ': '
                    + '; '.join(f'{name(s)} ' + ', '.join(str(m["ticks"][str(a)][s]["paintPx"]) for a in AGES) for s in STATES) + ' px.',
                    f'THE RIM, read where the BUILD\'s five puffs lie on the still (the five largest joined patches of its paint): how much darker than the bare floor the outer {RIM_PX} px are, over {DEEP_PX} px or deeper (1 = no rim; over 1 = a dark rim), '
                    'tick 6 and tick 9: ' + '; '.join(f'{name(s)} {t6[s]["rimOverInside"]:.2f} and {t9[s]["rimOverInside"]:.2f}' for s in STATES)
                    + f'. The steepest edges there and {AROUND} px around (the 95th in 100 of the step of darkness from one pixel to the next, levels of 255), tick 6: ' + '; '.join(f'{name(s)} {t6[s]["steepestEdgesLevelsAPx"]}' for s in STATES)
                    + '. The inside\'s darkness at tick 6, levels under the bare floor: ' + '; '.join(f'{name(s)} {t6[s]["darker8PxOrDeeper"]}' for s in STATES) + '.',
                    'THE DASHES: the separate patches of paint on the whole cut at tick 6 (five puffs and what the grit makes): ' + '; '.join(f'{name(s)} {t6[s]["patchesOfPaint"]}' for s in STATES) + '.',
                    f'READ BACK FROM THE DRAWN PICTURE: the flash\'s middle (b at tick 0, where the flash stands alone: the pixels over {FLASH_OVER} of 765 brighter than the picture with none) lies {off[0]:+}, {off[1]:+} px from the place laid (0 wanted). '
                    f'The pop\'s radius {r} px, {m["pxPerL"]:.1f} px a L (STATED by the page).',
                    heap_line[window]]
            for pct, grid, col_w in ((100, grid100, 2 * half), (300, grid300, 3 * side)):
                what = (f'the whole pop, cut {2 * half} px square about the place laid' if pct == 100 else
                        f'the pop\'s upper right ({side} px square of the still: three puffs, two gaps and their grit, most of the flash), each pixel made nine, none mixed')
                head = [S.LINE,
                        f'{S.WINDOWS[window].upper()} {w}x{h}, {floor} ({where}; tick 40 of the dev page\'s ride, seed {js["build"]["seed"]}, the level\'s start view 0.75; mean lightness in the pop\'s disc {m["floorLightnessInThePopsDisc"]} of 255), '
                        f'A LONE STAND-IN POP, {pct} PERCENT: {what}. A row a tick after the pop went off (the strike is 6 ticks, the recovery 21); a column a state.',
                        f'Made by assets-src/fx-keg/trial_sheet.py from stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). NO TAKE. NOTHING BUILT. A: a working pack (assets-src/fx-keg/rim_pack.py: the one frame fx-keg/puff-2, its alpha rising '
                        f'smoothly from 0 at the edge to whole at {packs["featherPx"]} px in; the rim taken off instead was measured at 9:14 AM and is not shown: it moves the rim from 1.31 to 1.22 of the inside, feathered to 0.69). '
                        f'B and C: trial code laid in the working tree alone (assets-src/fx-keg/trial_code.py) and taken out again. {trial["b"]} {trial["c"]}',
                        f'PROVED by this script before the page was written: the pictures with no pop are equal pixel for pixel in the five states; on every tick every two states differ pixel for pixel, on this cut and on the other percent\'s '
                        f'(the least by {min(v[0] for v in m["leastPxThatDiffer"].values())} px of the still on the whole cut, {min(v[1] for v in m["leastPxThatDiffer"].values())} on the close one), but at tick 0, where no grit is thrown yet: C is the build and ALL is B, '
                        'pixel for pixel, as they should be. All numbers: proof/trial-measures.json.']
                title = f'DUSK KNIGHT. DEAD FUSE: THE BUILD BESIDE A, B, C AND ALL THREE. {S.WINDOWS[window].upper()}, {floor}, {pct} PERCENT. NOTHING BUILT'
                stem = f'Dusk Knight - Dead Fuse the build beside the rim feathered, each puff twice and turning, the grit as specks, and all three, eight ticks, {floor.lower()}, {S.WINDOWS[window]}, {pct} percent - main {S.MAIN}'
                pages.append((title, head, [HEADS[s] for s in STATES], col_w, grid, foot, stem))
    if S.LOOK:
        out = Path('/tmp/lvl/trial_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, head, cols, col_w, grid, foot, stem) in enumerate(pages):
            im = page(title, head, cols, col_w, grid, foot, ['(not written: look first)'])
            im.save(out / f'page{i}.png')
            print(i, im.size, stem)
            if i % 2 == 0:
                print('\n'.join(foot))
        (out / 'measures.json').write_text(json.dumps(measures, indent=1))
        return
    faults_file = HERE / 'faults' / 'trial.txt'
    if not faults_file.exists():
        S.die('faults/trial.txt is not written: look at the pages first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    made = []
    for title, head, cols, col_w, grid, foot, stem in pages:
        im = page(title, head, cols, col_w, grid, foot, faults)
        nm, size = S.save(im, stem)
        made.append({'sheet': nm, 'bytes': size})
    (S.OUT / 'trial-measures.json').write_text(json.dumps({'sheets': made, 'main': S.MAIN, 'measures': measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
