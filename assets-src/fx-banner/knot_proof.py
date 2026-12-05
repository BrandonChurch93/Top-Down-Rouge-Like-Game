#!/usr/bin/env python3
"""THE PENNANTS IN A KNOT, ONE CURE ON A SHEET, NOTHING OF IT BUILT (the lead's order of Dec 5, 2026, 2:05 AM
MT: "pennants in a knot reading as white clutter (offer one cure on a sheet, nothing built, with your pick)").
The game's own pennant (src/world/effects/status.ts, rallyPennant) over the bodies the Rally would link, at
rest, as the game lays it and under the cure's words (src/world/effects/dev/banner.ts, pennantWith: the game's
painter line for line with its words handed in; tests/world/effects/pennant-dev.test.ts holds the two together).

Run from the repository's root, a window at a time (the stills first):
    node src/world/effects/dev/still.mjs --windows <window> --replay <a stored ride> --banner <tick> --sets march:octagon:game:warm --shares 0.5 --at <x,y> --pennant --gamepennant --pennantcure <name>=<word>:<n>,... --out out/work/knot_<window>
    python3 assets-src/fx-banner/knot_proof.py <cure's name> --main <main's short sha> wide:<tick> phoneUpright:<tick>

THE SCRIPT PROVES, on the drawn stills against the same tick with no pennant, before it writes the sheet:
  - the three stills of a window (none, the game's, the cure's) are not equal pixel for pixel, two by two;
  - under the cure every linked body still wears a pennant: paint is found in the box over its own top line;
  - the cure lays less pale paint than the game's pennant does (the pixels a pennant changed that stand paler
    than PALE of 255 in the still), and the numbers of both are said.
One PNG into proof/ and the numbers into proof/knot-<cure>-measured.json. Nothing is repainted.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted
PALE = 190           # of 255, the mean of a pixel's channels: at or over it a pennant's pixel counts as pale paint
SIDE, UP = 2.0, 4.0  # body radii: the box over a body's own top line in which paint of its pennant must be found
WORN = 20            # px: at least this much paint in that box, or the body wears none
ZOOM, PAD, BG, INK, DIM = 3, 20, (24, 24, 28), (236, 236, 230), (170, 170, 164)
NAMES = {'wide': 'WIDE 1920x1080', 'ipad': 'IPAD 2048x1536', 'phoneSideways': 'SIDEWAYS PHONE 2556x1179', 'phoneUpright': 'UPRIGHT PHONE 1179x2556'}
LINE = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def measure(still, bare, over):
    paint = np.abs(still.astype(int) - bare.astype(int)).sum(axis=2) > SEEN
    pale = paint & (still.mean(axis=2) >= PALE)
    _, n = ndimage.label(paint, structure=np.ones((3, 3)))
    worn, highs = 0, []
    h, w = paint.shape
    for b in over:
        r = b['rPx']
        x0, x1 = int(max(0, b['px'] - SIDE * r)), int(min(w, b['px'] + SIDE * r))
        y0, y1 = int(max(0, b['py'] - r - UP * r)), int(min(h, b['py'] - r))
        part = paint[y0:y1, x0:x1]
        if part.sum() >= WORN:
            worn += 1
            ys = np.nonzero(part.any(axis=1))[0]
            highs.append(int(ys.max() - ys.min() + 1))
    ys, xs = np.nonzero(paint)
    box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(xs) else None
    return {'paintPx': int(paint.sum()), 'palePx': int(pale.sum()), 'pieces': int(n), 'worn': worn, 'box': box}


def main():
    cure = sys.argv[1]
    args = [a for a in sys.argv[2:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1] if '--main' in sys.argv else 'UNKNOWN'
    stills = sys.argv[sys.argv.index('--stills') + 1] if '--stills' in sys.argv else 'knot'   # the stills' folders, out/work/<this>_<window>
    out, rows, words = {}, [], None
    for arg in args:
        window, tick = arg.split(':')[0], int(arg.split(':')[1])
        folder = os.path.join(ROOT, 'out', 'work', f'{stills}_{window}')
        facts = json.load(open(os.path.join(folder, f'ban-{window}.json')))
        fact = next(f for f in facts if f.get('cure') == cure and f['tick'] == tick)
        over, words = fact['over'], fact['words']
        pic = lambda what: np.asarray(Image.open(os.path.join(folder, f'ban-{window}-t{tick}-{what}.png')).convert('RGB'))
        bare, now, cured = pic('bare'), pic('gamepennant-rest'), pic(f'pennantcure-{cure}')
        # THE PROOFS
        for a, b, said in ((bare, now, 'none|game'), (bare, cured, 'none|cure'), (now, cured, 'game|cure')):
            assert (a != b).any(), (window, 'two stills set side by side are equal pixel for pixel', said)
        m_now, m_cure = measure(now, bare, over), measure(cured, bare, over)
        assert m_now['worn'] == len(over), (window, 'a linked body wears no pennant of the game\'s', m_now['worn'], len(over))
        assert m_cure['worn'] == len(over), (window, 'under the cure a linked body wears no pennant', m_cure['worn'], len(over))
        assert m_cure['palePx'] < m_now['palePx'], (window, 'the cure lays no less pale paint than the game\'s pennant', m_cure['palePx'], m_now['palePx'])
        m = {'tick': tick, 'pxPerL': fact['pxPerL'], 'bodies': len(over), 'replay': fact.get('replay'), 'game': m_now, 'cure': m_cure, 'paleShare': round(m_cure['palePx'] / m_now['palePx'], 3), 'paintShare': round(m_cure['paintPx'] / m_now['paintPx'], 3), 'unlikePx': int((now != cured).any(axis=2).sum()), 'main': main_sha}
        out[window] = m
        rows.append((window, m, bare, now, cured))
        print(window, json.dumps(m))
    CW, CH = 240, 200
    f, small = font(20), font(16)
    head = 150
    cellW = CW * ZOOM
    sheet = Image.new('RGB', (PAD + 3 * (cellW + PAD), head + len(rows) * (CH * ZOOM + CH + 100 + PAD) + 20), BG)
    d = ImageDraw.Draw(sheet)
    said_words = ', '.join(f'{k} {v:g}' for k, v in words.items())
    d.text((PAD, PAD), f'The pennants of linked bodies in a knot: the game\'s pennant and ONE CURE ("{cure}": {said_words}; the other words the game\'s). A sheet, nothing built. Seed 20261202, main {main_sha}.', font=f, fill=INK)
    d.text((PAD, PAD + 30), 'The game\'s own painter under other words, at rest, over the bodies the Rally would link at this tick of a stored ride (the dev page\'s stand-in of the seam). Enlarged 3 times by whole pixels and at 100 percent; nothing repainted.', font=small, fill=INK)
    d.text((PAD, PAD + 54), f'MEASURED on these stills by the script against the same tick with no pennant: the three differ pixel for pixel; every linked body wears a pennant in both; pale paint = a pennant\'s pixels at or over {PALE} of 255.', font=small, fill=INK)
    d.text((PAD, PAD + 78), LINE, font=small, fill=DIM)
    for i, label in enumerate(('no pennant', 'the game\'s pennant (FX 34)', f'the cure "{cure}"')):
        d.text((PAD + i * (cellW + PAD), head - 30), label, font=small, fill=INK)
    for j, (window, m, bare, now, cured) in enumerate(rows):
        y = head + j * (CH * ZOOM + CH + 100 + PAD)
        b = m['game']['box']
        cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2 + 20
        x0, y0 = max(0, min(bare.shape[1] - CW, cx - CW // 2)), max(0, min(bare.shape[0] - CH, cy - CH // 2))
        for i, (arr, key) in enumerate(((bare, None), (now, 'game'), (cured, 'cure'))):
            x = PAD + i * (cellW + PAD)
            im = Image.fromarray(arr[y0:y0 + CH, x0:x0 + CW])
            sheet.paste(im.resize((CW * ZOOM, CH * ZOOM), Image.NEAREST), (x, y))
            sheet.paste(im, (x, y + CH * ZOOM + 8))
            if key is None:
                said = [f'{NAMES.get(window, window)}, tick {m["tick"]}, {m["pxPerL"]:.1f} px a L', f'{m["bodies"]} linked bodies']
            else:
                g = m[key]
                said = [f'pale paint {g["palePx"]} px, all paint {g["paintPx"]} px, in {g["pieces"]} pieces', f'{g["worn"]} of {m["bodies"]} bodies wear one' + ('' if key == 'game' else f'; {m["paleShare"] * 100:.0f} percent of the game\'s pale paint')]
            for k, line in enumerate(said):
                d.text((x + CW + 12, y + CH * ZOOM + 14 + k * 24), line, font=small, fill=INK)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    what = f'Pennants in a knot the game and one cure {cure} nothing built - {len(rows)} windows - main {main_sha}'
    path = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.png')
    sheet.save(path, optimize=True)
    size = os.path.getsize(path)
    assert size <= 3_000_000, size
    json.dump({'cure': cure, 'words': words, 'windows': out}, open(os.path.join(HERE, 'proof', f'knot-{cure}-measured.json'), 'w'), indent=1)
    print(os.path.relpath(path, ROOT), size)


if __name__ == '__main__':
    main()
