#!/usr/bin/env python3
"""THE OUTCOMES of the breath's keys, MEASURED on the keys as cut.py wrote them (pieces/*.png), laid as the painter
lays them (src/world/effects/mutations.ts, frostBreath: the same sums, written out here), at all three stages,
right and left. Writes pieces/measured.json, which tests/world/effects/keys.test.ts holds to the lead's ruling of
Dec 4, 2026, 1:14 PM MT: "the paint spans at least 0.8 of the sector's breadth at its far end and at half its
length (a body the rule freezes has breath on it), and no paint lies outside the sector (a body with breath on it
is frozen)".

Run from the repository's root or from this folder: python3 assets-src/fx-frost/measure.py

HOW IT COUNTS. The whole key and the fall are laid on a clear ground at the keys' own size, the knight's place on
a whole pixel. The sector is the rules': rooted at the knight's place, its length and whole angle the stage's
(times the reach where said), its middle along the facing.
  SPAN: the sector's breadth is told in bins of BIN degrees; a bin HAS PAINT where a pixel in the band has at
  least STRONG of 255 of opacity (half a plume's: at the most 0.45 that is breath one sees). spanHalf: the share
  of the bins with paint in the band HALF of the length; spanFar: in the band FAR (the far end is soft over the
  last `soft` of the length, so the band ends where a plume is still at half).
  OUTSIDE: every pixel with more than SEEN of 255 whose middle lies outside the sector. Those within `fallL` of
  the muzzle and above the sector are THE FALL (ruled: "the slant from the muzzle down to the ground line
  stands"); any other is a fault and is counted apart (0 wanted, and asserted).
  THE MUZZLE: the distance from the muzzle's place to the nearest painted pixel of the fall as laid (0 wanted).
  TOGETHER: the most of the whole key's and the fall's opacity summed on one pixel (255 = a plume's).
  THE SEAM (said, not asserted): the same sum where the rules' reach is its least and its most
  (`mutation_reach_mult_bounds`) and the muzzle is each horse key's own: the fall is then sized by the muzzle's
  height over the cone's upper side, and where its soft lower edge then overlaps the cone's key the two as one
  pass a plume's opacity; how many pixels, and the most.

ROW O1147, Dec 13, 2026 (the lead's fx195a of 3:05 PM MT), counted on the whole key as laid, the fall apart:
  WHERE THE KEY BEGINS: `beginsL`, the distance from the knight's place to the nearest pixel of the whole key
  with more than SEEN; `beginsOnTheMiddleL`, the same within MIDDLE degrees of the cone's middle. (Where the
  muzzle the scene names does not stand over the cone's upper side the painter lays no fall, so what a player
  sees begins where the whole key begins.)
  WHETHER THE SIDES ARE RULED: for the cone's upper and lower side, ring by ring of one pixel between the two
  shares SIDE_BAND of the length, how many degrees INSIDE the side the outermost pixel of at least STRONG lies:
  `sideLeastInsideDeg`, `sideMostInsideDeg` and their difference `sideWanderDeg`, each [upper, lower]; and the
  same distance taken ACROSS, in L (the ring's distance by the sine of those degrees): `sideWanderL`, the most
  less the least, [upper, lower]. A side cut along a ruled line wanders by next to nothing.
WHERE IT READS AND WRITES: with no word, the part's own pieces/ and src/world/effects/frost.json, and it writes
pieces/measured.json. `--dir <a folder under out/>`: the keys cut.py wrote there by its `--out`, and
measured.json beside them there; nothing of the tree.
"""
import hashlib, json, math, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
import look_proof as P  # noqa: E402

SEEN, STRONG, BIN = 8, 128, 0.5
HALF = (0.47, 0.53)
FAR = (0.90, 0.96)
PAD_L = 0.6
MIDDLE = 1.0             # degrees: the cone's middle, for where the key begins on it
SIDE_BAND = (0.5, 0.85)  # shares of the length between which a side's wander is read
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
BASE = HERE              # the folder that holds pieces/: the part's own, or the folder of `--dir`


def sample(img, anchor, at, sx, sy, rot, w, h):
    """The picture laid on a clear canvas of w x h px: its anchor (px of the picture) on `at` (px of the canvas), scaled sx, sy (negative mirrors), turned rot. Bilinear."""
    a = np.asarray(img).astype(float)
    ys, xs = np.mgrid[0:h, 0:w]
    dx, dy = xs + 0.5 - at[0], ys + 0.5 - at[1]
    c, s = math.cos(rot), math.sin(rot)
    u = (c * dx + s * dy) / sx + anchor[0] - 0.5
    v = (-s * dx + c * dy) / sy + anchor[1] - 0.5
    u0, v0 = np.floor(u + 1e-9).astype(int), np.floor(v + 1e-9).astype(int)
    fu, fv = np.clip(u - u0, 0, 1), np.clip(v - v0, 0, 1)
    out = np.zeros((h, w, 4))
    for du, dv, wgt in ((0, 0, (1 - fu) * (1 - fv)), (1, 0, fu * (1 - fv)), (0, 1, (1 - fu) * fv), (1, 1, fu * fv)):
        uu, vv = u0 + du, v0 + dv
        ok = (uu >= 0) & (uu < a.shape[1]) & (vv >= 0) & (vv < a.shape[0])
        px = np.zeros((h, w, 4))
        px[ok] = a[vv[ok], uu[ok]]
        out += px * wgt[..., None]
    return np.round(out - 1e-6)


def laid(index, places, px, deg, side, k=1.0, given=None):
    """The whole key and the fall of a stage as frostBreath lays them where the knight stands at (0, 0) and faces `side` (1 right, -1 left): (the canvas's two alphas, the knight's place in px, the muzzle in L)."""
    stage = next(s for s in index['stages'] if s['angleDeg'] == deg)
    length = stage['lengthL'] * k
    top = max(1.0, length) + PAD_L
    w, h = 2 * math.ceil((length + PAD_L) * px), 2 * math.ceil(top * px)
    o = (w // 2, h // 2)
    def piece(name):
        f = index['pieces'][name]
        return Image.open(os.path.join(BASE, f['file'])).convert('RGBA'), f['anchor']
    whole, wa = piece(f'breath-{deg:g}')
    cone = sample(whole, wa, o, side * k, k, 0.0, w, h)[..., 3]
    m0 = places['muzzleL']
    muzzle = (side * given[0], given[1]) if given else (side * m0[0], m0[1])
    # how far over the cone's upper side a muzzle stands: the fall is as much larger as the given one stands higher than the keys' own
    half = math.radians(deg) / 2
    over = lambda at: -(math.cos(half) * at[1] + math.sin(half) * abs(at[0]))
    sc = over(muzzle) / over(m0)
    rot = 0.0
    fall, fa = piece(f'fall-{deg:g}')
    fl = sample(fall, fa, (o[0] + muzzle[0] * px, o[1] + muzzle[1] * px), side * sc, sc, rot, w, h)[..., 3]
    return cone, fl, o, muzzle


def words():
    """The one word of the call: `--dir <a folder under out/>`; absent: the part's own files."""
    global BASE
    args = sys.argv[1:]
    assert args == [] or (len(args) == 2 and args[0] == '--dir'), 'the one word is --dir, with its folder'
    if not args:
        return os.path.join(ROOT, 'src', 'world', 'effects', 'frost.json')
    BASE = os.path.abspath(os.path.join(ROOT, args[1]))
    assert (BASE + os.sep).startswith(os.path.join(ROOT, 'out') + os.sep), f"{args[1]} does not lie under the clone's out/ folder: nothing read or written"
    return os.path.join(BASE, 'frost.json')


def main():
    places_file = words()
    index = json.load(open(os.path.join(BASE, 'pieces', 'index.json')))
    places = json.load(open(places_file))
    px = index['pxPerL']
    fall_l = index['shares']['fallL']
    lo, hi = P.setting('mutation_reach_mult_bounds')
    out = {'madeBy': 'assets-src/fx-frost/measure.py; never typed by hand',
           'how': {'seen': SEEN, 'strong': STRONG, 'binDeg': BIN, 'halfBand': HALF, 'farBand': FAR, 'middleDeg': MIDDLE, 'sideBand': SIDE_BAND},
           'pieces': {k: hashlib.sha256(open(os.path.join(BASE, v['file']), 'rb').read()).hexdigest() for k, v in index['pieces'].items()},
           'rows': [], 'seam': []}
    for stage in index['stages']:
        deg, length = stage['angleDeg'], stage['lengthL']
        for side, name in ((1, 'right'), (-1, 'left')):
            cone, fall, o, muzzle = laid(index, places, px, deg, side)
            h, w = cone.shape
            ys, xs = np.mgrid[0:h, 0:w]
            x, y = (xs + 0.5 - o[0]) / px, (ys + 0.5 - o[1]) / px
            r = np.hypot(x, y)
            th = np.degrees(np.arctan2(y, side * x))      # from the facing; - is up the picture
            paint = np.maximum(cone, fall)

            def span(band):
                on = (r >= band[0] * length) & (r <= band[1] * length) & (paint >= STRONG) & (np.abs(th) < deg / 2)
                bins = np.zeros(int(round(deg / BIN)), bool)
                bins[np.clip(np.floor((th[on] + deg / 2) / BIN).astype(int), 0, len(bins) - 1)] = True
                gap = run = 0
                for b in bins:
                    run = 0 if b else run + 1
                    gap = max(gap, run)
                return round(float(bins.mean()), 4), round(gap * BIN, 1)

            half, half_gap = span(HALF)
            far, far_gap = span(FAR)
            outside = (paint > SEEN) & ((np.abs(th) > deg / 2) | (r > length))
            from_muzzle = np.hypot(x - muzzle[0], y - muzzle[1])
            in_fall = outside & (from_muzzle <= fall_l + 1 / px) & (th < 0)
            beyond = outside & ~in_fall
            on_fall = fall > 40
            assert on_fall.any()
            # ROW O1147: where the whole key begins, and how far its two sides wander
            on_cone = cone > SEEN
            least, most, across_by = [], [], []
            for sign in (-1, 1):
                inside, across = [], []
                for ring in np.arange(SIDE_BAND[0] * length, SIDE_BAND[1] * length, 1 / px):
                    there = (r >= ring) & (r < ring + 1 / px) & (cone >= STRONG) & (np.sign(th) == sign)
                    if there.any():
                        inside.append(deg / 2 - float(np.abs(th[there]).max()))
                        across.append(float(ring) * math.sin(math.radians(inside[-1])))
                assert inside, (deg, name, sign, 'no strong paint on this side between the two shares')
                least.append(round(min(inside), 2))
                most.append(round(max(inside), 2))
                across_by.append(round(max(across) - min(across), 3))
            row = {'deg': deg, 'side': name, 'lengthL': length,
                   'spanHalf': half, 'widestGapHalfDeg': half_gap, 'spanFar': far, 'widestGapFarDeg': far_gap,
                   'outsideBeyondFallPx': int(beyond.sum()),
                   'fallOutsidePx': int(in_fall.sum()), 'fallOutsideAreaL2': round(float(in_fall.sum()) / px / px, 4),
                   'fallFarthestFromMuzzleL': round(float(from_muzzle[in_fall].max()), 4), 'fallFarthestFromKnightL': round(float(r[in_fall].max()), 4),
                   'muzzleL': [round(muzzle[0], 4), round(muzzle[1], 4)], 'muzzleOffsetL': round(float(from_muzzle[on_fall].min()), 4),
                   'paintBehindMuzzleL': round(float(max(0.0, (side * (muzzle[0] - x[paint > SEEN])).max())), 4),
                   'mostTogether': int((cone + fall).max()), 'paintedPx': int((paint > SEEN).sum()),
                   'beginsL': round(float(r[on_cone].min()), 4), 'beginsOnTheMiddleL': round(float(r[on_cone & (np.abs(th) < MIDDLE)].min()), 4),
                   'sideLeastInsideDeg': least, 'sideMostInsideDeg': most, 'sideWanderDeg': [round(b - a, 2) for a, b in zip(least, most)],
                   'sideWanderL': across_by}
            assert row['outsideBeyondFallPx'] == 0, row
            out['rows'].append(row)
        # the seam where the fall is turned and sized: the rules' least and most reach, every horse key's own muzzle
        for k in (lo, 1.0, hi):
            for key, at in [('the keys\' own', None)] + sorted(index['muzzle']['keys'].items()):
                if key.startswith('horse-rear'):
                    continue  # the rearing keys are the death moment's: the rules fire nothing then
                cone, fall, o, muzzle = laid(index, places, px, deg, 1, k, at)
                both = cone + fall
                over = both > 255
                out['seam'].append({'deg': deg, 'reach': k, 'muzzleOf': key, 'mostTogether': int(both.max()), 'overPx': int(over.sum()), 'overAreaL2': round(float(over.sum()) / px / px, 4)})
    with open(os.path.join(BASE, 'pieces', 'measured.json'), 'w') as f:
        json.dump(out, f, indent=1)
        f.write('\n')
    for row in out['rows']:
        print(json.dumps(row))
    worst = max(out['seam'], key=lambda s: s['overPx'])
    print('the seam at its worst:', json.dumps(worst), '; at the keys\' own muzzle and reach 1:', [s for s in out['seam'] if s['reach'] == 1.0 and s['muzzleOf'].startswith('the keys')])


if __name__ == '__main__':
    main()
