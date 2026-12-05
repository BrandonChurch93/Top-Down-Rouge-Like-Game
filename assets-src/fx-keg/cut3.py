"""The two puffs of smoke at the PART'S ONE SCALE (the pack knows one size for a part: pipeline/art/pack.mjs, "size").

The part `fx-keg` is sized by the standing keg of take 2 (part.json, "size": KEG_PX source pixels stand for KEG_L).
The puffs are pieces of take 1 (pieces/puff-1.png, pieces/puff-2.png, cut by cut.py, nothing scaled) and are a
picture of another size: the old puff stands SMOKE_L tall in the game (PICK of sheet 2: "so that the smoke of a blast
fills most of a Landing ring", Card Bo1, without a picture drawn larger than it is packed). So that one part holds
both, each puff is written once more under smoke/, scaled by (KEG_PX / KEG_L) / (OLD_PUFF_PX / SMOKE_L): larger in the
file, and packed at the pack's own pixels a L no larger than the piece itself. Colour is scaled with its alpha
(premultiplied), so no dark rim grows at the edge. Every other pixel of the part is a take's own.
Writes smoke/puff-1.png, smoke/puff-2.png and smoke/index.json with what it measured.
"""
import json, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PART = json.load(open(os.path.join(HERE, 'part.json')))
KEG_PX, KEG_L = PART['size']['px'], PART['size']['L']
SMOKE_L = 2.2


def scaled(im, k):
    a = np.asarray(im.convert('RGBA')).astype(np.float32) / 255.0
    pre = np.dstack([a[..., :3] * a[..., 3:4], a[..., 3:4]])
    w, h = round(im.width * k), round(im.height * k)
    chans = [np.asarray(Image.fromarray(pre[..., c], mode='F').resize((w, h), Image.LANCZOS)) for c in range(4)]
    alpha = np.clip(chans[3], 0, 1)
    rgb = [np.where(alpha > 1e-4, np.clip(chans[c], 0, 1) / np.maximum(alpha, 1e-4), 0) for c in range(3)]
    out = np.dstack([np.clip(c, 0, 1) for c in rgb] + [alpha])
    return Image.fromarray(np.round(out * 255).astype(np.uint8), 'RGBA')


def main():
    old = Image.open(os.path.join(HERE, 'pieces', 'puff-2.png'))
    k = (KEG_PX / KEG_L) / (old.height / SMOKE_L)
    os.makedirs(os.path.join(HERE, 'smoke'), exist_ok=True)
    said = {'from': 'pieces/puff-1.png, pieces/puff-2.png (take 1, cut.py)', 'kegPx': KEG_PX, 'kegL': KEG_L, 'smokeL': SMOKE_L, 'oldPuffPx': old.height, 'times': round(k, 6), 'pieces': {}}
    for name in ('puff-1', 'puff-2'):
        im = Image.open(os.path.join(HERE, 'pieces', f'{name}.png'))
        out = scaled(im, k)
        out.save(os.path.join(HERE, 'smoke', f'{name}.png'), optimize=True)
        said['pieces'][name] = {'was': list(im.size), 'is': list(out.size), 'tallL': round(out.height * KEG_L / KEG_PX, 4), 'bytes': os.path.getsize(os.path.join(HERE, 'smoke', f'{name}.png'))}
        print(name, said['pieces'][name])
    json.dump(said, open(os.path.join(HERE, 'smoke', 'index.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
