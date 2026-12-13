#!/usr/bin/env python3
"""A LOOK, NOTHING CUT, NOTHING WIRED, NO TAKE: THE FOLDED WING TOLD FROM A SADDLE CLOTH AT TRUE SIZE (the lead, Dec 7,
2026, 3:45 AM MT: `ONE ROW AFTER THE FILM, a look and nothing cut: the fault you name yourself, that folded at true
size it reads as a second saddle cloth. Two ways to tell wing from cloth at true size, on the computer and the upright
phone, palest and darkest floor (my guesses, yours may be better: a darker line where the wing meets the flank; the
feather tips cut as a broken edge and not as a hem). Say which you would cut.`).

  python3 assets-src/mount-destrier/wing-cloth-look.py sheet            the sheet under proof/ and proof/wing-cloth-look.json
  python3 assets-src/mount-destrier/wing-cloth-look.py grid <out.png>   the ways enlarged, for the painter's eye

TODAY is the cut as it stands (wingcut.py with wing-cut-marks.json; proven here to equal the stored frames). Each
other way is the same cut with the marks of wing-cloth-marks.json laid over those of the cut, for the folded wing
alone: LINE (a darker, wider shade where the wing meets the flank), TIPS (the take's half-open piece drawn smaller,
its feather tips apart), PALE (the wing's own shade taken down). No frame of wing/, no part.json and nothing of src/
is written. A cell: the rig laid by a script as the painter lays it (assets-src/rider/rigdraw.py), the wing's frame
over the mane and under the cape and the knight, on the palest and on the darkest floor of land 1 at the window's
own px a L (assets-src/rider/proof/closer-built.json).
The script stops with NOT PROVEN unless TODAY's frames are the stored ones and, on every key, window and floor,
every way's cell differs from the cell without the wing and from every other way's.
"""
import copy, importlib.util, json, os, shutil, sys, tempfile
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

MODE = sys.argv[1] if len(sys.argv) > 1 else ''
if MODE not in ('sheet', 'grid') or (MODE == 'grid' and len(sys.argv) < 3):
    sys.exit(__doc__)
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
cutmarks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
if 'from' in cutmarks:
    sys.exit('THIS LOOK WAS MADE OVER THE CUT f633fb0d (the sheet stands at c99875a6). The lead ruled on it on Dec 7, 2026, 4:25 AM MT '
             '(`CUT ALL THREE`) and the cut now holds that way: its marks are no longer the ones this look lays its ways over. '
             'To make the sheet again, run this script on the tree of c99875a6.')
M = json.load(open(os.path.join(HERE, 'wing-cloth-marks.json')))
closer = json.load(open(os.path.join(RIDER, 'proof', 'closer-built.json')))
part = json.load(open(os.path.join(HERE, 'part.json')))
lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
RIG = rigdraw.RIG
BY = {f['name']: f for f in part['frames']}
OWN = part['size']['px'] / part['size']['L']
dark = lines['edge_dark_rgb']['value']
LINE = (tuple(int(dark[i:i + 2], 16) for i in (1, 3, 5)), lines['edge_dark_L']['value'], lines['edge_dark_inside_L']['value'])
REST = cutmarks['game']['rest']
KEYS, WAYS = M['keys'], ['today'] + list(M['ways'])
tmp = tempfile.mkdtemp(prefix='wing-cloth-look-')


def key_rgba(name):
    return np.array(Image.open(os.path.join(HERE, BY[name]['file'])).convert('RGBA'))


HORSES = {k: (key_rgba(f'horse-{k}'), BY[f'horse-{k}']['anchor']) for k in KEYS}

# ---------------------------------------------------------------- the ways, at the key's own pixels
today, _, _ = wingcut.cut(HERE, cutmarks, HORSES, OWN, RIG, LINE)
for k in KEYS:
    stored, (f, _, a) = key_rgba(f'wing-{REST}-horse-{k}'), today[REST][k]
    if stored.shape != f.shape or not np.array_equal(stored, f) or [round(v, 2) for v in a] != [round(v, 2) for v in BY[f'wing-{REST}-horse-{k}']['anchor']]:
        sys.exit(f'NOT PROVEN: the wing {REST} of {k} as cut here is not the stored frame')
FRAMES = {('today', k): today[REST][k] for k in KEYS}
plain_pieces = wingcut.pieces_of
for way, w in M['ways'].items():
    marks = copy.deepcopy(cutmarks)
    for name in ('cast', 'form'):
        if name in w:
            marks[name] = w[name]
    if 'piece' in w:
        # the folded wing is another piece of the take, drawn smaller and turned
        marks['share'][w['piece']] = w['share']
        marks['turnDeg'][REST] = w['turnDeg']
        wingcut.pieces_of = lambda here, m, line, piece=w['piece']: {REST: plain_pieces(here, m, line)[piece]}
    try:
        got, _, _ = wingcut.cut(HERE, marks, HORSES, OWN, RIG, LINE)
    finally:
        wingcut.pieces_of = plain_pieces
    for k in KEYS:
        FRAMES[(way, k)] = got[REST][k]
for (way, k), (f, _, anchor) in FRAMES.items():
    path = os.path.join(tmp, f'{way}-{k}.png')
    Image.fromarray(f, 'RGBA').save(path)
    rigdraw._frames[f'look/{way}-{k}'] = (path, anchor, OWN)


def lay(size, origin, px, key, name):
    """The rig as the painter lays it, the wing's frame `name` over the mane and under the cape and the knight (None: no wing)."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer

    def watched(cv, org, p, n, a, r=0.0):
        plain(cv, org, p, n, a, r)
        if name and n.startswith('mount-destrier/edge-mane'):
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


# ---------------------------------------------------------------- the cells
CELLS, facts = {}, dict(note='MADE BY assets-src/mount-destrier/wing-cloth-look.py. A LOOK laid by a script, not the game: the folded wing as cut (today) beside ways to tell it from a saddle cloth. Nothing is cut, nothing wired.',
                        status=STATUS, ways={w: M['ways'].get(w, 'the cut as it stands') for w in WAYS}, windows={})
for wkey in (M['windows'] if MODE == 'sheet' else M['windows'][:1]):
    win = closer['windows'][wkey]
    px = win['drawnPxPerL']
    floors = C.build_floors(px)
    size, origin = (floors[0][1].shape[1], floors[0][1].shape[0]), floors[0][2]
    window = cut_of(M['boxL'], origin, px)
    if window[0].start < 0 or window[1].start < 0 or window[0].stop > size[1] or window[1].stop > size[0]:
        sys.exit('NOT PROVEN: the cut leaves the patch')
    light = sorted(((float(lin(f[1][window]).mean()), f[0], f[1]) for f in floors), key=lambda t: t[0])
    rec = dict(name=win['name'], pxPerL=px, floors={})
    laid = {(way, k): lay(size, origin, px, k, f'look/{way}-{k}' if way else None) for k in KEYS for way in [None] + WAYS}
    for word, (_, fname, floor) in (('the palest', light[-1]), ('the darkest', light[0])):
        ground = C.shadow(floor.astype(float), origin, px)
        rows = {}
        for k in KEYS:
            got = {way: C.over(ground.astype(float), laid[(way, k)]) for way in [None] + WAYS}
            names = list(got)
            for i, a in enumerate(names):
                for b in names[i + 1:]:
                    if np.array_equal(got[a][window], got[b][window]):
                        sys.exit(f'NOT PROVEN: {wkey} {word} {k}: the cell {a} equals the cell {b}')
            for way in WAYS:
                CELLS[(wkey, word, k, way)] = got[way]
            rows[k] = {way: dict(pixelsTheWingChanges=int((np.abs(got[way].astype(int) - got[None].astype(int)).max(-1) > 0).sum()),
                                 pixelsChangedAgainstToday=int((np.abs(got[way].astype(int) - got['today'].astype(int)).max(-1) > 0).sum())) for way in WAYS}
        rec['floors'][word] = dict(piece=fname, keys=rows)
    rec['origin'], rec['size'] = [float(origin[0]), float(origin[1])], list(size)
    facts['windows'][wkey] = rec

if MODE == 'grid':
    wkey, t = M['windows'][0], M['times']
    r = facts['windows'][wkey]
    c = cut_of(M['closeBoxL'], r['origin'], r['pxPerL'])
    rows = [np.concatenate([CELLS[(wkey, word, k, way)][c] for way in WAYS], 1) for word in ('the palest', 'the darkest') for k in KEYS]
    im = Image.fromarray(np.concatenate(rows, 0).astype(np.uint8), 'RGB')
    big = im.resize((im.width * t, im.height * t), Image.NEAREST)
    true = np.concatenate([np.concatenate([CELLS[(wkey, word, k, way)][cut_of(M['boxL'], r['origin'], r['pxPerL'])] for way in WAYS], 1) for word in ('the palest', 'the darkest') for k in KEYS], 0)
    out = Image.new('RGB', (max(big.width, true.shape[1]), big.height + true.shape[0]), (24, 22, 28))
    out.paste(Image.fromarray(true.astype(np.uint8), 'RGB'), (0, 0))
    out.paste(big, (0, true.shape[0]))
    out.save(sys.argv[2])
    shutil.rmtree(tmp)
    sys.exit(0)

# ---------------------------------------------------------------- the sheet
texts = json.load(open(os.path.join(HERE, 'wing-cloth-sheet.json')))


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FS, FB, FT = font(17), font(14), font(18, True), font(27, True)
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
last = facts['windows'][M['windows'][-1]]
big_w = max(cut_of(M['closeBoxL'], r['origin'], r['pxPerL'])[1].stop - cut_of(M['closeBoxL'], r['origin'], r['pxPerL'])[1].start for r in facts['windows'].values()) * T
true_w = max(cut_of(M['boxL'], r['origin'], r['pxPerL'])[1].stop - cut_of(M['boxL'], r['origin'], r['pxPerL'])[1].start for r in facts['windows'].values())
COL = max(big_w, 2 * true_w + GAP)
WIDTH = 2 * PAD + len(WAYS) * COL + (len(WAYS) - 1) * GAP
BODY = WIDTH - 2 * PAD
rows = []          # (kind, thing, height)


def say(text, f, colour, step):
    for l in wrap(text, f, BODY):
        rows.append(('text', (f, colour, l), step))


def heads():
    for n, f, colour, step in ((0, FB, GOLD, 24), (1, FS, INK, 18)):
        most = max(len(wrap(texts['ways'][w][n], f, COL)) for w in WAYS)
        for w in WAYS:
            if n == 0 and probe.textlength(texts['ways'][w][0], font=f) > COL:
                sys.exit('NOT PROVEN: a way\'s name is wider than its column')
        rows.append(('heads', (n, f, colour, step), most * step))


def band(cells, h):
    """One picture a way, each set at the left of its column."""
    rows.append(('band', cells, h))


say(fill(texts['title'], dict(times=T * 100)), FT, GOLD, 38)
for t in texts['intro']:
    say(t, F, INK, 23)
for wkey in M['windows']:
    r = facts['windows'][wkey]
    rows.append(('gap', None, 14))
    say(fill(texts['window'], dict(name=r['name'].upper(), px=num(r['pxPerL']))), FT, GOLD, 38)
    heads()
    tc, bc = cut_of(M['boxL'], r['origin'], r['pxPerL']), cut_of(M['closeBoxL'], r['origin'], r['pxPerL'])
    for word, fl in r['floors'].items():
        rows.append(('gap', None, 8))
        say(fill(texts['floor'], dict(word=word.upper(), piece=fl['piece'], times=T * 100, close=' and '.join(texts['keys'][k] for k in M['close'][word]))), FB, INK, 26)
        cells = []
        for way in WAYS:
            pair = np.concatenate([np.concatenate([CELLS[(wkey, word, k, way)][tc], np.full((tc[0].stop - tc[0].start, GAP, 3), PAPER, np.uint8)], 1) for k in KEYS], 1)[:, :-GAP]
            cells.append(Image.fromarray(pair.astype(np.uint8), 'RGB'))
        band(cells, cells[0].height)
        for k in M['close'][word]:
            cells = []
            for way in WAYS:
                im = Image.fromarray(CELLS[(wkey, word, k, way)][bc].astype(np.uint8), 'RGB')
                cells.append(im.resize((im.width * T, im.height * T), Image.NEAREST))
            band(cells, cells[0].height)
rows.append(('gap', None, 12))
for t in texts['foot']:
    say(t, F, INK, 23)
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
            for j, l in enumerate(wrap(texts['ways'][w][n], f, COL)):
                d.text((PAD + i * (COL + GAP), y + j * step), l, font=f, fill=colour)
    elif kind == 'band':
        for i, im in enumerate(thing):
            if im.width > COL:
                sys.exit('NOT PROVEN: a picture is wider than its column')
            sheet.paste(im, (PAD + i * (COL + GAP), y))
        y += GAP
    y += h

proof = os.path.join(HERE, 'proof')
PREFIX = 'Dusk Knight - The folded wing told from a saddle cloth'
for old in os.listdir(proof):
    if old.startswith(PREFIX):
        _removes_nothing(os.path.join(proof, old))
name = f'{PREFIX}, a LOOK, five ways at true size and {T * 100} percent, wide screen and upright phone - {sheet.width}x{sheet.height}.jpg'
path = os.path.join(proof, name)
sheet.save(path, quality=QUALITY)
size_b = os.path.getsize(path)
if size_b >= MOST:
    _removes_nothing(path)
    sys.exit(f'NOT PROVEN: the sheet is {size_b} B, {MOST} B or more')
facts['sheet'] = dict(file='proof/' + name, bytes=size_b, quality=QUALITY)
json.dump(facts, open(os.path.join(proof, 'wing-cloth-look.json'), 'w'), indent=1)
shutil.rmtree(tmp)
print(name, size_b)
