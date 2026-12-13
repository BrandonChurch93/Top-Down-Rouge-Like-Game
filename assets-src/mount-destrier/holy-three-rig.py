#!/usr/bin/env python3
"""
HOLY STAGE 3, THE SECOND ROUND OF THE LOOK: THE RAISED WING BY THE RIG. A SCRIPT'S PICTURE, NOT THE GAME'S; NOTHING
IS CUT AND NOTHING IS WIRED. The lead, Dec 7, 2026, 6:01 AM MT: `RULED: WAY RIG. No new picture of the near wing
... WHAT I NEED TO SEE before any wiring: the raised wing by the rig at TRUE SIZE beside column 3 of the look, at
the halt and at the gallop, the computer and the upright phone; say plainly where the turned and enlarged picture
goes soft or its dark edge breaks ... Then (b) and (c) as ruled at 5:54 AM`; 5:54 AM MT: `(b) THE TURN BETWEEN THE
GAITS by the rig, no picture between ... the wings turn eased over the steps of the stop and of the start; a strip
step by step, laid by the script ... (c) TWO MORE CELLS at the halt beside column 3: the ring over the horses ears
with the lance drawn over it ... and the far wing a tone darker or a few pixels further back ... THE RAYS: short,
but they must be told as rays at true size on the upright phone`.

  python3 assets-src/mount-destrier/holy-three-rig.py                 two sheets a window under proof/, proof/holy-three-rig.json
  python3 assets-src/mount-destrier/holy-three-rig.py grid <out.png>  the first window's cells alone, for the eye

BY THE RIG: the frame `wing-spread-horse-<key>` of this part, FIRST MADE AS SMALL AS THE PACK HOLDS IT (the pixels a
L of the mount's frames in the pack, read from proof/holy-three-memory.json), then drawn larger by the first
round's share over the cut's own and turned about the wing's root (where the cut set it: wing-cut-marks.json
`gait`, `nudgeL`) by the first round's turn less the cut's own. The frame holds the wing, its dark line and the
shade it casts on the horse; all three turn and grow together, which is what the rig can do.
THE TURN BETWEEN THE GAITS: on a key of the gallop the turn runs from the gallop's to the halt's by the SLACK, the
share of his riding speed he has lost, as the cape and the tail fall in the game (src/world/rider/index.ts,
`poseAt`: `slack`); the far wing's place and turn and the ring's place run by the same share. The start is the
same strip read from right to left.
The rig is laid by assets-src/rider/rigdraw.py, the floors by assets-src/rider/contrast-pass.py, each window at the
size of assets-src/rider/proof/closer-built.json. rigdraw samples a turned picture bicubic; the game samples its
sheet linear: how soft the game draws the enlarged wing is STATED from this look, not measured in the game.
"""
import copy, importlib.util, json, math, os, shutil, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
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
RIDER = os.path.join(ROOT, 'assets-src', 'rider')
sys.path.insert(0, RIDER)
sys.path.insert(0, HERE)
import rigdraw   # noqa: E402
import wingcut   # noqa: E402
spec = importlib.util.spec_from_file_location('contrast_pass', os.path.join(RIDER, 'contrast-pass.py'))
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

M = json.load(open(os.path.join(HERE, 'holy-three-rig-marks.json')))
M1 = json.load(open(os.path.join(HERE, 'holy-three-marks.json')))
cutmarks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
first = json.load(open(os.path.join(HERE, 'wing-marks.json')))
second = json.load(open(os.path.join(HERE, 'wing-edge-marks.json')))
closer = json.load(open(os.path.join(RIDER, 'proof', 'closer-built.json')))
memory = json.load(open(os.path.join(HERE, M['packPxPerLFrom'])))
part = json.load(open(os.path.join(HERE, 'part.json')))
rig = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))
lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
BY = {f['name']: f for f in part['frames']}
RIG = rigdraw.RIG
dark = lines['edge_dark_rgb']['value']
LINE = (tuple(int(dark[i:i + 2], 16) for i in (1, 3, 5)), lines['edge_dark_L']['value'], lines['edge_dark_inside_L']['value'])
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
HEAD = 'Dusk Knight - Holy stage 3, the raised wing BY THE RIG, a LOOK laid by a script, '
FLOORS = ('the palest floor', 'the darkest floor')
PX = part['size']['px'] / part['size']['L']
tmp = tempfile.mkdtemp(prefix='holy-three-rig-')
GRID = len(sys.argv) > 2 and sys.argv[1] == 'grid'

spread = cutmarks['game']['beat'][1][0]
ENLARGE = M1['near']['share'] / cutmarks['share'][spread]
EXTRA = {g: M1['near']['turnDeg'][g] - cutmarks['turnDeg'][spread] for g in ('halt', 'gallop')}
# a frame's pixels over its width in L, of every frame the measure added; whole pixels, so the figures differ by a rounding
packed = [v['w'] / v['wL'] for v in memory['ways']['cut']['packed'].values()]
PACK = sum(packed) / len(packed)
if max(packed) - min(packed) > 0.02 * PACK:
    sys.exit('NOT PROVEN: the pack holds the mount\'s frames at more than one size')
if PACK > PX:
    sys.exit('NOT PROVEN: the pack holds more pixels a L than the part')


def gait_of(key):
    return 'halt' if key in RIG['halt'] else 'gallop'


def root_of(key):
    """Where the cut set the wing's root on this key, in L from his place (wingcut.cut)."""
    st = rig['states'][key]
    g = cutmarks['gait'][wingcut.gait_of(key, rig)]
    g = cutmarks['gait'][g['as']] if 'as' in g else g
    body = wingcut.body_turn(key, rig)
    cb, sb = math.cos(body), math.sin(body)
    off = (g['fromWithersL'][0] * cb - g['fromWithersL'][1] * sb, g['fromWithersL'][0] * sb + g['fromWithersL'][1] * cb)
    nudge = cutmarks['nudgeL'].get(key, [0, 0])
    return (st['withers'][0] + off[0] + nudge[0], st['withers'][1] + off[1] + nudge[1])


# ---------------------------------------------------------------- the pieces
_made = {}


def by_rig(key):
    """The cut's spread frame of the key as the pack holds it, its anchor moved to the wing's root, drawn ENLARGE larger."""
    name = f'look/rig-{key}'
    if name not in _made:
        f = BY[f'wing-{spread}-horse-{key}']
        im = Image.open(os.path.join(HERE, f['file'])).convert('RGBA')
        k = PACK / PX
        a = np.array(im).astype(np.float32)
        a[..., :3] *= a[..., 3:4] / 255
        small = Image.fromarray(np.uint8(np.round(a)), 'RGBA').resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        s = np.array(small).astype(np.float32)
        s[..., :3] = np.where(s[..., 3:4] > 0, s[..., :3] / np.maximum(s[..., 3:4], 1e-6) * 255, 0)
        path = os.path.join(tmp, f'rig-{key}.png')
        Image.fromarray(np.uint8(np.clip(np.round(s), 0, 255)), 'RGBA').save(path)
        r = root_of(key)
        kx, ky = small.width / im.width, small.height / im.height
        rigdraw._frames[name] = (path, [(f['anchor'][0] + r[0] * PX) * kx, (f['anchor'][1] + r[1] * PX) * ky], PACK / ENLARGE)
        _made[name] = True
    return name


def cut_anew(key):
    """The look's column 3: the spread piece cut anew by the cut's own steps at the first round's share and turn."""
    name = f'look/cut-{key}'
    if name not in _made:
        marks = copy.deepcopy(cutmarks)
        marks['share'][spread] = M1['near']['share']
        marks['canvasPadPx'] = M1['memory']['canvasPadPx']
        marks['turnDeg'][spread] = M1['near']['turnDeg'][gait_of(key)]
        horses = {key: (np.array(Image.open(os.path.join(HERE, BY[f'horse-{key}']['file'])).convert('RGBA')), BY[f'horse-{key}']['anchor'])}
        frames, _m, _ = wingcut.cut(HERE, marks, horses, part['size']['px'], rig, LINE)
        F, _, anchor = frames[spread][key]
        path = os.path.join(tmp, f'cut-{key}.png')
        Image.fromarray(F, 'RGBA').save(path)
        rigdraw._frames[name] = (path, [float(v) for v in anchor], PX)
        _made[name] = True
    return name


# ONE PICTURE BY THE RIG (my question to the lead, not ruled): the spread piece alone at the raised size, with its
# dark line and its own form, WITHOUT the shade it casts on the horse, made as small as the pack would hold it
marks1 = copy.deepcopy(cutmarks)
marks1['share'][spread] = M1['near']['share']
p1 = wingcut.pieces_of(HERE, marks1, LINE)[spread]
k1 = PACK / p1['own']
a1 = wingcut.as8(p1['wing']).astype(np.float32)
a1[..., :3] *= a1[..., 3:4] / 255
im1 = Image.fromarray(np.uint8(np.round(a1)), 'RGBA')
small1 = im1.resize((max(1, round(im1.width * k1)), max(1, round(im1.height * k1))), Image.LANCZOS)
s1 = np.array(small1).astype(np.float32)
s1[..., :3] = np.where(s1[..., 3:4] > 0, s1[..., :3] / np.maximum(s1[..., 3:4], 1e-6) * 255, 0)
Image.fromarray(np.uint8(np.clip(np.round(s1), 0, 255)), 'RGBA').save(os.path.join(tmp, 'one.png'))
rigdraw._frames['look/one'] = (os.path.join(tmp, 'one.png'), [p1['root'][0] * small1.width / im1.width, p1['root'][1] * small1.height / im1.height], PACK)
ONE_PX = [small1.width, small1.height]


def cut_turn(key):
    """The turn the cut gives the spread wing on this key, in degrees (wingcut.cut)."""
    g = cutmarks['gait'][wingcut.gait_of(key, rig)]
    g = cutmarks['gait'][g['as']] if 'as' in g else g
    return cutmarks['turnDeg'][spread] + g['turnDeg'] + math.degrees(wingcut.body_turn(key, rig))


# the far wing, as the first round lays it (mirrored, dimmed whole), and a tone darker
FARWAY = cutmarks['farLook']['ways'][M1['far']['way']]
take = first['takes']['far']
P = wingcut.pieces_of(HERE, dict(take=take['file'], pieces=take['pieces'], piecePadPx=cutmarks['piecePadPx'], takePxPerL=first['takes']['near']['pxPerL'] / take['shareOfNear'],
                                 share={n: 1 for n in take['pieces']}, glowCutPx=cutmarks['glowCutPx'], form=cutmarks['form'], cast=cutmarks['cast'],
                                 root={n: take['root'].get(n, [0, 0]) for n in take['pieces']}, mirror=bool(FARWAY.get('mirror'))), LINE)
p = P[M1['far']['state']]
for tone_name, tone in (('plain', 1.0), ('darker', M['far']['darker'])):
    pic = p['wing'].copy()
    pic[..., :3] *= np.array(second['shade']['farRgb']) * tone
    Image.fromarray(wingcut.as8(pic), 'RGBA').save(os.path.join(tmp, f'far-{tone_name}.png'))
    rigdraw._frames[f'look/far-{tone_name}'] = (os.path.join(tmp, f'far-{tone_name}.png'), list(p['root']), p['own'])
FAR = dict(asLaid=('plain', 0.0), darker=('darker', 0.0), back=('plain', M['far']['backL']), darkerBack=('darker', M['far']['backL']))

# the rings
RINGS = {}
_takes = {}
for name, (file, index, band, wider) in M['rings'].items():
    if file not in _takes:
        ta = np.array(Image.open(os.path.join(HERE, file)).convert('RGBA'))
        lab, _n = ndimage.label(ndimage.binary_dilation(ta[..., 3] > 128, iterations=4))
        boxes = sorted(((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for sl in ndimage.find_objects(lab) if (sl[1].stop - sl[1].start) * (sl[0].stop - sl[0].start) > 4000), key=lambda b: b[0])
        if len(boxes) != 2:
            sys.exit(f'NOT PROVEN: {file} holds {len(boxes)} pieces, not two')
        _takes[file] = (ta, boxes)
    ta, boxes = _takes[file]
    b = boxes[index]
    pad = M['ringPadPx']
    box = (max(0, b[0] - pad), max(0, b[1] - pad), min(ta.shape[1], b[2] + pad), min(ta.shape[0], b[3] + pad))
    piece = ta[box[1]:box[3], box[0]:box[2]].astype(np.float64) / 255
    solid = piece[..., 3] > wingcut.SOLID
    piece[..., 3] = np.where(solid, piece[..., 3], piece[..., 3] * np.clip(cutmarks['glowCutPx'] - ndimage.distance_transform_edt(~solid), 0, 1))
    holes, n = ndimage.label(~solid)
    inner = [sl for i, sl in enumerate(ndimage.find_objects(holes)) if sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < solid.shape[0] and sl[1].stop < solid.shape[1] and (holes[sl] == i + 1).sum() > 4000]
    if len(inner) != 1:
        sys.exit(f'NOT PROVEN: the ring {name} has {len(inner)} middles')
    mid = [(inner[0][1].start + inner[0][1].stop) / 2, (inner[0][0].start + inner[0][0].stop) / 2]
    own = band / (first['ringWideL'] * wider)
    Image.fromarray(wingcut.as8(piece), 'RGBA').save(os.path.join(tmp, f'ring-{name}.png'))
    rigdraw._frames[f'look/ring-{name}'] = (os.path.join(tmp, f'ring-{name}.png'), mid, own)
    RINGS[name] = dict(take=file, piece=index, bandWideL=round(first['ringWideL'] * wider, 3), wideWithRaysL=round((b[2] - b[0]) / own, 3), highWithRaysL=round((b[3] - b[1]) / own, 3))


def mix(a, b, s):
    return a + (b - a) * s


def lay(size, origin, px, key, near, far, ring, lift, slack=None):
    """The rig with a near wing (`cut`: the look's column 3; `rig`: by the rig; None), a far wing's way, a ring and
    its place (`lift`, `ears`); `slack` on a key of the gallop: the share of his speed lost."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer
    gait = gait_of(key)
    s = 0.0 if slack is None or gait == 'halt' else slack
    wx, wy = RIG['states'][key]['withers']
    way = FARWAY
    if far:
        tone, back = FAR[far]
        if gait == 'halt':
            fx, fy, ft = way['fromWithersL']['halt'][0], way['fromWithersL']['halt'][1], way['turnDeg']['halt']
        else:
            fx = mix(way['fromWithersL']['gallop'][0], way['fromWithersL']['halt'][0], s)
            fy = mix(way['fromWithersL']['gallop'][1], way['fromWithersL']['halt'][1], s)
            ft = mix(way['turnDeg']['gallop'], way['turnDeg']['halt'], s)
        plain(canvas, origin, px, f'look/far-{tone}', (wx + fx + back, wy + fy), math.radians(ft))

    def watched(cv, org, pp, n, a, r=0.0):
        plain(cv, org, pp, n, a, r)
        if n.startswith('mount-destrier/edge-mane'):
            if near == 'cut':
                plain(cv, org, pp, cut_anew(key), (0, 0), 0.0)
            elif near == 'rig':
                turn = EXTRA['halt'] if gait == 'halt' else mix(EXTRA['gallop'], EXTRA['halt'], s)
                plain(cv, org, pp, by_rig(key), root_of(key), math.radians(turn))
            elif near == 'one':
                turn = EXTRA['halt'] if gait == 'halt' else mix(EXTRA['gallop'], EXTRA['halt'], s)
                plain(cv, org, pp, 'look/one', root_of(key), math.radians(cut_turn(key) + turn))
            if ring:
                h, g = second['ring']['fromWithersL']['halt'], second['ring']['fromWithersL']['gallop']
                up = M['ringLiftL'] if lift == 'lift' else 0.0
                at = (h[0], h[1] - up) if gait == 'halt' else (mix(g[0], h[0], s), mix(g[1], h[1] - up, s))
                plain(cv, org, pp, f'look/ring-{ring}', (wx + at[0], wy + at[1]), 0.0)
    rigdraw.layer = watched
    try:
        rigdraw.rig(canvas, origin, px, key, mane=0, tail=0, cape=0, tail_rot=RIG['haltTurn']['tail'] * s if gait != 'halt' else 0.0,
                    cape_rot=RIG['haltTurn']['cape'] * s if gait != 'halt' else 0.0, edge=True, hang=key in RIG['halt'], cape_edge=not C.BARE)
    finally:
        rigdraw.layer = plain
    return np.array(canvas)


def lin(rgb):
    c = rgb.astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def apart(a, b):
    return int((np.abs(a.astype(int) - b.astype(int)).max(-1) > 0).sum())


PICK = M['halt'][M['pick']]
facts = dict(note='MADE BY assets-src/mount-destrier/holy-three-rig.py. A LOOK laid by a script, not the game: Holy stage 3, the raised wing by the rig. `changesPx`: how many pixels of the cell differ from the rig alone on the same floor; `apartPx`: how many pixels differ between the two cells named.',
             status=STATUS, rings=RINGS, byTheRig=dict(packPxPerL=round(PACK, 3), enlarged=round(ENLARGE, 4), turnedDeg=EXTRA), theOnePicture=dict(pixelsAsThePackWouldHoldIt=ONE_PX), windows={}, sheets=[])
CELLS, least = {}, None
for wkey in M['windows']:
    win = closer['windows'][wkey]
    px = win['drawnPxPerL']
    floors = C.build_floors(px)
    size, origin = (floors[0][1].shape[1], floors[0][1].shape[0]), floors[0][2]

    def window_of(b):
        w = (slice(int(round(origin[1] + b[1] * px)), int(round(origin[1] + b[3] * px))), slice(int(round(origin[0] + b[0] * px)), int(round(origin[0] + b[2] * px))))
        if w[0].start < 0 or w[1].start < 0 or w[0].stop > size[1] or w[1].stop > size[0]:
            sys.exit('NOT PROVEN: the cut leaves the patch')
        return w
    wide, tight = window_of(M['boxL']), window_of(M['haltBoxL'])
    by_light = sorted(floors, key=lambda f: float(lin(f[1][wide]).mean()))
    w = dict(name=win['name'], pxPerL=px, drawnOfThePack=round(px * ENLARGE / PACK, 3), floors=[by_light[-1][0], by_light[0][0]], side=[], strip=[], halt=[])
    for fi, fl in enumerate((by_light[-1], by_light[0])):
        ground = C.shadow(fl[1].astype(float), origin, px)

        def cell(box, key, *a, **k):
            return C.over(ground.astype(float), lay(size, origin, px, key, *a, **k))[box]
        # the look's column 3 beside the rig's, each key of the first round
        for key in M1['keys']:
            g = gait_of(key)
            lift = 'lift'
            bare = cell(wide, key, None, None, None, lift)
            pair = [cell(wide, key, n, 'asLaid', 'short', lift) for n in ('cut', 'rig', 'one')]
            for ci, c in enumerate(pair):
                CELLS[(wkey, fi, 'side', key, ci)] = c
            n = apart(pair[0], pair[1])
            w['side'].append(dict(floor=FLOORS[fi], key=key, changesPx=[apart(c, bare) for c in pair], apartPx=n, theOnePictureFromTheLookPx=apart(pair[0], pair[2])))
            if n < M['leastPx']:
                sys.exit(f'NOT PROVEN: {wkey}, {key}: the rig\'s wing is not told from the look\'s')
        # the halt's cells
        key = M['strip'][-1][0]
        bare = cell(tight, key, None, None, None, 'lift')
        row = []
        for ci, (word, far, ring, lift) in enumerate(M['halt']):
            c = cell(tight, key, 'rig', far, ring, lift)
            CELLS[(wkey, fi, 'halt', ci)] = c
            row.append(c)
            w['halt'].append(dict(floor=FLOORS[fi], cell=word, changesPx=apart(c, bare), apartFromTheFirstPx=apart(c, row[0])))
        for i in range(len(row)):
            for j in range(i + 1, len(row)):
                n = apart(row[i], row[j])
                if n < M['leastPx']:
                    sys.exit(f'NOT PROVEN: {wkey}, {FLOORS[fi]}: the halt\'s cell {i} is not told from the cell {j} ({n} px)')
                least = n if least is None else min(least, n)
        # the strip of the stop, by the rig, with my pick's far wing and ring
        if fi == 0:
            prev = None
            for si, (key, slack) in enumerate(M['strip']):
                c = cell(wide, key, 'rig', PICK[1], PICK[2], PICK[3], slack=slack)
                CELLS[(wkey, 0, 'strip', si)] = c
                g = gait_of(key)
                turn = EXTRA['halt'] if g == 'halt' else mix(EXTRA['gallop'], EXTRA['halt'], slack)
                w['strip'].append(dict(key=key, slack=slack, turnedDeg=round(turn, 2), apartFromTheStepBeforePx=None if prev is None else apart(c, prev)))
                if prev is not None and apart(c, prev) < M['leastPx']:
                    sys.exit(f'NOT PROVEN: {wkey}: the step {si} of the strip is not told from the step before')
                prev = c
    facts['windows'][wkey] = w
    if GRID:
        break
facts['leastPixelsApartOfTwoCellsOfTheHalt'] = least

if GRID:
    t, wkey = 2, M['windows'][0]
    def up(c):
        im = Image.fromarray(c, 'RGB')
        return np.array(im.resize((im.width * t, im.height * t), Image.NEAREST))
    rows = [np.concatenate([up(CELLS[(wkey, 0, 'side', key, ci)]) for key in M1['keys'] for ci in (0, 1, 2)], 1),
            np.concatenate([up(CELLS[(wkey, 0, 'strip', si)]) for si in range(len(M['strip']))], 1),
            np.concatenate([up(CELLS[(wkey, 0, 'halt', ci)]) for ci in range(len(M['halt']))], 1)]
    width = max(r.shape[1] for r in rows)
    rows = [np.pad(r, ((0, 0), (0, width - r.shape[1]), (0, 0))) for r in rows]
    Image.fromarray(np.concatenate(rows, 0), 'RGB').save(sys.argv[2])
    shutil.rmtree(tmp)
    sys.exit(0)


# ---------------------------------------------------------------- the sheets, two a window
def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FS, FB, FT = font(17), font(14), font(18, True), font(27, True)
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD, GAP = 22, 6
probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))


def wrap(text, f, width):
    out, line = [], ''
    for word in text.split(' '):
        tt = (line + ' ' + word).strip()
        if probe.textlength(tt, font=f) <= width:
            line = tt
        else:
            out.append(line); line = word
    return out + [line]


def sheet_of(rows, words, foot, name_of):
    """`rows`: a list of ('head', text) and ('cells', [pictures], times, [captions or None])."""
    width = PAD * 2
    for r in rows:
        if r[0] == 'cells':
            width = max(width, PAD * 2 + sum(c.shape[1] * r[2] for c in r[1]) + GAP * (len(r[1]) - 1))
    width = max(width, 1500)

    def words_at(draw, items, y):
        for kind, text in items:
            f = {'title': FT, 'head': FB, 'text': F, 'dim': FS}[kind]
            ink = {'title': GOLD, 'head': GOLD, 'text': INK, 'dim': DIM}[kind]
            if kind == 'head':
                y += 6
            for line in wrap(text, f, width - PAD * 2):
                if draw:
                    draw.text((PAD, y), line, font=f, fill=ink)
                y += f.size + 5
            y += 3
        return y

    def body(sheet, y):
        draw = ImageDraw.Draw(sheet) if sheet else None
        for r in rows:
            if r[0] == 'head':
                y = words_at(draw, [('head', r[1])], y)
                continue
            _, cells, t, caps = r
            x = PAD
            high = 0
            for i, c in enumerate(cells):
                cw, ch = c.shape[1] * t, c.shape[0] * t
                if sheet:
                    sheet.paste(Image.fromarray(c, 'RGB').resize((cw, ch), Image.NEAREST), (x, y))
                    if caps and caps[i]:
                        yy = y + ch + 3
                        for line in wrap(caps[i], FS, cw - 4):
                            draw.text((x + 2, yy), line, font=FS, fill=INK)
                            yy += FS.size + 3
                if caps and caps[i]:
                    high = max(high, len(wrap(caps[i], FS, cw - 4)) * (FS.size + 3) + 3)
                x += cw + GAP
            y += max(c.shape[0] for c in cells) * t + high + 10
        return y

    high = words_at(None, foot, body(None, words_at(None, words, PAD))) + PAD
    sheet = Image.new('RGB', (width, high), PAPER)
    words_at(ImageDraw.Draw(sheet), foot, body(sheet, words_at(ImageDraw.Draw(sheet), words, PAD)))
    name = name_of(width, high)
    path = os.path.join(HERE, 'proof', name)
    sheet.save(path, quality=QUALITY)
    if os.path.getsize(path) >= MOST:
        _removes_nothing(path)
        sys.exit(f'NOT PROVEN: the sheet {name} is {MOST} B or more')
    facts['sheets'].append(dict(file='proof/' + name, bytes=os.path.getsize(path), quality=QUALITY))
    print(name, os.path.getsize(path))


for old in os.listdir(os.path.join(HERE, 'proof')):
    if old.startswith(HEAD):
        _removes_nothing(os.path.join(HERE, 'proof', old))
t = M['times']
num = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
for wkey in M['windows']:
    w = facts['windows'][wkey]
    foot = [
        ('head', 'WHAT I SAY AFTER LOOKING (no picture is given a number)'),
        ('text', M['verdict']),
        ('head', 'THE RAYS, AS A FRESH EYE COUNTS THEM AT TRUE SIZE'),
        ('text', M['rays']),
        ('head', 'WHAT A FRESH EYE WOULD FAULT (my own list, by the kinds of kit/FAULTS.md)'),
    ] + [('text', f) for f in M['faults']] + [('dim', STATUS)]
    # the first sheet: beside the look, and the strip
    rows = []
    for key in M1['keys']:
        rows.append(('head', f"THE KEY {key}: TRUE SIZE, the left three on {FLOORS[0]}, the right three on {FLOORS[1]}; in each three: the look's column 3, BY THE RIG as ruled, ONE PICTURE by the rig"))
        rows.append(('cells', [CELLS[(wkey, fi, 'side', key, ci)] for fi in (0, 1) for ci in (0, 1, 2)], 1, None))
        rows.append(('head', f"THE KEY {key}: {t * 100} PERCENT on {FLOORS[0]}"))
        rows.append(('cells', [CELLS[(wkey, 0, 'side', key, ci)] for ci in (0, 1, 2)], t, M['side']))
    rows.append(('head', f"THE TURN BETWEEN THE GAITS BY THE RIG, NO PICTURE BETWEEN: the stop step by step (the start is the same strip read from right to left), with my pick's far wing and ring. TRUE SIZE on {FLOORS[0]}"))
    rows.append(('cells', [CELLS[(wkey, 0, 'strip', si)] for si in range(len(M['strip']))], 1, None))
    rows.append(('head', 'THE SAME STRIP at 200 PERCENT'))
    caps = [f"{s['key']}: " + ('the halt' if s['slack'] is None else f"{round(s['slack'] * 100)} percent of his speed lost") + f"; the wing turned {num(s['turnedDeg'])} degrees" for s in w['strip']]
    rows.append(('cells', [CELLS[(wkey, 0, 'strip', si)] for si in range(len(M['strip']))], 2, caps))
    words = [
        ('title', f"HOLY STAGE 3, THE RAISED WING BY THE RIG: {w['name'].upper()}. A LOOK LAID BY A SCRIPT, NOT THE GAME: nothing cut, nothing wired"),
        ('text', "The lead, Dec 7, 2026, 6:01 AM MT: `RULED: WAY RIG. No new picture of the near wing ... WHAT I NEED TO SEE before any wiring: the raised wing by the rig at TRUE SIZE beside column 3 of the look, at the halt and at the gallop, the computer and the upright phone; say plainly where the turned and enlarged picture goes soft or its dark edge breaks`."),
        ('text', f"BY THE RIG: the cut's own spread frame of the key, first made as small as the pack holds it ({num(PACK)} px a L), then drawn {num(ENLARGE)} times as large and turned about the wing's root by {num(EXTRA['halt'])} degrees at the halt and {num(EXTRA['gallop'])} at the gallop. In this window (TRUE SIZE {num(w['pxPerL'])} px a L) the pack's pixel of the wing is drawn {num(w['drawnOfThePack'])} times its size."),
        ('text', "ONE PICTURE BY THE RIG (MY QUESTION, NOT RULED): the spread piece of the take alone at the raised size, its dark line and its own form on it, WITHOUT the shade the cut's frame casts on the horse; made as small as the pack would hold it and turned by the rig about the same root, not drawn larger. One new picture and its white shape."),
    ]
    # what I say after looking stands whole on the second sheet: with it this one would pass the size a proof may have
    there = [('head', 'WHAT I SAY AFTER LOOKING, THE RAYS AS COUNTED AND THE FAULTS stand whole on the sheet of the halt of this window, and in holy-three-rig-marks.json'), ('dim', STATUS)]
    sheet_of(rows, words, there, lambda W, H: f"{HEAD}{w['name']}, beside the look and the turn between the gaits - {W}x{H}.jpg")
    # the second sheet: the halt's cells
    n = len(M['halt'])
    rows = [('head', f"THE HALT ({M['strip'][-1][0]}), every cell with the wing BY THE RIG: TRUE SIZE on {FLOORS[0]}"),
            ('cells', [CELLS[(wkey, 0, 'halt', ci)] for ci in range(n)], 1, None),
            ('head', f"TRUE SIZE on {FLOORS[1]}"),
            ('cells', [CELLS[(wkey, 1, 'halt', ci)] for ci in range(n)], 1, None),
            ('head', f"{t * 100} PERCENT on {FLOORS[0]}")]
    half = (n + 1) // 2
    for lo, hi in ((0, half), (half, n)):
        rows.append(('cells', [CELLS[(wkey, 0, 'halt', ci)] for ci in range(lo, hi)], t, [f"({ci + 1}) {M['halt'][ci][0]}" for ci in range(lo, hi)]))
    words = [
        ('title', f"HOLY STAGE 3 AT THE HALT: THE RING'S PLACE, THE FAR WING, THE RAYS: {w['name'].upper()}. A LOOK LAID BY A SCRIPT, NOT THE GAME"),
        ('text', "The lead, Dec 7, 2026, 5:54 AM MT: `(c) TWO MORE CELLS at the halt beside column 3: the ring over the horses ears with the lance drawn over it, as it rides at the gallop; and the far wing a tone darker or a few pixels further back, so two wings are told at true size on the upright phone ... THE RAYS: short, but they must be told as rays at true size on the upright phone ... harder and fewer if need be; say the count a fresh eye counts`."),
        ('text', f"TRUE SIZE is {num(w['pxPerL'])} px a L. The cells from left to right: " + '; '.join(f"({i + 1}) {c[0]}" for i, c in enumerate(M['halt'])) + '.'),
    ]
    sheet_of(rows, words, foot, lambda W, H: f"{HEAD}{w['name']}, the halt, the ring's place, the far wing and the rays - {W}x{H}.jpg")
with open(os.path.join(HERE, 'proof', 'holy-three-rig.json'), 'w') as f:
    json.dump(facts, f, indent=1)
    f.write('\n')
shutil.rmtree(tmp)
