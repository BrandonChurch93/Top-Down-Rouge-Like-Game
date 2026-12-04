#!/usr/bin/env python3
"""The proof of an elite's attack card as the level plays it (proof/), from the stills that
src/world/bodies/dev/still.mjs --act wrote under out/work/bodies/ (ACT.json) and the approved picture of the
elite versions.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --act <second> --cuts <cuts> --meet (or --cross) --part <this part>
     python3 assets-src/<the part>-elite/act-proof.py <approved EN27 sheet>

One sheet (JPEG, quality 92) on a dark ground. A row a window that ACT.json holds (wide, iPad, upright phone,
sideways phone) at 100 percent (the window's own pixels): the approved elite of EN27 at the Elite's drawn
length in that window's pixels (proof.py's own cut of it), then the level cut round the body at every moment
the tool stilled, in the order of the rules: the first moment with the painter off (the stand-in), then with
it on: each cut's tell at its middle and on its last tick, its strike on its first tick and at its middle, its
recovery at its middle. Under the rows the wide window's moments again at 300 percent (nearest pixel), a row a
cut. Every still is the game's own picture of that tick: the knight, the ground, the others and the marks of
the scene are in it as they stood.

The cut is the page's own framing, not a size of the game: FRAME_W and FRAME_H body lengths round a middle
LIFT of a length above the point the painter was handed (the body stands on that point). No size is typed:
the pixels a L and the handed point are read from ACT.json, the length from this part's part.json. The
picture holds no word.
"""
import importlib.util, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))


def module(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


D = module('death-proof')
P = D.P
# the page's own framing of a cut, in lengths of the body
FRAME_W, FRAME_H, LIFT = 2.2, 2.0, 0.45
DARK = (20, 20, 20)


def cut(still, zoom):
    h = still['handed']
    size = P.PART['size']['L'] * P.S.camera(still)['pxPerL']
    w, t = round(FRAME_W * size), round(FRAME_H * size)
    x, y = round(h['px'] - w / 2), round(h['py'] - LIFT * size - t / 2)
    im = Image.open(os.path.join(P.ROOT, still['file'])).convert('RGB').crop((x, y, x + w, y + t))
    return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def main():
    act = json.load(open(os.path.join(P.OUT, 'ACT.json')))
    stills = [s for s in act['stills'] if s['part'] == P.PART['part']]
    if not stills:
        raise SystemExit(f"ACT.json holds no still of {P.PART['part']}: run still.mjs --act with --part {P.PART['part']}")
    ref = P.approved(sys.argv[1])
    upright = 'heightPx' in P.SPEC['reference']
    rows, cuts, got = [], max(s['cut'] for s in stills), {}
    for window in P.LABELS:
        own = [s for s in stills if s['window'] == window]
        if not own:
            continue
        tiles = [cut(s, 1) for s in own]
        # the proof that the pair's stills are not one still again (body-common/differ.py): each differs from the one before
        for i in range(1, len(tiles)):
            D.differ.must_differ(tiles[i - 1], tiles[i], f'{D.NAMES[P.SHORT]}, {window}: still {i} and still {i + 1} of the pair')
        r = P.beside(ref, own[0], DARK, got)
        cell = Image.new('RGB', (r.width + 2 * P.PAD, tiles[0].height), DARK)
        cell.paste(r, (P.PAD, (cell.height - r.height) // 2), r)
        rows.append(D.row_of([cell, *tiles], DARK))
    for c in range(1, cuts + 1):
        big = [cut(s, P.ZOOM) for s in stills if s['window'] == 'wide' and s['cut'] == c and s['painter'] == 'on']
        if big:
            rows.append(D.row_of(big, DARK))
    first = stills[0]
    card = first['card'].split(',')[0]
    # the ride is named on the sheet's name (the picture holds no word): what ACT.json says of the page's rider
    ride = {'round': 'the round rider', 'meet': 'the meeting rider', 'cross': 'the crossing rider'}[act['rider']] + (' kept alive' if act['keptAlive'] else '')
    P.save(D.sheet_of(rows, DARK), f"{D.NAMES[P.SHORT]} plays its {card} in the level, {cuts} cut{'s' if cuts > 1 else ''} as the rules say them, beside EN27 at the game size, 100 percent and wide at 300, seed {act['seed']} from tick {first['since']}, {ride}", [
        P.S.act_rows(stills, f"; under them the wide window's cuts again at {P.ZOOM}00 percent, nearest pixel, a row a cut of the pair, painter on"),
        P.legend_first(got),
        f"COLUMNS after the first figure, left to right ({ride}): {P.S.act_columns(stills)}. MEASURED before this sheet was written: in every row each still differs from the one before it (body-common/differ.py).",
        P.S.LEVEL,
    ])


if __name__ == '__main__':
    main()
