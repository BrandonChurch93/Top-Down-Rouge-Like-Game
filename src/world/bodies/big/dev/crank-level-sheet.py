#!/usr/bin/env python3
"""The Quarrelmaster's handle on the LEVEL layer, cut again: BEFORE beside AFTER, the source and the game's own stills.

Run: python3 src/world/bodies/big/dev/crank-level-sheet.py <strips> <stills before> <stills after> <before sha> <code sha> <main sha> <pack before, in words> <pack after, in words> <out folder>

<strips>          one folder or several, comma separated, each with the CRANK-STRIP.json of dev/crank-strip.mjs and
                  the rides it names (a folder a window: `--window`).
<stills before>   the folder of the game's own stills (tools/view.mjs: the build of the tree opened in the game's
<stills after>    page, the ride loaded and stepped there, the canvas read) of a build that holds the pack of land 1
                  BEFORE the cut, and of one that holds it AFTER. This script takes no still: a still it needs
                  and a folder lacks stops it (the two builds differ by the pack alone, which the caller lays).
<before sha>      the commit whose pictures of the turn are the source's BEFORE (read by `git show`, no file written).
THREE SHEETS. (1) THE SOURCE, each pixel TIMES_SOURCE times (nearest) on grey: the places of the turn of the level
layer of both forms, as they lay at <before sha> and as they lie in the tree. (2), (3) THE GAME, a sheet a window:
the first window of the Crank Wind the rides hold in which every picture of the level layer's turn shows on a tick
where the code names it with the count handed and without it alike; of it the first tick of each picture, BEFORE
over AFTER, at true size, and THE HANDLE'S CORNER of the same stills with each pixel TIMES times (nearest). The
corner is read of the stills, not typed: the box, from his feet, round every pixel that differs between the two
stills by more than STRONG of 255 in a colour on any tick shown, and a margin (the pack's sheet is packed anew
with the changed pictures, so its other pixels differ faintly too: the count of all that differ is written beside
the count of those that differ strongly). Nothing is laid over a cell: what the game draws over him stays. Reads
no clock and no random number; no number of the game is typed (the ticks are read of the strip's table by the
layers' book, the source's box is the box of what the turn moves, the cell is this sheet's, in L of the rules' own
view).
"""
import hashlib, io, json, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

strips, before, after, old, code, main, pack_before, pack_after, out = sys.argv[1:10]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
BOOK = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'layers.json')))['parts']
TIMES, TIMES_SOURCE = 6, 4
STRONG, MARGIN = 48, 10                 # this sheet's picks: what differs strongly, of 255; the corner's margin in the still's pixels
CELL = (-1.55, -2.35, 1.55, 0.75)      # the body's box round his feet, in L: left, top, right, bottom
WORDS = {'wide': 'the computer (wide window)', 'phoneUpright': 'the upright phone'}
NAMES = {'wide': 'computer', 'phoneUpright': 'upright phone'}
windows = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
GROUND, INK, PALE = (24, 24, 28), (255, 255, 255), (200, 200, 205)

def font(size, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), '/usr/share/fonts/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()
F, FB, FS = font(15), font(15, True), font(13)

def box(row, size, rect):
    """A box given in L round his feet, in the still's pixels, by the rules' own view of that tick."""
    v, (w, h) = row['view'], size
    fx = (row['body']['x'] - (v['x'] - v['w'] / 2)) / v['w'] * w
    fy = (row['body']['y'] - (v['y'] - v['h'] / 2)) / v['h'] * h
    sx, sy = w / v['w'], h / v['h']
    x0, y0 = round(fx + rect[0] * sx), round(fy + rect[1] * sy)
    return (x0, y0, x0 + round((rect[2] - rect[0]) * sx), y0 + round((rect[3] - rect[1]) * sy))

def still(folder, replay, step, window):
    name = '%s-s%d-%s.png' % (os.path.basename(replay)[:-len('.json')], step, window)
    path = os.path.join(folder, name)
    if not os.path.exists(path): sys.exit('STOPPED, no sheet written: %s holds no %s' % (folder, name))
    return path

def differing(a, b):
    return sum(1 for p in ImageChops.difference(a.convert('RGBA'), b.convert('RGBA')).getdata() if max(p))

def strong(a, b):
    """Where two stills differ by more than STRONG in a colour: the count, and the box."""
    r, g, bl = ImageChops.difference(a, b).split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), bl).point(lambda v: 255 if v > STRONG else 0)
    return m.histogram()[255], m.getbbox()

def laid(paras, bands, name, facts):
    """The words over the bands, one sheet; JPEG, kept under the limit of a proof picture."""
    W = max(b.width for b in bands) + 16
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = []
    for t, f in paras:
        line = ''
        for word in t.split(' '):
            if line and probe.textlength(line + ' ' + word, font=f) > W - 16: lines.append((line, f)); line = word
            else: line = (line + ' ' + word) if line else word
        lines.append((line, f))
    top = 10 + 22 * len(lines) + 8
    sheet = Image.new('RGB', (W, top + sum(b.height + 12 for b in bands)), GROUND)
    d = ImageDraw.Draw(sheet)
    for i, (t, f) in enumerate(lines):
        assert d.textlength(t, font=f) <= W - 16, (i, d.textlength(t, font=f), W)
        d.text((8, 10 + 22 * i), t, font=f, fill=INK)
    y = top
    for b in bands: sheet.paste(b, (8, y)); y += b.height + 12
    path = os.path.join(out, name % (sheet.width, sheet.height))
    sheet.save(path, 'JPEG', quality=92)
    assert os.path.getsize(path) <= 3000000, os.path.getsize(path)
    facts.update({'file': os.path.basename(path), 'width': sheet.width, 'height': sheet.height, 'bytes': os.path.getsize(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest()})
    return facts

os.makedirs(out, exist_ok=True)
record = {'before': old, 'code': code, 'main': main, 'packBefore': pack_before, 'packAfter': pack_after, 'sheets': []}

# (1) THE SOURCE
part = None
for folder in strips.split(','):
    part = json.load(open(os.path.join(folder, 'CRANK-STRIP.json')))['part']
src = os.path.join(ROOT, 'assets-src', part)
frames = {}
for name in ('part.json', 'further.json'):
    for f in json.load(open(os.path.join(src, name)))['frames']: frames[f['name']] = f['file']
book = BOOK[part]
bands, told = [], []
for form, turn in (('the plain form', book['crankTurn']), ('the stronger form (in no pack: the game cannot show him)', book['stronger']['crankTurn'])):
    names = list(dict.fromkeys(turn))
    now = [Image.open(os.path.join(src, frames[n])).convert('RGBA') for n in names]
    was = []
    for n in names:
        rel = 'assets-src/%s/%s' % (part, frames[n])
        got = subprocess.run(['git', 'show', '%s:%s' % (old, rel)], cwd=ROOT, capture_output=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'))
        if got.returncode != 0: sys.exit('STOPPED, no sheet written: %s holds no %s' % (old, rel))
        was.append(Image.open(io.BytesIO(got.stdout)).convert('RGBA'))
    # the box of what the turn moves, before or after: where any place differs from the first, and a margin
    moved = None
    for im in was[1:] + now[1:]:
        b = ImageChops.difference(im, now[0]).getbbox()
        moved = b if moved is None else (min(moved[0], b[0]), min(moved[1], b[1]), max(moved[2], b[2]), max(moved[3], b[3]))
    m = 10
    cut = (moved[0] - m, moved[1] - m, moved[2] + m, moved[3] + m)
    cw, ch = (cut[2] - cut[0]) * TIMES_SOURCE, (cut[3] - cut[1]) * TIMES_SOURCE
    GAP, HEAD = 8, 46
    band = Image.new('RGB', (len(names) * (cw + GAP), 26 + 2 * (HEAD + ch + GAP)), GROUND)
    d = ImageDraw.Draw(band)
    d.text((0, 2), 'THE SOURCE, %s: the places of the turn, each pixel %d times, on grey' % (form, TIMES_SOURCE), font=FB, fill=INK)
    for r, (word, ims) in enumerate((('BEFORE, the pictures of %s' % old[:8], was), ('AFTER, the pictures of the tree', now))):
        y = 26 + r * (HEAD + ch + GAP)
        for i, (n, im) in enumerate(zip(names, ims)):
            x = i * (cw + GAP)
            differs = 0 if r == 0 else differing(was[i], now[i])
            d.text((x, y), '%s: %s' % (word, n), font=FB, fill=INK)
            d.text((x, y + 20), 'place %d of the turn%s' % (i + 1, '' if r == 0 else ('; differs from BEFORE in %d pixels' % differs)), font=FS, fill=PALE)
            if r == 1: told.append({'frame': n, 'differs': differs})
            cell = Image.new('RGBA', (cut[2] - cut[0], cut[3] - cut[1]), (112, 112, 116, 255))
            cell.alpha_composite(im.crop(cut))
            band.paste(cell.convert('RGB').resize((cw, ch), Image.NEAREST), (x, y + HEAD))
    bands.append(band)
paras = [
    ('Dusk Knight: the Brigand Quarrelmaster\'s crank handle on the level layer, cut again by script, no take: THE SOURCE before and after', FB),
    ('BEFORE: the pictures of %s. AFTER: the pictures of the tree, code %s over main %s (merged under). The first place is the layer as painted in both; the other three are laid by turn-crank.py.' % (old, code, main), F),
    ('WHAT WAS FAULTED BEFORE (my eye, on these pictures): at the second place a gap in the shaft beside the knuckle; at the third and the fourth the grip cut straight through its collar. THE CUT: the knuckle\'s disc and the shaft stay as painted, the arm alone is squashed across the shaft\'s line, the grip goes with its collar and, past the line, is mirrored in it with the disc.', F),
    ('MEASURED in the tree by tests/world/bodies/big/crank-shaft.test.ts: the paint along the shaft\'s line in every place. The grip\'s collar: by the eye alone, on this sheet.', F),
]
record['sheets'].append(laid(paras, bands, 'Dusk Knight - Quarrelmaster crank level layer source before and after - %dx%d.jpg', {'what': 'source', 'frames': told}))

# (2), (3) THE GAME, a sheet a window
for folder in strips.split(','):
    strip = json.load(open(os.path.join(folder, 'CRANK-STRIP.json')))
    window = strip['window']
    turn = list(dict.fromkeys(BOOK[strip['part']]['crankTurn']))
    size = (windows[window]['width'], windows[window]['height'])
    pick = None
    for ride in strip['rides']:
        for w in ride['windows']:
            first = {}
            for r in sorted(w['rows'], key=lambda r: r['at']):
                t, u = r['told'], r['untold']
                if not t['down'] and not u['down'] and t['bow'] == u['bow'] and t['bow'] not in first: first[t['bow']] = r
            if all(n in first for n in turn):
                pick = (ride, w, [first[n] for n in turn])
                break
        if pick: break
    if not pick: sys.exit('STOPPED, no sheet written: no window of the Crank Wind in %s shows every picture of the level layer\'s turn' % folder)
    ride, w, rows = pick
    bands, used = [], []
    whole = {}
    for word, stills in (('BEFORE', before), ('AFTER', after)):
        for r in rows:
            path = still(stills, ride['replay'], r['step'], window)
            im = Image.open(path).convert('RGB')
            assert im.size == size, (im.size, size)
            used.append({'side': word, 'file': os.path.basename(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'tick': r['at'], 'step': r['step'], 'frame': r['told']['bow'], 'word': r['word']})
            whole[(word, r['at'])] = im
    # the handle's corner, from his feet: round every pixel that differs strongly on any tick shown
    corner, differs, strongly = None, {}, {}
    for r in rows:
        cellbox = box(r, size, CELL)
        differs[r['at']] = differing(whole[('BEFORE', r['at'])].crop(cellbox), whole[('AFTER', r['at'])].crop(cellbox))
        strongly[r['at']], b = strong(whole[('BEFORE', r['at'])].crop(cellbox), whole[('AFTER', r['at'])].crop(cellbox))
        if b: corner = b if corner is None else (min(corner[0], b[0]), min(corner[1], b[1]), max(corner[2], b[2]), max(corner[3], b[3]))
    if corner is None: sys.exit('STOPPED, no sheet written: the two builds\' stills differ strongly nowhere in %s' % window)
    corner = (corner[0] - MARGIN, corner[1] - MARGIN, corner[2] + MARGIN, corner[3] + MARGIN)
    for word, lead in (('BEFORE', 'the pack of land 1 in the build: %s' % pack_before), ('AFTER', 'the pack of land 1 in the build: %s' % pack_after)):
        cells = []
        for r in rows:
            cell = whole[(word, r['at'])].crop(box(r, size, CELL))
            near = cell.crop(corner)
            cells.append((cell, near.resize((near.width * TIMES, near.height * TIMES), Image.NEAREST)))
        cw, ch = cells[0][0].size
        nw, nh = cells[0][1].size
        GAP, HEAD = 8, 64
        im = Image.new('RGB', (len(rows) * (cw + GAP) + 16 + len(rows) * (nw + GAP), HEAD + max(ch, nh) + GAP), GROUND)
        d = ImageDraw.Draw(im)
        d.text((0, 2), '%s: %s' % (word, lead), font=FB, fill=INK)
        for i, r in enumerate(rows):
            x, x2 = i * (cw + GAP), len(rows) * (cw + GAP) + 16 + i * (nw + GAP)
            d.text((x, 24), 'tick %d, step %d' % (r['at'], r['step']), font=FB, fill=INK)
            d.text((x, 43), '%s, true size' % r['told']['bow'], font=FS, fill=PALE)
            d.text((x2, 24), 'tick %d: %s, the handle\'s corner' % (r['at'], r['told']['bow']), font=FB, fill=INK)
            d.text((x2, 43), 'each pixel %d times' % TIMES, font=FS, fill=PALE)
            im.paste(cells[i][0], (x, HEAD)); im.paste(cells[i][1], (x2, HEAD))
        bands.append(im)
    paras = [
        ('Dusk Knight: the Brigand Quarrelmaster\'s crank handle on the level layer, before and after the cut, in the game, %s at true size' % WORDS.get(window, window), FB),
        ('EVERY CELL IS THE GAME\'S OWN STILL: tools/view.mjs, the build of the tree opened in the game\'s page, a ride recorded in this window loaded and stepped there, the canvas read; cut to his box and nothing laid over it. The dark edge, the shadow and whatever the game draws over him are the game\'s.', F),
        ('Tree: code %s over main %s (merged under). The two builds are of this one tree and differ by the pack of land 1 alone.' % (code, main), F),
        ('%s, the window of the Crank Wind from step %d (%d of its %d ticks ran): the first tick on which each picture of the level layer\'s turn shows (read of the strip\'s table by the layers\' book). THE PLAIN FORM ALONE: the stronger form is in no pack.' % (os.path.basename(ride['replay']), w['from'], w['ran'], w['count']), F),
        ('MEASURED by this sheet in the true-size cells: the pixels that differ between the two stills at all, and of them those that differ by more than %d of 255 in a colour: %s. The pack\'s sheet is packed anew with the changed pictures, so pixels beside the handle differ faintly. THE HANDLE\'S CORNER is the box round every pixel that differs strongly on any tick shown, with %d pixels of margin, the same box from his feet on every tick, each pixel %d times.' % (STRONG, ', '.join('%s %d, %d strongly' % (r['told']['bow'], differs[r['at']], strongly[r['at']]) for r in rows), MARGIN, TIMES), F),
    ]
    record['sheets'].append(laid(paras, bands, 'Dusk Knight - Quarrelmaster crank level layer before and after in the game ' + NAMES.get(window, window) + ' - %dx%d.jpg',
                                 {'what': 'game', 'window': window, 'replay': os.path.basename(ride['replay']), 'from': w['from'], 'ticks': [r['at'] for r in rows], 'differs': differs, 'strongly': strongly, 'corner': list(corner), 'stills': used}))
with open(os.path.join(out, 'CRANK-LEVEL-SHEET.json'), 'w', newline='\n') as f: f.write(json.dumps(record, indent=1) + '\n')
print(json.dumps([{k: s[k] for k in ('file', 'bytes') + (('differs', 'strongly', 'corner') if 'differs' in s else ('frames',))} for s in record['sheets']]))
