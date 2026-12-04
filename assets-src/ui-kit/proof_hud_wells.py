#!/usr/bin/env python3
"""O864, the HUD's fills against the track's well, looked at in stills of the game's own run page.

  python3 assets-src/ui-kit/proof_hud_wells.py <stills at full health> <stills at a boss> <tree's word> <window>:<ride>:<step at full>:<step at the boss> ...

Each window is a row of two panels cut from the game's page as tests/world/kit/field_stills.mjs stilled it
(the painted one of the pair): the end of the rider's health fill where the rider's health is whole, and the
left end of the boss bar's fill in the boss's fight, every pixel TIMES times over (nearest). A fill is found
on the still by its colour (FILL below: the sheet's own rule, not the game's), as the pieces of that colour
that are longer than LONG times their height; the health fill is the piece of the first still, the boss
bar's the largest other piece of the second. Beside each panel the sheet says what it MEASURED: the rows the
fill holds, the px of its outermost column, and over how many columns it narrows to that. A fill laid as a
square holds all its rows in its outermost column; a fill cut to a pointed well does not.

Nothing of the game is typed here: the windows' names and the steps are the caller's, the fill is found on
the picture. Not a test. Writes into assets-src/ui-kit/proof/ a WebP, named with its size.
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
# the sheet's own: the colour rule of a fill (FILL: red at least, green and blue at most), a piece's shape
# (LONG), the cut round an end in heights of the fill (OUT beyond the end, IN along the bar, OVER above and
# below), times (TIMES), px of the sheet (the others)
FILL, LONG = (160, 40, 40), 4
OUT, IN, OVER, TIMES = 2, 5, 1, 5
PAD, GAP, LEAD = 28, 20, 46
WEBP = 92
PAPER, INK, FAINT = (24, 24, 28), (236, 232, 220), (160, 160, 150)
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
FONT, SMALL, TITLE = (ImageFont.truetype(FACE, s) for s in (34, 30, 44))


def fills(path):
    """The still and its fills: (left, top, right, bottom, the piece's own mask), the largest first."""
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    m = (a[..., 0] >= FILL[0]) & (a[..., 1] <= FILL[1]) & (a[..., 2] <= FILL[2])
    lab, _ = ndimage.label(m)
    out = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if w > LONG * h:
            out.append((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop, lab[sl] == i + 1))
    out.sort(key=lambda f: -int(f[4].sum()))
    return a, out


def end_of(fill, right):
    """What the fill's end holds: its rows, the px of its outermost column, the columns over which it narrows."""
    mask = fill[4] if right else fill[4][:, ::-1]
    # a column's rows are counted from its first to its last px of the fill: the figures written over a fill
    # make holes in it, not a narrower fill
    ys = np.arange(mask.shape[0])[:, None]
    cols = np.where(mask.any(axis=0), np.where(mask, ys, -1).max(axis=0) - np.where(mask, ys, mask.shape[0]).min(axis=0) + 1, 0)
    rows = int(cols.max())
    whole = int(np.nonzero(cols == rows)[0].max())
    return rows, int(cols[-1]), mask.shape[1] - 1 - whole


def cut(a, fill, right):
    l, t, r, b = fill[:4]
    h = b - t
    x0, x1 = (r - IN * h, r + OUT * h) if right else (l - OUT * h, l + IN * h)
    y0, y1 = t - OVER * h, b + OVER * h
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(a.shape[1], x1), min(a.shape[0], y1)
    im = Image.fromarray(a[y0:y1, x0:x1].astype('uint8'))
    return im.resize((im.width * TIMES, im.height * TIMES), Image.NEAREST)


def main():
    if len(sys.argv) < 5:
        sys.exit(__doc__)
    full_dir, boss_dir, tree = sys.argv[1], sys.argv[2], sys.argv[3]
    rows = []
    for asked in sys.argv[4:]:
        window, ride, s_full, s_boss = asked.split(':')
        f_full = os.path.join(full_dir, f'field-s{s_full}-{window}-painted.png')
        f_boss = os.path.join(boss_dir, f'field-s{s_boss}-{window}-painted.png')
        a, fs = fills(f_full)
        health = fs[0]
        b, gs = fills(f_boss)
        boss = [g for g in gs if not (g[0] == health[0] and g[1] == health[1])][0]
        hr, hl, hn = end_of(health, True)
        br, bl, bn = end_of(boss, False)
        print(f'hud wells: {window}: health fill {health[2] - health[0]} x {hr} px, outermost column {hl} px, narrows over {hn} columns; '
              f'boss fill {boss[2] - boss[0]} x {br} px, outermost column {bl} px, narrows over {bn} columns')
        rows.append((
            [f'{WINDOWS[window]}, {a.shape[1]} x {a.shape[0]}; the ride {ride}'],
            (cut(a, health, True), [f'the rider\'s health, whole, at step {s_full}', f'the fill holds {hr} rows; its outermost column {hl} px;', f'it narrows over {hn} columns']),
            (cut(b, boss, False), [f'the boss bar\'s left end at step {s_boss}', f'the fill holds {br} rows; its outermost column {bl} px;', f'it narrows over {bn} columns']),
        ))
    head = ['The HUD\'s fills against the track\'s well, the game\'s own run page stilled, ' + tree,
            f'each panel {TIMES} times over (nearest); a fill laid as a square would hold all its rows in its outermost column']
    col = [max(r[i][0].width for r in rows) for i in (1, 2)]
    W = PAD * 2 + col[0] + GAP + col[1]
    H = PAD + LEAD * len(head) + GAP
    for r in rows:
        H += LEAD + max(r[1][0].height, r[2][0].height) + LEAD * 3 + GAP
    sheet = Image.new('RGB', (W, H + PAD - GAP), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    d.text((PAD, y), head[0], font=TITLE, fill=INK); y += LEAD
    d.text((PAD, y), head[1], font=SMALL, fill=FAINT); y += LEAD + GAP
    for r in rows:
        d.text((PAD, y), r[0][0], font=FONT, fill=INK); y += LEAD
        tall = max(r[1][0].height, r[2][0].height)
        for i, x in ((1, PAD), (2, PAD + col[0] + GAP)):
            sheet.paste(r[i][0], (x, y))
            for k, l in enumerate(r[i][1]):
                d.text((x, y + tall + 4 + LEAD * k), l, font=SMALL, fill=INK if k == 0 else FAINT)
        y += tall + LEAD * 3 + GAP
    what = 'kit HUD fills against the well of their tracks, the rider\'s health whole and the boss bar\'s left end, the four windows'
    name = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.webp')
    sheet.save(name, quality=WEBP, method=6, use_sharp_yuv=True)
    print(f'hud wells: {os.path.relpath(name, os.path.dirname(os.path.dirname(HERE)))}: {os.path.getsize(name)} bytes')


if __name__ == '__main__':
    main()
