#!/usr/bin/env python3
"""KIT 21, a sheet of two things made by script, nothing generated:

  1. THE TWO MOUSE ICONS of the lesson of the ride, carried from the planning record byte for byte
     (kit.json, the rows `icon.lesson.mouse` and `icon.lesson.mouse_hold`): each at TIMES times its own px,
     the px in which the two differ, and each at the size the record's layout lays it on the computer
     (the layout kit.json names under `awaited`, read from git by its blob: its node's box, nothing typed).
  2. THE XP TRACK'S WELL with its short last row cut from the mask (wells/make.py, SHORT_ROW): the mask's two
     lower corners before and after, and the XP fill at a WHOLE bar before and after in each window, its two
     ends, cut from stills of the game's page (tests/world/kit/stills.mjs --whole bar.fill.cyan hud/hud_wave:
     the tool's trial of the painter, NOT a moment of the game).

  python3 assets-src/ui-kit/proof_kit21.py <mask before> <stills before> <stills after> <tree's word>

Every pair on the sheet is two states side by side, so the script PROVES each pair apart before it writes,
and stops where one does not hold:
  - the two icons are of one size and not equal pixel for pixel;
  - the mask before and the mask after are not equal pixel for pixel, they differ in one row alone, and
    that row is the before's last row, short at both ends against the row over it (measured on the masks);
  - in every window the two stills are not equal pixel for pixel; on each still the whole fill is found by
    its colour and its last row measured against the row over it; in no window does the after's last row
    step in farther than the before's.
What it measured stands beside each panel.

Nothing of the game is typed here: sizes are read from the pictures, the layout's box from the record.
The colour rule of the fill and the cuts are the sheet's own. Not a test. Writes a WebP into
assets-src/ui-kit/proof/, named with its size.
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from proof_hud_wells_rest import CYAN, pieces, still  # the fill's colour rule and its finder, the sheet's own

WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
MOMENT = 'hud/hud_wave'
ICONS = ['icon.lesson.mouse', 'icon.lesson.mouse_hold']
TRACK = 'bar.xp.track'
# the sheet's own: times of the icons, of the mask's corners and of the stills' ends; px round a corner of the
# mask (ALONG, ROWS) and round a fill's end in heights of the fill (OUT beyond, IN along, OVER above and below)
T_ICON, T_MASK, T_STILL = 6, 8, 6
ALONG, ROWS = 44, 9
OUT, IN, OVER = 1, 3, 1
PAD, GAP, LEAD = 28, 22, 38
WEBP = 92
PAPER, INK, FAINT, MARK, GROUND = (24, 24, 28), (236, 232, 220), (160, 160, 150), (255, 64, 160), (58, 50, 44)
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
FONT, SMALL, TITLE = (ImageFont.truetype(FACE, s) for s in (28, 22, 40))


def big(img, times):
    return img.resize((img.width * times, img.height * times), Image.NEAREST)


def on(ground, rgba):
    out = Image.new('RGBA', rgba.size, ground + (255,))
    out.alpha_composite(rgba)
    return out.convert('RGB')


def rows_of(mask):
    """The rows of a mask that hold any px: [(y, first x, last x, count)]."""
    return [(int(y), int(np.where(mask[y])[0].min()), int(np.where(mask[y])[0].max()), int(mask[y].sum())) for y in np.where(mask.any(axis=1))[0]]


def step(outer, inner):
    """How far a row stands in from the row next toward the middle, at its left and its right end."""
    return outer[1] - inner[1], inner[2] - outer[2]


def labelled(panels, heading):
    """A row of (picture, [lines]) under a heading -> one picture."""
    widths = [max(p.width, max((int(SMALL.getlength(l)) for l in lines), default=0)) for p, lines in panels]
    h = LEAD + max(p.height for p, _ in panels) + max(len(lines) for _, lines in panels) * (SMALL.size + 6) + 8
    out = Image.new('RGB', (sum(widths) + GAP * (len(panels) - 1), h), PAPER)
    d = ImageDraw.Draw(out)
    d.text((0, 0), heading, font=FONT, fill=INK)
    x = 0
    top = LEAD + max(p.height for p, _ in panels)
    for (p, lines), w in zip(panels, widths):
        out.paste(p, (x, LEAD))
        for i, l in enumerate(lines):
            d.text((x, top + 6 + i * (SMALL.size + 6)), l, font=SMALL, fill=FAINT)
        x += w + GAP
    return out


def icons_part(kit):
    rows = [kit['rows'][n] for n in ICONS]
    pics = [Image.open(os.path.join(HERE, r['original'])).convert('RGBA') for r in rows]
    a, b = (np.array(p).astype(int) for p in pics)
    if a.shape != b.shape:
        raise SystemExit(f'the two icons are not of one size: {pics[0].size} and {pics[1].size}')
    differ = (a != b).any(axis=2)
    if not differ.any():
        raise SystemExit('the two icons are equal pixel for pixel: the sheet would show one picture twice')
    ys, xs = np.where(differ)
    box = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
    panels = []
    for n, r, p in zip(ICONS, rows, pics):
        panels.append((big(on(GROUND, p), T_ICON), [f'{n}', f'{p.width} x {p.height}, {os.path.basename(r["original"])}', f'{T_ICON} times, every px']))
    marked = np.array(on(GROUND, pics[1]))
    marked[differ] = MARK
    panels.append((big(Image.fromarray(marked), T_ICON), ['the px in which the two differ, marked', f'{int(differ.sum())} px, x {box[0]} to {box[2]}, y {box[1]} to {box[3]}', 'MEASURED on the two files']))
    # At the size the record's layout lays each on the computer: the node's box, read from the record by its blob.
    for n, p in zip(ICONS, pics):
        held = kit['awaited'][n]
        layout = json.loads(subprocess.run(['git', '-C', ROOT, 'cat-file', 'blob', held['blob']], check=True, capture_output=True).stdout)
        found = []

        def walk(e):
            if e.get('icon') == n:
                found.append(e)
            for c in e.get('children', []):
                walk(c)
        for e in layout.get('elements', []):
            walk(e)
        if len(found) != 1:
            raise SystemExit(f'{held["layout"]}: {len(found)} nodes name {n}')
        w, h = found[0]['box'][2], found[0]['box'][3]
        laid = p.resize((max(1, round(w)), max(1, round(h))), Image.LANCZOS)
        panels.append((big(on(GROUND, laid), T_ICON), [f'{n} at the record\'s size on the computer', f'box {w:g} x {h:g} of {os.path.basename(held["layout"])}', f'laid {laid.width} x {laid.height} px by the sheet (Lanczos), {T_ICON} times']))
    said = f'MEASURED: the two icons, {pics[0].width} x {pics[0].height} each, differ in {int(differ.sum())} px (x {box[0]} to {box[2]}, y {box[1]} to {box[3]})'
    return labelled(panels, '1. The two mouse icons of the lesson of the ride: the record\'s own pictures, byte for byte (status: not judged)'), said


def mask_part(before_path):
    wells = json.load(open(os.path.join(HERE, 'wells', 'wells.json'), encoding='utf8'))['rows'][TRACK]
    before = np.array(Image.open(before_path).convert('RGBA'))[..., 3] == 255
    after = np.array(Image.open(os.path.join(HERE, wells['file'])).convert('RGBA'))[..., 3] == 255
    if before.shape != after.shape:
        raise SystemExit('the two masks are not of one size')
    differ = before != after
    if not differ.any():
        raise SystemExit('the mask before and the mask after are equal pixel for pixel')
    rb, ra = rows_of(before), rows_of(after)
    rows_differ = sorted(set(int(y) for y in np.where(differ.any(axis=1))[0]))
    if rows_differ != [rb[-1][0]]:
        raise SystemExit(f'the masks differ in the rows {rows_differ}, not in the before\'s last row {rb[-1][0]} alone')
    if int(differ.sum()) != wells['cut_px'] or after[rb[-1][0]].any():
        raise SystemExit(f'the masks differ in {int(differ.sum())} px, wells.json says {wells["cut_px"]} cut, or the row is not cut whole')
    sb, sa, first = step(rb[-1], rb[-2]), step(ra[-1], ra[-2]), step(ra[0], ra[1])
    if not (sb[0] > first[0] and sb[1] > first[1] and sa[0] <= first[0] and sa[1] <= first[1]):
        raise SystemExit(f'the before\'s last row steps in {sb}, the after\'s {sa}, the first row {first}: not a short row cut')
    y1 = rb[-1][0] + 2
    y0 = y1 - ROWS
    panels = []
    for name, m, rows in (('before', before, rb), ('after', after, ra)):
        for side in ('left', 'right'):
            x0 = max(0, rows[-2][1] - 6) if side == 'left' else rows[-2][2] + 7 - ALONG
            img = np.zeros((ROWS, ALONG, 3), 'uint8')
            img[...] = GROUND
            img[m[y0:y1, x0:x0 + ALONG]] = (255, 255, 255)
            last = rows[-1]
            panels.append((big(Image.fromarray(img), T_MASK), [f'the mask {name}, its lower {side} corner', f'last row y {last[0]}: x {last[1]} to {last[2]}', f'the row over it: x {rows[-2][1]} to {rows[-2][2]}']))
    said = (f'MEASURED: the masks differ in row {rb[-1][0]} alone, {int(differ.sum())} px; that row stood in {sb[0]} px at its left end and {sb[1]} px at its right '
            f'from the row over it; the last row now stands in {sa[0]} and {sa[1]} px (the first row: {first[0]} and {first[1]})')
    return labelled(panels, f'2. {TRACK}\'s well: the short last row cut from the mask ({T_MASK} times; the file\'s rows {y0} to {y1 - 1})'), said


def fill_of(a, where):
    found = pieces(a, CYAN)
    if not found:
        raise SystemExit(f'{where}: no long piece of the fill\'s colour')
    return found[0]


def end_cut(a, fill, side):
    left, top, right, bottom, _ = fill
    h = bottom - top
    y0, y1 = max(0, top - OVER * h), min(a.shape[0], bottom + OVER * h)
    x0, x1 = (max(0, left - OUT * h), left + IN * h) if side == 'left' else (right - IN * h, min(a.shape[1], right + OUT * h))
    return big(Image.fromarray(a[y0:y1, x0:x1].astype('uint8')), T_STILL)


def stills_part(before_dir, after_dir):
    parts, said, shrank = [], [], 0
    for window, words in WINDOWS.items():
        name = f'{MOMENT}_{window}.png'
        b, a = still(os.path.join(before_dir, name)), still(os.path.join(after_dir, name))
        if b.shape != a.shape:
            raise SystemExit(f'{window}: the two stills are not of one size')
        differ = (a != b).any(axis=2)
        if not differ.any():
            raise SystemExit(f'{window}: the still before and the still after are equal pixel for pixel')
        ys = np.where(differ.any(axis=1))[0]
        fb, fa = fill_of(b, f'{window} before'), fill_of(a, f'{window} after')
        rb, ra = rows_of(fb[4]), rows_of(fa[4])
        sb, sa = step(rb[-1], rb[-2]), step(ra[-1], ra[-2])
        if sa[0] > sb[0] or sa[1] > sb[1]:
            raise SystemExit(f'{window}: the after\'s last row steps in {sa}, farther than the before\'s {sb}')
        if sa[0] < sb[0] or sa[1] < sb[1]:
            shrank += 1
        panels = []
        for nm, im, f, rows, s in (('before', b, fb, rb, sb), ('after', a, fa, ra, sa)):
            for side in ('left', 'right'):
                at = s[0] if side == 'left' else s[1]
                panels.append((end_cut(im, f, side), [f'{nm}, the fill\'s {side} end', f'{len(rows)} rows of the fill\'s colour', f'its last row stands in {at} px from the row over it']))
        parts.append(labelled(panels, f'3. {words}, {a.shape[1]} x {a.shape[0]}: the XP fill at a WHOLE bar (the tool\'s trial, not a moment of the game), {T_STILL} times'))
        said.append(f'{words}: {int(differ.sum())} px differ in the rows {int(ys.min())} to {int(ys.max())}; the fill holds {len(rb)} rows before and {len(ra)} after; its last row stands in {sb[0]} and {sb[1]} px before, {sa[0]} and {sa[1]} after')
    if shrank == 0:
        said.append('in no window does the fill\'s last row, as the colour rule finds it, stand in less after than before: the cut shows only as the px that differ')
    return parts, said


def main():
    if len(sys.argv) != 5:
        raise SystemExit(__doc__)
    before_mask, before_dir, after_dir, tree = sys.argv[1:5]
    kit = json.load(open(os.path.join(HERE, 'kit.json'), encoding='utf8'))
    icons, said_icons = icons_part(kit)
    mask, said_mask = mask_part(before_mask)
    stills, said_stills = stills_part(before_dir, after_dir)
    blocks = [icons, mask] + stills
    title = 'Dusk Knight, KIT 21: the two mouse icons carried from the record; the XP well\'s short last row cut. A WORKING SHEET by script, nothing generated.'
    foot = [tree, said_icons, said_mask] + said_stills
    width = max([b.width for b in blocks] + [int(TITLE.getlength(title))] + [int(SMALL.getlength(l)) for l in foot]) + 2 * PAD
    height = PAD + TITLE.size + GAP + sum(b.height + GAP for b in blocks) + len(foot) * (SMALL.size + 8) + PAD
    sheet = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), title, font=TITLE, fill=INK)
    y = PAD + TITLE.size + GAP
    for b in blocks:
        sheet.paste(b, (PAD, y))
        y += b.height + GAP
    for l in foot:
        d.text((PAD, y), l, font=SMALL, fill=FAINT)
        y += SMALL.size + 8
    what = 'kit the two mouse icons of the lesson carried from the record, and the XP well with its short last row cut, before and after, the four windows'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {width}x{height}.webp')
    sheet.save(name, quality=WEBP, method=6, use_sharp_yuv=True)
    for l in foot[1:]:
        print(l)
    print(f'PROVED apart: the two icons, the two masks, and the two stills of each of {len(WINDOWS)} windows')
    print(name, os.path.getsize(name))


if __name__ == '__main__':
    main()
