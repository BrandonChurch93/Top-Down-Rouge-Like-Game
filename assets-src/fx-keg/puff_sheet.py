#!/usr/bin/env python3
"""THE DEAD FUSE'S HEAP: THE KEG'S OLDER, SOFTER PUFF BESIDE THE BUILT PUFF, A SHEET FIRST, NOTHING BUILT (the lead's order
of Dec 6, 2026, 7:53 AM MT: "at its brightest step the heap reads as a pile of dark boulders, not as smoke after a burst.
So 0.6 is the cure of the mark; the boulders are a second fault that 0.6 only softens. ... ONE sheet first, nothing
built: the keg's older, softer puff picture from land 1's pack laid in the heap at 0.6, beside the built puff at 0.6
and at 0.8, computer and upright phone, 100 percent, with a danger mark under each; name on it the cost in the pack
(0 if the picture is already there)").

  DK_MAIN=<the main the branch that made the stills holds> python3 -u assets-src/fx-keg/puff_sheet.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/puff_look (to be looked at before the faults are written)

THE STILLS are the dev page's (src/world/effects/dev/still.mjs --heap 10 --heapmarkat <tick>), one ride a window, the
same tick in every state; of each state four pictures: the pops and a stand-in mark (`on`), the mark and no pop (`off`),
and each of the two with no mark (`onBare`, `offBare`). The states, in out/work/puff_<w|p>_<state>/:
  a   the build of this head: `fx-keg/puff-1`, the peak 0.6 (src/world/effects/deadfuse.ts)
  b   a trial in the working tree alone: the same puff, the peak 0.8 (the build until 7:53 AM MT)
  c   a trial in the working tree alone: `fx-keg/puff-2`, the peak 0.6, the picture as wide as the built puff's
  e   a trial in the working tree alone: `fx-keg/puff-2`, the peak 0.6, the picture 1.2 times as wide as the built puff's
  d   the same at the size it has beside puff-1 in the keg's own part (1.40 times as wide): measured, NOT SHOWN

THE SCRIPT PROVES BEFORE IT WRITES, on the kept pictures themselves: the pictures with no pop are equal pixel for pixel
in every state (so what differs between two states is the pop alone); the pictures with the pops differ between every
two states; the heap's pixels are counted here (`on` against `off`) and must equal the page's; the edges' pixels under
the heap are counted here and must equal the page's; the stand-in mark's middle and radius are fitted to its dark edge
AS DRAWN and set against where the page laid it (0 px wanted). Nothing is read from the state.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
sys.path.insert(0, str(HERE))
import sheet as S  # noqa: E402  the Pyre's helpers: the sheet's frame, the cap, the line every sheet carries
import heap_sheet as H  # noqa: E402  the heap's own counts: heap_of, edges, fit_circle, cut, pic

S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
ROOT, WORK = S.ROOT, S.WORK
PACK = ROOT / 'out/work/pack_now/assets/la1/pack.json'
STATES = os.environ.get('DK_STATES', 'a,b,c,e').split(',')
LONE = [x for x in ('a', 'c', 'e') if x in STATES]   # the lone pop: the build and the two trials of the older puff that are shown
TRIED = 'd'   # made and measured, not shown: it hides the mark more than the build at 0.8 did
WHAT = {
    'a': ('THE BUILT PUFF AT 0.6', 'fx-keg/puff-1', 'the build of this head (790eaac6)'),
    'b': ('THE BUILT PUFF AT 0.8', 'fx-keg/puff-1', 'A TRIAL, the build as it stood until 7:53 AM MT'),
    'c': ('THE KEG\'S OLDER PUFF AT 0.6', 'fx-keg/puff-2', 'A TRIAL, NOT BUILT; the picture as wide as the built puff\'s'),
    'e': ('THE KEG\'S OLDER PUFF AT 0.6, A FIFTH WIDER', 'fx-keg/puff-2', 'A TRIAL, NOT BUILT; the picture 1.2 times as wide as the built puff\'s'),
    'd': ('THE KEG\'S OLDER PUFF AT 0.6, LARGER', 'fx-keg/puff-2', 'A TRIAL, NOT BUILT; at the size it has beside the built puff in the keg\'s own part'),
}


def lone_row(measures):
    """A LONE POP, the sight met most often: the chain's first pop on the computer's ride, one tick before the second goes off. The upright
    phone's ride holds no lone pop in the ticks ridden (its chain begins with four at once): not shown."""
    window, short = 'wide', 'w'
    js = {s: json.loads((WORK / f'lone_{short}_{s}' / f'heap-{window}.json').read_text()) for s in LONE}
    us = {s: js[s]['standInUnder'] for s in LONE}
    if len({(u['tick'], u['pops']) for u in us.values()}) != 1 or us[LONE[0]]['pops'] != 1:
        S.die(f'the lone pop: the states are not of one tick with one pop: {[(u["tick"], u["pops"]) for u in us.values()]}')
    tick = us[LONE[0]]['tick']
    here = next(r for r in js[LONE[0]]['rows'] if r['tick'] == tick)['popsAt'][0]
    pics = {s: {w: H.pic(us[s]['files'][w]) for w in ('onBare', 'offBare')} for s in LONE}
    for s in LONE[1:]:
        if not np.array_equal(pics[s]['offBare'], pics[LONE[0]]['offBare']):
            S.die(f'the lone pop: the picture with no pop of state {s} is not equal to state {LONE[0]}\'s')
    box, out, m = None, [], {'window': window, 'tick': tick, 'pop': here, 'states': {}}
    for s in LONE:
        _, n, b = H.heap_of(pics[s]['onBare'], pics[s]['offBare'])
        box = b if box is None else [min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3])]
        m['states'][s] = {'what': WHAT[s][0], 'heapPx': n, 'boxPx': [b[2] - b[0] + 1, b[3] - b[1] + 1]}
    pad = 24
    h, w = pics[LONE[0]]['onBare'].shape[:2]
    box = [max(box[0] - pad, 0), max(box[1] - pad, 0), min(box[2] + pad, w - 1), min(box[3] + pad, h - 1)]
    big = []
    for s in LONE:
        c = H.cut(pics[s]['onBare'], box, 0)
        st = m['states'][s]
        out.append((f'{WHAT[s][0]}. {st["heapPx"]} px differ from the twin; their box {st["boxPx"][0]} by {st["boxPx"][1]} px.', c))
        big.append((f'{WHAT[s][0]}, the lone pop at 300 percent.', np.repeat(np.repeat(c, 3, axis=0), 3, axis=1)))
    out.append(('NO POP TOLD (the twin).', H.cut(pics[LONE[0]]['offBare'], box, 0)))
    m['leastPxThatDifferBetweenTwoStates'] = min(S.differ(out, 'the lone pop'), S.differ(big, 'the lone pop at 300 percent'))
    measures['loneWide'] = m
    return [(f'COMPUTER: A LONE POP, 100 percent: tick {tick}, the chain\'s first pop {here["ago"]} ticks after it went off, one tick before the second; its radius {here["rPx"]} px; no danger mark. '
             'NOT A CLEAN LONE POP: the rest of the chain is about to go off round it, and the dark dashes with pale middles are the marks painter\'s neutral spark on the pops\' own hazards (not the Dead Fuse painter\'s; settled with the marks painter, Dec 6, 7:30 AM MT). '
             'The upright phone\'s ride holds no lone pop in the ticks ridden (its chain begins with four at once): NOT SHOWN.', out),
            ('COMPUTER: THE SAME LONE POP AT 300 PERCENT (each pixel made nine, none mixed): the two puffs that stand clear of the dashes, low in the picture.', big)]


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    pack = json.loads(PACK.read_text())
    frames = pack['frames'] if 'frames' in pack else pack
    got = subprocess.run(['node', '-e', "import('./tools/mark-floor.mjs').then(m=>{const h=m.howOf(process.cwd());console.log(JSON.stringify({rim:h.rim,bright:h.bright,palette:h.palette,law:h.law}))})"], cwd=ROOT, capture_output=True, text=True)
    if got.returncode != 0:
        S.die(f'tools/mark-floor.mjs, howOf: {got.stderr[:300]}')
    how = json.loads(got.stdout)
    src = (ROOT / 'src/world/effects/deadfuse.ts').read_text()
    look = {n: float(re.search(r'\b' + n + r': ([0-9.]+),', src).group(1)) for n in ('puffSize', 'puffLeast', 'puffMost', 'puffPeak')}
    if look['puffPeak'] != 0.6:
        S.die('the tree is not the build: the peak in deadfuse.ts is not 0.6 (a trial stands in the working tree?)')
    rows, measures = [], {}
    for window, short in (('wide', 'w'), ('phoneUpright', 'p')):
        js = {s: json.loads((WORK / f'puff_{short}_{s}' / f'heap-{window}.json').read_text()) for s in STATES}
        j0 = js[STATES[0]]
        name = f'{S.WINDOWS[window].upper()} {j0["width"]}x{j0["height"]}'
        k, px = j0['pxPerL'], j0['width'] * j0['height']
        us = {s: js[s]['standInUnder'] for s in STATES}
        ticks = {u['tick'] for u in us.values()}
        if len(ticks) != 1 or len({u['pops'] for u in us.values()}) != 1:
            S.die(f'{window}: the states are not of one tick and one count of pops: {[(u["tick"], u["pops"]) for u in us.values()]}')
        tick, pops = us[STATES[0]]['tick'], us[STATES[0]]['pops']
        pics = {s: {w: H.pic(us[s]['files'][w]) for w in ('on', 'off', 'onBare', 'offBare')} for s in STATES}
        # what differs between two states is the pop alone
        for s in STATES[1:]:
            for w in ('off', 'offBare'):
                if not np.array_equal(pics[s][w], pics[STATES[0]][w]):
                    S.die(f'{window}: the picture with no pop ({w}) of state {s} is not equal to state {STATES[0]}\'s: {int(np.any(pics[s][w] != pics[STATES[0]][w], axis=2).sum())} px differ')
        off, off_bare = pics[STATES[0]]['off'], pics[STATES[0]]['offBare']
        mk = us[STATES[0]]['mark']
        dx, dy, rad, used = H.fit_circle(off, off_bare, how['rim'], mk['px'])
        if abs(dx) > 8 or abs(dy) > 8:
            S.die(f'{window}: the stand-in as drawn is not where the page laid it: off {dx}, {dy} px')
        marks = np.any(off != off_bare, axis=2)
        ys, xs = np.nonzero(marks)
        r = np.percentile(np.hypot(xs + 0.5 - mk['px'][0], ys + 0.5 - mk['px'][1]), 99.5)
        mbox = [max(int(mk['px'][0] - r - 6), 0), max(int(mk['px'][1] - r - 6), 0), min(int(mk['px'][0] + r + 6), j0['width'] - 1), min(int(mk['px'][1] + r + 6), j0['height'] - 1)]
        m = {'window': window, 'pxPerL': k, 'tick': tick, 'popsGoingOn': pops, 'heapOver': H.HEAP_OVER,
             'standIn': {'laidAtPx': mk['px'], 'asDrawn': {'middleOffPx': [dx, dy], 'outerEdgeRadiusPx': rad, 'pixelsFitted': used}}, 'states': {}}
        hbox = None
        bare_row, mark_row = [], []
        r_px = max(p['rPx'] for row in j0['rows'] if row['tick'] == tick for p in row['popsAt'])
        for s in STATES:
            u, p = us[s], pics[s]
            title, frame, by = WHAT[s]
            mask, n, box = H.heap_of(p['on'], p['off'])
            if n != u['heapPx']:
                S.die(f'{window} {s}: the heap counted here ({n} px) is not the page\'s ({u["heapPx"]})')
            _, nb, bbox = H.heap_of(p['onBare'], p['offBare'])
            e = H.edges(p['on'], p['off'], p['offBare'], how)
            for nm in ('darkEdge', 'paleEdge'):
                if e[nm] != u[nm]:
                    S.die(f'{window} {s}: {nm} counted here {e[nm]} is not the page\'s {u[nm]}')
            hbox = bbox if hbox is None else [min(hbox[0], bbox[0]), min(hbox[1], bbox[1]), max(hbox[2], bbox[2]), max(hbox[3], bbox[3])]
            rt, d, pl = u['readThrough'], e['darkEdge'], e['paleEdge']
            fr = frames[frame]
            m['states'][s] = {'what': title, 'frame': frame, 'by': by, 'heapPx': n, 'shareOfWindow': n / px, 'heapWithNoMarkPx': nb, **e, 'readThrough': rt,
                              'judgeWithTheHeap': u['judgeWithTheHeap']['line'], 'frameInThePackPx': [fr['w'], fr['h']], 'files': u['files']}
            verdict = u['judgeWithTheHeap']['line'].split('  ')[0]
            bare_row.append((s, f'{title} ({frame}; {by}). The heap with no mark: {nb} px differ from the twin by over {H.HEAP_OVER} of 765 = {nb / px * 100:.2f} percent of the window.'))
            mark_row.append((s, f'{title}. Under the heap: {d["underTheHeapPx"]} of the dark edge\'s {d["px"]} px ({d["underTheHeapPx"] / d["px"] * 100:.0f} percent), {pl["underTheHeapPx"]} of the pale edge\'s {pl["px"]} '
                                f'({pl["underTheHeapPx"] / pl["px"] * 100:.0f} percent). READ THROUGH at {rt["least"]}:1 (the dark edge with its nearest pale pixel, both read on this picture; the dev tool\'s count, STATED): '
                                f'{rt["readWithTheHeap"]} of {rt["pairs"]} pairs ({rt["shareWithTheHeap"] * 100:.0f} percent). The marks\' own judge: {verdict} (it cannot fail a covered edge).'))
        pad = 30
        hb = [max(hbox[0] - pad, 0), max(hbox[1] - pad, 0), min(hbox[2] + pad, j0['width'] - 1), min(hbox[3] + pad, j0['height'] - 1)]
        a = [(c, H.cut(pics[s]['onBare'], hb, 0)) for s, c in bare_row]
        b = [(c, H.cut(pics[s]['on'], mbox, 0)) for s, c in mark_row]
        b.append((f'NO POP TOLD: the mark as painted (equal pixel for pixel in every state). THE STAND-IN, read back from the drawn picture: its outer dark edge fits a circle whose middle is {dx:+}, {dy:+} px '
                  f'from where the page laid it (0 wanted; a still drawn at the tick\'s start shows the view one tick late) and whose radius is {rad} px.', H.cut(off, mbox, 0)))
        la, lb = S.differ(a, f'{window} the heap alone'), S.differ(b, f'{window} the mark under the heap')
        m['leastPxThatDifferBetweenTwoStates'] = {'theHeapAlone': la, 'theMarkUnderIt': lb}
        said = (f'{name}, land 1 level 3, a ride begun at the closer view (field_zoom_start), tick {tick}, {pops} pops going on, seed {j0["seed"]}; {k:.1f} px a L STATED by the page; the dev page of agent/world-effects, '
                f'NO INTERFACE (the scene of this main lists no Dead Fuse). A pop\'s radius is {r_px} px here: at the strike\'s end the built puff is drawn {r_px * look["puffSize"] * look["puffLeast"]:.0f} to {r_px * look["puffSize"] * look["puffMost"]:.0f} px across '
                f'(the look\'s own shares, read from deadfuse.ts), its file in the pack {frames["fx-keg/puff-1"]["w"]} px: no picture here is drawn larger than its file.')
        rows.append((f'{name}: THE HEAP ALONE AT ITS BRIGHTEST STEP, 100 percent, no danger mark: does it read as smoke after a burst? {said}', a))
        rows.append((f'{name}: THE SAME WITH A STAND-IN DANGER MARK IN ITS TELL UNDER IT, 100 percent (a copy of the ride\'s last "{mk["attack"]}", laid on the middle of the pops going on; not of a ride).', b))
        measures[window] = m

    rows.extend(lone_row(measures))
    tried = {}
    for window, short in (('wide', 'w'), ('phoneUpright', 'p')):
        u = json.loads((WORK / f'puff_{short}_{TRIED}' / f'heap-{window}.json').read_text())['standInUnder']
        p = {w: H.pic(u['files'][w]) for w in ('on', 'off', 'offBare')}
        e = H.edges(p['on'], p['off'], p['offBare'], how)
        for nm in ('darkEdge', 'paleEdge'):
            if e[nm] != u[nm]:
                S.die(f'{window} {TRIED}: {nm} counted here {e[nm]} is not the page\'s {u[nm]}')
        tried[window] = {'heapPx': H.heap_of(p['on'], p['off'])[1], **e, 'readThrough': u['readThrough'], 'judgeWithTheHeap': u['judgeWithTheHeap']['line']}
    measures['triedNotShown'] = {'what': WHAT[TRIED][0], 'by': WHAT[TRIED][2], 'windows': tried}
    f1, f2 = frames['fx-keg/puff-1'], frames['fx-keg/puff-2']
    cost = {'la1': {'puff-1': [f1['w'], f1['h']], 'puff-2': [f2['w'], f2['h']], 'addedBytes': 0},
            'ifThePuffRidesTheCommonPack': {'puff-1Bytes': f1['w'] * f1['h'] * 4, 'puff-2Bytes': f2['w'] * f2['h'] * 4}}
    if S.LOOK:
        out = Path('/tmp/lvl/puff_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics_) in enumerate(rows):
            print(title[:500])
            for n2, (c, p) in enumerate(pics_):
                Image.fromarray(p).save(out / f'row{i}-{n2}.png')
                print(f'  row{i}-{n2} {p.shape[1]}x{p.shape[0]}: {c}')
        print(json.dumps(cost))
        return
    faults_file = HERE / 'faults' / 'puff.txt'
    if not faults_file.exists():
        S.die('faults/puff.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    head = [S.LINE,
            f'Made by assets-src/fx-keg/puff_sheet.py from stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). NO TAKE, NOTHING BUILT but the first state. The lead\'s order of Dec 6, 2026, 7:53 AM MT: '
            '"ONE sheet first, nothing built: the keg\'s older, softer puff picture from land 1\'s pack laid in the heap at 0.6, beside the built puff at 0.6 and at 0.8, computer and upright phone, 100 percent, '
            'with a danger mark under each; name on it the cost in the pack (0 if the picture is already there)".',
            f'THE COST IN THE PACK: 0. `fx-keg/puff-2` is a frame of land 1\'s pack already ({f2["w"]} by {f2["h"]} px; the keg\'s burst draws it), as `fx-keg/puff-1` is ({f1["w"]} by {f1["h"]} px). '
            f'Lands 2 to 8 hold neither (the pop there is the flash and the grit): if the puff later rides the common pack, the older one is {f2["w"] * f2["h"] * 4:,} B as pixels in memory against the built one\'s {f1["w"] * f1["h"] * 4:,} B '
            '(the frame\'s width times its height times four; the sheets builder\'s to count).',
            'TRIED AND NOT SHOWN: the older puff at the size it has beside the built puff in the keg\'s own part (1.40 times as wide), at 0.6: one bank of smoke, but '
            + ' and '.join(f'{t["darkEdge"]["underTheHeapPx"] / t["darkEdge"]["px"] * 100:.0f} percent of the dark edge under it and {t["readThrough"]["shareWithTheHeap"] * 100:.0f} in 100 pairs read through on the {S.WINDOWS[w]}' for w, t in tried.items())
            + ': it hides the mark more than the build at 0.8 did.',
            'MEASURED by this script before the sheet was written, on the kept pictures: in each window the pictures with no pop are equal pixel for pixel in every state, so two states differ by the pop alone; '
            'the pictures set side by side differ pixel for pixel; the heap\'s pixels and the edges\' pixels under it counted here equal the page\'s; the stand-in mark is read back from the drawn picture. '
            'STATED: the px a L and the pops going on (the page), the pairs read through (the dev tool\'s own count on the same pictures; no test holds it yet). All numbers: proof/puff-measures.json.']
    im = S.build_sheet('DUSK KNIGHT. DEAD FUSE, THE HEAP OF A LONG CHAIN: THE KEG\'S OLDER, SOFTER PUFF BESIDE THE BUILT PUFF. A SHEET FIRST, NOTHING BUILT', head, rows, faults)
    nm, size = S.save(im, f'Dusk Knight - Dead Fuse heap, the keg\'s older softer puff beside the built puff at 0.6 and 0.8, a danger mark under each, computer and upright phone - main {S.MAIN}')
    (S.OUT / 'puff-measures.json').write_text(json.dumps({'sheet': nm, 'bytes': size, 'main': S.MAIN, 'builtAt': '790eaac6', 'costInThePack': cost, 'measures': measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
