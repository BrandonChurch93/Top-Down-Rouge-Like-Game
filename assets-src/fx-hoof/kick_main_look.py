#!/usr/bin/env python3
"""
THE BADGER'S HOOF-DUST ON MAIN, WITH MAIN'S OWN PACK: A LOOK (the keeper's row O1998: "the dev page of the effects was not opened on the joined tree, and
no still of the hoof dust is made on it"; the lead, Dec 8, 2026, 9:04 AM MT: "NEXT ... O1998 ... each its own sha"). A look: it builds nothing and rides in
no round. The plan: game-plan/boss-cards/LA1-borderland-keep.md l.93 and l.245.

WHAT IS LOOKED AT: the dev page of the effects opened on MAIN ITSELF (DK_MAIN, a detached checkout of it, nothing of mine over it), in the real
Powder-Badger's fight, with main's OWN pack (public/assets as committed there, which holds the six frames of the part fx-hoof since round T58). The look of
Dec 7, 2026, 4:11 PM MT (kick_scene_look.py) had to graft those six frames into a copy of the pack; here the game's pack is the game's. The same main is
ridden twice a window:
  THE GAME ON MAIN          --packed public/assets: the scene's own item drawn by the game's own painter from main's own pack
  THE SAME WITH NO FRAME    --packed <a copy of public/assets whose la1/pack.json has lost the six frames fx-hoof/*, nothing else>: the painter lays
                            nothing where the pack holds no frame of the part (src/world/effects/index.ts), so this is the twin with no kick
No stand-in of the page is laid in either: its doors of the hoof's draft are gone (372e6ed6).

THE STILLS (whole windows; ONE ride of the page a window, level 1.5, seed 20261202, the reins let go at tick 13766):
  node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --packed public/assets --halt 13766 --tick 13684
       --more 13686,13690,13695,13702,13763,13768,13773,13780,13790 --out out/work/h98_w_game
  the same with --packed <the copy> --out out/work/h98_w_twin; and --windows phoneUpright into h98_p_game and h98_p_twin
  (at most two at once, never beside a tsc or a packer), and before them, to say the strides of this main's own ride:
  node src/world/effects/dev/still.mjs (the same windows, level, zoom, pack, halt) --hoof scan:13810 --out out/work/h98_scan_w (and _p)
  DK_MAIN=<main's full sha> python3 -u assets-src/fx-hoof/kick_main_look.py

WHAT THE SCRIPT PROVES, on the drawn pictures alone, for each window (it stops where one fails):
  THE STRIDES     the scan of this main's ride tells a stride at each tick of TOLD and none between (the page's reading of the rules, STATED by the scan)
  NO KICK         on every tick of NONE the game on main IS the same with no frame, pixel for pixel: the two rides are one, and the copy differs in the
                  kick alone
  A KICK          on every tick of KICK the two differ; the box of the px that differ is measured on the still and said, with its middle's place from the
                  window's middle; all of them lie in one box no larger than NEAR px a side: one small thing at one place, not a change over the picture
  AS ON DEC 7     the count of px that differ on each tick is set beside the counts of the look of Dec 7 (proof/kick-scene-look-measures.json, the grafted
                  pack) of the picture of the same name AND of the one a tick earlier: said, not held. (The plain still named tick t is the rules standing
                  at t before that tick is ridden; the film's door of Dec 7 named a picture by the tick it had just ridden. So the plain still t is the
                  film's picture t-1: STATED from the counts, which lie within a few px of the film's a tick earlier and far from the film's of the same
                  name. By the film's count a kick is the twelve pictures from its stride's tick; by the plain still's, the twelve from the tick after.)
It writes proof/kick-main-look-measures.json and one strip of the stills' own px at 100 percent under proof/ (and a copy in out/work/mail). Every cell of
the strip is proved to differ between its two rows before the strip is written.
"""
import json
import os
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
MAIN = os.environ.get('DK_MAIN', '')
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
# window, as said, the scan, the ride with main's own pack, the ride with no frame of the part
WINDOWS = [('wide', 'computer', 'h98_scan_w', 'h98_w_game', 'h98_w_twin'), ('phoneUpright', 'upright phone', 'h98_scan_p', 'h98_p_game', 'h98_p_twin')]
# The ticks of the stills (the ride's own, found by the scan; the look of Dec 7 read the same): a kick is twelve pictures from its stride's tick.
TOLD = [13685, 13710, 13736, 13762]          # the strides the scan must tell
KICK = [13686, 13690, 13695, 13763, 13768, 13773]   # by the plain still's count, pictures 1, 5 and 10 of the first kick and of the last (the reins let go at 13766)
NONE = [13684, 13702, 13780, 13790]          # before the first kick, between two, after the last, standing
CAP_B = 3_000_000
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)
CELL = (260, 220)   # PICK of this script: the part of the window a cell of the strip shows, set about the middle of the px that differ
NEAR = 200          # PICK of this script: all the px that differ on a kick's ticks lie in one box no larger than this a side (the piece is under 1 L)


def die(msg):
    sys.exit(f'kick_main_look.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def main():
    if len(MAIN) != 40:
        die('DK_MAIN, the full sha of the main the stills were made on, is wanted')
    old = json.loads((HERE / 'proof/kick-scene-look-measures.json').read_text())
    measures = {'main': MAIN, 'what': 'the dev page of the effects on main itself: the hoof-dust\'s kick drawn by the game from main\'s own pack, beside the same main with the six frames of fx-hoof taken out of a copy of the pack',
                'ticks_with_a_kick': KICK, 'ticks_with_none': NONE, 'windows': {}}
    cells = {}
    for window, said, scan, with_, without in WINDOWS:
        s = json.loads((WORK / scan / f'hoof-scan-{window}.json').read_text())
        told = [x['tick'] for x in s['strides'] if x['told']]
        if [t for t in told if TOLD[0] <= t <= TOLD[-1]] != TOLD:
            die(f'{window}: the scan tells the strides {told}, not {TOLD}')
        old_rows = {r['tick']: r['px_the_game_with_the_frames_differs_from_the_game_without'] for r in old['windows'][window]['tick_by_tick']}
        rows, boxes = [], []
        size = None
        for t in sorted(KICK + NONE):
            a = load(WORK / with_ / f'level-{window}-t{t}-painted.png')
            b = load(WORK / without / f'level-{window}-t{t}-painted.png')
            if a.shape != b.shape:
                die(f'{window} tick {t}: the two stills are not of one size')
            size = (a.shape[1], a.shape[0])
            m = np.abs(a.astype(np.int32) - b.astype(np.int32)).sum(2) > 0
            n = int(np.count_nonzero(m))
            row = {'tick': t, 'px_that_differ': n, 'px_that_differed_on_dec_7_with_the_grafted_pack': old_rows.get(t), 'and_a_tick_earlier_there': old_rows.get(t - 1)}
            if t in NONE:
                if n:
                    die(f'{window} tick {t}: no kick is wanted and the two stills differ on {n} px')
            else:
                if not n:
                    die(f'{window} tick {t}: a kick is wanted and the two stills are one, pixel for pixel')
                ys, xs = np.nonzero(m)
                x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
                if x1 - x0 > NEAR or y1 - y0 > NEAR:
                    die(f'{window} tick {t}: the px that differ lie in a box of {x1 - x0}x{y1 - y0} px, larger than {NEAR}')
                row['box_of_the_px_that_differ'] = {'x': x0, 'y': y0, 'w': x1 - x0, 'h': y1 - y0}
                row['its_middle_from_the_windows_middle_px'] = {'right': round((x0 + x1) / 2 - size[0] / 2, 1), 'down': round((y0 + y1) / 2 - size[1] / 2, 1)}
                boxes.append((x0, y0, x1, y1))
                cells[(window, t)] = (a, b, ((x0 + x1) // 2, (y0 + y1) // 2))
            rows.append(row)
        same = [r['tick'] for r in rows if r['px_that_differed_on_dec_7_with_the_grafted_pack'] == r['px_that_differ']]
        off = [abs(r['px_that_differ'] - r['and_a_tick_earlier_there']) for r in rows if r['tick'] in KICK]
        measures['windows'][window] = {
            'said': said, 'size': list(size), 'the_scan_tells_the_strides_at': TOLD,
            'no_kick_ticks_are_pixel_for_pixel_one': True, 'kick_ticks_all_differ': True,
            'px_that_differ_least_and_most': [min(r['px_that_differ'] for r in rows if r['tick'] in KICK), max(r['px_that_differ'] for r in rows if r['tick'] in KICK)],
            'largest_box_of_the_px_that_differ': [max(b[2] - b[0] for b in boxes), max(b[3] - b[1] for b in boxes)], 'near_px': NEAR,
            'ticks_whose_count_is_the_count_of_dec_7': same, 'ticks_whose_count_is_not': [r['tick'] for r in rows if r['tick'] not in same],
            'on_a_kicks_ticks_the_count_parts_from_dec_7s_a_tick_earlier_by_px_least_and_most': [min(off), max(off)],
            'tick_by_tick': rows}
        print(f'{window}: none on {NONE}: one, pixel for pixel; a kick on {KICK}: {[r["px_that_differ"] for r in rows if r["tick"] in KICK]} px differ; '
              f'the count of Dec 7 of the same name on {len(same)} of {len(rows)} ticks; from Dec 7\'s a tick earlier the kick\'s ticks part by {min(off)} to {max(off)} px')

    # THE STRIP: a window a band; a kick's picture a column; the game on main over the same with no frame; the stills' own px, unscaled.
    pad, head, gap, lab, top = 14, 64, 8, 22, 44
    f_b, f_s, f_t = font(15, True), font(12), font(11)
    cw, ch = CELL
    band_h = top + 2 * (ch + lab) + gap
    W = pad * 2 + 110 + len(KICK) * (cw + gap)
    H = head + len(WINDOWS) * (band_h + 20) + 60
    sheet = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(sheet)
    d.text((pad, 10), f'THE BADGER\'S HOOF-DUST ON MAIN {MAIN[:8]} WITH MAIN\'S OWN PACK: the dev page of the effects, no stand-in laid', font=f_b, fill=INK)
    d.text((pad, 32), 'upper row: the game on main; lower row: the same main, the six frames of fx-hoof taken out of a COPY of the pack. Each cell the still\'s own px at 100 percent.', font=f_s, fill=DIM)
    y = head
    for window, said, *_ in WINDOWS:
        d.text((pad, y), f'{said} ({measures["windows"][window]["size"][0]}x{measures["windows"][window]["size"][1]})', font=f_b, fill=INK)
        for r, name in enumerate(('the game on main', 'no frame of it')):
            yy = y + top + r * (ch + lab)
            d.text((pad, yy + ch // 2 - 6), name, font=f_t, fill=DIM)
            for c, t in enumerate(KICK):
                a, b, (mx, my) = cells[(window, t)]
                src = (a, b)[r]
                x0 = min(max(mx - cw // 2, 0), src.shape[1] - cw)
                y0 = min(max(my - ch // 2, 0), src.shape[0] - ch)
                cut_a, cut_b = a[y0:y0 + ch, x0:x0 + cw], b[y0:y0 + ch, x0:x0 + cw]
                if np.array_equal(cut_a, cut_b):
                    die(f'{window} tick {t}: the two cells of the strip are one, pixel for pixel')
                xx = pad + 110 + c * (cw + gap)
                sheet.paste(Image.fromarray(src[y0:y0 + ch, x0:x0 + cw]), (xx, yy))
                if r == 0:
                    n = next(q['px_that_differ'] for q in measures['windows'][window]['tick_by_tick'] if q['tick'] == t)
                    d.text((xx, yy - 16), f'tick {t}: {n} px differ', font=f_t, fill=DIM)
        y += band_h + 20
    d.text((pad, H - 52), 'MEASURED on the stills: on the ticks with no kick the two rides are one, pixel for pixel; on each tick shown the two cells differ. Counts in the measures file.', font=f_s, fill=DIM)
    d.text((pad, H - 30), LINE, font=f_t, fill=DIM)
    name = (f'Dusk Knight - The Badgers hoof-dust drawn by the game on main {MAIN[:8]} from mains own pack, beside the same main with no frame of it, '
            f'computer and upright phone at true size - {W}x{H}.png')
    if len(name.encode()) > 255:
        die('the strip\'s name is longer than a file name may be')
    out = HERE / 'proof' / name
    sheet.save(out, optimize=True)
    if out.stat().st_size > CAP_B:
        die(f'the strip is {out.stat().st_size} B, over {CAP_B}')
    MAIL.mkdir(parents=True, exist_ok=True)
    shutil.copy(out, MAIL / name)
    measures['strip'] = {'file': f'assets-src/fx-hoof/proof/{name}', 'size': [W, H], 'bytes': out.stat().st_size,
                         'every_cell_differs_between_its_two_rows': True}
    (HERE / 'proof/kick-main-look-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{name}: {out.stat().st_size} B')


if __name__ == '__main__':
    main()
