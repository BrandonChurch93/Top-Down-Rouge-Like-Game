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

ROW O1147, Dec 13, 2026 (the lead's fx195a of 3:05 PM MT: of the four faults of the breath as the game draws it
the three whose cure is code or a script over the kept picture are built now, a working look, NO TAKE; the flat
pale patch waits for the look sample). Two of them are cured HERE, on the same take 2, bytes untouched:
  THE BARE NEAR PART (the cone's key began where a plume from the muzzle crosses the cone's upper side, more
  than a third of the reach from the knight; a breath aimed down or up lay apart from the mount): each stage's
  fan is given ONE MORE PLUME FROM THE CONE'S OWN POINT along its middle (NEAR below), laid last and only where
  the fan from the muzzle is thinner, so the keys begin at the rider's body's round at every aim. The fan from
  the muzzle and the fall stand as ruled.
  THE RULED SIDES (the cone's two sides and its far end were cut straight, soft over SIDE degrees and SOFT of
  the length): the sides are soft over SIDE_SHARE of the HALF angle and the far end over FAR_SOFT of the length,
  and both end sooner by a share that WANDERS along the edge (RAG_SHARE, RAG_L, FAR_RAG, WAVE_L: three sines
  of unlike lengths, their lengths and beginnings written below, so the wander is the same at every run and
  on every machine; no chance in it), so the edge comes and goes in billows some WAVE_L long and no straight
  line is ruled along the cone. A side ends sooner by no more than RAG_L across (so the billows are as deep
  far out as near, not teeth that grow with the distance: the first tries of Dec 13, by the angle alone and
  with waves 0.2 L long, read as a comb). An edge that followed the plumes' own light and dark was tried and
  is NOT built: MEASURED Dec 13, it moved the side by under a degree and took the far span under the ruled
  0.8. Opacity is only ever taken away: no paint lies outside the cone of the rules, as before.
WHERE IT WRITES: with no word, the part's own files as before. `--out <a folder under out/>`: the same files
under that folder alone and NOTHING of the tree (a look before the build; the dev page's scratch). The picks may
be tried by word, each the name of its constant in small letters: --side_share, --rag_share, --far_soft,
--rag_l, --far_rag, --wave_l, --near "which,far,broad;which,far,broad;which,far,broad" (a stage a part; `-` for none).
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
# ROW O1147: ONE MORE PLUME FROM THE CONE'S POINT, a stage a line: [which of the take's three, the share of the cone's length
# its far end lies at, how much broader than painted]; aimed along the cone's middle.
# PICK of the effects painter, the shares of this line (no line of the plan names a
# share of the breath's paint; the fault is BUILD-56's own word, "IT IS SEEN TO LEAVE THE MOUNT'S HEAD"): the smallest plume
# that reaches past where the fan from the muzzle is whole. To undo: an empty line for the stage.
NEAR = ((0, 0.62, 1.0), (0, 0.5, 1.2), (1, 0.42, 1.0))
# ROW O1147: THE EDGE.
# PICK of the effects painter, the shares below (the lead's ruling of Dec 4, 2026, 1:14 PM MT holds the span at half the length and at the far
# end to 0.8 of the breadth, MEASURED by measure.py: these stand inside it). To undo: SIDE_SHARE and FAR_SOFT as small as the
# old cut (P.F_SIDE of the half angle, P.F_SOFT), the two RAGs 0.
SIDE_SHARE = 0.14      # the cone's two sides are soft over this share of the HALF angle
RAG_SHARE = 0.25       # and end sooner by up to this share of the half angle, as the wander says,
RAG_L = 0.12           # L: but by no more than this much across, measured from the side's own line
FAR_SOFT = 0.06        # the far end is soft over this share of the length
FAR_RAG = 0.05         # and ends sooner by up to this share of the length, as the wander says
WAVE_L = 0.5           # L: the longest of the wander's three waves, along the side and along the far end's arc; 0: no wander
WAVES = ((1.0, 0.13), (0.618, 0.71), (0.382, 0.37))   # the three sines: [its length as a share of WAVE_L, where it begins, in turns]
WAVE_GAIN = 1.4        # the three as one are spread by this about their middle and held to 0..1
TURNS = (0.0, 0.31, 0.57)   # the upper side, the lower side and the far end begin apart by these turns, so the two sides are not twins
NEAR_BY = 0.05         # L: the key's paint on the cone's middle begins within this of the body's round and its soft step (asserted)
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


def fan(length, angle, muzzle, spec, three, near=()):
    """The fan of a stage, whole, before it is parted: plumes from the muzzle, the greater opacity over the lesser;
    then the plumes of `near` from the cone's own point along its middle, the same way (so only where the fan is thinner)."""
    half = math.radians(angle) / 2
    w, h, (ox, oy) = canvas(length, angle, muzzle)
    out = np.zeros((h, w, 4), np.uint8)
    for which, far, aim, broad, start in [(*s, muzzle) for s in spec] + [(n[0], n[1], 0.0, n[2], (0.0, 0.0)) for n in near]:
        piece, point, _ = three[which]
        mx, my = ox + start[0] * PX_PER_L, oy + start[1] * PX_PER_L
        dx = far * length * math.cos(aim * half) - start[0]
        dy = far * length * math.sin(aim * half) - start[1]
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


def wander(u, turn):
    """0 to 1 along a way `u` in L, smooth, the same at every run: the three sines of WAVES as one. With WAVE_L 0: 0 everywhere."""
    if not WAVE_L > 0:
        return np.zeros_like(u, dtype=float)
    s = sum(np.sin(2 * np.pi * (u / (WAVE_L * w) + p + turn)) for w, p in WAVES) / len(WAVES)
    return np.clip(0.5 + 0.5 * WAVE_GAIN * s, 0, 1)


def eased(x):
    """0 to 1, with no corner at either end."""
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def cut_to(a, box):
    return Image.fromarray(a[box[1]:box[3], box[0]:box[2]], 'RGBA')


def words():
    """The words of the call: --out and the picks tried by word (the head of this file)."""
    global SIDE_SHARE, RAG_SHARE, RAG_L, FAR_SOFT, FAR_RAG, WAVE_L, NEAR
    args, out = sys.argv[1:], None
    known = {'--out', '--side_share', '--rag_share', '--far_soft', '--rag_l', '--far_rag', '--wave_l', '--near'}
    assert len(args) % 2 == 0 and all(a in known for a in args[0::2]), f'the words are {sorted(known)}, each with its value'
    said = dict(zip(args[0::2], args[1::2]))
    if '--out' in said:
        out = os.path.abspath(os.path.join(ROOT, said['--out']))
        assert (out + os.sep).startswith(os.path.join(ROOT, 'out') + os.sep), f"{said['--out']} does not lie under the clone's out/ folder: nothing written"
    SIDE_SHARE = float(said.get('--side_share', SIDE_SHARE))
    RAG_SHARE = float(said.get('--rag_share', RAG_SHARE))
    FAR_SOFT = float(said.get('--far_soft', FAR_SOFT))
    FAR_RAG = float(said.get('--far_rag', FAR_RAG))
    WAVE_L = float(said.get('--wave_l', WAVE_L))
    RAG_L = float(said.get('--rag_l', RAG_L))
    if '--near' in said:
        NEAR = tuple(() if part.strip() == '-' else (int(part.split(',')[0]), float(part.split(',')[1]), float(part.split(',')[2])) for part in said['--near'].split(';'))
    assert 0 < SIDE_SHARE <= 1 and 0 <= RAG_SHARE and SIDE_SHARE + RAG_SHARE <= 1 and 0 < FAR_SOFT and 0 <= FAR_RAG and FAR_SOFT + FAR_RAG < 1 - P.F_GONE and WAVE_L >= 0 and RAG_L >= 0
    return out


def main():
    scratch = words()
    # where the files go: the part's own places, or the same names under the scratch folder alone
    pieces_dir = os.path.join(scratch, 'pieces') if scratch else os.path.join(HERE, 'pieces')
    take = os.path.join(HERE, TAKE)
    stages = [(P.setting(s)[LENGTH], P.setting(s)[ANGLE]) for s in STAGES]
    longest = max(length for length, _ in stages)
    assert len({a for _, a in stages}) == len(stages), 'two stages share an angle: the keys are named by it'
    assert len(FANS) == len(stages) == len(NEAR)
    body = P.setting('rider_body_radius_L')
    keys, source = muzzles()
    mean_of = sorted(k for k in keys if k.startswith(MUZZLE_KEYS))
    assert len(mean_of) >= 2, mean_of
    muzzle = [round(sum(keys[k][i] for k in mean_of) / len(mean_of), 4) for i in (0, 1)]
    three = plumes()
    os.makedirs(pieces_dir, exist_ok=True)
    index = {'take': TAKE, 'sha256': hashlib.sha256(open(take, 'rb').read()).hexdigest(),
             'shares': {'soft': P.F_SOFT, 'sideShare': SIDE_SHARE, 'ragShare': RAG_SHARE, 'farSoft': FAR_SOFT, 'ragL': RAG_L, 'farRag': FAR_RAG, 'waveL': WAVE_L, 'from': P.F_FROM, 'gone': P.F_GONE, 'line': LINE, 'fallL': FALL_L},
             'pxPerL': PX_PER_L, 'lengthPx': round(PX_PER_L * longest, 2), 'longestL': longest, 'longestSetting': STAGES[-1], 'bodySetting': 'rider_body_radius_L',
             'muzzle': {'source': source, 'meanOf': mean_of, 'L': muzzle, 'keys': keys},
             'linePx': [t[2] for t in three], 'stages': [], 'pieces': {}}
    for (length, angle), name, spec, near in zip(stages, STAGES, FANS, NEAR):
        whole, at = fan(length, angle, muzzle, spec, three, (near,) if near else ())
        # the fan from the muzzle alone: the fall is of it, as ruled (the plume from the cone's point is the cone's and has no part above it)
        from_the_muzzle = fan(length, angle, muzzle, spec, three)[0] if near else whole
        h, w = whole.shape[:2]
        r, th, x, y = polar(w, h, at)
        # the edge wanders: the cone ends sooner by the angle at its sides (each side its own wander along its length; never by more
        # than RAG_L across) and by the length at its far end (along its arc)
        most_deg = np.minimum(RAG_SHARE * angle / 2, np.degrees(np.arctan2(RAG_L, np.maximum(r, 1e-9))))
        rag_deg = most_deg * np.where(th < 0, wander(r, TURNS[0]), wander(r, TURNS[1]))
        rag_far = FAR_RAG * wander(np.radians(th) * length, TURNS[2])
        inside = angle / 2 - np.abs(th)
        plain_side = np.clip(inside / (SIDE_SHARE * angle / 2), 0, 1)
        side = eased((inside - rag_deg) / (SIDE_SHARE * angle / 2))
        far_end = eased((length - r - length * rag_far) / (FAR_SOFT * length))
        out_of_body = np.clip((r - body) / BODY_SOFT_L, 0, 1)
        alpha = whole[..., 3].astype(float)
        cone = whole.copy()
        cone[..., 3] = np.floor(alpha * side * far_end * out_of_body)
        # the fall: above the cone, about the muzzle; where the cone's upper side is soft, what the cone's key lacks
        from_muzzle = np.hypot(x - muzzle[0], y - muzzle[1])
        fall = from_the_muzzle.copy()
        fall[..., 3] = np.minimum(np.floor(from_the_muzzle[..., 3].astype(float) * np.clip(1 - FALL_EDGE * plain_side, 0, 1) * (th < 0) * np.clip((FALL_L - from_muzzle) / FALL_SOFT_L, 0, 1) * out_of_body), 255 - cone[..., 3])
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
        assert (cone[..., 3].astype(int) + fall[..., 3] <= 255).all() and (cone[..., 3] <= whole[..., 3]).all() and (fall[..., 3] <= from_the_muzzle[..., 3]).all(), (name, 'the cone and the fall as one are more opaque than a plume')
        assert whole[..., 3].max() <= 255
        # ROW O1147: the key begins at the rider's body's round: within NEAR_BY of it along the cone's middle there is paint
        on = cone[..., 3] > SEEN
        assert not near or r[on & (np.abs(th) < 1)].min() <= body + BODY_SOFT_L + NEAR_BY, (name, 'the key does not begin at the body\'s round', float(r[on & (np.abs(th) < 1)].min()))
        index['stages'].append({'setting': name, 'lengthL': length, 'angleDeg': angle, 'fan': [list(s) for s in spec], 'near': list(near),
                                'beginsL': round(float(r[on].min()), 4), 'beginsOnTheMiddleL': round(float(r[on & (np.abs(th) < 1)].min()), 4)})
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
            out.save(os.path.join(pieces_dir, frame + '.png'), optimize=True)
            seen = np.asarray(out.split()[3]) > SEEN
            ys2, xs2 = np.nonzero(seen)
            index['pieces'][frame] = {'file': f'pieces/{frame}.png', 'px': [out.width, out.height], 'anchor': [anchor[0] - box[0], anchor[1] - box[1]],
                                      'box': [int(xs2.min()), int(ys2.min()), int(xs2.max()) + 1, int(ys2.max()) + 1], 'painted': int(seen.sum()),
                                      'sha256': hashlib.sha256(open(os.path.join(pieces_dir, frame + '.png'), 'rb').read()).hexdigest()}
    # this script removes nothing (the second reader's rule): a key in the folder that no stage names any more is said, and the cut stops there
    strays = sorted(f for f in os.listdir(pieces_dir) if f.endswith('.png') and f'pieces/{f}' not in {v['file'] for v in index['pieces'].values()})
    assert not strays, f'keys no stage names stand in {pieces_dir}: {strays}; they are removed by hand, by their whole paths, and the cut is run again'
    with open(os.path.join(pieces_dir, 'index.json'), 'w') as f:
        json.dump(index, f, indent=2)
        f.write('\n')
    # what the painter reads (src/world/effects/mutations.ts, frostBreath); tests/world/effects/keys.test.ts holds it to pieces/index.json
    places = {'madeBy': 'assets-src/fx-frost/cut.py; never typed by hand',
              'muzzleL': muzzle}
    with open(os.path.join(scratch, 'frost.json') if scratch else os.path.join(ROOT, 'src', 'world', 'effects', 'frost.json'), 'w') as f:
        json.dump(places, f, indent=2)
        f.write('\n')
    # part.json: the size and the frames as written here; its words stay as they are
    part_file = os.path.join(HERE, 'part.json')
    part = json.load(open(part_file))
    if scratch:
        part_file = os.path.join(scratch, 'part.json')
    part['size']['px'], part['size']['L'] = index['lengthPx'], longest
    part['frames'] = [{'name': k, 'anchor': v['anchor'], 'file': v['file'], 'from': TAKE} for k, v in index['pieces'].items()]
    with open(part_file, 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    print(json.dumps({'written': os.path.relpath(scratch, ROOT) if scratch else 'the part', 'shares': index['shares'], 'muzzle': muzzle, 'source': source, 'stages': index['stages'], 'pieces': {k: [v['px'], v['anchor'], v['painted']] for k, v in index['pieces'].items()}}))


if __name__ == '__main__':
    main()
