#!/usr/bin/env python3
"""THE WING CUT: the near wing of the Holy line's stage 2 (Wings of Light, MU6-5) as ONE frame a state of the wing
(folded, opening, spread) and a key of the horse, laid by the painter over the horse and its mane and under the
cape and the knight (src/world/rider/index.ts). Called by assets-src/rider/build-rig.py.

The lead's rulings: Dec 6, 2026, 11:45 PM MT, on the first look (`two keys a wing, the spread smaller at stage 2
than at stage 3 ... the rigs dark edge on the wings at the cut`), and Dec 7, 2026, 12:28 AM MT, on the second
(`(1) YES, the dark line and the shade are cut into the wings keys; (2) YES, at the gallop the wing lies down the
forearm, one mark from the withers; (3) YES, DROP the far wing at stage 2 and keep it for stage 3; (4) YES, the
beat a quarter, a half, a quarter`); the order of 12:53 AM MT: `the near wing alone at stage 2 ... its dark line
and its shade cut into its pictures; at the gallop it lies along the foreleg`.
CHANGED by his ruling of Dec 7, 2026, 3:18 AM MT on the look of the forelegs (foreleg-look.py, a6aaa26d): `RULED:
BACK, gallop and halt alike ... THIS CHANGES MY RULING at the gallop down the forearm. The covered star of the
saddle cloth is accepted as the price. THE CUT ...: folded, opening and spread, gallop and halt, facing both ways,
the rear and the fall under BACK`. So the take's wing is MIRRORED about its root (`mirror` of the marks) and lies
back along the flank from one mark a gait; the forelegs stay free (measured against the elbow lines marked on the
six keys of the gallop, `forelegs` of the marks).

What a frame holds, in the horse key's own pixels: the take's wing with its soft glow cut away at its paint, a
shade of its own form (darker toward its lower feathers), the rig's dark line round it (`edge_dark_rgb`,
`edge_dark_L` wide, `edge_dark_inside_L` of it inside the contour), and under it a soft shade of its shape ON THE
HORSE'S OWN PAINT ALONE (none on the floor). Its `flash-` frame holds the wing's white shape (its paint, without
the dark line outside it) where the horse's own white shape is not whole, so that the hit's white and the hurt's
outline are of the horse WITH its wing and no place is whitened twice.

Where it lies: the wing's root rides the key's withers (the rig's own join) by one mark a gait
(wing-cut-marks.json, `gait`); a key of the rear carries the halt's mark turned with the horse's body (the turn of
the line from dock to withers against the first standing key's, as src/world/rider/index.ts `bodyTurn`).

  python3 assets-src/mount-destrier/wingcut.py grid <out.png>   scratch for the painter's eye: the frames as they
                                                               stand in wing/ over their keys, the head's paint
                                                               under the wing marked
"""
import json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

SOLID = 0.5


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


def gait_of(key, rig):
    return 'halt' if key in rig['halt'] else 'rear' if key in rig['rear'] else 'gallop'


def body_turn(key, rig):
    """How far a key of the rear stands turned from the first standing key (index.ts, `bodyTurn`); 0 elsewhere."""
    if key not in rig['rear']:
        return 0.0
    def line(j):
        return math.atan2(j['withers'][1] - j['dock'][1], j['withers'][0] - j['dock'][0])
    return line(rig['states'][key]) - line(rig['states'][rig['halt'][0]])


def pieces_of(here, marks, line):
    """The three wings of the take at the take's own pixels: each with its paint (glow cut, form shade) under the
    rig's dark line, its white shape, the shade it casts, its root and its px a L."""
    dark, edge_l, edge_in_l = line
    take = Image.open(os.path.join(here, marks['take'])).convert('RGBA')
    ta = np.array(take)
    lab, n = ndimage.label(ndimage.binary_dilation(ta[..., 3] > 128, iterations=4))
    boxes = sorted(((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for sl in ndimage.find_objects(lab)
                    if (sl[1].stop - sl[1].start) * (sl[0].stop - sl[0].start) > 4000), key=lambda b: b[0])
    if len(boxes) != len(marks['pieces']):
        raise SystemExit(f"NOT PROVEN: {marks['take']} holds {len(boxes)} pieces, the marks name {len(marks['pieces'])}")
    out = {}
    pad = marks['piecePadPx']
    for name, b in zip(marks['pieces'], boxes):
        box = (max(0, b[0] - pad), max(0, b[1] - pad), min(take.width, b[2] + pad), min(take.height, b[3] + pad))
        piece = np.array(take.crop(box)).astype(np.float64) / 255
        solid = piece[..., 3] > SOLID
        ys, xs = np.nonzero(solid)
        own = marks['takePxPerL'] / marks['share'][name]      # take px a L: the spread of stage 2 is drawn smaller
        out_px, in_px = (edge_l - edge_in_l) * own, edge_in_l * own
        if out_px + 2 > pad:
            raise SystemExit('NOT PROVEN: the piece is cut with less room than its dark edge is wide')
        d_out, d_in = ndimage.distance_transform_edt(~solid), ndimage.distance_transform_edt(solid)
        # the take's soft glow is cut away at its paint: a dark line with a glow outside it is two edges
        piece[..., 3] = np.where(solid, piece[..., 3], piece[..., 3] * np.clip(marks['glowCutPx'] - d_out, 0, 1))
        # the wing's own form: darker toward its lower feathers (down its own box), toward `form.rgb`
        f = marks['form']
        ramp = np.clip((np.arange(piece.shape[0]) - ys.min()) / max(1, ys.max() - ys.min()), 0, 1) ** f['curve']
        piece[..., :3] *= 1 - (1 - np.array(f['rgb'])) * (ramp[:, None, None] * f['share'])
        # the rig's dark line: `edge_dark_L` wide, `edge_dark_inside_L` of it inside the contour
        edge = np.zeros_like(piece)
        edge[..., :3] = np.array(dark) / 255
        edge[..., 3] = np.where(solid, np.clip(in_px - d_in + 0.5, 0, 1), np.clip(out_px - d_out + 0.5, 0, 1))
        c = marks['cast']
        out[name] = dict(
            wing=over(edge, piece), shape=piece[..., 3].copy(),
            cast=ndimage.gaussian_filter(solid.astype(np.float64), c['softL'] * own) * c['share'],
            root=(marks['root'][name][0] - box[0], marks['root'][name][1] - box[1]), own=own,
            box=[int(v) for v in box], paintBox=[int(xs.min() + box[0]), int(ys.min() + box[1]), int(xs.max() + 1 + box[0]), int(ys.max() + 1 + box[1])])
    if marks.get('mirror'):
        # BACK: each piece mirrored left to right, its root with it (the take's boxes are told of the take as it is)
        for p in out.values():
            wide = p['wing'].shape[1]
            p['wing'], p['shape'], p['cast'] = p['wing'][:, ::-1].copy(), p['shape'][:, ::-1].copy(), p['cast'][:, ::-1].copy()
            p['root'] = (wide - p['root'][0], p['root'][1])
    return out


def laid(src, mode, size, k, root, at, rot):
    """A picture of the take made `k` times as large (Lanczos, premultiplied where it has colour) and set with its
    root on `at` of a canvas of `size`, turned `rot` clockwise about the root (bicubic)."""
    h, w = src.shape[:2]
    sw, sh = max(1, round(w * k)), max(1, round(h * k))
    if mode == 'RGBA':
        im = Image.fromarray(as8(src), 'RGBA').convert('RGBa')
    else:
        im = Image.fromarray(src.astype(np.float32), 'F')
    small = im.resize((sw, sh), Image.LANCZOS)
    hx, hy = root[0] * sw / w, root[1] * sh / h
    cs, sn = math.cos(rot), math.sin(rot)
    got = small.transform(size, Image.AFFINE, (cs, sn, hx - (at[0] * cs + at[1] * sn), -sn, cs, hy - (-at[0] * sn + at[1] * cs)), resample=Image.BICUBIC)
    if mode == 'RGBA':
        return np.array(got.convert('RGBA')).astype(np.float64) / 255
    return np.clip(np.array(got).astype(np.float64), 0, 1)


def head_of(shape, anchor, px, st, horse, half):
    """The horse's head on a key: its own paint within `half` L of the line from its poll to its muzzle."""
    (x1, y1), (x2, y2) = st['poll'], st['muzzle']
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]]
    lx, ly = (xx + 0.5 - anchor[0]) / px, (yy + 0.5 - anchor[1]) / px
    t = np.clip(((lx - x1) * (x2 - x1) + (ly - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2), 0, 1)
    return horse & (np.hypot(lx - (x1 + t * (x2 - x1)), ly - (y1 + t * (y2 - y1))) <= half)


def below_elbow(shape, polygon):
    """The inside of a closed line marked on a key (its own pixels), as a mask."""
    from PIL import ImageDraw
    mask = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(mask).polygon([tuple(v) for v in polygon], fill=255)
    return np.array(mask) > 0


def cut(here, marks, horses, px, rig, line):
    """
    `horses`: {key: (the key's picture, its anchor)}; `rig`: the rig's joins (`states`, `halt`, `rear`) in L from
    his place; `line`: the dark line's colour, its width and its share inside the contour, in L.
    Returns ({state: {key: (frame, flash, anchor)}}, the measures of each state and key, what was taken of the take).
    """
    P = pieces_of(here, marks, line)
    pad = marks['canvasPadPx']
    frames, measures = {}, {}
    for state, p in P.items():
        frames[state], measures[state] = {}, {}
        k = px / p['own']
        for key, (him, anchor) in horses.items():
            st = rig['states'][key]
            gait = gait_of(key, rig)
            g = marks['gait'][gait]
            g = marks['gait'][g['as']] if 'as' in g else g
            body = body_turn(key, rig)
            cb, sb = math.cos(body), math.sin(body)
            turned = lambda v: (v[0] * cb - v[1] * sb, v[0] * sb + v[1] * cb)   # with the horse's body, clockwise
            off, nudge = turned(g['fromWithersL']), marks['nudgeL'].get(key, [0, 0])
            root_l = (st['withers'][0] + off[0] + nudge[0], st['withers'][1] + off[1] + nudge[1])
            rot = math.radians(marks['turnDeg'][state] + g['turnDeg']) + body
            H, W = him.shape[0] + 2 * pad, him.shape[1] + 2 * pad
            origin = (anchor[0] + pad, anchor[1] + pad)
            at = (origin[0] + root_l[0] * px, origin[1] + root_l[1] * px)
            wing = laid(p['wing'], 'RGBA', (W, H), k, p['root'], at, rot)
            shape = laid(p['shape'], 'F', (W, H), k, p['root'], at, rot)
            under = turned(marks['cast']['underL'])
            cast = laid(p['cast'], 'F', (W, H), k, p['root'], (at[0] + under[0] * px, at[1] + under[1] * px), rot)
            horse = np.pad(him, ((pad, pad), (pad, pad), (0, 0))).astype(np.float64) / 255
            # the shade lies on the horse's own paint alone
            shade = np.zeros((H, W, 4))
            shade[..., :3] = np.array(line[0]) / 255
            shade[..., 3] = cast * horse[..., 3]
            F = as8(over(wing, shade))
            # the wing's white shape where the horse's own is not whole
            fl = np.zeros_like(F)
            fl[..., :3] = 255
            fl[..., 3] = np.round(np.where(horse[..., 3] < 1, shape, 0) * 255)
            fl[fl[..., 3] == 0] = 0
            ys, xs = np.nonzero((F[..., 3] > 0) | (fl[..., 3] > 0))
            room = marks['frameRoomPx']
            y0, y1, x0, x1 = ys.min() - room, ys.max() + 1 + room, xs.min() - room, xs.max() + 1 + room
            if y0 < 0 or x0 < 0 or y1 > H or x1 > W:
                raise SystemExit(f'NOT PROVEN: the wing {state} of {key} touches its canvas: the pad is too small')
            solid = shape > SOLID
            painted = wing[..., 3] > SOLID
            head = head_of((H, W), origin, px, st, horse[..., 3] > SOLID, marks['head']['halfWideL'])
            on_head = int((head & painted).sum())
            gap = float(ndimage.distance_transform_edt(~head)[painted].min()) / px if painted.any() and head.any() else None
            wy, wx = np.nonzero(painted)
            # BACK: how far the middle of its paint stands from its root toward the dock, along the horse's own back
            back = (st['dock'][0] - st['withers'][0], st['dock'][1] - st['withers'][1])
            back_of_root = ((wx.mean() + 0.5 - at[0]) * back[0] + (wy.mean() + 0.5 - at[1]) * back[1]) / math.hypot(*back) / px
            # the forelegs' paint below the elbow line marked on the key (the keys of the gallop alone are marked)
            poly = marks.get('forelegs', {}).get('below', {}).get(key)
            on_legs = None if poly is None else int((painted & np.pad(below_elbow(him.shape[:2], poly) & (him[..., 3] > 255 * SOLID), ((pad, pad), (pad, pad)))).sum())
            measures[state][key] = dict(
                gait=gait, rootL=[round(root_l[0], 4), round(root_l[1], 4)], rootKeyPx=[round(at[0] - pad, 2), round(at[1] - pad, 2)],
                turnDeg=round(math.degrees(rot), 2), bodyTurnDeg=round(math.degrees(body), 2), takePxAKeyPx=round(1 / k, 4),
                frame=[int(x1 - x0), int(y1 - y0)], wingPaintPx=int(solid.sum()), wingWithItsLinePx=int(painted.sum()),
                wingBoxL=[round((wx.min() - origin[0]) / px, 3), round((wy.min() - origin[1]) / px, 3), round((wx.max() + 1 - origin[0]) / px, 3), round((wy.max() + 1 - origin[1]) / px, 3)],
                onTheHorsePx=int((painted & (horse[..., 3] > SOLID)).sum()), offTheHorsePx=int((painted & ~(horse[..., 3] > SOLID)).sum()),
                shadePx=int(((shade[..., 3] > 0.02) & ~painted).sum()), shadeOffTheHorsePx=int(((F[..., 3] > 0) & ~(wing[..., 3] > 0) & ~(horse[..., 3] > 0)).sum()),
                onTheHeadPx=on_head, headGapL=None if gap is None else round(gap, 3),
                backOfRootL=round(float(back_of_root), 3), onTheForelegsPx=on_legs,
                whiteShapePx=int((fl[..., 3] > 127).sum()),
            )
            frames[state][key] = (F[y0:y1, x0:x1], fl[y0:y1, x0:x1], [round(anchor[0] + pad - float(x0), 2), round(anchor[1] + pad - float(y0), 2)])
    taken = {name: dict(box=p['box'], paintBox=p['paintBox'], takePxPerL=round(p['own'], 2), shareOfTheTake=marks['share'][name]) for name, p in P.items()}
    return frames, measures, taken


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] != 'grid':
        sys.exit(__doc__)
    from PIL import ImageDraw, ImageFont
    HERE = os.path.dirname(os.path.abspath(__file__))
    ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
    marks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
    rig = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
    by = {f['name']: f for f in part['frames']}
    px = part['size']['px']
    keys = rig['halt'] + rig['gallop'] + rig['rear']
    horses = {k: (np.array(Image.open(os.path.join(HERE, by[f'horse-{k}']['file'])).convert('RGBA')), by[f'horse-{k}']['anchor']) for k in keys}
    dark = lines['edge_dark_rgb']['value']
    line = (tuple(int(dark[i:i + 2], 16) for i in (1, 3, 5)), lines['edge_dark_L']['value'], lines['edge_dark_inside_L']['value'])
    frames, measures, _ = cut(HERE, marks, horses, px, rig, line)
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    room = 110
    cw = max(h[0].shape[1] for h in horses.values()) + 2 * room + 60
    ch = max(h[0].shape[0] for h in horses.values()) + 2 * room
    out = Image.new('RGB', (cw * len(marks['pieces']), ch * len(keys)), (110, 120, 96))
    for j, key in enumerate(keys):
        hk = by[f'horse-{key}']
        him = Image.fromarray(horses[key][0], 'RGBA')
        for i, state in enumerate(marks['pieces']):
            cell = Image.new('RGBA', (cw, ch), (110, 120, 96, 255))
            o = (room + 60, room)
            cell.alpha_composite(him, o)
            cell.alpha_composite(Image.open(os.path.join(HERE, by[f'edge-horse-{key}']['file'])).convert('RGBA'), o)
            F, fl, anchor = frames[state][key]
            cell.alpha_composite(Image.fromarray(F, 'RGBA'), (round(o[0] + hk['anchor'][0] - anchor[0]), round(o[1] + hk['anchor'][1] - anchor[1])))
            d = ImageDraw.Draw(cell)
            st, m = rig['states'][key], measures[state][key]
            for nm, colour in (('withers', (0, 255, 255)), ('poll', (255, 255, 0)), ('muzzle', (255, 128, 0)), ('dock', (255, 0, 255))):
                x, y = o[0] + hk['anchor'][0] + st[nm][0] * px, o[1] + hk['anchor'][1] + st[nm][1] * px
                d.ellipse((x - 4, y - 4, x + 4, y + 4), outline=colour, width=2)
            d.text((8, 6), f"{key} {state}: on the head {m['onTheHeadPx']} px, gap {m['headGapL']} L, frame {m['frame'][0]} by {m['frame'][1]}", font=font, fill=(255, 255, 255))
            out.paste(cell.convert('RGB'), (i * cw, j * ch))
    out.save(sys.argv[2])
