#!/usr/bin/env python3
"""assets-src/floor-la1/proof_pass3.py: the proof sheet of floor pass 3 (the lead's order of Dec 3, 2026, 2:37 AM MT),
JPEG of quality 92, at most 3 MB, into assets-src/floor-la1/proof/.

  python3 tests/world/floors/floor_pixels.py --out <renders>      the floor alone, drawn from the layouts
  node tests/world/floors/dev/floor-still.mjs --windows wide      the still of the real level (out/work/floors/stills/)
  python3 assets-src/floor-la1/proof_pass3.py --renders <renders> --two <the base in two layers>

`--two` is the picture `wide-far-high-base-alone.png` that floor_pixels.py drew at FLOOR 2 (d69d1144), when the
base lay in two layers; this tree cannot draw it any more. Three rows on a pale ground: the base at 100% in one
layer, in two, and LA1's ground at the game's size and at its own; the floor from afar beside LA1; the wear and
the slabs at 100% beside LA1's. A sheet over 3 MB is made again with smaller boxes, never at a lower quality.
"""
import io, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proof import approved, font, fit, HERE, STILLS, QUALITY, MOST   # noqa: E402

RENDERS = sys.argv[sys.argv.index('--renders') + 1]
TWO = sys.argv[sys.argv.index('--two') + 1]
PALE, INK = (219, 212, 206), (30, 26, 22)
WIDE_PX_PER_L = 80.0        # the wide window: 24 L across 1920 px (src/data: the view's width)
LA1_PX_PER_L = 148.0        # by ruler on the approved SC1's knight, the same camera as LA1's (props RECIPE.md, "Loot, the second pass"); about, not exact

def piece(im, x, y, w, h):
    x = max(0, min(im.width - w, x)); y = max(0, min(im.height - h, y))
    return im.crop((x, y, x + w, y + h))

def sheet(bw):
    bh = round(bw * 0.66)
    alone = Image.open(os.path.join(RENDERS, 'wide-far-high.png')).convert('RGB')
    base1 = Image.open(os.path.join(RENDERS, 'wide-far-high-base-alone.png')).convert('RGB')
    base2 = Image.open(TWO).convert('RGB')
    level = Image.open(os.path.join(STILLS, 'floor-wide-crowd-floor.png')).convert('RGB')
    la1 = approved('LA1')
    k = WIDE_PX_PER_L / LA1_PX_PER_L
    la1_game = la1.resize((round(la1.width * k), round(la1.height * k)), Image.LANCZOS)
    rows = [
        ('THE BASE at 100% (the wide window, one pixel of the game is one pixel here)', [
            ('one layer, joined by script (this rev)', piece(base1, 640, 300, bw, bh)),
            ('two layers, the second half clear (FLOOR 2)', piece(base2, 640, 300, bw, bh)),
            ('approved LA1 scaled to the game\'s size', piece(la1_game, 130, 60, bw, bh)),
            ('approved LA1 at its own size', piece(la1, 620, 330, bw, bh))]),
        ('FROM AFAR, each whole', [
            ('the floor alone, wide window', fit(alone, round(bw * 4 / 3) + 2, round(bw * 0.75))),
            ('the real level on it, second 30, stand-in bodies; my own ride, no replay', fit(level, round(bw * 4 / 3) + 2, round(bw * 0.75))),
            ('approved LA1', fit(la1, round(bw * 4 / 3) + 2, round(bw * 0.75)))]),
        ('THE WEAR AND THE SLABS at 100%', [
            ('the floor, right of the middle', piece(alone, 1280, 540, bw, bh)),
            ('the floor, left', piece(alone, 0, 90, bw, bh)),
            ('approved LA1 scaled to the game\'s size', piece(la1_game, 130, 60, bw, bh)),
            ('approved LA1 at its own size', piece(la1, 520, 300, bw, bh))]),
    ]
    gap, cap, head, edge = 8, 24, 34, 16
    W = 4 * bw + 3 * gap + 2 * edge
    H = edge + sum(head + cap + max(im.height for _, im in boxes) + gap for _, boxes in rows) + edge
    out = Image.new('RGB', (W, H), PALE); d = ImageDraw.Draw(out)
    y = edge
    for title, boxes in rows:
        d.text((edge, y + 4), title, font=font(20), fill=INK); y += head
        x = edge
        for label, im in boxes:
            d.text((x, y + 2), label, font=font(15), fill=INK)
            out.paste(im, (x, y + cap)); x += im.width + gap
        y += cap + max(im.height for _, im in boxes) + gap
    return out

def main():
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    bw = 640
    while True:
        im = sheet(bw)
        b = io.BytesIO(); im.save(b, 'JPEG', quality=QUALITY, subsampling=0)
        if b.tell() <= MOST: break
        bw -= 40
    name = f'Dusk Knight - Floor LA1 pass 3 the base in one layer against two and the wear and slabs beside LA1 - {im.width}x{im.height}.jpg'
    open(os.path.join(HERE, 'proof', name), 'wb').write(b.getvalue())
    print(name, b.tell(), 'bytes; box', bw)

if __name__ == '__main__':
    main()
