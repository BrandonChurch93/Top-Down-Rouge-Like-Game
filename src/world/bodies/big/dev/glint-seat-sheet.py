#!/usr/bin/env python3
"""THE SEAT OF THE QUARRELMASTER'S CRANK GLINT against the paint under it, on the strips: his plain form and his stronger
form, a level aim and a steep aim down, the first tick of each picture of the handle's turn.

Run: python3 src/world/bodies/big/dev/glint-seat-sheet.py <the folder of glint-form.mjs> <sha of the game's code> <main sha> <out folder>

THE SEAT is the point the glint's picture was laid on, as the dev page's sink was handed it (dev/glint-form.mjs, `seats`:
the point the picture's anchor stands on, in the strip's own pixels). It is read, not typed; every picture of the glint
in a cell stands on it, and it is the same point under every word of Flashing (both asserted).
MEASURED of each cell, on THE STRIP WITHOUT THE GLINT (the body's painter alone, on a flat ground):
  on paint    whether the pixel the seat falls in is the figure's paint (any colour but the flat ground's);
  to paint    how far the seat lies from the middle of the nearest pixel of the figure's paint, in the strip's pixels;
  under       the colour of that pixel (the handle is brown wood, his cloak green: read it beside the sheet);
  middle      where the light itself lies: the middle of the pixels that differ by more than STRONG of 255 between the
              strip with the glint and the strip without it under Flashing off (the steady star, no light added),
              each weighed by how much it differs; and how far that middle lies from the seat.
THE SHEET, one a window: a band a form and a layer; in it a cell a tick, THE HANDLE'S CORNER of the strip without the
glint with each pixel TIMES times (nearest) and ONE MARK LAID OVER IT, the outline of the pixel the seat falls in (said on
the sheet; the only thing laid over a cell); beside it the same corner of the strip with the glint under Flashing off,
nothing laid over it. Reads no clock and no random number; no number of the game is typed.
"""
import hashlib, json, math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

folder, code, main, out = sys.argv[1:5]
TIMES = 10
STRONG, MARGIN = 48, 14                 # this sheet's picks: what differs strongly, of 255; the corner's margin in the strip's pixels
LIMIT = 3000000                         # the team's rule: no proof picture over this many bytes
CALM = 'off'                            # the word of Flashing whose star is steady paint: the light's middle is read under it
WORDS = {'wide': 'the computer (wide window)', 'phoneUpright': 'the upright phone'}
NAMES = {'wide': 'computer', 'phoneUpright': 'upright phone'}
FORMS = {'plain': 'THE PLAIN FORM', 'stronger': 'THE STRONGER FORM (in no pack: the game cannot show him)'}
LAYERS = {'level': 'a level aim', 'down': 'a steep aim down'}
GROUND, INK, PALE, MARK = (24, 24, 28), (255, 255, 255), (200, 200, 205), (255, 0, 255)

def font(size, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), '/usr/share/fonts/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()
F, FB, FS = font(15), font(15, True), font(13)

def near(points, x, y):
    """How far (x, y) lies from the middle of the nearest of the pixels named, or None where there is none."""
    return min((math.hypot(px + 0.5 - x, py + 0.5 - y) for px, py in points), default=None)

os.makedirs(out, exist_ok=True)
facts = json.load(open(os.path.join(folder, 'FACTS-glint-form.json')))
ground = ((facts['ground'] >> 16) & 255, (facts['ground'] >> 8) & 255, facts['ground'] & 255)
record = {'code': code, 'devPage': 'of the commit that holds this file', 'main': main, 'part': facts['part'], 'browser': facts['browser'], 'drawing': facts['drawing'], 'pack': facts['pack'],
          'strong': STRONG, 'calm': CALM, 'sheets': []}
windows = list(dict.fromkeys(s['window'] for s in facts['strips']))
for window in windows:
    bands, measures, used, px = [], [], [], None
    for form in FORMS:
        for layer in LAYERS:
            pair = {s['glint']: s for s in facts['strips'] if s['window'] == window and s['form'] == form and s['layer'] == layer}
            if set(pair) != {True, False}: sys.exit('STOPPED, no sheet written: %s holds no pair of strips of %s, %s, %s' % (folder, window, form, layer))
            g, b = pair[True], pair[False]
            if 'seats' not in g: sys.exit('STOPPED, no sheet written: the strips of %s say no seat (an older glint-form.mjs)' % folder)
            ims = {}
            for key, s in pair.items():
                path = os.path.join(folder, os.path.basename(s['file']))
                data = open(path, 'rb').read()
                assert hashlib.sha256(data).hexdigest() == s['sha256'], path
                ims[key] = Image.open(path).convert('RGB')
                used.append({'file': os.path.basename(path), 'sha256': s['sha256']})
            px = g['pxPerL']
            cw, ch = int(g['cellW']), int(g['cellH'])
            cell = lambda im, r, c: im.crop((int(c * g['cellW']), int(r * g['cellH']), int(c * g['cellW']) + cw, int(r * g['cellH']) + ch))
            rows, ticks = g['rows'], g['ticks']
            n = len(ticks)
            # the seat: every picture laid over the body in a cell with the glint stands on ONE point (the steady star
            # and, under Flashing on, the light over it), none is laid in a cell without it, and the point is the same
            # under every word of Flashing
            assert all(len(s) >= 1 for s in g['seats']) and all(len(s) == 0 for s in b['seats']), (form, layer)
            assert all(abs(e[1] - s[0][1]) < 1e-6 and abs(e[2] - s[0][2]) < 1e-6 for s in g['seats'] for e in s), (form, layer)
            seats = []
            for c in range(n):
                each = [g['seats'][r * n + c][0] for r in range(len(rows))]
                assert len({e[0] for e in each}) == 1 and max(abs(e[1] - each[0][1]) for e in each) < 1e-6 and max(abs(e[2] - each[0][2]) for e in each) < 1e-6, (form, layer, c, each)
                seats.append((each[0][1], each[0][2]))
            r = rows.index(CALM)
            # a cell is cut at whole pixels of the strip and its own breadth is no whole number: the seat is said from
            # the corner of the cell AS CUT, in the calm row
            seats = [(sx + c * g['cellW'] - int(c * g['cellW']), sy + r * g['cellH'] - int(r * g['cellH'])) for c, (sx, sy) in enumerate(seats)]
            bare = [cell(ims[False], r, c) for c in range(n)]
            calm = [cell(ims[True], r, c) for c in range(n)]
            pix = [im.load() for im in bare]
            table, corner = [], None
            for c in range(n):
                sx, sy = seats[c]
                ix, iy = int(math.floor(sx)), int(math.floor(sy))
                assert 0 <= ix < cw and 0 <= iy < ch, (form, layer, c, sx, sy)
                paint = [(x, y) for y in range(max(iy - 40, 0), min(iy + 41, ch)) for x in range(max(ix - 40, 0), min(ix + 41, cw)) if pix[c][x, y] != ground]
                # the light's middle under the calm word
                diff = ImageChops.difference(calm[c], bare[c]).load()
                wsum = wx = wy = 0.0
                count = 0
                for y in range(ch):
                    for x in range(cw):
                        d = max(diff[x, y])
                        if d > STRONG: wsum += d; wx += d * (x + 0.5); wy += d * (y + 0.5); count += 1
                if count == 0: sys.exit('STOPPED, no sheet written: no pixel differs strongly under Flashing %s (%s, %s, %s, tick %d)' % (CALM, window, form, layer, ticks[c]))
                mid = (wx / wsum, wy / wsum)
                to_paint = near(paint, sx, sy)
                table.append({'tick': ticks[c], 'frame': g['turn'][c] if c < len(g['turn']) else None, 'seat': [round(sx, 3), round(sy, 3)], 'onPaint': pix[c][ix, iy] != ground,
                              'colourUnder': list(pix[c][ix, iy]), 'toPaint': None if to_paint is None else round(to_paint, 2), 'middle': [round(mid[0], 2), round(mid[1], 2)], 'strongPixels': count,
                              'middleFromSeat': round(math.hypot(mid[0] - sx, mid[1] - sy), 2)})
                box = (ix - MARGIN, iy - MARGIN, ix + MARGIN + 1, iy + MARGIN + 1)
                corner = box if corner is None else (min(corner[0], box[0]), min(corner[1], box[1]), max(corner[2], box[2]), max(corner[3], box[3]))
            corner = (max(corner[0], 0), max(corner[1], 0), min(corner[2], cw), min(corner[3], ch))
            nw, nh = (corner[2] - corner[0]) * TIMES, (corner[3] - corner[1]) * TIMES
            GAP, HEAD, LINE = 8, 46, 40
            im = Image.new('RGB', (2 * n * (nw + GAP) + 16, HEAD + LINE + nh + GAP), GROUND)
            d = ImageDraw.Draw(im)
            d.text((0, 2), '%s, %s (%.1f degrees): the handle\'s pictures %s on ticks %s of the window' % (FORMS[form], LAYERS[layer], g['aimDeg'], ', '.join(g['turn'][:n]), ', '.join(str(t) for t in ticks)), font=FB, fill=INK)
            d.text((0, 22), 'each cell\'s corner is the same box of the cell (round the four seats, a margin of %d pixels), each pixel %d times; the colour under the seat: %s' % (MARGIN, TIMES, ', '.join('tick %d %s' % (t['tick'], tuple(t['colourUnder'])) for t in table)), font=FS, fill=PALE)
            for c in range(n):
                t = table[c]
                x1, x2 = c * (nw + GAP), n * (nw + GAP) + 16 + c * (nw + GAP)
                words = ('tick %d, WITHOUT the glint, seat outlined' % t['tick'], 'on paint: %s; nearest paint %s px' % ('YES' if t['onPaint'] else 'NO', t['toPaint']),
                         'tick %d, with the glint, Flashing %s' % (t['tick'], CALM), 'the light\'s middle %s px from the seat' % t['middleFromSeat'])
                for at, a, bb in ((x1, words[0], words[1]), (x2, words[2], words[3])):
                    assert d.textlength(a, font=FS) <= nw and d.textlength(bb, font=FS) <= nw, (a, bb, nw)
                    d.text((at, HEAD), a, font=FS, fill=INK); d.text((at, HEAD + 18), bb, font=FS, fill=PALE)
                for at, pic in ((x1, bare[c]), (x2, calm[c])):
                    cut = pic.crop(corner)
                    im.paste(cut.resize((cut.width * TIMES, cut.height * TIMES), Image.NEAREST), (at, HEAD + LINE))
                ix, iy = int(math.floor(seats[c][0])) - corner[0], int(math.floor(seats[c][1])) - corner[1]
                d.rectangle((x1 + ix * TIMES - 1, HEAD + LINE + iy * TIMES - 1, x1 + (ix + 1) * TIMES, HEAD + LINE + (iy + 1) * TIMES), outline=MARK)
            bands.append(im)
            measures.append({'form': form, 'layer': layer, 'aimDeg': g['aimDeg'], 'ticks': ticks, 'corner': list(corner), 'cells': table})
    W = max(b.width for b in bands) + 16
    paras = [
        ('Dusk Knight: THE SEAT of the Brigand Quarrelmaster\'s crank glint against the paint under it, ON THE STRIPS, both forms and both aims; at the size of %s (%.2f pixels a L)' % (WORDS[window], px), FB),
        ('EVERY CELL IS A STRIP\'S AND NOT THE GAME\'S: the body alone on a flat ground, drawn on the dev page by his own painter and by what his body lays over its own item. The seat is the point the glint\'s picture was laid on, as the page\'s sink was handed it. ONE MARK IS LAID OVER each cell without the glint: the outline of the pixel the seat falls in. Nothing else is laid over a cell.', F),
        ('Tree: the game\'s code (the two painters) as at %s, the dev page of the commit that holds this sheet, main %s merged under. %s, %s.' % (code, main, facts['browser'], facts['drawing']), F),
        ('MEASURED on the strip without the glint: whether the seat\'s pixel is the figure\'s paint; its colour; how far the seat lies from the middle of the nearest pixel of paint, in the strip\'s pixels. Of the strip with the glint under Flashing %s: how far the middle of the pixels that differ by more than %d of 255 lies from the seat.' % (CALM, STRONG), F),
    ]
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
    for i, (t, f) in enumerate(lines): d.text((8, 10 + 22 * i), t, font=f, fill=INK)
    y = top
    for b in bands: sheet.paste(b, (8, y)); y += b.height + 12
    path = os.path.join(out, 'Dusk Knight - Quarrelmaster crank glint, its seat against the paint under it on the strips, both forms and both aims, %s - %dx%d.jpg' % (NAMES[window], sheet.width, sheet.height))
    sheet.save(path, 'JPEG', quality=92)
    if os.path.getsize(path) > LIMIT: os.remove(path); sys.exit('STOPPED: the sheet of %s is over %d bytes' % (window, LIMIT))
    record['sheets'].append({'window': window, 'pxPerL': px, 'bands': measures, 'strips': used, 'file': os.path.basename(path), 'width': sheet.width, 'height': sheet.height,
                             'bytes': os.path.getsize(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest()})
with open(os.path.join(out, 'CRANK-GLINT-SEAT.json'), 'w', newline='\n') as f: f.write(json.dumps(record, indent=1) + '\n')
for s in record['sheets']:
    print('glint seat: %s  %d bytes' % (s['file'], s['bytes']))
    for b in s['bands']:
        print('glint seat: %s, %s, %s: %s' % (s['window'], b['form'], b['layer'], '; '.join('tick %d on paint %s (%s), to paint %s, the light\'s middle %s from the seat' % (t['tick'], 'yes' if t['onPaint'] else 'NO', ' '.join(str(v) for v in t['colourUnder']), t['toPaint'], t['middleFromSeat']) for t in b['cells'])))
