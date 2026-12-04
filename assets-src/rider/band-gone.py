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


if __name__ == '__main__':
    sheet(sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
