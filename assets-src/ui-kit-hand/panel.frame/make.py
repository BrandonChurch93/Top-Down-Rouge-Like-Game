#!/usr/bin/env python3
"""panel.frame of the UI kit, drawn anew by script from the approved kit sheet's own pixels.

    python3 assets-src/ui-kit-hand/panel.frame/make.py            makes panel.frame.png beside this file
    python3 assets-src/ui-kit-hand/panel.frame/make.py --check    makes it again in memory and compares, px for px

THE FAULT IT CURES. The kept picture's joins: a nine-slice lays each corner at its shape and stretches each run,
so a plate that crosses its slice line is stretched with the run, and paint that changes at the line shows a seam
where a piece that is not stretched meets one that is. Here each corner plate ends inside its slice; from there
the rail is ONE cross-section through the slice line; the cut of the rail is the same along the whole run; and
the sheet's own paint comes in over that cross-section only inside the run, from nil at each slice line.

HOW. The four corner plates are cut from the big panel of the approved sheet and scaled once. Each rail's
cross-section is the median of the sheet's own rail over the spans named in make.json; the paint of a run is what
those same spans hold over the cross-section, blurred along the run (a stretch then changes it little). Inside
each corner the plate's own pixels fade into the cross-section before the slice line. The cut (alpha) is a flood
of the sheet's ground outside and of the floor inside; the window inside is clear. With paint.gain 0 every line
of a run is the same.

It reads no clock and no random number. Every number of the drawing stands in make.json beside it; size, slice,
slice_pt and floor_inset_pt are read from the register's row. The picture is a PNG, RGBA.
A working picture: not finished before Brandon approves the look sample.
"""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
N = json.loads((HERE / 'make.json').read_text())
ROW = json.loads((ROOT / N['register']['file']).read_text())['parts'][N['register']['id']]
W, H = ROW['size']
SL = ROW['slice']
K = N['scale']
M = N['matte']
P = N['source']['panel']
FULL = 255


def fail(text):
    raise SystemExit(f'panel.frame make: {text}')


def source():
    path = ROOT / N['source']['file']
    raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != N['source']['sha256']:
        fail(f'the approved sheet is not the one make.json names: {path}')
    im = Image.open(path).convert('RGB')
    if list(im.size) != N['source']['size']:
        fail(f'the approved sheet is {im.size}, make.json says {N["source"]["size"]}')
    return im


def flood(mask, seeds, where):
    """mask: L picture, FULL where the flood may run. -> bool array of what the flood reached from the seeds."""
    m = mask.copy()
    mark = FULL // 2
    hit = 0
    for x, y in seeds:
        if 0 <= x < m.width and 0 <= y < m.height and m.getpixel((x, y)) == FULL:
            ImageDraw.floodfill(m, (x, y), mark)
            hit += 1
        elif 0 <= x < m.width and 0 <= y < m.height and m.getpixel((x, y)) == mark:
            hit += 1
    if not hit:
        fail(f'{where}: no seed of the flood stands on a px it may run on')
    return np.asarray(m) == mark


def cut(src, box, outside, inside, frame, where):
    """The frame's cut inside the whole-px box of the sheet, at `over` times its size. -> L picture, FULL = frame.
    outside, inside: seeds in the sheet's px; frame: one px of the frame itself."""
    o = M['over']
    crop = src.crop(box)
    up = crop.resize((crop.width * o, crop.height * o), Image.BICUBIC)
    top = np.asarray(up).max(axis=2)

    def at(seeds):
        return [(round((x - box[0] + 0.5) * o), round((y - box[1] + 0.5) * o)) for x, y in seeds]

    def pic(b):
        return Image.fromarray(np.where(b, FULL, 0).astype(np.uint8))

    def grown(b, by):
        return np.asarray(pic(b).filter(ImageFilter.MaxFilter(2 * by + 1))) == FULL

    out = flood(pic(top < M['dark_outside']), at(outside), f'{where} outside')
    floor = flood(pic((top < M['dark_inside']) & ~out), at(inside), f'{where} inside')
    core = flood(pic(~(out | floor)), at([frame]), f'{where} frame')
    return pic(core | (grown(core, M['grow_outside']) & out) | (grown(core, M['grow_inside']) & floor))


def piece(src, fbox, size, outside, inside, frame, where):
    """A piece of the sheet scaled once to `size`, with its cut. -> (colour (h, w, 3), alpha (h, w)), floats 0..1."""
    m, o = M['margin'], M['over']
    box = (int(np.floor(fbox[0])) - m, int(np.floor(fbox[1])) - m, int(np.ceil(fbox[2])) + m, int(np.ceil(fbox[3])) + m)
    rgb = np.asarray(src.resize(size, Image.LANCZOS, box=fbox)).astype(np.float64) / FULL
    mask = cut(src, box, outside, inside, frame, where)
    mbox = tuple((v - box[i % 2]) * o for i, v in enumerate(fbox))
    a = np.asarray(mask.resize(size, Image.HAMMING, box=mbox)).astype(np.float64) / FULL
    return rgb, np.where(a < M['clear_under'], 0.0, np.clip(a, 0.0, 1.0))


def whole(rgb, a):
    """-> colour times alpha, with alpha: (..., 4)."""
    return np.concatenate([rgb * a[..., None], a[..., None]], axis=-1)


def corner(src, name):
    c = N['corners'][name]
    w = SL['left'] if 'left' in name else SL['right']
    h = SL['top'] if 'top' in name else SL['bottom']
    x0 = P['left'] if 'left' in name else P['right'] - w / K
    y0 = P['top'] if 'top' in name else P['bottom'] - h / K
    return whole(*piece(src, (x0, y0, x0 + w / K, y0 + h / K), (w, h), c['outside'], c['inside'], c['frame'], name))


def smooth(n, ramp):
    """-> n weights along a run: 0 at its first and last line, 1 from `ramp` lines in, a smooth step between."""
    t = np.clip(np.minimum(np.arange(n), n - 1 - np.arange(n)) / ramp, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def blur_along(field, sigma):
    """A Gaussian blur along the run alone (axis 0), the ends mirrored."""
    if sigma <= 0:
        return field
    half = int(np.ceil(3 * sigma))
    kernel = np.exp(-0.5 * (np.arange(-half, half + 1) / sigma) ** 2)
    kernel /= kernel.sum()
    padded = np.pad(field, ((half, half),) + ((0, 0),) * (field.ndim - 1), mode='reflect')
    return sum(k * padded[i:i + field.shape[0]] for i, k in enumerate(kernel))


def rail(src, side, run):
    """-> (colour (reach, 3), cut (reach,), paint (run, reach, 3)), across the rail from the picture's edge inward.
    Colour and cut are the rail's ONE cross-section: the median, along `spans`, of the sheet's rail scaled once.
    Paint is what the sheet's own rail holds over that cross-section along `paint_spans`, line by line of the run:
    blurred along the run, nil at both ends of the run and where two spans meet, and laid on the iron alone (to
    `paint.to` px across: the gold line and its dark lines stay the cross-section)."""
    r = N['rails'][side]
    reach = N['rails']['reach']
    paint = N['paint']
    upright = side in ('left', 'right')
    near = side in ('left', 'top')
    lo = (P['left'] if side == 'left' else P['top']) if near else (P['right'] if side == 'right' else P['bottom']) - reach / K

    def strip(a, b, n, cut_too):
        """-> the sheet's rail from a to b, n lines long: (colour (n, reach, 3), its cut (n, reach) or None)."""
        fbox = (lo, a, lo + reach / K, b) if upright else (a, lo, b, lo + reach / K)
        size = (reach, n) if upright else (n, reach)
        if cut_too:
            along = range(a + 2, b - 1, 4)
            spot = (lambda across, v: (across, v)) if upright else (lambda across, v: (v, across))
            rgb, al = piece(src, fbox, size, [spot(r['outside'], v) for v in along], [spot(r['inside'], v) for v in along],
                            spot(r['frame'], (a + b) // 2), f'{side} rail')
        else:
            rgb, al = np.asarray(src.resize(size, Image.LANCZOS, box=fbox)).astype(np.float64) / FULL, None
        if not upright:
            rgb, al = rgb.transpose(1, 0, 2), (al.transpose(1, 0) if cut_too else None)
        return (rgb if near else rgb[:, ::-1]), (al if near or not cut_too else al[:, ::-1])

    got = [strip(a, b, round((b - a) * K), True) for a, b in r['spans']]
    colour = np.median(np.concatenate([c for c, _ in got], axis=0), axis=0)
    cut_ = np.median(np.concatenate([c for _, c in got], axis=0), axis=0)
    spans = r.get('paint_spans', r['spans'])
    length = sum(b - a for a, b in spans)
    fields, laid = [], 0
    for at, (a, b) in enumerate(spans):
        n = run - laid if at == len(spans) - 1 else round(run * (b - a) / length)
        laid += n
        over_it = blur_along(strip(a, b, n, False)[0] - colour[None], paint['blur'])
        fields.append(over_it * smooth(n, paint['seam'])[:, None, None])
    across = np.clip((paint['to'] - np.arange(reach)) / paint['to_soft'], 0.0, 1.0)
    field = np.concatenate(fields, axis=0) * smooth(run, paint['ramp'])[:, None, None] * across[None, :, None] * paint['gain']
    return colour, cut_, field


def over(top, under):
    return top + under * (1.0 - top[..., 3:4])


def ramp(n, first, second):
    """-> n weights from the picture's corner along a rail: 1 before `first`, 0 from `second` on."""
    return np.clip((second - np.arange(n)) / (second - first), 0.0, 1.0)


def outline(a):
    """-> (the first px of a line of alpha that is over half, one past its last), or None for a clear line."""
    on = np.flatnonzero(a > 0.5)
    return (int(on[0]), int(on[-1]) + 1) if len(on) else None


def plate_ends(corner_a, rail_a, wx, wy, name):
    """Where the corner's plate ends along each rail, in px from the picture's corner: one past the last line whose
    outline stands more than `plate_off` px from the rail's own. It must end before the fade begins."""
    off = N['fade']['plate_off']
    got = {}
    for way, weights, lines, rails in (('along', wx, corner_a.T, rail_a.T), ('across', wy, corner_a, rail_a)):
        order = range(len(weights)) if weights[0] == 1.0 else range(len(weights) - 1, -1, -1)
        end = 0
        begins = None
        for step, i in enumerate(order):
            a, b = outline(lines[i]), outline(rails[i])
            if weights[i] == 0.0:
                continue
            if weights[i] < 1.0 and begins is None:
                begins = step
            if a is None or b is None or abs(a[0] - b[0]) > off or abs(a[1] - b[1]) > off:
                end = step + 1
        if begins is None or end >= begins:
            fail(f'{name}: the plate ends at px {end} {way} its rail, not before the fade at {begins}')
        got[way] = (end, begins)
    return got


def draw():
    src = source()
    reach = N['rails']['reach']
    l, t, r, b = SL['left'], SL['top'], W - SL['right'], H - SL['bottom']
    sec = {s: rail(src, s, r - l if s in ('top', 'bottom') else b - t) for s in ('left', 'top', 'right', 'bottom')}
    flat = {s: whole(c, a) for s, (c, a, _) in sec.items()}
    base = np.zeros((H, W, 4))
    base[:, :reach] = flat['left'][None, :, :]
    base[:, W - reach:] = flat['right'][None, ::-1, :]
    across = np.zeros((H, W, 4))
    across[:reach, :] = flat['top'][:, None, :]
    across[H - reach:, :] = flat['bottom'][::-1, None, :]
    base = over(across, base)
    out = base.copy()
    # the runs: the rail's cross-section with the sheet's own paint over it, nil at each slice line
    for s, (colour, cut_, field) in sec.items():
        painted = whole(np.clip(colour[None] + field, 0.0, 1.0), np.broadcast_to(cut_[None], field.shape[:2]))
        if s == 'left':
            out[t:b, :reach] = painted
        elif s == 'right':
            out[t:b, W - reach:] = painted[:, ::-1]
        elif s == 'top':
            out[:reach, l:r] = painted.transpose(1, 0, 2)
        else:
            out[H - reach:, l:r] = painted[:, ::-1].transpose(1, 0, 2)
    f = N['fade']
    ends = {}
    for name in N['corners']:
        got = corner(src, name)
        h, w = got.shape[:2]
        wx = ramp(w, *f['along_top_and_bottom'])
        wy = ramp(h, *(f['down_top_corners'] if 'top' in name else f['up_bottom_corners']))
        xs = slice(0, w) if 'left' in name else slice(W - w, W)
        ys = slice(0, h) if 'top' in name else slice(H - h, H)
        if 'right' in name:
            wx = wx[::-1]
        if 'bottom' in name:
            wy = wy[::-1]
        k = np.minimum(wx[None, :], wy[:, None])[..., None]
        out[ys, xs] = got * k + base[ys, xs] * (1.0 - k)
        ends[name] = plate_ends(got[..., 3], base[ys, xs][..., 3], wx, wy, name)
    a = out[..., 3]
    rgb = np.where(a[..., None] > 0, out[..., :3] / np.maximum(a[..., None], 1e-9), 0.0)
    px = np.rint(np.clip(np.dstack([rgb, a]), 0.0, 1.0) * FULL).astype(np.uint8)
    px[px[..., 3] == 0] = 0
    return px, ends


def reaches(px):
    """-> how far the paint reaches in from each edge of the picture, at the middle of each run: one past its
    last px that is not clear, and where its first such px stands."""
    a = px[..., 3]
    lines = {'left': a[H // 2, :W // 2], 'top': a[:H // 2, W // 2], 'right': a[H // 2, :W // 2 - 1:-1], 'bottom': a[:H // 2 - 1:-1, W // 2]}
    got = {}
    for side, v in lines.items():
        on = np.flatnonzero(v)
        if not len(on):
            fail(f'the {side} rail is clear at the middle of its run')
        got[side] = (int(on[-1]) + 1, int(on[0]), v)
    return got


def prove(px):
    """The proofs the picture must hold; each a line of the report."""
    said = []
    if px.shape != (H, W, 4):
        fail(f'the picture is {px.shape}, the register says {W} x {H}')
    l, t, r, b = SL['left'], SL['top'], W - SL['right'], H - SL['bottom']
    runs = {
        'top': px[:t, l - 1:r + 1].transpose(1, 0, 2), 'bottom': px[b:, l - 1:r + 1].transpose(1, 0, 2),
        'left': px[t - 1:b + 1, :l], 'right': px[t - 1:b + 1, r:],
    }
    for side, run in runs.items():
        if not (run[..., 3] == run[0, :, 3]).all():
            fail(f'the cut of the {side} run is not the same along its whole length and through both slice lines')
        for at in (0, len(run) - 2):
            if not (run[at] == run[at + 1]).all():
                fail(f'the {side} run changes over a slice line')
        step = int(np.abs(np.diff(run[..., :3].astype(int), axis=0)).max())
        if step > N['paint']['step_most']:
            fail(f'the {side} run changes by {step} of {FULL} from one line to the next, over {N["paint"]["step_most"]}')
        said.append(f'{side} run: {run.shape[0]} lines, one px past each slice line included: the cut the same in all, no px changes over '
                    f'either slice line, the largest change of colour from a line to the next is {step} of {FULL}')
    if px[t:b, l:r, 3].any():
        fail('the window inside the slice lines is not clear')
    got = reaches(px)
    need = ROW['floor_inset_pt'] * SL['top'] / ROW['slice_pt']
    for side, (v, first, line) in got.items():
        if not v > need:
            fail(f'the {side} rail reaches {v} px in, not over the floor\'s inset {need:.2f} px')
        full = np.flatnonzero(line == FULL)
        if not len(full) or len(full) != full[-1] - full[0] + 1:
            fail(f'the {side} rail has a px that is not whole between its two edges')
    said.append('window inside the slice lines: clear')
    said.append('reach in px, left, top, right, bottom: ' + ', '.join(str(got[s][0]) for s in ('left', 'top', 'right', 'bottom'))
                + '; the rail begins at px ' + ', '.join(str(got[s][1]) for s in ('left', 'top', 'right', 'bottom'))
                + f'; the floor\'s inset is {need:.2f} px')
    return said


def main(argv):
    px, ends = draw()
    said = prove(px)
    for name, e in ends.items():
        said.append(f'{name}: the plate ends at px {e["along"][0]} along the rail (the fade begins at {e["along"][1]}) and at px {e["across"][0]} down or up it (the fade begins at {e["across"][1]})')
    path = HERE / N['out']['file']
    if '--check' in argv:
        if not path.exists():
            fail(f'--check: no picture at {path}')
        kept = Image.open(path)
        if kept.format != 'PNG' or kept.mode != 'RGBA':
            fail(f'--check: the picture is {kept.format} {kept.mode}, not PNG RGBA')
        if not np.array_equal(np.asarray(kept), px):
            fail('--check: the picture made again is not the picture kept')
        print(f'panel.frame make --check: PASS, {W} x {H}, the picture made again is the picture kept, px for px')
    else:
        Image.fromarray(px, 'RGBA').save(path, format='PNG', optimize=False, compress_level=9)
        print(f'panel.frame make: wrote {path.relative_to(ROOT)}, {W} x {H}')
    for line in said:
        print('  ' + line)
    print('  sha256 ' + hashlib.sha256(path.read_bytes()).hexdigest())


if __name__ == '__main__':
    main(sys.argv[1:])
