#!/usr/bin/env python3
"""THE HEAD PORTRAITS ON THE LOADOUT'S TILES: THE STRAIGHT CUT WHERE THE BODY LEAVES THE SQUARE, AND TWO WAYS TO
BE RID OF IT. A PROPOSAL FOR BRANDON; NO PICTURE OF THE KIT IS CHANGED BY THIS SCRIPT (KIT 153).

    PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_portrait_edge.py "<the head, in words>"

SEEN by the second screens helper on his head 257d68fc (mail of Dec 10, 2026, 10:21 PM MT, with a still): each
portrait is laid whole in the picture's box of its tile, and where the body leaves the square it "ends in a
straight upright cut at the picture's left edge, some pixels inside the tile's well, so the well's brown shows
left of the cut".

The sheet lays every tile of the carried file three ways, from the kit's own files:

  TODAY   the portrait whole in the picture's box of the carried file (as his binder lays it: "at the tile's
          stand-in box, whole").
  A       the same box; the portrait's outer share fades to clear on its four sides. The share is the one the
          portraits' maker already holds (portraits.json `outer`: "nothing needed in the outer tenth", the screens'
          builder's own words), so no px of a head is touched. THE KIT'S: a rule of portraits/make.py; painted
          px of ten working pictures move.
  B       the portrait as it is, laid to cover the well of its tile (the tile's row, `well`), under the tile's
          rim. THE BINDER'S OR THE COMPOSER'S: no picture moves; the box is the row's, not the carried file's.
          The well's box is square at its corners and the tile's corners are cut aslant, so a picture laid to
          the box alone lies over the rim at the four corners (SEEN on this sheet's first take): B needs the
          picture cut to the well's SHAPE. The kit holds no such picture of a tile yet (the tracks have one,
          `well_mask`). On this sheet the shape is the tile's own outline drawn in by the well's bounds (`shape`
          below); that is the sheet's stand-in for it, not a file of the kit.

LAID BY THIS SHEET, NOT BY THE GAME'S PAINTER: the binder that lays the portraits is not on this tree. The tick
and the padlocks of the tiles are left out. IT PROVES BEFORE IT WRITES: for every tile, A and B each differ from
TODAY. No size of the game is typed: the boxes are the carried file's, the wells are the rows', the share is the
maker's. Reads no clock and no random number.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
LAYOUT = 'src/ui/layouts/loadout/focus_ride_out_computer.json'
CACHED = re.compile(r'^art/cache/([a-z_]+?)(?:_1280|_2560)?\.webp$')
# the sheet's own: px a px of the layout is drawn, tiles a row, px a px of the close cut is drawn, the close cut's share of a tile
TIMES, A_ROW, CLOSE, SHARE = 3, 5, 3, 0.45
PAD, GAP = 36, 16
GROUND, INK, SOFT, RULE = (22, 20, 18), (236, 230, 218), (166, 160, 150), (70, 64, 58)
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size):
    return ImageFont.truetype(str(HERE / 'fonts/Vollkorn-wght.ttf'), size)


def soft(pic, outer):
    """The portrait with its outer share faded to clear on its four sides (a smooth step over the share)."""
    w, h = pic.size
    def ramp(n):
        d = np.minimum(np.arange(n) + 0.5, n - (np.arange(n) + 0.5)) / (outer * n)
        t = np.clip(d, 0, 1)
        return t * t * (3 - 2 * t)
    a = np.array(pic).astype(np.float64)
    a[..., 3] *= ramp(h)[:, None] * ramp(w)[None, :]
    return Image.fromarray(a.round().astype(np.uint8), 'RGBA')


def shape(plate, well):
    """The well's shape at the plate's own size: the plate's outline (alpha over half) drawn in by the well's
    bounds on its four sides and, for the slanted corners, by both bounds together. White where the well is."""
    solid = np.array(plate.getchannel('A')) > 127
    left, top, right, bottom = well
    h, w = solid.shape
    out = np.ones_like(solid)
    for dx in (-right, 0, left):
        for dy in (-bottom, 0, top):
            moved = np.zeros_like(solid)
            ys, xs = slice(max(dy, 0), h + min(dy, 0)), slice(max(dx, 0), w + min(dx, 0))
            yd, xd = slice(max(-dy, 0), h + min(-dy, 0)), slice(max(-dx, 0), w + min(-dx, 0))
            moved[ys, xs] = solid[yd, xd]
            out &= moved
    return Image.fromarray((out * 255).astype(np.uint8), 'L')


def tile(plate, size, pic, box, cover):
    """The tile's plate whole in its box, and the picture in `box` of it: whole (contain) or to cover, kept in the box."""
    out = plate.resize(size, Image.LANCZOS)
    x, y, w, h = box
    s = (max if cover else min)(w / pic.width, h / pic.height)
    laid = pic.resize((max(1, round(pic.width * s)), max(1, round(pic.height * s))), Image.LANCZOS)
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    layer.alpha_composite(laid, (round(x + (w - laid.width) / 2), round(y + (h - laid.height) / 2))) if not cover else None
    if cover:
        cx, cy = (laid.width - w) / 2, (laid.height - h) / 2
        layer.alpha_composite(laid.crop((round(cx), round(cy), round(cx) + round(w), round(cy) + round(h))), (round(x), round(y)))
    under = Image.new('RGBA', size, (0, 0, 0, 0))
    under.alpha_composite(out)
    under.alpha_composite(layer)
    return under, layer


def main(head):
    register = json.load(open(ROOT / 'public/assets/ui/kit/register.json', encoding='utf8'))['parts']
    outer = json.load(open(HERE / 'portraits/portraits.json', encoding='utf8'))['outer']
    layout = json.load(open(ROOT / LAYOUT, encoding='utf8'))
    tiles = []

    def walk(e):
        for c in e.get('children', []):
            m = CACHED.match(c.get('picture', ''))
            if m and e.get('part') in register and f'portrait.{m.group(1)}' in register and c.get('crop'):
                tiles.append((e, c, m.group(1)))
            walk(c)
    for e in layout['elements']: walk(e)
    if not tiles: raise SystemExit(f'{LAYOUT} lays no tile with a head')
    plates, shapes = {}, {}
    cells, counts = [], []
    for e, c, pid in tiles:
        part = register[e['part']]
        if e['part'] not in plates: plates[e['part']] = Image.open(ROOT / 'public/assets/ui' / part['file']).convert('RGBA')
        plate = plates[e['part']]
        size = (round(e['box'][2] * TIMES), round(e['box'][3] * TIMES))
        pic = Image.open(ROOT / 'public/assets/ui' / register[f'portrait.{pid}']['file']).convert('RGBA')
        box = [v * TIMES for v in c['box']]
        well = part['well']
        sx, sy = size[0] / plate.width, size[1] / plate.height
        wbox = [well[0] * sx, well[1] * sy, size[0] - (well[0] + well[2]) * sx, size[1] - (well[1] + well[3]) * sy]
        today, _ = tile(plate, size, pic, box, False)
        a, _ = tile(plate, size, soft(pic, outer), box, False)
        b, layer = tile(plate, size, pic, wbox, True)
        # B lies under the tile's rim: the picture is shown only in the well's shape.
        if e['part'] not in shapes: shapes[e['part']] = shape(plate, well)
        cut = np.array(layer)
        cut[..., 3] = (cut[..., 3].astype(np.uint16) * np.array(shapes[e['part']].resize(size, Image.LANCZOS)) // 255).astype(np.uint8)
        b = plate.resize(size, Image.LANCZOS)
        b.alpha_composite(Image.fromarray(cut, 'RGBA'))
        t, aa, bb = (np.array(im.convert('RGB')) for im in (today, a, b))
        da, db = int((t != aa).any(axis=2).sum()), int((t != bb).any(axis=2).sum())
        if da == 0 or db == 0: raise SystemExit(f'{pid}: a way is EQUAL to today: no sheet')
        counts.append((pid, da, db))
        cells.append((e['name'].replace('tile ', ''), today, a, b))
    for pid, da, db in counts: print(f'MEASURED: {pid}: A differs from TODAY in {da:,} px, B in {db:,} px')

    f_title, f_text, f_small = font(34), font(22), font(19)
    cell_w = max(c[1].width for c in cells)
    width = PAD * 2 + A_ROW * cell_w + (A_ROW - 1) * GAP
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]

    blocks = [
        ('title', 'Dusk Knight: the head portraits on the Loadout\'s tiles end in a straight cut where the body leaves the square. Two ways to be rid of it. A PROPOSAL: working pictures, NOT APPROVED, no picture of the kit changed.'),
        ('text', f'{head}. The tiles and the picture\'s boxes of {LAYOUT}, each px of the layout {TIMES} px wide. LAID BY THIS SHEET, NOT BY THE GAME\'S PAINTER; the tick and the padlocks are left out.'),
    ]
    ways = [('TODAY: the portrait whole in the picture\'s box of the carried file. The body ends in a straight cut, and the well\'s brown shows beside it.', 1),
            (f'A, THE KIT\'S: the same box; the portrait\'s outer {outer:g} fades to clear on its four sides (the share the maker already keeps free of the head). Ten working pictures are made again.', 2),
            ('B, THE BINDER\'S: the portrait as it is, laid to cover the well of its tile, under the tile\'s rim. No picture moves. It needs the well\'s shape with its slanted corners, which the kit does not hold yet for a tile: here it is the sheet\'s own stand-in.', 3)]
    for start in range(0, len(cells), A_ROW):
        row = cells[start:start + A_ROW]
        blocks.append(('names', [(c[0], c[1].width) for c in row]))
        for words, at in ways:
            blocks.append(('label', words))
            blocks.append(('row', [c[at] for c in row]))
    # the close cut: the left part of the first mount's tile, each way
    first = next(c for c in cells if c[0].startswith('mount'))
    cw = round(first[1].width * SHARE)
    close = [im.crop((0, 0, cw, im.height)).resize((cw * CLOSE, im.height * CLOSE), Image.NEAREST) for im in first[1:]]
    blocks.append(('label', f'CLOSE, {first[0]}: the left {SHARE:g} of its tile, each px of the tiles above {CLOSE} x {CLOSE}, none smoothed: TODAY, A, B.'))
    blocks.append(('row', close))
    blocks.append(('text', 'MEASURED by the script before it wrote: on every tile A and B each differ from TODAY (the counts are in the kit\'s report). NOT MEASURED: either way drawn by the game\'s painter.'))
    blocks.append(('small', STATUS))

    laid, y = [], PAD
    for kind, what in blocks:
        if kind in ('title', 'text', 'label', 'small'):
            f = {'title': f_title, 'text': f_text, 'label': f_text, 'small': f_small}[kind]
            ink = {'title': INK, 'text': SOFT, 'label': INK, 'small': SOFT}[kind]
            for line in wrapped(what, f):
                laid.append(('t', line, f, ink, PAD, y)); y += round(f.size * 1.32)
            y += GAP // 2
        elif kind == 'names':
            x = PAD
            for words, wide in what:
                laid.append(('t', words, f_text, INK, x, y)); x += wide + GAP
            y += round(f_text.size * 1.32) + GAP // 2
        else:
            x = PAD
            for im in what:
                laid.append(('p', im, x, y)); x += im.width + GAP
            y += max(im.height for im in what) + GAP
    sheet = Image.new('RGB', (width, y + PAD - GAP), GROUND)
    draw = ImageDraw.Draw(sheet)
    for item in laid:
        if item[0] == 't': draw.text((item[4], item[5]), item[1], font=item[2], fill=item[3])
        else:
            ground = Image.new('RGBA', item[1].size, GROUND + (255,))
            ground.alpha_composite(item[1].convert('RGBA'))
            sheet.paste(ground.convert('RGB'), (item[2], item[3]))
    name = f'Dusk Knight - kit the head portraits on the Loadout\'s tiles, the straight cut of today and two ways to be rid of it, a proposal - {sheet.width}x{sheet.height}.png'
    out = HERE / 'proof' / name
    sheet.save(out, optimize=True)
    if out.stat().st_size > 2_000_000:
        out.unlink()
        out = out.with_suffix('.webp')
        sheet.save(out, quality=92, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    main(sys.argv[1])
