# THE TOP OF WHAT STANDS, BY COLUMN, and the word that tells a picture lying flat from one that stands
# (the lead's ruling of Dec 4, 2026, 3:53 PM MT; the form the scene's builder asked for at 3:55 PM MT and
# FLOORS' points of 3:59 PM MT). The make scripts of floor-la1, props-la1 and walls-la1 call it for each
# frame a body can stand behind and write what it gives into that frame's record of part.json:
#
#   "lies": "stands" | "flat"
#   "top":  K shares, left to right, in the frame's own upright (before any turn or mirror of the laying),
#           on a standing frame only. Each: where the paint that HIDES begins in that strip, counted down
#           from the frame's top row as a share of the frame's height (0 = at the top row; 1 = the strip
#           holds none). Where the columns of one strip differ: the LOWEST of their tops, so that what is
#           called standing is never more than what is painted: the top of the longest run of rows that hide
#           in EVERY column of the strip (tops, below).
#
# THE FRAME is the frame AS PACKED, not the file: the packer cleans the alpha where the part's alpha is
# 'clean' (pipeline/art/lib/image.mjs, cleanAlpha: an alpha of `lo` or less is 0), trims the file to the box
# of every px whose alpha is over 0 (alphaBox) and scales that box (pipeline/art/pack.mjs, buildPart). The
# pack's w, h, wL, hL, ax and ay speak of that box, and so do these shares. box_of cuts the same box by the
# same rule; tests/world/floors/stand.test.ts holds the lists against the packer's own px.
#
# No size of the game is typed here: the three numbers below are of the picture, in px of the file and in
# parts of 255, and each is a PICK (the scene's mail of 3:55 PM: "K is yours", "what counts as hiding (the
# alpha it begins at) is yours, said in your make script; a soft shadow painted into the same frame should
# not count").
import math
import numpy as np

# PICK: the alpha, of 255, in the FILE at and over which a px hides what is behind it. The shade painted
# into a frame (a lower wall's, a rail's) and a body's soft rim lie under it.
HIDES = 200
# PICK: a strip is no wider than this many px of the file's box; K is the box's width over it, rounded up.
STRIP_PX = 8
# PICK: a gap of at most this many px of the file in a column's hiding paint is bridged (a crack, a joint).
# A strip's top is the top of the LONGEST run of rows that hide, so bridged, in every one of its columns (tops says why).
GAP_PX = 3
# The shares are rounded UP to this many places (never less standing called than measured).
PLACES = 3
# The packer's rule (pipeline/art/lib/image.mjs, cleanAlpha's `lo` and `hi`): what it makes 0 and what 255.
CLEAN_LO, CLEAN_HI = 12, 236

# What a part.json says of the rule its frames' `lies` and `top` were baked by (the three parts say the same).
STAND = {'by': 'assets-src/floor-la1/stand.py', 'hides': HIDES, 'strip_px': STRIP_PX, 'gap_px': GAP_PX, 'places': PLACES}


def cleaned(alpha):
    """The alpha as the packer cleans it (cleanAlpha: [lo, hi] stretched to [0, 255], floor(a * 255 + 0.5))."""
    a = (alpha.astype(np.float64) - CLEAN_LO) / (CLEAN_HI - CLEAN_LO)
    return np.where(a <= 0, 0, np.where(a >= 1, 255, np.floor(a * 255 + 0.5))).astype(np.uint8)


def box_of(alpha, clean):
    """The box the packer trims a file to: [x0, y0, x1, y1) of every px whose (cleaned) alpha is over 0."""
    on = (cleaned(alpha) if clean else alpha) > 0
    ys, xs = np.nonzero(on)
    assert len(xs), 'an empty picture has no box'
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def bridged(hides):
    """A column's hiding px with every gap of GAP_PX or less between two of them counted as hiding too."""
    out = hides.copy()
    rows = np.nonzero(hides)[0]
    for a, b in zip(rows[:-1], rows[1:]):
        if 1 < b - a <= GAP_PX + 1: out[a:b] = True
    return out


def longest_top(rows):
    """The top row of the LONGEST run of true rows (of two as long, the lower), or the count of rows where none is true.

    Not the first hiding row from above: a sprig, a rope or a chip stands free over many a body. Not the lowest
    run: grass and loose stones painted under a body stand free of it (MEASURED Dec 4, 2026: by the lowest run
    11 of solid_long_c's 28 strips and 20 of run_low_1's 111 fell to a tuft at the foot)."""
    best, top = None, None
    for r, on in enumerate(list(rows) + [False]):
        if on and top is None: top = r
        if not on and top is not None:
            if best is None or r - top >= best[1] - best[0]: best = (top, r)
            top = None
    return len(rows) if best is None else best[0]


def tops(alpha, clean):
    """`top` of a standing frame: K shares of the packed frame's height, left to right (see the head of this file).

    A strip's top is the top of the longest run of ROWS that hide in EVERY column that touches the strip (each
    column's small gaps bridged first): the lowest of its columns' tops where their runs lie over one another,
    and never a row at which one of its columns is air. A strip whose columns share no such row holds none (1)."""
    x0, y0, x1, y1 = box_of(alpha, clean)
    a = alpha[y0:y1, x0:x1] >= HIDES
    h, w = a.shape
    for x in range(w): a[:, x] = bridged(a[:, x])
    k = int(math.ceil(w / STRIP_PX))
    out = []
    for i in range(k):
        # every column of the file that touches the strip, so a column on a strip's side counts in both
        lo, hi = int(math.floor(i * w / k)), int(math.ceil((i + 1) * w / k))
        out.append(math.ceil(longest_top(a[:, lo:hi].all(axis=1)) / h * 10 ** PLACES) / 10 ** PLACES)
    return out


def stands(alpha, clean):
    """A standing frame's two fields for its record of part.json."""
    return {'lies': 'stands', 'top': tops(alpha, clean)}


FLAT = {'lies': 'flat'}
