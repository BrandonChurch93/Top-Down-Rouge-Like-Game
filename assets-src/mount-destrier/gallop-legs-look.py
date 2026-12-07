#!/usr/bin/env python3
"""
THE GALLOP OF HOLY STAGE 3 WHILE THE SWEEP'S BEAT PLAYS: A LOOK ON STILLS, NO TAKE. A SCRIPT'S PICTURE, NOT THE
GAME'S; NOTHING IS CUT AND NOTHING IS WIRED. The lead's named fault of the beat that is a working pick (Dec 7, 2026,
8:50 AM MT, on the film): at the gallop the near wing lies over the hind legs for the length of the beat and hides
their stride. The lead, 9:58 AM MT: `a LOOK on stills, no take, nothing cut: the gallop of stage 3, where the near
wing lies over the hind legs for the length of the beat and hides their stride. At most three offers beside the beat
as built (the arc shorter, or higher, or what you see), upright phone at true size on both floors, each offer through
four steps of the beat, with your own list of faults`.

  python3 assets-src/mount-destrier/gallop-legs-look.py                 the sheets under proof/, proof/gallop-legs-look.json
  python3 assets-src/mount-destrier/gallop-legs-look.py grid <out.png>  the cells of `tries` and of the offers alone, for the eye

A ROW (gallop-legs-marks.json `offers`): the beat as built, or an offer: what the beat adds to the NEAR wing's place
and turn where it is whole (L to the right, L down, degrees clockwise: less than nothing turns the wing down and
out). The far wing, the ring and all else stand as built in every row.
A COLUMN (`steps`): a step of the beat, told as a share of one of the beat's shares (the rig's `wing.beat` and
`wing.cueS`), never as a tick typed here. The horse's key, the mane, the tail and the cape of a step are those the
painter lays on that tick of a gallop whose first key falls on the sweep's tick (src/world/rider/index.ts, poseAt:
the gallop steps its keys at the plan's Sprint rate, read here from src/data/plan-tables/ENEMIES-behaviours.json,
and the ticks a second from src/data/settings.json `sim_step_hz`). Which key meets which step in the game depends on
where in the stride the sweep comes: this is one of them.
THE PICTURES: the near wing is the spread piece at the raised share, the far wing the far take's piece mirrored in
the far tone a tone darker, both cut by the cut's own steps (holycut.py reads the same marks) and made as small as
the pack holds the mount's frames; the ring is the part's own picture.
THE MEASURE `legsHiddenPx`: how many pixels of the horse's own picture below the line `legsBelowL` (a pick of the
look: where the legs leave the body) lie under the near wing's own shape. The cape and the knight are not taken off
it: it is the wing over the legs, a count for telling the rows apart, no number of the game.
THE MEASURE `tipMovesL`: how far the beat, whole, carries the wing's tip from where it rests on the gallop's first
key (the point of the near wing's picture furthest from its root): how large the beat is, for telling the rows apart.
The rig is laid by assets-src/rider/rigdraw.py, the floors by assets-src/rider/contrast-pass.py, at the size of
assets-src/rider/proof/closer-built.json. rigdraw samples a turned picture bicubic; the game samples its sheet
linear: how soft the game would draw a picture is STATED from this look, not measured in the game. The script PROVES
that every two rows differ on every step, that the steps of a row differ, and that no cell cuts the rig off.
"""
import copy, importlib.util, json, math, os, re, shutil, sys, tempfile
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
M, M1, R, cutmarks, first, second = (read(n) for n in ('gallop-legs-marks.json', 'holy-three-marks.json', 'holy-three-rig-marks.json', 'wing-cut-marks.json', 'wing-marks.json', 'wing-edge-marks.json'))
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
HEAD = "Dusk Knight - The gallop of Holy stage 3 while the sweep's beat plays, a LOOK laid by a script, "
FLOORS = ('the palest floor', 'the darkest floor')
GRID = len(sys.argv) > 2 and sys.argv[1] == 'grid'
tmp = tempfile.mkdtemp(prefix='gallop-legs-')

packed = [v['w'] / v['wL'] for v in memory['ways']['cut']['packed'].values()]
PACK = sum(packed) / len(packed)
if max(packed) - min(packed) > 0.02 * PACK:
    sys.exit('NOT PROVEN: the pack holds the mount\'s frames at more than one size')

# ---------------------------------------------------------------- the beat's ticks and the gallop's keys, read
HZ = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
plan = json.dumps(json.load(open(os.path.join(ROOT, 'src/data/plan-tables/ENEMIES-behaviours.json'))))
rate = re.search(r'`regular_move_pose_rate_per_s` (\d+) frames\\?/s Slow, (\d+) Walk, (\d+) Run, (\d+) Sprint', plan)
if not rate:
    sys.exit('NOT PROVEN: the plan\'s pose rates are not found')
SPRINT = int(rate.group(4))
CUE = RIG['wing']['cueS'] * HZ
BEAT = RIG['wing']['beat']
OPENED = BEAT[0][1] * CUE
CLOSING = sum(b[1] for b in BEAT[:-1]) * CUE
OVER = CLOSING + BEAT[-1][1] * CUE


def wing_open(since):
    """src/world/rider/index.ts, wingOpen."""
    smooth = lambda q: q * q * (3 - 2 * q)
    if since <= 0: return 0.0
    if since < OPENED: return smooth(since / OPENED)
    if since <= CLOSING: return 1.0
    return smooth((OVER - since) / (OVER - CLOSING)) if since < OVER else 0.0


def ping_pong(step, keys):
    if keys < 2: return 0
    lap = (keys - 1) * 2
    at = math.floor(step) % lap
    return at if at < keys else lap - at


def pose(since):
    """The keys the painter lays `since` ticks after a sweep's tick on which the gallop's first key falls (poseAt)."""
    step = since / HZ * SPRINT
    return dict(key=RIG['gallop'][math.floor(step) % len(RIG['gallop'])], mane=ping_pong(step, len(RIG['mane'])), tail=ping_pong(step + 1, len(RIG['tail'])), cape=ping_pong(step / 2, len(RIG['cape'])))


def tick_of(share_of, share):
    """A step of the beat as a whole tick: a share of the opening, of the whole or of the closing."""
    if share_of == 'opening': return max(1, round(OPENED * share))
    if share_of == 'whole': return math.ceil(OPENED) + round((math.floor(CLOSING) - math.ceil(OPENED)) * share)
    if share_of == 'closing': return min(math.ceil(OVER) - 1, round(CLOSING + (OVER - CLOSING) * share))
    sys.exit(f'NOT PROVEN: no share of the beat is called {share_of}')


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
pic = pf['wing'].copy()
pic[..., :3] *= np.array(second['shade']['farRgb']) * R['far']['darker']
small(pic, pf['root'], pf['own'], 'far')
blank = os.path.join(tmp, 'blank.png')
Image.new('RGBA', (2, 2), (0, 0, 0, 0)).save(blank)


def near_beat(told, key):
    """What the beat adds to the near wing where it is whole: [L right, L down, radians clockwise]."""
    return list(HIGH['sweep'][key][NEAR]) if told == 'asBuilt' else [told[0], told[1], math.radians(told[2])]


def lay(size, origin, px, p, whole, beat, near=True):
    """The rig on the keys `p` (pose) with the beat `whole` (a share) and the near wing's beat `beat`."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer
    key = p['key']
    at, sw = HIGH['at'][key], HIGH['sweep'][key]
    f = [at[FAR][i] + sw[FAR][i] * whole for i in range(3)]
    plain(canvas, origin, px, 'look/far', (f[0], f[1]), f[2])
    b = near_beat(beat, key)

    def watched(cv, org, pp, n, a, r=0.0):
        plain(cv, org, pp, n, a, r)
        if n.startswith('mount-destrier/edge-mane'):
            w = [at[NEAR][i] + b[i] * whole for i in range(3)]
            if near:
                plain(cv, org, pp, 'look/near', (w[0], w[1]), w[2])
            g = [at[RING][i] + sw[RING][i] * whole for i in range(3)]
            plain(cv, org, pp, f'mount-destrier/{RING}', (g[0], g[1]), g[2])
    rigdraw.layer = watched
    try:
        rigdraw.rig(canvas, origin, px, key, mane=p['mane'], tail=p['tail'], cape=p['cape'], edge=True, hang=False, cape_edge=not C.BARE)
    finally:
        rigdraw.layer = plain
    return np.array(canvas)


def tip_moves(beat):
    """How far the beat, whole, carries the wing's tip from where it rests, in L: the point of the near wing's picture furthest from its root."""
    path, anchor, own = rigdraw._frames['look/near']
    ys, xs = np.nonzero(np.array(Image.open(path))[..., 3] > 127)
    far = int(np.argmax((xs - anchor[0]) ** 2 + (ys - anchor[1]) ** 2))
    tip = ((xs[far] - anchor[0]) / own, (ys[far] - anchor[1]) / own)
    key = RIG['gallop'][0]
    at, b = HIGH['at'][key][NEAR], near_beat(beat, key)
    def where(x, y, rot):
        c, s_ = math.cos(rot), math.sin(rot)
        return (x + tip[0] * c - tip[1] * s_, y + tip[0] * s_ + tip[1] * c)
    p0, p1 = where(at[0], at[1], at[2]), where(at[0] + b[0], at[1] + b[1], at[2] + b[2])
    return round(math.hypot(p1[0] - p0[0], p1[1] - p0[1]), 3)


def legs_hidden(size, origin, px, p, whole, beat):
    """Pixels of the horse's own picture below the legs' line that lie under the near wing's own shape."""
    horse, wing = Image.new('RGBA', size, (0, 0, 0, 0)), Image.new('RGBA', size, (0, 0, 0, 0))
    key = p['key']
    rigdraw.layer(horse, origin, px, f'mount-destrier/horse-{key}', (0, 0))
    b, at = near_beat(beat, key), HIGH['at'][key]
    w = [at[NEAR][i] + b[i] * whole for i in range(3)]
    rigdraw.layer(wing, origin, px, 'look/near', (w[0], w[1]), w[2])
    both = (np.array(horse)[..., 3] > 127) & (np.array(wing)[..., 3] > 127)
    both[:int(round(origin[1] + M['legsBelowL'] * px))] = False
    return int(both.sum())


def lin(rgb):
    c = rgb.astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def apart(a, b):
    return int((np.abs(a.astype(int) - b.astype(int)).max(-1) > 0).sum())


STEPS = [dict(words=w, tick=tick_of(of, share)) for w, of, share in M['steps']]
for st in STEPS:
    st.update(open=wing_open(st['tick']), **pose(st['tick']))
if len({st['tick'] for st in STEPS}) != len(STEPS):
    sys.exit('NOT PROVEN: two steps of the beat fall on one tick')
ROWS = M['tries'] if GRID else M['offers']
if not GRID and (ROWS[0][1] != 'asBuilt' or len(ROWS) > 4):
    sys.exit('NOT PROVEN: the first row is not the beat as built, or there are more than three offers beside it')
N, S = len(ROWS), len(STEPS)
num = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
facts = dict(note='MADE BY assets-src/mount-destrier/gallop-legs-look.py. A LOOK laid by a script, not the game: the gallop of Holy stage 3 while the sweep\'s beat plays. Nothing is cut and nothing is wired. '
                  '`nearBeat`: what the beat adds to the near wing where it is whole in that row (L right, L down, degrees clockwise); `legsHiddenPx`: pixels of the horse\'s own picture below the legs\' line under the near wing\'s own shape, a step; '
                  '`fromAsBuiltPx`: how many pixels of the cell differ from the row as built on that step; `tipMovesL`: how far the beat carries the wing\'s tip from where it rests, in L (the point of the wing\'s picture furthest from its root).',
             status=STATUS, packPxPerL=round(PACK, 3), ticksASecond=HZ, gallopKeysASecond=SPRINT, theBeat=dict(cueTicks=CUE, wholeFromTick=math.ceil(OPENED), closingFromTick=math.floor(CLOSING) + 1, overAtTick=math.ceil(OVER)),
             steps=[dict(words=st['words'], ticksAfterTheSweep=st['tick'], open=round(st['open'], 4), key=st['key'], mane=RIG['mane'][st['mane']], tail=RIG['tail'][st['tail']], cape=RIG['cape'][st['cape']]) for st in STEPS],
             legsBelowL=M['legsBelowL'], windows={}, sheets=[])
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
    rigs, hidden = {}, {}
    for i, (_words, beat) in enumerate(ROWS):
        for j, st in enumerate(STEPS):
            r = lay(size, origin, px, st, st['open'], beat)
            out = r[..., 3] > 0
            out[box] = False
            if out.any():
                sys.exit(f'NOT PROVEN: {wkey}: the row {i + 1} cuts the rig off on the step {j + 1} ({int(out.sum())} px of it lie outside)')
            rigs[(i, j)] = r
            hidden[(i, j)] = legs_hidden(size, origin, px, st, st['open'], beat)
    for j, st in enumerate(STEPS):
        rigs[('rest', j)] = lay(size, origin, px, st, 0.0, 'asBuilt')
        hidden[('rest', j)] = legs_hidden(size, origin, px, st, 0.0, 'asBuilt')
    for fi, fl in enumerate((by_light[-1], by_light[0])):
        ground = C.shadow(fl[1].astype(float), origin, px)
        for (i, j), r in rigs.items():
            CELLS[(wkey, fi, i, j)] = C.over(ground.astype(float), r)[box]
        least = None
        for j in range(S):
            for i in range(N):
                if apart(CELLS[(wkey, fi, i, j)], CELLS[(wkey, fi, 'rest', j)]) < M['leastPx']:
                    sys.exit(f'NOT PROVEN: {wkey}, {FLOORS[fi]}, step {j + 1}: the row {i + 1} is not told from the wing at rest')
                for i2 in range(i + 1, N):
                    n = apart(CELLS[(wkey, fi, i, j)], CELLS[(wkey, fi, i2, j)])
                    if n < M['leastPx']:
                        sys.exit(f'NOT PROVEN: {wkey}, {FLOORS[fi]}, step {j + 1}: the row {i + 1} is not told from the row {i2 + 1} ({n} px)')
                    least = n if least is None else min(least, n)
        for i in range(N):
            for j in range(S):
                for j2 in range(j + 1, S):
                    if apart(CELLS[(wkey, fi, i, j)], CELLS[(wkey, fi, i, j2)]) < M['leastPx']:
                        sys.exit(f'NOT PROVEN: {wkey}, {FLOORS[fi]}, row {i + 1}: the step {j + 1} is not told from the step {j2 + 1}')
        w['leastApartPx' if fi == 0 else 'leastApartOnTheDarkestPx'] = least
    for i, (words, beat) in enumerate(ROWS):
        nb = near_beat(beat, RIG['gallop'][0])
        w['rows'].append(dict(row=words, nearBeat=[nb[0], nb[1], round(math.degrees(nb[2]), 2)], legsHiddenPx=[hidden[(i, j)] for j in range(S)], legsHiddenOverTheStepsPx=sum(hidden[(i, j)] for j in range(S)),
                              fromAsBuiltPx=[apart(CELLS[(wkey, 0, i, j)], CELLS[(wkey, 0, 0, j)]) for j in range(S)], tipMovesL=tip_moves(beat)))
    w['atRest'] = dict(legsHiddenPx=[hidden[('rest', j)] for j in range(S)], legsHiddenOverTheStepsPx=sum(hidden[('rest', j)] for j in range(S)))
    facts['windows'][wkey] = w
    if GRID:
        break

if GRID:
    wkey = M['windows'][0]
    t = 2
    up = lambda c: np.array(Image.fromarray(c, 'RGB').resize((c.shape[1] * t, c.shape[0] * t), Image.NEAREST))
    Image.fromarray(np.concatenate([np.concatenate([up(CELLS[(wkey, 0, i, j)]) for j in range(S)], 1) for i in range(N)], 0), 'RGB').save(sys.argv[2])
    for r in facts['windows'][wkey]['rows']:
        print(r['row'], r['nearBeat'], r['legsHiddenPx'], r['legsHiddenOverTheStepsPx'], r['tipMovesL'])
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
said = lambda nb: 'not moved' if nb == [0, 0, 0] else f"{num(nb[2])} degrees, {num(nb[0])} L right, {num(nb[1])} L down"
for wkey in M['windows']:
    w = facts['windows'][wkey]
    names = [f"({i + 1}) {r[0]}" for i, r in enumerate(ROWS)]
    REST = f"(0) THE WING AT REST on the same keys, for the eye: no row of the beat [of the legs' picture under the wing: {w['atRest']['legsHiddenOverTheStepsPx']} px]"
    step_caps = [f"{st['words']}: tick {st['tick']} after the sweep, {st['key']}" for st in STEPS]
    words = [
        ('title', f"THE GALLOP OF HOLY STAGE 3 WHILE THE SWEEP'S BEAT PLAYS: {w['name'].upper()}. A LOOK LAID BY A SCRIPT, NOT THE GAME: no take, nothing cut, nothing wired"),
        ('text', "The lead's named fault of the stage-3 beat, a working pick (Dec 7, 2026, 8:50 AM MT, on the film): at the gallop the near wing lies over the hind legs for the length of the beat and hides their stride. A ROW: the beat as built, or an offer (the near wing's beat alone is changed; the far wing, the ring and all else as built). A COLUMN: a step of the beat, the horse on the key the gallop lays on that tick when its first key falls on the sweep's tick."),
        ('text', f"TRUE SIZE is {num(w['pxPerL'])} px a L. The rows: " + '; '.join(f"{names[i]} [{said(r['nearBeat'])}; of the legs' picture under the wing over the four steps: {r['legsHiddenOverTheStepsPx']} px; the tip moves {num(r['tipMovesL'])} L]" for i, r in enumerate(w['rows'])) + '. Each offer is MY PICK for the look (gallop-legs-marks.json), no number of the game.'),
    ]
    foot = [('head', 'WHAT I SAY AFTER LOOKING (no picture is given a number)'), ('text', M['verdict']),
            ('head', 'WHAT A FRESH EYE WOULD FAULT (my own list, by the kinds of kit/FAULTS.md)')] + [('text', f) for f in M['faults']] + [('dim', STATUS)]
    for fi in (0, 1):
        rows = [('head', f"TRUE SIZE on {FLOORS[fi]}. The columns: " + '; '.join(step_caps)),
                ('cells', [CELLS[(wkey, fi, 'rest', j)] for j in range(S)], 1, [REST if j == 0 else None for j in range(S)])]
        for i in range(N):
            rows.append(('cells', [CELLS[(wkey, fi, i, j)] for j in range(S)], 1, [names[i] if j == 0 else None for j in range(S)]))
        if fi == 0:
            sheet_of(rows, words, [('dim', STATUS)], lambda W, H: f"{HEAD}{w['name']} at TRUE SIZE, {FLOORS[fi]} - {W}x{H}.jpg")
        else:
            sheet_of(rows, words[:1], foot, lambda W, H: f"{HEAD}{w['name']} at TRUE SIZE, {FLOORS[fi]} - {W}x{H}.jpg")
    rows = [('head', f"{t * 100} PERCENT on {FLOORS[0]} (for the eye; the game draws the TRUE SIZE). The columns: " + '; '.join(step_caps)),
            ('cells', [CELLS[(wkey, 0, 'rest', j)] for j in range(S)], t, [REST if j == 0 else None for j in range(S)])]
    for i in range(N):
        rows.append(('cells', [CELLS[(wkey, 0, i, j)] for j in range(S)], t, [names[i] if j == 0 else None for j in range(S)]))
    sheet_of(rows, words[:1], [('dim', STATUS)], lambda W, H: f"{HEAD}{w['name']} at {t * 100} PERCENT, {FLOORS[0]} - {W}x{H}.jpg")
with open(os.path.join(HERE, 'proof', 'gallop-legs-look.json'), 'w') as f:
    json.dump(facts, f, indent=1)
    f.write('\n')
shutil.rmtree(tmp)
