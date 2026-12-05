"""The look of KIT 35's two takes (the square tick badge; the icon's seat and its rule), each beside what stands today.

Run from the repo's root:  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_takes_kit35.py <UI5-1.png>

LEFT of each row what stands: the kit's own `badge.iron` laid in a square box as the layouts lay it (its two ends
of `caps` px and no run between them), the kit's tick over it; and the left end of the approved Main Menu's NEW RUN
button (the approved picture's file is passed in: this clone does not hold references/approved/). RIGHT the take,
whole, on the same ground; the badge once more with the kit's tick laid on it. Nothing here is cut for the game:
a working sheet of working pictures. Every size on the sheet is the sheet's own, none is the game's.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / 'assets-src' / 'ui-kit'
TAKES = KIT / 'original' / 'takes'
GROUND = (38, 40, 52, 255)
INK = (236, 226, 200, 255)
CELL = 520
GAP = 28
HEAD = 96
LINE = 30
# The ends of `badge.iron`, px of its file (the register's `caps`).
CAPS = (50, 50)
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 22)
# The box of the NEW RUN button's left end on the approved Main Menu, in its own px (RECIPE.md, KIT 35).
SEAT_BOX = (72, 477, 229, 594)


def fit(im, w, h):
    k = min(w / im.width, h / im.height)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def cell(title, pictures):
    out = Image.new('RGBA', (CELL * len(pictures) + GAP * (len(pictures) - 1), CELL + HEAD), GROUND)
    pen = ImageDraw.Draw(out)
    # The title in lines no wider than the cell.
    lines, line = [], ''
    for word in title.split(' '):
        if line and pen.textlength(line + ' ' + word, font=FONT) > out.width:
            lines.append(line)
            line = word
        else:
            line = (line + ' ' + word).strip()
    lines.append(line)
    assert len(lines) * LINE <= HEAD, title
    for i, text in enumerate(lines):
        pen.text((0, 6 + i * LINE), text, font=FONT, fill=INK)
    for i, p in enumerate(pictures):
        p = fit(p, CELL, CELL)
        out.alpha_composite(p, (i * (CELL + GAP) + (CELL - p.width) // 2, HEAD + (CELL - p.height) // 2))
    return out


def main():
    approved = Image.open(sys.argv[1]).convert('RGBA')
    badge = Image.open(KIT / 'original' / 'redraw' / 'badge.iron.png').convert('RGBA')
    tick = Image.open(KIT / 'original' / 'redraw' / 'icon.tick.png').convert('RGBA')
    # As a plate in slices is laid in a box narrower than its two ends: no run, each end squeezed to half the box.
    # STATED: the sheet's own laying, not a still of the game.
    half = badge.height // 2
    square = Image.new('RGBA', (badge.height, badge.height))
    square.alpha_composite(badge.crop((0, 0, CAPS[0], badge.height)).resize((half, badge.height), Image.LANCZOS), (0, 0))
    square.alpha_composite(badge.crop((badge.width - CAPS[1], 0, badge.width, badge.height)).resize((half, badge.height), Image.LANCZOS), (half, 0))
    over = lambda plate: (lambda p, t: (p.alpha_composite(t, ((p.width - t.width) // 2, (p.height - t.height) // 2)), p)[1])(plate.copy(), fit(tick, plate.width * 0.62, plate.height * 0.62))
    take = Image.open(TAKES / 'badge_tick_t1.png').convert('RGBA')
    seat = Image.open(TAKES / 'icon_seat_t1.png').convert('RGBA')
    rows = [
        cell("TODAY: the kit's long badge in a square box, the tick over it (the sheet's own laying, no still of the game)", [over(fit(square, CELL, CELL))]),
        cell('TAKE 1, the square tick badge: empty, and with the kit\'s tick (NOT APPROVED)', [take, over(fit(take, CELL, CELL))]),
        cell("APPROVED UI5-1: the left end of the Main Menu's NEW RUN button", [approved.crop(SEAT_BOX)]),
        cell("TAKE 1, the icon's seat and its rule (NOT APPROVED)", [seat]),
    ]
    top = [rows[0], rows[1]]
    low = [rows[2], rows[3]]
    w = max(sum(r.width for r in pair) + GAP * 3 for pair in (top, low))
    h = GAP * 3 + rows[0].height + rows[2].height
    sheet = Image.new('RGBA', (w, h), GROUND)
    y = GAP
    for pair in (top, low):
        x = GAP
        for r in pair:
            sheet.alpha_composite(r, (x, y))
            x += r.width + GAP
        y += pair[0].height + GAP
    name = f"Dusk Knight - kit the square tick badge and the icon's seat, take 1 each beside what stands today, working pictures - {sheet.width}x{sheet.height}.png"
    out = KIT / 'proof' / name
    sheet.convert('RGB').save(out, optimize=True)
    print(out, out.stat().st_size)


if __name__ == '__main__':
    main()
