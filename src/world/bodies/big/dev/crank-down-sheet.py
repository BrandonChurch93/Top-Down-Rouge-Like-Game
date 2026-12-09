#!/usr/bin/env python3
"""The Quarrelmaster's handle on the layer of a steep aim down, IN THE GAME'S OWN STILLS: one sheet a window.

Run: python3 src/world/bodies/big/dev/crank-down-sheet.py <strips> <stills> <code sha> <main sha> <pack, in words> <out folder>

<strips>  one folder or several, comma separated, each with the CRANK-STRIP.json of dev/crank-strip.mjs made with
          `--ticks` naming at least this sheet's ticks, and the rides it names (a folder a window: `--window`).
<stills>  the folder of the game's own stills (tools/view.mjs: the build of the tree opened in the game's page, the
          ride loaded and stepped there, the canvas read). A still this sheet needs and the folder lacks is taken
          here by that command, one at a time; nothing else draws a pixel of a cell.
THE TICKS SHOWN ARE READ, NOT TYPED: of a window, the first tick the body's code names each picture of the turn of
its aim-down layer (the layers' book, `downTurn`), in the order they first show. A WINDOW OF THE CRANK WIND IS A
CANDIDATE when every picture of that turn shows in it and, up to the last of those ticks, the code names the
aim-down layer on every tick with the count handed and without it alike (so the cell's word is the game's on a
tree whose scene says the count and on one whose scene does not). Rides whose windows are step for step the same as an earlier ride's are named once.
THE FLOOR IS MEASURED IN THE STILL: the mean lightness (relative luminance of the sRGB pixels, times 100) of the
strip under his feet at the window's first tick. Of each window of the config the palest candidate and the darkest
are shown: the palest and the darkest floor THE RIDES HOLD under a steep aim, not the land's (he stands where the
fight left him). Each is a band: the ticks at true size, and the same cells' middle with each pixel TIMES times
(nearest). Nothing is laid over a cell: what the game draws over him (a bar, a number of a hit, a spark) stays.
Reads no clock and no random number; no number of the game is typed (the ticks are read of the strip's table by the
layers' book, the boxes are this sheet's, in L of the rules' own view).
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

strips, stills, code, main, pack, out = sys.argv[1:7]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
BOOK = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'layers.json')))['parts']
TIMES = 3
CELL = (-1.55, -2.35, 1.55, 0.75)      # the body's box round his feet, in L: left, top, right, bottom
NEAR = (-0.85, -2.0, 0.85, -0.1)       # the middle enlarged: the bow and both arms
UNDER = (-1.55, 0.15, 1.55, 0.75)      # the strip of floor under his feet that is measured
WORDS = {'wide': 'the computer (wide window)', 'phoneUpright': 'the upright phone'}
windows = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']

def font(size, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), '/usr/share/fonts/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()
F, FB, FS = font(15), font(15, True), font(13)

def lin(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
LIN = [lin(c) for c in range(256)]

def lightness(im):
    r, g, b = [ch.histogram() for ch in im.split()]
    n = im.width * im.height
    return 100.0 * sum(LIN[v] * (0.2126 * r[v] + 0.7152 * g[v] + 0.0722 * b[v]) for v in range(256)) / n

def still(replay, step, window):
    name = '%s-s%d-%s.png' % (os.path.basename(replay)[:-len('.json')], step, window)
    path = os.path.join(stills, name)
    if not os.path.exists(path):
        done = subprocess.run(['node', 'tools/view.mjs', '--replay', replay, '--tick', str(step), '--window', window, '--out', stills], cwd=ROOT, capture_output=True, text=True)
        if done.returncode != 0 or not os.path.exists(path): sys.exit('STOPPED, no sheet written: tools/view.mjs gave no %s\n%s' % (name, (done.stdout + done.stderr)[-1500:]))
    return path

def box(row, size, rect):
    """A box given in L round his feet, in the still's pixels, by the rules' own view of that tick."""
    v, (w, h) = row['view'], size
    fx = (row['body']['x'] - (v['x'] - v['w'] / 2)) / v['w'] * w
    fy = (row['body']['y'] - (v['y'] - v['h'] / 2)) / v['h'] * h
    sx, sy = w / v['w'], h / v['h']
    x0, y0 = round(fx + rect[0] * sx), round(fy + rect[1] * sy)
    return (x0, y0, x0 + round((rect[2] - rect[0]) * sx), y0 + round((rect[3] - rect[1]) * sy))

found = {}      # window -> candidates
said = {}       # window -> what is said of its rides
for folder in strips.split(','):
    strip = json.load(open(os.path.join(folder, 'CRANK-STRIP.json')))
    window = strip['window']
    turn = list(dict.fromkeys(BOOK[strip['part']]['downTurn']))      # the plain form's pictures, each once, in the turn's order
    size = (windows[window]['width'], windows[window]['height'])
    seen = {}
    for ride in strip['rides']:
        mark = json.dumps([[w['from'], w['ran'], [r['body'] for r in w['rows']]] for w in ride['windows']])
        if mark in seen:
            said.setdefault(window, []).append('%s is step for step %s in every window of the Crank Wind: named once' % (os.path.basename(ride['replay']), os.path.basename(seen[mark])))
            continue
        seen[mark] = ride['replay']
        for w in ride['windows']:
            rows = {r['at']: r for r in w['rows']}
            ticks, k = [], 0
            while k in rows and rows[k]['told']['down'] and rows[k]['untold']['down'] and rows[k]['told']['bow'] == rows[k]['untold']['bow'] and len(ticks) < len(turn):
                if rows[k]['told']['bow'] not in [rows[t]['told']['bow'] for t in ticks]: ticks.append(k)
                k += 1
            if not ticks or [rows[t]['told']['bow'] for t in ticks] != turn: continue
            first = Image.open(still(ride['replay'], rows[ticks[0]]['step'], window)).convert('RGB')
            assert first.size == size, (first.size, size)
            found.setdefault(window, []).append({'replay': ride['replay'], 'from': w['from'], 'ran': w['ran'], 'count': w['count'], 'rows': rows, 'size': size, 'ticks': ticks,
                                                 'floor': lightness(first.crop(box(rows[ticks[0]], size, UNDER)))})

os.makedirs(out, exist_ok=True)
facts = {'code': code, 'main': main, 'pack': pack, 'times': TIMES, 'said': said, 'sheets': []}
for window, cands in found.items():
    if len(cands) < 2: sys.exit('STOPPED, no sheet written: the rides hold %d window of a steep aim in %s, the palest and the darkest are one' % (len(cands), window))
    order = sorted(cands, key=lambda c: c['floor'])
    picks = [('THE PALEST FLOOR THE RIDES HOLD', order[-1]), ('THE DARKEST FLOOR THE RIDES HOLD', order[0])]
    assert picks[0][1]['floor'] > picks[1][1]['floor']
    bands, used = [], []
    for title, c in picks:
        size = c['size']
        cells = []
        for k in c['ticks']:
            r = c['rows'][k]
            path = still(c['replay'], r['step'], window)
            im = Image.open(path).convert('RGB')
            assert im.size == size
            used.append({'file': os.path.basename(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'tick': k, 'step': r['step'], 'frame': r['told']['bow'], 'word': r['word']})
            near = im.crop(box(r, size, NEAR))
            cells.append((k, r, im.crop(box(r, size, CELL)), near.resize((near.width * TIMES, near.height * TIMES), Image.NEAREST)))
        cw, ch = cells[0][2].size
        nw, nh = cells[0][3].size
        GAP, HEAD = 8, 64
        im = Image.new('RGB', (len(cells) * (cw + GAP) + 16 + len(cells) * (nw + GAP), HEAD + max(ch, nh) + GAP), (24, 24, 28))
        d = ImageDraw.Draw(im)
        d.text((0, 2), '%s under a steep aim, lightness %.1f: %s, the window of the Crank Wind from step %d (%d of its %d ticks ran)' % (title, c['floor'], os.path.basename(c['replay']), c['from'], c['ran'], c['count']), font=FB, fill=(255, 255, 255))
        for i, (k, r, cell, near) in enumerate(cells):
            x, x2 = i * (cw + GAP), len(cells) * (cw + GAP) + 16 + i * (nw + GAP)
            d.text((x, 24), 'tick %d, step %d' % (k, r['step']), font=FB, fill=(255, 255, 255))
            d.text((x, 43), '%s, true size' % r['told']['bow'], font=FS, fill=(200, 200, 205))
            d.text((x2, 24), 'tick %d: %s' % (k, r['told']['bow']), font=FB, fill=(255, 255, 255))
            d.text((x2, 43), 'each pixel %d times' % TIMES, font=FS, fill=(200, 200, 205))
            im.paste(cell, (x, HEAD)); im.paste(near, (x2, HEAD))
        bands.append(im)
    others = ', '.join('%s from step %d: %.1f' % (os.path.basename(c['replay']), c['from'], c['floor']) for c in order)
    paras = [
        ('Dusk Knight: the Brigand Quarrelmaster\'s crank handle on the layer of a steep aim down, in the game, %s at true size' % WORDS.get(window, window), FB),
        ('EVERY CELL IS THE GAME\'S OWN STILL: tools/view.mjs, the build of the tree opened in the game\'s page, a ride recorded in this window loaded and stepped there, the canvas read; cut to his box and nothing laid over it. The dark edge, the shadow and whatever the game draws over him are the game\'s.', F),
        ('Tree: code %s over main %s (merged under). THE PACK OF LAND 1 IN THE BUILD: %s.' % (code, main, pack), F),
        ('MEASURED by this sheet in the stills: the lightness of the strip of floor under his feet at the first tick of every window of the Crank Wind the rides hold under a steep aim (%d in this window of the config): %s. from %.1f to %.1f. The two bands are the palest of them and the darkest: THE RIDES\' floors (the lead\'s ruling of Dec 7, 2026, 9:20 AM MT). The lightness of the palest paving and of the darkest floor of the land, measured this way: UNKNOWN, not measured; how this layer reads on them in the game: UNKNOWN.' % (len(order), others, order[0]['floor'], order[-1]['floor']), F),
        ('The ticks shown are the first on which each picture of the handle\'s turn shows in that window (read of the strip\'s table by the layers\' book): the handle\'s places in order; the turn then goes back through the same pictures. THE PLAIN FORM ALONE: the stronger form\'s pictures of this layer are cut too, and lie in the part\'s further.json, which no pack holds, so no still of the game can show them.' + (' Rides: ' + '; '.join(said[window]) + '.' if said.get(window) else ''), F),
    ]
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
    sheet = Image.new('RGB', (W, top + sum(b.height + 12 for b in bands)), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    for i, (t, f) in enumerate(lines):
        assert d.textlength(t, font=f) <= W - 16, (i, d.textlength(t, font=f), W)
        d.text((8, 10 + 22 * i), t, font=f, fill=(255, 255, 255))
    y = top
    for b in bands: sheet.paste(b, (8, y)); y += b.height + 12
    name = os.path.join(out, 'Dusk Knight - Quarrelmaster crank aim down in the game %s - %dx%d.jpg' % ({'wide': 'computer', 'phoneUpright': 'upright phone'}.get(window, window), sheet.width, sheet.height))
    sheet.save(name, 'JPEG', quality=92)
    assert os.path.getsize(name) <= 3000000, os.path.getsize(name)
    facts['sheets'].append({'file': os.path.basename(name), 'window': window, 'width': sheet.width, 'height': sheet.height, 'bytes': os.path.getsize(name), 'sha256': hashlib.sha256(open(name, 'rb').read()).hexdigest(),
                            'candidates': [{'replay': os.path.basename(c['replay']), 'from': c['from'], 'ran': c['ran'], 'ticks': c['ticks'], 'floor': round(c['floor'], 2)} for c in order], 'stills': used})
with open(os.path.join(out, 'CRANK-DOWN-SHEET.json'), 'w', newline='\n') as f: f.write(json.dumps(facts, indent=1) + '\n')
print(json.dumps({'sheets': [{k: s[k] for k in ('file', 'bytes', 'candidates')} for s in facts['sheets']], 'said': said}, indent=1))
