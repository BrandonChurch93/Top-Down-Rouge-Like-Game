#!/usr/bin/env python3
"""The proof picture of the five status marks in the pack (the lead's order of Dec 8, 2026, 8:57 AM MT).

    python3 pipeline/art/dev/status-mark-proof.py

Reads the pack as it ships (public/assets/common/pack.json and its sheet) and the marks painter's cut files
by his list (assets-src/marks/status/pack.json), and lays, for each of the five, his cut file and the frame
taken out of the shipped sheet: at 100 percent and enlarged with no smoothing, on a dark and on a pale
ground. Under each pair it says how many pixels differ (alpha anywhere, colour where the pixel shows).
Writes one PNG into assets-src/status-mark/proof/, named with its size. Working pictures, not approved.
No clock is read and nothing is random: the same bytes on every run.
"""
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
HIS = 'assets-src/marks/status/pack.json'
PACK = 'public/assets/common'
OUT = 'assets-src/status-mark/proof'
# sizes of this picture alone: the enlargement, the gaps, the text
TIMES = 6
GAP = 24
TEXT = 22
GROUNDS = [((24, 27, 34), (232, 234, 238), 'on a dark ground'), ((226, 222, 212), (30, 30, 34), 'on a pale ground')]


def main():
    his = json.load(open(os.path.join(ROOT, HIS)))
    pack = json.load(open(os.path.join(ROOT, PACK, 'pack.json')))
    sheets = {}
    pairs = []
    for name in sorted(his['frames']):
        look = name.split('/')[1]
        cut = Image.open(os.path.join(ROOT, os.path.dirname(HIS), his['sheets'][his['frames'][name]['sheet']]['file'])).convert('RGBA')
        f = pack['frames'][name]
        if f['sheet'] not in sheets:
            sheets[f['sheet']] = Image.open(os.path.join(ROOT, PACK, pack['sheets'][f['sheet']]['file'])).convert('RGBA')
        got = sheets[f['sheet']].crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
        other = -1
        if got.size == cut.size:
            a, b = cut.tobytes(), got.tobytes()
            other = sum(1 for i in range(0, len(a), 4) if a[i + 3] != b[i + 3] or (a[i + 3] > 0 and a[i:i + 3] != b[i:i + 3]))
        pairs.append((look, cut, got, other))
    font = ImageFont.load_default(size=TEXT)
    small = ImageFont.load_default(size=TEXT - 6)
    cell_w = max(max(c.width, g.width) for _, c, g, _ in pairs) * TIMES + GAP
    cell_h = max(max(c.height, g.height) for _, c, g, _ in pairs) * TIMES + GAP
    plain_h = max(max(c.height, g.height) for _, c, g, _ in pairs) + GAP
    label_w = 330
    block_h = TEXT + GAP + 2 * plain_h + 2 * cell_h + (TEXT + GAP)
    head = 3 * (TEXT + 8) + GAP
    width = label_w + len(pairs) * cell_w + GAP
    height = head + len(GROUNDS) * block_h + GAP
    img = Image.new('RGB', (width, height), (16, 18, 22))
    d = ImageDraw.Draw(img)
    part = pack['parts']['status-mark']
    d.text((GAP, GAP // 2), 'Dusk Knight: the five status marks in the pack every land loads (common). Working pictures, not approved.', font=font, fill=(240, 240, 244))
    d.text((GAP, GAP // 2 + TEXT + 8), 'Each mark twice: the marks painter\'s cut file, and the frame taken out of the sheet as it ships (%s, %dx%d).' % (pack['sheets'][0]['file'], pack['sheets'][0]['width'], pack['sheets'][0]['height']), font=small, fill=(200, 204, 212))
    d.text((GAP, GAP // 2 + 2 * (TEXT + 8)), 'The part is cut at %.2f px a L by the word "%s"; the pack at %.2f px a L. At 100 percent and %d times enlarged, no smoothing.' % (part['pxPerL'], part.get('closer', ''), pack['pxPerL'], TIMES), font=small, fill=(200, 204, 212))
    y = head
    for ground, ink, says in GROUNDS:
        d.rectangle((0, y, width, y + block_h - GAP // 2), fill=ground)
        d.text((GAP, y + 6), says, font=font, fill=ink)
        rows = [('his cut file, 100 percent', 0, 1), ('from the pack, 100 percent', 1, 1), ('his cut file, %d times' % TIMES, 0, TIMES), ('from the pack, %d times' % TIMES, 1, TIMES)]
        yy = y + TEXT + GAP
        for label, which, k in rows:
            row_h = plain_h if k == 1 else cell_h
            d.text((GAP, yy + row_h // 2 - TEXT // 2), label, font=small, fill=ink)
            for i, (look, cut, got, other) in enumerate(pairs):
                im = (cut, got)[which]
                if k != 1:
                    im = im.resize((im.width * k, im.height * k), Image.NEAREST)
                x = label_w + i * cell_w + (cell_w - im.width) // 2
                img.paste(im, (x, yy + (row_h - im.height) // 2), im)
            yy += row_h
        for i, (look, cut, got, other) in enumerate(pairs):
            says_px = '%s %dx%d: %s' % (look, got.width, got.height, 'another size than the cut' if other < 0 else '%d pixels differ' % other)
            d.text((label_w + i * cell_w + 8, yy), says_px, font=small, fill=ink)
        y += block_h
    os.makedirs(os.path.join(ROOT, OUT), exist_ok=True)
    for old in os.listdir(os.path.join(ROOT, OUT)):
        if old.startswith('Dusk Knight - The five status marks as the common pack holds them'):
            os.remove(os.path.join(ROOT, OUT, old))
    name = 'Dusk Knight - The five status marks as the common pack holds them beside the marks painters cut files, at 100 percent and enlarged - %dx%d.png' % (width, height)
    img.save(os.path.join(ROOT, OUT, name), optimize=True)
    print(os.path.join(OUT, name))
    print(', '.join('%s %d' % (look, other) for look, _, _, other in pairs))
    return 0 if all(other == 0 for _, _, _, other in pairs) else 1


if __name__ == '__main__':
    sys.exit(main())
