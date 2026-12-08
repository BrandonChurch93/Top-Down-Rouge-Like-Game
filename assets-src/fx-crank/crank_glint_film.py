#!/usr/bin/env python3
"""
THE QUARRELMASTER'S CRANK GLINT: ONE FILM OF OFFER C BEFORE ANY BUILD, AND BESIDE IT ONE OTHER FORM (the lead's ruling of Dec 7, 2026, 6:53 AM MT, (f): "one
film of C before any build ... a real fight with the knights hits landing on him inside the window ...; computer and upright phone at true size; Flashing on,
then off. (3) beside C ONE other form of your pick that no hit of the game wears ... Nothing wired for the crank before my word on the film.").
Both forms are drafts on the dev page (src/world/effects/dev/crank.ts: C, the steady glint with the twinkles over it, at the handle's knuckle; G, the grip's
gleam, a small round bead of paint that rides the handle's grip). Nothing of the game. No take: C's one piece is the steel part's kept glint; G is paint.

PROOF OF A FILM MADE, KEPT AS IT WAS; IT DOES NOT RUN ON THIS TREE: the dev draft it draws (src/world/effects/dev/crank.ts, the forms C and G) is gone
by the lead's ruling of Dec 7, 2026, 6:10 PM MT ("THE OFFERS ARE CLOSED"). MEASURED on ea5134c5db5449ba36cf57dd916cc50676f5ecbb (its measures' file says so). The
form G reads the grip's middle of the body's source, which the giants' painter's a127eb80 cut by other words: the last tree that draws G is
76dbae4cd280255aecdfa75ef2e9b96c5a977e9b (STATED: not run again there). ITS HOLD "the glint's middle lies on the handle as drawn" PROVES NOTHING ON THE
THREE TICKS AFTER EACH HIT (its twin lacked the boss's capped pulse and stood whole white there: the report, Dec 7, 5:54 PM MT).

THE STILLS (still.mjs --crank film:<from>:<count> --crankbox x,y,w,h: one ride of the page a window, level 1.4, the Longbow as the first weapon, so that the
page's rider hits him from afar while the crank spins; a real fight of the rules; on each tick seven pictures cut from the window at their own size: `bare`
the game as it is, `C`, `G`, `twin` the same body with the handle half a turn on and no glint, and under the player's Flashing off `bareoff`, `Coff`, `Goff`):
  node src/world/effects/dev/still.mjs --windows wide --level 1.4 --zoom 0.75 --packed public/assets --starter longbow --crank film:16264:76
    --crankbox 960,280,360,320 --out out/work/cfm_w
  node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.4 --zoom 0.75 --packed public/assets --starter longbow --crank film:16264:76
    --crankbox 80,760,480,780 --out out/work/cfm
    (the two at once, each its own --out, never beside a tsc or a packer; the window picked from `--crank scan:21000`, which writes every tick of the fight
    with his health: the window of ticks 16272 to 16331 is whole and his health falls inside it in both windows)
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-crank/crank_glint_film.py

WHAT THE SCRIPT PROVES before it writes the film, on the drawn pictures alone, for each window and each tick:
  THE CUT          the first cut is the whole window's picture in its box, pixel for pixel
  THE SCENE'S WORD the draft reads the window off his item (`spin`, src/contracts/world.ts); on every tick the rules' crank spins it is the rules' own count,
                   on every other tick it is absent; the window is whole (the setting's ticks)
  THE HITS         the ticks inside the window on which his health fell (a hit of the knight's landed), by the window's tick and by how much
  ONE RIDE         C and G are the game as it is, pixel for pixel, outside their own box (C: the kept piece about the knuckle; G: the bead's halo about the
                   grip); whole on every tick the rules' crank does not spin
  THEY DIFFER      on every tick of the window C is not the game as it is, G is not, and C is not G
  THE PLACE        the middle of what a form changes (weighed by the change) against the px the page said (C: the knuckle; G: the grip's middle): 0 wanted;
                   and G's middle against THE HANDLE AS DRAWN (the px where the twin stands STRONG or more off the game as it is: the handle here and half a
                   turn on): how far from the nearest such px
  THE SIZE         C's light no broader or higher than the piece's own file; G's change no broader than its halo may be
  FLASHING OFF     Coff and Goff against the game as it is under Flashing off: each differs inside its own box alone; Coff's light is no broader than the
                   steady glint may be (no twinkle laid); how G's change under off stands against its change under on
It writes proof/crank-glint-film-measures.json, the film (out/work/mail, mailed, never committed) and a strip of cuts at 100 percent under proof/.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
PROOF = HERE / 'proof'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
WINDOWS = [('wide', 'computer', 'cfm_w'), ('phoneUpright', 'upright phone', 'cfm')]
PIECE = 'fx-steel/glint'
KINDS = ('bare', 'C', 'G', 'twin', 'bareoff', 'Coff', 'Goff')
FOUND = 8        # PICK of this script (as the sheets'): a px is lit where it stands so far over (the three colours' rise summed)
STRONG = 90      # PICK (as the sheet's): a px of the twin is the handle's where it stands so far off the game as it is
LEAVE = 3        # PICK: px of leave about a form's box (a turned star's corner, a soft edge's last px)
# PICKS of the film: THE COMPUTER'S pane stands still on the screen, as the player's window does; it holds his ground point on every tick shown with SIDE_L
# to each side, UP_L above and DOWN_L below (his body's height as drawn read off the stills by eye). THE UPRIGHT PHONE'S pane RIDES WITH HIM (his ground point
# stands at one place of it, to the whole px): on the phone the page's camera follows the knight, who rides off, so he crosses some 400 px of the screen in
# the window; a pane that stood still was 416x738 px, two of them slid whole every picture, and the film under the cap stood too soft to judge a glint of 13
# px (MEASURED on a first making: the film's px at the forms stood 17 to 20 of 255 off the stills'). What the riding pane does not show: his way across the
# phone's screen. RIDE_SIDE_L: the riding pane's half breadth.
LEAD, TAIL = 6, 6          # ticks shown before the window's first and after its last
SIDE_L, UP_L, DOWN_L = 1.1, 2.55, 0.45
RIDE_SIDE_L = 1.25
RIDES = {'phoneUpright'}
HOLD = 30                  # pictures the first picture of a showing is held (half a second)
TRUE_TIMES, SLOW, SLOW_TIMES = 2, 4, 1   # each setting: the window twice at true speed, then once at a quarter (each picture four times)
AT = (2, 9, 16, 29, 39, 49, 57)          # the window's ticks the strip shows and the film's softness is read at
STRIP_CUT_L = 1.4          # a cut of the strip is so many L square, the knuckle in its middle
BAR = 150
GAP = 6
CAP_B = 3_000_000
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'crank_glint_film.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def change(a, b):
    """Every px of a that is not b's: how many, their box, the middle weighed by the change, the greatest change (the three colours summed), the px lit by FOUND or more and their box."""
    d = a.astype(np.int32) - b.astype(np.int32)
    ab = np.abs(d).sum(2)
    ys, xs = np.nonzero(ab)
    if not len(xs):
        return None
    w = ab[ys, xs].astype(np.float64)
    rise = d.sum(2)
    ly, lx = np.nonzero(rise >= FOUND)
    lit = [int(lx.min()), int(ly.min()), int(lx.max()), int(ly.max())] if len(lx) else None
    return {'px': int(len(xs)), 'box': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], 'mx': float(((xs + 0.5) * w).sum() / w.sum()), 'my': float(((ys + 0.5) * w).sum() / w.sum()),
            'most': int(ab.max()), 'lit': lit, 'lit_px': int(len(lx)), 'darker_px': int((rise <= -FOUND).sum())}


def within(c, mid, half):
    """Whether a change's box lies within `half` px of `mid` each way."""
    x0, y0, x1, y1 = c['box']
    return x0 >= mid[0] - half and x1 + 1 <= mid[0] + half and y0 >= mid[1] - half and y1 + 1 <= mid[1] + half


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD name the main the pictures were made over and this tree\'s head')
    pack = json.loads((ROOT / 'public/assets/common/pack.json').read_text())['frames'].get(PIECE)
    if not pack:
        die(f'the pack holds no {PIECE}')
    settings = json.loads((ROOT / 'src/data/settings.json').read_text())
    hz = settings['sim_step_hz']['value'] if isinstance(settings.get('sim_step_hz'), dict) else settings['sim_step_hz']
    measures = {'main': MAIN, 'head': HEAD, 'piece': {'name': PIECE, 'filePx': [pack['w'], pack['h']]}, 'ticks_a_second': hz,
                'picks': {'FOUND': FOUND, 'STRONG': STRONG, 'LEAVE': LEAVE, 'LEAD': LEAD, 'TAIL': TAIL, 'SIDE_L': SIDE_L, 'UP_L': UP_L, 'DOWN_L': DOWN_L, 'AT': list(AT)}, 'windows': {}}
    films = {}
    for window, said, folder in WINDOWS:
        D = WORK / folder / f'crankfilm-{window}'
        facts = json.loads((WORK / folder / f'crankfilm-{window}.json').read_text())
        box, P, ppl = facts['box'], facts['pictures'], facts['pxPerL']
        if [p['tick'] for p in P] != list(range(facts['from'], facts['from'] + len(P))):
            die(f'{window}: the pictures are not one tick after another')
        pic = {k: [load(D / f'{k}-{p["frame"]:04d}.png') for p in P] for k in KINDS}
        # THE CUT
        whole = load(D / facts['wholeOfFirst'])
        if whole.shape[1] != facts['width'] or whole.shape[0] != facts['height']:
            die(f'{window}: the whole picture is not the window\'s size')
        if not np.array_equal(whole[box[1]:box[1] + box[3], box[0]:box[0] + box[2]], pic['C'][0]):
            die(f'{window}: the first cut is not the whole picture\'s px in its box')
        # THE SCENE'S WORD
        spun = [p for p in P if p['rules'] and p['rules']['spins']]
        if not spun:
            die(f'{window}: the rules\' crank spins on no tick of the pictures')
        first, last = spun[0]['tick'], spun[-1]['tick']
        if [p['tick'] for p in spun] != list(range(first, last + 1)) or len(spun) != facts['wholeTicks'] or spun[0]['rules']['left'] != facts['wholeTicks']:
            die(f'{window}: the window of ticks {first} to {last} is not one whole window of {facts["wholeTicks"]} ticks')
        if first - P[0]['tick'] < LEAD or P[-1]['tick'] - last < TAIL:
            die(f'{window}: the pictures do not reach {LEAD} ticks before the window and {TAIL} after it')
        for p in P:
            spins = bool(p['rules'] and p['rules']['spins'])
            if spins and p['spinSaid'] != p['rules']['left']:
                die(f'{window} tick {p["tick"]}: his item says spin {p["spinSaid"]} and the rules count {p["rules"]["left"]}')
            if not spins and p['spinSaid'] is not None:
                die(f'{window} tick {p["tick"]}: his item says a spin and the rules\' crank does not spin')
            if spins and (p['laidC'] != 'C' or p['laidG'] != 'G' or p['knucklePx'] is None or p['gripPx'] is None):
                die(f'{window} tick {p["tick"]}: the draft laid nothing on a tick of the window (no handle in the picture he shows)')
        # THE HITS
        hits = [{'window_tick': p['tick'] - first, 'tick': p['tick'], 'health_fell': p['hpFell']} for p in spun if p['hpFell'] and p['hpFell'] > 0]
        if not hits:
            die(f'{window}: his health falls on no tick of the window')
        g0 = spun[0]['glint']
        piece_px = g0['twinkleL'] * ppl
        c_half = float(np.hypot(piece_px, piece_px * pack['h'] / pack['w'])) / 2 + LEAVE     # a turned star's corner
        steady_half = g0['steadyL'] * ppl / 2 + LEAVE
        g_half = g0['beadHaloL'] * ppl / 2 + LEAVE
        m = {'said': said, 'size': [facts['width'], facts['height']], 'level': facts['level'], 'first_weapon': facts['starter'], 'seed': facts['seed'], 'box': box, 'px_per_L': ppl,
             'window_ticks': [first, last], 'pictures_ticks': [P[0]['tick'], P[-1]['tick']], 'cut_equals_the_whole_window': True,
             'his_item_says_the_rules_count_on_ticks': len(spun), 'his_item_says_no_spin_on_ticks': len(P) - len(spun), 'hits_inside_the_window': hits,
             'C_may_change_within_px_of_the_knuckle': round(c_half, 1), 'G_may_change_within_px_of_the_grip': round(g_half, 1),
             'twinkle_every_ticks': g0['everyTicks'], 'twinkle_lives_ticks': g0['lifeTicks'], 'bead_core_px': round(g0['beadCoreL'] * ppl, 1), 'bead_halo_px': round(g0['beadHaloL'] * ppl, 1), 'rows': []}
        off_same = off_rows = 0
        scene_lights = []
        for i, p in enumerate(P):
            spins = bool(p['rules'] and p['rules']['spins'])
            B, C, G, W, Bo, Co, Go = (pic[k][i] for k in KINDS)
            if not np.array_equal(B, Bo):
                scene_lights.append(p['tick'] - first)
            if not spins:
                # ONE RIDE, whole
                for word, a, b in (('C', C, B), ('G', G, B), ('C under off', Co, Bo), ('G under off', Go, Bo)):
                    if not np.array_equal(a, b):
                        die(f'{window} tick {p["tick"]}: {word} is not the game as it is on a tick the rules\' crank does not spin')
                continue
            kn = (p['knucklePx']['px'] - box[0], p['knucklePx']['py'] - box[1])
            gr = (p['gripPx']['px'] - box[0], p['gripPx']['py'] - box[1])
            cC, cG, cCo, cGo, cW = change(C, B), change(G, B), change(Co, Bo), change(Go, Bo), change(W, B)
            # THEY DIFFER
            if not cC or not cG or np.array_equal(C, G) or not cCo or not cGo:
                die(f'{window} tick {p["tick"]}: a form IS the game as it is, or C IS G')
            # ONE RIDE, outside its own box
            for word, c, mid, half in (('C', cC, kn, c_half), ('G', cG, gr, g_half), ('C under off', cCo, kn, steady_half), ('G under off', cGo, gr, g_half)):
                if not within(c, mid, half):
                    die(f'{window} tick {p["tick"]}: {word} changes px {c["box"]} outside {half:.1f} px of its place {mid[0]:.1f},{mid[1]:.1f}')
            # THE SIZE
            lw, lh = (cC['lit'][2] - cC['lit'][0] + 1, cC['lit'][3] - cC['lit'][1] + 1) if cC['lit'] else (0, 0)
            if lw > pack['w'] or lh > pack['h']:
                die(f'{window} tick {p["tick"]}: C\'s light is {lw}x{lh} px, larger than the piece\'s file {pack["w"]}x{pack["h"]}')
            gw, gh = cG['box'][2] - cG['box'][0] + 1, cG['box'][3] - cG['box'][1] + 1
            # THE PLACE
            ys, xs = np.nonzero(np.abs(W.astype(np.int32) - B.astype(np.int32)).sum(2) >= STRONG)
            near = float(np.hypot(xs + 0.5 - cG['mx'], ys + 0.5 - cG['my']).min()) if len(xs) else None
            into = p['spent'] % g0['everyTicks']
            row = {'window_tick': p['tick'] - first, 'frame_of_the_bow': p['frameShown'], 'health_fell': p['hpFell'] or 0, 'twinkle_alive': into < g0['lifeTicks'],
                   'C': {'px': cC['px'], 'most_of_765': cC['most'], 'light_px': [lw, lh], 'middle_from_the_knuckle_px': round(float(np.hypot(cC['mx'] - kn[0], cC['my'] - kn[1])), 2)},
                   'G': {'px': cG['px'], 'most_of_765': cG['most'], 'box_px': [gw, gh], 'middle_from_the_grip_px': round(float(np.hypot(cG['mx'] - gr[0], cG['my'] - gr[1])), 2),
                         'middle_from_the_nearest_px_of_the_handle_as_drawn': None if near is None else round(near, 2), 'grip_from_the_knuckle_px': round(float(np.hypot(gr[0] - kn[0], gr[1] - kn[1])), 1)},
                   'C_under_off': {'px': cCo['px'], 'most_of_765': cCo['most']}, 'G_under_off': {'px': cGo['px'], 'most_of_765': cGo['most']},
                   'twin_px_strongly_off': int(len(xs)), 'knuckle_in_the_cut': [round(kn[0], 1), round(kn[1], 1)], 'grip_in_the_cut': [round(gr[0], 1), round(gr[1], 1)],
                   'feet_in_the_cut': [round(p['feetPx']['px'] - box[0], 1), round(p['feetPx']['py'] - box[1], 1)]}
            off_rows += 1
            off_same += int(np.array_equal(G.astype(np.int32) - B, Go.astype(np.int32) - Bo))
            m['rows'].append(row)
        R = m['rows']
        tw = [r for r in R if r['twinkle_alive']]
        m['summary'] = {
            'C_px_that_differ_least_and_most': [min(r['C']['px'] for r in R), max(r['C']['px'] for r in R)], 'G_px_that_differ_least_and_most': [min(r['G']['px'] for r in R), max(r['G']['px'] for r in R)],
            'C_middle_from_the_knuckle_px_most': max(r['C']['middle_from_the_knuckle_px'] for r in R), 'G_middle_from_the_grip_px_most': max(r['G']['middle_from_the_grip_px'] for r in R),
            'G_middle_from_the_nearest_px_of_the_handle_as_drawn_most': max((r['G']['middle_from_the_nearest_px_of_the_handle_as_drawn'] or 0) for r in R),
            'ticks_the_twin_shows_no_handle_px': sum(1 for r in R if r['twin_px_strongly_off'] == 0),
            'C_light_px_most': [max(r['C']['light_px'][0] for r in R), max(r['C']['light_px'][1] for r in R)], 'the_piece_file_px': [pack['w'], pack['h']],
            'G_box_px_most': [max(r['G']['box_px'][0] for r in R), max(r['G']['box_px'][1] for r in R)],
            'C_greatest_change_of_765_on_a_twinkle_and_between': [max(r['C']['most_of_765'] for r in tw), max((r['C']['most_of_765'] for r in R if not r['twinkle_alive']), default=None)],
            'G_greatest_change_of_765_least_and_most': [min(r['G']['most_of_765'] for r in R), max(r['G']['most_of_765'] for r in R)],
            'C_under_off_greatest_change_least_and_most': [min(r['C_under_off']['most_of_765'] for r in R), max(r['C_under_off']['most_of_765'] for r in R)],
            'G_under_off_changes_what_it_changes_under_on_on_ticks_of': [off_same, off_rows],
            'the_grip_from_the_knuckle_px_least_and_most': [min(r['G']['grip_from_the_knuckle_px'] for r in R), max(r['G']['grip_from_the_knuckle_px'] for r in R)],
            'frames_of_the_bow_shown_in_the_window': sorted(set(r['frame_of_the_bow'] for r in R)),
            'the_game_as_it_is_under_off_is_not_itself_under_on_on_window_ticks': scene_lights,
        }
        # the film's pane inside the cut
        shown = [p for p in P if first - LEAD <= p['tick'] <= last + TAIL]
        fx = [p['feetPx']['px'] - box[0] for p in shown]
        fy = [p['feetPx']['py'] - box[1] for p in shown]
        x0, x1 = int(np.floor(min(fx) - SIDE_L * ppl)), int(np.ceil(max(fx) + SIDE_L * ppl))
        y0, y1 = int(np.floor(min(fy) - UP_L * ppl)), int(np.ceil(max(fy) + DOWN_L * ppl))
        x0, y0, x1, y1 = max(0, x0), max(0, y0), min(box[2], x1), min(box[3], y1)
        pane = (x0, y0, (x1 - x0) // 2 * 2, (y1 - y0) // 2 * 2)
        panes = {}
        if window in RIDES:
            w2, h2 = int(RIDE_SIDE_L * ppl) // 2 * 2 * 2, int((UP_L + DOWN_L) * ppl) // 2 * 2
            for p in shown:
                px0, py0 = int(round(p['feetPx']['px'] - box[0] - w2 / 2)), int(round(p['feetPx']['py'] - box[1] - UP_L * ppl))
                if px0 < 0 or py0 < 0 or px0 + w2 > box[2] or py0 + h2 > box[3]:
                    die(f'{window} tick {p["tick"]}: the riding pane {px0},{py0},{w2},{h2} leaves the cut')
                panes[p['tick']] = (px0, py0, w2, h2)
            pane = (None, None, w2, h2)
        else:
            panes = {p['tick']: pane for p in shown}
        for r in R:
            pn = panes[first + r['window_tick']]
            for key, half in (('knuckle_in_the_cut', c_half), ('grip_in_the_cut', g_half)):
                kx, ky = r[key]
                if not (pn[0] + half <= kx <= pn[0] + pn[2] - half and pn[1] + half <= ky <= pn[1] + pn[3] - half):
                    die(f'{window} window tick {r["window_tick"]}: a form\'s box about {kx},{ky} is not inside the film\'s pane {pn}')
        m['the_film_pane_rides_with_him'] = window in RIDES
        m['pane_of_the_film_in_the_cut'] = list(pane) if window not in RIDES else {'size': [pane[2], pane[3]], 'first': list(panes[shown[0]['tick']]), 'last': list(panes[shown[-1]['tick']])}
        measures['windows'][window] = m
        films[window] = (pic, P, first, last, pane, box, {r['window_tick']: r for r in R}, ppl, panes)
        print(f'{window}: proved on {len(P)} ticks, the window {first} to {last}; hits {[(h["window_tick"], h["health_fell"]) for h in hits]}; pane {pane}; {json.dumps(m["summary"])}', flush=True)
    PROOF.mkdir(exist_ok=True)
    if os.environ.get('DK_PROVE_ONLY'):
        (PROOF / 'crank-glint-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
        return

    # THE FILM: computer (the game as it is, C, G) and upright phone (C, G), each pane cut from its window at 100 percent; Flashing on, then off
    (pw, Pw, f_w, l_w, cw_, bw, rw, kw, nw), (pp, Pp, f_p, l_p, cp_, bp, rp, kp, np_) = films['wide'], films['phoneUpright']
    cut = lambda a, c: a[c[1]:c[1] + c[3], c[0]:c[0] + c[2]]
    idx_w = [i for i, p in enumerate(Pw) if f_w - LEAD <= p['tick'] <= l_w + TAIL]
    idx_p = [i for i, p in enumerate(Pp) if f_p - LEAD <= p['tick'] <= l_p + TAIL]
    if len(idx_w) != len(idx_p):
        die('the two windows are not of one length')
    xs = [0, cw_[2] + GAP, 2 * (cw_[2] + GAP), 3 * (cw_[2] + GAP), 3 * (cw_[2] + GAP) + cp_[2] + GAP]
    FW = xs[4] + cp_[2]
    FW += FW % 2
    FH = max(cw_[3] + 22 + BAR, cp_[3] + 22)
    FH += FH % 2
    left_w = xs[3] - GAP
    MAIL.mkdir(parents=True, exist_ok=True)
    out = MAIL / f'Dusk Knight - The Quarrelmasters crank glint in a real fight with hits landing inside the window, offer C beside the grips gleam G, Flashing on then off, computer and upright phone at true size, a dev page draft - main {MAIN[:8]} - {FW}x{FH}.mp4'
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    Path('/tmp/hf').mkdir(exist_ok=True)
    raw = Path('/tmp/hf/crankfilm-lossless.mkv')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{FW}x{FH}', '-r', str(hz), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    f_lab, f_small = font(13, True), font(11)

    def wrap(d, words, fnt, width):
        lines, line = [], ''
        for wd in words.split(' '):
            if line and d.textlength(line + ' ' + wd, font=fnt) > width:
                lines.append(line)
                line = wd
            else:
                line = (line + ' ' + wd).strip()
        lines.append(line)
        return lines

    where = (f'Each pane cut from its window (1920x1080, 1179x2556) at 100 percent. The computer\'s panes stand still on the screen; the upright phone\'s ride with him (there he crosses some 400 px of the screen in the window). Level {measures["windows"]["wide"]["level"]}, the real Quarrelmaster, the page\'s rider with the Longbow. '
             f'Drafts on the dev page of {HEAD[:8]}, over main {MAIN[:8]}; nothing of them in the game.')

    def said_of(P, first, last, rows, i):
        t = P[i]['tick']
        if t < first:
            return f'tick {t}, {first - t} before the window'
        if t > last:
            return f'tick {t}, the window is over'
        hit = rows[t - first]['health_fell']
        return f'tick {t}, the window\'s tick {t - first} of {last - first + 1}' + (f', A HIT LANDS (his health falls {hit:g})' if hit else '')

    total = 0
    starts = {}
    for flash, kb, kc, kg in (('FLASHING ON', 'bare', 'C', 'G'), ('FLASHING OFF', 'bareoff', 'Coff', 'Goff')):
        heads = ['COMPUTER: the game as it is', 'COMPUTER: C, steady glint and twinkles', 'COMPUTER: G, the grip\'s gleam (paint)', 'PHONE: C, glint and twinkles', 'PHONE: G, the grip\'s gleam (paint)']
        for speed_word, times, shows in (('TRUE SPEED', 1, TRUE_TIMES), ('A QUARTER OF THE SPEED', SLOW, SLOW_TIMES)):
            for show in range(shows):
                for n, (iw, ip) in enumerate(zip(idx_w, idx_p)):
                    im = Image.new('RGB', (FW, FH), BG)
                    d = ImageDraw.Draw(im)
                    cw_i, cp_i = nw[Pw[iw]['tick']], np_[Pp[ip]['tick']]
                    panes = (cut(pw[kb][iw], cw_i), cut(pw[kc][iw], cw_i), cut(pw[kg][iw], cw_i), cut(pp[kc][ip], cp_i), cut(pp[kg][ip], cp_i))
                    for x, pc, words in zip(xs, panes, heads):
                        if d.textlength(words, font=f_small) > pc.shape[1] - 6:
                            die(f'a pane\'s head is wider than its pane: {words}')
                        d.text((x + 3, 4), words, font=f_small, fill=INK)
                        im.paste(Image.fromarray(pc), (x, 22))
                    y = cw_[3] + 22 + 8
                    d.text((10, y), f'{flash}. {speed_word}, showing {show + 1} of {shows}.' + (' (This first picture is held half a second.)' if n == 0 else ''), font=f_lab, fill=INK)
                    d.text((10, y + 20), f'Computer: {said_of(Pw, f_w, l_w, rw, iw)}.', font=f_lab, fill=INK)
                    d.text((10, y + 38), f'Upright phone: {said_of(Pp, f_p, l_p, rp, ip)}.', font=f_lab, fill=INK)
                    yy = y + 62
                    for words in wrap(d, where, f_small, left_w - 20) + wrap(d, LINE, f_small, left_w - 20):
                        d.text((10, yy), words, font=f_small, fill=DIM)
                        yy += 14
                    if yy > FH:
                        die('the words under the computer\'s panes run below the film')
                    b = im.tobytes()
                    reps = times + (HOLD if n == 0 else 0)
                    starts[(flash, speed_word, show, n)] = total
                    for _ in range(reps):
                        enc.stdin.write(b)
                    total += reps
    enc.stdin.close()
    if enc.wait() != 0:
        raw.unlink(missing_ok=True)
        die('ffmpeg (the lossless pass) failed')
    seconds = total / hz
    rate = int((CAP_B - 120_000) * 8 / seconds / 1000)
    common = ['-c:v', 'libx264', '-preset', 'veryslow', '-b:v', f'{rate}k', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
              '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an', '-x264-params', 'qcomp=1.0']
    for no in ('1', '2'):
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), *common, '-pass', no, '-passlogfile', '/tmp/hf/crankfilm-pass', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])])
        if r.returncode != 0:
            raw.unlink()
            die(f'ffmpeg pass {no} failed')
    raw.unlink()
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        die(f'the film is {size} B, over {CAP_B}')
    # THE FILM'S OWN PX AT THE FORMS: the made film is read back; at the window's ticks AT its px about the knuckle (C) and the grip (G) are set against the stills'
    dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', str(out), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    want = {}
    for window, pcs, P, first, cs, rows, idx, cols in (('wide', pw, Pw, f_w, nw, rw, idx_w, {'C': xs[1], 'G': xs[2]}), ('phoneUpright', pp, Pp, f_p, np_, rp, idx_p, {'C': xs[3], 'G': xs[4]})):
        for a in AT:
            row = rows[a]
            n = idx.index(a + first - P[0]['tick'])
            c = cs[a + first]
            for form, key in (('C', 'knuckle_in_the_cut'), ('G', 'grip_in_the_cut')):
                kx, ky = (int(round(v)) for v in row[key])
                x0, y0, x1, y1 = kx - 12, ky - 12, kx + 12, ky + 12
                srcpx = pcs[form][idx[n]][y0:y1, x0:x1].astype(np.int32)
                at = (cols[form] + x0 - c[0], 22 + y0 - c[1], cols[form] + x1 - c[0], 22 + y1 - c[1])
                want.setdefault(starts[('FLASHING ON', 'TRUE SPEED', 0, n)] + (HOLD if n == 0 else 0), []).append(('true', window, form, at, srcpx))
                want.setdefault(starts[('FLASHING ON', 'A QUARTER OF THE SPEED', 0, n)] + SLOW - 1 + (HOLD if n == 0 else 0), []).append(('quarter', window, form, at, srcpx))
    soft = {}
    for n in range(total):
        buf = dec.stdout.read(FW * FH * 3)
        if len(buf) < FW * FH * 3:
            die('the film read back is shorter than it was made')
        if n in want:
            fr = np.frombuffer(buf, np.uint8).reshape(FH, FW, 3)
            for speed, window, form, at, srcpx in want[n]:
                soft.setdefault((speed, window, form), []).append(float(np.abs(fr[at[1]:at[3], at[0]:at[2]].astype(np.int32) - srcpx).mean()))
    dec.stdout.close()
    dec.wait()
    said_soft = {f'{speed}, {window}, {form}': {'pictures': len(v), 'mean': round(sum(v) / len(v), 2), 'worst': round(max(v), 2)} for (speed, window, form), v in soft.items()}
    print('the film\'s px at the forms against the stills\' (a box of 24 px, mean of 255):', said_soft, flush=True)
    measures['film_px_at_the_forms_against_the_stills_mean_of_255'] = said_soft
    measures['film'] = {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures_a_second': hz, 'kbit_a_second_asked': rate,
                        'order': f'Flashing on, then off; under each the window {TRUE_TIMES} times at true speed, then {SLOW_TIMES} time at a quarter (each picture {SLOW} times); the first picture of each showing held {HOLD} pictures',
                        'panes': 'computer: the game as it is, C, G; upright phone: C, G'}

    # THE STRIP: each window; the game as it is, C, G, and C and G under Flashing off, at the window's ticks AT; each cut at 100 percent about the knuckle
    sizes = {w: int(round(STRIP_CUT_L * films[w][7] / 2)) * 2 for w in films}
    cell = max(sizes.values())
    left, top, gap = 150, 84, 4
    SW = left + len(AT) * (cell + gap) + 6
    rows_of = (('the game as it is', 'bare'), ('C', 'C'), ('G, the grip\'s gleam', 'G'), ('C, Flashing off', 'Coff'), ('G, Flashing off', 'Goff'))
    SH = top + sum(len(rows_of) * (s + gap) + 22 for s in sizes.values()) + 44
    strip = Image.new('RGB', (SW, SH), BG)
    d = ImageDraw.Draw(strip)
    head = 'The Quarrelmaster\'s crank glint in a real fight, picture by picture: the game as it is over offer C and the grip\'s gleam G; under Flashing on and off.'
    sub = f'Each cut at 100 percent about the handle\'s knuckle. Over each column: the window\'s tick, and where his health falls on it. Drafts on the dev page of {HEAD[:8]}, over main {MAIN[:8]}.'
    yy = 8
    for words, fnt, ink in ((head, font(13, True), INK), (sub, font(12), DIM)):
        for part in wrap(d, words, fnt, SW - 24):
            d.text((12, yy), part, font=fnt, fill=ink)
            yy += 17
    if yy > top - 16:
        die('the heads of the strip run into its first row')
    y = top
    for window, said, _ in WINDOWS:
        pcs, P, first, last, pane, box, rows, ppl, _panes = films[window]
        s = sizes[window]
        y += 18
        for c, a in enumerate(AT):
            row = rows[a]
            nearest = [h for h in measures['windows'][window]['hits_inside_the_window'] if 0 <= a - h['window_tick'] <= 3 and h['health_fell'] >= 1]
            d.text((left + c * (cell + gap), y - 14), f'tick {a}' + (f', hit {a - nearest[-1]["window_tick"]} ago' if nearest else ''), font=font(10), fill=INK)
        for what, kind in rows_of:
            d.text((8, y + 4), said, font=font(12, True), fill=INK)
            d.text((8, y + 24), what, font=font(11, True), fill=INK)
            for c, a in enumerate(AT):
                row = rows[a]
                i = a + first - P[0]['tick']
                kx, ky = row['knuckle_in_the_cut']
                x0 = int(min(max(0, round(kx - s / 2)), box[2] - s))
                y0 = int(min(max(0, round(ky - s / 2)), box[3] - s))
                strip.paste(Image.fromarray(pcs[kind][i][y0:y0 + s, x0:x0 + s]), (left + c * (cell + gap), y))
            y += s + gap
        y += 4
    yy = SH - 36
    for words in wrap(d, LINE, font(11), SW - 24):
        d.text((12, yy), words, font=font(11), fill=DIM)
        yy += 15
    name = f'Dusk Knight - The Quarrelmasters crank glint in a real fight picture by picture, the game as it is over offer C and the grips gleam G, Flashing on and off, computer and upright phone at true size, a dev page draft - main {MAIN[:8]} - {SW}x{SH}.png'
    for old in PROOF.glob('Dusk Knight - The Quarrelmasters crank glint in a real fight picture by picture*'):
        old.unlink()
    strip.save(PROOF / name, optimize=True)
    if (PROOF / name).stat().st_size > CAP_B:
        die(f'the strip is {(PROOF / name).stat().st_size} B, over the cap')
    (MAIL / name).write_bytes((PROOF / name).read_bytes())
    measures['strip'] = {'name': name, 'bytes': (PROOF / name).stat().st_size}
    (PROOF / 'crank-glint-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out.name}  {size} B  {seconds:.2f} s')
    print(f'{name}  {measures["strip"]["bytes"]} B')


if __name__ == '__main__':
    main()
