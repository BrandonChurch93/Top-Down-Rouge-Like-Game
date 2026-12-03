#!/usr/bin/env python3
"""The kit's pieces made from kept takes: each a picture of this folder, made by this script from the tool's
file under original/takes/, which stays as it came.

    python3 assets-src/ui-kit/pieces/make.py            writes the pieces
    python3 assets-src/ui-kit/pieces/make.py --check    writes nothing; exit 1 when a piece is not what the take gives now

What is done to a take, in this order, and nothing else: (1) turned by whole quarter turns where the layout
draws the piece another way up than the tool drew it (no pixel is made by a quarter turn); (2) its inside
set whole: the tool leaves the inside of a shape at an alpha of 250 to 254 (MEASURED, RECIPE.md, Takes), and
a pixel that near whole is made whole, so no ground shows through a solid icon; (3) cut to its drawn box;
(4) reduced once, whole, to the kit's icon size (Lanczos, on colour times alpha, so no dark fringe);
(5) where the piece is `square`, laid in the middle of a clear square of that size.
A piece is bound to its name in binds.json only after the lead has seen its take.
Needs Pillow. Reads no clock and no random number.
"""
import io, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)

# PICKS
# The kit's icon size: the height of the piece. The kit's own line icons are that large: icon.pause is 75 x 78,
# icon.skip 75 x 62, icon.banish 72 x 72 (MEASURED, original/redraw/). The largest an arrow is drawn in the
# four windows is far below it (19.5 px on the wide window, src/ui/layouts/hud/hud_guide_arrows_off_computer.json).
ICON = 75
# An alpha this high is whole: the tool's inside is 250 to 254.
WHOLE = 250
# A pixel fainter than this is not drawn: the drawn box is cut by it.
DRAWN = 8

PIECES = {
    # The layout draws the arrow pointing up in the marker of the top side and turns it for the other sides
    # (src/ui/edge-marker.ts l.95 on); the tool drew it pointing right: one quarter turn against the clock.
    # PICK, square: the layout gives the arrow one measure, `icon_h`, in a square box (19.5 in 19.5 by 19.5, the
    # same file, node `boss guide arrow`), and the marker of another side turns it by quarter turns; in a square
    # the arrow is that measure across its longer way and keeps its box when turned. It is the size the lead saw
    # the take at and kept (proof/, the icons' sheet of KIT FIELD).
    'icon.guide_arrow.png': {'take': 'original/takes/icon_guide_arrow_t1.png', 'quarter_turns': 1, 'square': True},
}


def make(spec):
    im = Image.open(os.path.join(SRC, spec['take'])).convert('RGBA')
    for _ in range(spec.get('quarter_turns', 0)): im = im.transpose(Image.ROTATE_90)
    a = im.getchannel('A').point(lambda v: 255 if v >= WHOLE else v)
    im.putalpha(a)
    im = im.crop(a.point(lambda v: 255 if v > DRAWN else 0).getbbox())
    k = ICON / (max(im.size) if spec.get('square') else im.height)
    size = (max(1, round(im.width * k)), max(1, round(im.height * k)))
    im = im.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
    if spec.get('square'):
        clear = Image.new('RGBA', (ICON, ICON), (0, 0, 0, 0))
        clear.paste(im, ((ICON - im.width) // 2, (ICON - im.height) // 2))
        im = clear
    out = io.BytesIO()
    im.save(out, 'PNG', optimize=False, compress_level=9)
    return out.getvalue(), im.size


def main():
    check = '--check' in sys.argv[1:]
    faults = 0
    for name, spec in PIECES.items():
        data, size = make(spec)
        path = os.path.join(HERE, name)
        if check:
            if not os.path.exists(path) or open(path, 'rb').read() != data:
                faults += 1; print(f'pieces: {name} is not what {spec["take"]} gives now')
        else:
            open(path, 'wb').write(data)
        print(f'pieces: {name} {size[0]} x {size[1]} from {spec["take"]}')
    if check: print(f'pieces: {len(PIECES)} checked, {faults} faults')
    sys.exit(1 if faults else 0)


main()
