#!/usr/bin/env python3
"""The proof sheets of the three painted screens: each still of the real page (tests/world/kit/stills.mjs)
beside its approved picture at the same size.

    python3 assets-src/ui-kit/proof_screens.py <stills dir> <approved dir> [<what the tree was>]

<stills dir> is out/work/stills/kit of the tree the stills were drawn on; <approved dir> holds the approved
pictures by their own names (references/approved/, read one at a time with git show: this clone is sparse).
An approved picture of the same shape as the window (to 2 in 100 of width over height) is drawn at the
still's size; one of another shape is fitted to the still's width and says so. A window that has no approved
picture of its own stands alone and says so in its caption (the wide window's picture is in the wide sheet). Nothing is drawn by hand: the still is pasted at 100%, the captions are the
only letters added (a caption wider than its picture is broken into lines; none is cut). Writes assets-src/ui-kit/proof/Dusk Knight - kit painted, <screen> at <window> - WxH.png, or .webp where the PNG
would weigh over 2 MB (a WebP is not to the pixel: read a colour off the still, not off the sheet).
"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
STILLS, APPROVED = sys.argv[1], sys.argv[2]
TREE = sys.argv[3] if len(sys.argv) > 3 else ''
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
# Which approved picture a window's still is held against: by key, then True when it is that window's own.
HUD = {'wide': 'UI2-1', 'ipad': 'UI18-1', 'phoneUpright': 'UI18-2'}
SHEETS = {
    'hud': [('hud_wave', lambda w: (HUD.get(w), True))],
    'level_up': [('hand_standard', lambda w: ('UI3-1', w == 'wide'))],
    'chest': [('chest_lands', lambda w: ('UI13-1_m1', w == 'wide')),
              ('chest_peak_five', lambda w: ('UI13-1_m4', w == 'wide')),
              ('chest_summary_no_redraw', lambda w: ('UI13-1_m5', w == 'wide'))],
}
NAMES = {'hud': 'the HUD', 'level_up': 'the Level up hand', 'chest': 'the chest opening'}
CAP, GAP, GROUND = 54, 16, (24, 24, 28)
# A sheet heavier than HEAVY bytes as a PNG is written as a WebP of quality WEBP instead (the lead, Dec 3, 2026, 6:48 PM MT:
# "JPEG or WebP for any proof over 2 MB"); the lighter ones stay PNG, to the pixel.
HEAVY, WEBP = 2_000_000, 90
EDGE, LEAD = 10, 34  # the caption's margin and the step from one of its lines to the next, px of the sheet
FONT = ImageFont.truetype(os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf'), 26)


def approved(key):
    hits = glob.glob(os.path.join(APPROVED, f'Dusk Knight - Approved - {key} - *.png'))
    if len(hits) != 1:
        raise SystemExit(f'the approved picture {key}: {len(hits)} files in {APPROVED}')
    return Image.open(hits[0]).convert('RGB'), os.path.basename(hits[0])


def lines_of(caption, width):
    """The caption broken at its spaces so that no line is wider than the picture under it."""
    lines, line = [], ''
    for word in caption.split(' '):
        longer = (line + ' ' + word).strip()
        if line and FONT.getlength(longer) > width - 2 * EDGE:
            lines.append(line)
            line = word
        else:
            line = longer
    return lines + [line]


def panel(picture, caption, rows):
    """A picture under its caption; `rows` is the pair's tallest caption, so both pictures of a pair start on one line."""
    cap = CAP + LEAD * (rows - 1)
    out = Image.new('RGB', (picture.width, picture.height + cap), GROUND)
    for i, line in enumerate(lines_of(caption, picture.width)):
        ImageDraw.Draw(out).text((EDGE, EDGE + LEAD * i), line, font=FONT, fill=(236, 226, 200))
    out.paste(picture, (0, cap))
    return out


made = []
for screen, rows in SHEETS.items():
    for window, said in WINDOWS.items():
        laid = []
        for moment, pick in rows:
            path = os.path.join(STILLS, screen, f'{moment}_{window}.png')
            still = Image.open(path).convert('RGB')
            key, own = pick(window)
            pair = []
            if key is None:
                note = f'{NAMES[screen]}, {moment}, {said}, {still.width}x{still.height}, at 100%. NO APPROVED PICTURE of this window.'
            elif not own:
                note = f'{NAMES[screen]}, {moment}, {said}, {still.width}x{still.height}, at 100%. NO APPROVED PICTURE of this window ({key} is the wide window\'s: see that sheet).'
            else:
                picture, name = approved(key)
                same = abs(picture.width / picture.height - still.width / still.height) < 0.02 * still.width / still.height
                size = (still.width, still.height) if same else (still.width, round(picture.height * still.width / picture.width))
                how = 'at the still\'s size' if same else 'fitted to the still\'s width (another shape)'
                pair.append((picture.resize(size, Image.LANCZOS), f'APPROVED {key}, {picture.width}x{picture.height}, {how}.'))
                note = f'{NAMES[screen]}, {moment}, {said}, {still.width}x{still.height}, at 100%.'
            pair.append((still, f'PAINTED{" (" + TREE + ")" if TREE else ""}: {note}'))
            rows_of = max(len(lines_of(words, pic.width)) for pic, words in pair)
            laid.append([panel(pic, words, rows_of) for pic, words in pair])
        width = max(sum(p.width for p in pair) + GAP * (len(pair) - 1) for pair in laid)
        height = sum(max(p.height for p in pair) for pair in laid) + GAP * (len(laid) - 1)
        sheet = Image.new('RGB', (width, height), GROUND)
        y = 0
        for pair in laid:
            x = 0
            for p in pair:
                sheet.paste(p, (x, y))
                x += p.width + GAP
            y += max(p.height for p in pair) + GAP
        for old in glob.glob(os.path.join(HERE, 'proof', f'Dusk Knight - kit painted, {screen} at {window} - *.*')):
            os.remove(old)
        stem = os.path.join(HERE, 'proof', f'Dusk Knight - kit painted, {screen} at {window} - {width}x{height}')
        sheet.save(stem + '.png', optimize=True)
        kept = stem + '.png'
        if os.path.getsize(kept) > HEAVY:
            os.remove(kept)
            kept = stem + '.webp'
            sheet.save(kept, quality=WEBP, method=6, use_sharp_yuv=True)
        made.append((os.path.basename(kept), os.path.getsize(kept)))
for name, size in made:
    print(f'{size:>10}  {name}')
