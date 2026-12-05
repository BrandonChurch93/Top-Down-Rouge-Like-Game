#!/usr/bin/env python3
"""THE BANNER'S AURA, ITS PENNANT AND THE REFRESH'S PULSE: A SHEET BEFORE ANYTHING IS BUILT (the lead's order of
Dec 4, 2026, 9:11 PM MT, the row O36 of the mapper's list).

    python3 assets-src/fx-banner/aura_proof.py <stills> "<the tree, in words>"

<stills>: the folder that holds ban_a_wide/ and ban_a_phoneUpright/, each written by
    node src/world/effects/dev/still.mjs --windows <window> --replay <the stored ride> --out <stills>/ban_a_<window>
        --banner <two ticks> --sets rally:circle:mine:warm,march:octagon:mine:warm,rally:circle:built:warm,
        rally:circle:aura:warm,rally:circle:mine:plain,rally:circle:mine:gold --shares 0.1,0.2,0.33,0.8
        --at <dx,dy> --mark sector,0.5,0,0.6 --pulse 2,5,9
EVERYTHING ON THE STILLS BUT THE RIDE IS LAID BY THE DEV PAGE: the outline is a stand-in hazard typed as the rules
write the Banner's own (src/sim/enemies/banner.ts), at the feet of a living enemy of the ride that stands for the
bearer; the danger mark is a copy of a mark the ride itself laid; the pennants hang over the bodies the rule would
link. NOTHING IS LAID BY THIS SCRIPT and NOTHING OF IT IS BUILT INTO THE GAME (src/world/effects/dev/banner.ts is
named by no file the game loads).

Before the sheet is written the script PROVES on the drawn stills that the stills of every row differ each from each,
and MEASURES on them, never on the state: the outline's middle against the stand-in bearer's drawn place (0 wanted),
its radius against the card's reach, how far a raised end climbs past the footprint, what of it shows where the danger
mark lies over it, its light against the floor's, and the pennant's and the pulse's painted size. It stops (assert)
where a claim does not hold. The game's numbers are read by name from src/data.
"""
import json, math, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
from look_proof import about, cell, change, row, finish  # noqa: E402

STILLS, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted
EDGE = 300           # of 765: where the danger mark changed the floor by more than this lies its dark edge line
W = 2400             # the sheet's width (redraw_proof.W)
ROOM = 1.5           # px: the outline's paint may pass its footprint's edge by this (the arcs are straight steps, the page softens an edge over a pixel)
GAP = 12             # between two cells of a row (swing_proof.PAD)
SHARES = (10, 20, 33, 80)
WINDOWS = (('wide', 'WIDE 1920x1080'), ('phoneUpright', 'UPRIGHT PHONE 1179x2556'))
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
VIEWS = json.load(open(os.path.join(ROOT, 'src', 'data', 'views.json')))['behaviourAttacks']['cards']
CARDS = {'rally': 'Rally, War Banner', 'march': 'Marching Rally, elite War Banner'}


def light(a):
    """The relative light of a picture's pixels (sRGB, as a contrast ratio is reckoned)."""
    c = np.asarray(a).astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def circle_of(ys, xs):
    """The circle that best fits the painted pixels (least squares on x2 + y2 = 2ax + 2by + c)."""
    x, y = xs + 0.5, ys + 0.5
    a = np.column_stack([2 * x, 2 * y, np.ones(len(x))])
    (cx, cy, c), *_ = np.linalg.lstsq(a, x * x + y * y, rcond=None)
    return float(cx), float(cy), float(math.sqrt(c + cx * cx + cy * cy))


def outer_circle(ys, xs):
    """The circle of the OUTER EDGE of a broken round outline as drawn: of every degree about a first middle the
    farthest painted pixel; of 600 circles through three of those (drawn by the seed, not by chance) the one that
    most of them stand within a pixel of; the best circle through those that do; twice over, the degrees counted
    anew about the middle found. What stands off it is a piece a body covers or a raised end that climbs past the edge."""
    cx, cy, r = circle_of(ys, xs)
    x, y = xs + 0.5, ys + 0.5
    rng = np.random.default_rng(20261202)
    keep = None
    for _ in range(2):
        d = np.hypot(x - cx, y - cy)
        deg = np.floor(np.degrees(np.arctan2(y - cy, x - cx))).astype(int) % 360
        far = {}
        for i in np.argsort(d):
            far[deg[i]] = i          # the last of a degree is its farthest
        idx = np.array(sorted(far.values()))
        best = None
        for _ in range(600):
            three = rng.choice(idx, 3, replace=False)
            try:
                fx, fy, fr = circle_of(y[three] - 0.5, x[three] - 0.5)
            except (ValueError, np.linalg.LinAlgError):
                continue
            if not (0.5 * r < fr < 2 * r):
                continue
            near = np.abs(np.hypot(x[idx] - fx, y[idx] - fy) - fr) <= 1.0
            if best is None or int(near.sum()) > int(best.sum()):
                best = near
        keep = idx[best]
        for _ in range(4):
            cx, cy, r = circle_of(y[keep] - 0.5, x[keep] - 0.5)
            keep = idx[np.abs(np.hypot(x[idx] - cx, y[idx] - cy) - r) <= 1.0]
    # a pixel's far corner, not its middle, is the edge: half a pixel more
    return cx, cy, r + 0.5, len(keep)


def outer_octagon(ys, xs):
    """The octagon as drawn, read off its two upright sides and the flat side under the bearer: the middle between the
    leftmost and the rightmost painted pixel, half their distance (the octagon's inner radius to its outer edge), and
    the lowest painted pixel less that (a raised end of the flat side under the bearer climbs inward, so the lowest
    paint is the side's own edge)."""
    left, right, low = float(xs.min()), float(xs.max()) + 1, float(ys.max()) + 1
    inner = (right - left) / 2
    return (left + right) / 2, low - inner, inner


def load(window):
    folder = os.path.join(STILLS, f'ban_a_{window}')
    facts = json.load(open(os.path.join(folder, f'ban-{window}.json')))
    pic = lambda name: Image.open(os.path.join(folder, name)).convert('RGB')
    return folder, facts, pic


def unlike(pics, where):
    """Every picture of a row against every other: the least count of pixels that differ; stops where two are equal."""
    least = None
    for i in range(len(pics)):
        for j in range(i + 1, len(pics)):
            n = int((change(pics[i], pics[j]).sum(axis=2) > 0).sum())
            assert n > 0, ('two stills set side by side are equal pixel for pixel', where, i, j)
            least = n if least is None else min(least, n)
    return least


def main():
    words = json.load(open(os.path.join(HERE, 'aura_words.json')))
    rows = [row('DUSK KNIGHT: THE WAR BANNER\'S AURA (THE RALLY\'S CIRCLE, THE FORMATION SKIN\'S OCTAGON), THE PENNANT OVER A LINKED BODY AND THE REFRESH\'S PULSE (the part fx-banner): DRAWN BY SCRIPT, NO TAKE, NO NEW FRAME IN ANY PACK, NOTHING BUILT INTO THE GAME.', size=40),
            row(words['what'] + f' THE TREE of the stills: {TREE}. ' + STATUS, size=22)]
    numbers = {}
    for window, title in WINDOWS:
        folder, facts, pic = load(window)
        ticks = sorted({f['tick'] for f in facts if f['what'] == 'aura'})
        floors = {}
        for t in ticks:
            bare = pic(f'ban-{window}-t{t}-bare.png')
            floors[t] = float(np.median(light(bare)))
        order = sorted(ticks, key=lambda t: floors[t])
        named = {order[0]: 'THE DARKEST FLOOR', order[-1]: 'THE PALEST FLOOR'}
        numbers[f'{window} floors'] = f'the window\'s median light, darkest tick {order[0]}: {floors[order[0]]:.3f}; palest tick {order[-1]}: {floors[order[-1]]:.3f}'
        assert floors[order[0]] < floors[order[-1]], ('the two floors are one light', window, floors)
        for t in order:
            aura = {(f['set']['card'], f['set']['skin'], f['set']['as'], f['set']['bone'], round(f['laid']['share'] * 100)): f for f in facts if f['what'] == 'aura' and f['tick'] == t}
            base = pic(f'ban-{window}-t{t}-mark.png')
            bare = pic(f'ban-{window}-t{t}-bare.png')
            k = aura[('rally', 'circle', 'mine', 'warm', 80)]['pxPerL']
            in_mark = change(base, bare).sum(axis=2) > SEEN
            edge = change(base, bare).sum(axis=2) > EDGE
            assert int(in_mark.sum()) > 0, ('the stand-in danger mark changed no pixel', window, t)
            mark = aura[('rally', 'circle', 'mine', 'warm', 80)]['mark']
            said_all = []
            for card, skin in (('rally', 'circle'), ('march', 'octagon')):
                reach = VIEWS[CARDS[card]]['numbers']['range_L']
                tell = VIEWS[CARDS[card]]['numbers']['tell_s']
                f80 = aura[(card, skin, 'mine', 'warm', 80)]
                bx, by, r = f80['laid']['bearer']['px'], f80['laid']['bearer']['py'], f80['laid']['rPx']
                assert abs(r - reach * k) < 0.01 and abs(f80['laid']['rL'] - reach) < 1e-9, ('the stand-in is not the card\'s reach', r, reach * k)
                pics = {s: pic(f'ban-{window}-t{t}-{card}-{skin}-mine-warm-s{s}.png') for s in SHARES}
                least = unlike([base] + [pics[s] for s in SHARES], (window, t, card))
                radii, painted = {}, {}
                for s in SHARES:
                    on = change(pics[s], base).sum(axis=2) > SEEN
                    ys, xs = np.nonzero(on)
                    assert len(xs) > 0, ('nothing painted', window, t, card, s)
                    painted[s] = (on, ys, xs)
                    radii[s] = float(np.hypot(xs + 0.5 - bx, ys + 0.5 - by).max()) / r
                assert radii[10] < radii[20] < radii[33] <= radii[80] + 0.02, ('the outline does not run outward', radii)
                on, ys, xs = painted[80]
                if skin == 'circle':
                    cx, cy, cr, used = outer_circle(ys, xs)
                    how = f'the circle of its OUTER EDGE as drawn ({used} degrees of it bare of bodies and of raised ends): radius {cr:.2f} px against the reach\'s {r:.2f} px ({cr - r:+.2f} px)'
                    assert abs(cr - r) <= ROOM, ('the drawn circle is not the reach', window, t, cr, r)
                else:
                    cx, cy, inner = outer_octagon(ys, xs)
                    corner = inner / math.cos(math.pi / 8)
                    how = f'read off its two upright sides and the flat side under the bearer: the sides\' outer edges {2 * inner:.0f} px apart, so its corners lie {corner:.2f} px out against the reach\'s {r:.2f} px ({corner - r:+.2f} px: its corners would lie on the circle and are left open)'
                    assert corner <= r + ROOM, ('the drawn octagon passes the reach', window, t, corner, r)
                off = math.hypot(cx - bx, cy - by)
                d = np.hypot(xs + 0.5 - bx, ys + 0.5 - by)
                low = float(d[ys + 0.5 > by + r / 2].max())    # the lower part (more than half the reach under the bearer): a raised end climbs inward there
                high = float(d.max())                           # the whole: a raised end of the upper half climbs outward
                assert low <= r + ROOM, ('the outline lies outside its footprint, raised ends apart', window, t, card, low, r)
                assert off <= ROOM, ('the outline\'s middle is not the bearer\'s drawn place', window, t, card, off)
                # where the danger mark lies over it: its dark edge line stands unbroken, and under its fill the outline is weaker
                d80 = change(pics[80], base).sum(axis=2)
                crossed = int((on & in_mark).sum())
                on_edge = int(((d80 > SEEN) & edge).sum())
                weak = float(d80[on & in_mark].mean()) / float(d80[on & ~in_mark].mean()) if crossed else float('nan')
                # the light of its bone and of its graphite against the floor it lies on, outside the mark
                l_now, l_floor = light(pics[80]), light(base)
                out = on & ~in_mark
                bone = out & (l_now > l_floor)
                dark = out & (l_now <= l_floor)
                c_bone = (float(np.median(l_now[bone])) + 0.05) / (float(np.median(l_floor[bone])) + 0.05)
                c_dark = (float(np.median(l_floor[dark])) + 0.05) / (float(np.median(l_now[dark])) + 0.05)
                said = (f'{CARDS[card].upper()}, the {skin.upper()}: reach `range_L` {reach} L = {r:.1f} px, tell `tell_s` {tell} s. MEASURED on the drawn stills, each against the same tick with the danger mark alone: '
                        f'the five stills differ each from each (the least pair {least} px); THE OUTLINE\'S MIDDLE {off:.2f} px from the stand-in bearer\'s drawn place (0 wanted), {how}; '
                        f'its farthest paint at the four moments {radii[10]:.3f}, {radii[20]:.3f}, {radii[33]:.3f}, {radii[80]:.3f} of the reach; whole, the lower part (more than half the reach under the bearer) ends at {low / r:.3f} of the reach, {low - r:+.1f} px against the footprint\'s edge (0 or less wanted; the arcs are straight steps and the page softens an edge over a pixel) and a raised end of the upper half climbs to {high / r:.3f} ({max(0.0, high - r):.1f} px past the footprint); '
                        f'UNDER THE DANGER MARK ({mark["attack"]}, a {mark["kind"]} of the ride\'s own, laid again by the page): {crossed} px of the outline lie where the mark lies, they changed {weak:.2f} as much as the outline on bare floor, and {on_edge} px of the mark\'s dark edge line changed (0 = the edge runs unbroken over it); '
                        f'ITS LIGHT against the floor under it: the bone {c_bone:.2f}:1, the floor against the graphite {c_dark:.2f}:1 (LR290 (3) names 1.5:1 to 2.5:1 and is not yet a judge).')
                said_all.append(said)
                numbers[f'{window} tick {t} {card}'] = said
                side = int(min(2 * r + 2 * 0.45 * k, (W - GAP * (len(SHARES) + 2)) / (len(SHARES) + (1 if skin == 'circle' and 2 * r + 0.9 * k < (W - 6 * GAP) / 5 else 0))))
                cells = [cell(about(pics[s], bx, by, side, side), ('WHOLE (0.80 of the tell)' if s == 80 else f'{s / 100:.2f} OF THE TELL')) for s in SHARES]
                if (side + GAP) * 5 + GAP <= W:
                    cells = [cell(about(base, bx, by, side, side), 'NO AURA: the mark alone')] + cells
                rows.append(row(f'{title}, {named[t]} of the ride (tick {t}, the window\'s median light {floors[t]:.3f}). ' + said + ' At the game\'s size.', cells, gap=GAP, size=20))
            # the same circle, whole: as the game paints the Banner's hazard today, as the marks' aura family would, and the three bones
            f80 = aura[('rally', 'circle', 'mine', 'warm', 80)]
            bx, by, r = f80['laid']['bearer']['px'], f80['laid']['bearer']['py'], f80['laid']['rPx']
            five = [('rally', 'circle', 'built', 'warm', 'TODAY: the marks\' plain cue'), ('rally', 'circle', 'aura', 'warm', 'the marks\' `aura` family'),
                    ('rally', 'circle', 'mine', 'plain', 'MINE, bone-white'), ('rally', 'circle', 'mine', 'warm', 'MINE, warm bone (PICK)'), ('rally', 'circle', 'mine', 'gold', 'MINE, bone-gold')]
            pics = [pic(f'ban-{window}-t{t}-{c}-{s}-{a}-{b}-s80.png') for c, s, a, b, _ in five]
            least = unlike(pics, (window, t, 'five'))
            lights = []
            for p in pics:
                on = (change(p, base).sum(axis=2) > SEEN) & ~in_mark
                l_now, l_floor = light(p), light(base)
                bone = on & (l_now > l_floor)
                lights.append((int(on.sum()), (float(np.median(l_now[bone])) + 0.05) / (float(np.median(l_floor[bone])) + 0.05)))
            side = int(min(2 * r + 0.9 * k, (W - 6 * GAP) / 5))
            said = (f'{title}, {named[t]} (tick {t}): THE RALLY\'S CIRCLE WHOLE, FIVE WAYS. MEASURED: the five stills differ each from each (the least pair {least} px); painted outside the mark '
                    + ', '.join(f'{n} px' for n, _ in lights) + '; the light part against the floor ' + ', '.join(f'{c:.2f}:1' for _, c in lights) + ', left to right. The first is what the game paints for the Banner\'s hazard today (three steady arcs, off-white, the tell alone); the second is the marks\' painter\'s own family for an aura, which no maker asks for the Banner; the last three are the sheet\'s outline in three bones.')
            numbers[f'{window} tick {t} five'] = said
            rows.append(row(said, [cell(about(p, bx, by, side, side), five[i][4]) for i, p in enumerate(pics)], gap=GAP, size=20))
        # the pennant and the pulse, at the first of the two ticks
        t = order[0]
        pen = [f for f in facts if f['what'] == 'pennant' and f['tick'] == t][0]
        over = pen['over']
        mx = (min(o['px'] for o in over) + max(o['px'] for o in over)) / 2
        my = (min(o['py'] for o in over) + max(o['py'] for o in over)) / 2
        bare, plain = pic(f'ban-{window}-t{t}-bare.png'), pic(f'ban-{window}-t{t}-pennant.png')
        on = change(plain, bare).sum(axis=2) > SEEN
        ys, xs = np.nonzero(on)
        assert len(xs) > 0, ('no pennant painted', window, t)
        # each painted pixel to the body it hangs nearest over
        feet = np.array([[o['px'], o['py'] - 1.5 * o['rPx']] for o in over])
        owner = np.argmin(np.hypot(xs[:, None] + 0.5 - feet[None, :, 0], ys[:, None] + 0.5 - feet[None, :, 1]), axis=1)
        sizes = []
        for i, o in enumerate(over):
            m = owner == i
            assert int(m.sum()) > 0, ('a linked body has no pennant painted', window, t, o['id'])
            sizes.append((int(xs[m].max() - xs[m].min() + 1), int(ys[m].max() - ys[m].min() + 1), float(o['py'] - ys[m].max() - 1), 2 * o['rPx']))
        wide_px, tall_px = float(np.median([s[0] for s in sizes])), float(np.median([s[1] for s in sizes]))
        lift = float(np.median([s[2] for s in sizes]))
        body = float(np.median([s[3] for s in sizes]))
        pulse = {}
        for after in (2, 5, 9):
            p_bare, p_plain = pic(f'ban-{window}-t{t}-pulse-a{after}-bare.png'), pic(f'ban-{window}-t{t}-pulse-a{after}-plain.png')
            p_cloth, p_floor = pic(f'ban-{window}-t{t}-pulse-a{after}.png'), pic(f'ban-{window}-t{t}-pulse-a{after}-floor.png')
            unlike([p_bare, p_plain, p_cloth, p_floor], (window, t, 'pulse', after))
            pulse[after] = (p_bare, p_plain, p_cloth, p_floor, int((change(p_cloth, p_plain).sum(axis=2) > SEEN).sum()), int((change(p_floor, p_plain).sum(axis=2) > SEEN).sum()))
        f_p = [f for f in facts if f['what'] == 'pulse'][0]
        ticks_p = f_p['pulseTicks']
        assert pulse[2][4] > pulse[9][4] > 0 and pulse[2][5] > 0 and pulse[9][5] > 0, ('the pulse does not go out', [(a, pulse[a][4], pulse[a][5]) for a in pulse])
        said = (f'{title}, {named[t]} (tick {t} and the ride\'s own {", ".join(str(a) for a in pulse)} ticks after it): THE PENNANT over {len(over)} bodies the Marching Rally would link (`targets`), none of them linked by the ride, and THE REFRESH\'S PULSE over {ticks_p} ticks (the card\'s `strike_s`: a PICK, the plan names no length). '
                f'MEASURED on the drawn stills: the pennant against the same tick bare: {len(xs)} px painted, every body has one, the median {wide_px:.0f} x {tall_px:.0f} px over a body\'s box of {body:.0f} px, its foot {lift:.0f} px above the body\'s place; '
                f'the pulse against the pennant alone on the same tick, at {", ".join(str(a) for a in pulse)} ticks: OVER THE CLOTH (the pick) {", ".join(str(pulse[a][4]) for a in pulse)} px changed, ON THE FLOOR (the other reading of "on the shared aura layer") {", ".join(str(pulse[a][5]) for a in pulse)} px; the four stills of each tick differ each from each. '
                'Upper row at the game\'s size: no pennant, the pennant, the pulse over the cloth at the three ticks, the pulse on the floor at the three ticks. Lower rows at 200 percent (enlarged: not the game\'s size).')
        numbers[f'{window} tick {t} pennant'] = said
        side = int(min(280, (W - 9 * GAP) / 8))
        rows.append(row(said, [cell(about(bare, mx, my, side, side), 'BARE'), cell(about(plain, mx, my, side, side), 'PENNANT')]
                        + [cell(about(pulse[a][2], mx, my, side, side), f'CLOTH +{a}') for a in pulse]
                        + [cell(about(pulse[a][3], mx, my, side, side), f'FLOOR +{a}') for a in pulse], gap=GAP, size=20))
        half = 260
        rows.append(row('', [cell(about(plain, mx, my, half, half), 'THE PENNANT, 200 percent', 2)] + [cell(about(pulse[a][2], mx, my, half, half), f'PULSE OVER THE CLOTH, +{a} ticks, 200 percent', 2) for a in pulse], gap=GAP, size=20))
        rows.append(row('', [cell(about(pulse[a][3], mx, my, half, half), f'PULSE ON THE FLOOR, +{a} ticks, 200 percent', 2) for a in pulse], gap=GAP, size=20))
    rows.append(row(words['faults'], size=22))
    rows.append(row(words['seam'], size=22))
    out = os.path.join(HERE, 'proof')
    os.makedirs(out, exist_ok=True)
    json.dump(numbers, open(os.path.join(out, 'aura-measured.json'), 'w'), indent=1)
    finish(rows, out, 'Dusk Knight - The War Banner aura circle and octagon unfolding under a danger mark pennant and refresh pulse drawn by script on the dev page wide and upright phone nothing built')


main()
