#!/usr/bin/env python3
"""KIT 22, a sheet made by script, nothing generated: THE BOSS BAR'S TRACK with the stub cut from its well's
mask (wells/make.py, SHORT_ROW: `bar.boss.track`, `first`), before and after.

  1. The mask's upper left corner before and after: the first row of the well, a stub of a few px, is gone.
  2. In each of the four windows the boss bar of the layouts' own moment `boss_bar/bar_giant`
     (tests/world/kit/stills.mjs boss_bar/bar_giant, the built page: a moment of the layouts as carried),
     whole and at its fill's left end, before and after, with the px that differ marked and counted.

  python3 assets-src/ui-kit/proof_kit22.py <mask before> <stills before> <stills after> <tree's word>

Every pair on the sheet is two states side by side, so the script PROVES each pair apart before it writes,
and stops where one does not hold:
  - the mask before and the mask after are not equal pixel for pixel, they differ in one row alone, the
    before's first row, and by as many px as wells.json says were cut; that row was a stub (shorter than the
    row under it by more than the last row is than the row over it), and the after's first row is not;
  - a window whose two stills are not equal pixel for pixel is shown as a pair, with the count of the px that
    differ and the rows they lie in; on each still the fill is found by its colour and its topmost row is
    measured against the row under it (a STUB: a topmost row less than half as long);
  - a window whose two stills ARE equal pixel for pixel is NOT shown as a pair: one picture, and the sheet
    says "0 px differ";
  - in at least one window the before holds a stub and the after none; in no window does the after hold one;
    and at least one window's stills differ. Else the sheet would claim what the stills do not show.
What it measured stands beside each panel.

Nothing of the game is typed here: sizes are read from the pictures, the fill's amount from the window's own
layout. The colour rule of the fill, the name of each window's layout and the cuts are the sheet's own. Not a
test. Writes a WebP into assets-src/ui-kit/proof/, named with its size.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from proof_hud_wells_rest import RED, pieces, still  # the fill's colour rule and its finder, the sheet's own
from proof_kit21 import big, labelled as row_of_panels, rows_of, step, PAD, GAP, WEBP, PAPER, INK, FAINT, MARK, GROUND, FONT, SMALL, TITLE

# each window with its words and the family its layout's file is named by (the sheet's own reading of src/ui/layouts/)
WINDOWS = {'wide': ('the wide window', 'computer'), 'ipad': ('the iPad', 'ipad'), 'phoneUpright': ('the upright phone', 'upright_phone'), 'phoneSideways': ('the sideways phone', 'sideways_phone')}
MOMENT = 'boss_bar/bar_giant'
TRACK, FILL = 'bar.boss.track', 'bar.fill.red'
# the sheet's own: times of the mask's corner and of a fill's end; px round the corner of the mask (ALONG, ROWS);
# round a fill's end in heights of the fill (OUT beyond, IN along, OVER above and below); round the whole bar (ROUND)
T_MASK, T_END, T_STUB = 8, 6, 24
# px round a stub on a still: before it and after it along the row (BEFORE, AFTER), over it and under it (UP, DOWN)
BEFORE, AFTER, UP, DOWN = 8, 12, 4, 6
ALONG, ROWS = 44, 9
OUT, IN, OVER, ROUND = 1, 3, 1, 2
HALF = 2


def labelled(panels, heading):
    """proof_kit21's row of panels, wide enough for its heading (a heading longer than its panels is not cut)."""
    row = row_of_panels(panels, heading)
    need = int(FONT.getlength(heading))
    if need <= row.width:
        return row
    out = Image.new('RGB', (need, row.height), PAPER)
    out.paste(row, (0, 0))
    ImageDraw.Draw(out).text((0, 0), heading, font=FONT, fill=INK)
    return out


def amount_of(family):
    """The share of its well the layout gives the boss bar's fill: read from the window's own layout."""
    layout = json.load(open(os.path.join(ROOT, 'src', 'ui', 'layouts', f'{MOMENT}_{family}.json'), encoding='utf8'))
    found = []

    def walk(o, under):
        if isinstance(o, list):
            for x in o:
                walk(x, under)
        elif isinstance(o, dict):
            if under and o.get('part') == FILL and isinstance(o.get('amount'), (int, float)):
                found.append(o['amount'])
            for v in o.values():
                walk(v, under or o.get('part') == TRACK)
    walk(layout, False)
    if len(found) != 1 or not found[0] > 0:
        raise SystemExit(f'{MOMENT}_{family}.json: {len(found)} fills of {FILL} under {TRACK} with an amount, or an amount of nothing')
    return found[0]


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
    if rows_differ != [rb[0][0]]:
        raise SystemExit(f'the masks differ in the rows {rows_differ}, not in the before\'s first row {rb[0][0]} alone')
    if int(differ.sum()) != wells['cut_px'] or after[rb[0][0]].any():
        raise SystemExit(f'the masks differ in {int(differ.sum())} px, wells.json says {wells["cut_px"]} cut, or the row is not cut whole')
    sb, sa, last = step(rb[0], rb[1]), step(ra[0], ra[1]), step(ra[-1], ra[-2])
    if not (sum(sb) > sum(last) and sum(sa) <= sum(last)):
        raise SystemExit(f'the before\'s first row steps in {sb}, the after\'s {sa}, the last row {last}: not a stub cut')
    y0 = rb[0][0] - 2
    x0 = max(0, rb[1][1] - 6)
    panels = []
    for name, m, rows in (('before', before, rb), ('after', after, ra)):
        img = np.zeros((ROWS, ALONG, 3), 'uint8')
        img[...] = GROUND
        img[m[y0:y0 + ROWS, x0:x0 + ALONG]] = (255, 255, 255)
        first = rows[0]
        panels.append((big(Image.fromarray(img), T_MASK), [f'the mask {name}, its upper left corner', f'first row y {first[0]}: x {first[1]} to {first[2]}, {first[3]} px', f'the row under it: x {rows[1][1]} to {rows[1][2]}, {rows[1][3]} px']))
    said = (f'MEASURED: the masks differ in row {rb[0][0]} alone, {int(differ.sum())} px (x {rb[0][1]} to {rb[0][2]}); that row stood in {sb[0]} px at its left end and {sb[1]} px at its right '
            f'from the row under it; the first row now stands in {sa[0]} and {sa[1]} px (the last row: {last[0]} and {last[1]})')
    return labelled(panels, f'1. {TRACK}\'s well: the stub that was its first row, cut from the mask ({T_MASK} times; the file\'s rows {y0} to {y0 + ROWS - 1}, from x {x0})'), said


def fill_of(a, where):
    found = pieces(a, RED)
    if not found:
        raise SystemExit(f'{where}: no long piece of the fill\'s colour')
    return found[0]


def stub_of(rows):
    """Whether the topmost row of the fill's colour is a stub: less than half as long as the row under it."""
    return rows[0][3] * HALF < rows[1][3]


def cuts_of(a, box, amount):
    """The whole bar round the fill (the fill's length over its amount is the well's) and the fill's left end."""
    left, top, right, bottom = box
    h = bottom - top
    y0, y1 = max(0, top - OVER * h), min(a.shape[0], bottom + OVER * h)
    whole = (max(0, left - ROUND * h), max(0, top - ROUND * h), min(a.shape[1], left + round((right - left) / amount) + ROUND * h), min(a.shape[0], bottom + ROUND * h))
    end = (max(0, left - OUT * h), y0, left + IN * h, y1)
    return whole, end


def cut(a, b):
    return Image.fromarray(a[b[1]:b[3], b[0]:b[2]].astype('uint8'))


def stills_part(before_dir, after_dir):
    parts, said, cured, apart = [], [], 0, 0
    for window, (words, family) in WINDOWS.items():
        name = f'{MOMENT}_{window}.png'
        b, a = still(os.path.join(before_dir, name)), still(os.path.join(after_dir, name))
        if b.shape != a.shape:
            raise SystemExit(f'{window}: the two stills are not of one size')
        amount = amount_of(family)
        differ = (a != b).any(axis=2)
        fb, fa = fill_of(b, f'{window} before'), fill_of(a, f'{window} after')
        rb, ra = rows_of(fb[4]), rows_of(fa[4])
        if stub_of(ra):
            raise SystemExit(f'{window}: the after\'s fill begins on a stub ({ra[0][3]} px over {ra[1][3]})')
        box = (min(fb[0], fa[0]), min(fb[1], fa[1]), max(fb[2], fa[2]), max(fb[3], fa[3]))
        whole, end = cuts_of(a, box, amount)
        head = f'{words}, {a.shape[1]} x {a.shape[0]}: the boss bar of {MOMENT} (the layout\'s own moment, its fill at {amount:g} of its well)'
        if not differ.any():
            # Equal pixel for pixel: one picture, never a pair.
            parts.append(labelled([(cut(a, whole), ['before and after are ONE picture: 0 px differ in the whole still (MEASURED)', 'the whole bar, every px']),
                                   (big(cut(a, end), T_END), [f'the fill\'s left end, {T_END} times', f'the fill\'s topmost row: {ra[0][3]} px, the row under it {ra[1][3]} px'])], head))
            said.append(f'{words}: 0 px differ: the two stills are EQUAL pixel for pixel (at this size the stub was not drawn), shown once, not as a pair')
            continue
        apart += 1
        ys, xs = np.where(differ)
        rows = sorted(set(int(y) for y in ys))
        strong = int((np.abs(a - b).max(axis=2) > 2 * 16).sum())
        if stub_of(rb):
            cured += 1
        marked = a.copy()
        marked[differ] = MARK
        parts.append(labelled([(cut(b, whole), ['before, the whole bar, every px']), (cut(a, whole), ['after, the whole bar, every px'])], head))
        panels = []
        for nm, im, f, r in (('before', b, fb, rb), ('after', a, fa, ra)):
            panels.append((big(cut(im, end), T_END), [f'{nm}, the fill\'s left end, {T_END} times', f'the fill\'s topmost row (y {f[1] + r[0][0]}): {r[0][3]} px' + (', A STUB' if stub_of(r) else ''), f'the row under it: {r[1][3]} px']))
        panels.append((big(cut(marked, end), T_END), ['after, the px that differ from before, marked', f'{int(differ[end[1]:end[3], end[0]:end[2]].sum())} px in this cut', f'of {int(differ.sum())} in the whole still']))
        if stub_of(rb):
            # The stub itself, closer: the same px of the two stills, round the before's topmost row of the fill's colour.
            sx, sy = fb[0] + rb[0][1], fb[1] + rb[0][0]
            near = (max(0, sx - BEFORE), max(0, sy - UP), sx + AFTER, sy + DOWN)
            for nm, im in (('before', b), ('after', a)):
                here = im[sy, sx:sx + rb[0][3]]
                panels.append((big(cut(im, near), T_STUB), [f'{nm}, at the stub, {T_STUB} times', f'x {near[0]} to {near[2] - 1}, y {near[1]} to {near[3] - 1}', f'the px at x {sx} to {sx + rb[0][3] - 1}, y {sy}:', ' '.join('#%02x%02x%02x' % tuple(int(v) for v in px) for px in here)]))
        parts.append(labelled(panels, f'{words}: the fill\'s left end'))
        said.append(f'{words}: {int(differ.sum())} px differ, in the rows {", ".join(str(r) for r in rows)} (x {int(xs.min())} to {int(xs.max())}); {strong} of them by more than {2 * 16} of 255 in a channel; '
                    f'the fill\'s topmost row holds {rb[0][3]} px before' + (' (A STUB)' if stub_of(rb) else '') + f' and {ra[0][3]} after')
    if apart == 0:
        raise SystemExit('in no window do the two stills differ: the sheet would show nothing')
    if cured == 0:
        raise SystemExit('in no window does the before hold a stub the after does not: the sheet would claim what the stills do not show')
    said.append(f'the stub is SEEN before and gone after in {cured} of {len(WINDOWS)} windows; in no window does the after hold one')
    return parts, said, apart


def main():
    if len(sys.argv) != 5:
        raise SystemExit(__doc__)
    before_mask, before_dir, after_dir, tree = sys.argv[1:5]
    mask, said_mask = mask_part(before_mask)
    stills, said_stills, apart = stills_part(before_dir, after_dir)
    blocks = [mask] + stills
    title = 'Dusk Knight, KIT 22: the boss bar\'s track, the stub cut from its well\'s mask, before and after. A WORKING SHEET by script, nothing generated.'
    foot = [tree, said_mask] + said_stills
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
    what = 'kit the boss bar track with the stub cut from its well, before and after, the four windows'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {width}x{height}.webp')
    sheet.save(name, quality=WEBP, method=6, use_sharp_yuv=True)
    for l in foot[1:]:
        print(l)
    print(f'PROVED apart: the two masks, and the two stills of each of {apart} windows; {len(WINDOWS) - apart} shown once, its stills equal')
    print(name, os.path.getsize(name))


if __name__ == '__main__':
    main()
