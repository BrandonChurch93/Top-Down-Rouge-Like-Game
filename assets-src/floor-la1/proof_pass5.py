#!/usr/bin/env python3
"""assets-src/floor-la1/proof_pass5.py: the proof sheet of floor pass 5 (the lead's word of Dec 3, 2026, 1:58 PM MT:
"the floor's paving and worn earth beside LA1 by layout and look.ts first, with no new take"), JPEG of quality
92, at most 3 MB, into assets-src/floor-la1/proof/.

  python3 tests/world/floors/floor_pixels.py --out <renders>      the floor alone, drawn from the layouts
  node tests/world/floors/dev/courtyard-still.mjs --windows wide --toward 0,1 --share 0.5 --out out/work/floors/courtyard/wide
  python3 assets-src/floor-la1/proof_pass5.py --renders <renders> --before <the floor of pass 4> --rev "main 470a8a74"

`--before` is the picture `wide-far-high.png` that floor_pixels.py drew at FLOOR 6 (918f8fa0, whose floor is pass
4's); this tree cannot draw it any more. Rows on a pale ground: the field at the game's size beside LA1 scaled
to it and beside pass 4; the wear and the slabs at 300%; the real level (the floors' own ride of the Walled
Courtyard, tests/world/floors/dev/courtyard.ts, through the app's door; no committed replay is ridden); and
what look_measure.py reads on LA1's meadow and on both passes, as it reads them when the sheet is made. A
sheet over 3 MB is made again with smaller boxes, never at a lower quality.
"""
import io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proof import approved, font, fit, HERE, ROOT, QUALITY, MOST   # noqa: E402
import look_measure                                                 # noqa: E402

RENDERS = sys.argv[sys.argv.index('--renders') + 1]
BEFORE = sys.argv[sys.argv.index('--before') + 1]
REV = sys.argv[sys.argv.index('--rev') + 1]
COURTYARD = os.path.join(ROOT, 'out', 'work', 'floors', 'courtyard', 'wide')
PALE, INK = (219, 212, 206), (30, 26, 22)
WIDE_PX_PER_L = look_measure.WIDE_PX_PER_L
LA1_PX_PER_L = look_measure.LA1_PX_PER_L

def piece(im, x, y, w, h):
    x = max(0, min(im.width - w, x)); y = max(0, min(im.height - h, y))
    return im.crop((x, y, x + w, y + h))

def up(im, k, how=Image.NEAREST):
    return im.resize((im.width * k, im.height * k), how)

def reading(name, r):
    return (f'{name}: earth {r["earth"]:.3f} of the pixels, dense {r["dense"]:.3f}, dense earth {tuple(r["dense rgb"])}; '
            f'stone {r["stone"]:.3f}, {tuple(r["stone rgb"])}, its 10th to 90th hundredth {tuple(r["stone p10 p90"][0])} to {tuple(r["stone p10 p90"][1])}; '
            f'hue 30 to 40: {r["hue"]["30-40"]:.3f}, 40 to 50: {r["hue"]["40-50"]:.3f}; grass {tuple(r["grass rgb"])}')

def sheet(bw):
    bh = round(bw * 0.62)
    now = Image.open(os.path.join(RENDERS, 'wide-far-high.png')).convert('RGB')
    before = Image.open(BEFORE).convert('RGB')
    level = Image.open(os.path.join(COURTYARD, 'courtyard-wide-through-the-door.png')).convert('RGB')
    facts = json.load(open(os.path.join(COURTYARD, 'FACTS.json')))
    la1 = approved('LA1')
    k = WIDE_PX_PER_L / LA1_PX_PER_L
    la1_game = la1.resize((round(la1.width * k), round(la1.height * k)), Image.LANCZOS)
    s = bw // 3
    tick = next((f['tick'] for f in facts['stills'] if f.get('kind') != 'stand-ins'), None)
    rows = [
        ('THE FIELD at the game\'s size (the wide window, 80 px a L; one pixel of the game is one pixel here). No new take: the same pictures, by script and layout.', [
            ('approved LA1 scaled to the game\'s size', piece(la1_game, 150, 70, bw, bh)),
            ('pass 5, the floor alone', piece(now, 300, 200, bw, bh)),
            ('pass 5, another place', piece(now, 1100, 460, bw, bh)),
            ('pass 4 (FLOOR 6 918f8fa0), the same ground as the second', piece(before, 300, 200, bw, bh))]),
        ('THE WEAR AND THE SLABS at 300%', [
            ('approved LA1 scaled to the game\'s size', up(piece(la1_game, *CLOSE_LA1, s, round(s * 0.62)), 3)),
            ('pass 5, a group of slabs on its wear', up(piece(now, *CLOSE_NOW, s, round(s * 0.62)), 3)),
            ('pass 5, a row of slabs', up(piece(now, *CLOSE_NOW_2, s, round(s * 0.62)), 3)),
            ('pass 4 (FLOOR 6 918f8fa0)', up(piece(before, *CLOSE_BEFORE, s, round(s * 0.62)), 3))]),
        (f'THE REAL LEVEL on {REV}: the first Walled Courtyard of LA1.3, seed 20261202{"" if tick is None else f", tick {tick}"}, through the app\'s door. My own ride (tests/world/floors/dev/courtyard.ts); no committed replay is ridden.', [
            ('the wide window, whole', fit(level, round(bw * 1.9), round(bw * 1.9 * 9 / 16))),
            ('the same at 100%', piece(level, *LEVEL_AT, round(bw * 2.1) - 8, round(bw * 1.9 * 9 / 16)))]),
    ]
    notes = ['READ by assets-src/floor-la1/look_measure.py at the wide window\'s pixels a L (earth, stone and dense as its head says):',
             reading('approved LA1, its meadow', look_measure.read(look_measure.la1())),
             reading('pass 4, the floor alone', look_measure.read(np.asarray(before))),
             reading('pass 5, the floor alone', look_measure.read(np.asarray(now)))]
    gap, cap, head, edge, line = 8, 24, 34, 16, 24
    W = max(sum(im.width for _, im in boxes) + gap * (len(boxes) - 1) for _, boxes in rows) + 2 * edge
    H = edge + sum(head + cap + max(im.height for _, im in boxes) + gap for _, boxes in rows) + line * len(notes) + gap + edge
    out = Image.new('RGB', (W, H), PALE); d = ImageDraw.Draw(out)
    y = edge
    for title, boxes in rows:
        d.text((edge, y + 4), title, font=font(20), fill=INK); y += head
        x = edge
        for label, im in boxes:
            d.text((x, y + 2), label, font=font(15), fill=INK)
            out.paste(im, (x, y + cap)); x += im.width + gap
        y += cap + max(im.height for _, im in boxes) + gap
    for n in notes:
        d.text((edge, y + 2), n, font=font(15), fill=INK); y += line
    return out

# Where the boxes look, in pixels of the pictures named (chosen by eye on the pictures; no number of the game).
CLOSE_LA1, CLOSE_NOW, CLOSE_NOW_2, CLOSE_BEFORE, LEVEL_AT = (350, 395), (920, 680), (1110, 95), (1110, 225), (300, 200)

def main():
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    bw = 640
    while True:
        im = sheet(bw)
        b = io.BytesIO(); im.save(b, 'JPEG', quality=QUALITY, subsampling=0)
        if b.tell() <= MOST: break
        bw -= 40
    name = f'Dusk Knight - Floor LA1 pass 5 the wear and the paving by script and layout beside LA1 and pass 4, on {REV} - {im.width}x{im.height}.jpg'
    open(os.path.join(HERE, 'proof', name), 'wb').write(b.getvalue())
    print(name, b.tell(), 'bytes; box', bw)

if __name__ == '__main__':
    main()
