#!/usr/bin/env python3
"""THE FALLEN KNIGHT'S PICTURE ON DEFEAT (cut B), AS IT STANDS AND WITH A SOFT MATTE AT ITS FOUR SIDES: A SHEET FOR
THE LEAD'S WORD (KIT 68; the lead's row of Dec 6, 2026, 8:51 AM MT: "it is a rectangle of green ground with four
straight edges lying on the paved floor, and on the computer the window's left edge cuts it. RULE: (1) no straight
edge of its own ground shows: the cut fades to nothing at its four sides (a soft matte of the same picture, nothing
painted, no take), by at least an eighth of its shorter side; (2) the window's edge never cuts it. One sheet of the
four windows on the palest and the darkest floor of land 1 before it is wired, with your own fault list").

THE MATTE (`pieces`): each of the kit's two cuts (assets-src/ui-kit/pieces/art.defeat.knight.sword.png and
art.defeat.knight.png, boxes of the picture Brandon picked, px for px) keeps every px's colour and its size; its
alpha alone is set: over a band of MATTE of the cut's shorter side, raised to a whole px, the alpha rises from
nothing at the outermost px to whole at the band's inner end, by the smooth step 3t^2 - 2t^3; where two bands
meet at a corner the two are multiplied. No px is painted, scaled or moved, and no take is made.

WHAT IS THE GAME'S AND WHAT IS THE SHEET'S. Every still is THE GAME'S OWN PICTURE of a ride that ended, Defeat
over the stilled field, made by the repo's tools from committed replays (tools/views.mjs: the judged views
still5 to still8 of the unit screens-run, Defeat inside a boss's ring of LA1.5, each in its own window;
tools/view.mjs: replays/la1-1-death.json at its end, in the four windows). "As it stands" is the build of the
tree. "With the matte" is the same build with the two pictures' files under public/assets/ui/kit/ answered by the
matted ones for the time of the stills (written there, built, the stills made, and the two files set back by
`git checkout`; nothing of it is committed): the tool's trial, NOT a state of the game. No row of the register,
no layout and nothing of src/ is touched.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_matte.py pieces
  (stills as it stands) -> out/work/matte/now/<floor>/<window>.png
  cp out/work/matte/pieces/*.png public/assets/ui/kit/ ; npm run build
  (the same stills) -> out/work/matte/matte/<floor>/<window>.png
  git checkout HEAD -- public/assets/ui/kit/art.defeat.knight.png public/assets/ui/kit/art.defeat.knight.sword.png
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_matte.py sheet <main, short sha> "<the commit the stills were built on, in words>"

WHAT IS MEASURED before the sheet is written, a floor and a window a row: THE PICTURE'S BOX, the box of the px
that differ between the two stills (the matte changes the picture alone, and it does at its outermost px); that
the two stills differ (a sheet of two states is not written when they do not) and that no px differs outside the
box the layout gives the picture; THE STEP OF LIGHT ACROSS EACH OF ITS FOUR EDGES, the mean along the side of the
difference between the px IN px inside the edge and the px IN px outside it, as it stands and with the matte (a
side the window's edge cuts has no outside and is said so); THE FLOOR, the mean light of the stilled, dimmed field
in a frame of FRAME px about the box, by which the two floors are called the paler and the darker; and HOW NEAR
THE WINDOW'S EDGE the box stands.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/matte'
PROOF = HERE / 'proof'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
PIECES = HERE / 'pieces'
PARTS = ['art.defeat.knight.sword', 'art.defeat.knight']
# The layouts' names of the two places the binder lays the two cuts in (src/ui/binders/results.ts, ART_OF;
# pipeline/art/ui_kit.mjs, STOOD_FOR).
PLACES = {'PLACEHOLDER Defeat art': 'art.defeat.knight.sword', 'PLACEHOLDER Defeat background: the knight here': 'art.defeat.knight'}
WINDOWS = [('wide', 'computer', 'the computer'), ('ipad', 'ipad', 'the iPad'), ('phoneUpright', 'upright_phone', 'the upright phone'), ('phoneSideways', 'sideways_phone', 'the sideways phone')]
# A floor: its folder, the layout's moment the game shows there, what it is.
FLOORS = [('ring', 'defeat_boss_ring', 'LA1.5, inside the boss\'s ring (the judged views still5 to still8 of screens-run)'),
          ('level1', 'defeat_standard', 'LA1.1 (replays/la1-1-death.json at its end)')]
MATTE = 1 / 8               # the lead's, Dec 6, 2026, 8:51 AM MT: "by at least an eighth of its shorter side"
IN = 2                      # px inside and outside an edge the step of light is read between
FRAME = 24                  # px about the picture's box the floor's light is read in
ROOM = 56                   # px of the still shown about the picture on the sheet
LIGHT = (0.2126, 0.7152, 0.0722)   # the light of a px: the weights of Rec. 709, as assets-src/ui-kit/faces/inset.py reads it


def font(size):
    return ImageFont.truetype(str(FONT), size)


def band_of(size):
    return math.ceil(min(size) * MATTE)


def matted(im):
    """The cut with its alpha set by the matte; every colour as it was."""
    a = np.asarray(im.convert('RGBA')).copy()
    h, w = a.shape[:2]
    band = band_of((w, h))

    def ramp(n):
        d = np.minimum(np.arange(n), n - 1 - np.arange(n))     # px from the nearer side: 0 at the outermost px
        t = np.clip(d / band, 0, 1)
        return 3 * t ** 2 - 2 * t ** 3

    alpha = np.outer(ramp(h), ramp(w))
    a[..., 3] = np.round(a[..., 3] * alpha).astype(np.uint8)
    return Image.fromarray(a, 'RGBA'), band


def light(a):
    return a[..., 0] * LIGHT[0] + a[..., 1] * LIGHT[1] + a[..., 2] * LIGHT[2]


def still(which, floor, window):
    return np.asarray(Image.open(WORK / which / floor / f'{window}.png').convert('RGB')).astype(float)


def laid(moment, family, shape):
    """The box the layout gives the picture in px of the still, and the picture's part: laid whole, contained and centred."""
    els = json.loads((ROOT / 'src/ui/layouts/defeat' / f'{moment}_{family}.json').read_text())['elements']
    unit = shape[1] / next(e for e in els if e.get('bleed'))['box'][2]
    el = next(e for e in els if e['name'] in PLACES)
    part = PLACES[el['name']]
    size = json.loads((ROOT / 'public/assets/ui/kit/register.json').read_text())['parts'][part]['size']
    x, y, w, h = (v * unit for v in el['box'])
    times = min(w / size[0], h / size[1])
    return part, times, (x + (w - size[0] * times) / 2, y + (h - size[1] * times) / 2, x + (w + size[0] * times) / 2, y + (h + size[1] * times) / 2)


def steps(a, box):
    """The step of light across each edge of `box` (top, right, bottom, left): None where the window's edge cuts it."""
    x0, y0, x1, y1 = box
    li = light(a)
    h, w = li.shape
    out = []
    for inside, outside, ok in ((li[y0 + IN, x0:x1 + 1], li[max(0, y0 - IN), x0:x1 + 1], y0 - IN >= 0),
                                (li[y0:y1 + 1, x1 - IN], li[y0:y1 + 1, min(w - 1, x1 + IN)], x1 + IN < w),
                                (li[y1 - IN, x0:x1 + 1], li[min(h - 1, y1 + IN), x0:x1 + 1], y1 + IN < h),
                                (li[y0:y1 + 1, x0 + IN], li[y0:y1 + 1, max(0, x0 - IN)], x0 - IN >= 0)):
        out.append(float(np.abs(inside - outside).mean()) if ok else None)
    return out


def said(values):
    return ', '.join(f'{name} {"the window\'s edge" if v is None else f"{v:.1f}"}' for name, v in zip(('top', 'right', 'bottom', 'left'), values))


def main(argv):
    if argv[0] == 'pieces':
        (WORK / 'pieces').mkdir(parents=True, exist_ok=True)
        for part in PARTS:
            im = Image.open(PIECES / f'{part}.png')
            out, band = matted(im)
            a = np.asarray(out)
            same = bool((a[..., :3] == np.asarray(im.convert('RGB'))).all())
            path = WORK / 'pieces' / f'{part}.png'
            out.save(path, 'PNG', optimize=False, compress_level=9)
            whole = int((a[..., 3] == 255).sum())
            print(f'{part}: {im.width}x{im.height}, the band {band} px ({band / min(im.size):.4f} of its shorter side); every colour as it was: {same}; alpha 0 at {int((a[..., 3] == 0).sum()):,} px, whole at {whole:,} of {im.width * im.height:,}; '
                  f'the file {path.stat().st_size:,} B (the cut as it stands {(PIECES / f"{part}.png").stat().st_size:,} B); loaded {im.width * im.height * 4:,} B before and after')
        return
    main_sha, built_on = argv[1], argv[2]      # the main the stills hold, and in words the commit they were built on
    PAD, GAP, INKC, SOFT = 20, 10, (236, 230, 216), (168, 160, 144)
    f_head, f_small = font(22), font(17)
    rows, differ_all = [], 0
    floors = {}
    for floor, moment, what in FLOORS:
        for window, family, called in WINDOWS:
            a, b = still('now', floor, window), still('matte', floor, window)
            d = np.abs(a - b).max(axis=2) > 0
            if not d.any():
                raise SystemExit(f'{floor}, {called}: the two stills are the same px for px; no sheet is written')
            ys, xs = np.where(d)
            box = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
            part, times, lay = laid(moment, family, a.shape)
            if box[0] < math.floor(lay[0]) - 1 or box[1] < math.floor(lay[1]) - 1 or box[2] > math.ceil(lay[2]) + 1 or box[3] > math.ceil(lay[3]) + 1:
                raise SystemExit(f'{floor}, {called}: px differ outside the box the layout gives the picture ({box} against {tuple(round(v, 1) for v in lay)}); no sheet is written')
            h, w = a.shape[:2]
            x0, y0, x1, y1 = box
            ring = np.zeros((h, w), bool)
            ring[max(0, y0 - FRAME):y1 + FRAME + 1, max(0, x0 - FRAME):x1 + FRAME + 1] = True
            ring[y0:y1 + 1, x0:x1 + 1] = False
            ground = float(light(a)[ring].mean())
            floors.setdefault(floor, []).append(ground)
            near = min((x0, 'left'), (y0, 'top'), (w - 1 - x1, 'right'), (h - 1 - y1, 'bottom'))
            says = [f'{what}; {called} ({w}x{h}): {part}, drawn {times:.3f} times its px; its box x {x0} to {x1}, y {y0} to {y1} ({x1 - x0 + 1}x{y1 - y0 + 1}); {int(d.sum()):,} px differ, none outside the layout\'s box.',
                    f'The floor about it reads {ground:.1f} of 255. The box stands {near[0]} px from the window\'s {near[1]} edge.',
                    f'The step of light across its edges ({IN} px inside against {IN} px outside): AS IT STANDS {said(steps(a, box))}; WITH THE MATTE {said(steps(b, box))}.']
            for line in says:
                print('MEASURED', line)
            differ_all += int(d.sum())
            crop = (max(0, x0 - ROOM), max(0, y0 - ROOM), min(w, x1 + ROOM + 1), min(h, y1 + ROOM + 1))
            rows.append((says, Image.fromarray(a.astype('uint8')).crop(crop), Image.fromarray(b.astype('uint8')).crop(crop)))
    means = {floor: sum(v) / len(v) for floor, v in floors.items()}
    paler = max(means, key=means.get)
    col = max(max(r[1].width, r[2].width) for r in rows)
    width = PAD * 3 + col * 2
    high = 24
    foot = [f'Every still is the game\'s own picture of a ride that ended, from committed replays, built on {built_on}. "With the matte" is the same commit built again with the two pictures\' files replaced by the matted ones for the stills and then put back: a trial, NOT a state of the game.',
            f'MEASURED by this script before the sheet was written: the two stills differ in every one of the {len(rows)} rows, {differ_all:,} px together, and nowhere outside the box the layout gives the picture.',
            f'The paler floor of the two is the one called {paler} here ({means[paler]:.1f} of 255, the mean of its four windows, dimmed as Defeat dims the field); the other reads {min(means.values()):.1f}. No other floor of land 1 was looked for: these are the two rides the repo holds a Defeat of.',
            'Rule (2), the window\'s edge never cuts it, is the place the layout and the binder give it, and is not the kit\'s: the box and its distance to the edge are said above each pair.',
            'Nothing is wired: no row of the register, no piece of the kit, no layout, nothing of src/. Cuts are shown px for px (the sheet is a WebP: not lossless).',
            'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.']
    head = [f'RULED 8:51 AM: "the cut fades to nothing at its four sides (a soft matte of the same picture, nothing painted, no take), by at least an eighth of its shorter side". The matte: the alpha alone, from nothing at the outermost px to whole at {MATTE:g} of the',
            'shorter side (25 px of 194 with the sword, 18 of 141 without), by a smooth step; every colour and the size as they were. The picture\'s box is the box of the px that differ between the two stills.']
    def wrapped(lines):
        """The lines, each broken at a word where it would pass the sheet's width."""
        out = []
        for line in lines:
            now = ''
            for word in line.split(' '):
                if now and f_small.getlength(now + ' ' + word) > width - PAD * 2:
                    out.append(now)
                    now = '    ' + word
                else:
                    now = word if not now else now + ' ' + word
            out.append(now)
        return out
    head, foot = wrapped(head), wrapped(foot)
    rows = [(wrapped(says[:1]) + [None] + wrapped(says[1:]), a, b) for says, a, b in rows]
    height = PAD + 34 + high * len(head) + sum(high * (len(r[0]) - 1) + 24 + max(r[1].height, r[2].height) + GAP * 2 for r in rows) + 26 * len(foot) + PAD
    sheet = Image.new('RGB', (width, height), (22, 21, 20))
    draw = ImageDraw.Draw(sheet)
    y = PAD
    draw.text((PAD, y), 'Dusk Knight: the fallen knight on Defeat (cut B), as it stands and with a soft matte at its four sides. NOT APPROVED: a working picture.', font=f_head, fill=INKC)
    y += 34
    for line in head:
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += high
    for says, a, b in rows:
        first = True
        for line in says:
            if line is None:
                first = False
                continue
            draw.text((PAD, y), line, font=f_small, fill=INKC if first else SOFT)
            y += high
        for i, word in enumerate(('as it stands', 'with the matte')):
            draw.text((PAD + i * (col + PAD), y), word, font=f_small, fill=SOFT)
        y += 24
        sheet.paste(a, (PAD, y))
        sheet.paste(b, (PAD * 2 + col, y))
        y += max(a.height, b.height) + GAP * 2
    for line in foot:
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += 26
    out = PROOF / f'Dusk Knight - the fallen knight on Defeat as it stands and with a soft matte, the four windows on two floors of land 1, not approved, main {main_sha} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=90, method=6)
    print('WROTE', out.relative_to(ROOT), out.stat().st_size, 'B')


if __name__ == '__main__':
    main(sys.argv[1:])
