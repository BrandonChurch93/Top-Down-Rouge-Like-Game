#!/usr/bin/env python3
"""EVERY GIANT'S ADDED ATTACK'S RECOVERY INTO THE OPENING, IN EVERY ORDER ITS PAINTED KEYS CAN BE LAID: sheets and measures.

Run: python3 src/world/bodies/big/dev/into-ways-sheet.py <dir> <part> <main's sha> <further lines, split by |>
        [lands=1+4] [eye=<look>:<kept>+<look>:<kept>] [times=1] [columns=2]

<dir> is what src/world/bodies/big/dev/still.mjs left with `--into-all <moments of the opening>` (into-all-sheet.py
reads the same folder and says what a strip holds): for each giant a cell at the middle of each key of the added
attack's recovery AS BUILT, so many of the opening the loop plays after it, one of the walk.

THE ORDERS. The cards write the added attack's recovery as the opening itself, down, held, up
(game-plan/boss-cards/LA6-ashen-citadel.md l.194: "1. Skids long across the basalt into the open Opening pose" ...
"3. Scrambles back onto all four claws into prowling rest"); the code plays every key of the recovery and then the
opening's held pose. A way that keeps the recovery's first keys before the opening and shows the keys left out as
the opening closes (way C of into-sheet.py) lays THE SAME PAINTED KEYS IN ANOTHER ORDER. So this sheet makes no
picture: for each giant it lays the cells the page drew as built
  A        as built: every key of the recovery, the opening, the walk;
  C, k     the first k keys of the recovery, the opening, the keys left out, the walk (k from the keys less one
           down to one).
NO CODE OF THE GAME DRAWS C, and here not even the page does: THE SHEET LAYS THE PAGE'S CELLS AS BUILT IN C'S ORDER.

MEASURED for each order: OVER, how many rows the last key laid BEFORE the opening stands higher than the highest
cell of the opening (HIGH as into-all-sheet.py measures it), in rows and as a share of the walk's HIGH.

THE SHEET'S OWN PICK of an order (a line to read the sheet by, no rule of the game, and the eye rules after it):
the order keeping the most keys before the opening whose OVER is no more than TOL of the walk's HIGH (as built
where as built is so); where no order is so, the order of the least OVER, and the giant is marked NOT CURED BY THE
ORDER (a matter of its painted keys).

`eye=`: where the painter's eye rules otherwise than the measure (HIGH reads the top of all that is drawn, a ram or a
lance held upright with the body), the order the eye takes, named by the look and the keys kept before the opening
(the count of the recovery's keys: as built). It is framed in the eye's colour beside the sheet's and said in the
heading and the legend. STATED, not measured.

The sheet and INTO-WAYS-<lands>.json go to assets-src/<part>/proof/. Reads no clock and no random number; no number
of the game is typed (the cells' sizes and the ticks are the strips' own facts).
"""
import importlib.util, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('into_all_sheet', os.path.join(HERE, 'into-all-sheet.py'))
A = importlib.util.module_from_spec(spec)
spec.loader.exec_module(A)
S, SRC = A.S, A.SRC

LABEL, HEAD, ROW, BACK, LINE, GAP = 22, 34, 24, (14, 14, 14), (70, 70, 70), 28
PALE, TITLE, GREEN, RED, DIM, BLUE = (236, 236, 236), (255, 214, 120), (140, 230, 140), (255, 110, 110), (160, 160, 160), (130, 190, 255)
TOL = 0.05    # this sheet's own choice: an order is taken where OVER is no more than this share of the walk's HIGH
TIMES = {1: 'once', 2: 'twice', 3: 'three times'}


def orders(g):
    """The orders of one giant's cells: (word, the cells' indexes, k kept before the opening, OVER)."""
    kinds = [l.split(' ')[0] for l in g['labels']]
    rec = [i for i, k in enumerate(kinds) if k == 'recovery']
    opening = [i for i, k in enumerate(kinds) if k == 'opening']
    walk = [i for i, k in enumerate(kinds) if k == 'then']
    top = max(g['high'][i] for i in opening)
    out = [{'way': 'A', 'kept': len(rec), 'cells': rec + opening + walk, 'over': g['high'][rec[-1]] - top}]
    for k in range(len(rec) - 1, 0, -1):
        out.append({'way': 'C', 'kept': k, 'cells': rec[:k] + opening + rec[k:] + walk, 'over': g['high'][rec[k - 1]] - top})
    for o in out:
        o['overShare'] = round(o['over'] / g['walk'], 3)
    fit = [o for o in out if o['over'] <= TOL * g['walk']]
    pick = fit[0] if fit else min(out, key=lambda o: o['over'])    # `out` runs from the most keys kept to the fewest
    pick['pick'] = True
    return out, pick, bool(fit)


def word(o, keys):
    if o['way'] == 'A':
        return 'A, AS BUILT: every key of the recovery, then the opening'
    left = ', '.join(str(i) for i in range(o['kept'] + 1, keys + 1))
    return f"C, {o['kept']} KEPT: the recovery's first {o['kept']}, the opening, then key {left} as the opening closes"


def sheet(root, part, main, more, lands, zoom, columns, eye):
    f = json.load(open(os.path.join(root, 'FACTS-fight0.json')))
    strips = [s for s in f['stills'] if s.get('intoAll')]
    if not strips:
        sys.exit('into-ways-sheet: the folder holds no strip of --into-all')
    every = sorted((A.one(root, s) for s in strips), key=lambda g: g['land'])
    gs = [g for g in every if not lands or g['land'] in lands]
    if not gs:
        sys.exit('into-ways-sheet: no giant of the lands named')
    font, head, mid = ImageFont.load_default(size=13), ImageFont.load_default(size=24), ImageFont.load_default(size=16)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    ground = strips[0]['ground']
    floor = ((ground >> 16) & 0xff, (ground >> 8) & 0xff, ground & 0xff)

    def short(g, label):
        return label.replace(f'{g["prefix"]}-', '')
    for g in gs:
        g['keys'] = len(g['recovery'])
        g['orders'], g['_pick'], g['cured'] = orders(g)
        g['_cw'] = max(g['_box'][0] * zoom, int(max(probe.textlength(short(g, l), font=font) for l in g['labels'])) + 10)
        g['_ch'] = g['_box'][1] * zoom
        g['_w'] = g['_cw'] * len(g['labels'])
        g['_eye'] = None
        if g['look'] in eye:
            g['_eye'] = next((o for o in g['orders'] if o['kept'] == eye[g['look']]), None)
            if g['_eye'] is None or (g['_eye'] is g['_pick'] and g['cured']):    # where the measure cures none, the eye may take the order of the least OVER
                sys.exit(f"into-ways-sheet: eye= names for {g['look']} no order of its keys, or the sheet's own pick")
            g['_eye']['eye'] = True
        g['_title'] = (f"{g['name']}, land {g['land']}: `{g['card']}`" + ('' if g['cured'] else ': BY THE MEASURE NOT CURED BY THE ORDER')
                       + ('' if g['_eye'] is None else f". MY EYE: {g['_eye']['way']}, {g['_eye']['kept']} KEPT"))
        g['_h'] = HEAD + len(g['orders']) * (ROW + g['_ch'] + LABEL) + 12
    col_w = max(max(g['_w'] for g in gs), int(max(probe.textlength(g['_title'], font=head) for g in gs)) + 16,
                int(max(probe.textlength(word(o, g['keys']) + '. OVER -00 rows, -00 percent of the walk. THE SHEET\'S PICK. MY EYE\'S PICK', font=mid) for g in gs for o in g['orders'])) + 16)
    rows = [gs[i:i + columns] for i in range(0, len(gs), columns)]
    row_h = [max(g['_h'] for g in r) for r in rows]
    out = Image.new('RGB', (columns * col_w + (columns - 1) * GAP, sum(row_h)), BACK)
    draw = ImageDraw.Draw(out)
    y = 0
    for r, h in zip(rows, row_h):
        for k, g in enumerate(r):
            x0, yy = k * (col_w + GAP), y
            draw.text((x0 + 6, yy + 2), g['_title'], font=head, fill=TITLE if g['cured'] else RED)
            yy += HEAD
            for o in g['orders']:
                says = f"{word(o, g['keys'])}. OVER {o['over']} rows, {round(100 * o['over'] / g['walk'])} percent of the walk" + (('. THE SHEET\'S PICK' if g['cured'] else '. THE LEAST OVER') if o.get('pick') else '') + ('. MY EYE\'S PICK' if o.get('eye') else '')
                draw.text((x0 + 6, yy + 2), says, font=mid, fill=BLUE if o.get('eye') else (GREEN if g['cured'] else RED) if o.get('pick') else DIM)
                yy += ROW
                for i, c in enumerate(o['cells']):
                    x = x0 + i * g['_cw']
                    scaled = g['_cells'][c].resize((g['_box'][0] * zoom, g['_ch']), Image.NEAREST)
                    out.paste(Image.new('RGB', (g['_cw'], g['_ch']), floor), (x, yy))
                    out.paste(scaled, (x + (g['_cw'] - scaled.width) // 2, yy))
                    if i:
                        draw.line([(x, yy), (x, yy + g['_ch'] + LABEL - 4)], fill=LINE)
                    draw.text((x + 4, yy + g['_ch'] + 2), short(g, g['labels'][c]), font=font, fill=PALE)
                if o.get('pick') or o.get('eye'):
                    draw.rectangle([x0, yy - 1, x0 + g['_w'] - 1, yy + g['_ch']], outline=BLUE if o.get('eye') else GREEN if g['cured'] else RED)
                yy += g['_ch'] + LABEL
        y += h
    built = [g for g in gs if g['_pick']['way'] == 'A' and g['cured']]
    moved = [g for g in gs if g['_pick']['way'] == 'C' and g['cured']]
    not_cured = [g for g in gs if not g['cured']]
    said = ', '.join(str(n) for n in sorted({g['land'] for g in gs}))
    lines = [f"Of {len(gs)} giants (lands {said}), the recovery of the ADDED attack into the opening the loop plays after it, IN EVERY ORDER ITS PAINTED KEYS CAN BE LAID. "
             f"The cells are the dev page's AS BUILT (src/world/bodies/big/dev/dev.ts, giants, intoKeys; still.mjs --into-all): the body alone on the strips' ground, laid by the game's painter through the page's sink at the wide window's pixels "
             f"({gs[0]['pxPerL']:.2f} px a L), each pixel {TIMES[zoom]}. NO RULES AND NO SCENE. NO PICTURE IS MADE AND NO CODE OF THE GAME DRAWS C: THIS SHEET LAYS THE PAGE'S CELLS AS BUILT IN C'S ORDER.",
             "A: as built, every key of the recovery, then the opening. C, k KEPT: the recovery's first k keys, the opening, then the keys left out as the opening closes, into the walk (the cards' own order: down, held, up). "
             "OVER: how many rows the last key laid before the opening stands higher than the highest cell of the opening (HIGH: from the highest pixel drawn in a cell down to the lowest drawn in any cell of that giant).",
             f"THE SHEET'S PICK (framed; this sheet's own line, no rule of the game, and the eye rules after it): the order keeping the most keys before the opening whose OVER is no more than {round(100 * TOL)} percent of the walk's HIGH. "
             f"As built stands: {', '.join(g['name'] for g in built) or 'none'}. Another order: {', '.join(g['name'] + ' (' + str(g['_pick']['kept']) + ' kept)' for g in moved) or 'none'}. "
             f"BY THE MEASURE NOT CURED BY THE ORDER (red): {', '.join(g['name'] for g in not_cured) or 'none'}.",
             *([] if not any(g['_eye'] for g in gs) else ["MY EYE RULES OTHERWISE THAN THE MEASURE (framed blue; STATED; HIGH reads the top of all that is drawn, a ram or a lance held upright with the body): "
                                                         + '; '.join(f"{g['name']}, {g['_eye']['way']}, {g['_eye']['kept']} kept" for g in gs if g['_eye']) + '.']),
             f"THE PACK is a private one made under out/ from this tree's parts ({f['pack']}) by the game's own packer.",
             *[m.strip() for m in more.split('|') if m.strip()],
             f'A WORKING LOOK: nothing here is called finished. This tree was made from main {main}.']
    done = S.legend(out, f"Dusk Knight - WORK IN PROGRESS - The giants of lands {said}: the added attack's recovery into the opening, every order of its painted keys", lines)
    tag = '-'.join(str(n) for n in sorted({g['land'] for g in gs}))
    title = (f"Dusk Knight - Work In Progress - The giants of lands {' and '.join(str(n) for n in sorted({g['land'] for g in gs}))} the added attack's recovery into the opening in every order of its painted keys, "
             f"the dev page's cells laid by the sheet, {zoom}00 percent of the wide window, main {main[:8]} - {done.width}x{done.height}.jpg")
    proof = os.path.join(SRC, part, 'proof')
    size_b = S.write(done, os.path.join(proof, title))
    json.dump({'sheet': title, 'bytes': size_b, 'sha256': A.sha(os.path.join(proof, title)), 'main': main, 'tree': S.tree(), 'pack': f['pack'], 'eachPixelTimes': zoom, 'tolShareOfTheWalk': TOL,
               'giants': [{'look': g['look'], 'name': g['name'], 'land': g['land'], 'card': g['card'], 'keys': g['keys'], 'high': g['high'], 'labels': g['labels'], 'walk': g['walk'],
                           'orders': [{k: v for k, v in o.items()} for o in g['orders']], 'pick': {'way': g['_pick']['way'], 'kept': g['_pick']['kept']}, 'eye': None if g['_eye'] is None else {'way': g['_eye']['way'], 'kept': g['_eye']['kept']}, 'curedByTheOrder': g['cured'], 'sha256': g['sha256']} for g in gs],
               'asBuiltStands': [g['look'] for g in built], 'anotherOrder': [g['look'] for g in moved], 'notCuredByTheOrder': [g['look'] for g in not_cured],
               'factsSha256': A.sha(os.path.join(root, 'FACTS-fight0.json'))},
              open(os.path.join(proof, f'INTO-WAYS-{tag}.json'), 'w'), indent=1)
    print(title, size_b)


if __name__ == '__main__':
    v = sys.argv
    lands, zoom, columns, eye = [], 1, 2, {}
    for w in v[5:]:
        if w.startswith('lands='):
            lands = [int(n) for n in w[6:].split('+')]
        elif w.startswith('eye='):
            eye = {e.split(':')[0]: int(e.split(':')[1]) for e in w[4:].split('+') if e}
        elif w.startswith('times='):
            zoom = int(w[6:])
        elif w.startswith('columns='):
            columns = int(w[8:])
    sheet(v[1], v[2], v[3], v[4], lands, zoom, columns, eye)
