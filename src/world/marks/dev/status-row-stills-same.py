#!/usr/bin/env python3
"""
MARKS 160: IS THE ROW THE GAME LAYS NOW THE ROW `even` OF THE SHEET OF MARKS 159? READ BACK FROM THE DRAWN
PICTURES. Sets the stills of this tree (--now, made by dev/status-still.mjs with --pictures --pip-looks
--foe-ways step,even) against those the sheet of MARKS 159 was made of (--was) and counts the pixels that
are not the same, window by window:
  the game's own row now and `even` of then: to be none;
  the game's own row now and `even` by hand now: to be none;
  `step` by hand now and the game's own row of then: to be none;
  the game's own row now and `step` by hand now: to be some (the row moved).
Ends 1 if one of the four is not as said. It draws nothing and writes nothing.
  python3 src/world/marks/dev/status-row-stills-same.py --now <dir> --was <dir> --windows wide,phoneUpright
"""
import argparse
import sys
from pathlib import Path
from PIL import Image, ImageChops

SHOT = 'LA1.1-{window}-widest-pictures-pips-corner-look-blue{way}.png'


def other(a: Path, b: Path) -> int:
    """How many pixels of two stills are not the same; -1 if they are not of one size."""
    one, two = Image.open(a).convert('RGBA'), Image.open(b).convert('RGBA')
    if one.size != two.size:
        return -1
    mask = ImageChops.difference(one, two).convert('RGB').point(lambda v: 255 if v else 0).convert('L')
    return sum(mask.histogram()[1:]) if mask.getbbox() else 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('--now', required=True)
    ap.add_argument('--was', required=True)
    ap.add_argument('--windows', default='wide,phoneUpright')
    asked = ap.parse_args()
    now, was = Path(asked.now), Path(asked.was)
    bad = 0
    for window in asked.windows.split(','):
        def still(folder: Path, way: str) -> Path:
            return folder / SHOT.format(window=window, way=way)
        for said, a, b, same in [
            ("the game's own row now and `even` of MARKS 159", still(now, ''), still(was, '-foe-even'), True),
            ("the game's own row now and `even` by hand now", still(now, ''), still(now, '-foe-even'), True),
            ("`step` by hand now and the game's own row of MARKS 159", still(now, '-foe-step'), still(was, ''), True),
            ("the game's own row now and `step` by hand now", still(now, ''), still(now, '-foe-step'), False),
        ]:
            n = other(a, b)
            ok = n == 0 if same else n > 0
            bad += 0 if ok else 1
            print(f"{window}: {said}: {n} pixels not the same ({'as said' if ok else 'NOT AS SAID'})")
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
