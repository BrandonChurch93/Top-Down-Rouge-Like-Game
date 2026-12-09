#!/usr/bin/env python3
"""assets-src/floor-la1/offer_sharp.py: THE BASE SHARPENED BY SCRIPT, AN OFFER FOR A SHEET ALONE (row O1842 of
work/OWED.md, the floor soft at the closer start; the lead's word of Dec 9, 2026, 3:57 PM MT: "YES to the sheet, and
NOW ... the sharpening costs no byte ... today beside the mild step and one step stronger. Nothing goes into the pack
before my word.").

  python3 assets-src/floor-la1/offer_sharp.py <mild|stronger> <a folder under out/>

It writes into the folder base.png and offer.json. base.png is assets-src/floor-la1/base.png, the tile in use, with the
fine detail of its LIGHTNESS raised: each px takes, on all three colours alike, STEPS[step].times of the difference
between its lightness and the lightness blurred over STEPS[step].blur_px (an unsharp mask on the lightness: the hue of a
px does not turn). No take, no clock, no random number: the same tile gives the same bytes.

THE TILE STILL REPEATS BY ITSELF: the blur reads across the tile's edges as the lay lays the tile beside itself (wrap),
and that is asserted here: the tile moved half its side each way and then sharpened is, px for px, the sharpened tile
moved the same way.

The still's script (tests/world/floors/dev/courtyard-still.mjs --offer <folder>) lays assets-src/ as it is but for this
one file under out/ by links and packs it with the game's own packer into <folder>-pack. The same frame under the same
name and of the same px: no file of the game is changed, no pack of the game is cut, and the picture memory is the same
to the byte (asserted here: the tile has the px and the mode of the tile in use)."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from make import png_bytes  # noqa: E402

# The script's own two steps, picked by eye on a scratch picture of the tile at its own px (Dec 9, 2026): none a number
# of the game. `blur_px` is the width (sigma) of the blur the fine detail is told from, `times` how much of it is added.
STEPS = {'mild': {'blur_px': 1.2, 'times': 0.9}, 'stronger': {'blur_px': 1.2, 'times': 1.6}}
LIGHT = np.array([0.2126, 0.7152, 0.0722], np.float32)   # the lightness of a px, as the shares of red, green, blue


def sha(b): return hashlib.sha256(b).hexdigest()


def sharpened(tile, blur_px, times):
    """The tile (uint8, RGB) with `times` of its lightness' fine detail added; the blur wraps at the tile's edges."""
    a = tile.astype(np.float32)
    light = a @ LIGHT
    fine = light - gaussian_filter(light, blur_px, mode='wrap')
    return np.clip(a + times * fine[..., None], 0, 255).round().astype(np.uint8)


def fine_step(tile):
    """How crisp a tile is, as one figure: the mean step of lightness from a px to its neighbour, both ways, wrapped."""
    light = tile.astype(np.float32) @ LIGHT
    return float((np.abs(light - np.roll(light, 1, 0)).mean() + np.abs(light - np.roll(light, 1, 1)).mean()) / 2)


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in STEPS: sys.exit(__doc__)
    step, folder = sys.argv[1], os.path.abspath(sys.argv[2])
    os.makedirs(folder, exist_ok=True)
    in_use = os.path.join(HERE, 'base.png')
    raw = open(in_use, 'rb').read()
    now = Image.open(in_use)
    assert now.mode == 'RGB', ('the tile in use is not RGB', now.mode)
    tile = np.asarray(now)
    s = STEPS[step]
    out = sharpened(tile, s['blur_px'], s['times'])
    half = (tile.shape[0] // 2, tile.shape[1] // 2)
    moved = sharpened(np.roll(tile, half, (0, 1)), s['blur_px'], s['times'])
    assert (moved == np.roll(out, half, (0, 1))).all(), 'the sharpened tile does not repeat as the tile in use does'
    base = Image.fromarray(out, 'RGB')
    assert base.size == now.size and base.mode == now.mode, ('the offered tile has not the px of the base in use', base.size, now.size)
    b = png_bytes(base)
    open(os.path.join(folder, 'base.png'), 'wb').write(b)
    differ = int((out != tile).any(-1).sum())
    facts = {'made': f'python3 assets-src/floor-la1/offer_sharp.py {step} <folder>', 'part': 'floor-la1', 'offer': 'base, sharpened by script',
             'step': step, 'blur_px': s['blur_px'], 'times': s['times'], 'take': 'none: the tile in use, by script',
             'base_px': list(base.size), 'base_sha256': sha(b), 'base_bytes': len(b),
             'base_in_use_sha256': sha(raw), 'base_in_use_bytes': len(raw),
             'px_that_differ_from_the_tile_in_use': differ, 'px_of_the_tile': int(tile.shape[0] * tile.shape[1]),
             'fine_step': {'in_use': round(fine_step(tile), 3), 'offered': round(fine_step(out), 3)},
             'mean_rgb': {'in_use': [round(float(v), 1) for v in tile.reshape(-1, 3).mean(0)], 'offered': [round(float(v), 1) for v in out.reshape(-1, 3).mean(0)]},
             'px_at_the_ends_of_the_scale': {'in_use': int(((tile == 0) | (tile == 255)).any(-1).sum()), 'offered': int(((out == 0) | (out == 255)).any(-1).sum())},
             'repeats_by_itself': True, 'frames_added': 0}
    assert facts['base_sha256'] != facts['base_in_use_sha256'], 'the offer is the base in use'
    json.dump(facts, open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    print(f"offer_sharp: {os.path.relpath(folder)}: base.png {base.size[0]}x{base.size[1]}, the step {step} (blur {s['blur_px']} px, times {s['times']}); "
          f"fine step {facts['fine_step']['in_use']} in use, {facts['fine_step']['offered']} offered; mean {facts['mean_rgb']['in_use']} and {facts['mean_rgb']['offered']}; "
          f"{differ} of {facts['px_of_the_tile']} px differ; {len(b)} bytes against {len(raw)}")


if __name__ == '__main__':
    main()
