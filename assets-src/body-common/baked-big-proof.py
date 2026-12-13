#!/usr/bin/env python3
"""A BIG BODY'S EDGE TWO-LAYERED AND BAKED, SIDE BY SIDE: one sheet and its record, from the game's own painter's stills.

The lead's row of Dec 11, 2026, 5:28 AM MT: "the edge of the IRONCLAD CAPTAIN alone is baked as the sixteen ruled parts
are ... OWED WITH IT: one sheet of the Captain before and after, at a hit with Flashing on, reduced and off, and held in
the ice, computer and upright phone at true size and enlarged, so the cost to his look is seen before the pack is cut".
No picture is generated.

  node src/world/bodies/dev/baked-big-still.mjs --seed <seed> --floors <folder> --way two --part <part>     (on the tree two-layered)
  node src/world/bodies/dev/baked-big-still.mjs --seed <seed> --floors <folder> --way baked --part <part>   (on the tree baked)
  python3 assets-src/body-common/baked-big-proof.py --two <folder> --baked <folder> --main <short sha> [--out <folder>]

The two folders each hold BAKED-BIG.json and its stills. THE SCRIPT PROVES THE TWO WAYS DIFFER before it lays a sheet:
the two records name the two ways, one part, one seed and the same floors; the pack of the one holds the part's `edge-`
frames and says no word, the pack of the other holds none and says `baked`; and it stops where no pair of stills
differs. A PAIR is one state of the body in one window, the two ways cut by ONE box about the body's own place (the
page's `place`): the box of the state's paint on flat black, both ways' together. THE DIFFERENCES ARE COUNTED ON FLAT
BLACK, with no contact shadow, at 100 percent in that box: the paint alone (a floor is laid about a still's middle, and
where the two ways' stills are not of one size it lies a part of a pixel apart under them, which is no difference of the
body). The sheet shows the same pair on land 1's painted floor, cut by the same box. A row whose stills are, in each
way, the very files of another row (sha256) is said in one line and not laid twice. Where the two cuts of a pair are
one and the same picture the sheet SAYS so under the pair. One sheet a window (a sheet is held under 3 MB). The
enlargement is this script's: each pixel three times, by the nearest pixel. No number of the game is typed here.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
WINDOW_WORDS = {'wide': 'COMPUTER, 1920x1080', 'ipad': 'iPad, 2048x1536', 'phoneUpright': 'UPRIGHT PHONE, 1179x2556', 'phoneSideways': 'sideways phone, 2556x1179'}
# the sheet's own: the room round a box in px of the still at 100 percent, the enlargement, the gaps and the paper
ROOM, BIG, GAP, PAD, PAPER, INK, HEAD, FAINT = 8, 3, 10, 18, (14, 14, 16), (236, 236, 230), (240, 214, 140), (150, 150, 146)
# the sheet's own: a pixel of the two-layered cut is DARK where its level (0 to 255, the channels weighed 0.2126, 0.7152, 0.0722) is under this
DARK = 50
# the sheet's own: a difference of a pixel is told CLEAR where its greatest channel's step is over this (of 255); under it, it is the grain of a key laid a part of a pixel apart
CLEAR = 24
HOWS = ['standing', 'veteran', 'hit-on', 'hit-reduced', 'hit-off', 'held']


def stop(why):
    raise SystemExit('baked big: ' + why)


def dark_of(two, baked):
    w = np.array([0.2126, 0.7152, 0.0722])
    a, b = two.astype(float) @ w, baked.astype(float) @ w
    m = a < DARK
    return (int(m.sum()), round(float(a[m].mean()), 1), round(float(b[m].mean()), 1)) if m.any() else (0, None, None)


def paint_box(still):
    """The box of the paint of a still drawn on flat black, about the body's place: (left, top, right, bottom) in px from the place."""
    a = np.asarray(Image.open(os.path.join(ROOT, still['file'])).convert('RGB')).sum(-1) > 0
    ys, xs = np.nonzero(a)
    if not len(xs):
        stop(f"{still['file']} holds no paint")
    px, py = round(still['place']['x']), round(still['place']['y'])
    return (int(xs.min()) - px, int(ys.min()) - py, int(xs.max()) + 1 - px, int(ys.max()) + 1 - py)


def union(a, b):
    return (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))


def cut(still, box):
    """The still cut by a box about its body's place; None where the still does not hold the whole box."""
    im = Image.open(os.path.join(ROOT, still['file'])).convert('RGB')
    px, py = round(still['place']['x']), round(still['place']['y'])
    x0, y0, x1, y1 = px + box[0], py + box[1], px + box[2], py + box[3]
    if x0 < 0 or y0 < 0 or x1 > im.width or y1 > im.height:
        return None
    return im.crop((x0, y0, x1, y1))


def main(args):
    opt = {args[i][2:]: args[i + 1] for i in range(0, len(args), 2)}
    for need in ('two', 'baked', 'main'):
        if need not in opt:
            stop(f'--{need} is asked')
    out = opt.get('out', os.path.join('assets-src', 'body-common', 'proof'))
    rec = {w: json.load(open(os.path.join(ROOT, opt[w], 'BAKED-BIG.json'))) for w in ('two', 'baked')}
    two, baked = rec['two'], rec['baked']
    # THE PROOF THAT THE TWO FOLDERS ARE THE TWO WAYS
    if two['way'] != 'two' or baked['way'] != 'baked':
        stop(f"the folders say the ways {two['way']} and {baked['way']}")
    for k in ('part', 'look', 'form', 'seed', 'windows', 'floorsOf'):
        if two[k] != baked[k]:
            stop(f'the two runs differ in {k}: {two[k]} and {baked[k]}')
    if two['pack']['word'] is not None or two['pack']['edgeFrames'] == 0:
        stop(f"the two-layered pack says {two['pack']}")
    if baked['pack']['word'] != 'baked' or baked['pack']['edgeFrames'] != 0:
        stop(f"the baked pack says {baked['pack']}")
    part = two['part']
    by = {w: {(s['window'], s['ground'], s['how']): s for s in rec[w]['stills']} for w in ('two', 'baked')}
    if set(by['two']) != set(by['baked']):
        stop('the two runs hold different stills')
    floors = sorted({g for (_, g, _) in by['two'] if g != 'black'}, reverse=True)
    pairs, cells = [], {}
    for win in two['windows']:
        for how in HOWS:
            a, b = by['two'][(win, 'black', how)], by['baked'][(win, 'black', how)]
            box = union(paint_box(a), paint_box(b))
            room = ROOM
            box = (box[0] - room, box[1] - room, box[2] + room, box[3] + room)

            def both(ground, box):
                return cut(by['two'][(win, ground, how)], box), cut(by['baked'][(win, ground, how)], box)
            while room > 0 and any(c is None for g in ['black'] + floors for c in both(g, box)):
                box = (box[0] + 1, box[1] + 1, box[2] - 1, box[3] - 1)
                room -= 1
            if any(c is None for g in ['black'] + floors for c in both(g, box)):
                stop(f'{win}, {how}: a still does not hold the box of the pair')
            ca, cb = both('black', box)
            na, nb = np.asarray(ca).astype(int), np.asarray(cb).astype(int)
            d = np.abs(na - nb).max(-1)
            pa, pb = na.sum(-1) > 0, nb.sum(-1) > 0
            n_dark, lv_two, lv_baked = dark_of(na[pa | pb], nb[pa | pb])
            sides = {}
            for w in ('two', 'baked'):
                sides[w] = {g: by[w][(win, g, how)] for g in ['black'] + floors}
            pair = {'window': win, 'how': how, 'what': a['what'], 'countedOn': 'flat black, no contact shadow', 'two': a['file'], 'baked': b['file'], 'twoSha256': a['sha256'], 'bakedSha256': b['sha256'],
                    'stillPx': {'two': [a['width'], a['height']], 'baked': [b['width'], b['height']]}, 'boxPx': [ca.width, ca.height],
                    'paintPx': {'two': int(pa.sum()), 'baked': int(pb.sum())}, 'paintOfOneWayAlonePx': int((pa ^ pb).sum()),
                    'differ': int((d > 0).sum()), 'differClear': int((d > CLEAR).sum()), 'clearOver': CLEAR, 'greatestStep': int(d.max()), 'meanStepWhereDiffer': round(float(d[d > 0].mean()), 1) if (d > 0).any() else 0,
                    'darkPx': n_dark, 'darkLevelTwo': lv_two, 'darkLevelBaked': lv_baked, 'same': bool((d == 0).all()),
                    'onFloors': {g: {'two': sides['two'][g]['file'], 'baked': sides['baked'][g]['file'], 'twoSha256': sides['two'][g]['sha256'], 'bakedSha256': sides['baked'][g]['sha256']} for g in floors},
                    'laid': {w: {k: sides[w]['black'].get(k) for k in ('hitLays', 'ringLays', 'iceShapes') if sides[w]['black'].get(k) is not None} for w in ('two', 'baked')}}
            pairs.append(pair)
            for g in floors:
                fa, fb = both(g, box)
                cells[(win, g, how)] = (fa, fb, pair)
    # A ROW THAT IS AN EARLIER ROW'S OWN FILES in both ways, on black and on every floor: said, not laid twice
    def files(p):
        return (p['twoSha256'], p['bakedSha256']) + tuple((p['onFloors'][g]['twoSha256'], p['onFloors'][g]['bakedSha256']) for g in floors)
    for n, p in enumerate(pairs):
        p['theFilesOf'] = next((q['how'] for q in pairs[:n] if q['window'] == p['window'] and files(q) == files(p)), None)
    if all(p['same'] for p in pairs):
        stop('no pair of stills differs: the two folders hold one way')

    # THE SHEETS, one a window
    font, small, head = ImageFont.load_default(size=15), ImageFont.load_default(size=13), ImageFont.load_default(size=21)
    row_words = {'standing': 'STANDING', 'veteran': 'A VETERAN (the ring)', 'hit-on': 'AT A HIT, Flashing ON', 'hit-reduced': 'AT A HIT, Flashing REDUCED', 'hit-off': 'AT A HIT, Flashing OFF', 'held': 'HELD IN THE ICE'}
    t, b = two['pack'], baked['pack']
    saved = (t['groupBytes'] - b['groupBytes']) if t['groupBytes'] is not None and b['groupBytes'] is not None else None
    name_words = part.replace('body-la1-', '').replace('-', ' ').title()
    differ = [p for p in pairs if not p['same']]
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    sheets = []
    for win in two['windows']:
        mine = [p for p in pairs if p['window'] == win]
        laid = [p['how'] for p in mine if p['theFilesOf'] is None]
        colw = {}
        for f in floors:
            w1 = max(cells[(win, f, h)][0].width for h in laid)
            colw[f] = (w1, w1 * BIG)
        rows_h = [max(cells[(win, f, h)][0].height for f in floors) * BIG for h in laid]
        fw = {f: 2 * colw[f][0] + 2 * colw[f][1] + 3 * GAP for f in floors}
        bw = sum(fw.values()) + (len(floors) - 1) * GAP * 3
        bh = 30 + 40 + sum(rh + 22 + 38 + GAP for rh in rows_h) + 24 * (len(mine) - len(laid))
        im = Image.new('RGB', (bw, bh), PAPER)
        dr = ImageDraw.Draw(im)
        px_l = by['two'][(win, floors[0], 'standing')]['pxPerL']
        dr.text((0, 0), f"{WINDOW_WORDS.get(win, win)}, {px_l:.2f} px a L, the window's own camera", font=head, fill=HEAD)
        x, xs = 0, {}
        for f in floors:
            xs[f] = x
            dr.text((x, 32), f"land 1's painted floor as the game draws it, its {f} place", font=font, fill=INK)
            cx = x
            for n, (label, wide) in enumerate((('BEFORE', colw[f][0]), ('AFTER', colw[f][0]), ('BEFORE, two-layered, 300%', colw[f][1]), ('AFTER, baked, 300%', colw[f][1]))):
                dr.text((cx, 52), label, font=small, fill=FAINT)
                cx += wide + GAP
            x += fw[f] + GAP * 3
        y = 72
        for p in mine:
            h = p['how']
            if p['theFilesOf'] is not None:
                dr.text((0, y), f"{row_words[h]}: THE VERY PICTURES OF {row_words[p['theFilesOf']]}, before and after alike (the stills are the same files by sha256): nothing of a hit is laid.", font=font, fill=HEAD)
                y += 24
                continue
            rh = rows_h[laid.index(h)]
            dr.text((0, y), row_words[h], font=font, fill=HEAD)
            y += 22
            for f in floors:
                ca, cb, _ = cells[(win, f, h)]
                cx = xs[f]
                for c in (ca, cb):
                    im.paste(c, (cx, y))
                    cx += colw[f][0] + GAP
                for c in (ca, cb):
                    im.paste(c.resize((c.width * BIG, c.height * BIG), Image.NEAREST), (cx, y))
                    cx += colw[f][1] + GAP
            if p['same']:
                said, more = 'BEFORE AND AFTER ARE THE SAME PICTURE on flat black, pixel for pixel', ''
            else:
                said = f"His paint on flat black: {p['paintPx']['two']} px before, {p['paintPx']['baked']} after ({p['paintOfOneWayAlonePx']} of one way alone). {p['differ']} px differ, {p['differClear']} of them by more than {CLEAR} of 255 (greatest step {p['greatestStep']})."
                more = f"The {p['darkPx']} dark px of BEFORE (level under {DARK}): mean level {p['darkLevelTwo']} before, {p['darkLevelBaked']} after." if p['darkPx'] else ''
            dr.text((0, y + rh + 3), said, font=small, fill=INK)
            dr.text((0, y + rh + 19), more, font=small, fill=FAINT)
            y += rh + 38 + GAP
        win_word = WINDOW_WORDS.get(win, win).split(',')[0].lower()
        clear = [p for p in mine if p['theFilesOf'] is None]
        worst = max(clear, key=lambda p: p['differClear'])
        legend = [
            f"THE {name_words.upper()}'S DARK EDGE, TWO-LAYERED (BEFORE) BESIDE BAKED INTO HIS KEYS (AFTER), {win_word.upper()}. A working pick of the lead (Dec 11, 2026, 5:28 AM MT), not a finished look.",
            f"Each cell: the game's own painter's still of him alone, at the window's own size (the small pair) and the same pixels three times enlarged (300%, nearest pixel). Main {opt['main']}, seed {two['seed']}; {two['browser']}, {two['drawing']}.",
            f"BEFORE: tree {two['tree'][:8]}{' with ' + str(len(two['notOfThatTree'])) + ' file(s) of the working tree not of it (the stills script and this sheet script)' if two['notOfThatTree'] else ''}; the pack holds {t['frames']} frames of him ({t['edgeFrames']} edge, {t['rimFrames']} rim), {t['frameBytes']:,} B of frames, his sheets {t['groupBytes']:,} B.",
            f"AFTER:  tree {baked['tree'][:8]}{' with ' + str(len(baked['notOfThatTree'])) + ' file(s) of the working tree not of it (the same two)' if baked['notOfThatTree'] else ''}; the pack holds {b['frames']} frames of him ({b['edgeFrames']} edge, {b['rimFrames']} rim), {b['frameBytes']:,} B of frames, his sheets {b['groupBytes']:,} B" + (f": {saved:,} B less (this seat's own pack by pipeline/art/pack.mjs; not the ledger's peak)." if saved is not None else '.'),
            f"MEASURED under each row, on the same state drawn on flat black with no contact shadow (the paint alone; a difference under {CLEAR} of 255 is the grain of one picture laid where two lay). The most clear differences: {row_words[worst['how']]}, {worst['differClear']} px.",
            'The pictures are generated working pictures, NOT APPROVED. ' + STATUS,
        ]
        width = max(im.width, 1500) + 2 * PAD
        top = PAD + len(legend) * 22 + PAD
        height = top + im.height + PAD
        sheet = Image.new('RGB', (width, height), PAPER)
        dr = ImageDraw.Draw(sheet)
        for n, line in enumerate(legend):
            dr.text((PAD, PAD + n * 22), line, font=head if n == 0 else font, fill=HEAD if n == 0 else INK)
            if dr.textlength(line, font=head if n == 0 else font) > width - 2 * PAD:
                stop(f'the legend\'s line {n + 1} is wider than the sheet')
        sheet.paste(im, (PAD, top))
        name = f"Dusk Knight - {name_words}, the dark edge two-layered beside baked, standing, at a hit and held in the ice, {win_word}, 100 and 300 percent (main {opt['main']}) - {width}x{height}.jpg"
        path = os.path.join(ROOT, out, name)
        sheet.save(path, quality=92)
        size = os.path.getsize(path)
        sheets.append({'window': win, 'file': name, 'bytes': size, 'widthPx': width, 'heightPx': height, 'quality': 92})
        print(f'WROTE {os.path.join(out, name)} ({size:,} B)')
        if size > 3_000_000:
            stop(f'the sheet is {size:,} B: over 3 MB')
    record = {'what': "A big body's dark edge two-layered and baked, pair by pair (python3 assets-src/body-common/baked-big-proof.py). The figures are of the stills of src/world/bodies/dev/baked-big-still.mjs at 100 percent, counted on flat black.",
              'main': opt['main'], 'part': part, 'look': two['look'], 'form': two['form'], 'seed': two['seed'], 'windows': two['windows'], 'floors': floors, 'floorsOf': two['floorsOf'],
              'two': {'tree': two['tree'], 'notOfThatTree': two['notOfThatTree'], 'pack': t, 'browser': two['browser'], 'drawing': two['drawing']},
              'baked': {'tree': baked['tree'], 'notOfThatTree': baked['notOfThatTree'], 'pack': b, 'browser': baked['browser'], 'drawing': baked['drawing']},
              'sheetsBytesLess': saved, 'pairsThatDiffer': len(differ), 'pairsOf': len(pairs), 'pairs': pairs, 'sheets': sheets}
    json.dump(record, open(os.path.join(ROOT, out, 'baked-big.json'), 'w'), indent=1)
    open(os.path.join(ROOT, out, 'baked-big.json'), 'a').write('\n')
    print(f"{len(differ)} of {len(pairs)} pairs differ; his sheets {saved} B less")
    for p in pairs:
        print(f"  {p['window']:13s} {p['how']:12s} box {p['boxPx'][0]}x{p['boxPx'][1]} paint {p['paintPx']['two']}->{p['paintPx']['baked']} differ {p['differ']:6d} clear {p['differClear']:5d} step {p['greatestStep']:3d} dark {p['darkPx']} {p['darkLevelTwo']}->{p['darkLevelBaked']} files of {p['theFilesOf']}")


if __name__ == '__main__':
    main(sys.argv[1:])
