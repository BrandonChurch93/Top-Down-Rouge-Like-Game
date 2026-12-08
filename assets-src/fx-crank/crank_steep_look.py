#!/usr/bin/env python3
"""THE QUARRELMASTER'S CRANK GLINT AT A STEEP AIM DOWN AND IN THE STRONGER FORM'S FIGHT, FLASHING ON, REDUCED AND OFF. A LOOK: sheets of the game's own stills.

The lead's order of Dec 7, 2026, 7:02 PM MT: "a look and no hand-in: on a scratch join of 8dfcc4aa and your 1e9f8e59 (never pushed as a hand-in) the light
at the steep aim down and on the stronger form, with Flashing on, reduced and off, computer and upright phone at true size and enlarged; and the last part
of the window where the steady light dies."

The glint is the game's (src/world/effects/crank.ts, laid by his body's hook in the game's own line); this script lays nothing and the page lays nothing:
every cell is cut from `game`, `gamered`, `gameoff`: the game itself with the page's wrap taken off, under the player's Flashing on, reduced and off.

THE STILLS (the page's own rider, the Longbow as the first weapon, seed 20261202; a box picked for each from a first run with no box):
  node src/world/effects/dev/still.mjs --windows <window> --level <1.4 | 1.6> --zoom 0.75 --packed public/assets --starter longbow
    --crank film:<from>:<count> --crankbox x,y,w,h --crankreduced --out out/work/<folder>
THE HOLDS, first (the same script as the four windows' look, asked under reduced too), one run a fight and a window:
  DK_MAIN=.. DK_HEAD=.. DK_WHITE=555 DK_FOLDERS=<window>:<folder> DK_OUT=crank-steep-look-<fight>-<window>-holds.json python3 -u assets-src/fx-crank/crank_wired_look.py
THEN THIS SCRIPT, which reads those holds' tick by tick and the same stills:
  DK_MAIN=.. DK_HEAD=.. DK_JOIN="<what the tree is>" DK_SETS=plain:wide:<folder>,plain:phoneUpright:<folder>,stronger:wide:<folder>,stronger:phoneUpright:<folder>
    python3 -u assets-src/fx-crank/crank_steep_look.py

A SHEET A FIGHT AND A WINDOW. Its columns are ticks of one window of the crank, picked by rule from what his item said (no tick is typed here): the first
tick of spin; a third into the layer aimed down; the last tick of that layer; the first tick after it (the level layer, where the window holds one); the
tick before the last of spin; the last tick of spin; the first tick his item says none (the light dead). Its rows: Flashing on, reduced, off at the
stills' own px (100 percent), then the same three about the knuckle enlarged ENLARGE times, each px a square (nearest, nothing smoothed).

WHAT IT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (it dies where a claim of the sheet does not stand):
  - on every shown tick of spin, under each of the three words, the game is NOT the body with the hook off (the light is in the picture), and the middle
    of that light as drawn lies inside the enlarged cell;
  - on the shown tick of no spin the game IS the body with the hook off under each word (no light is left);
  - for each pair of rows it counts, on the shown ticks and on every tick of the stills, where the two rows' pictures differ and where they are equal
    px for px, and the sheet says the count (it claims a difference only where one was counted);
  - the place: the drawn middle's distance from the knuckle the page says by the game's own word is read from the holds' file (0 px from the piece's
    anchor wanted; the piece's own lean is said beside it), and written under each enlarged cell.
It writes proof/crank-steep-look-measures.json and the sheets under proof/.

THE STRONGER FORM'S STAND-IN (DK_STAND=1; the lead's ruling of Dec 7, 2026, 8:06 PM MT: "a stand-in on your dev page alone ... in no round"; nothing built
for the game). The stills are of the same fight with --strongerpart body-la1-brigand-quarrelmaster --crankstronger (still.mjs): a scratch copy of the pack
lists the stronger form's frames and the page's wrap hands his item on with the stronger form's picture asked. The sheet's three rows are then the page's way
`built` (the game's own line under that wrap), and above them a row of THE GAME AS IT IS (the plain picture, Flashing on). PROVED on the stills before the
sheet is written: on every shown tick the stand-in is not the game px for px (the count is under the cell); the holds' file is the stand-in's own
(crank_wired_look.py with DK_STAND=1: the light's place read from the DRAWN stand-in against the knuckle the page says). It writes
proof/crank-stronger-stand-in-measures.json and its sheets.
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
MAIN, HEAD, JOIN = os.environ.get('DK_MAIN', ''), os.environ.get('DK_HEAD', ''), os.environ.get('DK_JOIN', '')
SETS = [tuple(x.split(':')) for x in os.environ.get('DK_SETS', 'plain:wide:st_w4,plain:phoneUpright:st_p4,stronger:wide:st_w6,stronger:phoneUpright:st_p6').split(',')]
SAID = {'wide': 'computer', 'phoneUpright': 'upright phone'}
FIGHT = {'plain': 'the plain form\'s fight', 'stronger': 'the stronger form\'s fight'}
STAND = os.environ.get('DK_STAND', '') == '1'
WORDS = (('on', 'built', 'bare'), ('reduced', 'builtred', 'barered'), ('off', 'builtoff', 'bareoff')) if STAND else (('on', 'game', 'bare'), ('reduced', 'gamered', 'barered'), ('off', 'gameoff', 'bareoff'))
CELL_L = (2.4, 2.9)   # PICK of this script: a true-size cell in L, wide and high, his feet and the knuckle inside it
NEAR_L = 0.5          # PICK of this script: the side in L of the square about the knuckle that is enlarged
ENLARGE = 6           # PICK of this script: how many times that square is enlarged, each px a square
CELL_OF = dict((a, tuple(float(v) for v in b.split('x'))) for a, b in (x.split(':') for x in os.environ.get('DK_CELL_OF', '').split(',') if x))  # a window whose sheet is over the cap of its file is made of smaller true-size cells; its sheet and measures say their size
CAP_B = 3_000_000
BG, INK, DIM = (20, 20, 24), (236, 236, 236), (172, 172, 178)
LINE = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def die(msg):
    sys.exit(f'crank_steep_look.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def layer(frame):
    return (frame or '').rsplit('-', 1)[0]


def main():
    if not MAIN or not HEAD or not JOIN:
        die('DK_MAIN, DK_HEAD and DK_JOIN name the main under the pictures, this tree\'s head and what the tree is')
    f_h, f_b, f_t = font(15, True), font(12, True), font(11)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    measures = {'main': MAIN, 'head': HEAD, 'tree': JOIN, 'picks': {'CELL_L': CELL_L, 'NEAR_L': NEAR_L, 'ENLARGE': ENLARGE, 'CELL_OF': {k: list(v) for k, v in CELL_OF.items()}}, 'sheets': []}
    for fight, window, folder in SETS:
        holds = json.loads((HERE / 'proof' / (f'crank-stronger-stand-in-{window}-holds.json' if STAND else f'crank-steep-look-{fight}-{window}-holds.json')).read_text())
        hw = holds['windows'][window]
        # A STAND-IN'S LOOK ALONE may be drawn with THE PLACE's hold broken by its covered pictures (the lead's 7:02 PM clause breaks the measure over a tenth of a
        # window's pictures): the sheet's head then says the place is NOT proven and names the raw offsets. Every other broken hold stops the sheet, and so does any on the game's own looks.
        broken = {k: v for k, v in hw['holds_broken'].items() if v}
        if holds['head'] != HEAD or hw['folder'] != folder or (broken and not (STAND and set(broken) == {'the place'} and 'covered' in hw['the_first_of_each_broken_hold']['the place'])):
            die(f'{fight} {window}: the holds\' file is of another tree or folder, or holds a broken hold')
        cov = hw['pictures_covered_and_not_read']
        D = WORK / folder / f'crankfilm-{window}'
        facts = json.loads((WORK / folder / f'crankfilm-{window}.json').read_text())
        box, P, ppl = facts['box'], facts['pictures'], facts['pxPerL']
        if STAND != bool(facts.get('standIn')) or (STAND and not hw.get('stand_in')):
            die(f'{fight} {window}: DK_STAND is {"set" if STAND else "not set"} and the stills or their holds are not so')
        rows = {r['tick']: r for r in hw['tick_by_tick']}
        kinds = [k for w in WORDS for k in w[1:]] + (['game'] if STAND else [])
        pic = {k: [load(D / f'{k}-{p["frame"]:04d}.png') for p in P] for k in kinds}
        spun = [i for i, p in enumerate(P) if p.get('spinSaid')]
        if not spun or spun != list(range(spun[0], spun[-1] + 1)) or spun[-1] + 1 >= len(P) or spun[0] == 0:
            die(f'{fight} {window}: the stills do not hold one whole window of spin with a tick of none before and after it')
        down = [i for i in spun if layer(P[i]['frameShown']).endswith('bowdown')]
        if not down or down[0] != spun[0]:
            die(f'{fight} {window}: the window does not begin on the layer aimed down')
        level = [i for i in spun if i > down[-1]]
        cols = [('the first tick of spin', spun[0]), ('a third into the layer aimed down', down[0] + len(down) // 3), ('the last tick of the layer aimed down', down[-1])]
        if level and level[0] < spun[-1] - 1:
            cols.append(('the first tick of the level layer', level[0]))
        cols += [('the tick before the last of spin', spun[-1] - 1), ('the last tick of spin', spun[-1]), ('the first tick of no spin', spun[-1] + 1)]
        # every pair of rows, on every tick of the stills: where the two differ
        pairs = {}
        for a, b in (('on', 'off'), ('reduced', 'off'), ('on', 'reduced')):
            ka, kb = dict((w[0], w[1]) for w in WORDS)[a], dict((w[0], w[1]) for w in WORDS)[b]
            differ = [P[i]['tick'] for i in range(len(P)) if not np.array_equal(pic[ka][i], pic[kb][i])]
            pairs[f'{a} against {b}'] = {'ticks_of_the_stills': len(P), 'ticks_the_two_differ': len(differ), 'of_them_ticks_of_spin': sum(1 for i in spun if P[i]['tick'] in differ),
                                         'shown_ticks_the_two_differ': [P[i]['tick'] for _, i in cols if P[i]['tick'] in differ]}
        # the light's strength, tick by tick (the greatest change of a px the hook makes, the three colours summed, of 765)
        strength = {w: [rows[P[i]['tick']].get(f'flashing_{w}', {}).get('glint_most_of_765', 0) for i in range(len(P))] for w, _, _ in WORDS}
        steady = {w: {'least_on_a_tick_of_spin': min(strength[w][i] for i in spun), 'most': max(strength[w][i] for i in spun)} for w, _, _ in WORDS}
        last = {w: [{'tick': P[i]['tick'], 'his_item_says_spin': P[i].get('spinSaid'), 'the_rules_ticks_left': P[i]['rules']['left'] if P[i].get('rules') else None, 'most_of_765': strength[w][i]} for i in range(spun[-1] - 3, min(spun[-1] + 3, len(P)))] for w, _, _ in WORDS}
        cell_l = CELL_OF.get(window, CELL_L)
        cw, ch, near = int(round(cell_l[0] * ppl)), int(round(cell_l[1] * ppl)), int(round(NEAR_L * ppl))
        enl = ENLARGE
        big = near * enl
        cells = []
        for name, i in cols:
            p, r = P[i], rows[P[i]['tick']]
            spin = bool(p.get('spinSaid'))
            # the knuckle said; on the tick of no spin where the page says none, the last said (the same place of the cut is shown)
            j = i
            while P[j].get('knucklePx') is None:
                j -= 1
            kn = (P[j]['knucklePx']['px'] - box[0], P[j]['knucklePx']['py'] - box[1])
            ft = (p['feetPx']['px'] - box[0], p['feetPx']['py'] - box[1])
            x0 = int(round(min(max((kn[0] + ft[0]) / 2 - cw / 2, 0), box[2] - cw)))
            y0 = int(round(min(max(ft[1] + 0.35 * ppl - ch, 0), box[3] - ch)))
            if not (x0 <= min(kn[0], ft[0]) and max(kn[0], ft[0]) <= x0 + cw and y0 <= kn[1] and ft[1] <= y0 + ch):
                die(f'{fight} {window} tick {p["tick"]}: his feet and the knuckle do not lie in the cell (the box is too small)')
            nx, ny = int(round(kn[0] - near / 2)), int(round(kn[1] - near / 2))
            if nx < 0 or ny < 0 or nx + near > box[2] or ny + near > box[3]:
                die(f'{fight} {window} tick {p["tick"]}: the square about the knuckle leaves the box')
            cell = {'name': name, 'tick': p['tick'], 'spin': p.get('spinSaid'), 'left': p['rules']['left'] if p.get('rules') else None, 'layer': layer(p.get('frameShown')), 'frame': p.get('frameShown'), 'strong': p.get('strong'),
                    'aim_deg': None if p.get('angle') is None else round(float(np.degrees(p['angle'])), 1), 'facing': p.get('facing'), 'true': {}, 'near': {}, 'place': {}, 'knuckle_of_tick': P[j]['tick']}
            if STAND:
                other = int((np.abs(pic['built'][i].astype(np.int32) - pic['game'][i].astype(np.int32)).sum(2) > 0).sum())
                if not other:
                    die(f'{fight} {window} tick {p["tick"]}: the stand-in IS the game px for px: the stronger form is not in the drawn picture')
                cell['game'], cell['stand_in_px_not_the_games'] = pic['game'][i][y0:y0 + ch, x0:x0 + cw], other
            for w, g, b in WORDS:
                same = np.array_equal(pic[g][i], pic[b][i])
                if spin and same:
                    die(f'{fight} {window} tick {p["tick"]}, Flashing {w}: a tick of spin and the game IS the body with the hook off: no light is in the picture')
                if not spin and not same:
                    die(f'{fight} {window} tick {p["tick"]}, Flashing {w}: a tick of no spin and the game is not the body with the hook off: a light is left')
                cell['true'][w] = pic[g][i][y0:y0 + ch, x0:x0 + cw]
                cell['near'][w] = np.repeat(np.repeat(pic[g][i][ny:ny + near, nx:nx + near], enl, 0), enl, 1)
                fr = r.get(f'flashing_{w}')
                if spin:
                    mx, my = fr['glint_middle_in_the_cut']
                    if not (nx <= mx <= nx + near and ny <= my <= ny + near):
                        die(f'{fight} {window} tick {p["tick"]}, Flashing {w}: the middle of the light as drawn lies outside the enlarged cell')
                    cell['place'][w] = {'px_from_the_knuckle_said': fr['drawn_from_the_knuckle_said_px'], 'dx_dy': fr['drawn_from_the_knuckle_said_dx_dy'], 'most_of_765': fr['glint_most_of_765'], 'px': fr['glint_px'], 'covered': 'covered_white_px_under_it' in fr}
            cells.append(cell)
        # THE SHEET
        gap, side = 6, 118
        head_lines = [f'The Quarrelmaster\'s crank glint at a steep aim down, {FIGHT[fight]} (level {facts["level"]}), the {SAID[window]} {facts["width"]}x{facts["height"]}: Flashing on, reduced and off',
                      f'A LOOK, no hand-in. The game\'s own stills on {JOIN}; tree {HEAD[:8]}. The page\'s own rider, the Longbow, seed {facts["seed"]}. The glint is the game\'s; the page and this script lay nothing.',
                      None, None, None, LINE]
        if STAND:
            head_lines[0] = f'The Quarrelmaster\'s crank glint ON THE STRONGER FORM\'S PICTURE, A STAND-IN ON THE DEV PAGE, his second fight (level {facts["level"]}), the {SAID[window]} {facts["width"]}x{facts["height"]}: Flashing on, reduced and off'
            head_lines[1] = (f'A LOOK, no hand-in, in no round, nothing built for the game. {JOIN}; tree {HEAD[:8]}. NOT THE GAME: the page hands his item on with the stronger picture asked, and a scratch copy of the pack lists its frames. '
                             f'The glint is the game\'s own painter\'s; the page\'s rider, the Longbow, seed {facts["seed"]}.')
        pr = pairs['reduced against off']
        po = pairs['on against off']
        head_lines[2] = (f'MEASURED on the stills: his item says the stronger form\'s weapon on {sum(1 for i in spun if P[i].get("strong"))} of the {len(spun)} ticks of spin; '
                         f'reduced IS off px for px on {pr["ticks_of_the_stills"] - pr["ticks_the_two_differ"]} of {pr["ticks_of_the_stills"]} ticks; on differs from off on {po["of_them_ticks_of_spin"]} of the {len(spun)} ticks of spin.')
        head_lines[3] = (f'The light\'s greatest change of a px (of 765) over the ticks of spin: on {steady["on"]["least_on_a_tick_of_spin"]} to {steady["on"]["most"]}, reduced {steady["reduced"]["least_on_a_tick_of_spin"]} to {steady["reduced"]["most"]}, '
                         f'off {steady["off"]["least_on_a_tick_of_spin"]} to {steady["off"]["most"]}. The piece\'s own lean {hw["the_pieces_own_lean_px_at_its_whole_size"]} px (0 px from its anchor wanted). A working picture; Brandon has not seen it.')
        if STAND:
            head_lines[2] = (f'MEASURED on the stills: the stand-in is NOT the game px for px on every tick ({hw["the_stand_in_is_not_the_game_px_least_and_most"][0]} to {hw["the_stand_in_is_not_the_game_px_least_and_most"][1]} px differ); the wrap says the stronger weapon on {sum(1 for i in spun if P[i].get("strong"))} of the {len(spun)} ticks of spin; '
                             f'reduced IS off px for px on {pr["ticks_of_the_stills"] - pr["ticks_the_two_differ"]} of {pr["ticks_of_the_stills"]} ticks; on differs from off on {po["of_them_ticks_of_spin"]} of the {len(spun)} ticks of spin.')
            head_lines[3] += ' The stronger layer as painted holds a handle and no wheel: the light lies on the knuckle the layers\' book tells for it.'
        head_lines[4] = ('The aim is in degrees, 90 straight down the screen. Under each enlarged cell: px from the knuckle the page says to the middle of the light AS DRAWN, and the light\'s greatest change of a px; '
                         '"covered": the knight\'s own arrow lies pale under the light there and the place is not read; "no light": the game IS the body with the hook off, px for px.')
        if STAND:
            raw = max((c['drawn_from_the_knuckle_said_px'] for c in cov), default=0)
            head_lines[4] = ('The aim is in degrees, 90 straight down the screen. Under each enlarged cell: px from the knuckle the page says to the middle of the light AS DRAWN, and its greatest change of a px. '
                             + (f'THE PLACE IS NOT PROVEN HERE: {len(cov)} of the {hw["pictures_of_spin"]} pictures of spin are covered (a pale px of the picture itself lies under the light), over a tenth, so the measure BREAKS; '
                                if broken else f'{len(cov)} of the {hw["pictures_of_spin"]} pictures of spin are covered (a pale px of the picture itself lies under the light) and not read for the place; ')
                             + f'their raw offsets reach {raw} px, the read ones {max(hw["drawn_from_the_knuckle_said_px_at_the_most"].values())} px.')
        colw = max(cw, big)
        W = side + len(cells) * (colw + gap) + gap
        W = max(W, int(max(probe.textlength(t, font=f_h if n == 0 else f_t) for n, t in enumerate(head_lines))) + 2 * gap + 2)
        side = W - gap - len(cells) * (colw + gap)
        bar, cap1, cap2, title = 8 + 22 + 5 * 16 + 6, (6 if STAND else 5) * 13 + 6, 3 * 13 + 8, 20
        # ONE ROW FOR REDUCED AND OFF at true size on a stand-in's sheet, where the two are the same px for px on every tick of the stills and on every cell shown (the enlarged rows keep all three).
        merge = STAND and pr['ticks_the_two_differ'] == 0 and all(np.array_equal(c['true']['reduced'], c['true']['off']) for c in cells)
        H = bar + title + (3 if merge else 4 if STAND else 3) * (ch + gap) + cap1 + title + 3 * (big + gap) + cap2 + 6
        img = Image.new('RGB', (W, H), BG)
        dr = ImageDraw.Draw(img)
        y = 8
        for n, t in enumerate(head_lines):
            dr.text((gap, y), t, font=f_h if n == 0 else f_t, fill=INK if n == 0 else DIM)
            y += 22 if n == 0 else 16
        y = bar
        dr.text((gap, y + 2), f'The stills\' own px, 100 percent ({cw}x{ch} px a cell, {cell_l[0]} by {cell_l[1]} L)', font=f_b, fill=INK)
        y += title
        if STAND:
            for m, t in enumerate(('THE GAME AS IT IS:', 'the plain picture,', 'Flashing on')):
                dr.text((gap, y + ch // 2 - 19 + m * 13), t, font=f_t, fill=INK)
            for n, c in enumerate(cells):
                img.paste(Image.fromarray(c['game']), (side + n * (colw + gap) + (colw - cw) // 2, y))
            y += ch + gap
        for w, _, _ in WORDS:
            if merge and w == 'reduced':
                continue
            for m, t in enumerate((('THE STAND-IN,', 'Flashing reduced', 'and off: the', 'same px for px') if merge and w == 'off' else ('THE STAND-IN,', f'Flashing {w}') if STAND else (f'Flashing {w}',))):
                dr.text((gap, y + ch // 2 - (13 if STAND else 6) + m * 13), t, font=f_t, fill=INK)
            for n, c in enumerate(cells):
                img.paste(Image.fromarray(c['true'][w]), (side + n * (colw + gap) + (colw - cw) // 2, y))
            y += ch + gap
        for n, c in enumerate(cells):
            lines = [c['name'], f'tick {c["tick"]}; spin said {c["spin"] if c["spin"] else "none"}', f'the rules\' ticks left {c["left"]}',
                     f'layer {c["layer"] or "none said"}; aim {c["aim_deg"]} deg', f'stronger weapon said: {"yes" if c["strong"] else "no"}'] + ([f'not the game\'s in {c["stand_in_px_not_the_games"]} px'] if STAND else [])
            for m, t in enumerate(lines):
                f = f_t
                if dr.textlength(t, font=f) > colw:
                    die(f'a caption is wider than its cell: {t}')
                dr.text((side + n * (colw + gap), y + m * 13), t, font=f, fill=INK if m == 0 else DIM)
        y += cap1
        dr.text((gap, y + 2), f'About the knuckle, enlarged {enl} times, each px a square ({NEAR_L} L, {near} px of the still)', font=f_b, fill=INK)
        y += title
        for w, _, _ in WORDS:
            dr.text((gap, y + big // 2 - 6), f'Flashing {w}', font=f_t, fill=INK)
            for n, c in enumerate(cells):
                img.paste(Image.fromarray(c['near'][w]), (side + n * (colw + gap) + (colw - big) // 2, y))
            y += big + gap
        for n, c in enumerate(cells):
            for m, (w, _, _) in enumerate(WORDS):
                pl = c['place'].get(w)
                t = f'{w}: no light' if not pl else f'{w}: covered ({pl["px_from_the_knuckle_said"]:.2f} px), light {pl["most_of_765"]}' if pl['covered'] else f'{w}: {pl["px_from_the_knuckle_said"]:.2f} px off, light {pl["most_of_765"]}'
                if dr.textlength(t, font=f_t) > colw:
                    die(f'a caption is wider than its cell: {t}')
                dr.text((side + n * (colw + gap), y + m * 13), t, font=f_t, fill=DIM)
        what = 'the stronger forms fight' if fight == 'stronger' else 'the plain forms fight'
        name = f'Dusk Knight - The Quarrelmasters crank glint at a steep aim down, {what}, Flashing on, reduced and off, {SAID[window]} at true size and enlarged, a look - scratch join {HEAD[:8]} over main {MAIN[:8]} - {W}x{H}.png'
        if STAND:
            name = f'Dusk Knight - The Quarrelmasters crank glint on the stronger forms picture, a dev page stand-in beside the game as it is, Flashing on, reduced and off, {SAID[window]} at true size and enlarged, a look - tree {HEAD[:8]} over main {MAIN[:8]} - {W}x{H}.png'
        if len(name.encode()) > 255:
            die(f'the sheet\'s name is {len(name.encode())} bytes long')
        out = HERE / 'proof' / name
        img.save(out, optimize=True)
        size = out.stat().st_size
        if size > CAP_B:
            out.unlink()
            die(f'the sheet {name} is {size} B, over the cap')
        if Image.open(out).size != (W, H):
            die('the sheet is not the size its name says')
        measures['sheets'].append({'name': name, 'reduced_and_off_share_one_row_at_true_size_being_the_same_px_for_px': bool(merge), 'cell_L': list(cell_l), 'bytes': size, 'holds_broken': broken, 'the_place_is_proven': not broken, 'fight': fight, 'level': facts['level'], 'window': window, 'size': [facts['width'], facts['height']], 'box': box, 'px_per_L': ppl, 'folder': folder,
                                   'pictures_ticks': [P[0]['tick'], P[-1]['tick']], 'ticks_of_spin': [P[spun[0]]['tick'], P[spun[-1]]['tick']], 'ticks_on_the_layer_aimed_down': [P[down[0]]['tick'], P[down[-1]]['tick']],
                                   'ticks_his_item_says_the_stronger_forms_weapon': sum(1 for i in spun if P[i].get('strong')),
                                   'rows_against_each_other': pairs, 'the_lights_greatest_change_of_765_over_the_ticks_of_spin': steady, 'the_last_part_of_the_window_tick_by_tick': last,
                                   'the_pieces_own_lean_px': hw['the_pieces_own_lean_px_at_its_whole_size'], 'drawn_from_the_knuckle_said_px_at_the_most': hw['drawn_from_the_knuckle_said_px_at_the_most'], 'pictures_covered_and_not_read': hw['pictures_covered_and_not_read'],
                                   'stand_in': facts.get('standIn'), 'the_stand_in_is_not_the_game_px_least_and_most': hw.get('the_stand_in_is_not_the_game_px_least_and_most'),
                                   'columns': [{k: v for k, v in c.items() if k not in ('true', 'near', 'game')} for c in cells]})
        print(f'{fight} {window}: {name} ({size} B)')
        print(f'  spin {P[spun[0]]["tick"]} to {P[spun[-1]]["tick"]}, the layer aimed down to {P[down[-1]]["tick"]}; stronger weapon said on {sum(1 for i in spun if P[i].get("strong"))} of {len(spun)}; rows: ' + '; '.join(f'{k}: differ on {v["ticks_the_two_differ"]} of {v["ticks_of_the_stills"]}' for k, v in pairs.items()))
        print(f'  the light of 765 over the spin: {steady}; the last part under off: {[(x["tick"], x["most_of_765"]) for x in last["off"]]}; under on: {[(x["tick"], x["most_of_765"]) for x in last["on"]]}')
    to = 'crank-stronger-stand-in-measures.json' if STAND else 'crank-steep-look-measures.json'
    (HERE / 'proof' / to).write_text(json.dumps(measures, indent=1) + '\n')
    print(f'written proof/{to}')


if __name__ == '__main__':
    main()
