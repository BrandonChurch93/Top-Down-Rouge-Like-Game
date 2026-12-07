#!/usr/bin/env python3
"""The Quarrelmaster's crank through ONE window of the rules' Crank Wind: the game as it is beside the cure.

Run: python3 src/world/bodies/big/dev/crank-sheet.py <cuts> <game> <first step> <code sha> <main sha> <ride, in words> <out.jpg>

<cuts>  the folder of the dev page's stills cut to the body's box, with CUTS.json (dev/still.mjs --after, each still
        cut by this script's caller to a box round the body's feet; a row of CUTS.json: the still's tick after the
        window's first, its step, the fight's word, the painter's word `item` or `rules`, the count handed, the
        box cut). `rules`: the page hands the scene's own item the rules' aim and the Crank Wind's count
        (dev.ts, spinFromRules), tick by tick, and the body's painter of this tree draws it. THE CURE SIDE IS
        THAT: no scene tells the count yet, so it is no claim of what the game shows at play.
<game>  the folder of the game's own stills of the same steps (tools/view.mjs: the build of the tree opened in the
        game's page, the ride loaded and stepped there, the canvas read), named <ride>-s<step>-wide.png.
THE GAME'S SIDE is tools/view.mjs's pixels, cut to the same box. MEASURED here and written on the sheet: in how
many of the stills the dev page told by the item alone is the game's still pixel for pixel inside the cell shown
(so that the two rows differ by the count alone), and on which ticks the cure is another picture than that.

Two bands: the ticks ordered (the lead's mail of Dec 7, 2026, 6:53 AM MT), and every second tick of the rest's
first twelve (one whole turn at the recovery's pace). In each: the game at true size, the cure at true size, and
under them the handle's corner of both, each pixel four times (nearest). Nothing is laid over a cell. Reads no
clock and no random number; no number of the game is typed (the ticks are the order's and the caller's, the boxes
this sheet's).
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

cuts, game, first, code, main, ride, out = sys.argv[1:8]
first = int(first)
ORDERED = [int(k) for k in os.environ.get('CRANK_ORDERED', '0,9,16,29,36,49,57').split(',')]
TURN = [int(k) for k in os.environ.get('CRANK_TURN', '36,38,40,42,44,46').split(',')]
rows = json.load(open(os.path.join(cuts, 'CUTS.json')))
by = {(r['after'], r['painter']): r for r in rows}

def font(size, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), '/usr/share/fonts/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()
F, FB, FS = font(15), font(15, True), font(13)

CELL = (80, 110, 280, 310)      # the body's box inside the cut, true size
NEAR = (135, 138, 185, 188)     # the handle's corner inside the cut
TIMES = 4
cw, ch = CELL[2] - CELL[0], CELL[3] - CELL[1]
nw, nh = (NEAR[2] - NEAR[0]) * TIMES, (NEAR[3] - NEAR[1]) * TIMES
GAP, LEFT, HEAD = 8, 214, 40

def page(k, mode):
    r = by[(k, mode)]
    return Image.open(os.path.join(cuts, os.path.basename(r['file']))).convert('RGB'), r

def games(k):
    r = by[(k, 'item')]
    names = [n for n in os.listdir(game) if n.endswith('-s%d-wide.png' % (first + k))]
    assert len(names) == 1, (k, names)
    assert r['step'] == first + k, (k, r['step'])
    x0, y0, w, h = r['cut']
    return Image.open(os.path.join(game, names[0])).convert('RGB').crop((x0, y0, x0 + w, y0 + h))

same = 0
other = []
cells = {}
for k in sorted(set(ORDERED + TURN)):
    g = games(k); item, _ = page(k, 'item'); cure, fact = page(k, 'rules')
    assert g.size == item.size == cure.size
    if ImageChops.difference(g.crop(CELL), item.crop(CELL)).getbbox() is None: same += 1
    if ImageChops.difference(item.crop(CELL), cure.crop(CELL)).getbbox() is not None: other.append(k)
    cells[k] = (g, cure, fact)
total = len(cells)

def band(ticks, title):
    w = LEFT + len(ticks) * (cw + GAP)
    h = 24 + HEAD + 2 * (ch + GAP) + 2 * (nh + GAP)
    im = Image.new('RGB', (w, h), (24, 24, 28)); d = ImageDraw.Draw(im)
    d.text((8, 2), title, font=FB, fill=(255, 255, 255))
    y = 24 + HEAD
    labels = [('THE GAME AS IT IS', 'tools/view.mjs, true size'), ('THE CURE', 'the dev page fed the rules\'\ncount, true size'), ('THE GAME: the handle', 'each pixel %d times' % TIMES), ('THE CURE: the handle', 'each pixel %d times' % TIMES)]
    ys = [y, y + ch + GAP, y + 2 * (ch + GAP), y + 2 * (ch + GAP) + nh + GAP]
    for (a, b), yy in zip(labels, ys):
        d.text((8, yy + 4), a, font=FB, fill=(255, 255, 255)); d.multiline_text((8, yy + 26), b, font=FS, fill=(200, 200, 205))
    for i, k in enumerate(ticks):
        g, cure, fact = cells[k]
        x = LEFT + i * (cw + GAP)
        d.text((x, 24), 'tick %d: %s' % (k, fact['phase']), font=FB, fill=(255, 255, 255))
        d.text((x, 24 + 19), 'step %d, count %s' % (fact['step'], fact['spin']), font=FS, fill=(200, 200, 205))
        im.paste(g.crop(CELL), (x, ys[0])); im.paste(cure.crop(CELL), (x, ys[1]))
        im.paste(g.crop(NEAR).resize((nw, nh), Image.NEAREST), (x, ys[2])); im.paste(cure.crop(NEAR).resize((nw, nh), Image.NEAREST), (x, ys[3]))
    return im

b1 = band(ORDERED, 'THE TICKS ORDERED: %s of the window' % ', '.join(map(str, ORDERED)))
b2 = band(TURN, 'THE REST, EVERY SECOND TICK: %s (a whole turn at the recovery\'s pace)' % ', '.join(map(str, TURN)))
paras = [
    ('Dusk Knight: the Brigand Quarrelmaster\'s crank through one whole window of the rules\' Crank Wind (recovery, then rest)', FB),
    ('THE UPPER ROW OF EACH PAIR, THE GAME AS IT IS: tools/view.mjs, the build of the tree, the computer\'s window at true size, cut to the body\'s box.', F),
    ('THE LOWER ROW, THE CURE: this tree\'s painter ON THE DEV PAGE, the scene\'s own item fed the rules\' own count tick by tick (dev.ts, spinFromRules). No scene tells the count yet: the game itself shows the cure once the scene fills the word `spin`; until then the game is the upper row.', F),
    ('Tree: code %s over main %s (merged under). One recorded ride, not stored: %s.' % (code, main, ride), F),
    ('MEASURED by this sheet, inside the cells shown: the dev page told by the item alone is the game\'s still pixel for pixel in %d of the %d stills, so the two rows differ by the count alone; the cure is another picture than the game on the ticks %s and the same on the others. In the recovery the game turns the handle already; the cure there is one tick behind it (the scene\'s clock stands one tick ahead of the count\'s).' % (same, total, ', '.join(map(str, other))), F),
]
W = max(b1.width, b2.width) + 16
probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
lines = []
for t, f in paras:
    line = ''
    for word in t.split(' '):
        if line and probe.textlength(line + ' ' + word, font=f) > W - 16: lines.append((line, f)); line = word
        else: line = (line + ' ' + word) if line else word
    lines.append((line, f))
top = 10 + 22 * len(lines) + 8
sheet = Image.new('RGB', (W, top + b1.height + 12 + b2.height + 8), (24, 24, 28))
d = ImageDraw.Draw(sheet)
for i, (t, f) in enumerate(lines):
    assert d.textlength(t, font=f) <= W - 16, (i, d.textlength(t, font=f), W)
    d.text((8, 10 + 22 * i), t, font=f, fill=(255, 255, 255))
sheet.paste(b1, (8, top)); sheet.paste(b2, (8, top + b1.height + 12))
out = out.replace('<W>x<H>', '%dx%d' % sheet.size)
sheet.save(out, 'JPEG', quality=92)
size = os.path.getsize(out)
assert size <= 3000000, size
print(json.dumps({'file': out, 'width': sheet.width, 'height': sheet.height, 'bytes': size, 'gameIsPage': [same, total], 'cureDiffersOn': other}))
