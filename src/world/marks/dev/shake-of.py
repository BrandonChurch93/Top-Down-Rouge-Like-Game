"""WHICH PICTURES OF A SET THE SCREEN SHAKE MOVES (the lead's word of Dec 6, 2026, 4:12 PM MT: "mark in your
report which older sheets carry it when you know"): the same set of dev/sweep-still.mjs shot twice, as it was
and with --held (every picture held still), compared name by name.

    python3 shake-of.py --as <dir of the stills as they were> --held <dir of the same, --held>

For each still of both dirs: SAME (the two files are one picture, pixel for pixel: the shake did not touch
it) or MOVED, with the shift in whole pixels that lays the picture as it was best on the held one, read from
the four corner patches of the window (ground that no mark of these sets reaches), and the mean difference
that is left there. A still whose corners do not agree on one shift is said so (the shake also rolls the
picture). Every figure is this tool's: STATED. The tool's own numbers are named below; none is the game's.
"""
import argparse, os, sys
from PIL import Image, ImageChops, ImageStat

PATCH = 96   # the side of a corner patch, px
REACH = 24   # how far a shift is looked for, px, each way


def left_over(a, b):
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3


def shift_of(was, held, box):
    """The whole-pixel shift (dx, dy) that lays `was` best on `held` inside `box`."""
    ref = held.crop(box)
    best = None
    for dy in range(-REACH, REACH + 1):
        for dx in range(-REACH, REACH + 1):
            got = was.crop((box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy))
            d = left_over(got, ref)
            if best is None or d < best[0]:
                best = (d, dx, dy)
    return best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--as', dest='was', required=True)
    ap.add_argument('--held', required=True)
    a = ap.parse_args()
    names = sorted(n for n in os.listdir(a.was) if n.endswith('.png'))
    if not names:
        sys.exit(f'shake of: no still in {a.was}')
    moved = 0
    for n in names:
        if not os.path.exists(f'{a.held}/{n}'):
            sys.exit(f'shake of: {n} is not in {a.held}: the two dirs are not one set')
        was = Image.open(f'{a.was}/{n}').convert('RGB')
        held = Image.open(f'{a.held}/{n}').convert('RGB')
        if was.size != held.size:
            sys.exit(f'shake of: {n}: two sizes')
        if ImageChops.difference(was, held).getbbox() is None:
            print(f'shake of: {n}: SAME')
            continue
        moved += 1
        w, h = was.size
        m = REACH + 8
        corners = {'upper left': (m, m), 'upper right': (w - m - PATCH, m), 'lower left': (m, h - m - PATCH), 'lower right': (w - m - PATCH, h - m - PATCH)}
        got = {k: shift_of(was, held, (x, y, x + PATCH, y + PATCH)) for k, (x, y) in corners.items()}
        shifts = {(dx, dy) for _, dx, dy in got.values()}
        worst = max(d for d, _, _ in got.values())
        if len(shifts) == 1:
            dx, dy = shifts.pop()
            print(f'shake of: {n}: MOVED by ({dx}, {dy}) px in all four corners; left over there at most {worst:.2f}')
        else:
            print(f'shake of: {n}: MOVED, the corners not by one shift (moved and rolled): ' + '; '.join(f'{k} ({dx}, {dy}) left {d:.2f}' for k, (d, dx, dy) in got.items()))
    print(f'shake of: {len(names)} stills, {moved} moved, {len(names) - moved} the same')


main()
