#!/usr/bin/env python3
"""The Quarrelmaster's crank glint ON THE STRIPS, his plain form and his STRONGER FORM, a level aim and a steep aim down,
under Flashing on, reduced and off: one sheet a window and a form (a sheet a layer where that one is over the limit).

Run: python3 src/world/bodies/big/dev/glint-form-sheet.py <the folder of glint-form.mjs> <sha of the game's code> <main sha> <out folder>

EVERY CELL IS A STRIP'S: the body alone on a flat ground, drawn by his own painter and by what his body lays over its own
item (the glint) through a sink of the dev page that carries the word of `flashing` (dev/glint-form.mjs, dev.ts: strip,
wind). No rules and no scene are in it: it shows the two painters and is no claim of what the game shows at play. The
stronger form stands in no pack of the game; the pack these strips were drawn from was made under out/ with his part
read whole.
A BAND A FORM AND A LAYER, in it a row a word of `flashing`: the first tick of each picture of the handle's turn at true
size with the glint, then THE HANDLE'S CORNER of the same cells with each pixel TIMES times (nearest), with the glint and
without it. The corner is read of the strips, not typed: the box round every pixel that differs between the strip with
the glint and the strip without it by more than STRONG of 255 in a colour, on any cell of the band, and a margin.
MEASURED of each cell, the strip with the glint against the strip without it: the pixels that differ at all, the
strongest change of a colour. Nothing is laid over a cell. Reads no clock and no random number; no number of the game is
typed (the ticks, the aims and the pixels a L are the strips' own facts).
"""
import hashlib, json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

folder, code, main, out = sys.argv[1:5]
TIMES = 6
STRONG, MARGIN = 48, 10                 # this sheet's picks: what differs strongly, of 255; the corner's margin in the strip's pixels
LIMIT = 3000000                         # the team's rule: no proof picture over this many bytes
ROOM = 6                                # this sheet's pick: the margin round the figure in a cell at true size, in pixels
WORDS = {'wide': 'the computer (wide window)', 'phoneUpright': 'the upright phone'}
NAMES = {'wide': 'computer', 'phoneUpright': 'upright phone'}
FORMS = {'plain': 'THE PLAIN FORM', 'stronger': 'THE STRONGER FORM (in no pack: the game cannot show him)'}
LAYERS = {'level': 'a level aim', 'down': 'a steep aim down'}
GROUND, INK, PALE = (24, 24, 28), (255, 255, 255), (200, 200, 205)

def font(size, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), '/usr/share/fonts/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()
F, FB, FS = font(15), font(15, True), font(13)

def differ(a, b, over):
    """Where two pictures differ by more than `over` of 255 in a colour: the count, and the box."""
    r, g, bl = ImageChops.difference(a, b).split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), bl).point(lambda v: 255 if v > over else 0)
    return m.histogram()[255], m.getbbox()

def join(box, more):
    return more if box is None else box if more is None else (min(box[0], more[0]), min(box[1], more[1]), max(box[2], more[2]), max(box[3], more[3]))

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
    if os.path.getsize(path) > LIMIT: os.remove(path); return None
    facts.update({'file': os.path.basename(path), 'width': sheet.width, 'height': sheet.height, 'bytes': os.path.getsize(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest()})
    return facts

os.makedirs(out, exist_ok=True)
facts = json.load(open(os.path.join(folder, 'FACTS-glint-form.json')))
ground = ((facts['ground'] >> 16) & 255, (facts['ground'] >> 8) & 255, facts['ground'] & 255)
record = {'code': code, 'devPage': 'of the commit that holds this file', 'main': main, 'part': facts['part'], 'browser': facts['browser'], 'drawing': facts['drawing'], 'pack': facts['pack'], 'sheets': []}
windows = list(dict.fromkeys(s['window'] for s in facts['strips']))
def sheet(window, form, layers):
    """One sheet: a window, a form, the layers named. None if its file is over LIMIT (nothing is left written)."""
    bands, measures, used = [], [], []
    px = None
    for layer in layers:
        pair = {s['glint']: s for s in facts['strips'] if s['window'] == window and s['form'] == form and s['layer'] == layer}
        if set(pair) != {True, False}: sys.exit('STOPPED, no sheet written: %s holds no pair of strips of %s, %s, %s' % (folder, window, form, layer))
        g, b = pair[True], pair[False]
        assert (g['width'], g['height'], g['cellW'], g['cellH'], g['ticks'], g['rows']) == (b['width'], b['height'], b['cellW'], b['cellH'], b['ticks'], b['rows']), (form, layer)
        ims = {}
        for key, s in pair.items():
            path = os.path.join(folder, os.path.basename(s['file']))
            data = open(path, 'rb').read()
            assert hashlib.sha256(data).hexdigest() == s['sha256'], path
            ims[key] = Image.open(path).convert('RGB')
            assert ims[key].size == (s['width'], s['height']), (ims[key].size, path)
            used.append({'file': os.path.basename(path), 'sha256': s['sha256']})
        px = g['pxPerL']
        cw, ch = int(g['cellW']), int(g['cellH'])
        cell = lambda im, r, c: im.crop((int(c * g['cellW']), int(r * g['cellH']), int(c * g['cellW']) + cw, int(r * g['cellH']) + ch))
        rows, ticks = g['rows'], g['ticks']
        flat = Image.new('RGB', (cw, ch), ground)
        corner, figure, table = None, None, {}
        for r, flashing in enumerate(rows):
            table[flashing] = {'differs': [], 'strongly': [], 'most': []}
            for c in range(len(ticks)):
                with_, bare = cell(ims[True], r, c), cell(ims[False], r, c)
                table[flashing]['differs'].append(differ(with_, bare, 0)[0])
                n, bb = differ(with_, bare, STRONG)
                table[flashing]['strongly'].append(n)
                table[flashing]['most'].append(max(hi for lo, hi in ImageChops.difference(with_, bare).getextrema()))
                corner = join(corner, bb)
                figure = join(figure, differ(with_, flat, 0)[1])
        # outside the cells' own boxes the two strips are the same picture, pixel for pixel
        whole = differ(ims[True], ims[False], 0)[0]
        assert whole == sum(sum(t['differs']) for t in table.values()), (form, layer, whole)
        if corner is None: sys.exit('STOPPED, no sheet written: the strip with the glint and the strip without differ strongly nowhere (%s, %s, %s)' % (window, form, layer))
        if figure is None: sys.exit('STOPPED, no sheet written: a cell is the bare ground (%s, %s, %s)' % (window, form, layer))
        spot = corner
        corner = (max(corner[0] - MARGIN, 0), max(corner[1] - MARGIN, 0), min(corner[2] + MARGIN, cw), min(corner[3] + MARGIN, ch))
        figure = (max(figure[0] - ROOM, 0), max(figure[1] - ROOM, 0), min(figure[2] + ROOM, cw), min(figure[3] + ROOM, ch))
        fw, fh = figure[2] - figure[0], figure[3] - figure[1]
        nw, nh = (corner[2] - corner[0]) * TIMES, (corner[3] - corner[1]) * TIMES
        GAP, HEAD, LINE = 8, 46, 40
        n = len(ticks)
        im = Image.new('RGB', (n * (fw + GAP) + 16 + 2 * n * (nw + GAP) + 16, HEAD + len(rows) * (LINE + max(fh, nh) + GAP)), GROUND)
        d = ImageDraw.Draw(im)
        d.text((0, 2), '%s, %s (%.1f degrees, the aim of the ride\'s window from step %d): the handle\'s pictures %s on ticks %s of the window' % (FORMS[form], LAYERS[layer], g['aimDeg'], g['aimOf']['from'], ', '.join(n_ for n_ in g['turn']), ', '.join(str(t) for t in ticks)), font=FB, fill=INK)
        d.text((0, 22), 'laid over the body by the glint\'s painter: %s; the body\'s own pictures on the first tick: %s' % (', '.join(g['over']) or 'nothing', ', '.join(x.split('/')[-1] for x in g['laid'][0] if x.startswith(facts['part']))), font=FS, fill=PALE)
        for r, flashing in enumerate(rows):
            y = HEAD + r * (LINE + max(fh, nh) + GAP)
            for c, t in enumerate(ticks):
                x, x2, x3 = c * (fw + GAP), n * (fw + GAP) + 16 + c * (nw + GAP), n * (fw + GAP) + 16 + n * (nw + GAP) + 16 + c * (nw + GAP)
                # the row's head once, and under it a short word a cell: no word is wider than its cell
                if c == 0: d.text((0, y), 'FLASHING %s: true size with the glint; then the handle\'s corner, each pixel %d times, with the glint; then the same corner WITHOUT it' % (flashing.upper(), TIMES), font=FB, fill=INK)
                for at, word in ((x, 'tick %d' % t), (x2, 'tick %d, with' % t), (x3, 'tick %d, WITHOUT' % t)):
                    assert d.textlength(word, font=FS) <= (fw if at == x else nw), (word, fw, nw)
                    d.text((at, y + 21), word, font=FS, fill=PALE)
                with_, bare = cell(ims[True], r, c), cell(ims[False], r, c)
                im.paste(with_.crop(figure), (x, y + LINE))
                for at, pic in ((x2, with_), (x3, bare)):
                    near = pic.crop(corner)
                    im.paste(near.resize((near.width * TIMES, near.height * TIMES), Image.NEAREST), (at, y + LINE))
        bands.append(im)
        measures.append({'form': form, 'layer': layer, 'aimDeg': g['aimDeg'], 'ticks': ticks, 'turn': g['turn'], 'spins': g['spins'], 'words': g['words'], 'over': g['over'], 'spot': list(spot), 'measures': table})
    said = lambda m, flashing, key: ', '.join('tick %d %d' % (t, v) for t, v in zip(m['ticks'], m['measures'][flashing][key]))
    paras = [
        ('Dusk Knight: the Brigand Quarrelmaster\'s crank glint ON THE STRIPS, %s, %s, Flashing on, reduced and off; at the size of %s (%.2f pixels a L)' % (FORMS[form].split(' (')[0].lower(), ' and '.join(LAYERS[l] for l in layers), WORDS[window], px), FB),
        ('EVERY CELL IS A STRIP\'S AND NOT THE GAME\'S: the body alone on a flat ground, drawn on the dev page by his own painter and by what his body lays over its own item (the effects painter\'s glint), through a sink of the page that carries the word of Flashing. No rules and no scene are in it: it shows the two painters, and is no claim of what the game shows at play. The stronger form stands in no pack of the game; these strips were drawn from a pack made under out/ with his part read whole (part.json and further.json).', F),
        ('Tree: the game\'s code (the two painters) as at %s, the dev page of the commit that holds this sheet, main %s merged under. %s, %s.' % (code, main, facts['browser'], facts['drawing']), F),
        ('The ticks are the first of the Crank Wind\'s window on which the page\'s sink was handed each picture of the handle\'s turn; the aims and the pixels a L are those of the rides the game\'s own sheets were cut from. Nothing is laid over a cell.', F),
    ]
    for m in measures:
        paras.append(('MEASURED, %s, %s, the strip with the glint against the strip without it, the pixels that differ at all / the strongest change of a colour, of 255: %s.' % (FORMS[m['form']].split(' (')[0].lower(), LAYERS[m['layer']], '; '.join('Flashing %s: %s / %s' % (f, said(m, f, 'differs'), said(m, f, 'most')) for f in m['measures'])), F))
    which = 'both aims' if len(layers) == len(LAYERS) else LAYERS[layers[0]]
    return laid(paras, bands, 'Dusk Knight - Quarrelmaster crank glint on the strips, ' + FORMS[form].split(' (')[0].lower() + ', ' + which + ', Flashing on, reduced and off, ' + NAMES[window] + ' - %dx%d.jpg', {
        'window': window, 'form': form, 'layers': list(layers), 'pxPerL': px, 'bands': measures, 'strips': used})

for window in windows:
    for form in FORMS:
        one = sheet(window, form, list(LAYERS))
        if one is not None: record['sheets'].append(one); continue
        for layer in LAYERS:
            part = sheet(window, form, [layer])
            if part is None: sys.exit('STOPPED: the sheet of %s, %s, %s alone is over %d bytes' % (window, form, layer, LIMIT))
            record['sheets'].append(part)
with open(os.path.join(out, 'CRANK-GLINT-FORMS.json'), 'w', newline='\n') as f: f.write(json.dumps(record, indent=1) + '\n')
print(json.dumps([{'file': s['file'], 'bytes': s['bytes'], 'bands': [{k: b[k] for k in ('form', 'layer', 'ticks', 'over', 'spot', 'measures')} for b in s['bands']]} for s in record['sheets']]))
