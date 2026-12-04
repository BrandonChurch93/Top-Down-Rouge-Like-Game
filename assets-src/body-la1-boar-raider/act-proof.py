#!/usr/bin/env python3
"""The proof of a regular's attack card as the level plays it (proof/), from the stills that
src/world/bodies/dev/still.mjs --act wrote under out/work/bodies/ (ACT.json) and the approved EN1 sheet.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --act <second> --part <this part>
     python3 assets-src/<the part>/act-proof.py <path of the approved EN1 sheet>

One sheet (JPEG, quality 92) on a dark ground. A row a window that ACT.json holds (wide, iPad, upright phone,
sideways phone) at 100 percent (the window's own pixels): the approved body of EN1 at the plan's drawn length
in that window's pixels (proof.py's own cut of it), then the level cut round the body at every moment the tool
stilled, in the order of the rules: the first moment with the painter off (the stand-in), then with it on: the
tell at its middle and on its last tick, the strike on its first tick and at its middle, the recovery at its
middle. Under the rows the wide window's moments again at 300 percent (nearest pixel). Every still is the
game's own picture of that tick: the knight, the ground, the others and the marks of the scene are in it as
they stood.

The cut is the page's own framing, not a size of the game: FRAME body lengths square, round a middle LIFT of a
length above the point the painter was handed. No size is typed: the pixels a L and the handed point are read
from ACT.json, the length from the plan's table (proof.py's plan_sizes). The picture holds no word.
"""
import json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof as P  # noqa: E402

lp = __import__('level-proof')
OUT, PAD = lp.OUT, lp.PAD
PART = os.path.basename(HERE)
# the page's own framing of a cut, in lengths of the body
FRAME, LIFT = 4.0, 0.3
ZOOM = 3
DARK = (20, 20, 20)
# this body's own: its name, its approved key, the cut of it, and which side the plan's length is
UPRIGHT = True
NAME, KEY, REF, LONG = 'Boar Raider', 'EN1-1', P.en1_1, lambda im: im.height


def cut(still, length, zoom):
    h = still['handed']
    size = length * lp.S.camera(still)['pxPerL']
    w = round(FRAME * size)
    x, y = round(h['px'] - w / 2), round(h['py'] - LIFT * size - w / 2)
    im = Image.open(os.path.join(P.ROOT, still['file'])).convert('RGB').crop((x, y, x + w, y + w))
    return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def row_of(parts):
    row = Image.new('RGB', (sum(p.width for p in parts) + PAD * (len(parts) + 1), max(p.height for p in parts) + 2 * PAD), DARK)
    x = PAD
    for p in parts:
        row.paste(p, (x, PAD + (row.height - 2 * PAD - p.height) // 2), p if p.mode == 'RGBA' else None)
        x += p.width + PAD
    return row


def main():
    act = json.load(open(os.path.join(OUT, 'ACT.json')))
    stills = [s for s in act['stills'] if s['part'] == PART]
    if not stills:
        raise SystemExit(f'ACT.json holds no still of {PART}: run still.mjs --act with --part {PART}')
    ref = REF(sys.argv[1])
    length, _ = P.plan_sizes()
    rows, got = [], {}
    for window in ('wide', 'ipad', 'phoneUpright', 'phoneSideways'):
        own = [s for s in stills if s['window'] == window]
        if not own:
            continue
        tiles = [cut(s, length, 1) for s in own]
        # the proof that the attack's stills are not one still again (body-common/differ.py): each differs from the one before
        for i in range(1, len(tiles)):
            lp.must_differ(tiles[i - 1], tiles[i], f'{NAME}, {window}: still {i} and still {i + 1} of the attack')
        fig, px = lp.S.at_length(ref, length * lp.S.camera(own[0])['pxPerL'], UPRIGHT, DARK, f'{NAME}, {window}, {KEY}')
        got[window] = (px, length * lp.S.camera(own[0])['pxPerL'])
        rows.append(row_of([fig, *tiles]))
    big = [cut(s, length, ZOOM) for s in stills if s['window'] == 'wide' and s['painter'] == 'on']
    if big:
        rows.append(row_of(big))
    sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), DARK)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    first = stills[0]
    lp.save(sheet, f"{NAME} plays its {first['card'].split(',')[0]} in the level as the rules say it, beside {KEY} at the game size, 100 percent and wide at 300, seed {act['seed']} from tick {first['since']}", legend=[
        lp.S.act_rows(stills, f"; under them the wide window's stills, painter on, again at {ZOOM}00 percent, nearest pixel"),
        f"FIRST FIGURE OF EACH ROW AT 100 PERCENT, NOT BUILT: {KEY} of the approved picture EN1, cut to its paint and scaled so that its painted height, from its outermost painted pixel to its outermost, is the plan's drawn length {length} L in that window. MEASURED on the figure as it lies here: "
        + ', '.join(f'{lp.S.WINDOWS[w]} {a} px for {b:.1f} px' for w, (a, b) in got.items()) + ". The built body's edges and shadow lie outside its own length.",
        f"COLUMNS after the first figure, left to right: {lp.S.act_columns(stills)}. MEASURED before this sheet was written: in every row each still differs from the one before it (body-common/differ.py).",
        lp.S.LEVEL,
    ])


if __name__ == '__main__':
    main()
