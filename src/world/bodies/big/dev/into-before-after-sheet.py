#!/usr/bin/env python3
"""THE GIANTS THAT NAME A RECOVERY INTO THEIR OPENING, BEFORE ABOVE AFTER, KEY BY KEY: one sheet and its measures.

Run: python3 src/world/bodies/big/dev/into-before-after-sheet.py <dir before> <dir after> <part> <main's sha>
        <further lines, split by |> [lands=1,4,5] [columns=1] [as=<WORD>]

Each <dir> is what src/world/bodies/big/dev/still.mjs left with `--into-all <moments of the opening>`: a strip a
giant and FACTS-fight0.json. BEFORE is asked with `--as-before on` (dev.ts, before: the page shows each body WITH NO
COUNT NAMED, as the painter drew it before src/world/bodies/big/big.ts, BigClips.openInto, was named: the whole
recovery, then the opening's key to its last tick); AFTER is the tree as it is. Both from ONE tree, one ride and one
pack, or this stops.

The sheet: a block for each giant whose AFTER strip holds cells said `closing` (the bodies that name a count), in
the order of the facts (land by land; `lands=` keeps those of the lands named); in a block the row BEFORE above the
row AFTER, cell under cell (the two strips hold the same count of cells), both cut to ONE box (all that is drawn in
any cell of either), each pixel once. Under a cell: what the page told the painter and the key the body's code
named.

MEASURED for each row, by into-all-sheet.py's own measure (imported, not typed again): HIGH of each cell and OVER,
how many rows the last key shown before the opening stands higher than the highest cell of the opening.

The sheet and INTO-<WORD>.json (as=, letters alone; BEFOREAFTER where none is given) go to assets-src/<part>/proof/.
Reads no clock and no random number; no number of the game is typed.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import sheet as S    # noqa: E402
spec = importlib.util.spec_from_file_location('into_all_sheet', os.path.join(HERE, 'into-all-sheet.py'))
A = importlib.util.module_from_spec(spec)
spec.loader.exec_module(A)

LABEL, HEAD, BACK, LINE, PAD, GAP, SIDE = 22, 36, (14, 14, 14), (70, 70, 70), 2, 28, 78
PALE, TITLE, WAS, NOW = (236, 236, 236), (255, 214, 120), (255, 170, 60), (140, 220, 150)


def facts(root):
    f = json.load(open(os.path.join(root, 'FACTS-fight0.json')))
    strips = {s['body']: s for s in f['stills'] if s.get('intoAll')}
    if not strips:
        sys.exit(f'into-before-after-sheet: {root} holds no strip of --into-all')
    return f, strips


def cells_of(root, s):
    cw, ch = int(s['cellW']), int(s['cellH'])
    im = Image.open(os.path.join(root, os.path.basename(s['file']))).convert('RGB')
    cells = [im.crop((i * cw, 0, (i + 1) * cw, ch)) for i in range(len(s['labels']))]
    ground = np.array([(s['ground'] >> 16) & 0xff, (s['ground'] >> 8) & 0xff, s['ground'] & 0xff])
    ys, xs = np.where(np.any(np.stack([np.any(np.asarray(c).astype(int) != ground, axis=2) for c in cells]), axis=0))
    return cells, (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1), (cw, ch)


def main():
    v = sys.argv
    if len(v) < 6:
        sys.exit(__doc__)
    dir_b, dir_a, part, main_sha, more = v[1:6]
    lands, columns, word = None, 1, 'BEFOREAFTER'
    for arg in v[6:]:
        if arg.startswith('lands='):
            lands = [int(n) for n in arg[6:].split(',')]
        elif arg.startswith('columns='):
            columns = int(arg[8:])
        elif arg.startswith('as='):
            word = arg[3:]
            if not word.isalpha():
                sys.exit('into-before-after-sheet: as=<WORD>, letters alone')
        else:
            sys.exit(f'into-before-after-sheet: what is {arg}?')
    fb, sb = facts(dir_b)
    fa, sa = facts(dir_a)
    if not fb.get('asBefore') or fa.get('asBefore'):
        sys.exit('into-before-after-sheet: the first folder must be of --as-before on and the second not (the facts, asBefore)')
    for k in ('replay', 'pack', 'moment'):
        if fb[k] != fa[k]:
            sys.exit(f'into-before-after-sheet: {k} of before is {fb[k]}, of after {fa[k]}')
    gs = []
    for look, s_a in sa.items():
        if not s_a.get('closing'):
            continue
        s_b = sb.get(look)
        if s_b is None or s_b.get('closing') or len(s_b['labels']) != len(s_a['labels']):
            sys.exit(f'into-before-after-sheet: {look} has no strip of before of the same cells and no closing')
        for k in ('ground', 'pxPerL', 'cellW', 'cellH', 'card', 'recovery', 'opening', 'keys'):
            if s_b[k] != s_a[k]:
                sys.exit(f'into-before-after-sheet: {look}: {k} of before is {s_b[k]}, of after {s_a[k]}')
        m_b, m_a = A.one(dir_b, s_b), A.one(dir_a, s_a)
        if lands is not None and m_a['land'] not in lands:
            continue
        c_b, box_b, _ = cells_of(dir_b, s_b)
        c_a, box_a, (cw, ch) = cells_of(dir_a, s_a)
        box = (max(min(box_b[0], box_a[0]) - PAD, 0), max(min(box_b[1], box_a[1]) - PAD, 0), min(max(box_b[2], box_a[2]) + PAD, cw), min(max(box_b[3], box_a[3]) + PAD, ch))
        gs.append({'m_b': m_b, 'm_a': m_a, 'c_b': [c.crop(box) for c in c_b], 'c_a': [c.crop(box) for c in c_a], 'box': (box[2] - box[0], box[3] - box[1]), 'ground': s_a['ground']})
    gs.sort(key=lambda g: g['m_a']['land'])
    if not gs:
        sys.exit('into-before-after-sheet: no giant of these lands names a recovery into its opening')
    font, head = ImageFont.load_default(size=13), ImageFont.load_default(size=21)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def short(m, label):
        return label.replace(f"{m['prefix']}-", '')
    for g in gs:
        a, b = g['m_a'], g['m_b']
        g['cw'] = max(g['box'][0], int(max(probe.textlength(short(m, l), font=font) for m in (a, b) for l in m['labels'])) + 10)
        g['w'] = SIDE + g['cw'] * len(a['labels'])
        g['title'] = (f"{a['name']}, land {a['land']}: `{a['card']}`, recovery {a['recoveryTicks']} ticks, opening {a['openingTicks']}. "
                      f"OVER before {b['over']} rows ({round(100 * b['over'] / b['walk'])} percent of the walk), after {a['over']} ({round(100 * a['over'] / a['walk'])}); "
                      f"keys laid before the opening: {a['named']} of {len(b['recovery'])}; the last {a['closingTicks']} ticks of the opening close")
    col_w = max(max(g['w'] for g in gs), int(max(probe.textlength(g['title'], font=head) for g in gs)) + 16)
    rows = [gs[i:i + columns] for i in range(0, len(gs), columns)]
    row_h = [HEAD + 2 * (max(g['box'][1] for g in r) + LABEL) + 14 for r in rows]
    out = Image.new('RGB', (columns * col_w + (columns - 1) * GAP, sum(row_h)), BACK)
    draw = ImageDraw.Draw(out)
    y = 0
    for r, h in zip(rows, row_h):
        tall = max(g['box'][1] for g in r)
        for k, g in enumerate(r):
            x0 = k * (col_w + GAP)
            draw.text((x0 + 6, y + 4), g['title'], font=head, fill=TITLE)
            paper = ((g['ground'] >> 16) & 0xff, (g['ground'] >> 8) & 0xff, g['ground'] & 0xff)
            for n, (said, colour, m, cells) in enumerate((('BEFORE', WAS, g['m_b'], g['c_b']), ('AFTER', NOW, g['m_a'], g['c_a']))):
                yy = y + HEAD + n * (tall + LABEL) + (tall - g['box'][1])
                draw.text((x0 + 6, yy + g['box'][1] // 2 - 8), said, font=font, fill=colour)
                for i, c in enumerate(cells):
                    x = x0 + SIDE + i * g['cw']
                    out.paste(Image.new('RGB', (g['cw'], g['box'][1]), paper), (x, yy))
                    out.paste(c, (x + (g['cw'] - c.width) // 2, yy))
                    if i:
                        draw.line([(x, yy), (x, yy + g['box'][1] + LABEL - 4)], fill=LINE)
                    draw.text((x + 4, yy + g['box'][1] + 2), short(m, m['labels'][i]), font=font, fill=PALE)
        y += h
    n_all = len([s for s in sa.values() if s.get('closing')])
    which = f"the {len(gs)} of lands {', '.join(map(str, lands))}" if lands else f'all {len(gs)}'
    lines = [f"Of the {n_all} giants that name a recovery into their opening (src/world/bodies/big/big.ts, BigClips.openInto), {which}: the recovery of the ADDED attack and the opening the loop plays after it, key by key, "
             f"the body alone on the strips' ground, laid by the game's painter through the dev page's sink (src/world/bodies/big/dev/dev.ts, giants, intoKeys; still.mjs --into-all) at the wide window's pixels "
             f"({gs[0]['m_a']['pxPerL']:.2f} px a L), each pixel once. NO RULES AND NO SCENE: the page tells the painter each moment. No take: the same painted keys in another order.",
             "BEFORE: the same tree with the page showing each body WITH NO COUNT NAMED (dev.ts, before; still.mjs --as-before on), as the painter drew it before: the whole recovery, then the opening's key to its last tick. "
             "AFTER: the tree as it is: the first keys of the recovery, the opening's key held, and the keys left out as the opening closes (cells said `closing`), each through the ticks it stands in the recovery as built.",
             "Under a cell: what the painter was told and the key the body's code named. OVER: how many rows the last key shown before the opening stands higher than the highest cell of the opening (into-all-sheet.py's measure).",
             "RULED by the lead on Dec 10, 2026, 1:08 AM MT: \"ROAD C FOR EVERY GIANT, WITH YOUR OWN COUNTS ... A working look under the guard, not called finished.\"",
             f"THE PACK is a private one made under out/ from this tree's parts ({fa['pack']}) by the game's own packer.",
             *[m.strip() for m in more.split('|') if m.strip()],
             f'A WORKING LOOK: nothing here is called finished. This tree was made from main {main_sha}.']
    done = S.legend(out, f"Dusk Knight - WORK IN PROGRESS - The giants: the added attack's recovery into the opening, BEFORE above AFTER, {which}", lines)
    of = f"lands {' '.join(map(str, lands))}" if lands else 'every land drawn'
    title = f"Dusk Knight - Work In Progress - The giants recovery into the opening before above after, {len(gs)} giants of {of}, by the dev page alone, 100 percent of the wide window, main {main_sha[:8]} - {done.width}x{done.height}.jpg"
    proof = os.path.join(SRC, part, 'proof')
    size_b = S.write(done, os.path.join(proof, title))
    strip = lambda m: {k: v for k, v in m.items() if not k.startswith('_')}
    json.dump({'sheet': title, 'bytes': size_b, 'sha256': A.sha(os.path.join(proof, title)), 'main': main_sha, 'tree': S.tree(), 'pack': fa['pack'], 'ride': fa['replay'], 'lands': lands,
               'giants': [{'look': g['m_a']['look'], 'before': strip(g['m_b']), 'after': strip(g['m_a'])} for g in gs],
               'factsSha256': {'before': A.sha(os.path.join(dir_b, 'FACTS-fight0.json')), 'after': A.sha(os.path.join(dir_a, 'FACTS-fight0.json'))}},
              open(os.path.join(proof, f'INTO-{word}.json'), 'w'), indent=1)
    print(title, size_b)


if __name__ == '__main__':
    main()
