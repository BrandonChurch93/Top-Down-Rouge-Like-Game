"""The proof that two stills a sheet sets side by side are not one still twice.

The lead, Dec 3, 2026, 11:34 PM MT: every sheet that sets two states side by side (before and after, on and off,
two windows, two cures) is made by a script that PROVES the stills differ before the sheet is mailed, and the
mail says so as MEASURED. The proof scripts of the bodies call this file:

  must_differ(a, b, what)  stops the script (exit 1) when the two pictures are equal pixel for pixel; else it
                           prints the measure: how many pixels differ, and how many by more than SEEN of 255 on
                           a channel (a difference an eye can find at 100 percent).
  said(a, b, what)         the same measure for a pair that may rightly be one picture (two readings of a rule
                           that agree in a window): it prints THE SAME PICTURE and does not stop.
  cells(strip, n)          the n moments of a strip of the dev page, which lays them at one width each.
  distinct(strip, n, what) how many of a strip's n moments are different pictures; it stops when all n are one.

No size of the game is typed here: SEEN is a level of a picture's channel, not a value of the plan (the same 15
of 255 by which a remade sheet is called new or the same in work/reports/bodies_builder.md).
"""
import sys
import numpy as np

SEEN = 15


def measure(a, b):
    """(pixels that differ, pixels that differ by more than SEEN on a channel), or None when the sizes part."""
    if a.size != b.size:
        return None
    d = np.abs(np.asarray(a.convert('RGB'), dtype=np.int16) - np.asarray(b.convert('RGB'), dtype=np.int16)).max(axis=2)
    return int((d > 0).sum()), int((d > SEEN).sum())


def said(a, b, what):
    m = measure(a, b)
    if m is None:
        print(f'MEASURED {what}: two sizes, {a.width}x{a.height} and {b.width}x{b.height}')
        return True
    if m[0] == 0:
        print(f'MEASURED {what}: THE SAME PICTURE, pixel for pixel ({a.width}x{a.height})')
        return False
    print(f'MEASURED {what}: {m[0]} px of {a.width}x{a.height} differ, {m[1]} by more than {SEEN} of 255')
    return True


def must_differ(a, b, what):
    if not said(a, b, what):
        sys.exit(f'STOPPED, no sheet written: {what}: the two stills set side by side are one and the same picture')


def cells(strip, n):
    w = strip.width // n
    return [strip.crop((i * w, 0, (i + 1) * w, strip.height)) for i in range(n)]


def distinct(strip, n, what):
    kinds = {c.convert('RGB').tobytes() for c in cells(strip, n)}
    print(f'MEASURED {what}: {n} moments, {len(kinds)} different pictures')
    if n > 1 and len(kinds) == 1:
        sys.exit(f'STOPPED, no sheet written: {what}: its {n} moments are one and the same picture')
    return len(kinds)
