"""Rebuild the ten Highdawn keys from the game's painted Round 5 originals."""
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parents[1]
ROOT = OUT.parents[2]
CAT = json.loads((ROOT / 'src/data/catalogue.json').read_text())
IDS = CAT['groups']['Bestiary / LA8: Highdawn Terrace']['order'][:10]
ART = ROOT / 'references/drafts/round-5/clean'
LAND = next((ROOT / 'references/approved').glob('* - LA8 - *'))
LANCZOS = Image.Resampling.LANCZOS


def cut(index):
    key = f'EN{36 + index // 5}-{1 + index % 5}'
    src = next(ART.glob(f'* {key} - Clean -*'))
    im = Image.open(src).convert('RGBA')
    alpha = np.array(im.getchannel('A'))
    # Retain only the connected painted silhouette and its subpixel edge.
    _, labels, boxes, _ = cv2.connectedComponentsWithStats((alpha > 60).astype('uint8'))
    main = labels == (1 + boxes[1:, 4].argmax())
    fringe = cv2.dilate(main.astype('uint8'), np.ones((5, 5), 'uint8'))
    alpha[(fringe == 0) | (alpha < 12)] = 0
    im.putalpha(Image.fromarray(alpha))
    x0, y0, x1, y1 = im.getbbox()
    if index == 3:
        # A floating notched tuning halo, clear of the helm. Both pieces
        # downsample from the source; no repaint of the gold ornament.
        ring = im.crop((x0, y0, x1, 189))
        ring = ring.crop(ring.getbbox())
        robe = im.crop((x0, 208, x1, y1))
        robe.thumbnail((131, 400), LANCZOS)
        ring.thumbnail((150, 92), LANCZOS)
        frame = Image.new('RGBA', (150, ring.height + 12 + robe.height))
        frame.alpha_composite(ring, ((150-ring.width)//2, 0))
        frame.alpha_composite(robe, ((150-robe.width)//2, ring.height+12))
    else:
        # Keep a centered origin rather than centering the asymmetric flag.
        pivot = {8: 528, 7: 611, 2: 635}.get(index, (x0+x1)//2)
        half = max(x1-pivot, pivot-x0)
        frame = im.crop((pivot-half, y0, pivot+half, y1))
        frame.thumbnail((506, 506), LANCZOS)
    body = Image.new('RGBA', (frame.width + 6, frame.height + 6))
    body.alpha_composite(frame, (3, 3))
    edge = body.getchannel('A').filter(ImageFilter.MaxFilter(3))
    ink = Image.new('RGBA', body.size, (9, 7, 13, 0))
    ink.putalpha(edge)
    ink.alpha_composite(body)
    ink.save(OUT / (IDS[index] + '.png'), optimize=True)


if __name__ == '__main__':
    for i in range(10):
        cut(i)
    view = Image.open(LAND).convert('RGBA').crop((414, 269, 1254, 679))
    for i, name in enumerate(IDS):
        sprite = Image.open(OUT / (name + '.png'))
        assert sprite.mode == 'RGBA' and 256 <= max(sprite.size) <= 512
        box = sprite.getbbox()
        assert min(box[0], box[1], sprite.width-box[2], sprite.height-box[3]) >= 1
        span = round(96.4 * (.55, .55, .98, .70, .6, 1.10, .98, .7, .84, .89)[i])
        sprite.thumbnail((span, span), LANCZOS)
        x = 92 + 164*(i%5) - 23*(i//5)
        y = 128 + 170*(i//5) + (i%2)*41
        view.alpha_composite(sprite, (x-sprite.width//2, y-sprite.height))
    view.convert('RGB').save(OUT / 'proof/terrace.webp', quality=95)
