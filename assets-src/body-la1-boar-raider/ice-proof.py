#!/usr/bin/env python3
"""The proof of the ice block over a frozen body, of what a hit lays under the player's `flashing`, and of the
veteran ring after the ruling (proof/), from the stills that src/world/bodies/dev/still.mjs --frozen wrote
under out/work/bodies/ (FROZEN.json).

Run: node src/world/bodies/dev/still.mjs --seed <seed> --frozen <second> --meet --within <seconds>
     python3 assets-src/body-la1-boar-raider/ice-proof.py <path of the approved FX4-6 picture>

Two sheets (JPEG, quality 92) on a dark ground, both at the four windows (wide, iPad, upright phone, sideways
phone), every cut at 100 percent (the window's own pixels) unless it is said:

1. The ice. A row a window: the level cut round the body the rules hold frozen with the painter on (the ice
   block), the same tick with it off (the scene's stand-in), then each of the four painted bodies alone at
   this window's px a L in six moments: walking, frozen, frozen and hit, then a hit under each word of
   `flashing`: on (the white shape), reduced (the dark tint), off (nothing). Under the rows the wide window's
   level cut and the two regulars' moments again at 300 and 400 percent (nearest pixel), beside a cut of the
   approved Frost attack (FX4-6) at its own size: no approved picture shows a frozen body, so it stands there
   for the colour and the pointed form of the frost alone, at no size of the game.
2. The ring. A row a window: each elite as a veteran, by the letter of LR202 (the lines scaled by the window's
   width) and as ruled (a phone held sideways is the upright phone's screen), then both at 300 percent.

The level cut is the page's own framing, not a size of the game: FRAME_W by FRAME_H L round the point the
painter was handed, lifted by LIFT L. No size is typed: the pixels a L and the handed point are read from
FROZEN.json. The pictures hold no word.
"""
import json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
lp = __import__('level-proof')
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
from differ import must_differ, said, cells  # noqa: E402
ROOT, OUT, PAD = lp.ROOT, lp.OUT, lp.PAD
WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways']
BODIES = ['boar-raider', 'gargoyle-hound', 'boar-raider-elite', 'gargoyle-hound-elite']
# the page's own framing of a level cut, in L
FRAME_W, FRAME_H, LIFT = 6.0, 4.0, 0.5
ZOOM_LEVEL, ZOOM_STRIP = 3, 4
ZOOM_RING = 3   # the ring's sheet at 400 percent ran over 3 MB under its legend: the 100 percent strip, each pixel 3 by 3
DARK = (20, 20, 20)
# the cut of the approved Frost attack that holds its frost: shares of the picture (left, top, right, bottom)
FROST = (0.47, 0.06, 0.86, 0.80)


def row_of(parts, pad=PAD):
    row = Image.new('RGB', (sum(p.width for p in parts) + pad * (len(parts) + 1), max(p.height for p in parts) + 2 * pad), DARK)
    x = pad
    for p in parts:
        row.paste(p, (x, pad + (row.height - 2 * pad - p.height) // 2))
        x += p.width + pad
    return row


def column_of(parts, pad=PAD):
    col = Image.new('RGB', (max(p.width for p in parts), sum(p.height for p in parts) + pad * (len(parts) - 1)), DARK)
    y = 0
    for p in parts:
        col.paste(p, (0, y))
        y += p.height + pad
    return col


def sheet_of(rows):
    sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), DARK)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    return sheet


def cut(still, zoom=1):
    at, px = still['at'], lp.S.camera(still)['pxPerL']
    w, t = round(FRAME_W * px), round(FRAME_H * px)
    x, y = round(at['px'] - w / 2), round(at['py'] - LIFT * px - t / 2)
    im = Image.open(os.path.join(ROOT, still['file'])).convert('RGB')
    x, y = max(0, min(x, im.width - w)), max(0, min(y, im.height - t))
    im = im.crop((x, y, x + w, y + t))
    return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def strip(window, body, what, zoom):
    return Image.open(os.path.join(OUT, f'strip-{window}-{body}-{what}-{zoom}x.png')).convert('RGB')


def zoomed(im, k):
    """The strip itself, each pixel k by k (nearest pixel): the page writes its own zooms at 1 and 4 only."""
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def main():
    frozen = json.load(open(os.path.join(OUT, 'FROZEN.json')))
    level = {(s['window'], s['painter']): s for s in frozen['stills'] if 'painter' in s}
    missing = [w for w in WINDOWS if (w, 'on') not in level]
    if missing:
        raise SystemExit(f"FROZEN.json holds no frozen body in: {', '.join(missing)}")
    # THE PROOF (the lead, Dec 3, 2026, 11:34 PM MT): what the sheet sets side by side is not one still twice.
    # The level's cut with the painter on and off; and in each strip of a body its six moments in the page's order
    # (as it walks, frozen, frozen and hit, hit under flashing on, reduced, off): each differs from the one before.
    MOMENTS = ['walking', 'frozen', 'frozen and hit', 'hit, flashing on', 'hit, flashing reduced', 'hit, flashing off']
    for w in WINDOWS:
        must_differ(cut(level[(w, 'on')]), cut(level[(w, 'off')]), f'ice, {w}: the frozen body in the level, painter on and off')
        for b in BODIES:
            c = cells(strip(w, b, 'ice', 1), len(MOMENTS))
            for i in range(1, len(MOMENTS)):
                must_differ(c[i - 1], c[i], f'ice, {w}, {b}: {MOMENTS[i - 1]} and {MOMENTS[i]}')
    rows = []
    for w in WINDOWS:
        rows.append(row_of([
            cut(level[(w, 'on')]), cut(level[(w, 'off')]),
            column_of([strip(w, b, 'ice', 1) for b in BODIES[:2]]),
            column_of([strip(w, b, 'ice', 1) for b in BODIES[2:]]),
        ]))
    ref = Image.open(sys.argv[1]).convert('RGB')
    frost = ref.crop(tuple(round(s * (ref.width if i % 2 == 0 else ref.height)) for i, s in enumerate(FROST)))
    big = cut(level[('wide', 'on')], ZOOM_LEVEL)
    frost.thumbnail((frost.width, big.height), Image.LANCZOS)
    rows.append(row_of([frost, big, column_of([strip('wide', b, 'ice', ZOOM_STRIP) for b in BODIES[:2]])]))
    first = level[('wide', 'on')]
    ride = {'round': 'the round rider', 'meet': 'the meeting rider'}[first['rider']] + (' kept alive' if first['keptAlive'] else '')
    lp.save(sheet_of(rows), f"Ice block over a frozen body by code in the four windows, painter on and off, each body frozen, hit and under each flashing, wide at {ZOOM_LEVEL}00 and {ZOOM_STRIP}00 beside FX4-6, seed {frozen['seed']}, {ride}", legend=[
        "ROWS 1 to 4, top to bottom: " + ', '.join(f"{lp.S.WINDOWS[w]} ({lp.S.scale([level[(w, 'on')]])}; tick {level[(w, 'on')]['tick']})" for w in WINDOWS) + ', each at 100 percent of its window.',
        f"COLUMNS of rows 1 to 4, left to right: a cut of the game's own window in the level round a frozen body ({FRAME_W:g} by {FRAME_H:g} lengths of the cut's own frame), painter on; the same cut at the same tick, painter off (the scene's stand-in); then the body alone on the dev page's flat ground, a strip a body: Boar Raider over Gargoyle Hound, then Boar Raider elite over Gargoyle Hound elite.",
        "EACH STRIP, left to right, six moments: " + '; '.join(MOMENTS) + " (the three words of the player's setting for flashing).",
        f"ROW 5: the frost of the approved picture FX4-6 (NOT BUILT; a cut of it, scaled to the row's height: its ice is larger and bluer than the built block); the wide window's cut, painter on, at {ZOOM_LEVEL}00 percent, nearest pixel; the two regulars' strips of the wide window at {ZOOM_STRIP}00 percent.",
        "MEASURED before this sheet was written (body-common/differ.py): in every window the cut with the painter on and off are not one picture, and in every strip each moment differs from the one before it.",
        "BUILT: all but the cut of FX4-6: the ice block is drawn by code over the game's own frames of this tree; the level's cuts are the game's own window (the knight is the scene's stand-in).",
    ])

    # the ring by the letter of LR202 (laid by the proof page's hand: it is built nowhere since the manager's
    # ruling, work/manager/BUILD-46.md, 12 (b)) and as built (the rim's own widths in every window): the letter
    # gives the built widths on the upright phone alone, so in the three other windows the two MUST differ; on
    # the upright phone the measure is said, and THE SAME PICTURE is the right answer
    for w in WINDOWS:
        for b in BODIES[2:]:
            pair = (strip(w, b, 'ring-letter', 1), strip(w, b, 'ring-ruled', 1))
            what = f'veteran ring, {w}, {b}: by the letter and as built'
            (said if w == 'phoneUpright' else must_differ)(*pair, what)
    rows = []
    for w in WINDOWS:
        ones = [strip(w, b, f'ring-{how}', 1) for b in BODIES[2:] for how in ('letter', 'ruled')]
        rows.append(row_of([*ones, *[zoomed(strip(w, BODIES[2], f'ring-{how}', 1), ZOOM_RING) for how in ('letter', 'ruled')]]))
    lp.save(sheet_of(rows), f"Veteran ring in the four windows, each elite by the letter of LR202 then as built, the Boar Raider elite again at {ZOOM_RING}00 percent", legend=[
        "ROWS, top to bottom: " + ', '.join(lp.S.WINDOWS[w] for w in WINDOWS) + ", each at 100 percent of its window, the body alone on the dev page's flat ground.",
        f"COLUMNS, left to right: Boar Raider elite as a veteran with its ring by the letter of LR202 (the ring's width by the screen's width; NOT BUILT, laid by the proof page's hand); the same as built (the rim's own widths in every window: work/manager/BUILD-46.md, 12 (b)); Gargoyle Hound elite by the letter; as built; then the Boar Raider elite's two again at {ZOOM_RING}00 percent, nearest pixel.",
        "MEASURED before this sheet was written (body-common/differ.py): in the wide window, on the iPad and on the sideways phone the letter's ring and the built ring are not one picture; on the upright phone the letter gives the built widths, and there the same picture twice is the right answer.",
        "BUILT: every figure as built: the game's own frames of this tree, the ring drawn by code. NOT BUILT: the ring by the letter.",
    ])


if __name__ == '__main__':
    main()
