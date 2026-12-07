#!/usr/bin/env python3
"""
THE OGRE'S TRIP IN MOTION: ONE FILM OF THE THREE QUICK STEPS OF WRONG FOOT BY THE GAME'S PAGE, BEFORE ANY BUILD (the lead's ruling of Dec 7, 2026,
10:39 AM MT on the sheet of the trip: "(a) YES, offer B (the kick with the dark edge colour under it) with the anchor cure, and ONE film of the three
steps by the games page before any build. What I saw: A is lost on the pale ground, B holds there; T barely reads in either window; on the upright phone
at step 3 the puff stands at his hip height, which the anchor cure must end. (b) YES, the puff always thrown to the near side."). A scratch film: it rides
in no round and is committed nowhere. NOTHING BUILT: N is a scratch of the painter (src/world/effects/ogre.ts, SHUFFLE_OFFER: offer B, each piece laid by
its frame's own anchor, the puff thrown down the screen whichever boot stepped), named on the dev page for one picture; the game names none and lays T.

THE STILLS (src/world/effects/dev/trip-film.mjs: the scene builder's own dev page and his own ride of his 38f73fcc; for EVERY tick of the film the same
ride again from its start to that tick; four pictures cut from the window at 100 percent in one box that stands still on the screen: the game as it is
(T), the twin (the puffs held aside), N, and M (N laid by the frame's middle: for the measure of what the anchor cure alone moves, not shown)):
  node src/world/effects/dev/trip-film.mjs --window wide --box 560,360
  node src/world/effects/dev/trip-film.mjs --window phoneUpright --box 420,480 --at 440,1296
    (the two at once, never beside a tsc or a packer; about 50 minutes: his page gives no single step of that ride, so each of the 58 ticks is a ride)
  DK_MAIN=<the landed main under the tree> DK_HEAD=<this tree's head> python3 -u assets-src/fx-ogre/trip_film.py     (DK_PROVE_ONLY=1: no film, no strip)

WHAT THE SCRIPT PROVES before it makes the film, ON THE DRAWN PICTURES ALONE, for each window (it stops where one fails):
  THE CUT        the first tick's cut is the whole window's own px in that box, pixel for pixel
  ONE RIDE       the pictures are one tick after another; on every tick the scene lists no puff, T, N and M ARE the twin, pixel for pixel; and outside FAR
                 radii of his about his ground point every picture IS its twin on every tick
  HE IS IN IT    on every tick the Ogre's ground point lies inside the film's pane, MARGIN px from its sides, and no px that differs lies outside the pane
  THEY DIFFER    on every tick a listed puff is younger than WHOLE of its life, N is not the twin and N is not T
  THE NEAR SIDE  on every such tick the middle of the change N makes against the twin (every px that differs, weighted by its change) lies DOWN the
                 screen from his ground point
  THE CURE       on every such tick N is not M
SAID, not held, tick by tick and for each step: where the middle of T's and of N's change lies from his ground point (px and his radii), how high up the
screen the highest px that differs lies (his radii above his ground point: the lead's "hip height"), how far N's middle lies from M's (what the anchor
cure alone moves), the px that differ and their mean change; how far the middle moves from one step to the next; when each step falls.
SAID of the film itself, read back after it is made: at the ticks AT ticks after each step, how far the film's own px inside N's differing box stand from
the still's (mean of the three colours, of 255). The film is an encoded picture under the cap of 3,000,000 B and is SOFTER than the game; the strip is
the stills' own px.
It writes proof/trip-film-measures.json and, in out/work/mail, the film and one strip of stills at 100 percent (the strip is committed under proof/).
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
STILLS = Path(os.environ.get('DK_STILLS', str(WORK / 'tripfilm')))
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
WINDOWS = [('wide', 'computer'), ('phoneUpright', 'upright phone')]
# PICK of this script: the part of each window's cut the film shows (w, h; set about his ground point by ABOUT, held inside the cut), so that the film's px
# are fewer and the encoder keeps them sharper under the cap. The pane STANDS STILL on the screen, as the player's window does. The upright phone's is its
# whole cut: there the camera rides with the knight, who rides round the Ogre, so the Ogre swings round the knight on the screen
PANE_SIZE = {'wide': (440, 300), 'phoneUpright': (420, 480)}
ABOUT = 0.7     # PICK: his ground point on the film's first tick stands this share of the pane's height from its top (on the computer he walks up the screen as he steps)
MARGIN = 30     # PICK: so far the Ogre's ground point stays from the pane's sides
FAR = 4.0       # PICK (as the sheet's): radii of his about his ground point outside which a picture must be its twin
WHOLE = 0.75    # PICK: a listed puff younger than this share of its life must be seen (N is whole for half its life and thinned to nothing by its end)
AT = (2, 6, 10) # PICK: ticks after a step at which the strip shows it and the film's softness is read
HOLD = 30       # PICK: pictures the first picture of a showing is held (half a second), so that the eye stands on the place before the steps fall
TRUE_TIMES, SLOW, SLOW_TIMES = 2, 4, 1   # PICK: the three steps twice at true speed (they last a little over a second), then once at a quarter (each picture four times)
BAR = 96
GAP = 6
CAP_B = 3_000_000
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'trip_film.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def change(a, b):
    """Every px of a that is not b's: how many, their box, the middle weighted by the change, the mean change (sum of the three colours)."""
    d = np.abs(a.astype(np.int32) - b.astype(np.int32)).sum(2)
    ys, xs = np.nonzero(d)
    if not len(xs):
        return None
    w = d[ys, xs].astype(np.float64)
    return {'px': int(len(xs)), 'box': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], 'mx': float((xs * w).sum() / w.sum()), 'my': float((ys * w).sum() / w.sum()),
            'mean': float(w.mean())}


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD are wanted')
    settings = json.loads((ROOT / 'src/data/settings.json').read_text())
    measures = {'main': MAIN, 'head': HEAD, 'picks': {'margin_px': MARGIN, 'far_radii': FAR, 'whole_share_of_the_life': WHOLE, 'ticks_after_a_step_shown': list(AT)}, 'windows': {}}
    films = {}
    for window, said in WINDOWS:
        D = STILLS / window
        facts = json.loads((D / 'facts.json').read_text())
        box, ticks, steps = facts['box'], facts['ticks'], facts['steps']
        first = ticks[0]['tick']
        if [t['tick'] for t in ticks] != list(range(facts['from'], facts['to'] + 1)):
            die(f'{window}: the pictures are not one tick after another from {facts["from"]} to {facts["to"]} (the stills are not all made)')
        T = [load(D / f'asitis-{t["n"]}.png') for t in ticks]
        W = [load(D / f'twin-{t["n"]}.png') for t in ticks]
        N = [load(D / f'N-{t["n"]}.png') for t in ticks]
        M = [load(D / f'M-{t["n"]}.png') for t in ticks]
        # THE CUT
        whole = load(D / 'whole-asitis-0000.png')
        if whole.shape[1] != facts['width'] or whole.shape[0] != facts['height']:
            die(f'{window}: the whole picture is not the window\'s size')
        if not np.array_equal(whole[box[1]:box[1] + box[3], box[0]:box[0] + box[2]], T[0]):
            die(f'{window}: the first cut is not the whole picture\'s px in its box')
        # the film's pane inside the cut, about his ground point on the first tick
        pw, ph = PANE_SIZE[window]
        gx0, gy0 = ticks[0]['ogreX'] - box[0], ticks[0]['ogreY'] - box[1]
        pane = (int(min(max(0, round(gx0 - pw / 2)), box[2] - pw)), int(min(max(0, round(gy0 - ph * ABOUT)), box[3] - ph)), pw, ph)
        life = None
        m = {'said': said, 'size': [facts['width'], facts['height']], 'level': facts['level'], 'ride': facts['ride'], 'seed': facts['seed'], 'box': box, 'pane_of_the_film_in_the_cut': list(pane),
             'ticks': [first, ticks[-1]['tick']], 'steps_fall_on_ticks': steps, 'ticks_between_the_steps': [steps[i + 1] - steps[i] for i in range(len(steps) - 1)],
             'the_rider_taken_over_at_tick': facts['his']['takenAt'], 'px_per_L': ticks[0]['pxPerL'], 'cut_equals_the_whole_window': True, 'rows': []}
        seen_last = {}
        for i, t in enumerate(ticks):
            r_px = t['ogreR'] * t['pxPerL']
            gx, gy = t['ogreX'] - box[0], t['ogreY'] - box[1]
            # HE IS IN IT
            if not (pane[0] + MARGIN <= gx <= pane[0] + pane[2] - MARGIN and pane[1] + MARGIN <= gy <= pane[1] + pane[3] - MARGIN):
                die(f'{window} tick {t["tick"]}: the Ogre\'s ground point {gx:.0f},{gy:.0f} is not {MARGIN} px inside the pane {pane} of the cut')
            listed = [int(s) for s in str(t['since']).split()] if t['puffs'] else []
            for s in listed:
                seen_last[s] = t['tick']
            row = {'tick': t['tick'], 'puffs_listed_of_the_steps': listed, 'his_ground_point_in_the_cut': [round(gx, 1), round(gy, 1)], 'his_radius_px': round(r_px, 2), 'pose': t['pose']}
            cT, cN, cM = change(T[i], W[i]), change(N[i], W[i]), change(M[i], W[i])
            # ONE RIDE
            if not listed and (cT or cN or cM):
                die(f'{window} tick {t["tick"]}: the scene lists no puff and a picture is not the twin')
            yy, xx = np.mgrid[0:box[3], 0:box[2]]
            far = np.hypot(xx - gx, yy - gy) > FAR * r_px
            for word, pic in (('T', T[i]), ('N', N[i]), ('M', M[i])):
                if not np.array_equal(pic[far], W[i][far]):
                    die(f'{window} tick {t["tick"]}: {word} is not the twin outside {FAR} radii of his')
            for word, c in (('T', cT), ('N', cN), ('M', cM)):
                if not c:
                    continue
                x0, y0, x1, y1 = c['box']
                if x0 < pane[0] or x1 >= pane[0] + pane[2] or y0 < pane[1] or y1 >= pane[1] + pane[3]:
                    die(f'{window} tick {t["tick"]}: a px of {word} differs outside the film\'s pane')
                row[word] = {'differing_px': c['px'], 'mean_change_of_765': round(c['mean'], 1), 'box_in_the_cut': c['box'],
                             'middle_from_his_ground_point_px': [round(c['mx'] - gx, 1), round(c['my'] - gy, 1)],
                             'middle_from_his_ground_point_radii': [round((c['mx'] - gx) / r_px, 2), round((c['my'] - gy) / r_px, 2)],
                             'highest_px_above_his_ground_point_radii': round((gy - c['box'][1]) / r_px, 2)}
            if cN and cM:
                row['N_middle_from_M_middle_px'] = [round(cN['mx'] - cM['mx'], 2), round(cN['my'] - cM['my'], 2)]
            m['rows'].append(row)
        # the life of a puff, read from the pictures' own facts: a step is listed from its tick to its last (the scene's cue)
        lives = {s: seen_last[s] - s + 1 for s in steps if s in seen_last}
        if sorted(lives) != sorted(steps):
            die(f'{window}: not every step is listed in the film: {sorted(lives)} of {steps}')
        life = max(lives.values())
        m['a_step_is_listed_ticks'] = lives
        # THEY DIFFER, THE NEAR SIDE, THE CURE
        held = 0
        for i, row in enumerate(m['rows']):
            young = [s for s in row['puffs_listed_of_the_steps'] if (row['tick'] - s) < WHOLE * life]
            if not young:
                continue
            held += 1
            if 'N' not in row:
                die(f'{window} tick {row["tick"]}: a puff of {row["tick"] - min(young)} ticks is listed and N IS the twin')
            if np.array_equal(N[i], T[i]):
                die(f'{window} tick {row["tick"]}: N IS the game as it is')
            if row['N']['middle_from_his_ground_point_px'][1] <= 0:
                die(f'{window} tick {row["tick"]}: the middle of N lies {row["N"]["middle_from_his_ground_point_px"][1]} px from his ground point: not down the screen')
            if np.array_equal(N[i], M[i]):
                die(f'{window} tick {row["tick"]}: N IS M: the anchor cure moves nothing')
        m['ticks_held_to_differ_to_lie_on_the_near_side_and_to_show_the_cure'] = held
        # for each step: AT ticks after it
        by_tick = {row['tick']: row for row in m['rows']}
        m['steps'] = []
        for k, s in enumerate(steps):
            e = {'step': k + 1, 'tick': s, 'after': {}}
            for a in AT:
                row = by_tick[s + a]
                e['after'][str(a)] = {w: row.get(w) for w in ('T', 'N', 'M')} | {'N_middle_from_M_middle_px': row.get('N_middle_from_M_middle_px')}
            m['steps'].append(e)
        mid = lambda word, s, a=AT[1]: by_tick[s + a].get(word, {}).get('middle_from_his_ground_point_px')
        apart = {}
        for word in ('T', 'N'):
            pts = [mid(word, s) for s in steps]
            apart[word] = [round(float(np.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])), 1) if pts[i] and pts[i + 1] else None for i in range(len(pts) - 1)]
        m['middle_moves_from_one_step_to_the_next_px_at_%d_ticks_after' % AT[1]] = apart
        rowsN = [row for row in m['rows'] if 'N' in row]
        rowsT = [row for row in m['rows'] if 'T' in row]
        both = [row for row in m['rows'] if 'N_middle_from_M_middle_px' in row]
        m['summary'] = {
            'N_differs_from_tick_to_tick': [rowsN[0]['tick'], rowsN[-1]['tick']], 'T_differs_from_tick_to_tick': [rowsT[0]['tick'], rowsT[-1]['tick']] if rowsT else None,
            'N_highest_px_above_his_ground_point_radii_worst': max(row['N']['highest_px_above_his_ground_point_radii'] for row in rowsN),
            'T_highest_px_above_his_ground_point_radii_worst': max(row['T']['highest_px_above_his_ground_point_radii'] for row in rowsT) if rowsT else None,
            'N_middle_down_the_screen_radii_least_and_most': [min(row['N']['middle_from_his_ground_point_radii'][1] for row in rowsN), max(row['N']['middle_from_his_ground_point_radii'][1] for row in rowsN)],
            'T_middle_down_the_screen_radii_least_and_most': [min(row['T']['middle_from_his_ground_point_radii'][1] for row in rowsT), max(row['T']['middle_from_his_ground_point_radii'][1] for row in rowsT)] if rowsT else None,
            'the_anchor_cure_moves_the_middle_px_down_the_screen_least_mean_most': [min(r['N_middle_from_M_middle_px'][1] for r in both), round(sum(r['N_middle_from_M_middle_px'][1] for r in both) / len(both), 2), max(r['N_middle_from_M_middle_px'][1] for r in both)],
            'the_anchor_cure_moves_the_middle_px_across_least_mean_most': [min(r['N_middle_from_M_middle_px'][0] for r in both), round(sum(r['N_middle_from_M_middle_px'][0] for r in both) / len(both), 2), max(r['N_middle_from_M_middle_px'][0] for r in both)],
            'N_mean_change_of_765_most': max(row['N']['mean_change_of_765'] for row in rowsN), 'T_mean_change_of_765_most': max(row['T']['mean_change_of_765'] for row in rowsT) if rowsT else None,
        }
        measures['windows'][window] = m
        films[window] = (T, N, ticks, steps, pane, box, by_tick)
        print(f'{window}: proved on {len(ticks)} ticks ({held} held); steps {steps}; a step listed {lives}; {json.dumps(m["summary"])}', flush=True)
        print(f'{window}: apart {apart}', flush=True)
    hz = settings['sim_step_hz']['value'] if isinstance(settings.get('sim_step_hz'), dict) else settings['sim_step_hz']
    measures['ticks_a_second'] = hz
    (HERE / 'proof').mkdir(exist_ok=True)
    if os.environ.get('DK_PROVE_ONLY'):
        (HERE / 'proof' / 'trip-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
        return

    (Tw, Nw, tw, sw, cw_, bw, rw), (Tp, Np, tp, sp, cp_, bp, rp) = films['wide'], films['phoneUpright']
    if len(Tw) != len(Tp):
        die('the two windows are not of one length')
    cut = lambda a, c: a[c[1]:c[1] + c[3], c[0]:c[0] + c[2]]
    H = max(cw_[3], cp_[3])
    FW = 2 * cw_[2] + 2 * cp_[2] + 3 * GAP
    FW += FW % 2
    FH = H + 22 + BAR
    FH += FH % 2
    MAIL.mkdir(parents=True, exist_ok=True)
    out = MAIL / f'Dusk Knight - The Ogres three quick steps of Wrong Foot IN THE GAME, the kick with the dark edge thrown to the near side beside the game as it is, computer and upright phone at true size, a scratch - main {MAIN[:8]} - {FW}x{FH}.mp4'
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    Path('/tmp/hf').mkdir(exist_ok=True)
    raw = Path('/tmp/hf/trip-lossless.mkv')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{FW}x{FH}', '-r', str(hz), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    f_lab, f_small = font(14, True), font(12)
    xs = [0, cw_[2] + GAP, 2 * cw_[2] + 2 * GAP, 2 * cw_[2] + cp_[2] + 3 * GAP]
    heads = ['COMPUTER: the game as it is (T)', 'COMPUTER: N, the kick with the dark edge, near side', 'UPRIGHT PHONE: the game as it is (T)', 'UPRIGHT PHONE: N, the kick']
    where = f'Each pane cut from its window (1920x1080, 1179x2556) at 100 percent. {measures["windows"]["wide"]["level"]}, the real Ogre, a stored ride and then round him. A scratch on the game\'s dev page, nothing built. Main {MAIN[:8]} under {HEAD[:8]}.'

    def said_of(ticks, steps, i):
        t = ticks[i]['tick']
        done = [k + 1 for k, s in enumerate(steps) if s <= t]
        if not done:
            return f'tick {t}, before the first step'
        k = done[-1]
        return f'tick {t}, step {k} of {len(steps)} fell {t - steps[k - 1]} ticks ago'

    total = 0
    starts = {}
    for speed_word, times, shows in (('TRUE SPEED', 1, TRUE_TIMES), ('A QUARTER OF THE SPEED', SLOW, SLOW_TIMES)):
        for show in range(shows):
            for i in range(len(Tw)):
                im = Image.new('RGB', (FW, FH), BG)
                d = ImageDraw.Draw(im)
                for x, pic, words in zip(xs, (cut(Tw[i], cw_), cut(Nw[i], cw_), cut(Tp[i], cp_), cut(Np[i], cp_)), heads):
                    d.text((x + 4, 3), words, font=f_small, fill=INK)
                    im.paste(Image.fromarray(pic), (x, 22))
                line = f'{speed_word}, showing {show + 1} of {shows}. Computer: {said_of(tw, sw, i)}.'
                line2 = f'Upright phone: {said_of(tp, sp, i)}.' + (' (This first picture is held half a second.)' if i == 0 else '')
                for words in (line, line2, where, LINE):
                    if d.textlength(words, font=f_small) > FW - 24:
                        die(f'a line of the bar is wider than the film: {words[:60]}')
                d.text((12, H + 22 + 6), line, font=f_lab if d.textlength(line, font=f_lab) <= FW - 24 else f_small, fill=INK)
                d.text((12, H + 22 + 28), line2, font=f_lab if d.textlength(line2, font=f_lab) <= FW - 24 else f_small, fill=INK)
                d.text((12, H + 22 + 52), where, font=f_small, fill=DIM)
                d.text((12, H + 22 + 72), LINE, font=f_small, fill=DIM)
                b = im.tobytes()
                n = times + (HOLD if i == 0 else 0)
                starts[(speed_word, show, i)] = total
                for _ in range(n):
                    enc.stdin.write(b)
                total += n
    enc.stdin.close()
    if enc.wait() != 0:
        raw.unlink(missing_ok=True)
        die('ffmpeg (the lossless pass) failed')
    seconds = total / hz
    rate = int((CAP_B - 120_000) * 8 / seconds / 1000)
    common = ['-c:v', 'libx264', '-preset', 'veryslow', '-b:v', f'{rate}k', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
              '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an',
              # one strength for every picture (qcomp 1), as the hoof-dust's film of this day: by the encoder's own leaning the pictures said again took most of the
              # bytes and the ride at true speed stood softer
              '-x264-params', 'qcomp=1.0']
    for no in ('1', '2'):
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), *common, '-pass', no, '-passlogfile', '/tmp/hf/trip-pass', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])])
        if r.returncode != 0:
            raw.unlink()
            die(f'ffmpeg pass {no} failed')
    raw.unlink()
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        die(f'the film is {size} B, over {CAP_B}')
    # THE FILM'S OWN PX AT THE PUFF: the made film is read back; at AT ticks after each step its px inside N's differing box are set against the still's own
    dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', str(out), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    want = {}
    for wi, (window, frames, c, ticks, steps, rows) in enumerate((('wide', Nw, cw_, tw, sw, rw), ('phoneUpright', Np, cp_, tp, sp, rp))):
        for s in steps:
            for a in AT:
                row = rows[s + a]
                if 'N' not in row:
                    continue
                i = s + a - ticks[0]['tick']
                x0, y0, x1, y1 = row['N']['box_in_the_cut']
                at = (xs[1 + 2 * wi] + x0 - c[0], 22 + y0 - c[1], xs[1 + 2 * wi] + x1 + 1 - c[0], 22 + y1 + 1 - c[1])
                srcpx = frames[i][y0:y1 + 1, x0:x1 + 1].astype(np.int32)
                want.setdefault(starts[('TRUE SPEED', 0, i)] + (HOLD if i == 0 else 0), []).append(('true', window, at, srcpx))
                want.setdefault(starts[('A QUARTER OF THE SPEED', 0, i)] + SLOW - 1 + (HOLD if i == 0 else 0), []).append(('quarter', window, at, srcpx))
    soft = {}
    for n in range(total):
        buf = dec.stdout.read(FW * FH * 3)
        if len(buf) < FW * FH * 3:
            die('the film read back is shorter than it was made')
        if n in want:
            fr = np.frombuffer(buf, np.uint8).reshape(FH, FW, 3)
            for speed, window, at, srcpx in want[n]:
                soft.setdefault((speed, window), []).append(float(np.abs(fr[at[1]:at[3], at[0]:at[2]].astype(np.int32) - srcpx).mean()))
    dec.stdout.close()
    dec.wait()
    said_soft = {f'{speed}, {window}': {'pictures': len(v), 'mean': round(sum(v) / len(v), 2), 'worst': round(max(v), 2)} for (speed, window), v in soft.items()}
    print('the film\'s px at the puff against the stills\':', said_soft, flush=True)
    measures['film_px_at_the_puff_against_the_stills_mean_of_255'] = said_soft
    measures['film'] = {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures_a_second': hz, 'kbit_a_second_asked': rate,
                        'order': f'the steps {TRUE_TIMES} times at true speed, then {SLOW_TIMES} time at a quarter (each picture {SLOW} times); the first picture of each showing held {HOLD} pictures'}
    # THE STRIP: for each window, each step at AT ticks after it, the game as it is over N, each cut at 100 percent about his ground point
    sizes = {'wide': (176, 124), 'phoneUpright': (252, 150)}
    left, top, gap = 138, 58, 4
    cols = len(AT) * 3
    SW = left + cols * (max(s[0] for s in sizes.values()) + gap) + 6
    SH = top + sum(2 * (s[1] + gap + 14) for s in sizes.values()) + 50
    strip = Image.new('RGB', (SW, SH), BG)
    d = ImageDraw.Draw(strip)
    d.text((12, 8), 'The Ogre\'s three quick steps of Wrong Foot in the game: the game as it is (T) over N (the kick with the dark edge, thrown to the near side, laid by its anchor).', font=font(13, True), fill=INK)
    d.text((12, 28), f'Each cut at 100 percent about his ground point. Over each cut: the step and the ticks after it. Main {MAIN[:8]} under {HEAD[:8]}; a scratch on the game\'s dev page, nothing built.', font=font(12), fill=DIM)
    for words in ('The Ogre\'s three quick steps of Wrong Foot in the game: the game as it is (T) over N (the kick with the dark edge, thrown to the near side, laid by its anchor).',):
        if d.textlength(words, font=font(13, True)) > SW - 24:
            die('the strip\'s head is wider than the strip')
    y = top
    for window, said in WINDOWS:
        Tf, Nf, ticks, steps, pane, box, rows = films[window]
        cw, ch = sizes[window]
        for what, frames in (('the game as it is', Tf), ('N', Nf)):
            y += 14
            d.text((8, y + 4), said, font=font(12, True), fill=INK)
            d.text((8, y + 24), what, font=font(11, True), fill=INK)
            c = 0
            for k, s in enumerate(steps):
                for a in AT:
                    row = rows[s + a]
                    i = s + a - ticks[0]['tick']
                    gx, gy = row['his_ground_point_in_the_cut']
                    x0 = int(min(max(0, round(gx - cw / 2)), box[2] - cw))
                    y0 = int(min(max(0, round(gy - ch * 0.42)), box[3] - ch))
                    x = left + c * (max(sz[0] for sz in sizes.values()) + gap)
                    strip.paste(Image.fromarray(frames[i][y0:y0 + ch, x0:x0 + cw]), (x, y))
                    if what != 'N':
                        d.text((x, y - 13), f'step {k + 1}, {a} ticks after', font=font(10), fill=INK)
                    c += 1
            y += ch + gap
    words, line, yy = LINE.split(' '), '', SH - 38
    for wd in words:
        if d.textlength(line + ' ' + wd, font=font(11)) > SW - 24:
            d.text((12, yy), line.strip(), font=font(11), fill=DIM)
            yy += 15
            line = ''
        line += ' ' + wd
    d.text((12, yy), line.strip(), font=font(11), fill=DIM)
    name = f'Dusk Knight - The Ogres three quick steps of Wrong Foot IN THE GAME picture by picture, the game as it is over the kick with the dark edge thrown to the near side, computer and upright phone at true size, a scratch - main {MAIN[:8]} - {SW}x{SH}.png'
    for old in (HERE / 'proof').glob('Dusk Knight - The Ogres three quick steps of Wrong Foot IN THE GAME picture by picture*'):
        old.unlink()
    strip.save(HERE / 'proof' / name, optimize=True)
    if (HERE / 'proof' / name).stat().st_size > CAP_B:
        die(f'the strip is {(HERE / "proof" / name).stat().st_size} B, over the cap')
    (MAIL / name).write_bytes((HERE / 'proof' / name).read_bytes())
    measures['strip'] = {'name': name, 'bytes': (HERE / 'proof' / name).stat().st_size}
    (HERE / 'proof' / 'trip-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out.name}  {size} B  {seconds:.2f} s')
    print(f'{name}  {measures["strip"]["bytes"]} B')


if __name__ == '__main__':
    main()
