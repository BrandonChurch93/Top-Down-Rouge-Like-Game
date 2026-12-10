"""
THE CUT OF HOLY STAGE 3 (game-plan/GAME-PLAN-systems.md l.334): THREE PICTURES LAID BY THE RIG, called by
assets-src/rider/build-rig.py. The lead, Dec 7, 2026, 6:44 AM MT: `QUESTION 1: YES, ONE PICTURE of the raised near
wing, as your third cell: the spread piece alone at the raised size, no shade on it, turned by the rig about the
same root, never drawn larger than the pack holds it, with its white shape ... QUESTION 2: YES, cell 7 whole: at
the halt the ring over the lance, the far wing darker AND further back, eight broad rays as tall as they came ...
No taller than cell 7, and no ray drawn over his helm or over the steel of the lance ... THE TURN BETWEEN THE GAITS
by the rig: YES as the strip shows it`; 6:01 AM MT: `the far wing and the rayed ring one picture each with its
white shape (your pick YES); the rear turned as the halt (your pick YES)`.

NO NEW PICK IS TYPED HERE. The cut reads the picks the two rounds of the look were ruled on, by their names:
holy-three-marks.json (the near wing's share and its turn a gait; the far wing's way and state),
holy-three-rig-marks.json (`pick`: the halt's cell the lead ruled, its far wing, its ring and the ring's place),
wing-cut-marks.json (the take, the root, the gaits, `farLook.ways`), wing-marks.json (the takes, the plain ring's
width) and wing-edge-marks.json (the far wing's tone, the ring's place a gait).

THE THREE PICTURES, each at the part's own pixels a L, each a WHOLE KEY (its white shape is its own alpha, made at
the draw by the sink: the lead's ruling of Dec 4, 2026, 11:03 PM MT; no `flash-` frame of it is written):
  raised-wing   the spread piece of the near wing's take at the raised share, its dark line and its own form on
                it, no shade of the horse in it; its anchor is the wing's root
  far-wing      the far wing's piece, mirrored, in the far tone made a tone darker; its anchor is its root
  rayed-ring    the ring of the picked rays; its anchor is the middle of the ring's hole
WHERE THE RIG LAYS THEM (`game`, into src/world/rider/rig.json `wing.raised`): `at`, a key of the horse: each
picture's place in L from his place on the ground and its turn in radians, clockwise; `stop`: what is added to a
key of the gallop by the share the wings are raised (the look's strip: the wing rises as the cape falls; whole,
it is the place and turn of the halt's keys); `swingS`: how long the three take from laid to raised and back (the
marks' `swing`, the lead's order of Dec 9, 2026, 4:26 PM MT: the painter lets them follow his speed no faster). The rearing keys are laid as the halt (ruled), their places and the two wings' turns turned with the body.
THE SWEEP'S BEAT (the lead, Dec 7, 2026, 7:25 AM MT: `the ONE picture turned further by the rig through the beat, no
new picture`; 8:50 AM MT on the film: `THE OFFER GOES INTO THE RIG AT BOTH GAITS AS MARKED`): `sweep`, a key of the
horse: what is added to each picture's place and turn where the wing is whole in its beat; `sweepStop`: what the
speed lost adds to that on a key of the gallop. Its picks are holy-three-rig-marks.json `sweep`, `beat` (a wing and
a gait: how far it is moved and turned about its root); the ring is not moved. THE FAR WING is moved by no beat, at
the gallop as the offer had it and at the halt by the lead's ruling of Dec 7, 2026, 9:58 AM MT (`the far wing is not
moved by the beat at the halt, as at the gallop, tone as built`): on the standing keys and on the rearing keys alike.
THE NEAR WING AT THE GALLOP has the arc shorter, by the lead's ruling of Dec 7, 2026, 10:43 AM MT (`YOUR PICK (2) YES,
the arc shorter, as the working trade`): turned half as far as the offer turned it, on every key of the gallop.
"""
import json, math, os

import numpy as np
from PIL import Image
from scipy import ndimage

import wingcut

NEAR, FAR, RING = 'raised-wing', 'far-wing', 'rayed-ring'


def sized(piece, anchor, own, px):
    """A piece of a take (floats, straight alpha) at `px` pixels a L: made smaller premultiplied (Lanczos), so that
    no colour of an empty pixel runs into its edge; the anchor with it."""
    k = px / own
    if k > 1:
        raise SystemExit('NOT PROVEN: a piece of the take would be drawn larger than the take holds it')
    im = Image.fromarray(wingcut.as8(piece), 'RGBA').convert('RGBa')
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    out = np.array(im.resize((w, h), Image.LANCZOS).convert('RGBA'))
    return out, [round(anchor[0] * w / im.width, 2), round(anchor[1] * h / im.height, 2)]


def cut(here, line, px, rig):
    """`line`: the dark line's colour, its width and its share inside the contour, in L; `px`: the part's pixels a
    L; `rig`: the rig's joins (`states`, `halt`, `rear`). Returns ({name: (picture, anchor, take)}, game, measures)."""
    read = lambda name: json.load(open(os.path.join(here, name)))
    M, M1, cutmarks, first, second = (read(n) for n in ('holy-three-rig-marks.json', 'holy-three-marks.json', 'wing-cut-marks.json', 'wing-marks.json', 'wing-edge-marks.json'))
    _caption, far_way, ring_name, ring_place = M['halt'][M['pick']]
    if far_way != 'darkerBack' or ring_place != 'lift':
        raise SystemExit('NOT PROVEN: the picked cell of the halt is not the ruled one (the far wing darker and further back, the ring over the lance)')
    spread = cutmarks['game']['beat'][1][0]
    pictures, measures = {}, {}

    def measure(name, im, anchor, take, own):
        solid = im[..., 3] > 127
        ys, xs = np.nonzero(solid)
        measures[name] = dict(take=take, takePxPerL=round(own, 2), px=[int(im.shape[1]), int(im.shape[0])], anchor=anchor,
                              paintL=[round((xs.max() + 1 - xs.min()) / px, 3), round((ys.max() + 1 - ys.min()) / px, 3)], paintPx=int(solid.sum()))

    # THE NEAR WING RAISED: the spread piece alone at the raised share
    marks1 = json.loads(json.dumps(cutmarks))
    marks1['share'][spread] = M1['near']['share']
    p1 = wingcut.pieces_of(here, marks1, line)[spread]
    im, anchor = sized(p1['wing'], p1['root'], p1['own'], px)
    pictures[NEAR] = (im, anchor, cutmarks['take'])
    measure(NEAR, im, anchor, cutmarks['take'], p1['own'])

    # THE FAR WING: mirrored, in the far tone, a tone darker
    way = cutmarks['farLook']['ways'][M1['far']['way']]
    take = first['takes']['far']
    P = wingcut.pieces_of(here, dict(take=take['file'], pieces=take['pieces'], piecePadPx=cutmarks['piecePadPx'], takePxPerL=first['takes']['near']['pxPerL'] / take['shareOfNear'],
                                     share={n: 1 for n in take['pieces']}, glowCutPx=cutmarks['glowCutPx'], form=cutmarks['form'], cast=cutmarks['cast'],
                                     root={n: take['root'].get(n, [0, 0]) for n in take['pieces']}, mirror=bool(way.get('mirror'))), line)
    p = P[M1['far']['state']]
    pic = p['wing'].copy()
    pic[..., :3] *= np.array(second['shade']['farRgb']) * M['far']['darker']
    im, anchor = sized(pic, p['root'], p['own'], px)
    pictures[FAR] = (im, anchor, take['file'])
    measure(FAR, im, anchor, take['file'], p['own'])

    # THE RAYED RING: the picked piece of its take, the glow outside its paint cut away
    file, index, band, wider = M['rings'][ring_name]
    ta = np.array(Image.open(os.path.join(here, file)).convert('RGBA'))
    lab, _n = ndimage.label(ndimage.binary_dilation(ta[..., 3] > 128, iterations=4))
    boxes = sorted(((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for sl in ndimage.find_objects(lab) if (sl[1].stop - sl[1].start) * (sl[0].stop - sl[0].start) > 4000), key=lambda b: b[0])
    if len(boxes) != 2:
        raise SystemExit(f'NOT PROVEN: {file} holds {len(boxes)} pieces, not two')
    b = boxes[index]
    pad = M['ringPadPx']
    box = (max(0, b[0] - pad), max(0, b[1] - pad), min(ta.shape[1], b[2] + pad), min(ta.shape[0], b[3] + pad))
    piece = ta[box[1]:box[3], box[0]:box[2]].astype(np.float64) / 255
    solid = piece[..., 3] > wingcut.SOLID
    piece[..., 3] = np.where(solid, piece[..., 3], piece[..., 3] * np.clip(cutmarks['glowCutPx'] - ndimage.distance_transform_edt(~solid), 0, 1))
    holes, _n = ndimage.label(~solid)
    inner = [sl for i, sl in enumerate(ndimage.find_objects(holes)) if sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < solid.shape[0] and sl[1].stop < solid.shape[1] and (holes[sl] == i + 1).sum() > 4000]
    if len(inner) != 1:
        raise SystemExit(f'NOT PROVEN: the ring {ring_name} has {len(inner)} middles')
    mid = [(inner[0][1].start + inner[0][1].stop) / 2, (inner[0][0].start + inner[0][0].stop) / 2]
    own = band / (first['ringWideL'] * wider)
    im, anchor = sized(piece, mid, own, px)
    pictures[RING] = (im, anchor, file)
    measure(RING, im, anchor, file, own)
    measures[RING].update(rays=ring_name, bandWideL=round(first['ringWideL'] * wider, 3), wideWithRaysL=round((b[2] - b[0]) / own, 3), highWithRaysL=round((b[3] - b[1]) / own, 3))

    # WHERE THE RIG LAYS THEM, a key of the horse
    ring_from = second['ring']['fromWithersL']
    back, lift = M['far']['backL'], M['ringLiftL']
    far_from = {g: [way['fromWithersL'][g][0] + back, way['fromWithersL'][g][1]] for g in ('halt', 'gallop')}
    ring_at = dict(halt=[ring_from['halt'][0], ring_from['halt'][1] - lift], gallop=list(ring_from['gallop']))
    at = {}
    for key, st in rig['states'].items():
        gait = wingcut.gait_of(key, rig)
        g = 'gallop' if gait == 'gallop' else 'halt'           # the rearing keys as the halt (ruled)
        cg = cutmarks['gait'][gait]
        cg = cutmarks['gait'][cg['as']] if 'as' in cg else cg
        body = wingcut.body_turn(key, rig)
        cb, sb = math.cos(body), math.sin(body)
        turned = lambda v: (v[0] * cb - v[1] * sb, v[0] * sb + v[1] * cb)
        root = turned(cg['fromWithersL'])
        nudge = cutmarks['nudgeL'].get(key, [0, 0])
        wx, wy = st['withers']
        # the far wing and the ring stand from the withers as the look laid them; on a rearing key they go round with the body
        own_turn = body if gait == 'rear' else 0.0
        f = turned(far_from[g]) if gait == 'rear' else far_from[g]
        r = turned(ring_at[g]) if gait == 'rear' else ring_at[g]
        at[key] = {
            NEAR: [round(wx + root[0] + nudge[0], 4), round(wy + root[1] + nudge[1], 4), round(math.radians(cg['turnDeg'] + M1['near']['turnDeg'][g]) + body, 4)],
            FAR: [round(wx + f[0], 4), round(wy + f[1], 4), round(math.radians(way['turnDeg'][g]) + own_turn, 4)],
            RING: [round(wx + r[0], 4), round(wy + r[1], 4), 0],
        }
    # THE NEAR WING'S STOP IS THE WAY BETWEEN ITS TWO GAITS AS THE RIG LAYS THEM: the look's turn of the gait AND the
    # cut's own turn of that gait (`at` above adds both), so that a whole stop on a key of the gallop is the wing's
    # turn on the keys of the halt and the swing between them joins where the key changes (the lead's order of Dec 9,
    # 2026, 4:26 PM MT on the snap; before, the look's turns alone: 4 degrees past the halt's at the whole stop,
    # which no draw reached while the wing followed his speed alone).
    gait_turn = lambda g: (cutmarks['gait'][cutmarks['gait'][g]['as']] if 'as' in cutmarks['gait'][g] else cutmarks['gait'][g])['turnDeg'] + M1['near']['turnDeg'][g]
    stop = {
        NEAR: [0, 0, round(math.radians(gait_turn('halt') - gait_turn('gallop')), 4)],
        FAR: [round(far_from['halt'][0] - far_from['gallop'][0], 4), round(far_from['halt'][1] - far_from['gallop'][1], 4), round(math.radians(way['turnDeg']['halt'] - way['turnDeg']['gallop']), 4)],
        RING: [round(ring_at['halt'][0] - ring_at['gallop'][0], 4), round(ring_at['halt'][1] - ring_at['gallop'][1], 4), 0],
    }
    # THE SWEEP'S BEAT: each wing moved and turned about its root where the beat is whole, a key by its gait (the
    # rearing keys as the halt), the ring not at all; and what the speed lost adds to a key of the gallop
    told = M['sweep']['beat']
    laid = lambda b: [b[0], b[1], round(math.radians(b[2]), 4)]
    beat = {g: {NEAR: laid(told['near'][g]), FAR: laid(told['far'][g]), RING: [0, 0, 0]} for g in ('halt', 'gallop')}
    sweep = {key: beat['gallop' if wingcut.gait_of(key, rig) == 'gallop' else 'halt'] for key in rig['states']}
    sweep_stop = {n: [round(beat['halt'][n][i] - beat['gallop'][n][i], 4) for i in range(3)] for n in (NEAR, FAR, RING)}
    # THE SWING BETWEEN THE GAITS: how long the three take from raised to laid and back, the marks' pick (`swing`)
    game = dict(fromStage=cutmarks['game']['fromStage'] + 1, near=NEAR, far=FAR, ring=RING, swingS=M['swing']['seconds'], at=at, stop=stop, sweep=sweep, sweepStop=sweep_stop)
    return pictures, game, measures
