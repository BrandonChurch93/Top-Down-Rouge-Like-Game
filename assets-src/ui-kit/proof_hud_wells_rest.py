#!/usr/bin/env python3
"""O864's rest: the bars that the first look (proof_hud_wells.py) did not take: the XP bar's right end at a
whole bar, and the Pause's and the chest's bars, against the wells of their tracks.

  python3 assets-src/ui-kit/proof_hud_wells_rest.py <whole stills> <ride stills> <screens' stills> <tree's word> <window>:<ride>:<step>:<XP held>:<XP needed> ...

Each window is a row of panels cut from stills of the game's page, every pixel TIMES times over (nearest):
  1. the XP fill's right end with the bar WHOLE: tests/world/kit/stills.mjs --whole bar.fill.cyan hud/hud_wave
     (the layout's file answered with the fill's amount whole: the tool's trial of the painter, NOT a moment
     of the game; no layout holds a whole bar and a ride's bar is whole for no step);
  2. the XP fill's right end at the fullest step of a judged ride before its first chest
     (tests/world/kit/hud_steps.mjs names the step, tests/world/kit/field_stills.mjs stills it);
  3. to 6. the left ends of the XP fill and of the rider's health fill under the Pause and under the chest's
     summary (tests/world/kit/stills.mjs pause chest/chest_summary_one);
  7. the Pause's list thumb in its track, where the window's Pause holds one.
A fill is found on the still by its colour (CYAN, RED, THUMB below: the sheet's own rules, not the game's) as
the pieces of that colour longer than LONG times their other side; beside each panel the sheet says what it
MEASURED: the rows the fill holds, the px of its outermost column, and over how many columns it narrows to
that. A fill laid as a square holds all its rows in its outermost column; a fill cut to a pointed well does not.

Panels 1 and 2 are two states side by side, so the script PROVES them apart before it writes: the two stills
are not equal pixel for pixel, and the whole fill's right end lies right of the ride's, both measured on the
stills; it stops where either does not hold.

Nothing of the game is typed here: the windows' names, the steps and the XP's two figures are the caller's
(read from the ride by hud_steps.mjs), the fills are found on the pictures. Not a test. Writes a WebP into
assets-src/ui-kit/proof/, named with its size.
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
# the sheet's own: the colour rules of the fills, a piece's shape (LONG), the cut round an end in heights of
# the fill (OUT beyond the end, IN along the bar, OVER above and below), times (TIMES), px of the sheet
RED = lambda a: (a[..., 0] >= 160) & (a[..., 1] <= 40) & (a[..., 2] <= 40)
CYAN = lambda a: (a[..., 2] >= 200) & (a[..., 0] <= 190) & (a[..., 2] - a[..., 0] >= 60)
THUMB = lambda a: (a[..., 0] >= 230) & (a[..., 1] >= 190) & (a[..., 2] >= 100) & (a[..., 2] <= 175)
LONG = 4
# the health fill under a screen is short and written over: half as long counts (SHORT), its parts joined (BRIDGE px)
SHORT, BRIDGE = 2, 40
OUT, IN, OVER, TIMES, HALF = 2, 4, 1, 4, 2
PAD, GAP, LEAD = 28, 20, 40
WEBP = 92
PAPER, INK, FAINT = (24, 24, 28), (236, 232, 220), (160, 160, 150)
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
FONT, SMALL, TITLE = (ImageFont.truetype(FACE, s) for s in (30, 24, 42))


def still(path):
    return np.array(Image.open(path).convert('RGB')).astype(int)


def pieces(a, rule, upright=False, long=LONG, bridge=0):
    """The pieces of a colour that are long (upright: tall): (left, top, right, bottom, own mask), the largest
    first. `bridge`: pieces parted along a line by less than that many px are one (the figures written over a
    short fill part it); the mask stays the colour's own."""
    m = rule(a)
    joined = ndimage.binary_closing(np.pad(m, bridge), structure=np.ones((1, bridge), bool))[bridge:-bridge, bridge:-bridge] if bridge else m
    lab, _ = ndimage.label(joined)
    out = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if (h > long * w) if upright else (w > long * h):
            out.append((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop, (lab[sl] == i + 1) & m[sl]))
    out.sort(key=lambda f: -int(f[4].sum()))
    return out


def end_of(mask, notched=False):
    """What a fill's end holds, the end being the mask's last column: its rows, the px of that column, the
    columns over which it narrows. A column's rows are counted from its first to its last px of the fill
    (the figures written over a fill make holes in it, not a narrower fill); `notched`: a column's px are
    counted one by one, for an end that a plate's point is cut INTO (the health fill's left end: its
    outermost columns hold the top and the bottom rows alone)."""
    ys = np.arange(mask.shape[0])[:, None]
    cols = mask.sum(axis=0) if notched else np.where(mask.any(axis=0), np.where(mask, ys, -1).max(axis=0) - np.where(mask, ys, mask.shape[0]).min(axis=0) + 1, 0)
    rows = int(cols.max())
    whole = int(np.nonzero(cols == rows)[0].max())
    return rows, int(cols[-1]), mask.shape[1] - 1 - whole


def toward(fill, side):
    """The fill's mask turned so that the asked end is its last column."""
    m = fill[4]
    return {'right': m, 'left': m[:, ::-1], 'bottom': m.T, 'top': m.T[:, ::-1]}[side]


def cut(a, fill, side, times):
    l, t, r, b = fill[:4]
    if side in ('right', 'left'):
        h = b - t
        x0, x1 = (r - IN * h, r + OUT * h) if side == 'right' else (l - OUT * h, l + IN * h)
        y0, y1 = t - OVER * h, b + OVER * h
    else:
        w = r - l
        y0, y1 = (b - IN * w, b + OUT * w) if side == 'bottom' else (t - OUT * w, t + IN * w)
        x0, x1 = l - OVER * w * 2, r + OVER * w * 2
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(a.shape[1], x1), min(a.shape[0], y1)
    im = Image.fromarray(a[y0:y1, x0:x1].astype('uint8'))
    return im.resize((im.width * times, im.height * times), Image.NEAREST)


def panel(a, fill, side, what, notched=False):
    rows, last, over = end_of(toward(fill, side), notched)
    across = 'columns' if side in ('right', 'left') else 'lines'
    times = HALF if notched else TIMES
    return cut(a, fill, side, times), [f'{what} ({times} times over)', f'the fill holds {rows} {"rows" if across == "columns" else "columns"}; its outermost', f'{across[:-1]} {last} px; it narrows over {over} {across}'], (rows, last, over)


def main():
    if len(sys.argv) < 6:
        sys.exit(__doc__)
    whole_dir, ride_dir, screens_dir, tree = sys.argv[1:5]
    rows = []
    for asked in sys.argv[5:]:
        window, ride, step, held, need = asked.split(':')
        a_whole = still(os.path.join(whole_dir, 'hud', f'hud_wave_{window}.png'))
        a_ride = still(os.path.join(ride_dir, f'field-s{step}-{window}-painted.png'))
        f_whole, f_ride = pieces(a_whole, CYAN)[0], pieces(a_ride, CYAN)[0]
        # the proof that the two states are two: not the same picture, and the whole fill ends right of the ride's
        if a_whole.shape == a_ride.shape and np.array_equal(a_whole, a_ride):
            sys.exit(f'hud wells, the rest: {window}: the whole bar\'s still and the ride\'s are equal pixel for pixel')
        if not f_whole[2] > f_ride[2]:
            sys.exit(f'hud wells, the rest: {window}: the whole fill ends at x {f_whole[2]}, not right of the ride\'s {f_ride[2]}')
        cells = [
            panel(a_whole, f_whole, 'right', f'XP WHOLE (the tool\'s trial): the fill ends at x {f_whole[2]}'),
            panel(a_ride, f_ride, 'right', f'XP {held} of {need}, the ride\'s step {step}: ends at x {f_ride[2]}'),
        ]
        lacks = []
        said = [f'XP whole ends at x {f_whole[2]}, the ride\'s {held}/{need} at x {f_ride[2]} (apart by {f_whole[2] - f_ride[2]} px)']
        for screen, moment, name in (('pause', 'pause_build', 'the Pause'), ('chest', 'chest_summary_one', 'the chest')):
            a = still(os.path.join(screens_dir, screen, f'{moment}_{window}.png'))
            for rule, word, more in ((CYAN, 'XP', {}), (RED, 'health', {'long': SHORT, 'bridge': BRIDGE})):
                found = pieces(a, rule, **more)
                if found:
                    cells.append(panel(a, found[0], 'left', f'{name}: the {word} fill\'s left end', notched=rule is RED))
                else:
                    lacks.append(f'{name} holds no {word} bar')
        a = still(os.path.join(screens_dir, 'pause', f'pause_build_{window}.png'))
        thumbs = pieces(a, THUMB, upright=True)
        if thumbs:
            thumb = max(thumbs, key=lambda f: f[2] - f[0])
            cells.append(panel(a, thumb, 'bottom', 'the Pause: the list thumb\'s lower end'))
        else:
            lacks.append('the Pause holds no list thumb')
        said += lacks
        for c in cells:
            said.append(f'{c[1][0]}: rows {c[2][0]}, outermost {c[2][1]} px, narrows over {c[2][2]}')
        print(f'hud wells, the rest: {window}: ' + '; '.join(said))
        rows.append((f'{WINDOWS[window]}, {a_ride.shape[1]} x {a_ride.shape[0]}; the ride {ride}' + ''.join(f'; {l} in this window' for l in lacks), cells))
    head = ['O864\'s rest: the XP bar\'s right end at a whole bar, the Pause\'s and the chest\'s bars against their wells',
            f'{tree}. Each panel as many times over as it says (nearest). A fill laid as a square would hold all its rows in its outermost column. '
            'The first panel is the tool\'s trial (the layout answered with the fill whole), not a moment of the game. '
            'The health fill\'s left end is cut INTO by the level plate\'s point: its px are counted one by one.']
    W = PAD * 2 + max(sum(c[0].width for c in cells) + GAP * (len(cells) - 1) for _, cells in rows)
    W = max(W, PAD * 2 + int(max(ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(h, font=f) for h, f in zip(head, (TITLE, SMALL)))))
    H = PAD + LEAD * len(head) + GAP
    for _, cells in rows:
        H += LEAD + max(c[0].height for c in cells) + LEAD * 3 + GAP
    sheet = Image.new('RGB', (W, H + PAD - GAP), PAPER)
    d = ImageDraw.Draw(sheet)
    y = PAD
    d.text((PAD, y), head[0], font=TITLE, fill=INK); y += LEAD
    d.text((PAD, y), head[1], font=SMALL, fill=FAINT); y += LEAD + GAP
    for title, cells in rows:
        d.text((PAD, y), title, font=FONT, fill=INK); y += LEAD
        tall = max(c[0].height for c in cells)
        x = PAD
        for im, lines, _ in cells:
            sheet.paste(im, (x, y))
            for k, l in enumerate(lines):
                d.text((x, y + tall + 4 + (LEAD - 8) * k), l, font=SMALL, fill=INK if k == 0 else FAINT)
            x += max(im.width, int(max(d.textlength(l, font=SMALL) for l in lines))) + GAP
        y += tall + LEAD * 3 + GAP
    if x > W:
        sys.exit('hud wells, the rest: a row is wider than the sheet')
    what = 'kit HUD fills against their wells, the rest, XP whole beside a ride, the Pause and the chest, the four windows'
    name = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.webp')
    sheet.save(name, quality=WEBP, method=6, use_sharp_yuv=True)
    print(f'hud wells, the rest: {os.path.relpath(name, os.path.dirname(os.path.dirname(HERE)))}: {os.path.getsize(name)} bytes')


if __name__ == '__main__':
    main()
