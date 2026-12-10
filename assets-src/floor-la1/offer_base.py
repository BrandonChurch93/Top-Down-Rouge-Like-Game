#!/usr/bin/env python3
"""assets-src/floor-la1/offer_base.py: AN OFFER OF THE BASE, for a sheet (the lead's ruling of Dec 6, 2026, 7:23 AM MT:
"ONE new take of the base painted for 8.33 L with firmer blades ... a sheet first ..., nothing packed before my word").

  python3 assets-src/floor-la1/offer_base.py <the take's file> <a folder under out/>

It writes into the folder base.png, made of the take by THE RECIPE OF THE BASE IN USE, unchanged (make.py, build): the
take joined to itself so that it repeats by itself (ground.py, quilt, with make.py's BASE_OVERLAP_PX), then its colours
sent through make.py's own curve to LA1's grass (ground.py, cast, BASE_CAST_SHARES and BASE_CAST_LA1); and offer.json,
which names the part, the take, its sha256 and the tile's. The still's script (tests/world/floors/dev/courtyard-still.mjs
--offer <folder>) lays assets-src/ as it is but for this one file under out/ by links and packs it with the game's own
packer into <folder>-pack. The same frame under the same name and of the same px: no file of the game is changed, no
pack of the game is cut, and the picture memory is the same to the byte of the frame's side (asserted here: the tile
has the px of assets-src/floor-la1/base.png)."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from ground import quilt, cast  # noqa: E402
from make import BASE_OVERLAP_PX, BASE_CAST_SHARES, BASE_CAST_LA1, png_bytes  # noqa: E402


def sha(b): return hashlib.sha256(b).hexdigest()


def main():
    if len(sys.argv) != 3: sys.exit(__doc__)
    take, folder = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
    os.makedirs(folder, exist_ok=True)
    raw = open(take, 'rb').read()
    tile, cols, rows = quilt(np.asarray(Image.open(take).convert('RGB')), BASE_OVERLAP_PX)
    base = Image.fromarray(cast(tile, BASE_CAST_SHARES, BASE_CAST_LA1), 'RGB')
    now = Image.open(os.path.join(HERE, 'base.png'))
    assert base.size == now.size, ('the offered tile has not the px of the base in use', base.size, now.size)
    b = png_bytes(base)
    open(os.path.join(folder, 'base.png'), 'wb').write(b)
    a = np.asarray(base).astype(np.float32)
    facts = {'made': 'python3 assets-src/floor-la1/offer_base.py <the take> <folder>', 'part': 'floor-la1', 'offer': 'base',
             'take': os.path.basename(take), 'take_sha256': sha(raw), 'take_px': list(Image.open(take).size),
             'base_px': list(base.size), 'base_sha256': sha(b), 'base_bytes': len(b),
             'base_in_use_sha256': sha(open(os.path.join(HERE, 'base.png'), 'rb').read()),
             'overlap_px': BASE_OVERLAP_PX, 'mean_rgb': [round(float(v), 1) for v in a.reshape(-1, 3).mean(0)], 'frames_added': 0}
    assert facts['base_sha256'] != facts['base_in_use_sha256'], 'the offer is the base in use'
    json.dump(facts, open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    print(f"offer_base: {os.path.relpath(folder)}: base.png {base.size[0]}x{base.size[1]} of {facts['take']} ({facts['take_sha256'][:8]}), mean {facts['mean_rgb']}")


if __name__ == '__main__':
    main()
