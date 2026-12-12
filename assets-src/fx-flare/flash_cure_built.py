#!/usr/bin/env python3
"""THE CURE OF THE FLASHES AS IT IS BUILT, EVERY STEP IN A ROW (the lead's ruling of Dec 11, 2026, 1:12 PM MT on the sheet of the offer:
"BUILD THE OFFER (the weapons added light at 0.33 of itself, the paint raised) as a working look: a failing test first, then ONE head of its
own"; fx87: "no look that moves is listed for a round on stills alone; a strip of every step in motion, or a film, goes with the head").

What is built: src/world/effects/flare.ts (FLARE, flareShare, paintUnder) and the painters of the weapons and mutations that ask it. This sheet
sets the game as it was drawn before the cure beside the game as the cure's head draws it, on the same steps of the same stored ride, and says
whether the head draws what the sheet of the offer showed (the dev trial, `cure-after`) block for block.

  the runs, one stretch of one stored ride, the computer (each about four minutes; one job at a time):
    node src/world/effects/dev/still.mjs --windows wide --packed public/assets --out <folder> --replay <ride> --guide <step>:<n> --guideblock <css px>
        --guideas head-on --guidepics <a>:<b>,<c>:<d>          (the cure's head, Flashing on; the pictures of the strips stored)
        --guideas head-reduced --flashing reduced ; --guideas head-off --flashing off
    beside the runs of the sheet of the offer in the same folder (flash_cure_sheet.py): `cure-before` (before the cure, Flashing on, the same
    pictures stored), `reduced`, `off` (before the cure) and `cure-after` (the offer by the dev trial)
  python3 assets-src/fx-flare/flash_cure_built.py --folder <folder> --where "Land 1 level 5" --strips 108:124,138:146 \
      --faults assets-src/fx-flare/faults/flash-cure-built.txt --main <sha of main> --head <sha of the cure> --before <sha the runs before were made of>
      (--look <file>: the sheet alone, no proof file)

PROVES BEFORE IT WRITES: every run is of the same steps of the same ride; no run of the head says a trial word, a calm or an unlit look; every
figure is counted here by the tool's own functions (flash_guide.py: count, lum, coarser), none typed; every two stills set one over the other
are of the same step and are NOT equal pixel for pixel, and how many px differ, how bright each cut-out is and how many of its px are blown to
white are MEASURED on the stills themselves; the head beside the offer, and the head under `reduced` and `off` beside the game before, are set
block for block and said equal or not as measured (the greatest difference of a block with it).
"""
import argparse
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import flash_guide as G        # noqa: E402
import hit_leaf as H           # noqa: E402
import flash_cure_sheet as S   # noqa: E402

CELLS = S.CELLS
RUNS = (('cure-before', 'BEFORE THE CURE, Flashing on'), ('reduced', 'BEFORE THE CURE, Flashing reduced'), ('off', 'BEFORE THE CURE, Flashing off'),
        ('head-on', 'THE CURE AS BUILT, Flashing on'), ('head-reduced', 'THE CURE AS BUILT, Flashing reduced'), ('head-off', 'THE CURE AS BUILT, Flashing off'),
        ('cure-after', 'for the reading: THE OFFER of the sheet (the dev trial), Flashing on'))
HEAD = ('head-on', 'head-reduced', 'head-off')
TWIN = {'head-on': 'cure-after', 'head-reduced': 'reduced', 'head-off': 'off'}
BOX = (380, 380)     # a cut-out, px of the file (the sheet's own, no size of the game)
IN_A_LINE = 9        # cut-outs in one line of the sheet (the sheet's own: a line is read without scrolling a wide screen twice)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--folder', required=True)
    ap.add_argument('--window', default='wide')
    ap.add_argument('--where', required=True)
    ap.add_argument('--strips', required=True)
    ap.add_argument('--faults', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--head', required=True)
    ap.add_argument('--before', required=True)
    ap.add_argument('--look')
    ap.add_argument('--out', default=str(HERE / 'proof'))
    a = ap.parse_args()
    folder = ROOT / a.folder
    facts, blocks, got = {}, {}, {}
    w = None
    fw, fh = G.FIELD_CSS
    safe = round(fw * fh * G.QUARTER)
    for word, _ in RUNS:
        f, B, w = G.load(folder, word, a.window)
        if w['scale'] != 1:
            H.die('this sheet is of a window whose CSS px is its own px (the computer)')
        facts[word], blocks[word] = f, B
        first = facts[RUNS[0][0]]
        if f['steps'] != first['steps'] or f.get('replay') != first.get('replay'):
            H.die(f'{word}: not the same steps of the same ride')
        for k in CELLS:
            if f['rows'] % k or f['cols'] % k:
                H.die(f'{k} blocks do not divide the window')
            got[word, k] = G.count(G.lum(G.coarser(B, k)) if k > 1 else G.lum(B), G.hz(), f['blockPx'] * k, fw, fh, safe, 1)
    block = facts['head-on']['blockPx']
    for word in HEAD + ('cure-before', 'reduced', 'off'):
        if facts[word].get('trialDimmed') or facts[word].get('calm') or facts[word].get('unlit') or facts[word].get('mutedShapes'):
            H.die(f'{word}: the run says a dev word (a trial, a calm, an unlit or a muted look): it is not the game as it is built')
    trial = facts['cure-after'].get('trialDimmed') or H.die('the run cure-after says no trial: it is not the offer of the sheet')
    for word, flashing in (('cure-before', 'on'), ('head-on', 'on'), ('cure-after', 'on'), ('reduced', 'reduced'), ('head-reduced', 'reduced'), ('off', 'off'), ('head-off', 'off')):
        if facts[word].get('flashing') != flashing:
            H.die(f'{word}: its Flashing is {facts[word].get("flashing")}, not {flashing}')
    if np.array_equal(blocks['cure-before'], blocks['head-on']):
        H.die('the head\'s blocks equal those before the cure: nothing is built')
    same = {}
    for word, twin in TWIN.items():
        d = np.abs(blocks[word].astype(np.float64) - blocks[twin].astype(np.float64))
        same[word] = {'beside': twin, 'equal': bool(np.array_equal(blocks[word], blocks[twin])), 'blocksThatDiffer': int((d[..., :3].max(-1) > 0).sum()),
                      'ofBlocks': int(d.shape[0] * d.shape[1] * d.shape[2]), 'picturesThatDiffer': int((d[..., :3].max(-1).max((1, 2)) > 0).sum()), 'greatestDifference': float(d[..., :3].max())}
    share = lambda px: round(px / safe, 3)   # noqa: E731
    bar = 0.8   # the lead's working figure for the build's own bar at 60 CSS px (fx115 (b)): "AT MOST 0.8 of the guides bar"; no figure of the guide
    steps = facts['cure-before']['steps']
    before, after = facts['cure-before'], facts['head-on']

    ranges = [tuple(int(x) for x in r.split(':')) for r in a.strips.split(',')]
    places = [i for r in ranges for i in range(r[0], r[1] + 1)]
    pics = {i: (np.asarray(S.picture(folder, before, i), np.int16), np.asarray(S.picture(folder, after, i), np.int16)) for i in places}
    for i, (b, c) in pics.items():
        if b.shape != (w['height'], w['width'], 3) or c.shape != b.shape:
            H.die(f'the stored picture {i} is not the window\'s size')
        if np.array_equal(b, c):
            H.die(f'place {i}: the two stills are equal pixel for pixel: nothing is shown by setting them one over the other')

    def centre(of):
        d = sum(np.abs(pics[i][0] - pics[i][1]).sum(2).astype(np.float64) for i in of)
        ys, xs = np.mgrid[0:d.shape[0], 0:d.shape[1]]
        return float((d * xs).sum() / d.sum()), float((d * ys).sum() / d.sum())

    def cell(i, box):
        b, c = (p[box[1]:box[3], box[0]:box[2]] for p in pics[i])
        if np.array_equal(b, c):
            H.die(f'place {i}: the two cut-outs are equal pixel for pixel')
        m = {'place': i, 'step': steps[i], 'box': list(box), 'pxThatDiffer': int((b != c).any(2).sum()), 'pxOfTheCutOut': int(b.shape[0] * b.shape[1]),
             'pxThatDifferInTheWholePicture': int((pics[i][0] != pics[i][1]).any(2).sum()),
             'meanBrightness': [round(float(S.luma(b).mean()), 1), round(float(S.luma(c).mean()), 1)],
             'pxBlownToWhite': [int((b >= S.WHITE_FROM).all(2).sum()), int((c >= S.WHITE_FROM).all(2).sum())],
             'pxBrighterInTheCure': int((S.luma(c) > S.luma(b)).sum()), 'pxDarkerInTheCure': int((S.luma(c) < S.luma(b)).sum())}
        return Image.fromarray(b.astype(np.uint8)), Image.fromarray(c.astype(np.uint8)), m

    strips = []
    for r in ranges:
        of = list(range(r[0], r[1] + 1))
        cx, cy = centre(of)
        box = S.box_about(cx, cy, BOX, w['width'], w['height'])
        strips.append([cell(i, box) for i in of])
    # the lines of the sheet: a strip longer than a line is broken, step after step, nothing left out
    rows = [s[j:j + IN_A_LINE] for s in strips for j in range(0, len(s), IN_A_LINE)]

    table = {word: {f'{block * k} css px': {'share': share(got[word, k]['pxOverInOneSecondInOneField']), 'mostFlashesOfABlock': got[word, k]['mostFlashes']} for k in CELLS}
             | {'generalFlashesInASecond_byTheMoment': got[word, 1]['largeFlashesInASecond']} for word, _ in RUNS}
    at60 = {word: table[word][f'{block * 6} css px']['share'] for word, _ in RUNS}
    name = (f'Dusk Knight - Working - The weapons added light at {trial["share"]} of itself with the paint raised, AS BUILT, every step of two moments before and after, '
            f'{a.where} steps {steps[0]} to {steps[-1]}, the computer at true size, {a.head[:8]} - main {a.main[:8]}')
    f, fbold, ft = H.font(15), H.font(15, True), H.font(21, True)
    pad, gap = 22, 6
    width = IN_A_LINE * BOX[0] + (IN_A_LINE - 1) * gap + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    wrap = lambda text, wide=None: H.wrap(probe, text, f, wide or width - 2 * pad)   # noqa: E731
    say_same = lambda word: (f'EQUAL, every block of every picture' if same[word]['equal'] else   # noqa: E731
                             f'NOT equal: {same[word]["blocksThatDiffer"]} of {same[word]["ofBlocks"]} blocks in {same[word]["picturesThatDiffer"]} of {len(steps)} pictures, the greatest difference {same[word]["greatestDifference"]:.6g} of 1')
    head = [
        f'THE CURE AS IT IS BUILT (the head {a.head[:8]}; a working look). The stored ride {before.get("replay")} (seed {before.get("seed")}, as the ride is stored), the computer {w["width"]}x{w["height"]}, '
        f'the {len(steps)} steps {steps[0]} to {steps[-1]}; the one method assets-src/fx-flare/flash_guide.py (the web guide\'s terms; sources: w3.org/TR/WCAG22 point 2.3.1 and its Understanding page).',
        f'WHAT IS BUILT (src/world/effects/flare.ts, FLARE): with Flashing on every weapon\'s and mutation\'s ADDED light is laid at {trial["share"]} of its strength, and the paint under it is raised by '
        f'{trial["raise"]} of what the light gave up (held at 1). Under reduced and off no light is laid, as before, and the paint stays at its strength. The white of a hit body, the rings, the death flash and the sight glint are not touched.',
        f'THE FIGURES, MEASURED: the share of the guide\'s bar (a quarter of a field of {fw} by {fh} CSS px, {safe} px) taken by the blocks that flash more than {G.OVER} times in one second, in the worst second of the stretch, '
        f'at blocks of four widths. THE BUILD\'S OWN BAR (the lead\'s working pick, fx115 (b)): at most {bar} at {block * 6} CSS px with Flashing on; {block}, {block * 2} and {block * 3} are watched, no bar.',
        f'STATED, not read from the runs: the runs BEFORE were made of the head {a.before[:8]}, the runs of THE CURE of the head {a.head[:8]} with its tree clean; both over main {a.main[:8]}.',
    ]
    lines = [l for h in head for l in wrap(h)]
    verdict = [
        f'READ FROM THE TABLE: at {block * 6} CSS px with Flashing on the cure takes the stretch from {at60["cure-before"]} to {at60["head-on"]}. '
        + (f'THAT IS STILL OVER {bar}: the cure of the weapons\' light alone does NOT reach the bar; what is left is carried by the white of a hit body (the sheet of the offer; not mine, held by the lead for Brandon\'s answer). '
           if at60['head-on'] > bar else f'That is at or under {bar}. ')
        + f'Under reduced the head reads {at60["head-reduced"]} (before: {at60["reduced"]}), under off {at60["head-off"]} (before: {at60["off"]}).',
        f'THE HEAD BESIDE THE OFFER OF THE SHEET (the dev trial), block for block, Flashing on: {say_same("head-on")}. '
        f'THE HEAD BESIDE THE GAME BEFORE, block for block: reduced: {say_same("head-reduced")}; off: {say_same("head-off")}.',
    ]
    vlines = [l for h in verdict for l in wrap(h)]
    faults = [l for raw in Path(a.faults).read_text().strip().split('\n') for l in wrap(raw)]
    tail = [l for h in ('SAID PLAINLY: every cut-out is at the size of its file (one px of the sheet is one px of the game\'s picture on the computer); the two of a column are one step of the ride drawn twice, before the cure (above) '
                        'and by the cure\'s head (below); the cut-outs of a moment lie about the place where the two differ most over that moment; every step of a moment is shown, none left out (a moment longer than a line goes on in the next). '
                        '"Mean" is the mean of the bytes weighted as the guide weights the channels (0 to 255); '
                        f'"white" counts the px with every byte at {S.WHITE_FROM} or over. No two cut-outs set one over the other are equal pixel for pixel (proved by the script before it wrote).', G.LINE, H.GUARD) for l in wrap(h)]
    cap_lines = 4
    row_h = 24 + 2 * BOX[1] + gap + 4 + 20 * cap_lines + 14
    height = pad + 30 + 20 * len(lines) + 10 + 22 * (len(RUNS) + 1) + 10 + 20 * len(vlines) + 14 + row_h * len(rows) + 20 * len(faults) + 12 + 20 * len(tail) + pad
    im = Image.new('RGB', (width, height), H.BG)
    d = ImageDraw.Draw(im)
    yy = pad
    d.text((pad, yy), name, font=ft, fill=H.INK)
    yy += 30
    for l in lines:
        d.text((pad, yy), l, font=f, fill=H.DIM)
        yy += 20
    yy += 10
    col0, colw = pad + 640, 190
    d.text((pad, yy), 'the run', font=fbold, fill=H.INK)
    for i, k in enumerate(CELLS):
        d.text((col0 + i * colw, yy), f'{block * k} CSS px' + (' (the bar)' if k == 6 else ' (watched)'), font=fbold, fill=H.INK)
    d.text((col0 + len(CELLS) * colw, yy), 'general flashes in one second, the most (the guide: no more than 3)', font=fbold, fill=H.INK)
    yy += 22
    for word, say in RUNS:
        strong = word in ('cure-before', 'head-on')
        d.text((pad, yy), say, font=fbold if strong else f, fill=H.INK if strong else H.DIM)
        for i, k in enumerate(CELLS):
            v = table[word][f'{block * k} css px']['share']
            over = k == 6 and v > bar
            d.text((col0 + i * colw, yy), f'{v}' + (f'  OVER {bar}' if over else ''), font=fbold if over else f, fill=H.INK if over else H.DIM)
        d.text((col0 + len(CELLS) * colw, yy), str(table[word]['generalFlashesInASecond_byTheMoment']), font=f, fill=H.DIM)
        yy += 22
    yy += 10
    for l in vlines:
        d.text((pad, yy), l, font=f, fill=H.INK)
        yy += 20
    yy += 14
    for row in rows:
        d.text((pad, yy), f'EVERY STEP IN A ROW, steps {row[0][2]["step"]} to {row[-1][2]["step"]}: above BEFORE THE CURE, below THE CURE AS BUILT (the same steps, the same place, true size)', font=fbold, fill=H.INK)
        yy += 24
        for k in (0, 1):
            for j, c in enumerate(row):
                im.paste(c[k], (pad + j * (BOX[0] + gap), yy))
            tag = 'BEFORE' if k == 0 else 'THE CURE'
            d.rectangle((pad, yy, pad + 14 + d.textlength(tag, font=fbold), yy + 24), fill=H.BG)   # a plate under the word: it is read on any ground
            d.text((pad + 6, yy + 4), tag, font=fbold, fill=H.INK)
            yy += BOX[1] + (gap if k == 0 else 4)
        for j, (_, _, m) in enumerate(row):
            cap = [f'step {m["step"]}', f'{m["pxThatDiffer"]} px differ', f'mean {m["meanBrightness"][0]} > {m["meanBrightness"][1]}', f'white {m["pxBlownToWhite"][0]} > {m["pxBlownToWhite"][1]}']
            for n, l in enumerate(cap):
                d.text((pad + j * (BOX[0] + gap), yy + 20 * n), l, font=f, fill=H.DIM)
        yy += 20 * cap_lines + 14
    for l in faults:
        d.text((pad, yy), l, font=f, fill=H.INK)
        yy += 20
    yy += 12
    for l in tail:
        d.text((pad, yy), l, font=f, fill=H.DIM)
        yy += 20
    said = {'steps': [steps[0], steps[-1]], 'safeAreaPx': safe, 'built': {'share': trial['share'], 'raise': trial['raise']}, 'head': a.head, 'before': a.before, 'main': a.main,
            'shares': table, 'besideBlockForBlock': same, 'strips': [[m for _, _, m in s] for s in strips]}
    if a.look:
        im.save(a.look)
        print(json.dumps({'look': a.look, 'size': [im.width, im.height], **said}))
        return
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for ext, kw in (('png', {'optimize': True}), ('jpg', {'quality': 92, 'subsampling': 0}), ('jpg', {'quality': 88, 'subsampling': 0}), ('jpg', {'quality': 84}), ('jpg', {'quality': 78}), ('jpg', {'quality': 72})):
        b = io.BytesIO()
        im.save(b, 'PNG' if ext == 'png' else 'JPEG', **kw)
        if len(b.getvalue()) <= H.CAP_B:
            path = out / f'{name} - {im.width}x{im.height}.{ext}'
            if path.exists():
                H.die(f'{path.name} stands already: a sheet mailed is never written over')
            path.write_bytes(b.getvalue())
            print(json.dumps({'sheet': path.name, 'bytes': len(b.getvalue()), **said}))
            return
    H.die('over the cap in every form tried')


if __name__ == '__main__':
    main()
