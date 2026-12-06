#!/usr/bin/env python3
"""THE WAR BANNER'S OUTLINE AS THE GAME'S PAINTER DRAWS IT (src/world/effects/banner.ts), BEHIND THE SEAM: the
unfolding tick by tick at the game's size, its strength on the darkest and the palest floor, and the cut under a
danger mark (the lead's rulings of Dec 4, 2026, 9:58 PM MT on the sheet of the mapper's row O36: 2, 3, 4 and 9).

    python3 assets-src/fx-banner/circle_proof.py <stills> "<the tree, in words>"

<stills> holds six folders, each written by src/world/effects/dev/still.mjs (the lines are in RECIPE.md):
    lvl_real_<window>/   --level 1.4 --ridden <ticks>: A REAL WARHORN HERALD'S OWN OUTLINE on land 1's level 4, the
                         page's own rider kept alive by the contract's test switch; at each tick the still without
                         the outline (bare), as the game paints it today (built) and by the game's new painter
                         through the stand-in of R129's seam (game).
    ban_g_<window>/      --replay <the stored ride of LA1.1> --banner <two ticks> --sets ... --mark sector,...: a
                         STAND-IN outline at a living enemy's feet on the ride's darkest and palest floor, under a
                         stand-in danger mark (a copy of a mark the ride laid).
    ban_h_<window>/      the same without the mark.
NOTHING IS LAID BY THIS SCRIPT. Before the sheet is written it PROVES on the drawn stills that the stills of every
row differ each from each, and MEASURES on them, never on the state: the outline's middle against the bearer's drawn
place (0 wanted), its radius at every tick against the share of the reach the painter names, whether an end stands
lifted, the light of its bone and of its graphite against the floor under it, and what of it shows where the danger
mark lies. It stops (assert) where a claim does not hold. The game's numbers are read by name from src/data.
"""
import json, math, os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
from look_proof import about, cell, change, row, finish  # noqa: E402

STILLS, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted
W = 2400             # the sheet's width
SPECK = 3            # px: a run of changed pixels this small or smaller is not counted as a part cut away
NEAR = 30           # px: how far beside a mark the cut may take outline before this script calls it a fault that stops the sheet (the farthest measured is printed)
ROOM = 1.5           # px: the page softens an edge over a pixel and the arcs are straight steps
GAP = 12
BAND = (1.5, 2.5)    # game-plan/LEAD-RULINGS.md l.377, LR290 (3): a harmless cue's contrast against its own floor
WINDOWS = (('wide', 'WIDE 1920x1080'), ('phoneUpright', 'UPRIGHT PHONE 1179x2556'))
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
VIEWS = json.load(open(os.path.join(ROOT, 'src', 'data', 'views.json')))['behaviourAttacks']['cards']
CARDS = {'rally': 'Rally, War Banner', 'march': 'Marching Rally, elite War Banner'}
SHARES = (10, 20, 33, 50, 80)


def painter():
    """The painter's own shares, read from its file (src/world/effects/banner.ts, AURA): not typed here."""
    src = open(os.path.join(ROOT, 'src', 'world', 'effects', 'banner.ts')).read()
    body = src[src.index('export const AURA'):]
    body = body[:body.index('} as const')]
    out = {}
    code = '\n'.join(line for line in body.split('\n') if not line.strip().startswith(('/', '*')))
    for name, value in re.findall(r'(\w+):\s*([0-9][0-9. /]*),', code):
        out[name] = float(eval(value, {'__builtins__': {}}, {}))
    return out


AURA = painter()


def unfolded(share):
    """banner.ts, unfolded(): the share of the reach the outline has run out to at this share of the tell."""
    u = min(1.0, max(0.0, share / AURA['unfold']))
    return AURA['from'] + (1 - AURA['from']) * (1 - (1 - u) * (1 - u))


def light(a):
    """The relative light of a picture's pixels (sRGB, as a contrast ratio is reckoned)."""
    c = np.asarray(a).astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def circle_of(ys, xs):
    x, y = xs + 0.5, ys + 0.5
    a = np.column_stack([2 * x, 2 * y, np.ones(len(x))])
    (cx, cy, c), *_ = np.linalg.lstsq(a, x * x + y * y, rcond=None)
    return float(cx), float(cy), float(math.sqrt(c + cx * cx + cy * cy))


def outer_edge(on, bx, by):
    """The outline's outer edge as drawn: for every degree about the bearer's drawn place that holds paint, the farthest painted pixel; the circle fitted to those."""
    ys, xs = np.nonzero(on)
    deg = np.floor(np.degrees(np.arctan2(ys + 0.5 - by, xs + 0.5 - bx))).astype(int) % 360
    d = np.hypot(xs + 0.5 - bx, ys + 0.5 - by)
    far = np.full(360, -1.0)
    np.maximum.at(far, deg, d)
    keep = far > 0
    # a degree cut short by a body that stands over the line is left out: only those within 2 px of the median edge
    med = float(np.median(far[keep]))
    keep &= np.abs(far - med) <= 2
    a = np.radians(np.nonzero(keep)[0] + 0.5)
    px, py = bx + far[keep] * np.cos(a), by + far[keep] * np.sin(a)
    cx, cy, cr = circle_of(py - 0.5, px - 0.5)
    return cx, cy, cr, int(keep.sum())


def unlike(pics, where):
    least = None
    arrays = [np.asarray(p.convert('RGB')) for p in pics]
    for i in range(len(pics)):
        for j in range(i + 1, len(pics)):
            n = int((arrays[i] != arrays[j]).any(axis=2).sum())
            assert n > 0, ('two stills set side by side are equal pixel for pixel', where, i, j)
            least = n if least is None else min(least, n)
    return least


def contrast(now, base, on):
    """The outline's light part against the floor under it, and the floor against its dark part: medians, as contrast ratios."""
    l_now, l_floor = light(now), light(base)
    bone, dark = on & (l_now > l_floor), on & (l_now <= l_floor)
    c_bone = (float(np.median(l_now[bone])) + 0.05) / (float(np.median(l_floor[bone])) + 0.05)
    c_dark = (float(np.median(l_floor[dark])) + 0.05) / (float(np.median(l_now[dark])) + 0.05)
    return c_bone, c_dark, float(np.median(l_floor[on]))


def cells_in_rows(label, cells, size=20):
    out, line, used = [], [], GAP
    for c in cells:
        if line and used + c.width + GAP > W:
            out.append(line)
            line, used = [], GAP
        line.append(c)
        used += c.width + GAP
    out.append(line)
    return [row(label if i == 0 else '', r, gap=GAP, size=size) for i, r in enumerate(out)]


def real(window, title, rows, numbers):
    folder = os.path.join(STILLS, f'lvl_real_{window}')
    facts = json.load(open(os.path.join(folder, f'ridden-{window}.json')))
    pic = lambda t, w: Image.open(os.path.join(folder, f'ridden-{window}-t{t}-{w}.png')).convert('RGB')
    standing = [f for f in facts if f['outlines']]
    gone = [f for f in facts if not f['outlines']]
    first = standing[0]['outlines'][0]
    assert all(len(f['outlines']) == 1 and f['outlines'][0]['id'] == first['id'] for f in standing), 'more than the one outline stands at a tick of the row'
    reach = VIEWS[CARDS['rally']]['numbers']['range_L']
    tell_ticks = first['liveAt'] - first['tellAt']
    assert abs(first['rL'] - reach) < 1e-9 and first['attack'] == 'Rally', ('the ride\'s outline is not the card\'s', first)
    cells, said_ticks, games, radii = [], [], [], []
    lifted_while, lifted_whole, whole = 0, 0, None
    side = None
    for f in standing:
        t, o = f['tick'], f['outlines'][0]
        bx, by, r = o['px'], o['py'], o['rPx']
        # the still is the picture at the END of its tick: the scene's share of the tell there is one tick on from the state's
        at = min(1.0, (t + 1 - o['tellAt']) / (o['liveAt'] - o['tellAt']))
        bare, game = pic(t, 'bare'), pic(t, 'game')
        games.append(game)
        on = change(game, bare).sum(axis=2) > SEEN
        ys, xs = np.nonzero(on)
        assert len(xs) > 0, ('the game\'s painter painted nothing of the ride\'s outline', window, t)
        d = np.hypot(xs + 0.5 - bx, ys + 0.5 - by)
        want = unfolded(at) * r
        # the lower part of the outline, where a lifted end climbs INWARD: its farthest paint is the flat line's own outer edge
        low = float(d[ys + 0.5 > by + want / 2].max())
        assert abs(low - want) <= ROOM + 1, ('the drawn radius is not the painter\'s share of the reach', window, t, low, want)
        # an end stands lifted where paint lies farther from the bearer than the flat line's outer edge (the upper ends climb outward)
        up = int((d > want + ROOM + 1).sum())
        is_whole = at >= AURA['unfold']
        if is_whole:
            lifted_whole = max(lifted_whole, up)
            # the last ticks of the tell go out (AURA.fade, FX 34): the whole outline is measured at its one strength, before them
            if (whole is None or at > whole[0]) and o['liveAt'] - (t + 1) > AURA.get('fade', 0):
                whole = (at, t, on, bx, by, r, bare, game)
        else:
            lifted_while += 1 if up > 0 else 0
        radii.append((t, at, low / r, want / r, up))
        side = side or int(min(2 * r + 0.9 * f['pxPerL'], (W - 6 * GAP) / 5))
        cells.append(cell(about(game, bx, by, side, side), f'END OF TICK {t + 1 - first["tellAt"]} OF {tell_ticks}: {low / r:.2f} REACH' + (', LIFTED' if up else ', FLAT')))
    assert lifted_whole == 0, ('an end stands lifted once the outline is whole', window, lifted_whole)
    unfolding = [x for x in radii if x[1] < AURA['unfold']]
    # the lift sinks as the outline runs out, and an end too short to hold bone between its graphite is not laid (banner.ts, lifted):
    # so the ends stand lifted from the first still on and lie flat before the outline is whole, and never rise again
    ups = [x[4] > 0 for x in unfolding]
    first_up = ups.index(True) if True in ups else -1
    assert lifted_while > 0 and first_up <= 1 and ups[first_up:] == sorted(ups[first_up:], reverse=True), ('the ends are not lifted from the start, or rise again', window, ups)
    small = 'at the end of tick 1 the outline is too small for an end that would leave a third of its gap bare; ' if first_up == 1 else ''
    for p, q in zip(radii, radii[1:]):
        assert q[2] >= p[2] - 0.01, ('the outline runs back', window, p, q)
    least = unlike(games, (window, 'real'))
    share, t, on, bx, by, r, bare, game = whole
    cx, cy, cr, used = outer_edge(on, bx, by)
    off = math.hypot(cx - bx, cy - by)
    assert off <= ROOM and abs(cr - r) <= ROOM, ('the whole outline is not the reach about the bearer', window, off, cr, r)
    built = pic(t, 'built')
    three = unlike([bare, built, game], (window, 'three'))
    c_bone, c_dark, floor = contrast(game, bare, on)
    b_on = change(built, bare).sum(axis=2) > SEEN
    b_bone, b_dark, _ = contrast(built, bare, b_on)
    for f in gone:
        n = int((change(pic(f['tick'], 'game'), pic(f['tick'], 'bare')).sum(axis=2) > 0).sum())
        assert n == 0, ('the painter paints where no outline stands', window, f['tick'], n)
    said = (f'{title}. A REAL BANNER: land 1\'s level 4, seed {standing[0]["seed"]}, cap row computer, the page\'s own rider kept alive by the contract\'s test switch `keptAlive` (NOT a stored ride; no stored ride of level 4 exists). '
            f'The bearer is the ride\'s own {first["body"]} (drawn as the scene\'s magenta stand-in disc: that body has no picture in the pack yet), its Rally told from tick {first["tellAt"]} to {first["liveAt"]} ({tell_ticks} ticks, `tell_s` {VIEWS[CARDS["rally"]]["numbers"]["tell_s"]} s), reach `range_L` {reach} L = {r:.1f} px. '
            f'The hazard is the rules\' own (own.hand `banner.outline`); the page hands the scene\'s item of it to the game\'s painter with the look `rally`, as R129\'s seam will. EVERY TICK OF THE UNFOLDING and then the whole, each still at the END of its tick, AT THE GAME\'S SIZE. '
            f'MEASURED on the drawn stills, each against the same tick without the outline: the {len(games)} stills differ each from each (the least pair {least} px); the flat line\'s outer edge at every tick within {max(abs(x[2] - x[3]) for x in radii) * r:.2f} px of the painter\'s share of the reach '
            f'(from {radii[0][2]:.3f} at the end of tick 1 to {radii[-1][2]:.3f}; whole from the end of tick {next(x[0] for x in radii if x[1] >= AURA["unfold"]) + 1 - first["tellAt"]} on), never running back; AN END STANDS LIFTED (paint more than {ROOM + 1:.1f} px past the flat line\'s edge) on {lifted_while} of the {len(unfolding)} ticks it unfolds over, the ends of ticks {first_up + 1} to {first_up + lifted_while}, sinking ({max(x[4] for x in unfolding)} px of such paint at the most, {unfolding[first_up + lifted_while - 1][4]} px at the last of them; {small}the last ticks before it is whole the lift is under the line\'s own edge and no end is laid), and on NONE of the {len(radii) - len(unfolding)} stills it stands whole (0 px); '
            f'WHOLE (the end of tick {t + 1 - first["tellAt"]}): THE MIDDLE of its drawn outer edge {off:.2f} px from the bearer\'s drawn place (0 wanted), its radius {cr:.2f} px against the reach\'s {r:.2f} px ({cr - r:+.2f} px), read off {used} degrees of it; '
            f'on this floor (median light under it {floor:.3f}) the bone {c_bone:.2f}:1 and the floor against the graphite {c_dark:.2f}:1; at the {len(gone)} tick(s) after the tell, where the rules hold no outline, the painter changed 0 px.')
    numbers[f'{window} real'] = said
    numbers[f'{window} real ticks'] = [{'tick': x[0], 'share': x[1], 'drawn': round(x[2], 4), 'named': round(x[3], 4), 'liftedPx': x[4]} for x in radii]
    rows.extend(cells_in_rows(said, cells))
    side3 = int(min(2 * r + 0.9 * standing[0]['pxPerL'], (W - 4 * GAP) / 3))
    rows.append(row(f'{title}, the same Banner whole (the end of tick {t + 1 - first["tellAt"]} of its tell): NOT PAINTED, AS THE GAME PAINTS IT TODAY (the marks\' plain cue: three steady arcs, off-white {b_bone:.2f}:1, the floor against its graphite {b_dark:.2f}:1), and THE NEW PAINTER (six pieces of warm bone, {c_bone:.2f}:1 and {c_dark:.2f}:1). MEASURED: the three stills differ each from each (the least pair {three} px).',
                    [cell(about(bare, bx, by, side3, side3), 'NOT PAINTED'), cell(about(built, bx, by, side3, side3), 'TODAY'), cell(about(game, bx, by, side3, side3), 'THE NEW PAINTER')], gap=GAP, size=20))


def stand_in(window, title, rows, numbers):
    load = lambda tag: (os.path.join(STILLS, f'ban_{tag}_{window}'), json.load(open(os.path.join(STILLS, f'ban_{tag}_{window}', f'ban-{window}.json'))))
    (g_dir, g), (h_dir, h) = load('g'), load('h')
    gp = lambda name: Image.open(os.path.join(g_dir, name)).convert('RGB')
    hp = lambda name: Image.open(os.path.join(h_dir, name)).convert('RGB')
    ticks = sorted({f['tick'] for f in g if f['what'] == 'aura'})
    floors = {t: float(np.median(light(hp(f'ban-{window}-t{t}-bare.png')))) for t in ticks}
    order = sorted(ticks, key=lambda t: floors[t])
    named = {order[0]: 'THE DARKEST FLOOR', order[-1]: 'THE PALEST FLOOR'}
    assert floors[order[0]] < floors[order[-1]]
    for t in order:
        bare, mark_base = hp(f'ban-{window}-t{t}-bare.png'), gp(f'ban-{window}-t{t}-mark.png')
        assert int((change(bare, gp(f'ban-{window}-t{t}-bare.png')).sum(axis=2) > 0).sum()) == 0, 'the two runs are not one ride'
        in_mark = change(mark_base, bare).sum(axis=2) > SEEN
        assert int(in_mark.sum()) > 0
        away = ndimage.distance_transform_edt(~in_mark)
        aura_g = {(f['set']['card'], f['set']['as'], round(f['laid']['share'] * 100)): f for f in g if f['what'] == 'aura' and f['tick'] == t}
        mark = aura_g[('rally', 'game', 80)]['mark']
        for card, skin in (('rally', 'circle'), ('march', 'octagon')):
            reach = VIEWS[CARDS[card]]['numbers']['range_L']
            f80 = aura_g[(card, 'game', 80)]
            k = f80['pxPerL']
            bx, by, r = f80['laid']['bearer']['px'], f80['laid']['bearer']['py'], f80['laid']['rPx']
            assert abs(r - reach * k) < 0.01
            name = lambda s: f'ban-{window}-t{t}-{card}-{skin}-game-warm-s{s}.png'
            free = {s: hp(name(s)) for s in SHARES}
            under = {s: gp(name(s)) for s in SHARES}
            least = unlike([bare] + [free[s] for s in SHARES[:-1]], (window, t, card, 'free'))
            # A moment at which NOTHING of the outline shows (ruling 3: it lies where the mark is drawn, or so close beside it that the cut
            # takes it) gives a still that IS the mark's alone. That is measured here and said in its cell, never hidden: the still under the
            # mark equals the mark's pixel for pixel, most of the outline drawn free lies where the mark is drawn, and what lies beside it
            # lies no farther from the mark's drawn edge than NEAR px. Such a still is left out of the test that the row's stills differ.
            hidden = {}
            for s in SHARES[:-1]:
                if int((np.asarray(under[s]) != np.asarray(mark_base)).any(axis=2).sum()) > 0:
                    continue
                f_all = change(free[s], bare).sum(axis=2) > SEEN
                f_off = f_all & ~in_mark
                lab0, n0 = ndimage.label(f_off)
                runs = ndimage.sum(np.ones_like(lab0), lab0, range(1, n0 + 1)) if n0 else np.array([])
                big = np.isin(lab0, 1 + np.nonzero(runs > SPECK)[0])
                far0 = float(away[big].max()) if big.any() else 0.0
                n_in, n_off = int((f_all & in_mark).sum()), int(big.sum())
                assert n_in > n_off and far0 <= NEAR, ('a still under the mark equals the mark alone, yet its outline drawn free lies off the mark', window, t, card, s, n_in, n_off, far0)
                hidden[s] = (n_in, n_off, far0)
            least = min(least, unlike([mark_base] + [under[s] for s in SHARES[:-1] if s not in hidden], (window, t, card, 'under')))
            # whole at 0.50 and at 0.80 of the tell: the outline is flat and still, so the two may be one picture; said, not hidden
            same = int((change(free[50], free[80]).sum(axis=2) > 0).sum())
            on = change(free[80], bare).sum(axis=2) > SEEN
            ys, xs = np.nonzero(on)
            d = np.hypot(xs + 0.5 - bx, ys + 0.5 - by)
            if skin == 'circle':
                cx, cy, cr, used = outer_edge(on, bx, by)
                off = math.hypot(cx - bx, cy - by)
                assert off <= ROOM and abs(cr - r) <= ROOM, ('the drawn circle is not the reach about the bearer', window, t, off, cr, r)
                how = f'THE MIDDLE of its drawn outer edge {off:.2f} px from the stand-in bearer\'s drawn place (0 wanted), radius {cr:.2f} px against the reach\'s {r:.2f} px ({cr - r:+.2f} px)'
            else:
                far = float(d.max())
                assert far <= r + ROOM, ('the drawn octagon passes the reach', window, t, far, r)
                # its middle: the mean of the bounding box's two middles (the sides lie mirrored about the bearer)
                cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
                off = math.hypot(cx - bx, cy - by)
                assert off <= ROOM + 1, ('the drawn octagon is not about the bearer', window, t, off)
                how = f'THE MIDDLE of its drawn box {off:.2f} px from the stand-in bearer\'s drawn place (0 wanted), its farthest paint {far:.2f} px against the reach\'s {r:.2f} px ({far - r:+.2f} px: the corners stay open, so no paint reaches them)'
            assert int((d > r + ROOM).sum()) == 0, ('whole, paint lies outside the footprint', window, t, card)
            c_bone, c_dark, floor = contrast(free[80], bare, on)
            assert BAND[0] <= c_bone <= BAND[1], ('the bone is outside the plan\'s band', window, t, card, c_bone)
            # UNDER THE MARK: what of the outline shows where the mark lies, and how much of it is cut away beside the mark
            shows, lost, lost_far = {}, {}, {}
            for s in SHARES:
                u_on = change(under[s], mark_base).sum(axis=2) > SEEN
                f_on = change(free[s], bare).sum(axis=2) > SEEN
                shows[s] = int((u_on & in_mark).sum())
                # in runs of more than SPECK px alone: a lone pixel at the threshold of SEEN is not a cut
                lab, n = ndimage.label(f_on & ~in_mark & ~u_on)
                sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)) if n else np.array([])
                gone = np.isin(lab, 1 + np.nonzero(sizes > SPECK)[0])
                lost[s] = int(gone.sum())
                lost_far[s] = float(away[gone].max()) if lost[s] else 0.0
                assert int((f_on & in_mark).sum()) > 0 or s < 33, ('the mark does not lie over the outline', window, t, card, s)
            assert max(shows.values()) == 0, ('the outline shows inside the danger mark', window, t, card, shows)
            crossed = int(((change(free[80], bare).sum(axis=2) > SEEN) & in_mark).sum())
            said = (f'{title}, {named[t]} of the stored ride of LA1.1 (tick {t}, the window\'s median light {floors[t]:.3f}), {CARDS[card].upper()}, the {skin.upper()}: A STAND-IN outline at a living enemy\'s feet (reach `range_L` {reach} L = {r:.1f} px), by the game\'s painter. MEASURED on the drawn stills: '
                    f'the stills of each row differ each from each (the least pair {least} px; whole, the stills at 0.50 and 0.80 of the tell differ in {same} px: the outline is flat and still once whole); {how}; '
                    f'ITS STRENGTH (the one opacity of every part, {AURA["strength"]:g}): THE BONE {c_bone:.2f}:1 against the floor under it (median light {floor:.3f}; the plan\'s band {BAND[0]}:1 to {BAND[1]}:1, LR290 (3)), the floor against its graphite {c_dark:.2f}:1; '
                    f'UNDER THE DANGER MARK ({mark["attack"]}, a {mark["kind"]} of the ride\'s own, laid again by the page): of the {crossed} px of the whole outline that lie where the mark is drawn, {shows[80]} px show (0 wanted; at the five moments {", ".join(str(shows[s]) for s in SHARES)}); '
                    f'beside the mark the cut takes {lost[80]} px of outline that lie on bare floor (in runs of more than {SPECK} px), the farthest {lost_far[80]:.1f} px from the mark\'s drawn edge (at the five moments the farthest {", ".join(f"{lost_far[s]:.1f}" for s in SHARES)} px; the painter cuts in steps of a third of its line\'s width, the scene answers of a box about each step, and a lifted end goes with its piece).')
            for s, (n_in, n_off, far0) in hidden.items():
                said += (f' AT {s / 100:.2f} OF THE TELL NOTHING OF THE OUTLINE SHOWS: that still equals the still of the mark alone pixel for pixel (MEASURED; it is left out of the test that the row\'s stills differ). '
                         f'Of the outline drawn free at that moment {n_in} px lie where the mark is drawn and {n_off} px beside it, the farthest {far0:.1f} px from the mark\'s drawn edge: the cut takes those too.')
            numbers[f'{window} tick {t} {card}'] = said
            numbers[f'{window} tick {t} {card} numbers'] = {'floorMedianLightUnderIt': round(floor, 4), 'bone': round(c_bone, 3), 'graphite': round(c_dark, 3), 'strength': AURA['strength'], 'showsInMarkPx': shows, 'cutBesideMarkPx': lost, 'cutFarthestPx': {s: round(v, 1) for s, v in lost_far.items()}, 'middleOffPx': round(off, 3), 'nothingShowsAtShares': {s: {'inMarkPx': v[0], 'besideMarkPx': v[1], 'farthestPx': round(v[2], 1)} for s, v in hidden.items()}}
            # the whole outline in every cell: five to a row where they fit, else as many as fit
            far = float(d.max())
            five = (W - 6 * GAP) / 5
            side = int(five if 2 * far + 4 <= five else 2 * far + 12)
            shown = [s for s in SHARES if s != 80]
            cells = [cell(about(free[80], bx, by, side, side), 'WHOLE, NO MARK')] + [cell(about(under[s], bx, by, side, side), ('WHOLE (0.50 ON), THE MARK OVER IT' if s == 50 else (f'{s / 100:.2f}: NOTHING SHOWS (THE MARK ALONE)' if s in hidden else f'{s / 100:.2f} OF THE TELL, THE MARK OVER IT'))) for s in shown]
            rows.extend(cells_in_rows(said + ' At the game\'s size; the still at 0.80 of the tell is measured and not shown (it is the still at 0.50).', cells))


def main():
    words = json.load(open(os.path.join(HERE, 'circle_words.json')))
    rows = [row('DUSK KNIGHT: THE WAR BANNER\'S OUTLINE BY THE GAME\'S PAINTER (src/world/effects/banner.ts, behind the seam of R129): THE UNFOLDING TICK BY TICK ON A REAL BANNER OF LAND 1, ITS STRENGTH ON THE DARKEST AND THE PALEST FLOOR, THE CUT UNDER A DANGER MARK. DRAWN BY SCRIPT, NO TAKE, NO FRAME IN ANY PACK.', size=30),
            row(words['what'] + f' THE TREE of the stills: {TREE}. ' + STATUS, size=22)]
    numbers = {'painter': AURA}
    for window, title in WINDOWS:
        real(window, title, rows, numbers)
    for window, title in WINDOWS:
        stand_in(window, title, rows, numbers)
    rows.append(row(words['faults'], size=22))
    rows.append(row(words['seam'], size=22))
    out = os.path.join(HERE, 'proof')
    os.makedirs(out, exist_ok=True)
    json.dump(numbers, open(os.path.join(out, 'circle-measured.json'), 'w'), indent=1)
    finish(rows, out, 'Dusk Knight - The War Banner outline by the game painter unfolding tick by tick on a real Banner of land 1 strength on two floors cut under a danger mark wide and upright phone on main f66c178e')


main()
