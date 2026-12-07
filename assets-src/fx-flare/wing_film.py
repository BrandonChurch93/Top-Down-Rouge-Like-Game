#!/usr/bin/env python3
"""THE WING SWEEP'S LIGHT RIDING WITH HIM UNDER THE KNIGHT'S WING, AT THE GALLOP: ONE SCRATCH FILM FOR A LOOK, NOTHING BUILT (the lead's order of
Dec 7, 2026, 3:45 AM MT: "OFFER A goes on, riding with him, ended at the step the wing begins to close. ... NOTHING IS BUILT YET: the order stands that I
see it in motion first. ... ONE film at the gallop on the darkest floor with offer A AND THE WINGS PICTURE OVER IT from that sha, true speed then a quarter,
computer; beside it the same ride as built today. Scratch, no sha of the game").

NOTHING HERE IS OF THE GAME. The pictures are the four jobs of wing_film_stills.sh (out/work/wf_today, wf_none, wf_a, wf_wing; one ride of the dev page on
the darkest floor of land 1, the wings' boxes laid by the page at one tick): the ride as built today and its twin with nothing laid; offer A with the
knight painter's wing playing its beat over it, and its twin with the wing alone. The wing is his (src/world/rider/ at f633fb0d of agent/knight-wing-back),
laid over this tree for the two last jobs alone and taken back; its frames are in a scratch pack. No number of the beat is typed: wings_last_beat.py reads it.

  python3 assets-src/fx-flare/wing_film.py cut <a job's folder>     for the disk alone: every still of the job cut, lossless and unscaled, to the film's cut
  DK_MAIN=<the main the tree holds> DK_HEAD=<this tree's head> DK_WING=<the knight painter's head> DK_RIG=<a copy of his rig.json> [DK_LOOK=1]
      python3 -u assets-src/fx-flare/wing_film.py
    one film to out/work/mail (committed nowhere) and proof/wing-film-measures.json (DK_LOOK=1: the measures and a strip to /tmp/wf alone)

PROVES on the drawn pictures before it writes the film, and dies otherwise:
  - the four jobs are one ride: the same ticks, his place of the state the same in every tick;
  - he is at the gallop for the whole film (his place moves every tick at no less than GALLOP of the film's fastest tick);
  - before the light is laid each job equals its twin pixel for pixel; from the tick it is laid each differs from its twin in one unbroken run of ticks,
    and in no tick after that run;
  - offer A's light is lit to the step before the wing begins to close and not after; the built light is lit for the scene's kept steps and one;
  - the wing is drawn: the job of the wing alone differs from the ride with nothing laid in every tick, and the px it changes are more in the spread
    than in the opening and more in the opening than folded (the states told by his rule from the tick of the sweep, read here from the drawn px).
MEASURES on the drawn pictures: where the light's changed px lie against his point of that picture, each step: the middle of their BOUNDS along his way
and across it (0 wanted for a light that rides with him; the built light is left behind by so much), from the step the light stands whole; the px the light
changes each step; the px the wing changes each step; the ticks he stands white of a hit or in the hurt after it, if any (the film's bar says them).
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
WING = os.environ.get('DK_WING', '')
RIG = os.environ.get('DK_RIG', '')
LOOK = os.environ.get('DK_LOOK', '') == '1'
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
HZ = json.loads((ROOT / 'src/data/settings.json').read_text())['sim_step_hz']['value']   # the rules' ticks a second: the film's pictures a second at true speed
CUT = (480, 228, 1440, 948)   # the film's cut of the computer's picture (left, top, right, bottom): gallop_film_compact.py's own, about where he rides at the gallop
CW, CH, BAR = CUT[2] - CUT[0], CUT[3] - CUT[1], 96
FOUND = 8        # PICK of this script (as gallop_film.py's): a pixel counts as changed where it stands this much of 255 off the twin
GALLOP = 0.9     # PICK of this script (as gallop_film.py's): at the gallop = no slower than this share of the film's fastest tick
WHOLE = 0.9      # PICK of this script: the light stands whole from the first step its px not equal reach this share of their most
SLOW = 4         # a quarter: each picture so many times
TRUE_TIMES, SLOW_TIMES = 3, 2   # PICKS of this script: the ride is under a second long, so it is shown so often at true speed, then so often at a quarter
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)
JOBS = ('wf_today', 'wf_none', 'wf_a', 'wf_wing')


def die(msg):
    sys.exit(f'wing_film.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def cut(out):
    out = Path(out)
    for jf in sorted(out.glob('FACTS-*.json')):
        j = json.loads(jf.read_text())
        for s in j['stills']:
            f = out / Path(s['file']).name
            if 'cut' in s or not f.exists():
                continue
            im = Image.open(f)
            s['window_px'] = list(im.size)
            im.convert('RGB').crop(CUT).save(f, optimize=True)
            s['cut'] = list(CUT)
        jf.write_text(json.dumps(j, indent=1))


def load(job):
    """A job's stills by tick: the facts and the picture (the film's cut)."""
    out = WORK / job
    stills = {}
    for jf in sorted(out.glob('FACTS-*.json')):
        for s in json.loads(jf.read_text())['stills']:
            f = out / Path(s['file']).name
            if 'riderAt' not in s or not f.exists():
                continue
            if s.get('cut') != list(CUT):
                die(f'{job}: the still of tick {s["tick"]} is not cut to the film\'s cut')
            im = Image.open(f)
            if im.size != (CW, CH):
                die(f'{job}: the still of tick {s["tick"]} is {im.size}')
            stills[s['tick']] = (s, np.asarray(im.convert('RGB')).astype(np.int16))
    if not stills:
        die(f'{job}: no stills')
    return stills


def changed(a, b):
    """The px that stand FOUND or more off the twin in any channel, and the px that are not equal to the twin's at all."""
    d = np.abs(a - b).max(axis=2)
    return d >= FOUND, d > 0


def middle(mask):
    ys, xs = np.nonzero(mask)
    return (float(xs.mean()), float(ys.mean())) if len(xs) else None


def main():
    if not (MAIN and HEAD and WING and RIG):
        die('DK_MAIN, DK_HEAD, DK_WING and DK_RIG are to be given')
    spec = importlib.util.spec_from_file_location('wings_last_beat', HERE / 'wings_last_beat.py')
    B = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(B)
    beat = B.beat_of(RIG)
    steps, spread, close = beat['steps'], beat['spread'], beat['close']

    def state(age):   # the knight painter's rule (wingState), by the beat read by name
        if age < 0 or age >= steps:
            return beat['rest']
        return 'spread' if spread <= age < close else 'opening'

    jobs = {j: load(j) for j in JOBS}
    ticks = sorted(jobs['wf_a'])
    for j in JOBS:
        if sorted(jobs[j]) != ticks:
            die(f'{j} holds other ticks than wf_a')
    if ticks != list(range(ticks[0], ticks[-1] + 1)):
        die('the ticks are not one a step')
    said = jobs['wf_a'][ticks[0]][0]
    at = said['wingsLast']['at']
    kept = said['wingsLast']['keptSteps']
    if jobs['wf_today'][ticks[0]][0]['wingsLast']['at'] != at or said['wingBeat']['at'] != at or jobs['wf_wing'][ticks[0]][0]['wingBeat']['at'] != at:
        die('the jobs do not lay the light and tell the sweep at one tick')
    if said['wingsLast']['way'] != 'fade' or jobs['wf_today'][ticks[0]][0]['wingsLast']['way'] != 'built' or said['wingsLast']['out'] != close or said['wingsLast']['spread'] != spread:
        die('the jobs are not offer A beside the built light, by the beat read by name')
    if 'wingsLast' in jobs['wf_none'][ticks[0]][0] or 'wingBeat' in jobs['wf_none'][ticks[0]][0] or 'wingsLast' in jobs['wf_wing'][ticks[0]][0] or 'wingBeat' in jobs['wf_today'][ticks[0]][0]:
        die('a twin lays what it should not')
    if not (ticks[0] < at and ticks[-1] >= at + steps):
        die('the film does not hold the tick before the light and the beat whole')

    # one ride; at the gallop
    place = {}
    for t in ticks:
        r = jobs['wf_a'][t][0]['riderAt']
        for j in JOBS:
            q = jobs[j][t][0]['riderAt']
            if (q['x'], q['y'], q['px'], q['py']) != (r['x'], r['y'], r['px'], r['py']):
                die(f'{j}: his place at tick {t} is not wf_a\'s: not one ride')
        place[t] = r
    px_per_l = place[ticks[0]]['pxPerL']
    speed = [math.hypot(place[t]['x'] - place[t - 1]['x'], place[t]['y'] - place[t - 1]['y']) for t in ticks[1:]]
    if min(speed) < GALLOP * max(speed):
        die(f'he is not at the gallop for the whole film: the slowest tick {min(speed):.4f} L, the fastest {max(speed):.4f} L')
    him = {t: (place[t]['px'] - CUT[0], place[t]['py'] - CUT[1]) for t in ticks}
    # his way over the film, in the picture's own directions (the world's x to the right, its y down, as the page's camera lays it): one unit of length
    wx, wy = place[ticks[-1]]['x'] - place[ticks[0]]['x'], place[ticks[-1]]['y'] - place[ticks[0]]['y']
    way = (wx / math.hypot(wx, wy), wy / math.hypot(wx, wy))
    # the ticks he stands white of a hit, and the ticks of the hurt after it: the scene's own word of his item (dev.ts, riderHurt)
    hurt = {t: jobs['wf_a'][t][0]['riderHurt'] for t in ticks}
    white = [t for t in ticks if hurt[t]['hitAt'] is not None and (hurt[t]['flags'] & 1)]
    hurting = [t for t in ticks if hurt[t]['hitAt'] is not None and hurt[t]['hitAt'] <= t < (hurt[t]['endAt'] or t)]
    for t in ticks:
        if not (0 <= him[t][0] < CW and 0 <= him[t][1] < CH):
            die(f'his point of tick {t} is outside the cut')

    def light(with_it, twin, name, last_age):
        """The light's life read from the drawn pictures of a job against its twin."""
        rows, lit = [], []
        for t in ticks:
            mask, unequal = changed(jobs[with_it][t][1], jobs[twin][t][1])
            age = t - at
            if age < 0 and unequal.any():
                die(f'{name}: before the light is laid (tick {t}) the job is not its twin pixel for pixel ({int(unequal.sum())} px)')
            m = middle(unequal)   # of EVERY px the light changes, so that a light that fades keeps its shape to its last step
            off = None if m is None else (m[0] - him[t][0], m[1] - him[t][1])
            rows.append({'tick': t, 'step': age, 'px_changed': int(mask.sum()), 'px_not_equal': int(unequal.sum()),
                         'middle_off_his_point_px': None if off is None else [round(off[0], 1), round(off[1], 1)],
                         'middle_off_his_point_along_his_way_px': None if off is None else round(off[0] * way[0] + off[1] * way[1], 1),
                         'middle_off_his_point_across_his_way_px': None if off is None else round(-off[0] * way[1] + off[1] * way[0], 1)})
            if unequal.any():
                ys, xs = np.nonzero(unequal)
                al = (xs - him[t][0]) * way[0] + (ys - him[t][1]) * way[1]
                ac = -(xs - him[t][0]) * way[1] + (ys - him[t][1]) * way[0]
                rows[-1].update({'bounds_middle_off_his_point_along_his_way_px': round(float(al.min() + al.max()) / 2, 1),
                                 'bounds_middle_off_his_point_across_his_way_px': round(float(ac.min() + ac.max()) / 2, 1),
                                 'bounds_along_his_way_px': [round(float(al.min()), 1), round(float(al.max()), 1)],
                                 'bounds_across_his_way_px': [round(float(ac.min()), 1), round(float(ac.max()), 1)]})
            if unequal.any():
                lit.append(age)
        if not lit or lit != list(range(0, lit[-1] + 1)):
            die(f'{name}: the light is not one unbroken run of steps from the step it is laid: {lit}')
        if lit[-1] != last_age:
            die(f'{name}: the light is lit to step {lit[-1]}, not to step {last_age}')
        # from the step the light stands whole (the most px not equal) to its last: how far its middle moves against him along his way (0 wanted for a
        # light that rides with him), beside how far he rides in those steps by the state
        # THE PLACE OF THE LIGHT AGAINST HIM, on the drawn px: the middle of the BOUNDS of every px the light changes, along his way and across it, off his
        # own point of that picture (0 wanted for a light that rides with him), from the first step it stands WHOLE (its px not equal reach WHOLE of their
        # most) to its last. The bounds keep their place while a light fades; the middle of its changed px (written beside) wanders as its faint ends go out.
        life = [r for r in rows if 0 <= r['step'] <= lit[-1]]
        most = max(r['px_not_equal'] for r in life)
        whole = next(r for r in life if r['px_not_equal'] >= WHOLE * most)
        since = [r for r in life if r['step'] >= whole['step']]
        along = [r['bounds_middle_off_his_point_along_his_way_px'] for r in since]
        across = [r['bounds_middle_off_his_point_across_his_way_px'] for r in since]
        rode = sum(speed[t - ticks[0] - 1] for t in range(at + whole['step'] + 1, at + lit[-1] + 1)) * px_per_l
        return {'lit_steps': [lit[0], lit[-1]], 'pictures_lit': len(lit), 'px_changed_most': max(r['px_changed'] for r in rows),
                'whole_from_step': whole['step'], 'px_not_equal_most': most,
                'bounds_middle_off_his_point_along_his_way_px': {'at_the_step_whole': along[0], 'at_its_last_step': along[-1], 'least': min(along), 'most': max(along)},
                'bounds_middle_off_his_point_across_his_way_px': {'least': min(across), 'most': max(across)},
                'its_ends_across_his_way_off_his_point_px_at_the_step_whole': whole['bounds_across_his_way_px'],
                'he_rode_in_those_steps_px': round(rode, 1), 'each_step': rows}

    a = light('wf_a', 'wf_wing', 'offer A', close - 1)
    built = light('wf_today', 'wf_none', 'the built light', kept)

    # the wing, read from the drawn px against the ride with nothing laid
    wing_rows, by_state, calm = [], {}, {}
    for t in ticks:
        mask, unequal = changed(jobs['wf_wing'][t][1], jobs['wf_none'][t][1])
        if not unequal.any():
            die(f'the wing is not drawn at tick {t}: the job of the wing alone equals the ride with nothing laid')
        m = middle(mask)
        st = state(t - at)
        by_state.setdefault(st, []).append(int(mask.sum()))
        if t not in hurting:
            calm.setdefault(st, []).append(int(mask.sum()))
        wing_rows.append({'tick': t, 'step': t - at, 'state_by_his_rule': st, 'px_changed': int(mask.sum()), 'he_is_white_of_a_hit': t in white, 'in_the_hurt_after_a_hit': t in hurting,
                          'middle_off_his_point_px': None if m is None else [round(m[0] - him[t][0], 1), round(m[1] - him[t][1], 1)]})
    if set(by_state) != {'folded', 'opening', 'spread'}:
        die(f'the film does not hold the three states of the wing: {sorted(by_state)}')
    means = {k: round(sum(v) / len(v), 1) for k, v in by_state.items()}
    if not (means['spread'] > means['opening'] > means['folded']):
        die(f'the wing\'s drawn px do not grow from folded to opening to spread: {means}')
    wing = {'px_changed_mean_by_state': means, 'px_changed_least_and_most_by_state': {k: [min(v), max(v)] for k, v in by_state.items()},
            'states_apart_on_the_drawn_px': bool(min(by_state['spread']) > max(by_state['opening']) and min(by_state['opening']) > max(by_state['folded'])),
            'outside_the_hurt_of_a_hit': {'px_changed_least_and_most_by_state': {k: [min(v), max(v)] for k, v in calm.items()},
                                          'states_apart_on_the_drawn_px': bool(set(calm) == {'folded', 'opening', 'spread'} and min(calm['spread']) > max(calm['opening']) and min(calm['opening']) > max(calm['folded']))},
            'each_step': wing_rows}

    measures = {
        'main': MAIN, 'head': HEAD, 'the_wing_of': WING, 'floor': 'the darkest floor of land 1 (level 1.1)', 'window': [1920, 1080], 'cut': list(CUT),
        'ticks': [ticks[0], ticks[-1]], 'the_light_laid_and_the_sweep_told_at_tick': at, 'px_per_L': px_per_l,
        'the_beat_by_name': {'steps': steps, 'spread_from': spread, 'closing_from': close, 'cue': beat['cue']}, 'the_scenes_kept_steps': kept,
        'one_ride': True, 'L_a_tick_slowest_and_fastest': [round(min(speed), 4), round(max(speed), 4)],
        'he_stands_white_of_a_hit_at_ticks': white, 'the_hurt_after_it_at_ticks': [hurting[0], hurting[-1]] if hurting else [],
        'px_a_tick_fastest': round(max(speed) * px_per_l, 2),
        'offer_A_against_the_wing_alone': a, 'the_built_light_against_nothing_laid': built, 'the_wing_against_nothing_laid': wing,
        'rideAs': jobs['wf_a'][ticks[0]][0].get('rideAs'),
    }
    summary = {k: (v if k != 'each_step' else '...') for k, v in a.items()}
    print(json.dumps({'offer A': summary, 'built': {k: (v if k != 'each_step' else '...') for k, v in built.items()},
                      'wing': {k: (v if k != 'each_step' else '...') for k, v in wing.items()}, 'speed': measures['L_a_tick_slowest_and_fastest'], 'px_per_L': px_per_l}, indent=1))
    if LOOK:
        Path('/tmp/wf').mkdir(exist_ok=True)
        Path('/tmp/wf/wing-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
        ages = [-1, 0, 3, kept, kept + 1, spread, spread + 10, close - 1, close, steps - 1, steps]
        strip = Image.new('RGB', (len(ages) * 480, 2 * 360))
        for k, age in enumerate(ages):
            for row, j in enumerate(('wf_a', 'wf_today')):
                im = Image.fromarray(jobs[j][at + age][1].astype(np.uint8))
                x, y = him[at + age]
                l, tp = int(min(max(x - 240, 0), CW - 480)), int(min(max(y - 200, 0), CH - 360))
                strip.paste(im.crop((l, tp, l + 480, tp + 360)), (k * 480, row * 360))
        strip.save('/tmp/wf/strip.png')
        return

    # the film
    f_lab, f_small = font(19, True), font(15)
    MAIL.mkdir(parents=True, exist_ok=True)
    stem = (f'Dusk Knight - The wing sweep\'s light riding with him under the wing, offer A beside today, at the gallop, true speed three times then a quarter twice, '
            f'computer, the darkest floor, SCRATCH - main {MAIN[:8]}, the wing of {WING[:8]} the cut before - {2 * CW}x{CH + BAR}')
    out = MAIL / f'{stem}.mp4'
    if len(out.name.encode()) > 255:
        die(f'the film\'s name is {len(out.name.encode())} bytes, over 255')
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    raw = Path('/tmp/wf/wing_lossless.mkv')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{2 * CW}x{CH + BAR}', '-r', str(HZ), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    head_l = 'OFFER A: the light rides with him, gone as the wing closes; THE WING over it'
    head_r = 'AS BUILT TODAY: the light stays where it was laid; no wing'
    where = (f'COMPUTER, the window 1920x1080, the darkest floor of land 1, cut about him at 100 percent. SCRATCH, no sha of the game: main {MAIN[:8]} under {HEAD[:8]}; '
             f'the wing of {WING[:8]}, the cut BEFORE the one ruled 4:25 AM.')
    total = 0
    for speed_word, times, shows in (('TRUE SPEED', 1, TRUE_TIMES), ('A QUARTER OF THE SPEED', SLOW, SLOW_TIMES)):
        for show in range(shows):
            for t in ticks:
                age = t - at
                im = Image.new('RGB', (2 * CW, CH + BAR), BG)
                im.paste(Image.fromarray(jobs['wf_a'][t][1].astype(np.uint8)), (0, 0))
                im.paste(Image.fromarray(jobs['wf_today'][t][1].astype(np.uint8)), (CW, 0))
                d = ImageDraw.Draw(im)
                d.line([(CW, 0), (CW, CH)], fill=BG, width=2)
                for x, head in ((12, head_l), (CW + 12, head_r)):
                    if d.textlength(head, font=f_lab) > CW - 24:
                        die('a heading of the bar is wider than its pane')
                    d.text((x, CH + 6), head, font=f_lab, fill=INK)
                if age < 0:
                    what = 'before the sweep; the wing folded'
                elif age >= steps:
                    what = f'after the wing\'s beat of {steps} steps; the wing folded'
                else:
                    la = 'lit' if age <= a['lit_steps'][1] else 'gone'
                    lb = 'lit' if age <= built['lit_steps'][1] else 'gone'
                    what = f'step {age} of the wing\'s {steps}, the wing {state(age)}; offer A\'s light {la}; the built light {lb}'
                if t in white:
                    what += '; HE IS HIT (the scene\'s white)'
                elif t in hurting:
                    what += '; the hurt\'s outline'
                line = f'{speed_word}, showing {show + 1} of {shows}. Tick {t}: {what}.'
                if d.textlength(line, font=f_small) > 2 * CW - 24:
                    die('a line of the bar is wider than the film')
                # the bar's rows, each its own line of the picture: the headings, the tick's line, where it is from, the standing line; none beside another
                for words in (where, LINE):
                    if d.textlength(words, font=f_small) > 2 * CW - 24:
                        die('a line of the bar is wider than the film')
                rows_y = [CH + 32, CH + 52, CH + 72]
                if rows_y[-1] + 18 > CH + BAR or any(y2 - y1 < 18 for y1, y2 in zip(rows_y, rows_y[1:])):
                    die('the rows of the bar do not fit it')
                d.text((12, rows_y[0]), line, font=f_small, fill=INK)
                d.text((12, rows_y[1]), where, font=f_small, fill=DIM)
                d.text((12, rows_y[2]), LINE, font=f_small, fill=DIM)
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
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), *common, '-pass', no, '-passlogfile', '/tmp/wf/wing_pass', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])])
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
    (HERE / 'proof' / 'wing-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out}  {size} B  {seconds:.2f} s')


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'cut':
        cut(sys.argv[2])
    else:
        main()
