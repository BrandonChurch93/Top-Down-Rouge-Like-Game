#!/usr/bin/env python3
"""Writes the keys of the steel line's pulse as files for the pack (pieces/), from TAKE 2 as the picture tool
returned it (original/t2_pulse.png; bytes untouched), in the colour the lead ruled.

Run from the repository's root or from this folder: python3 assets-src/fx-pulse/cut.py

RULED (the lead, Dec 4, 2026, 1:14 PM MT): "THE PULSE: take 2 KEPT in the offer's colour, no further take: YES.
Keys by script: YES, the four parted so that four wedges stand empty on every tick (say the least wedge in
degrees), turning as built; one bundle under every pushed body for the ticks of its push."

Take 2 holds two pieces: four crescents about a middle (left) and a bundle of streaks (right). The take's ground
carries a haze of HAZE of 255 and under all over: it is no paint and is left out.
  crescent-1..4  the left piece made round (each way by its own measure), its colour brought STEEL of the way to
                 white, PARTED: each crescent keeps only its own part of the round, a whole turn over the number
                 of crescents less WEDGE degrees, its two ends soft over END degrees inside that and TAPER degrees
                 shorter on the band's rims than on its middle round (a blade's point, no cut by a ruler); where the parts
                 begin is the turn at which the most paint is kept (found here, said in pieces/index.json). So
                 between every two crescents a wedge of WEDGE degrees holds not one painted pixel: MEASURED below
                 on the pieces as written, all four as one, and asserted. The painter turns all four together
                 (src/world/effects/mutations.ts, steelPulse), so the wedges stand on every tick.
                 Each piece is written on a canvas of its own with the round's middle on the canvas's middle (its
                 anchor), so the painter turns every piece about the knight's place.
  streak         the right piece, in the same colour, whole. Its anchor is the middle of its right end, the bright
                 end, which the painter lays toward the pushed body (pushStreak).
Nothing is painted in.
THE SIZE (part.json): the crescents' FARTHEST PAINT from the middle, MEASURED here, stands for the pulse's radius
of the plan (the second number of `mutation_steel_ironclad`, game-plan/BALANCE-build.md l.148), read by name here
and held to part.json by tests/world/effects/keys.test.ts: no paint of the pulse lies beyond the rules' radius.
"""
import hashlib, json, math, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
import look_proof as P  # noqa: E402

TAKE = 'original/t2_pulse.png'
RADIUS = ('mutation_steel_ironclad', 1)   # the setting and the place in it of the pulse's radius, in L
HAZE = 8              # of 255: the take's ground carries a haze of this opacity and under all over; no paint, left out
SEEN = 8              # an alpha that counts as paint
SIDE = 1024           # px: the side of the square the crescents are made round in
PIECE = 0.8           # the files are written at this share of that size
WEDGE = 360.0 / P.CRESCENTS * P.GAP   # degrees: the empty wedge between two crescents (the share of take 1's keys: GAP of each crescent's part of the round)
END = 10.0            # degrees: a crescent's two ends are soft over this much, inside its part
TAPER = 16.0          # degrees: a crescent's part is this much shorter at each end on the band's inner and outer rim than on its middle round, so its ends come to a point as a blade's and are not cut along a ruler
BIN = 0.25            # degrees: the round is told in bins of this for the wedges' measure
STEP = 1.0            # degrees: the step at which the turn that keeps the most paint is sought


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
        piece.putalpha(piece.split()[3].point(lambda v: 0 if v <= HAZE else v))
        out.append(piece)
    assert out[0].width > out[1].width, 'the crescents are not the left, larger piece'
    return out


def rounded(ring):
    """The crescents made round by their own box, at PIECE of SIDE, in the middle of a clear square: (the square, half its side, the farthest paint from the middle in px)."""
    side = round(SIDE * PIECE)
    sq = ring.resize((side, side), Image.LANCZOS)
    a = np.asarray(sq.split()[3])
    ys, xs = np.nonzero(a > SEEN)
    c = (side - 1) / 2
    far = float(np.hypot(xs - c, ys - c).max()) + 0.5
    half = int(math.ceil(far)) + 2
    out = Image.new('RGBA', (2 * half, 2 * half), (0, 0, 0, 0))
    out.paste(sq, (half - side // 2, half - side // 2))
    return out, half, far


def turn_of(h):
    """Of every pixel of a square of half side h: its turn about the middle in degrees (0 to the right, clockwise on the screen) and its distance from the middle in px."""
    yy, xx = np.mgrid[0:2 * h, 0:2 * h]
    return np.degrees(np.arctan2(yy - (h - 0.5), xx - (h - 0.5))) % 360, np.hypot(xx - (h - 0.5), yy - (h - 0.5))


def window(deg, middle, across=None):
    """How much of a pixel at `deg` a crescent whose part of the round has its middle at `middle` keeps: whole inside, soft over END at its two ends (a smooth step), nothing in the wedges.
    `across`: of every pixel, where it stands across the band of paint, 0 on its middle round and 1 on its inner and outer rim: there the part ends TAPER degrees sooner (by the square)."""
    part = 360.0 / P.CRESCENTS
    off = np.abs((deg - middle + 180) % 360 - 180)
    less = 0 if across is None else TAPER * np.clip(across, 0, 1) ** 2
    u = np.clip(((part - WEDGE) / 2 - less - off) / END, 0, 1)
    return u * u * (3 - 2 * u)


def wedges(on, deg):
    """Round the pieces as written: the runs of bins of BIN degrees that hold no painted pixel, each as [the degree it starts at, how many degrees wide]."""
    full = np.zeros(int(round(360 / BIN)), bool)
    full[(deg[on] / BIN).astype(int) % len(full)] = True
    assert full.any() and not full.all(), 'no wedge at all, or no paint'
    first = int(np.nonzero(full)[0][0])
    runs, start = [], None
    for i in range(first, first + len(full) + 1):
        if not full[i % len(full)] and start is None:
            start = i
        if full[i % len(full)] and start is not None:
            runs.append([round((start % len(full)) * BIN, 2), round((i - start) * BIN, 2)])
            start = None
    return runs


def main():
    take = os.path.join(HERE, TAKE)
    ring, streak = parts(Image.open(take))
    master, half, far = rounded(ring)
    offer = P.steel(master)
    deg, r = turn_of(half)
    alpha = np.asarray(offer.split()[3]).astype(float)
    part = 360.0 / P.CRESCENTS
    # the band of paint: from the nearest paint to the farthest, of the round as a whole
    near = float(r[alpha > SEEN].min())
    across = np.abs(r - (near + far) / 2) / ((far - near) / 2)
    # where the parts begin: the turn at which the four windows keep the most paint
    kept = lambda first: sum(float((alpha * window(deg, first + q * part, across)).sum()) for q in range(P.CRESCENTS))
    first = max(np.arange(0, part, STEP), key=kept)
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'pieces')):
        if old.endswith('.png'):
            os.remove(os.path.join(HERE, 'pieces', old))
    index = {'take': TAKE, 'sha256': hashlib.sha256(open(take, 'rb').read()).hexdigest(),
             'shares': {'steel': P.STEEL, 'haze': HAZE, 'piece': PIECE, 'wedgeDeg': WEDGE, 'endDeg': END, 'taperDeg': TAPER}, 'crescents': P.CRESCENTS,
             'firstMiddleDeg': float(first), 'keptOfThePaint': round(kept(first) / float(alpha.sum()), 4),
             'canvas': 2 * half, 'anchor': [half, half], 'radiusPx': round(far, 2), 'radiusSetting': RADIUS[0], 'radiusAt': RADIUS[1],
             'radiusL': P.setting(RADIUS[0])[RADIUS[1]], 'pieces': {}}
    made = []
    for q in range(P.CRESCENTS):
        a = np.asarray(offer).copy()
        a[..., 3] = np.floor(a[..., 3] * window(deg, first + q * part, across))
        a[a[..., 3] == 0] = 0
        on = a[..., 3] > SEEN
        assert on.any(), q
        name = f'crescent-{q + 1}'
        Image.fromarray(a, 'RGBA').save(os.path.join(HERE, 'pieces', name + '.png'), optimize=True)
        made.append(a)
        ys, xs = np.nonzero(on)
        index['pieces'][name] = {'file': f'pieces/{name}.png', 'anchor': [half, half], 'box': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'painted': int(on.sum()),
                                 'farthestPx': round(float(r[on].max()) + 0.5, 2), 'nearestPx': round(float(r[on].min()), 2),
                                 'sha256': hashlib.sha256(open(os.path.join(HERE, 'pieces', name + '.png'), 'rb').read()).hexdigest()}
        # PROVED on the written piece: nothing lies beyond the farthest paint of the round
        assert index['pieces'][name]['farthestPx'] <= far + 1e-6, (name, 'the crescent passes the round')
    for i in range(len(made)):
        for j in range(i + 1, len(made)):
            assert (made[i] != made[j]).any(), ('two crescents are one picture', i, j)
            assert not ((made[i][..., 3] > 0) & (made[j][..., 3] > 0)).any(), ('two crescents lie on each other', i, j)
    # THE OUTCOME, MEASURED on the pieces as written, all four as one: the empty wedges
    as_one = np.zeros(alpha.shape, bool)
    for a in made:
        as_one |= a[..., 3] > SEEN
    runs = [w for w in wedges(as_one, deg) if w[1] >= END]
    assert len(runs) == P.CRESCENTS, ('not one empty wedge between every two crescents', runs)
    assert min(w[1] for w in runs) >= WEDGE - BIN, ('a wedge is narrower than cut', runs)
    index['wedgesDeg'], index['leastWedgeDeg'] = runs, min(w[1] for w in runs)
    index['nearestPaintOfRadius'] = round(min(p['nearestPx'] for p in index['pieces'].values()) / far, 4)
    # the colour: the take's brought STEEL of the way to white
    c0, c1 = np.asarray(master).astype(float), np.asarray(offer).astype(float)
    w = c0[..., 3]
    b0, b1 = float(((c0[..., 2] - c0[..., 0]) * w).sum() / w.sum()), float(((c1[..., 2] - c1[..., 0]) * w).sum() / w.sum())
    assert b0 > 0 and abs(b1 - b0 * (1 - P.STEEL)) <= 1, ('the colour is not the take\'s brought toward white', b0, b1)
    index['blueOverRed'] = {'take': round(b0, 2), 'pieces': round(b1, 2)}
    # the streaks, whole, in the same colour, at the same share of the take's size as the crescents (the round's making apart)
    s = P.steel(streak.resize((max(1, round(streak.width * PIECE)), max(1, round(streak.height * PIECE))), Image.LANCZOS))
    sa = np.asarray(s).copy()
    sa[sa[..., 3] <= SEEN] = 0
    s = Image.fromarray(sa, 'RGBA')
    s.save(os.path.join(HERE, 'pieces', 'streak.png'), optimize=True)
    light = sa[..., :3].sum(axis=2).astype(float) * sa[..., 3]
    left, right = float(light[:, :s.width // 3].sum()), float(light[:, -(s.width // 3):].sum())
    assert right > left, ('the streaks\' bright end is not their right end', left, right)
    index['pieces']['streak'] = {'file': 'pieces/streak.png', 'anchor': [s.width, s.height / 2], 'px': [s.width, s.height], 'painted': int((sa[..., 3] > SEEN).sum()),
                                 'lightRightOverLeft': round(right / max(1.0, left), 2),
                                 'sha256': hashlib.sha256(open(os.path.join(HERE, 'pieces', 'streak.png'), 'rb').read()).hexdigest()}
    with open(os.path.join(HERE, 'pieces', 'index.json'), 'w') as f:
        json.dump(index, f, indent=2)
        f.write('\n')
    # part.json: the size and the frames as written here; its words stay as they are
    part_file = os.path.join(HERE, 'part.json')
    part = json.load(open(part_file))
    part.pop('anchor', None)
    part['size']['px'], part['size']['L'] = index['radiusPx'], index['radiusL']
    part['frames'] = [{'name': k, 'anchor': v['anchor'], 'file': v['file'], 'from': TAKE} for k, v in index['pieces'].items()]
    with open(part_file, 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    print(json.dumps({k: v for k, v in index.items() if k not in ('shares',)}))


if __name__ == '__main__':
    main()
