#!/usr/bin/env python3
"""THE KNIGHT RISEN AT THE TOP WALL, THE INTERFACE ON: the four stills and the sheet of close looks (the lead's
mails of Dec 4, 2026, 8:19 AM MT, `how a ring cut by the wall looks`, and 8:47 AM, `The still at the top wall you
promised: with the interface ON`; BUILD-53 point 3: `at a wall NO PART OF THE PAINTED KNIGHT LIES UNDER ANY PIECE
OF THE TOP INTERFACE, the weapons' tray included`).

  wall-still.py "<words of the tree>"

after wall-still.sh's stills. IT PROVES BEFORE IT WRITES, on the stills themselves: that each still is the
window's own size; that the still with the interface differs from the still without (the interface is on); that
his plume is found in the window's middle columns and lies below the lowest pixel the interface draws in those
columns. Where one of these does not hold it stops with `NOT PROVEN` and writes nothing. What it measures beside:
where the wall's dark band lies, and how far above its lower edge the ring's highest segment is painted. The
sheet's own picks, no number of the game, are the named values below.
"""
import io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'out/work/rider/wall')
PROOF = os.path.join(HERE, 'proof')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
MOST = 3_000_000                       # no proof over 3,000,000 B a file
QUALITY = 92                           # the JPEG's quality
BIG = 2                                # the close look's enlargement: 200 percent, nearest pixel
WINDOWS = (('wide', 'wide window', (1920, 1080)), ('ipad', 'iPad', (2048, 1536)),
           ('phoneUpright', 'upright phone', (1179, 2556)), ('phoneSideways', 'sideways phone', (2556, 1179)))
NEAR_L = 1.5                           # his columns: this many L either side of the window's middle column
CUT_L = (2.6, 3.6, 2.0)                # the close look: L either side of the middle column, L above the wall's lower edge, L below it
DARK = 50                              # the wall's band: a pixel darker than this (mean of the channels, of 255)
BAND_AT = 0.03                         # read in the column this share of the width from the left, away from him
BAND_IN = 0.6                          # and in this share of the height from the top
BAND_L = 0.2                           # the band is at least this many L deep
SEG_L = 0.25                           # a segment of the ring: a run of gold along a row at least this many L long (a fleck is narrower)
PLUME = 20                             # a piece of his red holds at least this many pixels
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.')
FAULTS = ('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). Parts pass through each other: THE RING IS NOT CUT BY THE WALL; its upper segments are painted over the wall\'s dark band and over the ground beyond it, '
          'so it floats where no floor is. The painter lays the whole ring round his ground point and is told nothing of the field\'s edge; the cut is the scene\'s (the wall over the floor\'s paint, or the ring\'s item cut at the field\'s edge). '
          'One thing reads as another, in small: the flecks rise over the wall into the grey. Empty or unfinished area, not the knight\'s: the flat grey bands and the grey pill beyond the wall. '
          'The interface: nothing of it lies over the painted knight in any of the four windows; in the upright phone the weapons\' tray ends over his columns, above his plume.')


def stop(why):
    print('NOT PROVEN: ' + why)
    sys.exit(1)


def gold(px):
    r, g, b = (px[..., i].astype(int) for i in range(3))
    return (r > 190) & (g > 120) & (g < 215) & (b < 120) & (r - b > 90)


def red(px):
    r, g, b = (px[..., i].astype(int) for i in range(3))
    return (r > 150) & (g < 90) & (b < 90) & (r - g > 80)


def longest(row):
    best = run = 0
    for v in row:
        run = run + 1 if v else 0
        best = max(best, run)
    return best


def measure(name, size):
    facts = json.load(open(os.path.join(OUT, name + '.facts.json')))
    rec = json.load(open(os.path.join(OUT, 'view-' + name, 'view.json')))
    step = rec['files'][0]['step']
    on_i = Image.open(os.path.join(OUT, 'view-' + name, f'{name}-s{step}-{name}.png')).convert('RGB')
    off_i = Image.open(os.path.join(OUT, 'view-' + name + '-off', f'{name}-s{step}-{name}-plain.png')).convert('RGB')
    if on_i.size != size or off_i.size != size: stop(f'{name}: a still is {on_i.size}, the window is {size}')
    on, off = np.asarray(on_i), np.asarray(off_i)
    h, w = on.shape[:2]
    L = w / facts['view']['w']
    d = (on != off).any(axis=2)
    if not d.any(): stop(f'{name}: the still with the interface equals the still without, pixel for pixel')
    x0, x1 = int(w / 2 - NEAR_L * L), int(w / 2 + NEAR_L * L)
    rows = np.where(d[:, x0:x1].any(axis=1))[0]
    under = int(rows.max()) if len(rows) else -1
    lum = off.astype(int).sum(axis=2) / 3
    dark = lum[:int(h * BAND_IN), int(w * BAND_AT)] < DARK
    band = wall = -1
    y = 0
    while y < len(dark):                # the wall's band: the first unbroken dark run from the top at least BAND_L long
        if dark[y]:
            e = y
            while e + 1 < len(dark) and dark[e + 1]: e += 1
            if e - y + 1 >= BAND_L * L: band, wall = y, e; break
            y = e
        y += 1
    if wall < 0: stop(f'{name}: no dark band of a wall in the column read')
    lab, n = ndimage.label(red(off)[band - int(2 * L):wall + int(L), x0:x1])
    tops = [int(np.where(lab == i)[0].min()) for i in range(1, n + 1) if (lab == i).sum() >= PLUME]
    if not tops: stop(f'{name}: his plume is not found in the middle columns')
    plume = min(tops) + band - int(2 * L)
    if plume <= under: stop(f'{name}: his plume (row {plume}) is not below the interface in his columns (row {under})')
    g = gold(off)
    seg = [y for y in range(max(0, wall - int(4 * L)), wall + 1) if longest(g[y, x0:x1]) >= SEG_L * L]
    high = np.where(g[:wall + int(L), x0:x1].any(axis=1))[0]
    ys, xs = np.where(d)
    return dict(window=name, size=list(size), step=step, tick=rec['files'][0]['run']['tick'], riseStep=facts['riseStep'], at=facts['riseAt'], pxPerL=round(L, 3),
                interfaceDiffers=int(d.sum()), interfaceBox=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())],
                hisColumns=[x0, x1], interfaceLowestRowInHisColumns=under, plumeTopRow=plume, clearPx=plume - under,
                wallBandRows=[band, wall], ringHighestSegmentRow=(min(seg) if seg else None),
                ringRowsOnOrOverTheWall=len([y for y in seg if y <= wall]), ringAboveWallLowerEdgePx=(wall - min(seg) if seg else 0),
                ringAboveBandTopPx=(band - min(seg) if seg else 0), highestGoldRow=(int(high.min()) if len(high) else None),
                replaySha256=rec['files'][0]['replaySha256'], stillSha256=rec['files'][0]['sha256']), on_i


def jpeg(im, path):
    q = QUALITY
    while True:
        buf = io.BytesIO()
        im.save(buf, 'JPEG', quality=q, subsampling=0)
        if buf.tell() <= MOST: break
        q -= 2
    open(path, 'wb').write(buf.getvalue())
    return buf.tell(), q


def wrap(draw, text, font, width):
    out, line = [], ''
    for word in text.split():
        t = (line + ' ' + word).strip()
        if draw.textlength(t, font=font) > width and line:
            out.append(line); line = word
        else: line = t
    return out + [line]


def main(tree):
    os.makedirs(PROOF, exist_ok=True)
    got, cuts, files = [], [], []
    for name, words, size in WINDOWS:
        m, on = measure(name, size)
        path = os.path.join(PROOF, f'Dusk Knight - The knight risen at the top wall of a walled map, the interface on, {words} - {size[0]}x{size[1]}.jpg')
        m['file'], (m['bytes'], m['quality']) = os.path.basename(path), jpeg(on, path)
        L, wall = m['pxPerL'], m['wallBandRows'][1]
        box = (int(size[0] / 2 - CUT_L[0] * L), int(wall - CUT_L[1] * L), int(size[0] / 2 + CUT_L[0] * L), int(wall + CUT_L[2] * L))
        c = on.crop(box)
        cuts.append((words, m, c.resize((c.width * BIG, c.height * BIG), Image.NEAREST)))
        got.append(m)
        print(json.dumps(m))
    f, fb = ImageFont.truetype(FONT, 17), ImageFont.truetype(FONT, 22)
    pad, cap = 16, 96
    cw, ch = max(c.width for _, _, c in cuts), max(c.height for _, _, c in cuts)
    W = pad * 3 + cw * 2
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    head = wrap(probe, 'DUSK KNIGHT. THE KNIGHT RISEN AT THE TOP WALL OF A WALLED MAP (LA1.3), THE INTERFACE ON, IN THE FOUR WINDOWS: each cut at 200 percent round him, the whole stills beside this sheet. ' + tree, fb, W - 2 * pad)
    foot = wrap(probe, FAULTS, f, W - 2 * pad) + wrap(probe, STATUS, f, W - 2 * pad)
    top = pad + len(head) * 28 + 8
    H = top + 2 * (ch + cap + pad) + len(foot) * 22 + pad
    sheet = Image.new('RGB', (W, H), (24, 24, 28))
    dr = ImageDraw.Draw(sheet)
    for i, line in enumerate(head): dr.text((pad, pad + i * 28), line, font=fb, fill=(240, 236, 220))
    for i, (words, m, c) in enumerate(cuts):
        x, y = pad + (i % 2) * (cw + pad), top + (i // 2) * (ch + cap + pad)
        lines = [f'{words} {m["size"][0]}x{m["size"][1]}, step {m["step"]} (world tick {m["tick"]}), {m["step"] - m["riseStep"]} steps after the rise. MEASURED on the still:',
                 f'the interface\'s lowest pixel in his columns: row {m["interfaceLowestRowInHisColumns"]}; his plume\'s top: row {m["plumeTopRow"]}; clear by {m["clearPx"]} px.',
                 f'The wall\'s dark band: rows {m["wallBandRows"][0]} to {m["wallBandRows"][1]}; the ring\'s highest segment: row {m["ringHighestSegmentRow"]},',
                 f'{m["ringAboveWallLowerEdgePx"]} px above the band\'s lower edge and {m["ringAboveBandTopPx"]} px above its top: NOT CUT by the wall.']
        for j, line in enumerate(lines): dr.text((x, y + j * 22), line, font=f, fill=(240, 236, 220))
        sheet.paste(c, (x, y + cap))
    y = top + 2 * (ch + cap + pad)
    for i, line in enumerate(foot): dr.text((pad, y + i * 22), line, font=f, fill=(240, 236, 220))
    path = os.path.join(PROOF, f'Dusk Knight - The knight risen at the top wall, the interface on, close looks in the four windows, the ring not cut by the wall - {W}x{H}.jpg')
    size, q = jpeg(sheet, path)
    json.dump(dict(tree=tree, sheet=dict(file=os.path.basename(path), bytes=size, quality=q), windows=got), open(os.path.join(PROOF, 'wall-still.json'), 'w'), indent=1)
    print(os.path.basename(path), size, q)


if __name__ == '__main__':
    main(sys.argv[1])
