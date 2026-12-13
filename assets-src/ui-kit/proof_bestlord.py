#!/usr/bin/env python3
"""THE TRACK OF THE BEST LORD'S BAR, CARRIED FROM THE RECORD (KIT 152; work/OWED.md row O2012).

    PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_bestlord.py "<the head, in words>"

The sheet shows, from the kit's own files and nothing else:

  1. the record's picture whole, at its own px (assets-src/ui-kit/original/redraw/, a byte copy);
  2. the picture as it ships, baked narrower to the most a side may be (assets-src/ui-kit/narrow/);
  3. its two ends, each px drawn LARGE x LARGE, none smoothed;
  4. the bar at the box the record's layout of the Land view gives it (kit.json, `awaited`: the layout is read
     from git by its blob), each px of the layout drawn TIMES px wide: the boss's track, which stands in today,
     and the best lord's, each with the fill and the amount the layout names, kept inside the shape of the well.

THE BARS OF 4 ARE LAID BY THIS SHEET, NOT BY THE GAME'S PAINTER: no carried layout names the part yet. A plate is
laid as a plate is: the two caps at the box's height over the picture's, the run stretched between them.
IT PROVES BEFORE IT WRITES: the two bars of 4 differ, and each differs from its track with no fill.
No size of the game is typed: the box, the fill and its amount are the layout's, the caps and the well are the
rows'. Reads no clock and no random number.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TRACK, STANDS_IN = 'bar.bestlord.track', 'bar.boss.track'
# the sheet's own: how large a px of an end is drawn, how many px a px of the layout is drawn, the px of an end shown
LARGE, TIMES, END = 4, 3, 150
PAD, GAP = 36, 18
GROUND, INK, SOFT, RULE = (22, 20, 18), (236, 230, 218), (166, 160, 150), (70, 64, 58)
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size):
    return ImageFont.truetype(str(HERE / 'fonts/Vollkorn-wght.ttf'), size)


def on_ground(im):
    out = Image.new('RGBA', im.size, GROUND + (255,))
    out.alpha_composite(im)
    return out.convert('RGB')


def plate(pic, caps, size):
    """A plate laid in a box: its two caps at the box's height over the picture's, its run stretched between."""
    w, h = size
    s = h / pic.height
    left, right = round(caps[0] * s), round(caps[1] * s)
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    out.alpha_composite(pic.crop((0, 0, caps[0], pic.height)).resize((left, h), Image.LANCZOS), (0, 0))
    out.alpha_composite(pic.crop((caps[0], 0, pic.width - caps[1], pic.height)).resize((w - left - right, h), Image.LANCZOS), (left, 0))
    out.alpha_composite(pic.crop((pic.width - caps[1], 0, pic.width, pic.height)).resize((right, h), Image.LANCZOS), (w - right, 0))
    return out


def ramp(row, size):
    top, bottom = (np.array([int(row[k][i:i + 2], 16) for i in (1, 3, 5)], dtype=float) for k in ('top', 'bottom'))
    t = np.linspace(0, 1, size[1])[:, None, None]
    rows = (top[None, None, :] * (1 - t) + bottom[None, None, :] * t).round().astype(np.uint8)
    return np.dstack([np.broadcast_to(rows, (size[1], size[0], 3)), np.full((size[1], size[0], 1), 255, dtype=np.uint8)])


def bar(kit, narrow, name, size, fill, amount):
    """The track as it ships, laid in the box, alone and with the fill inside the shape of its well."""
    row = kit['rows'][name]
    held = narrow['rows'][row['original']]
    pic = Image.open(HERE / held['file']).convert('RGBA')
    mask = Image.open(HERE / held['masks'][name]['file']).convert('RGBA')
    if pic.size != mask.size: raise SystemExit(f'{name}: its mask is not of its picture\'s size')
    caps = held['ends']
    alone = plate(pic, caps, size)
    shape = np.array(plate(mask, caps, size))[..., 3]
    s = size[1] / pic.height
    left, top, right, bottom = (round(v * s) for v in row['well'])
    box = (left, top, size[0] - right, size[1] - bottom)
    end = box[0] + round((box[2] - box[0]) * amount)
    paint = np.zeros((size[1], size[0], 4), dtype=np.uint8)
    paint[box[1]:box[3], box[0]:end] = ramp(kit['rows'][fill], (end - box[0], box[3] - box[1]))
    paint[..., 3] = (paint[..., 3].astype(np.uint16) * shape // 255).astype(np.uint8)
    if not (paint[..., 3] > 0).any(): raise SystemExit(f'{name}: no px of the fill is laid')
    withal = alone.copy()
    withal.alpha_composite(Image.fromarray(paint, 'RGBA'))
    a, b = np.array(on_ground(alone)), np.array(on_ground(withal))
    differ = int((a != b).any(axis=2).sum())
    if differ == 0: raise SystemExit(f'{name}: alone and with its fill are EQUAL: no sheet')
    return on_ground(withal), differ, caps, pic.size


def main(head):
    kit = json.load(open(HERE / 'kit.json', encoding='utf8'))
    narrow = json.load(open(HERE / 'narrow/narrow.json', encoding='utf8'))
    row = kit['rows'][TRACK]
    whole = Image.open(HERE / row['original']).convert('RGBA')
    held = narrow['rows'][row['original']]
    ships = Image.open(HERE / held['file']).convert('RGBA')
    awaited = kit['awaited'][TRACK]
    layout = json.loads(subprocess.run(['git', '-C', str(ROOT), 'cat-file', 'blob', awaited['blob']], check=True, capture_output=True).stdout)
    found = []

    def walk(e):
        if e.get('part') == TRACK: found.append(e)
        for c in e.get('children', []): walk(c)
    for e in layout['elements']: walk(e)
    if len(found) != 1: raise SystemExit(f'{awaited["layout"]} names {TRACK} {len(found)} times')
    node = found[0]
    fills = [c for c in node.get('children', []) if c.get('well')]
    if len(fills) != 1: raise SystemExit('the layout\'s bar holds no one fill')
    fill, amount = fills[0]['part'], fills[0]['amount']
    size = (round(node['box'][2] * TIMES), round(node['box'][3] * TIMES))
    mine, d_mine, caps_mine, px_mine = bar(kit, narrow, TRACK, size, fill, amount)
    his, d_his, caps_his, px_his = bar(kit, narrow, STANDS_IN, size, fill, amount)
    apart = int((np.array(mine) != np.array(his)).any(axis=2).sum())
    if apart == 0: raise SystemExit('the two bars are EQUAL: no sheet')
    print(f'MEASURED: the two bars at {size[0]} x {size[1]} differ in {apart:,} px; {TRACK} with its fill differs from itself alone in {d_mine:,} px, {STANDS_IN} in {d_his:,} px')

    ends = []
    for label, cut in ((f'its left end, {END} px, each px {LARGE} x {LARGE}', (0, 0, END, ships.height)), (f'its right end, {END} px, each px {LARGE} x {LARGE}', (ships.width - END, 0, ships.width, ships.height))):
        ends.append((label, on_ground(ships.crop(cut)).resize((END * LARGE, ships.height * LARGE), Image.NEAREST)))

    f_title, f_text, f_small = font(34), font(22), font(19)
    width = PAD * 2 + whole.width
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]

    blocks = [
        ('title', f'Dusk Knight: the track of the best lord\'s bar on the Land view, a row of the kit ({TRACK}), carried from the planning record. NOT JUDGED, NOT APPROVED: nothing generated, nothing repainted.'),
        ('text', f'{head}. The record\'s row: a plate, {row["size"][0]} x {row["size"][1]}, caps {row["caps"][0]} and {row["caps"][1]}, run {row["run"]}, well {row["well"]}, status "{row["status"]}".'),
        ('label', f'1. The record\'s picture whole, at its own px ({whole.width} x {whole.height}; assets-src/ui-kit/{row["original"]}, a byte copy of {row["source"]}).'),
        ('pic', on_ground(whole)),
        ('label', f'2. As it ships: baked narrower by {held["by"]} px to {ships.width} x {ships.height} (the run alone squeezed, the two ends px for px; the most a side of a shipped picture may be).'),
        ('pic', on_ground(ships)),
        ('label', '3. ' + ends[0][0] + ' (left); ' + ends[1][0] + ' (right).'),
        ('pair', (ends[0][1], ends[1][1])),
        ('label', f'4. At the box of the record\'s layout ({awaited["layout"].split("/")[-1]}: {node["box"][2]:g} x {node["box"][3]:g}), each px of the layout {TIMES} px wide, with {fill} at {amount:g} of the well. LAID BY THIS SHEET, NOT BY THE GAME\'S PAINTER.'),
        ('label', f'TODAY, the stand-in: {STANDS_IN} (caps {caps_his[0]} and {caps_his[1]} of {px_his[0]} x {px_his[1]}).'),
        ('pic', his),
        ('label', f'WITH THE ROW: {TRACK} (caps {caps_mine[0]} and {caps_mine[1]} of {px_mine[0]} x {px_mine[1]}). MEASURED: the two differ in {apart:,} px of {size[0]} x {size[1]}.'),
        ('pic', mine),
        ('text', 'NOT SHOWN, NOT BUILT: the diamond mark at each third of the bar. The record\'s layout lays bar.boss.notch there and says of it "STAND-IN (K): bar.bestlord, the diamond mark at a third of the bar; it is not loaded". No row of the record holds that mark.'),
        ('small', STATUS),
    ]
    laid, y = [], PAD
    for kind, what in blocks:
        if kind in ('title', 'text', 'label', 'small'):
            f = {'title': f_title, 'text': f_text, 'label': f_text, 'small': f_small}[kind]
            ink = {'title': INK, 'text': SOFT, 'label': INK, 'small': SOFT}[kind]
            for line in wrapped(what, f):
                laid.append(('t', line, f, ink, y)); y += round(f.size * 1.32)
            y += GAP // 2
        elif kind == 'pic':
            laid.append(('p', what, PAD, y)); y += what.height + GAP
        else:
            a, b = what
            laid.append(('p', a, PAD, y)); laid.append(('p', b, width - PAD - b.width, y)); y += max(a.height, b.height) + GAP
    sheet = Image.new('RGB', (width, y + PAD - GAP), GROUND)
    draw = ImageDraw.Draw(sheet)
    for item in laid:
        if item[0] == 't': draw.text((PAD, item[4]), item[1], font=item[2], fill=item[3])
        else:
            sheet.paste(item[1], (item[2], item[3]))
            draw.rectangle((item[2] - 1, item[3] - 1, item[2] + item[1].width, item[3] + item[1].height), outline=RULE)
    name = f'Dusk Knight - kit the track of the best lord\'s bar carried from the record, whole, as it ships, its two ends, and at the Land view\'s box under the boss\'s track that stands in today - {sheet.width}x{sheet.height}.png'
    out = HERE / 'proof' / name
    sheet.save(out, optimize=True)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    main(sys.argv[1])
