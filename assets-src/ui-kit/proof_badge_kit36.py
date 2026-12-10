"""KIT 36's before and after: the worn tick's badge on Loadout and on the Stable, the long badge and the square one.

Run from the repo's root:  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_badge_kit36.py <main's short sha>

The stills are the game's own (tests/world/kit/stills.mjs, the built page, `--out out/work/stills/badge-old` on the
pack of 50f73e1a and `--out out/work/stills/badge-new` on the pack of this tree; RECIPE.md, KIT 36, says how). The
sheet is NOT composed before the two stills of a screen are PROVED to differ, and to differ in the badge's place
alone: what differs must lie in one box no larger than MOST_SIDE px of the still (the sheet's own bound, far under
any other thing of the screen), and the script says the count. Every size here is the sheet's own, none the game's.
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / 'assets-src' / 'ui-kit'
STILLS = ROOT / 'out' / 'work' / 'stills'
# The screens' moments and the window, as stills.mjs names its files.
MOMENTS = [('LOADOUT', 'loadout/save_a_wide.png'), ('THE STABLE', 'stable/stall_save_a_wide.png')]
GROUND = (38, 40, 52)
INK = (236, 226, 200)
MARK = (255, 255, 255)
WHOLE_W = 800
GAP = 24
HEAD = 44
# The crop about the badge, px of the still, and how many times it is enlarged (nearest: the game's own pixels).
CROP = (100, 40)
TIMES = 8
MOST_SIDE = 64
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 22)


def differs(old, new, name):
    """The box of what differs between the two stills; a fault where they are the same or differ beyond the badge."""
    assert old.size == new.size, f'{name}: the two stills are of two sizes: {old.size}, {new.size}'
    d = ImageChops.difference(old, new)
    box = d.getbbox()
    assert box is not None, f'{name}: the two stills are the same to the pixel: no before and after to show'
    assert box[2] - box[0] <= MOST_SIDE and box[3] - box[1] <= MOST_SIDE, f'{name}: the stills differ beyond the badge: {box}'
    px = d.crop(box).convert('L').point(lambda v: 255 if v else 0)
    count = px.histogram()[255]
    most = max(max(band.getextrema()) for band in d.split())
    return box, count, most


def block(title, old, new, box):
    cx, cy = (box[0] + box[2]) // 2, (box[1] + box[3]) // 2
    x0 = min(max(0, cx - CROP[0] // 2), old.width - CROP[0])
    y0 = min(max(0, cy - CROP[1] // 2), old.height - CROP[1])
    region = (x0, y0, x0 + CROP[0], y0 + CROP[1])
    k = WHOLE_W / old.width
    whole_h = round(old.height * k)
    crop_h = CROP[1] * TIMES
    out = Image.new('RGB', (WHOLE_W * 2 + GAP, HEAD + whole_h + GAP + crop_h), GROUND)
    pen = ImageDraw.Draw(out)
    for i, (word, still) in enumerate((('BEFORE: the long badge squeezed square', old), ('AFTER: the square badge, NOT APPROVED', new))):
        x = i * (WHOLE_W + GAP)
        assert pen.textlength(f'{title}, {word}', font=FONT) <= WHOLE_W, f'{title}, {word}: the title is wider than its still'
        pen.text((x, 8), f'{title}, {word}', font=FONT, fill=INK)
        out.paste(still.resize((WHOLE_W, whole_h), Image.LANCZOS), (x, HEAD))
        # The sheet's own mark: where the enlarged crop below is taken from.
        pen.rectangle((x + region[0] * k - 3, HEAD + region[1] * k - 3, x + region[2] * k + 3, HEAD + region[3] * k + 3), outline=MARK, width=2)
        out.paste(still.crop(region).resize((CROP[0] * TIMES, crop_h), Image.NEAREST), (x, HEAD + whole_h + GAP))
    return out


def main():
    main_sha = sys.argv[1]
    blocks = []
    for title, file in MOMENTS:
        old = Image.open(STILLS / 'badge-old' / file).convert('RGB')
        new = Image.open(STILLS / 'badge-new' / file).convert('RGB')
        box, count, most = differs(old, new, file)
        print(f'{file}: {old.width}x{old.height}; differ in {count} px, all inside {box}, by up to {most} of 255; nothing else of the still differs')
        blocks.append(block(title, old, new, box))
    w = max(b.width for b in blocks) + GAP * 2
    h = sum(b.height for b in blocks) + GAP * (len(blocks) + 1)
    sheet = Image.new('RGB', (w, h), GROUND)
    y = GAP
    for b in blocks:
        sheet.paste(b, (GAP, y))
        y += b.height + GAP
    name = f"Dusk Knight - kit the worn tick's badge before and after on Loadout and the Stable, the game's own stills, main {main_sha} - {sheet.width}x{sheet.height}.png"
    out = KIT / 'proof' / name
    sheet.save(out, optimize=True)
    print(out, out.stat().st_size)


if __name__ == '__main__':
    main()
