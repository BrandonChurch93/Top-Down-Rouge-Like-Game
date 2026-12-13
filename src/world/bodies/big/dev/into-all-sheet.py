#!/usr/bin/env python3
"""EVERY GIANT'S ADDED ATTACK'S RECOVERY INTO THE OPENING, KEY BY KEY, AS BUILT: one sheet and its measures.

Run: python3 src/world/bodies/big/dev/into-all-sheet.py <dir> <part> <main's sha> <further lines, split by |>
        [times=1] [columns=2] [as=<WORD>]

<dir> is what src/world/bodies/big/dev/still.mjs left with `--into-all <moments of the opening>`: a strip a giant,
<look>-wide-1x.png (dev.ts, giants, intoKeys: a cell at the middle of each key of the added attack's recovery, so
many of the opening the loop plays after it, one of the walk; the body alone on the strips' ground, laid by the
game's painter through the page's sink at the wide window's own pixels a L) and FACTS-fight0.json.

The sheet: a giant a block, COLUMNS blocks across, in the order of the facts (land by land); the cells in their
order, each giant's cut to the box of all that is drawn in any of its cells, each pixel TIMES times (nearest).
Under a cell: what the page told the painter and the key the body's code named.

MEASURED, for each giant, and said in its heading: HIGH of each cell, the rows of the window from the highest pixel
drawn in the cell down to the lowest pixel drawn in any cell of that giant (the shadow's lower edge); and OVER, how
many rows the recovery's last key stands higher than the highest cell of the opening, in rows and as a share of the
walk's HIGH. A heading is amber where OVER is more than MARK of the walk's HIGH: MARK is this sheet's own choice,
a line to read the sheet by and no rule of the game.

A BODY THAT NAMES A RECOVERY INTO ITS OPENING (src/world/bodies/big/big.ts, BigClips.openInto) shows fewer keys in
its recovery and the keys left out as the opening closes: the strip says those cells `closing` and the facts say how
many (`before`, `closing`, `named`). OVER is then of the LAST KEY SHOWN BEFORE THE OPENING, as it always was. Such a
sheet is asked with as=<WORD> (letters alone): it is written beside the sheet of before as INTO-<WORD>.json with the
word in its name, and no sheet of before is written over.

The sheet and INTO-ALL.json (as=<WORD>: INTO-<WORD>.json) go to assets-src/<part>/proof/. Reads no clock and no random number; no number of the
game is typed (the cells' sizes and the ticks are the strips' own facts).
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import sheet as S    # noqa: E402

LABEL, HEAD, BACK, LINE, PAD, GAP = 22, 58, (14, 14, 14), (70, 70, 70), 2, 28
AMBER, PALE, TITLE = (255, 170, 60), (236, 236, 236), (255, 214, 120)
MARK = 0.10    # this sheet's own choice: a heading is amber where OVER is more than this share of the walk's HIGH
TIMES = {1: 'once', 2: 'twice', 3: 'three times'}


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def name_of(look):
    """enemy_la1_giant_boar_raider: Giant Boar Raider, land 1 (the look's own words)."""
    words = look.split('_')
    if words[0] != 'enemy' or not words[1].startswith('la') or words[2] != 'giant':
        sys.exit(f'into-all-sheet: {look} is no look of a giant')
    return ' '.join(w.capitalize() for w in words[2:]), int(words[1][2:])


def one(root, s):
    path = os.path.join(root, os.path.basename(s['file']))
    if sha(path) != s['sha256']:
        sys.exit(f'into-all-sheet: {path} is not the strip the facts name')
    cw, ch = s['cellW'], s['cellH']
    if cw != int(cw) or ch != int(ch):
        sys.exit('into-all-sheet: the cells are not of whole pixels')
    cw, ch = int(cw), int(ch)
    im = Image.open(path).convert('RGB')
    cells = [im.crop((i * cw, 0, (i + 1) * cw, ch)) for i in range(len(s['labels']))]
    ground = np.array([(s['ground'] >> 16) & 0xff, (s['ground'] >> 8) & 0xff, s['ground'] & 0xff])
    ink = [np.any(np.asarray(c).astype(int) != ground, axis=2) for c in cells]
    ys, xs = np.where(np.any(np.stack(ink), axis=0))
    box = (max(int(xs.min()) - PAD, 0), max(int(ys.min()) - PAD, 0), min(int(xs.max()) + 1 + PAD, cw), min(int(ys.max()) + 1 + PAD, ch))
    low = int(ys.max())
    high = [low - int(np.where(m)[0].min()) + 1 for m in ink]
    kinds = [l.split(' ')[0] for l in s['labels']]
    rec = [h for h, k in zip(high, kinds) if k == 'recovery']
    opening = [h for h, k in zip(high, kinds) if k == 'opening']
    walk = [h for h, k in zip(high, kinds) if k == 'then']
    closing = [h for h, k in zip(high, kinds) if k == 'closing']
    if len(rec) + len(closing) != s['keys'] or not opening or len(walk) != 1 or len(rec) + len(opening) + len(closing) + 1 != len(high):
        sys.exit(f'into-all-sheet: the cells of {s["body"]} are not the recovery, the opening and the walk')
    if (len(rec), len(closing)) != (s.get('before', s['keys']), s.get('closing', 0)):
        sys.exit(f'into-all-sheet: the cells of {s["body"]} are not the keys its facts count')
    over = rec[-1] - max(opening)
    body, land = name_of(s['body'])
    return {'look': s['body'], 'part': s['part'], 'name': body, 'land': land, 'card': s['card'], 'prefix': s['prefix'], 'recoveryTicks': s['recovery'], 'openingTicks': s['opening'],
            'labels': s['labels'], 'high': high, 'recovery': rec, 'opening': opening, 'closing': closing, 'closingTicks': s.get('closingTicks', 0), 'named': s.get('named'), 'walk': walk[0], 'over': over, 'overShare': round(over / walk[0], 3),
            'openingKeys': sorted({l.split(': ')[1] for l, k in zip(s['labels'], kinds) if k == 'opening'}), 'sha256': s['sha256'],
            '_cells': [c.crop(box) for c in cells], '_box': (box[2] - box[0], box[3] - box[1]), 'pxPerL': s['pxPerL']}


def sheet(root, part, main, more, zoom, columns, word=''):
    f = json.load(open(os.path.join(root, 'FACTS-fight0.json')))
    strips = [s for s in f['stills'] if s.get('intoAll')]
    if not strips:
        sys.exit('into-all-sheet: the folder holds no strip of --into-all')
    gs = sorted((one(root, s) for s in strips), key=lambda g: g['land'])    # stable: land by land, as the facts lay them
    font, head, mid = ImageFont.load_default(size=13), ImageFont.load_default(size=24), ImageFont.load_default(size=17)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def short(g, label):
        return label.replace(f'{g["prefix"]}-', '')
    for g in gs:
        g['_cw'] = max(g['_box'][0] * zoom, int(max(probe.textlength(short(g, l), font=font) for l in g['labels'])) + 10)
        g['_ch'] = g['_box'][1] * zoom
        g['_w'] = g['_cw'] * len(g['labels'])
        g['_title'] = f"{g['name']}, land {g['land']}: the recovery of `{g['card']}` ({g['recoveryTicks']} ticks) into the opening ({g['openingTicks']} ticks)"
        shut = f"; closing {', '.join(map(str, g['closing']))} (the last {g['closingTicks']} ticks)" if g['closing'] else ''
        g['_facts'] = (f"HIGH: recovery {', '.join(map(str, g['recovery']))}; opening {min(g['opening'])} to {max(g['opening'])}{shut}; walk {g['walk']}. "
                       f"OVER: {g['over']} rows, {round(100 * g['over'] / g['walk'])} percent of the walk")
    col_w = max(max(g['_w'] for g in gs), int(max(max(probe.textlength(g['_title'], font=head), probe.textlength(g['_facts'], font=mid)) for g in gs)) + 16)
    rows = [gs[i:i + columns] for i in range(0, len(gs), columns)]
    row_h = [max(g['_ch'] for g in r) + HEAD + LABEL + 10 for r in rows]
    width = columns * col_w + (columns - 1) * GAP
    out = Image.new('RGB', (width, sum(row_h)), BACK)
    draw = ImageDraw.Draw(out)
    y = 0
    for r, h in zip(rows, row_h):
        for k, g in enumerate(r):
            x0 = k * (col_w + GAP)
            draw.text((x0 + 6, y + 2), g['_title'], font=head, fill=AMBER if g['over'] > MARK * g['walk'] else TITLE)
            draw.text((x0 + 6, y + 32), g['_facts'], font=mid, fill=PALE)
            for i, c in enumerate(g['_cells']):
                x, yy = x0 + i * g['_cw'], y + HEAD + (h - HEAD - LABEL - 10 - g['_ch'])
                scaled = c.resize((g['_box'][0] * zoom, g['_ch']), Image.NEAREST)
                ground = strips[0]['ground']
                out.paste(Image.new('RGB', (g['_cw'], g['_ch']), ((ground >> 16) & 0xff, (ground >> 8) & 0xff, ground & 0xff)), (x, yy))
                out.paste(scaled, (x + (g['_cw'] - scaled.width) // 2, yy))
                if i:
                    draw.line([(x, yy), (x, yy + g['_ch'] + LABEL - 4)], fill=LINE)
                draw.text((x + 4, yy + g['_ch'] + 2), short(g, g['labels'][i]), font=font, fill=PALE)
        y += h
    marked = [g for g in gs if g['over'] > MARK * g['walk']]
    by = sorted(gs, key=lambda g: -g['over'] / g['walk'])
    named = [g for g in gs if g['closing']]
    if bool(named) != bool(word):
        sys.exit('into-all-sheet: a sheet of bodies that name a recovery into the opening is asked with as=<WORD>, and no other is')
    laid = ([f"{len(named)} OF {len(gs)} NAME A RECOVERY INTO THE OPENING (src/world/bodies/big/big.ts, BigClips.openInto; RULED by the lead on Dec 10, 2026, 1:08 AM MT, a working look not called finished): the first keys of the recovery before the opening, "
             "the opening's key held, and the keys left out as the opening closes, each through the ticks it stands in the recovery as built (cells said `closing`). The same painted keys in another order. "
             'Named, with the keys laid before: ' + '; '.join(f"{g['name']} {g['named']}" for g in named) + '. Not named: ' + ('; '.join(g['name'] for g in gs if not g['closing']) or 'none') + '.']
            if named else [])
    lines = [f"Of {len(gs)} giants, the recovery of the ADDED attack and the opening the loop plays after it, AS BUILT, key by key: the body alone on the strips' ground, laid by the game's painter through the dev page's sink "
             f"(src/world/bodies/big/dev/dev.ts, giants, intoKeys; still.mjs --into-all) at the wide window's pixels ({gs[0]['pxPerL']:.2f} px a L), each pixel {TIMES[zoom]}: a cell at the middle of each key the recovery shows, "
             f"{len(gs[0]['opening'])} of the opening{' held part' if named else ''} evenly spread, one of the walk. NO RULES AND NO SCENE: the page tells the painter each moment. No trial and no take: the game's clips as they are.",
             *laid,
             "Under a cell: what the painter was told and the key the body's code named. HIGH: the rows of the window from the highest pixel drawn in the cell down to the lowest pixel drawn in any cell of that giant. "
             f"OVER: how many rows the {'last key shown before the opening' if named else 'recovery' + chr(39) + 's last key'} stands higher than the highest cell of the opening{' held part' if named else ''}. A heading is AMBER where OVER is more than {round(100 * MARK)} percent of the walk's HIGH (this sheet's own line, no rule of the game): {len(marked)} of {len(gs)}.",
             'OVER, as a percent of the walk, from the most: ' + '; '.join(f"{g['name']} {round(100 * g['over'] / g['walk'])}" for g in by) + '.',
             f"THE PACK is a private one made under out/ from this tree's parts ({f['pack']}) by the game's own packer.",
             *[m.strip() for m in more.split('|') if m.strip()],
             f'A WORKING LOOK: nothing here is called finished. This tree was made from main {main}.']
    # the file's name stays under the 255 bytes a name may hold: the long words go to the legend's heading alone
    how = f'as now laid, {len(named)} named' if named else 'as built'
    done = S.legend(out, f"Dusk Knight - WORK IN PROGRESS - The giants: the added attack's recovery into the opening, {'as built with ' + str(len(named)) + ' bodies naming the keys laid before it' if named else how}, {len(gs)} giants", lines)
    title = f"Dusk Knight - Work In Progress - The giants the added attack's recovery into the opening {how}, {len(gs)} giants by the dev page alone, {zoom}00 percent of the wide window, keys of the branch on main {main[:8]} - {done.width}x{done.height}.jpg"
    proof = os.path.join(SRC, part, 'proof')
    size_b = S.write(done, os.path.join(proof, title))
    json.dump({'sheet': title, 'bytes': size_b, 'sha256': sha(os.path.join(proof, title)), 'main': main, 'tree': S.tree(), 'pack': f['pack'], 'eachPixelTimes': zoom, 'markShareOfTheWalk': MARK,
               'giants': [{k: v for k, v in g.items() if not k.startswith('_')} for g in gs], 'amber': [g['look'] for g in marked],
               'factsSha256': sha(os.path.join(root, 'FACTS-fight0.json'))},
              open(os.path.join(proof, f'INTO-{word or "ALL"}.json'), 'w'), indent=1)
    print(title, size_b)


if __name__ == '__main__':
    v = sys.argv
    zoom, columns, named_as = 1, 2, ''
    for arg in v[5:]:
        if arg.startswith('times='):
            zoom = int(arg[6:])
        elif arg.startswith('columns='):
            columns = int(arg[8:])
        elif arg.startswith('as='):
            named_as = arg[3:]
            if not named_as.isalpha():
                sys.exit('into-all-sheet: as=<WORD>, letters alone')
    sheet(v[1], v[2], v[3], v[4], zoom, columns, named_as)
