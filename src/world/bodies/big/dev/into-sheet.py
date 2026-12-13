#!/usr/bin/env python3
"""AN ATTACK'S RECOVERY INTO THE OPENING THE LOOP PLAYS AFTER IT, THREE WAYS BY THE DEV PAGE ALONE: one sheet.

Run: python3 src/world/bodies/big/dev/into-sheet.py <dir> <part> <the body's name> <the attack's name> <main's sha>
        <further lines, split by |> [times=2] [row=10]

<dir> is what src/world/bodies/big/dev/still.mjs left of ONE body with `--into <attack>:<keys kept>:<every>:<row>`:
into-built-wide-1x.png, into-low-wide-1x.png and into-late-wide-1x.png (dev.ts, into: a cell every so many ticks from
the recovery's first tick to the opening's last and one cell of the walk after it, the body alone on the strips'
ground, laid by the game's painter through the page's sink at the wide window's own pixels a L) and
FACTS-fight0.json (the labels and sizes of the cells).

The sheet: a band a way, the cells in their order, ROW to a row, each pixel TIMES times (nearest; no pixel made
here). Every cell is cut to one box: the box of all that is drawn in any cell of any way. Under a cell: what the
page told the painter (the recovery or the opening and the tick of it at the cell) and the key the body's code named.
The words of a cell that shows a key left out of the recovery are amber.

MEASURED and said on the sheet, for each way, cell by cell: HIGH, the rows of the window from the highest pixel drawn
in the cell down to the lowest pixel drawn in any cell of the sheet (the shadow's lower edge: one line for all, the
cells being of whole pixels with the feet at one height). Where HIGH goes up and then down, he comes up and is laid
low again.

The sheet and its record go to assets-src/<part>/proof/. Reads no clock and no random number; no number of the game
is typed (the cells' sizes and the ticks are the strips' own facts).
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import sheet as S    # noqa: E402

WAYS = [('built', 'A  AS BUILT', "the game's painter: the recovery's keys in order over the recovery, then the opening's held pose"),
        ('low', 'B  THE RECOVERY STAYS LOW', 'the page alone: the recovery shows its first {kept} of {keys} keys, spread evenly over its ticks; then the opening'),
        ('late', 'C  HE COMES UP AS THE OPENING CLOSES', 'the page alone: as B, and the {out} left out shown through the last {left} ticks of the opening (words in amber), as long as in the recovery as built')]
LABEL, HEAD, BACK, LINE, PAD = 34, 84, (14, 14, 14), (70, 70, 70), 2
TIMES = {1: 'once', 2: 'twice', 3: 'three times'}
LEFT_OUT, AMBER = ', the key left out', (255, 170, 60)     # dev.ts, into: the words of a cell that shows a key left out of the recovery; such a cell's words are amber


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def sheet(root, part, body, attack, main, more, zoom, per):
    f = json.load(open(os.path.join(root, 'FACTS-fight0.json')))
    strips = {s['into']: s for s in f['stills'] if s.get('into')}
    if sorted(strips) != sorted(w for w, _, _ in WAYS):
        sys.exit('into-sheet: the folder holds not the three strips of --into')
    first = strips['built']
    cells = {}
    for way, s in strips.items():
        path = os.path.join(root, os.path.basename(s['file']))
        if sha(path) != s['sha256']:
            sys.exit(f'into-sheet: {path} is not the strip the facts name')
        if any(s[k] != first[k] for k in ('cellW', 'cellH', 'perRow', 'ground', 'pxPerL', 'recovery', 'opening', 'kept', 'keys', 'every', 'leftOut', 'body')) or len(s['labels']) != len(first['labels']):
            sys.exit('into-sheet: the three strips are not of one body, one size and one count')
        im = Image.open(path).convert('RGB')
        cw, ch = s['cellW'], s['cellH']
        if cw != int(cw) or ch != int(ch):
            sys.exit('into-sheet: the cells are not of whole pixels')
        cw, ch = int(cw), int(ch)
        cells[way] = [im.crop(((i % s['perRow']) * cw, (i // s['perRow']) * ch, (i % s['perRow'] + 1) * cw, (i // s['perRow'] + 1) * ch)) for i in range(len(s['labels']))]
    ground = np.array([(first['ground'] >> 16) & 0xff, (first['ground'] >> 8) & 0xff, first['ground'] & 0xff])
    ink = {w: [np.any(np.asarray(c).astype(int) != ground, axis=2) for c in cs] for w, cs in cells.items()}
    every = np.any(np.stack([m for ms in ink.values() for m in ms]), axis=0)
    ys, xs = np.where(every)
    box = (max(xs.min() - PAD, 0), max(ys.min() - PAD, 0), min(xs.max() + 1 + PAD, every.shape[1]), min(ys.max() + 1 + PAD, every.shape[0]))
    low = int(ys.max())
    high = {w: [low - int(np.where(m)[0].min()) + 1 for m in ms] for w, ms in ink.items()}
    bw, bh = int(box[2] - box[0]), int(box[3] - box[1])
    cw, ch = bw * zoom, bh * zoom
    n = len(first['labels'])
    rows = (n + per - 1) // per
    width = per * cw

    def short(label):
        return label.replace(f'{first["card"]}-', '').replace(LEFT_OUT, '')

    probe, size = ImageDraw.Draw(Image.new('RGB', (8, 8))), 26
    labels = {w: [short(l) for l in strips[w]['labels']] for w in strips}
    while size > 11 and max(probe.textlength(l, font=ImageFont.load_default(size=size)) for ls in labels.values() for l in ls) > cw - 10:
        size -= 1
    font, head, mid = ImageFont.load_default(size=size), ImageFont.load_default(size=32), ImageFont.load_default(size=22)
    kept, keys = first['kept'], first['keys']
    words = {'kept': kept, 'keys': keys, 'left': first['leftOut'], 'out': 'key' if keys - kept == 1 else f'{keys - kept} keys'}
    band_h = HEAD + rows * (ch + LABEL) + 8
    out = Image.new('RGB', (width, len(WAYS) * band_h), BACK)
    draw = ImageDraw.Draw(out)
    for b, (way, name, what) in enumerate(WAYS):
        y = b * band_h
        title, fit = f'{name}: {what.format(**words)}', head
        while fit.size > 16 and draw.textlength(title, font=fit) > width - 16:
            fit = ImageFont.load_default(size=fit.size - 1)
        draw.text((8, y + 4), title, font=fit, fill=(255, 214, 120))
        draw.text((8, y + 46), 'HIGH, cell by cell, rows of the window: ' + ', '.join(str(h) for h in high[way]), font=mid, fill=(236, 236, 236))
        for i, c in enumerate(cells[way]):
            x, yy = (i % per) * cw, y + HEAD + (i // per) * (ch + LABEL)
            out.paste(c.crop(box).resize((cw, ch), Image.NEAREST), (x, yy))
            if i % per:
                draw.line([(x, yy), (x, yy + ch + LABEL - 6)], fill=LINE)
            draw.text((x + 5, yy + ch + 2), labels[way][i], font=font, fill=AMBER if LEFT_OUT in strips[way]['labels'][i] else (236, 236, 236))
    lines = [f"The recovery of the {attack} of the {body} and the opening the loop plays after it, the body alone on the strips' ground, laid by the game's painter through the dev page's sink (src/world/bodies/big/dev/dev.ts, into; still.mjs --into) "
             f"at the wide window's pixels ({first['pxPerL']:.2f} px a L), each pixel {TIMES[zoom]}: a cell every {first['every']} ticks from the recovery's first tick ({first['recovery']} ticks) to the opening's last ({first['opening']} ticks), "
             'and one cell of the walk the loop begins again with. NO RULES AND NO SCENE: the page tells the painter each moment; rows B and C are trials of the page alone and no code of the game draws them. No take: every key is one the body holds.',
             "Under a cell: what the painter was told (the recovery or the opening, and the tick of it) and the key the body's code named. HIGH: from the highest pixel drawn in the cell down to the lowest pixel drawn in any cell (one line for all).",
             f"THE PACK is a private one made under out/ from this tree's parts ({f['pack']}) by the game's own packer.",
             *[m.strip() for m in more.split('|') if m.strip()],
             f'A WORKING LOOK: the look sample is not approved and nothing here is called finished. This tree was made from main {main}.']
    done = S.legend(out, f'Dusk Knight - WORK IN PROGRESS - {body}: the recovery of the {attack} into the opening, three ways', lines)
    title = f'Dusk Knight - Work In Progress - {body} the recovery of the {attack} into the opening three ways by the dev page alone, {zoom}00 percent of the wide window, keys of the branch on main {main[:8]} - {done.width}x{done.height}.jpg'
    proof = os.path.join(SRC, part, 'proof')
    size_b = S.write(done, os.path.join(proof, title))
    word = ''.join(c for c in attack.lower().replace(' ', '-') if c.isalnum() or c == '-')
    json.dump({'sheet': title, 'bytes': size_b, 'sha256': sha(os.path.join(proof, title)), 'main': main, 'tree': S.tree(), 'pack': f['pack'], 'eachPixelTimes': zoom, 'cellPx': [bw, bh],
               'card': first['card'], 'recoveryTicks': first['recovery'], 'openingTicks': first['opening'], 'aCellEveryTicks': first['every'], 'keys': keys, 'kept': kept, 'leftOutTicks': first['leftOut'],
               'ways': {w: {'labels': strips[w]['labels'], 'high': high[w], 'sha256': strips[w]['sha256']} for w, _, _ in WAYS},
               'factsSha256': sha(os.path.join(root, 'FACTS-fight0.json'))},
              open(os.path.join(proof, f'INTO-SHEET-{word}.json'), 'w'), indent=1)
    print(title, size_b)


if __name__ == '__main__':
    v = sys.argv
    zoom, per = 2, 10
    for word in v[7:]:
        if word.startswith('times='):
            zoom = int(word[6:])
        elif word.startswith('row='):
            per = int(word[4:])
    sheet(v[1], v[2], v[3], v[4], v[5], v[6], zoom, per)
