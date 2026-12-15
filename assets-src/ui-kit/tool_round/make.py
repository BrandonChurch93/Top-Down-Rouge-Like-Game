#!/usr/bin/env python3
"""THE ROUND TOOLS OF LEVEL UP, THE CUTS (KIT 192, the keeper's row O3525): WORKING PICTURES, NOT APPROVED.

    python3 assets-src/ui-kit/tool_round/make.py              writes the cuts and cut.json beside this file
    python3 assets-src/ui-kit/tool_round/make.py --out DIR    writes them into DIR instead (a look before the laying)
    python3 assets-src/ui-kit/tool_round/make.py --check      writes nothing; exit 1 where a file here is not what this
                                                              script makes of the two takes today

The lead's kt116 of Dec 12, 2026, 11:25 PM MT, (2): "after the red test you cut the pieces into the kit as WORKING
pictures, one head, one finished piece"; nothing of it is called finished before Brandon has seen it and the look sample
of its round stands. By code alone: no px is painted by hand and none is enlarged; every cut is made smaller ONCE
(Lanczos, on colour weighed by its alpha) from the tool's untouched file under original/takes/, which sheet.json names
cell by cell.

WHAT IS MADE
  button.round.gold, button.round.iron   the round button of a tool with a charge left, and of Skip (game-plan/rulings/
                                         LR487.md l.251: "gold while a charge is left, iron for Skip"), each on a
                                         square canvas, the circle's rim on the canvas's four sides.
  button.round.lit                       the button of a tool whose card is being picked. THE TAKE'S FAULT (b) (the lead's
                                         kt116 (3): "the ring of light inside the rim where it was asked around it:
                                         yours to cure inside the piece, by code over the cut or by one more take").
                                         PICK, on the lead's kt116 (3), which leaves the way to this seat ("your pick,
                                         said beside the head"): BY CODE OVER THE CUT. TO UNDO: one more take of the lit
                                         button with its light painted around the rim, the other way kt116 (3) names; it
                                         is cut as the gold one is, `lit` and its four numbers below go out of this
                                         script, and the row's bleed is then measured off that take's own drawn box.
                                         AS BUILT: the same square cut, laid on a canvas larger on every
                                         side by BLEED, and round it a light that is whole at the rim and falls to nothing
                                         before the canvas ends: the circle's own shape made soft, in the take's own
                                         lightest colour, laid UNDER the cut so that none of it lies on the button. The
                                         row says the four sides as its `bleed` (src/ui/kit-register.ts l.27: "what of the
                                         picture lies outside the layout's box (a shadow, a glow)"), so the circle stands
                                         on the box the layout names and no box moves when the lit one is swapped in.
  badge.count                            the round count plate, at the sheet's own scale beside the button.
  badge.count.wide                       the plate of what Skip gives, a plate with two round ends, as high as the round
                                         count plate so that the two stand on one line at one sharpness.
  icon.tool.reroll, .hold, .banish, .skip   the four icons. PICK, on the lead's kt116 (6) ("One flat ink an icon, tinted
                                         by the page: your pick, taken, marked by the word PICK in the code"): ONE FLAT INK
                                         AN ICON, TINTED BY THE PAGE. TO UNDO: `inked` goes out of `make` and each icon is
                                         cut in the take's own px (`on_square(small, side)` alone), `ink` off its row of
                                         cut.json; the page then tints none of the four and `ink_of` binds no light copy.
                                         AS BUILT: each is the take's own shape (its alpha) in the one dark ink of
                                         the kit's icons (src/data/ui/styles.json, `icon_colors`, `dark`); the light one is
                                         the same file inked by the page (binds.json, `copy_of`, `ink_of`), and is bound in
                                         the rev that takes the icons off NOT_DRAWN_YET of pipeline/art/ui_kit.mjs: a row let
                                         go as not drawn yet may be named by no other row. The four stand
                                         on ONE square canvas at the sheet's one scale, each in its middle, so that one box
                                         lays all four at the sizes they were painted to each other.
  NOT MADE: the spent button. The lead's kt116 (1): "the iron one dimmed by the page, no further take".

HOW LARGE (no size is typed). The side of a tool's circle in px of the LARGEST window the game is shown or recorded in:
the circle's side in pt of each sketched window as kit/addenda/038-level-up-keeps-one-margin.md gives it in its point 4
("tools 48, top 336.7", and the sketch's own "852 by 393"), times the px of each window of assets-src/ui-kit/trim/asked.json
(`windows`: the four judged, the stores' two more, the film's) over the width of the sketch whose shape is nearest that
window's. The circle is cut at that side, rounded up; the other pieces of its take by the same scale. An icon stands
inside its circle, so the icons' canvas is that side too and an icon is never drawn larger than it is cut.

PICK, where the plan is silent: THE SKETCH WHOSE SHAPE IS NEAREST. Point 4 of 038 (l.34 to l.37 of that file) gives a
tool's side for four sketched windows, and no line of 038 or of kit/addenda/037-level-up-is-a-moment.md says which of the
four a window of another size is laid by (the stores' two and the film's in asked.json); the window rule is the game's
own and is read by no script of the pictures. TO UNDO: in `largest`, take for each window the sketch the game's own
window rule names in the place of the nearest shape; the side moves only where the two part, and cut.json says under
`largest` the window and the sketch it was read by.
"""
import hashlib
import io
import json
import math
import os
import re
import sys

from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE) if os.path.basename(HERE) == 'tool_round' else os.environ['UI_KIT_SRC']
ROOT = os.path.dirname(os.path.dirname(SRC))
SHEET = os.path.join(SRC, 'tool_round', 'sheet.json')
TAKES = os.path.join(SRC, 'original', 'takes')
PLAN = os.path.join(ROOT, 'kit', 'addenda', '038-level-up-keeps-one-margin.md')
WINDOWS = os.path.join(SRC, 'trim', 'asked.json')
STYLES = os.path.join(ROOT, 'src', 'data', 'ui', 'styles.json')
RECORD = 'cut.json'
# A px fainter than this is not drawn (assets-src/ui-kit/pieces/make.py `DRAWN`: what a take's drawn box is cut by).
DRAWN = 8
# A px at least this whole is of the painted face (pieces/make.py `WHOLE`).
WHOLE = 250
# PICK, on the lead's kt116 (3) (fault (b): "yours to cure inside the piece, by code over the cut"; no line of addendum
# 037 or of 038 gives a measure of that light): how far the light of the lit button reaches past the rim, as a share
# of the circle's side. A look, a working pick until the look sample of its round stands. TO UNDO: another share here and
# this script run anew, then the lossless files and the pack; the row's bleed follows by cut.json and no box moves.
BLEED_SHARE = 1 / 8
# PICK, on the lead's kt116 (3) as the line above (no line of addendum 037 or of 038 gives it): the light's strength
# at the rim, of 1. A look, a working pick until the look sample of its round stands. TO UNDO: another strength here and
# this script run anew, then the lossless files and the pack; the canvas, the bleed and every box stay.
LIGHT_AT_RIM = 0.85
# The light is the circle's shape made soft: it has fallen to nothing three of its own widths out, where the canvas ends.
SOFT_WIDTHS = 3
# The light's colour is the mean of the lightest px of the lit button as painted: this share of its whole px.
LIGHTEST_SHARE = 1 / 20

# The pieces of the buttons' take: the name of the sheet's cell and the row of the kit it is cut as.
ROUND = {'button.round.gold': 'button.round.gold', 'button.round.iron': 'button.round.iron'}
LIT = ('button.round.lit', 'button.round.lit')
COUNT = ('badge.count', 'badge.count')
WIDE = ('badge.count.wide', 'badge.count.wide')
# The spent button of the sheet is cut as no piece (kt116 (1)).
NOT_CUT = ['button.round.spent']
# The icons: the sheet names them as the kit names today's four; the cuts are rows of their own beside today's, which stay.
ICONS = {'icon.reroll': 'icon.tool.reroll', 'icon.hold': 'icon.tool.hold', 'icon.banish': 'icon.tool.banish', 'icon.skip': 'icon.tool.skip'}


def sha(b):
    return hashlib.sha256(b).hexdigest()


def png(im):
    out = io.BytesIO()
    im.save(out, 'PNG', optimize=True)
    return out.getvalue()


def largest():
    """The side of a tool's circle in px of the largest window: (px, the window, the sketch's line)."""
    sketches = []
    for line in open(PLAN, encoding='utf8').read().split('\n'):
        size = re.match(r'^> - [^,:]+, (\d+) by (\d+):', line)
        # a tool's side stands before its top ("tools 48, top 336.7"); the margin "under the tools" on the same line is none
        tool = re.search(r'\btools (\d+(?:\.\d+)?), top\b', line)
        if size and tool:
            sketches.append((int(size.group(1)), int(size.group(2)), float(tool.group(1)), line[4:line.index(':')]))
    if len(sketches) != 4:
        raise SystemExit(f'{PLAN}: four sketched windows with a tool\'s side are looked for in its point 4, and {len(sketches)} stand')
    best = None
    for w in json.load(open(WINDOWS, encoding='utf8'))['windows']:
        across, down = (int(n) for n in w.split(' x '))
        sw, sh, side, name = min(sketches, key=lambda s: abs(math.log((across / down) / (s[0] / s[1]))))
        px = side * across / sw
        if best is None or px > best[0]:
            best = (px, w, name)
    return best


def cell(take, grid, at):
    w, h = take.width // grid[0], take.height // grid[1]
    return take.crop((at[0] * w, at[1] * h, (at[0] + 1) * w, (at[1] + 1) * h))


def drawn(im):
    """The piece cut to what is drawn of it."""
    return im.crop(im.getchannel('A').point(lambda v: 255 if v >= DRAWN else 0).getbbox())


def smaller(im, size):
    """Made smaller once, the colour weighed by its alpha so that no dark edge comes of the clear px."""
    if size[0] > im.width or size[1] > im.height:
        raise SystemExit(f'a cut of {im.size} would be ENLARGED to {size}: nothing is enlarged')
    return im.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')


def on_square(im, side):
    """The piece in the middle of a clear square canvas."""
    out = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    out.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    return out


def lit(button, bleed):
    """The lit button with its ring of light AROUND the rim: the circle's shape made soft, under the cut."""
    side = button.width
    canvas = Image.new('RGBA', (side + 2 * bleed, side + 2 * bleed), (0, 0, 0, 0))
    shape = Image.new('L', canvas.size, 0)
    shape.paste(button.getchannel('A'), (bleed, bleed))
    soft = shape.filter(ImageFilter.GaussianBlur(bleed / SOFT_WIDTHS))
    # half of the soft shape lies on the rim: twice it is whole there and falls away outside
    alpha = soft.point(lambda v: min(255, round(min(1, 2 * v / 255) * LIGHT_AT_RIM * 255)))
    raw = button.tobytes()
    whole = sorted((sum(raw[i:i + 3]), tuple(raw[i:i + 3])) for i in range(0, len(raw), 4) if raw[i + 3] >= WHOLE)
    top = [p for _, p in whole[-max(1, round(len(whole) * LIGHTEST_SHARE)):]]
    colour = tuple(round(sum(p[i] for p in top) / len(top)) for i in range(3))
    light = Image.new('RGBA', canvas.size, colour + (0,))
    light.putalpha(alpha)
    canvas.alpha_composite(light)
    canvas.alpha_composite(button, (bleed, bleed))
    return canvas, colour


def inked(im, colour):
    """The shape in one flat ink: its alpha kept, every px the one colour."""
    out = Image.new('RGBA', im.size, colour + (0,))
    out.putalpha(im.getchannel('A'))
    return out


def make():
    sheet = json.load(open(SHEET, encoding='utf8'))
    px, window, sketch = largest()
    side = math.ceil(px - 1e-9)
    ink = json.load(open(STYLES, encoding='utf8'))['icon_colors']['dark']
    dark = tuple(int(ink[i:i + 2], 16) for i in (1, 3, 5))
    files, rows = {}, {}

    def note(name, of, im, take, at, scale, more=None):
        b = png(im)
        files[f'{name}.png'] = b
        rows[name] = {'file': f'{name}.png', 'of': of, 'size': list(im.size), 'bytes': len(b), 'sha256': sha(b), 'take': f'original/takes/{take}', 'cell': at, 'scale': round(scale, 6), **(more or {})}

    for take, row in sheet['takes'].items():
        raw = open(os.path.join(TAKES, take), 'rb').read()
        if sha(raw) != row['sha256']:
            raise SystemExit(f'{take} is not the take the sheet names (sha256)')
        whole = Image.open(io.BytesIO(raw)).convert('RGBA')
        cut = {name: drawn(cell(whole, row['grid'], at)) for name, at in row['pieces'].items()}
        if any(n in ROUND for n in cut):
            # the buttons' take: one scale, that brings the circle's side to the largest box
            painted = max(max(cut[n].size) for n in list(ROUND) + [LIT[0]])
            scale = side / painted
            square = {}
            for n in list(ROUND) + [LIT[0]]:
                # a circle painted a few px off the round is laid on the one square by its own two sides
                square[n] = smaller(cut[n], (side, side))
            for n, name in ROUND.items():
                note(name, n, square[n], take, row['pieces'][n], scale)
            bleed = round(side * BLEED_SHARE)
            lit_im, colour = lit(square[LIT[0]], bleed)
            note(LIT[1], LIT[0], lit_im, take, row['pieces'][LIT[0]], scale, {'bleed': {'left': bleed, 'top': bleed, 'right': bleed, 'bottom': bleed}, 'light': '#%02x%02x%02x' % colour})
            c = cut[COUNT[0]]
            count_side = round(max(c.size) * scale)
            note(COUNT[1], COUNT[0], smaller(c, (count_side, count_side)), take, row['pieces'][COUNT[0]], scale)
            w = cut[WIDE[0]]
            wide_scale = count_side / w.height
            wide = smaller(w, (round(w.width * wide_scale), count_side))
            cap = count_side // 2
            note(WIDE[1], WIDE[0], wide, take, row['pieces'][WIDE[0]], wide_scale, {'kind': 'plate', 'caps': [cap, cap]})
            for n in cut:
                if n not in ROUND and n not in (LIT[0], COUNT[0], WIDE[0]) and n not in NOT_CUT:
                    raise SystemExit(f'{take}: the sheet names {n}, which this script cuts as nothing and does not leave out by name')
        else:
            painted = max(max(cut[n].size) for n in cut)
            scale = side / painted
            for n, name in ICONS.items():
                c = cut[n]
                small = smaller(c, (max(1, round(c.width * scale)), max(1, round(c.height * scale))))
                note(name, n, inked(on_square(small, side), dark), take, row['pieces'][n], scale, {'ink': ink})
            for n in cut:
                if n not in ICONS:
                    raise SystemExit(f'{take}: the sheet names {n}, no icon this script cuts')
    record = {
        'note': 'Written by `python3 assets-src/ui-kit/tool_round/make.py`; never by hand. KIT 192, the round tools of Level up, THE CUTS: WORKING PICTURES, NOT APPROVED. Each cut with the piece of sheet.json it is (`of`), its size, its bytes, its sha256, the take and the cell it is cut from, and the scale it was made smaller by, once. `largest`: the side of a tool\'s circle in px of the largest window the game is shown or recorded in, read and not typed (the script\'s head). `bleed`: what of the lit button\'s picture lies outside the box, its light. `caps`: the two round ends of the wide plate.',
        'status': 'not approved',
        'largest': {'px': round(px, 4), 'side': side, 'window': window, 'sketch': sketch, 'plan': 'kit/addenda/038-level-up-keeps-one-margin.md', 'windows': 'assets-src/ui-kit/trim/asked.json'},
        'not_cut': NOT_CUT,
        'cuts': {k: rows[k] for k in sorted(rows)},
    }
    files[RECORD] = (json.dumps(record, indent=2, ensure_ascii=False) + '\n').encode('utf8')
    return files


def main(argv):
    files = make()
    if '--check' in argv:
        faults = []
        for name, b in files.items():
            at = os.path.join(HERE, name)
            if not os.path.exists(at):
                faults.append(f'{name}: not there')
            elif open(at, 'rb').read() != b:
                faults.append(f'{name}: not what this script makes of the takes today')
        for name in sorted(os.listdir(HERE)):
            if name.endswith('.png') and name not in files:
                faults.append(f'{name}: a picture here that this script does not make')
        for f in faults:
            print(f'tool_round: FAULT {f}')
        print(f'tool_round: {len(files) - 1} cuts, {"whole" if not faults else str(len(faults)) + " faults"}')
        return 1 if faults else 0
    out = argv[argv.index('--out') + 1] if '--out' in argv else HERE
    os.makedirs(out, exist_ok=True)
    for name, b in files.items():
        open(os.path.join(out, name), 'wb').write(b)
    cuts = json.loads(files[RECORD])['cuts']
    for name, r in cuts.items():
        print(f'{name}: {r["size"][0]} x {r["size"][1]}, {r["bytes"]} B')
    print(f'tool_round: {len(cuts)} cuts written to {out}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
