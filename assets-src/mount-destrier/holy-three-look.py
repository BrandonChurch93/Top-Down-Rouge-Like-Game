#!/usr/bin/env python3
"""A LOOK, NOT THE GAME, NOTHING CUT, NOTHING WIRED: HOLY STAGE 3 (Radiant Glory) ON THE DESTRIER.
The lead, Dec 7, 2026, 5:20 AM MT: `NEXT: your own NOT DONE list in your own order, each as a look first (a sheet,
nothing cut) where it is a new picture`. The plan (game-plan/GAME-PLAN-systems.md l.334): `Radiant Glory: rayed
halo, wide raised wings kept clear of the rider`.

  python3 assets-src/mount-destrier/holy-three-look.py grid <out.png>   the cells enlarged, for the painter's eye
  python3 assets-src/mount-destrier/holy-three-look.py                  the sheets under proof/ and proof/holy-three.json

A cell: the rig laid by a script as the painter lays it (assets-src/rider/rigdraw.py) on the palest or the darkest
of the nine floor patches of assets-src/rider/contrast-pass.py, at a window's own px a L
(assets-src/rider/proof/closer-built.json). Over the mane and under the cape and the knight: the near wing, then
the ring; under all of the rig: the far wing.
  the near wing   `folded`, `spread`: the CUT frame of the key (wing/, as it stands in the game);
                  `raised`: the same piece cut anew in memory by the cut's own steps (wingcut.cut) at the picks'
                  share and turn;
  the far wing    the take original/t2_wing.png, spread, mirrored and laid BACK as wing-far-look.py lays it
                  (wing-cut-marks.json `farLook`, the way the picks name), dimmed as a thing on the far side;
  the ring        a piece of the take original/t1_halo.png, its soft glow cut away at its paint, with no dark line
                  of the rig (Holy is light drawn on top).
Picks: holy-three-marks.json. The script stops with NOT PROVEN unless every two cells of a row are told apart
(`leastPx` pixels or more differ). It measures how many pixels each cell changes against the rig alone.
Writes ONE sheet a window under proof/ (JPEG of quality 92; 3,000,000 B or more stops it). Nothing of the game.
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

M = json.load(open(os.path.join(HERE, 'holy-three-marks.json')))
cutmarks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
first = json.load(open(os.path.join(HERE, 'wing-marks.json')))
second = json.load(open(os.path.join(HERE, 'wing-edge-marks.json')))
closer = json.load(open(os.path.join(RIDER, 'proof', 'closer-built.json')))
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
HEAD = 'Dusk Knight - Holy stage 3 on the Destrier, a LOOK laid by a script, '
FLOORS = ('the palest floor', 'the darkest floor')
tmp = tempfile.mkdtemp(prefix='holy-three-look-')

# ---------------------------------------------------------------- the pieces
# the far wing, as wing-far-look.py lays its way: the cut's own steps on the far take, mirrored, dimmed whole
FARWAY = cutmarks['farLook']['ways'][M['far']['way']]
take = first['takes']['far']
P = wingcut.pieces_of(HERE, dict(take=take['file'], pieces=take['pieces'], piecePadPx=cutmarks['piecePadPx'], takePxPerL=first['takes']['near']['pxPerL'] / take['shareOfNear'],
                                 share={n: 1 for n in take['pieces']}, glowCutPx=cutmarks['glowCutPx'], form=cutmarks['form'], cast=cutmarks['cast'],
                                 root={n: take['root'].get(n, [0, 0]) for n in take['pieces']}, mirror=bool(FARWAY.get('mirror'))), LINE)
p = P[M['far']['state']]
pic = p['wing'].copy()
pic[..., :3] *= np.array(second['shade']['farRgb'])
Image.fromarray(wingcut.as8(pic), 'RGBA').save(os.path.join(tmp, 'far.png'))
rigdraw._frames['look/far'] = (os.path.join(tmp, 'far.png'), list(p['root']), p['own'])

# the near wing raised: the cut's own steps with the picks' share and turn of the spread piece, on the look's keys
marks = copy.deepcopy(cutmarks)
spread = cutmarks['game']['beat'][1][0]
marks['share'][spread] = M['near']['share']
for k in M['keys']:
    # the turn is a gait's: one cut a key, at the turn of its gait
    marks['turnDeg'][spread] = M['near']['turnDeg']['halt' if k in RIG['halt'] else 'gallop']
    horses = {k: (np.array(Image.open(os.path.join(HERE, BY[f'horse-{k}']['file'])).convert('RGBA')), BY[f'horse-{k}']['anchor'])}
    frames, measures, _ = wingcut.cut(HERE, marks, horses, part['size']['px'], rig, LINE)
    F, _, anchor = frames[spread][k]
    Image.fromarray(F, 'RGBA').save(os.path.join(tmp, f'raised-{k}.png'))
    rigdraw._frames[f'look/raised-{k}'] = (os.path.join(tmp, f'raised-{k}.png'), [float(v) for v in anchor], part['size']['px'] / part['size']['L'])

# the rings: each piece of the take by its own box, the soft glow cut away at its paint, its middle the middle of its hole
R = M['ring']
ta = np.array(Image.open(os.path.join(HERE, R['take'])).convert('RGBA'))
lab, _n = ndimage.label(ndimage.binary_dilation(ta[..., 3] > 128, iterations=4))
boxes = sorted(((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for sl in ndimage.find_objects(lab) if (sl[1].stop - sl[1].start) * (sl[0].stop - sl[0].start) > 4000), key=lambda b: b[0])
if len(boxes) != len(R['pieces']):
    sys.exit(f"NOT PROVEN: {R['take']} holds {len(boxes)} pieces, the picks name {len(R['pieces'])}")
RINGS = {}
for name, b in zip(R['pieces'], boxes):
    box = (max(0, b[0] - R['padPx']), max(0, b[1] - R['padPx']), min(ta.shape[1], b[2] + R['padPx']), min(ta.shape[0], b[3] + R['padPx']))
    piece = ta[box[1]:box[3], box[0]:box[2]].astype(np.float64) / 255
    solid = piece[..., 3] > wingcut.SOLID
    piece[..., 3] = np.where(solid, piece[..., 3], piece[..., 3] * np.clip(cutmarks['glowCutPx'] - ndimage.distance_transform_edt(~solid), 0, 1))
    holes, n = ndimage.label(~solid)
    inner = [sl for i, sl in enumerate(ndimage.find_objects(holes)) if sl[0].start > 0 and sl[1].start > 0 and sl[0].stop < solid.shape[0] and sl[1].stop < solid.shape[1] and (holes[sl] == i + 1).sum() > 4000]
    if len(inner) != 1:
        sys.exit(f'NOT PROVEN: the ring {name} has {len(inner)} middles')
    mid = [(inner[0][1].start + inner[0][1].stop) / 2, (inner[0][0].start + inner[0][0].stop) / 2]
    Image.fromarray(wingcut.as8(piece), 'RGBA').save(os.path.join(tmp, f'ring-{name}.png'))
    for way, (piece_name, wider) in R['ways'].items():
        if piece_name != name:
            continue
        own = R['bandWidePx'][name] / (first['ringWideL'] * wider)
        rigdraw._frames[f'look/ring-{way}'] = (os.path.join(tmp, f'ring-{name}.png'), mid, own)
        RINGS[way] = dict(piece=name, box=[int(v) for v in box], middle=mid, takePxPerL=own, bandWideL=round(first['ringWideL'] * wider, 3), wideWithRaysL=round((b[2] - b[0]) / own, 3), highWithRaysL=round((b[3] - b[1]) / own, 3))


def lay(size, origin, px, key, near, far, ring):
    """The rig with the near wing (`folded`, `spread`: the cut frame; `raised`: the look's), the far wing and a ring; None leaves a thing out."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer
    gait = 'halt' if key in RIG['halt'] else 'gallop'
    wx, wy = RIG['states'][key]['withers']
    if far:
        plain(canvas, origin, px, 'look/far', (wx + FARWAY['fromWithersL'][gait][0], wy + FARWAY['fromWithersL'][gait][1]), math.radians(FARWAY['turnDeg'][gait]))

    def watched(cv, org, pp, n, a, r=0.0):
        plain(cv, org, pp, n, a, r)
        if n.startswith('mount-destrier/edge-mane'):
            if near == 'raised':
                plain(cv, org, pp, f'look/raised-{key}', (0, 0), 0.0)
            elif near:
                plain(cv, org, pp, f'mount-destrier/wing-{near}-horse-{key}', (0, 0), 0.0)
            if ring:
                at = second['ring']['fromWithersL'][gait]
                plain(cv, org, pp, f'look/ring-{ring}', (wx + at[0], wy + at[1] - R['liftL'][gait]), 0.0)
    rigdraw.layer = watched
    try:
        rigdraw.rig(canvas, origin, px, key, mane=0, tail=0, cape=0, edge=True, hang=key in RIG['halt'], cape_edge=not C.BARE)
    finally:
        rigdraw.layer = plain
    return np.array(canvas)


def lin(rgb):
    c = rgb.astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def apart(a, b):
    return int((np.abs(a.astype(int) - b.astype(int)).max(-1) > 0).sum())


b = M['boxL']
facts = dict(note='MADE BY assets-src/mount-destrier/holy-three-look.py. A LOOK laid by a script, not the game: Holy stage 3 on the Destrier. `changesPx`: how many pixels of the cell differ from the rig alone on the same floor.',
             status=STATUS, rings=RINGS, near=dict(M['near'], cutShare=cutmarks['share'][spread], cutTurnDeg=cutmarks['turnDeg'][spread]), windows={}, sheets=[])
CELLS, least = {}, None
for wkey in M['windows']:
    win = closer['windows'][wkey]
    px = win['drawnPxPerL']
    floors = C.build_floors(px)
    size, origin = (floors[0][1].shape[1], floors[0][1].shape[0]), floors[0][2]
    window = (slice(int(round(origin[1] + b[1] * px)), int(round(origin[1] + b[3] * px))), slice(int(round(origin[0] + b[0] * px)), int(round(origin[0] + b[2] * px))))
    if window[0].start < 0 or window[1].start < 0 or window[0].stop > size[1] or window[1].stop > size[0]:
        sys.exit('NOT PROVEN: the cut leaves the patch')
    by_light = sorted(floors, key=lambda f: float(lin(f[1][window]).mean()))
    w = dict(name=win['name'], pxPerL=px, floors=[by_light[-1][0], by_light[0][0]], cells=[])
    for fi, fl in enumerate((by_light[-1], by_light[0])):
        ground = C.shadow(fl[1].astype(float), origin, px)
        for key in M['keys']:
            bare = C.over(ground.astype(float), lay(size, origin, px, key, None, None, None))[window]
            row = []
            for ci, (word, near, far, ring) in enumerate(M['columns']):
                cell = C.over(ground.astype(float), lay(size, origin, px, key, near, far, ring))[window]
                CELLS[(wkey, fi, key, ci)] = cell
                row.append(cell)
                w['cells'].append(dict(floor=FLOORS[fi], key=key, column=word, changesPx=apart(cell, bare)))
            for i in range(len(row)):
                for j in range(i + 1, len(row)):
                    n = apart(row[i], row[j])
                    if n < M['leastPx']:
                        sys.exit(f'NOT PROVEN: {wkey}, {FLOORS[fi]}, {key}: the cell {i} is not told from the cell {j} ({n} px)')
                    least = n if least is None else min(least, n)
    facts['windows'][wkey] = w
facts['leastPixelsApartOfTwoCellsOfARow'] = least

if len(sys.argv) > 2 and sys.argv[1] == 'grid':
    t = M['times']
    rows = [np.concatenate([CELLS[(M['windows'][0], 0, key, ci)] for ci in range(len(M['columns']))], 1) for key in M['keys']]
    im = Image.fromarray(np.concatenate(rows, 0), 'RGB')
    im.resize((im.width * t, im.height * t), Image.NEAREST).save(sys.argv[2])
    shutil.rmtree(tmp)
    sys.exit(0)


# ---------------------------------------------------------------- the sheets, one a window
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


for old in os.listdir(os.path.join(HERE, 'proof')):
    if old.startswith(HEAD):
        _removes_nothing(os.path.join(HERE, 'proof', old))
t, n = M['times'], len(M['columns'])
for wkey in M['windows']:
    w = facts['windows'][wkey]
    ch, cw = CELLS[(wkey, 0, M['keys'][0], 0)].shape[:2]
    width = max(PAD * 2 + n * cw * t + (n - 1) * GAP, PAD * 2 + 2 * n * cw + (2 * n - 1) * GAP + 30)
    words = [
        ('title', f"HOLY STAGE 3 ON THE DESTRIER: {w['name'].upper()}. A LOOK LAID BY A SCRIPT, NOT THE GAME: nothing cut, nothing wired"),
        ('text', "The lead, Dec 7, 2026, 5:20 AM MT: `NEXT: your own NOT DONE list in your own order, each as a look first (a sheet, nothing cut) where it is a new picture`. The plan: `Radiant Glory: "
                 "rayed halo, wide raised wings kept clear of the rider`. The far wing is laid BACK by the lead's ruling for stage 3. ONE TAKE, the rayed ring (original/t1_halo.png); the wings are the kept takes."),
        ('text', f"Each key: the upper row TRUE SIZE ({('%.2f' % w['pxPerL']).rstrip('0').rstrip('.')} px a L), left on {FLOORS[0]}, right on {FLOORS[1]}; the lower row {t * 100} PERCENT (each pixel made larger) on {FLOORS[0]}. "
                 "Columns: " + '; '.join(f"({i + 1}) {c[0]}" for i, c in enumerate(M['columns'])) + '.'),
    ]
    foot = [
        ('head', 'PROVEN BY THE SCRIPT BEFORE IT LAID THE SHEET'),
        ('text', f"Every two cells of a row are told apart; the least by which two differ: {least} pixels (all windows)."),
        ('head', 'WHAT I SAY AFTER LOOKING (no picture is given a number)'),
        ('text', M['verdict']),
        ('head', 'WHAT A FRESH EYE WOULD FAULT (my own list, by the kinds of kit/FAULTS.md)'),
    ] + [('text', f) for f in M['faults']] + [('dim', STATUS)]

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
        for key in M['keys']:
            if draw:
                draw.text((PAD, y), f"THE KEY {key}", font=FB, fill=GOLD)
            y += FB.size + 8
            x = PAD
            for fi in range(len(FLOORS)):
                for ci in range(n):
                    if sheet:
                        sheet.paste(Image.fromarray(CELLS[(wkey, fi, key, ci)], 'RGB'), (x, y))
                    x += cw + GAP
                x += 30 - GAP
            y += ch + GAP
            x = PAD
            for ci in range(n):
                if sheet:
                    sheet.paste(Image.fromarray(CELLS[(wkey, 0, key, ci)], 'RGB').resize((cw * t, ch * t), Image.NEAREST), (x, y))
                x += cw * t + GAP
            y += ch * t + 14
        return y

    high = words_at(None, foot, body(None, words_at(None, words, PAD))) + PAD
    sheet = Image.new('RGB', (width, high), PAPER)
    words_at(ImageDraw.Draw(sheet), foot, body(sheet, words_at(ImageDraw.Draw(sheet), words, PAD)))
    name = f"{HEAD}{w['name']}, true size and {t * 100} percent - {width}x{high}.jpg"
    path = os.path.join(HERE, 'proof', name)
    sheet.save(path, quality=QUALITY)
    if os.path.getsize(path) >= MOST:
        _removes_nothing(path)
        sys.exit(f'NOT PROVEN: the sheet of {wkey} is {MOST} B or more')
    facts['sheets'].append(dict(file='proof/' + name, bytes=os.path.getsize(path), quality=QUALITY))
    print(name, os.path.getsize(path))
with open(os.path.join(HERE, 'proof', 'holy-three.json'), 'w') as f:
    json.dump(facts, f, indent=1)
    f.write('\n')
shutil.rmtree(tmp)
