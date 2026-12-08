"""assets-src/floor-la1/solids.py: the three solid props of land 1 (game-plan/BALANCE-feel.md l.316 to l.318),
cut from the tool's sheets in original/. Called by make.py, which writes what this gives; it writes nothing itself.

A solid stands in the floor's part since it is painted at the floor's scale: each is scaled down once, to the
sharpest window's pixels a L, and is never drawn larger than painted (LR330 point 1).

The size is the rules': the painted body (the stone and the wood, without the fringe of grass and flowers at
its foot) is as wide as the round the rules stop a ground body at, `prop_small_radius_L` or
`prop_medium_radius_L` twice (src/data/settings.json, by name), and a wall as long as `prop_long_length_L`
(src/data/views.json, prose: the plan's `2.60 L`). No colour is changed. No clock and no random number.
"""
import hashlib, json, math, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SETTINGS = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
PROSE = json.load(open(os.path.join(ROOT, 'src', 'data', 'views.json')))['prose']

# A joined thing of a sheet: paint above this alpha of 255, with what lies within GROW pixels of it.
JOINED = 40
GROW = 12
# The body of a solid is its paint that is neither leaf nor flower nor outline. Readings of the pictures, no
# sizes of the game: a pixel is leaf or flower when its colour is strong and its hue is past the stone's and
# the bark's (yellow, green, violet); it is outline when it is this dark.
LEAF_HUE, LEAF_SAT = 42.0, 0.45
GREEN_HUE, GREEN_SAT = 70.0, 0.25
OUTLINE_MOST = 0.22
# The body's box leaves out this share of its pixels at each end (a lone pebble in the grass).
ENDS = 0.5
# PICK (mine, by ruler on the two kept sheets; no plan or kit line gives it): seen as LA1 is seen, the foot
# of a round thing is about half as deep as it is wide (the tower's ring: 827 px wide, its floor's middle
# 207 px above its lowest stone). The ground pivot, the point the rules hold as the solid's place, lies that
# far above the body's lowest stone: FOOT_FLAT of the radius.
FOOT_FLAT = 0.5
# PICK (mine, by ruler on the kept sheet): a painted wall stands about a fifth of its length high (the wall
# that lies left to right: 479 px long, its face about 90 px high). Its height is painted straight up the
# picture, so the middle of its foot, the point the rules hold as its place, lies half that height below
# the middle of its painted body.
WALL_HIGH = 0.19

ROUND = [
    # the sheet, the class of the rules (src/scenes/level/kinds.ts, SOLID_CLASSES), the setting of its radius, its things from the left
    ('solid_small_sheet_t1.png', 'small', 'prop_small_radius_L', ['solid_small_pillar', 'solid_small_stone', 'solid_small_stump']),
    ('solid_medium_sheet_t1.png', 'medium', 'prop_medium_radius_L', ['solid_medium_tower', 'solid_medium_rubble']),
    # the pillar of a Walled Courtyard (game-plan/BALANCE-feel.md l.305: a `Small solid`, `prop_small_radius_L`),
    # a class of its own in the scene's list since SCENE 19: one pillar painted three times
    ('solid_pillar_sheet_t2.png', 'pillar', 'prop_small_radius_L', ['solid_pillar_a', 'solid_pillar_b', 'solid_pillar_c']),
]
# Classes that are painted, cut and packed here while the scene's list of classes on main does not hold them yet.
# Their rows go to solids.json under `waiting`, where no painter reads them, and move to `solids` in the commit
# that empties this list. The pillar waited so until the lead's T29 landed (main 7fcf9876, Dec 3, 2026, 7:29 AM MT).
WAITING = ()
# The wall, painted in five directions: two rows, read in reading order.
LONG = ('solid_long_sheet_t1.png', 'long', 'prop_long_length_L', ['solid_long_a', 'solid_long_b', 'solid_long_c', 'solid_long_d', 'solid_long_e'], 2)

# THE PILLARS' REPEAT (the lead's ruling of Dec 7, 2026, 10:39 AM MT, after his look at the sheet: "YES, cut the offer
# in as it is"): the three pictures of the pillar are one take's and each was cut with the same yellow flower and the
# same violet spray; eight pillars stand in a Courtyard. Which bloom leaves which picture, and how it is toned to the
# leaves of its own picture, is offer_pillars.py's (TONED, tone): no px of alpha moves, so no size and no anchor does.
# A FAULT THAT STAYS, by the lead's look: the toned bloom reads on picture b as leaves and on c as a stiff sprig; it
# lessens the repeat and does not end it.
import offer_pillars as repeat  # noqa: E402 (beside this file)

def sha(b): return hashlib.sha256(b).hexdigest()

def joined(alpha):
    paint = alpha > JOINED
    lab, n = ndimage.label(ndimage.binary_dilation(paint, iterations=GROW), structure=np.ones((3, 3)))
    return [(lab == i) & paint for i in range(1, n + 1)]

def body_of(a, mask):
    rgb = a[..., :3].astype(float) / 255
    mx, mn = rgb.max(-1), rgb.min(-1); d = np.maximum(mx - mn, 1e-6)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    leaf = ((sat > LEAF_SAT) & (hue > LEAF_HUE)) | ((sat > GREEN_SAT) & (hue > GREEN_HUE))
    return ndimage.binary_opening(mask & ~leaf & ~(mx < OUTLINE_MOST), iterations=2)

def scaled(im, factor):
    assert factor <= 1.0, 'a picture is never scaled up'
    w, h = max(1, round(im.width * factor)), max(1, round(im.height * factor))
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')

def cut_out(sheet, a, mask, pad=4):
    """One thing alone: the sheet's pixels of its own joined paint, the rest clear, cropped with `pad`."""
    ys, xs = np.nonzero(mask)
    x0, y0, x1, y1 = max(0, xs.min() - pad), max(0, ys.min() - pad), min(sheet.width, xs.max() + 1 + pad), min(sheet.height, ys.max() + 1 + pad)
    own = a.copy(); own[~ndimage.binary_dilation(mask, iterations=2)] = 0
    return Image.fromarray(own, 'RGBA').crop((x0, y0, x1, y1)), (int(x0), int(y0), int(x1), int(y1))

def round_things(sheet, a, radius, px_per_l):
    """The round things of one sheet from the left, each as (its picture at `px_per_l`, its ground pivot's x and y
    in it, the sheet's own pixels a L): the body as wide as two of `radius`. Also read by proof_pillar.py, to lay
    a take that is not in use beside the one that is."""
    got = []
    for mask in sorted(joined(a[..., 3]), key=lambda m: np.nonzero(m)[1].mean()):
        ys, xs = np.nonzero(body_of(a, mask))
        bx0, bx1 = np.percentile(xs, [ENDS, 100 - ENDS]); by1 = np.percentile(ys, 100 - ENDS)
        src_px_per_l = (bx1 - bx0) / (2 * radius)
        factor = px_per_l / src_px_per_l
        c, (x0, y0, _, _) = cut_out(sheet, a, mask)
        ax = ((bx0 + bx1) / 2 - x0) * factor
        ay = (by1 - y0 - FOOT_FLAT * radius * src_px_per_l) * factor
        got.append((scaled(c, factor), ax, ay, src_px_per_l))
    return got

def build_solids(px_per_l, png_bytes, blooms=None):
    """Gives (files, frames of part.json, the rows of solids.json, the originals with their sha256). `blooms`, a list:
    it is given a row for each bloom of each picture of the pillar (which, where, how many px, kept or toned)."""
    files, frames, rows, originals = {}, [], [], {}
    def sheet_of(name):
        path = os.path.join(HERE, 'original', name)
        originals['original/' + name] = sha(open(path, 'rb').read())
        sheet = Image.open(path).convert('RGBA')
        return sheet, np.asarray(sheet)
    def keep(name, out, ax, ay, original, row):
        files[name + '.png'] = png_bytes(out)
        frames.append({'name': name, 'file': name + '.png', 'anchor': [round(ax, 2), round(ay, 2)], 'from': 'original/' + original})
        rows.append({'frame': 'floor-la1/' + name, **row, 'px': [out.width, out.height],
                     'original': 'assets-src/floor-la1/original/' + original, 'original_sha256': originals['original/' + original]})

    for original, cls, setting, names in ROUND:
        sheet, a = sheet_of(original)
        radius = SETTINGS[setting]['value']
        things = round_things(sheet, a, radius, px_per_l)
        assert len(things) == len(names), f'{original} holds {len(things)} joined things, {len(names)} are named'
        for name, (out, ax, ay, src_px_per_l) in zip(names, things):
            if cls == 'pillar':
                for which in repeat.BLOOMS:
                    lose = repeat.TONED.get(name) == which
                    if lose: out, facts = repeat.tone(out, which)
                    else: facts = repeat.said(out, which)[1]
                    if blooms is not None: blooms.append({'frame': 'floor-la1/' + name, 'bloom': which, 'box': facts['box'], 'px': facts['px'], 'kept': not lose})
            keep(name, out, ax, ay, original,
                 {'class': cls, 'setting': setting, 'bodyL': round(2 * radius, 4), 'source_px_per_L': round(src_px_per_l, 3)})

    original, cls, setting, names, n_rows = LONG
    sheet, a = sheet_of(original)
    things = joined(a[..., 3])
    assert len(things) == len(names), f'{original} holds {len(things)} joined things, {len(names)} are named'
    things.sort(key=lambda m: (int(np.nonzero(m)[0].mean() * n_rows / sheet.height), np.nonzero(m)[1].mean()))
    length = PROSE[setting]['value']
    for name, mask in zip(names, things):
        ys, xs = np.nonzero(body_of(a, mask))
        # the way the wall runs: the long axis of its body, as an angle of the screen (x to the right, y down), 0 to 180
        w, v = np.linalg.eigh(np.cov(np.stack([xs, ys]).astype(float)))
        ux, uy = v[:, 1]
        if uy < 0: ux, uy = -ux, -uy
        angle = math.degrees(math.atan2(uy, ux)) % 180
        along = xs * ux + ys * uy
        lo, hi = np.percentile(along, [ENDS, 100 - ENDS])
        src_px_per_l = (hi - lo) / length
        factor = px_per_l / src_px_per_l
        bx0, bx1 = np.percentile(xs, [ENDS, 100 - ENDS]); by0, by1 = np.percentile(ys, [ENDS, 100 - ENDS])
        c, (x0, y0, _, _) = cut_out(sheet, a, mask)
        ax = ((bx0 + bx1) / 2 - x0) * factor
        ay = ((by0 + by1) / 2 + WALL_HIGH * (hi - lo) / 2 - y0) * factor
        keep(name, scaled(c, factor), ax, ay, original,
             {'class': cls, 'setting': setting, 'bodyL': round(length, 4), 'angleDeg': round(angle, 2), 'source_px_per_L': round(src_px_per_l, 3)})
    return files, frames, rows, originals


def blooms_of():
    """The blooms of the pillar's pictures as this file cuts and tones them today (for a look; make.py writes them)."""
    import make  # noqa: E402 (beside this file: its px a L and its PNG writer)
    got = []
    build_solids(make.sharpest()[0], make.png_bytes, got)
    return got
