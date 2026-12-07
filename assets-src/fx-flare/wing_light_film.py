#!/usr/bin/env python3
"""THE WING'S LIGHT WITH THE TRUE WING PLAYING, AT THE GALLOP: ONE FILM FOR A LOOK BEFORE THE LIGHT IS WIRED (the lead's order of Dec 7, 2026, 7:55 AM MT:
"one film of the light with the true wing playing at the gallop, as my ruling of 5:29 AM asks before it is wired. Stage 2 switched on by the dev page; the
darkest floor and the palest paving; computer at true size and the upright phone; true speed, then a quarter; a few seconds.").

WHAT IS OF THE GAME and what is not: the SCENE lists the light and the GAME'S OWN PAINTER lays it (src/world/effects/mutations.ts, sweepListed: the sweep,
then the whole crescent thinning to nothing at the step the wing begins to close); the wing is the knight's painter's own on this tree. The dev page tells
the scene ONE sweep (dev.ts, flashHere `holy`) and hands the rider's painter the stage and the sweep's tick (dev.ts, wingBeat), since no ride of the page
reaches the Holy line and the rider's item has no field that says the sweep's tick. The state is not touched.

The pictures are the jobs of wing_light_film_stills.sh (out/work/wlf_<floor>_<window>_<lit|wing|none>): a floor and a window are ONE ride of three jobs:
`lit` the light and the wing, `wing` its twin (the wing alone: the light's look painted by nothing), `none` neither (no stage, no sweep). No number of the
beat is typed: wings_last_beat.py reads it from the rig. THE PACK IS SCRATCH: the wing's frames are in no pack of the game yet (wing_light_film_stills.sh).
Every still is drawn at its tick's end (still.mjs --endshare).

  python3 assets-src/fx-flare/wing_light_film.py cut <a job's folder>     for the disk alone: the job's stills cut, lossless and unscaled, to the film's pane
  DK_MAIN=<the main the tree holds> DK_HEAD=<this tree's head> [DK_LOOK=1] python3 -u assets-src/fx-flare/wing_light_film.py
    one film to out/work/mail (committed nowhere), a strip of its steps a window to proof/ and out/work/mail, proof/wing-light-film-measures.json
    (DK_LOOK=1: the measures and the strip to /tmp/wlf alone)

PROVES on the drawn pictures before it writes the film, and dies otherwise:
  - the three jobs of a pane are ONE ride (the same ticks, his place of the state and of the picture the same in every tick, the same pane cut);
  - he is AT THE GALLOP for the whole film (every tick no slower than GALLOP of the fastest);
  - before the sweep `lit` IS `wing` pixel for pixel; from the sweep's tick it is not, in ONE unbroken run of steps; at the END of the last step before the
    wing begins to close (every still stands at its tick's end) and from there on it IS its twin again: the light is nothing the instant the wing closes;
  - THE WING PLAYS: `wing` is not `none` in any tick, and the px it changes are more spread than opening and more opening than folded (means);
  - NO PICTURE IS HELD OR LEAPT: between every two stills the floor moves in the pane by about his ride of a tick (within HELD of it);
  - no two panes of a tick are equal pixel for pixel.
MEASURES on the drawn pictures, a pane: each step the px the light changes (by FOUND of 255 or more; not equal at all), the most one px is lightened, the px
lightened by SOLID or more and their mean colour, the light added; where the light's bounds lie against his point of that picture ALONG his way and ACROSS
it (0 wanted for a light that rides with him; across his way the two tips), and the changed px on either side of his way (the two feathers); the ticks he
stands white of a hit or in the hurt after it, if any (the film's bar says them).
"""
import importlib.util
import json
import math
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work'
MAIL = ROOT / 'out/work/mail'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LOOK = os.environ.get('DK_LOOK', '') == '1'
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
HZ = json.loads((ROOT / 'src/data/settings.json').read_text())['sim_step_hz']['value']   # the rules' ticks a second: the film's pictures a second at true speed
PANE = (480, 600)   # PICK of this script: a pane of the film, px of the still, about his place
PW, PH, BAR = PANE[0], PANE[1], 120
FOUND = 8        # PICK of this script (as gallop_film.py's): a pixel counts as changed where it stands this much of 255 off the twin
SOLID = 64       # PICK of this script: a pixel counts as close to solid light where it is lightened by this much of 255 or more
GALLOP = 0.9     # PICK of this script (as gallop_film.py's): at the gallop = no slower than this share of the film's fastest tick
HELD = (0.7, 1.3)   # PICK of this script: the floor's move between two stills, as a share of his ride of a tick, outside which a picture counts as held or leapt
SLOW = 4         # a quarter: each picture so many times
TRUE_TIMES, SLOW_TIMES = 3, 2   # PICKS of this script (wing_film.py's): the ride is under a second long, so it is shown so often at true speed, then so often at a quarter
STRIP_STEPS = (0, 4, 16, 28)    # PICK of this script: the steps of the strip (the lead's own of 7:55 AM: 0, 4, 16; and one near the light's end)
STRIP_CUT = (360, 440)          # PICK of this script: a cell of the strip, px of the pane, about his point
STRIP_DOWN = 10                 # PICK of this script: the cell's middle lies so many px below his point
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)
PANES = [('d', 'wide', 'COMPUTER, the darkest floor'), ('p', 'wide', 'COMPUTER, the palest paving'),
         ('d', 'phoneUpright', 'UPRIGHT PHONE, the darkest floor'), ('p', 'phoneUpright', 'UPRIGHT PHONE, the palest paving')]
if LOOK and os.environ.get('DK_FLOORS'):   # a look alone: the panes of the floors named
    PANES = [p for p in PANES if p[0] in os.environ['DK_FLOORS']]
FLOOR = {'d': 'the darkest floor of land 1 (level 1.1)', 'p': 'the palest paving of land 1 (level 1.5)'}


def die(msg):
    sys.exit(f'wing_light_film.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def cut(out):
    """For the disk alone: every still of the job cut, lossless and unscaled, to the film's pane: a box that stands still in the window, about the middle of
    his places over the job's stills (read from the stills' own facts)."""
    out = Path(out)
    for jf in sorted(out.glob('FACTS-*.json')):
        j = json.loads(jf.read_text())
        rows = [s for s in j['stills'] if 'riderAt' in s and (out / Path(s['file']).name).exists()]
        if not rows or any('cut' in s for s in rows):
            continue
        w, h = Image.open(out / Path(rows[0]['file']).name).size
        xs, ys = [s['riderAt']['px'] for s in rows], [s['riderAt']['py'] for s in rows]
        l = int(min(max(round((min(xs) + max(xs)) / 2 - PANE[0] / 2), 0), w - PANE[0]))
        t = int(min(max(round((min(ys) + max(ys)) / 2 - PANE[1] / 2) - int(os.environ.get('WLF_UP', '0')), 0), h - PANE[1]))   # WLF_UP: the box so many px higher (the stills script's pick, said there)
        box = (l, t, l + PANE[0], t + PANE[1])
        for s in rows:
            f = out / Path(s['file']).name
            im = Image.open(f)
            s['window_px'] = list(im.size)
            im.convert('RGB').crop(box).save(f, optimize=True)
            s['cut'] = list(box)
        jf.write_text(json.dumps(j, indent=1))


def load(job):
    """A job's stills by tick: the facts and the picture (the film's pane)."""
    out = WORK / job
    stills = {}
    for jf in sorted(out.glob('FACTS-*.json')):
        for s in json.loads(jf.read_text())['stills']:
            f = out / Path(s['file']).name
            if 'riderAt' not in s or not f.exists():
                continue
            if 'cut' not in s:
                die(f'{job}: the still of tick {s["tick"]} is not cut to the film\'s pane')
            im = Image.open(f)
            if im.size != PANE:
                die(f'{job}: the still of tick {s["tick"]} is {im.size}')
            stills[s['tick']] = (s, np.asarray(im.convert('RGB')).astype(np.int16))
    if not stills:
        die(f'{job}: no stills')
    return stills


def main():
    if not (MAIN and HEAD):
        die('DK_MAIN and DK_HEAD are to be given')
    spec = importlib.util.spec_from_file_location('wings_last_beat', HERE / 'wings_last_beat.py')
    B = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(B)
    beat = B.beat_of(str(ROOT / 'src/world/rider/rig.json'))
    steps, spread, close = beat['steps'], beat['spread'], beat['close']
    stage = json.loads((ROOT / 'src/world/rider/rig.json').read_text())['wing']['fromStage']

    def state(age):   # the knight painter's rule (wingState), by the beat read by name
        if age < 0 or age >= steps:
            return beat['rest']
        return 'spread' if spread <= age < close else 'opening'

    panes, ticks, at = [], None, None
    for fl, win, title in PANES:
        name = f'{title}'
        jobs = {k: load(f'wlf_{fl}_{win}_{k}') for k in ('lit', 'wing', 'none')}
        tk = sorted(jobs['lit'])
        if ticks is None:
            ticks = tk
        if tk != ticks or any(sorted(jobs[k]) != ticks for k in jobs):
            die(f'{name}: the jobs do not hold the same ticks')
        if ticks != list(range(ticks[0], ticks[-1] + 1)):
            die('the ticks are not one a step')
        said = jobs['lit'][ticks[0]][0]
        if at is None:
            at = said['wingBeat']['at']
        if said['wingBeat']['at'] != at or jobs['wing'][ticks[0]][0]['wingBeat']['at'] != at or 'wingBeat' in jobs['none'][ticks[0]][0]:
            die(f'{name}: the jobs do not tell the sweep at one tick, or the job of neither tells one')
        if said['wingBeat']['word'] != f'{beat.get("word", "holy")}{stage}' and not said['wingBeat']['word'].endswith(str(stage)):
            die(f'{name}: the stage told is not the rig\'s ({said["wingBeat"]["word"]})')
        if not (ticks[0] < at and ticks[-1] >= at + steps):
            die('the film does not hold the tick before the sweep and the beat whole')
        box = said['cut']
        place = {}
        for t in ticks:
            r = jobs['lit'][t][0]['riderAt']
            for k in jobs:
                q = jobs[k][t][0]['riderAt']
                if (q['x'], q['y'], q['px'], q['py']) != (r['x'], r['y'], r['px'], r['py']) or jobs[k][t][0]['cut'] != box:
                    die(f'{name}: {k}: his place or the cut at tick {t} is not lit\'s: not one ride')
            place[t] = r
        px_per_l = place[ticks[0]]['pxPerL']
        speed = [math.hypot(place[t]['x'] - place[t - 1]['x'], place[t]['y'] - place[t - 1]['y']) for t in ticks[1:]]
        if min(speed) < GALLOP * max(speed):
            die(f'{name}: he is not at the gallop for the whole film: the slowest tick {min(speed):.4f} L, the fastest {max(speed):.4f} L')
        him = {t: (place[t]['px'] - box[0], place[t]['py'] - box[1]) for t in ticks}
        for t in ticks:
            if not (0 <= him[t][0] < PW and 0 <= him[t][1] < PH):
                die(f'{name}: his point of tick {t} is outside the pane')
        # his way on each tick, in the picture's own directions (the world's x to the right, its y down, as the page's camera lays it): his move of that tick
        # by the state, one unit of length (the first tick: the second's)
        ways = {}
        for t in ticks[1:]:
            wx, wy = place[t]['x'] - place[t - 1]['x'], place[t]['y'] - place[t - 1]['y']
            ways[t] = (wx / math.hypot(wx, wy), wy / math.hypot(wx, wy))
        ways[ticks[0]] = ways[ticks[1]]
        turned = max(abs(math.degrees(math.atan2(ways[t][0] * ways[t - 1][1] - ways[t][1] * ways[t - 1][0], ways[t][0] * ways[t - 1][0] + ways[t][1] * ways[t - 1][1]))) for t in ticks[1:])
        whole_turn = abs(math.degrees(math.atan2(ways[ticks[-1]][0] * ways[ticks[0]][1] - ways[ticks[-1]][1] * ways[ticks[0]][0], ways[ticks[-1]][0] * ways[ticks[0]][0] + ways[ticks[-1]][1] * ways[ticks[0]][1])))
        hurt = {t: jobs['lit'][t][0]['riderHurt'] for t in ticks}
        white = [t for t in ticks if hurt[t]['hitAt'] is not None and (hurt[t]['flags'] & 1)]
        hurting = [t for t in ticks if hurt[t]['hitAt'] is not None and hurt[t]['hitAt'] <= t < (hurt[t]['endAt'] or t)]

        rows, lit = [], []
        for t in ticks:
            a, b = jobs['lit'][t][1], jobs['wing'][t][1]
            d = a - b
            unequal = np.abs(d).max(axis=2) > 0
            mask = np.abs(d).max(axis=2) >= FOUND
            rise = np.clip(d, 0, None)
            solid = rise.max(axis=2) >= SOLID
            age = t - at
            way = ways[t]
            if age < 0 and unequal.any():
                die(f'{name}: before the sweep (tick {t}) the job is not its twin pixel for pixel ({int(unequal.sum())} px)')
            row = {'tick': t, 'step': age, 'wing_state_by_his_rule': state(age), 'px_changed': int(mask.sum()), 'px_not_equal': int(unequal.sum()),
                   'most_one_px_is_lightened': int(rise.max()), 'px_darkened': int((d.sum(axis=2) < 0).sum()), 'light_added': int(rise.sum()),
                   'px_lightened_by_SOLID_or_more': int(solid.sum()),
                   'their_mean_colour': [int(round(v)) for v in a[solid].mean(axis=0)] if solid.any() else None,
                   'his_way_in_the_picture': [round(way[0], 3), round(way[1], 3)], 'he_is_white_of_a_hit': t in white, 'in_the_hurt_after_a_hit': t in hurting}
            if mask.any():
                ys, xs = np.nonzero(mask)
                al = (xs - him[t][0]) * way[0] + (ys - him[t][1]) * way[1]
                ac = -(xs - him[t][0]) * way[1] + (ys - him[t][1]) * way[0]
                if xs.min() == 0 or ys.min() == 0 or xs.max() == PW - 1 or ys.max() == PH - 1:
                    die(f'{name}: step {age}: the light reaches the pane\'s edge')
                row.update({'bounds_along_his_way_px': [round(float(al.min()), 1), round(float(al.max()), 1)],
                            'bounds_across_his_way_px': [round(float(ac.min()), 1), round(float(ac.max()), 1)],
                            'tips_across_his_way_half_their_difference_px': round(abs(float(ac.min() + ac.max())) / 2, 1),
                            'px_changed_on_either_side_of_his_way': [int((ac < 0).sum()), int((ac >= 0).sum())],
                            'box_in_the_picture_px': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]})
            rows.append(row)
            if unequal.any():
                lit.append(age)
        if not lit or lit != list(range(0, lit[-1] + 1)):
            die(f'{name}: the light is not one unbroken run of steps from the sweep\'s: {lit}')
        # every still stands at its tick's END: the end of step close - 1 is the instant the wing begins to close, where the listing's `t` is 1 and the light nothing
        if lit[-1] != close - 2:
            die(f'{name}: the light is lit to the end of step {lit[-1]}, not to the end of step {close - 2} (nothing at the end of step {close - 1}, the instant the wing begins to close)')

        by_state = {}
        for t in ticks:
            dw = np.abs(jobs['wing'][t][1] - jobs['none'][t][1]).max(axis=2)
            if not (dw > 0).any():
                die(f'{name}: the wing is not drawn at tick {t}: the job of the wing alone equals the job of neither')
            by_state.setdefault(state(t - at), []).append(int((dw >= FOUND).sum()))
        if set(by_state) != {'folded', 'opening', 'spread'}:
            die(f'{name}: the film does not hold the three states of the wing: {sorted(by_state)}')
        means = {k: round(sum(v) / len(v), 1) for k, v in by_state.items()}
        if not (means['spread'] > means['opening'] > means['folded']):
            die(f'{name}: the wing\'s drawn px do not grow from folded to opening to spread: {means}')

        # NO PICTURE IS HELD: between every two stills one tick apart the floor moves in the pane (the camera rides with him), by about his ride of a tick: read
        # from the lowest strip of the twin's pictures (the light painted by nothing), the shift at which the strip best lies on the next still's
        gray = {t: jobs['wing'][t][1].sum(axis=2)[PH - 130:PH - 10, 20:PW - 20] for t in ticks}
        moves = []
        for t in ticks[:-1]:
            # a hit shakes the camera (the build team's): a pair of stills with a tick on which he stands white of a hit, or in the hurt after it, is left out
            if t in white or t + 1 in white or t in hurting or t + 1 in hurting:
                continue
            a0 = gray[t][10:-10, 14:-14]
            best = min(((float(np.abs(a0 - np.roll(np.roll(gray[t + 1], dx, 1), dy, 0)[10:-10, 14:-14]).mean()), dx, dy) for dx in range(-13, 14) for dy in range(-9, 10)))
            # where the camera is held at the level's edge (the paving's lower wall) HE moves in the pane and the floor moves the less: his ride over the floor
            # is his move in the pane less the floor's, and it is that which must be about his ride of a tick
            moves.append(math.hypot(him[t + 1][0] - him[t][0] + best[1], him[t + 1][1] - him[t][1] + best[2]))
        rode = max(speed) * px_per_l
        if min(moves) < HELD[0] * rode or max(moves) > HELD[1] * rode:
            die(f'{name}: he does not ride evenly over the floor between the stills: {min(moves):.1f} to {max(moves):.1f} px a tick against his ride of {rode:.1f}: a held or a leapt picture')
        drift = max(math.hypot(him[t][0] - him[ticks[0]][0], him[t][1] - him[ticks[0]][1]) for t in ticks)

        life = [r for r in rows if 0 <= r['step'] <= lit[-1]]
        strongest = max(life, key=lambda r: r['light_added'])
        after = [r for r in life if r['step'] >= strongest['step']]
        rises = [r['step'] for p, r in zip(after, after[1:]) if r['light_added'] > p['light_added']]
        tips = [r['tips_across_his_way_half_their_difference_px'] for r in after if 'tips_across_his_way_half_their_difference_px' in r and r['px_lightened_by_SOLID_or_more'] > 0 and r['tick'] not in white and r['tick'] not in hurting]   # read while some px is still lightened by SOLID or more: a thinner light falls under FOUND in places on the paving, and a tip not found is no place of the light
        panes.append({'floor': fl, 'window': win, 'title': title, 'jobs': jobs, 'him': him, 'box': box, 'white': white, 'hurting': hurting, 'rows': rows,
                      'measures': {'floor': FLOOR[fl], 'window': win, 'window_px': said['window_px'], 'pane_cut_of_the_window': box, 'px_per_L': px_per_l,
                                   'his_way_in_the_picture_at_the_sweep_and_at_the_last_tick': [[round(v, 3) for v in ways[at]], [round(v, 3) for v in ways[ticks[-1]]]],
                                   'he_turns_deg_the_most_in_one_tick_and_from_the_first_tick_to_the_last': [round(turned, 1), round(whole_turn, 1)], 'L_a_tick_slowest_and_fastest': [round(min(speed), 4), round(max(speed), 4)],
                                   'px_a_tick_fastest': round(max(speed) * px_per_l, 2), 'he_rides_over_the_floor_px_a_tick_least_and_most_read_from_the_stills': [round(min(moves), 1), round(max(moves), 1)], 'he_moves_in_the_pane_px_the_most_from_the_first_still': round(drift, 1), 'he_stands_white_of_a_hit_at_ticks': white,
                                   'the_hurt_after_it_at_ticks': [hurting[0], hurting[-1]] if hurting else [],
                                   'lit_steps': [lit[0], lit[-1]], 'the_strongest_step': strongest['step'], 'px_changed_most': max(r['px_changed'] for r in rows),
                                   'steps_after_the_strongest_on_which_the_light_added_rises': rises,
                                   'tips_across_his_way_half_their_difference_px_least_and_most_from_the_strongest_step_while_some_px_is_lightened_by_SOLID_or_more': [min(tips), max(tips)] if tips else None,
                                   'the_wing_px_changed_mean_by_state': means,
                                   'the_wing_px_changed_least_and_most_by_state': {k: [min(v), max(v)] for k, v in by_state.items()},
                                   'rideAs': said.get('rideAs'), 'each_step': rows}})
    for t in ticks:
        for i in range(len(panes)):
            for k in range(i + 1, len(panes)):
                if np.array_equal(panes[i]['jobs']['lit'][t][1], panes[k]['jobs']['lit'][t][1]):
                    die(f'tick {t}: the panes {panes[i]["title"]} and {panes[k]["title"]} are equal pixel for pixel')

    measures = {'main': MAIN, 'head': HEAD, 'ticks': [ticks[0], ticks[-1]], 'the_sweep_told_at_tick': at, 'the_stage_told': stage,
                'the_beat_by_name': {'steps': steps, 'spread_from': spread, 'closing_from': close, 'cue': beat['cue']},
                'picks': {'PANE': list(PANE), 'FOUND': FOUND, 'SOLID': SOLID, 'GALLOP': GALLOP, 'STRIP_STEPS': list(STRIP_STEPS)},
                'proved': ['a pane\'s three jobs are one ride', 'at the gallop for the whole film', 'equal to the twin before the sweep',
                           'not equal to it in one unbroken run of steps from the sweep; equal to it at the end of the last step before the wing begins to close', 'the wing is drawn in every tick and grows folded, opening, spread', 'no picture is held or leapt: the floor moves by about his ride of a tick between every two stills',
                           'no two panes of a tick are equal'],
                'panes': [p['measures'] for p in panes]}
    for p in panes:
        m = p['measures']
        print(json.dumps({k: v for k, v in m.items() if k not in ('each_step', 'rideAs')}))
        for r in p['rows']:
            if r['step'] in (0, 2, 4, 8, 16, 24, 31):
                print('   ', {k: r.get(k) for k in ('step', 'px_changed', 'most_one_px_is_lightened', 'px_lightened_by_SOLID_or_more', 'their_mean_colour', 'bounds_along_his_way_px', 'bounds_across_his_way_px', 'px_changed_on_either_side_of_his_way')})

    # the strips: the steps of STRIP_STEPS, a row a pane, each cell cut about his point at 100 percent (STRIP_DOWN px lower than his point: the light's lower
    # feather reaches farther from him than his plume does); one strip a window, for the weight of the file alone
    f_lab, f_small, f_tiny = font(19, True), font(15), font(13)
    sw, sh = STRIP_CUT
    head_h = 132
    strips = []
    for win, win_word in (('wide', 'computer'), ('phoneUpright', 'upright phone')):
        mine = [p for p in panes if p['window'] == win]
        if not mine:
            continue
        strip = Image.new('RGB', (len(STRIP_STEPS) * sw, head_h + len(mine) * (sh + 22)), BG)
        d = ImageDraw.Draw(strip)
        lines = [(f'THE WING\'S LIGHT WITH THE TRUE WING PLAYING, AT THE GALLOP: the {win_word.upper()} at 100 percent', f_lab, INK),
                 (f'Columns: step {", ".join(str(x) for x in STRIP_STEPS)} of the wing\'s {steps}, steps of the film. Rows: the darkest floor and the palest paving.', f_small, INK),
                 (f'The scene lists the light, the game\'s painter lays it; the page tells one sweep and the stage {stage}. Flashing on.', f_small, DIM),
                 (f'main {MAIN[:8]} under {HEAD[:8]}. The wing\'s frames from a scratch pack (in no pack of the game yet). The film is the thing to look at.', f_small, DIM)]
        y = 8
        for words, f, ink in lines:
            if d.textlength(words, font=f) > strip.width - 16:
                die(f'a line of the strip is wider than it: {words[:60]}')
            d.text((8, y), words, font=f, fill=ink)
            y += 22
        part = LINE.split('. ')
        for words in (part[0] + '.', part[1]):
            if d.textlength(words, font=f_tiny) > strip.width - 16:
                die('the standing line is wider than the strip')
            d.text((8, y), words, font=f_tiny, fill=DIM)
            y += 15
        if y > head_h:
            die('the strip\'s head does not hold its lines')
        cells = {}
        for r, p in enumerate(mine):
            for c, st in enumerate(STRIP_STEPS):
                t = at + st
                x, yy = p['him'][t]
                l, tp = int(min(max(round(x - sw / 2), 0), PW - sw)), int(min(max(round(yy + STRIP_DOWN - sh / 2), 0), PH - sh))
                row = next(q for q in p['rows'] if q['step'] == st)
                bx = row.get('box_in_the_picture_px')
                if bx and (bx[0] < l or bx[1] < tp or bx[2] >= l + sw or bx[3] >= tp + sh):
                    die(f'{p["title"]}: step {st}: the light leaves the strip\'s cell ({bx} against {[l, tp, l + sw, tp + sh]})')
                cell = Image.fromarray(p['jobs']['lit'][t][1].astype(np.uint8)).crop((l, tp, l + sw, tp + sh))
                cells[(r, c)] = np.asarray(cell)
                strip.paste(cell, (c * sw, head_h + r * (sh + 22) + 22))
                lab = f'{p["title"]}: step {st}'
                if d.textlength(lab, font=f_tiny) > sw - 8:
                    die(f'a label of the strip is wider than its cell: {lab}')
                d.text((c * sw + 4, head_h + r * (sh + 22) + 3), lab, font=f_tiny, fill=INK)
        keys = sorted(cells)
        for i, a_ in enumerate(keys):
            for b_ in keys[i + 1:]:
                if np.array_equal(cells[a_], cells[b_]):
                    die(f'the strip\'s cells {a_} and {b_} are equal pixel for pixel')
        strips.append((f'Dusk Knight - The wings light with the true wing playing at the gallop, four steps of the film, {win_word} at true size, '
                       f'the darkest floor and the palest paving - main {MAIN[:8]} - {strip.width}x{strip.height}.png', strip, win))
    if LOOK:
        Path('/tmp/wlf').mkdir(exist_ok=True)
        Path('/tmp/wlf/wing-light-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
        for _, strip, win in strips:
            strip.save(f'/tmp/wlf/strip_{win}.png')
        return

    # the film
    MAIL.mkdir(parents=True, exist_ok=True)
    FW, FH = len(panes) * PW, PH + BAR
    stem = (f'Dusk Knight - The wings light with the true wing playing at the gallop, the darkest floor and the palest paving, computer and upright phone at true size, '
            f'true speed three times then a quarter twice - main {MAIN[:8]} - {FW}x{FH}')
    out = MAIL / f'{stem}.mp4'
    if len(out.name.encode()) > 255:
        die(f'the film\'s name is {len(out.name.encode())} bytes, over 255')
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    Path('/tmp/wlf').mkdir(exist_ok=True)
    raw = Path('/tmp/wlf/wing_light_lossless.mkv')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{FW}x{FH}', '-r', str(HZ), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    where = (f'Each pane is cut about him at 100 percent (computer 1920x1080, upright phone 1179x2556). The scene lists the light and the game\'s painter lays it; '
             f'the dev page tells one sweep and the stage {stage}. Flashing on.')
    where2 = (f'main {MAIN[:8]} under {HEAD[:8]}. The wing is the knight painter\'s own of this tree; its frames are in no pack of the game yet and come from a scratch pack '
              f'of this tree\'s parts.')
    total = 0
    for speed_word, times, shows in (('TRUE SPEED', 1, TRUE_TIMES), ('A QUARTER OF THE SPEED', SLOW, SLOW_TIMES)):
        for show in range(shows):
            for t in ticks:
                age = t - at
                im = Image.new('RGB', (FW, FH), BG)
                d = ImageDraw.Draw(im)
                for k, p in enumerate(panes):
                    im.paste(Image.fromarray(p['jobs']['lit'][t][1].astype(np.uint8)), (k * PW, 0))
                    if k:
                        d.line([(k * PW, 0), (k * PW, PH)], fill=BG, width=2)
                    if d.textlength(p['title'], font=f_lab) > PW - 24:
                        die('a heading of the bar is wider than its pane')
                    d.text((k * PW + 12, PH + 6), p['title'], font=f_lab, fill=INK)
                if age < 0:
                    what = 'before the sweep; the wing folded'
                elif age >= steps:
                    what = f'after the wing\'s beat of {steps} steps; the wing folded'
                else:
                    what = f'step {age} of the wing\'s {steps}, the wing {state(age)}; the light {"lit" if age < close - 1 else "gone"}'
                hit = [p['title'] for p in panes if t in p['white']]
                sore = [p['title'] for p in panes if t in p['hurting'] and t not in p['white']]
                if hit:
                    what += f'; HE IS HIT (the scene\'s white): {"; ".join(hit)}'
                if sore:
                    what += f'; the hurt\'s outline: {"; ".join(sore)}'
                line = f'{speed_word}, showing {show + 1} of {shows}. Tick {t}: {what}.'
                for words in (line, where, where2, LINE):
                    if d.textlength(words, font=f_small) > FW - 24:
                        die(f'a line of the bar is wider than the film: {words[:70]}')
                rows_y = [PH + 34, PH + 55, PH + 76, PH + 97]
                if rows_y[-1] + 18 > PH + BAR:
                    die('the rows of the bar do not fit it')
                d.text((12, rows_y[0]), line, font=f_small, fill=INK)
                d.text((12, rows_y[1]), where, font=f_small, fill=DIM)
                d.text((12, rows_y[2]), where2, font=f_small, fill=DIM)
                d.text((12, rows_y[3]), LINE, font=f_small, fill=DIM)
                b = im.tobytes()
                for _ in range(times):
                    enc.stdin.write(b)
                total += times
    enc.stdin.close()
    if enc.wait() != 0:
        raw.unlink(missing_ok=True)
        die('ffmpeg (the lossless pass) failed')
    seconds = total / HZ
    rate = int((CAP_B - 120_000) * 8 / seconds / 1000)
    common = ['-c:v', 'libx264', '-preset', 'veryslow', '-b:v', f'{rate}k', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
              '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an']
    for no in ('1', '2'):
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), *common, '-pass', no, '-passlogfile', '/tmp/wlf/wing_light_pass', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])])
        if r.returncode != 0:
            raw.unlink()
            die(f'ffmpeg pass {no} failed')
    raw.unlink()
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        die(f'the film is {size} B, over {CAP_B}')
    measures['film'] = {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures_a_second': HZ, 'kbit_a_second_asked': rate,
                        'order': f'the ride {TRUE_TIMES} times at true speed, then {SLOW_TIMES} times at a quarter (each picture {SLOW} times)'}
    measures['strips'] = []
    for strip_name, strip, _ in strips:
        strip.save(HERE / 'proof' / strip_name, optimize=True)
        ssize = (HERE / 'proof' / strip_name).stat().st_size
        if ssize > CAP_B:
            (HERE / 'proof' / strip_name).unlink()
            die(f'the strip is {ssize} B, over {CAP_B}')
        (MAIL / strip_name).write_bytes((HERE / 'proof' / strip_name).read_bytes())
        measures['strips'].append({'name': strip_name, 'bytes': ssize})
        print(f'{strip_name}  {ssize} B')
    (HERE / 'proof' / 'wing-light-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out}  {size} B  {seconds:.2f} s')


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'cut':
        cut(sys.argv[2])
    else:
        main()
