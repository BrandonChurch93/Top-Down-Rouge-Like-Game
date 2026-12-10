#!/usr/bin/env python3
"""The look of the piece well.lined before it is handed in (the kit builder's standing line (e) and his words of
Dec 9, 2026, 3:07 PM MT: "the piece laid at those three sizes times px_per_pt beside the same box by code, and
one corner at 300 percent"). A LOOK BY SCRIPT, NOT A STILL OF THE GAME: no screen of the game is opened.

    python3 assets-src/ui-kit-hand/well.lined/look.py     writes the two sheets under proof/

It reads no clock and no random number; its numbers are in look.json beside it. It makes the piece anew by
make.py (it does not read the PNG), so the sheet is of the script as it stands.

WHAT IS LAID. For each shape that draws a well (src/data/ui/rules.json; the upright phone draws none): the
largest and the smallest box (by its area) of that shape's lined wells, at the shape's px per pt (a half px of a box
rounded to the whole px), on the kit's iron floor (the floor of the Settings panel, panel.frame's `floor`) at
that scale. LEFT, BY CODE: the layout's own element as src/ui/paint.ts `shape` draws it: the box of rounded
corners filled, then the stroke on the box's edge, half of it outside, never thinner than 1 px. RIGHT, THE
PIECE: laid as nine parts, the corners `slice_pt` at the shape's scale, the runs and the middle stretched,
in the SAME box.
HOW THE PIECE IS REDUCED where a shape draws it smaller than it is painted is the engine's and is NOT MEASURED
here. The sheet lays it by whole areas (each px of the screen the mean of the px of the piece it covers), and
the corners are shown a second way too, as a sampler that reads the piece's px linearly at each screen px's
middle and nothing more gives them: the two bounds of what the engine can draw.
"""
import json, sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import make  # noqa: E402

LOOK = json.loads((HERE / 'look.json').read_text(encoding='utf-8'))
WHOLE = make.WHOLE


def over(ground, px):
    """A picture of straight alpha laid over an opaque ground (both float, 0 to 255)."""
    a = px[:, :, 3:4] / WHOLE
    return np.dstack([px[:, :, :3] * a + ground[:, :, :3] * (1 - a), np.full(px.shape[:2], float(WHOLE))])


def floor(scale, wide, high):
    """The kit's floor at a shape's scale, repeated over a field."""
    kit = make.ROOT / make.HAND['kit']
    row = json.loads((kit / make.HAND['kit_rows']).read_text(encoding='utf-8'))['rows'][LOOK['ground']['row']]
    tile = Image.open(kit / row['original']).convert('RGB')
    by = scale / row['px_per_pt']
    if by != 1:
        tile = tile.resize((round(tile.width * by), round(tile.height * by)), Image.LANCZOS)
    t = np.asarray(tile, dtype=np.float64)
    reps = (-(-high // t.shape[0]), -(-wide // t.shape[1]), 1)
    return np.dstack([np.tile(t, reps)[:high, :wide], np.full((high, wide), float(WHOLE))])


def by_code(wide, high, edge, got, scale, radius_pt):
    """The layout's element as the engine draws it, on a clear field `edge` px larger each way."""
    deep = make.depth(wide + 2 * edge, high + 2 * edge, radius_pt * scale + edge) - edge
    half = 0.5
    line = max(1, got['el']['stroke_w'] * scale)
    fill_a = got['face'][1] * np.clip(deep + half, 0, 1)
    line_a = got['rim'][1] * np.clip(line / 2 - np.abs(deep) + half, 0, 1)
    alpha = line_a + fill_a * (1 - line_a)
    rgb = (got['rim'][0][None, None, :] * line_a[:, :, None] + got['face'][0][None, None, :] * (fill_a * (1 - line_a))[:, :, None]) / np.maximum(alpha, np.finfo(float).tiny)[:, :, None]
    return np.dstack([rgb, alpha * WHOLE])


def nine(px, cut, wide, high):
    """The piece at its own px over a box of `wide` by `high` of its px: the corners whole, the runs and the middle stretched."""
    def along(n, full):
        return np.concatenate([np.arange(cut), np.full(full - 2 * cut, cut), np.arange(n - cut, n)])
    ys, xs = along(px.shape[0], high), along(px.shape[1], wide)
    return px[ys][:, xs].astype(np.float64)


def by_areas(px, wide, high):
    """Reduced by whole areas, on colour times alpha."""
    if px.shape[1] == wide and px.shape[0] == high:
        return px
    a = px[:, :, 3:4] / WHOLE
    pre = np.dstack([px[:, :, :3] * a, px[:, :, 3:4]])
    out = np.dstack([np.asarray(Image.fromarray(pre[:, :, c].astype(np.float32), 'F').resize((wide, high), Image.BOX), dtype=np.float64) for c in range(4)])
    a = np.maximum(out[:, :, 3:4] / WHOLE, np.finfo(float).tiny)
    return np.dstack([out[:, :, :3] / a, out[:, :, 3:4]])


def by_sampler(px, wide, high):
    """Read linearly at each screen px's middle, on colour times alpha: a sampler with no smaller copies of the piece."""
    a = px[:, :, 3:4] / WHOLE
    pre = np.dstack([px[:, :, :3] * a, px[:, :, 3:4]])
    def taps(n_from, n_to):
        at = (np.arange(n_to) + 0.5) * n_from / n_to - 0.5
        low = np.clip(np.floor(at).astype(int), 0, n_from - 1)
        return low, np.clip(low + 1, 0, n_from - 1), np.clip(at - np.floor(at), 0, 1)
    y0, y1, fy = taps(px.shape[0], high)
    x0, x1, fx = taps(px.shape[1], wide)
    rows = pre[y0] * (1 - fy)[:, None, None] + pre[y1] * fy[:, None, None]
    out = rows[:, x0] * (1 - fx)[None, :, None] + rows[:, x1] * fx[None, :, None]
    a = np.maximum(out[:, :, 3:4] / WHOLE, np.finfo(float).tiny)
    return np.dstack([out[:, :, :3] / a, out[:, :, 3:4]])


def piece(px, got, scale, wide, high, edge, how):
    """The piece laid as nine parts in a box of the screen, on a clear field `edge` px larger each way."""
    by = got['scale'] / scale
    full = nine(px, got['slice_px'], round(wide * by), round(high * by))
    laid = how(full, wide, high)
    out = np.zeros((high + 2 * edge, wide + 2 * edge, 4))
    out[edge:edge + high, edge:edge + wide] = laid
    return out


def letters(size):
    return ImageFont.truetype(str(make.ROOT / make.HAND['kit'] / LOOK['face']), size)


def to_picture(px):
    return Image.fromarray(np.rint(np.clip(px, 0, WHOLE)).astype(np.uint8), 'RGBA')


def main():
    px, _, got = make.make()
    shapes = make.shapes()
    gap, zoom = LOOK['gap_px'], LOOK['zoom']
    big, small = letters(LOOK['letter_px']), letters(LOOK['small_px'])
    line = LOOK['letter_px'] + gap // 2
    rows, corners = [], []
    for shape in shapes:
        mine = [w for w in got['wells'] if w['shape'] == shape]
        if not mine:
            continue
        scale = shapes[shape]['px_per_pt']
        edge = LOOK['edge_pt'] * scale
        area = lambda w: w['box'][2] * w['box'][3]
        picked = [max(mine, key=area), min(mine, key=area)]
        for which, w in zip(('the largest', 'the smallest'), picked):
            wide, high = round(w['box'][2] * scale), round(w['box'][3] * scale)
            ground = floor(scale, wide + 2 * edge, high + 2 * edge)
            code = over(ground, by_code(wide, high, edge, got, scale, w['radius']))
            laid = over(ground, piece(px, got, scale, wide, high, edge, by_areas))
            rows.append((f'{shape}, {which} well: {w["box"][2]:g} x {w["box"][3]:g} pt at {scale} px per pt = {wide} x {high} px ({w["file"].split("/")[-1]}, `{w["name"]}`)', code, laid))
            if which == 'the largest':
                side = (LOOK['corner_pt'] + LOOK['edge_pt']) * scale
                cut = lambda field: field[:side, :side]
                sampled = over(ground, piece(px, got, scale, wide, high, edge, by_sampler))
                corners.append((shape, scale, [('by code', cut(code)), ('the piece, by whole areas', cut(laid)), ('the piece, by a linear sampler', cut(sampled))]))

    # The corners: each shape's three, at 300 percent; the smallest shape's once more at the larger zoom.
    def grown(field, by):
        p = to_picture(field)
        return p.resize((p.width * by, p.height * by), Image.NEAREST)
    strips = []
    for shape, scale, three in corners:
        strips.append((f'{shape}, {scale} px per pt: the top left corner, {LOOK["corner_pt"]} pt of the well and {LOOK["edge_pt"]} pt of floor, at {zoom * 100} percent', [(n, grown(f, zoom)) for n, f in three]))
    least = min(corners, key=lambda c: c[1])
    strips.append((f'{least[0]} once more, at {LOOK["zoom_small"] * 100} percent', [(n, grown(f, LOOK['zoom_small'])) for n, f in least[2]]))

    probe = ImageDraw.Draw(Image.new('RGBA', (1, 1)))

    def strip_size(title, three):
        """A strip: its title, then its pictures side by side, each under its name and as wide as the wider of the two."""
        cells = [max(p.width, round(probe.textlength(n, font=small))) for n, p in three]
        return max(sum(cells) + gap * (len(cells) - 1), round(probe.textlength(title, font=big))), line + LOOK['small_px'] + gap // 4 + max(p.height for _, p in three), cells
    head = ['THE LINED WELL OF SETTINGS (settings.172): the piece well.lined, a WORKING PICTURE, NOT APPROVED.',
            'A look by script, not a still of the game. Each pair in the SAME box, on the kit\'s iron floor at the shape\'s scale.',
            f'The piece: {px.shape[1]} x {px.shape[0]} px, slice {got["slice_px"]} px each side (slice_pt {got["slice_px"] / got["scale"]:g}), painted at {got["scale"]} px per pt.',
            'Its rim lies INSIDE the box; the stroke by code stands ON the box\'s edge, half of it outside. Its corner is the phone\'s and the iPad\'s radius on every shape.']
    row_words = [f'{words}.  LEFT by code, RIGHT the piece (by whole areas)' for words, _, _ in rows]
    pair_w = max(c.shape[1] for _, c, _ in rows)
    corner_w = max([strip_size(t, three)[0] for t, three in strips] + [round(probe.textlength(w, font=big)) for w in head])
    corner_h = sum(strip_size(t, three)[1] + gap for t, three in strips)
    wide = max(2 * pair_w + 3 * gap, corner_w + 2 * gap, max(round(probe.textlength(w, font=big)) for w in row_words) + 2 * gap)
    high = gap + line * len(head) + gap + corner_h + sum(line + c.shape[0] + gap for _, c, _ in rows) + gap
    sheet = Image.new('RGBA', (wide, high), tuple(LOOK['paper']))
    pen = ImageDraw.Draw(sheet)
    ink = tuple(LOOK['ink'])
    y = gap
    for words in head:
        pen.text((gap, y), words, font=big, fill=ink)
        y += line
    y += gap
    for title, three in strips:
        _, tall, cells = strip_size(title, three)
        pen.text((gap, y), title, font=big, fill=ink)
        at = gap
        for (name, p), cell in zip(three, cells):
            pen.text((at, y + line), name, font=small, fill=ink)
            sheet.paste(p, (at, y + line + LOOK['small_px'] + gap // 4))
            at += cell + gap
        y += tall + gap
    foot_of_corners = y
    for words, (_, code, laid) in zip(row_words, rows):
        pen.text((gap, y), words, font=big, fill=ink)
        y += line
        sheet.paste(to_picture(code), (gap, y))
        sheet.paste(to_picture(laid), (2 * gap + code.shape[1], y))
        y += code.shape[0] + gap

    out = HERE / LOOK['folder']
    out.mkdir(exist_ok=True)
    for kept in out.glob('*.webp'):
        kept.unlink()
    whole = out / LOOK['sheet'].format(w=sheet.width, h=sheet.height)
    sheet.convert('RGB').save(whole, format='WEBP', quality=LOOK['quality'], method=6)
    cut = sheet.crop((0, 0, corner_w + 2 * gap, foot_of_corners))
    part = out / LOOK['corners'].format(w=cut.width, h=cut.height)
    cut.convert('RGB').save(part, format='WEBP', quality=LOOK['quality'], method=6)
    for path in (whole, part):
        print(f'well.lined look: wrote {make.rel(path)} ({path.stat().st_size} bytes)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
