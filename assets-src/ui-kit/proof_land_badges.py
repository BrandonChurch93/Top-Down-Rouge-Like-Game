#!/usr/bin/env python3
"""THE EIGHT LAND BADGES SIDE BY SIDE AT TRUE SIZE ON A SEAL, IN THE FOUR WINDOWS (KIT 118).

The lead's order of Dec 8, 2026, 4:39 AM MT: "SIX LAND BADGES for the Land views lane ... YOURS: the six pictures in
the hand, size and weight of the two that stand (the dark shape of the weapon, read at the seals size in the four
windows), working pictures, not approved; a sheet of the eight side by side at true size on a seal, with your own
faults under it".

    PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_land_badges.py "<for the file's name>"

THE SIZES are read, none typed: the seal, its number, its padlock and its badge are the boxes of "seal 5" of the
carried layout of the Land view with an open level in each window (src/ui/layouts/land_view/level_open_<window>.json;
the flame badge stands there), in that window's px to a point (src/data/ui/rules.json, `shapes`). The seal is the
kit's locked seal, the padlock the kit's padlock in the layout's own colour, both from the files the register names.
The two that stand are the kit's own pictures; the six are the pieces of assets-src/ui-kit/badges/.
THE DRAWING IS THIS SCRIPT'S, NOT THE GAME'S PAINTER: each picture is sampled as a texture with a linear filter and
no mipmaps is (proof_status.py `drawn_smaller`; src/world/sheets/pack.ts l.95: "no mipmaps"), on whole px. The six
stand on the seal of a third level, by this script, as the lead's order places them; the Land view's lane that will
lay them is the second screens helper's and is not in this tree. The number is this sheet's own letter (the kit's
typeface) in the padlock's colour. The ground is the fog patch of that layout over the sheet's ground.
IT PROVES BEFORE IT WRITES: in every window the eight cells are eight pictures, no two alike, and it says the two
most alike. Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402
from proof_status import drawn_smaller  # noqa: E402

HERE = Path(__file__).resolve().parent
KIT_SRC = 'assets-src/ui-kit'
REGISTER = 'public/assets/ui/kit/register.json'
LAYOUT = 'src/ui/layouts/land_view/level_open_{window}.json'
SEAL = 'seal 5'                              # the seal of the carried layouts on which a badge stands
STAND = [('flame', 'Land 1, level 5: Pyre Nova. AS IT STANDS', '5'), ('tower', 'Land 1, level 8: Rune Stones. AS IT STANDS', '8')]
LARGE_CUT = 4                                # times a px of the cut is drawn in the first row (MINE, the sheet's alone)
LARGE_DRAWN = 3                              # times a px as drawn in a window is drawn large (MINE, the sheet's alone)
CELL = 300                                   # px: a cell across (MINE, the sheet's alone)
SEEN_APART = 8                               # levels of 255 over which two px are counted as other (MINE, the sheet's alone)
WINDOWS = {'computer': 'the computer, 1920 x 1080', 'ipad': 'the iPad, 2048 x 1536', 'sideways_phone': 'the phone held sideways, 2556 x 1179', 'upright_phone': 'the upright phone, 1179 x 2556'}


def premultiplied(path):
    a = np.asarray(Image.open(path).convert('RGBA')).astype(np.float64) / 255
    a[..., :3] *= a[..., 3:4]
    return a


def tinted(path, colour):
    """An icon in one colour: its alpha, filled."""
    alpha = np.asarray(Image.open(path).convert('RGBA')).astype(np.float64)[..., 3:4] / 255
    return np.concatenate([np.asarray(colour, dtype=np.float64)[None, None, :] / 255 * alpha, alpha], axis=2)


def over(ground, picture, x, y):
    h, w = picture.shape[:2]
    p = np.clip(picture, 0, 1)
    ground[y:y + h, x:x + w] = p[..., :3] + ground[y:y + h, x:x + w] * (1 - p[..., 3:4])


def find(elements, name):
    for e in elements:
        if e.get('name') == name:
            return e
        hit = find(e.get('children') or [], name)
        if hit:
            return hit
    return None


def main(argv):
    if len(argv) != 1:
        raise SystemExit(__doc__)
    short = argv[0]
    parts = json.loads((ROOT / REGISTER).read_text())['parts']
    index = json.loads((HERE / 'badges/index.json').read_text())
    shapes = json.loads((ROOT / 'src/data/ui/rules.json').read_text())['shapes']
    seal_row = parts[parts['node']['states']['locked']]
    seal = premultiplied(ROOT / seal_row['from'])
    badges = [(name, words, digit, premultiplied(HERE / f'original/redraw/icon.land_badge.{name}.png')) for name, words, digit in STAND]
    for name, piece in index['pieces'].items():
        badges.append((name, f'{piece["land"]}, level 3: {piece["weapon"].replace("_", " ")}. NEW', '3', premultiplied(HERE / piece['piece'])))
    f_title, f_text, f_small = font(34), font(22), font(19)
    width = 2 * PAD + CELL * len(badges)
    said, rows = [], []
    for window, words in WINDOWS.items():
        layout = json.loads((ROOT / LAYOUT.format(window=window)).read_text())
        k = shapes[window]['px_per_pt']
        s = find(layout['elements'], SEAL)
        box = {c['name'][len(SEAL) + 1:]: c for c in s['children']}
        fog = find(layout['elements'], f'fog patch ({SEAL})')
        rgba = [float(v) for v in fog['fill'].split('rgba(')[1].split(')')[0].split(',')]
        ground = tuple(round(rgba[i] * rgba[3] + GROUND[i] * (1 - rgba[3])) for i in range(3))
        px = lambda v: round(v * k)
        side = px(s['box'][2])
        bx, by, bw, bh = box['badge']['box']
        bh_px = px(box['badge']['icon_h'])
        lx, ly, lw, lh = box['padlock']['box']
        colour = tuple(int(box['padlock']['icon_color'][i:i + 2], 16) for i in (1, 3, 5))
        lock = tinted(ROOT / parts[box['padlock']['icon']]['from'], colour)
        lock_h = px(box['padlock']['icon_h'])
        lock_w = max(1, round(lock.shape[1] * lock_h / lock.shape[0]))
        nx, ny, nw, nh = box['number']['box']
        f_number = font(px(box['number']['size']))
        top = max(0, -px(by)) + PAD // 2
        tall = top + side + PAD // 2
        cells, alone = [], []
        for name, _, digit, picture in badges:
            bw_px = max(1, round(picture.shape[1] * bh_px / picture.shape[0]))
            cell = np.empty((tall, CELL, 3))
            cell[...] = np.asarray(ground) / 255
            x0 = (CELL - side - max(0, px(bx) + bw_px - side)) // 2
            over(cell, drawn_smaller(seal, side, side), x0, top)
            img = Image.fromarray((cell * 255).round().astype(np.uint8))
            d = ImageDraw.Draw(img)
            d.text((x0 + px(nx) + px(nw) / 2, top + px(ny) + px(nh) / 2), digit, font=f_number, fill=colour, anchor='mm')
            cell = np.asarray(img).astype(np.float64) / 255
            over(cell, drawn_smaller(lock, lock_w, lock_h), x0 + px(lx) + (px(lw) - lock_w) // 2, top + px(ly))
            drawn = drawn_smaller(picture, bw_px, bh_px)
            over(cell, drawn, x0 + px(bx) + (px(bw) - bw_px) // 2, top + px(by))
            cells.append(Image.fromarray((cell * 255).round().astype(np.uint8)))
            lone = np.empty((bh_px + 8, bw_px + 8, 3))
            lone[...] = np.asarray(ground) / 255
            over(lone, drawn, 4, 4)
            alone.append(Image.fromarray((lone * 255).round().astype(np.uint8)))
        # THE PROOF: the eight cells of a window are eight pictures.
        least = None
        for i in range(len(cells)):
            for j in range(i):
                d = np.abs(np.asarray(cells[i]).astype(np.int16) - np.asarray(cells[j]).astype(np.int16)).max(axis=2)
                n = int((d > SEEN_APART).sum())
                if n == 0:
                    raise SystemExit(f'{window}: the cells of {badges[i][0]} and {badges[j][0]} are EQUAL to {SEEN_APART} levels: no sheet')
                if least is None or n < least[0]:
                    least = (n, badges[j][0], badges[i][0])
        said.append(f'{window}: the eight cells are eight pictures; the two most alike, {least[1]} and {least[2]}, differ in {least[0]:,} px by more than {SEEN_APART} levels.')
        rows.append((f'{words}: the seal {side} px, the badge {bh_px} px high ({bh_px / badges[0][3].shape[0]:.2f} of its cut), at its place on the seal. True size, then the badge alone, each px {LARGE_DRAWN} times.', cells, alone))
    for line in said:
        print(line)
    shares = ', '.join(f'{n} {p["ink_share_of_field"]:.2f}' for n, p in index['pieces'].items())
    lightest = min(index['pieces'].items(), key=lambda kv: kv[1]['ink_share_of_field'])[0]
    heaviest = max(index['pieces'].items(), key=lambda kv: kv[1]['ink_share_of_field'])[0]
    faults = [
        'MY OWN FAULTS OF THE SIX, as I see them on this sheet (the kit builder\'s eye; no word of Brandon\'s on any of the eight):',
        '(1) THE HAND. The two that stand are drawn emblems: a flame in a spiked ring, three stones with their own relief. The six are the flat shape of an icon that was painted for a card, brought down to about a tenth by code: plainer, with no line inside, and their edges step where the large cut is read.',
        f'(2) THE WEIGHT. The dark\'s share of the coin\'s field: the flame {index["coin_glyph_share_of_field"]:.2f}; {shares}. The {heaviest} is heavier than the flame; the {lightest} is the lightest of the eight, a thin hook, and the hatchet is light too. Nothing was thickened: a shape made fatter lost its teeth and its feathers on my trial.',
        '(3) THE READ. The mire reads as a leaf or a splash and the ray as a six-pointed star: what says "mire" and "ray" on the icon is its inner drawing, which a flat shape does not hold. The hatchet and the glaive both run from lower left to upper right and are alike at a glance on the phones.',
        '(4) THE SIZE. The cut is the flame badge\'s, px for px, so on the iPad and on both phones the six are drawn LARGER than they are cut, as the two that stand are: soft there, not cured here.',
        '(5) NOT IN THE PICTURE: the plan\'s find hint; and a badge holds the weapon\'s icon as it ships today (when the items\' painter moves an icon, badges/make.py --check turns red and the badge is made anew).',
    ]
    head = [
        ('The eight land badges side by side at true size on a seal, in the four windows. THE SIX NEW ARE WORKING PICTURES, NOT APPROVED.', f_title, INK),
        ('KIT 118. The two that stand (the planning record\'s cuts, not judged) and the six of the found weapons of LA2 to LA7: the kit\'s own coin of the flame badge with the dark shape of the weapon\'s own shipped icon, made by code (assets-src/ui-kit/badges/make.py); nothing generated, nothing painted.', f_text, INK),
        ('THIS SCRIPT\'S DRAWING, NOT THE GAME\'S PAINTER: the seal, the number\'s box, the padlock and the badge\'s box are those of "seal 5" of the carried layout of each window, in that window\'s px; each picture sampled with a linear filter and no mipmaps, on whole px. The six stand on a third level here by this script: the lane that will lay them is not in this tree. The number is the sheet\'s own letter.', f_text, SOFT),
        ('MEASURED by this script before it wrote: ' + ' '.join(said), f_small, SOFT),
    ]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f, room=width - 2 * PAD):
        lines, line = [], ''
        for word in words.split(' '):
            trial = f'{line} {word}'.strip()
            if probe.textlength(trial, font=f) > room and line:
                lines.append(line)
                line = word
            else:
                line = trial
        return lines + [line]

    y = PAD
    plan = []
    for words, f, ink in head:
        for line in wrapped(words, f):
            plan.append((line, f, ink, PAD, y))
            y += f.size + 8
        y += 8
    body = []
    y += PAD // 2
    body.append(('rule', y))
    y += PAD // 2
    plan.append((f'THE CUTS THEMSELVES, 71 x 72 px (the tower 70 x 72), each px {LARGE_CUT} times, on the sheet\'s ground.', f_text, INK, PAD, y))
    y += f_text.size + 12
    cut_h = max(b[3].shape[0] for b in badges) * LARGE_CUT
    for i, (name, words, _, picture) in enumerate(badges):
        cell = np.empty((picture.shape[0], picture.shape[1], 3))
        cell[...] = np.asarray(GROUND) / 255
        over(cell, picture, 0, 0)
        img = Image.fromarray((cell * 255).round().astype(np.uint8))
        img = img.resize((img.size[0] * LARGE_CUT, img.size[1] * LARGE_CUT), Image.NEAREST)
        body.append(('picture', img, PAD + i * CELL + (CELL - img.size[0]) // 2, y))
        at = y + cut_h + 8
        plan.append((f'icon.land_badge.{name}', f_small, INK, PAD + i * CELL + 6, at))
        for n, line in enumerate(wrapped(words, f_small, CELL - 12)):
            plan.append((line, f_small, SOFT, PAD + i * CELL + 6, at + (n + 1) * (f_small.size + 6)))
    y += cut_h + 8 + 3 * (f_small.size + 6) + 8
    for words, cells, alone in rows:
        y += PAD // 2
        body.append(('rule', y))
        y += PAD // 2
        for line in wrapped(words, f_text):
            plan.append((line, f_text, INK, PAD, y))
            y += f_text.size + 8
        y += 4
        for i, cell in enumerate(cells):
            body.append(('picture', cell, PAD + i * CELL, y))
        y += cells[0].size[1] + PAD // 2
        for i, lone in enumerate(alone):
            big = lone.resize((lone.size[0] * LARGE_DRAWN, lone.size[1] * LARGE_DRAWN), Image.NEAREST)
            body.append(('picture', big, PAD + i * CELL + (CELL - big.size[0]) // 2, y))
        y += alone[0].size[1] * LARGE_DRAWN
    y += PAD // 2
    body.append(('rule', y))
    y += PAD // 2
    for n, words in enumerate(faults):
        for line in wrapped(words, f_text):
            plan.append((line, f_text, INK if n == 0 else SOFT, PAD, y))
            y += f_text.size + 8
        y += 6
    foot = wrapped(STATUS, f_small)
    height = y + PAD // 2 + len(foot) * (f_small.size + 8) + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    d = ImageDraw.Draw(sheet)
    for line, f, ink, x, at in plan:
        d.text((x, at), line, font=f, fill=ink)
    for item in body:
        if item[0] == 'rule':
            d.line([(PAD, item[1]), (width - PAD, item[1])], fill=RULE, width=2)
        else:
            sheet.paste(item[1], (item[2], item[3]))
    at = height - PAD - len(foot) * (f_small.size + 8)
    for line in foot:
        d.text((PAD, at), line, font=f_small, fill=SOFT)
        at += f_small.size + 8
    out = HERE / 'proof' / f'Dusk Knight - The eight land badges side by side at true size on a seal in the four windows, the six new not approved, {short} - {width}x{height}.png'
    sheet.save(out, 'PNG', optimize=True)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
