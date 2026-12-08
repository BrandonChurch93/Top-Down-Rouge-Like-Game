#!/usr/bin/env python3
"""THE QUARRELMASTER'S CRANK GLINT, WIRED, AND THE PAGE WITH NO DRAFT OF ITS OWN. A LOOK, read from the drawn pictures; no sheet.

The glint is the game's (src/world/effects/crank.ts, laid by his body's hook `over` in the game's own line: the giants' painter's bd602b0d). The dev draft
of the sheet's and the film's offers (src/world/effects/dev/crank.ts: A, B, C, G) is gone with the page's ways that laid it (the lead's ruling of Dec 7,
2026, 6:10 PM MT: "THE OFFERS ARE CLOSED"). What the page keeps (dev.ts, crankWrap): the game's own line under its wrap (`built`), the body with the hook off
(`bare`: the game as it was before the wiring, a stand-in of the page) and the measure's twin (the hook off, the handle half a turn on). The standing rule:
"A stand-in laid on a dev page is read back from the DRAWN picture, never from the state it was laid into ... say the offset measured (0 wanted)."

THE STILLS (the film's own ride: level 1.4, the Longbow as the first weapon, seed 20261202; on each tick `game` the game itself with the page's wrap taken
off, `built`, `bare`, `twin`, and `gameoff`, `builtoff`, `bareoff` under Flashing off):
  node src/world/effects/dev/still.mjs --windows wide --level 1.4 --zoom 0.75 --packed public/assets --starter longbow --crank film:16264:76
    --crankbox 960,280,360,320 --out out/work/ra_w
  node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.4 --zoom 0.75 --packed public/assets --starter longbow --crank film:16264:76
    --crankbox 80,760,480,780 --out out/work/ra_p
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-crank/crank_wired_look.py
  THE OTHER TWO WINDOWS (the lead's row of Dec 7, 2026, 6:25 PM MT: "so that the proof stands in the four windows"), a box picked for each from a first run
  with no box (the facts alone: his feet and the knuckle over the 76 ticks, 2 L of leave to each side, 1.8 L above the knuckle, 0.8 L under his feet):
  node src/world/effects/dev/still.mjs --windows ipad ... --crank film:16264:76 --crankbox 980,448,572,398 --out out/work/rf_i
  node src/world/effects/dev/still.mjs --windows phoneSideways ... --crank film:16264:76 --crankbox 1238,296,510,364 --out out/work/rf_s
  The script reads the four folders and writes the four windows into one file.

WHAT IT HOLDS, on the drawn pictures alone, for each window and each tick, under Flashing on and under Flashing off; every hold is counted, none stops
the count, and it ends 1 where one is broken:
  THE CUT       the first cut is the whole window's picture in its box, pixel for pixel
  ONCE          the page's way `built` IS the game itself, pixel for pixel, on every tick (the page lays nothing over the game's own line)
  NO SPIN       on every tick his item says no spin, the body with the hook off IS the game itself, pixel for pixel (the hook lays nothing there)
  THE HOOK OFF  on every tick his item says a spin, the body with the hook off differs from the game itself (the stand-in holds no glint and the game
                does), and every px of the difference lies within the piece's own reach of its middle (the hook is the one thing the stand-in takes off)
  THE PLACE     on every tick of spin the middle of the game's glint AS DRAWN (the px where the game is not the body with the hook off, weighed by the
                change) stands no further from the knuckle the page says by the game's own word (knuckleOf) than THE PIECE'S OWN LEAN and
                PLACE_LEAVE px more. The lean: the piece is laid by its anchor (the pack's `ax`, `ay`) and the middle of its own light, weighed as
                the drawn middle is, lies off that anchor in its own picture (read here from the pack's sheet, said in the measures); 0 px from the
                anchor is wanted, and the drawn middle may stand off the knuckle by that lean at the piece's whole size and no more.
                WHERE THE PAINT UNDER THE GLINT IS ALREADY WHITE THE PLACE IS NOT READ: a tick is COVERED where the picture with the hook off holds
                a px of WHITE or more within CORE L of the knuckle said (the knight's own shot's pale trail across his face, seen by me on the
                sideways phone's ticks 16274 to 16276: a light laid on white cannot rise, the drawn change has a notch and its middle is pushed
                aside). Covered ticks are counted and named with their raw offsets; the hold is not asked of them, and a window with more than
                COVERED_MOST of its ticks of spin covered breaks the hold
  THE TWIN      the twin is not the body with the hook off on any tick his item says a spin (the handle is drawn elsewhere), and on no tick does it
                differ in more px than TWIN_MOST times the middle tick's count (the slip of the film's proof of 3:23 PM: a twin without the boss's
                capped pulse stood whole white on the three ticks after a hit, fifty times the middle tick's px)
It writes proof/crank-wired-look-measures.json.

FLASHING REDUCED TOO (the lead's order of Dec 7, 2026, 7:02 PM MT: "with Flashing on, reduced and off"): where the stills were made with --crankreduced the
facts name `gamered`, `builtred`, `barered`, and every hold asked under on and off is asked under reduced as well; where they were not, nothing changes.

A STAND-IN OF THE STRONGER FORM (DK_STAND=1; the lead's ruling of Dec 7, 2026, 8:06 PM MT: "a stand-in on your dev page alone ... in no round"): the stills
were made with --strongerpart and --crankstronger (still.mjs): under the page's wrap his item is handed on with the stronger form's picture asked, and the
copied pack of the run lists the stronger form's frames; `game` stays the game itself, which draws the plain picture. Then every hold above is asked of the
way `built` in the place of the game itself (the stand-in's own line against the stand-in with the hook off and its twin), ONCE is not asked, and one hold more:
  THE STAND-IN  on every tick, under each word, the way `built` is NOT the game itself (the stronger form is in the DRAWN picture, read from the picture and
                not from the item the wrap handed on); the least and the most px that differ are said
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
SAID = {'wide': 'computer', 'phoneUpright': 'upright phone', 'ipad': 'iPad', 'phoneSideways': 'sideways phone'}
FOLDERS = [tuple(x.split(':')) for x in os.environ.get('DK_FOLDERS', 'wide:ra_w,ipad:rf_i,phoneUpright:ra_p,phoneSideways:rf_s').split(',')]
OUT = os.environ.get('DK_OUT', 'crank-wired-look-measures.json')
STAND = os.environ.get('DK_STAND', '') == '1'
GAME = {'on': 'game', 'off': 'gameoff', 'reduced': 'gamered'}
PIECE = 'fx-steel/glint'
KINDS = ('game', 'built', 'bare', 'twin', 'gameoff', 'builtoff', 'bareoff')
PLACE_LEAVE = 0.5   # PICK of this script: px the drawn middle may stand from the knuckle said beyond the piece's own lean (the px grid, the paint under it)
WHITE = int(os.environ.get('DK_WHITE', '700'))   # PICK of this script: a px of the picture under the glint is white where its three colours sum to so much of 765 (700; DK_WHITE names another for a look whose cover is pale and not white, said in that look's report)
CORE = 0.1          # PICK of this script: L about the knuckle said in which a white px under the glint covers it
COVERED_MOST = 0.1  # PICK of this script: the share of a window's pictures of spin that may be covered
TWIN_MOST = 3.0     # PICK of this script: how many times the middle tick's count of px the twin may differ from the body with the hook off on any tick


def die(msg):
    sys.exit(f'crank_wired_look.py: {msg}')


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
    pack = json.loads((ROOT / 'public/assets/common/pack.json').read_text())
    sheet = np.asarray(Image.open(ROOT / 'public/assets/common' / pack['sheets'][piece['sheet']]['file']).convert('RGBA')).astype(np.float64)
    cut = sheet[piece['y']:piece['y'] + piece['h'], piece['x']:piece['x'] + piece['w']]
    wgt = cut[..., :3].sum(2) * cut[..., 3] / 255
    gy, gx = np.mgrid[0:piece['h'], 0:piece['w']]
    lean_file = [float(((gx + 0.5) * wgt).sum() / wgt.sum() - piece['ax'] * piece['w']), float(((gy + 0.5) * wgt).sum() / wgt.sum() - piece['ay'] * piece['h'])]
    lean_L = [lean_file[0] * piece['wL'] / piece['w'], lean_file[1] * piece['hL'] / piece['h']]
    measures = {'main': MAIN, 'head': HEAD, 'piece': {'name': PIECE, 'filePx': [piece['w'], piece['h']], 'the_middle_of_its_light_off_its_anchor_file_px': [round(lean_file[0], 2), round(lean_file[1], 2)], 'the_same_in_L_at_its_whole_size': [round(lean_L[0], 5), round(lean_L[1], 5)]}, 'picks': {'PLACE_LEAVE': PLACE_LEAVE, 'WHITE': WHITE, 'CORE': CORE, 'COVERED_MOST': COVERED_MOST, 'TWIN_MOST': TWIN_MOST}, 'windows': {}}
    broken_all = 0
    for window, folder in FOLDERS:
        D = WORK / folder / f'crankfilm-{window}'
        facts = json.loads((WORK / folder / f'crankfilm-{window}.json').read_text())
        box, P, ppl = facts['box'], facts['pictures'], facts['pxPerL']
        if [p['tick'] for p in P] != list(range(facts['from'], facts['from'] + len(P))):
            die(f'{window}: the pictures are not one tick after another')
        words = (('on', 'game', 'built', 'bare'), ('off', 'gameoff', 'builtoff', 'bareoff')) + ((('reduced', 'gamered', 'builtred', 'barered'),) if 'gamered' in facts['whats'] else ())
        if STAND != bool(facts.get('standIn')):
            die(f'{window}: DK_STAND is {"set" if STAND else "not set"} and the stills are {"a stand-in" if facts.get("standIn") else "no stand-in"}')
        if STAND:
            words = tuple((w, bu, bu, b) for w, _, bu, b in words)
        kinds = KINDS + (('gamered', 'builtred', 'barered') if len(words) == 3 else ())
        if any(k not in facts['whats'] for k in kinds):
            die(f'{window}: the stills hold {facts["whats"]}, wanted {kinds}')
        pic = {k: [load(D / f'{k}-{p["frame"]:04d}.png') for p in P] for k in kinds}
        whole = load(D / facts['wholeOfFirst'])
        broken = {'the cut': [], 'once': [], 'no spin': [], 'the hook off': [], 'the place': [], 'the twin': []}
        stand_px = []
        if STAND:
            broken['the stand-in'] = []
        if whole.shape[1] != facts['width'] or whole.shape[0] != facts['height'] or not np.array_equal(whole[box[1]:box[1] + box[3], box[0]:box[0] + box[2]], pic['game'][0]):
            broken['the cut'].append('the first cut is not the whole picture\'s px in its box')
        reach = float(np.hypot(piece['wL'], piece['hL']) / 2 * ppl) + 2
        lean = float(np.hypot(lean_L[0], lean_L[1]) * ppl)
        rows, spun, off_most, twice_most = [], 0, {w[0]: 0.0 for w in words}, {w[0]: 0 for w in words}
        twins, covered, read = [], [], 0
        for i, p in enumerate(P):
            spin = p.get('spinSaid')
            kn = p.get('knucklePx')
            said = [kn['px'] - box[0], kn['py'] - box[1]] if kn else None
            row = {'tick': p['tick'], 'his_item_says_spin': spin, 'frame_of_the_bow': p.get('frameShown'), 'health_fell': p.get('hpFell') or 0, 'knuckle_said_in_the_cut': [round(said[0], 2), round(said[1], 2)] if said else None}
            tw = change(pic['twin'][i], pic['bare'][i])
            row['twin_px_off_the_hook_off'] = tw['px'] if tw else 0
            twins.append(row['twin_px_off_the_hook_off'])
            if spin and not tw:
                broken['the twin'].append(f'tick {p["tick"]}: his item says a spin and the twin IS the body with the hook off')
            for word, g, bu, b in words:
                at = f'tick {p["tick"]}, Flashing {word}'
                if STAND:
                    st = change(pic[bu][i], pic[GAME[word]][i])
                    stand_px.append(st['px'] if st else 0)
                    if not st:
                        broken['the stand-in'].append(f'{at}: the way built IS the game itself: the stronger form is not in the drawn picture')
                twice = change(pic[bu][i], pic[g][i])
                if twice:
                    broken['once'].append(f'{at}: the page\'s way built is not the game itself: {twice["px"]} px differ, by {twice["most"]} of 765 at the most')
                    twice_most[word] = max(twice_most[word], twice['most'])
                hook = change(pic[g][i], pic[b][i])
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
                if said:
                    off = float(np.hypot(hook['mx'] - said[0], hook['my'] - said[1]))
                    r['drawn_from_the_knuckle_said_px'] = round(off, 3)
                    under = pic[b][i].astype(np.int32).sum(2)
                    yy, xx = np.mgrid[0:under.shape[0], 0:under.shape[1]]
                    white = int(((under >= WHITE) & (np.hypot(xx + 0.5 - said[0], yy + 0.5 - said[1]) <= CORE * ppl)).sum())
                    read += 1
                    if white:
                        r['covered_white_px_under_it'] = white
                        r['drawn_from_the_knuckle_said_dx_dy'] = [round(hook['mx'] - said[0], 3), round(hook['my'] - said[1], 3)]
                        covered.append({'tick': p['tick'], 'flashing': word, 'white_px_under_it': white, 'drawn_from_the_knuckle_said_px': round(off, 3)})
                        row[f'flashing_{word}'] = r
                        continue
                    off_most[word] = max(off_most[word], off)
                    r['drawn_from_the_knuckle_said_dx_dy'] = [round(hook['mx'] - said[0], 3), round(hook['my'] - said[1], 3)]
                    if off > lean + PLACE_LEAVE:
                        broken['the place'].append(f'{at}: the game\'s glint as drawn stands {off:.2f} px from the knuckle the page says, the piece\'s own lean is {lean:.2f}')
                else:
                    broken['the place'].append(f'{at}: his item says a spin, the game lays a glint and the page says no knuckle')
                row[f'flashing_{word}'] = r
            spun += 1 if spin else 0
            rows.append(row)
        if read and len(covered) > COVERED_MOST * read:
            broken['the place'].append(f'{len(covered)} of the {read} pictures of spin are covered: the place is read on too few')
        mid = float(np.median(twins))
        for row in rows:
            if mid > 0 and row['twin_px_off_the_hook_off'] > TWIN_MOST * mid:
                broken['the twin'].append(f'tick {row["tick"]}: the twin differs from the body with the hook off in {row["twin_px_off_the_hook_off"]} px, the middle tick in {mid:.0f}')
        if not spun or spun == len(P):
            die(f'{window}: the pictures hold {spun} ticks of spin of {len(P)}: both a tick of spin and a tick of none are wanted')
        count = {k: len(v) for k, v in broken.items()}
        broken_all += sum(count.values())
        measures['windows'][window] = {'said': SAID.get(window, window), 'folder': folder, 'size': [facts['width'], facts['height']], 'box': box, 'px_per_L': ppl, 'level': facts['level'], 'first_weapon': facts['starter'], 'seed': facts['seed'],
                                      'pictures_ticks': [P[0]['tick'], P[-1]['tick']], 'ticks_his_item_says_a_spin': spun, 'ticks_it_says_none': len(P) - spun, 'the_pieces_reach_px': round(reach, 1), 'the_pieces_own_lean_px_at_its_whole_size': round(lean, 3),
                                      'stand_in': facts.get('standIn'), 'the_stand_in_is_not_the_game_px_least_and_most': [min(stand_px), max(stand_px)] if stand_px else None, 'ticks_the_wrap_says_the_stronger_forms_weapon': sum(1 for q in P if q.get('strong')) if STAND else None,
                                      'holds_broken': count, 'the_first_of_each_broken_hold': {k: v[0] for k, v in broken.items() if v},
                                      'the_most_a_px_of_the_way_built_differs_from_the_game_of_765': twice_most, 'drawn_from_the_knuckle_said_px_at_the_most': {k: round(v, 3) for k, v in off_most.items()}, 'pictures_of_spin': read, 'pictures_covered_and_not_read': covered, 'twin_px_off_the_hook_off': {'middle_tick': mid, 'most': int(max(twins)), 'least': int(min(twins)), 'ticks_health_fell': [r['tick'] for r in rows if r['health_fell']]}, 'tick_by_tick': rows}
        print(f'{window} ({folder}): {spun} ticks of spin, {len(P) - spun} of none; holds broken: {count}; the way built from the game: {twice_most["on"]} of 765 at the most under on, {twice_most["off"]} under off (0 wanted); the glint as drawn from the knuckle said: {off_most["on"]:.3f} px at the most under on, {off_most["off"]:.3f} under off (0 wanted from the anchor; the piece\'s own lean {lean:.3f} px; {len(covered)} of {read} pictures covered and not read); the twin off the hook-off body: middle {mid:.0f} px, most {max(twins)}')
        if 'reduced' in off_most:
            print(f'  under reduced: the way built from the game {twice_most["reduced"]} of 765 at the most; the glint as drawn from the knuckle said {off_most["reduced"]:.3f} px at the most')
        for k, v in broken.items():
            if v:
                print(f'  BROKEN, {k} ({len(v)}): {v[0]}')
    (HERE / 'proof').mkdir(exist_ok=True)
    (HERE / 'proof' / OUT).write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{"EVERY HOLD STANDS" if not broken_all else f"{broken_all} HOLDS BROKEN"}; written proof/{OUT}')
    sys.exit(1 if broken_all else 0)


if __name__ == '__main__':
    main()
