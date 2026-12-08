#!/usr/bin/env python3
"""
THE BADGER'S HOOF-DUST AS BUILT, IN MOTION BESIDE THE GAME AS IT IS: THE ONE FILM AFTER THE BUILD (the lead's ruling of Dec 7, 2026, 11:53 AM MT on the film
of H: "(1) THE GROWTH: YES to your pick, by code, the young piece grown toward the size of the opened one over its three pictures, the root and the lower edge
kept. ... (3) ... it stands whole for seven pictures and goes out in two; ease the going over four pictures inside the same twelve. (4) BUILD IT ... Then ONE
film as before, with the growth and the eased going."). The plan: game-plan/boss-cards/LA1-borderland-keep.md l.93 and l.245. The film rides in no round and
is committed nowhere. What is filmed is the game's own painter (src/world/effects/hoof.ts, the ring of the look `hoofDust`), handed by the dev page the item
a stride would be (dev/hoof.ts, the way B), its frames those of the pack the packer made of assets-src/fx-hoof/part.json. The scene hands no such item yet.
This is kick_film.py (the film of H, kept as it was made) with the built way, and two things more proved on the drawn pictures: the growth and the going.

THE STILLS (still.mjs --hooffilm --hoofway B: ONE ride of the page a window, the real Powder-Badger of level 1.5, seed 20261202; the page's rider lets the
reins go at tick 13766, four ticks after the stride that falls on bare earth; from tick 13676 each of 130 ticks two pictures, the built kick and the game as
it is, each cut from the window at its own size; the pack made before by `node pipeline/art/pack.mjs --out /tmp/pk_with`):
  node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --packed /tmp/pk_with --halt 13766 --hooffilm 13676:130 --hoofway B --hoofbox 800,700,600,380 --out out/work/hb_w
  node src/world/effects/dev/still.mjs --windows phoneUpright (the same) --hoofbox 480,1940,400,460 --out out/work/hb_p
    (the two at once, each its own --out, never beside a tsc or a packer)
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-hoof/kick_built_film.py

WHAT THE SCRIPT PROVES before it makes the film, on the drawn pictures alone, for each window (it stops where one fails):
  THE CUT        the first tick's cut is the whole picture's own px in that box, pixel for pixel
  HE IS IN IT    on every tick the knight's place lies inside the cut, MARGIN px from its sides
  ONE RIDE       the pictures are one tick after another, and on every tick the page says no kick is laid, the built way IS the game as it is, pixel for pixel
  THEY DIFFER    on every tick the page says a WHOLE kick is laid, the built way differs from the game as it is, and no differing px lies further from the
                 root than the piece reaches (LEAVE px of leave)
  THROUGH A TELL every stride that wears a kick fell while the rules said a throw's tell was on and counted no standing tick of his
  WHEN HE STOPS  from the first tick the rules count him standing, no new stride wears a kick
  THE GROWTH     READ FROM THE DRAWN PX, not from what the page laid: of every kick, the px that differ from the game as it is span MORE on the last picture
                 of the young piece than on its first (breadth and height), no picture of the young piece spans less than the one before it by more than
                 GROW_LEAVE px, and their lowest px stays where it was against the root (EDGE_LEAVE px of leave: the picture's own smoothing, and on the
                 phone the camera rides with him)
  THE GOING      READ FROM THE DRAWN PX: of every kick, the sum of what differs falls from each picture of the thinning to the next, there are FOUR such
                 pictures, each weaker than the last whole one, and the picture after them IS the game as it is
SAID, not held: for each kick, picture by picture, which piece, how much of it the page says is left, the px that differ, the differing box's breadth and
height, the mean difference of those px (sum of the three colours), and through the going the share the sum of what differs is of the last whole picture's.
SAID of the film itself, read back after it is made: at every picture a whole kick is laid, how far the film's own px inside the kick's differing box stand
from the still's (mean of the three colours, of 255), at true speed and at a quarter. The film is an encoded picture under the cap of 3,000,000 B and is
SOFTER than the game; the strip is the stills' own px.
It writes proof/kick-built-film-measures.json and, in out/work/mail, the film and one strip of stills at 100 percent (the strip is committed under proof/).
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
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
WINDOWS = [('wide', 'computer', 'hb_w'), ('phoneUpright', 'upright phone', 'hb_p')]
WAY = 'B'
GROW_LEAVE = 2   # PICK of this script: a young picture's differing span may stand so many px under the one before it (a faint rim px falling under the eye of the count)
EDGE_LEAVE = 2.0  # PICK of this script: so far the lowest differing px of the young piece may move against the root from its first picture
# PICK of this script: the part of each window's cut the film shows (x, y, w, h inside the cut), so that the film's px are fewer and the encoder keeps them
# sharper under the cap; the knight stays MARGIN px inside it on every tick (proved)
PANE = {'wide': (0, 40, 600, 340), 'phoneUpright': (30, 36, 300, 340)}
MARGIN = 40     # PICK of this script: so far the knight's place stays from the cut's sides
LEAVE = 1.0     # PICK of this script (as the sheet's): a differing px may lie so far outside the laid box (the picture's own smoothing)
TRUE_TIMES, SLOW, SLOW_TIMES = 1, 4, 1   # PICK: the ride once at true speed, then once at a quarter (each picture four times); a second showing at true speed halves the bytes each new picture gets under the cap
BAR = 96
GAP = 6
CAP_B = 3_000_000
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'kick_built_film.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD are wanted')
    measures = {'main': MAIN, 'head': HEAD, 'way': WAY, 'margin_px': MARGIN, 'leave_px': LEAVE, 'windows': {}}
    films = {}
    for window, said, folder in WINDOWS:
        D = WORK / folder / f'hooffilm-{window}'
        facts = json.loads((WORK / folder / f'hooffilm-{window}.json').read_text())
        box, pics, life, hz = facts['box'], facts['pictures'], facts['lifeTicks'], facts['perSecond']
        first = pics[0]['tick']
        m = {'said': said, 'size': [facts['width'], facts['height']], 'box': box, 'pane_of_the_film_in_the_cut': list(PANE[window]), 'level': facts['level'], 'seed': facts['seed'], 'px_per_L': facts['pxPerL'],
             'ticks': [first, pics[-1]['tick']], 'stride_ticks': life, 'per_second': hz, 'reins_let_go_at_tick': facts['halt']}
        if [p['tick'] for p in pics] != list(range(first, first + len(pics))):
            die(f'{window}: the pictures are not one tick after another')
        # THE CUT
        whole = load(D / facts['wholeOfFirst'])
        k0 = load(D / f'{WAY}-0000.png')
        if not np.array_equal(whole[box[1]:box[1] + box[3], box[0]:box[0] + box[2]], k0):
            die(f'{window}: the first cut is not the whole picture\'s px in its box')
        m['cut_equals_the_whole_picture'] = True
        K = [load(D / f'{WAY}-{i:04d}.png') for i in range(len(pics))]
        B = [load(D / f'bare-{i:04d}.png') for i in range(len(pics))]
        # HE IS IN IT
        for p in pics:
            k = p['knight']
            pn = PANE[window]
            if not (box[0] + pn[0] + MARGIN <= k['px'] <= box[0] + pn[0] + pn[2] - MARGIN and box[1] + pn[1] + MARGIN <= k['py'] <= box[1] + pn[1] + pn[3] - MARGIN):
                die(f'{window} tick {p["tick"]}: the knight stands at {k["px"]:.0f},{k["py"]:.0f}, not {MARGIN} px inside the film\'s pane {pn} of the cut {box}')
        m['the_knight_is_inside_the_cut_on_every_tick'] = True
        strides = {}
        worst_out = 0.0
        for i, p in enumerate(pics):
            same = np.array_equal(K[i], B[i])
            kicks = [s for s in p['live'] if s.get('kick')]
            if not kicks:
                if not same:
                    die(f'{window} tick {p["tick"]}: the page lays no kick and {WAY} is not the game as it is')
                continue
            if len(kicks) > 1:
                die(f'{window} tick {p["tick"]}: two kicks are laid at once')
            s = kicks[0]
            q = s['kick']
            sx = -1 if q['side'] < 0 else 1
            d = np.abs(K[i].astype(np.int32) - B[i].astype(np.int32)).sum(2)
            ys, xs = np.nonzero(d)
            e = strides.setdefault(s['tick'], {'stride_tick': s['tick'], 'pictures': []})
            row = {'tick': p['tick'], 'drawn_ticks_after_the_stride': q['drawnAfter'], 'piece': q['frame'].split('/')[1], 'root_px_in_the_cut': [round(q['rootPx'][0] - box[0], 2), round(q['rootPx'][1] - box[1], 2)], 'left_of_it': q['left'], 'laid_wide_px': q['widePx'], 'laid_high_px': q['highPx'],
                   'differing_px': int(len(xs))}
            if q['left'] >= 1 and same:
                die(f'{window} tick {p["tick"]}: a whole kick is laid and {WAY} IS the game as it is')
            if len(xs):
                row.update({'sum_of_what_differs': int(d.sum()), 'differing_wide_px': int(xs.max() - xs.min() + 1), 'differing_high_px': int(ys.max() - ys.min() + 1), 'mean_difference_of_them': round(float(d[d > 0].mean()), 1)})
                row['differing_box_in_the_cut'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
                e['last_tick_a_px_differs'] = p['tick']
                pn = PANE[window]
                if xs.min() < pn[0] or xs.max() >= pn[0] + pn[2] or ys.min() < pn[1] or ys.max() >= pn[1] + pn[3]:
                    die(f'{window} tick {p["tick"]}: a px of the kick lies outside the film\'s pane')
            e['pictures'].append(row)
        if not strides:
            die(f'{window}: no stride wears a kick in the film')
        # THE PLACE: every differing px inside the box the page laid. The laid box is not said by the film's facts (the root alone is, picture by picture: on
        # the phone the camera rides with him and the root slides back on the screen), so it is held to the root: no differing px lies further from the root
        # than the piece is wide and high (LEAVE more), on any side.
        for e in strides.values():
            for row in e['pictures']:
                rx, ry = row['root_px_in_the_cut']
                if 'differing_box_in_the_cut' not in row:
                    continue
                x0, y0, x1, y1 = row['differing_box_in_the_cut']
                reach = max(rx - x0, x1 - rx) - row['laid_wide_px'], max(ry - y0, y1 - ry) - row['laid_high_px']
                worst_out = max(worst_out, *reach)
                if max(reach) > LEAVE:
                    die(f'{window} tick {row["tick"]}: a px differs {max(reach):.1f} px further from the root than the piece reaches')
        m['no_px_differs_further_from_the_root_than_the_piece_reaches'] = True
        # THE GROWTH and THE GOING, read from the drawn px
        for e in strides.values():
            rows_ = e['pictures']
            young = [r for r in rows_ if r['piece'].endswith('young')]
            whole = [r for r in rows_ if not r['piece'].endswith('young') and r['left_of_it'] >= 1]
            going = [r for r in rows_ if not r['piece'].endswith('young') and r['left_of_it'] < 1]
            t = e['stride_tick']
            if len(young) < 2 or not whole:
                die(f'{window} stride {t}: {len(young)} pictures of the young piece, {len(whole)} of the whole one')
            if any('differing_box_in_the_cut' not in r for r in young + whole + going):
                die(f'{window} stride {t}: a picture of the kick IS the game as it is')
            for a_, b_ in zip(young, young[1:]):
                if b_['differing_wide_px'] < a_['differing_wide_px'] - GROW_LEAVE or b_['differing_high_px'] < a_['differing_high_px'] - GROW_LEAVE:
                    die(f'{window} stride {t} tick {b_["tick"]}: the young piece spans {b_["differing_wide_px"]}x{b_["differing_high_px"]} px, less than the picture before ({a_["differing_wide_px"]}x{a_["differing_high_px"]})')
            if not (young[-1]['differing_wide_px'] > young[0]['differing_wide_px'] and young[-1]['differing_high_px'] > young[0]['differing_high_px']):
                die(f'{window} stride {t}: the young piece does not grow on the drawn pictures: {[(r["differing_wide_px"], r["differing_high_px"]) for r in young]}')
            low = [round(r['differing_box_in_the_cut'][3] - r['root_px_in_the_cut'][1], 2) for r in young]
            if max(abs(v - low[0]) for v in low) > EDGE_LEAVE:
                die(f'{window} stride {t}: the lower edge of the young piece moves against the root: {low}')
            e['the_growth_read_from_the_drawn_px'] = {'young_pictures': len(young), 'spans_px': [[r['differing_wide_px'], r['differing_high_px']] for r in young],
                                                      'the_opened_piece_spans_px': [whole[0]['differing_wide_px'], whole[0]['differing_high_px']],
                                                      'lowest_differing_px_under_the_root_px': low, 'it_moves_at_most_px': round(max(abs(v - low[0]) for v in low), 2)}
            if len(going) != 4:
                die(f'{window} stride {t}: {len(going)} pictures of the going, 4 wanted')
            sums = [whole[-1]['sum_of_what_differs']] + [r['sum_of_what_differs'] for r in going]
            if any(b_ >= a_ for a_, b_ in zip(sums, sums[1:])):
                die(f'{window} stride {t}: the going does not fall picture by picture: {sums}')
            after = going[-1]['tick'] + 1 - first
            if after < len(pics) and not np.array_equal(K[after], B[after]):
                die(f'{window} stride {t}: the picture after the going is not the game as it is')
            e['the_going_read_from_the_drawn_px'] = {'whole_pictures_of_the_opened_piece': len(whole), 'pictures_of_the_going': len(going),
                                                     'left_as_the_page_says': [r['left_of_it'] for r in going],
                                                     'share_of_the_last_whole_pictures_difference': [round(v / sums[0], 2) for v in sums[1:]],
                                                     'the_picture_after_is_the_game_as_it_is': after < len(pics)}
        m['the_growth_and_the_going_hold_on_the_drawn_pictures'] = True
        m['the_furthest_a_px_differs_past_that_reach_px'] = round(worst_out, 2)
        # THROUGH A TELL
        seen = {}
        for p in pics:
            for s in p['lastStrides']:
                seen[s['tick']] = s
        for t in strides:
            s = seen.get(t)
            if s is None:
                die(f'{window}: the stride of tick {t} is not in the page\'s log')
            if not s['told'] or not s['rode'] or s['still'] != 0:
                die(f'{window}: the stride of tick {t} wears a kick but the rules said told {s["told"]}, standing ticks {s["still"]}')
        # WHEN HE STOPS
        stood = [p['tick'] for p in pics if p['still'] and p['still'] > 0]
        if not stood:
            die(f'{window}: the rules never count him standing in the film')
        stood_from = stood[0]
        if any(t >= stood_from for t in strides):
            die(f'{window}: a stride wears a kick from tick {stood_from} on, when the rules count him standing')
        last_gone = max(e.get('last_tick_a_px_differs', 0) for e in strides.values()) + 1
        told_after = [p['tick'] for p in pics if p['tick'] >= last_gone and p['told']]
        m.update({'strides_that_wear_a_kick': sorted(strides), 'strides': [strides[t] for t in sorted(strides)],
                  'rules_count_him_standing_from_tick': stood_from, 'last_kick_gone_from_tick': last_gone,
                  'ticks_of_a_tell_still_on_after_the_last_kick': len(told_after),
                  'stride_ticks_that_fell_with_no_kick': sorted(t for t, s in seen.items() if t >= first and t not in strides),
                  'the_rules_words_of_those': [{'tick': t, 'told': seen[t]['told'], 'rode': seen[t]['rode'], 'standing_ticks': seen[t]['still']} for t in sorted(seen) if t >= first and t not in strides],
                  'keg_lob_rings_from_liveAt': [[k['from'], k['liveAt']] for k in (pics[-1].get('lobs') or [])]})
        measures['windows'][window] = m
        films[window] = (K, B, pics, sorted(strides), life, hz, box)
        print(f'{window}: proved; kicks of the strides {sorted(strides)}; standing from {stood_from}; last kick gone from {last_gone}', flush=True)
    if os.environ.get('DK_PROVE_ONLY'):
        (HERE / 'proof' / 'kick-built-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
        return

    (Kw, Bw, pw, sw, life, hz, bw), (Kp, Bp, pp, sp, _, hz2, bp) = films['wide'], films['phoneUpright']
    if hz != hz2 or len(Kw) != len(Kp):
        die('the two windows are not of one length and rate')
    cw_, cp_ = PANE['wide'], PANE['phoneUpright']
    pane = lambda a, c: a[c[1]:c[1] + c[3], c[0]:c[0] + c[2]]
    H = max(cw_[3], cp_[3])
    W = 2 * cw_[2] + 2 * cp_[2] + 3 * GAP
    W += W % 2
    FH = H + 22 + BAR
    FH += FH % 2
    MAIL.mkdir(parents=True, exist_ok=True)
    out = MAIL / f'Dusk Knight - The Badgers hoof-dust BUILT, the growth and the eased going, beside the game as it is, through a tell and stopping, computer and upright phone at true size - main {MAIN[:8]} - {W}x{FH}.mp4'
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    Path('/tmp/hf').mkdir(exist_ok=True)
    raw = Path('/tmp/hf/lossless.mkv')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{FH}', '-r', str(hz), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    f_lab, f_small = font(14, True), font(12)
    xs = [0, cw_[2] + GAP, 2 * cw_[2] + 2 * GAP, 2 * cw_[2] + cp_[2] + 3 * GAP]
    heads = ['COMPUTER: the game as it is', 'COMPUTER: the kick AS BUILT (it grows, then goes over four pictures)', 'UPRIGHT PHONE: as it is', 'UPRIGHT PHONE: the kick AS BUILT']
    where = f'Each pane cut from its window (1920x1080, 1179x2556) at 100 percent. Level 1.5, the real Powder-Badger; the reins let go at tick {measures["windows"]["wide"]["reins_let_go_at_tick"]}. The built painter on the dev page; the scene hands no item yet. Main {MAIN[:8]} under {HEAD[:8]}.'
    rows = {w: {r['tick']: (e['stride_tick'], r) for e in measures['windows'][w]['strides'] for r in e['pictures']} for w in measures['windows']}

    def said_of(window, pics, i):
        p = pics[i]
        t = p['tick']
        got = rows[window].get(t)
        if got:
            s, r = got
            kick = f'the kick of the stride of tick {s}: ' + ('the young piece, growing' if r['piece'].endswith('young') else 'the opened piece' if r['left_of_it'] >= 1 else f'thinning, {r["left_of_it"]:g} of it left')
        else:
            kick = 'no kick'
        return f'tick {t}, {"a tell on" if p["told"] else "no tell"}, {"HE STANDS" if p["still"] else "he rides"}, {kick}'

    total = 0
    for speed_word, times, shows in (('TRUE SPEED', 1, TRUE_TIMES), ('A QUARTER OF THE SPEED', SLOW, SLOW_TIMES)):
        for show in range(shows):
            for i in range(len(Kw)):
                im = Image.new('RGB', (W, FH), BG)
                d = ImageDraw.Draw(im)
                for x, pic, words in zip(xs, (pane(Bw[i], cw_), pane(Kw[i], cw_), pane(Bp[i], cp_), pane(Kp[i], cp_)), heads):
                    d.text((x + 4, 3), words, font=f_small, fill=INK)
                    im.paste(Image.fromarray(pic), (x, 22))
                line = f'{speed_word}, showing {show + 1} of {shows}. Computer: {said_of("wide", pw, i)}.'
                line2 = f'Upright phone: {said_of("phoneUpright", pp, i)}.'
                for words in (line, line2, where, LINE):
                    if d.textlength(words, font=f_small) > W - 24:
                        die(f'a line of the bar is wider than the film: {words[:60]}')
                d.text((12, H + 22 + 6), line, font=f_lab if d.textlength(line, font=f_lab) <= W - 24 else f_small, fill=INK)
                d.text((12, H + 22 + 28), line2, font=f_lab if d.textlength(line2, font=f_lab) <= W - 24 else f_small, fill=INK)
                d.text((12, H + 22 + 52), where, font=f_small, fill=DIM)
                d.text((12, H + 22 + 72), LINE, font=f_small, fill=DIM)
                b = im.tobytes()
                for _ in range(times):
                    enc.stdin.write(b)
                total += times
    enc.stdin.close()
    if enc.wait() != 0:
        raw.unlink(missing_ok=True)
        die('ffmpeg (the lossless pass) failed')
    seconds = total / hz
    rate = int((CAP_B - 120_000) * 8 / seconds / 1000)
    common = ['-c:v', 'libx264', '-preset', 'veryslow', '-b:v', f'{rate}k', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
              '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an',
              # one strength for every picture (qcomp 1): by the encoder's own leaning the pictures said four times at a quarter took 0.7 of the film's bytes
              # and the ride at true speed stood softer (MEASURED on the first makes of this film, none kept or sent; with no B pictures it stood no sharper)
              '-x264-params', 'qcomp=1.0']
    for no in ('1', '2'):
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), *common, '-pass', no, '-passlogfile', '/tmp/hf/pass', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])])
        if r.returncode != 0:
            raw.unlink()
            die(f'ffmpeg pass {no} failed')
    raw.unlink()
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        die(f'the film is {size} B, over {CAP_B}')
    # THE FILM'S OWN PX AT THE KICK: the made film is read back, and at every picture a whole kick is laid its px inside the kick's differing box are set
    # against the still's own (mean of the three colours, of 255), in the first showing at true speed and in the showing at a quarter (its fourth picture)
    dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', str(out), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    want = {}
    for wi, (window, frames, c) in enumerate((('wide', Kw, cw_), ('phoneUpright', Kp, cp_))):
        first_tick = measures['windows'][window]['ticks'][0]
        for e in measures['windows'][window]['strides']:
            for r in e['pictures']:
                if r['left_of_it'] < 1:
                    continue
                i = r['tick'] - first_tick
                x0, y0, x1, y1 = r['differing_box_in_the_cut']
                at = (xs[1 + 2 * wi] + x0 - c[0], 22 + y0 - c[1], xs[1 + 2 * wi] + x1 + 1 - c[0], 22 + y1 + 1 - c[1])
                srcpx = frames[i][y0:y1 + 1, x0:x1 + 1].astype(np.int32)
                want.setdefault(i, []).append(('true', window, at, srcpx))
                want.setdefault(TRUE_TIMES * len(Kw) + SLOW * i + SLOW - 1, []).append(('quarter', window, at, srcpx))
    soft = {}
    for n in range(total):
        buf = dec.stdout.read(W * FH * 3)
        if len(buf) < W * FH * 3:
            die('the film read back is shorter than it was made')
        if n in want:
            fr = np.frombuffer(buf, np.uint8).reshape(FH, W, 3)
            for speed, window, at, srcpx in want[n]:
                soft.setdefault((speed, window), []).append(float(np.abs(fr[at[1]:at[3], at[0]:at[2]].astype(np.int32) - srcpx).mean()))
    dec.stdout.close()
    dec.wait()
    said_soft = {f'{speed}, {window}': {'pictures': len(v), 'mean': round(sum(v) / len(v), 2), 'worst': round(max(v), 2)} for (speed, window), v in soft.items()}
    print('the film\'s px at the kick against the stills\':', said_soft, flush=True)
    measures['film_px_at_a_whole_kick_against_the_stills_mean_of_255'] = said_soft
    measures['film'] = {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures_a_second': hz, 'kbit_a_second_asked': rate,
                        'order': f'the ride {TRUE_TIMES} times at true speed, then {SLOW_TIMES} time at a quarter (each picture {SLOW} times)'}
    # THE STRIP: for each window, the kick of the first stride on a fill and of the last stride (bare earth), picture by picture from 1 to 13 ticks after the
    # stride, the game as it is over H, each cut at 100 percent about the kick's root
    cw, ch = 112, 96
    left, top, gap = 150, 58, 4
    SW, SH = left + 13 * (cw + gap) + 6, top + 8 * (ch + gap + 14) + 50
    strip = Image.new('RGB', (SW, SH), BG)
    d = ImageDraw.Draw(strip)
    d.text((12, 8), 'The Badger\'s hoof-dust AS BUILT (the young piece grows, the going eased over four pictures), picture by picture beside the game as it is; each cut at 100 percent.', font=font(13, True), fill=INK)
    d.text((12, 28), f'Level 1.5, a real fight. Over each cut: the ticks after the stride it was drawn at, and the piece. Main {MAIN[:8]} under {HEAD[:8]}; the built painter on the dev page.', font=font(12), fill=DIM)
    row = 0
    for window, said, _ in WINDOWS:
        Kf, Bf, pics, strides, _, _, box = films[window]
        m = measures['windows'][window]
        for e, on in ((m['strides'][1], 'under two fills'), (m['strides'][-1], 'on bare earth')):
            for what, frames in (('the game as it is', Bf), ('as built', Kf)):
                y = top + row * (ch + gap + 14) + 14
                d.text((8, y + 4), said, font=font(12, True), fill=INK)
                d.text((8, y + 22), f'{on}', font=font(11), fill=DIM)
                d.text((8, y + 36), f'stride {e["stride_tick"]}', font=font(11), fill=DIM)
                d.text((8, y + 52), what, font=font(11, True), fill=INK)
                for c, r in enumerate(e['pictures'][:13]):
                    i = r['tick'] - pics[0]['tick']
                    rx, ry = r['root_px_in_the_cut']
                    side = -1 if rx - (r['differing_box_in_the_cut'][0] if 'differing_box_in_the_cut' in r else rx) > 4 else 1
                    x0 = int(min(max(0, rx - cw // 2 + side * cw // 5), box[2] - cw))
                    y0 = int(min(max(0, ry - ch * 0.7), box[3] - ch))
                    strip.paste(Image.fromarray(frames[i][y0:y0 + ch, x0:x0 + cw]), (left + c * (cw + gap), y))
                    if what == 'as built':
                        word = f'{r["drawn_ticks_after_the_stride"]:g}: ' + ('young' if r['piece'].endswith('young') else 'opened' if r['left_of_it'] >= 1 else f'{r["left_of_it"]:g} left')
                        d.text((left + c * (cw + gap), y - 14 - (ch + gap + 14)), word, font=font(10), fill=INK)
                row += 1
    words, line, yy = LINE.split(' '), '', SH - 38
    for wd in words:
        if d.textlength(line + ' ' + wd, font=font(11)) > SW - 24:
            d.text((12, yy), line.strip(), font=font(11), fill=DIM)
            yy += 15
            line = ''
        line += ' ' + wd
    d.text((12, yy), line.strip(), font=font(11), fill=DIM)
    name = f'Dusk Knight - The Badgers hoof-dust BUILT, the kick with the growth and the eased going picture by picture beside the game as it is, under a fill and on bare earth, computer and upright phone at true size - main {MAIN[:8]} - {SW}x{SH}.png'
    for old in (HERE / 'proof').glob('Dusk Knight - The Badgers hoof-dust BUILT, the kick with the growth and the eased going picture by picture*'):
        old.unlink()
    strip.save(HERE / 'proof' / name, optimize=True)
    if (HERE / 'proof' / name).stat().st_size > CAP_B:
        die('the strip is over the cap')
    (MAIL / name).write_bytes((HERE / 'proof' / name).read_bytes())
    measures['strip'] = {'name': name, 'bytes': (HERE / 'proof' / name).stat().st_size}
    (HERE / 'proof' / 'kick-built-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out.name}  {size} B  {seconds:.2f} s')
    print(f'{name}  {measures["strip"]["bytes"]} B')


if __name__ == '__main__':
    main()
