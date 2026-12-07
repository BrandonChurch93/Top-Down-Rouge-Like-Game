#!/usr/bin/env python3
"""assets-src/floor-la1/offer_earth.py: AN OFFER OF THE WORN EARTH, for a sheet (the lead's ruling of Dec 6, 2026, 10:37 AM MT
on the sheet of the firmer grass: "take 11 rides together with a firmer worn earth. YES to 2 to 3 takes of the worn earth
painted as firmly, a sheet first (the same five windows, the earth lying in take 11) ... nothing packed").

  python3 assets-src/floor-la1/offer_earth.py <the earth's take, or - for the earth in use> <the base's take> <a folder under out/>

It writes into the folder:
  - wear_a.png to wear_e.png, made of the take by THE RECIPE OF THE WEAR IN USE, unchanged (make.py: WEAR, WEAR_LOOK;
    ground.py, wear: the same boxes, the same alpha, the same gain a channel), where a take is given; with - the game's
    own five files stay (the folder then holds none of them);
  - base.png, made of the base's take by offer_base.py's own steps (the recipe of the base in use);
  - offer.json, which names the part, the takes, their sha256 and every file's.
The still's script (tests/world/floors/dev/courtyard-still.mjs --offer <folder>) lays assets-src/ as it is but for these
files under out/ by links and packs it with the game's own packer into <folder>-pack. The same frames under the same
names and of the same px (asserted here): no file of the game is changed, no pack of the game is cut, and the picture
memory is the same to the byte of the frames' sides."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from ground import quilt, cast, wear  # noqa: E402
from make import BASE_OVERLAP_PX, BASE_CAST_SHARES, BASE_CAST_LA1, WEAR, WEAR_LOOK, png_bytes, sharpest  # noqa: E402


def sha(b): return hashlib.sha256(b).hexdigest()


def main():
    if len(sys.argv) != 4: sys.exit(__doc__)
    earth, base_take, folder = sys.argv[1], os.path.abspath(sys.argv[2]), os.path.abspath(sys.argv[3])
    os.makedirs(folder, exist_ok=True)
    for old in os.listdir(folder):
        if old.endswith('.png') or old == 'offer.json': os.remove(os.path.join(folder, old))
    raw = open(base_take, 'rb').read()
    tile, _, _ = quilt(np.asarray(Image.open(base_take).convert('RGB')), BASE_OVERLAP_PX)
    base = Image.fromarray(cast(tile, BASE_CAST_SHARES, BASE_CAST_LA1), 'RGB')
    assert base.size == Image.open(os.path.join(HERE, 'base.png')).size, 'the offered tile has not the px of the base in use'
    b = png_bytes(base)
    open(os.path.join(folder, 'base.png'), 'wb').write(b)
    facts = {'made': 'python3 assets-src/floor-la1/offer_earth.py <the earth\'s take or -> <the base\'s take> <folder>', 'part': 'floor-la1', 'offer': 'earth',
             'take': os.path.basename(base_take), 'take_sha256': sha(raw), 'base_sha256': sha(b), 'base_px': list(base.size),
             'base_in_use_sha256': sha(open(os.path.join(HERE, 'base.png'), 'rb').read()), 'overlap_px': BASE_OVERLAP_PX,
             'earth_take': None, 'earth_in_use': 'floor_earth_t7.png', 'earth_in_use_sha256': sha(open(os.path.join(HERE, 'original', 'floor_earth_t7.png'), 'rb').read()),
             'wear': {}, 'frames_added': 0}
    if earth != '-':
        earth = os.path.abspath(earth)
        raw_e = open(earth, 'rb').read()
        tex = np.asarray(Image.open(earth).convert('RGB'))
        now = np.asarray(Image.open(os.path.join(HERE, 'original', 'floor_earth_t7.png')).convert('RGB'))
        assert tex.shape == now.shape, ('the take has not the px of the earth in use', tex.shape, now.shape)
        px_per_l, _ = sharpest()
        for k, (name, long_l, wide_l, bend, waves, at) in enumerate(WEAR):
            out = Image.fromarray(wear(tex, k, long_l, wide_l, bend, waves, at, px_per_l, WEAR_LOOK), 'RGBA')
            mine = Image.open(os.path.join(HERE, name + '.png'))
            assert out.size == mine.size, (name, 'has not the px of the frame in use', out.size, mine.size)
            # the same shape: the alpha is the script's, not the take's
            assert np.array_equal(np.asarray(out)[..., 3], np.asarray(mine.convert('RGBA'))[..., 3]), (name, 'has not the alpha of the frame in use')
            wb = png_bytes(out)
            assert sha(wb) != sha(open(os.path.join(HERE, name + '.png'), 'rb').read()), (name, 'is the frame in use')
            open(os.path.join(folder, name + '.png'), 'wb').write(wb)
            facts['wear'][name] = {'sha256': sha(wb), 'px': list(out.size)}
        a = tex.astype(np.float32).reshape(-1, 3)
        facts.update({'earth_take': os.path.basename(earth), 'earth_take_sha256': sha(raw_e), 'earth_take_px': [tex.shape[1], tex.shape[0]],
                      'earth_mean_rgb': [round(float(v), 1) for v in a.mean(0)], 'earth_in_use_mean_rgb': [round(float(v), 1) for v in now.astype(np.float32).reshape(-1, 3).mean(0)]})
    json.dump(facts, open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    print(f"offer_earth: {os.path.relpath(folder)}: base.png of {facts['take']}; the wear of {facts['earth_take'] or 'the earth in use (no file of the wear in the folder)'}")


if __name__ == '__main__':
    main()
