#!/usr/bin/env python3
"""Writes the keys of the frost line's breath as files for the pack (pieces/), from TAKE 2 as the picture tool
returned it (original/t2_frost.png; bytes untouched), and the places the painter reads
(src/world/effects/frost.json).

Run from the repository's root or from this folder: python3 assets-src/fx-frost/cut.py
Then: python3 assets-src/fx-frost/measure.py (the outcomes, MEASURED on the files this script wrote).

RULED (the lead, Dec 4, 2026, 1:14 PM MT): "THE BREATH: take 2 KEPT as the working look, no further take: YES.
Keys by script: YES, the dark line at half, 0.45 at the most. ... the paint spans at least 0.8 of the sector's
breadth at its far end and at half its length ..., and no paint lies outside the sector ...; stage 1 by the
plume widened or a fan of two, your pick. The slant from the muzzle down to the ground line stands: cold air
falls." And BUILD-57, point 8: the paint begins at the muzzle, the hit shape stays the rule's.

Take 2 holds three plumes, each with its point at the left. For each stage of the data
(`mutation_frost_frost_breath`, `mutation_frost_rime_horns`, `mutation_frost_winter_crown`: the length in L and
the whole angle in degrees, read by name, never typed) a FAN of plumes (FANS below: which plume, to what share
of the length, at what share of the half angle, made how much broader) is laid from THE MUZZLE to the cone's far
end, each plume with its dark outer line at LINE of its opacity, the plumes one over the other by the greater
opacity (so no place is more opaque than a plume is), then parted into the frames of that stage:
  breath-<angle>  what of the fan lies inside the cone of the rules: its two sides soft over SIDE degrees inside
                  the half angle, its far end soft, nothing inside the rider's body's round. Its anchor is the
                  cone's point, the knight's place on the ground.
  front-<angle>   the same key to FROM of its length only, its end soft: the breath on the tick it is laid;
  tail-<angle>    the same key beyond GONE of its length only: what is left of the breath at its end.
  fall-<angle>    what of the fan lies ABOVE the cone, no farther than FALL_L from the muzzle: the cold air
                  falling from the muzzle to the ground line. Its anchor is the muzzle's point. Its lower edge
                  lies on the cone's upper side and is soft over the outer half of the cone's soft side, never
                  more than the cone's key lacks there, so the two as one are nowhere more opaque than a plume
                  (asserted here on every pixel).
THE MUZZLE is in the picture, not on the ground: `[L ahead, L down]` from the knight's place, MEASURED by the
knight's painter on his horse keys (assets-src/mount-destrier/proof/muzzle.json, on his branch until it lands).
The keys are baked with the mean of his six gallop keys. The painter lays the fall with its anchor on the muzzle
it is given, as much larger or smaller as that muzzle stands higher or lower over the cone's upper side, so the
fall ends on that side whatever the horse's key and whatever the rules' reach (the cone's sides are the same two
lines at every reach: the cone is sized about its point).
Nothing is painted in; no colour is changed.
"""
import hashlib, json, math, os, subprocess, sys
from PIL import Image, ImageFilter
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
import look_proof as P  # noqa: E402

TAKE = 'original/t2_frost.png'
STAGES = ('mutation_frost_frost_breath', 'mutation_frost_rime_horns', 'mutation_frost_winter_crown')
LENGTH, ANGLE = 1, 2   # the places in a stage's list of its length in L and of its whole angle in degrees
PX_PER_L = 144         # the keys are written at this many px a length unit: over the pack's sharpest size, under the take's
SEEN = 8               # an alpha that counts as paint
LINE = 0.5             # RULED: the dark outer line at half its opacity
DARK, RIM = 100, 12    # the dark outer line: paint darker than DARK within RIM px (of the take) of the clear ground
FALL_L = 0.45          # the fall: paint above the cone no farther than this from the muzzle, in L
FALL_SOFT_L = 0.08     # and soft over this much at that distance
BODY_SOFT_L = 0.04     # the paint begins this far outside the rider's body's round, soft
FALL_EDGE = 2          # the fall's lower edge is soft over 1/FALL_EDGE of the cone's soft side: a fall laid up to FALL_EDGE times larger (a higher muzzle) still has paint only where the cone's key lacks it
# THE FANS, a stage a line; a plume: [which of the take's three (0 the smallest), the share of the cone's length its far
# end lies at (over 1: the cone's far end cuts the plume before its rounded tip), the share of the HALF angle it is aimed
# at (- up the picture, + down), how much broader than painted].
# Stage 1: a fan of two, widened (the lead's "the plume widened or a fan of two, your pick": both, MEASURED by measure.py).
FANS = (
    ((0, 1.05, -0.4, 1.4), (0, 1.05, 0.5, 1.4)),
    ((1, 1, -0.5, 1.25), (1, 1, 0.1, 1.2), (1, 1, 0.65, 1.2)),
    ((2, 1, -0.62, 1.2), (2, 1, 0, 1.2), (2, 1, 0.62, 1.2), (1, 0.62, 0.85, 1.2)),
)
MUZZLE_FILE = 'assets-src/mount-destrier/proof/muzzle.json'
MUZZLE_BRANCH = 'origin/agent/world-rider-24'
MUZZLE_KEYS = 'horse-gallop-'   # the keys the mean is taken over: the breath is breathed at the gallop


def muzzles():
    """The muzzle's point of every horse key, [L ahead, L down] from the knight's place, and where it was read."""
    path = os.path.join(ROOT, MUZZLE_FILE)
    if os.path.exists(path):
        raw, source = open(path).read(), MUZZLE_FILE
    else:
        try:
            raw = subprocess.run(['git', '-C', ROOT, 'show', f'{MUZZLE_BRANCH}:{MUZZLE_FILE}'], capture_output=True, text=True, check=True).stdout
            sha = subprocess.run(['git', '-C', ROOT, 'rev-parse', MUZZLE_BRANCH], capture_output=True, text=True, check=True).stdout.strip()
            source = f'{MUZZLE_BRANCH} at {sha}: {MUZZLE_FILE}'
        except subprocess.CalledProcessError:
            # neither the tree nor the branch holds it: the points as this script last wrote them down
            last = json.load(open(os.path.join(HERE, 'pieces', 'index.json')))['muzzle']
            return last['keys'], last['source']
    return {k['key']: k['fromRiderL'] for k in json.loads(raw)['keys']}, source


def softened(piece):
    """The piece with its dark outer line at LINE of its opacity, and how many pixels that line is."""
    a = np.asarray(piece).copy()
    f = a.astype(float)
    luma = 0.2126 * f[..., 0] + 0.7152 * f[..., 1] + 0.0722 * f[..., 2]
    clear = Image.fromarray(((f[..., 3] <= SEEN) * 255).astype(np.uint8))
    wide = Image.new('L', (piece.width + 2 * RIM, piece.height + 2 * RIM), 255)
    wide.paste(clear, (RIM, RIM))
    near = np.asarray(wide.filter(ImageFilter.MaxFilter(2 * RIM + 1)).crop((RIM, RIM, RIM + piece.width, RIM + piece.height))) > 0
    line = (luma < DARK) & (f[..., 3] > SEEN) & near
    a[..., 3] = np.where(line, np.round(a[..., 3] * LINE), a[..., 3]).astype(np.uint8)
    return Image.fromarray(a, 'RGBA'), int(line.sum())


def plumes():
    """Take 2's three plumes, the smallest first, each cut to its paint, its dark line softened: (picture, the row of its point, the line's pixels)."""
    out = []
    for p in P.rot_pieces(Image.open(os.path.join(HERE, TAKE))):
        point = np.nonzero((np.asarray(p.split()[3]) > 40)[:, :12].any(axis=1))[0]
        q, line = softened(p)
        out.append((q, float(point.mean()), line))
    assert len(out) == 3 and out[0][0].width < out[1][0].width < out[2][0].width, [o[0].size for o in out]
    return out


def canvas(length, angle, muzzle):
    """The canvas a stage is laid on: (width, height, the knight's place on it in px)."""
    top = max(-muzzle[1], length * math.sin(math.radians(angle) / 2)) + FALL_L
    return math.ceil((length + 0.1) * PX_PER_L), 2 * math.ceil(top * PX_PER_L), (0.0, float(math.ceil(top * PX_PER_L)))


def fan(length, angle, muzzle, spec, three):
    """The fan of a stage, whole, before it is parted: plumes from the muzzle, the greater opacity over the lesser."""
    half = math.radians(angle) / 2
    w, h, (ox, oy) = canvas(length, angle, muzzle)
    out = np.zeros((h, w, 4), np.uint8)
    mx, my = ox + muzzle[0] * PX_PER_L, oy + muzzle[1] * PX_PER_L
    for which, far, aim, broad in spec:
        piece, point, _ = three[which]
        dx = far * length * math.cos(aim * half) - muzzle[0]
        dy = far * length * math.sin(aim * half) - muzzle[1]
        k = math.hypot(dx, dy) * PX_PER_L / piece.width
        p = piece.resize((max(1, round(piece.width * k)), max(1, round(piece.height * k * broad))), Image.LANCZOS)
        # laid along the picture's x on a ground large enough to hold it unturned, then turned about the muzzle, then cut to the canvas
        pad = max(p.width, p.height)
        one = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
        one.paste(p, (pad + round(mx), pad + round(my - point * k * broad)))
        one = one.rotate(-math.degrees(math.atan2(dy, dx)), resample=Image.BICUBIC, center=(pad + mx, pad + my))
        one = np.asarray(one.crop((pad, pad, pad + w, pad + h)))
        over = one[..., 3] > out[..., 3]
        out[over] = one[over]
    return out, (ox, oy)


def polar(w, h, at):
    """Of every pixel's middle: its distance from the knight's place in L, its angle from the cone's middle in degrees (- up), x and y in L."""
    ys, xs = np.mgrid[0:h, 0:w]
    x, y = (xs + 0.5 - at[0]) / PX_PER_L, (ys + 0.5 - at[1]) / PX_PER_L
    return np.hypot(x, y), np.degrees(np.arctan2(y, x)), x, y


def cut_to(a, box):
    return Image.fromarray(a[box[1]:box[3], box[0]:box[2]], 'RGBA')


def main():
    take = os.path.join(HERE, TAKE)
    stages = [(P.setting(s)[LENGTH], P.setting(s)[ANGLE]) for s in STAGES]
    longest = max(length for length, _ in stages)
    assert len({a for _, a in stages}) == len(stages), 'two stages share an angle: the keys are named by it'
    assert len(FANS) == len(stages)
    body = P.setting('rider_body_radius_L')
    keys, source = muzzles()
    mean_of = sorted(k for k in keys if k.startswith(MUZZLE_KEYS))
    assert len(mean_of) >= 2, mean_of
    muzzle = [round(sum(keys[k][i] for k in mean_of) / len(mean_of), 4) for i in (0, 1)]
    three = plumes()
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'pieces')):
        if old.endswith('.png'):
            os.remove(os.path.join(HERE, 'pieces', old))
    index = {'take': TAKE, 'sha256': hashlib.sha256(open(take, 'rb').read()).hexdigest(),
             'shares': {'soft': P.F_SOFT, 'sideDeg': P.F_SIDE, 'from': P.F_FROM, 'gone': P.F_GONE, 'line': LINE, 'fallL': FALL_L},
             'pxPerL': PX_PER_L, 'lengthPx': round(PX_PER_L * longest, 2), 'longestL': longest, 'longestSetting': STAGES[-1], 'bodySetting': 'rider_body_radius_L',
             'muzzle': {'source': source, 'meanOf': mean_of, 'L': muzzle, 'keys': keys},
             'linePx': [t[2] for t in three], 'stages': [], 'pieces': {}}
    for (length, angle), name, spec in zip(stages, STAGES, FANS):
        whole, at = fan(length, angle, muzzle, spec, three)
        h, w = whole.shape[:2]
        r, th, x, y = polar(w, h, at)
        side = np.clip((angle / 2 - np.abs(th)) / P.F_SIDE, 0, 1)
        out_of_body = np.clip((r - body) / BODY_SOFT_L, 0, 1)
        alpha = whole[..., 3].astype(float)
        cone = whole.copy()
        cone[..., 3] = np.floor(alpha * side * np.clip((length - r) / (P.F_SOFT * length), 0, 1) * out_of_body)
        # the fall: above the cone, about the muzzle; where the cone's upper side is soft, what the cone's key lacks
        from_muzzle = np.hypot(x - muzzle[0], y - muzzle[1])
        fall = whole.copy()
        fall[..., 3] = np.minimum(np.floor(alpha * np.clip(1 - FALL_EDGE * side, 0, 1) * (th < 0) * np.clip((FALL_L - from_muzzle) / FALL_SOFT_L, 0, 1) * out_of_body), 255 - cone[..., 3])
        front, tail = cone.copy(), cone.copy()
        front[..., 3] = np.floor(cone[..., 3] * np.clip((P.F_FROM * length - r) / (P.F_SOFT * length), 0, 1))
        tail[..., 3] = np.floor(cone[..., 3] * np.clip((r - P.F_GONE * length) / (P.F_SOFT * length), 0, 1))
        px = 1 / PX_PER_L
        # PROVED on the keys as written: the cone of the data holds every painted pixel of the cone's three; the fall lies above it,
        # within FALL_L of the muzzle; the two as one are nowhere more opaque than a plume
        for what, a in (('breath', cone), ('front', front), ('tail', tail)):
            on = a[..., 3] > SEEN
            assert on.any(), (name, what)
            assert r[on].max() <= length + px and np.abs(th[on]).max() <= angle / 2 and r[on].min() >= body - px, (name, what, 'paint outside the cone of the data')
        assert r[front[..., 3] > SEEN].max() <= P.F_FROM * length + px and r[tail[..., 3] > SEEN].min() >= P.F_GONE * length - px, name
        on = fall[..., 3] > SEEN
        assert on.any() and from_muzzle[on].max() <= FALL_L + px and th[on].max() < 0 and r[on].min() >= body - px, (name, 'the fall')
        assert (cone[..., 3].astype(int) + fall[..., 3] <= whole[..., 3]).all(), (name, 'the cone and the fall as one are more opaque than the plume')
        assert whole[..., 3].max() <= 255
        index['stages'].append({'setting': name, 'lengthL': length, 'angleDeg': angle, 'fan': [list(s) for s in spec]})
        # the cone's three on one canvas, the knight's place at the middle of its left side; the fall on its own, cut to its paint
        half_h = math.ceil(length * math.sin(math.radians(angle) / 2) * PX_PER_L) + 1
        cone_box = (0, int(at[1]) - half_h, math.ceil(length * PX_PER_L) + 1, int(at[1]) + half_h)
        ys, xs = np.nonzero(fall[..., 3] > 0)
        fall_box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        for what, a, box, anchor in (('breath', cone, cone_box, (at[0], at[1])), ('front', front, cone_box, (at[0], at[1])), ('tail', tail, cone_box, (at[0], at[1])),
                                     ('fall', fall, fall_box, (at[0] + muzzle[0] * PX_PER_L, at[1] + muzzle[1] * PX_PER_L))):
            a = a.copy()
            a[a[..., 3] == 0] = 0
            frame = f'{what}-{angle:g}'
            out = cut_to(a, box)
            out.save(os.path.join(HERE, 'pieces', frame + '.png'), optimize=True)
            seen = np.asarray(out.split()[3]) > SEEN
            ys2, xs2 = np.nonzero(seen)
            index['pieces'][frame] = {'file': f'pieces/{frame}.png', 'px': [out.width, out.height], 'anchor': [anchor[0] - box[0], anchor[1] - box[1]],
                                      'box': [int(xs2.min()), int(ys2.min()), int(xs2.max()) + 1, int(ys2.max()) + 1], 'painted': int(seen.sum()),
                                      'sha256': hashlib.sha256(open(os.path.join(HERE, 'pieces', frame + '.png'), 'rb').read()).hexdigest()}
    with open(os.path.join(HERE, 'pieces', 'index.json'), 'w') as f:
        json.dump(index, f, indent=2)
        f.write('\n')
    # what the painter reads (src/world/effects/mutations.ts, frostBreath); tests/world/effects/keys.test.ts holds it to pieces/index.json
    places = {'madeBy': 'assets-src/fx-frost/cut.py; never typed by hand',
              'muzzleL': muzzle}
    with open(os.path.join(ROOT, 'src', 'world', 'effects', 'frost.json'), 'w') as f:
        json.dump(places, f, indent=2)
        f.write('\n')
    # part.json: the size and the frames as written here; its words stay as they are
    part_file = os.path.join(HERE, 'part.json')
    part = json.load(open(part_file))
    part['size']['px'], part['size']['L'] = index['lengthPx'], longest
    part['frames'] = [{'name': k, 'anchor': v['anchor'], 'file': v['file'], 'from': TAKE} for k, v in index['pieces'].items()]
    with open(part_file, 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    print(json.dumps({'muzzle': muzzle, 'source': source, 'stages': index['stages'], 'pieces': {k: [v['px'], v['anchor'], v['painted']] for k, v in index['pieces'].items()}}))


if __name__ == '__main__':
    main()
