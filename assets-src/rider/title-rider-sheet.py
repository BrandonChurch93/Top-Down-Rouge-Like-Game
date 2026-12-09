#!/usr/bin/env python3
"""The sheet of the Title's painted rider beside today's layer (kp1; the lead's order of Dec 9, 2026, 2:55 PM MT:
"A SHEET FIRST, nothing bound: the new rider beside todays layer on the title painting, computer and upright
phone at true size"). Nothing is bound and no file of the kit is written.

  python3 assets-src/rider/title-rider-sheet.py

WHAT THE STILLS ARE, said on each sheet too: NOT the game's own stills. The painted rider is bound nowhere, so the
game cannot draw him; both halves are laid by this script, the same way, so that the two can be set side by side:
the window's painting to cover the window, and over it the rider's picture in the layer's box of the Title's
first moment (`src/ui/layouts/title/first_ride_<window>.json`), whole at its own shape, as large as the box holds,
centred, its `bleed` outside the box: the script's own reading of `src/ui/kit-register.ts` `lay`. The windows are
the four reference windows of `src/data/ui/rules.json`, where a layout's unit is its px_per_pt. The lettering, the
crest and the menu of the Title are NOT drawn.

It PROVES the two stills of a window differ (the lead's rule of Dec 3, 2026, 11:33 PM MT) and MEASURES on the drawn
stills, against the still of the painting alone, the box of what each rider changed: its lowest row is his foot.
No number of the game is typed. JPEG quality 92 (the lead's rule for a side-by-side sheet).
"""
import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
KIT = 'assets-src/ui-kit'
LAYER = 'rider layer (knight; Greatsword rider owed)'  # src/app/title-art.ts `RIDER_AT`
ROW = 'art.title.rider'                                # src/app/title-art.ts `RIDER_ROW`
MOMENT = 'src/ui/layouts/title/first_ride_%s.json'
NEW = 'assets-src/rider/title/rider.json'
PROOF = 'assets-src/rider/proof'
RECORD = 'assets-src/rider/title-rider-sheet.json'
# The sheet's own look, no number of the game: the JPEG's quality (the lead's rule), the gap between the halves,
# the type of the words above them, their line and their margin, in px of the sheet.
QUALITY, GAP, TYPE, LINE, PAD = 92, 20, 26, 36, 12
WINDOWS = ('computer', 'upright_phone', 'ipad', 'sideways_phone')
SAID = {'computer': 'computer', 'upright_phone': 'upright phone', 'ipad': 'iPad', 'sideways_phone': 'sideways phone'}


def at(path):
    return os.path.join(ROOT, path)


def find(elements, name):
    for el in elements:
        if el.get('name') == name:
            return el
        hit = find(el.get('children', []), name)
        if hit:
            return hit
    return None


def font(size, bold=False):
    path = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(path, size) if os.path.exists(path) else ImageFont.load_default()


def window(family, rows, shapes):
    """The painting laid to cover the family's reference window, and the layer's box there, in px."""
    w, h = [v * shapes[family]['px_per_pt'] for v in shapes[family]['pt']]
    painting = Image.open(at(f"{KIT}/{rows['art.title.' + family]['original']}")).convert('RGB')
    f = max(w / painting.width, h / painting.height)
    laid = painting.resize((round(painting.width * f), round(painting.height * f)), Image.LANCZOS)
    x, y = (laid.width - w) // 2, (laid.height - h) // 2
    layout = json.load(open(at(MOMENT % family)))
    box = [v * shapes[family]['px_per_pt'] for v in find(layout['elements'], LAYER)['box']]
    return laid.crop((x, y, x + w, y + h)), box


def lay(still, picture, size, bleed, box):
    """`src/ui/kit-register.ts` `lay` for a piece: whole at its own shape, as large as the box holds, centred, its bleed outside."""
    bx, by, bw, bh = box
    w, h = size
    inner_w, inner_h = w - bleed['left'] - bleed['right'], h - bleed['top'] - bleed['bottom']
    s = min(bw / inner_w, bh / inner_h)
    x = bx + (bw - inner_w * s) / 2 - bleed['left'] * s
    y = by + (bh - inner_h * s) / 2 - bleed['top'] * s
    out = still.convert('RGBA')
    out.alpha_composite(picture.resize((round(w * s), round(h * s)), Image.LANCZOS), (round(x), round(y)))
    return out.convert('RGB'), s


def changed(a, b):
    """The count of pixels in which two stills of one size differ, and the box they lie in."""
    d = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v else 0)
    return d.histogram()[255], d.getbbox()


def main():
    kit = json.load(open(at(f'{KIT}/kit.json')))['rows']
    shapes = json.load(open(at('src/data/ui/rules.json')))['shapes']
    today_row = kit[ROW]
    today = Image.open(at(f"{KIT}/{today_row['original']}")).convert('RGBA')
    none = {'left': 0, 'right': 0, 'top': 0, 'bottom': 0}
    new_row = json.load(open(at(NEW)))
    new = Image.open(at(new_row['file'])).convert('RGBA')
    assert list(today.size) == today_row['size'] and list(new.size) == new_row['size']
    os.makedirs(at(PROOF), exist_ok=True)
    record = {'what': __doc__.split('\n\n')[0].replace('\n', ' '), 'quality': QUALITY, 'windows': {}}
    bad = 0
    for family in WINDOWS:
        bare, box = window(family, kit, shapes)
        a, sa = lay(bare, today, today_row['size'], today_row.get('bleed', none), box)
        b, sb = lay(bare, new, new_row['size'], new_row['bleed'], box)
        n, where = changed(a, b)
        if n == 0:
            bad += 1
        na, box_a = changed(bare, a)
        nb, box_b = changed(bare, b)
        w, h = bare.size
        said = [
            (0, "TODAY'S LAYER (the KN1-1 cut, %dx%d), drawn at %.2f of its size" % (today.width, today.height, sa),
             'Laid by script on the painting, %s %dx%d, true size. Not the game\'s own still; no lettering, no menu.' % (SAID[family], w, h)),
            (w + GAP, 'THE PAINTED RIDER (a working picture, bound nowhere; %dx%d), drawn at %.2f of its size' % (new.width, new.height, sb),
             'Laid by the same script in the same box, its bottom bleed below the box. Take t11, cut and set in dusk by script.'),
        ]
        # The words are broken into lines by the type's own measure; the band is as tall as the longer half needs.
        measure = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        halves = []
        for x, head, line in said:
            lines = []
            for words, f in ((head, font(TYPE, True)), (line, font(TYPE - 4))):
                row = ''
                for word in words.split(' '):
                    if row and measure.textlength(row + ' ' + word, font=f) > w - 2 * PAD:
                        lines.append((row, f))
                        row = word
                    else:
                        row = (row + ' ' + word) if row else word
                lines.append((row, f))
            halves.append((x, lines))
        band = PAD + max(len(lines) for _, lines in halves) * LINE + PAD // 2
        sheet = Image.new('RGB', (w * 2 + GAP, h + band), (16, 14, 20))
        sheet.paste(a, (0, band))
        sheet.paste(b, (w + GAP, band))
        draw = ImageDraw.Draw(sheet)
        for x, lines in halves:
            for i, (words, f) in enumerate(lines):
                draw.text((x + PAD, PAD + i * LINE), words, fill=(236, 226, 204), font=f)
        name = 'Dusk Knight - Title rider today left painted right %s - %dx%d.jpg' % (SAID[family], sheet.width, sheet.height)
        sheet.save(at(f'{PROOF}/{name}'), quality=QUALITY)
        size = os.path.getsize(at(f'{PROOF}/{name}'))
        record['windows'][family] = {
            'sheet': f'{PROOF}/{name}', 'bytes': size, 'window_px': [w, h], 'box_px': box,
            'today': {'drawn_at': round(sa, 4), 'changed_px': na, 'changed_box': list(box_a)},
            'painted': {'drawn_at': round(sb, 4), 'changed_px': nb, 'changed_box': list(box_b)},
            'the_two_differ_by_px': n, 'the_two_differ_in_box': list(where) if where else None,
        }
        print('%s: %s, %d bytes; the two stills DIFFER by %d px; today drawn at %.3f, foot at row %d; painted drawn at %.3f, foot at row %d; the box ends at row %.1f of %d'
              % (family, name, size, n, sa, box_a[3], sb, box_b[3], box[1] + box[3], h))
    with open(at(RECORD), 'w', encoding='utf-8') as f:
        json.dump(record, f, indent=2)
        f.write('\n')
    if bad:
        sys.exit('THE SAME, pixel for pixel, in %d window(s): no sheet of two states' % bad)


if __name__ == '__main__':
    main()
