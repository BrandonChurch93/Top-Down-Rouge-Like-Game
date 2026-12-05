#!/usr/bin/env python3
"""A LOOK, ONE TAKE, NOTHING CUT: THE STEEL LINE'S PULSE, TAKE 2 (the manager's BUILD-55 and BUILD-56 by the lead's
mails of Dec 4, 2026, 9:56 and 11:07 AM MT: the steel pulse is "the weakest of the looks": "the crescents carry
FX4-1's breadth and its streaks; and every body the pulse pushes is seen to be pushed"; no closed loop (LR290), no
warm spark, no gold, never the danger colour; "A NEW TAKE IS ALLOWED for it: take it"; "The breath and the pulse
must be seen on the palest floor (land 5)"; "nothing cut before my yes").

    python3 assets-src/fx-pulse/take2_proof.py <calm stills wide> <calm stills upright> <crowd stills wide> <crowd stills upright> "<the tree, in words>" [<refs>]

<calm stills ...>: a folder each of the still tool (src/world/effects/dev/still.mjs) with the calm tick CALM of the
built game, the knight on grass. <crowd stills ...>: a folder each with one still at least in which bodies stand
inside the pulse's radius (the first painted still of the folder is taken). <refs>: the folder with FX4-1.png read
out of origin/main (references/approved/).

THE TAKE IS LAID BY THIS SCRIPT IN MEMORY OVER THE STILL; nothing is cut, kept or built. HOW IT IS LAID: the left
piece (the four crescents) made round by its own box, its middle on the knight's place, its farthest paint on the
front's round; the front at each share of MOMENTS of the rule's radius (Ironclad's pulse, read by name from
src/data), turned clockwise by TURN degrees times that share (as the built pulse turns). The right piece (the
streaks) laid once for every body whose middle stands inside the rule's radius: along the line from the knight's
place through the body, its bright end toward the body, as long as the rule's requested push (read by name).

PROVED before the sheet is written (assert), MEASURED on the laid still itself as its change from the still it was
laid on: every laid still differs from its base; no paint lies beyond the front's round (SMEAR px for the scaling);
the middle of what is painted lies on the knight's place within PLACE of the front's radius, the offset said in px
(0 wanted); the turned lays differ from one another; the offer's colour differs from the paint as it is; every body
inside the radius has streak paint laid by it and the still with the streaks differs from the one without.
"""
import json, math, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
import look_proof as L  # noqa: E402
from look_proof import about, cell, change, row, setting, fit, on_grey, finish, lay  # noqa: E402

CALM_W, CALM_U, CROWD_W, CROWD_U = (os.path.abspath(a) for a in sys.argv[1:5])
TREE = sys.argv[5]
REF = sys.argv[6] if len(sys.argv) > 6 else '/tmp/ref'
CALM = 18300             # the calm tick of the stored rides: the knight on grass
MOMENTS = L.MOMENTS      # the front's shares of the radius shown (the sheets of take 1 had the same)
TURN = L.TURN            # degrees, clockwise on the screen, while the front runs from 0 to 1 (as built for take 1's keys)
SIDE = 1024              # px: the side of the square the crescents are made round in, in memory
HAZE = 8                 # of 255: the take's ground carries a haze of this opacity and under all over; it is no paint and is left out
SMEAR = L.SMEAR          # px: the scaling's own spread at an edge
PLACE = 0.06             # of the front's radius: the middle of the paint lies this near the knight's place
SEEN = 24                # of 765: a pixel whose three channels changed by more than this in sum counts as painted
NEAR = 0.6               # the streaks' bright end lies this share of the body's radius short of the body's middle
TALL = 0.5               # the streaks' bundle is this share of the body's box tall at the least (as painted it is about a quarter of its length)
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def parts(take):
    """The take's two pieces, each cropped to what is painted: the crescents (left) and the streaks (right), parted at the widest run of columns in which nothing is painted."""
    a = np.asarray(take.split()[3]) > HAZE
    cols = a.any(axis=0)
    xs = np.nonzero(cols)[0]
    best, start = (0, 0, 0), None
    for x in range(xs.min(), xs.max() + 1):
        if not cols[x] and start is None:
            start = x
        if cols[x] and start is not None:
            best, start = max(best, (x - start, start, x)), None
    assert best[0] > 0, 'the take does not part into two pieces'
    out = []
    for x0, x1 in ((xs.min(), best[1]), (best[2], xs.max() + 1)):
        ys = np.nonzero(a[:, x0:x1].any(axis=1))[0]
        piece = take.crop((int(x0), int(ys.min()), int(x1), int(ys.max()) + 1))
        piece.putalpha(piece.split()[3].point(lambda v: 0 if v <= HAZE else v))   # the take's faintest haze lies over its whole ground: left out
        out.append(piece)
    assert out[0].width > out[1].width, 'the crescents are not the left, larger piece'
    return out


def band(square):
    """On the crescents made round: along every whole degree that carries paint, the nearest and the farthest paint from the middle; the median breadth as a share of the farthest paint, and the empty wedges as painted."""
    a = np.asarray(square.split()[3]).astype(float)
    c = (square.width - 1) / 2
    ys, xs = np.nonzero(a > 40)
    r = np.hypot(xs - c, ys - c)
    deg = (np.degrees(np.arctan2(ys - c, xs - c)) % 360).astype(int)
    far = r.max()
    breadth = [(r[deg == d].max() - r[deg == d].min()) / far for d in range(360) if (deg == d).any()]
    return float(np.median(breadth)), float(max(breadth)), L.wedges(a > 40, c, c, far / 1.5 + 1), float(r.min() / far)


def rounded(ring):
    """The crescents made round by their own box (each way by its own measure), set in the middle of a clear square whose half side is the farthest paint from the middle: so the farthest paint lies on the square's inscribed round and a turn cuts nothing off."""
    sq = ring.resize((SIDE, SIDE), Image.LANCZOS)
    a = np.asarray(sq.split()[3])
    ys, xs = np.nonzero(a > 0)
    c = (SIDE - 1) / 2
    half = int(math.ceil(np.hypot(xs - c, ys - c).max())) + 1
    out = Image.new('RGBA', (2 * half, 2 * half), (0, 0, 0, 0))
    out.paste(sq, (half - SIDE // 2, half - SIDE // 2))
    return out


def wave(base, square, kx, ky, want, turn, alpha=1.0):
    p = square.rotate(-turn, Image.BICUBIC) if turn else square   # clockwise on the screen
    return lay(base, p, kx - want, ky - want, 2 * want, 2 * want, alpha)


def measure(out, base, kx, ky, want, where):
    d = change(out, base).sum(axis=2)
    assert (d > 0).any(), (where, 'the still with the take laid equals the still it was laid on')
    ys, xs = np.nonzero(d > 0)
    r = np.hypot(xs - kx, ys - ky)
    assert r.max() <= want + SMEAR, (where, 'the paint passes the front\'s round', float(r.max()), want)
    ys2, xs2 = np.nonzero(d > SEEN)
    mx, my = (xs2.min() + xs2.max()) / 2 - kx, (ys2.min() + ys2.max()) / 2 - ky
    assert math.hypot(mx, my) <= PLACE * want, (where, 'the middle of the paint is not on the knight\'s place', mx, my, want)
    r2 = np.hypot(xs2 - kx, ys2 - ky)
    gaps = L.wedges((d > SEEN).astype(int), kx, ky, want / 1.5 + 1)
    return float(r2.max()), float(r2.min()), mx, my, gaps, int((d > SEEN).sum()), float(d[d > SEEN].mean())


def streaks(base, piece, kx, ky, ppl, bodies, push):
    """The streaks laid once by every body: from `push` L on the knight's side of it to NEAR of its radius short of its middle, the bright end toward the body."""
    out = base.convert('RGBA')
    for b in bodies:
        ang = math.atan2(b['py'] - ky, b['px'] - kx)
        ex, ey = b['px'] - math.cos(ang) * b['rPx'] * NEAR, b['py'] - math.sin(ang) * b['rPx'] * NEAR
        w = push * ppl
        h = max(w * piece.height / piece.width, 2 * b['rPx'] * TALL)
        p = piece.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)
        one = Image.new('RGBA', out.size, (0, 0, 0, 0))
        one.paste(p, (round(ex - w), round(ey - h / 2)))
        out.alpha_composite(one.rotate(-math.degrees(ang), resample=Image.BICUBIC, center=(ex, ey)))
    return out.convert('RGB')


def first_painted(folder, window):
    f = L.facts_of(folder)
    s = [s for s in f['stills'] if s.get('mode') == 'painted' and s.get('window') == window][0]
    return L.still(folder, s['tick'], window)


def gaps_said(g):
    return f'{len(g)} empty wedges of {", ".join(str(x[1]) for x in g)} degrees' if g else 'NO empty wedge: paint lies along every whole degree of the round'


def rows_of(label, cells, size=22, gap=10):
    out, line, used = [], [], gap
    for c in cells:
        if line and used + c.width + gap > L.R.W:
            out.append(line)
            line, used = [], gap
        line.append(c)
        used += c.width + gap
    out.append(line)
    return [row(label if i == 0 else 'The same, on.', r, gap=gap, size=size) for i, r in enumerate(out)]


def main():
    take = Image.open(os.path.join(HERE, 'original', 't2_pulse.png'))
    ring, streak = parts(take)
    square = rounded(ring)
    offer = L.steel(square)
    assert change(Image.alpha_composite(Image.new('RGBA', square.size, (0, 0, 0, 255)), offer), Image.alpha_composite(Image.new('RGBA', square.size, (0, 0, 0, 255)), square)).any(), 'the offer\'s colour is the paint as it is'
    mid, most, gaps0, inner = band(square)
    radius, push = setting('mutation_steel_ironclad')[1], setting('mutation_steel_ironclad')[2]
    ref = Image.open(os.path.join(REF, 'FX4-1.png')).convert('RGB')
    rows = [row('DUSK KNIGHT: A LOOK, ONE TAKE, NOTHING CUT: THE STEEL LINE\'S PULSE, TAKE 2: FOUR BROAD CRESCENTS OF STREAKS TO THE APPROVED FX4-1, NO SPARK, NO GOLD, AND STREAKS BEHIND EVERY BODY IT PUSHES; LAID ON LAND 1\'S BUILT FLOOR AND ON THE PALEST FLOOR AT THE GAME\'S SIZE.', size=40),
            row(f'THE TAKE: assets-src/fx-pulse/original/t2_pulse.png, {take.width}x{take.height}, GENERATED by generate_image with the model gpt_image_2_6_flare named in the call; the tool\'s file, bytes untouched. Passed in: the approved FX4-1, FX7-1 and LA5. A WORKING PICTURE: Brandon has not seen it. IN THE GAME: NO. '
                f'MEASURED on the take: the crescents\' piece is {ring.width}x{ring.height} px ({abs(ring.width - ring.height) / max(ring.size) * 100:.0f} percent out of round by its box; made round here, each way by its own measure); along the round its band is {mid:.2f} of the radius broad at the median and {most:.2f} at the most (take 1\'s band: {L.BAND}); its nearest paint lies {inner:.2f} of the radius from the middle; '
                f'AS PAINTED: {gaps_said(gaps0)} (four clear gaps were asked: the ends of the crescents lie beside one another); the streaks\' piece is {streak.width}x{streak.height} px. '
                f'THE TREE of the stills: {TREE}. LAID BY THIS SCRIPT IN MEMORY OVER STILLS OF THE BUILT GAME (land 1) AND OVER A CUT OF LAND 5\'S APPROVED FLOOR PICTURE: it is not the build. HOW: the crescents\' middle on the knight\'s place, their farthest paint on the front\'s round, the front at {", ".join(str(m) for m in MOMENTS)} of the rule\'s radius '
                f'(Ironclad\'s pulse, {radius} L: game-plan/BALANCE-build.md l.148, read by name from src/data), turned clockwise {TURN:.0f} degrees times that share. THE STREAKS: one bundle by every body whose middle stands inside the radius, along the line from the knight through the body, its bright end toward the body, as long as the rule\'s requested push ({push} L, the same line of the plan). '
                f'The shares, the turn and where the streaks lie are PICKS of this sheet; none is built. A closed loop and glow on the floor are danger\'s alone (game-plan/LEAD-RULINGS.md l.377). ' + STATUS, size=24),
            row('THE TAKE WHOLE (on a mid grey; its ground is clear), and the measure of the look: the approved FX4-1, the steel attack (references/approved/). Neither at the game\'s size.',
                [cell(on_grey(take, 1170), 'THE TAKE, whole'), cell(fit(ref, 1170), 'FX4-1 (approved)')], gap=16, size=24)]
    numbers = {'band': [mid, most], 'wedges as painted': gaps0}
    for calm, crowd, window, title in ((CALM_W, CROWD_W, 'wide', 'WIDE 1920x1080'), (CALM_U, CROWD_U, 'phoneUpright', 'UPRIGHT PHONE 1179x2556')):
        # 1. the wave alone on grass, the calm tick
        s, base, _ = L.still(calm, CALM, window)
        kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
        side = round(2 * radius * ppl + 60)
        cells, said, outs = [], [], []
        for m in MOMENTS:
            want = radius * ppl * m
            out = wave(base, square, kx, ky, want, TURN * m)
            far, near, mx, my, gaps, _, _ = measure(out, base, kx, ky, want, (window, m))
            assert all(change(out, o).any() for o in outs), (window, m, 'two moments are one still')
            outs.append(out)
            said.append(f'the front at {m} ({want:.0f} px, turned {TURN * m:.0f} degrees): the farthest paint {far:.0f} px from the knight\'s place ({far - radius * ppl:+.0f} px against the rule\'s whole radius of {radius * ppl:.0f}), the nearest {near:.0f}; its middle {mx:+.1f}, {my:+.1f} px from the knight\'s place (0 wanted); {gaps_said(gaps)}')
            cells.append(cell(about(out, round(kx), round(ky), side, side), f'THE FRONT AT {m}'))
        steel_out = wave(base, offer, kx, ky, radius * ppl, TURN)
        assert change(steel_out, outs[-1]).any(), (window, 'the offer\'s colour laid equals the paint as it is laid')
        cells.append(cell(about(steel_out, round(kx), round(ky), side, side), f'THE FRONT AT 1, half toward steel white'))
        numbers[window] = said
        rows += rows_of(f'{title}, LAND 1\'S BUILT FLOOR, {ppl:.1f} px a L, the calm tick ({CALM}) of the stored ride as recorded, the knight on grass; 100 percent, the game\'s size. The rider\'s body is {setting("rider_body_radius_L")} L, {setting("rider_body_radius_L") * ppl:.0f} px, about his place. MEASURED on the laid stills: ' + '; '.join(said) + '. THE LAST: the same paint brought half the way to white (the offer\'s colour, ruled YES for take 1\'s keys: the lead, 11:07 AM MT).', cells)
        rows += rows_of(f'{title}: the front at 1, as painted and half toward steel white, at 200 percent (enlarged: not the game\'s size).',
                        [cell(about(outs[-1], round(kx), round(ky), side, side), 'THE FRONT AT 1, as painted, at 200 percent', 2)] + ([cell(about(steel_out, round(kx), round(ky), side, side), 'half toward steel white, at 200 percent', 2)] if window == 'phoneUpright' else []))
        # 2. the palest floor
        ground, f = L.land_floor('palest', window, ppl, L.FLOOR_L)
        gx = gy = ground.width / 2
        pale, pale_said = [], []
        for m in MOMENTS[1:]:
            for src, how in ((square, 'as painted'), (offer, 'half toward steel white')):
                out = wave(ground, src, gx, gy, radius * ppl * m, TURN * m)
                far, near, mx, my, gaps, px, mean = measure(out, ground, gx, gy, radius * ppl * m, (window, 'palest', m, how))
                pale_said.append(f'the front at {m}, {how}: {px} px change by more than {SEEN} of 765, the mean change of those {mean:.0f}')
                pale.append(cell(about(out, round(gx), round(gy), side, side), f'{m}, {how}'))
        numbers[window + ' palest'] = pale_said
        rows += rows_of(f'{title}, THE PALEST FLOOR OF THE EIGHT LANDS (land 5, {f["picture"].split("/")[-1]}; the place and the width of the picture STATED by the bodies\' painter), {ppl:.1f} px a L. A CUT OF THE APPROVED FLOOR PICTURE, NOT A STILL OF THE BUILD: no knight, no body. '
                        f'HOW MUCH OF IT IS SEEN, MEASURED as the change from the bare floor: ' + '; '.join(pale_said) + '. 100 percent.', pale)
        # 3. the bodies it pushes
        s, base, _ = first_painted(crowd, window)
        kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
        inside = [b for b in s['inView'] if math.hypot(b['px'] - kx, b['py'] - ky) <= radius * ppl]
        assert inside, (window, 'no body stands inside the pulse\'s radius')
        front = wave(base, square, kx, ky, radius * ppl, TURN)
        both = streaks(front, streak, kx, ky, ppl, inside, push)
        d = change(both, front).sum(axis=2) > SEEN
        assert d.any(), (window, 'the still with the streaks equals the one without')
        ys, xs = np.nonzero(d)
        on = sum(1 for b in inside if (np.hypot(xs - b['px'], ys - b['py']) <= b['rPx'] + push * ppl).any())
        assert on == len(inside), (window, 'a body inside the radius has no streak by it', on, len(inside))
        numbers[window + ' pushed'] = [s['tick'], len(inside), on]
        rows += rows_of(f'{title}: EVERY BODY THE PULSE PUSHES IS SEEN TO BE PUSHED: tick {s["tick"]} of the stored ride as recorded, a pulse taken as let off (the ride carries no steel line: the crescents and the streaks are laid by this script; THE BODIES STAND WHERE THE RIDE HAS THEM AND ARE NOT MOVED HERE; in the build the rules push them and the streaks would lie under them, here they lie over the floor and short of the body\'s middle). '
                        f'MEASURED: {len(inside)} bodies stand with their middle inside the rule\'s radius ({radius * ppl:.0f} px); streak paint lies by {on} of them, each bundle {push * ppl:.0f} px long ({push} L, the requested push). The gold on the bodies is the ride\'s own hit sparks of that tick, in every still of the row. 100 percent; the last at 200 percent.',
                        [cell(about(base, round(kx), round(ky), side, side), f'tick {s["tick"]}, the ride as it is'), cell(about(front, round(kx), round(ky), side, side), 'the front at 1, no streaks'), cell(about(both, round(kx), round(ky), side, side), 'the front at 1, WITH THE STREAKS')]
                        + [cell(about(both, round(kx), round(ky), side, side), 'WITH THE STREAKS, at 200 percent', 2)])
    w = L.words('pulse2take')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, 'proof'), 'Dusk Knight - Look take 2 of the steel pulse four broad crescents of streaks and streaks behind the pushed bodies beside FX4-1 laid on land 1 built floor and on the palest floor at the game size nothing cut 100 and 200 percent')
    print(json.dumps(numbers, indent=1))


if __name__ == '__main__':
    main()
