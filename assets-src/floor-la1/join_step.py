#!/usr/bin/env python3
"""assets-src/floor-la1/join_step.py: how hard the base's join is, pixel beside pixel. A reading by hand; it
rides in no test, makes no file and holds no pass line.

  python3 assets-src/floor-la1/join_step.py [--stills <dir>]

THE STEP of a line: the mean step of colour from the pixel before it to the pixel after it, as a multiple of
the median of all such steps of the picture that way (assets-src/floor-la1/reading_packet.py, steps): 1 is a
line like any other. Its rank: 1 is the greatest step of the picture that way.

Read, at the four places of the first blind reading's plain pictures (tests/world/floors/reading_layouts.json):
  the frame itself       the base's last column against its first (and row), at its own pixels;
  tile by tile           tests/world/floors/floor_pixels.py's draw with repeat=False: each tile a picture of its
                         own, side by side, so no pixel is mixed from both sides of the join (THE LAY BEFORE
                         the mend of FLOOR 11), with the decals on and with the base alone;
  one repeating picture  the same with repeat=True: a pixel at the join is mixed from both sides of it, as every
                         other pixel is from its two neighbours (THE LAY AFTER: the base's "repeat" in part.json).
For the base alone, also the paint's own hardest columns and rows: the greatest steps that lie at no join,
each with its place in the tile, so that one sees whether the join stands alone. At the end BEFORE AND AFTER,
a line a window, down and across.
With --stills <dir>: the same step on the game's own stills of the two lays, from the floor's dev page
(`node tests/world/floors/dev/floor-still.mjs --at 1 --lay tile`, and `--lay repeat`: files
floor-<window>-start-floor-lay-tile.png and ...-lay-repeat.png). The camera of a still is found by laying the
drawn base on it (phase correlation); the step is read where the still is the bare base (within BARE of the
drawn base), beside the drawn base's own step at the same pixels.
"""
import json, os, sys
sys.dont_write_bytecode = True
import cv2
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tests', 'world', 'floors')); sys.path.insert(0, HERE)
import floor_pixels as fp       # noqa: E402
import reading_packet as rp     # noqa: E402

CLEAR = 2         # a column is the paint's own when it lies more than this many pixels from every join
BARE = 6.0        # a still's pixel is the bare base where it lies within this many levels of the drawn base
LEAST = 0.3       # a column (or row) is read where at least this share of it is the bare base
ROUND = lambda v: [round(float(x), 2) for x in v]
as_seen = lambda img: np.clip(img + 0.5, 0, 255).astype(np.uint8).astype(np.float32)

def inside(img, at, axis, lay, count=3):
    """The greatest steps of the picture that are NOT at a join (more than CLEAR pixels from every line): the
    paint's own hardest columns (or rows), each with its step, its pixel and its place in the tile, in tile pixels."""
    px = as_seen(img); d = np.abs(np.diff(px, axis=axis)).mean(axis=(1 - axis, 2)); med = np.median(d)
    n = fp.frame('base').shape[1]; c, m = (lay['cx'], lay['width']) if axis == 1 else (lay['cy'], lay['height'])
    out = []
    for i in np.argsort(d)[::-1]:
        v = int(i) + 1
        if any(abs(v - line) <= CLEAR for line in at): continue
        world = c + (v - m / 2) / lay['pxPerL']
        out.append(f'{d[i] / med:.3f} at {v} (the tile\'s {int(round((world / lay["tileL"] % 1) * n)) % n})')
        if len(out) == count: break
    return '; '.join(out)

def camera(base, real, repeat):
    """The layout `base` with its camera where the still `real` (float RGB) was taken: the drawn base is laid on
    the still by phase correlation. Returns the layout and the base drawn there."""
    gray = lambda a: a.mean(axis=2).astype(np.float32)
    lay = dict(base); lay['cx'] = lay['cy'] = 0.0
    (dx, dy), _ = cv2.phaseCorrelate(gray(fp.draw(lay, with_decals=False, repeat=repeat)), gray(real))
    lay['cx'], lay['cy'] = -dx / lay['pxPerL'], -dy / lay['pxPerL']
    return lay, fp.draw(lay, with_decals=False, repeat=repeat)

def main():
    tile = fp.frame('base')[..., :3]
    for axis, name in ((1, 'down (last column | first column)'), (0, 'across (last row | first row)')):
        d = np.abs(np.diff(tile, axis=axis)).mean(axis=(1 - axis, 2))
        w = np.abs((tile[:, 0] - tile[:, -1]) if axis == 1 else (tile[0] - tile[-1])).mean()
        top = np.argsort(d)[::-1][:3]
        print(f'the frame itself, {tile.shape[1]} x {tile.shape[0]}: the join {name}: step {w / np.median(d):.3f}, rank {int((d > w).sum()) + 1} of {d.size + 1}; '
              f'the paint\'s own hardest: ' + '; '.join(f'{d[i] / np.median(d):.3f} after {int(i)}' for i in top))
    plain = {p['window']: p for p in json.load(open(rp.LAYOUTS_1))['pictures'] if p['lay'] == 'plain'}
    summary = {}
    for window, lay in plain.items():
        xs, ys = rp.lines(lay, lay['tileL'])
        for name, img in (('tile by tile, decals on', fp.draw(lay, repeat=False)), ('one repeating picture, decals on', fp.draw(lay, repeat=True)),
                          ('tile by tile, base alone', fp.draw(lay, with_decals=False, repeat=False)), ('one repeating picture, base alone', fp.draw(lay, with_decals=False, repeat=True))):
            (sx, rx, ox), (sy, ry, oy) = rp.steps(as_seen(img), xs, 1), rp.steps(as_seen(img), ys, 0)
            print(f'{window}: {name}: lines down: step {sx}, rank {rx} of {ox}; lines across: step {sy}, rank {ry} of {oy}', flush=True)
            summary[window, name] = (sx, sy)
            if name.endswith('base alone'):
                print(f'    the paint\'s own hardest, down: {inside(img, xs, 1, lay)}; across: {inside(img, ys, 0, lay)}', flush=True)
    say = lambda v: ', '.join(f'{x:.2f}' for x in v) or 'no line'
    print('BEFORE AND AFTER (the step across the join, the median step of the picture that way = 1; before = tile by tile, after = one repeating picture):')
    for what in ('base alone', 'decals on'):
        for window in plain:
            (bx, by), (ax, ay) = summary[window, f'tile by tile, {what}'], summary[window, f'one repeating picture, {what}']
            print(f'  {what}, {rp.WINDOWS[window]}: down {say(bx)} -> {say(ax)}; across {say(by)} -> {say(ay)}')
    if '--stills' not in sys.argv: return
    stills = sys.argv[sys.argv.index('--stills') + 1]
    seen = {}
    for how, repeat in (('tile', False), ('repeat', True)):
        for window, base in plain.items():
            path = os.path.join(stills, f'floor-{window}-start-floor-lay-{how}.png')
            if not os.path.exists(path): print(f'{window}: no still {path}'); continue
            real = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
            lay, drawn = camera(base, real, repeat)
            diff = np.abs(drawn - real).mean(axis=2); bare = diff < BARE
            print(f'{window}, lay {how}: the still {os.path.basename(path)} sha256 {fp.sha(path)}: the camera found at ({lay["cx"]:.3f}, {lay["cy"]:.3f}) L; the still lies {np.median(diff):.2f} levels from the drawn base (median); the bare base is {bare.mean():.3f} of it')
            xs, ys = rp.lines(lay, lay['tileL'])
            for axis, at, name in ((1, xs, 'down'), (0, ys, 'across')):
                ok = (bare[:, 1:] & bare[:, :-1]) if axis == 1 else (bare[1:] & bare[:-1])
                count = ok.sum(axis=1 - axis); read = count >= LEAST * ok.shape[1 - axis]
                def profile(img):
                    mean = (np.abs(np.diff(img, axis=axis)).mean(axis=2) * ok).sum(axis=1 - axis) / np.maximum(count, 1)
                    return mean / np.median(mean[read]), mean
                (pr, mr), (pm, _) = profile(real), profile(as_seen(drawn))
                for v in at:
                    # the camera is found to about a pixel: the greatest step of the three lines about the place is the join's
                    k = v - 2 + int(np.argmax(pr[v - 2:v + 1]))
                    print(f'  the line {name} at {v}: the still, three pixels before to three after: {ROUND(pr[v - 4:v + 3])}; the drawn base: {ROUND(pm[v - 4:v + 3])}; '
                          f'the still\'s greatest about the line {pr[k]:.2f}, rank {int((mr[read] > mr[k]).sum()) + 1} of {int(read.sum())}', flush=True)
                    seen.setdefault((window, name), {}).setdefault(how, []).append(float(pr[k]))
    print('BEFORE AND AFTER ON THE GAME\'S OWN STILLS (the still\'s greatest step about each join, where the base is bare; the median step = 1):')
    for window in plain:
        print(f'  {rp.WINDOWS[window]}: ' + '; '.join(f'{name} {say(seen.get((window, name), {}).get("tile", []))} -> {say(seen.get((window, name), {}).get("repeat", []))}' for name in ('down', 'across')))

if __name__ == '__main__':
    main()
