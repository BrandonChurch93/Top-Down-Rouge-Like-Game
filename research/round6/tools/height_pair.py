#!/usr/bin/env python3
"""Round 6: the height of one new rear view against its front, at equal body length.

From the repo root:
  python3 research/round6/tools/height_pair.py FRONT REAR --front "x:y x:y x:y" --rear "x:y x:y x:y"

FRONT and REAR are transparent cut-outs (a clean picture of one figure).
The marks are a reviewer's, down the body's centre line from the top of the
head to the lowest planted sole: 3 or 4 points, top to bottom, each x:y in
thousandths of the figure's own box (the box of its pixels with alpha of 128
or more). The first mark is the head top and the last the lowest planted sole.

It is the measure of height_audit.py (the same functions), for a pair that is
not among the 24 Round 5 records. It prints the rear's height against the
front's at equal body length, the range when every mark moves by 1% of its
box, and whether the figure is within 5%.

The figure compares drawn proportions. It does not recover a camera or a
scale: the 5% gate of game-plan/ENEMIES-lords.md, "Back-view size check and
crosswalk", stays UNKNOWN without a shared authored scale. Needs Pillow,
numpy and scipy.
"""
import argparse
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from back_plate import cutout  # noqa: E402
from height_audit import LIMIT, measure, read_marks  # noqa: E402


def one(path, marks):
    with Image.open(path) as im:
        cut, bounds = cutout(im.copy())
    return measure((cut, bounds, None, None), (marks[0][1], marks[-1][1]), marks)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("front", type=Path)
    p.add_argument("rear", type=Path)
    p.add_argument("--front", dest="front_marks", required=True, help='marks on the front, "x:y x:y x:y"')
    p.add_argument("--rear", dest="rear_marks", required=True, help='marks on the rear, "x:y x:y x:y"')
    a = p.parse_args()
    hf, lf, pf, fl, fh = one(a.front, read_marks(a.front_marks))
    hb, lb, pb, bl, bh = one(a.rear, read_marks(a.rear_marks))
    ratio, low, high = pb / pf, bl / fh, bh / fl
    print(f"front: body {hf} px tall, centre line {lf:.2f} px")
    print(f"rear:  body {hb} px tall, centre line {lb:.2f} px")
    print(f"rear height against front at equal body length: {100*(ratio-1):+.2f}% "
          f"(range {100*(low-1):+.2f}% to {100*(high-1):+.2f}% when every mark moves 1%)")
    print("within 5%" if abs(ratio - 1) * 100 <= LIMIT else "outside 5%")


if __name__ == "__main__":
    main()
