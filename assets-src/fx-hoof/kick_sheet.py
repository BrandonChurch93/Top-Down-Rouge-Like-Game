#!/usr/bin/env python3
"""
THE SHEET OF THE KICK: the ONE take of the hoof-dust piece on a real fight of the Badger, beside the game as it is (the lead's ruling of Dec 7, 2026, 9:50 AM MT:
"a sheet before any build, on the fill of a tell and on bare earth, computer and upright phone at true size, beside the game as it is"). NOTHING BUILT: the
pieces stand in no pack of the game; the page's still tool lists them in its own copied pack and the draft painter of src/world/effects/dev/hoof.ts lays them.

The stills (one ride each window, the reins never let go, so the stride of tick 13762 falls on bare earth while the third throw's tell is still on):
  node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --packed public/assets \
    --scratchpieces assets-src/fx-hoof/pieces:la1:fx-hoof-scratch,assets-src/fx-hoof/firm:la1:fx-hoof-firm \
    --hoof 13687,13712,13716,13721,13764,13768,13773 --hoofways bare,F,H,Hg --out out/work/hs_w
  the same with --windows phoneUpright --out out/work/hs_p
  DK_MAIN=<sha of main> DK_HEAD=<sha of the tree> python3 assets-src/fx-hoof/kick_sheet.py

THE SCRIPT PROVES before it writes the sheet, on the stills themselves, and dies where it cannot:
  1. on every tick shown the three stills (the game as it is, F, H) are of one size and no two are equal pixel for pixel;
  2. THE PLACE AND THE SIZE: the box of the px in which the still with the kick differs from the game as it is, set against the box the page says it laid (the
     root on the hind hoof, the breadth and height, the side it is thrown to; the anchor of the piece read from pieces/index.json or firm/index.json): no px
     differs outside the laid box (1 px of leave for the picture's own smoothing), and each side of the differing box is said with its offset from the laid
     side (0 wanted; a side that lies INSIDE the laid box by COVERED px or more is said as short: something stands over the kick there, or the thinning piece
     is too faint at that rim to change a px).
Every cut of the sheet is the still's own px at its own size (true size); the enlarged places are the same px doubled, nearest px, and say so.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
WINDOWS = [('wide', 'COMPUTER 1920x1080', 'hs_w', (80, 70, 100, 50)), ('phoneUpright', 'UPRIGHT PHONE 1179x2556', 'hs_p', (90, 85, 110, 55))]
# the ticks of the stills and what each shows (the stride it follows and how many ticks after it)
COLS = [(13687, 'ON THE FILL, early in the tell', 'the young piece'), (13712, 'ON THE FILL, two fills deep', 'the young piece'), (13716, 'ON THE FILL', 'the opened piece'),
        (13721, 'ON THE FILL', 'thinning out'), (13764, 'ON BARE EARTH', 'the young piece'), (13768, 'ON BARE EARTH', 'opened, its end on a fill'), (13773, 'ON BARE EARTH', 'thinning out')]
ROWS = [('bare', 'THE GAME AS IT IS', 'no dust'), ('F', 'F: THE TAKE', 'as it was cut'), ('H', 'H: THE TAKE,', 'the outline grown')]
BIG = [13712, 13716, 13768]   # the places doubled (H alone)
LEAVE = 1.0      # px of leave about the laid box (the picture's own smoothing)
COVERED = 2.0    # a side of the differing box this far inside the laid box is said as short
LABEL = 168
GAP = 4
CAP_B = 3_000_000
BG, INK, DIM, HOT = (24, 24, 28), (236, 232, 222), (170, 166, 158), (250, 214, 120)


def die(msg):
    sys.exit(f'kick_sheet.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB')).astype(int)


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD are wanted')
    anchors = {}
    for folder, part in (('pieces', 'fx-hoof-scratch'), ('firm', 'fx-hoof-firm')):
        for p in json.loads((HERE / folder / 'index.json').read_text())['pieces']:
            anchors[f"{part}/{p['name']}"] = p['root_share']
    firm = json.loads((HERE / 'firm/index.json').read_text())
    measures = {'main': MAIN, 'head': HEAD, 'leave_px': LEAVE, 'covered_from_px': COVERED, 'windows': {}}
    blocks = []
    for window, said, folder, (bl, bu, br, bd) in WINDOWS:
        D = WORK / folder
        facts = json.loads((D / f'hoof-{window}.json').read_text())
        by = {(f['tick'], f['what']): f for f in facts}
        cw, ch = bl + br, bu + bd
        rows_m = []
        cells = {}
        for tick, where, age in COLS:
            pics = {}
            for what, _, _ in ROWS:
                f = by.get((tick, what))
                if not f:
                    die(f'{window}: no still of {what} at tick {tick}')
                if f['unpainted']:
                    die(f"{window}: {f['file']}: {f['unpainted']} things of the picture had no painter")
                pics[what] = load(D / f['file'])
            if not (pics['bare'].shape == pics['F'].shape == pics['H'].shape):
                die(f'{window} tick {tick}: the stills are not of one size')
            for a, b in (('bare', 'F'), ('bare', 'H'), ('F', 'H')):
                if np.array_equal(pics[a], pics[b]):
                    die(f'{window} tick {tick}: the stills {a} and {b} are equal pixel for pixel')
            row = {'tick': tick, 'where': where, 'piece': age, 'px_a_L': round(by[(tick, 'F')]['pxPerL'], 3), 'differ_F_H_px': int((np.abs(pics['F'] - pics['H']).sum(axis=2) > 0).sum())}
            root = None
            for what in ('F', 'H'):
                live = [l for l in by[(tick, what)]['laid']['live'] if l['kick']]
                if len(live) != 1:
                    die(f'{window} tick {tick} {what}: {len(live)} kicks are laid, one was wanted')
                k = live[0]['kick']
                ax, ay = anchors[k['frame']]
                rx, ry = k['rootPx']
                x0 = rx - (ax if k['side'] > 0 else 1 - ax) * k['widePx']
                y0 = ry - ay * k['highPx']
                laid = [x0, y0, x0 + k['widePx'], y0 + k['highPx']]
                dsum = np.abs(pics[what] - pics['bare']).sum(axis=2)
                d = dsum > 0
                ys, xs = np.nonzero(d)
                got = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
                out = [laid[0] - got[0], laid[1] - got[1], got[2] - laid[2], got[3] - laid[3]]   # over 0: the still differs OUTSIDE the laid box by so much
                if max(out) > LEAVE:
                    die(f'{window} tick {tick} {what}: the still differs from the game as it is outside the laid box: laid {laid}, differing {got}')
                sides = dict(zip(('left', 'top', 'right', 'bottom'), [round(-v, 2) for v in out]))   # how far each side of the differing box lies INSIDE the laid side
                row[what] = {'stride': live[0]['tick'], 'state_tick': tick, 'drawn_ticks_after_the_stride': k['drawnAfter'], 'frame': k['frame'], 'thrown_to': 'the right' if k['side'] < 0 else 'the left',
                             'root_px': k['rootPx'], 'laid_wide_px': k['widePx'], 'laid_high_px': k['highPx'], 'left_of_it': k['left'],
                             'laid_box': [round(v, 2) for v in laid], 'differing_box': got, 'differing_wide_px': got[2] - got[0], 'differing_high_px': got[3] - got[1],
                             'differing_px': int(d.sum()), 'mean_difference_of_them': round(float(dsum[d].mean()), 1), 'px_over_90': int((dsum > 90).sum()), 'inside_the_laid_side_px': sides, 'short_sides': [s for s, v in sides.items() if v > COVERED]}
                if what == 'F':
                    root = k['rootPx']
            cx, cy = int(round(root[0])), int(round(root[1]))
            H_, W_ = pics['bare'].shape[:2]
            x0 = min(max(0, cx - bl), W_ - cw)
            y0 = min(max(0, cy - bu), H_ - ch)
            for what, _, _ in ROWS:
                cells[(tick, what)] = Image.fromarray(pics[what][y0:y0 + ch, x0:x0 + cw].astype(np.uint8))
            row['cut_box'] = [x0, y0, x0 + cw, y0 + ch]
            rows_m.append(row)
        stride_ticks = by[(COLS[0][0], 'F')]['strideTicks']
        measures['windows'][window] = {'still_size': [W_, H_], 'cut': [cw, ch], 'stride_ticks': stride_ticks, 'ticks': rows_m}
        blocks.append((window, said, cw, ch, cells, rows_m))

    # the sheet
    f_title, f_text, f_small, f_bold = font(19, True), font(13), font(11), font(12, True)
    width = LABEL + max(len(COLS) * (b[2] + GAP) for b in blocks) + 8
    head = [
        ('THE BADGER\'S HOOF-DUST, THE KICK OF THE ONE TAKE, beside the game as it is.', f_title, INK),
        ('A SCRATCH ON THE DEV PAGE: NOTHING BUILT, in no pack of the game. A working picture: Brandon has not seen it.', f_bold, INK),
        (LINE, f_text, HOT),
        ('A real fight of land 1 (level 1.5, seed 20261202), the Keg Lob\'s tell on; every cut is the still\'s own px at its own size (TRUE SIZE). The kick is laid UNDER the danger marks and under the bodies', f_text, INK),
        ('(the place ruled for the Ogre\'s dust), its root on the hind hoof, thrown back from the way the horse is drawn; whole from its first tick, the young piece, then the opened piece, gone by about half', f_text, INK),
        (f'the stride (a stride is {stride_ticks} ticks, by the page). One a stride. F: the piece as the take painted it (its outline about 1 px on the computer). H: the same piece, its outline grown by code to the dark edge the bodies wear (no take).', f_text, INK),
        ('MEASURED by the script on these stills: no two of a tick equal px for px; the px that differ from the game as it is lie inside the box the page laid (the numbers in proof/kick-measures.json).', f_text, DIM),
    ]
    y = 10
    lines = []
    for t, f, c in head:
        lines.append((8, y, t, f, c))
        y += f.size + 7
    y += 6
    pastes, notes = [], []
    for window, said, cw, ch, cells, rows_m in blocks:
        px_a_L = rows_m[0]['px_a_L']
        notes.append((8, y, f'{said}, {px_a_L} px a L', f_bold, HOT))
        y += 20
        for i, (tick, where, age) in enumerate(COLS):
            x = LABEL + i * (cw + GAP)
            m = rows_m[i]['H']
            third = age + (f" ({m['left_of_it']:g} of it left)" if m['left_of_it'] < 1 else '')
            second = f"drawn {m['drawn_ticks_after_the_stride']:g} ticks after the stride"
            for t in (where, second, third):
                if ImageDraw.Draw(Image.new('RGB', (4, 4))).textlength(t, font=f_small) > cw:
                    die(f'a column\'s word is wider than its cut: {t}')
            notes.append((x, y, where, f_small, INK))
            notes.append((x, y + 13, second, f_small, DIM))
            notes.append((x, y + 26, third, f_small, DIM))
        y += 43
        for what, name, sub in ROWS:
            notes.append((8, y + ch // 2 - 16, name, f_bold, INK))
            notes.append((8, y + ch // 2, sub, f_small, DIM))
            for i, (tick, _, _) in enumerate(COLS):
                pastes.append((cells[(tick, what)], LABEL + i * (cw + GAP), y))
            y += ch + GAP
        # the places doubled
        bw, bh = cw // 2 - 10, ch // 2 + 6
        notes.append((8, y + bh - 16, 'H, THE PLACE', f_bold, INK))
        notes.append((8, y + bh, 'DOUBLED (200 percent)', f_small, DIM))
        notes.append((8, y + bh + 14, 'beside the game as it is', f_small, DIM))
        x = LABEL
        for tick in BIG:
            for what in ('bare', 'H'):
                c = cells[(tick, what)]
                ox, oy = (cw - bw) // 2, (ch - bh) // 2 - 6
                pastes.append((c.crop((ox, oy, ox + bw, oy + bh)).resize((bw * 2, bh * 2), Image.NEAREST), x, y + 14))
                notes.append((x, y, f"{'the young piece' if tick == BIG[0] else 'the opened piece'}, {'as it is' if what == 'bare' else 'H'}", f_small, DIM))
                x += bw * 2 + GAP
        y += bh * 2 + 14 + 14
    foot = [
        f"The pieces on the screen (what the page laid): the young piece {measures['windows']['wide']['ticks'][1]['F']['laid_wide_px']} px across on the computer and {measures['windows']['phoneUpright']['ticks'][1]['F']['laid_wide_px']} px on the phone; "
        f"the opened piece {measures['windows']['wide']['ticks'][2]['F']['laid_wide_px']} and {measures['windows']['phoneUpright']['ticks'][2]['F']['laid_wide_px']} px.",
        f"H's outline: {firm['pieces'][0]['outline_after_px']} px of the take, grown from {firm['pieces'][0]['outline_before_px']} "
        f"({firm['outline_wanted_px']} wanted: the bodies' dark edge at the laid size).",
        f'main {MAIN[:8]}; the tree {HEAD[:8]}; the knight and the Badger are the bodies of that main. Nothing of the rules\' state is written by the page.',
    ]
    for t in foot:
        notes.append((8, y, t, f_small, DIM))
        y += 16
    height = y + 8
    sheet = Image.new('RGB', (width, height), BG)
    dr = ImageDraw.Draw(sheet)
    for x, yy, t, f, c in lines + notes:
        dr.text((x, yy), t, font=f, fill=c)
    for im, x, yy in pastes:
        if im.size[0] + x > width:
            die('a cut does not fit the sheet')
        sheet.paste(im, (x, yy))
    for x, yy, t, f, c in lines + notes:
        if x == 8 and yy > 100 and f is f_small and len(t) < 40:
            continue
        if dr.textlength(t, font=f) + x > width:
            die(f'a line of the head is wider than the sheet: {t[:50]}')
    MAIL.mkdir(parents=True, exist_ok=True)
    (HERE / 'proof').mkdir(exist_ok=True)
    name = f'Dusk Knight - The Badgers hoof-dust, the kick of the one take beside the game as it is, on the fill of a tell and on bare earth, computer and upright phone at true size, a scratch - main {MAIN[:8]} - {width}x{height}.png'
    for old in list(MAIL.glob('Dusk Knight - The Badgers hoof-dust, the kick of the one take*')) + list((HERE / 'proof').glob('Dusk Knight - The Badgers hoof-dust, the kick of the one take*')):
        old.unlink()
    sheet.save(MAIL / name, optimize=True)
    size = (MAIL / name).stat().st_size
    if size > CAP_B:
        die(f'the sheet is {size} B, over {CAP_B}')
    (HERE / 'proof' / name).write_bytes((MAIL / name).read_bytes())
    measures['sheet'] = {'file': name, 'bytes': size, 'size': [width, height]}
    (HERE / 'proof/kick-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(name, size, 'B')
    for w in measures['windows']:
        for r in measures['windows'][w]['ticks']:
            for what in ('F', 'H'):
                m = r[what]
                print(w, r['tick'], what, 'px', m['differing_px'], 'mean', m['mean_difference_of_them'], 'over 90:', m['px_over_90'], 'short', m['short_sides'])


if __name__ == '__main__':
    main()
