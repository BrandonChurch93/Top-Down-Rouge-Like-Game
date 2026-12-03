#!/usr/bin/env python3
"""assets-src/floor-la1/proof_pass4.py: the proof sheet of floor pass 4 (the lead's order of Dec 3, 2026, 5:07 AM MT:
the slabs toward LA1's flat tan squares in loose grids, the base's cast toward LA1's, the wear's cover toward
LA1's, the shadow frame), JPEG of quality 92, at most 3 MB, into assets-src/floor-la1/proof/.

  python3 tests/world/floors/floor_pixels.py --out <renders>      the floor alone, drawn from the layouts
  node tests/world/floors/dev/floor-still.mjs                     the stills of the real level (out/work/floors/stills/)
  node tests/world/floors/dev/floor-still.mjs --demo --windows wide
  python3 assets-src/floor-la1/proof_pass4.py --renders <renders> --before <the floor of pass 3>

`--before` is the picture `wide-far-high.png` that floor_pixels.py drew at FLOOR 3 (8ee6575f); this tree cannot
draw it any more. Rows on a pale ground: the field at the game's size beside LA1 scaled to it and beside pass 3;
the slabs at 300%; the real level and the soft shadow under the things. A sheet over 3 MB is made again with
smaller boxes, never at a lower quality.
"""
import io, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proof import approved, font, fit, HERE, STILLS, QUALITY, MOST   # noqa: E402

RENDERS = sys.argv[sys.argv.index('--renders') + 1]
BEFORE = sys.argv[sys.argv.index('--before') + 1]
PALE, INK = (219, 212, 206), (30, 26, 22)
WIDE_PX_PER_L = 80.0        # the wide window: 24 L across 1920 px (src/data: the view's width)
LA1_PX_PER_L = 148.0        # by ruler on the approved SC1's knight, the same camera as LA1's (props RECIPE.md, "Loot, the second pass"); about, not exact

def piece(im, x, y, w, h):
    x = max(0, min(im.width - w, x)); y = max(0, min(im.height - h, y))
    return im.crop((x, y, x + w, y + h))

def up(im, k, how=Image.NEAREST):
    return im.resize((im.width * k, im.height * k), how)

def sheet(bw):
    bh = round(bw * 0.62)
    now = Image.open(os.path.join(RENDERS, 'wide-far-high.png')).convert('RGB')
    before = Image.open(BEFORE).convert('RGB')
    level = Image.open(os.path.join(STILLS, 'floor-wide-crowd-floor.png')).convert('RGB')
    demo = Image.open(os.path.join(STILLS, 'floor-wide-demo-floor.png')).convert('RGB')
    la1 = approved('LA1')
    k = WIDE_PX_PER_L / LA1_PX_PER_L
    la1_game = la1.resize((round(la1.width * k), round(la1.height * k)), Image.LANCZOS)
    s = bw // 3
    rows = [
        ('THE FIELD at the game\'s size (the wide window, 80 px a L; one pixel of the game is one pixel here)', [
            ('approved LA1 scaled to the game\'s size', piece(la1_game, 150, 70, bw, bh)),
            ('pass 4, the floor alone', piece(now, 300, 200, bw, bh)),
            ('pass 4, another place', piece(now, 1100, 520, bw, bh)),
            ('pass 3 (FLOOR 3), the same place as the second', piece(before, 300, 200, bw, bh))]),
        ('THE SLABS at 300%', [
            ('approved LA1 scaled to the game\'s size', up(piece(la1_game, *SLABS_LA1, s, round(s * 0.62)), 3)),
            ('pass 4', up(piece(now, *SLABS_NOW, s, round(s * 0.62)), 3)),
            ('pass 4, another stretch', up(piece(now, *SLABS_NOW_2, s, round(s * 0.62)), 3)),
            ('pass 3 (FLOOR 3)', up(piece(before, *SLABS_BEFORE, s, round(s * 0.62)), 3))]),
        ('THE REAL LEVEL, second 30 of seed 20261202: my own ride of the dev rider, no committed replay. The Boar Raiders are Q3\'s painted bodies.', [
            ('the wide window, whole', fit(level, round(bw * 1.5), round(bw * 1.5 * 9 / 16))),
            ('the same at 100%', piece(level, 560, 300, round(bw * 1.25), round(bw * 1.5 * 9 / 16))),
            ('the soft shadow under two hovering gems, 300%', up(piece(demo, *SHADOW_AT, round(bw * 1.25 / 3) - 1, round(bw * 1.5 * 9 / 16 / 3)), 3))]),
    ]
    gap, cap, head, edge = 8, 24, 34, 16
    W = max(sum(im.width for _, im in boxes) + gap * (len(boxes) - 1) for _, boxes in rows) + 2 * edge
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

# Where the boxes look, in pixels of the pictures named (chosen by eye on the pictures; no number of the game).
SLABS_LA1, SLABS_NOW, SLABS_NOW_2, SLABS_BEFORE, SHADOW_AT = (350, 395), (1110, 225), (350, 545), (345, 115), (275, 15)

def main():
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    bw = 640
    while True:
        im = sheet(bw)
        b = io.BytesIO(); im.save(b, 'JPEG', quality=QUALITY, subsampling=0)
        if b.tell() <= MOST: break
        bw -= 40
    name = f'Dusk Knight - Floor LA1 pass 4 the field and the slabs beside LA1 and pass 3 and the soft shadow - {im.width}x{im.height}.jpg'
    open(os.path.join(HERE, 'proof', name), 'wb').write(b.getvalue())
    print(name, b.tell(), 'bytes; box', bw)

if __name__ == '__main__':
    main()
