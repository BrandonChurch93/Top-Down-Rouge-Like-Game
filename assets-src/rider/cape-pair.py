#!/usr/bin/env python3
"""The cape's two looks as a pair, beside the approved KN1-1 (the lead's ruling of 5:07 AM MT, Dec 3, 2026).

Reads the pictures of the real level that
  node src/world/rider/dev/proof.mjs --pair <halt step>,<gallop step> --cape edged
  node src/world/rider/dev/proof.mjs --pair <halt step>,<gallop step> --cape bare
wrote to out/work/rider/pair/ (the wide window, the same ride, the same steps; the two differ by the cape's
edge only: `CapeLook` of src/world/rider/index.ts), cuts the rider out of each at the window's own pixels and
writes proof/Dusk Knight - Rider cape with and without the edge beside KN1-1, own ride of <replay> - <W>x<H>.png:

  top row      the gallop: with the edge at 100 %, without at 100 %, with at 400 %, without at 400 %
  bottom row   the halt, the same four
  right        the approved KN1-1 figure at the 400 % cut's pixels a L
400 % is each pixel four times, no smoothing. One line of words under it says which is which.

  python3 assets-src/rider/cape-pair.py        (KN1-1 at /tmp/ref/KN1-1.png, as for level-proof.py)
"""
import glob, json, os, sys
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof as keys  # the approved figure's cut, the ground colour
level = __import__('level-proof')

PROOF = os.path.join(HERE, 'proof')
PAIR = os.path.join(keys.ROOT, 'out/work/rider/pair')
GAP, STRIP, BOX_L, FONT = level.GAP, level.STRIP, level.BOX_L, level.FONT
LOOKS = ('edged', 'bare')


def cut(look, step):
    stem = os.path.join(PAIR, f'{look}-{step:05d}')
    fact = json.load(open(stem + '.json'))
    r = fact['rider']
    box = tuple(int(round(v)) for v in (r['x'] + BOX_L[0] * r['pxPerL'], r['y'] + BOX_L[1] * r['pxPerL'], r['x'] + BOX_L[2] * r['pxPerL'], r['y'] + BOX_L[3] * r['pxPerL']))
    return Image.open(stem + '.png').convert('RGBA').crop(box), fact


def main():
    steps = sorted({int(os.path.basename(f).split('-')[1][:5]) for f in glob.glob(os.path.join(PAIR, 'edged-*.json'))})
    if len(steps) != 2:
        sys.exit('no pair: run src/world/rider/dev/proof.mjs --pair <halt step>,<gallop step> with --cape edged and with --cape bare first')
    halt, gallop = steps
    rows = [[cut(look, step) for look in LOOKS] for step in (gallop, halt)]
    fact = rows[0][0][1]
    px = fact['rider']['pxPerL']
    cw, ch = rows[0][0][0].size
    fig, kn_px = keys.approved()
    big = fig.resize((round(fig.width * 4 * px / kn_px), round(fig.height * 4 * px / kn_px)), Image.LANCZOS)
    body = 2 * 4 * ch + GAP
    W, H = 2 * cw + 2 * 4 * cw + 4 * GAP + big.width + GAP, body + STRIP
    out = Image.new('RGBA', (W, H), keys.GROUND)
    for j, row in enumerate(rows):
        y = j * (4 * ch + GAP)
        for i, (im, _) in enumerate(row):
            out.alpha_composite(im, (i * (cw + GAP), y + (4 * ch - ch) // 2))
            out.alpha_composite(im.resize((4 * cw, 4 * ch), Image.NEAREST), (2 * (cw + GAP) + i * (4 * cw + GAP), y))
    out.alpha_composite(big, (W - GAP - big.width, (body - big.height) // 2))
    replay = os.path.basename(fact['replay']).replace('.json', '')
    words = (f"Each pair: left the cape with the rig's edge (the game's now; passes the plan's 3.0:1 on 9 of 9 floor patches), right without it (kept by name, 'bare'; 0 of 9 by the plan's procedure). "
             f"Pairs at 100 % and at 400 %. Top: gallop, step {gallop}; below: halt, step {halt}; own ride of {replay}, not the committed replay played back. Far right: KN1-1, approved.")
    size = 28
    font = ImageFont.truetype(FONT, size)
    d = ImageDraw.Draw(out)
    while d.textlength(words, font=font) > W - 2 * GAP and size > 8:
        size -= 1
        font = ImageFont.truetype(FONT, size)
    d.text((GAP, body + STRIP // 2), words, font=font, fill=(16, 18, 14, 255), anchor='lm')
    for old in glob.glob(os.path.join(PROOF, 'Dusk Knight - Rider cape with and without the edge*.png')):
        _removes_nothing(old)
    name = f'Dusk Knight - Rider cape with and without the edge beside KN1-1, own ride of {replay} - {W}x{H}.png'
    out.convert('RGB').save(os.path.join(PROOF, name), optimize=True)
    print(name)


if __name__ == '__main__':
    main()
