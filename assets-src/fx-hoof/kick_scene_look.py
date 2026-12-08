#!/usr/bin/env python3
"""
THE BADGER'S HOOF-DUST THROUGH THE SCENE'S OWN ITEM: A LOOK AT THE JOINED TREE (my NOT DONE of Dec 7, 2026, 2:48 PM MT: "the dev page not opened on the
joined tree; no still made on it (the six frames of fx-hoof are in no pack yet)"; the lead, 2:56 PM MT: "is noted and stays yours"). A look: it rides in no
round and builds nothing. The plan: game-plan/boss-cards/LA1-borderland-keep.md l.93 and l.245.

WHAT IS LOOKED AT: on the tree that holds BOTH the scene's item (src/scenes/level/hoof-dust.ts, the scene builder's) and the game's painter
(src/world/effects/hoof.ts, the ring of the look `hoofDust`), the kick the game ITSELF draws in the real Powder-Badger's fight, with no stand-in of the dev
page between them. The painter lays nothing where a pack holds no frame of the part (src/world/effects/index.ts), so the same tree is ridden twice:
  THE GAME WITH THE FRAMES   --packed <the landed pack with the six frames of fx-hoof added>: the scene's own kick
  THE GAME WITHOUT THEM      --packed public/assets (the landed pack, which holds none yet): no kick
and a third picture on the first ride, THE STAND-IN OVER IT (dev/hoof.ts, the way B: the same painter handed the item a stride would be, by the dev page's
own reading of the rules), which is what the film of the built kick showed before the scene handed anything.

THE PACK WITH THE FRAMES (nothing of it committed; public/assets is never written): this sparse clone holds not every owner's part, so the packer here makes
a land-1 pack short of two bodies. So the landed pack is copied whole and the six frames are added to the COPY as one sheet more: their px cut from the sheet
the packer made of assets-src/fx-hoof/part.json (`node pipeline/art/pack.mjs --out <scratch>`), each with the packer's own size in L and its own anchor,
the pack's px a L proved equal in both. What the sheets builder packs is his; this is the packer's own six frames beside the landed sheets.

THE STILLS (still.mjs --hooffilm --hoofway B: ONE ride of the page a window, level 1.5, seed 20261202, the reins let go at tick 13766; from tick 13676 each
of 130 ticks two pictures cut from the window at its own size: `bare` (the game alone) and `B` (the stand-in laid over it)):
  node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --packed <pack with the frames> --halt 13766 --hooffilm 13676:130 --hoofway B --hoofbox 800,700,600,380 --out out/work/jr_w
  node src/world/effects/dev/still.mjs (the same) --packed public/assets --out out/work/jn_w
  and the phone: --windows phoneUpright --hoofbox 480,1940,400,460 --out out/work/jr_p and out/work/jn_p
    (at most two at once, each its own --out, never beside a tsc or a packer)
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-hoof/kick_scene_look.py

WHAT THE SCRIPT PROVES, on the drawn pictures alone, for each window (it stops where one fails):
  ONE RIDE         the two rides say the same tick, the same knight's place in the picture and the same standing count on every tick
  THE PROOFS OF THE BUILT KICK'S FILM, run again by kick_built_film.py's own code with THE GAME WITH THE FRAMES in the place of its built way and THE GAME
                   WITHOUT THEM in the place of its game as it is: the cut, he is in it, no kick where the page's reading of the rules lays none (pixel for
                   pixel), a kick where it lays one and no px further from the root than the piece reaches, through a tell, when he stops, the growth, the
                   going. So the scene's own item is held to every stride and every tick the dev page's stand-in was held to.
  THE STAND-IN LIES ON IT  on every tick the page lays a kick: the box of the px the stand-in changes (laid over the game's own kick) stands no further than
                   BOX_LEAVE px from the box of the px the game's own kick changed, on any side: the same piece on the same place. On every tick the page
                   lays none, the stand-in changes nothing, and the game with the frames IS the game without them. Said tick by tick, not held: how many
                   px each changes, and how many the stand-in changes that the game's own kick did not.
                   (Two earlier holds of this script died and were WRONG, not the game: that a whole kick with the stand-in over it is the game alone
                   pixel for pixel (278 of 735 px differ on the first tick: the piece's part see-through px laid twice), and that every px the stand-in
                   changes is a px the game's own kick changed (dust the colour of the earth under it moves no px laid once and moves it laid twice).)
It writes proof/kick-scene-look-measures.json and one strip of the stills' own px at 100 percent under proof/ (and a copy in out/work/mail).
"""
import importlib.util
import json
import os
import shutil
import sys
import tempfile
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
# window, as said, the ride with the frames, the ride without them
WINDOWS = [('wide', 'computer', 'jr_w', 'jn_w'), ('phoneUpright', 'upright phone', 'jr_p', 'jn_p')]
CAP_B = 3_000_000
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)
CELL = (260, 220)   # PICK of this script: the size of the part of each cut a cell of the strip shows, set about the kick's root
BOX_LEAVE = 2   # PICK of this script: so far the box of the px the stand-in changes may stand from the box of the game's own kick (a faint rim px the second laying does not move)
SHOW_AFTER = [1, 3, 6, 10, 12]   # PICK of this script: the pictures of ONE kick the strip shows, counted from its stride's own tick (1: the young piece's first; 3: its last; 6: the opened piece whole; 10, 12: the going)


def die(msg):
    sys.exit(f'kick_scene_look.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD are wanted')
    spec = importlib.util.spec_from_file_location('kick_built_film', HERE / 'kick_built_film.py')
    built = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(built)
    tmp = Path(tempfile.mkdtemp(prefix='kick_scene_look_'))
    (tmp / 'proof').mkdir()
    made = tmp / 'work'
    measures = {'main': MAIN, 'head': HEAD, 'what': 'the scene\'s own item drawn by the game\'s painter, the same tree ridden with the six frames in the pack and without them', 'windows': {}}
    stills = {}
    for window, said, with_, without in WINDOWS:
        fr = json.loads((WORK / with_ / f'hooffilm-{window}.json').read_text())
        fn = json.loads((WORK / without / f'hooffilm-{window}.json').read_text())
        pr, pn = fr['pictures'], fn['pictures']
        if len(pr) != len(pn) or fr['box'] != fn['box'] or fr['halt'] != fn['halt']:
            die(f'{window}: the two rides are not of one length, one cut and one halt')
        # ONE RIDE
        for a, b in zip(pr, pn):
            if a['tick'] != b['tick'] or a['knight'] != b['knight'] or a['still'] != b['still'] or a['told'] != b['told']:
                die(f'{window} tick {a["tick"]}: the two rides part (the knight, the standing count or the tell)')
        Dr, Dn = WORK / with_ / f'hooffilm-{window}', WORK / without / f'hooffilm-{window}'
        # the folder kick_built_film.py reads: its built way = the game with the frames; its game as it is = the game without them
        D = made / with_ / f'hooffilm-{window}'
        D.mkdir(parents=True)
        for i in range(len(pr)):
            os.symlink(Dr / f'bare-{i:04d}.png', D / f'B-{i:04d}.png')
            os.symlink(Dn / f'bare-{i:04d}.png', D / f'bare-{i:04d}.png')
        # the whole first picture of the ride with the frames wears the stand-in; it is the cut's proof only if no kick is laid on that tick
        if any(s.get('kick') for s in pr[0]['live']):
            die(f'{window}: a kick is laid on the first tick, so the whole first picture is not the game alone')
        os.symlink(Dr / fr['wholeOfFirst'], D / fr['wholeOfFirst'])
        shutil.copy(WORK / with_ / f'hooffilm-{window}.json', made / with_ / f'hooffilm-{window}.json')
        REAL = [load(Dr / f'bare-{i:04d}.png') for i in range(len(pr))]
        NONE = [load(Dn / f'bare-{i:04d}.png') for i in range(len(pr))]
        BOTH = [load(Dr / f'B-{i:04d}.png') for i in range(len(pr))]
        # the ride without the frames: the stand-in lays nothing either (no frame), so its two pictures are one
        for i in range(len(pr)):
            if not np.array_equal(NONE[i], load(Dn / f'B-{i:04d}.png')):
                die(f'{window} tick {pn[i]["tick"]}: with no frame in the pack the stand-in still changed the picture')
        rows, kick_ticks, box_off, beside_most = [], 0, 0, 0
        for i, p in enumerate(pr):
            kicks = [s for s in p['live'] if s.get('kick')]
            d_real = int(np.count_nonzero(np.abs(REAL[i].astype(np.int32) - NONE[i].astype(np.int32)).sum(2)))
            d_both = int(np.count_nonzero(np.abs(BOTH[i].astype(np.int32) - REAL[i].astype(np.int32)).sum(2)))
            left = kicks[0]['kick']['left'] if kicks else None
            rows.append({'tick': p['tick'], 'the_page_lays_a_kick': bool(kicks), 'left_of_it': left, 'px_the_game_with_the_frames_differs_from_the_game_without': d_real,
                         'px_the_stand_in_over_it_differs_from_the_game_alone': d_both})
            if bool(kicks) != bool(d_real):
                die(f'{window} tick {p["tick"]}: the page lays {"a" if kicks else "no"} kick and the game with the frames differs from the game without on {d_real} px')
            if kicks:
                m_real = np.abs(REAL[i].astype(np.int32) - NONE[i].astype(np.int32)).sum(2) > 0
                m_both = np.abs(BOTH[i].astype(np.int32) - REAL[i].astype(np.int32)).sum(2) > 0
                if not d_both:
                    die(f'{window} tick {p["tick"]}: a kick is laid and the stand-in over it changed nothing')
                # said, not held: the px the stand-in changes that the game's own kick did not (dust the colour of the earth under it, or a rim px too faint
                # to move the picture laid once, moves it laid twice)
                beside = int(np.count_nonzero(m_both & ~m_real))
                rows[-1]['px_the_stand_in_changes_that_the_games_own_kick_did_not'] = beside
                beside_most = max(beside_most, beside)
                (ya, xa), (yb, xb) = np.nonzero(m_real), np.nonzero(m_both)
                off = max(abs(int(xa.min()) - int(xb.min())), abs(int(xa.max()) - int(xb.max())), abs(int(ya.min()) - int(yb.min())), abs(int(ya.max()) - int(yb.max())))
                if off > BOX_LEAVE:
                    die(f'{window} tick {p["tick"]}: the stand-in\'s box stands {off} px from the box of the game\'s own kick')
                rows[-1]['the_two_boxes_part_by_px'] = off
                box_off = max(box_off, off)
                kick_ticks += 1
            elif d_both:
                die(f'{window} tick {p["tick"]}: no kick is laid and the stand-in changed {d_both} px')
        stills[window] = (fr, REAL, NONE)
        measures['windows'][window] = {'said': said, 'ticks': [pr[0]['tick'], pr[-1]['tick']], 'the_two_rides_are_one': True,
                                       'ticks_the_game_alone_draws_a_kick': sum(1 for r in rows if r['px_the_game_with_the_frames_differs_from_the_game_without']),
                                       'ticks_the_page_lays_one': sum(1 for r in rows if r['the_page_lays_a_kick']),
                                       'ticks_the_stand_in_over_it_was_read': kick_ticks,
                                       'the_stand_ins_box_parts_from_the_games_own_by_px_at_the_most': box_off, 'box_leave_px': BOX_LEAVE,
                                       'px_the_stand_in_changes_that_the_games_own_kick_did_not_at_the_most': beside_most, 'tick_by_tick': rows}
    # THE PROOFS OF THE BUILT KICK'S FILM on the scene's own item
    built.WORK, built.HERE, built.MAIN, built.HEAD = made, tmp, MAIN, HEAD
    built.WINDOWS = [(w, s, a) for w, s, a, _ in WINDOWS]
    os.environ['DK_PROVE_ONLY'] = '1'
    try:
        built.main()
    except SystemExit as e:
        if e.code not in (None, 0):
            die(f'the built kick\'s proofs on the scene\'s own item: {e.code}')
    proved = json.loads((tmp / 'proof' / 'kick-built-film-measures.json').read_text())
    for window, _, _, _ in WINDOWS:
        measures['windows'][window]['the_built_kicks_proofs_on_the_scenes_own_item'] = proved['windows'][window]
    # THE STRIP: one kick, the game with the frames over the game without them, both windows, the stills' own px
    f_b, f_s, f_t = font(15, True), font(12), font(11)
    blocks, cell_of = [], {}
    for window, said, _, _ in WINDOWS:
        fr, REAL, NONE = stills[window]
        pics = fr['pictures']
        first = pics[0]['tick']
        stride = min(s['tick'] for p in pics for s in p['live'] if s.get('kick'))
        # the cell: CELL's size, set about the middle of the kick's roots on the pictures shown, kept inside the cut
        cw, ch = CELL
        roots = [s['kick']['rootPx'] for after in SHOW_AFTER for s in pics[stride + after - 1 - first]['live'] if s.get('kick') and s['tick'] == stride]
        bx = fr['box']
        cx = int(min(max(sum(r[0] for r in roots) / len(roots) - bx[0] - cw / 2, 0), bx[2] - cw))
        cy = int(min(max(sum(r[1] for r in roots) / len(roots) - bx[1] - ch / 2, 0), bx[3] - ch))
        cell_of[window] = [cx, cy, cw, ch]
        cells = []
        for after in SHOW_AFTER:
            i = stride + after - 1 - first
            p = pics[i]
            k = [s for s in p['live'] if s.get('kick') and s['tick'] == stride]
            d = np.abs(REAL[i].astype(np.int32) - NONE[i].astype(np.int32)).sum(2)
            ys, xs = np.nonzero(d)
            if len(xs) and (xs.min() < cx or xs.max() >= cx + cw or ys.min() < cy or ys.max() >= cy + ch):
                die(f'{window} tick {p["tick"]}: a px of the kick lies outside the strip\'s cell')
            cells.append((after, p['tick'], k[0]['kick']['frame'].split('/')[1] if k else 'none', k[0]['kick']['left'] if k else 0, int(len(xs)),
                          Image.fromarray(REAL[i][cy:cy + ch, cx:cx + cw]), Image.fromarray(NONE[i][cy:cy + ch, cx:cx + cw])))
        blocks.append((window, said, stride, cells, (cw, ch)))
    gap, bar, lab, head = 6, 92, 48, 22
    W = gap + len(SHOW_AFTER) * (CELL[0] + gap)
    H = bar + sum(head + 2 * (ch + lab) + gap for _, _, _, _, (cw, ch) in blocks) + 30
    strip = Image.new('RGB', (W, H), BG)
    dr = ImageDraw.Draw(strip)
    dr.text((gap, 8), 'The Powder-Badger\'s hoof-dust: the kick the GAME ITSELF draws through the scene\'s own item, beside the same tree with no frame of it in the pack', font=f_b, fill=INK)
    dr.text((gap, 30), f'A LOOK, nothing built. One kick, five of its twelve pictures; the stills\' own px at 100 percent. Level 1.5, seed 20261202; main {MAIN[:8]}, tree {HEAD[:8]}.', font=f_s, fill=DIM)
    dr.text((gap, 48), 'The pack with the frames is a scratch: the landed pack copied and the packer\'s own six frames of fx-hoof added to the copy as one sheet. A working picture; Brandon has not seen it.', font=f_s, fill=DIM)
    dr.text((gap, 68), LINE, font=f_t, fill=DIM)
    y = bar
    for window, said, stride, cells, (cw, ch) in blocks:
        dr.text((gap, y + 3), f'{said} ({stills[window][0]["width"]}x{stills[window][0]["height"]}), the stride of tick {stride}', font=f_b, fill=INK)
        y += head
        for row, what in ((5, 'the game with the frames'), (6, 'the game without them')):
            for n, c in enumerate(cells):
                x = gap + n * (cw + gap)
                strip.paste(c[row], (x, y))
                dr.text((x + 2, y + ch + 2), f'{what}, tick {c[1]}', font=f_t, fill=INK)
                line = f'picture {c[0]} of the kick: {c[2]}, {"whole" if c[3] >= 1 else f"{c[3]:.1f} of it left"}' if row == 5 else 'no kick drawn'
                dr.text((x + 2, y + ch + 16), line, font=f_t, fill=DIM)
                if row == 5:
                    dr.text((x + 2, y + ch + 30), f'{c[4]} px differ from the picture under it', font=f_t, fill=DIM)
                for t_ in (f'{what}, tick {c[1]}', line):
                    if dr.textlength(t_, font=f_t) > cw - 4:
                        die(f'a caption is wider than its cell: {t_}')
            y += ch + lab
        y += gap
    name = f'Dusk Knight - The Badgers hoof-dust drawn by the game itself through the scenes own item, beside the same tree with no frame of it, one kick picture by picture, computer and upright phone at true size, a look - main {MAIN[:8]} - {W}x{H}.png'
    if len(name.encode()) > 255:
        die(f'the strip\'s name is {len(name.encode())} bytes long')
    for old in (HERE / 'proof').glob('Dusk Knight - The Badgers hoof-dust drawn by the game itself*'):
        old.unlink()
    strip.save(HERE / 'proof' / name, optimize=True)
    if (HERE / 'proof' / name).stat().st_size > CAP_B:
        die('the strip is over the cap')
    MAIL.mkdir(parents=True, exist_ok=True)
    (MAIL / name).write_bytes((HERE / 'proof' / name).read_bytes())
    measures['strip'] = {'name': name, 'bytes': (HERE / 'proof' / name).stat().st_size, 'cells_px_in_the_cut': cell_of, 'ticks_after_the_stride_shown': SHOW_AFTER}
    (HERE / 'proof' / 'kick-scene-look-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    shutil.rmtree(tmp)
    for window, m in measures['windows'].items():
        print(f'{window}: the game alone draws a kick on {m["ticks_the_game_alone_draws_a_kick"]} ticks, the page lays one on {m["ticks_the_page_lays_one"]}; '
              f'on {m["ticks_the_stand_in_over_it_was_read"]} of them the stand-in over it was read; the two boxes part by {m["the_stand_ins_box_parts_from_the_games_own_by_px_at_the_most"]} px at the most')
    print(f'strip: {name} ({measures["strip"]["bytes"]} B)')


if __name__ == '__main__':
    main()
