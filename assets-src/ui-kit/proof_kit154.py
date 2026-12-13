#!/usr/bin/env python3
"""THE SHAPE OF A TILE'S WELL, WITH ITS SLANTED CORNERS (KIT 154): a portrait laid to cover the well of each of
the three tiles, shown to the well's BOX and shown inside the kit's SHAPE of the well.

    PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_kit154.py "<the head, in words>"

Why (the lead's ruling of Dec 10, 2026, 10:57 PM MT, on KIT 153's sheet): the portraits are to cover the well of
their tile, under its rim. The well's box is square at its corners and the tile's corners are cut aslant, so a
picture shown to the box lies over the rim at the four corners. The three rows now name the shape of their well
(`well_mask`, assets-src/ui-kit/wells/make.py, THE THREE TILES): shown inside it the picture ends on the floor.

Every file is the kit's as it ships (public/assets/ui/kit/register.json): the tile, its shape, a head portrait.
The three are drawn at one size, the largest box in which the Loadout's carried file lays one of them, each px
of the layout TIMES px; the shape is scaled as the tile is, as a painter lays it.

LAID BY THIS SHEET, NOT BY THE GAME'S PAINTER: no binder lays a picture to a tile's well on this tree.
IT PROVES BEFORE IT WRITES: for every tile, BOX and SHAPE differ; they differ nowhere where the scaled shape is
whole; and SHAPE shows the tile's own px wherever the scaled shape is clear. It counts the px that differ in the
four corners shown close and elsewhere (along the edge, where a shape scaled down is neither whole nor clear). No size of the game is typed. Reads no clock and no random number.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_portrait_edge import GAP, GROUND, HERE, INK, LAYOUT, PAD, ROOT, SOFT, STATUS, TIMES, font  # noqa: E402

TILES = ('well.art', 'well.art.chosen', 'well.art.locked')
# the sheet's own: px a px of the tile is drawn in a close cut, the close cut's share of the tile's width
CLOSE, SHARE = 4, 0.14


def main(head):
    register = json.load(open(ROOT / 'public/assets/ui/kit/register.json', encoding='utf8'))['parts']
    layout = json.load(open(ROOT / LAYOUT, encoding='utf8'))
    boxes = {}

    def walk(e):
        if e.get('part') in register and e.get('box'): boxes.setdefault(e['part'], e['box'])
        for c in e.get('children', []): walk(c)
    for e in layout['elements']: walk(e)
    if not any(t in boxes for t in TILES): raise SystemExit(f'{LAYOUT} lays none of the three tiles')
    one_box = max((boxes[t] for t in TILES if t in boxes), key=lambda b: b[2] * b[3])
    portraits = sorted(n for n in register if n.startswith('portrait.'))
    if len(portraits) < len(TILES): raise SystemExit('the register holds fewer portraits than tiles')
    rows = []
    for i, name in enumerate(TILES):
        part = register[name]
        if 'well_mask' not in part: raise SystemExit(f'{name}: the row names no shape of its well')
        plate = Image.open(ROOT / 'public/assets/ui' / part['file']).convert('RGBA')
        shape = Image.open(ROOT / 'public/assets/ui' / part['well_mask']).convert('RGBA').getchannel('A')
        if shape.size != plate.size: raise SystemExit(f'{name}: its shape is not of the tile\'s size')
        box = one_box
        size = (round(box[2] * TIMES), round(box[3] * TIMES))
        tile = plate.resize(size, Image.LANCZOS)
        mask = np.array(shape.resize(size, Image.LANCZOS))
        pic = Image.open(ROOT / 'public/assets/ui' / register[portraits[i]]['file']).convert('RGBA')
        well = part['well']
        sx, sy = size[0] / plate.width, size[1] / plate.height
        x, y, w, h = round(well[0] * sx), round(well[1] * sy), round(size[0] - (well[0] + well[2]) * sx), round(size[1] - (well[1] + well[3]) * sy)
        s = max(w / pic.width, h / pic.height)
        laid = pic.resize((max(w, round(pic.width * s)), max(h, round(pic.height * s))), Image.LANCZOS)
        laid = laid.crop(((laid.width - w) // 2, (laid.height - h) // 2, (laid.width - w) // 2 + w, (laid.height - h) // 2 + h))
        layer = Image.new('RGBA', size, (0, 0, 0, 0)); layer.alpha_composite(laid, (x, y))
        by_box = tile.copy(); by_box.alpha_composite(layer)
        cut = np.array(layer); cut[..., 3] = (cut[..., 3].astype(np.uint16) * mask // 255).astype(np.uint8)
        by_shape = tile.copy(); by_shape.alpha_composite(Image.fromarray(cut, 'RGBA'))
        a, b, t = np.array(by_box), np.array(by_shape), np.array(tile)
        differ = (a != b).any(axis=2)
        if not differ.any(): raise SystemExit(f'{name}: BOX and SHAPE are EQUAL: no sheet')
        if differ[mask == 255].any(): raise SystemExit(f'{name}: BOX and SHAPE differ where the shape is whole')
        c = round(size[0] * SHARE)
        in_corners = np.zeros_like(differ)
        for cx, cy in ((0, 0), (size[0] - c, 0), (0, size[1] - c), (size[0] - c, size[1] - c)): in_corners[cy:cy + c, cx:cx + c] = True
        if (b != t).any(axis=2)[mask == 0].any(): raise SystemExit(f'{name}: SHAPE paints over the tile where the shape is clear')
        over = int(((cut[..., 3] > 0) & (np.array(tile.getchannel('A')) < 128)).sum())
        print(f'MEASURED: {name} at {size[0]} x {size[1]} with {portraits[i]}: BOX and SHAPE differ in {int(differ.sum()):,} px, {int((differ & in_corners).sum()):,} of them in the four corners shown close and the rest along the shape\'s edge where the scaled shape is neither whole nor clear, none where it is whole; SHAPE leaves the tile\'s own px wherever the shape is clear; {over} px of the shown picture on a px the tile paints by less than half')
        corners = []
        for cx, cy in ((0, 0), (size[0] - c, 0), (0, size[1] - c), (size[0] - c, size[1] - c)):
            for im in (by_box, by_shape):
                corners.append(im.crop((cx, cy, cx + c, cy + c)).resize((c * CLOSE, c * CLOSE), Image.NEAREST))
        rows.append((f'{name}, with {portraits[i]}', by_box, by_shape, corners))

    f_title, f_text, f_small = font(34), font(22), font(19)
    c_w = rows[0][3][0].width
    width = PAD * 2 + rows[0][1].width * 2 + GAP + 4 * (2 * c_w + 4) + 4 * GAP
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for word in words.split(' '):
            trial = (line + ' ' + word).strip()
            if probe.textlength(trial, font=f) <= width - 2 * PAD or not line: line = trial
            else: lines.append(line); line = word
        return lines + [line]

    texts = [
        (f_title, INK, 'Dusk Knight: the shape of a tile\'s well, with its slanted corners. A WORKING LOOK by the lead\'s ruling, NOT APPROVED; no picture of the kit moved.'),
        (f_text, SOFT, f'{head}. Each tile at the size of the Loadout\'s largest tile of the three ({LAYOUT}), each px of the layout {TIMES} px. A head portrait is laid to cover the tile\'s well. LAID BY THIS SHEET, NOT BY THE GAME\'S PAINTER.'),
        (f_text, INK, f'In each row: the whole tile shown to the well\'s BOX, then inside the kit\'s SHAPE; then its four corners (upper left, upper right, lower left, lower right), each as a pair BOX | SHAPE, each px {CLOSE} x {CLOSE}, none smoothed.'),
    ]
    items, y = [], PAD
    for f, ink, words in texts:
        for line in wrapped(words, f):
            items.append(('t', line, f, ink, PAD, y)); y += round(f.size * 1.32)
        y += GAP // 2
    for label, by_box, by_shape, corners in rows:
        items.append(('t', label, f_text, INK, PAD, y)); y += round(f_text.size * 1.32) + GAP // 2
        x = PAD
        for im in (by_box, by_shape):
            items.append(('p', im, x, y)); x += im.width + GAP
        for k in range(0, len(corners), 2):
            items.append(('p', corners[k], x, y)); items.append(('p', corners[k + 1], x + c_w + 4, y)); x += 2 * c_w + 4 + GAP
        y += max(by_box.height, c_w) + GAP
    for f, ink, words in ((f_text, SOFT, 'MEASURED by the script before it wrote: in every row BOX and SHAPE differ, nowhere where the scaled shape is whole; SHAPE leaves the tile\'s own px wherever the shape is clear (the counts are in the kit\'s report). NOT MEASURED: the shape laid by the game\'s painter.'), (f_small, SOFT, STATUS)):
        for line in wrapped(words, f):
            items.append(('t', line, f, ink, PAD, y)); y += round(f.size * 1.32)
        y += GAP // 2
    sheet = Image.new('RGB', (width, y + PAD - GAP // 2), GROUND)
    draw = ImageDraw.Draw(sheet)
    for item in items:
        if item[0] == 't': draw.text((item[4], item[5]), item[1], font=item[2], fill=item[3])
        else:
            ground = Image.new('RGBA', item[1].size, GROUND + (255,)); ground.alpha_composite(item[1])
            sheet.paste(ground.convert('RGB'), (item[2], item[3]))
    out = HERE / 'proof' / f'Dusk Knight - kit the shape of a tile\'s well with its slanted corners, a portrait shown to the well\'s box and inside the shape, the three tiles - {sheet.width}x{sheet.height}.png'
    sheet.save(out, optimize=True)
    if out.stat().st_size > 2_000_000:
        out.unlink(); out = out.with_suffix('.webp'); sheet.save(out, quality=92, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    main(sys.argv[1])
