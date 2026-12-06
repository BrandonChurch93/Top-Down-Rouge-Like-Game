#!/usr/bin/env python3
"""The proof sheet of the item icons as they ship (public/assets/items/), for a person to look at.
    python3 pipeline/art/items_proof.py
writes assets-src/items/proof/Dusk Knight - Item icons <count> working picks not approved yet - <W>x<H>.jpg
(JPEG of quality 92). It reads the files and the recipe, draws each at its own size (never larger), and
writes on the sheet that none is approved. It is no part of the game and of no pack."""
import glob, json, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PART, OUT = os.path.join(ROOT, 'assets-src/items'), os.path.join(ROOT, 'public/assets/items')
COLS, CELL, ART, PAD, HEAD, BAND, LABEL = 9, 208, 180, 16, 96, 40, 44
GROUND, TILE, INK, DIM, WARN = (24, 26, 30), (52, 56, 64), (236, 232, 220), (160, 160, 150), (255, 196, 64)
KINDS = [('weapon icon', 'WEAPONS'), ('evolved icon', 'EVOLVED WEAPONS'), ('fused icon', 'FUSED WEAPONS'), ('relic icon', 'RELICS'), ('pickup', 'PICK-UPS')]

def font(px):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, px)
    return ImageFont.load_default(px)

def main():
    recipe = json.load(open(os.path.join(PART, 'recipe.json'), encoding='utf8'))
    rows = sum(-(-sum(1 for i in recipe['items'] if i['kind'] == k) // COLS) for k, _ in KINDS)
    W = PAD * 2 + COLS * CELL
    H = HEAD + len(KINDS) * BAND + rows * (CELL + LABEL) + PAD
    sheet = Image.new('RGB', (W, H), GROUND)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, 14), f"Dusk Knight: the {len(recipe['items'])} item icons as they ship (public/assets/items/, long side at most {recipe['max']['px']} px, shown at {ART} px at most)", font=font(24), fill=INK)
    d.text((PAD, 52), 'WORKING PICKS, NOT APPROVED YET. Plain crops of the reference rounds 3 and 4; nothing repainted.', font=font(24), fill=WARN)
    y = HEAD
    for kind, title in KINDS:
        items = [i for i in recipe['items'] if i['kind'] == kind]
        d.text((PAD, y + 8), f'{title} ({len(items)}), not approved yet', font=font(20), fill=WARN)
        y += BAND
        for n, it in enumerate(items):
            x = PAD + (n % COLS) * CELL
            yy = y + (n // COLS) * (CELL + LABEL)
            d.rectangle((x + 4, yy + 4, x + CELL - 5, yy + CELL - 5), fill=TILE)
            im = Image.open(os.path.join(OUT, it['id'] + '.webp')).convert('RGBA')
            size = im.size
            im.thumbnail((ART, ART), Image.LANCZOS)
            sheet.paste(im, (x + (CELL - im.width) // 2, yy + (CELL - im.height) // 2), im)
            name = it['id'] if len(it['id']) <= 24 else it['id'][:23] + '…'
            d.text((x + 6, yy + CELL - 2), name, font=font(14), fill=INK)
            d.text((x + 6, yy + CELL + 16), f"{(it.get('name') or '')[:20]}  {size[0]}x{size[1]}".strip(), font=font(12), fill=DIM)
        y += -(-len(items) // COLS) * (CELL + LABEL)
    out = os.path.join(PART, 'proof')
    os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, 'Dusk Knight - Item icons *.jpg')): os.remove(old)
    path = os.path.join(out, f'Dusk Knight - Item icons {len(recipe["items"])} working picks not approved yet - {W}x{H}.jpg')
    sheet.save(path, 'JPEG', quality=92)
    print(os.path.relpath(path, ROOT), os.path.getsize(path), 'bytes')

if __name__ == '__main__':
    main()
