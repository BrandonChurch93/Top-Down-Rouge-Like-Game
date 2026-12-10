#!/usr/bin/env python3
"""THE DEAD FUSE'S HEAP OF A LONG CHAIN, MEASURED ON THE DRAWN PICTURES (the lead's order of Dec 6, 2026, 6:58 AM MT:
"ONE still at the heap's brightest step with the share of the window it covers MEASURED, and one where a danger mark
in its tell lies under the heap (nothing may hide a warning: say by the marks' own judge whether the mark is still
read)"). One sheet a window: the computer (a chain of nineteen) and the upright phone (a chain of twenty-two).

  DK_MAIN=<the main the branch that made the stills holds> python3 -u assets-src/fx-keg/heap_sheet.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/heap_look (to be looked at before the faults are written)

THE STILLS are the dev page's (src/world/effects/dev/still.mjs --heap, with --heapmarkat and --heapnone): on each tick
of ONE ride four pictures of the same tick, the pops and the marks (`on`), no pops (`off`), and each of the two with
the enemies' danger marks left out (`onBare`, `offBare`). The page writes what it counted to
out/work/heap_<w|p>/heap-<window>.json; the trial at a lower peak (src/world/effects/deadfuse.ts, DEAD_FUSE.puffPeak
0.6 in the working tree alone, NOT BUILT) to out/work/heap_<w|p>_60/.

THE SCRIPT PROVES BEFORE IT WRITES, on the kept pictures themselves: the stills of a row differ pixel for pixel; the
heap's share and box are counted again here and must equal the page's; the STAND-IN mark's middle and radius are
fitted to the dark edge AS DRAWN and set against where the page laid it (0 px wanted); the edges' pixels under the
heap are counted again here. Nothing is read from the state.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402  the Pyre's helpers: the sheet's frame, the cap, the line every sheet carries

S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
ROOT, WORK = S.ROOT, S.WORK
HEAP_OVER = 24   # as the page's (still.mjs, HEAP_OVER): a pixel is of the heap where `on` differs from `off` by over this, of 765
NEAR = 2         # as the marks' screen's (tools/lib/mark-floor.mjs, COLOUR_NEAR)
CHAIN = {'wide': 'nineteen', 'phoneUpright': 'twenty-two'}


def pic(entry):
    return np.asarray(Image.open(ROOT / entry['file']).convert('RGB'))


def heap_of(on, off):
    d = np.abs(on.astype(np.int32) - off.astype(np.int32)).sum(axis=2)
    m = d > HEAP_OVER
    ys, xs = np.nonzero(m)
    return m, int(m.sum()), [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]


def is_colour(a, c):
    return (np.abs(a.astype(np.int32) - np.array(c)) <= NEAR).all(axis=2)


def cut(a, box, pad=20):
    h, w = a.shape[:2]
    x0, y0, x1, y1 = max(box[0] - pad, 0), max(box[1] - pad, 0), min(box[2] + pad + 1, w), min(box[3] + pad + 1, h)
    return a[y0:y1, x0:x1]


def whole(a, box, to_w):
    """The whole window made smaller, the heap's box drawn round by this sheet (a thin pale line: the sheet's, not the game's)."""
    k = to_w / a.shape[1]
    im = Image.fromarray(a).resize((to_w, round(a.shape[0] * k)), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    d.rectangle([box[0] * k - 3, box[1] * k - 3, box[2] * k + 3, box[3] * k + 3], outline=(236, 232, 222), width=1)
    return np.asarray(im)


def fit_circle(off, bare, rim, asked):
    """The outer dark edge of the stand-in AS DRAWN: a circle fitted to the pixels of the edge's colour the marks changed, of the outermost ring
    (the ring is found on the picture: the farthest of those pixels from where the page laid the mark, and those within RING px of them)."""
    RING = 20
    m = is_colour(off, rim) & np.any(off != bare, axis=2)
    ys, xs = np.nonzero(m)
    dist = np.hypot(xs + 0.5 - asked[0], ys + 0.5 - asked[1])
    far = np.percentile(dist, 99)
    keep = dist > far - RING
    if keep.sum() < 200:
        S.die('the stand-in\'s outer edge is not found on the drawn picture')
    x, y = xs[keep] + 0.5, ys[keep] + 0.5
    A = np.c_[2 * x, 2 * y, np.ones(len(x))]
    sol, *_ = np.linalg.lstsq(A, x ** 2 + y ** 2, rcond=None)
    rad = float(np.sqrt(sol[2] + sol[0] ** 2 + sol[1] ** 2))
    return round(float(sol[0] - asked[0]), 1), round(float(sol[1] - asked[1]), 1), round(rad, 1), int(keep.sum())


def edges(on, off, bare, how):
    """The marks' two edges as painted (`off` against `offBare`), those under the heap, and those under it still of their colour in `on`."""
    changed = np.any(off != bare, axis=2)
    heap = np.abs(on.astype(np.int32) - off.astype(np.int32)).sum(axis=2) > HEAP_OVER
    out = {}
    for name, c in (('darkEdge', how['rim']), ('paleEdge', how['bright'])):
        e = is_colour(off, c) & changed
        out[name] = {'px': int(e.sum()), 'stillOfItsColourPx': int((e & is_colour(on, c)).sum()), 'underTheHeapPx': int((e & heap).sum()), 'underTheHeapStillOfItsColourPx': int((e & heap & is_colour(on, c)).sum())}
    return out


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    tables = json.loads((ROOT / 'src/data/plan-tables/GAME-PLAN-settings.json').read_text())
    src = (ROOT / 'src/world/effects/deadfuse.ts').read_text()
    peak = float(re.search(r'\n  puffPeak: ([0-9.]+),', src).group(1))
    sheets, all_measures = [], {}
    for window, short in (('wide', 'w'), ('phoneUpright', 'p')):
        j = json.loads((WORK / f'heap_{short}' / f'heap-{window}.json').read_text())
        low = json.loads((WORK / f'heap_{short}_60' / f'heap-{window}.json').read_text())
        name = f'{S.WINDOWS[window].upper()} {j["width"]}x{j["height"]}'
        k = j['pxPerL']
        px = j['width'] * j['height']
        rows, m = [], {'window': window, 'pxPerL': k, 'heapOver': HEAP_OVER}
        # the palette's two colours, as the page's screen read them: said by the screen's own line (outer edge) and found again on the picture
        b = j['brightest']
        on, off = pic(b['files']['on']), pic(b['files']['off'])
        mask, n, box = heap_of(on, off)
        if n != b['heapPx'] or box != b['heapBox']:
            S.die(f'{window}: the heap counted here ({n} px, {box}) is not the page\'s ({b["heapPx"]}, {b["heapBox"]})')
        share = n / px
        touches = [side for side, hit in (('left', box[0] == 0), ('top', box[1] == 0), ('right', box[2] == j['width'] - 1), ('bottom', box[3] == j['height'] - 1)) if hit]
        m['brightest'] = {'tick': b['tick'], 'popsGoingOn': b['pops'], 'heapPx': n, 'shareOfWindow': share, 'box': box, 'boxPx': [box[2] - box[0] + 1, box[3] - box[1] + 1],
                          'boxL': [round((box[2] - box[0] + 1) / k, 2), round((box[3] - box[1] + 1) / k, 2)], 'cutByTheWindowAt': touches, 'on': b['files']['on'], 'off': b['files']['off']}
        steps = [(r['tick'], r['pops'], r['heapShare']) for r in j['rows'] if r['heapPx'] > 0]
        m['steps'] = [{'tick': t, 'popsGoingOn': p, 'shareOfWindow': s} for t, p, s in steps]
        over_half = [t for t, _, s in steps if s >= share / 2]
        hz = S.setting('sim_step_hz')
        said = (f'{name}, land 1 level 3, a ride begun at the closer view (field_zoom_start); {k:.1f} px a L at this tick STATED by the page; seed {j["seed"]}; the dev page of agent/world-effects, the pops told to the scene as its one row will list them. '
                f'NO INTERFACE: the dev page has none, and the scene of this main lists no Dead Fuse, so the pop is drawn on this page alone.')
        small = whole(on, box, 960 if window == 'wide' else 420)
        a = [(f'THE WHOLE WINDOW at tick {b["tick"]}, made smaller to {small.shape[1]} px across; the heap\'s box drawn round by this sheet. {b["pops"]} pops going on.', small),
             (f'WITH THE HEAP, 100 percent. The heap: {n} px that differ from the twin by over {HEAP_OVER} of 765 = {share * 100:.2f} percent of the window; its box {box[2] - box[0] + 1} by {box[3] - box[1] + 1} px '
              f'({(box[2] - box[0] + 1) / k:.1f} by {(box[3] - box[1] + 1) / k:.1f} L)' + (f'; CUT BY THE WINDOW\'S {" and ".join(touches).upper()} EDGE (the chain went off there on this ride)' if touches else '') + '.', cut(on, box)),
             ('THE SAME TICK WITH NO POP TOLD (the twin). What stays is not the Dead Fuse painter\'s: the orange sparks, the bodies in white, the dark dashes, the gems.', cut(off, box))]
        S.differ(a[1:], f'{window} brightest')
        rows.append((f'THE HEAP AT ITS BRIGHTEST STEP (PICK: the step on which it covers most): {share * 100:.2f} percent of the window at tick {b["tick"]}; at half of that or more for {len(over_half)} ticks ({len(over_half) / hz:.2f} s); '
                     f'some of it for {len(steps)} ticks ({len(steps) / hz:.2f} s). {said}', a))

        # the two colours: read from the page's screen (its line names the outer edge) and from the data's palette row by the tool's own reader
        got = subprocess.run(['node', '-e', "import('./tools/mark-floor.mjs').then(m=>{const h=m.howOf(process.cwd());console.log(JSON.stringify({rim:h.rim,bright:h.bright,palette:h.palette,law:h.law}))})"], cwd=ROOT, capture_output=True, text=True)
        if got.returncode != 0:
            S.die(f'tools/mark-floor.mjs, howOf: {got.stderr[:300]}')
        how = json.loads(got.stdout)
        m['palette'] = how['palette']

        def marks_row(key, title, lead):
            u = j[key]
            f = u['files']
            on, off, on_bare, off_bare = pic(f['on']), pic(f['off']), pic(f['onBare']), pic(f['offBare'])
            e = edges(on, off, off_bare, how)
            for nm in ('darkEdge', 'paleEdge'):
                if e[nm] != u[nm]:
                    S.die(f'{window} {key}: {nm} counted here {e[nm]} is not the page\'s {u[nm]}')
            marks = np.any(off != off_bare, axis=2)
            ys, xs = np.nonzero(marks)
            hm, hn, hbox = heap_of(on, off)
            if key == 'standInUnder':
                mk = u['mark']
                r = np.percentile(np.hypot(xs + 0.5 - mk['px'][0], ys + 0.5 - mk['px'][1]), 99.5)
                box = [int(mk['px'][0] - r - 6), int(mk['px'][1] - r - 6), int(mk['px'][0] + r + 6), int(mk['px'][1] + r + 6)]
            else:
                # the marks that touch the heap: the box of the heap, widened to the marks' paint within a radius of the pop of it
                box = [min(hbox[0], hbox[0] - 160), hbox[1] - 160, hbox[2] + 160, hbox[3] + 160]
            box = [max(box[0], 0), max(box[1], 0), min(box[2], j['width'] - 1), min(box[3], j['height'] - 1)]
            rt = u['readThrough']
            d, p = e['darkEdge'], e['paleEdge']
            out = {'tick': u['tick'], 'popsGoingOn': u['pops'], 'heapPx': hn, 'marksPaintPx': int(marks.sum()), 'marksPaintUnderTheHeapPx': int((marks & hm).sum()), **e, 'readThrough': rt,
                   'judgeWithTheHeap': u['judgeWithTheHeap']['line'], 'judgeWithNoHeap': u['judgeWithNoHeap']['line'], 'files': f}
            fit = ''
            if key == 'standInUnder':
                mk = u['mark']
                dx, dy, rad, used = fit_circle(off, off_bare, how['rim'], mk['px'])
                # the picture's own travel from one tick to the next: the heap's box of this tick against the next's (the page's rows)
                here = next(r for r in j['rows'] if r['tick'] == u['tick'])
                after = next((r for r in j['rows'] if r['tick'] == u['tick'] + 1), None)
                drift = [after['popsAt'][0]['px'] - here['popsAt'][0]['px'], after['popsAt'][0]['py'] - here['popsAt'][0]['py']] if after and after['popsAt'] and here['popsAt'] and after['popsAt'][0]['id'] == here['popsAt'][0]['id'] else None
                out['standIn'] = {'copyOf': f'{mk["attack"]} ({mk["class"]}), the ride\'s last danger mark of the shape {mk["kind"]}, first seen at tick {mk["copiedFromTick"]}', 'phase': mk['phase'],
                                  'tellSpent': (u['tick'] - mk['tellAt']) / mk['tellTicks'], 'laidAtPx': mk['px'], 'hazardCircleL': mk['shape']['r'],
                                  'asDrawn': {'middleOffPx': [dx, dy], 'outerEdgeRadiusPx': rad, 'outerEdgeRadiusL': round(rad / k, 2), 'pixelsFitted': used},
                                  'aPointOfTheFloorMovesInTheWindowByPxATick': drift}
                if abs(dx) > 8 or abs(dy) > 8:
                    S.die(f'{window}: the stand-in as drawn is not where the page laid it: off {dx}, {dy} px')
                fit = (f' THE STAND-IN, read back from the drawn picture: its outer dark edge fits a circle whose middle is {dx:+}, {dy:+} px from where the page laid it (0 wanted'
                       + (f'; a point of the floor moves {drift[0]:+}, {drift[1]:+} px in the window from this tick to the next, and a still drawn at the tick\'s start shows the view one tick late' if drift else '')
                       + f') and whose radius is {rad} px ({rad / k:.2f} L at the page\'s px a L; the copied hazard\'s own circle is {mk["shape"]["r"]} L: the mark is drawn as the ride\'s own is); '
                       f'a copy of the ride\'s last "{mk["attack"]}" ({mk["class"]}), {round((u["tick"] - mk["tellAt"]) / mk["tellTicks"] * 100)} percent of its tell spent.')
            m[key] = out
            row = [(f'WITH THE HEAP ({u["pops"]} pops going on, tick {u["tick"]}). THE MARKS\' OWN JUDGE (tools/lib/mark-floor.mjs, this still against its twin with no mark): {u["judgeWithTheHeap"]["line"].split(":")[0].split("  ")[0]}. '
                    f'It counts only what is still of the mark\'s two colours, so a covered edge falls out of it and cannot fail it. COUNTED HERE: of the dark edge\'s {d["px"]} px, {d["underTheHeapPx"]} '
                    f'({d["underTheHeapPx"] / max(d["px"], 1) * 100:.0f} percent) lie under the heap and {d["underTheHeapStillOfItsColourPx"]} of those keep their colour; of the pale edge\'s {p["px"]} px, {p["underTheHeapPx"]} '
                    f'({p["underTheHeapPx"] / max(p["px"], 1) * 100:.0f} percent). READ THROUGH (the dark edge with its nearest pale pixel, both read on this picture, contrast at least {rt["least"]}:1): '
                    f'{rt["readWithTheHeap"]} of {rt["pairs"]} pairs ({rt["shareWithTheHeap"] * 100:.0f} percent).', cut(on, box, 0)),
                   (f'NO POP TOLD, the marks as painted. The judge: {u["judgeWithNoHeap"]["line"].split("  ")[0]}; read: {rt["readWithNoHeap"]} of {rt["pairs"]} pairs.{fit}', cut(off, box, 0)),
                   ('THE HEAP WITH NO MARK (the judge\'s twin).', cut(on_bare, box, 0))]
            if key == 'standInUnder':
                lu = low['standInUnder']
                lon = pic(lu['files']['on'])
                lrt, ld = lu['readThrough'], lu['darkEdge']
                m['standInAtALowerPeak'] = {'puffPeak': 0.6, 'built': False, 'darkEdge': ld, 'paleEdge': lu['paleEdge'], 'readThrough': lrt, 'judgeWithTheHeap': lu['judgeWithTheHeap']['line'], 'file': lu['files']['on']}
                row.append((f'A TRIAL, NOT BUILT: the same with the puffs\' peak at 0.6 (built: {peak}). The judge: {lu["judgeWithTheHeap"]["line"].split("  ")[0]}. Under the heap {ld["underTheHeapPx"]} of the dark edge\'s {ld["px"]} px '
                            f'({ld["underTheHeapPx"] / max(ld["px"], 1) * 100:.0f} percent); read through: {lrt["readWithTheHeap"]} of {lrt["pairs"]} pairs ({lrt["shareWithTheHeap"] * 100:.0f} percent).', cut(lon, box, 0)))
            S.differ(row, f'{window} {key}')
            rows.append((title + ' ' + lead, row))

        if 'marksUnder' in j:
            marks_row('marksUnder', f'{name}: THE RIDE\'S OWN DANGER MARKS UNDER THE HEAP, the tick on which most of their paint lies under it.',
                      'On this ride the marks at the chain are the Sappers\' own Lit Fuse: each ends with its Sapper\'s death, so by the time the heap has grown they are gone (the page\'s count, tick by tick, in the json).')
        marks_row('standInUnder', f'{name}: THE WORST PLACE, A STAND-IN: a danger mark in its tell laid with its middle on the middle of the pops going on, at the heap\'s brightest step.',
                  'Not of a ride: the page shows the scene a copy of the state with the mark in it; everything said of it is read from the drawn pictures.')

        nn = j['none']
        f = nn['files']
        four = [pic(f[x]) for x in ('on', 'off', 'offBare', 'offNone')]
        hm, hn, hbox = heap_of(four[0], four[1])
        box = [max(hbox[0] - 110, 0), max(hbox[1] - 110, 0), min(hbox[2] + 110, j['width'] - 1), min(hbox[3] + 60, j['height'] - 1)]
        graphite = tuple(int(S_word[i:i + 2], 16) for S_word in [S.setting('neutral_cue_outer_rgb').lstrip('#')] for i in (0, 2, 4))
        counts = [int(is_colour(c, graphite).sum()) for c in four]
        m['whoseDashes'] = {'tick': nn['tick'], 'neutralCueOuter': S.setting('neutral_cue_outer_rgb'), 'pixelsOfThatColour': dict(zip(('on', 'off', 'offBare', 'offNone'), counts)), 'files': f}
        if not (counts[3] < counts[2] * 0.05 and counts[1] > counts[3] * 10 and counts[0] > counts[3] * 10):
            S.die(f'{window}: the dashes do not go with the pops\' own hazards as the row says: {counts}')
        row = [(f'AS THE GAME WILL DRAW IT (tick {nn["tick"]}). Pixels of the neutral cue\'s graphite ({S.setting("neutral_cue_outer_rgb")}, read by name) in the whole still: {counts[0]}.', cut(four[0], box, 0)),
               (f'NO POP TOLD to the scene: the Dead Fuse painter draws nothing; the dashes STAND. {counts[1]} px (fewer than in the next: those under a danger mark\'s wash are tinted by it).', cut(four[1], box, 0)),
               (f'THE ENEMIES\' DANGER MARKS LEFT OUT, the pops\' own hazards kept: the dashes STAND. {counts[2]} px.', cut(four[2], box, 0)),
               (f'THE POPS\' OWN HAZARDS LEFT OUT TOO: the dashes ARE GONE ({counts[3]} px); the orange sparks and the white bodies stay (not the pop\'s).', cut(four[3], box, 0))]
        S.differ(row, f'{window} whose dashes')
        rows.append((f'{name}: WHOSE PICTURE THE DARK DASHES ARE (my fault 4 of the films, "reads as dominoes"): they are drawn on the pop\'s own hazard by the marks\' painter (src/world/marks/paint.ts, the neutral form `spark`), not by the Dead Fuse painter.', row))
        all_measures[window] = m

        if S.LOOK:
            out = Path('/tmp/lvl/heap_look')
            out.mkdir(parents=True, exist_ok=True)
            for i, (title, pics) in enumerate(rows):
                print(title[:400])
                for n2, (c, p) in enumerate(pics):
                    Image.fromarray(p).save(out / f'{short}-row{i}-{n2}.png')
                    print(f'  {short}-row{i}-{n2} {p.shape[1]}x{p.shape[0]}: {c}')
            continue
        faults_file = HERE / 'faults' / 'heap.txt'
        if not faults_file.exists():
            S.die('faults/heap.txt is not written: look at the rows first (DK_LOOK=1)')
        faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
        head = [S.LINE,
                f'Made by assets-src/fx-keg/heap_sheet.py from stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}); the Dead Fuse as built (fbb6f2e0), the puffs\' peak {peak}. NO TAKE. '
                f'The lead\'s order of Dec 6, 2026, 6:58 AM MT: "ONE still at the heap\'s brightest step with the share of the window it covers MEASURED, and one where a danger mark in its tell lies under the heap '
                f'(nothing may hide a warning: say by the marks\' own judge whether the mark is still read)".',
                'MEASURED by this script before the sheet was written, on the kept pictures: the stills of every row differ pixel for pixel; the heap\'s pixels and box counted here equal the page\'s; '
                'the stand-in mark is read back from the drawn picture (its place and radius in its caption); the edges\' pixels under the heap counted here equal the page\'s. '
                'STATED by the page: the px a L, the pops going on at a tick. All numbers: proof/heap-measures.json.']
        im = S.build_sheet(f'DUSK KNIGHT. DEAD FUSE, THE HEAP OF A CHAIN OF {CHAIN[window].upper()}: ITS BRIGHTEST STEP MEASURED, AND A DANGER MARK UNDER IT. THE {S.WINDOWS[window].upper()}', head, rows, faults)
        nm, size = S.save(im, f'Dusk Knight - Dead Fuse the heap of a chain of {CHAIN[window]}, its brightest step measured and a danger mark under it, {S.WINDOWS[window]} - main {S.MAIN}')
        sheets.append({'sheet': nm, 'bytes': size})
    if S.LOOK:
        print(json.dumps(all_measures, indent=1)[:200])
        return
    (S.OUT / 'heap-measures.json').write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'built': 'fbb6f2e0', 'measures': all_measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
