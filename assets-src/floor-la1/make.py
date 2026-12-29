#!/usr/bin/env python3
"""assets-src/floor-la1/make.py: the floor's files, made from the tool's own files in original/.

  python3 assets-src/floor-la1/make.py            writes base.png, the decals, part.json,
                                                  src/world/floors/frames.json (the RECORD: the tests and
                                                  the scripts read it) and src/world/floors/frames.game.json
                                                  (what the game imports: only what the lay reads; row O3454)
  python3 assets-src/floor-la1/make.py --check    writes nothing; exit 0 only when all of them are as
                                                  this script makes them from original/ today

The tool's files in original/ are never written. What stands here is cut and scaled only, but for two
things, both of ground.py beside this file: the base tile is joined to itself along a line of least
difference so that it repeats by itself, and the worn paths are boxes of the tool's worn ground with an
alpha written by script. No colour is changed and no alpha of the tool is cleaned (the pack cleans the
tool's alpha, PACK SHAPE of the sheets' builder). No clock, and no random number but numpy's seeded with
the game's seed: the same originals give the same bytes.
Needs Python 3 with Pillow, numpy and OpenCV (cv2: the connected parts of a sheet of cut-outs).
"""
import hashlib, io, json, math, os, sys
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FRAMES_JSON = os.path.join(ROOT, 'src', 'world', 'floors', 'frames.json')
GAME_JSON = os.path.join(ROOT, 'src', 'world', 'floors', 'frames.game.json')
SOLIDS_JSON = os.path.join(ROOT, 'src', 'world', 'floors', 'solids.json')
sys.path.insert(0, HERE)
from solids import WAITING, build_solids, repeat  # noqa: E402 (the three solid props: solids.py beside this file; the pillars' repeat)
from ground import quilt, wear, cast, stone, quiet  # noqa: E402 (the base that repeats by itself; the worn paths; the colour moves)
from stand import stands, STAND  # noqa: E402 (the top of what stands, by column: stand.py beside this file)
import pieces as lots_of_pieces  # noqa: E402 (the paving's groups cut into pieces and gathered into lots: pieces.py beside this file)
import sharpen  # noqa: E402 (the step of sharpening the ground takes: sharpen.py beside this file)

# THE DECK'S QUIET TWINS (the lead's ruling of Dec 4, 2026, 4:00 PM MT, on the sixteenth sheet: "MEND 2 ALONE,
# at the share shown (each px of the six paving pieces half the way to its piece's own middle colour, alpha
# untouched, the same laying). ... The share goes into the floor's make.py"). Each paving piece gets a twin
# `<piece>_quiet` made from the made piece by ground.py's quiet: the Bridge's deck is laid from the twins
# (src/world/floors/look.ts, DECK), the field from the pieces as they are (PICK, mailed Dec 4, 2026, 4:06 PM
# MT: the field's own paving stays px for px). QUIET is the ruled share; QUIET_BODY, of 255, the alpha at and
# over which a px is of the piece's body, from which its middle colour is read (PICK, as the sheet's trial).
# THE FINE STEP KEPT (the lead's ruling of Dec 5, 2026, 12:16 AM MT: "MY RULING OF 4:00 PM WENT TOO FAR, AND I
# CHANGE IT NOW", and its pick of 12:51 AM MT on the twenty-fourth sheet: "PICKED: (c), yours ... The departure
# from my order's words (toward the piece's own middle colour, not the ground's) is TAKEN"): the piece is parted
# by a soft blur into the large and the fine; the large goes QUIET of the way, the fine is laid back whole
# (ground.py, quiet). QUIET_FINE_PX is that blur, in px of the piece's file (PICK, mine, as the sheet showed it:
# by eye on the six pieces at three times their size; at one px the joints go pale with the faces, at two and
# over the faces keep nearly all their light).
QUIET = 0.5
QUIET_BODY = 200
QUIET_FINE_PX = 1.5
QUIET_SUFFIX = '_quiet'
# PICK: a paving slab's side is 0.27 L, LA1's painted scale
# (references/drafts/round-6/extra/ground/pair/NOTE.md, line 8: "a paving slab is 40 px wide (0.27 L)").
SLAB_L = 0.27
# PICK: a clump of flowers is 0.6 L across. LA1's clumps are 40 to 80 px across at its 150 px a L
# (same NOTE.md, line 8, for the scale; read by ruler on references/approved/LA1, the clumps at its right edge).
FLOWERS_L = 0.6
# The width of a middle slab of the sixth sheet of decals, in that sheet's pixels (flat tan slabs in loose
# grids, floor pass 4): the middle of its slabs' widths from corner to corner, read by script on the take (the
# joined tan shapes of more than 400 pixels: 101.5). A reading of a picture, not a size of the game: with SLAB_L
# (LA1's slab from corner to corner) it gives the sheet's scale.
SLAB_PX_SHEET_6 = 88.0
# PICK (floor pass 4; the lead's order of Dec 3, 2026, 5:07 AM MT: "the base's cast toward LA1's (by script,
# no take, if a script can)"): LA1's grass, read on references/approved/LA1 (its box 250,180 to 1350,880, scaled
# to this part's pixels a L from its 148; the pixels with red minus green under 16 and green minus blue over
# 40, which is its grass without its worn earth and its stone): the value of red, green and blue at the 1st,
# 5th, 10th, 25th, 50th, 75th, 90th, 95th and 99th hundredth of those pixels. A reading of a picture, not a
# size of the game. The base's own values at the same shares go to these (ground.py, cast).
BASE_CAST_SHARES = [1, 5, 10, 25, 50, 75, 90, 95, 99]
BASE_CAST_LA1 = [[86, 100, 107, 118, 131, 143, 154, 160, 173], [83, 98, 105, 115, 125, 135, 144, 150, 161], [22, 30, 32, 36, 41, 45, 49, 51, 59]]
# PICK (floor pass 4; the same order: "the slabs toward LA1's flat tan squares in loose grids"), by eye on the
# groups laid on the base at the wide window beside LA1: `grey` and `green`, green minus blue of the take's
# stone and of its grass (read on the take: its stone 32 to 56, its grass 88 and more); `gain`, which lifts the
# take's stone (166,138,96) toward LA1's slabs (197,160,121, read on LA1's box 637,630 to 837,723);
# `grass`, how far the grass in its joints moves to the base's grass.
# Floor pass 5 (the lead's word of Dec 3, 2026, 1:58 PM MT: "the floor's paving and worn earth beside LA1 by
# layout and look.ts first, with no new take"). MEASURED on LA1's slabs at its own pixels (look_measure.py's
# stone in its meadow box): their middle colour is (197,161,124) and the made slabs' (192,155,118): the colour
# stands. What differs is the spread: LA1's value runs 0.57 to 0.93 from its 5th to its 95th hundredth (lit
# tops, dark side faces), the made slabs' 0.69 to 0.84 (one flat tan, no side at all). PICK, by eye on the
# groups at the wide window beside LA1: `contrast` (the stone about its own middle colour; more than 1.25
# brings out the take's mottle as pale blotches), and a side face on each slab's two lower edges: `face_l`
# (LA1's is about a tenth of a slab, 0.027 L, by ruler on LA1 at 3.2 times its size), `face_gain` (the face's
# colour: the stone's middle colour times this; LA1's darkest twentieth of stone is (145,120,88)) and
# `face_alpha` (how solid the face lies over the grass of the joints).
SLAB_LOOK = {'grey': 60.0, 'green': 84.0, 'gain': [1.07, 1.05, 1.0], 'grass': 1.0, 'contrast': 1.25, 'face_l': 0.03, 'face_gain': 0.66, 'face_alpha': 0.85}
# PICK (floor pass 3; the lead's order of Dec 3, 2026, 2:37 AM MT: "the base tile that repeats by itself, one
# crisp layer"): the base's last 160 pixels are joined over its first 160, each way. Read by eye on the tile
# laid four times at 100%: at 160 the join's line is lost in the blades; the tile keeps 1094 of its 1254 pixels.
BASE_OVERLAP_PX = 160
# PICK (floor pass 3; the same order: "the wear as broad worn paths, read from afar as LA1's"): the worn
# paths, each its name, its length and width in L, how far its middle line bends (a share of its width), how
# many half waves it makes, and where in the tool's worn ground its box is cut (shares of the free room).
# LA1's worn stretches are 1.5 to 3 L wide and run for 4 to 10 L (read by ruler at its 148 px a L).
WEAR = [('wear_a', 10.0, 3.4, 0.25, 1.0, (0.0, 0.0)), ('wear_b', 7.0, 3.0, 0.30, 0.6, (1.0, 0.34)), ('wear_c', 6.0, 4.2, 0.40, 0.5, (0.0, 0.66)),
        ('wear_d', 4.0, 3.0, 0.15, 0.5, (1.0, 1.0)), ('wear_e', 2.6, 2.0, 0.10, 0.5, (0.6, 0.68))]
# PICK, by eye on the paths laid on the base at the wide window beside LA1: how the alpha breaks. `noises`:
# how strong and how large (in L) each noise is that bends the path's side; `soft`: the share of the half
# width over which the wear comes in; `rim_l`: the clear rim of the file, so that no straight edge shows;
# `lift`: how much fuller the path is than its plain shape. Pass 4 (the
# lead's order of 5:07 AM MT; MEASURED on LA1 scaled to the wide window, pixels with r-g>22 and g-b>35: a
# third of LA1's ground is worn by the pixel, but only 0.10 of it lies where more than 0.7 of the pixels
# around (a blur of 6 px) are worn: LA1's wear is thin, grass shows through it): the wear has a finer
# break here and is laid thin by src/world/floors/look.ts (WEAR_ALPHA), in place of pass 3's solid earth.
# Floor pass 5 (the lead's word of Dec 3, 2026, 1:58 PM MT, no new take). MEASURED by look_measure.py on LA1's
# meadow and on pass 4's floor at the wide window: LA1 is 0.344 earth by the pixel and 0.110 dense (bare
# cores), its dense earth (176,137,69); pass 4 was 0.269 to 0.391 earth and 0.138 to 0.256 dense, its dense
# earth (167,137,60): pass 4's thin wash lay as broad even sheets of one yellow tan, where LA1's wear is
# brown earth in small places with grass standing in it. Here, by eye on the paths at the wide window beside
# LA1 and by those readings:
#   `noises`  the broad noise is stronger and larger (0.45 L), so that a path breaks into places of 1 to 2 L;
#   `power`   the wear is full only at the cores of those places;
#   `tufts`   a fine noise (`noises`: 0.022 and 0.05 L, LA1's blades and specks) takes the wear away in small
#             places: `level` and `depth` say how much of it at the thin sides, `core` how much less at the
#             cores, `skirt` how thin the whole shape still lies under the tufts;
#   `gain`    the worn ground's colour, the same for every pixel: the take's (205,151,78) toward the brown
#             that gives LA1's dense earth (176,137,69) through src/world/floors/look.ts's WEAR_ALPHA.
WEAR_LOOK = {'noises': [(0.8, 0.45), (0.45, 0.12), (0.25, 0.03)], 'soft': 0.9, 'lift': 0.45, 'rim_l': 0.12, 'gain': [0.99, 0.95, 1.02], 'power': 1.3,
             'tufts': {'noises': [(1.0, 0.022), (0.6, 0.05)], 'level': 0.18, 'depth': 0.9, 'core': 0.18, 'skirt': 0.14}}

def sharpest():
    """The most pixels 1 L takes in any of the four windows: the sum of pipeline/art/pack.mjs (sharpest)
    and of src/core/window.ts (visibleArea), from config/showcase.json and src/data/settings.json by name."""
    windows = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
    s = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    area, lo, hi = s['view_area_L2']['value'], s['view_min_aspect']['value'], s['view_max_aspect']['value']
    out = {}
    for name, w in windows.items():
        if not isinstance(w, dict) or not w.get('width', 0) > 0: continue
        ar = w['width'] / w['height']; c = min(hi, max(lo, ar))
        width_l = math.sqrt(area * c); height_l = math.sqrt(area / c)
        if ar > hi: width_l = height_l * ar
        out[name] = w['width'] / width_l
    return max(out.values()), out

def parts_of(path, grow=41, level=128):
    """The separate cut-outs of a sheet, each the box of its solid pixels, in reading order (rows of the
    sheet, then left to right). Pixels nearer than `grow` belong to one cut-out (a scatter of pebbles)."""
    im = Image.open(path).convert('RGBA')
    solid = (np.asarray(im)[..., 3] > level).astype(np.uint8)
    n, lab = cv2.connectedComponents(cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow, grow))))
    boxes = []
    for i in range(1, n):
        ys, xs = np.nonzero((lab == i) & (solid > 0))
        boxes.append((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    row = lambda b: 0 if (b[1] + b[3]) / 2 < im.height / 2 else 1
    boxes.sort(key=lambda b: (row(b), b[0]))
    return im, boxes

def groups_of(path, count, rows, grow=25, level=128):
    """The `count` cut-outs of a sheet whose cut-outs have loose crumbs round them (tufts, chips): the
    `count` largest joined shapes, each with the crumbs nearest to it, in reading order (`rows` rows, then left
    to right). Each is given as its box and a copy of the sheet in which every other cut-out is clear."""
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)
    solid = (a[..., 3] > level).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow, grow))))
    big = sorted(range(1, n), key=lambda i: -st[i, 4])[:count]
    assert len(big) == count, (n, count)
    # every pixel's nearest large shape
    dist = np.stack([cv2.distanceTransform((lab != i).astype(np.uint8), cv2.DIST_L2, 3) for i in big])
    near = dist.argmin(0)
    out = []
    for k in range(count):
        mine = (near == k) & (a[..., 3] > 0)
        ys, xs = np.nonzero(mine & (solid > 0))
        box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        own = a.copy(); own[~mine] = 0
        out.append((box, Image.fromarray(own, 'RGBA')))
    band = lambda b: min(rows - 1, int((b[1] + b[3]) / 2 * rows / im.height))
    out.sort(key=lambda o: (band(o[0]), o[0][0]))
    return im, out

def one_slab_px(im):  # noqa: the lone slabs of a sheet
    """The side of one slab in the sheet's pixels: the slabs that stand alone are squares on a corner, so the
    side is the box's width over the root of two (the median of the lone slabs of the upper row)."""
    solid = (np.asarray(im)[..., 3] > 128).astype(np.uint8)
    solid[im.height // 2:] = 0  # the paving is the sheet's upper row
    n, _, st, _ = cv2.connectedComponentsWithStats(solid)
    areas = sorted(st[i, 4] for i in range(1, n) if st[i, 4] > 1000)
    lone = [st[i] for i in range(1, n) if st[i, 4] > 1000 and st[i, 4] < 1.5 * areas[0]]
    return float(np.median([(s[2] + s[3]) / 2 for s in lone])) / math.sqrt(2)

def cut(im, box, factor, pad=6):
    """One cut-out, with `pad` clear pixels round it, scaled down by `factor` (never up) with its colours
    weighted by their alpha, so no fringe of the clear pixels' colour comes in."""
    assert factor <= 1.0, 'a picture is never scaled up'
    x0, y0, x1, y1 = box
    c = im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))
    w, h = max(1, round(c.width * factor)), max(1, round(c.height * factor))
    return c.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')

# THE PACK TRIMS (pipeline/art/pack.mjs, buildPart; pipeline/art/lib/image.mjs, cleanAlpha and alphaBox): a frame
# that is neither "alone" nor "opaque" has its alpha cleaned (at or under PACK_CLEAN_LO it is clear) and is cut
# to the box of what is left. The figure is the packer's own default (image.mjs l.15, `lo = 12`), read there and
# held by tests/world/floors/floor.test.ts against the pack on disk, frame by frame.
PACK_CLEAN_LO = 12

# The take of more tufts (six cut-outs in reading order) and the two of it that are cut: the name each takes, its
# place among the six and the kin whose scale it is cut at (a pick of names; the lead's ruling names the two).
TUFTS_TAKE = 'floor_tufts_t2.png'
TUFTS_CUT_OUTS = 6
TUFTS_MORE = {'flowers_violet_b': (4, 'flowers'), 'stones_e': (6, 'stones')}

def kept_box(png, whole):
    """The part of a file the pack keeps, [x0, y0, x1, y1) in the file's px: the whole file where the pack does
    not trim, else the box of every pixel whose alpha is above the packer's clean floor."""
    a = np.asarray(Image.open(io.BytesIO(png)).convert('RGBA'))[..., 3]
    if whole: return [0, 0, int(a.shape[1]), int(a.shape[0])]
    ys, xs = np.nonzero(a > PACK_CLEAN_LO)
    return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]

def png_bytes(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=False); return b.getvalue()

def sha(b): return hashlib.sha256(b).hexdigest()

def game_of(meta):
    """What the game imports of the record (row O3454 of the keeper's list; the lead's fb90 of Dec 12, 2026: the
    page's first load carried the whole record). Only what src/world/floors/layout.ts reads, each thing said once:
    the part, the pack, the tile's side, the colour under it; each frame's two sides in L as [wide, high]; the lots'
    two steps and their row, each picture of a lot as [frame, x, y] in L from the lot's middle. A picture's sides
    are its frame's (asserted here), so they are not said again. tests/world/floors/frames-first-load.test.ts
    holds this file to the record and to its bound in bytes."""
    frames = meta['frames']
    for lot in meta['lots']['row']:
        for q in lot['parts']: assert (q['wL'], q['hL']) == (frames[q['frame']]['wL'], frames[q['frame']]['hL']), ("a lot's picture is not drawn at its frame's sides", lot['group'], q)
    return {'made_by': meta['made_by'], 'part': meta['part'], 'pack': meta['pack'], 'tileL': meta['tileL'], 'under': meta['under'],
            'frames': {name: [f['wL'], f['hL']] for name, f in frames.items()},
            'lots': {'step': meta['lots']['step'],
                     'row': [{'group': l['group'], 'pieces': l['pieces'], 'slabs': l['slabs'], 'paintL2': l['paintL2'], 'wL': l['wL'], 'hL': l['hL'],
                              'parts': [[q['frame'], q['xL'], q['yL']] for q in l['parts']]} for l in meta['lots']['row']]}}

def game_bytes(meta):
    """The game's file as it is written: no space (the page's build carries its bytes), the frames on one line and
    a lot a line, so that a change of one lot reads as one line."""
    game = game_of(meta)
    tight = lambda v: json.dumps(v, separators=(',', ':'))  # noqa: E731
    head = ','.join(f'{tight(k)}:{tight(game[k])}' for k in ('made_by', 'part', 'pack', 'tileL', 'under'))
    rows = ',\n'.join(tight(l) for l in game['lots']['row'])
    text = '{' + head + ',\n"frames":' + tight(game['frames']) + ',\n"lots":{"step":' + tight(game['lots']['step']) + ',"row":[\n' + rows + '\n]}}\n'
    assert json.loads(text) == game, "the game's file does not read back as it was made"
    return text.encode()

def build():
    px_per_l, windows = sharpest()
    files = {}
    originals = {}
    def orig(name):
        p = os.path.join(HERE, 'original', name)
        originals['original/' + name] = sha(open(p, 'rb').read())
        return p
    # The base: the tool's file joined to itself so that it repeats by itself (ground.py, quilt), not scaled.
    # It is laid at the sharpest window's pixels a L, so no window ever shows it larger than it was painted
    # (never stretched, LR330 point 1).
    tile, join_cols, join_rows = quilt(np.asarray(Image.open(orig('floor_base_t9.png')).convert('RGB')), BASE_OVERLAP_PX)
    # THE STEP OF SHARPENING (sharpen.py; the lead's word of Dec 9, 2026, 4:37 PM MT: the mild step, a working look
    # under the guard): laid on the tile after the cast of its colours, the blur wrapped, so the tile still repeats by
    # itself (asserted). What was read of each picture before and after it goes into frames.json ("sharp").
    step = sharpen.STEPS[sharpen.IN_USE]
    # laid row by row first (cast gives it turned in memory): the sum of a px's lightness then runs as it ran for the tile of the sheets, which was read
    # from its file; without it 7 px of the tile come out one level off (MEASURED Dec 9, 2026), and the tile would not be the one that was looked at
    soft = np.ascontiguousarray(cast(tile, BASE_CAST_SHARES, BASE_CAST_LA1))
    firm = sharpen.sharpened(soft, step['blur_px'], step['times'])
    assert firm.shape == soft.shape and sharpen.repeats(soft, step['blur_px'], step['times']), 'the sharpened tile does not repeat as the tile did'
    sharp_read = {'base': {'fine_step': {'before': round(sharpen.fine_step(soft), 3), 'after': round(sharpen.fine_step(firm), 3)},
                           'mean_rgb': {'before': [round(float(v), 2) for v in soft.reshape(-1, 3).mean(0)], 'after': [round(float(v), 2) for v in firm.reshape(-1, 3).mean(0)]},
                           'px_that_differ': int((firm != soft).any(-1).sum()), 'repeats_by_itself': True,
                           # the dark side of the step is bounded (sharpen.py, O2763): read back from the two pictures, and 0 or no tile is written
                           'px_darker_than_the_plain_round_them': sharpen.darker_than_plain(soft, firm)}}
    assert sharp_read['base']['px_darker_than_the_plain_round_them'] == 0, 'the sharpened tile holds px darker than the plain tile round them'
    base = Image.fromarray(firm, 'RGB')
    files['base.png'] = png_bytes(base)
    tile_l = base.width / px_per_l
    # the tile's mean colour as it was BEFORE the step (the step holds it to a hair, and not to the last place): what is told from it, the ground
    # under the tile and the grass in the paving's joints, stays as it was to the byte
    mean = soft.reshape(-1, 3).mean(0)
    under = '#%02x%02x%02x' % tuple(int(round(v)) for v in mean)
    # "repeat": the base joins itself (ground.py), so its sheet is read as ONE repeating picture: a pixel at a
    # tile's edge is mixed with the far edge's, as every pixel inside the tile is with its neighbour (FLOOR 11,
    # the mend of the join's step; the packer carries the word to the sheet, the loader to how it is read).
    frames = [{'name': 'base', 'file': 'base.png', 'alone': True, 'opaque': True, 'repeat': True, 'lossy': 98}]
    sizes = {'base': [base.width, base.height]}
    # Each made file's original: its path and sha256, so that each file of the game is traced to the tool's file.
    came = {'base': 'original/floor_base_t9.png'}
    # The flowers: the two clumps of the first sheet. Its paving and the second sheet's are no longer cut (few,
    # small and clean beside LA1's: the lead's eye of Dec 3, 2026, 2:08 AM MT), nor is its scatter of pale pebbles.
    im, boxes = parts_of(orig('floor_decals_t1.png'))
    assert len(boxes) == 6, boxes
    flowers_px_per_l = max(boxes[3][2] - boxes[3][0], boxes[4][2] - boxes[4][0]) / FLOWERS_L
    for name, box in zip(['flowers_yellow', 'flowers_violet'], boxes[3:5]):
        came[name] = 'original/floor_decals_t1.png'
        out = cut(im, box, px_per_l / flowers_px_per_l)
        files[name + '.png'] = png_bytes(out); sizes[name] = [out.width, out.height]
    # The loose stones: the four scatters of the second sheet, at that sheet's own slab size.
    im, boxes = parts_of(orig('floor_decals_t2.png'), grow=81)
    assert len(boxes) == 8, boxes
    slab2_px_per_l = one_slab_px(im) / SLAB_L
    for name, box in zip(['stones_a', 'stones_b', 'stones_c', 'stones_d'], boxes[4:]):
        out = cut(im, box, px_per_l / slab2_px_per_l); came[name] = 'original/floor_decals_t2.png'
        files[name + '.png'] = png_bytes(out); sizes[name] = [out.width, out.height]
    # TWO PICTURES OF TUFTS MORE (the lead's ruling of Dec 7, 2026, 5:44 AM MT on the sheet of more pictures of
    # tufts: "the two violet tufts (4) and the six cobbles (6) are cut in, the yellow crescent stays out"): the
    # fourth and the sixth cut-out of the take of tufts (TUFTS_MORE), each cut as its kin above and AT ITS KIN'S
    # SCALE: the violet at the px a L of the flowers of take 1, the cobbles at that of the stones of take 2 (the
    # take was painted with those two as its references). The take's other four are not cut.
    im, boxes = parts_of(orig(TUFTS_TAKE), grow=81)
    assert len(boxes) == TUFTS_CUT_OUTS, boxes
    for name, (n, kin) in TUFTS_MORE.items():
        out = cut(im, boxes[n - 1], px_per_l / {'flowers': flowers_px_per_l, 'stones': slab2_px_per_l}[kin]); came[name] = 'original/' + TUFTS_TAKE
        files[name + '.png'] = png_bytes(out); sizes[name] = [out.width, out.height]
    # The paving: the six groups of the sixth sheet (flat tan slabs in loose grids, seven to sixteen to a
    # group and one of five lying apart), at the size that makes its middle slab LA1's 0.27 L, its stone and
    # its grass moved toward LA1's and the base's and each slab given a side face (ground.py, stone); the cut
    # leaves room under the group for its lowest slabs' faces.
    im, groups = groups_of(orig('floor_decals_t6.png'), 6, 3)
    quiets = {}
    parted = []
    window_px = {n: w for n, w in json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows'].items() if n in windows}
    slab6_px_per_l = SLAB_PX_SHEET_6 / SLAB_L
    SLAB_FACE_PX = int(math.ceil(SLAB_LOOK.get('face_l', 0.0) * slab6_px_per_l))
    grass_mean = mean
    for name, (box, own) in zip(['paving_a', 'paving_b', 'paving_c', 'paving_d', 'paving_e', 'paving_f'], groups):
        own = Image.fromarray(stone(np.asarray(own), SLAB_LOOK, grass_mean, slab6_px_per_l), 'RGBA')
        out = cut(own, box, px_per_l / slab6_px_per_l, pad=6 + SLAB_FACE_PX); came[name] = 'original/floor_decals_t6.png'
        files[name + '.png'] = png_bytes(out); sizes[name] = [out.width, out.height]
        # its quiet twin, for the Bridge's deck (QUIET, over the head of this file)
        twin, read = quiet(out, QUIET, QUIET_BODY, QUIET_FINE_PX)
        quiets[name + QUIET_SUFFIX] = {'of': name, **read}; came[name + QUIET_SUFFIX] = came[name]
        files[name + QUIET_SUFFIX + '.png'] = png_bytes(Image.fromarray(twin, 'RGBA')); sizes[name + QUIET_SUFFIX] = [out.width, out.height]
        # its pieces, for the lots the field lays in the groups' place (pieces.py)
        # (the group as the lay draws it: the box the pack keeps, at its own px; so a piece is drawn at its own px too)
        gb = kept_box(files[name + '.png'], False)
        parted.append(lots_of_pieces.cut(name, np.asarray(out), (gb[2] - gb[0]) / px_per_l, (gb[3] - gb[1]) / px_per_l, px_per_l))
        # ... and its joints, the dark between two pieces, which a lot lays where it holds both (pieces.py, A SHORT FACE)
        for row in parted[-1]['pieces'] + parted[-1]['joints']:
            piece = Image.fromarray(row.pop('px'), 'RGBA'); came[row['frame']] = came[name]
            files[row['frame'] + '.png'] = png_bytes(piece); sizes[row['frame']] = [piece.width, piece.height]
    # The lots and their order (pieces.py): the windows' sizes in L with the whole field in view, from the same data as the sharpest window's.
    lot_row, lot_step, lot_weight = lots_of_pieces.order(lots_of_pieces.lots(parted), [[w['width'] / windows[n], w['height'] / windows[n]] for n, w in window_px.items()])
    # Which lots are of one outline to the eye, at the four windows' px a L with the whole field in view (pieces.py, outlines).
    lot_like, lot_outline = lots_of_pieces.outlines(lot_row, parted, sorted({windows[n] for n in window_px}))
    # The wear: five broad worn paths, each a box of the seventh take of the worn earth (one even field of
    # worn ground) at its own pixels, with an alpha written by ground.py and its colour by one gain a channel.
    tex = np.asarray(Image.open(orig('floor_earth_t7.png')).convert('RGB'))
    for k, (name, long_l, wide_l, bend, waves, at) in enumerate(WEAR):
        # the step of sharpening on the piece's COLOUR ALONE (sharpen.py): its see-through part is the same to the byte (asserted there and here)
        soft = wear(tex, k, long_l, wide_l, bend, waves, at, px_per_l, WEAR_LOOK)
        firm = sharpen.wear_sharpened(soft, step['blur_px'], step['times'])
        assert firm.shape == soft.shape and (firm[..., 3] == soft[..., 3]).all(), (name, 'the see-through part of the wear was touched')
        sharp_read[name] = {'fine_step': {'before': round(sharpen.fine_step(soft), 3), 'after': round(sharpen.fine_step(firm), 3)}, 'see_through_part_equal_to_the_byte': True,
                            'px_seen': int((soft[..., 3] > 0).sum()), 'px_seen_whose_colour_differs': int(((firm[..., :3] != soft[..., :3]).any(-1) & (soft[..., 3] > 0)).sum()),
                            'px_darker_than_the_plain_round_them': sharpen.darker_than_plain(soft[..., :3], firm[..., :3], 'nearest', soft[..., 3] > 0)}
        assert sharp_read[name]['px_darker_than_the_plain_round_them'] == 0, (name, 'the sharpened piece holds px darker than the plain piece round them')
        out = Image.fromarray(firm, 'RGBA'); came[name] = 'original/floor_earth_t7.png'
        files[name + '.png'] = png_bytes(out); sizes[name] = [out.width, out.height]
    for name in sorted(n for n in sizes if n != 'base'):
        frames.append({'name': name, 'file': name + '.png'})
    trace = lambda n: {'original': 'assets-src/floor-la1/' + came[n], 'original_sha256': originals[came[n]]}
    # `from`: the pack's word for the tool's untouched file a frame was made from (it hashes the file itself).
    for f in frames: f['from'] = came[f['name']]
    # The three solid props (solids.py): their frames carry their own ground pivot and `from`.
    solid_blooms = []
    solid_files, solid_frames, solid_rows, solid_originals = build_solids(px_per_l, png_bytes, solid_blooms)
    files.update(solid_files); frames.extend(solid_frames); originals.update(solid_originals)
    for f, row in zip(solid_frames, solid_rows): sizes[f['name']] = row['px']; came[f['name']] = f['from']
    # THE TOP OF WHAT STANDS, BY COLUMN (stand.py): every solid's picture stands; nothing is said of the ground's.
    for f in solid_frames: f.update(stands(np.asarray(Image.open(io.BytesIO(files[f['file']])).convert('RGBA'))[..., 3], clean=True))
    whole = {f['name'] for f in frames if f.get('alone') or f.get('opaque')}
    boxes_kept = {n: kept_box(files[n + '.png'], n in whole) for n in sorted(sizes)}
    for n in sorted(sizes): assert [boxes_kept[n][2] <= sizes[n][0], boxes_kept[n][3] <= sizes[n][1]] == [True, True], n
    part = {
        'part': 'floor-la1', 'pack': 'la1',
        'size': {'px': base.width, 'L': round(tile_l, 6),
                 'pick': 'the base tile is laid at the sharpest window\'s pixels a L (the windows of config/showcase.json through view_area_L2, view_min_aspect and view_max_aspect of src/data/settings.json; the sum of pipeline/art/pack.mjs, sharpest), so it is never drawn larger than painted (LR330 point 1); made by assets-src/floor-la1/make.py'},
        'anchor': 'centre',
        'stand': STAND,
        'frames': frames,
    }
    meta = {
        'made_by': 'assets-src/floor-la1/make.py; do not edit by hand',
        'part': 'floor-la1', 'pack': part['pack'], 'pxPerL': round(px_per_l, 6), 'tileL': round(tile_l, 6), 'under': under,
        # px: the file's sides. box: the part of the file THE PACK KEEPS (kept_box, over build). wL and hL: the box's
        # sides, so the lay draws each frame at the size it was painted (never the file's sides: the pack trims).
        'frames': {n: {'px': sizes[n], 'box': boxes_kept[n], 'wL': round((boxes_kept[n][2] - boxes_kept[n][0]) / px_per_l, 6), 'hL': round((boxes_kept[n][3] - boxes_kept[n][1]) / px_per_l, 6), **trace(n)} for n in sorted(sizes)},
        'files': {n: sha(files[n]) for n in sorted(files)},
        'originals': originals,
        # the deck's quiet twins: the share of the large, the blur that parts the fine from it, the alpha of a piece's body, and what was read of each
        'quiet': {'share': QUIET, 'fine_px': QUIET_FINE_PX, 'suffix': QUIET_SUFFIX, 'body_alpha': QUIET_BODY, 'pieces': quiets},
        # the paving's lots (pieces.py): the picks, each group's pieces (their slabs, which touch), the lots in their row and the row's two steps a cell
        'lots': {'pick': lots_of_pieces.PICK, 'cellL': lots_of_pieces.PICK['cell_l'], 'step': lot_step, 'again_weight': round(lot_weight, 6), 'outline': lot_outline,
                 'groups': {g['group']: {'slabs': g['slabs'], 'touch': g['touch'], 'pieces': [{'frame': p['frame'], 'slabs': p['slabs'], 'paint_px': p['paint_px']} for p in g['pieces']],
                                           # its joints: the picture of each and the two pieces it lies between (their numbers from 0)
                                           'joints': [{'frame': j['frame'], 'of': j['of']} for j in g['joints']]} for g in parted},
                 'row': [{'group': l['group'], 'pieces': l['pieces'], 'slabs': l['slabs'], 'paintL2': round(l['paint_l2'], 6), 'wL': round(l['wL'], 6), 'hL': round(l['hL'], 6),
                          'like': lot_like[i], 'parts': [{'frame': q['frame'], 'wL': round(q['wL'], 6), 'hL': round(q['hL'], 6), 'xL': round(q['xL'], 6), 'yL': round(q['yL'], 6)} for q in l['parts']]} for i, l in enumerate(lot_row)]},
        'source_px_per_L': {'flowers': round(flowers_px_per_l, 3), 'stones of sheet 2': round(slab2_px_per_l, 3), 'paving of sheet 6': round(slab6_px_per_l, 3), 'wear (the worn ground at its own pixels)': round(px_per_l, 3)},
        # The base's two joins, for the test that reads the step across them (tests/world/floors/floor_pixels.py).
        'base_join': {'overlap_px': BASE_OVERLAP_PX, 'cols': join_cols, 'rows': join_rows},
        # The step of sharpening (sharpen.py): which step, what it lies on (the tile; the colour of the five pieces of wear) and what was read of each
        # before and after it. A WORKING LOOK UNDER THE GUARD (the lead, Dec 9, 2026, 4:37 PM MT), not approved. tests/world/floors/sharp.test.ts reads the files.
        'sharp': {'by': 'assets-src/floor-la1/sharpen.py', 'step': sharpen.IN_USE, 'blur_px': step['blur_px'], 'times': step['times'], 'on': sorted(sharp_read), 'read': sharp_read,
                  # O2763, Dec 10, 2026: no px darker than the darkest px of the plain picture `reach_px` round it (sharpen.py, dark_bound); tests/world/floors/sharp-dark-side.test.ts
                  'dark_side': 'bounded', 'dark_reach_px': sharpen.REACH_PX},
    }
    out = {os.path.join(HERE, n): b for n, b in files.items()}
    out[os.path.join(HERE, 'part.json')] = (json.dumps(part, indent=2) + '\n').encode()
    out[FRAMES_JSON] = (json.dumps(meta, indent=2) + '\n').encode()
    out[GAME_JSON] = game_bytes(meta)
    out[SOLIDS_JSON] = (json.dumps({'made_by': 'assets-src/floor-la1/make.py (solids.py); do not edit by hand', 'pack': part['pack'], 'pxPerL': round(px_per_l, 6), 'solids': [r for r in solid_rows if r['class'] not in WAITING], 'waiting': [r for r in solid_rows if r['class'] in WAITING],
                                   # THE PILLARS' REPEAT (solids.py, offer_pillars.py): each bloom of each picture of the pillar, kept or toned; how a bloom's colour is read
                                   'blooms': solid_blooms, 'blooms_read': repeat.READ}, indent=2) + '\n').encode()
    return out, meta

def main():
    out, meta = build()
    if '--check' in sys.argv:
        bad = [os.path.relpath(p, ROOT) for p, b in out.items() if not os.path.exists(p) or open(p, 'rb').read() != b]
        for p in bad: print('make.py --check: not as made today:', p)
        sys.exit(1 if bad else 0)
    for p, b in out.items():
        os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, 'wb').write(b)
    print(json.dumps(meta, indent=1))

if __name__ == '__main__':
    main()
