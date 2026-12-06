#!/usr/bin/env python3
"""A TRIAL: A FLASH AND A VEIL THAT KEEP A BAKED EDGE DARK, set beside the two ways that stand.

The lead's line of Dec 6, 2026, 1:27 AM MT: "ONE TRIAL OF A FLASH THAT KEEPS THE EDGE DARK ...: the flash laid as the
baked frame ADDED onto itself (blend add, once or twice) ... Show it on the Boar Raider's elite beside the two you have
(two-layered, baked with the white shape), at 100 and 600 percent, palest and darkest floor, flashing on and reduced";
his ruling (a) of 6:58 AM MT: the frozen veil is cured in the same trial. No picture is generated.

  python3 assets-src/body-common/edge-dark-proof.py --two <folder> --baked <folder> --add1 <folder> --add2 <folder> --main <short sha> [--out <folder>]

The four folders are of src/world/bodies/dev/baked-still.mjs (BAKED.json in each): the same seed, windows, bodies and
moments; `--two` of a tree two-layered, the three others of ONE tree baked, the last two under the page's lever
(--dark 1,1 and --dark 2,1: the key added once and twice for a hit, once in the wash's colour for the ice's veil).
A cell is one moment of one body in one window on one floor, every way cut by ONE box (the body's own, read from the
stills on flat black, all ways' together). The script STOPS where two ways set side by side are one picture.
THE EDGE'S LEVEL is baked-proof.py's: the pixels of the two-layered cut that are dark (the edge and the darkest lines),
their mean level there and in the same pixels of each other way. THE BODY'S LEVEL is read on flat black: the mean level
of the pixels the two-layered still paints, in each way, beside the same body with flashing off.
Writes the sheets (JPEG of quality 92, at most 3 MB each) and proof/edge-dark.json. No number of the game is typed here.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


BP, DIFFER = module('baked_proof', 'baked-proof.py'), module('differ', 'differ.py')
WAYS = ('two', 'baked', 'add1', 'add2')
WAY_WORDS = {
    'two': 'TWO-LAYERED (as main: the key, its edge frame over it, the white shape between)',
    'baked': 'BAKED, THE WHITE SHAPE (step 2 as it stands: the shape covers the edge)',
    'add1': 'BAKED, THE KEY ADDED ONCE (the trial)',
    'add2': 'BAKED, THE KEY ADDED TWICE (the trial)',
}
VEIL_WORDS = {
    'two': 'TWO-LAYERED (as main)',
    'baked': 'BAKED, THE WASH AS BUILT (the body\'s shape in the wash\'s colour, edge and all)',
    'add1': 'BAKED, THE KEY ADDED ONCE IN THE WASH\'S COLOUR (the trial)',
}
ON, REDUCED, OFF, FROZEN, FADE = 'at a hit, flashing on', 'at a hit, flashing reduced', 'at a hit, flashing off', 'frozen', 'the fade of its death, step 2 of 3'
# the sheet's own: the enlargement (nearest pixel, this script's), the room round a box, a file's most bytes, the paper
BIG, ROOM, MOST, PAPER, INK, GAP = 6, 6, 3_000_000, (24, 24, 28), (236, 236, 236), 14
LEVEL = np.array([0.2126, 0.7152, 0.0722])


def main(args):
    opt = {args[i][2:]: args[i + 1] for i in range(0, len(args), 2)}
    for k in WAYS + ('main',):
        if k not in opt:
            raise SystemExit(__doc__)
    out = opt.get('out', os.path.join(HERE, 'proof'))
    said = {w: json.load(open(os.path.join(opt[w], 'BAKED.json'))) for w in WAYS}
    want = {'two': ('two', None), 'baked': ('baked', None), 'add1': ('baked', [1, 1]), 'add2': ('baked', [2, 1])}
    for w in WAYS:
        if (said[w]['way'], said[w].get('dark')) != want[w]:
            raise SystemExit(f'{opt[w]} holds the stills of the way {said[w]["way"]}, the lever {said[w].get("dark")}: asked {want[w]}')
        if (said[w]['seed'], said[w]['windows'], said[w]['parts']) != (said['two']['seed'], said['two']['windows'], said['two']['parts']):
            raise SystemExit('the four runs are not of one seed, one list of windows and one list of bodies')
    if len({said[w]['tree'] for w in WAYS[1:]}) != 1:
        raise SystemExit('the three baked runs are not of one tree')

    def still(way, part, window, ground, moment):
        s = next(x for x in said[way]['stills'] if x['part'] == part and x['window'] == window and x['ground'] == ground and x['zoom'] == 1 and x['what'] == moment)
        return s, Image.open(os.path.join(opt[way], os.path.basename(s['file']))).convert('RGB')

    floors = sorted({s['ground'] for s in said['two']['stills'] if s['ground'] != 'black'}, key=lambda f: (f != 'palest', f))
    cells = {}
    for window in said['two']['windows']:
        for part in said['two']['parts']:
            elite = next(x['elite'] for x in said['two']['stills'] if x['part'] == part)
            for moment in (ON, REDUCED, OFF, FROZEN, FADE):
                black = {w: still(w, part, window, 'black', moment)[1] for w in WAYS}
                if len({b.size for b in black.values()}) != 1:
                    raise SystemExit(f'{part}, {window}, {moment}: the ways\' stills are of {sorted({b.size for b in black.values()})}')
                bs = [BP.boxes(b, 1)[0] for b in black.values()]
                if any(b is None for b in bs):
                    raise SystemExit(f'{part}, {window}, {moment}: a still on flat black holds no body')
                W, H = black['two'].size
                box = (max(0, min(b[0] for b in bs) - ROOM), max(0, min(b[1] for b in bs) - ROOM), min(W, max(b[2] for b in bs) + ROOM), min(H, max(b[3] for b in bs) + ROOM))
                painted = np.asarray(black['two']).sum(-1) > 0
                body = {w: round(float((np.asarray(black[w]).astype(float) @ LEVEL)[painted].mean()), 1) for w in WAYS}
                for floor in floors:
                    cut = {w: still(w, part, window, floor, moment)[1].crop(box) for w in WAYS}
                    one = {w: np.asarray(cut[w]).astype(int) for w in WAYS}
                    cells[(window, part, floor, moment)] = {
                        'window': window, 'part': part, 'elite': elite, 'floor': floor, 'moment': moment, 'box': list(box), 'cut': cut,
                        'edge': {w: BP.dark_of(one['two'], one[w]) for w in WAYS}, 'body': body,
                        'differ': {f'{a} and {b}': DIFFER.measure(cut[a], cut[b]) for a, b in (('two', 'baked'), ('baked', 'add1'), ('add1', 'add2'), ('two', 'add1'))},
                    }
    # THE PROOF THAT THE STILLS DIFFER: where the lever speaks (a hit, the veil) each way set beside another is another picture
    for (window, part, floor, moment), c in cells.items():
        what = f'{part}, {window}, {floor}, {moment}'
        if moment in (ON, REDUCED):
            for a, b in (('two', 'baked'), ('baked', 'add1'), ('add1', 'add2')):
                DIFFER.must_differ(c['cut'][a], c['cut'][b], f'{what}: {a} beside {b}')
        elif moment == FROZEN:
            for a, b in (('two', 'baked'), ('baked', 'add1')):
                DIFFER.must_differ(c['cut'][a], c['cut'][b], f'{what}: {a} beside {b}')
        else:
            # the lever speaks of a hit's shape and of the wash alone: nothing else moves under it
            for w in ('add1', 'add2'):
                if DIFFER.measure(c['cut']['baked'], c['cut'][w])[0] != 0:
                    raise SystemExit(f'STOPPED: {what}: the lever moved a picture that holds neither a hit\'s shape nor the wash ({w})')
    print('PROVED: at a hit and frozen every way set beside another is another picture; flashing off and the fade are the same picture under the lever, pixel for pixel')

    font, small, head = ImageFont.load_default(size=15), ImageFont.load_default(size=13), ImageFont.load_default(size=20)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrap(text, f, width):
        lines, line = [], ''
        for word in text.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= width or not line:
                line = t
            else:
                lines.append(line); line = word
        return lines + ([line] if line else [])

    def named(part, elite):
        body = ' '.join(w.capitalize() for w in part.split('-')[2:] if w != 'elite')
        return f"The {body}'s elite, with its rim" if elite else f'The {body}'

    trees = f"Two-layered: the tree {BP.tree_line(said['two']['tree'])}. Baked and the trial: the tree {BP.tree_line(said['baked']['tree'])}. Main {opt['main']}. Seed {said['two']['seed']}. {said['baked']['browser']}, {said['baked']['drawing']}."

    def sheet(title, legend, rows, columns, words, file):
        """rows: [(row's words, [cell of each column])]; a cell: (cut, caption). Each column is the cut at 100 percent and at BIG times."""
        cw = max(c[0].width for _, cs in rows for c in cs)
        colw = cw + GAP + cw * BIG
        width = GAP + len(columns) * (colw + GAP)
        text_w = width - 2 * GAP
        lines = [(title, head)] + [(l, font) for t in legend for l in wrap(t, font, text_w)] + [(l, small) for l in wrap(trees, small, text_w)] + [(l, small) for l in wrap(BP.STATUS, small, text_w)]
        top = GAP + sum(f.size + 6 for _, f in lines) + GAP
        heads = [wrap(words[w], font, colw) for w in columns]
        head_h = max(len(h) for h in heads) * (font.size + 5) + 6
        row_hs = [(font.size + 8) + max(c[0].height for c in cs) * BIG + 2 * (small.size + 4) + GAP for _, cs in rows]
        img = Image.new('RGB', (width, top + head_h + sum(row_hs) + GAP), PAPER)
        d = ImageDraw.Draw(img)
        y = GAP
        for l, f in lines:
            d.text((GAP, y), l, font=f, fill=INK); y += f.size + 6
        y = top
        for n, h in enumerate(heads):
            for k, l in enumerate(h):
                d.text((GAP + n * (colw + GAP), y + k * (font.size + 5)), l, font=font, fill=(255, 214, 120))
        y += head_h
        for (rw, cs), rh in zip(rows, row_hs):
            d.text((GAP, y), rw, font=font, fill=INK)
            y0 = y + font.size + 8
            for n, (cut, cap) in enumerate(cs):
                x = GAP + n * (colw + GAP)
                img.paste(cut, (x, y0))
                img.paste(cut.resize((cut.width * BIG, cut.height * BIG), Image.NEAREST), (x + cw + GAP, y0))
                for k, l in enumerate(wrap(cap, small, colw)[:2]):
                    d.text((x, y0 + cut.height * BIG + 4 + k * (small.size + 4)), l, font=small, fill=(190, 190, 190))
            y += rh
        path = os.path.join(out, f'{file} - {img.width}x{img.height}.jpg')
        img.save(path, 'JPEG', quality=92)
        size = os.path.getsize(path)
        if size > MOST:
            os.remove(path)
            raise SystemExit(f'STOPPED: {os.path.basename(path)} is {size} bytes, over {MOST}')
        print(f'WROTE {os.path.relpath(path, ROOT)}: {size} bytes')
        return os.path.basename(path)

    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out):
        if f.startswith('Dusk Knight - A trial, a baked edge kept dark'):
            os.remove(os.path.join(out, f))
    files = []
    hit_part = next(p for p in said['two']['parts'] if p.endswith('-elite'))
    for window in said['two']['windows']:
        ww = BP.WINDOW_WORDS[window]
        for floor in floors:
            rows = []
            for moment in (ON, REDUCED):
                c = cells[(window, hit_part, floor, moment)]
                off = cells[(window, hit_part, floor, OFF)]
                cs = [(off['cut']['baked'], f"the body {off['body']['baked']} of 255 on flat black")]
                for w in WAYS:
                    n, two, lvl = c['edge'][w]
                    cs.append((c['cut'][w], f"the edge {lvl} of 255 (two-layered {two}, {n} px); the body {c['body'][w]} on flat black"))
                rows.append((f'{moment.upper()}', cs))
            files.append(sheet(
                f"A TRIAL, A HIT ON A BAKED BODY WITH ITS EDGE KEPT DARK: {named(hit_part, True)}, {ww}, land 1's {floor} floor, each at 100 and at {BIG * 100} percent",
                ['The first column is the same body with flashing off (no hit shown), baked: what a hit is told from. Then the hit four ways. Under each: THE EDGE, the mean level of the pixels that are dark in the two-layered picture (its edge and darkest lines), read in this picture; THE BODY, the mean level of the body\'s pixels on flat black.',
                 'The trial is a lever of the bodies\' own page: for a body whose key holds its edge, the key itself is laid over itself by the blend add in the place of the white shape (under reduced at the capped opacity of reduced). Nothing of the game moves.'],
                rows, ('off',) + WAYS, {'off': 'NO HIT SHOWN (flashing off, baked)', **WAY_WORDS},
                f"Dusk Knight - A trial, a baked edge kept dark at a hit, {named(hit_part, True)}, four ways at 100 and {BIG * 100} percent, {ww.split(',')[0]}, {floor} floor of land 1, main {opt['main']}"))
        rows = []
        for part in said['two']['parts']:
            elite = part.endswith('-elite')
            for floor in floors:
                c = cells[(window, part, floor, FROZEN)]
                cs = []
                for w in ('two', 'baked', 'add1'):
                    n, two, lvl = c['edge'][w]
                    cs.append((c['cut'][w], f"the edge {lvl} of 255 (two-layered {two}, {n} px)"))
                rows.append((f"{named(part, elite).upper()}, FROZEN, the {floor} floor", cs))
        files.append(sheet(
            f"A TRIAL, THE ICE'S VEIL ON A BAKED BODY WITH ITS EDGE KEPT DARK: {ww}, land 1's floors, each at 100 and at {BIG * 100} percent",
            ['A held body three ways. Under each: THE EDGE, the mean level of the pixels that are dark in the two-layered picture, read in this picture.',
             'The trial: for a body whose key holds its edge the page lays the key itself in the wash\'s colour by the blend add, at the wash\'s own opacity, in the place of the body\'s shape in that colour. A lever of the bodies\' own page; nothing of the game moves.'],
            rows, ('two', 'baked', 'add1'), VEIL_WORDS,
            f"Dusk Knight - A trial, a baked edge kept dark under the ice's veil, three ways at 100 and {BIG * 100} percent, {ww.split(',')[0]}, land 1's floors, main {opt['main']}"))

    record = {
        'what': 'A trial of the page: a hit and the ice\'s veil on a baked body with the key added onto itself, beside the two ways that stand. Levels of 0 to 255.',
        'main': opt['main'], 'trees': {'two': said['two']['tree'], 'baked': said['baked']['tree']}, 'seed': said['two']['seed'], 'browser': said['baked']['browser'], 'drawing': said['baked']['drawing'],
        'ways': WAY_WORDS, 'darkUnder': BP.DARK, 'sheets': files,
        'cells': [{k: v for k, v in c.items() if k != 'cut'} for c in cells.values()],
    }
    with open(os.path.join(out, 'edge-dark.json'), 'w') as f:
        json.dump(record, f, indent=1)
        f.write('\n')
    print('WROTE proof/edge-dark.json')
    for moment in (ON, REDUCED, FROZEN, FADE):
        cs = [c for c in cells.values() if c['moment'] == moment]
        line = '; '.join(f"{w} {np.mean([c['edge'][w][2] for c in cs]):.1f}" for w in WAYS)
        body = '; '.join(f"{w} {np.mean([c['body'][w] for c in cs]):.1f}" for w in WAYS)
        print(f'MEASURED {moment}, the mean of {len(cs)} cells: the edge {line} (two-layered its own {np.mean([c["edge"]["two"][1] for c in cs]):.1f}); the body on black {body}')


if __name__ == '__main__':
    main(sys.argv[1:])
