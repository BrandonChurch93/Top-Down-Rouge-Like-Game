#!/usr/bin/env python3
"""A LOOK FOR ONE RULING: THE SHADE UNDER THE WING, AS THE LOOK LAID IT AND HELD AT THE HORSE'S OWN DARKEST TONE (the
lead, Dec 7, 2026, 4:25 AM MT: `show the halt at true size on the palest floor with the shade as in the look and at
that cap, and cut the one that does not read as a hole`).

  python3 assets-src/mount-destrier/wing-shade-look.py "<the painter's verdict, a line>"

Both ways are the cut as it stands (wingcut.py with wing-cut-marks.json); AT THE CAP is proven to equal the stored
frames, AS IN THE LOOK is the same cut with the cap left off (wingcut.cut, `cap=False`). No frame of wing/, no
part.json and nothing of src/ is written. A cell: the rig laid by a script as the painter lays it
(assets-src/rider/rigdraw.py), the wing's frame over the mane and under the cape and the knight, on the palest floor
of land 1 at the window's own px a L (assets-src/rider/proof/closer-built.json). The picks and the words:
wing-shade-look.json. The script stops with NOT PROVEN unless every pair of cells differs.
"""
import importlib.util, json, os, shutil, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont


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

if len(sys.argv) < 2:
    sys.exit(__doc__)
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
cutmarks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
M = json.load(open(os.path.join(HERE, 'wing-shade-look.json')))
closer = json.load(open(os.path.join(RIDER, 'proof', 'closer-built.json')))
part = json.load(open(os.path.join(HERE, 'part.json')))
lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
RIG = rigdraw.RIG
BY = {f['name']: f for f in part['frames']}
OWN = part['size']['px'] / part['size']['L']
dark = lines['edge_dark_rgb']['value']
LINE = (tuple(int(dark[i:i + 2], 16) for i in (1, 3, 5)), lines['edge_dark_L']['value'], lines['edge_dark_inside_L']['value'])
KEYS, STATES, WAYS = M['keys'], M['states'], ['look', 'cap']
tmp = tempfile.mkdtemp(prefix='wing-shade-look-')


def key_rgba(name):
    return np.array(Image.open(os.path.join(HERE, BY[name]['file'])).convert('RGBA'))


HORSES = {k: (key_rgba(f'horse-{k}'), BY[f'horse-{k}']['anchor']) for k in KEYS}
GOT = {'cap': wingcut.cut(HERE, cutmarks, HORSES, OWN, RIG, LINE), 'look': wingcut.cut(HERE, cutmarks, HORSES, OWN, RIG, LINE, cap=False)}
for s in STATES:
    for k in KEYS:
        stored, (f, _, a) = key_rgba(f'wing-{s}-horse-{k}'), GOT['cap'][0][s][k]
        if stored.shape != f.shape or not np.array_equal(stored, f):
            sys.exit(f'NOT PROVEN: the wing {s} of {k} as cut here is not the stored frame')
        for way in WAYS:
            f, _, anchor = GOT[way][0][s][k]
            path = os.path.join(tmp, f'{way}-{s}-{k}.png')
            Image.fromarray(f, 'RGBA').save(path)
            rigdraw._frames[f'look/{way}-{s}-{k}'] = (path, anchor, OWN)


def lay(size, origin, px, key, name):
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer

    def watched(cv, org, p, n, a, r=0.0):
        plain(cv, org, p, n, a, r)
        if n.startswith('mount-destrier/edge-mane'):
            plain(cv, org, p, name, (0, 0), 0.0)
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


def cut_of(box, origin, px):
    return (slice(int(round(origin[1] + box[1] * px)), int(round(origin[1] + box[3] * px))), slice(int(round(origin[0] + box[0] * px)), int(round(origin[0] + box[2] * px))))


CELLS, WIN = {}, {}
for wkey in M['windows']:
    win = closer['windows'][wkey]
    px = win['drawnPxPerL']
    floors = C.build_floors(px)
    size, origin = (floors[0][1].shape[1], floors[0][1].shape[0]), floors[0][2]
    window = cut_of(M['boxL'], origin, px)
    if window[0].start < 0 or window[1].start < 0 or window[0].stop > size[1] or window[1].stop > size[0]:
        sys.exit('NOT PROVEN: the cut leaves the patch')
    _, fname, floor = max(((float(lin(f[1][window]).mean()), f[0], f[1]) for f in floors), key=lambda t: t[0])
    ground = C.shadow(floor.astype(float), origin, px)
    for s in STATES:
        for k in KEYS:
            for way in WAYS:
                CELLS[(wkey, s, k, way)] = C.over(ground.astype(float), lay(size, origin, px, k, f'look/{way}-{s}-{k}'))
            if np.array_equal(CELLS[(wkey, s, k, 'look')][window], CELLS[(wkey, s, k, 'cap')][window]):
                sys.exit(f'NOT PROVEN: {wkey} {s} {k}: the two cells are equal')
    WIN[wkey] = dict(name=win['name'], px=px, piece=fname, origin=origin)


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FS, FB, FT = font(17), font(14), font(18, True), font(25, True)
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD, GAP = 22, 8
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


def fill(text, got):
    for k, v in got.items():
        text = text.replace('{' + k + '}', str(v))
    if '{' in text:
        sys.exit('NOT PROVEN: a word of the sheet is not filled: ' + text)
    return text


T = M['times']
span = lambda box, r: [s.stop - s.start for s in cut_of(box, r['origin'], r['px'])]
COL = max(max(span(M['closeBoxL'], r)[1] * T, len(KEYS) * (span(M['boxL'], r)[1] + GAP) - GAP) for r in WIN.values())
WIDTH = 2 * PAD + len(WAYS) * COL + GAP
BODY = WIDTH - 2 * PAD
rows = []


def say(text, f, colour, step):
    for l in wrap(text, f, BODY):
        rows.append(('text', (f, colour, l), step))


m_cap, m_look = GOT['cap'][1], GOT['look'][1]
one = m_cap[STATES[0]][KEYS[0]]
say(M['title'], FT, GOLD, 36)
for t in M['intro']:
    say(fill(t, dict(floor=num(one['shadeFloorTone']), dark=num(float(wingcut.tone_of(np.array(LINE[0]) / 255)) * 255))), F, INK, 23)
for wkey in M['windows']:
    r = WIN[wkey]
    rows.append(('gap', None, 14))
    say(fill(M['window'], dict(name=r['name'].upper(), px=num(r['px']), piece=r['piece'])), FT, GOLD, 36)
    for n, f, colour, step in ((0, FB, GOLD, 24), (1, FS, INK, 18)):
        rows.append(('heads', (n, f, colour, step), step * max(len(wrap(M['ways'][w][n], f, COL)) for w in WAYS)))
    tc, bc = cut_of(M['boxL'], r['origin'], r['px']), cut_of(M['closeBoxL'], r['origin'], r['px'])
    for s in STATES:
        rows.append(('gap', None, 8))
        say(fill(M['row'], dict(state=s.upper(), times=T * 100, under=', '.join(str(m_look[s][k]['shadeUnderTheFloorPx']) for k in KEYS),
                                capped=', '.join(str(m_cap[s][k]['shadeUnderTheFloorPx']) for k in KEYS))), FS, INK, 19)
        cells = []
        for way in WAYS:
            pair = np.concatenate([np.concatenate([CELLS[(wkey, s, k, way)][tc], np.full((tc[0].stop - tc[0].start, GAP, 3), PAPER, np.uint8)], 1) for k in KEYS], 1)[:, :-GAP]
            cells.append(Image.fromarray(pair.astype(np.uint8), 'RGB'))
        rows.append(('band', cells, cells[0].height))
        cells = []
        for way in WAYS:
            im = Image.fromarray(CELLS[(wkey, s, KEYS[0], way)][bc].astype(np.uint8), 'RGB')
            cells.append(im.resize((im.width * T, im.height * T), Image.NEAREST))
        rows.append(('band', cells, cells[0].height))
rows.append(('gap', None, 12))
for t in M['foot']:
    say(fill(t, dict(verdict=sys.argv[1])), F, INK, 23)
    rows.append(('gap', None, 6))
say(STATUS, FS, DIM, 20)

height = 2 * PAD + sum(h + (GAP if kind == 'band' else 0) for kind, _, h in rows)
sheet = Image.new('RGB', (WIDTH, height), PAPER)
d = ImageDraw.Draw(sheet)
y = PAD
for kind, thing, h in rows:
    if kind == 'text':
        f, colour, l = thing
        d.text((PAD, y), l, font=f, fill=colour)
    elif kind == 'heads':
        n, f, colour, step = thing
        for i, w in enumerate(WAYS):
            for j, l in enumerate(wrap(M['ways'][w][n], f, COL)):
                d.text((PAD + i * (COL + GAP), y + j * step), l, font=f, fill=colour)
    elif kind == 'band':
        for i, im in enumerate(thing):
            if im.width > COL:
                sys.exit('NOT PROVEN: a picture is wider than its column')
            sheet.paste(im, (PAD + i * (COL + GAP), y))
        y += GAP
    y += h

proof = os.path.join(HERE, 'proof')
PREFIX = 'Dusk Knight - The shade under the wing at the halt'
for old in os.listdir(proof):
    if old.startswith(PREFIX):
        _removes_nothing(os.path.join(proof, old))
name = f'{PREFIX}, as in the look and at the cap, palest floor, true size and {T * 100} percent - {sheet.width}x{sheet.height}.jpg'
path = os.path.join(proof, name)
sheet.save(path, quality=QUALITY)
size_b = os.path.getsize(path)
if size_b >= MOST:
    _removes_nothing(path)
    sys.exit(f'NOT PROVEN: the sheet is {size_b} B, {MOST} B or more')
shutil.rmtree(tmp)
print(name, size_b)
