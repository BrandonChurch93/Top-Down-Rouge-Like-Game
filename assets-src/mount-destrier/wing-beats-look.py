#!/usr/bin/env python3
"""
A WING THAT TRULY BEATS AT HOLY STAGE 3: A LOOK. A SCRIPT'S PICTURE, NOT THE GAME'S; NOTHING IS CUT AND NOTHING IS
WIRED. The lead, Dec 7, 2026, 9:17 AM MT: `THE LOOK at a wing that truly beats at stage 3: YES, words pushed before
any take, nothing cut`.

  python3 assets-src/mount-destrier/wing-beats-look.py                 one sheet a window under proof/, proof/wing-beats-look.json
  python3 assets-src/mount-destrier/wing-beats-look.py grid <out.png>  the first window's cells alone, for the eye

THE BEAT AS BUILT (a working pick): ONE picture a wing, the spread piece of the near wing's take, moved and turned by
the rig about its root where the sweep's beat is whole (src/world/rider/rig.json `wing.raised`: `at`, `sweep`).
THE BEAT BY PICTURES: two more pictures of the near wing, the two ENDS of one beat (original/t4_wing.png: the top,
the wing lifted; the bottom, the wing struck down), with the spread piece between them; each end cut by the cut's
own steps (wingcut.pieces_of: the glow cut at its paint, the wing's own form, the rig's dark line), mirrored as the
spread piece is, drawn as long from its root to its furthest painted point as the spread piece, made as small as
the pack holds the mount's frames, and laid with its root where the rig lays the raised wing's root. The far wing
and the ring stand as built.
The picks are wing-beats-marks.json. The rig is laid by assets-src/rider/rigdraw.py, the floors by
assets-src/rider/contrast-pass.py, each window at the size of assets-src/rider/proof/closer-built.json. rigdraw
samples a turned picture bicubic; the game samples its sheet linear: how soft the game would draw a picture is
STATED from this look, not measured in the game. The script PROVES that every two cells of a row differ and that
no cell cuts the rig off.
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
M, M1, R, cutmarks = (read(n) for n in ('wing-beats-marks.json', 'holy-three-marks.json', 'holy-three-rig-marks.json', 'wing-cut-marks.json'))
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
HEAD = 'Dusk Knight - A wing that truly beats at Holy stage 3, a LOOK laid by a script, '
FLOORS = ('the palest floor', 'the darkest floor')
GRID = len(sys.argv) > 2 and sys.argv[1] == 'grid'
tmp = tempfile.mkdtemp(prefix='wing-beats-')

packed = [v['w'] / v['wL'] for v in memory['ways']['cut']['packed'].values()]
PACK = sum(packed) / len(packed)
if max(packed) - min(packed) > 0.02 * PACK:
    sys.exit('NOT PROVEN: the pack holds the mount\'s frames at more than one size')


# ---------------------------------------------------------------- the three pictures of the near wing
def reach(p):
    """From a piece's root to its furthest painted point, in the take's pixels."""
    ys, xs = np.nonzero(p['shape'] > wingcut.SOLID)
    return float(np.hypot(xs - p['root'][0], ys - p['root'][1]).max())


def small(p, name):
    """A piece as small as the pack would hold it (premultiplied, Lanczos), written for rigdraw under `look/<name>`."""
    k = PACK / p['own']
    if k > 1:
        sys.exit(f'NOT PROVEN: {name} would be drawn larger than the take holds it')
    im = Image.fromarray(wingcut.as8(p['wing']), 'RGBA').convert('RGBa')
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    out = im.resize((w, h), Image.LANCZOS).convert('RGBA')
    path = os.path.join(tmp, f'{name}.png')
    out.save(path)
    rigdraw._frames[f'look/{name}'] = (path, [p['root'][0] * w / im.width, p['root'][1] * h / im.height], PACK)
    solid = np.array(out)[..., 3] > 127
    return dict(px=[w, h], paintPx=int(solid.sum()), memoryBytes=w * h * 4, takePxPerL=round(p['own'], 2), reachL=round(reach(p) / p['own'], 4))


spread = cutmarks['game']['beat'][1][0]
if M['asLongAs'] != spread:
    sys.exit('NOT PROVEN: the marks size the ends by another piece than the one the game raises')
marks1 = copy.deepcopy(cutmarks)
marks1['share'][spread] = M1['near']['share']
p1 = wingcut.pieces_of(HERE, marks1, LINE)[spread]
LONG = reach(p1) / p1['own']                                  # the spread piece from root to furthest point, in L
ends = dict(take=M['take'], pieces=M['pieces'], piecePadPx=M['piecePadPx'], takePxPerL=1.0, share={n: 1.0 for n in M['pieces']},
            glowCutPx=cutmarks['glowCutPx'], form=cutmarks['form'], cast=cutmarks['cast'], root=M['root'], mirror=bool(cutmarks.get('mirror')))
# first at any size, to measure how long each end is in the take; then at the size that makes it as long as the spread piece
rough = wingcut.pieces_of(HERE, ends, LINE)
ends['share'] = {n: LONG / reach(rough[n]) for n in M['pieces']}
P = wingcut.pieces_of(HERE, ends, LINE)
PICTURES = dict(middle=small(p1, 'middle'))
PICTURES['middle']['take'] = cutmarks['take']
for n in M['pieces']:
    PICTURES[n] = small(P[n], n)
    PICTURES[n]['take'] = M['take']
    if abs(PICTURES[n]['reachL'] - PICTURES['middle']['reachL']) > 0.002:
        sys.exit(f'NOT PROVEN: the end {n} is not as long as the spread piece')


def gait_of(key):
    return 'halt' if key in RIG['halt'] else 'gallop'


def lay(size, origin, px, key, near, whole, turn=0.0, wings=True):
    """The rig with the near wing's picture `near` (`middle`, `top`, `bottom`), the beat AS BUILT `whole` of the way
    (0 at rest, 1 where it is whole) on its place and on the far wing, and `turn` degrees more on the near wing."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer
    at, sw = HIGH['at'][key], HIGH['sweep'][key]
    put = lambda n: [at[n][i] + sw[n][i] * whole for i in range(3)]
    if wings:
        f = put(FAR)
        plain(canvas, origin, px, f'mount-destrier/{FAR}', (f[0], f[1]), f[2])

    def watched(cv, org, pp, n, a, r=0.0):
        plain(cv, org, pp, n, a, r)
        if wings and n.startswith('mount-destrier/edge-mane'):
            w = put(NEAR)
            # as built the one picture is turned by the beat; an end of the beat is a picture and takes the rest's turn
            rot = w[2] if near == 'middle' else at[NEAR][2] + math.radians(turn)
            plain(cv, org, pp, f'look/{near}', (w[0], w[1]), rot)
            g = put(RING)
            plain(cv, org, pp, f'mount-destrier/{RING}', (g[0], g[1]), g[2])
    rigdraw.layer = watched
    try:
        rigdraw.rig(canvas, origin, px, key, mane=0, tail=0, cape=0, edge=True, hang=key in RIG['halt'], cape_edge=not C.BARE)
    finally:
        rigdraw.layer = plain
    return np.array(canvas)


def turn_of(name, key):
    """What the rig would add to the rest's turn while it shows an end, in degrees: a pick a gait, or `asBuilt`: what
    the built beat adds to the one picture where it is whole on this key."""
    told = M['turnDeg'][name]
    return math.degrees(HIGH['sweep'][key][NEAR][2]) if told == 'asBuilt' else told[gait_of(key)]


def lin(rgb):
    c = rgb.astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def apart(a, b):
    return int((np.abs(a.astype(int) - b.astype(int)).max(-1) > 0).sum())


CELLWORDS = ['AS BUILT, at rest: the spread piece (the MIDDLE of the beat by pictures)', 'AS BUILT, the beat whole: the same picture moved and turned by the rig',
             'BY PICTURES, the TOP of the beat: the wing lifted', 'BY PICTURES, the BOTTOM of the beat: the wing struck down']
facts = dict(note='MADE BY assets-src/mount-destrier/wing-beats-look.py. A LOOK laid by a script, not the game: a wing that truly beats at Holy stage 3. Nothing is cut and nothing is wired. '
                  '`pictures`: each picture of the near wing as small as the pack would hold it (`memoryBytes`: its own box, four bytes a pixel; no packer was run). '
                  '`changesPx`: how many pixels of the cell differ from the rig without wings on the same floor; `leastApartPx`: the fewest pixels by which two cells of a row differ.',
             status=STATUS, packPxPerL=round(PACK, 3), spreadReachL=round(LONG, 4), pictures=PICTURES,
             wouldAdd=dict(pictures=len(M['pieces']), memoryBytes=sum(PICTURES[n]['memoryBytes'] for n in M['pieces'])), cells=CELLWORDS, windows={}, sheets=[])
CELLS = {}
KEYS = [k for k in M1['keys'] if gait_of(k) == 'gallop'] + [k for k in M1['keys'] if gait_of(k) == 'halt']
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
    w = dict(name=win['name'], pxPerL=px, drawnOfThePack=round(px / PACK, 3), floors=[by_light[-1][0], by_light[0][0]],
             turnedDeg={n: {k: round(turn_of(n, k), 2) for k in KEYS} for n in M['pieces']}, rows=[])
    laid = {}
    for key in KEYS:
        g = gait_of(key)
        rigs = [lay(size, origin, px, key, 'middle', 0), lay(size, origin, px, key, 'middle', 1)] + \
               [lay(size, origin, px, key, n, M['farWhole'][n], turn_of(n, key)) for n in M['pieces']]
        for i, r in enumerate(rigs):
            out = r[..., 3] > 0
            out[box] = False
            if out.any():
                sys.exit(f'NOT PROVEN: {wkey}, {key}: the cell {i + 1} cuts the rig off ({int(out.sum())} px of it lie outside)')
        laid[key] = (rigs, lay(size, origin, px, key, 'middle', 0, wings=False))
    for fi, fl in enumerate((by_light[-1], by_light[0])):
        ground = C.shadow(fl[1].astype(float), origin, px)
        for key in KEYS:
            rigs, bare = laid[key]
            none = C.over(ground.astype(float), bare)[box]
            row = [C.over(ground.astype(float), r)[box] for r in rigs]
            least = None
            for i in range(len(row)):
                CELLS[(wkey, fi, key, i)] = row[i]
                for j in range(i + 1, len(row)):
                    n = apart(row[i], row[j])
                    if n < M['leastPx']:
                        sys.exit(f'NOT PROVEN: {wkey}, {FLOORS[fi]}, {key}: the cell {i + 1} is not told from the cell {j + 1} ({n} px)')
                    least = n if least is None else min(least, n)
            w['rows'].append(dict(floor=FLOORS[fi], key=key, changesPx=[apart(c, none) for c in row], leastApartPx=least))
    facts['windows'][wkey] = w
    if GRID:
        break

if GRID:
    t, wkey = 2, M['windows'][0]
    rows = [np.concatenate([np.array(Image.fromarray(CELLS[(wkey, fi, key, i)], 'RGB').resize((CELLS[(wkey, fi, key, i)].shape[1] * t, CELLS[(wkey, fi, key, i)].shape[0] * t), Image.NEAREST))
                            for i in range(4)], 1) for key in KEYS for fi in (0, 1)]
    Image.fromarray(np.concatenate(rows, 0), 'RGB').save(sys.argv[2])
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


def alone(name):
    """A picture of the near wing as the pack would hold it, on the sheet's paper, for the row of the pictures."""
    im = Image.open(rigdraw._frames[f'look/{name}'][0]).convert('RGBA')
    wide = max(v['px'][0] for v in PICTURES.values()) + 12
    tall = max(v['px'][1] for v in PICTURES.values()) + 12
    bg = Image.new('RGBA', (wide, tall), PAPER + (255,))
    bg.alpha_composite(im, ((wide - im.width) // 2, (tall - im.height) // 2))
    return np.array(bg.convert('RGB'))


for old in os.listdir(os.path.join(HERE, 'proof')):
    if old.startswith(HEAD):
        os.remove(os.path.join(HERE, 'proof', old))
t = M['times']
num = lambda v: ('%.2f' % v).rstrip('0').rstrip('.')
ORDER = ['top', 'middle', 'bottom']
for wkey in M['windows']:
    w = facts['windows'][wkey]
    rows = []
    for key in KEYS:
        g = 'THE GALLOP' if gait_of(key) == 'gallop' else 'THE HALT'
        rows.append(('head', f"{g} ({key}): TRUE SIZE, the left four on {FLOORS[0]}, the right four on {FLOORS[1]}; in each four: as built at rest, as built with the beat whole, by pictures the top, by pictures the bottom"))
        rows.append(('cells', [CELLS[(wkey, fi, key, i)] for fi in (0, 1) for i in range(4)], 1, None))
        rows.append(('head', f"{g} ({key}): {t * 100} PERCENT on {FLOORS[0]}"))
        rows.append(('cells', [CELLS[(wkey, 0, key, i)] for i in range(4)], t, CELLWORDS))
    rows.append(('head', f"THE THREE PICTURES OF THE NEAR WING AS THE PACK WOULD HOLD THEM ({num(PACK)} px a L), at {t * 100} percent, in the order of a beat"))
    rows.append(('cells', [alone(n) for n in ORDER], t, [f"{n.upper()}: {PICTURES[n]['take']}, {PICTURES[n]['px'][0]}x{PICTURES[n]['px'][1]} px" + (' (in the game today)' if n == 'middle' else ' (NOT in the game)') for n in ORDER]))
    add = facts['wouldAdd']
    words = [
        ('title', f"A WING THAT TRULY BEATS AT HOLY STAGE 3: {w['name'].upper()}. A LOOK LAID BY A SCRIPT, NOT THE GAME: nothing cut, nothing wired"),
        ('text', "The lead, Dec 7, 2026, 9:17 AM MT: `THE LOOK at a wing that truly beats at stage 3: YES, words pushed before any take, nothing cut`. AS BUILT (a working pick) the beat is ONE picture a wing, moved and turned by the rig about its root. BY PICTURES the near wing would be drawn by three: the TOP of the beat (new), the spread piece the game raises today (the MIDDLE and the rest), the BOTTOM of the beat (new). The far wing and the ring stand as built in every cell: the far wing as at rest beside the top, as where the beat is whole beside the bottom."),
        ('text', f"TRUE SIZE is {num(w['pxPerL'])} px a L. Each end is cut by the cut's own steps, mirrored as the spread piece, drawn as long from root to furthest point as the spread piece, made as small as the pack holds the mount's frames and laid with its root on the raised wing's root; " + '; '.join(f"the {n} turned " + (' and '.join(f"{num(turn_of(n, k))} degrees at the {gait_of(k)}" for k in KEYS)) + (' (as the built beat turns the one picture)' if M['turnDeg'][n] == 'asBuilt' else ' (MY PICK)') for n in M['pieces']) + f", clockwise, from the rest's turn. THE ORDER OF A BEAT BY PICTURES, said and not drawn: {M['order']} WHAT THE TWO PICTURES WOULD ADD: {add['pictures']} frames, {add['memoryBytes']:,} bytes of their own boxes at four bytes a pixel (no packer was run: UNKNOWN whether the sheet of the pack grows)."),
    ]
    foot = [('head', 'WHAT I SAY AFTER LOOKING (no picture is given a number)'), ('text', M['verdict']),
            ('head', 'WHAT A FRESH EYE WOULD FAULT (my own list, by the kinds of kit/FAULTS.md)')] + [('text', f) for f in M['faults']] + [('dim', STATUS)]
    sheet_of(rows, words, foot, lambda W, H: f"{HEAD}{w['name']} - {W}x{H}.jpg")
with open(os.path.join(HERE, 'proof', 'wing-beats-look.json'), 'w') as f:
    json.dump(facts, f, indent=1)
    f.write('\n')
shutil.rmtree(tmp)
