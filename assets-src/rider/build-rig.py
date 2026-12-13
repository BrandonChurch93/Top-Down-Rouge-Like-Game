#!/usr/bin/env python3
"""Cuts the layers of the knight on the Destrier from the tool's untouched sheets and writes all that the
code and the pack read of them.

Run: python3 assets-src/rider/build-rig.py

Reads   assets-src/rider/rig-marks.json (the painter's marks, in pixels of each sheet)
        assets-src/mount-destrier/original/*.png, assets-src/rider/original/*.png (never written)
        src/world/bodies/plan-lines.json (the outline pair's widths and colours, read from game-plan/)
        src/data/settings.json, `edge_ivory_strength` (the standing pale line's strength, 0 to 1, by the data's name)
Writes  assets-src/mount-destrier/keys/  horse (6 gallop keys, 2 halt keys, 2 rearing keys), mane (3), tail (3)
        assets-src/rider/keys/           knight with lance (1), his fall (2), cape streaming (3), cape hanging (3)
        <part>/edge/<key>.png            the dark edge and the ivory companion of a layer (LR323), the companion
                                         at the data's `edge_ivory_strength` (0: none is laid); the cape wears
                                         it where it is the rig's outer shape (the plan's pass number), not
                                         where the horse lies under it (l.212: no outline of the cape's own)
        <part>/flash/<key>.png           the key's own shape in white, for the hit: a file kept here and NO FRAME
                                         of the part (the sink makes the shape at the draw from the key)
        <part>/rim/<key>.png             the gold a key carries after a rise, in white: a light with a side, from
                                         above and behind him, on what faces up and none on what faces down
                                         (work/manager/BUILD-48.md; the even band of BUILD-43 5 (a) is gone);
                                         derived from the key's alpha, no painting and no take
        assets-src/mount-destrier/original/t1_rings.png   a byte copy of the effects' untouched sheet (the pack
                                         lets a frame name a `from` inside its own part's folder only,
                                         pipeline/art/pack.mjs l.109); its sha256 is checked against theirs
        assets-src/mount-destrier/aura/segment.png, fleck.png   the ring's segment and the rising fleck of that
                                         safety: the effects' kept pieces assets-src/fx-rings/pieces/dash.png
                                         and spark.png (read, never written), trimmed and scaled to the mount's
                                         pixels a L; no colour repainted
        <part>/keys/index.json           each key: the sheet it was cut from, the sheet's sha256, its box
        <part>/part.json                 the pack's manifest (size, anchors, `from`)
        <part>/marks.json                each made file with its original's path and sha256
        src/world/rider/rig.json         where the layers join, in L from the rider's place on the ground
        assets-src/rider/proof/edge.json each edge frame's pale ink as laid and of the whole line, its sha256 and
                                         the sha256 of the same frame laid with the whole line
        assets-src/rider/proof/flash-shape.json  each white shape beside its key, read back from the files:
                                         stored or not, one size, the most the alphas differ (the shapes the
                                         sink makes at the draw from the key, src/contracts/world.ts `shapeOf`)

The horse is kept at the tool's own pixels; mane, tail and cape are scaled (Lanczos) to their part's pixels
a L, the lengths being read off the approved figure KN1-1 (rig-marks.json, `approved`).
No number of the game is typed here.
"""
import hashlib, io, json, math, os, shutil
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
MOUNT = os.path.join(ROOT, 'assets-src', 'mount-destrier')
RIDER = HERE
MARKS = json.load(open(os.path.join(HERE, 'rig-marks.json')))
import sys  # noqa: E402
sys.path.insert(0, MOUNT)
import frostcut  # noqa: E402  (assets-src/mount-destrier/frostcut.py: the frost's frames)
import wingcut   # noqa: E402  (assets-src/mount-destrier/wingcut.py: the near wing's frames)
import holycut   # noqa: E402  (assets-src/mount-destrier/holycut.py: the three pictures of Holy stage 3)
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
SOLID = 127  # half of a byte: the paint that counts as a shape when the sheets are cut apart


def value(name):
    return LINES[name]['value']


def pale_strength():
    """The standing pale line's strength, by the data's name (src/data/settings.json), held from 0 to 1 there."""
    v = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['edge_ivory_strength']['value']
    if not 0 <= v <= 1:
        raise SystemExit(f'edge_ivory_strength is {v}: outside 0 to 1')
    return v


def rgb(name):
    h = value(name).lstrip('#')
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def sheet(rel):
    return np.array(Image.open(os.path.join(ROOT, rel)).convert('RGBA'))


def pieces(im, least=3000):
    """The separate painted shapes of a sheet, in reading order (rows by their middle, then left to right)."""
    solid = im[..., 3] > SOLID
    lab, n = ndimage.label(solid, structure=np.ones((3, 3)))
    sizes = ndimage.sum(solid, lab, range(1, n + 1))
    boxes = ndimage.find_objects(lab)
    found = [(i + 1, boxes[i]) for i in range(n) if sizes[i] > least]
    half = im.shape[0] / 2
    found.sort(key=lambda f: ((f[1][0].start + f[1][0].stop) / 2 > half, f[1][1].start))
    return lab, found


def cut(im, lab, piece, pad):
    """One shape on its own clear canvas: its box grown by `pad`, the paint of the other shapes left out."""
    i, box = piece
    y0, y1, x0, x1 = box[0].start - pad, box[0].stop + pad, box[1].start - pad, box[1].stop + pad
    if y0 < 0 or x0 < 0 or y1 > im.shape[0] or x1 > im.shape[1]:
        # the canvas reaches past the sheet: lay the sheet on a larger clear ground first
        big = np.zeros((im.shape[0] + 2 * pad, im.shape[1] + 2 * pad, 4), np.uint8)
        big[pad:-pad, pad:-pad] = im
        bl = np.zeros(big.shape[:2], lab.dtype)
        bl[pad:-pad, pad:-pad] = lab
        out = big[y0 + pad:y1 + pad, x0 + pad:x1 + pad].copy()
        ll = bl[y0 + pad:y1 + pad, x0 + pad:x1 + pad]
    else:
        out = im[y0:y1, x0:x1].copy()
        ll = lab[y0:y1, x0:x1]
    own = ndimage.binary_dilation(ll == i, iterations=3)
    other = (ll != i) & (ll != 0) & ~own
    near = ndimage.binary_dilation(ll == i, iterations=pad)
    out[other | ~near] = 0
    return out, (x0, y0)


def scaled(im, factor):
    w, h = max(1, round(im.shape[1] * factor)), max(1, round(im.shape[0] * factor))
    # premultiplied, so that clear pixels lend no colour
    f = im.astype(np.float64)
    f[..., :3] *= f[..., 3:4] / 255
    chans = [np.array(Image.fromarray(f[..., c].astype(np.float32), 'F').resize((w, h), Image.LANCZOS)) for c in range(4)]
    a = np.clip(chans[3], 0, 255)
    out = np.zeros((h, w, 4), np.uint8)
    for c in range(3):
        out[..., c] = np.clip(np.where(a > 0, chans[c] / np.maximum(a, 1e-6) * 255, 0), 0, 255).round()
    out[..., 3] = a.round()
    out[out[..., 3] == 0] = 0
    return out


GAPS = {}   # by the edge's file: how many pixels of narrow gap were left open

# A LOOK'S LEVER (assets-src/rider/edgelook.py; the lead's order of Dec 4, 2026, 4:19 PM MT: a sheet, nothing built).
# Unset, the edge is the ruled one and this file bakes what it always baked. Set, it names a cure of the dark edge,
# and this script refuses to run in the clone itself: a cure is baked in a thrown-away copy of the tree alone.
LOOK = os.environ.get('RIDER_EDGE_LOOK', '')
if LOOK:
    if os.path.isdir(os.path.join(ROOT, '.git')):
        raise SystemExit('RIDER_EDGE_LOOK is set in the clone itself: a look is baked in a thrown-away copy alone (assets-src/rider/legs-look.sh)')
    import edgelook  # noqa: E402


def band(s, lo, hi):
    return np.clip(s - lo + 0.5, 0, 1) * np.clip(hi - s + 0.5, 0, 1)


def edge_of(im, px_per_l, hide=None):
    """The outline pair of a key on the key's own canvas; `hide` (0..1) takes it away where a layer lies under."""
    inside = value('edge_dark_inside_L') * px_per_l
    outside = (value('edge_dark_L') - value('edge_dark_inside_L')) * px_per_l
    if outside > value('edge_dark_outside_max_L') * px_per_l + 1e-9:
        raise SystemExit('the dark edge would stand further outside than the plan allows')
    ivory = value('edge_ivory_L') * px_per_l
    level = value('edge_contour_alpha_pct') / 100 * 255
    dark, pale = np.array(rgb('edge_dark_rgb'), float), np.array(rgb('edge_ivory_rgb'), float)
    m = im[..., 3].astype(float) >= level
    s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
    cd, ci = band(s, -outside, inside), band(s, inside, inside + ivory)
    # a fine tip (the lance, a hair of the plume) has no room for the companion inside: there it moves to the
    # allowed outer strip and the dark stays inside, the outer envelope not grown (game-plan/BALANCE-feel.md l.215)
    room = inside + ivory                                                 # under it the two companions would meet
    half = ndimage.maximum_filter(np.where(m, s, 0), size=2 * int(math.ceil(2 * room)) + 1)   # the paint's half width near a pixel
    near = ndimage.distance_transform_edt(~m, return_distances=False, return_indices=True)
    fine = ((half < room) & (half > 0))[near[0], near[1]].astype(float)
    wide = 2 * int(math.ceil(room)) + 1
    fine = np.clip(ndimage.uniform_filter(fine, size=wide) * 2 - 0.5, 0, 1)   # one soft change along the edge, no speckle
    cd = cd * (1 - fine) + band(s, 0, inside) * fine
    ci = ci * (1 - fine) + band(s, -outside, 0) * fine
    if LOOK:                                                              # a look's cure, in a thrown-away copy alone (edgelook.py)
        cd, dark = edgelook.cure(LOOK, im, m, s, near, fine, band, inside, outside, dark)
    # a narrow gap stays open (game-plan/BALANCE-feel.md l.214: background bracketed by foreground within two
    # pixels of clearance at the reference scale is not filled). Two pixels there are the dark edge's own nominal
    # width by the same line, so the clearance is read from edge_dark_L and no number is typed. Bracketed = what
    # a disc of that clearance cannot enter from outside (a closing): there the edge lays nothing outside the paint.
    clear = value('edge_dark_L') * px_per_l
    grown = ndimage.distance_transform_edt(~m) <= clear / 2
    gap = (ndimage.distance_transform_edt(grown) > clear / 2) & ~m
    cd, ci = np.where(gap, 0, cd), np.where(gap, 0, ci)
    edge_of.gap = int(gap.sum())
    shown = 1 if hide is None else 1 - np.clip(hide, 0, 1)

    def inked(ci):
        total = np.clip(cd + ci, 0, 1)
        if (total[gap] > 0).any():
            raise SystemExit('the edge fills a narrow gap')
        total = total * shown
        out = np.zeros_like(im)
        w = np.maximum(cd + ci, 1e-9)[..., None]
        out[..., :3] = np.round((dark * cd[..., None] + pale * ci[..., None]) / w).astype(np.uint8)
        out[..., 3] = np.round(total * 255).astype(np.uint8)
        out[out[..., 3] == 0] = 0
        if out[0].any() or out[-1].any() or out[:, 0].any() or out[:, -1].any():
            raise SystemExit('an edge touches its canvas: the pad is too small')
        return out

    # THE STANDING PALE LINE'S STRENGTH (the lead's ruling of Dec 4, 2026, 2:47 PM MT; the data's name
    # `edge_ivory_strength`, 0 to 1): the pale band's share of a pixel is multiplied by it and nothing else moves.
    # At 1 the frame is the frame as it was; at 0 no pale ink is laid and the painting shows up to the dark edge.
    strength = pale_strength()
    out = inked(ci * strength)
    edge_of.last = dict(out=out, one=out if strength == 1 else inked(ci),
                        palePx=round(float((ci * strength * shown).sum()), 3), palePxAtOne=round(float((ci * shown).sum()), 3))
    return out


def flash_of(im):
    fl = np.zeros_like(im)
    fl[..., :3] = 255
    fl[..., 3] = im[..., 3]
    fl[fl[..., 3] == 0] = 0
    return fl


HORSE_KEYS = 'horse-'
HAIR_KEYS = ('mane-', 'tail-')


def rim_of(im, px_per_l, anchor, key):
    """The gold a key carries after a rise, A LIGHT WITH A SIDE (work/manager/BUILD-48.md: `The even band goes
    from his body. His body may keep gold only as a light with a side ... from above and behind him ... Gold on
    what faces up ... broad and soft where it is strong. None on what faces down: the belly, the legs, the
    underside of the tail`). White; its alpha is the key's alpha times
      how far the contour there faces the light (the light stands `look.auraFromDeg` behind straight above; every
        key faces right; nothing under `look.auraLeast`, so no upright edge and nothing that faces down; the
        contour's way is the fall of the distance to it, smoothed over `look.auraSmoothL`),
      the fall inward (nothing `look.auraFallL` inside the contour where it faces the light wholly, at
        `look.auraNarrow` of that where it faces it least; power `look.auraCurve`),
      one less his own shade (the way toward the light, a `look.auraShadeStepL` at a time within `look.auraShadeL`, leaves him and enters him again
        deeper than `look.auraShadeDeepL`: the belly under the cape, the neck under the arm),
      and, on a key of the horse's body, nothing lower than `look.auraLegsFromL` over the frame's ground point
        and whole from `look.auraLegsWholeL` (the legs).
    Every number is a lever of rig-marks.json `look`; the picture is derived from the key's alpha, no painting
    and no take."""
    look, full = MARKS['look'], 255
    alpha = im[..., 3]
    a = alpha.astype(float) / full
    inside = np.pad(alpha, 1) >= full // 2 + 1
    far = ndimage.distance_transform_edt(inside)[1:-1, 1:-1]
    inside = inside[1:-1, 1:-1]
    smooth = look['auraSmoothL'] * px_per_l
    gy, gx = np.gradient(ndimage.gaussian_filter(far, smooth))
    turn = np.radians(look['auraFromDeg'])
    to = (-np.sin(turn), -np.cos(turn))
    facing = -(gx * to[0] + gy * to[1]) / np.maximum(np.hypot(gx, gy), np.finfo(float).eps)
    facing = np.clip((facing - look['auraLeast']) / (1 - look['auraLeast']), 0, 1)
    deep = far > look['auraShadeDeepL'] * px_per_l
    left, shade = np.zeros_like(inside), np.zeros_like(inside)
    h, w = inside.shape
    step = max(1, round(look['auraShadeStepL'] * px_per_l))
    for n in range(step, round(look['auraShadeL'] * px_per_l) + 1, step):
        dx, dy = round(to[0] * n), round(to[1] * n)
        if abs(dx) >= w or abs(dy) >= h:
            break
        ins, dp = np.zeros_like(inside), np.zeros_like(inside)
        ys, yd = slice(max(dy, 0), h + min(dy, 0)), slice(max(-dy, 0), h + min(-dy, 0))
        xs, xd = slice(max(dx, 0), w + min(dx, 0)), slice(max(-dx, 0), w + min(-dx, 0))
        ins[yd, xd], dp[yd, xd] = inside[ys, xs], deep[ys, xs]
        left |= ~ins            # beyond the picture is outside him
        shade |= left & dp
    lit = 1 - ndimage.gaussian_filter(shade.astype(float), smooth)
    reach = look['auraFallL'] * px_per_l * (look['auraNarrow'] + (1 - look['auraNarrow']) * facing)
    if key.startswith(HAIR_KEYS):
        # the mane and the tail are lit no deeper than `look.auraHairDeep` of how thick they are there (the same eye:
        # `the mane and tail lit no deeper than a third`); how thick: twice the greatest way inward nearby
        near = 2 * int(np.ceil(far.max())) + 1
        reach = np.minimum(reach, look['auraHairDeep'] * 2 * ndimage.maximum_filter(far, size=near))
    v = a * np.clip(1 - (far - 1) / np.maximum(reach, 1), 0, 1) ** look['auraCurve'] * facing * lit
    if key.startswith(HORSE_KEYS):
        high = (anchor[1] - np.arange(h)[:, None]) / px_per_l
        g = np.clip((high - look['auraLegsFromL']) / (look['auraLegsWholeL'] - look['auraLegsFromL']), 0, 1)
        v = v * g * g * (3 - 2 * g)
    # A LIGHT LIGHTENS WHAT IT FALLS ON AND DOES NOT REPAINT IT (the lead's eye at the sheet, Dec 4, 2026, 6:26 AM MT:
    # `the cape's upper fold reads at 300 percent as a flat yellow patch where the approved picture has red ... hold
    # the cape and the plume to their own colour, lit (the fold's lines and the red still read under the gold)`).
    # The frame is laid in the plan's gold (`elite_rim_gold_rgb`), so its colour is what that gold is to become
    # there, as a share of the gold: white (the gold itself) on paint that has no colour of its own (the steel),
    # and on coloured paint (the cloth, the hide, the hair) the paint's own colour made lighter by
    # `look.auraOwnLift`, with `look.auraOwnGold` of the gold left in it. How coloured a place is: the spread of its
    # channels as a share of its greatest, nothing under `look.auraOwnFrom`, whole from `look.auraOwnWhole`; and a
    # dark place (his own drawn lines) keeps its own colour too, wholly at black, not at all from `look.auraOwnDark`.
    own = im[..., :3].astype(float) / full
    most = own.max(axis=-1)
    spread = (most - own.min(axis=-1)) / np.maximum(most, 1 / full)
    w = np.clip((spread - look['auraOwnFrom']) / (look['auraOwnWhole'] - look['auraOwnFrom']), 0, 1)
    w = np.maximum(w, np.clip(1 - most / look['auraOwnDark'], 0, 1))
    w = (w * w * (3 - 2 * w) * (1 - look['auraOwnGold']))[..., None]
    gold = np.array(rgb('elite_rim_gold_rgb'), float) / full
    lit = np.clip(np.clip(own * look['auraOwnLift'], 0, 1) / gold, 0, 1)
    out = np.zeros_like(im)
    out[..., 3] = np.round(np.clip(v, 0, 1) * full)
    out[..., :3] = np.round((1 - w + w * lit) * full)
    out[out[..., 3] == 0] = 0
    return out


FX_RINGS = os.path.join(ROOT, 'assets-src', 'fx-rings')
AURA_SHEET = 'original/t1_rings.png'
AURA_PIECES = (('aura-segment', 'dash', 'segment'), ('aura-fleck', 'spark', 'fleck'))


def aura_pieces(px_per_l):
    """The ring's segment and the fleck of the safety after a rise, from the effects' kept pieces (read, never
    written): each trimmed to its paint and scaled from the effects' pixels a L to the mount's. Answers the frames
    [(name, file, anchor)], each anchored at its middle across and, in that column, on the middle of its own paint."""
    theirs = json.load(open(os.path.join(FX_RINGS, 'pieces', 'index.json')))
    part = json.load(open(os.path.join(FX_RINGS, 'part.json')))
    src, dst = os.path.join(FX_RINGS, AURA_SHEET), os.path.join(MOUNT, AURA_SHEET)
    if sha(src) != theirs['sha256']:
        raise SystemExit('the effects\' sheet is not the one their pieces were cut from')
    if not os.path.exists(dst) or sha(dst) != theirs['sha256']:
        shutil.copyfile(src, dst)
    # the effects' pixels a L: part.json's `px` stand for the setting it names
    unit = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))[part['size']['setting']]['value']
    factor = px_per_l / (part['size']['px'] / unit)
    out = []
    for name, piece, file in AURA_PIECES:
        im = np.array(Image.open(os.path.join(FX_RINGS, 'pieces', f'{piece}.png')).convert('RGBA'))
        ys, xs = np.nonzero(im[..., 3])
        cut_ = scaled(im[ys.min():ys.max() + 1, xs.min():xs.max() + 1], factor)
        save(cut_, MOUNT, 'aura', f'{file}.png')
        # Across, the middle of the piece. Along its height, the middle of its own paint in that column: the effects'
        # dash is a bow, and anchored at the middle of its box its stroke lay outside the ring's line (MEASURED on
        # the proof sheet's still, Dec 4, 2026: 243 px across where 3 L are 240 px).
        mid = cut_.shape[1] // 2
        col = cut_[:, mid, 3].astype(float)
        out.append((name, f'aura/{file}.png', [round(cut_.shape[1] / 2, 2), round(float((col * (np.arange(len(col)) + 0.5)).sum() / col.sum()), 2)]))
    return out


EDGES = {}   # each edge frame as laid: its ink, its pale ink, the pale ink of the whole line, its sha256 and the whole line's


def png_bytes(im):
    b = io.BytesIO()
    Image.fromarray(im, 'RGBA').save(b, 'PNG', optimize=True)
    return b.getvalue()


def save(im, *path):
    p = os.path.join(*path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    Image.fromarray(im, 'RGBA').save(p, optimize=True)
    if os.path.basename(os.path.dirname(p)) == 'edge':
        last = edge_of.last
        if last['out'] is not im:
            raise SystemExit(f'{p}: saved as an edge, but it is not the edge last laid')
        EDGES[os.path.relpath(p, ROOT).replace(os.sep, '/')] = dict(
            inkedPx=int((im[..., 3] > 0).sum()), palePx=last['palePx'], palePxAtOne=last['palePxAtOne'],
            sha256=sha(p), sha256AtOne=hashlib.sha256(png_bytes(last['one'])).hexdigest())


def cover(im, box):
    """Lays the paint beside a small gold mark over it (in the keys only; the tool's file is never written)."""
    x0, y0, x1, y1 = box
    reg = im[y0:y1, x0:x1]
    r, g, b = (reg[..., c].astype(int) for c in range(3))
    gold = ndimage.binary_dilation((r > 150) & (g > 105) & (g - b > 45), iterations=2)
    if gold.all():
        raise SystemExit(f'cover {box}: nothing beside the mark to lay over it')
    near = ndimage.distance_transform_edt(gold, return_distances=False, return_indices=True)
    filled = reg[near[0], near[1]].astype(float)
    soft = np.stack([ndimage.gaussian_filter(filled[..., c], 1.5) for c in range(3)], -1)
    reg[..., :3][gold] = np.round(soft[gold]).astype(np.uint8)


def axis_of(im):
    """The long axis of a band of hair: its two ends (lower left, upper right) and its thickness."""
    ys, xs = np.nonzero(im[..., 3] > SOLID)
    pts = np.stack([xs, ys], 1).astype(float)
    c = pts.mean(0)
    _, _, vt = np.linalg.svd(pts - c, full_matrices=False)
    d = vt[0] if vt[0][0] > 0 else -vt[0]
    t = (pts - c) @ d
    n = np.array([-d[1], d[0]])
    across = (pts - c) @ n
    return c + d * np.percentile(t, 1), c + d * np.percentile(t, 99), np.percentile(across, 95) - np.percentile(across, 5), d, n


def lance_of(im, anchor, px_per_l):
    """The lance's point on the knight's own key, in L from his seat (the key's anchor), x ahead of him, y down the
    picture: the key's foremost column and, in its `lance.frontCols` foremost columns, the middle of the paint:
    the tip of the blade (rig-marks.json, `lance`, where it is told). Measured on the key as cut;
    assets-src/rider/lance-measure.py marks the point on a sheet for the eye and reads it back from the game's
    own pictures."""
    solid = im[..., 3] > SOLID
    front = int(np.nonzero(solid.any(0))[0].max())
    rows = np.nonzero(solid[:, front - MARKS['lance']['frontCols'] + 1:front + 1].any(1))[0]
    return [round(float(front - anchor[0]) / px_per_l, 4), round(float((int(rows.min()) + int(rows.max())) / 2 - anchor[1]) / px_per_l, 4)]


def muzzle_of(im, anchor, poll, px_per_l, rearing):
    """The muzzle's point of a key of the horse, in L from the rider's place (the key's anchor), x toward the
    muzzle, y down the picture: the foremost column of the head and, in its `muzzle.frontCols` foremost columns,
    the middle of the paint: the front of the nose. The head: the paint within `muzzle.headL` of the key's poll,
    and on a rearing key the paint ahead of the poll in the rows `muzzle.rearRowsL` about it (rig-marks.json,
    `muzzle`, where each is told). Measured on the key as cut; assets-src/mount-destrier/muzzle-measure.py marks
    every point on a sheet for the eye."""
    mz = MARKS['muzzle']
    solid = im[..., 3] > SOLID
    cx, cy = anchor[0] + poll[0] * px_per_l, anchor[1] + poll[1] * px_per_l
    yy, xx = np.mgrid[0:solid.shape[0], 0:solid.shape[1]]
    if rearing:
        head = solid & (xx >= cx) & (yy >= cy + mz['rearRowsL'][0] * px_per_l) & (yy <= cy + mz['rearRowsL'][1] * px_per_l)
    else:
        head = solid & ((xx - cx) ** 2 + (yy - cy) ** 2 <= (mz['headL'] * px_per_l) ** 2)
    if not head.any():
        raise SystemExit('no paint of the head where the muzzle is looked for')
    front = int(np.nonzero(head.any(0))[0].max())
    rows = np.nonzero(head[:, front - mz['frontCols'] + 1:front + 1].any(1))[0]
    return [round(float(front - anchor[0]) / px_per_l, 4), round(float((int(rows.min()) + int(rows.max())) / 2 - anchor[1]) / px_per_l, 4)]


def sample(mask, at_x, at_y):
    """A mask's value at float places, clear outside it."""
    return ndimage.map_coordinates(mask.astype(float), [at_y, at_x], order=1, mode='constant', cval=0)


def main():
    ap = MARKS['approved']
    kn_l = ap['muzzleX'] - ap['rumpX']                       # px of the approved figure a L
    knight_l = (ap['footY'] - ap['helmTopY']) / kn_l         # the knight, helm to foot, in L
    cape_l = (ap['capeCollarX'] - ap['capeLeftX']) / kn_l    # the cape's reach in L
    tail_l = (ap['tailRootX'] - ap['tailLeftX']) / kn_l      # the tail's reach in L

    # ---- the horse: the tool's own pixels
    hm = MARKS['horse']
    him = sheet(hm['sheet'])
    lab, found = pieces(him)
    if len(found) != len(hm['keys']):
        raise SystemExit(f"{hm['sheet']}: {len(found)} shapes, {len(hm['keys'])} keys named")
    red = (him[..., 0].astype(int) > 170) & (him[..., 1] < 75) & (him[..., 2] < 75) & (him[..., 0].astype(int) - him[..., 1] > 110)
    info = {}
    for name, (i, box) in zip(hm['keys'], found):
        own = lab == i
        ys, xs = np.nonzero(own & red)
        cloth = np.array([xs.mean(), ys.mean()])             # the saddle cloth's middle: the body's fixed point
        my, mx = np.nonzero(own)
        info[name] = dict(i=i, box=box, cloth=cloth, own=own, w=box[1].stop - box[1].start, drop=my.max() - cloth[1])
    for inf in info.values():
        inf.update(im=him, lab=lab, sheet=hm['sheet'], scale=1.0)
    mk = info[hm['markKey']]
    horse_px = mk['w']                                       # the standing horse, rump to muzzle: 1 L
    # the poll (the crest behind the ears) is marked on every key: with the neck stretched low at a gallop no
    # rule of the shape finds the ears
    polls = {k: np.array(v, float) for k, v in hm['polls'].items()}
    # keys painted again on a later sheet take the place of the first sheet's: that sheet is scaled so that its
    # repaint of the mark key is as wide as the mark key, and the marks follow the saddle cloth as on every key
    sw = hm.get('swap')
    if sw:
        raw2 = sheet(sw['sheet'])
        lab2, found2 = pieces(raw2)
        if len(found2) != len(sw['keys']):
            raise SystemExit(f"{sw['sheet']}: {len(found2)} shapes, {len(sw['keys'])} keys named")
        box2 = dict(zip(sw['keys'], (f[1] for f in found2)))
        factor = mk['w'] / (box2[sw['scaleBy']][1].stop - box2[sw['scaleBy']][1].start)
        him2 = scaled(raw2, factor)
        lab2, found2 = pieces(him2)
        red2 = (him2[..., 0].astype(int) > 170) & (him2[..., 1] < 75) & (him2[..., 2] < 75) & (him2[..., 0].astype(int) - him2[..., 1] > 110)
        for name, (i, box) in zip(sw['keys'], found2):
            own = lab2 == i
            ys, xs = np.nonzero(own & red2)
            cloth = np.array([xs.mean(), ys.mean()])
            my, mx = np.nonzero(own)
            info[name] = dict(i=i, box=box, cloth=cloth, own=own, w=box[1].stop - box[1].start, drop=my.max() - cloth[1],
                              im=him2, lab=lab2, sheet=sw['sheet'], scale=factor, raw_box=box2[name])
            polls[name] = np.array(sw['polls'][name], float) * factor
    off = {k: np.array(hm[k], float) - mk['cloth'] for k in ('pivot', 'seat', 'withers')}
    # the dock: the rump's hindmost point above the cloth's middle, as far inward as the mark stands on the mark key
    def rump(inf):
        my, mx = np.nonzero(inf['own'])
        lo, hi = inf['cloth'][1] - 0.12 * horse_px, inf['cloth'][1] - 0.02 * horse_px
        sel = (my > lo) & (my < hi)
        x = mx[sel].min()
        return np.array([x, my[sel][mx[sel] == x].mean()])
    dock_from_rump = np.array(hm['dock'], float) - rump(mk)

    gallop = [k for k in hm['keys'] if k.startswith('gallop')]
    touch = set(hm.get('touch', {}).get('keys', []))
    ride = MARKS['knight'].get('ride', {})
    reach_down = max(info[k]['drop'] for k in gallop)
    pad_h = math.ceil(value('edge_dark_outside_max_L') * horse_px) + 4
    mount_frames, mount_index, rig_states = [], {}, {}
    horse_alpha, horse_cut, docks = {}, {}, {}
    for name in hm['keys']:
        inf = info[name]
        im, (x0, y0) = cut(inf['im'], inf['lab'], (inf['i'], inf['box']), pad_h)
        pivot = inf['cloth'] + off['pivot']
        if name in touch or name not in gallop:
            # a key that stands on a hoof: its own lowest hoof touches the ground where the standing horse's
            # does, so the body sinks on the stride's low keys and the horse never stands above its shadow
            pivot = pivot + (0, inf['drop'] - mk['drop'])
        elif name in gallop:
            # a key in the air: the body rides where it does on the key that reaches furthest down of the six
            pivot = pivot + (0, reach_down - mk['drop'])
        loc = lambda p: [round(float(p[0] - x0), 2), round(float(p[1] - y0), 2)]
        save(im, MOUNT, 'keys', f'horse-{name}.png')
        horse_cut[name] = (im, (x0, y0), pivot)
        mount_frames.append((f'horse-{name}', loc(pivot), inf['sheet']))
        rb = inf.get('raw_box', inf['box'])
        mount_index[f'horse-{name}'] = dict(sheet=inf['sheet'], box=[int(rb[1].start), int(rb[0].start), int(rb[1].stop), int(rb[0].stop)], scale=round(float(inf['scale']), 5))
        L = lambda p: [round(float(v), 4) for v in (np.array(p, float) - pivot) / horse_px]
        withers, poll, dock = inf['cloth'] + off['withers'], polls[name], rump(inf) + dock_from_rump
        rise, lean = ride.get('keys', {}).get(name, [0, 0])
        rig_states[name] = dict(seat=L(inf['cloth'] + off['seat']), withers=L(withers), poll=L(poll), dock=L(dock),
                                rise=rise, lean=round(lean + (ride.get('lean', 0) if name in gallop else 0), 4),
                                # how far below the rider's place the key's lowest hoof stands (above it: less)
                                hoof=round(float(inf['cloth'][1] + inf['drop'] - pivot[1]) / horse_px, 4),
                                touch=name in touch or name not in gallop)
        docks[name] = dock - (x0, y0)
        horse_alpha[name] = (im[..., 3].astype(float) / 255, np.array(loc(pivot)))

    # ---- the rear of the death moment: a later sheet, scaled as the sheet of the halt is; the hooves that stand
    # stay where the standing horse's hind hooves are, and the joins of a tilted body are marked, not measured
    rm = MARKS['rear']
    raw3 = sheet(rm['sheet']).copy()
    for box in rm['cover']:
        cover(raw3, box)
    lab3, found3 = pieces(raw3)
    if len(found3) != len(rm['keys']):
        raise SystemExit(f"{rm['sheet']}: {len(found3)} shapes, {len(rm['keys'])} keys named")
    box3 = dict(zip(rm['keys'], (f[1] for f in found3)))
    factor3 = mk['w'] / (box3[rm['scaleBy']][1].stop - box3[rm['scaleBy']][1].start)
    him3 = scaled(raw3, factor3)
    lab3, found3 = pieces(him3)
    red3 = (him3[..., 0].astype(int) > 170) & (him3[..., 1] < 75) & (him3[..., 2] < 75) & (him3[..., 0].astype(int) - him3[..., 1] > 110)
    def standing(own, hind_only):
        """The middle of the hooves on the ground: the shape's lowest band, of the standing figure its hind half."""
        my, mx = np.nonzero(own)
        low = my > my.max() - 0.04 * horse_px
        if hind_only:
            low &= mx < (mx.min() + mx.max()) / 2
        return np.array([mx[low].mean(), my.max()], float)
    rear_keys = [k for k in rm['keys'] if k != rm['scaleBy']]
    for name, (i, box) in zip(rm['keys'], found3):
        own = lab3 == i
        if name == rm['scaleBy']:
            ys, xs = np.nonzero(own & red3)
            my, mx = np.nonzero(own)
            stand_pivot = np.array([xs.mean(), ys.mean()]) + off['pivot'] + (0, my.max() - ys.mean() - mk['drop'])
            stand_hooves = standing(own, True)
    for name, (i, box) in zip(rm['keys'], found3):
        if name == rm['scaleBy']:
            continue
        own = lab3 == i
        hooves = standing(own, False)
        pivot = stand_pivot + hooves - stand_hooves
        im, (x0, y0) = cut(him3, lab3, (i, box), pad_h)
        loc = lambda p: [round(float(p[0] - x0), 2), round(float(p[1] - y0), 2)]
        save(im, MOUNT, 'keys', f'horse-{name}.png')
        horse_cut[name] = (im, (x0, y0), pivot)
        mount_frames.append((f'horse-{name}', loc(pivot), rm['sheet']))
        rb = box3[name]
        mount_index[f'horse-{name}'] = dict(sheet=rm['sheet'], box=[int(rb[1].start), int(rb[0].start), int(rb[1].stop), int(rb[0].stop)], scale=round(float(factor3), 5))
        L = lambda p: [round(float(v), 4) for v in (np.array(p, float) - pivot) / horse_px]
        at = lambda k: np.array(rm[k][name], float) * factor3
        rig_states[name] = dict(seat=L(at('seats')), withers=L(at('withers')), poll=L(at('polls')), dock=L(at('docks')),
                                rise=0, lean=0, hoof=round(float(hooves[1] - pivot[1]) / horse_px, 4), touch=True)
        docks[name] = at('docks') - (x0, y0)
        horse_alpha[name] = (im[..., 3].astype(float) / 255, np.array(loc(pivot)))

    # ---- the muzzle's point of every key of the horse, measured on the key as cut
    for name, (im, _, _) in horse_cut.items():
        rig_states[name]['muzzle'] = muzzle_of(im, horse_alpha[name][1], rig_states[name]['poll'], horse_px, name in rear_keys)

    # ---- the mane: scaled to the horse's pixels, laid from the poll back along the crest
    mm = MARKS['mane']
    mim = sheet(mm['sheet'])
    mlab, mfound = pieces(mim)
    if len(mfound) != len(mm['keys']):
        raise SystemExit(f"{mm['sheet']}: {len(mfound)} shapes, {len(mm['keys'])} keys named")
    crest = polls[hm['markKey']] - (info[hm['markKey']]['cloth'] + off['withers'])
    crest_px = float(np.hypot(*crest))
    first, _ = cut(mim, mlab, mfound[0], 4)
    lo, hi, thick, d, n = axis_of(first)
    mane_factor = crest_px * mm['overhang'] / float(np.hypot(*(hi - lo)))
    mane_axis = math.atan2(d[1], d[0])
    for st in rig_states.values():
        v = np.array(st['poll']) - np.array(st['withers'])
        st['maneRot'] = round(math.atan2(v[1], v[0]) - mane_axis, 4)
    for name, piece in zip(mm['keys'], mfound):
        raw, _ = cut(mim, mlab, piece, 4)
        im = np.pad(scaled(raw, mane_factor), ((pad_h, pad_h), (pad_h, pad_h), (0, 0)))
        lo, hi, thick, d, n = axis_of(im)
        if n[1] < 0:
            n = -n                                           # toward the neck: below the band
        anchor = hi - d * (mm['inset'] * thick) + n * (mm['sink'] * thick)
        # the edge is hidden where the standing horse lies under the mane (the neck), so the rig keeps one outline
        ha, hp = horse_alpha[hm['markKey']]
        st = rig_states[hm['markKey']]
        yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]].astype(float)
        c, s = math.cos(st['maneRot']), math.sin(st['maneRot'])
        px, py = xx - anchor[0], yy - anchor[1]
        hx = hp[0] + st['poll'][0] * horse_px + c * px - s * py
        hy = hp[1] + st['poll'][1] * horse_px + s * px + c * py
        hide = sample(ha, hx, hy)
        save(im, MOUNT, 'keys', f'{name}.png')
        save(edge_of(im, horse_px, hide), MOUNT, 'edge', f'{name}.png'); GAPS[f'{name}.png'] = edge_of.gap
        save(flash_of(im), MOUNT, 'flash', f'{name}.png')
        mount_frames.append((name, [round(float(anchor[0]), 2), round(float(anchor[1]), 2)], mm['sheet']))
        b = piece[1]
        mount_index[name] = dict(sheet=mm['sheet'], box=[int(b[1].start), int(b[0].start), int(b[1].stop), int(b[0].stop)], scale=round(mane_factor, 5))

    # ---- the tail: the lower row of its sheet, scaled to the horse's pixels, hung by its root
    tm = MARKS['tail']
    tim = sheet(tm['sheet'])
    tlab, tfound = pieces(tim)
    lower = [f for f in tfound if (f[1][0].start + f[1][0].stop) / 2 > tim.shape[0] / 2]
    if len(lower) != len(tm['keys']):
        raise SystemExit(f"{tm['sheet']}: {len(lower)} shapes in the lower row, {len(tm['keys'])} keys named")
    widths = [f[1][1].stop - f[1][1].start for f in lower]
    # the tail's root lies under the rump by half its inset; what shows past the dock is the approved tail's length
    tail_factor = tail_l * horse_px / (sum(widths) / len(widths) * (1 - tm['rootInset'] / 2))
    roots = []
    for name, at in zip(tm['keys'], tm['order']):
        piece = lower[at]
        raw, _ = cut(tim, tlab, piece, 4)
        im = np.pad(scaled(raw, tail_factor), ((pad_h, pad_h), (pad_h, pad_h), (0, 0)))
        ys, xs = np.nonzero(im[..., 3] > SOLID)
        right = xs.max()
        stub = xs > right - tm['rootInset'] * (right - xs.min())
        anchor = [float(right - tm['rootInset'] * (right - xs.min()) / 2), float(ys[stub].mean())]
        save(im, MOUNT, 'keys', f'{name}.png')
        save(edge_of(im, horse_px), MOUNT, 'edge', f'{name}.png'); GAPS[f'{name}.png'] = edge_of.gap
        save(flash_of(im), MOUNT, 'flash', f'{name}.png')
        roots.append(float(np.ptp(ys[stub])))
        mount_frames.append((name, [round(anchor[0], 2), round(anchor[1], 2)], tm['sheet']))
        b = piece[1]
        mount_index[name] = dict(sheet=tm['sheet'], box=[int(b[1].start), int(b[0].start), int(b[1].stop), int(b[0].stop)], scale=round(tail_factor, 5))

    # ---- the horse's outline: hidden where the tail's root lies under the rump, so the rig keeps one outline
    reach = max(roots)
    horses = {}
    for name in horse_cut:
        im, _, _ = horse_cut[name]
        yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]].astype(float)
        far = np.hypot(xx - docks[name][0], yy - docks[name][1])
        hide = np.clip(reach - far + 0.5, 0, 1)
        edge = edge_of(im, horse_px, hide)
        save(edge, MOUNT, 'edge', f'horse-{name}.png'); GAPS[f'horse-{name}.png'] = edge_of.gap
        save(flash_of(im), MOUNT, 'flash', f'horse-{name}.png')
        horses[name] = (im, edge, dict((n, a) for n, a, _ in mount_frames)[f'horse-{name}'], hide)

    # ---- THE FROST (MU6) on the horse's nose: one small frame a key and a rank, laid over the horse and its edge
    # (assets-src/mount-destrier/frostcut.py; the lead's ruling of Dec 4, 2026, 1:01 PM MT). The union of horse and
    # frost wears the same edge by the same call, so the rig keeps one outline
    frost_marks = json.load(open(os.path.join(MOUNT, 'frost-marks.json')))
    frost_more, frost_proof = [], dict(
        note='MADE BY assets-src/rider/build-rig.py (assets-src/mount-destrier/frostcut.py). MEASURED on the cut frames: per key the middle of the dark paint of the eye and of the nostril on the horse key, the middle of the open hole of the frost frame (in the key\'s px), how far the two lie apart, and how many pixels of the frame laid over the key and its edge differ by more than seamLevels of 255 from the horse and frost under their one edge. changedOutsideTheFrame: pixels outside the frame at which the key under its own edge (all the painter lays there) differs from that picture by more than seamLevels of 255, reckoned as within the frame; outsideWorstLevels: the most it differs there.',
        holeWithinPx=frost_marks['cut']['holeWithinPx'], seamLevels=frost_marks['cut']['seamLevels'], ranks={})
    _removes_nothing(os.path.join(MOUNT, 'frost'), ignore_errors=True)
    frost_index = {}
    for rank, about in sorted(frost_marks['cut']['ranks'].items()):
        take = frost_marks['takes'][about['take']]['file']
        cut_frames, measures, take_box, apart = frostcut.cut_rank(MOUNT, frost_marks, rank, horses, edge_of, horse_px)
        take_rel = os.path.relpath(os.path.join(MOUNT, take), ROOT).replace(os.sep, '/')
        for name, (frame, flash, anchor) in cut_frames.items():
            save(frame, MOUNT, 'frost', f'{rank}-horse-{name}.png')
            save(flash, MOUNT, 'frost', f'flash-{rank}-horse-{name}.png')
            frost_more.append((f'frost-{rank}-horse-{name}', f'frost/{rank}-horse-{name}.png', anchor, take))
            frost_more.append((f'flash-frost-{rank}-horse-{name}', f'frost/flash-{rank}-horse-{name}.png', anchor, take))
            frost_index[f'frost-{rank}-horse-{name}'] = dict(sheet=take_rel, box=take_box, scale=round(1 / measures[name]['takePxAKeyPx'], 5), sheetSha256=sha(os.path.join(MOUNT, take)))
        frost_proof['ranks'][rank] = dict(take=take, takeSha256=sha(os.path.join(MOUNT, take)), **(dict(apart=apart) if apart else {}), keys=measures)
    with open(os.path.join(MOUNT, 'frost', 'index.json'), 'w') as f:
        json.dump(dict(note='MADE BY assets-src/rider/build-rig.py. Each frost frame (and its white shape `flash-`): the tool\'s untouched take its frost is cut from, that take\'s sha256, the frost\'s box on the take and how much it was scaled.', keys=frost_index), f, indent=1)
        f.write('\n')

    # ---- THE NEAR WING of the Holy line's stage 2 (Wings of Light, MU6-5): one frame a state of the wing and a key of
    # the horse, with its dark line and its shade cut into it, laid over the horse and its mane
    # (assets-src/mount-destrier/wingcut.py; the lead's rulings of Dec 6, 2026, 11:45 PM MT and Dec 7, 12:28 AM MT)
    wing_marks = json.load(open(os.path.join(MOUNT, 'wing-cut-marks.json')))
    wing_rig = dict(states=rig_states, halt=[k for k in hm['keys'] if k.startswith('halt')], rear=rear_keys)
    wing_frames, wing_measures, wing_taken = wingcut.cut(
        MOUNT, wing_marks, {name: (h[0], h[2]) for name, h in horses.items()}, horse_px, wing_rig,
        (rgb('edge_dark_rgb'), value('edge_dark_L'), value('edge_dark_inside_L')))
    _removes_nothing(os.path.join(MOUNT, 'wing'), ignore_errors=True)
    wing_more, wing_index = [], {}
    wing_take = wing_marks['take']
    wing_take_rel = os.path.relpath(os.path.join(MOUNT, wing_take), ROOT).replace(os.sep, '/')
    for state in wing_marks['pieces']:
        for name, (frame, flash, anchor) in wing_frames[state].items():
            save(frame, MOUNT, 'wing', f'{state}-horse-{name}.png')
            save(flash, MOUNT, 'wing', f'flash-{state}-horse-{name}.png')
            wing_more.append((f'wing-{state}-horse-{name}', f'wing/{state}-horse-{name}.png', anchor, wing_take))
            wing_more.append((f'flash-wing-{state}-horse-{name}', f'wing/flash-{state}-horse-{name}.png', anchor, wing_take))
            wing_index[f'wing-{state}-horse-{name}'] = dict(sheet=wing_take_rel, box=wing_taken[state]['box'], scale=round(1 / wing_measures[state][name]['takePxAKeyPx'], 5),
                                                             sheetSha256=sha(os.path.join(MOUNT, wing_take)))
    # ---- HOLY STAGE 3: the raised near wing, the far wing and the rayed ring, ONE PICTURE EACH, laid by the rig
    # (assets-src/mount-destrier/holycut.py; the lead's rulings of Dec 7, 2026, 6:01 AM MT and 6:44 AM MT). Whole
    # keys: their white shapes are made at the draw and no `flash-` frame of them is written.
    holy_pics, holy_game, holy_measures = holycut.cut(MOUNT, (rgb('edge_dark_rgb'), value('edge_dark_L'), value('edge_dark_inside_L')), horse_px, wing_rig)
    _removes_nothing(os.path.join(MOUNT, 'holy'), ignore_errors=True)
    holy_more = []
    for name, (im, anchor, take) in holy_pics.items():
        save(im, MOUNT, 'holy', f'{name}.png')
        holy_more.append((name, f'holy/{name}.png', anchor, take))
        holy_measures[name].update(file=f'holy/{name}.png', sha256=sha(os.path.join(MOUNT, 'holy', f'{name}.png')), takeSha256=sha(os.path.join(MOUNT, take)))
    with open(os.path.join(MOUNT, 'holy', 'index.json'), 'w') as f:
        json.dump(dict(note='MADE BY assets-src/rider/build-rig.py. Each of the three pictures of Holy stage 3: the tool\'s untouched take it is cut from and that take\'s sha256.',
                       keys={name: dict(sheet=os.path.relpath(os.path.join(MOUNT, take), ROOT).replace(os.sep, '/'), sheetSha256=sha(os.path.join(MOUNT, take))) for name, _file, _anchor, take in holy_more}), f, indent=1)
        f.write('\n')
    with open(os.path.join(MOUNT, 'proof', 'holy-cut.json'), 'w') as f:
        json.dump(dict(note='MADE BY assets-src/rider/build-rig.py (assets-src/mount-destrier/holycut.py). MEASURED on the three pictures of Holy stage 3 as written: `px`, the picture\'s size; `anchor`, the point the rig lays and turns it by; `paintL`, how wide and how high its paint stands, in L; `paintPx`, the pixels of its paint; the ring besides: the rays picked, the band\'s width and the ring\'s width and height with its rays, in L, as the look measured them. `game`: where the rig lays each on every key of the horse (rig.json, `wing.raised`).',
                       pxPerL=horse_px, pictures=holy_measures, game=holy_game), f, indent=1)
        f.write('\n')
    with open(os.path.join(MOUNT, 'wing', 'index.json'), 'w') as f:
        json.dump(dict(note='MADE BY assets-src/rider/build-rig.py. Each frame of the near wing (and its white shape `flash-`): the tool\'s untouched take the wing is cut from, that take\'s sha256, the wing\'s box on the take and how much it was scaled.', keys=wing_index), f, indent=1)
        f.write('\n')

    # ---- the knight with his lance: the tool's own pixels
    km = MARKS['knight']
    kim = sheet(km['sheet'])
    klab, kfound = pieces(kim)
    knight = max(kfound, key=lambda f: (f[1][0].stop - f[1][0].start) * (f[1][1].stop - f[1][1].start))
    knight_px = (km['footY'] - km['helmTop'][1]) / knight_l  # px of the knight's sheet a L
    pad_k = math.ceil(value('edge_dark_outside_max_L') * knight_px) + 4
    kimg, (kx0, ky0) = cut(kim, klab, knight, pad_k)
    seat = np.array(km['seat'], float) - (kx0, ky0)
    # the edge is hidden where the horse lies under the knight in every key (his seat and leg on the saddle)
    yy, xx = np.mgrid[0:kimg.shape[0], 0:kimg.shape[1]].astype(float)
    under = None
    for name in hm['keys']:
        ha, hp = horse_alpha[name]
        st = rig_states[name]
        hx = hp[0] + st['seat'][0] * horse_px + (xx - seat[0]) * horse_px / knight_px
        hy = hp[1] + st['seat'][1] * horse_px + (yy - seat[1]) * horse_px / knight_px
        got = sample(ha, hx, hy)
        under = got if under is None else np.minimum(under, got)
    save(kimg, RIDER, 'keys', 'knight.png')
    save(edge_of(kimg, knight_px, under), RIDER, 'edge', 'knight.png'); GAPS['knight.png'] = edge_of.gap
    save(flash_of(kimg), RIDER, 'flash', 'knight.png')
    rider_frames = [('knight', [round(float(seat[0]), 2), round(float(seat[1]), 2)], km['sheet'])]
    b = knight[1]
    rider_index = {'knight': dict(sheet=km['sheet'], box=[int(b[1].start), int(b[0].start), int(b[1].stop), int(b[0].stop)], scale=1)}
    collar_l = [round(float(v), 4) for v in (np.array(km['collar'], float) - np.array(km['seat'], float)) / knight_px]
    # the lance's point on his key, from his seat: the anchor as part.json carries it
    lance_l = lance_of(kimg, rider_frames[0][1], knight_px)

    # ---- the knight's fall in the death moment: a later sheet, scaled so that its lance is as long as his
    fm = MARKS['fall']
    fraw = sheet(fm['sheet'])
    flab, _ = pieces(fraw)
    span = lambda ends: float(np.hypot(*(np.array(ends[1], float) - np.array(ends[0], float))))
    fall_factor = span(km['lance']) / span(fm['lance'])
    for name, key in fm['keys'].items():
        ids = [int(flab[y, x]) for x, y in key['at']]
        if 0 in ids:
            raise SystemExit(f"{fm['sheet']}: a mark of {name} lies on no shape")
        own = ndimage.binary_dilation(np.isin(flab, ids), iterations=3) & ((flab == 0) | np.isin(flab, ids))
        ys, xs = np.nonzero(own)
        fx0, fy0, fx1, fy1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        raw = fraw[fy0:fy1, fx0:fx1].copy()
        raw[~own[fy0:fy1, fx0:fx1]] = 0
        im = np.pad(scaled(raw, fall_factor), ((pad_k, pad_k), (pad_k, pad_k), (0, 0)))
        anchor = (np.array(key['anchor'], float) - (fx0, fy0)) * fall_factor + pad_k
        save(im, RIDER, 'keys', f'{name}.png')
        save(edge_of(im, knight_px), RIDER, 'edge', f'{name}.png'); GAPS[f'{name}.png'] = edge_of.gap
        save(flash_of(im), RIDER, 'flash', f'{name}.png')
        rider_frames.append((name, [round(float(anchor[0]), 2), round(float(anchor[1]), 2)], fm['sheet']))
        rider_index[name] = dict(sheet=fm['sheet'], box=[fx0, fy0, fx1, fy1], scale=round(fall_factor, 5))

    # ---- the cape's edge: the rig wears one outline, and the cape is part of the rig's shape (the plan's pass
    # number is measured on the whole contour, game-plan/BALANCE-feel.md, `Pass number`; l.212 forbids an outline
    # of the cape's own). So the cape wears the edge where it is the rig's outer shape, and none where the horse
    # lies under it in every one of the keys it is laid with.
    def cape_hide(im, anchor, names):
        yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]].astype(float)
        under = None
        for name in names:
            ha, hp = horse_alpha[name]
            st = rig_states[name]
            c, s = math.cos(st['lean']), math.sin(st['lean'])
            cx = st['seat'][0] + collar_l[0] * c - collar_l[1] * s
            cy = st['seat'][1] - st['rise'] + collar_l[0] * s + collar_l[1] * c
            got = sample(ha, hp[0] + (cx + (xx - anchor[0]) / knight_px) * horse_px, hp[1] + (cy + (yy - anchor[1]) / knight_px) * horse_px)
            under = got if under is None else np.minimum(under, got)
        return under
    halts = [k for k in hm['keys'] if k not in gallop]
    cpad = int(math.ceil(value('edge_dark_L') * knight_px)) + 4      # room for the edge round a cape

    # ---- the cape: the three shapes beside the first knight, scaled to the knight's pixels, hung by its collar
    cm = MARKS['cape']
    cim = sheet(cm['sheet'])
    clab, cfound = pieces(cim)
    capes = [f for f in cfound if not (f[1][0].start < cim.shape[0] / 2 and f[1][1].start < cim.shape[1] / 2)]
    if len(capes) != len(cm['keys']):
        raise SystemExit(f"{cm['sheet']}: {len(capes)} capes, {len(cm['keys'])} keys named")
    level_cape = capes[cm['order'][cm['keys'].index(cm['widthKey'])]]
    cape_factor = cape_l * knight_px / (level_cape[1][1].stop - level_cape[1][1].start)
    for name, at in zip(cm['keys'], cm['order']):
        piece = capes[at]
        raw, _ = cut(cim, clab, piece, 4)
        im = np.pad(scaled(raw, cape_factor), ((cpad, cpad), (cpad, cpad), (0, 0)))
        ys, xs = np.nonzero(im[..., 3] > SOLID)
        right = xs.max()
        knot = xs > right - cm['collarInset'] * (right - xs.min())
        anchor = [float(right - cm['collarInset'] * (right - xs.min()) / 2), float(ys[knot].mean())]
        if name == cm['widthKey']:
            level_way = math.atan2(float(ys.mean()) - anchor[1], float(xs.mean()) - anchor[0])
        save(im, RIDER, 'keys', f'{name}.png')
        save(edge_of(im, knight_px, cape_hide(im, anchor, gallop)), RIDER, 'edge', f'{name}.png'); GAPS[f'{name}.png'] = edge_of.gap
        save(flash_of(im), RIDER, 'flash', f'{name}.png')
        rider_frames.append((name, [round(anchor[0], 2), round(anchor[1], 2)], cm['sheet']))
        b = piece[1]
        rider_index[name] = dict(sheet=cm['sheet'], box=[int(b[1].start), int(b[0].start), int(b[1].stop), int(b[0].stop)], scale=round(cape_factor, 5))

    # ---- the cape at a halt: painted hanging, scaled so that it is as long from its clasp as the level cape
    gm = MARKS['capeHang']
    gim = sheet(gm['sheet'])
    glab, gfound = pieces(gim)
    if len(gfound) != len(gm['keys']):
        raise SystemExit(f"{gm['sheet']}: {len(gfound)} capes, {len(gm['keys'])} keys named")
    def clasp(im):
        ys, xs = np.nonzero(im[..., 3] > SOLID)
        at = np.argmax(xs - ys)                                # the shape's upper right end
        reach = np.hypot(xs - xs[at], ys - ys[at])
        near = reach < gm['claspShare'] * reach.max()
        return np.array([xs[near].mean(), ys[near].mean()]), reach.max()
    first, _ = cut(gim, glab, gfound[gm['order'][0]], 4)
    hang_factor = cape_l * knight_px / clasp(first)[1]
    for name, at in zip(gm['keys'], gm['order']):
        piece = gfound[at]
        raw, _ = cut(gim, glab, piece, 4)
        im = np.pad(scaled(raw, hang_factor), ((cpad, cpad), (cpad, cpad), (0, 0)))
        anchor, _ = clasp(im)
        if name == gm['keys'][0]:
            # how far the level cape turns about its collar to lie as the hanging one does: from the collar to
            # the cloth's middle on each, clockwise on the screen
            ys, xs = np.nonzero(im[..., 3] > SOLID)
            hang_way = math.atan2(float(ys.mean()) - anchor[1], float(xs.mean()) - anchor[0])
            cape_fall = (hang_way - level_way + math.pi) % (2 * math.pi) - math.pi
        save(im, RIDER, 'keys', f'{name}.png')
        save(edge_of(im, knight_px, cape_hide(im, anchor, halts)), RIDER, 'edge', f'{name}.png'); GAPS[f'{name}.png'] = edge_of.gap
        save(flash_of(im), RIDER, 'flash', f'{name}.png')
        rider_frames.append((name, [round(float(anchor[0]), 2), round(float(anchor[1]), 2)], gm['sheet']))
        b = piece[1]
        rider_index[name] = dict(sheet=gm['sheet'], box=[int(b[1].start), int(b[0].start), int(b[1].stop), int(b[0].stop)], scale=round(hang_factor, 5))

    # ---- what the pack and the code read
    line = 'game-plan/BALANCE-feel.md l.19: the horse body, rump to muzzle, is 1 L, and no setting holds it; '
    write_part(MOUNT, 'mount-destrier', horse_px, mount_frames, mount_index, with_edge=[f[0] for f in mount_frames], more=aura_pieces(horse_px) + frost_more + wing_more + holy_more,
               pick=line + f'{horse_px} px is the standing horse (key {hm["markKey"]}) from rump to muzzle on the tool\'s sheet, measured by assets-src/rider/build-rig.py; mane and tail are scaled to it there.')
    write_part(RIDER, 'rider', knight_px, rider_frames, rider_index, with_edge=[f[0] for f in rider_frames],
               pick=line + f'the knight stands {knight_l:.3f} L from helm to foot on the approved KN1-1 (rig-marks.json, approved), which is {km["footY"] - km["helmTop"][1]} px on the tool\'s sheet, so {knight_px:.1f} px are 1 L; measured by assets-src/rider/build-rig.py, which scales the cape to it.')
    stood = sorted(os.path.join(MOUNT, d, f) for d in ('keys', 'edge', 'frost') for f in os.listdir(os.path.join(MOUNT, d)) if f.endswith('.png') and (d == 'frost' or f.startswith('horse-')))
    frost_proof['madeFrom'] = dict(what='the horse keys, their edges and the frost frames, each path with its sha256, a line a file, sorted', files=len(stood),
                                   sha256=hashlib.sha256('\n'.join(f"{os.path.relpath(p, ROOT).replace(os.sep, '/')} {sha(p)}" for p in stood).encode()).hexdigest())
    # ---- the white shapes against their keys (the lead's order of Dec 4, 2026, 6:56 PM MT, the flash made at the
    # draw): what the painter may hand to the sink's `shapeOf` under the key's own name is a `flash-` frame that is
    # its key's size, alpha and anchor exactly. Read back from the files as written, not from what was meant.
    shapes = []
    for folder, part in ((RIDER, 'rider'), (MOUNT, 'mount-destrier')):
        made = {fr['name']: fr for fr in json.load(open(os.path.join(folder, 'part.json')))['frames']}
        # a whole key's white shape is a file of assets-src and no frame of the part; the frost's is a stored frame
        rows = [(f'flash-{name}', f'flash/{name}.png', name, None) for name in made if made[name]['file'].startswith('keys/')]
        rows += [(name, made[name]['file'], name[len('flash-'):], made[name].get('anchor')) for name in made if name.startswith('flash-')]
        for name, file, key, anchor in sorted(rows):
            ky = made[key]
            a = np.array(Image.open(os.path.join(folder, file)).convert('RGBA'))
            b = np.array(Image.open(os.path.join(folder, ky['file'])).convert('RGBA'))
            same = a.shape == b.shape
            stored = name in made
            shapes.append(dict(part=part, name=name, file=file, sha256=sha(os.path.join(folder, file)),
                               key=key, keyFile=ky['file'], keySha256=sha(os.path.join(folder, ky['file'])),
                               stored=stored, sameSize=bool(same), sameAnchor=(anchor == ky.get('anchor')) if stored else None,
                               alphaMostApart=int(np.abs(a[..., 3].astype(int) - b[..., 3].astype(int)).max()) if same else 255))
    with open(os.path.join(RIDER, 'proof', 'flash-shape.json'), 'w') as f:
        json.dump(dict(
            note='MADE BY assets-src/rider/build-rig.py. Each white shape of the two parts beside the key it is named after, read back from the files as written: `stored`, whether it is a frame of the part (part.json) and so of the pack; whether the two have one size; `sameAnchor` of a stored frame (null where the shape is no frame and so has no anchor of its own: it is laid by its key\'s); and `alphaMostApart`, the most any pixel\'s alpha differs between them (0 to 255). A shape with one size and 0 is its key\'s own shape: the sink makes it at the draw from the key (src/contracts/world.ts, `WorldSink.shapeOf`) and it is out of the pack, its file kept (the lead\'s ruling of Dec 4, 2026, 11:03 PM MT); any other is the frost\'s, a stored frame. tests/world/rider/flash-shape.test.ts holds it.',
            exact=sum(1 for r in shapes if r['sameSize'] and r['alphaMostApart'] == 0), stored=sum(1 for r in shapes if r['stored']), frames=shapes), f, indent=1)
        f.write('\n')
    with open(os.path.join(RIDER, 'proof', 'edge.json'), 'w') as f:
        json.dump(dict(
            note='MADE BY assets-src/rider/build-rig.py. The standing pale line of each edge frame as laid (the lead\'s ruling of Dec 4, 2026, 2:47 PM MT): `palePx` is the sum of the pale band\'s share over the frame\'s pixels at the strength that stands, `palePxAtOne` the same of the whole line; `sha256AtOne` is the frame\'s file as the same run lays it with the whole line (strength 1). tests/world/rider/outline.test.ts holds it to the frames that stand.',
            strength=dict(name='edge_ivory_strength', value=pale_strength(), read='src/data/settings.json'),
            frames={k: EDGES[k] for k in sorted(EDGES)}), f, indent=1)
        f.write('\n')
    os.makedirs(os.path.join(MOUNT, 'proof'), exist_ok=True)
    with open(os.path.join(MOUNT, 'proof', 'frost-cut.json'), 'w') as f:
        json.dump(frost_proof, f, indent=1)
        f.write('\n')
    winged = sorted([os.path.join(MOUNT, 'keys', f) for f in os.listdir(os.path.join(MOUNT, 'keys')) if f.startswith('horse-') and f.endswith('.png')]
                    + [os.path.join(MOUNT, 'wing', f) for f in os.listdir(os.path.join(MOUNT, 'wing')) if f.endswith('.png')])
    with open(os.path.join(MOUNT, 'proof', 'wing-cut.json'), 'w') as f:
        json.dump(dict(
            note='MADE BY assets-src/rider/build-rig.py (assets-src/mount-destrier/wingcut.py). MEASURED on the cut frames, in the horse key\'s pixels: per state of the wing and key of the horse, where the wing\'s root stands (in L from his place and in px of the key), its turn, the frame\'s size, the pixels of the wing\'s paint and of the wing with its dark line, how many of those lie on the horse\'s paint and off it, the pixels of the shade beside the wing and how many of them lie off the horse\'s paint, the pixels of the wing with its line that lie on the horse\'s head (the horse\'s own paint within `head.halfWideL` of the line from its poll to its muzzle; that width is told by eye, STATED) and the least room between the two in L, and the pixels of the stored white shape.',
            take=wing_take, takeSha256=sha(os.path.join(MOUNT, wing_take)), pxPerL=horse_px, headHalfWideL=wing_marks['head']['halfWideL'],
            line=dict(rgb=value('edge_dark_rgb'), wideL=value('edge_dark_L'), insideL=value('edge_dark_inside_L')), taken=wing_taken, states=wing_measures,
            madeFrom=dict(what='the horse keys and the wing frames, each path with its sha256, a line a file, sorted', files=len(winged),
                          sha256=hashlib.sha256('\n'.join(f"{os.path.relpath(p, ROOT).replace(os.sep, '/')} {sha(p)}" for p in winged).encode()).hexdigest())), f, indent=1)
        f.write('\n')
    rig = dict(
        note='MADE BY assets-src/rider/build-rig.py from the pictures and rig-marks.json. Never edit by hand. Places in L from the rider\'s place on the ground, x toward the muzzle, y down the screen; turns in radians, clockwise on the screen.',
        gallop=[k for k in hm['keys'] if k.startswith('gallop')], halt=[k for k in hm['keys'] if k.startswith('halt')],
        states=rig_states, mane=mm['keys'], tail=tm['keys'], cape=cm['keys'], capeHang=gm['keys'], collar=collar_l, lance=lance_l,
        haltTurn=dict(tail=MARKS['halt']['tailTurn'], swing=MARKS['halt']['swing'], cape=round(cape_fall, 4)),
        rear=rear_keys, fall=list(fm['keys']), fallPlay={k: v for k, v in fm['play'].items() if k != 'note'},
        look={k: v for k, v in MARKS['look'].items() if k != 'note'},
        # the beat's length is the cue's own (game-plan/SOUND.md, row X023), read by its name out of the data and never typed
        wing=dict(states=wing_marks['pieces'], **wing_marks['game'],
                  cueS=json.load(open(os.path.join(ROOT, 'src/data/sound.json')))['cues'][wing_marks['game']['cue']]['length_s'],
                  # the stage after the wing's: three pictures laid by the rig (holycut.py)
                  raised=holy_game),
    )
    with open(os.path.join(ROOT, 'src/world/rider/rig.json'), 'w') as f:
        json.dump(rig, f, indent=1)
        f.write('\n')
    print(f'horse {horse_px} px a L, knight {knight_px:.1f} px a L ({knight_l:.3f} L tall), cape x{cape_factor:.3f} ({cape_l:.3f} L), tail x{tail_factor:.3f} ({tail_l:.3f} L), mane x{mane_factor:.3f}')
    print(f'{len(mount_frames)} keys of the mount, {len(rider_frames)} of the rider; edge/, flash/, part.json, marks.json, src/world/rider/rig.json written')


def write_part(folder, part, px, frames, index, with_edge, pick, more=()):
    rel = os.path.relpath(folder, ROOT).replace(os.sep, '/')
    out, marks = [], {}
    for name, anchor, sheet_rel in frames:
        src = os.path.relpath(os.path.join(ROOT, sheet_rel), folder).replace(os.sep, '/')
        digest = sha(os.path.join(ROOT, sheet_rel))
        index[name]['sheetSha256'] = digest
        if name in with_edge:
            index[name]['openGapPx'] = GAPS[f'{name}.png']
        save(rim_of(np.array(Image.open(os.path.join(folder, 'keys', f'{name}.png')).convert('RGBA')), px, anchor, name), folder, 'rim', f'{name}.png')
        for sub, pre in (('keys', ''), ('edge', 'edge-'), ('flash', 'flash-'), ('rim', 'rim-')):
            if sub == 'edge' and name not in with_edge:
                continue
            # THE WHITE SHAPE OF A WHOLE KEY IS NO FRAME OF THE PACK (the lead's ruling of Dec 4, 2026, 11:03 PM MT:
            # `Out of the PACK, the files kept in assets-src`): the sink makes it at the draw from the key itself
            # (src/world/rider/index.ts, `shape`). Its file stays written and stays in marks.json.
            if sub != 'flash':
                out.append(dict(name=pre + name, file=f'{sub}/{name}.png', anchor=anchor, **{'from': src}))
            marks[f'{rel}/{sub}/{name}.png'] = dict(original=sheet_rel, sha256=digest)
    for name, file, anchor, *own in more:
        src = own[0] if own else AURA_SHEET                 # a piece of the aura comes from the rings' sheet; a frost frame names its take
        out.append(dict(name=name, file=file, anchor=anchor, **{'from': src}))
        marks[f'{rel}/{file}'] = dict(original=f'{rel}/{src}', sha256=sha(os.path.join(folder, src)))
    # THE CLOSER CUT (the lead's order of Dec 6, 2026, 1:53 AM MT; the packer's word, pipeline/art/PACK.md): both parts
    # are cut at the pack's size over the start of the level's view, named and never typed.
    manifest = dict(part=part, pack='common', size=dict(px=round(px, 2), L=1, closer='field_zoom_start', pick=pick), frames=out)
    json.dump(manifest, open(os.path.join(folder, 'part.json'), 'w'), indent=2)
    json.dump(dict(note='MADE BY assets-src/rider/build-rig.py. Each key: the tool\'s untouched sheet it was cut from, that sheet\'s sha256, its box on the sheet and how much it was scaled.', keys=index), open(os.path.join(folder, 'keys', 'index.json'), 'w'), indent=1)
    json.dump(dict(note='MADE BY assets-src/rider/build-rig.py. Every made picture with the tool\'s untouched file it comes from.', files=marks), open(os.path.join(folder, 'marks.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
