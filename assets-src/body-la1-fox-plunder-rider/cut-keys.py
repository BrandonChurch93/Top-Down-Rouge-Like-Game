#!/usr/bin/env python3
"""Cuts the sheets the picture tool returned (original/, bytes untouched) into one file a key (keys/), and writes
layers.json: THE TWO LAYERS OF THE RUN (the card's l.159 `Painted apart`; the lead's ruling of Dec 5, 2026, 4:27 AM MT;
the giants' painter's mail of 4:17 AM for the names and the file's shape).

  python3 assets-src/body-la1-fox-plunder-rider/cut-keys.py          from the repo's root

UNDER, clip `move`: the boar whole with its harness and an empty saddle (move-1 gathered, move-2 hind push, move-3
stretched, move-4 fore landing). OVER, the `rider-` keys: the fox with the chest, the cloak, the tail and the coins.
Both on the one canvas and the one anchor of keys.json. No colour is changed, nothing is painted in, nothing is
stretched: a figure is scaled by its layer's one factor and set down; a loose fleck of fewer than DUST px that the
scaling leaves at a figure's rim is taken out and counted in keys/index.json.

WHAT IS MEASURED, AND HOW (written to keys/fit.json; made again only when a sheet's sha256 changes):
  the rider's factor   the take's figure 1 (asked as the approved rider without the boar) laid over the APPROVED body
                       (passed-in/) at the size and place at which its top share differs least: the fox, the cloak
                       and the chest are then exactly as large as on the approved picture, whose height is the
                       part's size (keys.json, reference.heightPx).
  the boar's factor    the kept whole gallop's gathered key (original/t4_move.png, figure 1) laid over the approved
                       body the same way, whole; the boar's sheet is that sheet redrawn in place without the rider
                       (the two sheets' boars are found to stand within `sameWithin` of each other's width, else
                       it stops).
  the in-between sheet (keys.json, `between`): a second sheet of the boar; each of its figures laid over boar key 1
                       by the upper half at the factors asked; the sheet's ONE factor is the middle one of them
                       (it stops when they are further apart than `sameWithin`).
  the trunk            each boar key laid over boar key 1 where their upper half (back, saddle, head) differs least:
                       how far the trunk lies across and down from key to key. ACROSS the trunk is held on one
                       column (the legs go round under it). DOWN: a key named in keys.json's `planted` stands with its
                       own lowest hoof on the anchor's line. Every other key carries its trunk on the straight path
                       between the named keys before and after it in the loop, or higher where its own hoof would
                       else go under the line (PICK: the trunk then rises and falls once a turn without a jolt, and
                       a hoof that is about to touch or has just left hangs a little over the line).
  the rider on the boar  where the approved body holds them: the rider's place on the approved picture, the whole
                       gathered key's place on it, and the boar-alone key 1's place against that whole key (their
                       heads, the right share of the lower half, laid over each other).
  rider key to rider key  each rider figure laid over figure 1 where the chest (the left share) differs least, so the
                       chest and the seat do not jump from key to key.
  a further rider sheet (keys.json, `over.more`): each figure laid over the rider's first key by the chest at the
                       factors asked (`factorOfRider`, shares of the rider's factor); the sheet's ONE factor is
                       the middle one. THE MEASURE IS COARSE: by it the kept rider sheet's own five figures lie up
                       to a tenth from their middle (the tool redraws each figure, tilted a degree or two and
                       with other arms over the chest), so it cannot say 3 percent; the cut stops when a further
                       sheet is more uneven by this measure than the kept sheet is, and writes each sheet's
                       unevenness into keys/index.json. Kept in keys/fit-<sheet>.json.
  the seat, the saddle  `seat`: the middle of the paint the rider's first key and the boar's first key share, with the
                       boar's trunk at the middle of its rise and fall: ONE canvas point for every rider key.
                       `saddle`: where that point rides over each boar key: the seat moved down by `riderFollows`
                       (keys.json) of the trunk's own rise and fall at that key (the lead: `a smooth saddle path of
                       a pixel or two`). `back` (beside it, for the reader): the trunk's whole rise and fall.
It stops (exit 1) when a sheet does not hold the figures named, when a key leaves the canvas, when a rider key
holds more loose coins than keys.json allows, or when a planted key's hoof is not on the line.

THE LOOSE PIECES TAKEN OUT (keys.json, layers.baked.looseTakenOut; Dec 10, 2026): a baked key named there is written
with its body alone. Every other piece of paint is cleared with its own faint rim, and the count is written into
keys/index.json (`looseTakenOut`; `loose` is then 0). It stops when a loose piece's rim runs into the body's, or when
more than one piece is left. With them goes the haze: every pixel of the faintest cover that hangs together with no
paint (`hazeTakenOutPx`), so that the key ends in no cover the pack clears. Held by tests/world/rider/fox-last-key.test.ts
and tests/world/rider/fox-reach-kept.test.ts.

THE COINS TAKEN OUT AND NAMED FOR THE LAYING (keys.json, layers.coins; Dec 10, 2026): every loose gold piece of every
key but the kept sprays is cleared with its faint rim, and keys/index.json says of each key where its coins hung
(`coins`, canvas px from the part's anchor) and how many pieces went (`coinsTakenOut`); a kept spray says
`paintedSpray` and hangs none. The one coin of the layer is a key of its own, keys/coin-1.png, on the body's canvas, and
named at the index's top (`coins`: the frame, its anchor, the kept keys, the side). It stops when a loose piece is
left that no act of the key throws, when the coin's key holds no single coin, or when a coin hangs before the anchor.
Held by tests/world/rider/fox-coins.test.ts.
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 24      # paint is alpha over this
GAP_MIN = 6         # a fleck this near a figure belongs to it
SMALL = 0.08        # a piece under this share of the largest is no figure of its own
DUST = 12           # a loose fleck of fewer px than this is no coin: the scaling's dust


def stop(why):
    print('NOT CUT:', why, file=sys.stderr)
    sys.exit(1)


def figures(im, count=None):
    """The figures of a take, left to right: the pieces of paint that hang together; a small loose piece (a coin)
    goes to the figure nearest to it. Returns (box on the sheet, picture with the others' paint cleared).
    `count`: the sheet holds this many figures, its largest pieces; every other piece, however large (a rider thrown
    clear of its mount, a chest in the air), goes to the figure nearest to it."""
    px = np.asarray(im)
    a = px[..., 3] > ALPHA_MIN
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=GAP_MIN // 2))
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    big = [i + 1 for i in range(n) if sizes[i] >= SMALL * sizes.max()]
    if count and len(big) > count:
        big = sorted(big, key=lambda i: -sizes[i - 1])[:count]
    cx = {i: float(np.where((lab == i).any(0))[0].mean()) for i in big}
    big.sort(key=lambda i: cx[i])
    owner = {i: i for i in big}
    for i in range(1, n + 1):
        if i not in owner:
            x = float(np.where((lab == i).any(0))[0].mean())
            owner[i] = min(big, key=lambda j: abs(cx[j] - x))
    out = []
    for i in big:
        m = np.isin(lab, [k for k, v in owner.items() if v == i]) & a
        ys, xs = np.where(m)
        box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        cut = px[box[1]:box[3], box[0]:box[2]].copy()
        cut[~m[box[1]:box[3], box[0]:box[2]]] = 0
        loose = len({k for k, v in owner.items() if v == i}) - 1
        out.append((box, Image.fromarray(cut, 'RGBA'), loose))
    return out


def scaled(im, f):
    w, h = max(1, round(im.width * f)), max(1, round(im.height * f))
    p = np.asarray(im).astype(float)
    p[..., :3] *= p[..., 3:4] / 255.0                         # the colour weighed by its cover, so no dark fringe
    q = [Image.fromarray(p[..., i].astype(np.float32), 'F').resize((w, h), Image.LANCZOS) for i in range(4)]
    q = np.stack([np.asarray(c) for c in q], -1)
    al = np.clip(q[..., 3:4], 0, 255)
    rgb = np.where(al > 0, q[..., :3] * 255.0 / np.maximum(al, 1e-6), 0)
    return Image.fromarray(np.clip(np.round(np.concatenate([rgb, al], -1)), 0, 255).astype(np.uint8), 'RGBA')


def shade(im):
    p = np.asarray(im).astype(float)
    return p[..., :3].mean(-1) * p[..., 3] / 255.0, p[..., 3]


def lay(ref, mov, region, start, reach, step):
    """(cost, dx, dy): `mov` with its corner at (dx, dy) of `ref` differs least from `ref` inside `region`
    (x0, y0, x1, y1 of ref, as shares of its width and height). Coarse by `step`, then every pixel."""
    x0, y0, x1, y1 = (round(region[0] * ref.width), round(region[1] * ref.height), round(region[2] * ref.width), round(region[3] * ref.height))
    gr, ar = shade(ref); gr, ar = gr[y0:y1, x0:x1], ar[y0:y1, x0:x1]
    gm, am = shade(mov)
    pad = reach + max(abs(start[0]), abs(start[1])) + max(ref.width, ref.height)
    gp = np.zeros((mov.height + 2 * pad, mov.width + 2 * pad)); ap = np.zeros_like(gp)
    gp[pad:pad + mov.height, pad:pad + mov.width] = gm; ap[pad:pad + mov.height, pad:pad + mov.width] = am

    def cost(dx, dy):
        yy, xx = pad + y0 - dy, pad + x0 - dx
        return float(np.abs(gp[yy:yy + (y1 - y0), xx:xx + (x1 - x0)] - gr).mean() + np.abs(ap[yy:yy + (y1 - y0), xx:xx + (x1 - x0)] - ar).mean())

    best = min((cost(dx, dy), dx, dy) for dx in range(start[0] - reach, start[0] + reach + 1, step) for dy in range(start[1] - reach, start[1] + reach + 1, step))
    best = min((cost(dx, dy), dx, dy) for dx in range(best[1] - step, best[1] + step + 1) for dy in range(best[2] - step, best[2] + step + 1))
    if abs(best[1] - start[0]) >= reach or abs(best[2] - start[1]) >= reach:
        stop('a figure lies best at the edge of the search: the search is too narrow or the figures are not alike')
    return round(best[0], 3), best[1], best[2]


def lay_sized(ref, mov, region, sizes, reach, step):
    """As lay(), over the factors `sizes` too: (cost, factor, dx, dy)."""
    best = None
    for f in sizes:
        c, dx, dy = lay(ref, scaled(mov, f), region, (0, 0), reach, step)
        if best is None or c < best[0]:
            best = (c, round(f, 4), dx, dy)
    return best


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def take_coins(px, rule, foot):
    """THE COINS OF A KEY (keys.json, layers.coins): every piece of paint but the largest, the body, that is gold
    (its mean red `gold` over its mean blue) is cleared with its own faint rim: the pixels of any cover that hang
    together with it and lie nearer to it than to any other paint, so a rim that runs into the body's is parted
    where the two are as near. A piece may be two coins that touch, or a coin with a faint smear beside it: its coins
    are its HEARTS, the pieces of its solid paint (cover of `solid` or more) that lie at least half as deep inside it
    as its deepest pixel; a coin's place is the middle of its heart.
    Returns the picture without them; the places, canvas px from `foot`; the pieces gone; the loose pieces left
    (not gold); and each gone piece's cleared pixels."""
    paint = px[..., 3] > ALPHA_MIN
    lab, k = ndimage.label(paint)
    if k < 2:
        return px, [], 0, 0, []
    body = 1 + int(np.argmax(ndimage.sum(paint, lab, range(1, k + 1))))
    near = lab[tuple(ndimage.distance_transform_edt(~paint, return_indices=True)[1])]
    out, places, gone, left, cleared = px.copy(), [], 0, 0, []
    for i in range(1, k + 1):
        if i == body:
            continue
        piece = lab == i
        red, _, blue = px[piece][:, :3].astype(float).mean(0)
        if red - blue < rule['gold']:
            left += 1
            continue
        own, _ = ndimage.label((px[..., 3] > 0) & (near == i))
        rim = np.isin(own, np.unique(own[piece]))
        box = ndimage.find_objects(piece.astype(np.uint8))[0]
        deep = ndimage.distance_transform_edt(np.pad(piece[box] & (px[box][..., 3] >= rule['solid']), 1))[1:-1, 1:-1]
        hearts, count = ndimage.label(deep >= deep.max() / 2)
        for j in range(1, count + 1):
            ys, xs = np.where(hearts == j)
            places.append([round(float(xs.mean()) + box[1].start - foot[0], 1), round(float(ys.mean()) + box[0].start - foot[1], 1)])
        out[rim] = 0
        cleared.append(rim)
        gone += 1
    return out, places, gone, left, cleared


def measure(spec, takes):
    """The fits. Slow (a minute or two), so kept in keys/fit.json with the sheets' sha256 and made again when one changes."""
    fit_path = os.path.join(HERE, 'keys', 'fit.json')
    lay_ = spec['layers']
    files = {n: sha(os.path.join(HERE, 'original', n)) for n in (lay_['under']['sheet'], lay_['over']['sheet'], lay_['wholeGallop']['sheet'])}
    btw = lay_['under'].get('between')
    if btw:
        files[btw['sheet']] = sha(os.path.join(HERE, 'original', btw['sheet']))
    files[spec['reference']['file']] = sha(os.path.join(HERE, spec['reference']['file']))
    asked = {'files': files, 'search': lay_['search'], 'between': btw and btw['factorOfBoar']}
    if os.path.exists(fit_path):
        held = json.load(open(fit_path))
        if held.get('asked') == asked:
            return held
    s = lay_['search']
    approved = Image.open(os.path.join(HERE, spec['reference']['file'])).convert('RGBA')
    a = np.asarray(approved)[..., 3] > ALPHA_MIN
    ys, xs = np.where(a)
    approved = approved.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    if approved.height != spec['reference']['heightPx']:
        stop(f"the approved body is {approved.height} px tall, keys.json says {spec['reference']['heightPx']}")
    boars, riders, whole = takes[lay_['under']['sheet']], takes[lay_['over']['sheet']], takes[lay_['wholeGallop']['sheet']]
    out = {'asked': asked}
    # the rider on the approved body: its top share
    lo, hi, st = s['riderFactor']
    c, f, dx, dy = lay_sized(approved, riders[0][1], (0, 0, 1, s['riderShare']), [lo + st * i for i in range(int(round((hi - lo) / st)) + 1)], s['reach'], s['step'])
    c, f, dx, dy = lay_sized(approved, riders[0][1], (0, 0, 1, s['riderShare']), [f - st / 2, f, f + st / 2], s['reach'], s['step'])
    out['rider'] = {'factor': f, 'onApproved': [dx, dy], 'cost': c}
    # the whole gathered key on the approved body
    lo, hi, st = s['boarFactor']
    c, fb, wx, wy = lay_sized(approved, whole[0][1], (0, 0, 1, 1), [lo + st * i for i in range(int(round((hi - lo) / st)) + 1)], s['reach'], s['step'])
    out['boar'] = {'factor': fb, 'wholeOnApproved': [wx, wy], 'cost': c}
    # the boar-alone key 1 against the whole gathered key: their heads (canvas px)
    w1, b1 = scaled(whole[0][1], fb), scaled(boars[0][1], fb)
    start = (round((boars[0][0][0] - whole[0][0][0]) * fb), round((boars[0][0][1] - whole[0][0][1]) * fb))
    c, hx, hy = lay(w1, b1, tuple(s['headRegion']), start, s['reachNear'], 2)
    out['boar']['aloneOnWhole'] = [hx, hy]; out['boar']['aloneOnWholeCost'] = c
    # the trunk, boar key to boar key 1
    out['trunk'] = {}
    for i, (box, im, _) in enumerate(boars):
        bi = scaled(im, fb)
        if i == 0:
            out['trunk'][str(i)] = [0, 0, 0.0]
            continue
        c, tx, ty = lay(b1, bi, (0, 0, 1, s['trunkShare']), (0, 0), s['reach'], s['step'])
        out['trunk'][str(i)] = [tx, ty, c]
    # the in-between sheet: its one factor and each figure's trunk on boar key 1's
    if btw:
        lo, hi, st = btw['factorOfBoar']
        sizes = [fb * (lo + st * i) for i in range(int(round((hi - lo) / st)) + 1)]
        each = [lay_sized(b1, im, (0, 0, 1, s['trunkShare']), sizes, s['reach'], s['step']) for box, im, _ in takes[btw['sheet']]]
        f2 = sorted(e[1] for e in each)[len(each) // 2]
        out['between'] = {'factor': f2, 'eachFactor': [e[1] for e in each], 'trunk': {}}
        for i, (box, im, _) in enumerate(takes[btw['sheet']]):
            c, tx, ty = lay(b1, scaled(im, f2), (0, 0, 1, s['trunkShare']), (0, 0), s['reach'], s['step'])
            out['between']['trunk'][str(i)] = [tx, ty, c]
    # rider key to rider key 1: the chest
    r1 = scaled(riders[0][1], f)
    out['chest'] = {}
    for i, (box, im, _) in enumerate(riders):
        if i == 0:
            out['chest'][str(i)] = [0, 0, 0.0]
            continue
        c, ex, ey = lay(r1, scaled(im, f), tuple(s['chestRegion']), (0, 0), s['reach'], s['step'])
        out['chest'][str(i)] = [ex, ey, c]
    # the two sheets' boars alike in width
    worst = max(abs((b[0][2] - b[0][0]) / (w[0][2] - w[0][0]) - 1) for b, w in list(zip(boars, whole))[2:4])
    out['boarsWidthApart'] = round(worst, 4)
    os.makedirs(os.path.dirname(fit_path), exist_ok=True)
    json.dump(out, open(fit_path, 'w'), indent=1)
    return out


def measure_more(spec, takes, more, fr):
    """A further sheet of the rider's layer (keys.json, `over.more`): each of its figures laid over the rider's first
    key by the chest at the factors asked; the sheet's ONE factor is the middle one of them. Kept in
    keys/fit-<sheet>.json with the sheets' sha256."""
    lay_ = spec['layers']; s = lay_['search']
    path = os.path.join(HERE, 'keys', 'fit-' + more['sheet'].replace('.png', '.json'))
    asked = {'files': {n: sha(os.path.join(HERE, 'original', n)) for n in (lay_['over']['sheet'], more['sheet'])}, 'search': s,
             'factorOfRider': lay_['over']['factorOfRider'], 'riderFactor': fr}
    if os.path.exists(path):
        held = json.load(open(path))
        if held.get('asked') == asked:
            return held
    r1 = scaled(takes[lay_['over']['sheet']][0][1], fr)
    lo, hi, st = lay_['over']['factorOfRider']
    sizes = [fr * (lo + st * i) for i in range(int(round((hi - lo) / st)) + 1)]
    each = [lay_sized(r1, im, tuple(s['chestRegion']), sizes, s['reach'], s['step']) for box, im, _ in takes[more['sheet']]]
    f2 = sorted(e[1] for e in each)[len(each) // 2]
    out = {'asked': asked, 'factor': f2, 'eachFactor': [e[1] for e in each], 'chest': {}}
    if more['sheet'] == lay_['over']['sheet']:                           # the kept sheet by its own measure: how uneven the measure finds it
        json.dump(out, open(path, 'w'), indent=1)
        return out
    for i, (box, im, _) in enumerate(takes[more['sheet']]):
        c, ex, ey = lay(r1, scaled(im, f2), tuple(s['chestRegion']), (0, 0), s['reach'], s['step'])
        out['chest'][str(i)] = [ex, ey, c]
    json.dump(out, open(path, 'w'), indent=1)
    return out


# PICK (the mapper's row O1784; the knight's painter's, Dec 9, 2026, said again Dec 12): THE FLINCH IS LEFT AS BAKED. The
# three keys of the flinch are baked keys of the function below (keys.json, layers.baked.sheets), the Fox whole in one
# key, so in his full gallop the baked key throws the boar up on its hind legs (the giants' painter's frame 138, which
# he faults not). The plan's line: game-plan/boss-cards/LA1-borderland-keep.md l.164, `Flinch: 1, the fox ducks; 2, the
# boar squeals; 3, a coin spurt`. Not cured, because the cure is a take (the flinch as keys of the rider's layer over the
# galloping boar), the Fox stands at the lead's `no 25th`, and it would lose the boar's own squeal. TO UNDO: on the
# lead's word for a take, the flinch's keys go out of layers.baked.sheets and into the rider's layer (layers.over), cut
# as the riding clip is.
def baked(spec, index, write):
    """THE BAKED CLIPS (the lead, Dec 5, 2026, 4:27 AM MT: `every other clip one baked key`): the Fox whole, boar, rider and
    chest in one key (keys.json, `layers.baked`). Each sheet is an edit of passed-in/whole-five.png (whole-five.py: the
    Fox as the game lays him at the run, from this part's own keys, five times in a row), its figure 1 asked unchanged:
      the sheet's ONE factor  its figure 1, the YARDSTICK, laid whole over whole-five.png's figure 1 at the sizes asked
                              (`factorOfPassedIn`); that size over the scale whole-five.py set the run's figure down at.
      across                  a key stands with the middle of its own paint (each px weighed alike) on the column of the
                              middle of the run's figure's paint; a key named in `over` is laid instead over the key
                              named there (or over the yardstick, which stands where the run's figure stands) where
                              their lower left share, the boar's trunk and legs, differs least.
      a sheet's own words     `passedIn`: the take was an edit of another sheet than whole-five.png (open-five.py: the
                              first opening key five times); `yardstickAlso`: its figure 1 is a key too, so that a loop
                              of two keys comes from ONE take (the yardstick and a step from it); `planted`: a key laid
                              over another whose hooves stand: across by the fit, down by its own lowest paint on the
                              line; a figure named `unused` is cut as no key.
      down                    a key stands with its own lowest paint on the anchor's line; a key named in `inTheAir`
                              (a stretched flight: the charge, the burst in, the sprint) hangs as far over the line
                              as the run's own stretched key does (`inTheAirAs`), and NOT as its sheet draws it: the
                              tool sets a flying figure up to 22 sheet px from its sheet's standing figures' ground,
                              which would hang the charge a quarter of a tile over the floor; a key named in `over`
                              takes its height from the key it is laid over. For the reader, the index holds each
                              sheet's standing keys' lowest paint and the line under its yardstick.
    `write(name, picture, corner, sheet, box, factor, extra)` writes a key and its row of the index."""
    cv, bk, search = spec['canvas'], spec['layers']['baked'], spec['layers']['search']
    rs = spec.get('rescale', {})
    named = {n for sh in bk['sheets'] for n in sh['figures']} | {n for m in [spec['layers']['over']] + spec['layers']['over'].get('more', []) for n in m['figures'] if n.startswith('rider-')}
    if set(rs) - named:
        stop(f"keys.json `rescale` names {sorted(set(rs) - named)}: the cut rescales a rider's key or a baked key, no other")
    if set(rs) & {n for sh in bk['sheets'] for n in sh.get('over', {})}:
        stop('keys.json `rescale` names a key that is laid over another by a fit made at the sheet\'s factor')
    lo, hi, st = bk['factorOfPassedIn']
    sizes = [round(lo + i * st, 4) for i in range(int(round((hi - lo) / st)) + 1)]
    cache_path = os.path.join(HERE, 'keys', 'fit-baked.json')
    cache = json.load(open(cache_path)) if os.path.exists(cache_path) else {}
    region = bk['overRegion']
    report = {}
    for sh in bk['sheets']:
        # what the take was an edit of: the run's figure five times (whole-five.py), or, where the sheet names its
        # own (`passedIn`), another of this part's keys five times (open-five.py: the first opening key)
        was = json.load(open(os.path.join(HERE, sh.get('passedIn', bk['passedIn']))))
        ref_sheet = Image.open(os.path.join(HERE, was['file'])).convert('RGBA')
        x, y, w, h = was['boxes'][0]
        ref = ref_sheet.crop((x, y, x + w, y + h))
        c0 = was['canvasBox']                                             # the passed-in figure on the canvas
        path = os.path.join(HERE, 'original', sh['sheet'])
        figs = figures(Image.open(path).convert('RGBA'), len(sh['figures']))
        if len(figs) != len(sh['figures']):
            stop(f"{sh['sheet']} holds {len(figs)} figures, keys.json names {len(sh['figures'])}")
        if sh['figures'][0] != 'yardstick':
            stop(f"{sh['sheet']}: its first figure is not named the yardstick")
        key = sha(path) + sha(os.path.join(HERE, was['file'])) + json.dumps([sizes, sh, region])
        key = hashlib.sha256(key.encode()).hexdigest()
        got = cache.get(sh['sheet'])
        if not got or got['of'] != key:
            cost, fy, dx, dy = lay_sized(ref, figs[0][1], (0, 0, 1, 1), sizes, search['reachNear'], search['step'])
            if fy in (sizes[0], sizes[-1]):
                stop(f"{sh['sheet']}: its yardstick fits best at the edge of the sizes asked ({fy})")
            f = fy / was['scale']
            pics = {n: scaled(im, f) for n, (_, im, _) in zip(sh['figures'], figs)}
            over = {}
            for n, on in sh.get('over', {}).items():
                a, b = pics[on], pics[n]
                c, ox, oy = lay(a, b, region, (0, a.height - b.height), search['reach'], search['step'])
                over[n] = [c, ox, oy]
            got = {'of': key, 'yardstickFactor': fy, 'yardstickCost': cost, 'yardstickOff': [dx, dy], 'factor': round(f, 4), 'over': over}
            cache[sh['sheet']] = got
            json.dump(cache, open(cache_path, 'w'), indent=1)
        f = got['factor']
        pics = {n: scaled(im, f * rs.get(n, 1)) for n, (_, im, _) in zip(sh['figures'], figs)}       # THE RULER'S RESCALE (keys.json, `rescale`; ruler.py): a key the ruler found more than 3 percent off the first riding key is cut at its sheet's factor times the factor named
        boxes = {n: box for n, (box, _, _) in zip(sh['figures'], figs)}
        air, over = sh.get('inTheAir', []), sh.get('over', {})
        standing = [n for n in sh['figures'][1:] if n not in air and n not in over and n != 'unused']
        y_low = boxes['yardstick'][3] + was['footOverLowestPaint'] * was['scale'] / got['yardstickFactor']     # the line under the yardstick, sheet px
        ground = float(np.median([boxes[n][3] for n in standing])) if standing else y_low
        place = {'yardstick': (round(c0[0] + got['yardstickOff'][0] / was['scale']), round(c0[1] + got['yardstickOff'][1] / was['scale']))}   # where the run's figure stands
        todo = [n for n in sh['figures'][1:] if n != 'unused']                 # a figure named `unused` is cut as no key
        mass = lambda im: float(np.where(np.asarray(im)[..., 3] > ALPHA_MIN)[1].mean())          # the middle column of a picture's paint
        run_mid = c0[0] + mass(ref) / was['scale']                        # the run's figure's, on the canvas
        while todo:
            n = todo.pop(0)
            im = pics[n]
            if n in over:
                if over[n] not in place:
                    todo.append(n); continue
                bx, by = place[over[n]]
                place[n] = (bx + got['over'][n][1], by + got['over'][n][2])
                if n in sh.get('planted', []):                            # its hooves are planted: across by the fit, down by its own lowest paint on the line
                    place[n] = (place[n][0], round(cv['footY'] - im.height))
            else:
                ox = round(run_mid - mass(im))
                up = index[bk['inTheAirAs']]['overLine'] if n in air else 0
                place[n] = (ox, round(cv['footY'] - up - im.height))
        also = sh.get('yardstickAlso')                                    # the yardstick is a key too (a loop of two keys from ONE take: the yardstick and a step from it)
        if also:
            pics[also], boxes[also] = pics['yardstick'], boxes['yardstick']
            place[also] = (place['yardstick'][0], round(cv['footY'] - pics[also].height) if also in sh.get('planted', []) else place['yardstick'][1])
        for n in sh['figures'][1:] + ([also] if also else []):
            if n == 'unused':
                continue
            ox, oy = place[n]
            low = oy + pics[n].height
            if low > cv['footY']:
                oy -= low - cv['footY']                                   # never under the line
            write(n, pics[n], (ox, oy), sh['sheet'], boxes[n], round(f * rs.get(n, 1), 4),
                  {'layer': 'whole', 'overLine': cv['footY'] - (oy + pics[n].height), **({'rescaledByTheRuler': rs[n]} if n in rs else {}),
                   **({'laidOver': over[n]} if n in over else {}), **({'inTheAir': True} if n in air else {})})
        report[sh['sheet']] = {'factor': f, 'yardstickFactor': got['yardstickFactor'], 'yardstickCost': got['yardstickCost'],
                               'groundOfItsStandingKeys': round(ground, 1), 'groundUnderItsYardstick': round(y_low, 1),
                               'standingKeysLowestPaint': {n: boxes[n][3] for n in standing},
                               'passedIn': was['file']}
    return report


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    lay_ = spec['layers']
    os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
    takes = {}
    btw = lay_['under'].get('between')
    more = lay_['over'].get('more', [])
    for sheet in (lay_['under']['sheet'], lay_['over']['sheet'], lay_['wholeGallop']['sheet']) + ((btw['sheet'],) if btw else ()) + tuple(m['sheet'] for m in more):
        takes[sheet] = figures(Image.open(os.path.join(HERE, 'original', sheet)).convert('RGBA'))
    if btw and len(takes[btw['sheet']]) != len(btw['figures']):
        stop(f"{btw['sheet']} holds {len(takes[btw['sheet']])} figures, keys.json names {len(btw['figures'])}")
    for m in more:
        if len(takes[m['sheet']]) != len(m['figures']):
            stop(f"{m['sheet']} holds {len(takes[m['sheet']])} figures, keys.json names {len(m['figures'])}")
    for part in ('under', 'over', 'wholeGallop'):
        if len(takes[lay_[part]['sheet']]) != len(lay_[part]['figures']):
            stop(f"{lay_[part]['sheet']} holds {len(takes[lay_[part]['sheet']])} figures, keys.json names {len(lay_[part]['figures'])}")
    fit = measure(spec, takes)
    if fit['boarsWidthApart'] > lay_['sameWithin']:
        stop(f"the boar-alone sheet's boars are {fit['boarsWidthApart']:.3f} apart in width from the whole gallop's: not the same scale")
    fb, fr = fit['boar']['factor'], fit['rider']['factor']
    index = {}

    # UNDER: the boar. Its trunk on one column; down, by its hooves.
    boars = takes[lay_['under']['sheet']]
    names_b = lay_['under']['figures']
    pic, trunk_y, height, factor_of, sheet_of, boxes = {}, {}, {}, {}, {}, {}
    rows = [(name, im, fit['trunk'][str(i)], fb, lay_['under']['sheet'], box) for i, (name, (box, im, _)) in enumerate(zip(names_b, boars))]
    if btw:
        f2 = fit['between']['factor']
        if max(abs(e / f2 - 1) for e in fit['between']['eachFactor']) > lay_['sameWithin']:
            stop(f"the in-between sheet's boars are not one size: their factors {fit['between']['eachFactor']}")
        rows += [(name, im, fit['between']['trunk'][str(i)], f2, btw['sheet'], box) for i, (name, (box, im, _)) in enumerate(zip(btw['figures'], takes[btw['sheet']]))]
    for name, im, (tx, ty, _), f_, sheet, box in rows:
        if name == 'unused':
            continue
        pic[name] = scaled(im, f_)
        trunk_y[name] = (tx, ty)
        height[name] = pic[name].height
        factor_of[name], sheet_of[name], boxes[name] = f_, sheet, box
    keys_b = sorted(pic, key=lambda n: int(n.rsplit('-', 1)[1]))        # the loop's order
    if [int(n.rsplit('-', 1)[1]) for n in keys_b] != list(range(1, len(keys_b) + 1)):
        stop(f'the boar\'s keys are not numbered from 1 without a gap: {keys_b}')
    # in the trunk's own frame (every trunk on key 1's): key n's corner at trunk_y[n]; its lowest hoof at ty + h.
    drop = {n: -(trunk_y[n][1] + height[n]) for n in keys_b}             # how far the frame goes down so that its lowest hoof meets the line (y = 0)
    anchors = lay_['under']['planted']                                   # the keys that stand on the line whatever the others do
    at = [keys_b.index(n) for n in anchors]
    bob = {}
    for i, n in enumerate(keys_b):
        if n in anchors:
            bob[n] = drop[n]
            continue
        b = max(at, key=lambda a: ((a - i) % len(keys_b)) if a != i else -1)      # the anchor before it in the loop
        a = min(at, key=lambda a: (a - i) % len(keys_b))                          # the anchor after it
        span, gone = (a - b) % len(keys_b) or len(keys_b), (i - b) % len(keys_b)
        path = drop[keys_b[b]] + (drop[keys_b[a]] - drop[keys_b[b]]) * gone / span
        bob[n] = min(path, drop[n])                                      # on the straight path between its two anchors, and never under the line
    planted = [n for n in keys_b if bob[n] == drop[n]]
    first = names_b[0]
    x1 = cv['footX'] - pic[first].width / 2                              # key 1's own middle on the anchor's column
    place = {}
    for n in keys_b:
        ox = round(x1 + trunk_y[n][0])
        oy = round(cv['footY'] + trunk_y[n][1] + bob[n])
        place[n] = (ox, oy)
        low = oy + height[n]
        if n in anchors and low != cv['footY']:
            stop(f'{n}: its lowest hoof is at row {low}, the line is {cv["footY"]}')
        if low > cv['footY'] + 1:
            stop(f'{n}: its paint reaches under the line (row {low})')
    mean_bob = sum(bob[n] for n in keys_b) / len(keys_b)

    # OVER: the rider, where the approved body holds it over the boar, the boar's trunk at the middle of its bob.
    riders = takes[lay_['over']['sheet']]
    rs_ = spec.get('rescale', {})
    names_r = lay_['over']['figures']
    rx, ry = fit['rider']['onApproved']
    wx, wy = fit['boar']['wholeOnApproved']
    hx, hy = fit['boar']['aloneOnWhole']
    rel = (rx - wx - hx, ry - wy - hy)                                   # the rider's first key's corner from boar key 1's corner, trunk frame
    base = (x1 + rel[0], cv['footY'] + rel[1] + mean_bob)
    rider_rows = [(name, box, im, loose, fit['chest'][str(i)], fr, lay_['over']['sheet']) for i, (name, (box, im, loose)) in enumerate(zip(names_r, riders))]
    # THE JUDGE OF A FURTHER RIDER SHEET'S EVENNESS: the chest's fit finds the KEPT rider sheet's own figures (cut with one
    # factor since FOX 3) this far from their middle; a further sheet may be no more uneven by the same measure.
    kept = measure_more(spec, takes, {'sheet': lay_['over']['sheet']}, fr)
    uneven = max(abs(e / kept['factor'] - 1) for e in kept['eachFactor'])
    spread = {lay_['over']['sheet']: round(uneven, 4)}
    for m in more:
        fm = measure_more(spec, takes, m, fr)
        spread[m['sheet']] = round(max(abs(e / fm['factor'] - 1) for e in fm['eachFactor']), 4)
        if spread[m['sheet']] > uneven:
            stop(f"{m['sheet']}: its riders lie {spread[m['sheet']]:.3f} from their middle size, the kept rider sheet's {uneven:.3f}: their factors {fm['eachFactor']}")
        rider_rows += [(name, box, im, loose, fm['chest'][str(i)], fm['factor'], m['sheet']) for i, (name, (box, im, loose)) in enumerate(zip(m['figures'], takes[m['sheet']]))]
    spill = lay_['over'].get('looseBeside', {})                          # a key whose own act throws loose things beside the coins (the caltrops)
    riders_named = set()
    for name, box, im, loose, (ex, ey, _), f_, sheet in rider_rows:
        if name == 'unused':
            continue
        if name in pic:
            stop(f'{name} is named on two sheets')
        pic[name] = scaled(im, f_)
        place[name] = (round(base[0] + ex), round(base[1] + ey))
        index[name] = {}
        if name in rs_:
            # THE RULER'S RESCALE of a rider key: about the middle of its lowest line (his seat on the boar), so that the
            # seam with the boar stays where the chest's fit set it
            was_ = pic[name]
            pic[name] = scaled(im, f_ * rs_[name])
            place[name] = (place[name][0] + round((was_.width - pic[name].width) / 2), place[name][1] + was_.height - pic[name].height)
            index[name]['rescaledByTheRuler'] = rs_[name]
            f_ = round(f_ * rs_[name], 4)
        riders_named.add(name)
        factor_of[name], sheet_of[name], boxes[name] = f_, sheet, box

    coins = lay_.get('coins')                                           # the coins taken out of the keys and named for the laying
    foot = (cv['footX'], cv['footY'])
    coin = None
    canv, beside = {}, {}                                                # `beside-<name>`: a figure cut as a key is, written to beside/ and no key of the part: a choice shown beside a key on a sheet
    for old in os.listdir(os.path.join(HERE, 'beside')) if os.path.isdir(os.path.join(HERE, 'beside')) else []:
        _removes_nothing(os.path.join(HERE, 'beside', old))
    for n, (ox, oy) in place.items():
        im = pic[n]
        idx, sub = (beside, 'beside') if n.startswith('beside-') else (index, 'keys')
        if n in index and idx is beside: beside[n] = index.pop(n)
        if ox < 0 or oy < 0 or ox + im.width > cv['width'] or oy + im.height > cv['height']:
            stop(f'{n}: does not fit the canvas ({ox},{oy},{im.width},{im.height})')
        c = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
        c.paste(im, (ox, oy))
        # dust: a loose fleck of fewer than DUST px of paint (the scaling's own, at a figure's rim) is taken out, and counted
        px = np.asarray(c).copy()
        lab, k = ndimage.label(px[..., 3] > ALPHA_MIN)
        small = [i for i, v in enumerate(ndimage.sum(px[..., 3] > ALPHA_MIN, lab, range(1, k + 1)), 1) if v < DUST]
        if small:
            px[np.isin(lab, small)] = 0
            c = Image.fromarray(px, 'RGBA')
        idx.setdefault(n, {})['dustTakenOut'] = len(small)
        c0 = c                                                           # the key with its coins, as the take holds it
        if n in riders_named:
            # the loose pieces are counted on the WRITTEN key (the pieces of paint less the body), not on the take:
            # the take's count joins a coin that hangs near the chest to the body
            loose = k - len(small) - 1
            if loose > lay_['over']['coinsAtMost'] + spill.get(n, 0):
                stop(f"{n}: {loose} loose pieces, keys.json allows {lay_['over']['coinsAtMost']} coins and {spill.get(n, 0)} beside them")
            if coins and n in coins['keptPainted']:
                idx[n].update({'coins': [], 'paintedSpray': True})
            elif coins:
                px, places, gone, loose, cleared = take_coins(px, coins, foot)
                if loose > spill.get(n, 0):
                    stop(f"{n}: {loose} loose pieces are left that are not gold, and keys.json names {spill.get(n, 0)} beside its coins")
                c = Image.fromarray(px, 'RGBA')
                idx[n].update({'coins': places, 'coinsTakenOut': gone})
                if n == coins['cutFrom']:
                    # THE ONE COIN OF THE LAYER: this key's own loose coin, with its rim, where it hung on the canvas: a key
                    # of its own (the set `set` of keys.json), laid by its own anchor, the middle of its paint
                    if gone != 1 or len(places) != 1:
                        stop(f"{n}: the coin's key is cut from a key of ONE loose coin; this one holds {len(places)} in {gone} pieces")
                    alone = np.asarray(c0).copy()
                    alone[~cleared[0]] = 0
                    ys, xs = np.where(cleared[0])
                    coin = f"{coins['set']}-1"
                    if coin in index:
                        stop(f'{coin} is named twice')
                    Image.fromarray(alone, 'RGBA').save(os.path.join(HERE, 'keys', coin + '.png'), optimize=True)
                    index[coin] = {'dustTakenOut': 0, 'loose': 0, 'coins': [], 'sheet': 'original/' + sheet_of[n],
                                   'sheetSha256': sha(os.path.join(HERE, 'original', sheet_of[n])), 'sheetBox': list(boxes[n]), 'factor': factor_of[n],
                                   'box': [int(xs.min()), int(ys.min()), int(xs.max() - xs.min()) + 1, int(ys.max() - ys.min()) + 1],
                                   'layer': 'coin', 'cutFrom': n, 'anchor': [round(places[0][0] + foot[0], 1), round(places[0][1] + foot[1], 1)]}
            idx[n]['loose'] = loose
        elif coins and idx is index:
            idx[n]['coins'] = []                                         # the boar's layer hangs none
        os.makedirs(os.path.join(HERE, sub), exist_ok=True)
        c.save(os.path.join(HERE, sub, n + '.png'), optimize=True)
        canv[n] = np.asarray(c)[..., 3] > ALPHA_MIN
        path = os.path.join(HERE, 'original', sheet_of[n])
        idx.setdefault(n, {}).update({'sheet': 'original/' + sheet_of[n], 'sheetSha256': sha(path), 'sheetBox': list(boxes[n]),
                                        'factor': factor_of[n], 'box': [ox, oy, im.width, im.height],
                                        'layer': 'under' if n in keys_b else 'over'})
        if n in keys_b:
            index[n]['overLine'] = cv['footY'] - (oy + im.height)        # how far its lowest paint hangs over the anchor's line
    # THE BAKED CLIPS, after the two layers (they are cut from the run's own keys' size)
    baked_report = {}
    if lay_.get('baked'):
        allow = lay_['baked'].get('looseAtMost', {})
        taken_out = lay_['baked'].get('looseTakenOut', [])               # the baked keys that keep no loose piece at all

        def write(n, im, corner, sheet, box, f_, extra):
            ox, oy = corner
            if n in index:
                stop(f'{n} is named twice')
            if ox < 0 or oy < 0 or ox + im.width > cv['width'] or oy + im.height > cv['height']:
                stop(f'{n}: does not fit the canvas ({ox},{oy},{im.width},{im.height})')
            c = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            c.paste(im, (ox, oy))
            px = np.asarray(c).copy()
            lab, k = ndimage.label(px[..., 3] > ALPHA_MIN)
            small = [i for i, v in enumerate(ndimage.sum(px[..., 3] > ALPHA_MIN, lab, range(1, k + 1)), 1) if v < DUST]
            if small:
                px[np.isin(lab, small)] = 0
                c = Image.fromarray(px, 'RGBA')
            loose = k - len(small) - 1
            most = allow.get(n, lay_['over']['coinsAtMost'])
            if loose > most:
                stop(f'{n}: {loose} loose pieces, keys.json allows {most}')
            taken, hazed = 0, 0
            if n in taken_out and loose:
                # THE LOOSE PIECES TAKEN OUT (keys.json, `looseTakenOut`): every piece of paint but the largest, the
                # body, with its own faint rim (the pixels of any cover that hang together with it and not with the body)
                paint = px[..., 3] > ALPHA_MIN
                lab, k = ndimage.label(paint)
                body = 1 + int(np.argmax(ndimage.sum(paint, lab, range(1, k + 1))))
                rims, _ = ndimage.label(px[..., 3] > 0)
                gone = np.isin(rims, np.unique(rims[paint & (lab != body)]))
                if (gone & (lab == body)).any():
                    stop(f"{n}: a loose piece's faint rim runs into the body's; it is not taken out by this rule")
                # THE HAZE: the flecks of the faintest cover that hang together with no paint at all (the take's own
                # leavings in the air). While the coins were the key's farthest paint no reader met them; with the
                # coins gone they are the key's farthest pixels, of a cover the pack clears, and the reader of the
                # tops stops on such a key (src/world/bodies/big/tops.mjs, `read`). They go with the coins.
                haze = (px[..., 3] > 0) & ~np.isin(rims, np.unique(rims[paint]))
                px[gone | haze] = 0
                c = Image.fromarray(px, 'RGBA')
                taken, loose, hazed = loose, 0, int(haze.sum())
                if ndimage.label(px[..., 3] > ALPHA_MIN)[1] != 1:
                    stop(f'{n}: more than the body is left after its loose pieces were taken out')
            said = {'coins': []}
            if coins and n in coins['keptPainted']:
                said['paintedSpray'] = True
            elif coins and n not in taken_out:
                px, places, gone, loose, _ = take_coins(px, coins, foot)
                if loose:
                    stop(f'{n}: {loose} loose pieces are left that are not gold')
                c = Image.fromarray(px, 'RGBA')
                said = {'coins': places, 'coinsTakenOut': gone}
            c.save(os.path.join(HERE, 'keys', n + '.png'), optimize=True)
            index[n] = {'dustTakenOut': len(small), 'loose': loose, **({'looseTakenOut': taken, 'hazeTakenOutPx': hazed} if n in taken_out else {}), **(said if coins else {}),
                        'sheet': 'original/' + sheet, 'sheetSha256': sha(os.path.join(HERE, 'original', sheet)),
                        'sheetBox': list(box), 'factor': f_, 'box': [ox, oy, im.width, im.height], **extra}

        baked_report = baked(spec, index, write)
    for old in os.listdir(os.path.join(HERE, 'keys')):                   # a key of an earlier cut that keys.json names no more
        if old.endswith('.png') and old[:-4] not in index:
            _removes_nothing(os.path.join(HERE, 'keys', old))
    said = {}
    if coins:
        if coin is None:
            stop(f"keys.json cuts the coin from {coins['cutFrom']}, which is no key of the rider's layer")
        before = [n for n, e in index.items() if any(x >= 0 for x, _ in e.get('coins', []))]
        if before:
            stop(f'a coin hangs before the anchor in {before}: the word of the side would be false')
        said = {'coins': {
            'set': coins['set'], 'frame': coin, 'edge': 'edge-' + coin, 'anchor': index[coin]['anchor'],
            'cutFrom': coins['cutFrom'], 'keptPainted': coins['keptPainted'],
            'side': ('behind: the keys face right and every coin hangs to the left of the part\'s anchor (x below 0), behind the chest; '
                     'mirrored, they go with the fox\'s layer'),
            'how': ("Made by cut-keys.py from keys.json (layers.coins). `set`: the clip of ONE key that holds the coin; `frame`, `edge`: that key's "
                    "frame of part.json and its edge, a layer cut on the body's canvas and hung by `anchor` (canvas px: the middle of the coin's "
                    "paint where it hung in `cutFrom`), as the Brigand Quarrelmaster's crossbow is. Each key's `coins` lists where its coins hung as painted: "
                    "the coin's middle in canvas px from the part's anchor, x to the right, y down the screen; a key with an empty list hangs none. "
                    "`keptPainted`: the keys that keep their painted spray (`paintedSpray` on the key); nothing is hung over them."),
        }}
    json.dump({'canvas': cv, 'riderSheetsUnevenByTheChestFit': spread, 'bakedSheets': baked_report, 'keys': index, 'beside': beside, **said}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)

    # layers.json: the seat and where it rides
    r_first = next(n for n in names_r if n != 'unused')
    b_mid = np.roll(canv[first], round(mean_bob - bob[first]), axis=0)   # boar key 1 with its trunk at the middle of the bob
    both = canv[r_first] & b_mid
    if not both.any():
        stop('the rider and the boar share no paint: the rider does not sit on it')
    ys, xs = np.where(both)
    seat = [round(float(xs.mean()), 1), round(float(ys.mean()), 1)]
    follows = lay_['riderFollows']
    saddle = {n: [seat[0], round(seat[1] + follows * (bob[n] - mean_bob), 1)] for n in keys_b}
    back = {n: [seat[0], round(seat[1] + (bob[n] - mean_bob), 1)] for n in keys_b}
    layers = {
        'over': lay_['over']['clipPrefix'], 'under': lay_['under']['clip'], 'seat': seat, 'saddle': saddle,
        'back': back, 'riderFollows': follows,
        'ridePlay': lay_['over']['ridePlay'],
        'how': ("Canvas px of keys.json's canvas, measured by cut-keys.py. `seat`: the middle of the paint that the rider's first key and the boar's first key share, "
                "the boar's trunk at the middle of its rise and fall; every rider key is cut with its chest laid over the first key's, so the point is one for all of them. "
                "`saddle`: where the seat rides over each boar key, the seat moved by `riderFollows` of that key's trunk's rise and fall (the lead, Dec 5, 2026, 4:27 AM MT: "
                "`let the rider's layer ride a smooth saddle path of a pixel or two`). `back`: the trunk's whole rise and fall at each key, for the reader; the boar's "
                "trunk lies on one column in every key, so the points differ down only. The boar's planted keys stand with their own lowest hoof on the anchor's line."),
    }
    layers['how'] += (" `ridePlay`: the order the riding clip's keys are played in through one turn of the boar's loop, each as long as the next.")
    for k in layers['ridePlay']:
        if f"{lay_['over']['clipPrefix']}-ride-{k}" not in pic: stop(f'ridePlay names key {k}, which the riding clip does not hold')
    json.dump(layers, open(os.path.join(HERE, 'layers.json'), 'w'), indent=1)
    print(len(index), 'keys written;', len(beside), 'beside; boar factor', fb, 'rider factor', fr, '; trunk bob (canvas px)', {n: round(bob[n] - mean_bob, 1) for n in keys_b},
          '; seat', seat, '; lowest paint over the line', {n: cv['footY'] - (place[n][1] + height[n]) for n in keys_b}, '; on the line', planted)


if __name__ == '__main__':
    main()
