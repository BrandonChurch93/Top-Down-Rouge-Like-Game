"""A LOOK AT THE ATTACK-ENTRY CHEVRONS' PICTURE, BY SCRIPT (KIT 42). NOT A STILL OF THE GAME: the chevrons are laid,
turned and pulsed by the app builder's binder (src/ui/edge-marker.ts); this sheet is the kit's own picture set on
grounds of the sheet's own so the picture can be looked at before the binder reads it. A WORKING PICTURE, NOT
APPROVED.

Run from the repo's root, after the kit is made (it reads the pack's register and pictures):

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/pieces/chevrons_look.py <folder> <side> [<side> ...]

Each <side> is a length in px the picture's long side is drawn at: the marker's box in a judged window, said by the
one who runs it (the kit's builder reads no file of src/ui here; tests/world/kit/ui_kit.chevrons.test.ts reads the
boxes themselves and holds the cut no smaller than any). It writes one sheet into <folder> and prints its name.

On each ground, from the left: the row `icon.chevrons.danger` at 3 times its own px (each px a square, so the px as
made are seen), then at its own size, then at each <side> (reduced by Lanczos, as a browser's smooth draw is near
to), then turned by the quarter turns the binder turns it by, at the first <side>; under them the row
`icon.chevrons`, the gold one it is drawn from, at its own size, and at twice that size as it would stand were it
enlarged as it is. The grounds: three of the sheet's own (a green, a dark and a pale one; none is a colour of the
game) and the style's own danger colour (src/data/ui/styles.json, the treatment the row's `fill_of` names, read
by name): the plan pairs the chevrons with the lane's ground danger mark (game-plan/BALANCE-feel.md l.127), so
the picture is looked at on its own colour too.

IT PROVES THE TWO DIFFER before it writes the sheet: the new row's picture against the old row's enlarged to the
same box, byte for byte; no difference stops the script with no sheet written.
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
PACK = ROOT / 'public/assets/ui'
STYLES = ROOT / 'src/data/ui/styles.json'
ROW = 'icon.chevrons.danger'
OF = 'icon.chevrons'
# The sheet's own look, in px of the sheet: nothing here is a number or a colour of the game.
SHEET = '#2b2f36'
LABEL = '#ffeb9c'
GROUNDS = (('a green ground of the sheet\'s own', '#6f8440'), ('a dark ground of the sheet\'s own', '#3d3324'), ('a pale ground of the sheet\'s own', '#c9c9bd'))
SEEN = 3
ROOM = 24
TEXT = 22
TURNS = (0, 90, 180, 270)


def font(size):
    return ImageFont.truetype(str(PACK / 'fonts/Vollkorn-wght.ttf'), size)


def main():
    folder = Path(sys.argv[1])
    sides = [int(s) for s in sys.argv[2:]]
    if not sides: raise SystemExit('chevrons_look: say the sides the picture is drawn at, in px')
    parts = json.loads((PACK / 'kit/register.json').read_text())['parts']
    new = Image.open(PACK / parts[ROW]['file']).convert('RGBA')
    old = Image.open(PACK / parts[OF]['file']).convert('RGBA')
    fill = json.loads(STYLES.read_text())['treatments'][parts[ROW]['fill_of']]['color']
    # The proof: the two pictures differ.
    same = old.resize(new.size, Image.LANCZOS)
    differ = sum(1 for a, b in zip(new.tobytes(), same.tobytes()) if a != b)
    if differ == 0: raise SystemExit('chevrons_look: the two rows\' pictures do not differ; no sheet written')
    print(f'chevrons_look: {ROW} against {OF} enlarged to its box: {differ} bytes of {new.size[0] * new.size[1] * 4} differ')

    def at(img, side):
        return img.resize((side, max(1, round(img.size[1] * side / img.size[0]))), Image.LANCZOS)

    top = [new.resize((new.size[0] * SEEN, new.size[1] * SEEN), Image.NEAREST), new] + [at(new, s) for s in sides] + [at(new, sides[0]).rotate(t, expand=True) for t in TURNS[1:]]
    names = [f'{SEEN} times, px as made', f'own size, {new.size[0]} px'] + [f'{s} px' for s in sides] + [f'turned {t}' for t in TURNS[1:]]
    under = [old, old.resize((old.size[0] * 2, old.size[1] * 2), Image.LANCZOS)]
    under_names = [f'{OF}, own size, {old.size[0]} px', f'{OF} enlarged twice as it is']
    wide = sum(i.size[0] for i in top) + ROOM * (len(top) + 1)
    tall_top = max(i.size[1] for i in top)
    tall_under = max(i.size[1] for i in under)
    band = ROOM + TEXT + ROOM // 2 + tall_top + ROOM + TEXT + ROOM // 2 + tall_under + ROOM
    grounds = list(GROUNDS) + [(f'the style\'s {parts[ROW]["fill_of"]} colour itself, {fill} (the plan pairs the chevrons with the lane\'s ground danger mark)', fill)]
    head = TEXT * 3 + ROOM * 2
    sheet = Image.new('RGBA', (wide + ROOM * 2, head + (band + TEXT + ROOM) * len(grounds) + ROOM), SHEET)
    d = ImageDraw.Draw(sheet)
    d.text((ROOM, ROOM), f'KIT 42: the attack-entry chevrons\' picture, the row {ROW}, {new.size[0]} x {new.size[1]}. A WORKING PICTURE, NOT APPROVED.', font=font(TEXT), fill=LABEL)
    d.text((ROOM, ROOM + TEXT + TEXT // 2), 'A look by script from the kit\'s pictures on grounds of the sheet\'s own: NOT A STILL OF THE GAME.', font=font(TEXT), fill=LABEL)
    y = head
    for name, colour in grounds:
        d.text((ROOM, y), name, font=font(TEXT), fill=LABEL)
        y += TEXT + ROOM // 2
        sheet.paste(Image.new('RGBA', (wide, band), colour), (ROOM, y))
        ink = '#1a1208' if sum(int(colour[i:i + 2], 16) for i in (1, 3, 5)) > 3 * 128 else '#f4ecd8'
        x = ROOM * 2
        for img, label in zip(top, names):
            d.text((x, y + ROOM), label, font=font(TEXT - 6), fill=ink)
            sheet.alpha_composite(img, (x, y + ROOM + TEXT + ROOM // 2 + (tall_top - img.size[1]) // 2))
            x += img.size[0] + ROOM
        x = ROOM * 2
        low = y + ROOM + TEXT + ROOM // 2 + tall_top + ROOM
        for img, label in zip(under, under_names):
            d.text((x, low), label, font=font(TEXT - 6), fill=ink)
            sheet.alpha_composite(img, (x, low + TEXT + ROOM // 2))
            x += max(img.size[0], round(d.textlength(label, font=font(TEXT - 6)))) + ROOM * 2
        y += band + ROOM // 2
    name = f'Dusk Knight - KIT 42 the attack-entry chevrons\' picture, a look by script from the kit\'s pictures, not a still of the game - {sheet.size[0]}x{sheet.size[1]}.png'
    folder.mkdir(parents=True, exist_ok=True)
    sheet.convert('RGB').save(folder / name, optimize=True)
    print('chevrons_look: written', folder / name, (folder / name).stat().st_size, 'B')


if __name__ == '__main__':
    main()
