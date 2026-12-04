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
   width) and as ruled (a phone held sideways is the upright phone's screen), then both at 400 percent.

The level cut is the page's own framing, not a size of the game: FRAME_W by FRAME_H L round the point the
painter was handed, lifted by LIFT L. No size is typed: the pixels a L and the handed point are read from
FROZEN.json. The pictures hold no word.
"""
import json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
lp = __import__('level-proof')
ROOT, OUT, PAD = lp.ROOT, lp.OUT, lp.PAD
WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways']
BODIES = ['boar-raider', 'gargoyle-hound', 'boar-raider-elite', 'gargoyle-hound-elite']
# the page's own framing of a level cut, in L
FRAME_W, FRAME_H, LIFT = 6.0, 4.0, 0.5
ZOOM_LEVEL, ZOOM_STRIP = 3, 4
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
    at, px = still['at'], still['pxPerL']
    w, t = round(FRAME_W * px), round(FRAME_H * px)
    x, y = round(at['px'] - w / 2), round(at['py'] - LIFT * px - t / 2)
    im = Image.open(os.path.join(ROOT, still['file'])).convert('RGB')
    x, y = max(0, min(x, im.width - w)), max(0, min(y, im.height - t))
    im = im.crop((x, y, x + w, y + t))
    return im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)


def strip(window, body, what, zoom):
    return Image.open(os.path.join(OUT, f'strip-{window}-{body}-{what}-{zoom}x.png')).convert('RGB')


def main():
    frozen = json.load(open(os.path.join(OUT, 'FROZEN.json')))
    level = {(s['window'], s['painter']): s for s in frozen['stills'] if 'painter' in s}
    missing = [w for w in WINDOWS if (w, 'on') not in level]
    if missing:
        raise SystemExit(f"FROZEN.json holds no frozen body in: {', '.join(missing)}")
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
    lp.save(sheet_of(rows), f"Ice block over a frozen body by code in the four windows, painter on and off, each body frozen, hit and under each flashing, wide at {ZOOM_LEVEL}00 and {ZOOM_STRIP}00 beside FX4-6, seed {frozen['seed']}, {ride}")

    rows = []
    for w in WINDOWS:
        ones = [strip(w, b, f'ring-{how}', 1) for b in BODIES[2:] for how in ('letter', 'ruled')]
        rows.append(row_of([*ones, *[strip(w, BODIES[2], f'ring-{how}', ZOOM_STRIP) for how in ('letter', 'ruled')]]))
    lp.save(sheet_of(rows), f"Veteran ring by the screen in the four windows, each elite by the letter of LR202 then as ruled, the Boar Raider elite again at {ZOOM_STRIP}00 percent")


if __name__ == '__main__':
    main()
