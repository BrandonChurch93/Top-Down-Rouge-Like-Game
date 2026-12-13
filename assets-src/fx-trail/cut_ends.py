#!/usr/bin/env python3
"""A THIRD CUT OF THE SAME KEPT PICTURE, NO TAKE: the fire trail's SOFT ENDS and the pieces that FILL A TURN
(the lead's order of Dec 10, 2026, 11:13 AM MT: "soft ends on the first and last stamp of a run, the notch
filled ... the piece cut from the takes original, no new take").

Run from the repository's root or from this folder: python3 assets-src/fx-trail/cut_ends.py

It reads pieces/trail.png as cut.py wrote it (the frame, the seam on its middle row) and writes, touching no
colour, scaling nothing and painting nothing in (every piece is the trail's own px with its ALPHA multiplied
by a share, or a crop of them):

  soft-a, soft-b, soft-ab   the whole picture, its alpha falling to nothing toward its right end (a), its left
                            end (b) or both, over the END third of its length, by a half cosine along a ROUND
                            end: at a row v off the seam the fall is over END * sqrt(1 - (v/V)^2) px, V the
                            painted half height on that side, so the end is a half ellipse and no straight cut
  mend-a, mend-b            what soft-a and soft-b took off, so that a soft end with its mend laid over it is
                            the whole picture again when a next stamp joins it: trail minus soft, px for px, but
                            where the packer's sharpening would make the two more than the trail's frame on the
                            pack; there the mend is LOWERED until it is not (over_on_the_pack.mjs; needs node)
  side-a, side-b            a square of the picture over the seam (a) and under it (b), SIDE px of its middle:
                            one half of the band alone, for the half of a stamp that is free at a turn
  tri-a, tri-b              the same squares cut to a right triangle, its point on the seam at the square's
                            left end: the piece of the inner half a turn leaves bare
  fan-a, fan-b              a wedge of the same halves, a right triangle FAN degrees wide, its point on the seam
                            and one side the frame's own edge: laid in pairs, each second one mirrored, each
                            drawn as wide as its share of the turn, they fill the outer wedge of a turn

THE FOURTH CUT, the same picture again, NO TAKE (Dec 10, 2026; seen on the game's own page: the fill of a
SHALLOW turn was a whole square drawn as short as a sliver, and the fire's cracks read there as fine hatching):

  side-a-thin, side-b-thin  the middle columns of the same squares, a THIN-th of their length: a strip of the
                            fire at its own scale, for a free half that is short
  side-a-slim, side-b-slim  the same, a SLIM-th of their length, for a free half that is shorter still
  tri-a-thin, tri-b-thin    the thin strip cut to a right triangle as tri is, its long side from the point on the
                            seam at the strip's left end to its far corner: the inner triangle of a shallow turn
  fan-a-thin, fan-b-thin    a wedge as fan is, a THIN-th as wide (its tangent the fan's by THIN): the outer wedge
                            of a shallow turn

None is scaled: each is a crop of the picture's own px, so that drawn near its own shape it shows the fire as
the stamps beside it do. The painter lays, of a piece and its narrow fellows, the one nearest its own shape.

Every number here is a PICK of the picture, none a number of the game. pieces/ends.json says what was made and
MEASURES it (soft + mend no more than the trail on any px, what the mend was lowered by, the px kept for the box,
the rows and columns that hold paint).
"""
import hashlib, json, math, os, subprocess
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
END_SHARE = 3   # PICK: the fall is over one third of the picture's length (255 / 3 = 85 px = half the band's 170 px: the round end of the rules' capsule at the picture's own scale)
FAN_DEG = 22.5  # PICK: the angle of a wedge as it is cut; drawn that wide, two of them reach past a round end by eight parts in a hundred at their shared corner (1 / cos 22.5 deg = 1.082): a turn of up to 45 degrees is one pair, one slant's line
TRI_ZERO = 2.5  # PICK: px of this picture inside its line at which the inner triangle's long side begins
TRI_RAMP = 2.0  # PICK: px over which it rises to the whole
TOP = 240       # PICK: the most alpha, of 255, a triangle or a wedge keeps. The packer's filter sharpens the trail's full alpha to as much as 14 of 255 over the full (MEASURED by over_on_the_pack.mjs before the mend is lowered) and clamps it; a piece drawn at a share of it is not clamped, and two shares on one line would add up to more than the whole
FAN_TIP = 2.0   # PICK: px a wedge must be wide before it is drawn at all, and twice that before it is drawn whole
FAN_FADE = 2.0  # PICK: px to either side of a wedge's slant over which it falls from the whole to nothing
THIN = 4        # PICK: a narrow triangle and a narrow wedge are a quarter as long as the whole ones: a whole one drawn at half its length and a narrow one at twice meet there, and neither is ever laid further from its own shape
SLIM = 8        # PICK: the slimmest strip is an eighth of the square: half of it is the free half of a turn of about four degrees, under which the fill is a few px of a window
SS = 4          # the mask's edge is measured on SS x SS points a px (a covered share, no hard stair)


def smooth(f):
    """A slope with no corner at its ends (3f^2 - 2f^3): a slope and its mirrored self still add up to one."""
    return f * f * (3.0 - 2.0 * f)


def cover(shape, inside):
    """The share of each px that `inside(x, y)` holds, on SS x SS points a px."""
    h, w = shape
    acc = np.zeros((h, w), dtype=np.float64)
    for j in range(SS):
        for i in range(SS):
            x = np.arange(w, dtype=np.float64)[None, :] + (i + 0.5) / SS
            y = np.arange(h, dtype=np.float64)[:, None] + (j + 0.5) / SS
            acc += inside(x, y) + np.zeros((h, w))
    return acc / (SS * SS)


def save(name, px):
    px = px.copy()
    px[px[:, :, 3] == 0] = 0
    path = os.path.join(HERE, 'pieces', name + '.png')
    Image.fromarray(px, 'RGBA').save(path)
    a = px[:, :, 3]
    rows = np.nonzero(a.max(axis=1) > 0)[0]
    cols = np.nonzero(a.max(axis=0) > 0)[0]
    return {'file': f'pieces/{name}.png', 'size': [int(px.shape[1]), int(px.shape[0])],
            'paintedColumns': [int(cols.min()), int(cols.max()) + 1], 'paintedRows': [int(rows.min()), int(rows.max()) + 1],
            'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest()}


def main():
    index = json.load(open(os.path.join(HERE, 'pieces', 'index.json')))
    src = os.path.join(HERE, 'pieces', 'trail.png')
    px = np.array(Image.open(src).convert('RGBA'))
    h, w = px.shape[:2]
    if [w, h] != index['frame']:
        raise SystemExit('pieces/trail.png is not the frame of pieces/index.json')
    seam = h // 2
    top, bottom = index['paintedRows']
    if w % END_SHARE:
        raise SystemExit('the picture is not a whole number of end lengths long')
    end = w // END_SHARE
    alpha = px[:, :, 3].astype(np.float64)

    # the round fall toward the right end: 1 before the end third, a half cosine down to 0 on a half ellipse
    v = np.arange(h, dtype=np.float64)[:, None] + 0.5 - seam
    high = np.where(v < 0, seam - top, bottom - seam).astype(np.float64)
    reach = end * np.sqrt(np.clip(1.0 - (v / high) ** 2, 0.0, 1.0))            # px of fall on this row
    s = np.arange(w, dtype=np.float64)[None, :] + 0.5 - (w - end)                # px into the end third
    share = np.where(reach > 0, np.clip(s / np.maximum(reach, 1e-9), 0.0, 1.0), (s > 0).astype(np.float64))
    fall_a = 0.5 + 0.5 * np.cos(share * np.pi)
    fall_a = np.where(s <= 0, 1.0, fall_a)
    fall_b = fall_a[:, ::-1]

    said = {'from': 'pieces/trail.png', 'fromSha256': hashlib.sha256(open(src, 'rb').read()).hexdigest(), 'frame': [w, h], 'seamRow': seam,
            'endShare': END_SHARE, 'endPx': end, 'fanDeg': FAN_DEG, 'pieces': {}}

    # THE BOX. The packer trims every frame to the box of its own paint and scales it from that box's corner
    # (pipeline/art/pack.mjs, buildPart): a soft end or a mend trimmed to another box than the trail's would be
    # scaled on another grid and lie a part of a px off the picture it mends. So each of the five keeps ONE px
    # on each side of the trail's own box (the px of that side with the most paint) at one or two 255ths where
    # its share would leave it less: their boxes are the trail's, and the packer's frames lie px on px. The
    # five stay whole numbers that add up: soft + mend = trail, and soft-ab + both mends = trail.
    a8 = px[:, :, 3].astype(np.int32)
    rows_p = np.nonzero(a8.max(axis=1) > 0)[0]
    cols_p = np.nonzero(a8.max(axis=0) > 0)[0]
    box = [int(cols_p.min()), int(rows_p.min()), int(cols_p.max()) + 1, int(rows_p.max()) + 1]
    keeps = []
    for y, x in ((box[1], None), (box[3] - 1, None), (None, box[0]), (None, box[2] - 1)):
        if x is None:
            x = int(a8[y].argmax())
        else:
            y = int(a8[:, x].argmax())
        if a8[y, x] < 3:
            raise SystemExit(f'the px ({x}, {y}) on the side of the trail\'s box holds under three 255ths: no px there can be kept in every piece')
        if [x, y] not in keeps:
            keeps.append([x, y])

    A = np.floor(alpha * fall_a + 0.5).astype(np.int32)
    B = np.floor(alpha * fall_b + 0.5).astype(np.int32)
    if not np.array_equal(np.floor(alpha * fall_a * fall_b + 0.5).astype(np.int32), A + B - a8):
        raise SystemExit('the two falls share a px: soft-ab is not soft-a and soft-b less the trail')
    kept = []
    for x, y in keeps:
        t = int(a8[y, x])
        a, b = max(1, min(int(A[y, x]), t - 1)), max(1, min(int(B[y, x]), t - 1))
        if a + b < t + 1:
            if a <= b:
                a = t + 1 - b
            else:
                b = t + 1 - a
        kept.append({'px': [x, y], 'trail': t, 'softA': [int(A[y, x]), a], 'softB': [int(B[y, x]), b]})
        A[y, x], B[y, x] = a, b
    AB = A + B - a8

    def with_alpha(al):
        out = px.copy()
        out[:, :, 3] = al.astype(np.uint8)
        return out

    soft_a, soft_b, soft_ab = with_alpha(A), with_alpha(B), with_alpha(AB)
    mend_a, mend_b = with_alpha(a8 - A), with_alpha(a8 - B)
    for name, piece in (('soft-a', soft_a), ('soft-b', soft_b), ('soft-ab', soft_ab), ('mend-a', mend_a), ('mend-b', mend_b)):
        said['pieces'][name] = save(name, piece)
        got = said['pieces'][name]
        if got['paintedColumns'] != [box[0], box[2]] or got['paintedRows'] != [box[1], box[3]]:
            raise SystemExit(f'{name}: its box is not the trail\'s')
    # THE PACKER'S SHARPENING. Here soft + mend = trail on every px, and soft-ab + both mends = trail. The packer
    # scales with a filter that sharpens and clamps (pipeline/art/lib/image.mjs, resize), so on the pack's px two
    # pieces can add up to more than the trail's frame where the trail is full, and a mended end would be drawn
    # above what a whole stamp is. over_on_the_pack.mjs reads the packer's own frames; the mend is lowered at the
    # px of this picture under each px of the pack that is over, by half of what it is over a round, until none is.
    def back(name):
        return np.array(Image.open(os.path.join(HERE, 'pieces', name + '.png')).convert('RGBA'))[:, :, 3].astype(np.int32)
    if not (np.array_equal(back('soft-a') + back('mend-a'), a8) and np.array_equal(back('soft-b') + back('mend-b'), a8) and np.array_equal(back('soft-ab') + back('mend-a') + back('mend-b'), a8)):
        raise SystemExit('before the packer is asked, soft and mend are not the trail px for px')
    root = os.path.dirname(os.path.dirname(HERE))
    MA, MB = a8 - A, a8 - B
    floor_of = np.zeros_like(a8)
    for x, y in keeps:
        floor_of[y, x] = 1
    rounds = 0
    while True:
        got = subprocess.run(['node', os.path.join('assets-src', 'fx-trail', 'over_on_the_pack.mjs')], cwd=root, capture_output=True, text=True)
        if got.returncode:
            raise SystemExit('over_on_the_pack.mjs: ' + got.stderr.strip())
        read = json.loads(got.stdout)
        # a 255th over is the rounding of two frames, each to its nearest whole number: it is left (and said)
        most_over = max([by for key in ('a', 'b', 'ab') for _, _, by in read['over'][key]] or [0])
        over = {key: [o for o in read['over'][key] if o[2] > 1] for key in ('a', 'b', 'ab')}
        if not (over['a'] or over['b'] or over['ab']):
            break
        rounds += 1
        if rounds > 80:
            raise SystemExit('the mend is still over the trail on the pack after 80 rounds')
        kx, ky = (box[2] - box[0]) / read['pack'][0], (box[3] - box[1]) / read['pack'][1]
        for key in ('a', 'b', 'ab'):
            for X, Y, by in over[key]:
                x0, x1 = box[0] + int(math.floor(X * kx)), box[0] + int(math.ceil((X + 1) * kx))
                y0, y1 = box[1] + int(math.floor(Y * ky)), box[1] + int(math.ceil((Y + 1) * ky))
                for m in ((MA,) if key == 'a' else (MB,) if key == 'b' else (MA, MB)):
                    m[y0:y1, x0:x1] = np.maximum(floor_of[y0:y1, x0:x1], m[y0:y1, x0:x1] - max(1, by // 2))
        said['pieces']['mend-a'] = save('mend-a', with_alpha(MA))
        said['pieces']['mend-b'] = save('mend-b', with_alpha(MB))
    for name in ('mend-a', 'mend-b'):
        got = said['pieces'][name]
        if got['paintedColumns'] != [box[0], box[2]] or got['paintedRows'] != [box[1], box[3]]:
            raise SystemExit(f'{name}: its box is not the trail\'s')
    # MEASURED on the files as written: a soft end and its mend are no more than the whole picture on any px, and the whole picture but where the mend was lowered
    la, lb = a8 - back('soft-a') - back('mend-a'), a8 - back('soft-b') - back('mend-b')
    if la.min() < 0 or lb.min() < 0 or (a8 - back('soft-ab') - back('mend-a') - back('mend-b')).min() < 0:
        raise SystemExit('soft and mend are more than the trail on a px')
    said['softAndMendAreNoMoreThanTheTrail'] = True
    said['mendLowered'] = {'rounds': rounds,
                           'mend-a': {'px': int((la > 0).sum()), 'most': int(la.max()), 'share': round(float(la.sum() / max(1, (a8 - back('soft-a')).sum())), 4)},
                           'mend-b': {'px': int((lb > 0).sum()), 'most': int(lb.max()), 'share': round(float(lb.sum() / max(1, (a8 - back('soft-b')).sum())), 4)}}
    said['overOnThePack255ths'] = most_over
    said['box'] = box
    said['keptForTheBox'] = kept
    # MEASURED: how much of the picture's paint a soft end keeps (the sum of alpha, of the whole picture's)
    said['softKeeps'] = {k: round(float(p[:, :, 3].sum() / px[:, :, 3].sum()), 4) for k, p in (('soft-a', soft_a), ('soft-b', soft_b), ('soft-ab', soft_ab))}

    # the halves: a square of the picture's middle over the seam (a) and under it (b)
    for name, r0, r1 in (('a', top, seam), ('b', seam, bottom)):
        side = r1 - r0
        c0 = (w - side) // 2
        sq = px[r0:r1, c0:c0 + side].copy()
        said['pieces'][f'side-{name}'] = {**save(f'side-{name}', sq), 'columnsOfTrail': [c0, c0 + side], 'rowsOfTrail': [r0, r1], 'anchor': [0, side if name == 'a' else 0]}
        # the right triangle: its point on the seam at the left end, its right angle on the seam at the right end.
        # Its two short sides are the frame's own edges; its long side lies on the end line of another stamp,
        # which is a frame's edge too and hard. So the long side is no cut: the alpha rises from nothing, TRI_ZERO
        # px inside the line, to the whole over TRI_RAMP px more. A slope, not a step: the packer's filter sharpens
        # a step into ripples that reach over the line, and a slope it leaves a slope; nothing is drawn twice there.
        tri = sq.copy()
        r2 = math.sqrt(2.0)
        inside = (lambda x, y: (x + y - side) / r2) if name == 'a' else (lambda x, y: (x - y) / r2)
        keep = cover(tri.shape[:2], lambda x, y: smooth(np.clip((inside(x, y) - TRI_ZERO) / TRI_RAMP, 0.0, 1.0)))
        tri[:, :, 3] = np.floor(np.minimum(tri[:, :, 3], TOP) * keep + 0.5).astype(np.uint8)
        said['pieces'][f'tri-{name}'] = {**save(f'tri-{name}', tri), 'columnsOfTrail': [c0, c0 + side], 'rowsOfTrail': [r0, r1], 'anchor': [0, side if name == 'a' else 0]}
        # the wedge: a right triangle FAN_DEG wide, its point on the seam at the frame's left end, its one side the
        # frame's left edge (hard, as a stamp's end line is), its other side slanted. Laid in pairs, each second one
        # mirrored, slant on slant and edge on edge, they fill the outer wedge of a turn: an edge meets an edge or a
        # stamp's end; a slant meets its mirrored self, and across it the alpha falls from the whole to nothing over
        # FAN_FADE px to either side of the line, so that the two slopes of a pair add up to the whole on every
        # place of it. Toward the point the slope is narrower, so that it ends before the pair's other edge does,
        # and where the wedge is thinner than what the packer's scaling spreads (FAN_TIP px) it is not drawn: a
        # wedge's point is left bare rather than spread over the stamps beside it.
        t = math.tan(math.radians(FAN_DEG))
        fw = math.ceil(side * t + FAN_FADE)
        f0 = (w - fw) // 2
        fan = px[r0:r1, f0:f0 + fw].copy()

        def slope(x, r, t=t, tip=FAN_TIP, fade=FAN_FADE):
            room = r * t - tip                          # px between the slant and the pair's other edge, less what the scaling spreads
            half = np.clip(room, 0.0, fade)
            fall = smooth(np.clip(0.5 + (r * t - x) / (2 * np.maximum(half, 1e-9)), 0.0, 1.0))
            return np.clip(room / tip, 0.0, 1.0) * fall
        keep = cover(fan.shape[:2], (lambda x, y: slope(x, side - y)) if name == 'a' else (lambda x, y: slope(x, y)))
        fan[:, :, 3] = np.floor(np.minimum(fan[:, :, 3], TOP) * keep + 0.5).astype(np.uint8)
        said['pieces'][f'fan-{name}'] = {**save(f'fan-{name}', fan), 'columnsOfTrail': [f0, f0 + fw], 'rowsOfTrail': [r0, r1], 'anchor': [0, side if name == 'a' else 0], 'high': side}
        # THE FOURTH CUT: the narrow fellows of the three, crops of the same square's middle, nothing scaled
        place = {'rowsOfTrail': [r0, r1], 'anchor': [0, side if name == 'a' else 0]}
        for label, by in (('thin', THIN), ('slim', SLIM)):
            sw = math.ceil(side / by)
            n0 = c0 + (side - sw) // 2
            got = save(f'side-{name}-{label}', px[r0:r1, n0:n0 + sw].copy())
            if got['paintedColumns'] != [0, sw]:
                raise SystemExit(f'side-{name}-{label}: a column of the strip holds no paint, and the packer would trim the length the painter reads')
            said['pieces'][f'side-{name}-{label}'] = {**got, 'columnsOfTrail': [n0, n0 + sw], **place}
        sw = math.ceil(side / THIN)
        n0 = c0 + (side - sw) // 2
        thin = px[r0:r1, n0:n0 + sw].copy()
        # its long side runs from the point (the strip's left end, on the seam) to the strip's far corner: px inside that line
        far = math.hypot(side, sw)
        inside = (lambda x, y: (side * x + sw * y - sw * side) / far) if name == 'a' else (lambda x, y: (side * x - sw * y) / far)
        # the narrow triangle keeps the triangle's own TRI_ZERO and TRI_RAMP. TRIED (Dec 10, 2026) and left: beginning 1 px
        # inside the line it is drawn over the cap (MEASURED by the test: 1.0347 of it); beginning 1.5 px inside it holds
        # by 8 parts in 100,000 of the cap on a scan of 92 rides of shallow turns, which is no margin to build on
        keep = cover(thin.shape[:2], lambda x, y: smooth(np.clip((inside(x, y) - TRI_ZERO) / TRI_RAMP, 0.0, 1.0)))
        tri = thin.copy()
        tri[:, :, 3] = np.floor(np.minimum(tri[:, :, 3], TOP) * keep + 0.5).astype(np.uint8)
        said['pieces'][f'tri-{name}-thin'] = {**save(f'tri-{name}-thin', tri), 'columnsOfTrail': [n0, n0 + sw], **place}
        # the narrow wedge keeps the wedge's own FAN_TIP and FAN_FADE. TRIED (Dec 10, 2026) and left: a tip of 1 or 1.5 px
        # fills more of its point, and round a shallow joint the turn is then drawn over the ground's cap (MEASURED on the
        # pack's own px by tests/world/effects/trail-ends.test.ts, the rides of shallow turns: 1.0097 of the cap at 1.5 px)
        tt = t / THIN
        fw = math.ceil(side * tt + FAN_FADE)
        f0 = (w - fw) // 2
        fan = px[r0:r1, f0:f0 + fw].copy()
        keep = cover(fan.shape[:2], (lambda x, y: slope(x, side - y, tt)) if name == 'a' else (lambda x, y: slope(x, y, tt)))
        fan[:, :, 3] = np.floor(np.minimum(fan[:, :, 3], TOP) * keep + 0.5).astype(np.uint8)
        said['pieces'][f'fan-{name}-thin'] = {**save(f'fan-{name}-thin', fan), 'columnsOfTrail': [f0, f0 + fw], **place, 'high': side}
    said['thinBy'], said['slimBy'] = THIN, SLIM
    said['triZeroPx'], said['triRampPx'], said['fanFadePx'], said['fanTipPx'], said['topOfATurnsPiece'] = TRI_ZERO, TRI_RAMP, FAN_FADE, FAN_TIP, TOP

    with open(os.path.join(HERE, 'pieces', 'ends.json'), 'w') as f:
        json.dump(said, f, indent=2)
        f.write('\n')
    for k, p in said['pieces'].items():
        print(k, p['size'], 'painted columns', p['paintedColumns'], 'rows', p['paintedRows'])
    print('soft keeps', said['softKeeps'])


if __name__ == '__main__':
    main()
