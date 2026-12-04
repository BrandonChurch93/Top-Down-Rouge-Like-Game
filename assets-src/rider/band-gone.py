#!/usr/bin/env python3
"""THE EVEN BAND GOES FROM HIS BODY: THE SHEET THAT SETS RIDER 21 BESIDE RIDER 22 (work/manager/BUILD-48.md in the
lead's mail of Dec 4, 2026, 6:12 AM MT: `The even band goes from his body. His body may keep gold only as a light
with a side ... THE TEST ... at 100 percent beside an elite nobody takes his edge for a rim, and at 300 percent
there is no band of even width ... the sheet shows the picked look once in the game's own cut at 100 percent,
weapons firing, in the wide window and on the upright phone`; the lead's eye at the sheet of offers, 6:26 AM MT:
`hold the cape and the plume to their own colour, lit ... the mane and tail lit no deeper than a third`).

  band-gone.py "<words of the tree>" "<words of the union>" <tick beside the elite> <tick of the game's cut>

after band-gone.sh's stills (tag r22) beside those of RIDER 21 (tag r21, of the sheet of offers). IT PROVES BEFORE
IT WRITES, on the stills themselves: that each still of RIDER 22 differs from RIDER 21's; that the body's light of
RIDER 22 lies in more than one piece and nowhere on the legs, where RIDER 21's is one piece; that more of his red
paint under the light stays red; that the ring and the rising light close over him fill more of the picture. Where
one of these does not hold it stops with `NOT PROVEN` and writes nothing. The sheet's own picks, no number of the
game, are the named values below and those of edge-offers.py, whose cuts and measures it uses.
"""
import importlib.util, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('edge_offers', os.path.join(HERE, 'edge-offers.py'))
E = importlib.util.module_from_spec(spec)
spec.loader.exec_module(E)
OUT, ROOT = E.OUT, E.ROOT

NAMES = (('r21', 'AS BUILT TO RIDER 21: ONE BAND OF EVEN WIDTH (ruled a fault, BUILD-48)'), ('r22', 'RIDER 22: A LIGHT WITH A SIDE, FROM ABOVE AND BEHIND HIM'))
NEW = 'r22'
WINDOWS = (('', 'wide window 1920x1080'), ('-phoneUpright', 'upright phone 1179x2556'))
FLOORS = ('palest', 'darkest')
GAME_L = (11.0, 4.6, 2.9)              # the game's own cut at 100 percent: L wide, L above his ground point, L below it
RED = 1.5                              # a pixel is red where its red is this many times its green and its blue, or more
QUALITY = 92                           # the JPEG's quality
MID_L = 0.65                           # the middle of his picture over his ground point (the sheet of offers found him round (950, 531) where he stands on (960, 583))
OVER_L = (1.0, 2.0)                    # close over him: this many L either side of his ground point, this many L above it
# what my eye says at the sheet, and what a fresh eye would fault: written after the stills were looked at
EYE = ('MY EYE AT THE SHEET (the test is the lead\'s eye; it passed offer 1 at 6:26 AM MT): at 300 percent no band of even width and no line lies round him; the gold is on the helm, the shoulder, the lance and lightly on crest and croup; '
       'the cape, the plume and the caparison are red, lit; nothing on the legs, the belly, the underside of the tail. Beside the elite at 100 percent he stands in his own dark edge and is not taken for a rim. '
       'In the game\'s own cut the gold is read at once in both windows: the ring, and now the rising light over him.')
FAULTS = ('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). One thing reads as another: on some ticks the small flames that rise from him stand thick over the cape and the horse\'s shoulder (tick 59 beside the elite), '
          'so that he seems to burn and the cape\'s sun is hidden; the levers are fleckCount and fleckOfRing. Does not match the approved picture, in small: the steel of helm and shoulder is gold while it lasts, by the ruling. '
          'His body\'s own gold is quiet at 100 percent; the safety is read from the ring and the rising light.')


def red(px):
    r, g, b = (px[..., i].astype(float) for i in range(3))
    return (r >= RED * g) & (r >= RED * b)


def held(edge, none):
    """Of the places of his red paint that carry the body's light (read from the drawn picture, as E.light reads
    it), how many there are and how many are still red."""
    lit = (np.abs(edge - none).max(axis=2) > E.SEEN) & red(none)
    return int(lit.sum()), int((lit & red(edge)).sum())


def over(look, edge, r):
    """The ring and the rising light close over him, read from the drawn picture: where the whole look differs from
    the body's light alone, within OVER_L of his ground point."""
    mask = np.abs(look - edge).max(axis=2) > E.SEEN
    x0, x1 = round(r['x'] - OVER_L[0] * r['pxPerL']), round(r['x'] + OVER_L[0] * r['pxPerL'])
    y0, y1 = round(r['y'] - OVER_L[1] * r['pxPerL']), round(r['y'])
    return int(mask[max(y0, 0):y1, max(x0, 0):x1].sum())


def sheet(tree_words, union_words, elite_tick, game_tick):
    font, bold = ImageFont.truetype(E.FONT, 15), ImageFont.truetype(E.FONT.replace('Sans', 'Sans-Bold'), 15)
    said, blocks = [], []
    for suffix, words in WINDOWS:
        for i, floor in enumerate(FLOORS):
            cells, got = [], {}
            for o, _ in NAMES:
                folder = f'floor{suffix}-{o}'
                r = json.load(open(os.path.join(OUT, folder, 'place.json')))['aura'][i]
                none, look, edge = (E.still(folder, f'gold-{n}-{i}') for n in ('none', 'look', 'edge'))
                E.differ(look, none, f'{words}, {floor}, {o}: the look and none')
                got[o] = (look, edge, E.light(edge, none, r), held(edge, none), over(look, edge, r))
                cells.append([E.cut(look, r['x'], r['y'], r['pxPerL'], E.TILE_L), E.cut(edge, r['x'], r['y'], r['pxPerL'], E.NEAR_L, E.BIG)])
            a, b = got[NEW], got['r21']
            n_look, n_edge = E.differ(a[0], b[0], f'{words}, {floor}: the whole look'), E.differ(a[1], b[1], f'{words}, {floor}: the body alone')
            if a[2][1] != 0: sys.exit(f'NOT PROVEN: {words}, {floor}: RIDER 22 lights the legs in {a[2][1]} pixels')
            if not a[2][2] > 1 or b[2][2] != 1: sys.exit(f'NOT PROVEN: {words}, {floor}: the body\'s light lies in {a[2][2]} pieces (RIDER 22) and {b[2][2]} (RIDER 21)')
            if not a[3][1] * b[3][0] > b[3][1] * a[3][0]: sys.exit(f'NOT PROVEN: {words}, {floor}: of his red paint under the light {a[3][1]} of {a[3][0]} stay red (RIDER 22), {b[3][1]} of {b[3][0]} (RIDER 21)')
            if not a[4] > b[4]: sys.exit(f'NOT PROVEN: {words}, {floor}: the ring and the rising light close over him: {a[4]} pixels (RIDER 22), {b[4]} (RIDER 21)')
            said.append(f'{words}, {floor} floor, RIDER 22 against RIDER 21: the stills differ in {n_look:,} pixels with ring and flecks, in {n_edge:,} with the body alone; '
                        f'the body\'s light on the still (against none): {a[2][0]:,} pixels in {a[2][2]} separate pieces, {a[2][1]} of them on the legs (the lowest {E.LEGS_L:g} L), where RIDER 21 had {b[2][0]:,} pixels in {b[2][2]} piece, {b[2][1]:,} on the legs; '
                        f'of the places of his red paint that carry that light {a[3][1]:,} of {a[3][0]:,} are still red (red {RED:g} times green and blue or more), where RIDER 21 had {b[3][1]:,} of {b[3][0]:,}; '
                        f'the ring and the rising light within {OVER_L[0]:g} L either side of him and {OVER_L[1]:g} L over his ground point: {a[4]:,} pixels, where RIDER 21 had {b[4]:,} (the ring is the same in both)')
            blocks.append((f'{words.upper()}, {floor} floor: left 100 percent, the whole look; right {E.BIG}00 percent, the body\'s light alone (ring and flecks off, so that the edge is seen bare)', cells))

    # beside an elite: the same tick of a rise by the rules on the union; he is found where the two stills differ most
    rise = {o: E.still(f'revive-{o}', f'rise-{elite_tick:05d}') for o, _ in NAMES}
    n = E.differ(rise[NEW], rise['r21'], 'beside an elite')
    fact = json.load(open(os.path.join(OUT, f'revive-{NEW}', 'revive.json')))
    r, p = fact['riseRider'], json.load(open(os.path.join(OUT, f'floor-{NEW}', 'place.json')))['aura'][0]['pxPerL']
    blocks.append((f'BESIDE AN ELITE WITH ITS GOLD RIM (addendum 020), wide window, tick {elite_tick} of a rise by the rules, 100 and {E.BIG}00 percent: {union_words}',
                   [[E.cut(rise[o], r['x'], r['y'] - MID_L * p, p, E.ELITE_L), E.cut(rise[o], r['x'], r['y'] - MID_L * p, p, E.ELITE_NEAR_L, E.BIG)] for o, _ in NAMES]))
    said.append(f'beside an elite, wide window, tick {elite_tick} of a rise by the rules: the two stills differ in {n:,} pixels')

    # the game's own cut, weapons firing: the wide window of both, the upright phone of RIDER 22
    game = {o: E.still(f'revive-{o}', f'rise-{game_tick:05d}') for o, _ in NAMES}
    n = E.differ(game[NEW], game['r21'], 'the game\'s cut')
    E.differ(game[NEW], rise[NEW], 'the game\'s cut and the cut beside an elite')
    if (game[NEW].shape[1], game[NEW].shape[0]) != (fact['width'], fact['height']): sys.exit('NOT PROVEN: the wide still is not the window\'s size')
    blocks.append((f'THE GAME\'S OWN CUT, 100 percent, weapons firing: tick {game_tick} of the same rise, the wide window',
                   [[E.cut(game[o], r['x'], r['y'], p, GAME_L)] for o, _ in NAMES]))
    said.append(f'the game\'s own cut, wide window, tick {game_tick}: the two stills differ in {n:,} pixels')
    folder = f'revive-phoneUpright-{NEW}'
    pfact = json.load(open(os.path.join(OUT, folder, 'revive.json')))
    phone = E.still(folder, f'rise-{game_tick:05d}')
    if (phone.shape[1], phone.shape[0]) != (pfact['width'], pfact['height']): sys.exit('NOT PROVEN: the phone\'s still is not the window\'s size')
    pr, pp = pfact['riseRider'], json.load(open(os.path.join(OUT, f'floor-phoneUpright-{NEW}', 'place.json')))['aura'][0]['pxPerL']
    blocks.append((f'THE GAME\'S OWN CUT, 100 percent, weapons firing: RIDER 22 on the upright phone, its whole width, tick {game_tick} of its own rise by the rules',
                   [E.cut(phone, pr['x'], pr['y'], pp, (pfact['width'] / pp, GAME_L[1], GAME_L[2]))]))

    look = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))['look']
    notes = [
        (f'RIDER 22: the light stands above and {look["auraFromDeg"]:g} degrees behind him; only what faces it carries gold, falling inward over up to {look["auraFallL"]:g} L, broad where it is strong; no upright edge, nothing that faces down, '
         f'nothing in his own shade, nothing on the horse\'s legs; the mane and the tail no deeper than {look["auraHairDeep"]:g} of their thickness; coloured paint (cape, plume, caparison, hide, hair) keeps its own colour, lit; the steel takes the gold. '
         f'The rising light: {look["fleckCount"]} flecks at the most, {look["fleckCount"] - round(look["fleckCount"] * look["fleckOfRing"])} of them from him. The ring stands as built. No take: every frame by script from its key.', False),
        (EYE, True),
        (FAULTS, False),
        *[(f'MEASURED on the stills: {line}.', False) for line in said if 'palest' in line and 'wide' in line or 'elite' in line or 'cut' in line],
        ('MEASURED the same on the other three pairs of floor and window; every line in proof/band-gone.json. ' + tree_words, False),
    ]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    flat = lambda cells: [t for c in cells for t in (c if isinstance(c, list) else [c])]
    COL = max(sum(t.width for t in c) + E.GAP * (len(c) - 1) for _, cells in blocks for c in cells if isinstance(c, list))
    W = max(COL * len(NAMES) + E.WIDE_GAP * (len(NAMES) - 1) + 2 * E.WIDE_GAP, max(t.width for _, cells in blocks for t in flat(cells)) + 2 * E.WIDE_GAP)

    def wrap(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            if probe.textlength((line + ' ' + w).strip(), font=f) > W - 16: lines.append(line); line = w
            else: line = (line + ' ' + w).strip()
        return lines + [line]

    text = [(l, b) for words, b in notes if words for l in wrap(words, bold if b else font)]
    LINE = 21
    H = E.BAR + sum(E.BAR * len(wrap(words, font)) + max(t.height for t in flat(cells)) for words, cells in blocks) + LINE * len(text) + 16
    im = Image.new('RGB', (W, H), E.GROUND)
    d = ImageDraw.Draw(im)
    for k, (o, title) in enumerate(NAMES):
        if d.textlength(title, font=bold) > COL: sys.exit(f'these words are wider than their column: {title}')
        d.text((E.WIDE_GAP + k * (COL + E.WIDE_GAP) + COL // 2, E.BAR // 2), title, font=bold if o == NEW else font, fill=E.INK, anchor='mm')
    y = E.BAR
    for words, cells in blocks:
        for l in wrap(words, font):
            d.text((E.WIDE_GAP, y + E.BAR // 2), l, font=font, fill=E.INK, anchor='lm')
            y += E.BAR
        tall = max(t.height for t in flat(cells))
        if not isinstance(cells[0], list):
            x = (W - sum(t.width for t in cells) - E.WIDE_GAP * (len(cells) - 1)) // 2
            for t in cells:
                im.paste(t, (x, y + (tall - t.height) // 2))
                x += t.width + E.WIDE_GAP
        for k, c in enumerate(cells if isinstance(cells[0], list) else []):
            x = E.WIDE_GAP + k * (COL + E.WIDE_GAP) + (COL - sum(t.width for t in c) - E.GAP * (len(c) - 1)) // 2
            for t in c:
                im.paste(t, (x, y + (tall - t.height) // 2))
                x += t.width + E.GAP
        y += tall
    y += 8
    for l, b in text:
        d.text((8, y + LINE // 2), l, font=bold if b else font, fill=E.INK, anchor='lm')
        y += LINE
    what = 'Gold after a rise, the even band gone, RIDER 21 beside RIDER 22 on the palest and the darkest floor, wide window and upright phone, beside an elite and in the game\'s own cut'
    name = f'Dusk Knight - {what} - {W}x{H}'
    # a sheet that sets two states side by side is a JPEG of quality 92 (the rule as Q1 names it, O1106); a lower
    # quality only where the file would be over the proofs' most, and then said
    kind = 'jpg'
    for q in range(QUALITY, 40, -1):
        buf = io.BytesIO()
        im.save(buf, 'JPEG', quality=q, subsampling=0, optimize=True)
        if buf.tell() <= E.MOST: break
    else:
        sys.exit(f'{name}: no JPEG of it under {E.MOST} B')
    said.append(f'the sheet is a JPEG of quality {q} with no colour subsampling' + (f': at {QUALITY} it is over {E.MOST:,} B' if q != QUALITY else ''))
    with open(os.path.join(HERE, 'proof', f'{name}.{kind}'), 'wb') as f: f.write(buf.getvalue())
    json.dump({'sheet': f'{name}.{kind}', 'bytes': buf.tell(), 'tree': tree_words, 'union': union_words, 'eliteTick': elite_tick, 'gameTick': game_tick, 'eye': EYE, 'faults': FAULTS, 'measured': said},
              open(os.path.join(HERE, 'proof', 'band-gone.json'), 'w'), indent=1)
    print(f'{name}.{kind}  {buf.tell():,} B')
    for line in said: print('MEASURED', line)


def breath():
    """The ticks after a rise at which the breath is at its least and at its most (rig.json, auraBreathS, at the rules' rate)."""
    s = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    most = round(json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))['look']['auraBreathS'] * s['sim_step_hz']['value'])
    return most // 2, most


# THE OTHER WINDOWS AND THE SETTINGS (band-gone.py more)
MORE_WINDOWS = (('phoneUpright', '-phoneUpright'), ('ipad', '-ipad'), ('phoneSideways', '-phoneSideways'))    # the window's key in config/showcase.json, its stills' folder
SETTINGS = (('on', 'FLASHING ON (the player\'s word as it ships): the light breathes, the flecks rise'),
            ('reduced', 'FLASHING REDUCED, AND FLASHING OFF (one picture, see MEASURED): nothing of it breathes, one strength; the flecks rise'),
            ('calm', 'REDUCE MOTION: nothing of it breathes, one strength; no fleck rises; the ring stands'))
SAME = ('reduced', 'off')              # the two settings that are one picture here (BUILD-43, 5 (c))
STRONG = 50                            # the strength of the body's light on a still: the mean of this many greatest differences of green from the still with none
STEP = 0.1                             # the breath is seen where the strength at its most is over the strength at its least by more than this share of it; one strength where under a tenth of that
MORE_EYE = ('MY EYE AT THE SHEET: in the iPad and on both phones the same picture as in the wide window: gold on helm, shoulder, lance, lightly on crest and croup, the cape and the caparison red, lit; no band, nothing on the legs. '
            'With Flashing on the body\'s gold is plainly fuller at the breath\'s most; reduced and off it stands between the two and does not move; under Reduce Motion the ring and the still light alone carry the safety, and they read at once.')
MORE_FAULTS = ('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). Empty or unfinished area, in small: under Reduce Motion nothing rises, so the gold is the ring and a quiet light on the steel; at 100 percent on the darkest floor the body\'s share of it is slight. '
               'One thing reads as another, in small: where the ring\'s segment behind him stands over his helm, the flecks of that segment and those of his helm stack into one tall flame over his head on some ticks.')


def strength(edge, none):
    return float(np.sort((edge - none)[..., 1].ravel())[::-1][:STRONG].mean())


def more(tag, tree_words):
    font, bold = ImageFont.truetype(E.FONT, 15), ImageFont.truetype(E.FONT.replace('Sans', 'Sans-Bold'), 15)
    named = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    least, most = breath()
    said, blocks = [], []
    for key, suffix in MORE_WINDOWS:
        folder = f'floor{suffix}-{tag}'
        place = json.load(open(os.path.join(OUT, folder, 'place.json')))
        want = (named[key]['width'], named[key]['height'])
        # the still of the breath's most: the first tick of a folder's stills carries no tick in its name
        if most not in place['afters']: sys.exit(f'NOT PROVEN: {key}: no still at tick {most} (the folder holds {place["afters"]})')
        at = '' if place['afters'][0] == most else f'-{most}'
        cells = []
        for i, floor in enumerate(FLOORS):
            r = place['aura'][i]
            none, look, edge = (E.still(folder, f'gold-{n}-{i}{at}') for n in ('none', 'look', 'edge'))
            if (look.shape[1], look.shape[0]) != want: sys.exit(f'NOT PROVEN: {key}: the still is {look.shape[1]}x{look.shape[0]}, the window {want[0]}x{want[1]}')
            n = E.differ(look, none, f'{key}, {floor}: the look and none')
            px, legs, pieces = E.light(edge, none, r)
            if legs != 0 or not pieces > 1: sys.exit(f'NOT PROVEN: {key}, {floor}: the body\'s light lies in {pieces} pieces, {legs} pixels of it on the legs')
            said.append(f'{named[key]["name"]} ({key}), {floor} floor: the still is {look.shape[1]}x{look.shape[0]}, the window\'s own size by config/showcase.json; the look differs from none in {n:,} pixels; '
                        f'the body\'s light on the still: {px:,} pixels in {pieces} separate pieces, {legs} on the legs (the lowest {E.LEGS_L:g} L); he stands at {r["pxPerL"]:.1f} pixels the L')
            cells.append([E.cut(look, r['x'], r['y'], r['pxPerL'], E.TILE_L), E.cut(edge, r['x'], r['y'], r['pxPerL'], E.NEAR_L, E.BIG)])
        blocks.append((f'{named[key]["name"].upper()} {want[0]}x{want[1]}, tick {most} after a rise (the breath\'s most), the palest floor and the darkest: each 100 percent, the whole look, and {E.BIG}00 percent, the body\'s light alone', cells))

    # the settings, wide window, the palest floor: the breath's least and its most
    got = {}
    for o in dict.fromkeys([o for o, _ in SETTINGS] + list(SAME)):
        folder = f'floor-{tag}-{o}'
        r = json.load(open(os.path.join(OUT, folder, 'place.json')))['aura'][0]
        got[o] = dict(r=r, **{f'{n}{t}': E.still(folder, f'gold-{n}-0{t}') for n in ('none', 'look', 'edge', 'bare') for t in ('', f'-{most}')})
    for t in ('', f'-{most}'):
        for n in ('none', 'look', 'edge', 'bare'):
            if (got[SAME[0]][n + t] != got[SAME[1]][n + t]).any(): sys.exit(f'NOT PROVEN: Flashing {SAME[0]} and {SAME[1]} are not one picture ({n}{t})')
        if (got['on']['none' + t] != got['calm']['none' + t]).any() or (got['on']['none' + t] != got['reduced']['none' + t]).any(): sys.exit(f'NOT PROVEN: with no gold the settings are not one picture ({t})')
    said.append(f'Flashing {SAME[0]} and Flashing {SAME[1]}, wide window, ticks {least} and {most}: equal pixel for pixel in all eight stills (none, the look, the body alone, the look without flecks), so the sheet shows them once; with no gold all four settings are one picture')
    rows = []
    for o, words in SETTINGS:
        g = got[o]
        low, high = strength(g['edge'], g['none']), strength(g['edge' + f'-{most}'], g['none' + f'-{most}'])
        fl = [int((g['look' + t] != g['bare' + t]).any(axis=2).sum()) for t in ('', f'-{most}')]
        g['low'], g['high'], g['flecks'] = low, high, fl
        rows.append((f'{words}. Wide window, the palest floor: 100 percent at tick {least} (the breath\'s least) and tick {most} (its most); {E.BIG}00 percent, the body\'s light alone, at the same two',
                     [[E.cut(g['look'], g['r']['x'], g['r']['y'], g['r']['pxPerL'], E.TILE_L), E.cut(g['look' + f'-{most}'], g['r']['x'], g['r']['y'], g['r']['pxPerL'], E.TILE_L),
                       E.cut(g['edge'], g['r']['x'], g['r']['y'], g['r']['pxPerL'], E.NEAR_L, E.BIG), E.cut(g['edge' + f'-{most}'], g['r']['x'], g['r']['y'], g['r']['pxPerL'], E.NEAR_L, E.BIG)]]))
    on, red_, calm = got['on'], got['reduced'], got['calm']
    step = on['high'] - on['low']
    if not step > STEP * on['low']: sys.exit(f'NOT PROVEN: Flashing on: the body\'s light is {on["low"]:.1f} at the least and {on["high"]:.1f} at the most')
    for o in ('reduced', 'calm'):
        if not abs(got[o]['high'] - got[o]['low']) < STEP * step: sys.exit(f'NOT PROVEN: {o}: the body\'s light is {got[o]["low"]:.1f} and {got[o]["high"]:.1f}')
        if not on['low'] < got[o]['low'] < on['high']: sys.exit(f'NOT PROVEN: {o}: its one strength {got[o]["low"]:.1f} is not between {on["low"]:.1f} and {on["high"]:.1f}')
    if calm['flecks'] != [0, 0]: sys.exit(f'NOT PROVEN: Reduce Motion: the look and the look without flecks differ in {calm["flecks"]} pixels')
    if not min(on['flecks'] + red_['flecks']) > 0: sys.exit('NOT PROVEN: with full motion no fleck is on the still')
    for t in ('', f'-{most}'):
        E.differ(on['look' + t], red_['look' + t], f'Flashing on and reduced, {t}')
        E.differ(red_['look' + t], calm['look' + t], f'Flashing reduced and Reduce Motion, {t}')
        if (red_['edge' + t] != calm['edge' + t]).any(): sys.exit('NOT PROVEN: the body\'s light under Reduce Motion is not that of Flashing reduced')
    said.append(f'the strength of the body\'s light on the still (the mean of the {STRONG} greatest differences of green from the still with none, of 255), tick {least} and tick {most}: '
                f'Flashing on {on["low"]:.1f} and {on["high"]:.1f}; reduced and off {red_["low"]:.1f} and {red_["high"]:.1f}; Reduce Motion {calm["low"]:.1f} and {calm["high"]:.1f} '
                f'(he breathes in his idle between the two ticks, so the two stills are not one picture; the light on him holds one strength)')
    said.append(f'the flecks on the still (where the look differs from the look laid with no fleck), tick {least} and tick {most}: Flashing on {on["flecks"][0]:,} and {on["flecks"][1]:,} pixels; '
                f'reduced and off {red_["flecks"][0]:,} and {red_["flecks"][1]:,}; Reduce Motion {calm["flecks"][0]} and {calm["flecks"][1]}: equal pixel for pixel, no fleck is laid; '
                f'the body\'s light alone under Reduce Motion is that of Flashing reduced pixel for pixel')
    blocks += rows

    notes = [(MORE_EYE, True), (MORE_FAULTS, False), *[(f'MEASURED on the stills: {line}.', False) for line in said],
             (tree_words, False)]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    width = lambda cells: sum(sum(t.width for t in c) + E.GAP * (len(c) - 1) for c in cells) + E.WIDE_GAP * (len(cells) - 1)
    W = max(width(cells) for _, cells in blocks) + 2 * E.WIDE_GAP

    def wrap(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            if probe.textlength((line + ' ' + w).strip(), font=f) > W - 16: lines.append(line); line = w
            else: line = (line + ' ' + w).strip()
        return lines + [line]

    text = [(l, b) for words, b in notes for l in wrap(words, bold if b else font)]
    LINE = 21
    H = sum(E.BAR * len(wrap(words, font)) + max(t.height for c in cells for t in c) for words, cells in blocks) + LINE * len(text) + 24
    im = Image.new('RGB', (W, H), E.GROUND)
    d = ImageDraw.Draw(im)
    y = 0
    for words, cells in blocks:
        for l in wrap(words, font):
            d.text((E.WIDE_GAP, y + E.BAR // 2), l, font=font, fill=E.INK, anchor='lm')
            y += E.BAR
        tall = max(t.height for c in cells for t in c)
        x = (W - width(cells)) // 2
        for c in cells:
            for t in c:
                im.paste(t, (x, y + (tall - t.height) // 2))
                x += t.width + E.GAP
            x += E.WIDE_GAP - E.GAP
        y += tall
    y += 8
    for l, b in text:
        d.text((8, y + LINE // 2), l, font=bold if b else font, fill=E.INK, anchor='lm')
        y += LINE
    what = 'Gold after a rise, RIDER 23 in the iPad and on both phones, and in the wide window with Flashing on, reduced and off and with Reduce Motion'
    name = f'Dusk Knight - {what} - {W}x{H}'
    for q in range(QUALITY, 40, -1):
        buf = io.BytesIO()
        im.save(buf, 'JPEG', quality=q, subsampling=0, optimize=True)
        if buf.tell() <= E.MOST: break
    else:
        sys.exit(f'{name}: no JPEG of it under {E.MOST} B')
    said.append(f'the sheet is a JPEG of quality {q} with no colour subsampling' + (f': at {QUALITY} it is over {E.MOST:,} B' if q != QUALITY else ''))
    with open(os.path.join(HERE, 'proof', f'{name}.jpg'), 'wb') as f: f.write(buf.getvalue())
    json.dump({'sheet': f'{name}.jpg', 'bytes': buf.tell(), 'tree': tree_words, 'ticks': [least, most], 'eye': MORE_EYE, 'faults': MORE_FAULTS, 'measured': said},
              open(os.path.join(HERE, 'proof', 'band-gone-more.json'), 'w'), indent=1)
    print(f'{name}.jpg  {buf.tell():,} B')
    for line in said: print('MEASURED', line)


# THE FLECKS OVER HIM, ONE STRIP OF TICKS (band-gone.py strip)
STRIP_L = (3.0, 2.3, 0.9)              # a cut of the strip at 100 percent: L wide, L above his ground point, L below it
STRIP_EYE = ('MY EYE AT THE STRIP: he is a rider in a ring of rising light and no longer a rider on fire. His body, the caparison and the cape with its sun are read on every tick; '
             'the flames stand up off helm, shoulder and croup behind him and small ones lick at the hooves.')
STRIP_FAULTS = ('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). One thing reads as another, in small: on some ticks the flames over his helm stack with the flecks of the ring\'s segment behind him into one tall flame over his head. '
                'Flicker or pop: none seen; a fleck under his layers comes up from behind his contour and is not cut on.')


def strip(tag, was, ticks, worst, tree_words, measured):
    """One strip of ticks of a rise by the rules, the worst tick in it, of the tree `tag`; with `was` (a tag, or '-')
    the same ticks of the same ride as it was built before, above it. `worst`: the tick at which the flecks hide
    the most of him now, by the test; after it the tick at which they hid the most as it was. Proven on the
    stills: each is the window's size; each tick differs from the tick before; and each differs from the same
    tick as it was."""
    font, bold = ImageFont.truetype(E.FONT, 15), ImageFont.truetype(E.FONT.replace('Sans', 'Sans-Bold'), 15)
    if any(t not in ticks for t in worst): sys.exit(f'NOT PROVEN: a worst tick of {worst} is not in the strip')
    tags = ([was] if was != '-' else []) + [tag]
    said, got = [], {}
    for o in tags:
        fact = json.load(open(os.path.join(OUT, f'revive-{o}', 'revive.json')))
        got[o] = (fact, [E.still(f'revive-{o}', f'rise-{t:05d}') for t in ticks])
        for t, px in zip(ticks, got[o][1]):
            if (px.shape[1], px.shape[0]) != (fact['width'], fact['height']): sys.exit(f'NOT PROVEN: {o}, tick {t}: the still is not the window\'s size')
        least = min(E.differ(a, b, f'{o}: ticks {s} and {t}') for a, b, s, t in zip(got[o][1], got[o][1][1:], ticks, ticks[1:]))
        said.append(f'{o}: {len(ticks)} stills of {fact["width"]}x{fact["height"]}, the window\'s size; each tick differs from the tick before, the least by {least:,} pixels; the prompt at step {fact["prompt"]["step"]}, risen at tick {fact["rise"]["tick"]}')
    if len(tags) == 2:
        a, b = got[tags[0]][0], got[tags[1]][0]
        if (a['rise']['tick'], a['replay']) != (b['rise']['tick'], b['replay']): sys.exit('NOT PROVEN: the two rows are not one ride')
        n = [E.differ(x, y, f'tick {t}: as it was and now') for x, y, t in zip(got[tags[0]][1], got[tags[1]][1], ticks)]
        said.append(f'the same ride, the same ticks, as it was and now: every pair of stills differs, the least by {min(n):,} pixels; ' + '; '.join(f'at tick {t} by {n[ticks.index(t)]:,}' for t in worst))
    p = json.load(open(os.path.join(OUT, f'floor-{tag}', 'place.json')))['aura'][0]['pxPerL']
    rows = []
    for o in tags:
        r = got[o][0]['riseRider']
        rows.append((o, [E.cut(px, r['x'], r['y'], p, STRIP_L) for px in got[o][1]], [E.cut(got[o][1][ticks.index(t)], r['x'], r['y'] - MID_L * p, p, E.ELITE_NEAR_L, E.BIG) for t in worst]))
    cell = rows[0][1][0]
    near = rows[0][2][0]
    W = max(len(ticks) * (cell.width + E.GAP) - E.GAP, len(rows) * len(worst) * (near.width + E.WIDE_GAP) - E.WIDE_GAP) + 2 * E.WIDE_GAP
    notes = [(STRIP_EYE, True), (STRIP_FAULTS, False), *[(f'MEASURED on the stills: {line}.', False) for line in said], (measured, False), (tree_words, False)]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrap(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            if probe.textlength((line + ' ' + w).strip(), font=f) > W - 16: lines.append(line); line = w
            else: line = (line + ' ' + w).strip()
        return lines + [line]

    text = [(l, b) for words, b in notes if words for l in wrap(words, bold if b else font)]
    title = {tag: 'RIDER 23: THE FLECKS BORN OF HIM RISE FROM HELM, SHOULDERS AND CROUP UNDER HIS LAYERS, AND THIN AND LOW FROM THE GROUND AT THE HOOVES', was: 'AS BUILT TO RIDER 22 (ruled: fewer over him)'}
    LINE = 21
    H = len(rows) * (2 * E.BAR + cell.height) + 2 * E.BAR + near.height + LINE * len(text) + 24
    im = Image.new('RGB', (W, H), E.GROUND)
    d = ImageDraw.Draw(im)
    y = 0
    for o, cuts, _ in rows:
        d.text((E.WIDE_GAP, y + E.BAR // 2), f'{title[o]}. A rise by the rules, weapons firing, wide window, 100 percent', font=bold if o == tag else font, fill=E.INK, anchor='lm')
        y += E.BAR
        for k, (t, c) in enumerate(zip(ticks, cuts)):
            x = E.WIDE_GAP + k * (cell.width + E.GAP)
            d.text((x + 4, y + E.BAR // 2), f'tick {t}' + (', THE WORST NOW' if t == worst[0] else ', the worst as it was' if t in worst else ''), font=bold if t == worst[0] else font, fill=E.INK, anchor='lm')
            im.paste(c, (x, y + E.BAR))
        y += E.BAR + cell.height
    d.text((E.WIDE_GAP, y + E.BAR // 2), f'THE WORST TICKS at {E.BIG}00 percent: the tick at which the flecks hide the most of him, by the test\'s measure', font=font, fill=E.INK, anchor='lm')
    y += E.BAR
    x = (W - len(rows) * len(worst) * (near.width + E.WIDE_GAP) + E.WIDE_GAP) // 2
    for t in worst:
        for o, _, nears in rows:
            d.text((x + 4, y + E.BAR // 2), f'tick {t}, ' + ('RIDER 23' if o == tag else 'as built to RIDER 22'), font=bold if o == tag else font, fill=E.INK, anchor='lm')
            im.paste(nears[worst.index(t)], (x, y + E.BAR))
            x += near.width + E.WIDE_GAP
    y += E.BAR + near.height + 8
    for l, b in text:
        d.text((8, y + LINE // 2), l, font=bold if b else font, fill=E.INK, anchor='lm')
        y += LINE
    what = 'Gold after a rise, the flecks over him, one strip of ticks of a rise by the rules with the worst tick in it' + (', RIDER 22 over RIDER 23' if len(rows) == 2 else ', RIDER 23')
    name = f'Dusk Knight - {what} - {W}x{H}'
    for q in range(QUALITY, 40, -1):
        buf = io.BytesIO()
        im.save(buf, 'JPEG', quality=q, subsampling=0, optimize=True)
        if buf.tell() <= E.MOST: break
    else:
        sys.exit(f'{name}: no JPEG of it under {E.MOST} B')
    said.append(f'the sheet is a JPEG of quality {q} with no colour subsampling' + (f': at {QUALITY} it is over {E.MOST:,} B' if q != QUALITY else ''))
    with open(os.path.join(HERE, 'proof', f'{name}.jpg'), 'wb') as f: f.write(buf.getvalue())
    json.dump({'sheet': f'{name}.jpg', 'bytes': buf.tell(), 'tree': tree_words, 'ticks': ticks, 'worst': worst, 'eye': STRIP_EYE, 'faults': STRIP_FAULTS, 'measured': said, 'byTheTest': measured},
              open(os.path.join(HERE, 'proof', 'flecks-strip.json'), 'w'), indent=1)
    print(f'{name}.jpg  {buf.tell():,} B')
    for line in said: print('MEASURED', line)


if __name__ == '__main__':
    if sys.argv[1] == 'breath': print(','.join(str(t) for t in breath())); sys.exit(0)
    if sys.argv[1] == 'more': more(sys.argv[2], sys.argv[3]); sys.exit(0)
    if sys.argv[1] == 'strip': strip(sys.argv[2], sys.argv[3], [int(t) for t in sys.argv[4].split(',')], [int(t) for t in sys.argv[5].split(',')], sys.argv[6], sys.argv[7] if len(sys.argv) > 7 else ''); sys.exit(0)
    sheet(sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
