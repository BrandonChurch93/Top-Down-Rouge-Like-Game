"""assets-src/floor-la1/sharpen.py: THE STEP OF SHARPENING THE GROUND OF LAND 1 TAKES, BY SCRIPT (row O1842 of
work/OWED.md, the floor soft at the closer start; the lead's word of Dec 9, 2026, 4:37 PM MT: "YOUR PICK STANDS: THE
MILD STEP (blur 1.2 px, 0.9 times), a working look under the guard, shown to Brandon with the look sample and not
called finished before it"; and of the worn earth: "the same mild step tried by script on the five pieces of wear,
their colour alone, the edge of their see-through part untouched").

make.py lays it on the base's tile after the cast of its colours, and on the colour of the five pieces of wear.
offer_sharp.py made the offers of the sheets with the same sums before the cut.

THE STEP: each px takes, on all three colours alike, `times` of the difference between its lightness and the lightness
blurred over `blur_px` (an unsharp mask on the lightness: the hue of a px does not turn). No take, no clock, no random
number: the same picture gives the same bytes. THE TILE STILL REPEATS BY ITSELF: on the tile the blur reads across the
tile's edges as the lay lays the tile beside itself (wrap). A piece of wear lies alone: its own edge px are held, and
its see-through part is not read and not written."""
import numpy as np
from scipy.ndimage import gaussian_filter

# The script's own steps, picked by eye on a scratch picture of the tile at its own px and on the sheets of Dec 9, 2026:
# none a number of the game. `blur_px` is the width (sigma) of the blur the fine detail is told from, `times` how much
# of it is added. MILD is the step in use (the lead's pick); 'stronger' was shown beside it and left (it glitters).
STEPS = {'mild': {'blur_px': 1.2, 'times': 0.9}, 'stronger': {'blur_px': 1.2, 'times': 1.6}}
IN_USE = 'mild'
LIGHT = np.array([0.2126, 0.7152, 0.0722], np.float32)   # the lightness of a px, as the shares of red, green, blue


def sharpened(tile, blur_px, times, edge='wrap'):
    """The tile (uint8, RGB) with `times` of its lightness' fine detail added; the blur wraps at the tile's edges
    (`edge` 'wrap': a tile that repeats; 'nearest': a piece that lies alone, its own edge px held)."""
    a = tile.astype(np.float32)
    light = a @ LIGHT
    fine = light - gaussian_filter(light, blur_px, mode=edge)
    return np.clip(a + times * fine[..., None], 0, 255).round().astype(np.uint8)


def wear_sharpened(piece, blur_px, times):
    """A piece of wear (uint8, RGBA) with the step on its COLOUR ALONE: its see-through part is the same to the byte."""
    assert piece.ndim == 3 and piece.shape[2] == 4, 'a piece of wear is RGBA'
    out = piece.copy()
    out[..., :3] = sharpened(piece[..., :3], blur_px, times, 'nearest')
    assert (out[..., 3] == piece[..., 3]).all(), 'the see-through part of the wear was touched'
    return out


def fine_step(tile):
    """How crisp a picture is, as one figure: the mean step of lightness from a px to its neighbour, both ways, wrapped."""
    light = tile[..., :3].astype(np.float32) @ LIGHT
    return float((np.abs(light - np.roll(light, 1, 0)).mean() + np.abs(light - np.roll(light, 1, 1)).mean()) / 2)


def repeats(tile, blur_px, times):
    """True when the tile moved half its side each way and then sharpened is, px for px, the sharpened tile moved the same way."""
    h, w = tile.shape[:2]
    moved = np.roll(np.roll(tile, h // 2, 0), w // 2, 1)
    return bool((sharpened(moved, blur_px, times) == np.roll(np.roll(sharpened(tile, blur_px, times), h // 2, 0), w // 2, 1)).all())
