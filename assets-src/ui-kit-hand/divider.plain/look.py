#!/usr/bin/env python3
"""The look of the piece divider.plain before it is handed in (the kit builder's words of Dec 9, 2026, 3:56 PM
MT: "the piece laid on those three widths times px_per_pt in the four shapes, centred on the hairline, at two
or three box heights you pick ..., beside the hairline by code; one tip and the middle at 300 percent").
A LOOK BY SCRIPT, NOT A STILL OF THE GAME: no screen of the game is opened.

    python3 assets-src/ui-kit-hand/divider.plain/look.py     writes the two sheets under proof/

It reads no clock and no random number; its numbers are in look.json beside it. It makes the piece anew by
make.py (it does not read the PNG), so the sheet is of the script as it stands.

WHAT IS LAID. For each of the four shapes (src/data/ui/rules.json) and each of the three rules look.json names:
the layout's own element at the shape's px per pt (a half px of a box rounded to the whole px), on the kit's
iron floor at that scale. BY CODE: the element's box filled with its own `fill`, a colour that fades to nothing
at both ends by the stops the fill names. THE PIECE: laid as a plate (src/ui/kit-register.ts `lay`: the
picture's height fills the box's height, the two caps keep their shape, the run between is laid along) in a box
as wide as the hairline's and as high as each height of look.json, the box's middle on the hairline's middle to
the whole px (a box of an even count of px and a hairline of an odd count lie half a px apart; the record's
`body_middle_px` and `gold_middle_px` say where the rule's own middle lies in the box).
HOW THE PIECE IS REDUCED is the engine's and is NOT MEASURED here. The sheets lay it by whole areas (each px of
the screen the mean of the px of the piece it covers); the close sheet shows the computer a second way too, as
a sampler that reads the piece's px linearly at each screen px's middle and nothing more gives it: the two
bounds of what the engine can draw.
"""
import json, re, sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import make  # noqa: E402

LOOK = json.loads((HERE / 'look.json').read_text(encoding='utf-8'))
WHOLE = make.WHOLE
FADE = re.compile(r'^linear-gradient\(\s*90deg\s*,(.*)\)$')
STOP = re.compile(r'^(#[0-9a-fA-F]+)(?:\s+([0-9.]+)%)?$')


def elements(layout):
    todo = list(layout.get('elements', []))
    while todo:
        el = todo.pop()
        yield el
        todo.extend(c for c in el.get('children', []) if isinstance(c, dict))


def colour(words):
    """A colour of a layout written with a hash: three or four channels of one or two letters each."""
    letters = words[1:]
    if len(letters) in (3, 4):
        letters = ''.join(c + c for c in letters)
    if len(letters) not in (6, 8):
        make.fail(f'`{words}` is no colour this look reads')
    v = [int(letters[i:i + 2], 16) for i in range(0, len(letters), 2)]
    return np.array(v[:3], dtype=np.float64), (v[3] / WHOLE if len(v) == 4 else 1.0)


def stops(fill):
    """The stops of a fill that fades left to right: each its place (a share of the width), its colour, its alpha."""
    m = FADE.match(fill.strip())
    if m is None:
        make.fail(f'`{fill}` is no fade from left to right this look reads')
    parts = [STOP.match(p.strip()) for p in m.group(1).split(',')]
    if any(p is None for p in parts):
        make.fail(f'`{fill}` holds a stop this look does not read')
    out = [[None if p.group(2) is None else float(p.group(2)) / 100, *colour(p.group(1))] for p in parts]
    if out[0][0] is None:
        out[0][0] = 0.0
    if out[-1][0] is None:
        out[-1][0] = 1.0
    if any(s[0] is None for s in out):
        make.fail(f'`{fill}` holds a middle stop with no place')
    return out


def by_code(fill, wide, high):
    """The hairline as the page's rule draws such a fill: between two stops the colour times its alpha runs evenly."""
    at = (np.arange(wide) + 0.5) / wide
    st = stops(fill)
    pre = np.zeros((wide, 4))
    for (p0, c0, a0), (p1, c1, a1) in zip(st, st[1:]):
        inside = (at >= p0) & (at <= p1) if p1 > p0 else np.zeros(wide, dtype=bool)
        t = ((at - p0) / (p1 - p0))[inside] if p1 > p0 else 0
        pre[inside, :3] = (c0 * a0)[None, :] * (1 - t)[:, None] + (c1 * a1)[None, :] * t[:, None]
        pre[inside, 3] = a0 * (1 - t) + a1 * t
    a = np.maximum(pre[:, 3:4], np.finfo(float).tiny)
    line = np.concatenate([pre[:, :3] / a, pre[:, 3:4] * WHOLE], axis=1)
    return np.broadcast_to(line[None], (high, wide, 4)).copy()


def columns(wide, n, px_wide, cap, by):
    """Where each of `n` even steps across a box of `wide` screen px falls on the piece: the caps at the plate's
    scale (`by` screen px a px of the piece), the run between laid along."""
    at = (np.arange(n) + 0.5) * wide / n
    end = cap * by
    run_from, run_to = px_wide - 2 * cap, wide - 2 * end
    left = at / by
    middle = cap + (at - end) * run_from / run_to
    right = px_wide - (wide - at) / by
    return np.where(at < end, left, np.where(at > wide - end, right, middle))


def premultiplied(px):
    f = px.astype(np.float64)
    return np.dstack([f[:, :, :3] * f[:, :, 3:4] / WHOLE, f[:, :, 3:4]])


def straight(pre):
    a = np.maximum(pre[:, :, 3:4] / WHOLE, np.finfo(float).tiny)
    return np.dstack([pre[:, :, :3] / a, pre[:, :, 3:4]])


def by_areas(px, cap, wide, high):
    """The plate reduced by whole areas, on colour times alpha: read at `fine` steps a screen px across, then each
    screen px the mean of what it covers."""
    fine = LOOK['fine']
    at = np.clip(np.floor(columns(wide, wide * fine, px.shape[1], cap, high / px.shape[0])).astype(int), 0, px.shape[1] - 1)
    pre = premultiplied(px)[:, at]
    out = np.dstack([np.asarray(Image.fromarray(pre[:, :, c].astype(np.float32), 'F').resize((wide, high), Image.BOX), dtype=np.float64) for c in range(4)])
    return straight(out)


def by_sampler(px, cap, wide, high):
    """The plate read linearly at each screen px's middle, on colour times alpha: a sampler with no smaller copies."""
    pre = premultiplied(px)
    def taps(at, n):
        low = np.clip(np.floor(at).astype(int), 0, n - 1)
        return low, np.clip(low + 1, 0, n - 1), np.clip(at - np.floor(at), 0, 1)
    x0, x1, fx = taps(columns(wide, wide, px.shape[1], cap, high / px.shape[0]) - 0.5, px.shape[1])
    y0, y1, fy = taps((np.arange(high) + 0.5) * px.shape[0] / high - 0.5, px.shape[0])
    rows = pre[y0] * (1 - fy)[:, None, None] + pre[y1] * fy[:, None, None]
    return straight(rows[:, x0] * (1 - fx)[None, :, None] + rows[:, x1] * fx[None, :, None])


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


def strip(ground, laid, edge, room):
    """A thing laid on the ground: `edge` px of floor at its sides, its middle on the middle of `room` px of height."""
    out = ground[:room + 2 * edge, :laid.shape[1] + 2 * edge].copy()
    top = edge + (room - laid.shape[0]) // 2
    a = laid[:, :, 3:4] / WHOLE
    part = out[top:top + laid.shape[0], edge:edge + laid.shape[1]]
    part[:, :, :3] = laid[:, :, :3] * a + part[:, :, :3] * (1 - a)
    return out


def letters(size):
    return ImageFont.truetype(str(make.ROOT / make.HAND['kit'] / LOOK['face']), size)


def to_picture(px):
    return Image.fromarray(np.rint(np.clip(px, 0, WHOLE)).astype(np.uint8), 'RGBA')


def main():
    px, _, got = make.make()
    cap = got['cap']
    shapes = json.loads((make.ROOT / LOOK['rules_file']).read_text(encoding='utf-8'))['shapes']
    gap, zoom = LOOK['gap_px'], LOOK['zoom']
    big, small = letters(LOOK['letter_px']), letters(LOOK['small_px'])
    line, small_line = LOOK['letter_px'] + gap // 2, LOOK['small_px'] + gap // 4
    groups, closes = [], []
    for shape in shapes:
        scale = shapes[shape]['px_per_pt']
        edge = LOOK['edge_pt'] * scale
        room = max(LOOK['heights_pt']) * scale
        for n, rule in enumerate(LOOK['rules']):
            path = make.ROOT / rule['layout'].format(shape=shape)
            found = [el for el in elements(json.loads(path.read_text(encoding='utf-8'))) if el.get('name') == rule['element']]
            if not found:
                make.fail(f'{make.rel(path)} holds no element named `{rule["element"]}`')
            el = found[0]
            if any(e['box'][2:] != el['box'][2:] or e.get('fill') != el.get('fill') for e in found):
                make.fail(f'{make.rel(path)}: the elements named `{rule["element"]}` are not alike')
            wide, high = round(el['box'][2] * scale), max(1, round(el['box'][3] * scale))
            ground = floor(scale, wide + 2 * edge, room + 2 * edge)
            code = by_code(el['fill'], wide, high)
            rows = [(f'by code, {el["box"][3]:g} pt high', strip(ground, code, edge, room))]
            laid = {}
            for h in LOOK['heights_pt']:
                laid[h] = by_areas(px, cap, wide, h * scale)
                rows.append((f'the piece, its box {h} pt high', strip(ground, laid[h], edge, room)))
            groups.append((f'{shape}, {scale} px per pt. {rule["screen"]}, `{rule["element"]}` ({path.name}): {el["box"][2]:g} pt = {wide} px wide', rows))
            if n == 0:
                side = (LOOK['close_pt'] + LOOK['edge_pt']) * scale
                span = LOOK['close_pt'] * scale
                mid = edge + wide // 2
                cuts = (('the left tip', lambda f: f[:, :side]), ('the middle', lambda f: f[:, mid - span // 2:mid + span // 2]))
                ways = [(name, field) for name, field in rows]
                if scale == min(s['px_per_pt'] for s in shapes.values()):
                    ways += [(f'the piece, its box {h} pt high, by a linear sampler', strip(ground, by_sampler(px, cap, wide, h * scale), edge, room)) for h in LOOK['heights_pt']]
                closes.append((f'{shape}, {scale} px per pt, at {zoom * 100} percent: {rule["screen"]}, {wide} px wide', [(name, [(w, cut(field)) for w, cut in cuts]) for name, field in ways]))

    def grown(field):
        p = to_picture(field)
        return p.resize((p.width * zoom, p.height * zoom), Image.NEAREST)
    probe = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
    reach = lambda words, font: round(probe.textlength(words, font=font))
    head = ['THE PLAIN RULE WITH NO STAR (defeat.98, victory.103, evolve_fuse_choice.146): the piece divider.plain, a WORKING PICTURE, NOT APPROVED.',
            'A look by script, not a still of the game. On the kit\'s iron floor at the shape\'s scale; the middle of the piece\'s box on the hairline\'s, to the whole px.',
            f'The piece: {px.shape[1]} x {px.shape[0]} px, a plate, caps {cap} and {cap} px: the kit\'s divider.arm cut at column {got["cut"]} and mirrored. Nothing scaled.',
            'Reduced here by whole areas; how the engine reduces it is NOT MEASURED.']
    label_w = max(reach(name, small) for _, rows in groups for name, _ in rows) + gap // 2
    wide = max([label_w + rows[0][1].shape[1] for _, rows in groups] + [reach(w, big) for w in head] + [reach(t, big) for t, _ in groups]) + 2 * gap
    high = gap + line * len(head) + gap + sum(line + sum(f.shape[0] + gap // 4 for _, f in rows) + gap for _, rows in groups)
    sheet = Image.new('RGBA', (wide, high), tuple(LOOK['paper']))
    pen = ImageDraw.Draw(sheet)
    ink = tuple(LOOK['ink'])
    y = gap
    for words in head:
        pen.text((gap, y), words, font=big, fill=ink)
        y += line
    y += gap
    for title, rows in groups:
        pen.text((gap, y), title, font=big, fill=ink)
        y += line
        for name, field in rows:
            pen.text((gap, y + (field.shape[0] - LOOK['small_px']) // 2 - gap // 8), name, font=small, fill=ink)
            sheet.paste(to_picture(field), (gap + label_w, y))
            y += field.shape[0] + gap // 4
        y += gap

    close_label = max(reach(name, small) for _, ways in closes for name, _ in ways) + gap // 2
    close_w = max([close_label + sum(grown(f).width + gap for _, f in ways[0][1]) for _, ways in closes] + [reach(w, big) for w in head] + [reach(t, big) for t, _ in closes]) + 2 * gap
    close_h = gap + line * len(head) + gap + sum(line + small_line + sum(grown(pair[0][1]).height + gap // 4 for _, pair in ways) + gap for _, ways in closes)
    close = Image.new('RGBA', (close_w, close_h), tuple(LOOK['paper']))
    pen = ImageDraw.Draw(close)
    y = gap
    for words in head:
        pen.text((gap, y), words, font=big, fill=ink)
        y += line
    y += gap
    for title, ways in closes:
        pen.text((gap, y), title, font=big, fill=ink)
        y += line
        at = gap + close_label
        for w, f in ways[0][1]:
            pen.text((at, y), w, font=small, fill=ink)
            at += grown(f).width + gap
        y += small_line
        for name, pair in ways:
            at = gap + close_label
            tall = grown(pair[0][1]).height
            pen.text((gap, y + (tall - LOOK['small_px']) // 2 - gap // 8), name, font=small, fill=ink)
            for _, f in pair:
                p = grown(f)
                close.paste(p, (at, y))
                at += p.width + gap
            y += tall + gap // 4
        y += gap

    out = HERE / LOOK['folder']
    out.mkdir(exist_ok=True)
    for kept in out.glob('*.webp'):
        kept.unlink()
    for picture, name in ((sheet, LOOK['sheet']), (close, LOOK['close'])):
        path = out / name.format(w=picture.width, h=picture.height)
        picture.convert('RGB').save(path, format='WEBP', quality=LOOK['quality'], method=6)
        print(f'{make.NAME} look: wrote {make.rel(path)} ({path.stat().st_size} bytes)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
