#!/usr/bin/env python3
# THE STRIP OF THE GAME THROUGH A HIT: a sheet of a lord's strike as the game draws it, step by step, the
# step before the rider is hit, the hit, and on to the strike's end (the lead's order of Dec 6, 2026, 9:50
# PM MT: "a strip of the GAME, not set by hand, V1 through a hit and F1 through a hit at true size, the step
# before the hit, the hit, and every fourth step to the strikes end"). The stills are a filming probe's (the
# lords builder's, in no sha: a PNG of the whole canvas a step and one JSON of each step's tick, the rider's
# health and each mark's phase and `seen`); this script lays chosen steps side by side at TRUE SIZE (a crop,
# no scaling) and writes under each what the JSON says of it.
#
# IT PROVES BEFORE IT WRITES (the lead's rule of sheets that set states side by side): every two neighbours
# differ inside the crop (the count of differing px is printed and written on the sheet); the step named
# `--hit` is the first whose mark says 'spent' and the rider's health falls on it; every step before it
# says no 'spent', every step of the strike from it on says 'spent'. Any of these false: no sheet, exit 1.
#
# A FILM IN WHICH NO MARK IS SPENT BY THE WORD (`--hit none --hits a,b,c`; a giant's Pounce Chain, whose lanes
# are a hit each and say no word): it proves instead that no mark of the whole film says any word of being
# seen, that the rider's health falls on the steps named `--hits` and on no other, and that the step before
# each stands before it on the sheet.
#
#   python3 -B src/world/marks/dev/spent-game-sheet.py --dir <stills> --stem wide-none --steps strike-07,strike-08,...
#       --hit strike-08 --box x0,y0,x1,y1 --row 3 --title "..." --note "..." --out <png>
# No number of the game is typed here: the box is the caller's, in px of the canvas.
import argparse, json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument('--dir', required=True)
ap.add_argument('--stem', required=True)
ap.add_argument('--steps', required=True)
ap.add_argument('--hit', required=True)
ap.add_argument('--hits', default='')
ap.add_argument('--box', required=True)
ap.add_argument('--row', type=int, default=4)
ap.add_argument('--title', required=True)
ap.add_argument('--note', action='append', default=[])
ap.add_argument('--out', required=True)
a = ap.parse_args()

steps = a.steps.split(',')
box = tuple(int(v) for v in a.box.split(','))
facts = json.load(open(os.path.join(a.dir, a.stem + '.json')))
rows = {s['label']: s for s in facts['stills']}
order = [s['label'] for s in facts['stills']]
bad = []
for s in steps:
    if s not in rows:
        bad.append('no step %s in the JSON' % s)
wordless = a.hit == 'none'
hits = [h for h in a.hits.split(',') if h]
if wordless:
    if len(hits) == 0:
        bad.append('--hit none names no --hits')
    for h in hits:
        if h not in steps:
            bad.append('the hit %s is not among the steps' % h)
elif a.hit not in steps:
    bad.append('the hit %s is not among the steps' % a.hit)
elif hits:
    bad.append('--hits goes with --hit none alone')
if bad:
    print('\n'.join(bad)); sys.exit(1)

def words(label):
    return [m.get('seen') for m in rows[label]['marks']]

# The hit: the first step of the whole film whose mark says 'spent'; the rider's health falls on it.
first = next((l for l in order if 'spent' in words(l)), None)
if wordless:
    # No word in the whole film; the health falls on the named steps and on no other.
    for l in order:
        if any(x is not None for x in words(l)):
            bad.append('%s holds a mark that says a word of being seen (%s)' % (l, words(l)))
    fell = [l for k, l in enumerate(order) if k > 0 and rows[l]['rider']['hp'] < rows[order[k - 1]]['rider']['hp']]
    if fell != hits:
        bad.append('the rider\'s health falls on %s, not on %s' % (', '.join(fell) or 'no step', ', '.join(hits)))
    for h in hits:
        before = order[order.index(h) - 1]
        if steps.index(h) == 0 or steps[steps.index(h) - 1] != before:
            bad.append('the step before the hit %s (%s) does not stand before it on the sheet' % (h, before))
elif first != a.hit:
    bad.append('the first step that says spent is %s, not %s' % (first, a.hit))
else:
    before = order[order.index(a.hit) - 1]
    if not rows[a.hit]['rider']['hp'] < rows[before]['rider']['hp']:
        bad.append('the rider\'s health does not fall on %s' % a.hit)
    if steps.index(a.hit) == 0 or steps[steps.index(a.hit) - 1] != before:
        bad.append('the step before the hit (%s) does not stand before it on the sheet' % before)
for l in ([] if wordless else order):
    w = words(l)
    if order.index(l) < order.index(a.hit) and 'spent' in w:
        bad.append('%s says spent before the hit' % l)
    if order.index(l) >= order.index(a.hit) and len(w) > 0 and any(x != 'spent' for x in w):
        bad.append('%s holds a mark that does not say spent after the hit' % l)

tiles = [Image.open(os.path.join(a.dir, '%s-%s.png' % (a.stem, s))).convert('RGB').crop(box) for s in steps]
diffs = []
for k in range(1, len(tiles)):
    d = ImageChops.difference(tiles[k - 1], tiles[k]).convert('L').point(lambda v: 255 if v else 0)
    n = d.histogram()[255]
    diffs.append(n)
    if n == 0:
        bad.append('%s and %s are the same picture inside the box' % (steps[k - 1], steps[k]))
if bad:
    print('NO SHEET:\n' + '\n'.join(bad)); sys.exit(1)

font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
PAD, HEAD, FOOT = 10, 34 + 20 * len(a.note), 63 if wordless else 44
tw, th = tiles[0].size
cols = min(a.row, len(tiles))
lines = (len(tiles) + cols - 1) // cols
W = PAD + cols * (tw + PAD)
H = HEAD + lines * (th + FOOT + PAD) + PAD
sheet = Image.new('RGB', (W, H), (24, 24, 28))
draw = ImageDraw.Draw(sheet)
draw.text((PAD, 8), a.title, font=bold, fill=(240, 236, 224))
for k, note in enumerate(a.note):
    draw.text((PAD, 32 + 20 * k), note, font=font, fill=(200, 196, 186))
for k, (s, tile) in enumerate(zip(steps, tiles)):
    x = PAD + (k % cols) * (tw + PAD)
    y = HEAD + (k // cols) * (th + FOOT + PAD)
    sheet.paste(tile, (x, y))
    r = rows[s]
    w = words(s)
    said = 'no mark' if len(w) == 0 else ', '.join('%s, %s' % (m.get('phase'), m.get('seen') or 'no word') for m in r['marks'])
    isHit = s in hits if wordless else s == a.hit
    mark = ('  A HIT' if wordless else '  THE HIT') if isHit else ''
    draw.text((x, y + th + 4), '%s  tick %d  health %s%s' % (s, r['tick'], ('%.1f' % r['rider']['hp']), mark), font=font, fill=(255, 214, 120) if isHit else (240, 236, 224))
    px = '' if k == 0 else '(%d px differ from the one before)' % diffs[k - 1]
    # A line too long for its tile is broken: what the marks say, and under it the count.
    if draw.textlength(said + '   ' + px, font=font) <= tw:
        draw.text((x, y + th + 23), said + '   ' + px, font=font, fill=(200, 196, 186))
    else:
        draw.text((x, y + th + 23), said, font=font, fill=(200, 196, 186))
        draw.text((x, y + th + 42), px, font=font, fill=(200, 196, 186))
os.makedirs(os.path.dirname(a.out) or '.', exist_ok=True)
sheet.save(a.out, optimize=True)
if wordless:
    print('PROVED: %d stills; neighbours differ by %s px; no mark of the whole film (%d steps) says a word of being seen; the rider\'s health falls on %s and on no other step (%s)' % (len(tiles), ', '.join(str(n) for n in diffs), len(order), ', '.join(hits), ', '.join('%.1f' % rows[h]['rider']['hp'] for h in hits)))
else:
    print('PROVED: %d stills; neighbours differ by %s px; the first spent step is %s and the rider\'s health falls on it (%.3f to %.3f); no step before it says spent, every mark from it on says spent' % (len(tiles), ', '.join(str(n) for n in diffs), a.hit, rows[order[order.index(a.hit) - 1]]['rider']['hp'], rows[a.hit]['rider']['hp']))
print('%s  %dx%d  %d B' % (a.out, W, H, os.path.getsize(a.out)))
