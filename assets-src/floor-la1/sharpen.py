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
its see-through part is not read and not written.

THE DARK SIDE OF THE STEP IS BOUNDED (row O2763 of work/OWED.md, Dec 10, 2026; the lead's fb33). The step as first cut
added the fine detail both ways: a pale blade paler and a dark blade darker. MEASURED Dec 10, 2026: the darker blades
took the Carrion Crow-Swarm under the gate of the bodies' outline judge at one place of the computer's whole floor (its
dark ink is read against the ground beside it); the judge's still with the step taken out was, to the byte, the still
of its kept record. So: NO PX OF A SHARPENED PICTURE IS DARKER THAN THE DARKEST PX THE PLAIN PICTURE HAS `REACH_PX`
ROUND IT. A px the step would take under that is lifted to it, on all three colours alike (its hue does not turn). The
pale side is the step's as it was. What is lifted makes the picture's mean a little lighter (said in frames.json).
A working look under the guard, as the step itself."""
import numpy as np
from scipy.ndimage import gaussian_filter, minimum_filter

# The script's own steps, picked by eye on a scratch picture of the tile at its own px and on the sheets of Dec 9, 2026:
# none a number of the game. `blur_px` is the width (sigma) of the blur the fine detail is told from, `times` how much
# of it is added. MILD is the step in use (the lead's pick); 'stronger' was shown beside it and left (it glitters).
STEPS = {'mild': {'blur_px': 1.2, 'times': 0.9}, 'stronger': {'blur_px': 1.2, 'times': 1.6}}
IN_USE = 'mild'
LIGHT = np.array([0.2126, 0.7152, 0.0722], np.float32)   # the lightness of a px, as the shares of red, green, blue


# The script's own, picked on the tile (Dec 10, 2026), no number of the game: how far round a px the plain picture's darkest px is
# sought (1: the px and its eight neighbours), and how far under it a px of the FILE may read by the rounding of its three
# colours to whole levels (a level of lightness at the most).
REACH_PX = 1
ROUNDING = 1.0


def dark_bound(light, edge, seen=None):
    """Of each px, the darkest lightness the plain picture has `REACH_PX` round it (the px itself counts). `seen`: only
    those px are read (a piece of wear: its see-through px bound nothing); where none is seen round a px, its own."""
    if seen is None:
        return minimum_filter(light, size=2 * REACH_PX + 1, mode=edge)
    low = minimum_filter(np.where(seen, light, np.inf), size=2 * REACH_PX + 1, mode=edge)
    return np.where(np.isfinite(low), low, light)


def sharpened(tile, blur_px, times, edge='wrap', seen=None):
    """The tile (uint8, RGB) with `times` of its lightness' fine detail added, its dark side bounded (dark_bound); the
    blur wraps at the tile's edges (`edge` 'wrap': a tile that repeats; 'nearest': a piece that lies alone, its own
    edge px held)."""
    a = tile.astype(np.float32)
    light = a @ LIGHT
    fine = light - gaussian_filter(light, blur_px, mode=edge)
    out = a + times * fine[..., None]
    lift = np.maximum(dark_bound(light, edge, seen) - out @ LIGHT, 0)
    return np.clip(out + lift[..., None], 0, 255).round().astype(np.uint8)


def darker_than_plain(plain, firm, edge='wrap', seen=None):
    """How many px of the sharpened picture lie darker than the darkest px of the plain picture `REACH_PX` round them, by
    more than the rounding of a file's levels (of `seen` px only, where it is given): the bound read back. 0 is the rule."""
    low = dark_bound(plain.astype(np.float32) @ LIGHT, edge, seen)
    under = (firm.astype(np.float32) @ LIGHT) < low - ROUNDING
    return int((under if seen is None else under & seen).sum())


def wear_sharpened(piece, blur_px, times):
    """A piece of wear (uint8, RGBA) with the step on its COLOUR ALONE: its see-through part is the same to the byte.
    Its dark side is bounded by the px that are not wholly see-through."""
    assert piece.ndim == 3 and piece.shape[2] == 4, 'a piece of wear is RGBA'
    out = piece.copy()
    out[..., :3] = sharpened(piece[..., :3], blur_px, times, 'nearest', piece[..., 3] > 0)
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
