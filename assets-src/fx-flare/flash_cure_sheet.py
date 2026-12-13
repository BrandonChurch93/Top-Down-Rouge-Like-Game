#!/usr/bin/env python3
"""THE CURE OF THE FLASHES OF LEVEL 5 ON THE COMPUTER, A SHEET BEFORE A BUILD (the lead's fx115 of Dec 11, 2026, 7:27 AM MT: "A SHEET FIRST:
before and after on the same stretch at true size, the figures at 60 and at 10, 20 and 30 with Flashing on, reduced and off, and your own list
of faults"; fx119 of 10:42 AM MT: "the weapons added light under Flashing on at about a third with the paint raised, THE SHEET FIRST and nothing
built into the game before I have seen it").

NOTHING HERE IS BUILT INTO THE GAME. The offer is laid by a trial word of the dev page (src/world/effects/dev/dev.ts, dimShapes; still.mjs --dim):
the game's own painters of the weapons' and mutations' shapes are handed a sink that lays every ADDED picture at a share of its strength and the
paint under it raised by what the light gave up. The share and the raise are READ from the facts of the run (`trialDimmed`); none is typed here.

  the runs, one stretch of one stored ride, the computer (each about four minutes; one job at a time):
    node src/world/effects/dev/still.mjs --windows wide --packed public/assets --out <folder> --replay <ride> --guide <step>:<n> --guideblock <css px>
        --guideas cure-before --guidepics <a>:<b>,<c>:<d>                                         (as built, Flashing on)
        --guideas cure-after --dim all --dimshare <share> --dimraise <raise> --guidepics ...      (the offer, Flashing on)
        --guideas cure-after-reduced --dim all ... --flashing reduced ; --guideas cure-after-off --dim all ... --flashing off
    and the runs `reduced` and `off` as built (the same command with --flashing alone)
    for the reading (dev words, nothing of the game): `on-unlit-all` (--unlit all), `noflash-unlit` (--unlit all --calm enemy:noflash),
        `noflash-built` (--calm enemy:noflash alone), `cure-after-noflash` (the offer with --calm enemy:noflash), `cure-lower` and `cure-lower-noflash`
        (the offer's looks and raise at a lower share), `trial-lowplain-noflash` (that lower share with --dimraise 0)
  python3 assets-src/fx-flare/flash_cure_sheet.py --folder <folder> --where "Land 1 level 5" --strip 109:116 --pairs 120,143 \
      --faults assets-src/fx-flare/faults/flash-cure.txt --main <sha of main> --head <sha>            (--look <file>: the sheet alone, no proof file)

PROVES BEFORE IT WRITES: every run is of the same steps of the same ride; every figure is counted here by the tool's own functions
(flash_guide.py: count, lum, coarser), none typed; every pair of stills set side by side is of the same step and is NOT equal pixel for pixel,
and how many px differ and how bright each cut-out is are MEASURED on the stills themselves; the offer under `reduced` and under `off` is set
beside the build block for block (equal or not is said as measured).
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
import flash_guide as G  # noqa: E402
import hit_leaf as H     # noqa: E402

CELLS = (1, 2, 3, 6)     # the tool's block and its whole multiples, as cells_leaf.py counts them
RUNS = (('cure-before', 'AS BUILT, Flashing on'), ('reduced', 'AS BUILT, Flashing reduced'), ('off', 'AS BUILT, Flashing off'),
        ('cure-after', 'THE OFFER, Flashing on'), ('cure-after-reduced', 'THE OFFER, Flashing reduced'), ('cure-after-off', 'THE OFFER, Flashing off'))
# the rows for the reading: dev words, nothing of the game. First with the white of a hit body laid as the game lays it, then without it.
READING = (('cure-lower', 'READING: the light at {lower}, the paint raised'),
           ('on-unlit-all', 'READING: no added light laid at all'),
           ('noflash-built', 'READING, NO WHITE OF A HIT BODY: as built'),
           ('cure-after-noflash', 'READING, NO WHITE OF A HIT BODY: the offer'),
           ('cure-lower-noflash', 'READING, NO WHITE OF A HIT BODY: the light at {lower}, the paint raised'),
           ('trial-lowplain-noflash', 'READING, NO WHITE OF A HIT BODY: the light at {lower}, the paint NOT raised'),
           ('noflash-unlit', 'READING, NO WHITE OF A HIT BODY: no added light laid at all'))
TWIN = {'cure-after-reduced': 'reduced', 'cure-after-off': 'off'}
STRIP_BOX = (380, 380)   # a cut-out of the strip, px of the file (the sheet's own, no size of the game)
PAIR_BOX = (760, 560)    # a cut-out of a pair
WHITE_FROM = 250         # a px counted as blown to white: every byte at this or over (the sheet's own word for "white")


def luma(a):
    """The bytes of a cut-out weighted as the guide weights the channels (no curve taken off: a figure of the picture, not of the guide)."""
    return a[..., 0] * G.LUM[0] + a[..., 1] * G.LUM[1] + a[..., 2] * G.LUM[2]


def picture(folder, facts, i):
    for c in facts.get('control') or []:
        if c['i'] == i:
            return Image.open(ROOT / c['file']).convert('RGB')
    H.die(f'no stored picture of the place {i} in the run')


def box_about(cx, cy, size, w, h):
    x = min(max(0, int(round(cx - size[0] / 2))), w - size[0])
    y = min(max(0, int(round(cy - size[1] / 2))), h - size[1])
    return (x, y, x + size[0], y + size[1])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--folder', required=True)
    ap.add_argument('--window', default='wide')
    ap.add_argument('--where', required=True)
    ap.add_argument('--strip', required=True)
    ap.add_argument('--pairs', required=True)
    ap.add_argument('--faults', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--head', required=True)
    ap.add_argument('--look')
    ap.add_argument('--out', default=str(HERE / 'proof'))
    a = ap.parse_args()
    folder = ROOT / a.folder
    facts, blocks, got = {}, {}, {}
    w = None
    for word, _ in RUNS + READING:
        f, S, w = G.load(folder, word, a.window)
        if w['scale'] != 1:
            H.die('this sheet is of a window whose CSS px is its own px (the computer)')
        facts[word], blocks[word] = f, S
        first = facts[RUNS[0][0]]
        if f['steps'] != first['steps'] or f.get('replay') != first.get('replay'):
            H.die(f'{word}: not the same steps of the same ride')
        block = f['blockPx']
        fw, fh = G.FIELD_CSS
        safe = round(fw * fh * G.QUARTER)
        for k in CELLS:
            if f['rows'] % k or f['cols'] % k:
                H.die(f'{k} blocks do not divide the window')
            got[word, k] = G.count(G.lum(G.coarser(S, k)) if k > 1 else G.lum(S), G.hz(), block * k, fw, fh, safe, 1)
    before, after = facts['cure-before'], facts['cure-after']
    trial = after.get('trialDimmed') or H.die('the run cure-after says no trial')
    if before.get('trialDimmed') or facts['reduced'].get('trialDimmed') or facts['off'].get('trialDimmed'):
        H.die('a run of the build says a trial')
    for word in TWIN:
        if facts[word].get('trialDimmed') != trial:
            H.die(f'{word}: not the same trial as cure-after')
    for word, flashing in (('cure-before', 'on'), ('cure-after', 'on'), ('reduced', 'reduced'), ('cure-after-reduced', 'reduced'), ('off', 'off'), ('cure-after-off', 'off')):
        if facts[word].get('flashing') != flashing:
            H.die(f'{word}: its Flashing is {facts[word].get("flashing")}, not {flashing}')
    if not facts['on-unlit-all'].get('unlit') or facts['on-unlit-all'].get('calm') or facts['on-unlit-all'].get('flashing') != 'on':
        H.die('on-unlit-all is not the run of Flashing on with the added light not laid and nothing else')
    if not facts['noflash-unlit'].get('unlit') or not any('noflash' in c for c in facts['noflash-unlit'].get('calm') or []) or facts['noflash-unlit'].get('flashing') != 'on':
        H.die('noflash-unlit is not the run of Flashing on with the added light and the bodies\' hit flash not laid')
    noflash = lambda word: any('noflash' in c for c in facts[word].get('calm') or [])   # noqa: E731
    if facts['cure-after-noflash'].get('trialDimmed') != trial or not noflash('cure-after-noflash') or facts['cure-after-noflash'].get('flashing') != 'on':
        H.die('cure-after-noflash is not the offer with the bodies\' hit flash not laid')
    lower = facts['cure-lower'].get('trialDimmed') or H.die('the run cure-lower says no trial')
    if lower['looks'] != trial['looks'] or lower['raise'] != trial['raise'] or not lower['share'] < trial['share'] or facts['cure-lower'].get('calm') or facts['cure-lower'].get('flashing') != 'on':
        H.die('cure-lower is not the offer\'s looks and raise at a lower share with nothing else')
    if facts['cure-lower-noflash'].get('trialDimmed') != lower or not noflash('cure-lower-noflash') or facts['cure-lower-noflash'].get('flashing') != 'on':
        H.die('cure-lower-noflash is not cure-lower with the bodies\' hit flash not laid')
    plain = facts['trial-lowplain-noflash'].get('trialDimmed') or H.die('the run trial-lowplain-noflash says no trial')
    if plain['looks'] != lower['looks'] or plain['share'] != lower['share'] or plain['raise'] != 0 or not noflash('trial-lowplain-noflash') or facts['trial-lowplain-noflash'].get('flashing') != 'on':
        H.die('trial-lowplain-noflash is not cure-lower-noflash with the paint not raised')
    nb = facts['noflash-built']
    if nb.get('trialDimmed') or nb.get('unlit') or not noflash('noflash-built') or nb.get('flashing') != 'on':
        H.die('noflash-built is not the build with the bodies\' hit flash not laid and nothing else')
    if np.array_equal(blocks['trial-lowplain-noflash'], blocks['cure-lower-noflash']):
        H.die('the lower share reads the same with the paint raised and not raised: the sheet\'s word of the raise does not hold')
    if np.array_equal(blocks['cure-before'], blocks['cure-after']):
        H.die('the offer\'s blocks equal the build\'s: nothing was changed by the trial')
    same = {word: bool(np.array_equal(blocks[word], blocks[twin])) for word, twin in TWIN.items()}
    share = lambda px: round(px / safe, 3)   # noqa: E731
    bar = 0.8   # the lead's working figure for the build's own bar at 60 CSS px (fx115 (b)): "AT MOST 0.8 of the guides bar"; no figure of the guide
    steps = before['steps']

    # the stills: every pair of one step, cut out about the place where the two differ most over the strip
    s0, s1 = (int(x) for x in a.strip.split(':'))
    strip = list(range(s0, s1 + 1))
    pairs = [int(x) for x in a.pairs.split(',')]
    pics = {i: (np.asarray(picture(folder, before, i), np.int16), np.asarray(picture(folder, after, i), np.int16)) for i in strip + pairs}
    for i, (b, c) in pics.items():
        if b.shape != (w['height'], w['width'], 3) or c.shape != b.shape:
            H.die(f'the stored picture {i} is not the window\'s size')
        if np.array_equal(b, c):
            H.die(f'place {i}: the two stills are equal pixel for pixel: nothing is shown by setting them side by side')

    def centre(places):
        d = sum(np.abs(pics[i][0] - pics[i][1]).sum(2).astype(np.float64) for i in places)
        ys, xs = np.mgrid[0:d.shape[0], 0:d.shape[1]]
        return float((d * xs).sum() / d.sum()), float((d * ys).sum() / d.sum())

    def cell(i, box):
        b, c = (p[box[1]:box[3], box[0]:box[2]] for p in pics[i])
        if np.array_equal(b, c):
            H.die(f'place {i}: the two cut-outs are equal pixel for pixel')
        differ = int((b != c).any(2).sum())
        m = {'place': i, 'step': steps[i], 'box': list(box), 'pxThatDiffer': differ, 'pxOfTheCutOut': int(b.shape[0] * b.shape[1]),
             'meanBrightness': [round(float(luma(b).mean()), 1), round(float(luma(c).mean()), 1)],
             'pxBlownToWhite': [int((b >= WHITE_FROM).all(2).sum()), int((c >= WHITE_FROM).all(2).sum())],
             'pxBrighterInTheOffer': int((luma(c) > luma(b)).sum()), 'pxDarkerInTheOffer': int((luma(c) < luma(b)).sum())}
        return Image.fromarray(b.astype(np.uint8)), Image.fromarray(c.astype(np.uint8)), m

    cx, cy = centre(strip)
    sbox = box_about(cx, cy, STRIP_BOX, w['width'], w['height'])
    strip_cells = [cell(i, sbox) for i in strip]
    pair_cells = []
    for i in pairs:
        px, py = centre([i])
        pair_cells.append(cell(i, box_about(px, py, PAIR_BOX, w['width'], w['height'])))

    table = {word: {f'{block * k} css px': {'share': share(got[word, k]['pxOverInOneSecondInOneField']), 'mostFlashesOfABlock': got[word, k]['mostFlashes']} for k in CELLS}
             | {'generalFlashesInASecond_byTheMoment': got[word, 1]['largeFlashesInASecond']} for word, _ in RUNS + READING}
    at60 = {word: table[word][f'{block * 6} css px']['share'] for word, _ in RUNS + READING}
    name = (f'Dusk Knight - Working - The weapons added light at {trial["share"]} of itself with the paint raised, as built beside the offer, {a.where} steps '
            f'{steps[0]} to {steps[-1]}, the computer at true size, nothing built, {a.head[:8]} - main {a.main[:8]}')
    f, fbold, ft = H.font(15), H.font(15, True), H.font(21, True)
    pad, gap = 22, 6
    width = max(len(strip) * STRIP_BOX[0] + (len(strip) - 1) * gap, len(pairs) * (2 * PAIR_BOX[0] + gap) + (len(pairs) - 1) * 3 * gap) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    wrap = lambda text, wide=None: H.wrap(probe, text, f, wide or width - 2 * pad)   # noqa: E731
    head = [
        f'A SHEET BEFORE A BUILD: NOTHING OF IT IS IN THE GAME. The stored ride {before.get("replay")} (seed {before.get("seed")}, as the ride is stored), the computer {w["width"]}x{w["height"]}, '
        f'the {len(steps)} steps {steps[0]} to {steps[-1]}; the one method assets-src/fx-flare/flash_guide.py (the web guide\'s terms; sources: w3.org/TR/WCAG22 point 2.3.1 and its Understanding page).',
        f'THE OFFER (a trial word of the dev page, dimShapes): under Flashing on every weapon\'s and mutation\'s ADDED light is laid at {trial["share"]} of its strength, and the paint under it is raised by '
        f'{trial["raise"]} of what the light gave up (held at 1), so that a blow over dark ground stands as bright as now. Looks: {", ".join(trial["looks"])}. Under reduced and off no light is laid today and none in the offer.',
        f'THE FIGURES, MEASURED: the share of the guide\'s bar (a quarter of a field of {fw} by {fh} CSS px, {safe} px) taken by the blocks that flash more than {G.OVER} times in one second, in the worst second of the stretch, '
        f'at blocks of four widths. THE BUILD\'S OWN BAR (the lead\'s working pick, fx115 (b)): at most {bar} at {block * 6} CSS px with Flashing on; {block}, {block * 2} and {block * 3} are watched, no bar.',
    ]
    lines = [l for h in head for l in wrap(h)]
    verdict = [
        f'READ FROM THE TABLE: at {block * 6} CSS px with Flashing on the offer takes the stretch from {at60["cure-before"]} to {at60["cure-after"]}. '
        + (f'THAT IS STILL OVER {bar}: the offer alone does NOT reach the bar. ' if at60['cure-after'] > bar else f'That is at or under {bar}. ')
        + f'TWO THINGS CARRY THE COUNT AND NEITHER ALONE CLEARS IT (the rows marked READING, dev words; all at {block * 6}). '
        f'(1) THE WHITE OF A HIT BODY: with it laid, no share of the weapons\' light goes under {at60["on-unlit-all"]} (the light at {lower["share"]} with the paint raised: {at60["cure-lower"]}; no added light at all: {at60["on-unlit-all"]}). '
        f'It is not mine and is with the lead (fx119: nothing of it moves yet). '
        f'(2) THE WEAPONS\' LIGHT: with the white of a hit body NOT laid the count follows the light step for step: as built {at60["noflash-built"]}, the offer {at60["cure-after-noflash"]}, '
        f'the light at {lower["share"]} with the paint NOT raised {at60["trial-lowplain-noflash"]}, no light at all {at60["noflash-unlit"]}; and the light at {lower["share"]} with the paint RAISED reads {at60["cure-lower-noflash"]}'
        + (': RAISING THE PAINT TAKES THE GAIN BACK below the offer, the paint then swings as bright as the light did. ' if at60['cure-lower-noflash'] > at60['trial-lowplain-noflash'] else '. ')
        + (f'With both gone the stretch reads what the build reads under Flashing reduced, {at60["reduced"]}'
           + (f': that too is over {bar}, though the bar names Flashing on.' if at60['reduced'] > bar else '.') if at60['noflash-unlit'] == at60['reduced']
           else f'Under Flashing reduced the build reads {at60["reduced"]}.'),
        'THE OFFER UNDER REDUCED AND OFF, set beside the build block for block: ' + '; '.join(f'{facts[word]["flashing"]}: {"EQUAL, every block of every picture" if same[word] else "NOT equal"}' for word in TWIN) + '.',
    ]
    vlines = [l for h in verdict for l in wrap(h)]
    faults = [l for raw in Path(a.faults).read_text().strip().split('\n') for l in wrap(raw)]
    tail = [l for h in ('SAID PLAINLY: every cut-out is at the size of its file (one px of the sheet is one px of the game\'s picture on the computer); a pair is one step of the ride drawn twice, the build and the offer; '
                        'the cut-outs of the strip lie about the place where the two differ most over the strip, a pair\'s about its own. "Mean" is the mean of the bytes weighted as the guide weights the channels (0 to 255); '
                        f'"white" counts the px with every byte at {WHITE_FROM} or over. No two cut-outs set side by side are equal pixel for pixel (proved by the script before it wrote).', G.LINE, H.GUARD) for l in wrap(h)]
    scap = [[f'step {m["step"]}', f'{m["pxThatDiffer"]} px differ', f'mean {m["meanBrightness"][0]} > {m["meanBrightness"][1]}', f'white {m["pxBlownToWhite"][0]} > {m["pxBlownToWhite"][1]}'] for _, _, m in strip_cells]
    pcap = [wrap(f'step {m["step"]}: as built (left) and the offer (right); {m["pxThatDiffer"]} of {m["pxOfTheCutOut"]} px differ; mean {m["meanBrightness"][0]} > {m["meanBrightness"][1]}; white '
                 f'{m["pxBlownToWhite"][0]} > {m["pxBlownToWhite"][1]}; {m["pxBrighterInTheOffer"]} px brighter in the offer, {m["pxDarkerInTheOffer"]} darker', 2 * PAIR_BOX[0] + gap) for _, _, m in pair_cells]
    pcap_h = 20 * max(len(c) for c in pcap) + 8
    height = (pad + 30 + 20 * len(lines) + 10 + 22 * (len(RUNS) + len(READING) + 1) + 10 + 20 * len(vlines) + 14
              + 24 + 2 * (STRIP_BOX[1] + 24) + 20 * 4 + 14 + 24 + PAIR_BOX[1] + pcap_h + 10 + 20 * len(faults) + 12 + 20 * len(tail) + pad)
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
    for word, say in RUNS + READING:
        say = say.format(lower=lower['share'])
        d.text((pad, yy), say, font=fbold if word in ('cure-before', 'cure-after') else f, fill=H.INK if word in ('cure-before', 'cure-after') else H.DIM)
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
    d.text((pad, yy), f'EVERY STEP OF ONE CUT OF THE GREATSWORD IN A ROW, steps {steps[strip[0]]} to {steps[strip[-1]]}: above AS BUILT, below THE OFFER (the same steps, the same place, true size)', font=fbold, fill=H.INK)
    yy += 24
    for row in (0, 1):
        for j, c in enumerate(strip_cells):
            im.paste(c[row], (pad + j * (STRIP_BOX[0] + gap), yy))
        tag = 'AS BUILT' if row == 0 else 'THE OFFER'
        d.rectangle((pad, yy, pad + 14 + d.textlength(tag, font=fbold), yy + 24), fill=H.BG)   # a plate under the word: it is read on any ground
        d.text((pad + 6, yy + 4), tag, font=fbold, fill=H.INK)
        yy += STRIP_BOX[1] + (gap if row == 0 else 4)
    for j, cap in enumerate(scap):
        for n, l in enumerate(cap):
            d.text((pad + j * (STRIP_BOX[0] + gap), yy + 20 * n), l, font=f, fill=H.DIM)
    yy += 20 * 4 + 14
    d.text((pad, yy), 'TWO MOMENTS WITH MORE THAN ONE BLOW ON THE SCREEN: left AS BUILT, right THE OFFER (true size)', font=fbold, fill=H.INK)
    yy += 24
    for j, c in enumerate(pair_cells):
        x = pad + j * (2 * PAIR_BOX[0] + 4 * gap)
        im.paste(c[0], (x, yy))
        im.paste(c[1], (x + PAIR_BOX[0] + gap, yy))
        for n, l in enumerate(pcap[j]):
            d.text((x, yy + PAIR_BOX[1] + 4 + 20 * n), l, font=f, fill=H.DIM)
    yy += PAIR_BOX[1] + pcap_h + 10
    for l in faults:
        d.text((pad, yy), l, font=f, fill=H.INK)
        yy += 20
    yy += 12
    for l in tail:
        d.text((pad, yy), l, font=f, fill=H.DIM)
        yy += 20
    said = {'steps': [steps[0], steps[-1]], 'safeAreaPx': safe, 'trial': trial, 'shares': table, 'theOfferEqualsTheBuildBlockForBlock': same,
            'lower': lower, 'strip': [m for _, _, m in strip_cells], 'pairs': [m for _, _, m in pair_cells]}
    if a.look:
        im.save(a.look)
        print(json.dumps({'look': a.look, 'size': [im.width, im.height], **said}))
        return
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for ext, kw in (('png', {'optimize': True}), ('jpg', {'quality': 92, 'subsampling': 0}), ('jpg', {'quality': 88, 'subsampling': 0}), ('jpg', {'quality': 84}), ('jpg', {'quality': 78})):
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
