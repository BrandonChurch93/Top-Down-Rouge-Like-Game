#!/usr/bin/env python3
"""THE QUARRELMASTER'S CRANK GLINT, WIRED: THE DEV PAGE ASKS THE GAME'S OWN LINE. A LOOK, read from the drawn pictures; no sheet.

PROOF OF A LOOK MADE, KEPT AS IT WAS; IT DOES NOT RUN ON THIS TREE: the dev draft C it holds the game's glint against (src/world/effects/dev/crank.ts) is gone
by the lead's ruling of Dec 7, 2026, 6:10 PM MT ("THE OFFERS ARE CLOSED"). MEASURED on d20de5d1de9e25994825697b6910accd46614d0e (its measures' file says so);
the pictures it reads were drawn last by 5cf21056ec819af72e9488b927bc7ffaa70e67c5 (STATED: not run again there). The look that stands in its place on this
tree: crank_wired_look.py.

Since the giants' painter's bd602b0d (the lead's ruling of Dec 7, 2026, 4:57 PM MT, way B) the Quarrelmaster's body names the glint as its `over` and the
game's own line lays it. The page's way `built` laid the game's painter of the glint by hand after that line: twice the glint. The page's cure (dev.ts,
crankWrap): under `built` the game's own line alone; under every other way the body with the hook off (a stand-in of the page: the game as it was before
the wiring), so the film's draft and the measures' twin stand as they stood. The standing rule: "A stand-in laid on a dev page is read back from the DRAWN
picture, never from the state it was laid into ... say the offset measured (0 wanted)."

THE STILLS (the film's own ride: level 1.4, the Longbow as the first weapon, seed 20261202; --crankbuilt: on each tick `game` the game itself with the
page's wrap taken off, `built` the page's way of that name, `bare` the body with the hook off, `C` the film's draft, and the four again under Flashing off):
  node src/world/effects/dev/still.mjs --windows wide --level 1.4 --zoom 0.75 --packed public/assets --starter longbow --crank film:16264:76 --crankbuilt
    --crankbox 960,280,360,320 --out out/work/cp_w
  node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.4 --zoom 0.75 --packed public/assets --starter longbow --crank film:16264:76 --crankbuilt
    --crankbox 80,760,480,780 --out out/work/cp_p
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-crank/crank_page_look.py
  (DK_FOLDERS=wide:cp_red_w,... names other folders; DK_OUT another name of the measures' file)

WHAT IT HOLDS, on the drawn pictures alone, for each window and each tick, under Flashing on and under Flashing off; every hold is counted, none stops
the count, and it ends 1 where one is broken:
  THE CUT       the first cut is the whole window's picture in its box, pixel for pixel
  ONCE          the page's way `built` IS the game itself, pixel for pixel, on every tick (the glint is laid once, by the game's own line)
  NO SPIN       on every tick his item says no spin, the body with the hook off IS the game itself, pixel for pixel (the hook lays nothing there)
  THE HOOK OFF  on every tick his item says a spin, the body with the hook off differs from the game itself (the stand-in holds no glint and the game
                does), and every px of the difference lies within the piece's own reach of its middle (the hook is the one thing the stand-in takes off)
  THE PLACE     on every tick of spin the middle of the game's glint stands no further than PLACE_LEAVE px from the middle of the draft C's (0 wanted)
It writes proof/crank-page-look-measures.json.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIN, HEAD = os.environ.get('DK_MAIN', ''), os.environ.get('DK_HEAD', '')
SAID = {'wide': 'computer', 'phoneUpright': 'upright phone'}
FOLDERS = [tuple(x.split(':')) for x in os.environ.get('DK_FOLDERS', 'wide:cp_w,phoneUpright:cp_p').split(',')]
OUT = os.environ.get('DK_OUT', 'crank-page-look-measures.json')
PIECE = 'fx-steel/glint'
KINDS = ('game', 'built', 'bare', 'C', 'gameoff', 'builtoff', 'bareoff', 'Coff')
PLACE_LEAVE = 1.0   # PICK of this script, as crank_built_look.py's: px the two middles may stand apart (0 wanted)


def die(msg):
    sys.exit(f'crank_page_look.py: {msg}')


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def change(a, b):
    """Every px of a that is not b's: how many, the middle weighed by the change, the greatest change (the three colours summed), the furthest px from the middle."""
    ab = np.abs(a.astype(np.int32) - b.astype(np.int32)).sum(2)
    ys, xs = np.nonzero(ab)
    if not len(xs):
        return None
    w = ab[ys, xs].astype(np.float64)
    mx, my = float(((xs + 0.5) * w).sum() / w.sum()), float(((ys + 0.5) * w).sum() / w.sum())
    return {'px': int(len(xs)), 'mx': mx, 'my': my, 'most': int(ab.max()), 'far': float(np.max(np.hypot(xs + 0.5 - mx, ys + 0.5 - my)))}


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD name the main the pictures were made over and this tree\'s head')
    piece = json.loads((ROOT / 'public/assets/common/pack.json').read_text())['frames'].get(PIECE)
    if not piece or 'wL' not in piece:
        die(f'the pack holds no {PIECE} with a size in L')
    measures = {'main': MAIN, 'head': HEAD, 'piece': {'name': PIECE, 'filePx': [piece['w'], piece['h']]}, 'picks': {'PLACE_LEAVE': PLACE_LEAVE}, 'windows': {}}
    broken_all = 0
    for window, folder in FOLDERS:
        D = WORK / folder / f'crankfilm-{window}'
        facts = json.loads((WORK / folder / f'crankfilm-{window}.json').read_text())
        box, P, ppl = facts['box'], facts['pictures'], facts['pxPerL']
        if [p['tick'] for p in P] != list(range(facts['from'], facts['from'] + len(P))):
            die(f'{window}: the pictures are not one tick after another')
        pic = {k: [load(D / f'{k}-{p["frame"]:04d}.png') for p in P] for k in KINDS}
        whole = load(D / facts['wholeOfFirst'])
        broken = {'the cut': [], 'once': [], 'no spin': [], 'the hook off': [], 'the place': []}
        if whole.shape[1] != facts['width'] or whole.shape[0] != facts['height'] or not np.array_equal(whole[box[1]:box[1] + box[3], box[0]:box[0] + box[2]], pic['C'][0]):
            broken['the cut'].append('the first cut is not the whole picture\'s px in its box')
        reach = float(np.hypot(piece['wL'], piece['hL']) / 2 * ppl) + 2
        rows, spun, off_most, twice_most = [], 0, {'on': 0.0, 'off': 0.0}, {'on': 0, 'off': 0}
        for i, p in enumerate(P):
            spin = p.get('spinSaid')
            row = {'tick': p['tick'], 'his_item_says_spin': spin, 'frame_of_the_bow': p.get('frameShown')}
            for word, g, bu, b, c in (('on', 'game', 'built', 'bare', 'C'), ('off', 'gameoff', 'builtoff', 'bareoff', 'Coff')):
                at = f'tick {p["tick"]}, Flashing {word}'
                twice = change(pic[bu][i], pic[g][i])
                if twice:
                    broken['once'].append(f'{at}: the page\'s way built is not the game itself: {twice["px"]} px differ, by {twice["most"]} of 765 at the most')
                    twice_most[word] = max(twice_most[word], twice['most'])
                hook, draft = change(pic[g][i], pic[b][i]), change(pic[c][i], pic[b][i])
                if not spin:
                    if hook:
                        broken['no spin'].append(f'{at}: his item says no spin and the game differs from the body with the hook off in {hook["px"]} px')
                    continue
                if not hook:
                    broken['the hook off'].append(f'{at}: his item says a spin of {spin} and the body with the hook off IS the game itself')
                    continue
                if hook['far'] > reach:
                    broken['the hook off'].append(f'{at}: a px the hook changes lies {hook["far"]:.1f} px from the middle of its light, past the piece\'s reach of {reach:.1f}')
                r = {'glint_px': hook['px'], 'glint_most_of_765': hook['most'], 'glint_middle_in_the_cut': [round(hook['mx'], 2), round(hook['my'], 2)], 'glint_furthest_px_from_its_middle': round(hook['far'], 1)}
                if draft:
                    off = float(np.hypot(hook['mx'] - draft['mx'], hook['my'] - draft['my']))
                    r['game_from_the_draft_px'] = round(off, 3)
                    off_most[word] = max(off_most[word], off)
                    if off > PLACE_LEAVE:
                        broken['the place'].append(f'{at}: the game\'s glint stands {off:.2f} px from the draft\'s')
                else:
                    r['the_draft_lays_nothing'] = True
                row[f'flashing_{word}'] = r
            spun += 1 if spin else 0
            rows.append(row)
        if not spun or spun == len(P):
            die(f'{window}: the pictures hold {spun} ticks of spin of {len(P)}: both a tick of spin and a tick of none are wanted')
        count = {k: len(v) for k, v in broken.items()}
        broken_all += sum(count.values())
        measures['windows'][window] = {'said': SAID.get(window, window), 'folder': folder, 'size': [facts['width'], facts['height']], 'box': box, 'px_per_L': ppl, 'level': facts['level'], 'first_weapon': facts['starter'], 'seed': facts['seed'],
                                      'pictures_ticks': [P[0]['tick'], P[-1]['tick']], 'ticks_his_item_says_a_spin': spun, 'ticks_it_says_none': len(P) - spun, 'the_pieces_reach_px': round(reach, 1),
                                      'holds_broken': count, 'the_first_of_each_broken_hold': {k: v[0] for k, v in broken.items() if v},
                                      'the_most_a_px_of_the_way_built_differs_from_the_game_of_765': twice_most, 'game_from_the_draft_px_at_the_most': {k: round(v, 3) for k, v in off_most.items()}, 'tick_by_tick': rows}
        print(f'{window} ({folder}): {spun} ticks of spin, {len(P) - spun} of none; holds broken: {count}; the way built from the game: {twice_most["on"]} of 765 at the most under on, {twice_most["off"]} under off (0 wanted); the game\'s glint from the draft\'s: {off_most["on"]:.3f} px at the most under on, {off_most["off"]:.3f} under off')
        for k, v in broken.items():
            if v:
                print(f'  BROKEN, {k} ({len(v)}): {v[0]}')
    (HERE / 'proof').mkdir(exist_ok=True)
    (HERE / 'proof' / OUT).write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{"EVERY HOLD STANDS" if not broken_all else f"{broken_all} HOLDS BROKEN"}; written proof/{OUT}')
    sys.exit(1 if broken_all else 0)


if __name__ == '__main__':
    main()
