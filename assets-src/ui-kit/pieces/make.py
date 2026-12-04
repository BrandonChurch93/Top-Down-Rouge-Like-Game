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
Where a piece is held to the line of one of the kit's icons (`line_of`), step (4) reduces it further, so that
its line is as wide a part of the square as that icon's line is of the icon's own height: laid at the height
the layout gives the icon, the two lines are then equally wide, and the piece carries the clear margin itself
(the layout is not touched). Both lines are measured here, on the files (`line`); neither is typed.
A MIRRORED piece (`mirror`, KIT 12) is none of that: the kit's own picture, `take`, turned left to right, pixel
for pixel, and nothing else done to it: no pixel is made, none is lost, the size is the picture's. Its `take`
is no tool's take but a file of the kit under original/, which stays as it came.
A CUT piece (`cut`, the Defeat art; the lead's order of Dec 3, 2026, 8:14 PM MT) is none of that either: a
box of the picture Brandon picked (`take`, its byte copy under original/picked/), pixel for pixel: no pixel
is made, scaled or repainted. The boxes are those of cut B of the working sheet (proof_defeat_art.py,
KNIGHT_AND_SWORD and KNIGHT with that script's 7 px above and below; READ on the picture, RECIPE of the sheet).
A piece is bound to its name in binds.json only after the lead has seen its take.
Needs Pillow; a piece with `line_of` needs numpy and scipy too. Reads no clock and no random number.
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

# The picture Brandon picked for Defeat (game-plan/LEAD-RULINGS.md l.101, LR75), the clean copy, byte for byte.
PICKED = 'original/picked/Rouge lite Game - Round 4 UI11-4 - Clean - 1672x941.png'

PIECES = {
    # The layout draws the arrow pointing up in the marker of the top side and turns it for the other sides
    # (src/ui/edge-marker.ts l.95 on); the tool drew it pointing right: one quarter turn against the clock.
    # PICK, square: the layout gives the arrow one measure, `icon_h`, in a square box (19.5 in 19.5 by 19.5, the
    # same file, node `boss guide arrow`), and the marker of another side turns it by quarter turns; in a square
    # the arrow is that measure across its longer way and keeps its box when turned. It is the size the lead saw
    # the take at and kept (proof/, the icons' sheet of KIT FIELD).
    'icon.guide_arrow.png': {'take': 'original/takes/icon_guide_arrow_t1.png', 'quarter_turns': 1, 'square': True},
    # The close mark of the Level up screen's gold button, where the kit's icon.banish stands too
    # (src/ui/layouts/level_up/hand_pick_banish_computer.json: `icon.close` and `icon.banish`, both `icon_h` 38 on
    # `button.small.gold`). The lead's word of Dec 3, 2026, 6:36 AM MT: "take 2 laid smaller, as a piece with a
    # clear margin so the layout's 38 px gives the banish's line; layout untouched".
    'icon.close.png': {'take': 'original/takes/icon_close_t2.png', 'square': True, 'line_of': 'original/redraw/icon.banish.png'},
    # Pause's three (src/ui/layouts/pause/pause_build_computer.json: `icon.resume` on RESUME, `icon.restart` on
    # RESTART, `icon.quit` on LEAVE). Take 1 of each, kept as pieces at the kit's icon size by the lead's word
    # of Dec 3, 2026, 8:56 AM MT, NOT APPROVED (the faults: binds.json and RECIPE.md). Each stands as the tool
    # drew it: no turn, cut to its drawn box, reduced once to the kit's icon height.
    'icon.resume.png': {'take': 'original/takes/icon_resume_t1.png'},
    'icon.restart.png': {'take': 'original/takes/icon_restart_t1.png'},
    'icon.quit.png': {'take': 'original/takes/icon_quit_t1.png'},
    # The stepper's right arrow (KIT 12). The kit holds one arrow, redraw/icon.stepper.png, pointing left
    # (SEEN); the record's `icon.step_right` is a copy of `icon.step_left` that the record's tool mirrors
    # (research/round7/compose/compose.py l.1326 to l.1327: "the redraw holds one stepper arrow ... and the tool
    # mirrors it"). PICK (the screens' agent's asking of Dec 3, 2026, 3:08 PM MT: `icon.step_right` its own row,
    # the composer flips nothing): the mirror is made here, once, and shipped as a piece of its own.
    'icon.step_right.png': {'take': 'original/redraw/icon.stepper.png', 'mirror': True},
    # The Defeat art, cut B of the working sheet (references/working/Dusk Knight - Working - Defeat art, the four
    # windows, cuts as drawn, no take - RECIPE.md, "B": iPad and sideways phone x 50 to 460, y 418 to 612, the
    # knight whole with his sword; upright phone x 50 to 460, y 418 to 559, the knight whole). Places on the
    # picked picture in its own px, no number of the game. NOT APPROVED: a working picture.
    'art.defeat.knight.sword.png': {'take': PICKED, 'cut': (50, 418, 460, 612)},
    'art.defeat.knight.png': {'take': PICKED, 'cut': (50, 418, 460, 559)},
}


def line(im):
    """The width of a picture's line as a part of its drawn height: twice the middle value of the distance to
    the edge along the ridge of the drawn shape (the points no neighbour is deeper than). Drawn: more than half
    there."""
    import numpy as np
    from scipy import ndimage
    a = np.array(im.convert('RGBA').getchannel('A')) > 127
    ys = np.where(a)[0]
    deep = ndimage.distance_transform_edt(a)
    ridge = (deep == ndimage.maximum_filter(deep, size=3)) & a & (deep > 1)
    return 2 * float(np.median(deep[ridge])) / (int(ys.max()) - int(ys.min()) + 1)


def make(spec):
    if spec.get('cut'):
        im = Image.open(os.path.join(SRC, spec['take']))
        im = im.crop(spec['cut'])
        out = io.BytesIO()
        im.save(out, 'PNG', optimize=False, compress_level=9)
        return out.getvalue(), im.size
    im = Image.open(os.path.join(SRC, spec['take'])).convert('RGBA')
    if spec.get('mirror'):
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
        out = io.BytesIO()
        im.save(out, 'PNG', optimize=False, compress_level=9)
        return out.getvalue(), im.size
    for _ in range(spec.get('quarter_turns', 0)): im = im.transpose(Image.ROTATE_90)
    a = im.getchannel('A').point(lambda v: 255 if v >= WHOLE else v)
    im.putalpha(a)
    im = im.crop(a.point(lambda v: 255 if v > DRAWN else 0).getbbox())
    k = ICON / (max(im.size) if spec.get('square') else im.height)
    if spec.get('line_of'): k *= line(Image.open(os.path.join(SRC, spec['line_of']))) / line(im)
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


if __name__ == '__main__': main()
