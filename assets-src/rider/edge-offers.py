#!/usr/bin/env python3
"""THE EDGE THAT READS AS A LINE: A SHEET OF TWO OFFERS, NOTHING BUILT (the lead's order of Dec 4, 2026, 5:45 AM MT,
on RIDER 21: the gold after a rise as built lays `one band of even width round the whole of him ... a contour, not a
light`, against the look's own word, work/manager/BUILD-43.md 5, `a light that falls inward, never a line`; beside
an elite the two gold edges read alike. `NOTHING IS RETUNED IN THE GAME before the manager's word`).

So nothing of the game is written by this file. Each offer is another set of the 25 frames `rim-<key>` and nothing
else: the painter, rig.json and the committed frames stay as they are, and the offer's frames go under
out/work/rider/offer-src-<name>/ (untracked) beside links to every other file of assets-src/, to be packed from
there into a proof pack of its own (edge-offers.sh):

  edge-offers.py frames side      the light FROM ABOVE AND BEHIND HIM: gold only on what faces up, falling inward
  edge-offers.py frames broken    the gold BROKEN along the contour: licks with gaps between, falling inward
  edge-offers.py sheet "<words of the tree>" "<words of the elite's tree>" <tick> <tick>    the sheet, after edge-offers.sh's
                                  stills; it PROVES before it writes that every offer's still differs from the built
                                  look's and from the other offer's, and reads the body's light back from the stills

No take and no painting: every frame is derived from its key's own alpha, as build-rig.py's `rim_of` derives the
built ones. The sheet's own picks, no number of the game, are the named values below.
"""
import io, json, os, shutil, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(ROOT, 'assets-src')
OUT = os.path.join(ROOT, 'out/work/rider')
PARTS = ('rider', 'mount-destrier')
FULL = 255
# THE OFFERS' PICKS (the sheet's own; L of the game's length, so the horse's and the knight's keys agree)
SIDE = dict(fallL=0.26, curve=1.3, smoothL=0.02, fromDeg=20, least=0.4, shadeL=0.1, shadeDeepL=0.03, narrow=0.4,
            legsL=(0.34, 0.46))
#   THE LOOK WANTED (work/manager/BUILD-48.md, in the lead's mail of Dec 4, 6:12 AM MT: `a light with a side ... from
#   above and behind him, where the painting's light stands. Gold on what faces up ... broad and soft where it is
#   strong. None on what faces down: the belly, the legs, the underside of the tail`).
#   fallL: how far the light falls inward where it is strongest; narrow: its share of that where it is weakest;
#   curve: how fast it falls; smoothL: the contour's way is read from the distance to it, smoothed by this much;
#   fromDeg: the light stands this far behind straight above (every key faces right; a mirrored knight is lit from
#   behind too); least: an edge must face the light by more than this, so no upright edge carries gold;
#   shadeL: an edge is in his own shade where the way to the light, within this far, enters his body again by more
#   than shadeDeepL; legsL: on the horse's own keys (`horse-`) no light below the first height over its ground point, whole from the second
BROKEN = dict(fallL=0.1, curve=1.4, low=0.0, high=0.3, deep=1.5,
              waves=((4.3, 0.4, 0.3), (5.9, 1.9, 1.7), (7.1, 2.8, 4.1), (8.6, 5.0, 5.2)))
#   waves: (turns a L, the way it runs in rad, its start in rad): their sum, laid from the frame's own anchor so
#   that every key of a part is broken at the same places; low, high: the sum's share from which a lick begins and
#   at which it is whole; deep: how much farther a whole lick falls inward than its beginning


def far_of(alpha):
    return ndimage.distance_transform_edt(np.pad(alpha, 1) >= FULL // 2 + 1)[1:-1, 1:-1]


def white(v):
    out = np.zeros(v.shape + (4,), np.uint8)
    out[..., 3] = np.round(np.clip(v, 0, 1) * FULL)
    out[..., :3][out[..., 3] > 0] = FULL
    return Image.fromarray(out, 'RGBA')


def rim_side(alpha, px, anchor, legs=False):
    a, far = alpha.astype(float) / FULL, far_of(alpha)
    gy, gx = np.gradient(ndimage.gaussian_filter(far, SIDE['smoothL'] * px))
    # the way out of the picture at a place is against the rise of the distance; the light stands above and behind
    t = np.radians(SIDE['fromDeg'])
    to = (-np.sin(t), -np.cos(t))
    facing = -(gx * to[0] + gy * to[1]) / (np.hypot(gx, gy) + 1e-6)
    facing = np.clip((facing - SIDE['least']) / (1 - SIDE['least']), 0, 1)
    # his own shade: a step at a time toward the light; shaded where the way has left him and enters him again
    inside, deep = alpha >= FULL // 2 + 1, far > SIDE['shadeDeepL'] * px
    left, shade = np.zeros_like(inside), np.zeros_like(inside)
    step = max(1, round(px / 300))
    for n in range(step, round(SIDE['shadeL'] * px) + 1, step):
        dx, dy = round(to[0] * n), round(to[1] * n)
        ins, dp = np.zeros_like(inside), np.zeros_like(inside)
        h, w = inside.shape
        if abs(dx) >= w or abs(dy) >= h: break
        ys, yd = slice(max(dy, 0), h + min(dy, 0)), slice(max(-dy, 0), h + min(-dy, 0))
        xs, xd = slice(max(dx, 0), w + min(dx, 0)), slice(max(-dx, 0), w + min(-dx, 0))
        ins[yd, xd], dp[yd, xd] = inside[ys, xs], deep[ys, xs]
        # beyond the picture is outside him
        left |= ~ins
        shade |= left & dp
    lit = 1 - ndimage.gaussian_filter(shade.astype(float), SIDE['smoothL'] * px)
    reach = SIDE['fallL'] * px * (SIDE['narrow'] + (1 - SIDE['narrow']) * facing)
    fall = np.clip(1 - (far - 1) / reach, 0, 1) ** SIDE['curve']
    v = a * fall * facing * lit
    if legs:
        high = (anchor[1] - np.arange(alpha.shape[0])[:, None]) / px
        g = np.clip((high - SIDE['legsL'][0]) / (SIDE['legsL'][1] - SIDE['legsL'][0]), 0, 1)
        v = v * g * g * (3 - 2 * g)
    return white(v)


def rim_broken(alpha, px, anchor, legs=False):
    a, far = alpha.astype(float) / FULL, far_of(alpha)
    yy, xx = np.mgrid[0:alpha.shape[0], 0:alpha.shape[1]]
    u, v = (xx - anchor[0]) / px, (yy - anchor[1]) / px
    n = sum(np.sin(2 * np.pi * f * (u * np.cos(t) + v * np.sin(t)) + p) for f, t, p in BROKEN['waves']) / len(BROKEN['waves'])
    gate = np.clip((n - BROKEN['low']) / (BROKEN['high'] - BROKEN['low']), 0, 1)
    gate = gate * gate * (3 - 2 * gate)
    fall = np.clip(1 - (far - 1) / (BROKEN['fallL'] * px * (1 + BROKEN['deep'] * gate) / (1 + BROKEN['deep'])), 0, 1) ** BROKEN['curve']
    return white(a * fall * gate)


def frames(name):
    make = dict(side=rim_side, broken=rim_broken)[name]
    out = os.path.join(OUT, f'offer-src-{name}')
    if os.path.isdir(out): _removes_nothing(out)
    os.makedirs(out)
    made = 0
    for part in sorted(os.listdir(SRC)):
        folder = os.path.join(SRC, part)
        if not os.path.isdir(folder): continue
        if part not in PARTS:
            os.symlink(folder, os.path.join(out, part))
            continue
        there = os.path.join(out, part)
        os.makedirs(os.path.join(there, 'rim'))
        for sub in sorted(os.listdir(folder)):
            if sub not in ('rim', '__pycache__'): os.symlink(os.path.join(folder, sub), os.path.join(there, sub))
        book = json.load(open(os.path.join(folder, 'part.json')))
        px = book['size']['px'] / book['size']['L']
        for f in book['frames']:
            if not f['file'].startswith('rim/'): continue
            key = np.asarray(Image.open(os.path.join(folder, 'keys', os.path.basename(f['file']))).convert('RGBA'))
            make(key[..., 3], px, f['anchor'], os.path.basename(f['file']).startswith('horse-')).save(os.path.join(there, f['file']))
            made += 1
    print(f'{made} frames rim-<key> of the offer `{name}` under {os.path.relpath(out, ROOT)}')


# what an offer sets of the painter's levers beside its frames (rig.json's `look` by name; the page's hand lays
# them, rig.json is not written): none yet
LEVERS = dict(built={}, side={}, broken={})


def across():
    """The ring's width as gold-proof.sh reads it: the data's where the tree holds the name, else the plan's line."""
    import re
    s = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    if 'revive_aura_across_L' in s: return s['revive_aura_across_L']['value']
    hit = [m.group(1) for line in open(os.path.join(ROOT, 'game-plan/LEAD-RULINGS.md')) if line.startswith('| LR499 ')
           for m in re.finditer(r'The aura is ([0-9.]+) L across', line)]
    if len(hit) != 1: sys.exit('the plan names the aura\'s width not once')
    return hit[0]


def most():
    """The tick after a rise at which the breath is at its most (rig.json, auraBreathS, at the rules' rate)."""
    s = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    look = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))['look']
    return round(look['auraBreathS'] * s['sim_step_hz']['value'])


# THE SHEET (its own measures, no number of the game)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BAR, GROUND, INK, GAP, WIDE_GAP = 28, (18, 20, 16), (232, 230, 222), 4, 16
MOST = 3_000_000                       # no proof over 3,000,000 B a file (the lead's rule of Dec 3, 8:41 PM MT)
BIG = 3                                # the enlargement: 300 percent, nearest pixel
TILE_L = (3.4, 3.0, 1.8)               # a cut at 100 percent: L wide, L above his ground point, L below it
NEAR_L = (2.0, 1.7, 0.35)              # a cut for 300 percent: the same three
ELITE_L = (3.4, 1.8, 1.8)              # the cut beside an elite at 100 percent: L wide, L above the middle of what differs, L below
ELITE_NEAR_L = (2.4, 1.0, 1.0)         # the same for 300 percent
SEEN = 8                               # a pixel carries the body's light where a channel of it differs by more than this of 255 from the still with none
LEGS_L = 0.3                           # the legs: this far up from his ground point
PIECE = 4                              # a separate piece of light holds at least this many pixels
NAMES = (('built', 'AS BUILT (RIDER 21)'), ('side', 'OFFER 1, THE LOOK WANTED (BUILD-48): LIT FROM ABOVE AND BEHIND HIM'),
         ('broken', 'OFFER 2: BROKEN ALONG THE CONTOUR (not the look, BUILD-48; kept for Brandon\'s eye)'))
GAME_L = (13.0, 4.6, 2.9)              # the game's own cut at 100 percent: L wide (no wider than the window), L above his ground point, L below it
WINDOWS = (('', 'wide window 1920x1080'), ('-phoneUpright', 'upright phone 1179x2556'))
FLOORS = ('palest', 'darkest')
PICK = 'side'
# what my eye says at the sheet, and what a fresh eye would fault: written after the stills were looked at
EYE = ('MY EYE AT THE SHEET (the test is the lead\'s eye): beside the elite at 100 percent offer 1 is not taken for a rim: the elite has a thin gold line round the whole of it, he stands in his own dark edge with gold on plume, shoulder, '
       'cape\'s upper fold, lance, crest and croup alone. At 300 percent there is no band of even width: the gold lies in separate pieces, none on the legs (counted below). In the game\'s own cut the ring is read at once; '
       'over him the gold is thin, a few flecks among the weapons\' lights: the rev makes the rising light richer close behind him and over him (BUILD-48).')
FAULTS = ('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). As built: one thing reads as another (a gold outline, the elite\'s sign). Offer 1: the plume and the cape\'s upper fold turn from red toward gold while it lasts '
          '(does not match the approved picture); at 100 percent his own gold is quiet and hard to find under the weapons\' lights; the mane and the tail are gold over half their depth (flat). '
          'Offer 2: one thing reads as another (yellow blots, a dashed outline); beside an elite it still shares the gold on the contour.')


def still(folder, name):
    return np.asarray(Image.open(os.path.join(OUT, folder, f'{name}.png')).convert('RGB')).astype(np.int16)


def cut(px, x, y, p, size, big=1):
    """A cut of a still round a place on it; what falls outside the still is the sheet's ground."""
    w, up, down = round(size[0] * p), round(size[1] * p), round(size[2] * p)
    x0, y0 = round(x) - w // 2, round(y) - up
    tile = Image.new('RGB', (w, up + down), GROUND)
    im = Image.fromarray(px.astype(np.uint8))
    tile.paste(im.crop((max(x0, 0), max(y0, 0), min(x0 + w, im.width), min(y0 + up + down, im.height))), (max(-x0, 0), max(-y0, 0)))
    return tile.resize((tile.width * big, tile.height * big), Image.NEAREST) if big > 1 else tile


def differ(a, b, what):
    n = int((a != b).any(axis=2).sum())
    if n == 0: sys.exit(f'NOT PROVEN: {what}: the two stills are equal pixel for pixel')
    return n


def light(edge, none, r):
    """The body's light read from the drawn picture: where the still with it (ring and flecks off) differs from the
    still with none; how many pixels, how many of them on the legs, in how many separate pieces."""
    mask = np.abs(edge - none).max(axis=2) > SEEN
    lab, n = ndimage.label(mask, structure=np.ones((3, 3)))
    sizes = ndimage.sum(mask, lab, range(1, n + 1)) if n else []
    ys = np.nonzero(mask)[0]
    legs = int((ys > r['y'] - LEGS_L * r['pxPerL']).sum())
    return int(mask.sum()), legs, int(sum(1 for z in sizes if z >= PIECE))


def sheet(tree_words, elite_words, elite_tick, game_tick):
    font, bold = ImageFont.truetype(FONT, 15), ImageFont.truetype(FONT.replace('Sans', 'Sans-Bold'), 15)
    said, blocks = [], []                # blocks: (words, [[tile, ...] a column of NAMES])
    for suffix, words in WINDOWS:
        for i, floor in enumerate(FLOORS):
            cells, got = [], {}
            for o, _ in NAMES:
                folder = f'floor{suffix}-{o}'
                r = json.load(open(os.path.join(OUT, folder, 'place.json')))['aura'][i]
                none, look, edge = (still(folder, f'gold-{n}-{i}') for n in ('none', 'look', 'edge'))
                differ(look, none, f'{words}, {floor}, {o}: the look and none')
                got[o] = (look, edge, light(edge, none, r))
                cells.append([cut(look, r['x'], r['y'], r['pxPerL'], TILE_L), cut(edge, r['x'], r['y'], r['pxPerL'], NEAR_L, BIG)])
            base = got['built']
            for o in ('side', 'broken'):
                n_look, n_edge = differ(got[o][0], base[0], f'{words}, {floor}: {o} and built'), differ(got[o][1], base[1], f'{words}, {floor}: {o} and built, the body alone')
                a, b = got[o][2], base[2]
                if not a[1] < b[1]: sys.exit(f'NOT PROVEN: {words}, {floor}: the offer {o} lights the legs in {a[1]} pixels, the built look in {b[1]}')
                said.append(f'{words}, {floor} floor, offer `{o}` against the look as built: the stills differ in {n_look:,} pixels with ring and flecks, in {n_edge:,} with the body alone; '
                            f'the body\'s light on the still (against none): {a[0]:,} pixels in {a[2]} separate piece{'s' * (a[2] != 1)}, {a[1]:,} of them on the legs (the lowest {LEGS_L:g} L); as built {b[0]:,} pixels in {b[2]} piece{'s' * (b[2] != 1)}, {b[1]:,} on the legs')
            differ(got['side'][0], got['broken'][0], f'{words}, {floor}: the two offers')
            blocks.append((f'{words.upper()}, {floor} floor: left 100 percent, the whole look; right {BIG}00 percent, the body\'s light alone (ring and flecks off, so that the edge is seen bare)', cells))
    # beside an elite: the same tick of a rise by the rules; he is found where the built look and an offer differ
    rise = {o: still(f'revive-elite-{o}', f'rise-{elite_tick:05d}') for o, _ in NAMES}
    for o in ('side', 'broken'): n = differ(rise[o], rise['built'], f'beside an elite: {o} and built')
    # an offer's pack is another lossy sheet, so a pixel of another picture may differ by a hair: he is where the
    # stills differ by more than SEEN, and what differs elsewhere is counted and said
    apart = np.maximum(np.abs(rise['side'] - rise['built']).max(axis=2), np.abs(rise['broken'] - rise['built']).max(axis=2))
    ys, xs = np.nonzero(apart > SEEN)
    ex, ey = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    p = json.load(open(os.path.join(OUT, 'floor-built', 'place.json')))['aura'][0]['pxPerL']
    if xs.max() - xs.min() > 2 * p or ys.max() - ys.min() > 2 * p: sys.exit('NOT PROVEN: beside an elite: the stills differ farther apart than his picture is wide')
    away = apart.copy()
    away[ys.min():ys.max() + 1, xs.min():xs.max() + 1] = 0
    said.append(f'beside an elite, wide window, tick {elite_tick} of a rise by the rules: the offers differ from the look as built in '
                + ' and '.join(f'{differ(rise[o], rise["built"], o):,} pixels (`{o}`)' for o in ('side', 'broken'))
                + f'; by more than {SEEN} of 255 only within {xs.max() - xs.min() + 1} by {ys.max() - ys.min() + 1} px round ({ex:.0f}, {ey:.0f}), his own picture; '
                + f'outside it {int((away > 0).sum())} pixels differ, by {int(away.max())} of 255 at the most (the offer\'s pack is another lossy sheet)')
    differ(rise['side'], rise['broken'], 'beside an elite: the two offers')
    blocks.append((f'BESIDE AN ELITE WITH ITS GOLD RIM (addendum 020), wide window, tick {elite_tick} of a rise by the rules: {elite_words}',
                   [[cut(rise[o], ex, ey, p, ELITE_L), cut(rise[o], ex, ey, p, ELITE_NEAR_L, BIG)] for o, _ in NAMES]))

    # the look wanted once in the game's own cut, weapons firing: the same rise by the rules, another tick
    game = []
    for suffix, words in WINDOWS:
        folder = f'revive{suffix}-elite-{PICK}'
        fact = json.load(open(os.path.join(OUT, folder, 'revive.json')))
        px = still(folder, f'rise-{game_tick:05d}')
        if (px.shape[1], px.shape[0]) != (fact['width'], fact['height']): sys.exit(f'NOT PROVEN: {folder}: the still is not the window\'s size')
        r, pl = fact['riseRider'], json.load(open(os.path.join(OUT, f'floor{suffix}-built', 'place.json')))['aura'][0]['pxPerL']
        game.append(cut(px, r['x'], r['y'], pl, (min(GAME_L[0], fact['width'] / pl), GAME_L[1], GAME_L[2])))
    differ(still(f'revive-elite-{PICK}', f'rise-{game_tick:05d}'), rise[PICK], 'the game\'s cut and the cut beside an elite')
    blocks.append((f'OFFER 1 ONCE IN THE GAME\'S OWN CUT, 100 percent, weapons firing: tick {game_tick} of a rise by the rules in each window (that of the wide window is the rise of the row above); left the wide window, right the upright phone (its whole width)', game))

    built = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))['look']
    words_of = lambda o: {
        'built': f'the gold lies on the contour at full strength and falls inward over {built["auraFallL"]:g} L: one band of even width round the whole of him, legs and tail too',
        'side': f'the light stands above and {SIDE["fromDeg"]:g} degrees behind him: only what faces it carries gold, falling inward over up to {SIDE["fallL"]:g} L, broad where it is strong; no upright edge, nothing that faces down, nothing in his own shade, nothing on the horse\'s legs',
        'broken': f'the gold stands on the contour in licks with gaps between, each falling inward up to {BROKEN["fallL"]:g} L, at the same places of him on every key',
    }[o]
    notes = [
        ('NOTHING OF THE GAME IS CHANGED. Each offer is another set of the 25 frames rim-<key>, made by script from each key\'s own alpha (no take), packed apart and shown by the proof page; painter, rig.json, ring and flecks as built.', False),
        *[(f'{title}: {words_of(o)}.', False) for o, title in NAMES],
        (EYE, True),
        (FAULTS, False),
        *[(f'MEASURED on the stills: {line}.', False) for line in said if 'palest' in line and 'wide' in line or 'elite' in line],
        ('MEASURED the same on the other three pairs of floor and window; every line in proof/edge-offers.json. ' + tree_words, False),
    ]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    COL = max(sum(t.width for t in c) + GAP * (len(c) - 1) for _, cells in blocks for c in cells if isinstance(c, list))
    W = COL * len(NAMES) + WIDE_GAP * (len(NAMES) - 1) + 2 * WIDE_GAP

    def wrap(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            if probe.textlength((line + ' ' + w).strip(), font=f) > W - 16: lines.append(line); line = w
            else: line = (line + ' ' + w).strip()
        return lines + [line]

    text = [(l, b) for words, b in notes for l in wrap(words, bold if b else font)]
    LINE = 21
    flat = lambda cells: [t for c in cells for t in (c if isinstance(c, list) else [c])]
    H = BAR + sum(BAR + max(t.height for t in flat(cells)) for _, cells in blocks) + LINE * len(text) + 16
    im = Image.new('RGB', (W, H), GROUND)
    d = ImageDraw.Draw(im)
    for k, (o, title) in enumerate(NAMES):
        if d.textlength(title, font=bold) > COL: sys.exit(f'these words are wider than their column: {title}')
        d.text((WIDE_GAP + k * (COL + WIDE_GAP) + COL // 2, BAR // 2), title, font=bold if o == PICK else font, fill=INK, anchor='mm')
    y = BAR
    for words, cells in blocks:
        if d.textlength(words, font=font) > W - 16: sys.exit(f'these words are wider than the sheet: {words}')
        d.text((WIDE_GAP, y + BAR // 2), words, font=font, fill=INK, anchor='lm')
        y += BAR
        tall = max(t.height for t in flat(cells))
        if not isinstance(cells[0], list):                 # a free row: its tiles side by side in the middle
            x = (W - sum(t.width for t in cells) - WIDE_GAP * (len(cells) - 1)) // 2
            for t in cells:
                im.paste(t, (x, y + (tall - t.height) // 2))
                x += t.width + WIDE_GAP
        for k, c in enumerate(cells if isinstance(cells[0], list) else []):
            x = WIDE_GAP + k * (COL + WIDE_GAP) + (COL - sum(t.width for t in c) - GAP * (len(c) - 1)) // 2
            for t in c:
                im.paste(t, (x, y + (tall - t.height) // 2))
                x += t.width + GAP
        y += tall
    y += 8
    for l, b in text:
        d.text((8, y + LINE // 2), l, font=bold if b else font, fill=INK, anchor='lm')
        y += LINE
    what = 'Gold after a rise, the edge that reads as a line, the look as built beside two offers on the palest and the darkest floor, wide window and upright phone, beside an elite and in the game\'s own cut, nothing built'
    name = f'Dusk Knight - {what} - {W}x{H}'
    buf, kind = io.BytesIO(), 'png'
    im.save(buf, 'PNG', optimize=True)
    if buf.tell() > MOST:
        kind = 'jpg'
        for q in range(95, 40, -1):
            buf = io.BytesIO()
            im.save(buf, 'JPEG', quality=q, subsampling=0, optimize=True)
            if buf.tell() <= MOST: break
        else:
            sys.exit(f'{name}: no JPEG of it under {MOST} B')
        said.append(f'the sheet is a JPEG of quality {q} with no colour subsampling: its PNG is over {MOST:,} B')
    with open(os.path.join(HERE, 'proof', f'{name}.{kind}'), 'wb') as f: f.write(buf.getvalue())
    json.dump({'sheet': f'{name}.{kind}', 'bytes': buf.tell(), 'pick': PICK, 'side': SIDE, 'broken': BROKEN, 'levers': LEVERS, 'tree': tree_words, 'elite': elite_words, 'eliteTick': elite_tick, 'gameTick': game_tick, 'eye': EYE, 'faults': FAULTS, 'measured': said},
              open(os.path.join(HERE, 'proof', 'edge-offers.json'), 'w'), indent=1)
    print(f'{name}.{kind}  {buf.tell():,} B')
    for line in said: print('MEASURED', line)


if __name__ == '__main__':
    if sys.argv[1] == 'frames': frames(sys.argv[2])
    elif sys.argv[1] == 'levers': print(''.join(f',{k}:{v}' for k, v in LEVERS[sys.argv[2]].items()))
    elif sys.argv[1] == 'across': print(across())
    elif sys.argv[1] == 'most': print(most())
    elif sys.argv[1] == 'sheet': sheet(sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]))
