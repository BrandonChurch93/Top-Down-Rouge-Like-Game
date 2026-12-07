#!/usr/bin/env python3
"""
THE FAR WING AT THE HALT WHILE THE SWEEP'S BEAT IS WHOLE: A LOOK ON STILLS, NO TAKE. A SCRIPT'S PICTURE, NOT THE
GAME'S; NOTHING IS CUT AND NOTHING IS WIRED. The lead's named fault of the beat that is a working pick (Dec 7, 2026,
8:50 AM MT, on the film): at the halt the dark far wing reads as the shade of the pale one. The lead, 9:50 AM MT:
`Go on to the halt (the dark far wing as the shade of the pale one), a look on stills, no take`.

  python3 assets-src/mount-destrier/far-wing-halt-look.py                 one sheet a window under proof/, proof/far-wing-halt-look.json
  python3 assets-src/mount-destrier/far-wing-halt-look.py grid <out.png>  the first window's cells alone, for the eye

A CELL (far-wing-halt-marks.json `cells`): the rig on a key of the halt with the three pictures of Holy stage 3 where
the rig lays them (src/world/rider/rig.json `wing.raised`: `at`, and `sweep` where the beat is whole), and the far
wing alone changed: what the beat adds to its place and turn, and its tone. The near wing and the ring stand as
built in every cell.
THE PICTURES: the near wing is the spread piece at the raised share, the far wing the far take's piece mirrored in
the far tone, both cut by the cut's own steps (holycut.py reads the same marks) and made as small as the pack holds
the mount's frames; the ring is the part's own picture.
The rig is laid by assets-src/rider/rigdraw.py, the floors by assets-src/rider/contrast-pass.py, each window at the
size of assets-src/rider/proof/closer-built.json. rigdraw samples a turned picture bicubic; the game samples its
sheet linear: how soft the game would draw a picture is STATED from this look, not measured in the game. The script
PROVES that every two cells of a row differ and that no cell cuts the rig off.
"""
import copy, importlib.util, json, math, os, shutil, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont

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

read = lambda name: json.load(open(os.path.join(HERE, name)))
M, M1, R, cutmarks, first, second = (read(n) for n in ('far-wing-halt-marks.json', 'holy-three-marks.json', 'holy-three-rig-marks.json', 'wing-cut-marks.json', 'wing-marks.json', 'wing-edge-marks.json'))
memory = read(R['packPxPerLFrom'])
closer = json.load(open(os.path.join(RIDER, 'proof', 'closer-built.json')))
lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
RIG = rigdraw.RIG
HIGH = RIG['wing']['raised']
NEAR, FAR, RING = HIGH['near'], HIGH['far'], HIGH['ring']
dark = lines['edge_dark_rgb']['value']
LINE = (tuple(int(dark[i:i + 2], 16) for i in (1, 3, 5)), lines['edge_dark_L']['value'], lines['edge_dark_inside_L']['value'])
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
HEAD = "Dusk Knight - The far wing at the halt while the sweep's beat is whole, a LOOK laid by a script, "
FLOORS = ('the palest floor', 'the darkest floor')
GRID = len(sys.argv) > 2 and sys.argv[1] == 'grid'
tmp = tempfile.mkdtemp(prefix='far-wing-halt-')

packed = [v['w'] / v['wL'] for v in memory['ways']['cut']['packed'].values()]
PACK = sum(packed) / len(packed)
if max(packed) - min(packed) > 0.02 * PACK:
    sys.exit('NOT PROVEN: the pack holds the mount\'s frames at more than one size')


# ---------------------------------------------------------------- the pictures
def small(pic, root, own, name):
    """A picture as small as the pack would hold it (premultiplied, Lanczos), written for rigdraw under `look/<name>`."""
    k = PACK / own
    if k > 1:
        sys.exit(f'NOT PROVEN: {name} would be drawn larger than the take holds it')
    im = Image.fromarray(wingcut.as8(pic), 'RGBA').convert('RGBa')
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    path = os.path.join(tmp, f'{name}.png')
    im.resize((w, h), Image.LANCZOS).convert('RGBA').save(path)
    rigdraw._frames[f'look/{name}'] = (path, [root[0] * w / im.width, root[1] * h / im.height], PACK)


spread = cutmarks['game']['beat'][1][0]
marks1 = copy.deepcopy(cutmarks)
marks1['share'][spread] = M1['near']['share']
p1 = wingcut.pieces_of(HERE, marks1, LINE)[spread]
small(p1['wing'], p1['root'], p1['own'], 'near')
way = cutmarks['farLook']['ways'][M1['far']['way']]
take = first['takes']['far']
P = wingcut.pieces_of(HERE, dict(take=take['file'], pieces=take['pieces'], piecePadPx=cutmarks['piecePadPx'], takePxPerL=first['takes']['near']['pxPerL'] / take['shareOfNear'],
                                 share={n: 1 for n in take['pieces']}, glowCutPx=cutmarks['glowCutPx'], form=cutmarks['form'], cast=cutmarks['cast'],
                                 root={n: take['root'].get(n, [0, 0]) for n in take['pieces']}, mirror=bool(way.get('mirror'))), LINE)
pf = P[M1['far']['state']]
TONES = {}


def tone_of(told):
    """The far wing's picture in a tone: `asBuilt` (the cut's: a tone darker), `plain` (the far tone) or a share of the far tone."""
    share = R['far']['darker'] if told == 'asBuilt' else 1.0 if told == 'plain' else float(told)
    name = 'far-%d' % round(share * 1000)
    if name not in TONES:
        pic = pf['wing'].copy()
        pic[..., :3] *= np.array(second['shade']['farRgb']) * share
        small(pic, pf['root'], pf['own'], name)
        TONES[name] = share
    return name


def far_beat(told, key):
    """What the beat adds to the far wing where it is whole: [L right, L down, radians clockwise]."""
    return list(HIGH['sweep'][key][FAR]) if told == 'asBuilt' else [told[0], told[1], math.radians(told[2])]


def lay(size, origin, px, key, whole, beat, tone, wings=True):
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer
    at, sw = HIGH['at'][key], HIGH['sweep'][key]
    put = lambda n: [at[n][i] + sw[n][i] * whole for i in range(3)]
    if wings:
        b = far_beat(beat, key)
        f = [at[FAR][i] + b[i] * whole for i in range(3)]
        plain(canvas, origin, px, f'look/{tone_of(tone)}', (f[0], f[1]), f[2])

    def watched(cv, org, pp, n, a, r=0.0):
        plain(cv, org, pp, n, a, r)
        if wings and n.startswith('mount-destrier/edge-mane'):
            w = put(NEAR)
            plain(cv, org, pp, 'look/near', (w[0], w[1]), w[2])
            g = put(RING)
            plain(cv, org, pp, f'mount-destrier/{RING}', (g[0], g[1]), g[2])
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


KEY = RIG['halt'][0]
N = len(M['cells'])
if M['cells'][0][1:] != [0, 'asBuilt', 'asBuilt'] or M['cells'][1][1:] != [1, 'asBuilt', 'asBuilt']:
    sys.exit('NOT PROVEN: the first two cells are not the rig as built, at rest and with the beat whole')
num = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
facts = dict(note='MADE BY assets-src/mount-destrier/far-wing-halt-look.py. A LOOK laid by a script, not the game: the far wing at the halt while the sweep\'s beat is whole. Nothing is cut and nothing is wired. '
                  '`farBeat`: what the beat adds to the far wing in that cell (L right, L down, degrees clockwise); `farTone`: the share of the far tone its colour is multiplied by; '
                  '`farShowsPx`: how many pixels of the cell the far wing changes (the same rig without it beside); `fromAsBuiltPx`: how many pixels differ from the cell as built with the beat whole.',
             status=STATUS, packPxPerL=round(PACK, 3), key=KEY, windows={}, sheets=[])
CELLS = {}
for wkey in M['windows']:
    win = closer['windows'][wkey]
    px = win['drawnPxPerL']
    floors = C.build_floors(px)
    size, origin = (floors[0][1].shape[1], floors[0][1].shape[0]), floors[0][2]
    b = M['boxL']
    box = (slice(int(round(origin[1] + b[1] * px)), int(round(origin[1] + b[3] * px))), slice(int(round(origin[0] + b[0] * px)), int(round(origin[0] + b[2] * px))))
    if box[0].start < 0 or box[1].start < 0 or box[0].stop > size[1] or box[1].stop > size[0]:
        sys.exit('NOT PROVEN: the cut leaves the patch')
    by_light = sorted(floors, key=lambda f: float(lin(f[1][box]).mean()))
    w = dict(name=win['name'], pxPerL=px, drawnOfThePack=round(px / PACK, 3), floors=[by_light[-1][0], by_light[0][0]], rows=[])
    rigs = []
    for i, (_words, whole, beat, tone) in enumerate(M['cells']):
        r = lay(size, origin, px, KEY, whole, beat, tone)
        out = r[..., 3] > 0
        out[box] = False
        if out.any():
            sys.exit(f'NOT PROVEN: {wkey}: the cell {i + 1} cuts the rig off ({int(out.sum())} px of it lie outside)')
        # the same rig without the far wing: what of the far wing is seen
        saved = rigdraw._frames[f'look/{tone_of(tone)}']
        blank = os.path.join(tmp, 'blank.png')
        Image.new('RGBA', (2, 2), (0, 0, 0, 0)).save(blank)
        rigdraw._frames[f'look/{tone_of(tone)}'] = (blank, [0, 0], PACK)
        without = lay(size, origin, px, KEY, whole, beat, tone)
        rigdraw._frames[f'look/{tone_of(tone)}'] = saved
        rigs.append((r, without))
    for fi, fl in enumerate((by_light[-1], by_light[0])):
        ground = C.shadow(fl[1].astype(float), origin, px)
        row = [C.over(ground.astype(float), r)[box] for r, _ in rigs]
        bare = [C.over(ground.astype(float), n)[box] for _, n in rigs]
        least = None
        for i in range(N):
            CELLS[(wkey, fi, i)] = row[i]
            for j in range(i + 1, N):
                n = apart(row[i], row[j])
                if n < M['leastPx']:
                    sys.exit(f'NOT PROVEN: {wkey}, {FLOORS[fi]}: the cell {i + 1} is not told from the cell {j + 1} ({n} px)')
                least = n if least is None else min(least, n)
        for i, (words, whole, beat, tone) in enumerate(M['cells']):
            fb = far_beat(beat, KEY)
            w['rows'].append(dict(floor=FLOORS[fi], cell=words, whole=whole, farBeat=[fb[0], fb[1], round(math.degrees(fb[2]), 2)], farTone=TONES[tone_of(tone)],
                                  farShowsPx=apart(row[i], bare[i]), fromAsBuiltPx=apart(row[i], row[1])))
        w['leastApartPx' if fi == 0 else 'leastApartOnTheDarkestPx'] = least
    facts['windows'][wkey] = w
    if GRID:
        break

if GRID:
    t, wkey = 3, M['windows'][0]
    up = lambda c: np.array(Image.fromarray(c, 'RGB').resize((c.shape[1] * t, c.shape[0] * t), Image.NEAREST))
    half = (N + 1) // 2
    rows = []
    for fi in (0, 1):
        for lo, hi in ((0, half), (half, N)):
            r = np.concatenate([up(CELLS[(wkey, fi, i)]) for i in range(lo, hi)], 1)
            rows.append(r)
    width = max(r.shape[1] for r in rows)
    Image.fromarray(np.concatenate([np.pad(r, ((0, 0), (0, width - r.shape[1]), (0, 0))) for r in rows], 0), 'RGB').save(sys.argv[2])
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
        os.remove(path)
        sys.exit(f'NOT PROVEN: the sheet {name} is {MOST} B or more')
    facts['sheets'].append(dict(file='proof/' + name, bytes=os.path.getsize(path), quality=QUALITY))
    print(name, os.path.getsize(path))


for old in os.listdir(os.path.join(HERE, 'proof')):
    if old.startswith(HEAD):
        os.remove(os.path.join(HERE, 'proof', old))
t = M['times']
half = (N + 1) // 2
for wkey in M['windows']:
    w = facts['windows'][wkey]
    caps = [f"({i + 1}) {c[0]}" for i, c in enumerate(M['cells'])]
    rows = [('head', f"THE HALT ({KEY}): TRUE SIZE on {FLOORS[0]}"), ('cells', [CELLS[(wkey, 0, i)] for i in range(N)], 1, None),
            ('head', f"TRUE SIZE on {FLOORS[1]}"), ('cells', [CELLS[(wkey, 1, i)] for i in range(N)], 1, None),
            ('head', f"{t * 100} PERCENT on {FLOORS[0]}")]
    for lo, hi in ((0, half), (half, N)):
        rows.append(('cells', [CELLS[(wkey, 0, i)] for i in range(lo, hi)], t, caps[lo:hi]))
    words = [
        ('title', f"THE FAR WING AT THE HALT WHILE THE SWEEP'S BEAT IS WHOLE: {w['name'].upper()}. A LOOK LAID BY A SCRIPT, NOT THE GAME: no take, nothing cut, nothing wired"),
        ('text', "The lead's named fault of the stage-3 beat, a working pick (Dec 7, 2026, 8:50 AM MT, on the film): at the halt the dark far wing reads as the shade of the pale one. In every cell the near wing and the ring stand AS BUILT; the far wing alone is changed: what the beat adds to its place and turn, and its tone."),
        ('text', f"TRUE SIZE is {num(w['pxPerL'])} px a L. The cells from left to right: " + '; '.join(caps) + '. Each change is MY PICK for the look (far-wing-halt-marks.json), no number of the game.'),
    ]
    foot = [('head', 'WHAT I SAY AFTER LOOKING (no picture is given a number)'), ('text', M['verdict']),
            ('head', 'WHAT A FRESH EYE WOULD FAULT (my own list, by the kinds of kit/FAULTS.md)')] + [('text', f) for f in M['faults']] + [('dim', STATUS)]
    sheet_of(rows, words, foot, lambda W, H: f"{HEAD}{w['name']} - {W}x{H}.jpg")
with open(os.path.join(HERE, 'proof', 'far-wing-halt-look.json'), 'w') as f:
    json.dump(facts, f, indent=1)
    f.write('\n')
shutil.rmtree(tmp)
