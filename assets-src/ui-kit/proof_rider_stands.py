#!/usr/bin/env python3
"""WHERE THE TITLE'S RIDER STANDS IN THE PAINTING, AS THE GAME DRAWS HIM (KIT 170; the keeper's row O1615: "the
Title's rider on the upright phone hangs clear of the ground"). Seven moments at the page's own Text size: the plain
Title on the upright phone, where he stands; the Main menu on the upright phone three times (a new player's, with
VIEW VICTORY, with a saved run), on the iPad and on the sideways phone, where he hangs; the Main menu on the
computer, where he stands.

The stills are drawn by the game's own page served from the source, each moment twice: as the game draws it, and
with the rider's layer alone left out (the tool's trial). A folder under /tmp, outside the clone:

  node tests/world/kit/stills.mjs --source --out /tmp/rider170/with title/first_ride main_menu/early_locked main_menu/view_victory main_menu/saved
  node tests/world/kit/stills.mjs --source --without "rider layer" --out /tmp/rider170/bare title/first_ride main_menu/early_locked main_menu/view_victory main_menu/saved
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_rider_stands.py /tmp/rider170 "<the tree, in words>"

IT MEASURES AS THE TEST DOES (tests/world/kit/ui_kit.lot_O1615.test.ts) AND PROVES BEFORE IT WRITES: his paint is
every px in which the two stills of a moment differ; a moment in which none differs stops it, no sheet. His foot as
seen is the row under the lowest such row; the place of his hooves is the share his row gives for the window's
family (public/assets/ui/kit/register.json, art.title.rider, on_painting.<family>.hooves) of the still's height.
Both are drawn on each still as a line, and the figure is written under it. Nothing is typed but the moments shown.
Every px of a still is the window's own, made smaller for the sheet by the sheet's own figure. Reads no clock and
no random number. Needs Pillow and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
RIDER = 'art.title.rider'
WITHIN_PX = 2      # the test's figure (tests/world/kit/lay_measure.mjs, WITHIN_PX), said again for the sheet's word
SMALL = 3          # a still is shown at one px of the sheet for this many of its own (MINE, the sheet's alone)
GAP = 24
PLACE, FOOT = (90, 220, 255), (255, 90, 200)   # the two lines' colours (MINE, the sheet's alone)
# The window, the family of its layouts, its name on the sheet; the moment; what the moment is.
SHOWN = [[('phoneUpright', 'upright_phone', 'the upright phone', 'title/first_ride', 'the Title before the first ride'),
          ('phoneUpright', 'upright_phone', 'the upright phone', 'main_menu/early_locked', 'the Main menu of a new player'),
          ('phoneUpright', 'upright_phone', 'the upright phone', 'main_menu/view_victory', 'the Main menu with VIEW VICTORY'),
          ('phoneUpright', 'upright_phone', 'the upright phone', 'main_menu/saved', 'the Main menu with a saved run')],
         [('ipad', 'ipad', 'the iPad', 'main_menu/saved', 'the Main menu with a saved run'),
          ('phoneSideways', 'sideways_phone', 'the sideways phone', 'main_menu/early_locked', 'the Main menu of a new player'),
          ('wide', 'computer', 'the computer', 'main_menu/early_locked', 'the Main menu of a new player')]]


def measured(work, window, family, moment, hooves):
    """The still as drawn, its size, his foot as seen and the place of his hooves in rows of the still, the px of his paint."""
    a, b = (Image.open(work / which / f'{moment}_{window}.png').convert('RGB') for which in ('with', 'bare'))
    if a.size != b.size:
        sys.exit(f'{moment} {window}: the two stills are not of one size')
    d = np.abs(np.asarray(a).astype(np.int16) - np.asarray(b).astype(np.int16)).max(axis=2) > 0
    rows = np.where(d.any(axis=1))[0]
    if len(rows) == 0:
        sys.exit(f'{moment} {window}: the still with the rider\'s layer and the still without it are the same: no sheet')
    return a, int(rows[-1]) + 1, hooves[family] * a.size[1], int(d.sum())


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    work, tree = Path(sys.argv[1]), sys.argv[2]
    row = json.loads((ROOT / 'public/assets/ui/kit/register.json').read_text())['parts'][RIDER]
    hooves = {family: says['hooves'] for family, says in row['on_painting'].items()}
    small, head, note = font(22), font(40), font(26)
    tiles = []
    for line in SHOWN:
        out = []
        for window, family, name, moment, what in line:
            still, foot, place, px = measured(work, window, family, moment, hooves)
            over = place - foot
            hangs = over > WITHIN_PX
            print(f'{moment} {window}: the two stills differ in {px} px; his foot at row {foot}, the place of his hooves {place:.1f} of {still.size[1]}: {abs(over):.1f} px {"over" if over >= 0 else "under"} it, {"HANGS" if hangs else "stands"}')
            tile = still.resize((round(still.size[0] / SMALL), round(still.size[1] / SMALL)), Image.LANCZOS)
            draw = ImageDraw.Draw(tile)
            for y, colour in ((place, PLACE), (foot, FOOT)):
                draw.line([(0, round(y / SMALL)), (tile.size[0], round(y / SMALL))], fill=colour, width=2)
            says = [f'{name}, {still.size[0]} x {still.size[1]}', what,
                    f'{"HE HANGS" if hangs else "he stands"}: {abs(over):.1f} px {"over" if over >= 0 else "under"} the place']
            for words in says:
                if small.getlength(words) > tile.size[0]:
                    sys.exit(f'the sheet\'s line "{words}" is wider than its still')
            out.append((tile, says, hangs))
        tiles.append(out)
    lines = 3
    text_h = lines * 30 + 12
    width = 2 * PAD + max(sum(t.size[0] for t, _, _ in line) + GAP * (len(line) - 1) for line in tiles)
    top = [
        'The Title\'s rider in the painting, as the game draws him: he stands on the Title and on the computer, and hangs clear of the ground on the Main menu of both phones and the iPad',
        f'Row O1615 of the keeper\'s list, a fault of the first ten minutes. {tree}.',
        f'Each still is the game\'s own page, shown at one px for {SMALL} of the window\'s.',
        'THE BLUE LINE: the place of his hooves in the painting, by the knight painter\'s record carried on the rider\'s row of the kit. THE PINK LINE: the foot of his paint as seen',
        f'(the lowest px in which the still differs from the same still drawn without his layer). He hangs where the pink line lies more than {WITHIN_PX} px of the window over the blue one.',
        'The picture and its row are not at fault: on the Main menu the carried layout gives his layer a box higher on the window, and the game lays him in that box.',
        'Working pictures, not approved: the painting and the rider are bound as working pictures (KIT 122).',
    ]
    head_h = 56 + (len(top) - 1) * 36 + 20
    height = PAD + head_h + sum(max(t.size[1] for t, _, _ in line) + text_h + GAP for line in tiles) + 40 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    draw = ImageDraw.Draw(sheet)
    y = PAD
    draw.text((PAD, y), top[0], font=head if font(40).getlength(top[0]) <= width - 2 * PAD else font(int(40 * (width - 2 * PAD) / font(40).getlength(top[0]))), fill=INK)
    y += 56
    for words in top[1:]:
        if note.getlength(words) > width - 2 * PAD:
            sys.exit(f'the sheet\'s line "{words}" is wider than the sheet')
        draw.text((PAD, y), words, font=note, fill=SOFT)
        y += 36
    y += 20
    for line in tiles:
        x = PAD
        tall = max(t.size[1] for t, _, _ in line)
        for tile, says, hangs in line:
            sheet.paste(tile, (x, y))
            draw.rectangle([x - 1, y - 1, x + tile.size[0], y + tile.size[1]], outline=RULE)
            for i, words in enumerate(says):
                draw.text((x, y + tile.size[1] + 8 + i * 30), words, font=small, fill=(INK if i == 2 else SOFT))
            x += tile.size[0] + GAP
        y += tall + text_h + GAP
    draw.text((PAD, y), STATUS, font=small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the rider stands on the Title and hangs clear of the ground on the Main menu, seven moments as the game draws them, not approved - {width}x{height}.jpg'
    sheet.save(out, quality=90)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size} B')


if __name__ == '__main__':
    main()
