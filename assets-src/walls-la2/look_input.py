"""LAND 2, THE RIM OF TREES AND ROOTS, THE FIRST LOOK'S INPUT STILL (the lead's mail of Dec 6, 2026, 3:04 AM MT, (2):
assets-src/walls-la2/ is the floors builder's; a first sheet of the rim).

  python3 assets-src/walls-la2/look_input.py

Writes prompts/take1_input_still.png: the wide window at the far view, land 2's working ground (the fourth sheet's,
by the calls of assets-src/floor-la2/dusk_mock.py), the knight and the two bodies on it, and over it THE STAND-IN
BANDS OF A FIELD'S UPPER AND LEFT WALL, as land 1's first look had them: the bands are the px of
assets-src/walls-la1/prompts/take1_input_still.png itself (the dev page's still of the scene's stand-in walls),
scaled to this window; where they end is READ FROM THAT PICTURE (its dark foot line), no number of the game typed.
By script, not the game: land 2 has no pack and the game lays no land 2 today.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'floor-la2'))
import dusk_mock as dm   # noqa: E402
p1, p4, g4 = dm.p1, dm.p4, dm.g4

WIN = 'wide'
LA1_STILL = os.path.join(ROOT, 'assets-src/walls-la1/prompts/take1_input_still.png')
DARK = 60                 # of 255: a row or a column of the stand-in's foot line is darker than this in the mean
KNIGHT_BELOW_L = 3.0      # the knight this far under the upper band's foot, and
KNIGHT_RIGHT_L = 9.0      # this far right of the left band's inner edge (a place of this still alone)
OUT = os.path.join(HERE, 'prompts', 'take1_input_still.png')


def bands(size):
    """The stand-in bands of land 1's first look, scaled to `size`: (picture, the upper band's foot row, the left band's inner column), read from the picture."""
    la1 = Image.open(LA1_STILL).convert('RGB')
    a = np.asarray(la1).astype(np.float32).mean(2)
    H, W = a.shape
    rows = np.nonzero(a[:, W // 2:].mean(1) < DARK)[0]          # the dark foot line of the upper band, read right of the middle
    foot = int(rows.max()) + 1
    cols = np.nonzero(a[foot + 20:, :W // 4].mean(0) < DARK)[0]  # the dark inner line of the left band, read under the upper band
    inner = int(cols.max()) + 1
    k = size[0] / W
    big = la1.resize(size, Image.NEAREST)
    return big, round(foot * k), round(inner * k), {'la1_still_px': [W, H], 'foot_row_there': foot, 'inner_column_there': inner}


def main():
    pk, cut, tile, kit, appr, _ = dm.ground()
    cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][WIN]
    Wn, Hn = cfg['width'], cfg['height']
    pxl = pk['windows'][WIN]
    big, foot, inner, read = bands((Wn, Hn))
    at = (inner + KNIGHT_RIGHT_L * pxl, foot + KNIGHT_BELOW_L * pxl)
    corner = (p4.KNIGHT_AT[0] - at[0] / pxl, p4.KNIGHT_AT[1] - at[1] / pxl)
    box = (corner[0], corner[1], corner[0] + Wn / pxl, corner[1] + Hn / pxl)
    bare = g4.compose(tile, box, cut, kit).resize((Wn, Hn), Image.LANCZOS)
    still = p1.over(bare, p1.bodies_on((Wn, Hn), pxl, at))
    still.paste(big.crop((0, 0, Wn, foot)), (0, 0))
    still.paste(big.crop((0, foot, inner, Hn)), (0, foot))
    still.save(OUT)
    facts = dict(read, window=[Wn, Hn], px_to_one_L=pxl, the_upper_bands_foot_row=foot, the_left_bands_inner_column=inner, the_knight_at_px=[round(v, 1) for v in at],
                 the_upper_band_L=round(foot / pxl, 3), the_left_band_L=round(inner / pxl, 3), sha256=p1.sh256(open(OUT, 'rb').read()))
    json.dump(facts, open(os.path.join(HERE, 'prompts', 'take1_input_still.json'), 'w'), indent=1)
    print(json.dumps(facts))


if __name__ == '__main__':
    main()
