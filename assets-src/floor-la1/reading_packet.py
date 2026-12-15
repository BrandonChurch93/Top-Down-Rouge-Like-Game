#!/usr/bin/env python3
"""assets-src/floor-la1/reading_packet.py: the packets of the blind reading (game-plan/LEAD-RULINGS.md l.417,
LR330 (1), Proof 1; the lead's orders of Dec 3, 2026, 4:12 PM MT and 8:14 PM MT).

  FLOORS_WRITE=1 npx vitest run tests/world/floors/reading.test.ts     the layouts, from the painter's own code
  python3 assets-src/floor-la1/reading_packet.py [--packet 1|2|3] [--out <dir>] the eight pictures and the key
                                                                       (no --packet: the newest, 3)

Eight pictures, PNG, at 100% (the window's own pixels), the decals on as the game draws them, with no label,
no tick, no frame and nothing written in them (no text block in the file either):
  laid plainly      the floor as the game lays it, in the four windows;
  laid mirrored     the same floor with every other tile its mirror image, each way (kit/03-METHOD.md l.82), in
                    the wide window and on the upright phone;
  the dummy         LR330's dummy with a hard seam, in the wide window and on the upright phone. NOT the floor.
Each at its own place of the field (tests/world/floors/reading.test.ts). They are drawn by
tests/world/floors/floor_pixels.py, the way the readings are. The names are given in an order shuffled by a
seed (packet 1: the build's, config/showcase.json; packet 2: the next number), by the shuffle below; no clock
and no random number of the machine.

PACKET 1 (4:12 PM MT; the record of the first reading): the floor as it lay then, each tile a picture of its
own (floor_pixels.draw with repeat=False); its dummy the tool's take 9 laid plainly without its join, under
the floor's own decals. Names reading-01.png to reading-08.png; key proof/reading-key.json and .md.
PACKET 2 (8:14 PM MT): THE MENDED FLOOR, the base one repeating picture (the base's "repeat" in part.json).
Its dummy is that very floor with a HARD seam planted in it (the lead: "a straight cut where the picture does
not carry on (a shift of part of a tile, not a soft step of tone)"): in a square part of the picture (half a
tile a side; where, the layouts say) the base is the base as it lies some whole pixels away (a third of a
tile, about, each way), cut in straight at the part's four sides with no pixel mixed; the floor's own decals
lie whole over it, as they would over a seam of the base in the game. The part's four sides are the dummy's
seams: two down, two across, every one at least a quarter of the window from the window's edges. Names
reading-2-01.png to reading-2-08.png; key proof/reading-2-key.json and .md.
PACKET 3 (the lead's order of Dec 6, 2026, 8:30 AM MT: "a blind reading of the denser lay on the iPad and the
sideways phone"): THE FLOOR AS THE GAME LAYS IT TODAY: the base laid denser (the layouts' tileL is the game's
own side), the paving as lots of its groups' pieces, every decal at the sides it was painted. In each of the two
windows: two places in the whole view, one in the view a level starts in (the layouts' pxPerL: the data's
field_zoom_start), and one dummy, made as packet 2's. No mirrored lay. The packets 1 and 2 stay the records of
what was read then (tests/world/floors/reading.test.ts holds them by their sha); their pictures are of an older
lay and THIS SCRIPT NO LONGER MAKES THEIR BYTES AGAIN from today's frames. Names reading-3-01.png to
reading-3-08.png; key proof/reading-3-key.json and .md. THE PICTURES ARE DRAWN BY floor_pixels.py FROM THE
PART'S FILES, each frame the box the pack keeps of it, by the layouts of the game's own code: they are not
stills of the running game.

The pictures go to <dir> (out/work/floors/reading/ for packet 1, out/work/floors/reading-2/ for packet 2, if
none is named: they are not committed, eight PNG of some megabytes each; the key holds each one's sha256, and
this script makes the same bytes again). THE KEY is written apart, into assets-src/floor-la1/proof/: for each
name which lay it is and where each line lies in the picture's own pixels (for the plain floor its tile
lines; for the dummy its seams; for the mirrored floor its folds). No reader is given the key.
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
LAYOUTS_1 = LAYOUTS
BUILD_SEED = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['seed']
# The two packets: the layouts, the key's name, the pictures' names, the seed (the build's for the first, the
# next number for the next), and whether the base is drawn as one repeating picture.
PACKETS = {
    1: {'layouts': LAYOUTS_1, 'key': 'reading-key', 'names': 'reading-', 'out': 'reading', 'seed': BUILD_SEED, 'repeat': False},
    2: {'layouts': os.path.join(ROOT, 'tests', 'world', 'floors', 'reading_layouts_2.json'), 'key': 'reading-2-key', 'names': 'reading-2-', 'out': 'reading-2', 'seed': BUILD_SEED + 1, 'repeat': True},
    3: {'layouts': os.path.join(ROOT, 'tests', 'world', 'floors', 'reading_layouts_3.json'), 'key': 'reading-3-key', 'names': 'reading-3-', 'out': 'reading-3', 'seed': BUILD_SEED + 2, 'repeat': True},
}
# What a packet shows, for its key's heading.
SHOWS = {2: 'THE MENDED FLOOR', 3: 'THE FLOOR AS THE GAME LAYS IT TODAY (the base laid denser, the paving as lots of its groups\' pieces, every decal at the sides it was painted), ON THE IPAD AND THE SIDEWAYS PHONE'}
# What a packet's key says of its tufts, in a line of its own under the head (the lead's fb83 of Dec 12, 2026: "the head of
# packet 3s key gets one line saying its tufts are the old row; the packet is not laid anew"). Held word for word
# against the key by tests/world/floors/reading-key-tufts.test.ts.
TUFTS_SAID = {3: "THE TUFTS OF THIS PACKET ARE THE ROW AS IT WAS, NOT THE GAME'S OF TODAY: the small stones and the flowers of these pictures are laid by `tests/world/floors/tufts-were.ts` (DECALS_WERE: as painted, upright, the yellow named twice of three, and lying on the paving still), as `tests/world/floors/reading.test.ts` lays every packet, so that the packets' records are of one row of tufts. The game keeps both off the paving (`src/world/floors/look.ts`, offLots; stones-off-paving.test.ts, flowers-off-paving.test.ts, off-paving-laid.test.ts). A small stone or a flower ON a slab in these pictures is the packet's, not the game's. Said in the key since Dec 12, 2026 (the lead's fb83); the pictures and their sha256 are not moved by it."}
VIEWS = {None: 'the whole view', 'start': 'the view a level starts in (the data\'s field_zoom_start)'}
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the phone held sideways'}
LAYS = {1: {'plain': 'laid plainly: the floor as the game lays it', 'mirrored': 'laid mirrored: every other tile is its mirror image, each way',
            'dummy': 'THE DUMMY with a hard seam: the tool\'s take 9 laid plainly without its join. Not the floor'},
        2: {'plain': 'laid plainly: THE MENDED FLOOR as the game lays it, the base one repeating picture', 'mirrored': 'laid mirrored: every other tile is its mirror image, each way',
            'dummy': 'THE DUMMY with a hard seam: the mended floor with a square part of its base shifted, cut in straight. Not the floor'},
        3: {'plain': 'laid plainly: THE FLOOR AS THE GAME LAYS IT TODAY, the base denser, the paving as lots, the decals as painted',
            'dummy': 'THE DUMMY with a hard seam: that floor with a square part of its base shifted, cut in straight. Not the floor'}}
LINES = {1: {'plain': 'tile lines (the tile joins itself there: no seam is painted)', 'mirrored': 'folds (the mirror lines: the ground is its own mirror image about each)',
             'dummy': 'seams (the take\'s two edges meet unjoined)'},
         2: {'plain': 'tile lines (the tile joins itself there: no seam is painted)', 'mirrored': 'folds (the mirror lines: the ground is its own mirror image about each)',
             'dummy': 'PLANTED SEAMS: the four sides of the shifted part (the lines down run from the first line across to the second, the lines across from the first line down to the second)'}}
LINES[3] = {k: LINES[2][k] for k in ('plain', 'dummy')}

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

def steps_along(px, at, axis, lo, hi):
    """`steps` for a line that runs only from `lo` to `hi` (a side of the dummy's shifted part): the same step,
    read on that stretch alone, against every other line of the picture on the same stretch."""
    return steps(px[lo:hi] if axis == 1 else px[:, lo:hi], at, axis)

def main():
    number = int(sys.argv[sys.argv.index('--packet') + 1]) if '--packet' in sys.argv else max(PACKETS)
    packet = PACKETS[number]
    out_dir = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(ROOT, 'out', 'work', 'floors', packet['out'])
    os.makedirs(out_dir, exist_ok=True)
    if packet['repeat'] and not fp.BASE_REPEAT: sys.exit(f'reading_packet.py: packet {number} shows the mended floor, and the base of part.json does not say "repeat"')
    pictures = json.load(open(packet['layouts']))['pictures']
    t9 = np.asarray(Image.open(fp.ORIGINAL_BASE).convert('RGB')).astype(np.float32)
    kept = fp.frame('base').shape[1]
    as_seen = lambda img: np.clip(img + 0.5, 0, 255).astype(np.uint8)
    rows = []
    for count, i in enumerate(shuffled(len(pictures), packet['seed']), start=1):
        lay = pictures[i]; kind = lay['lay']; more = {}
        tile_l = lay['tileL']
        if kind == 'plain': img = fp.draw(lay, repeat=packet['repeat'])
        elif kind == 'mirrored': img = fp.draw(lay, mirrored=True)
        elif number == 1:
            img = fp.draw(lay, base=t9, repeat=False); tile_l = lay['tileL'] * t9.shape[1] / kept
        else:
            # the mended base; in the part, the same base as it lies shift_px away; the decals whole over both
            p = lay['planted']; x0, y0, x1, y1 = p['x0'], p['y0'], p['x1'], p['y1']
            base = fp.draw(lay, with_decals=False, repeat=True)
            away = dict(lay); away['cx'] = lay['cx'] + p['shift_px'][0] / lay['pxPerL']; away['cy'] = lay['cy'] + p['shift_px'][1] / lay['pxPerL']
            base[y0:y1, x0:x1] = fp.draw(away, with_decals=False, repeat=True)[y0:y1, x0:x1]
            img, shows = fp.draw(lay, under=base, clear=True)
        px = as_seen(img).astype(np.float32)
        xs, ys = lines(lay, tile_l)
        if kind == 'dummy' and number > 1:
            more = {'floor_lines_x_px': xs, 'floor_lines_y_px': ys, 'floor_steps_x': steps(px, xs, 1)[0], 'floor_steps_y': steps(px, ys, 0)[0], 'planted': p,
                    # how much of each side shows the bare base on both its sides (no decal over it)
                    'bare_x': [round(float((shows[y0:y1, v - 1] & shows[y0:y1, v]).mean()), 3) for v in (x0, x1)],
                    'bare_y': [round(float((shows[v - 1, x0:x1] & shows[v, x0:x1]).mean()), 3) for v in (y0, y1)]}
            xs, ys = [x0, x1], [y0, y1]
            (steps_x, ranks_x, of_x), (steps_y, ranks_y, of_y) = steps_along(px, xs, 1, y0, y1), steps_along(px, ys, 0, x0, x1)
        else:
            (steps_x, ranks_x, of_x), (steps_y, ranks_y, of_y) = steps(px, xs, 1), steps(px, ys, 0)
        name = f'{packet["names"]}{count:02d}.png'
        path = os.path.join(out_dir, name)
        Image.fromarray(as_seen(img), 'RGB').save(path, 'PNG', optimize=False, compress_level=9)
        rows.append({'name': name, 'lay': kind, 'what': LAYS[number][kind], 'window': lay['window'], **({'view': lay['view']} if 'view' in lay else {}), 'width': lay['width'], 'height': lay['height'], 'cx': lay['cx'], 'cy': lay['cy'],
                     'px_per_L': lay['pxPerL'], 'tile_px': int(round(tile_l * lay['pxPerL'])), 'lines_are': LINES[number][kind], 'lines_x_px': xs, 'lines_y_px': ys,
                     'steps_x': steps_x, 'steps_y': steps_y, 'ranks_x': ranks_x, 'ranks_y': ranks_y, 'ranks_of': [of_x, of_y], **more,
                     'bytes': os.path.getsize(path), 'sha256': fp.sha(path)})
        print(name, kind, lay['window'], f'{lay["width"]}x{lay["height"]}', 'x', xs, 'y', ys, 'steps', steps_x, steps_y, rows[-1]['bytes'], flush=True)
    key = {'made_by': 'assets-src/floor-la1/reading_packet.py' + ('' if number == 1 else f' --packet {number}'), 'layouts_sha256': fp.sha(packet['layouts']), 'seed': packet['seed'],
           **({} if number == 1 else {'packet': number, 'base_repeat': packet['repeat']}),
           'shuffle': 'Fisher and Yates on a linear congruential generator (1664525, 1013904223, 32 bits), the seed its first state',
           'frames_sha256': {n: fp.sha(os.path.join(fp.PART, n)) for n in sorted(os.listdir(fp.PART)) if n.endswith('.png')},
           **({'dummy_original': os.path.relpath(fp.ORIGINAL_BASE, ROOT), 'dummy_original_sha256': fp.sha(fp.ORIGINAL_BASE)} if number == 1 else {}),
           'a_step': 'for each line, the mean step of colour across it as a multiple of the median step of the picture that way' + ('' if number == 1 else ' (a planted seam: on its own stretch, against every other line on the same stretch)'),
           'a_rank': 'that step\'s rank among all the steps of the picture that way (1 = the greatest); ranks_of = how many there are (x, y)',
           'a_line_px': 'the first pixel after the line, counted from the picture\'s left (x) or top (y); the first pixel is 0', 'pictures': rows}
    proof = os.path.join(HERE, 'proof'); os.makedirs(proof, exist_ok=True)
    open(os.path.join(proof, packet['key'] + '.json'), 'w').write(json.dumps(key, indent=1) + '\n')
    md = [('# The key of the blind reading of floor LA1 (LR330 (1), Proof 1). No reader is given this file' if number == 1 else
           f'# The key of packet {number} of the blind reading of floor LA1, {SHOWS[number]} (LR330 (1), Proof 1). No reader is given this file'), '',
          *([TUFTS_SAID[number], ''] if number in TUFTS_SAID else []),
          f'Made by `{key["made_by"]}` from `{os.path.relpath(packet["layouts"], ROOT)}` (sha256 {key["layouts_sha256"]}). The order is shuffled by the seed {packet["seed"]} ({key["shuffle"]}). '
          'A line\'s number is the first pixel after it, counted from the picture\'s left (lines down) or top (lines across); the first pixel is 0. '
          'The pictures are not committed (PNG, at 100%, nothing written in them); the script makes the same bytes again, held by the sha256 below.', '',
          '| Name | Lay | Window | The camera, L | Lines down, at x (px) | Lines across, at y (px) | What the lines are | The step across each line (x; y), the median step of the picture = 1 | Its rank (x of how many; y of how many), 1 = the greatest | sha256 |', '|---|---|---|---|---|---|---|---|---|---|']
    for r in rows:
        md.append(f'| {r["name"]} | {r["what"]} | {WINDOWS[r["window"]]} {r["width"]} x {r["height"]}{(", " + VIEWS[r.get("view")]) if number >= 3 else ""} | {r["cx"]}, {r["cy"]} | {", ".join(map(str, r["lines_x_px"])) or "none"} | {", ".join(map(str, r["lines_y_px"])) or "none"} | {r["lines_are"]}; one tile is {r["tile_px"]} px | {", ".join(map(str, r["steps_x"])) or "none"}; {", ".join(map(str, r["steps_y"])) or "none"} | {", ".join(map(str, r["ranks_x"])) or "none"} of {r["ranks_of"][0]}; {", ".join(map(str, r["ranks_y"])) or "none"} of {r["ranks_of"][1]} | {r["sha256"]} |')
    of = lambda kind: [v for r in rows if r['lay'] == kind for v in r['steps_x'] + r['steps_y']]
    md += ['', 'MEASURED on the eight pictures by this script (the step across a line, the median step of its picture = 1): '
           + '; '.join(f'{kind} {min(of(kind)):.2f} to {max(of(kind)):.2f} ({len(of(kind))} lines)' for kind in ('plain', 'mirrored', 'dummy') if of(kind))
           + '. A hard seam steps more than a line like any other; a fold steps less, for its two sides are alike.']
    if number == 1:
        md += ['', 'The dummy\'s line across is fainter than its line down: no meter of `tests/world/floors/floor_pixels.py` finds it (there the take is found by its line down); the step above does. '
               'The mirrored floor\'s fold shows best where a line down crosses a line across.', '']
    else:
        plain = of('plain')
        own = "the mended floor's" if number == 2 else "the floor's"
        md += ['', 'THE DUMMY\'S PLANTED SEAMS. In each dummy a square part of the base (half a tile a side) is the base as it lies some whole pixels away, cut in straight with no pixel mixed; the floor\'s own decals lie whole over it. '
               'Its four sides are the seams: the two lines down run from the first line across to the second, the two lines across from the first line down to the second. '
               f'The step planted is {min(of("dummy")):.2f} to {max(of("dummy")):.2f} times a neighbour\'s (the median line of the same stretch = 1; {own} own tile lines read {min(plain):.2f} to {max(plain):.2f}), '
               'and each is the greatest step of its stretch where the rank says 1.', '',
               f'| Name | Window | The part: x from, to; y from, to (px) | The base in it lies away by (px) | Each seam\'s distance from the window\'s nearest edge, as a share of the window that way (x; y) | The share of each seam that shows the bare base, no decal over it (x; y) | {own.capitalize()} own tile lines in the picture, x; y (px), and their steps |', '|---|---|---|---|---|---|---|']
        for r in rows:
            if r['lay'] != 'dummy': continue
            p = r['planted']; near = lambda v, n: round(min(v, n - v) / n, 3)
            md.append(f'| {r["name"]} | {WINDOWS[r["window"]]} | {p["x0"]}, {p["x1"]}; {p["y0"]}, {p["y1"]} | {p["shift_px"][0]}, {p["shift_px"][1]} | {", ".join(str(near(v, r["width"])) for v in r["lines_x_px"])}; {", ".join(str(near(v, r["height"])) for v in r["lines_y_px"])} | '
                      f'{", ".join(map(str, r["bare_x"]))}; {", ".join(map(str, r["bare_y"]))} | {", ".join(map(str, r["floor_lines_x_px"])) or "none"}; {", ".join(map(str, r["floor_lines_y_px"])) or "none"} (steps {", ".join(map(str, r["floor_steps_x"])) or "none"}; {", ".join(map(str, r["floor_steps_y"])) or "none"}) |')
        md += ['', f'A mark on a tile line of {own[:-2]} inside a dummy picture (the last column) is a mark on the floor, not on the dummy\'s seam: no planted seam lies within 80 px of one (tests/world/floors/reading.test.ts).', '']
    open(os.path.join(proof, packet['key'] + '.md'), 'w').write('\n'.join(md))

if __name__ == '__main__':
    main()
