#!/usr/bin/env python3
"""THE STORM LAYERS OF A MUTATION'S SECOND STAGE, MANE AND TAIL: two WORKING layers on a clear ground, cut from the
approved Round picture of the very moment and laid by this script, by no take, on ONE WORKING SHEET, NOT APPROVED (the
mapper's row O1744; the lead's naming knp6 of Dec 12, 2026, 6:45 PM MT: "where an approved Round picture holds the
thing it is cut and laid and nothing is painted anew; else a WORKING picture ... on a sheet in the four windows, shown
as not approved").

Run: python3 assets-src/rider/storm-layers/layers.py <the approved picture's file>
     (the two layers, the record layers.json and the sheet; the sheet's words: layers-sheet.json)

THE APPROVED PICTURE is the row of references/approved/APPROVED.tsv whose key is FROM below, "Stacked mutations, Fire 2
with Storm 2": the moment both layouts of the Stable's mutation preview compose (the Fire line's second picture with
the Storm line's second stage over it). It is no file of every seat's tree, so it is given by its path, and the
script proves its bytes and its sum against the list's row before it reads a pixel, and stops where they differ.

WHAT IT DOES: it reads, and changes nothing of the game.
  1. In the approved picture it finds the storm's mane and tail by their colour (the pale straw of the hair and the
     violet and white of the lightning), each the largest joined piece inside its own zone, with the dark line and
     the soft glow that ring it. Nothing else of the picture is taken.
  2. It reduces the picture, so cut, by ONE scale (no stretch, no turn), and lays each part at one place over the
     picture the layouts name for the moment (public/assets/mutations/, by its own pack's row).
  3. Where the knight's arm and lance, the mount's ears and the mount's rump stand in front, the layer is cleared,
     so that it lies behind them when it is drawn over the picture.
  4. Each layer is cut to its own box and written as a PNG with a clear ground; the record holds where it lies as
     a share of the picture, so that a layout can lay it by the picture's own box in any window.
  5. It counts how much of the mount's own brown mane and tail each layer covers, and stops under LEAST_COVER.
tests/world/rider/storm-layers.test.ts holds the record against the files, the layouts and the game's own rule of a
picture laid whole (src/ui/art-fill.ts `wholeOf`, said again here in `whole_of`).

WHAT IT DOES NOT DO: it lays nothing in the game and writes nothing under public/. Today both layouts hold a purple
stand-in for each layer, in boxes smaller than the layers need; the layouts and the Stable's binder are not the
painter's. The other stage layers ("eighteen layers with a clear background", the layouts' own note) are not made.

No number of the game is typed here: boxes are the layouts', the windows the rules', the sizes the files' own. The
numbers below are PICKS of this script, each of a picture's own pixels or colours, marked where they stand.
"""
import glob, importlib.util, json, os, sys
from fractions import Fraction
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.dont_write_bytecode = True   # a run leaves no bytecode beside the script of another folder loaded below

def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


MAKE = load('plinth_make', os.path.join(HERE, '..', 'plinth', 'make.py'))   # the folder's own fonts, wrap, sha
sha = MAKE.sha
LIST, FROM = 'references/approved/APPROVED.tsv', 'MU8-1'
LAYOUTS, MOMENT, MUTATIONS = 'src/ui/layouts/stable', 'mutation_preview', 'public/assets/mutations'
ART, OWED = 'mount art ', 'PLACEHOLDER storm layer, stage 2, '              # the heads of the layouts' own names
PARTS = ('mane', 'tail')
RECORD, WORDS = 'layers.json', 'layers-sheet.json'
FILES = {part: f'storm-2-{part}.png' for part in PARTS}

# ---- PICKS OF THE CUT, in the approved picture's own pixels and colours ---------------------------------------------
# PICK: the hair of the storm's mane and tail, pale straw: hue in degrees, value and saturation as shares
STRAW = dict(hue=(25, 62), value=0.55, sat=(0.12, 0.5))
# PICK: the lightning: violet to blue of some saturation, or near white
BOLT = dict(hue=(215, 290), sat=0.15, white=dict(value=0.9, sat=0.15))
# PICK: the zone the mane is looked for in (a polygon round it, clear of the lance above and the cloak to the left)
MANE_ZONE = [(800, 372), (842, 352), (885, 340), (950, 322), (1000, 312), (1062, 326), (1090, 338), (1112, 372), (1112, 404),
             (1082, 414), (1050, 428), (1000, 428), (960, 436), (905, 474), (850, 472), (818, 444), (798, 420)]
# PICK: the zone the tail is looked for in (a box: left of the rump, between the cloak's hem and the hind hooves)
TAIL_ZONE = (0, 400, 470, 700)
# PICK: how far a seed is grown before its largest joined piece is taken (px), by part; and the ring round the piece
# in which the dark line, the violet glow and the soft edge are taken with it (px)
JOIN = dict(mane=3, tail=2)
RING = 6
DARK, GLOW_HUE, SOFT = 0.32, (215, 300), (0.03, 0.98)   # PICK: the ring's dark line (value), its glow (hue), its soft edge (alpha)
NOT_OURS = dict(hue=(340, 24), sat=0.5, value=0.1)      # PICK: a red pixel is the cloak's or an ember's, never the storm's, and is left

# ---- PICKS OF THE LAY, in the pixels of the picture the layers lie over ---------------------------------------------
# PICK: the one scale both layers are reduced by. A fifth-part, so that the approved picture's two sides are reduced
# to whole pixels and the reduction is the same on both sides to the last digit (no stretch).
SCALE = Fraction(2, 5)
# PICK: where the reduced approved picture's corner stands on the picture under it, by part (px). Tried by eye at the
# size of the game, between the place where the layer covers most of the brown hair and the place where its root
# meets the body.
AT = dict(mane=(147, 105), tail=(124, 117))
# PICK: the mount's own hair, dark brown: hue, value, saturation; and the zone each is looked for in (a polygon round
# it, clear of the knight's hand, the cloak and the rump's dark line)
FUR = dict(hue=(8, 45), value=(0.08, 0.47), sat=0.2)
FUR_ZONE = dict(mane=[(459, 250), (470, 240), (486, 234), (524, 233), (545, 238), (566, 236), (588, 252), (588, 268), (566, 276), (532, 279), (504, 277), (480, 290), (464, 280)],
                tail=[(159, 272), (303, 272), (303, 316), (292, 330), (283, 340), (283, 410), (159, 410)])
# PICK: what stands in front of the mane: the knight's reds, his steel and his gold (grown by a pixel), and the ears
RED = dict(hue=(340, 14), sat=0.55, value=0.3)
STEEL = dict(sat=0.2, value=0.5)
GOLD = dict(hue=(30, 58), sat=0.6, value=0.7)
EARS = [[(541, 247), (540, 256), (541, 266), (543, 274), (554, 274), (555, 264), (549, 254)], [(573, 237), (568, 247), (569, 259), (581, 259), (580, 248)]]
# PICK: what stands in front of the tail: the rump, right of this column, where it is not the tail's own hair
RUMP_FROM = 267
LEAST_COVER = 0.9    # PICK: the least share of the mount's own mane and tail a layer covers; the script stops under it
PAINT = 128          # the alpha from which a pixel counts as paint: half of the whole

# ---- THE SHEET'S OWN (PICKS, none a number of the game) ---------------------------------------------------------------
M, SMALL, BIG = 24, 1 / 4, 3
PAPER, INK, LINE, FLAT, STAND = (24, 24, 26), (236, 232, 220), (236, 232, 220), (38, 36, 40), (200, 120, 255)
CHECK, CHECKS = ((70, 70, 76), (104, 104, 110)), 8   # the two greys and the step of the chequered ground under a layer shown alone
QUALITIES = (MAKE.QUALITY, 88, 84, 80)
DIGITS = 4
EDGE = 2


def stop(why):
    raise SystemExit('storm layers: ' + why)


def data(rel):
    return json.load(open(os.path.join(ROOT, rel)))


def rnd(v):
    return [round(float(x), DIGITS) for x in v] if isinstance(v, (list, tuple)) else round(float(v), DIGITS)


def whole_of(box, file):
    """src/ui/art-fill.ts `wholeOf` over src/ui/art-size.ts `artSize`: whole in the box, never larger than the file, in the middle."""
    s = min(1, box[2] / file[0], box[3] / file[1])
    w, h = file[0] * s, file[1] * s
    return [box[0] + (box[2] - w) / 2, box[1] + (box[3] - h) / 2, w, h]


def placed(els, ox=0, oy=0, clip=None):
    """Every element with its box in the window's own points (a child's box is laid from its parent's corner) and the box that clips it."""
    for el in els:
        b = el.get('box') or [0, 0, 0, 0]
        at = [ox + b[0], oy + b[1], b[2], b[3]]
        yield el, at, clip
        yield from placed(el.get('children') or [], at[0], at[1], at if el.get('clip') else clip)


# ---- colour and shape ---------------------------------------------------------------------------------------------------
def hsv(a):
    r, g, b, al = [a[..., i] / 255.0 for i in range(4)]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    d = mx - mn + 1e-9
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return h, s, mx, al


def between(h, pair):
    return (h > pair[0]) & (h < pair[1]) if pair[0] < pair[1] else (h > pair[0]) | (h < pair[1])


def grow(m, n):
    im = Image.fromarray((m * 255).astype(np.uint8))
    for _ in range(n):
        im = im.filter(ImageFilter.MaxFilter(3))
    return np.asarray(im) > 0


def shrink(m, n):
    im = Image.fromarray((m * 255).astype(np.uint8))
    for _ in range(n):
        im = im.filter(ImageFilter.MinFilter(3))
    return np.asarray(im) > 0


def poly(size, pts):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    return np.asarray(m) > 0


def box_mask(shape, b):
    m = np.zeros(shape, bool)
    m[b[1]:b[3], b[0]:b[2]] = True
    return m


def biggest(m):
    """The largest piece of a mask joined by its four sides."""
    H, W = m.shape
    lab = np.zeros((H, W), np.int32)
    n, best = 0, (0, 0)
    for y, x in zip(*np.nonzero(m)):
        if lab[y, x]:
            continue
        n += 1
        todo, count = [(y, x)], 0
        lab[y, x] = n
        while todo:
            cy, cx = todo.pop()
            count += 1
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < H and 0 <= nx < W and m[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = n
                    todo.append((ny, nx))
        if count > best[0]:
            best = (count, n)
    return lab == best[1]


# ---- the two pictures ----------------------------------------------------------------------------------------------------
def approved_row():
    rows = [line.split('\t') for line in open(os.path.join(ROOT, LIST), encoding='utf8').read().split('\n')]
    head = rows[0]
    row = next((r for r in rows[1:] if r[head.index('key')] == FROM), None)
    if row is None:
        stop(f'{LIST} holds no row {FROM}')
    cell = lambda name: row[head.index(name)]
    return dict(key=FROM, what=cell('what'), file=cell('source_path'), sha256=cell('sha256'), bytes=int(cell('bytes')), px=[int(cell('width')), int(cell('height'))])


def under_row():
    """The picture the layouts of the moment name, one for all of them, and its row of the mutations' own pack."""
    ids = set()
    for path in sorted(glob.glob(os.path.join(ROOT, LAYOUTS, MOMENT + '*.json'))):
        for el, _, _ in placed(json.load(open(path))['elements']):
            if el['name'].startswith(ART) and el.get('picture') is not None:
                ids.add(el['name'][len(ART):])
    if len(ids) != 1:
        stop(f'the layouts of the moment name {sorted(ids)}, not one picture')
    pid = ids.pop()
    row = next((s for s in data(f'{MUTATIONS}/pack.json')['sheets'] if s['file'] == pid + '.webp'), None)
    if row is None:
        stop(f'the mutations\' pack holds no {pid}.webp')
    return dict(id=pid, file=f'{MUTATIONS}/{row["file"]}', sha256=row['sha256'], px=[row['width'], row['height']])


def cut(S):
    """The storm's mane and tail in the approved picture: a mask each, in its own pixels."""
    h, s, v, al = hsv(S)
    straw = (al > 0.5) & between(h, STRAW['hue']) & (v > STRAW['value']) & between(s, STRAW['sat'])
    bolt = (al > 0.2) & ((between(h, BOLT['hue']) & (s > BOLT['sat'])) | ((v > BOLT['white']['value']) & (s < BOLT['white']['sat'])))
    seed = straw | bolt
    size = (S.shape[1], S.shape[0])
    zones = dict(mane=poly(size, MANE_ZONE), tail=box_mask(seed.shape, TAIL_ZONE))
    other = between(h, NOT_OURS['hue']) & (s > NOT_OURS['sat']) & (v > NOT_OURS['value'])
    out = {}
    for part in PARTS:
        core = biggest(grow(seed & zones[part], JOIN[part])) & grow(zones[part], JOIN[part])
        ring = grow(core, RING) & ~core
        out[part] = (core | (ring & (((al > 0.5) & (v < DARK)) | (between(h, GLOW_HUE) & (al > SOFT[0])) | ((al < SOFT[1]) & (al > SOFT[0]))))) & ~other
    return out


def reduce(S, mask, size):
    """The approved picture, cleared outside the mask, reduced to `size` (premultiplied, so that no dark edge is pulled in)."""
    pm = S.copy()
    pm[..., 3] *= mask
    pm[..., :3] *= pm[..., 3:4] / 255.0
    chans = [np.asarray(Image.fromarray(pm[..., i].astype(np.float32), mode='F').resize(size, Image.LANCZOS)) for i in range(4)]
    out = np.stack(chans, -1)
    a = np.clip(out[..., 3:4], 0, 255)
    rgb = np.where(a > 0.5, out[..., :3] * 255.0 / np.maximum(a, 0.5), 0)
    return np.concatenate([np.clip(rgb, 0, 255), a], -1)


def fronts(F):
    """In the picture under the layers: the mount's own mane and tail, and what stands in front of each layer."""
    h, s, v, al = hsv(F)
    size = (F.shape[1], F.shape[0])
    xx = np.indices(al.shape)[1]
    fur = (al > 0.5) & between(v, FUR['value']) & between(h, FUR['hue']) & (s > FUR['sat'])
    own = {part: biggest(shrink(grow(fur & poly(size, FUR_ZONE[part]), 1), 1)) for part in PARTS}
    red = between(h, RED['hue']) & (s > RED['sat']) & (v > RED['value']) & (al > 0.5)
    steel = (s < STEEL['sat']) & (v > STEEL['value']) & (al > 0.5)
    gold = between(h, GOLD['hue']) & (s > GOLD['sat']) & (v > GOLD['value']) & (al > 0.5)
    ears = np.zeros_like(fur)
    for ear in EARS:
        ears |= poly(size, ear)
    front = dict(mane=grow(red | steel | gold, 1) | ears, tail=(al > 0.5) & ~grow(own['tail'], 2) & (xx > RUMP_FROM))
    return own, front


def build(approved_path):
    """The two layers on the canvas of the picture under them, and all that the record says of them."""
    row, under = approved_row(), under_row()
    if not os.path.exists(approved_path):
        stop(f'no file at {approved_path}')
    if os.path.getsize(approved_path) != row['bytes'] or sha(approved_path) != row['sha256']:
        stop(f'{approved_path} is not the picture of the row {FROM}: its bytes or its sum differ from the list\'s')
    if sha(os.path.join(ROOT, under['file'])) != under['sha256']:
        stop(f'{under["file"]} is not the file its pack names')
    S_im, F_im = Image.open(approved_path).convert('RGBA'), Image.open(os.path.join(ROOT, under['file'])).convert('RGBA')
    if list(S_im.size) != row['px'] or list(F_im.size) != under['px']:
        stop('a picture is not as large as its row says')
    S, F = np.asarray(S_im).astype(float), np.asarray(F_im).astype(float)
    small = (S_im.width * SCALE, S_im.height * SCALE)
    if any(v.denominator != 1 for v in small):
        stop(f'the scale {SCALE} does not reduce {S_im.size} to whole pixels')
    small = (int(small[0]), int(small[1]))
    masks = cut(S)
    own, front = fronts(F)
    H, W = F.shape[:2]
    layers, canvases = {}, {}
    for part in PARTS:
        less = reduce(S, masks[part], small)
        canvas = np.zeros((H, W, 4))
        x, y = AT[part]
        x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + small[0]), min(H, y + small[1])
        canvas[y0:y1, x0:x1] = less[y0 - y:y1 - y, x0 - x:x1 - x]
        canvas[..., 3] *= ~front[part]
        canvas = np.round(canvas).astype(np.uint8)
        canvas[canvas[..., 3] == 0] = 0
        ys, xs = np.nonzero(canvas[..., 3])
        b = [int(xs.min()) - 1, int(ys.min()) - 1, int(xs.max()) + 2, int(ys.max()) + 2]   # one clear pixel round the paint
        if b[0] < 0 or b[1] < 0 or b[2] > W or b[3] > H:
            stop(f'the {part} reaches the edge of the picture under it')
        im = Image.fromarray(canvas[b[1]:b[3], b[0]:b[2]], 'RGBA')
        paint = canvas[..., 3] >= PAINT
        fur_under = own[part] & ~front[part]
        bare = fur_under & ~paint
        covered = 1 - int(bare.sum()) / int(fur_under.sum())
        if covered < LEAST_COVER:
            stop(f'the {part} covers {covered:.3f} of the mount\'s own, under {LEAST_COVER}')
        im.save(os.path.join(HERE, FILES[part]), optimize=True)   # written only once the layer has passed the stop above
        size = [b[2] - b[0], b[3] - b[1]]
        layers[part] = dict(file=FILES[part], sha256=sha(os.path.join(HERE, FILES[part])), px=size, atPx=[b[0], b[1]],
                            shareOfTheArt=rnd([b[0] / W, b[1] / H, size[0] / W, size[1] / H]),
                            fit=dict(scale=float(SCALE), cornerAtPx=list(AT[part])),
                            paintPx=int(paint.sum()), furUnderPx=int(fur_under.sum()), furLeftBarePx=int(bare.sum()), coveredShare=rnd(covered))
        canvases[part] = Image.fromarray(canvas, 'RGBA')
    return row, under, S_im, F_im, layers, canvases, masks


def laid_layouts(under):
    shapes = data('src/data/ui/rules.json')['shapes']
    out = {}
    for fam in sorted(shapes):
        for path in sorted(glob.glob(os.path.join(ROOT, LAYOUTS, f'{MOMENT}*_{fam}.json'))):
            rel = os.path.relpath(path, ROOT).replace(os.sep, '/')
            els = list(placed(json.load(open(path))['elements']))
            art = next((at for el, at, _ in els if el['name'] == ART + under['id']), None)
            owned = {part: next((at for el, at, _ in els if el['name'] == OWED + part), None) for part in PARTS}
            if art is None or any(v is None for v in owned.values()):
                stop(f'{rel} lacks the picture or a stand-in')
            form = os.path.basename(path)[:-len(f'_{fam}.json')]
            out[f'{form}/{fam}'] = dict(layout=rel, artPt=rnd(art), ownedPt={part: rnd(owned[part]) for part in PARTS},
                                        ownedShareOfTheArt={part: rnd([(owned[part][0] - art[0]) / art[2], (owned[part][1] - art[1]) / art[3], owned[part][2] / art[2], owned[part][3] / art[3]]) for part in PARTS})
    return out


def windows_of(under, layers):
    shapes = data('src/data/ui/rules.json')['shapes']
    out = {}
    for fam in sorted(shapes):
        rel = f'{LAYOUTS}/{MOMENT}_{fam}.json'
        by = shapes[fam]['px_per_pt']
        art, clip = next((at, clip) for el, at, clip in placed(data(rel)['elements']) if el['name'] == ART + under['id'])
        room = [v * by for v in art]
        drawn = whole_of(room, under['px'])
        out[fam] = dict(layout=rel, windowPx=[v * by for v in shapes[fam]['pt']], pxPerPt=by, artRoomPx=rnd(room), artDrawnPx=rnd(drawn),
                        clipPx=None if clip is None else rnd([v * by for v in clip]),
                        layersDrawnPx={part: rnd([drawn[0] + s[0] * drawn[2], drawn[1] + s[1] * drawn[3], s[2] * drawn[2], s[3] * drawn[3]])
                                       for part, s in ((p, layers[p]['shareOfTheArt']) for p in PARTS)})
    return out


# ---- the sheet -------------------------------------------------------------------------------------------------------------
def on(ground, im):
    out = Image.new('RGBA', im.size, ground + (255,))
    out.alpha_composite(im)
    return out.convert('RGB')


def scaled(im, k):
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def window(rel, w, pic, standins):
    """One window at its own pixels: a flat ground, the picture where the game's rule lays it (clipped as its layout clips it), pale outlines of the rest."""
    by = w['pxPerPt']
    im = Image.new('RGB', tuple(int(v) for v in w['windowPx']), FLAT)
    over = Image.new('RGBA', im.size, (0, 0, 0, 0))
    pen = ImageDraw.Draw(over)
    for el, at, _ in placed(data(rel)['elements']):
        b = [v * by for v in at]
        xy = (b[0], b[1], b[0] + b[2] - 1, b[1] + b[3] - 1)
        if el['name'].startswith(ART):
            d = w['artDrawnPx']
            art = pic if (round(d[2]), round(d[3])) == pic.size else pic.resize((round(d[2]), round(d[3])), Image.LANCZOS)
            layer = Image.new('RGBA', im.size, (0, 0, 0, 0))
            layer.paste(art, (round(d[0]), round(d[1])))
            if w['clipPx'] is not None:
                c = w['clipPx']
                keep = Image.new('L', im.size, 0)
                ImageDraw.Draw(keep).rectangle((c[0], c[1], c[0] + c[2] - 1, c[1] + c[3] - 1), fill=255)
                layer.putalpha(Image.composite(layer.getchannel('A'), Image.new('L', im.size, 0), keep))
            im.paste(layer, (0, 0), layer)
        elif el['name'].startswith(OWED):
            if standins:
                pen.rectangle(xy, fill=STAND + (90,), outline=STAND + (230,), width=by)
        elif el.get('part') is not None or el.get('text_key') is not None:
            pen.rectangle(xy, outline=LINE + (120,), width=by + EDGE)
    im.paste(Image.alpha_composite(im.convert('RGBA'), over).convert('RGB'))
    return im


def main():
    if len(sys.argv) != 2:
        stop('give the approved picture\'s file: python3 assets-src/rider/storm-layers/layers.py <file>')
    words = json.load(open(os.path.join(HERE, WORDS)))
    row, under, S_im, F_im, layers, canvases, masks = build(sys.argv[1])
    layouts, windows = laid_layouts(under), windows_of(under, layers)
    families = sorted(windows)
    both = F_im.copy()
    for part in ('tail', 'mane'):
        both.alpha_composite(canvases[part])

    f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
    px = lambda fam: f'{int(windows[fam]["windowPx"][0])}x{int(windows[fam]["windowPx"][1])}'
    pct = lambda v: f'{round(v * 100)} percent'

    def seen(fam):
        """What the window shows of the picture, at 100 percent of the window's own pixels."""
        w = windows[fam]
        d, c = w['artDrawnPx'], w['clipPx'] or [0, 0] + w['windowPx']
        b = (max(d[0], c[0]), max(d[1], c[1]), min(d[0] + d[2], c[0] + c[2]), min(d[1] + d[3], c[1] + c[3]))
        return window(w['layout'], w, both, False).crop(tuple(round(v) for v in b))

    def near(part, k):
        """The layer's box and a margin round it, of the picture with both layers, enlarged."""
        l = layers[part]
        pad = max(l['px']) // 6
        b = (max(0, l['atPx'][0] - pad), max(0, l['atPx'][1] - pad), min(both.width, l['atPx'][0] + l['px'][0] + pad), min(both.height, l['atPx'][1] + l['px'][1] + pad))
        return scaled(on(FLAT, both).crop(b), k), scaled(on(FLAT, F_im).crop(b), k)

    def source(part):
        """The same part of the approved picture, at the same size on the sheet as the enlarged layer."""
        ys, xs = np.nonzero(masks[part])
        pad = round(max(layers[part]['px']) / 6 / float(SCALE))
        b = (max(0, int(xs.min()) - pad), max(0, int(ys.min()) - pad), min(S_im.width, int(xs.max()) + pad), min(S_im.height, int(ys.max()) + pad))
        return scaled(on(FLAT, S_im).crop(b), BIG * float(SCALE))

    def checker(im, k):
        g = Image.new('RGB', im.size, CHECK[0])
        pen = ImageDraw.Draw(g)
        step = CHECKS
        for y in range(0, im.height, step):
            for x in range((y // step % 2) * step, im.width, 2 * step):
                pen.rectangle((x, y, x + step - 1, y + step - 1), fill=CHECK[1])
        g.paste(im, (0, 0), im)
        return g.resize((im.width * k, im.height * k), Image.NEAREST)

    first = families[0]
    rows = [
        [(f'{fam}, {px(fam)}, at {pct(SMALL)}: the picture with both layers', scaled(window(windows[fam]['layout'], windows[fam], both, False), SMALL)) for fam in families]
        + [(f'{first} AS THE LAYOUT HOLDS IT TODAY: the two purple stand-ins, at {pct(SMALL)}', scaled(window(windows[first]['layout'], windows[first], F_im, True), SMALL))],
        [(f'{fam}: what the window shows of the picture, AT 100 PERCENT ({round(windows[fam]["artDrawnPx"][2])} px wide of the file\'s {under["px"][0]})', seen(fam)) for fam in families[:2]],
        [(f'{fam}: what the window shows of the picture, AT 100 PERCENT ({round(windows[fam]["artDrawnPx"][2])} px wide of the file\'s {under["px"][0]})', seen(fam)) for fam in families[2:]],
    ]
    for part in PARTS:
        with_, without = near(part, BIG)
        rows.append([(f'THE {part.upper()} AT {pct(BIG)} of the file: laid', with_), ('the same place without the layer', without),
                     (f'THE APPROVED PICTURE {row["key"]}, the same part at the same size', source(part)),
                     (f'the layer alone, {layers[part]["px"][0]}x{layers[part]["px"][1]} px, at 200 percent', checker(Image.open(os.path.join(HERE, FILES[part])), 2))])
    rows.append([(f'THE APPROVED PICTURE {row["key"]}, "{row["what"]}", whole, at 50 percent', scaled(on(FLAT, S_im), 1 / 2)),
                 ('THE PICTURE UNDER THE LAYERS, as the pack holds it, at 100 percent', on(FLAT, F_im))])
    W = max(sum(im.width for _, im in r) + M * (len(r) + 1) for r in rows)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    shares = lambda box: ', '.join('%.3f' % v for v in box)
    lay0 = layouts[f'{MOMENT}/{first}']
    asks = ' '.join(f'The {part}: the layer needs the share [{shares(layers[part]["shareOfTheArt"])}] of the picture\'s box (left, top, width, height); the layout\'s stand-in keeps [{shares(lay0["ownedShareOfTheArt"][part])}].' for part in PARTS)
    auto = (f'MEASURED by layers.py: both layers are the approved picture {row["key"]} reduced by one scale, {float(SCALE)}, with no turn and no stretch, over {under["id"]} '
            f'({under["px"][0]}x{under["px"][1]} px). ' + ' '.join(f'The {part}: {layers[part]["px"][0]}x{layers[part]["px"][1]} px, {layers[part]["paintPx"]} px of paint, it covers {pct(layers[part]["coveredShare"])} of the mount\'s own brown {part} that nothing stands in front of.' for part in PARTS)
            + ' ' + asks + ' Pale outlines: the boxes of the page\'s plates, words and buttons, not painted here; the stall\'s backdrop is owed and is a flat ground here.')
    head = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(fo, l) for fo, t in head for l in MAKE.wrap(probe, t, fo, W - 2 * M)]
    Hh = sum(fo.size + 7 for fo, _ in lines) + M + sum(max(im.height for _, im in r) + 30 + M for r in rows)
    sheet = Image.new('RGB', (W, Hh), PAPER)
    pen = ImageDraw.Draw(sheet)
    y = M // 2
    for fo, l in lines:
        pen.text((M, y), l, font=fo, fill=INK)
        y += fo.size + 7
    y += M // 2
    for r in rows:
        x = M
        for text, im in r:
            for i, l in enumerate(MAKE.wrap(probe, text, f_s, im.width)[:2]):
                pen.text((x, y + i * 18 - 12), l, font=f_s, fill=INK)
            sheet.paste(im, (x, y + 30))
            x += im.width + M
        y += max(im.height for _, im in r) + 30 + M
    folder = os.path.join(HERE, '..', 'proof')
    name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    out = os.path.join(folder, name)
    # the sheet this script wrote before, by the one whole name its own record holds, goes when the new one has another name
    if os.path.exists(os.path.join(HERE, RECORD)):
        was = os.path.normpath(os.path.join(HERE, json.load(open(os.path.join(HERE, RECORD)))['sheet']['file']))
        if was != os.path.normpath(out) and os.path.dirname(was) == os.path.normpath(folder) and os.path.exists(was):
            _removes_nothing(was)
    for q in QUALITIES:
        sheet.save(out, quality=q)
        if os.path.getsize(out) < MAKE.MOST:
            break
    else:
        stop(f'the sheet is {os.path.getsize(out)} B at the least quality tried')
    record = {
        'what': 'The storm layers of a mutation\'s second stage, mane and tail: two layers on a clear ground, cut from the approved Round picture of the moment and laid over the picture the Stable\'s layouts name for it, on one sheet in the four windows.',
        'row': 'O1744',
        'status': 'WORKING LAYERS ON A WORKING SHEET, NOT APPROVED. Cut and laid by a script; nothing is painted anew.',
        'takes': 0,
        'bound': 'nowhere: both layouts of the Stable\'s mutation preview hold a purple stand-in for each layer, and the Stable\'s binder lays none',
        'pack': 'none: the script lays nothing in a pack and writes nothing under public/',
        'rule': 'src/ui/art-fill.ts wholeOf (src/ui/art-size.ts artSize)',
        'leastCover': LEAST_COVER,
        'from': row,
        'under': under,
        'layers': layers,
        'layouts': layouts,
        'windows': windows,
        'sheet': dict(file='../proof/' + name, bytes=os.path.getsize(out), sha256=sha(out), quality=q),
    }
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD}, {", ".join(FILES.values())} and the sheet written: {name}, {os.path.getsize(out)} B at quality {q}')


if __name__ == '__main__':
    main()
