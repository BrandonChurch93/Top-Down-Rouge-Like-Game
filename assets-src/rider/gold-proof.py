#!/usr/bin/env python3
"""THE GOLD AFTER A RISE, THE PROOF SHEET OF ITS HAND-IN (work/manager/BUILD-43.md, 5, point 6). Called by
gold-proof.sh after the proof page made the stills (out/work/rider/floor, floor-phoneUpright, floor-mark); composes
them at the level's own pixels and PROVES what the sheet claims on the stills themselves before it is written:

  every still with the look differs from the still with no aura of the same tick and place (pixels counted);
  the four stills across the safety differ from each other;
  the ring's width, read back from the DRAWN picture: the still of the ring alone against the still with no aura,
  the middles of its leftmost and rightmost segment apart, held against the plan's width at the window's pixels a L;
  where the brightest pixels of the still lie (a count inside the ring's square, with the look and with none).

  gold-proof.py "<words of the tree>" <the ring's width in L>

No number of the game is typed here: the ticks come from the page's own record, the look from rig.json. The
sheet's own measures (the cuts in L, the enlargement) are the sheet's.
"""
import io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'out/work/rider')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BAR, GROUND, INK = 28, (18, 20, 16), (232, 230, 222)
MOST = 3_000_000                       # no proof over 3,000,000 B a file (the lead's rule of Dec 3, 8:41 PM MT)
BIG = 3                                # the enlargement: 300 percent, nearest pixel
TILE_L = (3.8, 3.3, 1.7)               # a cut at 100 percent: L wide, L above his ground point, L below it
NEAR_L = (2.2, 1.9, 0.5)               # a cut for 300 percent: the same three
MARK_L = (6.0, 3.3, 2.2)               # the cut of the still over a danger mark
TOP = 1000                             # how many of the still's brightest pixels are counted
tree_words, across = sys.argv[1], float(sys.argv[2])
font = ImageFont.truetype(FONT, 15)
said = []                              # the MEASURED lines, printed and written beside the sheet


def still(folder, name):
    return np.asarray(Image.open(os.path.join(OUT, folder, f'{name}.png')).convert('RGB')).astype(np.int16)


def cut(px, r, size):
    """A cut of a still round the rider's place on it; what falls outside the still is the sheet's ground."""
    p = r['pxPerL']
    w, up, down = round(size[0] * p), round(size[1] * p), round(size[2] * p)
    x0, y0 = round(r['x']) - w // 2, round(r['y']) - up
    tile = Image.new('RGB', (w, up + down), GROUND)
    im = Image.fromarray(px.astype(np.uint8))
    tile.paste(im.crop((max(x0, 0), max(y0, 0), min(x0 + w, im.width), min(y0 + up + down, im.height))), (max(-x0, 0), max(-y0, 0)))
    return tile


def differ(a, b, what):
    n = int((a != b).any(axis=2).sum())
    if n == 0: sys.exit(f'NOT PROVEN: {what}: the two stills are equal pixel for pixel')
    return n


def ring_width(ring, none, r, what):
    """The ring read back from the drawn picture: where the still of the ring alone differs from the still with
    none, on the rows through the middle of what differs; the middles of the leftmost and the rightmost run."""
    mask = (np.abs(ring - none).max(axis=2) > 8)
    ys, xs = np.nonzero(mask)
    if len(xs) == 0: sys.exit(f'NOT PROVEN: {what}: the ring is not on the still')
    cy = (ys.min() + ys.max()) // 2
    row = mask[cy - 1:cy + 2].any(axis=0)
    runs, start = [], None
    for x, on in enumerate(np.append(row, False)):
        if on and start is None: start = x
        if not on and start is not None: runs.append((start, x - 1)); start = None
    if len(runs) < 2: sys.exit(f'NOT PROVEN: {what}: no two segments on the ring\'s middle row')
    left, right = sum(runs[0]) / 2, sum(runs[-1]) / 2
    got, want = right - left, across * r['pxPerL']
    if abs(got - want) > 2: sys.exit(f'NOT PROVEN: {what}: the ring measures {got:.1f} px across on the still, the plan\'s {across:g} L are {want:.1f} px')
    mid = ((left + right) / 2, float(cy))
    return got, want, (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())), mid


def brightest(px, box):
    luma = 0.2126 * px[..., 0] + 0.7152 * px[..., 1] + 0.0722 * px[..., 2]
    flat = np.argsort(luma, axis=None)[-TOP:]
    ys, xs = np.unravel_index(flat, luma.shape)
    return int(((xs >= box[0]) & (xs <= box[2]) & (ys >= box[1]) & (ys <= box[3])).sum())


rows = []                              # (words, [tiles])
WINDOWS = (('wide', 'floor', 'wide window 1920x1080'), ('phoneUpright', 'floor-phoneUpright', 'upright phone 1179x2556'))
FLOORS = ('palest', 'darkest')
first, big, ticks_row = [], [], []
for key, folder, words in WINDOWS:
    place = json.load(open(os.path.join(OUT, folder, 'place.json')))
    ticks = place['afters']
    riders = {ticks[0]: place['aura'], **{l['after']: l['riders'] for l in place['later']}}
    name = lambda n, i, t: f'gold-{n}-{i}' + ('' if t == ticks[0] else f'-{t}')
    show = ticks[2]                    # the breath's most: the still of the first rows
    for i, floor in enumerate(FLOORS):
        none, look = still(folder, name('none', i, show)), still(folder, name('look', i, show))
        n = differ(look, none, f'{words}, {floor} floor, tick {show}')
        got, want, box, mid = ring_width(still(folder, name('ring', i, ticks[0])), still(folder, name('none', i, ticks[0])), riders[ticks[0]][i], f'{words}, {floor} floor')
        r0 = riders[ticks[0]][i]
        b_look, b_none = brightest(still(folder, name('look', i, ticks[0])), box), brightest(still(folder, name('none', i, ticks[0])), box)
        said.append(f'{words}, {floor} floor: the look differs from no aura in {n:,} pixels at tick {show}; the ring measured on the still {got:.1f} px across (segment middle to segment middle; the plan\'s {across:g} L at {r0["pxPerL"]:.2f} px a L are {want:.1f} px), its middle {abs(mid[0] - r0["x"]):.1f} px and {abs(mid[1] - r0["y"]):.1f} px from where the page laid him; of the still\'s {TOP:,} brightest pixels {b_look} lie inside the ring\'s square with the look, {b_none} with none (tick {ticks[0]})')
        first += [cut(none, riders[show][i], TILE_L), cut(look, riders[show][i], TILE_L)]
        big.append(cut(look, riders[show][i], NEAR_L))
        if key == 'wide':
            seen = [still(folder, name('look', i, t)) for t in ticks]
            for a in range(len(seen)):
                differ(seen[a], still(folder, name('none', i, ticks[a])), f'{floor} floor, tick {ticks[a]}')
                for b in range(a + 1, len(seen)): differ(seen[a], seen[b], f'{floor} floor, ticks {ticks[a]} and {ticks[b]}')
            ticks_row += [cut(seen[a], riders[ticks[a]][i], TILE_L) for a in range(len(seen))]
            said.append(f'wide window, {floor} floor: the four stills at ticks {", ".join(map(str, ticks))} of the safety each differ from no aura at their own tick and from each other')
mark = json.load(open(os.path.join(OUT, 'floor-mark', 'mark.json')))
shot = mark['shots'][-1]
if not shot['marks']: sys.exit('NOT PROVEN: no danger mark by him at the tick of the still')
m_none, m_look = still('floor-mark', f'mark-none-{shot["after"]}'), still('floor-mark', f'mark-look-{shot["after"]}')
n = differ(m_look, m_none, 'the still over a danger mark')
m = shot['marks'][0]
on = mark['ago'] + shot['after']
said.append(f'the still over a danger mark (step {shot["step"]} of the ride, tick {on} of a rise the page\'s hand said to be {mark["ago"]} ticks before the step {mark["step"]} the mark was found on): the look differs from no aura in {n:,} pixels; by the rules\' state (STATED, not read from the picture) the nearest edge of the mark `{m["attack"]}` ({m["shape"]}, {m["phase"]}) lies {m["edge"]:.2f} L from his place; hits on him in those ticks: {len(shot["hits"])}')
mark_tiles = [cut(m_none, shot['rider'], MARK_L), cut(m_look, shot['rider'], MARK_L), cut(m_look, shot['rider'], NEAR_L).resize((round(NEAR_L[0] * shot['rider']['pxPerL']) * BIG, round((NEAR_L[1] + NEAR_L[2]) * shot['rider']['pxPerL']) * BIG), Image.NEAREST)]
big = [t.resize((t.width * BIG, t.height * BIG), Image.NEAREST) for t in big]
look_of = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))['look']
rows = [
    (f'THE GOLD AFTER A RISE (BUILD-43, 5), 100 percent, tick {show} of the safety (the breath\'s most): NO AURA beside THE LOOK, on the palest and on the darkest piece of the floor; left four the wide window, right four the upright phone.', first),
    (f'{BIG}00 percent, the look at the same tick: wide palest, wide darkest, phone palest, phone darkest. The ring is laid in his own item by the page\'s hand ({across:g} L, the plan\'s line); in the game it is the scene\'s item (R85).', big),
    (f'FOUR STILLS ACROSS THE SAFETY, wide window, 100 percent, ticks {", ".join(map(str, ticks))} after the rise (start, the breath\'s least, its most, going out): left four the palest floor, right four the darkest.', ticks_row),
    (f'OVER A DANGER MARK, wide window, step {shot["step"]} of the ride, tick {on} of a rise by the page\'s hand: no aura, the look, and the look at {BIG}00 percent. The mark: `{m["attack"]}` of the rules, its edge {m["edge"]:.2f} L from him by the rules\' state.', mark_tiles),
]
GAP = 4
W = max(sum(t.width for t in tiles) + GAP * (len(tiles) - 1) for _, tiles in rows)
H = sum(BAR + max(t.height for t in tiles) for _, tiles in rows) + BAR
sheet = Image.new('RGB', (W, H), GROUND)
d = ImageDraw.Draw(sheet)


def bar(y, words):
    if d.textlength(words, font=font) > W - 16: sys.exit(f'these words are wider than the sheet by {d.textlength(words, font=font) - W + 16:.0f} px: {words}')
    d.text((8, y + BAR // 2), words, font=font, fill=INK, anchor='lm')


y = 0
for words, tiles in rows:
    bar(y, words)
    y += BAR
    x = (W - sum(t.width for t in tiles) - GAP * (len(tiles) - 1)) // 2
    for t in tiles:
        sheet.paste(t, (x, y))
        x += t.width + GAP
    y += max(t.height for t in tiles)
bar(y, tree_words)
what = 'Gold after a rise, the look of BUILD-43 beside no aura on the palest and the darkest floor in the wide window and the upright phone, four stills across the safety and one over a danger mark, the ring by the page\'s hand'
name = f'Dusk Knight - {what} - {W}x{H}'
buf, kind = io.BytesIO(), 'png'
sheet.save(buf, 'PNG', optimize=True)
if buf.tell() > MOST:
    kind = 'jpg'
    for q in range(95, 40, -1):
        buf = io.BytesIO()
        sheet.save(buf, 'JPEG', quality=q, subsampling=0, optimize=True)
        if buf.tell() <= MOST: break
    else:
        sys.exit(f'{name}: no JPEG of it under {MOST} B')
    said.append(f'the sheet is a JPEG of quality {q} with no colour subsampling: its PNG is over {MOST:,} B')
with open(os.path.join(HERE, 'proof', f'{name}.{kind}'), 'wb') as f: f.write(buf.getvalue())
json.dump({'sheet': f'{name}.{kind}', 'bytes': buf.tell(), 'look': {k: v for k, v in look_of.items() if k != 'note'}, 'acrossL': across, 'measured': said, 'mark': {'step': mark['step'], 'shot': {k: shot[k] for k in ('after', 'step', 'tick', 'hits', 'marks')}}}, open(os.path.join(HERE, 'proof', 'gold.json'), 'w'), indent=1)
print(f'{name}.{kind}  {buf.tell():,} B')
for line in said: print('MEASURED', line)
