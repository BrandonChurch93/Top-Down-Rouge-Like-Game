#!/usr/bin/env python3
"""THE FROST CUT: a rank of the Destrier's frost (MU6) as ONE small frame a horse key, laid by the painter over
the horse and its edge (src/world/rider/index.ts). Called by assets-src/rider/build-rig.py; never run alone.

The lead's ruling of Dec 4, 2026, 1:01 PM MT: `Q1 take 2, yes. Q2 one edge round horse and frost, yes: the rig's
white rim is never broken by a layer. Q3 yes: MU6-1's size stays ... nothing enlarged`; the icicles off by the
script's mask; `the frost's middle at the nostril's place on every key; one rim`.

What a frame holds: the picture T = (the horse key with the frost over it) under the ONE edge of their union
(build-rig.py, `edge_of`, the same call as the horse's own), less what the painter has already laid there (the
key under its own edge, B). Where T and B are the same pixel the frame is empty; elsewhere it holds the paint
that, laid over B, gives T. So the horse's keys and edges stand untouched and a rank costs ten small frames.
Its `flash-` frame holds the union's white shape less the horse's own, so that the hit's white shape and the
hurt's outline are of the horse WITH its frost and no place is whitened twice.

Places: the eye and the nostril of a key are MEASURED on the key (the middle of the dark paint near a seed told
by eye, frost-marks.json `cut.seeds`); the take's frost alone is turned and scaled so that the line from eye to
nostril of the take's head lies on the key's, its hole on the key's nostril.
"""
import math, os
import numpy as np
from PIL import Image
from scipy import ndimage


def dark_middle(arr, near, reach, below):
    """The middle of the largest dark blot of opaque paint within `reach` px of `near`."""
    lum = arr[..., :3].astype(float).mean(-1)
    y, x = np.ogrid[:arr.shape[0], :arr.shape[1]]
    m = (lum < below) & (arr[..., 3] > 200) & ((x - near[0]) ** 2 + (y - near[1]) ** 2 <= reach ** 2)
    lab, n = ndimage.label(m)
    if not n:
        raise SystemExit('NOT PROVEN: no dark paint near %s' % (near,))
    cy, cx = ndimage.center_of_mass(m, lab, int(np.argmax(ndimage.sum(m, lab, range(1, n + 1)))) + 1)
    return float(cx), float(cy)


def open_middle(alpha):
    """The middle of the largest place that is open inside solid paint (the frost's hole), or None."""
    solid = alpha > 128
    inner = ndimage.binary_fill_holes(solid) & ~solid
    lab, n = ndimage.label(inner)
    if not n:
        return None
    i = int(np.argmax(ndimage.sum(inner, lab, range(1, n + 1)))) + 1
    cy, cx = ndimage.center_of_mass(inner, lab, i)
    return float(cx), float(cy), int((lab == i).sum())


def take_piece(here, marks, tname):
    """The frost alone of a take (its right part), the icicles off by the mask, with its hole and the take's own eye-to-nostril line."""
    t = marks['takes'][tname]
    ta = np.array(Image.open(os.path.join(here, t['file'])).convert('RGBA'))
    right = ta[:, t['pieceFromX']:]
    ys, xs = np.nonzero(right[..., 3] > 128)   # the tool leaves specks of alpha on the empty ground: not the frost
    x0, y0, x1, y1 = t['pieceFromX'] + int(xs.min()), int(ys.min()), t['pieceFromX'] + int(xs.max()) + 1, int(ys.max()) + 1
    pa = ta[y0:y1, x0:x1].copy()
    if 'chinMask' in t:
        cm = t['chinMask']
        body = pa[..., 3] > 128
        yy, xx = np.ogrid[-cm['openPx']:cm['openPx'] + 1, -cm['openPx']:cm['openPx'] + 1]
        kept = ndimage.binary_opening(body, structure=xx ** 2 + yy ** 2 <= cm['openPx'] ** 2)
        rows = np.arange(pa.shape[0])[:, None] >= cm['belowY']
        off = (pa[..., 3] > 0) & ~ndimage.binary_dilation(kept, iterations=2) & rows
        lab, n = ndimage.label(off)
        low = body.nonzero()[0].max()
        hang = np.zeros_like(off)
        for i in range(1, n + 1):
            one = lab == i
            if one.nonzero()[0].max() >= cm['belowY'] + (low - cm['belowY']) * 0.35 and one.sum() >= 150:
                hang |= one
        rim_zone = body & ~ndimage.binary_erosion(body, iterations=cm['rimPx'])
        rim_rgb = np.median(pa[rim_zone][:, :3], axis=0)
        pa[hang] = 0
        pa[(pa[..., 3] > 128) & ndimage.binary_dilation(hang, iterations=cm['rimPx']), :3] = rim_rgb
        if not hang.any():
            raise SystemExit(f'NOT PROVEN: the mask takes nothing off {tname}')
    hole = open_middle(pa[..., 3])
    if hole is None or hole[2] < 200:
        raise SystemExit(f'NOT PROVEN: the frost alone of {tname} has no open hole')
    left = dark_middle(ta[:, :t['pieceFromX']], t['holeNear'], marks['holeReachPx'], marks['holeDarkBelow'])
    vec = (left[0] - t['eye'][0], left[1] - t['eye'][1])
    return dict(im=pa, hole=hole[:2], len=math.hypot(*vec), ang=math.atan2(vec[1], vec[0]), box=[x0, y0, x1, y1])


def over(top, under):
    """Straight-alpha float pictures (0..1), `top` over `under`."""
    ta, ua = top[..., 3:4], under[..., 3:4]
    a = ta + ua * (1 - ta)
    rgb = (top[..., :3] * ta + under[..., :3] * ua * (1 - ta)) / np.maximum(a, 1e-9)
    return np.concatenate([rgb * (a > 0), a], -1)


def as8(f):
    out = np.round(np.clip(f, 0, 1) * 255).astype(np.uint8)
    out[out[..., 3] == 0] = 0
    return out


def cut_rank(here, marks, rank, horses, edge_of, px_per_l):
    """
    `horses`: {key: (the key's picture, its edge as saved, its anchor, the `hide` of its edge or None)}.
    Returns ({key: (frame, flash, anchor)}, the measures of each key, the frost's box on its take).
    """
    c = marks['cut']
    T = take_piece(here, marks, c['ranks'][str(rank)]['take'])
    pad = c['padPx']
    frames, measures = {}, {}
    src = Image.fromarray(T['im'], 'RGBA').convert('RGBa')   # premultiplied: no dark fringe when it is made small
    for key, (him, hedge, anchor, hide) in horses.items():
        seed = c['seeds'][key]
        eye = dark_middle(him, seed['eye'], c['keyReachPx'], c['keyDarkBelow'])
        nostril = dark_middle(him, seed['nostril'], c['keyReachPx'], c['keyDarkBelow'])
        v = (nostril[0] - eye[0], nostril[1] - eye[1])
        scale = math.hypot(*v) / T['len']                     # key px a take px
        rot = math.atan2(v[1], v[0]) - T['ang']
        w, h = max(1, round(T['im'].shape[1] * scale)), max(1, round(T['im'].shape[0] * scale))
        small = src.resize((w, h), Image.LANCZOS)
        H, W = him.shape[0] + 2 * pad, him.shape[1] + 2 * pad
        # PIL maps the middle of an output pixel to a place of the input: (u, v) = turn back((X, Y) - nostril) + hole
        nx, ny = nostril[0] + pad + 0.5, nostril[1] + pad + 0.5
        hx, hy = (T['hole'][0] + 0.5) * w / T['im'].shape[1], (T['hole'][1] + 0.5) * h / T['im'].shape[0]
        cs, sn = math.cos(rot), math.sin(rot)
        frost = small.transform((W, H), Image.AFFINE, (cs, sn, hx - (nx * cs + ny * sn), -sn, cs, hy - (-nx * sn + ny * cs)), resample=Image.BICUBIC)
        frost = np.array(frost.convert('RGBA')).astype(float) / 255
        P = ((pad, pad), (pad, pad), (0, 0))
        horse = np.pad(him, P).astype(float) / 255
        base = over(np.pad(hedge, P).astype(float) / 255, horse)                                # what the painter has laid
        union = as8(over(frost, horse))
        want = over(edge_of(union, px_per_l, None if hide is None else np.pad(hide, pad)).astype(float) / 255, union.astype(float) / 255)
        # A frame laid over the key can add paint and take none away. Where the union's edge is thinner than the
        # horse's own (a narrow gap between two spikes of the frost, which `edge_of` leaves open by the plan's
        # line 214, lies in the horse's own dark edge), the horse's edge stays: counted, `horsesEdgeKept`
        kept = want[..., 3] < base[..., 3] - c['seamLevels'] / 255
        want = np.where(kept[..., None], base, want)
        # the paint that, laid over `base`, gives `want`: in premultiplied terms F + B (1 - Fa) = T
        Ba, Ta = base[..., 3], want[..., 3]
        Bp, Tp = base[..., :3] * Ba[..., None], want[..., :3] * Ta[..., None]
        differs = (np.abs(Tp - Bp).max(-1) > 0.5 / 255) | (np.abs(Ta - Ba) > 0.5 / 255)
        # two answers a pixel, the best between them kept: the alpha held true and the colour as near as it goes; or the colour
        # held true (no channel above its alpha, none below nothing) and the alpha as near as it goes
        with np.errstate(divide='ignore', invalid='ignore'):
            true_alpha = np.where(Ba < 1, (Ta - Ba) / (1 - Ba), 0)
            true_colour = np.maximum(true_alpha, np.where(Bp < 1, (Tp - Bp) / (1 - Bp), 0).max(-1))
            true_colour = np.maximum(true_colour, np.where(Bp > 0, 1 - Tp / Bp, 0).max(-1))

        def answer(a):
            a = np.clip(np.nan_to_num(a), 0, 1) * differs
            f = np.clip(Tp - Bp * (1 - a[..., None]), 0, a[..., None])
            miss = np.maximum(np.abs(f + Bp * (1 - a[..., None]) - Tp).max(-1), np.abs(a + Ba * (1 - a) - Ta))
            return a, f, miss

        fa, fp, miss = answer(true_alpha)
        lo, hi = np.minimum(true_alpha, true_colour), np.maximum(true_alpha, true_colour)
        for share in np.linspace(0, 1, c['answers'])[1:]:   # and between the two, where a soft pixel of both edges can hold neither
            fa2, fp2, m2 = answer(lo + (hi - lo) * share)
            fa, fp, miss = np.where(m2 < miss, fa2, fa), np.where((m2 < miss)[..., None], fp2, fp), np.minimum(m2, miss)
        F = as8(np.concatenate([fp / np.maximum(fa[..., None], 1e-9), fa[..., None]], -1))
        # the union's white shape less the horse's own
        Ha, Ua = horse[..., 3], union[..., 3].astype(float) / 255
        fl = np.zeros_like(F)
        fl[..., :3] = 255
        fl[..., 3] = np.round(np.clip(np.where(Ha < 1, (Ua - Ha) / np.maximum(1 - Ha, 1e-9), 0), 0, 1) * 255)
        fl[fl[..., 3] == 0] = 0
        ys, xs = np.nonzero((F[..., 3] > 0) | (fl[..., 3] > 0))
        if not len(ys):
            raise SystemExit(f'NOT PROVEN: the frost of rank {rank} changes nothing on {key}')
        y0, y1, x0, x1 = ys.min() - 2, ys.max() + 3, xs.min() - 2, xs.max() + 3
        if y0 < 0 or x0 < 0 or y1 > H or x1 > W:
            raise SystemExit(f'the frost of {key} touches its canvas: the pad is too small')
        Fc, flc = F[y0:y1, x0:x1], fl[y0:y1, x0:x1]
        # ---- measured on the cut frame itself, as the painter lays it (8 bit, over the key and its edge)
        got = over(Fc.astype(float) / 255, base[y0:y1, x0:x1])
        ga, wa = got[..., 3], want[y0:y1, x0:x1, 3]
        err = np.maximum(np.abs(got[..., :3] * ga[..., None] - Tp[y0:y1, x0:x1]).max(-1), np.abs(ga - wa)) * 255
        outside = np.ones((H, W), bool)
        outside[y0:y1, x0:x1] = False
        # outside the frame the painter lays the key and its edge alone: by how many of 255 that misses the wanted
        # picture (the union's edge shifts by a level or two some pixels off the frost, where the edge's soft change
        # along a fine tip reaches; a frame holds no pixel it cannot change)
        miss_all = np.maximum(np.abs(Bp - Tp).max(-1), np.abs(Ba - Ta)) * 255   # as `err` within the frame
        fa8 = Fc[..., 3]
        frost_only = frost[y0:y1, x0:x1, 3] > 0.5
        hole = open_middle(fa8)
        if hole is None:
            raise SystemExit(f'NOT PROVEN: the frost frame of {key} has no open hole')
        hole_key = (hole[0] + x0 - pad, hole[1] + y0 - pad)
        fys, fxs = np.nonzero(frost_only)
        measures[key] = dict(
            eye=[round(eye[0], 2), round(eye[1], 2)], nostril=[round(nostril[0], 2), round(nostril[1], 2)],
            hole=[round(hole_key[0], 2), round(hole_key[1], 2)], holePx=hole[2],
            holeFromNostrilPx=round(math.hypot(hole_key[0] - nostril[0], hole_key[1] - nostril[1]), 3),
            takePxAKeyPx=round(1 / scale, 4), turnDeg=round(math.degrees(rot), 2),
            frostBoxKeyPx=[int(fxs.min() + x0 - pad), int(fys.min() + y0 - pad), int(fxs.max() + 1 + x0 - pad), int(fys.max() + 1 + y0 - pad)],
            frame=[int(x1 - x0), int(y1 - y0)], framePixels=int((fa8 > 0).sum()),
            changedOutsideTheFrame=int(((miss_all > c['seamLevels']) & outside).sum()),
            outsideWorstLevels=round(float(np.where(outside, miss_all, 0).max()), 2),
            horsesEdgeKept=int(kept.sum()),
            seamPixels=int((err > c['seamLevels']).sum()), seamWorstLevels=round(float(err.max()), 2),
        )
        frames[key] = (Fc, flc, [round(anchor[0] + pad - float(x0), 2), round(anchor[1] + pad - float(y0), 2)])
    return frames, measures, T['box']
