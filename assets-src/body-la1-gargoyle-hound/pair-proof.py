#!/usr/bin/env python3
"""LR323's own proof of the outline pair on the crowd of the level: the same crowd bare and with the pair.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --at <second>
     python3 assets-src/body-la1-gargoyle-hound/pair-proof.py

For each of the four windows one sheet (JPEG, quality 92), from two stills of the same tick that still.mjs
wrote under out/work/bodies/: `bare` (the painted bodies with no outline pair: the frames `edge-` unanswered)
and `on` (the same with the dark edge and the ivory companion, as the game lays them):
  top left   the crowd bare at 1:1          top right   the same place with the pair at 1:1
  under each its middle at 300 percent (nearest pixel, so the game's own pixels show).
The place is where the pair changes the most pixels: the thick of the crowd, Boar Raiders and Gargoyle Hounds.
The script stops and writes no sheet when the two stills are one picture (body-common/differ.py), and prints how
many pixels differ in each place it shows.
The pictures hold no word: the file names say what each holds. No size of the game is typed: the crop is the
page's own, a share of the still.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
from differ import must_differ  # noqa: E402
import sheet as S  # noqa: E402  (the legend on the picture)
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'out/work/bodies')
PROOF = os.path.join(HERE, 'proof')
PAD = 12
ZOOM = 3
LABELS = {'wide': 'wide', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}


def save(im, what, legend=()):
    im = S.legend(im, what, list(legend))
    name = f'Dusk Knight - {what} - {im.width}x{im.height}.jpg'
    for old in os.listdir(PROOF):
        if old.startswith(f'Dusk Knight - {what} - '):
            os.remove(os.path.join(PROOF, old))
    path = os.path.join(PROOF, name)
    im.convert('RGB').save(path, quality=92)
    print(f'{name}  {os.path.getsize(path)} bytes')


def thickest(changed, bw, bh):
    """The top left of the box of bw x bh that holds the most changed pixels."""
    s = np.pad(changed.astype(np.int64).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    box = s[bh:, bw:] - s[:-bh, bw:] - s[bh:, :-bw] + s[:-bh, :-bw]
    y, x = np.unravel_index(box.argmax(), box.shape)
    return int(x), int(y)


def main():
    facts = json.load(open(os.path.join(OUT, 'FACTS.json')))
    for window, label in LABELS.items():
        f = next((s for s in facts['stills'] if s.get('window') == window and s.get('painter') == 'bare'), None)
        if f is None:
            continue
        bare = Image.open(os.path.join(OUT, f'level-{window}-bare.png')).convert('RGB')
        pair = Image.open(os.path.join(OUT, f'level-{window}-on.png')).convert('RGB')
        # the page's own crop: a part of the still's shorter side, and its middle third for the 300 percent
        side = min(bare.size)
        bw, bh = int(side * 0.5) // ZOOM * ZOOM, int(side * 0.375) // ZOOM * ZOOM
        changed = (np.array(bare) != np.array(pair)).any(axis=2)
        x, y = thickest(changed, bw, bh)
        box = (x, y, x + bw, y + bh)
        ix, iy = thickest(changed[y:y + bh, x:x + bw], bw // ZOOM, bh // ZOOM)
        inset = (x + ix, y + iy, x + ix + bw // ZOOM, y + iy + bh // ZOOM)
        # the proof that the sheet's two halves are two stills (the lead, Dec 3, 2026, 11:34 PM MT)
        must_differ(bare.crop(box), pair.crop(box), f'LR323 {label}, bare and with the pair, the place at 100 percent')
        must_differ(bare.crop(inset), pair.crop(inset), f'LR323 {label}, bare and with the pair, its middle at {ZOOM}00 percent')
        sheet = Image.new('RGB', (2 * bw + 3 * PAD, 2 * bh + 3 * PAD), (24, 24, 24))
        for col, im in enumerate((bare, pair)):
            sheet.paste(im.crop(box), (PAD + col * (bw + PAD), PAD))
            sheet.paste(im.crop(inset).resize((bw, bh), Image.NEAREST), (PAD + col * (bw + PAD), 2 * PAD + bh))
        save(sheet, f'LR323 the crowd bare and with the outline pair in the level {label} at 100 percent with {ZOOM}00 percent under second {round(f["clockS"])} seed {f["seed"]}', [
            f"LEFT COLUMN: the game's own {label} window in the level, second {round(f['clockS'])} of seed {f['seed']}, the bodies painted BARE (no outline pair). RIGHT COLUMN: the same tick with the outline pair of LR323 (the dark edge and the ivory edge round each body).",
            f"TOP ROW: the place where the two stills part most ({bw}x{bh} px at {x},{y}) at 100 percent. BOTTOM ROW: its densest part ({bw // ZOOM}x{bh // ZOOM} px at {inset[0]},{inset[1]}) at {ZOOM}00 percent, nearest pixel.",
            "MEASURED before this sheet was written (body-common/differ.py): left and right are not one picture, at 100 percent and in the part shown larger.",
            "BUILT: both columns are the game's own window; the knight is the scene's stand-in, the marks and bars are the scene's.",
        ])


if __name__ == '__main__':
    main()
