"""The Credits under a device where the planning's module was never asked for one (screens/credits.py is not changed).

NOT APPROVED: Brandon has not seen it. Laid Dec 11, 2026 by the data's builder for the keeper's row O3170 (floor
reader 8: the caps of the Credits do not follow the device used last; game-plan/LEAD-RULINGS.md LR402, "on every
shape").

The build has no moment of its own here: more() gives none. The twins of the device used last are device_twins.py's
(`lay.py credits --device-twins`), and they are laid by build() below.

WHAT build() DOES, and why. The module lays its key legend at the foot's left, beside the panel, and says of itself:
"Where the side does not hold its longest line ... it takes a row under the panel and the panel's foot gives way to
it" (its step 2); it takes that row when the library says the side is too narrow (LayoutError). On the upright phone
the panel is as wide as the page, so the side is no box at all: the module's own `Box.ltrb(...)` of the side stops
with "a box cannot have a size under zero" (a ValueError of dk/box.py) before the library is asked, and the row under
the panel is never tried. The planning never met it: it lays no moment of the Credits under a device on that shape.
MEASURED Dec 11, 2026 on the twins of `from_settings` and `first_viewing`: 12 of the 42 stopped so, every one on the
upright phone, at each Text size. With this file all 84 twins of the four moments are laid, the lint passes, and
each of the 24 of the upright phone holds its legend in a row under the panel, the panel's foot above it.

build() lays the moment with the module's own build, and for that one call the module's name `Box` answers a side
of a size under zero with the library's LayoutError: the module then takes its own row under the panel, by its own
lines. No box is placed here and no number is typed. Every other box is the library's own, and a moment with no
device (the planning's own, and `--prove`) is laid by the module alone.

To undo: remove this file and its twins on the upright phone; the twins of the other three shapes are laid the same
with or without it (MEASURED on those two moments: 30 of 30 equal).
"""


def more(mod):
    return []


class _Side:
    """The module's `Box`, but a side asked with a size under zero is the library's "does not fit"."""

    def __init__(self, box, error):
        self._box, self._error = box, error

    def __call__(self, *a, **k):
        return self._box(*a, **k)

    def __getattr__(self, name):
        return getattr(self._box, name)

    def ltrb(self, x0, y0, x1, y1):
        if x1 < x0 or y1 < y0:
            raise self._error(f'the side beside the panel holds no box ({x1 - x0:g} by {y1 - y0:g})')
        return self._box.ltrb(x0, y0, x1, y1)


def build(mod, S, m):
    if not S.shows_focus: return mod.build(S, m)
    from dk.el import LayoutError
    box = mod.Box
    mod.Box = _Side(box, LayoutError)
    try: return mod.build(S, m)
    finally: mod.Box = box
