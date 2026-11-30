#!/usr/bin/env python3
"""Height of the letters in one box of a screen picture, in px and in pt. PIL, numpy and scipy.

  python3 research/round6/tools/cap_height.py PICTURE X0 Y0 X1 Y1 --device phone
  python3 research/round6/tools/cap_height.py PICTURE X0 Y0 X1 Y1 --device ipad --dark

PICTURE is a clean screen picture. X0 Y0 X1 Y1 is a box in px round one line or block of text
of one size. Letters are found as connected pieces lighter than the ground of the box (or
darker, with --dark, for dark ink on parchment or on a gold tab). Pieces under 4 px tall or
2 px wide, and pieces nearly as tall as the box, are dropped.

It prints how many letters it found, their median height and the height 90% of them stay
under. The 90% height is the cap height: the height of a capital letter. Type size is taken
as cap height divided by 0.70, the share used in the Round 6 screen entries (11 pt type has
a cap height of about 7.7 pt).

--device says how many px one pt is when the picture is at the device's own width:
  phone     1179 px wide upright, 3 px per pt
  sideways  2556 px wide, 3 px per pt
  ipad      2048 px wide, 2 px per pt
  computer  1920 px wide, 1 px per pt
A picture of another width is scaled by its width first. Pass --width W to say the width the
device shape should have if the picture is a crop.

The text floor of the Round 6 entries is 11 pt: a cap height of 23.1 px on the phones,
15.4 px on the iPad, 7.7 px on the computer.
"""
import argparse
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

DEVICES = {'phone': (1179, 3.0), 'sideways': (2556, 3.0), 'ipad': (2048, 2.0), 'computer': (1920, 1.0)}
CAP_SHARE = 0.70


def main():
    p = argparse.ArgumentParser(description='Cap height of the text in one box of a screen picture.')
    p.add_argument('picture')
    p.add_argument('box', nargs=4, type=int, metavar=('X0', 'Y0', 'X1', 'Y1'))
    p.add_argument('--device', choices=sorted(DEVICES), required=True)
    p.add_argument('--dark', action='store_true', help='the letters are darker than their ground')
    p.add_argument('--width', type=int, help='full width of the picture in px, if PICTURE is a crop')
    g = p.parse_args()
    im = Image.open(g.picture).convert('L')
    full_w = g.width or im.width
    a = np.asarray(im.crop(tuple(g.box))).astype(float)
    if g.dark:
        a = 255.0 - a
    thr = a.mean() + (a.max() - a.mean()) * 0.45
    lab, n = ndi.label(a > thr)
    box_h = g.box[3] - g.box[1]
    hs = []
    for sl in ndi.find_objects(lab):
        h = sl[0].stop - sl[0].start
        w = sl[1].stop - sl[1].start
        if h >= 4 and w >= 2 and h < box_h * 0.95:
            hs.append(h)
    if not hs:
        raise SystemExit('no letters found in the box')
    dev_w, px_per_pt = DEVICES[g.device]
    scale = dev_w / full_w
    cap = float(np.percentile(hs, 90)) * scale
    med = float(np.median(hs)) * scale
    print(f'letters {len(hs)}  median height {med:.1f} px  cap height {cap:.1f} px at {dev_w} px wide')
    print(f'cap height {cap / px_per_pt:.1f} pt  type size about {cap / px_per_pt / CAP_SHARE:.1f} pt')
    floor = 11 * CAP_SHARE * px_per_pt
    print(f'11 pt floor on this device: cap height {floor:.1f} px  {"PASS" if cap >= floor - 0.05 else "FAIL"}')


if __name__ == '__main__':
    main()
