#!/usr/bin/env python3
"""The kept keys beside the approved picture as one picture (proof/), every key at 100% of the part's own scale (the
approved Ogre of EN4 brought to it), and below them every key at the size of the sharpest window, where the eye judges them.

Run: python3 assets-src/body-la1-siege-breaker-ogre/keys-proof.py
Reads keys/ (cut-keys.py), keys.json, part.json and passed-in/; types no size of the game: the game size is
part.json's L times the pixels a L the pack keeps, read from pipeline/art/PACK.md's own line."""
import json, os, re
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
PART = json.load(open(os.path.join(HERE, 'part.json')))
CV = SPEC['canvas']
GROUND = (58, 60, 58)
CELL = (CV['footX'] - 290, CV['footY'] - 850, CV['footX'] + 330, CV['footY'] + 40)
LABEL = 26


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    names = [n for sheet in SPEC['sheets'].values() for n in sheet if n not in ('cal', 'unused')]
    order = ['move', 'rest', 'entry', 'open', 'flinch', 'charge-tell', 'charge-strike', 'charge-recovery', 'smash-tell',
             'smash-strike', 'smash-recovery', 'quake-tell', 'quake-strike', 'quake-recovery', 'wrongfoot', 'wallstun', 'death']
    names.sort(key=lambda n: (order.index(n.rsplit('-', 1)[0]), n))
    cw, ch = CELL[2] - CELL[0], CELL[3] - CELL[1]
    cols = 9
    cells = ['APPROVED'] + names
    rows = (len(cells) + cols - 1) // cols
    pack = open(os.path.join(HERE, '..', '..', 'pipeline', 'art', 'PACK.md'), encoding='utf-8').read()
    sharp = float(re.search(r'The pack keeps ([0-9.]+) px a L', pack).group(1))
    small_h = round(PART['size']['L'] * sharp)
    k = small_h / PART['size']['px']
    sw, sh = round(cw * k * 0.8), round(ch * k)
    per_row = (cols * cw - 16) // sw - 1
    band = LABEL + 10 + (sh + 10) * -(-(len(names) + 1) // per_row) + 10
    W, H = cols * cw, rows * (ch + LABEL) + band
    out = Image.new('RGB', (W, H), GROUND)
    d = ImageDraw.Draw(out)
    f = font(18)
    ref = Image.open(os.path.join(HERE, 'passed-in', 'EN4-1-siege-breaker-ogre-cut.png')).convert('RGBA')
    ref = ref.resize((round(ref.width * PART['size']['px'] / ref.height), PART['size']['px']), Image.LANCZOS)
    for i, n in enumerate(cells):
        ox, oy = (i % cols) * cw, (i // cols) * (ch + LABEL)
        if n == 'APPROVED':
            d.rectangle([ox, oy, ox + cw - 1, oy + ch + LABEL - 1], fill=(74, 70, 58))
            out.paste(ref, (ox + (cw - ref.width) // 2, oy + LABEL + (CV['footY'] - CELL[1]) - ref.height), ref)
            d.text((ox + 8, oy + 4), 'APPROVED (EN4-1)', fill=(240, 232, 200), font=f)
        else:
            im = Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA').crop(CELL)
            out.paste(im, (ox, oy + LABEL), im)
            d.text((ox + 8, oy + 4), n, fill=(230, 230, 230), font=f)
    y0 = rows * (ch + LABEL)
    d.rectangle([0, y0, W, H], fill=(48, 50, 48))
    d.text((8, y0 + 4), f'every key at the sharpest window ({small_h} px for {PART["size"]["L"]} L); first the approved picture at the same size', fill=(230, 230, 230), font=f)
    r = ref.resize((round(ref.width * k), round(ref.height * k)), Image.LANCZOS)
    out.paste(r, (8 + (sw - r.width) // 2, y0 + LABEL + 10 + sh - round(20 * k) - r.height), r)
    for i, n in enumerate(names, start=1):
        im = Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA').crop(CELL)
        im = im.resize((round(cw * k), sh), Image.LANCZOS)
        x = 8 + (i % per_row) * sw
        out.paste(im, (x - round(cw * k * 0.1), y0 + LABEL + 10 + (i // per_row) * (sh + 10)), im)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = f'Dusk Knight - Siege-Breaker Ogre kept keys beside the approved EN4-1 Ogre - {W}x{H}.jpg'
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith('Dusk Knight - Siege-Breaker Ogre kept keys beside'):
            os.remove(os.path.join(HERE, 'proof', old))
    out.save(os.path.join(HERE, 'proof', name), quality=90)
    print(name)


if __name__ == '__main__':
    main()
