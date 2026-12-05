#!/usr/bin/env python3
"""Cuts the sheets the picture tool returned (original/, bytes untouched) into one file a key (keys/), and writes
layers.json: THE TWO LAYERS OF THE RUN (the card's l.159 `Painted apart`; the lead's ruling of Dec 5, 2026, 4:27 AM MT;
the giants' painter's mail of 4:17 AM for the names and the file's shape).

  python3 assets-src/body-la1-fox-plunder-rider/cut-keys.py          from the repo's root

UNDER, clip `move`: the boar whole with its harness and an empty saddle (move-1 gathered, move-2 hind push, move-3
stretched, move-4 fore landing). OVER, the `rider-` keys: the fox with the chest, the cloak, the tail and the coins.
Both on the one canvas and the one anchor of keys.json. No colour is changed, nothing is painted in, nothing is
stretched: a figure is scaled by its layer's one factor and set down.

WHAT IS MEASURED, AND HOW (written to keys/fit.json; made again only when a sheet's sha256 changes):
  the rider's factor   the take's figure 1 (asked as the approved rider without the boar) laid over the APPROVED body
                       (passed-in/) at the size and place at which its top share differs least: the fox, the cloak
                       and the chest are then exactly as large as on the approved picture, whose height is the
                       part's size (keys.json, reference.heightPx).
  the boar's factor    the kept whole gallop's gathered key (original/t4_move.png, figure 1) laid over the approved
                       body the same way, whole; the boar's sheet is that sheet redrawn in place without the rider
                       (the two sheets' boars are found to stand within `sameWithin` of each other's width, else
                       it stops).
  the trunk            each boar key laid over boar key 1 where their upper half (back, saddle, head) differs least:
                       how far the trunk lies across and down from key to key. ACROSS the trunk is held on one
                       column (the legs go round under it). DOWN: a PLANTED key (keys.json, `planted`) stands with
                       its own lowest hoof on the anchor's line; a key in FLIGHT carries its trunk at the mean of the
                       planted keys' trunks (PICK: the bob is then one even rise and fall a turn).
  the rider on the boar  where the approved body holds them: the rider's place on the approved picture, the whole
                       gathered key's place on it, and the boar-alone key 1's place against that whole key (their
                       heads, the right share of the lower half, laid over each other).
  rider key to rider key  each rider figure laid over figure 1 where the chest (the left share) differs least, so the
                       chest and the seat do not jump from key to key.
  the seat, the saddle  `seat`: the middle of the paint the rider's first key and the boar's first key share, with the
                       boar's trunk at the middle of its rise and fall: ONE canvas point for every rider key.
                       `saddle`: where that point rides over each boar key: the seat moved down by `riderFollows`
                       (keys.json) of the trunk's own rise and fall at that key (the lead: `a smooth saddle path of
                       a pixel or two`). `back` (beside it, for the reader): the trunk's whole rise and fall.
It stops (exit 1) when a sheet does not hold the figures named, when a key leaves the canvas, when a rider key
holds more loose coins than keys.json allows, or when a planted key's hoof is not on the line.
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 24      # paint is alpha over this
GAP_MIN = 6         # a fleck this near a figure belongs to it
SMALL = 0.08        # a piece under this share of the largest is no figure of its own


def stop(why):
    print('NOT CUT:', why, file=sys.stderr)
    sys.exit(1)


def figures(im):
    """The figures of a take, left to right: the pieces of paint that hang together; a small loose piece (a coin)
    goes to the figure nearest to it. Returns (box on the sheet, picture with the others' paint cleared)."""
    px = np.asarray(im)
    a = px[..., 3] > ALPHA_MIN
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=GAP_MIN // 2))
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    big = [i + 1 for i in range(n) if sizes[i] >= SMALL * sizes.max()]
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


def measure(spec, takes):
    """The fits. Slow (a minute or two), so kept in keys/fit.json with the sheets' sha256 and made again when one changes."""
    fit_path = os.path.join(HERE, 'keys', 'fit.json')
    lay_ = spec['layers']
    files = {n: sha(os.path.join(HERE, 'original', n)) for n in (lay_['under']['sheet'], lay_['over']['sheet'], lay_['wholeGallop']['sheet'])}
    files[spec['reference']['file']] = sha(os.path.join(HERE, spec['reference']['file']))
    asked = {'files': files, 'search': lay_['search']}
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


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    lay_ = spec['layers']
    os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
    takes = {}
    for sheet in (lay_['under']['sheet'], lay_['over']['sheet'], lay_['wholeGallop']['sheet']):
        takes[sheet] = figures(Image.open(os.path.join(HERE, 'original', sheet)).convert('RGBA'))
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
    pic, trunk_y, height = {}, {}, {}
    for i, (name, (box, im, _)) in enumerate(zip(names_b, boars)):
        pic[name] = scaled(im, fb)
        tx, ty, _ = fit['trunk'][str(i)]
        trunk_y[name] = (tx, ty)
        height[name] = pic[name].height
    planted = lay_['under']['planted']
    # in the trunk's own frame (every trunk on key 1's): key n's corner at trunk_y[n]; its lowest hoof at ty + h.
    drop = {n: -(trunk_y[n][1] + height[n]) for n in planted}            # how far the frame goes down so that hoof meets the line (y = 0)
    mid = sum(drop.values()) / len(drop)
    bob = {}
    for n in names_b:
        if n == 'unused':
            continue
        bob[n] = drop[n] if n in planted else mid
    first = names_b[0]
    x1 = cv['footX'] - pic[first].width / 2                              # key 1's own middle on the anchor's column
    keys_b = [n for n in names_b if n != 'unused']
    place = {}
    for n in keys_b:
        ox = round(x1 + trunk_y[n][0])
        oy = round(cv['footY'] + trunk_y[n][1] + bob[n])
        place[n] = (ox, oy)
        low = oy + height[n]
        if n in planted and low != cv['footY']:
            stop(f'{n}: its lowest hoof is at row {low}, the line is {cv["footY"]}')
        if n not in planted and low >= cv['footY']:
            stop(f'{n}: a key in flight reaches the line (row {low})')
    mean_bob = sum(bob[n] for n in keys_b) / len(keys_b)

    # OVER: the rider, where the approved body holds it over the boar, the boar's trunk at the middle of its bob.
    riders = takes[lay_['over']['sheet']]
    names_r = lay_['over']['figures']
    rx, ry = fit['rider']['onApproved']
    wx, wy = fit['boar']['wholeOnApproved']
    hx, hy = fit['boar']['aloneOnWhole']
    rel = (rx - wx - hx, ry - wy - hy)                                   # the rider's first key's corner from boar key 1's corner, trunk frame
    base = (x1 + rel[0], cv['footY'] + rel[1] + mean_bob)
    for i, (name, (box, im, loose)) in enumerate(zip(names_r, riders)):
        if name == 'unused':
            continue
        if loose > lay_['over']['coinsAtMost']:
            stop(f"{name}: {loose} loose pieces (coins), keys.json allows {lay_['over']['coinsAtMost']}")
        pic[name] = scaled(im, fr)
        ex, ey, _ = fit['chest'][str(i)]
        place[name] = (round(base[0] + ex), round(base[1] + ey))
        index[name] = {'coins': loose}

    sheet_of = {n: lay_['under']['sheet'] for n in keys_b}
    sheet_of.update({n: lay_['over']['sheet'] for n in names_r if n != 'unused'})
    boxes = {n: b for n, (b, _, _) in zip(names_b, boars)}
    boxes.update({n: b for n, (b, _, _) in zip(names_r, riders)})
    canv = {}
    for n, (ox, oy) in place.items():
        im = pic[n]
        if ox < 0 or oy < 0 or ox + im.width > cv['width'] or oy + im.height > cv['height']:
            stop(f'{n}: does not fit the canvas ({ox},{oy},{im.width},{im.height})')
        c = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
        c.paste(im, (ox, oy))
        c.save(os.path.join(HERE, 'keys', n + '.png'), optimize=True)
        canv[n] = np.asarray(c)[..., 3] > ALPHA_MIN
        path = os.path.join(HERE, 'original', sheet_of[n])
        index.setdefault(n, {}).update({'sheet': 'original/' + sheet_of[n], 'sheetSha256': sha(path), 'sheetBox': list(boxes[n]),
                                        'factor': fb if n in keys_b else fr, 'box': [ox, oy, im.width, im.height],
                                        'layer': 'under' if n in keys_b else 'over'})
    json.dump({'canvas': cv, 'keys': index}, open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)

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
        'how': ("Canvas px of keys.json's canvas, measured by cut-keys.py. `seat`: the middle of the paint that the rider's first key and the boar's first key share, "
                "the boar's trunk at the middle of its rise and fall; every rider key is cut with its chest laid over the first key's, so the point is one for all of them. "
                "`saddle`: where the seat rides over each boar key, the seat moved by `riderFollows` of that key's trunk's rise and fall (the lead, Dec 5, 2026, 4:27 AM MT: "
                "`let the rider's layer ride a smooth saddle path of a pixel or two`). `back`: the trunk's whole rise and fall at each key, for the reader; the boar's "
                "trunk lies on one column in every key, so the points differ down only. The boar's planted keys stand with their own lowest hoof on the anchor's line."),
    }
    json.dump(layers, open(os.path.join(HERE, 'layers.json'), 'w'), indent=1)
    print(len(place), 'keys written; boar factor', fb, 'rider factor', fr, '; trunk bob (canvas px)', {n: round(bob[n] - mean_bob, 1) for n in keys_b},
          '; seat', seat, '; lowest paint over the line', {n: cv['footY'] - (place[n][1] + height[n]) for n in keys_b})


if __name__ == '__main__':
    main()
