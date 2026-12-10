#!/usr/bin/env python3
"""DEFEAT IN A RING, THE FIELD ALONE DIMMED MORE OR LESS, THE KNIGHT, THE SEAL AND THE PANEL AS THEY ARE: A SHEET BY
HAND, NOTHING BUILT (KIT 84; the lead's ruling of Dec 6, 2026, 2:11 PM MT: "a second hand sheet, the field dimmed
under the whole Defeat screen at 0.35 and at 0.50 (0.50 is the own value of Victory, styles.json P2-14 victory_dim,
black of about 50 percent); the knight, the seal and the panel not dimmed; the cut at 91.0; upright phone and
computer; nothing built before my look").

WHAT THIS SCRIPT FOUND BEFORE IT DREW: DEFEAT ALREADY LAYS VICTORY'S DIM OVER ITS FIELD. src/ui/binders/results.ts
sets `FIELD_DIM = 'victory'` on Defeat's owed ground (this script stops if that line is gone), and
src/data/ui/styles.json `dim_layer_victory` is the black read below. So 0.50 IS TODAY, and 0.35 is LIGHTER than
today. Two darker cells are added, MINE, each a named black of the same file (`dim_layer`, `dim_layer_play`),
because what KIT 79 asked for was a field that falls back further.

THE STILLS (the game's own pictures, tools/views.mjs screens-run, Defeat inside the ring of LA1.5; out/work/free/):
  wired/ring/<window>.png    the build as it is.
  wired/level1/<window>.png  the same screen on another floor (LA1.1): read only to tell the panel from the field.
  bare/ring/<window>.png     the same build with the knight's one picture under dist/ answered by a clear picture of
                             its size for the time of the still, and set back from public/ (checked byte for byte):
                             the window with no knight. A trial, NOT a state of the game.

BY HAND. The field is every px of the bare still outside the panel and the seal. The panel is, inside the layout's
box `Defeat panel`, the largest piece that is the same on both floors with its holes filled; the seal is the part over
the panel's top that is the same on both floors and stands on the panel. The field's px are multiplied by
(1 - dim) / (1 - today's dim): a black laid over a picture multiplies it, so this is the still under another black
(the px of today were rounded once already; the hand rounds them again). Then the knight is laid over it, contained
and centred in his box as the binder lays him (src/ui/binders/results.ts): on the computer the pack's own piece in
the layout's box; on the upright phone the cut free of KIT 79 with its box's top at 91.0 of the layout's units, and
the seal laid back over him. No layout file is changed; the two boxes are read from the layouts by name.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_dim.py sheet "<main, short sha>" "<the head, in words>"

IT PROVES BEFORE IT WRITES: on the computer the hand's cell at today's dim is set against the game's own still and
the px that differ are counted (how true the hand is); every cell differs from the cell at its left.
Reads no clock and no random number. Needs Pillow, numpy and scipy.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE / 'free'))
import proof_defeat_free as base        # noqa: E402
import proof_defeat_upright as upright  # noqa: E402

ROOT, PROOF = base.ROOT, base.PROOF
STYLES = json.loads((ROOT / 'src/data/ui/styles.json').read_text())
BINDER = ROOT / 'src/ui/binders/results.ts'
LAYOUTS = ROOT / 'src/ui/layouts/defeat'
PACK = ROOT / 'public/assets/ui/kit'
RULED = 0.35                    # the lead's ruling of 2:11 PM: "at 0.35 and at 0.50"; no value of the game
LOWER_TOP = upright.LOWER[1]    # 91.0, the second helper's lowest top (KIT 79)
SAME = 4                        # levels: two floors' px count as the same within this (MINE)
OPENED = 3                      # px: speckle of the field that is the same by chance is opened away by this much (MINE)
# window, its words, the layout's file, the panel's name, the knight's box's name, the rows shown at true size (MINE)
WINDOWS = [('phoneUpright', 'THE UPRIGHT PHONE', 'defeat_boss_ring_upright_phone.json', 'PLACEHOLDER Defeat background: the knight here', (120, 760)),
           ('wide', 'THE COMPUTER', 'defeat_boss_ring_computer.json', 'PLACEHOLDER Defeat art', (330, 750))]
PANEL = 'Defeat panel'


def black(name):
    """The alpha of a named dim of styles.json."""
    m = re.fullmatch(r'rgba\(0,0,0,([0-9.]+)\)', STYLES[name]['color'])
    if not m: raise SystemExit(f'{name} of styles.json is not a plain black: {STYLES[name]["color"]}')
    return float(m.group(1))


def boxes(file, knight_name, width):
    """The panel's and the knight's boxes in px of the still, read from the layout by name."""
    els = json.loads((LAYOUTS / file).read_text())['elements']
    by = {e['name']: e['box'] for e in els}
    unit = width / by['backdrop'][2]
    return [v * unit for v in by[PANEL]], [v * unit for v in by[knight_name]], unit


def kept(window, panel):
    """What is not field: the panel's drawn rectangle and the seal on it, told by two floors."""
    a = np.asarray(base.still('wired', 'ring', window)).astype(np.int16)
    b = np.asarray(base.still('wired', 'level1', window)).astype(np.int16)
    same = np.abs(a - b).max(axis=2) <= SAME
    x0, y0, x1, y1 = int(panel[0]), int(panel[1]), int(np.ceil(panel[0] + panel[2])), int(np.ceil(panel[1] + panel[3]))
    # The panel: inside the layout's box, the largest piece that is the same on both floors, its holes (the words and
    # numbers of two rides) filled, whiskers of field that is the same by chance shaved off.
    inside = np.zeros(same.shape, bool)
    inside[y0:y1, x0:x1] = same[y0:y1, x0:x1]
    lab, n = ndimage.label(inside)
    big = 1 + int(np.argmax(ndimage.sum(inside, lab, range(1, n + 1))))
    keep = ndimage.binary_opening(ndimage.binary_fill_holes(lab == big), iterations=OPENED)
    ys, xs = np.nonzero(keep)
    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    if keep.sum() < 0.9 * (x1 - x0) * (y1 - y0): raise SystemExit(f'{window}: the panel is not told whole from the field')
    # The seal: what is the same on both floors over the panel, speckle opened away, standing on the panel's middle.
    middle = (x0 + x1) // 2
    top = int(np.argmax(keep[:, middle]))
    over = ndimage.binary_opening(same, iterations=OPENED)
    over[top:] = False
    lab, _ = ndimage.label(over)
    at = lab[top - 1, middle]
    if not at: raise SystemExit(f'{window}: nothing stands on the middle of the panel\'s top')
    seal = ndimage.binary_fill_holes(lab == at) & ~keep
    ys, xs = np.nonzero(seal)
    if not len(ys) or xs.max() - xs.min() > (x1 - x0) / 3: raise SystemExit(f'{window}: no seal told from the field over the panel')
    return keep | seal, seal, (x0, y0, x1, y1), (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def lay(ground, piece, box):
    """The piece contained and centred in a box of px over a ground, at the box's own place to a part of a px, as a
    page lays a picture (bilinear on colour times alpha: the truest of the ways tried against the game's own still)."""
    x, y, w, h = box
    k = min(w / piece.width, h / piece.height)
    ox, oy = x + (w - piece.width * k) / 2, y + (h - piece.height * k) / 2
    small = piece.convert('RGBa').transform(ground.size, Image.AFFINE, (1 / k, 0, (0.5 - ox) / k - 0.5, 0, 1 / k, (0.5 - oy) / k - 0.5), resample=Image.BILINEAR).convert('RGBA')
    out = ground.convert('RGBA')
    out.alpha_composite(small)
    return out.convert('RGB'), (round(piece.width * k), round(piece.height * k))


def cells(window, file, knight_name, dims, today_dim):
    bare = base.still('bare', 'ring', window)
    panel, knight_box, unit = boxes(file, knight_name, bare.width)
    keep, seal, rect, seal_box = kept(window, panel)
    if window == 'phoneUpright':
        piece = upright.knight()
        knight_box = [knight_box[0], LOWER_TOP * unit, knight_box[2], knight_box[3]]
    else:
        piece = Image.open(PACK / 'art.defeat.knight.sword.png').convert('RGBA')
    a = np.asarray(bare).astype(np.float32)
    out = []
    for dim in dims:
        field = np.where(keep[..., None], a, (a * (1 - dim) / (1 - today_dim))).round().clip(0, 255).astype(np.uint8)
        im, size = lay(Image.fromarray(field), piece, knight_box)
        im.paste(bare, (0, 0), Image.fromarray((seal * 255).astype(np.uint8)))      # the seal over him, as the layout draws the crest after the picture
        out.append(im)
    over_128 = int((np.asarray(bare)[~keep].max(axis=1) > round(255 * (1 - today_dim)) + 1).sum())
    return out, rect, seal_box, size, knight_box, over_128, int((~keep).sum())


def sheet(main, head):
    if "const FIELD_DIM = 'victory';" not in BINDER.read_text(): raise SystemExit('src/ui/binders/results.ts no longer lays Victory\'s dim on Defeat: read it again')
    today_dim = black('dim_layer_victory')
    dims = [(RULED, 'RULED, LIGHTER THAN TODAY'), (today_dim, 'RULED, AND IT IS TODAY: Victory\'s own, dim_layer_victory'),
            (black('dim_layer'), 'MINE, DARKER: dim_layer of styles.json'), (black('dim_layer_play'), 'MINE, DARKER: dim_layer_play of styles.json')]
    if sorted(d for d, _ in dims) != [d for d, _ in dims]: raise SystemExit('the dims are not in order')
    rows, said = [], []
    for window, words, file, knight_name, true_rows in WINDOWS:
        ims, rect, seal_box, size, knight_box, over, field_px = cells(window, file, knight_name, [d for d, _ in dims], today_dim)
        for i in range(1, len(ims)):
            n, _, most = base.differ(ims[i - 1], ims[i])
            if not n: raise SystemExit(f'{window}: the cell at {dims[i][0]} does not differ from the cell at its left: no sheet')
            said.append(f'{words.lower()} {dims[i - 1][0]:.2f} against {dims[i][0]:.2f}: {n:,} px, the most {most} levels')
        rows.append((window, words, ims, rect, seal_box, size, knight_box, true_rows, over, field_px))
    # How true the hand is: the computer's cell at today's dim against the game's own still.
    wide = next(r for r in rows if r[0] == 'wide')
    game = base.still('wired', 'ring', 'wide')
    n_true, box_true, most_true = base.differ(game, wide[2][1])
    d = np.abs(np.asarray(game).astype(np.int16) - np.asarray(wide[2][1]).astype(np.int16)).max(axis=2)
    n_seen = int((d > 8).sum())
    n_bare, box_bare, _ = base.differ(game, base.still('bare', 'ring', 'wide'))
    up = next(r for r in rows if r[0] == 'phoneUpright')

    pad, gap, f_title, f_text, f_cap = 28, 16, base.font(34), base.font(19), base.font(18)
    cell = 1179
    width = cell * len(dims) + gap * (len(dims) - 1) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines_of = lambda t, f, wd=None: base.wrapped(probe, t, f, wd or width - 2 * pad)
    title = 'Dusk Knight: Defeat in a ring, the field alone under more or less black, the knight, the seal and the panel as they are; the upright phone with the cut at 91.0, and the computer. NOT APPROVED: a look BY HAND, nothing built.'
    head_lines = [
        'ORDERED 2:11 PM: "a second hand sheet, the field dimmed under the whole Defeat screen at 0.35 and at 0.50 (0.50 is the own value of Victory ...); the knight, the seal and the panel not dimmed; the cut at 91.0; upright phone and computer; nothing built before my look."',
        f'FOUND BEFORE IT WAS DRAWN, AND IT CHANGES THE QUESTION: DEFEAT ALREADY LAYS VICTORY\'S BLACK OF {today_dim:.2f} OVER ITS FIELD (READ: src/ui/binders/results.ts, FIELD_DIM = \'victory\'; src/data/ui/styles.json, dim_layer_victory. MEASURED on the stills with no knight: of {up[9]:,} px of field on the upright phone {up[8]:,} are brighter than a white under that black could be, of {wide[9]:,} on the computer {wide[8]:,}). So the cell at {today_dim:.2f} IS TODAY\'S FIELD and the cell at {RULED:.2f} is LIGHTER than today. KIT 79 said the field was not darkened: that was wrong, and mine. The two cells at the right are MINE, darker, each a black the game names already.',
        f'BY HAND: the field is every px outside the panel and the seal (told from the field by a second floor: what is the same under LA1.1 and under the ring); its px are multiplied by (1 - black) / (1 - {today_dim:.2f}). The knight is then laid over it, not dimmed: on the upright phone the cut free of KIT 79 with its box\'s top at {LOWER_TOP} of the layout\'s units ({up[5][0]} x {up[5][1]} px), the seal laid back over him; on the computer the pack\'s own piece in the layout\'s box ({wide[5][0]} x {wide[5][1]} px).']
    foot_lines = [
        f'The stills are the game\'s own pictures of a ride that ended (tools/views.mjs screens-run, still5 and still7), from the build of {head}, with the knight\'s one picture answered by a clear picture for the time of the still and set back (checked byte for byte). Everything else on this sheet is laid by this script: BY HAND, NOT a state of the game; nothing is built, no layout is moved. LR499 (4) stands beside it: Defeat keeps its own painted ground (LR75), which no pack holds yet.',
        f'MEASURED by this script before it wrote. HOW TRUE THE HAND IS: the computer\'s cell at {today_dim:.2f} against the game\'s own still of today differs in {n_true:,} px (the most {most_true} levels; {n_seen:,} px by more than 8 levels), all inside x {box_true[0]} to {box_true[2]}, y {box_true[1]} to {box_true[3]}, where the knight is laid (the still with no knight differs from today in {n_bare:,} px there): the hand\'s enlarging of the piece against the browser\'s. EVERY CELL DIFFERS FROM THE CELL AT ITS LEFT: {"; ".join(said)}.',
        f'The panel found: the upright phone x {up[3][0]} to {up[3][2]}, y {up[3][1]} to {up[3][3]}, the seal x {up[4][0]} to {up[4][2]}, y {up[4][1]} to {up[4][3]}; the computer x {wide[3][0]} to {wide[3][2]}, y {wide[3][1]} to {wide[3][3]}, the seal x {wide[4][0]} to {wide[4][2]}, y {wide[4][1]} to {wide[4][3]}. The soft shadow the panel throws on the field is field here and dims with it. UNKNOWN: the iPad and the sideways phone; the grass of LA1.1; Text 125 and 150.',
        base.STATUS]
    caps = [f'BLACK OF {d:.2f} OVER THE FIELD. {w}' for d, w in dims]
    cap_rows = max(len(lines_of(c, f_cap, cell)) for c in caps)
    height = pad + len(lines_of(title, f_title)) * 44 + 8 + sum(len(lines_of(l, f_text)) * 26 + 8 for l in head_lines)
    for window, words, ims, *_rest in rows:
        true_rows = _rest[4]
        whole = (cell, round(ims[0].height * cell / ims[0].width)) if ims[0].width > cell else (ims[0].width // 2, ims[0].height // 2)
        height += 40 + cap_rows * 24 + 4 + 26 + (true_rows[1] - true_rows[0]) + gap + 26 + whole[1] + gap
    height += sum(len(lines_of(l, f_text)) * 26 + 6 for l in foot_lines) + pad
    out = Image.new('RGB', (width, height), (20, 18, 22))
    d = ImageDraw.Draw(out)
    y = pad
    for line in lines_of(title, f_title):
        d.text((pad, y), line, font=f_title, fill=(244, 236, 220)); y += 44
    y += 8
    for l in head_lines:
        for line in lines_of(l, f_text):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 8
    for window, words, ims, rect, seal_box, size, knight_box, true_rows, over, field_px in rows:
        d.text((pad, y), words, font=base.font(26), fill=(244, 236, 220)); y += 40
        top_h = true_rows[1] - true_rows[0]
        wide_window = ims[0].width > cell
        whole = (cell, round(ims[0].height * cell / ims[0].width)) if wide_window else (ims[0].width // 2, ims[0].height // 2)
        for i, im in enumerate(ims):
            x = pad + i * (cell + gap)
            for j, line in enumerate(lines_of(caps[i], f_cap, cell)):
                d.text((x, y + j * 24), line, font=f_cap, fill=(226, 180, 90))
            yy = y + cap_rows * 24 + 4
            part = f'The left {cell} px of the window' if wide_window else 'The top of the window'
            d.text((x, yy), f'{part} at true size (rows {true_rows[0]} to {true_rows[1]} of {im.height}):', font=f_text, fill=(200, 194, 184))
            out.paste(im.crop((0, true_rows[0], cell, true_rows[1])), (x, yy + 26))
            yy += 26 + top_h + gap
            d.text((x, yy), f'The whole window at {round(100 * whole[0] / im.width)} percent:', font=f_text, fill=(200, 194, 184))
            out.paste(im.resize(whole, Image.LANCZOS), (x + (cell - whole[0]) // 2, yy + 26))
        y += cap_rows * 24 + 4 + 26 + top_h + gap + 26 + whole[1] + gap
    for l in foot_lines:
        for line in lines_of(l, f_text):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    blacks = ', '.join(f'{v:.2f}' + (' as today' if v == today_dim else '') for v, _ in dims[:-1]) + f' and {dims[-1][0]:.2f}'
    name = f'Dusk Knight - Defeat in a ring, the field alone under black of {blacks}, the knight, the seal and the panel not dimmed, upright phone and computer, by hand, not approved, nothing built, {main} - {width}x{height}.webp'
    for q in (92, 88, 84, 80, 74):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    for s in said: print(s)
    print(f'the hand against the game at today\'s dim, the computer: {n_true:,} px, the most {most_true} levels, {n_seen:,} over 8 levels, in {box_true}; no knight against today: {n_bare:,} px in {box_bare}')
    for r in rows: print(f'{r[0]}: panel {r[3]}, seal {r[4]}, knight {r[5]} in {[round(v, 1) for v in r[6]]}; field px {r[9]:,}, brighter than the black allows {r[8]:,}')
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['sheet'] and len(argv) == 3: return sheet(argv[1], argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
