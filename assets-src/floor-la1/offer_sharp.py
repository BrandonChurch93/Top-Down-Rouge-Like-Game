#!/usr/bin/env python3
"""assets-src/floor-la1/offer_sharp.py: THE BASE SHARPENED BY SCRIPT, AN OFFER FOR A SHEET ALONE (row O1842 of
work/OWED.md, the floor soft at the closer start; the lead's word of Dec 9, 2026, 3:57 PM MT: "YES to the sheet, and
NOW ... the sharpening costs no byte ... today beside the mild step and one step stronger. Nothing goes into the pack
before my word.").

  python3 assets-src/floor-la1/offer_sharp.py <mild|stronger> <a folder under out/>
  python3 assets-src/floor-la1/offer_sharp.py mild <a folder under out/> wear     (the tile AND the five pieces of wear: a trial)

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
to the byte (asserted here: the tile has the px and the mode of the tile in use).

SINCE THE CUT (Dec 9, 2026, the lead's word of 4:37 PM MT) THE MILD STEP IS IN make.py, on the tile and on the colour of
the five pieces of wear (sharpen.py holds the sums, the same as were here): the tile in the folder is the sharpened one.
This script is the record of how the offers of the sheets were made on the tree a2890accfcf8a845855fa63955690f4fa2f0a064
and REFUSES to run on a tile already sharpened (it would sharpen it twice)."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from make import png_bytes  # noqa: E402

from sharpen import STEPS, sharpened, wear_sharpened, fine_step  # noqa: E402,F401 (the step's own sums: sharpen.py beside this file, since the cut of Dec 9, 2026)


def sha(b): return hashlib.sha256(b).hexdigest()


# THE WORN EARTH, A TRIAL (the lead's word of Dec 9, 2026, 4:37 PM MT: "the same mild step tried by script on the five
# pieces of wear, their colour alone, the edge of their see-through part untouched"): the five pieces by their files.
WEAR = ('wear_a', 'wear_b', 'wear_c', 'wear_d', 'wear_e')


def main():
    with_wear = len(sys.argv) == 4 and sys.argv[3] == 'wear'
    if not (len(sys.argv) == 3 or with_wear) or sys.argv[1] not in STEPS: sys.exit(__doc__)
    step, folder = sys.argv[1], os.path.abspath(sys.argv[2])
    made = json.load(open(os.path.join(HERE, '..', '..', 'src', 'world', 'floors', 'frames.json')))
    if 'sharp' in made: sys.exit('offer_sharp: the step is cut into make.py (frames.json, "sharp"): the tile in use is the sharpened one; this script made the offers before the cut and would sharpen it twice')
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
    if with_wear:
        facts['offer'] = 'base and the five pieces of wear, sharpened by script'
        facts['wear'] = {}
        for name in WEAR:
            path = os.path.join(HERE, name + '.png')
            was = Image.open(path)
            assert was.mode == 'RGBA', (name, 'the piece in use is not RGBA', was.mode)
            a = np.asarray(was)
            got = wear_sharpened(a, s['blur_px'], s['times'])
            wb = png_bytes(Image.fromarray(got, 'RGBA'))
            open(os.path.join(folder, name + '.png'), 'wb').write(wb)
            back = np.asarray(Image.open(os.path.join(folder, name + '.png')))
            assert back.shape == a.shape and (back[..., 3] == a[..., 3]).all(), (name, 'the written piece has another see-through part')
            seen = a[..., 3] > 0
            facts['wear'][name] = {'px': list(was.size), 'sha256': sha(wb), 'bytes': len(wb), 'in_use_sha256': sha(open(path, 'rb').read()), 'in_use_bytes': os.path.getsize(path),
                                   'see_through_part_equal_to_the_byte': True, 'px_seen': int(seen.sum()), 'px_seen_whose_colour_differs': int(((got[..., :3] != a[..., :3]).any(-1) & seen).sum()),
                                   'fine_step_where_seen': {'in_use': round(fine_step(a[..., :3]), 3), 'offered': round(fine_step(got[..., :3]), 3)}}
            assert facts['wear'][name]['sha256'] != facts['wear'][name]['in_use_sha256'], (name, 'the offered piece is the piece in use')
    json.dump(facts, open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    print(f"offer_sharp: {os.path.relpath(folder)}: base.png {base.size[0]}x{base.size[1]}, the step {step} (blur {s['blur_px']} px, times {s['times']}); "
          f"fine step {facts['fine_step']['in_use']} in use, {facts['fine_step']['offered']} offered; mean {facts['mean_rgb']['in_use']} and {facts['mean_rgb']['offered']}; "
          f"{differ} of {facts['px_of_the_tile']} px differ; {len(b)} bytes against {len(raw)}")


if __name__ == '__main__':
    main()
