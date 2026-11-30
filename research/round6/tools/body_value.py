#!/usr/bin/env python3
"""Body value against a floor: grey level, grey ratio and camouflage share (Pillow and numpy only).

usage, from the repo root:
  python3 research/round6/tools/body_value.py CUTOUT FLOOR --len_px N
      [--body_min B] [--body_max B] [--bright_min PCT] [--camo_max PCT] [--ratio_min R]
      [--floor_min F] [--floor_max F]

CUTOUT  a clean cut-out with a transparent ground, one body a picture. A sheet of several
        bodies is cut to one with a box in the sheet's own pixels, written PATH@x0,y0,x1,y1
        (left, top, right, bottom). A labelled card or a picture with no transparent ground
        is refused, and so is a picture whose largest connected piece is under 0.6 of its body
        pixels (more than one body).
FLOOR   the land's floor picture (LA1 to LA8). It is not rescaled.
--len_px N  the body's longer side on screen in px: its length in L times the px per L of the
        device (a 1.85 L boss on the upright phone: 1.85 x 96.4 = 178).

Prints:
  body_grey      mean sRGB-encoded grey level of the body pixels (alpha over 127):
                 (0.2126 R + 0.7152 G + 0.0722 B) / 255, 0 to 1. This is the scale of the figures
                 in LR192 and LR194 and on the boss cards. It is not WCAG relative luminance.
  bright_pct     the share of body pixels whose grey level is 0.50 or more, in percent.
  floor_grey     the same mean grey level over the central 60% of each side of FLOOR.
  grey_ratio     (lighter + 0.05) / (darker + 0.05) of body_grey and floor_grey.
  camo_de12_pct  the cut-out is cropped to its body, scaled so its longer side is N px and set
                 on the centre of FLOOR; the share of its body pixels (alpha over 127 after
                 scaling) whose CIELAB distance (dE76) from the floor pixel under them is
                 under 12, in percent.

Lines (each is tested only when its flag is given; PASS or FAIL is printed when at least one is):
  --body_min B      body_grey at least B. LR192: 0.40 for every Land 6 boss. LR194: 0.40 for
                    EN44-1 on LA2 and EN48-1 on LA3. The LA2 card asks 0.50 of EN44-3.
  --body_max B      body_grey at most B. LR194: 0.34 for EN54-1 and 0.28 for EN53-2, on LA5 snow.
  --bright_min PCT  bright_pct at least PCT. LR192: 25 for every Land 6 boss.
  --camo_max PCT    camo_de12_pct at most PCT. LR192, LR194 and the cards: 10.
  --ratio_min R     grey_ratio at least R. No ruling sets a ratio line; the flag is for a card
                    that does.
  --floor_min F, --floor_max F   floor_grey at least or at most F: a guard that FLOOR is the land
                    the line was written for (LA5 snow is about 0.65; LA2, LA3 and LA6 are 0.31
                    to 0.35).
Examples:
  Land 6 boss:  --len_px 178 --body_min 0.40 --bright_min 25 --camo_max 10
  EN54-1:       --len_px 178 --body_max 0.34 --camo_max 10
Exit code: 0 on PASS or when no line is given, 1 on FAIL, 2 when arguments are missing or wrong.
"""
import re
import sys
import numpy as np
from PIL import Image

GREY = np.array([0.2126, 0.7152, 0.0722]) / 255.0
DE_CAMO = 12.0
BRIGHT = 0.50
_W = np.array([0.95047, 1.0, 1.08883])
_M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
FLAGS = ('--len_px', '--body_min', '--body_max', '--bright_min', '--camo_max', '--ratio_min',
         '--floor_min', '--floor_max')


def to_lab(rgb):
    c = np.asarray(rgb, float) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ _M.T / _W
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def stop(words):
    """A wrong input: say why and leave with exit code 2 (1 is kept for FAIL)."""
    print(words, file=sys.stderr)
    sys.exit(2)


def split_box(spec):
    """PATH or PATH@x0,y0,x1,y1 -> (path, box or None). The box is in the picture's own pixels."""
    m = re.fullmatch(r'(.+)@(\d+),(\d+),(\d+),(\d+)', spec)
    return (m.group(1), tuple(int(v) for v in m.groups()[1:])) if m else (spec, None)


def largest_piece_px(m):
    """Pixel count of the largest 8-connected piece of a mask."""
    H, W = m.shape
    seen = np.zeros_like(m)
    best = 0
    for y0, x0 in zip(*np.where(m)):
        if seen[y0, x0]:
            continue
        stack = [(y0, x0)]; seen[y0, x0] = True; n = 0
        while stack:
            y, x = stack.pop(); n += 1
            for yy in (y - 1, y, y + 1):
                for xx in (x - 1, x, x + 1):
                    if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not seen[yy, xx]:
                        seen[yy, xx] = True; stack.append((yy, xx))
        best = max(best, n)
    return best


def load_cutout(spec):
    path, box = split_box(spec)
    im = Image.open(path).convert('RGBA')
    if box:
        im = im.crop(box)
    alpha = np.asarray(im)[:, :, 3]
    if (alpha < 128).mean() < 0.02:
        stop(path + ': no transparent ground; give a clean cut-out, not a labelled card')
    if not (alpha > 127).any():
        stop(path + ': no body pixels (alpha over 127)')
    small = np.asarray(im.getchannel('A').resize((max(1, im.width * 200 // max(im.size)),
                                                  max(1, im.height * 200 // max(im.size))), Image.BILINEAR)) > 127
    if small.any() and largest_piece_px(small) < 0.6 * small.sum():
        stop(path + ': more than one body in the picture; give one body, as PATH@x0,y0,x1,y1')
    ys, xs = np.where(alpha > 127)
    return im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def measure(cut, floor, len_px):
    a = np.asarray(cut).astype(float)
    body = a[:, :, 3] > 127
    g = (a[:, :, :3] @ GREY)[body]
    body_grey = float(g.mean())
    bright_pct = float((g >= BRIGHT).mean() * 100)

    fl = np.asarray(floor).astype(float)
    H, W = fl.shape[:2]
    mid = fl[int(H * 0.2):int(H * 0.8), int(W * 0.2):int(W * 0.8)]
    floor_grey = float((mid @ GREY).mean())
    hi, lo = max(body_grey, floor_grey), min(body_grey, floor_grey)
    grey_ratio = (hi + 0.05) / (lo + 0.05)

    s = len_px / max(cut.size)
    w, h = max(1, round(cut.width * s)), max(1, round(cut.height * s))
    if w > W or h > H:
        stop('the body at %d px (%dx%d) does not fit on the floor picture (%dx%d)' % (len_px, w, h, W, H))
    # scale with the colour weighted by alpha, so the transparent ground does not bleed into the edge
    small = np.asarray(cut.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')).astype(float)
    sb = small[:, :, 3] > 127
    x0, y0 = (W - w) // 2, (H - h) // 2
    under = fl[y0:y0 + h, x0:x0 + w]
    de = np.sqrt(((to_lab(small[:, :, :3]) - to_lab(under)) ** 2).sum(-1))
    camo = float((de[sb] < DE_CAMO).mean() * 100)
    return body_grey, bright_pct, floor_grey, grey_ratio, camo, (w, h), int(body.sum()), int(sb.sum())


def main(argv):
    opts, paths = {}, []
    i = 0
    try:
        while i < len(argv):
            if argv[i] in FLAGS:
                opts[argv[i][2:]] = float(argv[i + 1]); i += 2
            elif argv[i].startswith('--'):
                raise ValueError(argv[i])
            else:
                paths.append(argv[i]); i += 1
    except (IndexError, ValueError):
        print(__doc__); return 2
    if len(paths) != 2 or 'len_px' not in opts or opts['len_px'] < 1:
        print(__doc__); return 2
    len_px = int(round(opts.pop('len_px')))
    cut = load_cutout(paths[0])
    floor = Image.open(paths[1]).convert('RGB')
    body_grey, bright_pct, floor_grey, grey_ratio, camo, size, n, ns = measure(cut, floor, len_px)
    print('body_grey %.3f  bright_pct %.1f  floor_grey %.3f  grey_ratio %.2f  camo_de12_pct %.1f'
          % (body_grey, bright_pct, floor_grey, grey_ratio, camo))
    print('body px %d; at game size %dx%d px, %d body px, on the centre of the %dx%d floor'
          % (n, size[0], size[1], ns, floor.width, floor.height))
    tests = [('body_min', 'body_grey %.3f >= %s', body_grey, lambda v, t: round(v, 3) >= t),
             ('body_max', 'body_grey %.3f <= %s', body_grey, lambda v, t: round(v, 3) <= t),
             ('bright_min', 'bright_pct %.1f >= %s', bright_pct, lambda v, t: round(v, 1) >= t),
             ('camo_max', 'camo_de12_pct %.1f <= %s', camo, lambda v, t: round(v, 1) <= t),
             ('ratio_min', 'grey_ratio %.2f >= %s', grey_ratio, lambda v, t: round(v, 2) >= t),
             ('floor_min', 'floor_grey %.3f >= %s', floor_grey, lambda v, t: round(v, 3) >= t),
             ('floor_max', 'floor_grey %.3f <= %s', floor_grey, lambda v, t: round(v, 3) <= t)]
    worst = 0
    for key, words, value, test in tests:
        if key in opts:
            ok = test(value, opts[key])
            worst |= 0 if ok else 1
            print('  %s  %s' % (words % (value, '%g' % opts[key]), 'pass' if ok else 'fail'))
    if opts:
        print('PASS' if not worst else 'FAIL')
    else:
        print('no line given: figures only')
    return worst


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
