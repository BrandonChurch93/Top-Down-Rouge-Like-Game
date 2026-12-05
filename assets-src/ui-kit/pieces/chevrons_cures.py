"""THE ATTACK-ENTRY CHEVRONS ON A GROUND OF THEIR OWN COLOUR, AND THREE CURES, BY SCRIPT (KIT 43; the lead's order
of Dec 5, 2026, 2:26 PM MT: "on a danger mark of its own colour ... it nearly vanishes, only the dark edge carries
it. Show me ONE small sheet of that worst case alone with three cures at 100 percent, wide and upright phone: (a)
the dark edge half again as wide; (b) the dark edge as it is with a pale line inside it, the pale of a danger
marks line; (c) both ... No take; the kits own picture, by script"). NOT A STILL OF THE GAME, and NO PICTURE OF THE
KIT IS CHANGED BY IT: the row `icon.chevrons.danger` stays as it is until the lead rules.
SINCE KIT 44 THE LEAD HAS RULED (Dec 5, 2026, 2:37 PM MT: "(a), your pick, the dark edge half again as wide") and the
row's picture IS (a): the row's own word `edge` is set aside here, so that "as it is" stays the picture the lead
looked at (KIT 42's) and the sheet is made as it was made, and the script holds that its column (a) is the
kit's piece.

Run from the repo's root:

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/pieces/chevrons_cures.py <folder> <window>=<side> [...]

Each <window>=<side> names a window (a `_` is written as a space) and the px its marker's box is wide there (said by the one who runs it: the
kit's builder reads no file of src/ui here). It writes one sheet into <folder> and prints its name.

Every picture is made by pieces/make.py (`restyled`) from the piece's own words (`PIECES`), with one word more
for a cure: `edge` (the whole dark edge that many times as wide, the more of it outside the shape) and `pale` (a
line just inside the dark edge). Nothing of a cure is typed here but the lead's own "half again": the pale's
colour is the plan's `Bright interior motion` of the danger palette the setting `danger_mark_palette` starts on
(src/data/plan-tables/GAME-PLAN-settings.json, src/data/settings.json), the colour of a danger mark's pale inner
edge and of a front's pale line (src/world/marks/numbers.ts l.17); its width is the plan's share of the dark
edge's width for that pale edge (`pale_edge_dark_share`, src/data/views.json).

ONE COLUMN MORE THAN THE THREE ORDERED, (d): the mark's pale is all but the face's own colour (the script prints
the contrast of each pale against the face, by the rule of relative luminance the plan's own contrast checks use),
so (b) is shown again with a pale that is one of the kit's own: the pale edge line of the kit's red words
(src/data/ui/styles.json, `treatments`, `red`, `edge`, read by name), the same width.

Each picture is drawn at the scale that lays the piece AS IT IS on its window's box (reduced by Lanczos), so the
chevrons are one size in every column and a wider edge reaches further out; each is shown pointing right and
turned to point left. The ground is the style's own danger colour, flat: the worst ground, not a ground of the
game (a danger mark in the game is laid in the palette's colours over the floor).

IT PROVES THE COLUMNS DIFFER before it writes the sheet: every pair of columns of a window is compared byte for
byte as drawn on the ground; a pair with no difference stops the script with no sheet written.
"""
import importlib.util
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
PACK = ROOT / 'public/assets/ui'
DATA = ROOT / 'src/data'
PIECE = 'icon.chevrons.danger.png'
HALF_AGAIN = 1.5
# The treatment of the styles whose pale edge line the column (d) borrows, and the word that holds it.
WORDS_PALE = ('red', 'edge')
# The sheet's own look, in px of the sheet: nothing here is a number or a colour of the game.
SHEET = '#2b2f36'
LABEL = '#ffeb9c'
INK = '#1a1208'
ROOM = 20
TEXT = 20


def font(size):
    return ImageFont.truetype(str(PACK / 'fonts/Vollkorn-wght.ttf'), size)


def marks_pale():
    """The pale of a danger mark's line and its share of the dark edge's width, each by its name."""
    name = json.loads((DATA / 'settings.json').read_text())['danger_mark_palette']['value']
    for table in json.loads((DATA / 'plan-tables/GAME-PLAN-settings.json').read_text())['tables']:
        head = table['header']
        if not head or 'danger_mark_palette' not in head[0]: continue
        col = next(i for i, h in enumerate(head) if h.startswith('Bright interior motion'))
        row = next(r for r in table['rows'] if '`' + name + '`' in r[0])
        colour = row[col].strip('`').lower()
        share = json.loads((DATA / 'views.json').read_text())['prose']['pale_edge_dark_share']['value']
        return name, colour, share
    raise SystemExit('chevrons_cures: the plan\'s table of danger palettes is not in src/data')


def contrast(a, b):
    """The contrast of two colours `#rrggbb`, lighter over darker, by relative luminance."""
    def luminance(h):
        c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
        c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    hi, lo = sorted((luminance(a), luminance(b)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def main():
    folder = Path(sys.argv[1])
    windows = [(w.split('=')[0].replace('_', ' '), int(w.split('=')[1])) for w in sys.argv[2:]]
    if not windows: raise SystemExit('chevrons_cures: say <window>=<side> for each window')
    spec = importlib.util.spec_from_file_location('make', HERE / 'make.py')
    make = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(make)
    words = make.PIECES[PIECE]
    words = {**words, 'restyled': {k: v for k, v in words['restyled'].items() if k != 'edge'}}
    palette, pale, share = marks_pale()
    styles = json.loads((DATA / 'ui/styles.json').read_text())['treatments']
    ground = styles[words['restyled']['fill']]['color']
    line = {'colour': pale, 'share': share}
    words_pale = styles[WORDS_PALE[0]][WORDS_PALE[1]].lower()
    cures = [
        ('as it is', {}),
        ('(a) the dark edge half again as wide', {'edge': HALF_AGAIN}),
        (f'(b) the mark\'s pale line inside the edge', {'pale': line}),
        ('(c) both', {'edge': HALF_AGAIN, 'pale': line}),
        (f'(d) as (b), the pale of the kit\'s {WORDS_PALE[0]} words', {'pale': {'colour': words_pale, 'share': share}}),
    ]
    made = []
    for name, more in cures:
        picture, edge, _, own, margin = make.restyled({**words, 'restyled': {**words['restyled'], **more}})
        made.append((name, picture, margin))
        print(f'chevrons_cures: {name}: {picture.size[0]} x {picture.size[1]}, margin {margin} px')
    edge = '#' + ''.join(f'{c:02x}' for c in edge)
    ratios = f'against the face {ground}: the dark edge {edge} {contrast(edge, ground):.2f}:1; the mark\'s pale {pale} {contrast(pale, ground):.2f}:1; the {WORDS_PALE[0]} words\' pale {words_pale} {contrast(words_pale, ground):.2f}:1'
    print('chevrons_cures:', ratios)
    as_is = made[0][1]
    ruled = made[1][1]
    if ruled.tobytes() != Image.open(HERE / PIECE).convert('RGBA').tobytes(): raise SystemExit('chevrons_cures: the picture of (a), the cure the lead ruled, is not the kit\'s piece; no sheet written')
    cell_w = cell_h = 0
    rows = []
    for window, side in windows:
        scale = side / as_is.size[0]
        cells = []
        for name, picture, margin in made:
            small = picture.resize((max(1, round(picture.size[0] * scale)), max(1, round(picture.size[1] * scale))), Image.LANCZOS)
            pair = Image.new('RGBA', (small.size[0] * 2 + ROOM, small.size[1]), ground)
            pair.alpha_composite(small, (0, 0))
            pair.alpha_composite(small.rotate(180), (small.size[0] + ROOM, 0))
            cells.append(pair)
            cell_w, cell_h = max(cell_w, pair.size[0]), max(cell_h, pair.size[1])
        # The proof: every pair of columns differs as drawn.
        for i in range(len(cells)):
            for j in range(i + 1, len(cells)):
                a, b = cells[i], cells[j]
                box = (max(a.size[0], b.size[0]), max(a.size[1], b.size[1]))
                pa, pb = Image.new('RGBA', box, ground), Image.new('RGBA', box, ground)
                pa.paste(a, ((box[0] - a.size[0]) // 2, (box[1] - a.size[1]) // 2)); pb.paste(b, ((box[0] - b.size[0]) // 2, (box[1] - b.size[1]) // 2))
                differ = sum(1 for x, y in zip(pa.tobytes(), pb.tobytes()) if x != y)
                if differ == 0: raise SystemExit(f'chevrons_cures: {window}: {made[i][0]} and {made[j][0]} do not differ; no sheet written')
                print(f'chevrons_cures: {window} {side} px: {made[i][0]} against {made[j][0]}: {differ} bytes of {box[0] * box[1] * 4} differ')
        rows.append((window, side, cells))
    col_w = cell_w + ROOM * 2
    small_font = font(TEXT - 5)
    probe = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    col_w = max(col_w, max(round(probe.textlength(name, font=small_font)) for name, _, _ in made) + ROOM)
    head = ROOM + (TEXT + TEXT // 2) * 4 + ROOM // 2
    band = TEXT + ROOM + cell_h + ROOM
    sheet = Image.new('RGBA', (ROOM * 2 + col_w * len(made), head + sum(TEXT + ROOM // 2 + band + ROOM for _ in rows)), SHEET)
    d = ImageDraw.Draw(sheet)
    lines = [
        'KIT 43: the attack-entry chevrons on a ground of their own colour, the three cures ordered and one more. WORKING, NOT APPROVED.',
        f'By script from the kit\'s own picture, at 100 percent; NOT A STILL OF THE GAME. The ground: the style\'s danger colour, {ground}, flat.',
        f'The pale of (b) and (c): the plan\'s Bright interior motion of the palette {palette}; its width {share} of the dark edge\'s. Contrast',
        ratios + '.',
    ]
    for i, text in enumerate(lines): d.text((ROOM, ROOM + i * (TEXT + TEXT // 2)), text, font=font(TEXT - 3), fill=LABEL)
    y = head
    for window, side, cells in rows:
        d.text((ROOM, y), f'{window}: the marker\'s box {side} px', font=font(TEXT), fill=LABEL)
        y += TEXT + ROOM // 2
        sheet.paste(Image.new('RGBA', (col_w * len(made), band), ground), (ROOM, y))
        for i, (cell, (name, _, _)) in enumerate(zip(cells, made)):
            x = ROOM + i * col_w
            d.text((x + ROOM // 2, y + ROOM // 3), name, font=small_font, fill=INK)
            sheet.alpha_composite(cell, (x + (col_w - cell.size[0]) // 2, y + TEXT + ROOM + (cell_h - cell.size[1]) // 2))
        y += band + ROOM
    name = f'Dusk Knight - KIT 43 the attack-entry chevrons on a ground of their own colour, three cures and one more, a look by script, not a still of the game - {sheet.size[0]}x{sheet.size[1]}.png'
    folder.mkdir(parents=True, exist_ok=True)
    sheet.convert('RGB').save(folder / name, optimize=True)
    print('chevrons_cures: written', folder / name, (folder / name).stat().st_size, 'B')


if __name__ == '__main__':
    main()
