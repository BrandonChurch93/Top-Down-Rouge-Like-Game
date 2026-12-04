"""The single pixels a holed mark's fill differs in from the same mark with no hole (Q6's proof; R81).

    python3 src/world/marks/dev/hole-specks.py --dir <stills> --step <n> --window <wide|phoneUpright>

`<stills>` holds still.mjs's three files of the step and the window (hole-sheet.py). Counted, every number
read from the drawn stills: the pixels of the holed still that differ from the whole one by OFF of 255 or more
in a channel, have no such neighbour among the eight about them, lie further than ABOUT px from the hole (the
pixels the holed still shows the bare floor in and the whole one does not) and further than ABOUT px from
every pixel of a line: what is left is a pixel of the fill or of the wash. A line is paint at full strength,
one colour to the pixel whatever the floor under it: a colour that SHARE or more of a still's pixels off the
bare floor carry to the bit, over a floor that is not one colour under half of them or more (a flat floor
under paint it shows through gives one colour too, and is no line). Whatever else is painted at full
strength (the interface, a body's flat patch) is kept away from in the same way: the count is the least there are. Said too: how many are darker than the whole mark and how many lighter. It
types no number of the game and no colour; OFF, ABOUT and SHARE are the tool's own.
Reads PIL, numpy and scipy.
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OFF = 12
ABOUT = 8
SHARE = 1 / 200


def packed(still):
    return (still[..., 0].astype(np.int64) << 16) | (still[..., 1].astype(np.int64) << 8) | still[..., 2].astype(np.int64)


def lines_of(still, bare):
    """The pixels of a still in a colour that SHARE or more of its pixels off the bare floor carry, over a floor of many colours."""
    on = np.abs(still - bare).max(axis=2) > 0
    paint, floor = packed(still), packed(bare)
    colours, counts = np.unique(paint[on], return_counts=True)
    found, said = np.zeros(on.shape, bool), []
    for colour, count in zip(colours, counts):
        if count < on.sum() * SHARE:
            continue
        here = on & (paint == colour)
        under = np.unique(floor[here], return_counts=True)[1]
        if under.max() * 2 >= count:
            continue  # one floor colour under it: a flat floor under paint it shows through, not a line
        found |= here
        said.append(f"#{int(colour):06X} {int(count)} px")
    return found, said


def main(argv):
    def word(name):
        return argv[argv.index(name) + 1] if name in argv else None
    where, step, window = word("--dir"), word("--step"), word("--window")
    if None in (where, step, window):
        raise SystemExit(__doc__)
    stem = f"{where}/marks-s{step}-{window}"
    a, b, c = (np.asarray(Image.open(f"{stem}-{k}.png").convert("RGB")).astype(np.int16) for k in ("hole-cut", "hole-whole", "bare"))
    who = f"hole-specks: step {step}, {window}"
    if np.array_equal(a, b):
        raise SystemExit(f"{who}: REFUSED: the holed still and the whole one are one picture")
    off = np.abs(a - b).max(axis=2) >= OFF
    hole = (np.abs(a - c).max(axis=2) == 0) & (np.abs(b - c).max(axis=2) > 0)
    lines_a, said_a = lines_of(a, c)
    lines_b, said_b = lines_of(b, c)
    lines = lines_a | lines_b
    print(f"{who}: the lines: in the holed still {', '.join(said_a)}; in the whole one {', '.join(said_b)}")
    grow = np.ones((2 * ABOUT + 1, 2 * ABOUT + 1), bool)
    away = ~ndi.binary_dilation(hole, structure=grow) & ~ndi.binary_dilation(lines, structure=grow)
    alone = off & (ndi.convolve(off.astype(np.int32), np.ones((3, 3), np.int32), mode="constant") - off == 0)
    specks = alone & away
    darker = specks & (a.sum(axis=2) < b.sum(axis=2))
    print(f"{who}: {int(off.sum())} px differ by {OFF} of 255 or more from the mark with no hole; {int(alone.sum())} of them alone; "
          f"{int(specks.sum())} of those further than {ABOUT} px from the hole and from every line: {int(darker.sum())} darker than the whole mark, "
          f"{int(specks.sum() - darker.sum())} lighter")


if __name__ == "__main__":
    main(sys.argv[1:])
