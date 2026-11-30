#!/usr/bin/env python3
"""Boss against regular: silhouette non-overlap, the test of LR190 (Pillow and numpy only).

usage, from the repo root:
  python3 research/round6/tools/boss_separation.py BOSS REGULAR [--largest] [--line 0.45] [--px 178]

BOSS, REGULAR  clean cut-outs with a transparent ground, one body a picture. A sheet of several
        bodies is cut to one with a box in the sheet's own pixels, written PATH@x0,y0,x1,y1
        (left, top, right, bottom), for example
        'Round 3 EN19 - Clean - 1672x941.png@18,491,721,881'. The script stops when the largest
        connected piece is under 0.6 of a mask, which means more than one body.
--largest  keep only the largest connected piece of each mask after scaling. Use it when a
        box on a sheet cannot leave out a neighbour's edge. Do not use it for a body with a
        loose part (a floating orb or halo), which it would drop.

Method: each cut-out is a mask of alpha over 127, cropped to the mask, scaled to equal height
(178 px: a 1.85 L boss at 96.4 px per L, upright phone), feet on one line (bottom edges
together). The regular is slid sideways one px at a time over every position where the two
boxes meet, plain and mirrored, and the position with the smallest XOR is taken.
Prints non_overlap = XOR / union at that position, the shift and whether the regular was
mirrored. PASS when non_overlap, rounded to three places, is 0.45 or more (LR190).
Exit code: 0 on PASS, 1 on FAIL, 2 when arguments are missing or wrong.
"""
import re
import sys
import numpy as np
from PIL import Image

LINE = 0.45
PX = 178


def stop(words):
    """A wrong input: say why and leave with exit code 2 (1 is kept for FAIL)."""
    print(words, file=sys.stderr)
    sys.exit(2)


def split_box(spec):
    """PATH or PATH@x0,y0,x1,y1 -> (path, box or None). The box is in the picture's own pixels."""
    m = re.fullmatch(r'(.+)@(\d+),(\d+),(\d+),(\d+)', spec)
    return (m.group(1), tuple(int(v) for v in m.groups()[1:])) if m else (spec, None)


def largest_piece(m):
    """The largest 8-connected piece of a mask."""
    H, W = m.shape
    seen = np.zeros_like(m)
    best = None
    for y0, x0 in zip(*np.where(m)):
        if seen[y0, x0]:
            continue
        stack = [(y0, x0)]; seen[y0, x0] = True; piece = []
        while stack:
            y, x = stack.pop(); piece.append((y, x))
            for yy in (y - 1, y, y + 1):
                for xx in (x - 1, x, x + 1):
                    if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not seen[yy, xx]:
                        seen[yy, xx] = True; stack.append((yy, xx))
        if best is None or len(piece) > len(best):
            best = piece
    out = np.zeros_like(m)
    ys, xs = zip(*best)
    out[list(ys), list(xs)] = True
    return out


def crop(m):
    ys, xs = np.where(m)
    return m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def load_mask(spec, px, largest):
    path, box = split_box(spec)
    im = Image.open(path).convert('RGBA')
    if box:
        im = im.crop(box)
    alpha = im.getchannel('A')
    a = np.asarray(alpha)
    if (a < 128).mean() < 0.02:
        stop(path + ': no transparent ground; give a clean cut-out, not a labelled card')
    if not (a > 127).any():
        stop(path + ': no body pixels (alpha over 127)')
    ys, xs = np.where(a > 127)
    alpha = alpha.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    for _ in range(2):  # a second pass makes the mask exactly px tall after the cut at 127
        k = px / alpha.height
        m = np.asarray(alpha.resize((max(1, round(alpha.width * k)), px), Image.LANCZOS)) > 127
        big = largest_piece(m)
        if largest:
            m = big
        elif big.sum() < 0.6 * m.sum():
            stop(path + ': more than one body in the picture; give one body, as PATH@x0,y0,x1,y1')
        m = crop(m)
        if m.shape[0] == px:
            break
        alpha = Image.fromarray((m * 255).astype(np.uint8))
    return m


def separation(boss, regular):
    hb, wb = boss.shape
    best = None
    for mirrored in (False, True):
        r = regular[:, ::-1] if mirrored else regular
        hr, wr = r.shape
        H = max(hb, hr)
        W = wb + 2 * wr
        A = np.zeros((H, W), bool)
        A[H - hb:, wr:wr + wb] = boss            # feet on the bottom line
        na = int(A.sum()); nr = int(r.sum())
        for x in range(0, wb + wr + 1):          # regular's left edge, from fully left to fully right
            inter = int((A[H - hr:, x:x + wr] & r).sum())
            xor = na + nr - 2 * inter
            union = na + nr - inter
            if best is None or xor < best[0]:
                best = (xor, union, x - wr, mirrored)
    return best


def main(argv):
    args = list(argv); line = LINE; px = PX; largest = False
    try:
        if '--largest' in args:
            args.remove('--largest'); largest = True
        if '--line' in args:
            i = args.index('--line'); line = float(args[i + 1]); del args[i:i + 2]
        if '--px' in args:
            i = args.index('--px'); px = int(args[i + 1]); del args[i:i + 2]
    except (IndexError, ValueError):
        print(__doc__); return 2
    if len(args) != 2 or any(a.startswith('--') for a in args):
        print(__doc__); return 2
    boss, regular = load_mask(args[0], px, largest), load_mask(args[1], px, largest)
    xor, union, shift, mirrored = separation(boss, regular)
    v = xor / union
    ok = round(v, 3) >= line
    print('non_overlap %.3f  (XOR %d / union %d)  boss %dx%d  regular %dx%d  shift %+d px  regular %s  line %.2f  %s'
          % (v, xor, union, boss.shape[1], boss.shape[0], regular.shape[1], regular.shape[0], shift,
             'mirrored' if mirrored else 'as painted', line, 'PASS' if ok else 'FAIL'))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
