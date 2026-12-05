#!/usr/bin/env python3
"""THE UNBROKEN CHARGE: A SHEET OF ITS LOOK FROM THE PLAN'S OWN WORDS, BY SCRIPT FROM KEPT PIECES (the mapper's
row O961; the lead's order of Dec 4, 2026, 9:30 PM MT: "a sheet of its look from the plans own words first, by
script from kept pieces where they serve, before any take"). NOTHING OF IT IS IN THE GAME: the painter stands
under src/world/effects/dev/ (unbroken.ts), no line of src/world/effects/index.ts names it, no frame was added.

    python3 assets-src/fx-unbroken/charge_proof.py <stills folder> "<the tree of the stills, in words>"

<stills folder> holds charge_wide/ and charge_phoneUpright/, each written by
    node src/world/effects/dev/still.mjs --windows <window> --replay <a stored ride> --charge <ticks> --mark sector,0.5,0,0.6
(dev.ts, chargeHere: stand-ins of the shapes the rules lay for the fusion, in a copy of the list of shapes).

WHAT IT PROVES ON THE STILLS BEFORE THE SHEET IS WRITTEN (a check that fails stops it; no sheet is written):
  - the stills set side by side in a row differ each from each, pixel for pixel;
  - every measure is taken on the DRAWN still against the same tick with nothing laid, never from the state
    the stand-in was laid into: the thrust's farthest paint along the knight's facing against the lane's far
    end; the wave's farthest paint from the knight's drawn place against the front the painter says (thrown)
    or the rules' whole circle (whole); the parents' the same against their own rules;
  - the wind-ups (`tell@`, `waveTell@`) paint NOTHING: 0 px differ from the still with nothing laid;
  - inside the stand-in danger mark the look held down is fainter than the look whole, by the summed change
    of the pixels inside the mark; where the two stills are ONE picture (a scene that does not yet hold a
    listed look down, kit/REQUESTS.md R88) that is said and the look is shown once, not held down.
Every number of the game is read by name from src/data (settings.json, views.json); the painter's shares are
read out of its own file. Nothing here is typed from the plan.
"""
import json, math, os, re, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
from look_proof import about, cell, change, row, finish  # noqa: E402

STILLS, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted
W = 2400             # the sheet's width
GAP = 12
PAST = 1.15          # the wave piece's soft outer edge: no farther than this share of the circle laid (MEASURED 1.09 to 1.12)
ROOM = 3.0           # px: a soft edge and a piece's own ragged end
WINDOWS = (('wide', 'WIDE 1920x1080'), ('phoneUpright', 'UPRIGHT PHONE 1179x2556'))
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
SETTINGS = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
VIEWS = json.load(open(os.path.join(ROOT, 'src', 'data', 'views.json')))


def setting(name):
    s = SETTINGS[name] if name in SETTINGS else SETTINGS['settings'][name]
    return s['value']


def last(name):
    v = setting(name)
    return v[-1] if isinstance(v, list) else v


def painter():
    """The painter's own shares, read from its file (src/world/effects/dev/unbroken.ts, CHARGE): not typed here."""
    src = open(os.path.join(ROOT, 'src', 'world', 'effects', 'dev', 'unbroken.ts')).read()
    body = src[src.index('export const CHARGE = {'):]
    body = body[:body.index('} as const')]
    code = '\n'.join(line for line in body.split('\n') if not line.strip().startswith(('/', '*')))
    return {name: float(eval(value, {'__builtins__': {}}, {})) for name, value in re.findall(r'(\w+):\s*([0-9][0-9. /]*),', code)}


CHARGE = painter()


def painted(now, bare):
    return change(now, bare).sum(axis=2) > SEEN


def unlike(pics, where):
    least = None
    arrays = [np.asarray(p.convert('RGB')) for p in pics]
    for i in range(len(pics)):
        for j in range(i + 1, len(pics)):
            n = int((arrays[i] != arrays[j]).any(axis=2).sum())
            assert n > 0, ('two stills set side by side are equal pixel for pixel', where, i, j)
            least = n if least is None else min(least, n)
    return least


def far_from(on, kx, ky):
    ys, xs = np.nonzero(on)
    assert len(xs) > 0, 'nothing was painted'
    return float(np.hypot(xs + 0.5 - kx, ys + 0.5 - ky).max())


def rim_of(now, bare, kx, ky):
    """The ring's RIM: the distance from the knight's drawn place at which the picture changed most, ring by ring of one pixel (the mean change)."""
    ch = change(now, bare).sum(axis=2).astype(float)
    yy, xx = np.indices(ch.shape)
    d = np.hypot(xx + 0.5 - kx, yy + 0.5 - ky).astype(int).ravel()
    total = np.bincount(d, weights=ch.ravel())
    count = np.maximum(1, np.bincount(d))
    return float((total / count).argmax() + 0.5)


def far_along(on, kx, facing):
    ys, xs = np.nonzero(on)
    assert len(xs) > 0, 'nothing was painted'
    return float(((xs + 0.5 - kx) * facing).max())


def t_of(f, shape_what):
    """The scene's share of a shape's life at the END of the still's tick (src/scenes/level/model.ts, shapes: t = (now + alpha - from) / (until - from))."""
    l = next(x for x in f['laid'] if x['what'] == shape_what)
    span = l['until'] - l['from']
    return min(1.0, max(0.0, (f['tick'] + 1 - l['from']) / span)) if span > 0 else 1.0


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


def window_rows(window, title, rows, numbers):
    folder = os.path.join(STILLS, f'charge_{window}')
    facts = json.load(open(os.path.join(folder, f'charge-{window}.json')))
    ticks = sorted({f['tick'] for f in facts})
    for tick in ticks:
        of = {f['what']: f for f in facts if f['tick'] == tick}
        pic = lambda what: Image.open(os.path.join(folder, of[what]['file'])).convert('RGB')
        bare = pic('bare')
        k = of['bare']['knight']
        kx, ky, facing, px = k['px'], k['py'], k['facing'], k['pxPerL']
        body = setting('rider_body_radius_L') * px
        lane_f = setting('f_unbroken_couch_length_L') * px
        lane_p = last('w_lance_couch_length_L') * px
        jab = last('w_lance_jab_length_L') * px
        half = setting('w_lance_lane_width_L') / 2 * px
        wave_f = setting('f_unbroken_wave_radius_L') * px
        wave_p = last('w_bulwark_radius_L') * px
        where = f'{title}, tick {tick}'
        said = {}

        def cut_lane(im, length):
            w = int(length + half + 2 * body + 60)
            cx = kx + facing * (w / 2 - body - 30)
            return about(im, cx, ky, min(w, im.width), int(2 * max(half, body) + 160))

        def cut_round(im, r):
            side = int(2 * r + 60)
            return about(im, kx, ky, side, side)

        # 1. AS THE GAME SHOWS IT TODAY: the rules' shapes with no painter named
        rule = pic('rule-s50')
        n_rule = int(painted(rule, bare).sum())
        # 2. THE THRUST beside its parent
        shares = (10, 50, 90)
        thrusts, parents = [pic(f'thrust-s{s}') for s in shares], [pic(f'parents-thrust-s{s}') for s in shares]
        unlike(thrusts + parents, (where, 'thrust'))
        cells = []
        reach = []
        for s, im, par in zip(shares, thrusts, parents):
            a, b = far_along(painted(im, bare), kx, facing), far_along(painted(par, bare), kx, facing)
            reach.append((s, a, b))
            assert a <= lane_f + half + ROOM, ('the fusion\'s thrust is painted past its lane\'s far end', where, s, a, lane_f + half)
            assert b <= lane_p + half + ROOM, ('the Lance\'s thrust is painted past its lane\'s far end', where, s, b, lane_p + half)
            cells.append(cell(cut_lane(par, lane_f), f'THE LANCE (PARENT), {t_of(of[f"parents-thrust-s{s}"], "thrust"):.2f} OF ITS HIT WINDOW: PAINT TO {b:.0f} PX OF {lane_p + half:.0f}'))
            cells.append(cell(cut_lane(im, lane_f), f'THE FUSION, {t_of(of[f"thrust-s{s}"], "thrust"):.2f}: PAINT TO {a:.0f} PX OF {lane_f + half:.0f}'))
        jab_im = pic('jab-s50')
        j = far_along(painted(jab_im, bare), kx, facing)
        assert j <= jab + half + ROOM, ('the jab is painted past its lane\'s far end', where, j, jab + half)
        cells.append(cell(cut_lane(jab_im, lane_f), f'THE FUSION\'S JAB (NOT COUCHED), 0.50: PAINT TO {j:.0f} PX OF {jab + half:.0f}'))
        said['thrust'] = (f'{where}. THE THRUST (BALANCE-weapons.md l.1099 "Keeps from the Lance: jab and couched thrust on the facing"; l.1101 "Couched lane 6.0 L"): THE LANCE\'S OWN THRUST, the same painter on the same pieces, as long as the lane the rules hit in. '
                          f'The couched lane is {lane_f / px:g} L by the data (`f_unbroken_couch_length_L`), the Lance\'s last rank {lane_p / px:g} L (`w_lance_couch_length_L`), {setting("w_lance_lane_width_L"):g} L wide; one L is {px:.2f} px. MEASURED on the drawn stills, each against the same tick with nothing laid: '
                          f'the farthest paint along the knight\'s facing from his drawn place, the fusion\'s ' + ', '.join(f'{a:.1f} px at {s / 100:.2f}' for s, a, _ in reach) + f' (the lane\'s round end lies at {lane_f + half:.1f} px), the Lance\'s ' + ', '.join(f'{b:.1f} px' for _, _, b in reach) + f' (its end at {lane_p + half:.1f} px); the jab\'s {j:.1f} px (its end at {jab + half:.1f} px). The {len(thrusts) + len(parents)} stills differ each from each.')
        rows.extend(cells_in_rows(said['thrust'] + ' At the game\'s size.', cells))

        # 3. THE WAVE: the parent, the front thrown by the painter, the whole circle as the rules list it
        cells, fronts, rims = [], [], []
        waves = {kind: [pic(f'{kind}-s{s}') for s in shares] for kind in ('parents-wave', 'wave-thrown-warm', 'wave-thrown-plain', 'wave-whole-warm')}
        # the ring laid WHOLE stands still for a part of its life: two of its stills may be one picture; said, never shown as two
        shown = {kind: list(zip(shares, pics)) for kind, pics in waves.items()}
        kept, twice = [], []
        for sh, im in shown['wave-whole-warm']:
            if any(not (np.asarray(im) != np.asarray(o)).any() for _, o in kept):
                twice.append(sh)
            else:
                kept.append((sh, im))
        shown['wave-whole-warm'] = kept
        unlike([im for v in shown.values() for _, im in v], (where, 'wave'))
        names = {'parents-wave': 'THE BULWARK (PARENT)', 'wave-thrown-warm': 'THROWN, WARM RING (MY PICK)', 'wave-thrown-plain': 'THROWN, NO WARM RING', 'wave-whole-warm': 'WHOLE AS THE RULES LIST IT, WARM RING'}
        for kind, pics in shown.items():
            for s, im in pics:
                f = of[f'{kind}-s{s}']
                t = t_of(f, 'wave')
                d = far_from(painted(im, bare), kx, ky)
                laid_r = next(x for x in f['laid'] if x['what'] == 'wave')['shape']['r'] * px
                fronts.append((kind, s, t, d, laid_r))
                # the ring's crisp rim lies on the front (open.ts, bulwarkWave); its soft outer edge runs past it: both are measured, the rim is held
                rim = rim_of(im, bare, kx, ky)
                rims.append((kind, s, rim, laid_r))
                assert rim <= laid_r + ROOM, ('the wave\'s rim is painted past the circle the rules list', where, kind, s, rim, laid_r)
                assert d <= laid_r * PAST + ROOM, ('the wave\'s soft edge is painted far past the circle the rules list', where, kind, s, d, laid_r)
                cells.append(cell(cut_round(im, max(wave_f, wave_p)), f'{names[kind]}, {t:.2f}: {d:.0f} PX OF {laid_r:.0f}'))
        said['wave'] = (f'{where}. THE WAVE (l.1099 "From the Bulwark: the shockwave"; l.1100 "one wave round the knight (one per attack, not per foe)"; SOUND.md l.346 "a deep plate-backed boom leaving on all sides with a warm ring of bronze inside it"): THE BULWARK\'S RING. '
                        f'The fusion\'s radius is {wave_f / px:g} L (`f_unbroken_wave_radius_L`), the Bulwark\'s last rank {wave_p / px:g} L (`w_bulwark_radius_L`). THE RULES OF THE FUSION LIST THE WHOLE CIRCLE on every tick of the hit span (src/sim/weapons/unbroken_charge.ts l.113); the Bulwark\'s own list the front as it grows (iron_bulwark.ts l.74). '
                        f'THROWN: the painter runs the front itself from the Bulwark\'s start to the circle over the listed life. WHOLE: the ring stands on the circle from the first tick. THE WARM RING: the same piece once more at {CHARGE["warmAt"]:g} of the front, in the gold the holy line\'s wings carry. '
                        f'MEASURED on the drawn stills: the farthest paint from the knight\'s drawn place against the circle laid: ' + '; '.join(f'{names[kind].lower()} at {t:.2f}: {d:.1f} of {r:.1f} px' for kind, s, t, d, r in fronts) + f'. THE RIM (where the picture changed most, ring by ring from his drawn place) against the same circle: ' + '; '.join(f'{names[kind].lower()} at {s / 100:.2f}: {rim:.1f} of {r:.1f} px' for kind, s, rim, r in rims) + '. So the farthest paint is the rim\'s own soft outer edge, past the circle that hits; the Bulwark\'s shipped ring does the same. ' + f'The {len(fronts)} stills differ each from each.' + (' THE RING LAID WHOLE at ' + ', '.join(f'{x / 100:.2f}' for x in twice) + ' is the same picture as at an earlier share, pixel for pixel (it stands still until it fades): shown once.' if twice else ''))
        rows.extend(cells_in_rows(said['wave'] + ' At the game\'s size.', cells))

        # 4. THE WIND-UPS: nothing
        n_tell = int((change(pic('tells-s50'), bare).sum(axis=2) > 0).sum())
        assert n_tell == 0, ('a wind-up of the fusion paints', where, n_tell)

        # 5. THE SHIELD: ready, and a block
        ready = pic('shield-ready')
        blocks = [(s, pic(f'block-s{s}')) for s in (10, 40, 80)]
        unlike([ready] + [b for _, b in blocks], (where, 'shield'))
        d_ready = far_from(painted(ready, bare), kx, ky - CHARGE['shieldLift'] * body)
        want = CHARGE['shieldAt'] * body
        side = int(2 * want * (1 + CHARGE['blockOut']) + 160)
        cells = [cell(about(bare, kx, ky, side, side), 'NOTHING LAID'), cell(about(ready, kx, ky, side, side), f'READY: FARTHEST PAINT {d_ready:.0f} PX OF {want:.0f}')]
        outs = []
        for s, im in blocks:
            d = far_from(painted(im, bare), kx, ky - CHARGE['shieldLift'] * body)
            outs.append((s, d))
            cells.append(cell(about(im, kx, ky, side, side), f'A BLOCK, {s / 100:.2f} OF ITS FLASH GONE'))
        said['shield'] = (f'{where}. THE SHIELD (l.1100 "While couched, the shield blocks one enemy hit every `f_unbroken_block_every_s` (Shielded while galloping); not couched, it does not block."): THE RULES LAY NO SHAPE FOR IT TODAY (the block is the beat `block` alone): these stills are the sheet\'s offer of a seam. '
                          f'READY: one crescent of the steel line\'s pulse before the knight on his facing, lifted to his chest, at {CHARGE["shieldRest"]:g} of its paint; it stands, it does not turn or breathe. A BLOCK: the crescent at its whole paint with light, thrown out {CHARGE["blockOut"]:g} of its radius and back, and the guard\'s spark on it. '
                          f'MEASURED: the ready crescent\'s farthest paint {d_ready:.1f} px from the place the painter lays it about (wanted {want:.1f} px = {CHARGE["shieldAt"]:g} of the knight\'s body radius of {body:.1f} px); in a block ' + ', '.join(f'{d:.1f} px at {s / 100:.2f}' for s, d in outs) + '. The wind-ups of the thrust and of the wave (`tell@`, `waveTell@`) paint NOTHING, as the parents\': 0 px of that still differ from the still with nothing laid (not shown).')
        rows.extend(cells_in_rows(said['shield'] + ' At the game\'s size.', cells))

        # 6. ALL TOGETHER, and inside a danger mark
        whole_look = pic('all-s50')
        cells = [cell(cut_lane(rule, lane_f), f'AS THE GAME SHOWS IT TODAY (NO PAINTER): {n_rule} PX CHANGED'), cell(cut_lane(whole_look, lane_f), 'THRUST, WAVE AND SHIELD AT 0.50')]
        extra = ''
        if 'mark' in of:
            mark, held, full = pic('mark'), pic('all-s50-inmark-held'), pic('all-s50-inmark-whole')
            in_mark = painted(mark, bare)
            n_mark = int(in_mark.sum())
            one = not (np.asarray(held) != np.asarray(full)).any()
            if one:
                # the scene's hold-down (kit/REQUESTS.md R88) is not on this main: the painter that says the word and the one that does not draw ONE picture; said, shown once
                unlike([rule, whole_look, mark, full], (where, 'all'))
                c_full = float(change(full, mark).sum(axis=2)[in_mark].sum())
                assert n_mark > 0 and c_full > 0, ('the stand-in mark or the look inside it is missing', where, n_mark, c_full)
                cells += [cell(cut_lane(mark, lane_f), 'THE STAND-IN DANGER MARK ALONE'), cell(cut_lane(full, lane_f), 'IN THE MARK: NOT HELD DOWN ON THIS MAIN')]
                extra = (f' INSIDE A DANGER MARK (l.1206: the six fusions hold their light down inside a danger mark): the painter says the scene\'s word for it (`listed`, `dimInMark`, as the other weapons\' lines). NOT SHOWN HELD DOWN: MEASURED, the still of the painter that says the word EQUALS the still of the one that does not, pixel for pixel, '
                         f'because the scene of this main reads the word nowhere (kit/REQUESTS.md R88 is not built in src/scenes of main f66c178e: no line of it names `dimInMark`). The look lies over the mark\'s {n_mark} px at its whole strength here.')
                numbers[f'{window} tick {tick} in mark'] = {'markPx': n_mark, 'heldEqualsWhole': True}
            else:
                unlike([rule, whole_look, mark, held, full], (where, 'all'))
                c_held = float(change(held, mark).sum(axis=2)[in_mark].sum())
                c_full = float(change(full, mark).sum(axis=2)[in_mark].sum())
                assert n_mark > 0 and c_full > 0, ('the stand-in mark or the look inside it is missing', where, n_mark, c_full)
                assert c_held < c_full, ('the look held down inside the mark is not fainter than the look whole', where, c_held, c_full)
                cells += [cell(cut_lane(mark, lane_f), 'THE STAND-IN DANGER MARK ALONE'), cell(cut_lane(full, lane_f), 'IN THE MARK, NOT HELD DOWN'), cell(cut_lane(held, lane_f), f'IN THE MARK, HELD DOWN: {c_held / c_full:.2f} OF THE CHANGE')]
                extra = (f' INSIDE A DANGER MARK (l.1206: the six fusions hold their light down inside a danger mark): the painter says the scene\'s word for it (`listed`, as the other weapons\' lines) and the scene\'s sink holds it down. MEASURED on the {n_mark} px the stand-in mark paints: '
                         f'the look held down changes them {c_held / c_full:.2f} as much as the look not held down (summed over the three channels).')
                numbers[f'{window} tick {tick} in mark'] = {'markPx': n_mark, 'heldOverWhole': round(c_held / c_full, 4)}
        else:
            unlike([rule, whole_look], (where, 'all'))
        said['all'] = f'{where}. ALL THREE AT ONCE, beside what the game shows today for the rules\' shapes with no painter named ({n_rule} px changed against the still with nothing laid).' + extra
        rows.extend(cells_in_rows(said['all'] + ' At the game\'s size.', cells))
        numbers[f'{window} tick {tick}'] = {'pxPerL': px, 'knight': k, 'rulePx': n_rule, 'thrust': reach, 'jab': j, 'wave': fronts, 'shieldReady': d_ready, 'blocks': outs, 'tellsPx': n_tell, 'said': said}


def main():
    words = json.load(open(os.path.join(HERE, 'charge_words.json')))
    rows = [row('DUSK KNIGHT: THE UNBROKEN CHARGE (THE KNIGHT\'S LANCE + THE IRON BULWARK): A SHEET OF ITS LOOK FROM THE PLAN\'S OWN WORDS, BY SCRIPT FROM KEPT PIECES. NOTHING BUILT, NO TAKE, NO FRAME ADDED.', size=30),
            row(words['what'] + f' THE TREE of the stills: {TREE}. ' + STATUS, size=22)]
    numbers = {'painter': CHARGE}
    for window, title in WINDOWS:
        if os.path.isdir(os.path.join(STILLS, f'charge_{window}')):
            window_rows(window, title, rows, numbers)
    rows.append(row(words['faults'], size=22))
    rows.append(row(words['seam'], size=22))
    out = os.path.join(HERE, 'proof')
    os.makedirs(out, exist_ok=True)
    json.dump(numbers, open(os.path.join(out, 'charge-measured.json'), 'w'), indent=1)
    finish(rows, out, words['stem'])


main()
