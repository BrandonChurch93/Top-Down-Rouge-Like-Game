"""THE THIRD TAKE of panel.frame, beside the first and the second (make.py makes and checks all three).

Asked by the kit builder on the readers' one list (Dec 9, 2026): the runs of the second take are a smooth paler
band beside corners of cracked stone, the gold line steps in tone at the corner's slant, the runs stand further
out and thinner than the record's, the right run's gold is darker than the left's, the top run paler than the
sides. What this take does about each:

  THE STONE OF A RUN is the approved sheet's own rail, px for px of the one scale, and no median and no blur: each
  run is laid from its two corners inward (the same px the corner itself is cut from, so the grain runs on
  through the slice line), and where two lays meet in the run they are crossed over `seam` px with the grain's
  strength kept (what each holds over the rail's cross-section is added and divided by the root of the squared
  shares, not averaged down). The top run, whose middle the seal and the leaves cover, takes a third piece of its
  own clear rail between the two.
  THE GOLD LINE and the dark lines beside it are the rail's ONE cross-section in a run, as in the first take; the
  line is then found as ONE shape through runs and corners (the gold px joined to the middle of each run's
  line: a boss or a vein of the stone is not of it), made as wide as the kept picture's, and joined with a band
  of that one width along the line's own middle (in a corner, the straight line closest to the px of its slant),
  which fills the flecks of light the sheet's line holds. The shape is painted in one ramp from its rim to its
  core by how far a px stands inside it: the same two colours on every run and through every slant.
  THE PLACE AND THE WIDTH: one scale, larger than the first take's, and each side moved in by its own px
  (`in`), so each rail begins where the kept picture's does, or a px further in where the sheet's rail is
  thinner than the kept one's; the plates still end inside their slices.
  THE TONE of the stone is moved rail by rail to the kept picture's own rail (the colours of the stone of the
  run's middle third at five shares), turned from one rail's to the next across each corner.

The cut (alpha) is made as the first take's is, on this take's scale and place: the same along a whole run and
through both slice lines. Every number stands in make.json under `third`; the kept picture's figures are measured
by `make.py --measure-kept` and stand there too. It reads no clock and no random number.

WHAT IT PROVES of its own picture, each a line of the report and a fault where it fails: the cut the same along a
run and through both slice lines; a slice line changes the stone by no more than the run's own lines do; the gold
line and its dark lines the same in every line of a run; the grain of each run a named share of the kept one's;
the window clear; the reach over the floor's inset; the gold of the four runs and the four corners of one tone.
A working picture: not finished before Brandon approves the look sample.

THE FOURTH TAKE (panel.frame.fourth.png; `take(M, 'fourth', cut)`; make.json's block `fourth`, which says what
stands in place of the third's numbers). Asked by the kit builder on the readers' one list of the third (Dec 9,
2026): the third is drawn inside the second's outline and its band is wider, and its right run carries blue-green
patches. The fourth is made as the third, with three things changed:
  THE CUT is the first and second take's, px for px: the first take's scale, place and fade, and make.py stops
  where one px of the alpha differs from either. So the outline, the plates and the band the kit reads on the
  picture are the second's.
  THE HUE of the stone is held inside what the sheet's own corners hold (see `hue` in take): the tone is moved
  colour by colour, and that turned patches of a run blue-green. Proven by a count: in no run do more stone px
  hold green above red than in its two corners (`green`).
  THE GOLD LINE's band lies about a px centre on every rail (the bottom rail's line is 2 px on this scale).
"""
import numpy as np
from PIL import Image

SIDES = ('left', 'top', 'right', 'bottom')


def step(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def strip_of(M, pic, side, reach):
    """-> the px of a rail's run of a picture (H, W, ...) as (lines along the run, px across from the edge, ...)."""
    l, t, r, b = M.SL['left'], M.SL['top'], M.W - M.SL['right'], M.H - M.SL['bottom']
    if side == 'left':
        return pic[t:b, :reach]
    if side == 'right':
        return pic[t:b, :M.W - reach - 1:-1]
    v = pic[:reach, l:r] if side == 'top' else pic[:M.H - reach - 1:-1, l:r]
    return v.transpose((1, 0) + tuple(range(2, v.ndim)))


def lay_strip(M, pic, side, v):
    """The inverse of strip_of: lays v into pic."""
    l, t, r, b = M.SL['left'], M.SL['top'], M.W - M.SL['right'], M.H - M.SL['bottom']
    reach = v.shape[1]
    if side == 'left':
        pic[t:b, :reach] = v
    elif side == 'right':
        pic[t:b, M.W - reach:] = v[:, ::-1]
    elif side == 'top':
        pic[:reach, l:r] = v.transpose((1, 0) + tuple(range(2, v.ndim)))
    else:
        pic[M.H - reach:, l:r] = v[:, ::-1].transpose((1, 0) + tuple(range(2, v.ndim)))


def line_row(M, mid, g):
    """-> (first, one past last) of the gold line of a rail's cross-section (reach, 4 of 0..255): the longest
    unbroken row of whole px that are bright and gold, as make.measure reads it."""
    on = (mid[:, 3] >= M.FULL - 0.5) & (mid[:, 0] >= g['bright']) & (mid[:, 0] - mid[:, 2] >= g['from'])
    best, at = (0, 0), None
    for i, x in enumerate(list(on) + [False]):
        if x and at is None:
            at = i
        if not x and at is not None:
            if i - at > best[1] - best[0]:
                best = (at, i)
            at = None
    if best[1] == best[0]:
        M.fail('third: a rail\'s cross-section holds no gold line')
    return best


def stone_to(M, mid, g, look):
    """-> the px across a rail where its stone ends: the darkest px of the `look` px before its gold line."""
    first = line_row(M, mid, g)[0]
    lo = max(first - look, 0)
    return lo + int(np.argmin(mid[lo:first, :3].sum(axis=1)))


def figures(M, px):
    """The figures of a picture (uint8 RGBA) this take is moved to or measured by, rail by rail: the colour of the
    stone of the run's middle third at each share; the rim and the core of its gold line; its gold line's px."""
    T = M.N['third']
    g = M.N['second']['gold']
    got = {}
    for side, v in M.strips(px).items():
        mid = np.median(v.astype(float), axis=0)
        to = stone_to(M, mid, g, T['stone']['look'])
        stone = v[:, :to]
        stone = stone[stone[..., 3] == M.FULL][:, :3]
        a, b = line_row(M, mid, g)
        line = v[:, a:b, :3].reshape(-1, 3).astype(float)
        light = line.sum(axis=1)
        order = np.argsort(light, kind='stable')
        n = len(order)
        got[side] = {
            'stone': [[int(x) for x in np.percentile(stone, q, axis=0, method='nearest')] for q in T['tone']['at']],
            'rim': [int(round(x)) for x in np.median(line[order[:max(n // 4, 1)]], axis=0)],
            'core': [int(round(x)) for x in np.median(line[order[n // 2:]], axis=0)],
            'line_px': b - a,
        }
    return got


def kept_block(M, px):
    """The figures of the kept picture (uint8 RGBA) as make.json holds them under third.kept."""
    got = figures(M, px)
    return {
        'stone': {s: got[s]['stone'] for s in SIDES},
        'rim': [int(round(np.mean([got[s]['rim'][c] for s in SIDES]))) for c in range(3)],
        'core': [int(round(np.mean([got[s]['core'][c] for s in SIDES]))) for c in range(3)],
        'line_px': {s: got[s]['line_px'] for s in SIDES},
        'grain': grains(M, px),
    }


def block(M, key):
    """-> the numbers of a take: make.json's block `third`, and for another take that block with what the take's
    own block says instead (one level down where both hold a block of that name, as `prove` and `gold`)."""
    T = dict(M.N['third'])
    if key != 'third':
        for k, v in M.N[key].items():
            T[k] = {**T[k], **v} if isinstance(v, dict) and isinstance(T.get(k), dict) else v
    T['name'] = key
    return T


def green(M, px, to):
    """-> for each run and each corner of a picture (uint8 RGBA), how many in a hundred of its stone px hold green
    above red: the blue-green patches a reader counted on the third take's right run. Stone: a whole px that is not
    gold as the gold line is read (second.gold), in a run before the rail's gold line (`to`), in a corner anywhere."""
    g = M.N['second']['gold']
    SL, W, H = M.SL, M.W, M.H
    l, t, r, b = SL['left'], SL['top'], W - SL['right'], H - SL['bottom']
    f = px.astype(int)
    stone = (f[..., 3] == M.FULL) & ~((f[..., 0] >= g['bright']) & (f[..., 0] - f[..., 2] >= g['from']))
    over = stone & (f[..., 1] > f[..., 0])
    parts = {'left run': (slice(t, b), slice(0, to['left'])), 'top run': (slice(0, to['top']), slice(l, r)),
             'right run': (slice(t, b), slice(W - to['right'], W)), 'bottom run': (slice(H - to['bottom'], H), slice(l, r)),
             'top left': (slice(0, t), slice(0, l)), 'top right': (slice(0, t), slice(r, W)), 'bottom left': (slice(b, H), slice(0, l)), 'bottom right': (slice(b, H), slice(r, W))}
    return {name: round(100.0 * float(over[ysl, xsl].sum()) / max(int(stone[ysl, xsl].sum()), 1), 2) for name, (ysl, xsl) in parts.items()}


def take(M, key='third', cut=None):
    """-> (the picture, uint8 (H, W, 4); the lines of its report). `cut`: the alpha of the picture whose cut this
    take must hold px for px, where its block names one (`cut_of`)."""
    N, T = M.N, block(M, key)
    W, H, SL, FULL = M.W, M.H, M.SL, M.FULL
    g = N['second']['gold']
    K = T['scale']
    P0 = N['source']['panel']
    P = {'left': P0['left'] - T['in']['left'] / K, 'top': P0['top'] - T['in']['top'] / K,
         'right': P0['right'] + T['in']['right'] / K, 'bottom': P0['bottom'] + T['in']['bottom'] / K}
    reach = N['rails']['reach']
    l, t, r, b = SL['left'], SL['top'], W - SL['right'], H - SL['bottom']
    run_of = {s: (r - l) if s in ('top', 'bottom') else (b - t) for s in SIDES}
    said = []
    keep = (M.K, M.P)
    M.K, M.P = K, P          # the first take's own cut and cross-section, on this take's scale and place
    try:
        src = M.source()
        sec = {s: M.rail(src, s, run_of[s]) for s in SIDES}
        corners = {name: M.corner(src, name) for name in N['corners']}
    finally:
        M.K, M.P = keep

    # the rails' ONE cross-section over the whole picture, as the first take lays it
    flat = {s: M.whole(sec[s][0], sec[s][1]) for s in SIDES}
    base = np.zeros((H, W, 4))
    base[:, :reach] = flat['left'][None, :, :]
    base[:, W - reach:] = flat['right'][None, ::-1, :]
    across = np.zeros((H, W, 4))
    across[:reach, :] = flat['top'][:, None, :]
    across[H - reach:, :] = flat['bottom'][::-1, None, :]
    base = M.over(across, base)
    base_a = base[..., 3]
    base_c = np.where(base_a[..., None] > 0, base[..., :3] / np.maximum(base_a[..., None], 1e-9), 0.0)

    # the sheet's own px, scaled once: the picture's px (0, 0) at the sheet's (x, y)
    def laid(x, y):
        return np.asarray(src.resize((W, H), Image.LANCZOS, box=(x, y, x + W / K, y + H / K))).astype(np.float64) / FULL

    xs = {'near': P['left'], 'far': P['right'] - W / K}
    ys = {'near': P['top'], 'far': P['bottom'] - H / K}
    q = {(ax, ay): laid(xs[ax], ys[ay]) for ax in xs for ay in ys}
    sheet = np.zeros((H, W, 3))
    sheet[:t, :l], sheet[:t, r:] = q['near', 'near'][:t, :l], q['far', 'near'][:t, r:]
    sheet[b:, :l], sheet[b:, r:] = q['near', 'far'][b:, :l], q['far', 'far'][b:, r:]
    ends_of = {'left': (('near', 'near'), ('near', 'far')), 'right': (('far', 'near'), ('far', 'far')),
               'top': (('near', 'near'), ('far', 'near')), 'bottom': (('near', 'far'), ('far', 'far'))}
    for side in SIDES:
        spec = T['runs'][side]
        n = run_of[side]
        pieces = []
        for p in spec['pieces']:
            if p['of'] in ('near', 'far'):
                pieces.append(strip_of(M, q[ends_of[side][0 if p['of'] == 'near' else 1]], side, reach))
            elif side in ('top', 'bottom'):
                # a piece of the rail's own clear length, laid on the run's px `px` alone: the sheet's x `at` stands
                # at the first of them, and the piece runs on from there, or back where it is mirrored
                u0, u1 = p['px']
                far = (u1 - u0) / K
                y = ys['near'] if side == 'top' else P['bottom'] - reach / K
                box = (p['at'] - far, y, p['at'], y + reach / K) if p.get('mirror') else (p['at'], y, p['at'] + far, y + reach / K)
                got = np.asarray(src.resize((u1 - u0, reach), Image.LANCZOS, box=box)).astype(np.float64) / FULL
                got = got[:, ::-1] if p.get('mirror') else got
                got = got if side == 'top' else got[::-1]
                whole_run = np.zeros((n, reach, 3))
                whole_run[u0:u1] = got.transpose(1, 0, 2)
                pieces.append(whole_run)
            else:
                M.fail(f'{T["name"]}: a piece of the sheet is laid on the top and bottom runs alone, not on the {side}')
        joins = spec['joins']
        if len(joins) != len(pieces) - 1:
            M.fail(f'{T["name"]}: the {side} run has {len(pieces)} pieces and {len(joins)} joins')
        u = np.arange(n) + 0.5
        ups = [step((u - (c - spec['seam'] / 2)) / spec['seam']) for c in joins]
        shares = [(ups[i - 1] if i > 0 else 1.0) * ((1.0 - ups[i]) if i < len(joins) else 1.0) for i in range(len(pieces))]
        mid = sec[side][0][None]
        over_it = sum(w[:, None, None] * (p - mid) for w, p in zip(shares, pieces))
        root = np.sqrt(sum(w * w for w in shares))
        lay_strip(M, sheet, side, np.clip(mid + over_it / root[:, None, None], 0.0, 1.0))

    # where a rail is stone (the sheet's own px) and where it is its cross-section (the gold line and its dark lines)
    stone = np.zeros((H, W))
    to = {}
    for side in SIDES:
        mid = np.concatenate([sec[side][0], sec[side][1][:, None]], axis=1) * FULL
        to[side] = stone_to(M, mid, g, T['stone']['look'])
        w = np.clip((to[side] - np.arange(reach)) / T['stone']['soft'], 0.0, 1.0)
        if side == 'left':
            stone[:, :reach] = np.maximum(stone[:, :reach], w[None, :])
        elif side == 'right':
            stone[:, W - reach:] = np.maximum(stone[:, W - reach:], w[None, ::-1])
        elif side == 'top':
            stone[:reach, :] = np.maximum(stone[:reach, :], w[:, None])
        else:
            stone[H - reach:, :] = np.maximum(stone[H - reach:, :], w[::-1, None])
    out = M.whole(base_c * (1.0 - stone[..., None]) + sheet * stone[..., None], base_a)

    f = T['fade']
    ends = {}
    for name, got in corners.items():
        h, w = got.shape[:2]
        wx = M.ramp(w, *f['along_top_and_bottom'])
        wy = M.ramp(h, *(f['down_top_corners'] if 'top' in name else f['up_bottom_corners']))
        xsl = slice(0, w) if 'left' in name else slice(W - w, W)
        ysl = slice(0, h) if 'top' in name else slice(H - h, H)
        if 'right' in name:
            wx = wx[::-1]
        if 'bottom' in name:
            wy = wy[::-1]
        k = np.minimum(wx[None, :], wy[:, None])[..., None]
        own = M.whole(sheet[ysl, xsl], got[..., 3])
        ends[name] = M.plate_ends(got[..., 3], base_a[ysl, xsl], wx, wy, name)
        out[ysl, xsl] = own * k + out[ysl, xsl] * (1.0 - k)
    a = out[..., 3]
    a = np.where(a < 0.5 / FULL, 0.0, a)
    rgb = np.where(a[..., None] > 0, out[..., :3] / np.maximum(a[..., None], 1e-9), 0.0)
    if T.get('cut_of'):
        # the cut is another take's, px for px: this take's own cut, made the same way on the same scale and place,
        # must BE it (nothing is cut to fit: a take that draws another outline stops here)
        own_cut = np.rint(np.clip(a, 0.0, 1.0) * FULL).astype(np.uint8)
        if cut is None or cut.shape != own_cut.shape:
            M.fail(f'{T["name"]}: the cut of the {T["cut_of"]} take was not handed in')
        if not (own_cut == cut).all():
            M.fail(f'{T["name"]}: the cut differs from the {T["cut_of"]} take\'s in {int((own_cut != cut).sum())} px')
        said.append(f'the cut (alpha) is the {T["cut_of"]} take\'s, px for px: the outline, the plates and the reach are its own')

    # THE TONE of the stone, rail by rail, turned from one rail's to the next across each corner
    plain = np.rint(np.clip(np.dstack([rgb, a]), 0.0, 1.0) * FULL).astype(np.uint8)
    own_f = figures(M, plain)
    kept = T['kept']
    share = {s: np.zeros((H, W)) for s in SIDES}
    share['left'][t:b, :W // 2], share['right'][t:b, W // 2:] = 1.0, 1.0
    share['top'][:t, l:r], share['bottom'][b:, l:r] = 1.0, 1.0
    for name in N['corners']:
        w, h = (l if 'left' in name else W - r), (t if 'top' in name else H - b)
        along = (np.arange(w) + 0.5) / w
        down = (np.arange(h) + 0.5) / h
        if 'right' in name:
            along = along[::-1]
        if 'bottom' in name:
            down = down[::-1]
        level = step(0.5 + (along[None, :] - down[:, None]) * T['tone']['turn'])     # 1: the rail that runs across
        xsl = slice(0, w) if 'left' in name else slice(W - w, W)
        ysl = slice(0, h) if 'top' in name else slice(H - h, H)
        share['top' if 'top' in name else 'bottom'][ysl, xsl] = level
        share['left' if 'left' in name else 'right'][ysl, xsl] = 1.0 - level
    toned = np.zeros_like(rgb)
    for side in SIDES:
        moved = np.empty_like(rgb)
        for c in range(3):
            x = [0] + [m[c] for m in own_f[side]['stone']] + [FULL]
            y = [0] + [m[c] for m in kept['stone'][side]] + [FULL]
            if any(x1 <= x0 for x0, x1 in zip(x, x[1:])) or any(y1 < y0 for y0, y1 in zip(y, y[1:])):
                M.fail(f'{T["name"]}: the tone of colour {c} of the {side} rail does not rise: {x} to {y}')
            moved[..., c] = np.interp(rgb[..., c] * FULL, x, y) / FULL
        toned += moved * share[side][..., None]
    if 'hue' in T:
        # THE HUE of the stone held inside what the sheet's own corners hold: the tone above is moved colour by colour,
        # which turns some of the stone blue-green. In a run no px holds green or blue further over red than the share
        # `share` of the stone px of its two corners do AS THE SHEET DREW THEM (before the tone); in a corner, than
        # its own. The light of the px is kept.
        hu = T['hue']
        light = np.array(hu['light'])
        where = {'top_left': (slice(0, t), slice(0, l)), 'top_right': (slice(0, t), slice(r, W)), 'bottom_left': (slice(b, H), slice(0, l)), 'bottom_right': (slice(b, H), slice(r, W)),
                 'left': (slice(t, b), slice(0, W // 2)), 'right': (slice(t, b), slice(W // 2, W)), 'top': (slice(0, t), slice(l, r)), 'bottom': (slice(b, H), slice(l, r))}
        against = {'left': ('top_left', 'bottom_left'), 'right': ('top_right', 'bottom_right'), 'top': ('top_left', 'top_right'), 'bottom': ('bottom_left', 'bottom_right'),
                   'top_left': ('top_left',), 'top_right': ('top_right',), 'bottom_left': ('bottom_left',), 'bottom_right': ('bottom_right',)}
        not_gold = (a * FULL >= FULL - 0.5) & ~((rgb[..., 0] * FULL >= g['bright']) & ((rgb[..., 0] - rgb[..., 2]) * FULL >= g['from']))
        held = []
        for part, corners_ in against.items():
            drawn = np.concatenate([rgb[where[c]][not_gold[where[c]]] for c in corners_])
            most_g = float(np.percentile(drawn[:, 1] - drawn[:, 0], hu['share']))
            most_b = float(np.percentile(drawn[:, 2] - drawn[:, 0], hu['share']))
            v = toned[where[part]]
            y = v @ light
            dg = np.minimum(v[..., 1] - v[..., 0], most_g)
            db = np.minimum(v[..., 2] - v[..., 0], most_b)
            red = y - light[1] * dg - light[2] * db
            to_ = np.clip(np.stack([red, red + dg, red + db], axis=-1), 0.0, 1.0)
            moved_px = (np.abs(to_ - v).max(axis=-1) * FULL >= 0.5) & (a[where[part]] > 0)
            toned[where[part]] = to_
            held.append(f'{part.replace("_", " ")} green over red {most_g * FULL:.1f} and blue over red {most_b * FULL:.1f} of {FULL} at the most, {int(moved_px.sum())} px moved')
        said.append(f'hue of the stone held inside what the share {hu["share"]:g} of 100 of the sheet\'s own corner px hold (a run: its two corners; a corner: itself): ' + '; '.join(held))
    said.append('tone of the stone at the shares ' + str(T['tone']['at']) + ' of 100, before it is moved: '
                + '; '.join(f'{s} {own_f[s]["stone"]}' for s in SIDES))

    # THE GOLD LINE: one shape through runs and corners, as wide as the kept one's, one ramp from rim to core
    o = T['gold']['over']
    # ... of the px that are whole, bright and gold exactly as line_row reads a rail's cross-section, so the shape is
    # the rail's own line along every run
    gold = (a * FULL >= FULL - 0.5) & (rgb[..., 0] * FULL >= g['bright']) & ((rgb[..., 0] - rgb[..., 2]) * FULL >= g['from'])
    seeds = []
    rows = {}
    for side in SIDES:
        mid = np.concatenate([sec[side][0], sec[side][1][:, None]], axis=1) * FULL
        rows[side] = line_row(M, mid, g)
        at = (rows[side][0] + rows[side][1]) // 2
        for share_of_run in T['gold']['seeds']:
            along = int(run_of[side] * share_of_run)
            seeds.append({'left': (at, t + along), 'right': (W - 1 - at, t + along), 'top': (l + along, at), 'bottom': (l + along, H - 1 - at)}[side])
    line = M.flood(Image.fromarray(np.where(gold, FULL, 0).astype(np.uint8)), seeds, f'{T["name"]}, the gold line')
    grow = sum((kept['line_px'][s] - (rows[s][1] - rows[s][0])) / 2 for s in SIDES) / len(SIDES)
    big = np.asarray(Image.fromarray(np.where(line, FULL, 0).astype(np.uint8)).resize((W * o, H * o), Image.BICUBIC))
    big = np.where(big >= FULL // 2, FULL, 0).astype(np.uint8)
    if grow > 0:
        big = M.spread(big, grow * o)
    # ... and the band of one width along the line's own middle: the middle of each rail's line, and in each corner
    # the straight line that lies closest to the px of the slant. It fills what the sheet's light left out of the shape.
    centre = {s: (rows[s][0] + rows[s][1]) / 2 for s in SIDES}
    if T['gold'].get('middle_on_px'):
        # a rail's line of an even count of px has its middle on a px edge: its band would paint two core px where
        # the other rails paint one. The middle goes to the centre of the px next outward.
        centre = {s: (c - 0.5 if c == int(c) else int(c) + 0.5) for s, c in centre.items()}
    half = sum((rows[s][1] - rows[s][0]) / 2 for s in SIDES) / len(SIDES) + max(grow, 0.0)
    clear = T['gold']['slant_clear']
    yy, xx = np.mgrid[0:H, 0:W] + 0.5
    points = []
    for name in ('top_left', 'top_right', 'bottom_right', 'bottom_left'):
        cx = centre['left'] if 'left' in name else W - centre['right']
        cy = centre['top'] if 'top' in name else H - centre['bottom']
        inside = (xx < l if 'left' in name else xx > r) & (yy < t if 'top' in name else yy > b)
        slant = line & inside & (np.abs(xx - cx) > half + clear) & (np.abs(yy - cy) > half + clear)
        if slant.sum() < T['gold']['slant_least']:
            M.fail(f'{T["name"]}: the slant of the gold line in the {name} corner holds {int(slant.sum())} px, under {T["gold"]["slant_least"]}')
        at = np.stack([xx[slant], yy[slant]], axis=1)
        mean = at.mean(axis=0)
        way = np.linalg.svd(at - mean, full_matrices=False)[2][0]
        if abs(way[0]) < 1e-6 or abs(way[1]) < 1e-6:
            M.fail(f'{T["name"]}: the slant of the gold line in the {name} corner runs along a rail')
        on_side = (cx, float(mean[1] + (cx - mean[0]) * way[1] / way[0]))       # where the slant meets the side rail's line
        on_run = (float(mean[0] + (cy - mean[1]) * way[0] / way[1]), cy)        # ... and the top or bottom rail's
        edge = T['prove']['line_edge'] + half
        if not ((on_run[0] < l - edge if 'left' in name else on_run[0] > r + edge) and (on_side[1] < t - edge if 'top' in name else on_side[1] > b + edge)):
            M.fail(f'{T["name"]}: the slant of the gold line in the {name} corner meets a rail\'s line at {on_run} or {on_side}, not {edge:g} px inside the corner')
        points += [on_side, on_run] if name in ('top_left', 'bottom_right') else [on_run, on_side]
    by, bx = (np.mgrid[0:H * o, 0:W * o] + 0.5) / o
    band = np.zeros((H * o, W * o), dtype=bool)
    for (x0, y0), (x1, y1) in zip(points, points[1:] + points[:1]):
        ys_ = slice(max(int((min(y0, y1) - half) * o) - 1, 0), min(int((max(y0, y1) + half) * o) + 2, H * o))
        xs_ = slice(max(int((min(x0, x1) - half) * o) - 1, 0), min(int((max(x0, x1) + half) * o) + 2, W * o))
        dx, dy = x1 - x0, y1 - y0
        along = np.clip(((bx[ys_, xs_] - x0) * dx + (by[ys_, xs_] - y0) * dy) / (dx * dx + dy * dy), 0.0, 1.0)
        band[ys_, xs_] |= (bx[ys_, xs_] - x0 - along * dx) ** 2 + (by[ys_, xs_] - y0 - along * dy) ** 2 <= half * half
    big = np.where(band, FULL, big).astype(np.uint8)
    said.append('gold line, the eight turns of its middle: ' + ', '.join(f'({x:.2f}, {y:.2f})' for x, y in points) + f'; the band {2 * half:g} px wide')
    # a fleck of the sheet's light inside the line is closed, a spur of it beside the line is taken off
    big = M.shrunk(M.spread(big, T['gold']['close'] * o), T['gold']['close'] * o)
    big = M.spread(M.shrunk(big, T['gold']['open'] * o), T['gold']['open'] * o)
    # how far inside the shape a px stands, in steps of one px of the larger picture
    deep = np.zeros(big.shape, dtype=np.float64)
    most = int(np.ceil(T['gold']['core_at'] * o))
    for nth in range(1, most + 1):
        deep += M.shrunk(big, nth) == FULL
    # ... against how far the line's own middle stands inside it there, so a narrower stretch has the same rim and core
    ridge = M.spread(deep, most)
    level = np.clip(deep / np.maximum(np.minimum(ridge, T['gold']['core_at'] * o), 1.0), 0.0, 1.0)
    paint = np.array(kept['rim'])[None, None, :] + (np.array(kept['core']) - np.array(kept['rim']))[None, None, :] * step(level)[..., None]
    on = (big == FULL).astype(np.float64)

    def small(v):
        return v.reshape(H, o, W, o, *v.shape[2:]).mean(axis=(1, 3))
    cover = small(on)
    tint = small(paint * on[..., None]) / np.maximum(cover[..., None], 1e-9) / FULL
    cover = cover * (a > 0)
    rgb = toned * (1.0 - cover[..., None]) + tint * cover[..., None]
    said.append('gold line: one shape of ' + str(int(line.sum())) + ' px through the four runs and the four corners; px of each rail\'s line before, left, top, right, bottom: '
                + ', '.join(str(rows[s][1] - rows[s][0]) for s in SIDES) + '; kept ' + ', '.join(str(kept['line_px'][s]) for s in SIDES)
                + f'; widened by {grow:g} px each way; painted from the rim {kept["rim"]} to the core {kept["core"]}, the core from {T["gold"]["core_at"]} px in')

    px = np.rint(np.clip(np.dstack([rgb, a]), 0.0, 1.0) * FULL).astype(np.uint8)
    px[px[..., 3] == 0] = 0
    said = prove(M, px, cover, to, T) + said
    for name, e in ends.items():
        said.append(f'{name}: the plate ends at px {e["along"][0]} along the rail (the cut\'s fade begins at {e["along"][1]}) and at px {e["across"][0]} down or up it (the fade begins at {e["across"][1]})')
    after = figures(M, px)
    said.append('measured as the kept picture is: the stone ' + '; '.join(f'{s} {after[s]["stone"]}' for s in SIDES))
    said.append('the kept picture\'s stone: ' + '; '.join(f'{s} {kept["stone"][s]}' for s in SIDES))
    said.append('the gold line\'s px, left, top, right, bottom: ' + ', '.join(str(after[s]['line_px']) for s in SIDES))
    return px, said


def grains(M, px):
    """-> for each run of a picture (uint8 RGBA), the mean change of colour of its stone from a line of the run to
    the next, of 255, over its whole px: the grain that a run drawn out of one cross-section does not have."""
    T = M.N['third']
    SL, W, H = M.SL, M.W, M.H
    l, t, r, b = SL['left'], SL['top'], W - SL['right'], H - SL['bottom']
    runs = {'left': px[t:b, :l], 'top': px[:t, l:r].transpose(1, 0, 2), 'right': px[t:b, :r - 1:-1], 'bottom': px[:b - 1:-1, l:r].transpose(1, 0, 2)}
    strips = M.strips(px)
    got = {}
    for side in SIDES:
        to = stone_to(M, np.median(strips[side].astype(float), axis=0), M.N['second']['gold'], T['stone']['look'])
        run = runs[side][:, :to]
        d = np.abs(np.diff(run[..., :3].astype(float), axis=0))
        whole_px = (run[1:, :, 3] == M.FULL) & (run[:-1, :, 3] == M.FULL)
        got[side] = round(float(d[whole_px].mean()), 2)
    return got


def prove(M, px, cover, to, T):
    """The proofs of the third take and of a take made as it is; each a line of the report."""
    W, H, SL, FULL = M.W, M.H, M.SL, M.FULL
    said = []
    if px.shape != (H, W, 4):
        M.fail(f'{T["name"]}: the picture is {px.shape}, the register says {W} x {H}')
    l, t, r, b = SL['left'], SL['top'], W - SL['right'], H - SL['bottom']
    runs = {
        'top': px[:t, l - 1:r + 1].transpose(1, 0, 2), 'bottom': px[:b - 1:-1, l - 1:r + 1].transpose(1, 0, 2),
        'left': px[t - 1:b + 1, :l], 'right': px[t - 1:b + 1, :r - 1:-1],
    }
    for side, run in runs.items():
        if not (run[..., 3] == run[0, :, 3]).all():
            M.fail(f'{T["name"]}: the cut of the {side} run is not the same along its whole length and through both slice lines')
        whole_px = run[0, :, 3] == FULL
        stone = run[:, :to[side]][:, whole_px[:to[side]], :3].astype(float)
        steps = np.abs(np.diff(stone, axis=0)).mean(axis=(1, 2))      # line to line, the mean over the stone
        inside = np.sort(steps[1:-1])
        most = float(inside[int(len(inside) * T['prove']['share'])])
        for where, v in (('first', steps[0]), ('last', steps[-1])):
            if v > most:
                M.fail(f'{T["name"]}: the {side} run changes by {v:.2f} over its {where} slice line, over the {most:.2f} that {T["prove"]["share"]:g} of its own lines stay under')
        lined = run[:, to[side]:].astype(float)
        edge = T['prove']['line_edge']
        if not (lined[edge:-edge] == lined[edge:edge + 1]).all():
            M.fail(f'{T["name"]}: the gold line and its dark lines of the {side} run are not the same in every line of the run from {edge} lines inside each slice line')
        line_step = float(np.abs(np.diff(lined[:edge + 1], axis=0)).max(initial=0)), float(np.abs(np.diff(lined[-edge - 1:], axis=0)).max(initial=0))
        if max(line_step) > T['prove']['line_step_most']:
            M.fail(f'{T["name"]}: the gold line and its dark lines of the {side} run change by {max(line_step):g} of {FULL} from a line to the next near a slice line, over {T["prove"]["line_step_most"]}')
        said.append(f'{side} run: {run.shape[0]} lines, one px past each slice line included: the cut the same in all; the stone changes over the slice lines by '
                    f'{steps[0]:.2f} and {steps[-1]:.2f}, {T["prove"]["share"]:g} of its own lines by under {most:.2f}; the gold line and its dark lines the same in every line from {edge} lines inside each slice line and changing by {max(line_step):g} of {FULL} at the most before')
    own, kept_g = grains(M, px), T['kept']['grain']
    for side in SIDES:
        if own[side] < kept_g[side] * T['prove']['grain_share']:
            M.fail(f'{T["name"]}: the stone of the {side} run changes by {own[side]:g} of {FULL} from a line to the next, under {T["prove"]["grain_share"]:g} of the kept picture\'s {kept_g[side]:g}')
    said.append(f'grain, the mean change of the stone from a line of a run to the next, of {FULL}, left, top, right, bottom: ' + ', '.join(f'{own[s]:g}' for s in SIDES)
                + '; the kept picture\'s ' + ', '.join(f'{kept_g[s]:g}' for s in SIDES) + f'; each is at least {T["prove"]["grain_share"]:g} of the kept one\'s')
    if px[t:b, l:r, 3].any():
        M.fail(f'{T["name"]}: the window inside the slice lines is not clear')
    got = M.reaches(px)
    need = M.ROW['floor_inset_pt'] * SL['top'] / M.ROW['slice_pt']
    for side, (v, first, line) in got.items():
        if not v > need:
            M.fail(f'{T["name"]}: the {side} rail reaches {v} px in, not over the floor\'s inset {need:.2f} px')
        full = np.flatnonzero(line == FULL)
        if not len(full) or len(full) != full[-1] - full[0] + 1:
            M.fail(f'{T["name"]}: the {side} rail has a px that is not whole between its two edges')
    counts = green(M, px, to)
    said.append('stone px with green above red, in a hundred: ' + '; '.join(f'{k} {v:g}' for k, v in counts.items()))
    if 'green_over' in T['prove']:
        ends_of_run = {'left run': ('top left', 'bottom left'), 'right run': ('top right', 'bottom right'), 'top run': ('top left', 'top right'), 'bottom run': ('bottom left', 'bottom right')}
        for run_name, corners_ in ends_of_run.items():
            most = max(counts[c] for c in corners_) + T['prove']['green_over']
            if counts[run_name] > most:
                M.fail(f'{T["name"]}: {counts[run_name]:g} in a hundred of the stone px of the {run_name} hold green above red, over the {most:g} of its two corners and {T["prove"]["green_over"]:g} more')
    said.append('window inside the slice lines: clear')
    said.append('reach in px, left, top, right, bottom: ' + ', '.join(str(got[s][0]) for s in SIDES)
                + '; the rail begins at px ' + ', '.join(str(got[s][1]) for s in SIDES) + f'; the floor\'s inset is {need:.2f} px')
    # one tone: the gold of each run and of each corner, where the line is whole
    f = px[..., :3].astype(float)
    parts = {'left run': (slice(t, b), slice(0, l)), 'right run': (slice(t, b), slice(r, W)), 'top run': (slice(0, t), slice(l, r)), 'bottom run': (slice(b, H), slice(l, r)),
             'top left': (slice(0, t), slice(0, l)), 'top right': (slice(0, t), slice(r, W)), 'bottom left': (slice(b, H), slice(0, l)), 'bottom right': (slice(b, H), slice(r, W))}
    tones = {}
    for name, (ysl, xsl) in parts.items():
        on = cover[ysl, xsl] > T['prove']['line_whole']
        if not on.any():
            M.fail(f'{T["name"]}: no px of the gold line stands whole in the {name}')
        tones[name] = np.median(f[ysl, xsl][on], axis=0)
    spread_ = max(float(np.abs(tones[x] - tones[y]).max()) for x in tones for y in tones)
    if spread_ > T['prove']['tone_most']:
        M.fail(f'{T["name"]}: the gold line differs by {spread_:g} of {FULL} between two of its eight parts, over {T["prove"]["tone_most"]}: ' + str({k: [int(x) for x in v] for k, v in tones.items()}))
    said.append('gold line, the median colour of its whole px in each run and each corner: ' + '; '.join(f'{k} {[int(x) for x in v]}' for k, v in tones.items())
                + f': they differ by {spread_:g} of {FULL} at the most')
    return said
