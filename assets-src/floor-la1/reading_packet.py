#!/usr/bin/env python3
"""assets-src/floor-la1/reading_packet.py: the packet of the blind reading (game-plan/LEAD-RULINGS.md l.417,
LR330 (1), Proof 1; the lead's order of Dec 3, 2026, 4:12 PM MT).

  FLOORS_WRITE=1 npx vitest run tests/world/floors/reading.test.ts     the eight layouts, from the painter's own code
  python3 assets-src/floor-la1/reading_packet.py [--out <dir>]          the eight pictures and the key

Eight pictures, PNG, at 100% (the window's own pixels), the decals on as the game draws them, with no label,
no tick, no frame and nothing written in them (no text block in the file either):
  laid plainly      the floor as the game lays it, in the four windows;
  laid mirrored     the same floor with every other tile its mirror image, each way (kit/03-METHOD.md l.82), in
                    the wide window and on the upright phone;
  the dummy         LR330's dummy with a hard seam: the tool's take 9 laid plainly without its join, under the
                    floor's own decals, in the wide window and on the upright phone. NOT the floor.
Each at its own place of the field (tests/world/floors/reading.test.ts). They are drawn by
tests/world/floors/floor_pixels.py, the way the readings are. The names reading-01.png to reading-08.png are
given in an order shuffled by the build's seed (config/showcase.json), by the shuffle below; no clock and no
random number of the machine.

The pictures go to <dir> (out/work/floors/reading/ if none is named: they are not committed, eight PNG of
some megabytes each; the key holds each one's sha256, and this script makes the same bytes again). THE KEY is
written apart, into assets-src/floor-la1/proof/reading-key.json and reading-key.md: for each name which lay
it is and where each tile line lies in the picture's own pixels (for the dummy the lines are its seams; for
the mirrored floor they are its folds). No reader is given the key.
"""
import hashlib, json, math, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tests', 'world', 'floors'))
import floor_pixels as fp   # noqa: E402

LAYOUTS = os.path.join(ROOT, 'tests', 'world', 'floors', 'reading_layouts.json')
SEED = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['seed']
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the phone held sideways'}
LAYS = {'plain': 'laid plainly: the floor as the game lays it', 'mirrored': 'laid mirrored: every other tile is its mirror image, each way',
        'dummy': 'THE DUMMY with a hard seam: the tool\'s take 9 laid plainly without its join. Not the floor'}
LINES = {'plain': 'tile lines (the tile joins itself there: no seam is painted)', 'mirrored': 'folds (the mirror lines: the ground is its own mirror image about each)',
         'dummy': 'seams (the take\'s two edges meet unjoined)'}

def shuffled(n, seed):
    """The numbers 0 to n - 1 in an order that the seed alone gives: Fisher and Yates' shuffle on the steps of a
    linear congruential generator (Numerical Recipes' constants, 32 bits; its high bits are used)."""
    order = list(range(n)); state = seed & 0xFFFFFFFF
    for i in range(n - 1, 0, -1):
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        j = (state >> 8) % (i + 1)
        order[i], order[j] = order[j], order[i]
    return order

def lines(lay, tile_l):
    """Every tile line inside the picture: (pixel columns, pixel rows), each the first pixel after the line."""
    def along(c, n, o):
        ppl = lay['pxPerL']; lo, hi = c - n / 2 / ppl, c + n / 2 / ppl
        at = [int(round((k * tile_l + o - c) * ppl + n / 2)) for k in range(math.ceil((lo - o) / tile_l), math.floor((hi - o) / tile_l) + 1)]
        return [v for v in at if 0 < v < n]
    xs = sorted({x for l in lay['layers'] for x in along(lay['cx'], lay['width'], l['ox'])})
    ys = sorted({y for l in lay['layers'] for y in along(lay['cy'], lay['height'], l['oy'])})
    return xs, ys

def steps(px, at, axis):
    """The key, checked on the picture itself: for each line the mean step of colour from the pixel before it to
    the pixel after it, as a multiple of the median of all such steps of the picture that way (1 = a line like
    any other; a hard seam is more, a fold is less: its two sides are alike); its rank among them (1 = the
    greatest step of the picture that way); and how many steps there are."""
    d = np.abs(np.diff(px, axis=axis)).mean(axis=(1 - axis, 2))
    return [round(float(d[v - 1] / np.median(d)), 3) for v in at], [int((d > d[v - 1]).sum()) + 1 for v in at], int(d.size)

def main():
    out_dir = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(ROOT, 'out', 'work', 'floors', 'reading')
    os.makedirs(out_dir, exist_ok=True)
    pictures = json.load(open(LAYOUTS))['pictures']
    t9 = np.asarray(Image.open(fp.ORIGINAL_BASE).convert('RGB')).astype(np.float32)
    kept = fp.frame('base').shape[1]
    rows = []
    for number, i in enumerate(shuffled(len(pictures), SEED), start=1):
        lay = pictures[i]; kind = lay['lay']
        if kind == 'plain': img = fp.draw(lay)
        elif kind == 'mirrored': img = fp.draw(lay, mirrored=True)
        else: img = fp.draw(lay, base=t9)
        tile_l = lay['tileL'] * (t9.shape[1] / kept if kind == 'dummy' else 1)
        xs, ys = lines(lay, tile_l)
        px = np.clip(img + 0.5, 0, 255).astype(np.uint8).astype(np.float32)
        (steps_x, ranks_x, of_x), (steps_y, ranks_y, of_y) = steps(px, xs, 1), steps(px, ys, 0)
        name = f'reading-{number:02d}.png'
        path = os.path.join(out_dir, name)
        Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8), 'RGB').save(path, 'PNG', optimize=False, compress_level=9)
        rows.append({'name': name, 'lay': kind, 'what': LAYS[kind], 'window': lay['window'], 'width': lay['width'], 'height': lay['height'], 'cx': lay['cx'], 'cy': lay['cy'],
                     'px_per_L': lay['pxPerL'], 'tile_px': int(round(tile_l * lay['pxPerL'])), 'lines_are': LINES[kind], 'lines_x_px': xs, 'lines_y_px': ys,
                     'steps_x': steps_x, 'steps_y': steps_y, 'ranks_x': ranks_x, 'ranks_y': ranks_y, 'ranks_of': [of_x, of_y],
                     'bytes': os.path.getsize(path), 'sha256': fp.sha(path)})
        print(name, kind, lay['window'], f'{lay["width"]}x{lay["height"]}', 'x', xs, 'y', ys, rows[-1]['bytes'], flush=True)
    key = {'made_by': 'assets-src/floor-la1/reading_packet.py', 'layouts_sha256': fp.sha(LAYOUTS), 'seed': SEED,
           'shuffle': 'Fisher and Yates on a linear congruential generator (1664525, 1013904223, 32 bits), the seed its first state',
           'frames_sha256': {n: fp.sha(os.path.join(fp.PART, n)) for n in sorted(os.listdir(fp.PART)) if n.endswith('.png')},
           'dummy_original': os.path.relpath(fp.ORIGINAL_BASE, ROOT), 'dummy_original_sha256': fp.sha(fp.ORIGINAL_BASE),
           'a_step': 'for each line, the mean step of colour across it as a multiple of the median step of the picture that way',
           'a_rank': 'that step\'s rank among all the steps of the picture that way (1 = the greatest); ranks_of = how many there are (x, y)',
           'a_line_px': 'the first pixel after the line, counted from the picture\'s left (x) or top (y); the first pixel is 0', 'pictures': rows}
    proof = os.path.join(HERE, 'proof'); os.makedirs(proof, exist_ok=True)
    open(os.path.join(proof, 'reading-key.json'), 'w').write(json.dumps(key, indent=1) + '\n')
    md = ['# The key of the blind reading of floor LA1 (LR330 (1), Proof 1). No reader is given this file', '',
          f'Made by `assets-src/floor-la1/reading_packet.py` from `tests/world/floors/reading_layouts.json` (sha256 {key["layouts_sha256"]}). The order is shuffled by the seed {SEED} ({key["shuffle"]}). '
          'A line\'s number is the first pixel after it, counted from the picture\'s left (lines down) or top (lines across); the first pixel is 0. '
          'The pictures are not committed (PNG, at 100%, nothing written in them); the script makes the same bytes again, held by the sha256 below.', '',
          '| Name | Lay | Window | The camera, L | Lines down, at x (px) | Lines across, at y (px) | What the lines are | The step across each line (x; y), the median step of the picture = 1 | Its rank (x of how many; y of how many), 1 = the greatest | sha256 |', '|---|---|---|---|---|---|---|---|---|---|']
    for r in rows:
        md.append(f'| {r["name"]} | {r["what"]} | {WINDOWS[r["window"]]} {r["width"]} x {r["height"]} | {r["cx"]}, {r["cy"]} | {", ".join(map(str, r["lines_x_px"])) or "none"} | {", ".join(map(str, r["lines_y_px"])) or "none"} | {r["lines_are"]}; one tile is {r["tile_px"]} px | {", ".join(map(str, r["steps_x"]))}; {", ".join(map(str, r["steps_y"]))} | {", ".join(map(str, r["ranks_x"]))} of {r["ranks_of"][0]}; {", ".join(map(str, r["ranks_y"]))} of {r["ranks_of"][1]} | {r["sha256"]} |')
    of = lambda kind: [v for r in rows if r['lay'] == kind for v in r['steps_x'] + r['steps_y']]
    md += ['', 'MEASURED on the eight pictures by this script (the step across a line, the median step of its picture = 1): '
           + '; '.join(f'{kind} {min(of(kind)):.2f} to {max(of(kind)):.2f} ({len(of(kind))} lines)' for kind in ('plain', 'mirrored', 'dummy'))
           + '. A hard seam steps more than a line like any other; a fold steps less, for its two sides are alike.']
    md += ['', 'The dummy\'s line across is fainter than its line down: no meter of `tests/world/floors/floor_pixels.py` finds it (there the take is found by its line down); the step above does. '
           'The mirrored floor\'s fold shows best where a line down crosses a line across.', '']
    open(os.path.join(proof, 'reading-key.md'), 'w').write('\n'.join(md))

if __name__ == '__main__':
    main()
