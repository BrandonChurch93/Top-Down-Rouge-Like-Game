#!/usr/bin/env python3
"""A LOOK: THE WING AND THE FORELEGS AT THE GALLOP (the known fault of the wing cut: `at the gallop the wing lies over
the near foreleg`; the lead, Dec 7, 2026, 2:32 AM MT: `Your next by your own order (the foreleg you named)`).
Nothing is cut and nothing is wired: no frame, no part.json, no rig and nothing of the game is changed.

  python3 assets-src/mount-destrier/foreleg-look.py sheet          two pages of stills, a page of words, proof/foreleg-look.json
  python3 assets-src/mount-destrier/foreleg-look.py grid <out.png>  the working grid the marks were told on (scratch)

THREE WAYS, each on the six keys of the gallop, the wing folded (what the build lays on every tick of the stage)
and spread (the widest of its beat):
  TODAY   the wing as it is cut (wingcut.py with wing-cut-marks.json; proven here to be the stored frames, byte
          for byte of their pixels);
  LEGS    the same wing with the horse's forelegs laid over it: the wing's frame is emptied where the horse's own
          paint and its dark line lie below the elbow line of the key (foreleg-marks.json, `legs`). No new layer:
          a frame of the same name and place;
  BACK    the wing mirrored about its root and swept back along the flank (foreleg-marks.json, `back`), cut by
          wingcut.py's own steps (its dark line, its shade on the horse), so that no leg is under it.
Each is laid in the rig as the painter lays it (assets-src/rider/rigdraw.py: over the mane, under the cape and the
knight), on the palest and the darkest floor of land 1, at the wide screen's own px a L and at 300 percent.

The sheet sets the three side by side: the script stops with NOT PROVEN unless
  TODAY's frames are the stored ones;
  on every key, state and floor the three stills differ pairwise;
  LEGS differs from TODAY only where the legs' paint is (no pixel further than `legs.reachPx` of the game's from it);
  under LEGS no paint of the wing lies on the legs, and under BACK none lies on the horse's head.
It measures, at the key's own pixels, how much of the forelegs' paint the wing covers, and at the window's
pixels how many pixels of the game the wing changes (what is seen of it beside the cape and the knight).
At the halt, where no leg is under the wing, TODAY and BACK alone are laid (BACK at the gallop alone would flip
the wing at every start and stop), and there too the stills must differ and BACK must leave the head free.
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

MODE = sys.argv[1] if len(sys.argv) > 1 else ''
if MODE not in ('sheet', 'grid') or (MODE == 'grid' and len(sys.argv) < 3):
    sys.exit(__doc__)
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
cutmarks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
M = json.load(open(os.path.join(HERE, 'foreleg-marks.json')))
texts = json.load(open(os.path.join(HERE, 'foreleg-sheet.json')))
closer = json.load(open(os.path.join(RIDER, 'proof', 'closer-built.json')))
part = json.load(open(os.path.join(HERE, 'part.json')))
lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
RIG = rigdraw.RIG
GALLOP, HALT = RIG['gallop'], RIG['halt']
BY = {f['name']: f for f in part['frames']}
OWN = part['size']['px'] / part['size']['L']
dark = lines['edge_dark_rgb']['value']
LINE = (tuple(int(dark[i:i + 2], 16) for i in (1, 3, 5)), lines['edge_dark_L']['value'], lines['edge_dark_inside_L']['value'])
WAYS, STATES, SOLID = ('today', 'legs', 'back'), M['states'], 128
tmp = tempfile.mkdtemp(prefix='foreleg-look-')


def key_rgba(name):
    return np.array(Image.open(os.path.join(HERE, BY[name]['file'])).convert('RGBA'))


HORSES = {k: (key_rgba(f'horse-{k}'), BY[f'horse-{k}']['anchor']) for k in GALLOP + HALT}


def polygon(shape, pts):
    im = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=255)
    return np.array(im) > 0


def on_key(frame, anchor, key):
    """A cut frame set on its horse key's own canvas (the frame and the key share the place of their anchors)."""
    him, ha = HORSES[key]
    out = np.zeros(him.shape, np.uint8)
    ox, oy = round(ha[0] - anchor[0]), round(ha[1] - anchor[1])
    if abs(ha[0] - anchor[0] - ox) > 1e-6 or abs(ha[1] - anchor[1] - oy) > 1e-6:
        sys.exit('NOT PROVEN: a frame does not sit on its key\'s own pixels')
    h, w = frame.shape[:2]
    x0, y0, x1, y1 = max(ox, 0), max(oy, 0), min(ox + w, him.shape[1]), min(oy + h, him.shape[0])
    out[y0:y1, x0:x1] = frame[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    lost = int((frame[..., 3] > 0).sum() - (out[..., 3] > 0).sum())
    return out, lost


# ---------------------------------------------------------------- the three ways, at the key's own pixels
today, _, _ = wingcut.cut(HERE, cutmarks, HORSES, OWN, RIG, LINE)
for st in STATES:
    for k in GALLOP + HALT:
        stored = key_rgba(f'wing-{st}-horse-{k}')
        f, _, a = today[st][k]
        if stored.shape != f.shape or not np.array_equal(stored, f) or [round(v, 2) for v in a] != [round(v, 2) for v in BY[f'wing-{st}-horse-{k}']['anchor']]:
            sys.exit(f'NOT PROVEN: the wing {st} of {k} as cut here is not the stored frame')

# BACK: the same pieces mirrored about their root, by the cut's own steps with the look's marks
plain_pieces = wingcut.pieces_of


def mirrored(here, marks, line):
    out = plain_pieces(here, marks, line)
    for p in out.values():
        w = p['wing'].shape[1]
        p['wing'], p['shape'], p['cast'] = p['wing'][:, ::-1].copy(), p['shape'][:, ::-1].copy(), p['cast'][:, ::-1].copy()
        p['root'] = (w - 1 - p['root'][0], p['root'][1])
    return out


back_marks = copy.deepcopy(cutmarks)
for gait in ('gallop', 'halt'):
    back_marks['gait'][gait] = dict(fromWithersL=M['back'][gait]['fromWithersL'], turnDeg=M['back'][gait]['turnDeg'])
back_marks['turnDeg'] = {s: -v for s, v in cutmarks['turnDeg'].items()}
back_marks['cast']['underL'] = [-cutmarks['cast']['underL'][0], cutmarks['cast']['underL'][1]]
back_marks['canvasPadPx'] = M['back']['canvasPadPx']
wingcut.pieces_of = mirrored
try:
    back, _, _ = wingcut.cut(HERE, back_marks, HORSES, OWN, RIG, LINE)
finally:
    wingcut.pieces_of = plain_pieces

FRAMES, LEGS, measures = {}, {}, []
for k in GALLOP:
    him, ha = HORSES[k]
    edge = key_rgba(f'edge-horse-{k}')
    if edge.shape != him.shape or BY[f'edge-horse-{k}']['anchor'] != ha:
        sys.exit('NOT PROVEN: the horse\'s dark line is not on the key\'s own pixels')
    body = np.maximum(him[..., 3], edge[..., 3]).astype(np.float64) / 255
    LEGS[k] = polygon(him.shape, M['legs']['below'][k])
    leg_a = np.where(LEGS[k], body, 0)
    st_ = RIG['states'][k]
    head = wingcut.head_of(him.shape[:2], ha, OWN, st_, him[..., 3] > SOLID, cutmarks['head']['halfWideL'])
    for st in STATES:
        t, lost = on_key(today[st][k][0], today[st][k][2], k)
        b, lost_b = on_key(back[st][k][0], back[st][k][2], k)
        l = t.copy()
        l[..., 3] = np.round(t[..., 3] * (1 - leg_a))
        l[l[..., 3] == 0] = 0
        FRAMES[('today', st, k)], FRAMES[('legs', st, k)], FRAMES[('back', st, k)] = t, l, b
        legs_paint = LEGS[k] & (him[..., 3] > SOLID)
        row = dict(key=k, state=st, legsPaintPx=int(legs_paint.sum()), paintOffTheKeyPx=dict(today=lost, back=lost_b))
        for way, f in (('today', t), ('legs', l), ('back', b)):
            wing = f[..., 3] > SOLID
            row[way] = dict(wingPx=int(wing.sum()), onTheForelegsPx=int((wing & legs_paint).sum()),
                            forelegsCoveredPct=round(100 * float((wing & legs_paint).sum()) / max(1, int(legs_paint.sum())), 1),
                            onTheHeadPx=int((wing & head).sum()))
        if row['legs']['onTheForelegsPx']:
            sys.exit(f'NOT PROVEN: {k}, {st}: under LEGS the wing still lies on {row["legs"]["onTheForelegsPx"]} px of the legs')
        if row['back']['onTheHeadPx']:
            sys.exit(f'NOT PROVEN: {k}, {st}: under BACK the wing lies on the horse\'s head')
        measures.append(row)

for k in HALT:
    him, ha = HORSES[k]
    head = wingcut.head_of(him.shape[:2], ha, OWN, RIG['states'][k], him[..., 3] > SOLID, cutmarks['head']['halfWideL'])
    for st in STATES:
        t, lost = on_key(today[st][k][0], today[st][k][2], k)
        b, lost_b = on_key(back[st][k][0], back[st][k][2], k)
        FRAMES[('today', st, k)], FRAMES[('back', st, k)] = t, b
        row = dict(key=k, state=st, paintOffTheKeyPx=dict(today=lost, back=lost_b))
        for way, f in (('today', t), ('back', b)):
            row[way] = dict(wingPx=int((f[..., 3] > SOLID).sum()), onTheHeadPx=int(((f[..., 3] > SOLID) & head).sum()))
        if row['back']['onTheHeadPx']:
            sys.exit(f'NOT PROVEN: {k}, {st}: under BACK the wing lies on the horse\'s head')
        measures.append(row)

# the frames as files the rig's layer reads (scratch)
for (way, st, k), f in FRAMES.items():
    path = os.path.join(tmp, f'{way}-{st}-{k}.png')
    Image.fromarray(f, 'RGBA').save(path)
    rigdraw._frames[f'look/{way}-{st}-{k}'] = (path, HORSES[k][1], OWN)


def lay(size, origin, px, key, name):
    """The rig as the painter lays it, the wing's frame `name` over the mane and under the cape and the knight
    (None: the rig alone). Returns the picture and where the rider (cape, knight) is paint."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer
    rider = np.zeros((size[1], size[0]), bool)

    def watched(cv, org, p, n, a, r=0.0):
        plain(cv, org, p, n, a, r)
        if n.startswith('rider/'):
            im = Image.new('RGBA', size, (0, 0, 0, 0))
            plain(im, org, p, n, a, r)
            rider[:] |= np.array(im)[..., 3] > SOLID
        if name and n.startswith('mount-destrier/edge-mane'):
            plain(cv, org, p, name, (0, 0), 0.0)
    rigdraw.layer = watched
    try:
        rigdraw.rig(canvas, origin, px, key, mane=0, tail=0, cape=0, edge=True, hang=key in HALT, cape_edge=not C.BARE)
    finally:
        rigdraw.layer = plain
    return np.array(canvas), rider


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FS, FB, FT = font(17), font(14), font(18, True), font(27, True)
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD, GAP, LABEL = 22, 6, 20
probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))


def wrap(text, f, width):
    out, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if probe.textlength(t, font=f) <= width:
            line = t
        else:
            out.append(line); line = word
    return out + [line]


def num(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


def fill(text, facts):
    for k, v in facts.items():
        text = text.replace('{' + k + '}', str(v))
    if '{' in text:
        sys.exit('NOT PROVEN: a word of the sheet is not filled: ' + text)
    return text


if MODE == 'grid':
    # the working grid: each key at its own pixels, enlarged, the elbow line and the three ways with the wing spread
    T, st = 3, sys.argv[3] if len(sys.argv) > 3 else 'spread'
    cells = []
    for k in GALLOP:
        him, ha = HORSES[k]
        edge = key_rgba(f'edge-horse-{k}')
        row = []
        for way in WAYS:
            c = Image.new('RGBA', (him.shape[1], him.shape[0]), (110, 130, 150, 255))
            c.alpha_composite(Image.fromarray(him, 'RGBA'))
            c.alpha_composite(Image.fromarray(edge, 'RGBA'))
            c.alpha_composite(Image.fromarray(FRAMES[(way, st, k)], 'RGBA'))
            c = c.resize((c.width * T, c.height * T), Image.NEAREST).convert('RGB')
            d = ImageDraw.Draw(c)
            pts = [(x * T, y * T) for x, y in M['legs']['below'][k]]
            d.line(pts + [pts[0]], fill=(0, 255, 255), width=1)
            d.text((4, 4), f'{k} {way} {st}', font=FS, fill=(255, 255, 0))
            row.append(c)
        cells.append(row)
    w, h = max(c.width for r in cells for c in r), max(c.height for r in cells for c in r)
    which = [int(v) - 1 for v in sys.argv[4].split(',')] if len(sys.argv) > 4 else range(len(GALLOP))
    out = Image.new('RGB', (w * 3, h * len(which)), PAPER)
    for j, i in enumerate(which):
        for n, c in enumerate(cells[i]):
            out.paste(c, (n * w, j * h))
    out.save(sys.argv[2])
    shutil.rmtree(tmp)
    sys.exit(0)

# ---------------------------------------------------------------- the stills
wname, px = closer['windows'][M['window']]['name'], closer['windows'][M['window']]['drawnPxPerL']
cutl = M['cutL']
floors = C.build_floors(px)
size, origin = (floors[0][1].shape[1], floors[0][1].shape[0]), floors[0][2]
x0, x1 = int(round(origin[0] - cutl['back'] * px)), int(round(origin[0] + cutl['fore'] * px))
y0, y1 = int(round(origin[1] - cutl['up'] * px)), int(round(origin[1] + cutl['down'] * px))
if x0 < 0 or y0 < 0 or x1 > size[0] or y1 > size[1]:
    sys.exit('NOT PROVEN: the cut leaves the patch')
window = (slice(y0, y1), slice(x0, x1))


def lin(rgb):
    c = rgb.astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


light = sorted((float(lin(f[1][window]).mean()), f[0], f[1]) for f in floors)
picked = (('the palest', light[-1]), ('the darkest', light[0]))
LAID, SEEN = {}, {}
for k in GALLOP + HALT:
    bare, rider = lay(size, origin, px, k, None)
    for st in STATES:
        for way in WAYS:
            if (way, st, k) not in FRAMES:
                continue
            pic, _ = lay(size, origin, px, k, f'look/{way}-{st}-{k}')
            LAID[(way, st, k)] = pic
            changed = np.abs(pic.astype(int) - bare.astype(int)).max(-1) > 0
            SEEN[(way, st, k)] = int(changed.sum())
reach = M['legs']['reachPx']
CELLS = {}
for which, (lum, fname, floor) in picked:
    ground = C.shadow(floor.astype(float), origin, px)
    for k in GALLOP:
        for st in STATES:
            s = {way: C.over(ground.astype(float), LAID[(way, st, k)])[window] for way in WAYS}
            for a, b in (('today', 'legs'), ('today', 'back'), ('legs', 'back')):
                if np.array_equal(s[a], s[b]):
                    sys.exit(f'NOT PROVEN: {fname}, {k}, {st}: the still {a} equals the still {b}')
            # LEGS differs from TODAY only about the legs' paint
            d = np.abs(s['today'].astype(int) - s['legs'].astype(int)).max(-1) > 0
            him, ha = HORSES[k]
            legs = Image.new('RGBA', size, (0, 0, 0, 0))
            lp = os.path.join(tmp, f'legmask-{k}.png')
            if not os.path.exists(lp):
                mask = np.zeros(him.shape, np.uint8)
                mask[..., 3] = np.where(LEGS[k], np.maximum(him[..., 3], key_rgba(f'edge-horse-{k}')[..., 3]), 0)
                mask[..., :3] = 255
                Image.fromarray(mask, 'RGBA').save(lp)
                rigdraw._frames[f'look/legmask-{k}'] = (lp, ha, OWN)
            rigdraw.layer(legs, origin, px, f'look/legmask-{k}', (0, 0), 0.0)
            near = ndimage.binary_dilation(np.array(legs)[..., 3] > 0, iterations=reach)[window]
            if (d & ~near).any():
                sys.exit(f'NOT PROVEN: {fname}, {k}, {st}: LEGS differs from TODAY {int((d & ~near).sum())} px away from the legs')
            for way in WAYS:
                CELLS[(which, way, st, k)] = s[way]
    for k in HALT:
        for st in STATES:
            s = {way: C.over(ground.astype(float), LAID[(way, st, k)])[window] for way in ('today', 'back')}
            if np.array_equal(s['today'], s['back']):
                sys.exit(f'NOT PROVEN: {fname}, {k}, {st}: the still today equals the still back')
            for way in s:
                CELLS[(which, way, st, k)] = s[way]

by = {(m['key'], m['state']): m for m in measures}
for m in measures:
    for way in WAYS:
        if way in m:
            m[way]['pixelsOfTheGameTheWingChanges'] = SEEN[(way, m['state'], m['key'])]


def span(way, field, st):
    v = [by[(k, st)][way][field] for k in GALLOP]
    return num(min(v)) if min(v) == max(v) else f'{num(min(v))} to {num(max(v))}'


FACTS = dict(window=wname, px=num(px), times=M['times'] * 100, keys=len(GALLOP), reach=reach)
for st in STATES:
    for way in WAYS:
        FACTS[f'{way}_{st}_cover'] = span(way, 'forelegsCoveredPct', st)
        FACTS[f'{way}_{st}_seen'] = span(way, 'pixelsOfTheGameTheWingChanges', st)


def strip(cells):
    w = sum(im.width for _, im in cells) + GAP * (len(cells) - 1)
    h = LABEL + max(im.height for _, im in cells)
    out = Image.new('RGB', (w, h), PAPER)
    d = ImageDraw.Draw(out)
    x = 0
    for label, im in cells:
        d.text((x, 1), label, font=FS, fill=INK)
        out.paste(im, (x, LABEL))
        x += im.width + GAP
    return out


def page(which, fname):
    blocks = [('title', fill(texts['title'], dict(FACTS, which=which, floor=fname)))]
    for t in texts['intro']:
        blocks.append(('text', fill(t, FACTS)))
    for st in STATES:
        blocks.append(('gap', 8))
        blocks.append(('head', fill(texts['states'][st], FACTS)))
        for way in WAYS:
            blocks.append(('text', fill(texts['ways'][way], dict(FACTS, cover=FACTS[f'{way}_{st}_cover']))))
            blocks.append(('image', strip([(k, Image.fromarray(CELLS[(which, way, st, k)], 'RGB')) for k in GALLOP])))
    c = M['closeL']
    bx = (int(round((cutl['back'] + c[0]) * px)), int(round((cutl['up'] + c[1]) * px)), int(round((cutl['back'] + c[2]) * px)), int(round((cutl['up'] + c[3]) * px)))
    for st in STATES:
        blocks.append(('gap', 8))
        blocks.append(('head', fill(texts['big'], dict(FACTS, state=st))))
        for k in M['closeKeys']:
            cells = []
            for way in WAYS:
                im = Image.fromarray(CELLS[(which, way, st, k)], 'RGB').crop(bx)
                cells.append((f'{texts["names"][way]}, {k}', im.resize((im.width * M['times'], im.height * M['times']), Image.NEAREST)))
            blocks.append(('image', strip(cells)))
    blocks.append(('gap', 8))
    blocks.append(('head', fill(texts['halt'], FACTS)))
    for way in ('today', 'back'):
        blocks.append(('image', strip([(f'{texts["names"][way]}, {k}, {st}', Image.fromarray(CELLS[(which, way, st, k)], 'RGB')) for st in STATES for k in HALT])))
    blocks.append(('gap', 8))
    blocks.append(('dim', STATUS))
    return blocks, f'Dusk Knight - The wing and the forelegs at the gallop LOOK, {wname}, {which} floor of land 1'


def words():
    blocks = [('title', texts['wordsTitle'])]
    for t in texts['wordsIntro']:
        blocks.append(('text', fill(t, FACTS)))
        blocks.append(('gap', 6))
    for head, rows in texts['foot']:
        blocks.append(('gap', 10))
        blocks.append(('head', fill(head, FACTS)))
        for t in rows:
            blocks.append(('bullet', fill(t, FACTS)))
    blocks.append(('gap', 12))
    blocks.append(('dim', STATUS))
    return blocks, 'Dusk Knight - The wing and the forelegs at the gallop LOOK, the words, what was measured and the faults'


def render(blocks, least=0):
    width = max([2 * PAD + b[1].width for b in blocks if b[0] == 'image'] + [least])
    body = width - 2 * PAD
    rows = []
    for kind, thing in blocks:
        if kind == 'title':
            rows += [(FT, GOLD, l, 38) for l in wrap(thing, FT, body)]
        elif kind == 'head':
            rows += [(FB, GOLD, l, 26) for l in wrap(thing, FB, body)]
        elif kind in ('text', 'dim'):
            rows += [(F, INK if kind == 'text' else DIM, l, 23) for l in wrap(thing, F, body)]
        elif kind == 'bullet':
            rows += [(F, INK, ('- ' if n == 0 else '  ') + l, 23) for n, l in enumerate(wrap(thing, F, body - 24))]
        elif kind == 'gap':
            rows.append((None, None, None, thing))
        else:
            rows.append(('image', None, thing, thing.height + 8))
    im = Image.new('RGB', (width, 2 * PAD + sum(r[3] for r in rows)), PAPER)
    d = ImageDraw.Draw(im)
    y = PAD
    for f, colour, thing, step in rows:
        if f == 'image':
            im.paste(thing, (PAD, y))
        elif f is not None:
            d.text((PAD, y), thing, font=f, fill=colour)
        y += step
    return im


PROOF = os.path.join(HERE, 'proof')
for old in os.listdir(PROOF):
    if old.startswith('Dusk Knight - The wing and the forelegs at the gallop LOOK'):
        _removes_nothing(os.path.join(PROOF, old))
pages = []
todo = [(page(which, f[1]), 'jpg') for which, f in picked] + [(words(), 'png')]
for (blocks, title), ext in todo:
    im = render(blocks, 1900 if ext == 'png' else 0)
    name = f'{title} - {im.width}x{im.height}.{ext}'
    path = os.path.join(tmp, 'page.' + ext)
    im.save(path, quality=QUALITY) if ext == 'jpg' else im.save(path, optimize=True)
    size_b = os.path.getsize(path)
    if size_b >= MOST:
        sys.exit(f'NOT PROVEN: {name} is {size_b} bytes')
    shutil.move(path, os.path.join(PROOF, name))
    pages.append(dict(file='proof/' + name, bytes=size_b))
    print(size_b, name)
out = dict(
    note=("MADE BY assets-src/mount-destrier/foreleg-look.py: A LOOK, nothing cut, nothing wired. MEASURED at the horse key's own pixels: how much of the "
          "forelegs' paint (the horse's paint below the key's elbow line, foreleg-marks.json) the wing covers on each key of the gallop, three ways; and, laid in the "
          "rig at the window's px a L, how many pixels of the game the wing changes (what is seen of it beside the cape and the knight)."),
    status=STATUS, window=wname, pxPerL=px, floors={which: dict(patch=f[1], meanLight=round(f[0], 4)) for which, f in picked},
    marks=dict(legs=M['legs'], back=M['back']), measures=measures, pages=pages)
json.dump(out, open(os.path.join(PROOF, 'foreleg-look.json'), 'w'), indent=1)
open(os.path.join(PROOF, 'foreleg-look.json'), 'a').write('\n')
shutil.rmtree(tmp)
print(json.dumps(FACTS))
