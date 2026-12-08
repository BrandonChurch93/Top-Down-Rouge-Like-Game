#!/usr/bin/env python3
"""The Quarrelmaster's crank glint as the game itself draws it with the player's Flashing reduced and off: BEFORE beside AFTER.

Run: python3 assets-src/body-la1-brigand-quarrelmaster/glint-calm-sheet.py <strips> <calm before> <calm after> <on before> <on after> <before sha> <code sha> <main sha> <out folder>

<strips>        one folder or several, comma separated, each with the CRANK-STRIP.json of src/world/bodies/big/dev/crank-strip.mjs
                and the rides it names (a folder a window).
<calm before>   the folders of the game's own stills (tools/view.mjs --flashing reduced and --flashing off: the build of the
<calm after>    tree opened in the game's page, the ride loaded and stepped there, the canvas read) of a build WITHOUT the
                hook (src/world/bodies/big/layered.ts and quarrelmaster.ts as at <before sha>) and of the build of <code sha>.
<on before>     the same two builds' stills with Flashing on (the folders glint-wired-sheet.py read). This script takes no still.
<on after>
A SHEET A WINDOW: the first window of the Crank Wind the rides hold in which every picture of the level layer's turn shows;
of it the first tick of each picture at true size and THE HANDLE'S CORNER of the same stills with each pixel TIMES times
(nearest): Flashing on AFTER, then reduced BEFORE and AFTER, then off BEFORE and AFTER. The corner is read of the stills,
not typed: the box, from his feet, round every pixel that differs between a pair of stills (the same Flashing, the two
builds) by more than STRONG of 255 in a colour on any tick shown, and a margin. Nothing is laid over a cell. Reads no clock
and no random number; no number of the game is typed (the ticks are read of the strip's table by the layers' book; the cell
is this sheet's, in L of the rules' own view).
"""
import hashlib, json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

strips, before, after, on_before, on_after, old, code, main, out = sys.argv[1:10]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BOOK = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'layers.json')))['parts']
TIMES = 6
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

def still(folder, replay, step, window, flashing):
    name = '%s-s%d-%s%s.png' % (os.path.basename(replay)[:-len('.json')], step, window, '' if flashing == 'on' else '-flashing-' + flashing)
    path = os.path.join(folder, name)
    if not os.path.exists(path): sys.exit('STOPPED, no sheet written: %s holds no %s' % (folder, name))
    return path

def differ(a, b, over):
    """Where two stills differ by more than `over` of 255 in a colour: the count, and the box."""
    r, g, bl = ImageChops.difference(a, b).split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), bl).point(lambda v: 255 if v > over else 0)
    return m.histogram()[255], m.getbbox()

def laid(paras, bands, name, facts):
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
FLASHINGS = ('on', 'reduced', 'off')
FOLDERS = {('on', 'BEFORE'): on_before, ('on', 'AFTER'): on_after, ('reduced', 'BEFORE'): before, ('reduced', 'AFTER'): after, ('off', 'BEFORE'): before, ('off', 'AFTER'): after}
record = {'before': old, 'code': code, 'main': main, 'sheets': []}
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
    used, whole = [], {}
    for (flashing, word), stills in FOLDERS.items():
        for r in rows:
            path = still(stills, ride['replay'], r['step'], window, flashing)
            im = Image.open(path).convert('RGB')
            assert im.size == size, (im.size, size)
            used.append({'flashing': flashing, 'side': word, 'file': os.path.basename(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'tick': r['at'], 'step': r['step'], 'frame': r['told']['bow'], 'word': r['word']})
            whole[(flashing, word, r['at'])] = im
    corner, measures = None, {}
    for flashing in FLASHINGS:
        differs, strongly, outside, most = {}, {}, {}, {}
        for r in rows:
            cellbox = box(r, size, CELL)
            a, b = whole[(flashing, 'BEFORE', r['at'])], whole[(flashing, 'AFTER', r['at'])]
            differs[r['at']] = differ(a.crop(cellbox), b.crop(cellbox), 0)[0]
            strongly[r['at']], bb = differ(a.crop(cellbox), b.crop(cellbox), STRONG)
            outside[r['at']] = differ(a, b, 0)[0] - differs[r['at']]
            # the strongest change of a colour in his box, of 255
            most[r['at']] = max(hi for lo, hi in ImageChops.difference(a.crop(cellbox), b.crop(cellbox)).getextrema())
            if bb: corner = bb if corner is None else (min(corner[0], bb[0]), min(corner[1], bb[1]), max(corner[2], bb[2]), max(corner[3], bb[3]))
        measures[flashing] = {'differs': differs, 'strongly': strongly, 'outside': outside, 'most': most}
    if corner is None: sys.exit('STOPPED, no sheet written: the two builds\' stills differ strongly nowhere in his box in %s' % window)
    spot = corner
    corner = (corner[0] - MARGIN, corner[1] - MARGIN, corner[2] + MARGIN, corner[3] + MARGIN)
    # how the calm AFTER differs from the AFTER with Flashing on, in the handle's corner (the twinkle and the light are what is gone)
    calmer = {}
    for flashing in FLASHINGS[1:]:
        calmer[flashing] = {}
        for r in rows:
            cellbox = box(r, size, CELL)
            a, b = whole[('on', 'AFTER', r['at'])].crop(cellbox).crop(spot), whole[(flashing, 'AFTER', r['at'])].crop(cellbox).crop(spot)
            calmer[flashing][r['at']] = differ(a, b, STRONG)[0]
    bands = []
    for flashing, word in (('on', 'AFTER'), ('reduced', 'BEFORE'), ('reduced', 'AFTER'), ('off', 'BEFORE'), ('off', 'AFTER')):
        lead = 'the build without the hook (layered.ts and quarrelmaster.ts as at %s)' % old[:8] if word == 'BEFORE' else 'the build of %s: his body names the glint as its `over`' % code[:8]
        cells = []
        for r in rows:
            cell = whole[(flashing, word, r['at'])].crop(box(r, size, CELL))
            near = cell.crop(corner)
            cells.append((cell, near.resize((near.width * TIMES, near.height * TIMES), Image.NEAREST)))
        cw, ch = cells[0][0].size
        nw, nh = cells[0][1].size
        GAP, HEAD = 8, 64
        im = Image.new('RGB', (len(rows) * (cw + GAP) + 16 + len(rows) * (nw + GAP), HEAD + max(ch, nh) + GAP), GROUND)
        d = ImageDraw.Draw(im)
        d.text((0, 2), 'FLASHING %s, %s: %s' % (flashing.upper(), word, lead), font=FB, fill=INK)
        for i, r in enumerate(rows):
            x, x2 = i * (cw + GAP), len(rows) * (cw + GAP) + 16 + i * (nw + GAP)
            d.text((x, 24), 'tick %d, step %d' % (r['at'], r['step']), font=FB, fill=INK)
            d.text((x, 43), 'true size', font=FS, fill=PALE)
            d.text((x2, 24), 'tick %d: the handle\'s corner' % r['at'], font=FB, fill=INK)
            d.text((x2, 43), 'each pixel %d times' % TIMES, font=FS, fill=PALE)
            im.paste(cells[i][0], (x, HEAD)); im.paste(cells[i][1], (x2, HEAD))
        bands.append(im)
    said = lambda m, key: ', '.join('tick %d %d' % (r['at'], m[key][r['at']]) for r in rows)
    paras = [
        ('Dusk Knight: the Brigand Quarrelmaster\'s crank glint drawn by the game itself with Flashing reduced and off, %s at true size' % WORDS[window], FB),
        ('EVERY CELL IS THE GAME\'S OWN STILL: tools/view.mjs with --flashing, the build of the tree opened in the game\'s page, a ride recorded in this window loaded and stepped there, the canvas read; cut to his box and nothing laid over it. The packs are the committed ones in both builds.', F),
        ('Tree: code %s over the effects painter\'s %s, main %s merged under. The two builds differ by the hook alone.' % (code, old, main), F),
        ('%s, the window of the Crank Wind from step %d (%d of its %d ticks ran): the first tick on which each picture of the level layer\'s turn shows (read of the strip\'s table by the layers\' book).' % (os.path.basename(ride['replay']), w['from'], w['ran'], w['count']), F),
    ]
    for flashing in FLASHINGS:
        m = measures[flashing]
        paras.append(('MEASURED, Flashing %s, the build with the hook against the build without it: in his box the pixels that differ at all: %s; of them by more than %d of 255 in a colour: %s; the strongest change of a colour, of 255: %s; outside his box: %s.' % (flashing, said(m, 'differs'), STRONG, said(m, 'strongly'), said(m, 'most'), said(m, 'outside')), F))
    paras.append(('MEASURED, the build with the hook, Flashing on against each calm one: in the spot of the glint (%d by %d pixels of the still) the pixels that differ by more than %d of 255: %s. THE HANDLE\'S CORNER is that spot with %d pixels of margin, each pixel %d times.' % (spot[2] - spot[0], spot[3] - spot[1], STRONG, '; '.join('%s: %s' % (f, ', '.join('tick %d %d' % (r['at'], calmer[f][r['at']]) for r in rows)) for f in FLASHINGS[1:]), MARGIN, TIMES), F))
    record['sheets'].append(laid(paras, bands, 'Dusk Knight - Quarrelmaster crank glint, Flashing reduced and off in the game ' + NAMES[window] + ' - %dx%d.jpg', {
        'window': window, 'replay': os.path.basename(ride['replay']), 'from': w['from'], 'ticks': [r['at'] for r in rows], 'measures': measures, 'calmer': calmer, 'spot': list(spot), 'stills': used}))
with open(os.path.join(out, 'CRANK-GLINT-CALM.json'), 'w', newline='\n') as f: f.write(json.dumps(record, indent=1) + '\n')
print(json.dumps([{k: s[k] for k in ('file', 'bytes', 'measures', 'calmer', 'spot')} for s in record['sheets']]))
