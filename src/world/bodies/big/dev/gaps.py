"""THE NARROW GAPS OF A KEY: the ground the dark edge is not laid in (row O3439, Dec 12, 2026).

THE PLAN (game-plan/BALANCE-feel.md l.214, the dark edge): "Leave original narrow gaps between antlers, lance and
legs open: do not fill background bracketed by foreground within two pixels of clearance at the reference scale
(orthogonal or diagonal)."

THE MEASURE IS THE BODIES' BUILDER'S, and no second one: `bracketed` and `narrow_gaps` as his makers hold them
(assets-src/body-la1-ogre-knight/derive.py), word for word, so that a big body's edge and a regular body's are
cut by one rule; tests/world/bodies/big/narrow-gaps.test.ts counts by the same. His PICK stands here too: the
clearance is `edge_dark_L` at the part's pixels a L.
NOT TAKEN FROM HIM: his pinholes (a closed hole that lies wholly in narrow gaps is measured closed there). Here
the contour is the key's own, as it was: the dark edge's share is taken out of a gap and nothing else of a
picture moves. To undo: the makers' line
`cd = np.where(narrow_gaps(m, clearance), 0, cd)`.

Read by src/world/bodies/big/dev/build.py (the giants) and by the derive.py of each boss and named elite of
this unit. It writes nothing.
"""
import numpy as np


def bracketed(m, limit, step=1.0):
    """Down each column: the ground that lies in a stretch of ground closed by paint at both ends and no longer than `limit`."""
    h, w = m.shape
    at = np.arange(h)[:, None] * np.ones((1, w), int)
    before = np.maximum.accumulate(np.where(m, at, -1), axis=0)
    after = np.minimum.accumulate(np.where(m, at, h + h)[::-1], axis=0)[::-1]
    return (~m) & (before >= 0) & (after < h) & ((after - before - 1) * step <= limit + 1e-9)


def narrow_gaps(m, limit):
    """The ground bracketed by paint within `limit` pixels of clearance: by row, by column and by both diagonals."""
    h, w = m.shape
    rows, cols = np.arange(h)[:, None], np.arange(w)[None, :]
    gaps = bracketed(m, limit) | bracketed(m.T, limit).T
    for lean in (rows, h - 1 - rows):
        sheared = np.zeros((h, w + h), bool)
        sheared[rows, cols + lean] = m
        gaps |= bracketed(sheared, limit, 2 ** 0.5)[rows, cols + lean]
    return gaps
