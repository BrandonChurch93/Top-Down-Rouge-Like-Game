#!/usr/bin/env python3
"""THE RIM IN MOTION, ON ANOTHER FLOOR AND IN OTHER WINDOWS (the mapper's row O1920, Dec 7, 2026, 2:05 AM MT: "the rim
not seen in motion by an eye, nor in a film on the darkest floor, the iPad and the sideways phone"): the film of
film.py (the tell of a round about him, then the strike in a crowd, RIM beside HALF, a foe's danger mark across it,
true speed then a quarter) made again for the windows and the floor named, with film.py's own proofs.

film.py stays as it was (its film is mailed and is not made again). What differs here: the windows are named by
DK_FILM_WINDOWS (config/showcase.json's keys, two a film), the cut of each window by a file (DK_FILM_CUTS: the cut
the pictures were cut to, lossless, for the disk), the floor by DK_FILM_FLOOR (its words in the name and the bar),
and the stand-in mark is read back from the DRAWN picture by colour as in film.py (both ways hold the mark, so the two
ways' difference cannot tell it), with the floor's own bounds: the px whose red stands over their green by more than
this floor's own px do on the picture the tick before the mark is laid.

It types no number of the game: the round's radius, the ticks of the tell, of the ring and of the mark are read from
the json of the pictures (what the page listed and what the rules listed) and measured on the drawn pictures.

  DK_MAIN=<main> DK_HEAD=<head> DK_STILLS=out/work/rf_film DK_FILM_WINDOWS=wide,ipad DK_FILM_CUTS=/tmp/rf/cuts.json \
  DK_FILM_FLOOR="the darkest floor of land 1" DK_FILM_TAG=darkest-computer-ipad python3 -u assets-src/fx-tell/film_windows.py
  (the lossless pass between stands in /tmp/rf for the encode and was 830 MB at the preset ultrafast (now medium, smaller): read the free space first)
      the film to out/work/mail (it is committed nowhere) and proof/film-<tag>-measures.json
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
WORK = Path(os.environ.get('DK_STILLS', str(ROOT / 'out/work/rf_film')))
MAIL = ROOT / 'out/work/mail'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
FLOOR = os.environ.get('DK_FILM_FLOOR', '')
TAG = os.environ.get('DK_FILM_TAG', '')
LOOK = os.environ.get('DK_LOOK') == '1'
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
CW, CH, BAR = 960, 1000, 80   # the film's cut of a window's picture and its bar: film.py's own
SLOW = 4          # a quarter: each picture so many times
PER_SECOND = 60   # the scene's steps a second (the json says the ride's; checked)
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'film_windows.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(window, way):
    j = json.loads((WORK / f'tellfilm-{window}-{way}.json').read_text())
    pics = []
    for p in j['pictures']:
        im = Image.open(WORK / f'tellfilm-{window}-{way}' / f'{p["frame"]:04d}.png')
        if im.size != (CW, CH):
            die(f'{window} {way} picture {p["frame"]} is {im.size}, not the cut')
        pics.append(np.asarray(im.convert('RGB')))
    return j, pics


def rosy(a):
    """The px that lean from green toward rose: red and blue together over twice the green (PICK of this script: over nothing). On the floors of land 1 the
    floor's own px lie under it but for a few; a danger mark's fill lifts those it covers over it."""
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (r + b - 2 * g) > 0


def main():
    if not MAIN or not HEAD or not FLOOR or not TAG:
        die('say DK_MAIN, DK_HEAD, DK_FILM_FLOOR and DK_FILM_TAG')
    names = [w for w in os.environ.get('DK_FILM_WINDOWS', '').split(',') if w]
    cfg = json.loads((ROOT / 'config/showcase.json').read_text())['windows']
    cuts = json.loads(Path(os.environ.get('DK_FILM_CUTS', '')).read_text())
    if not names or any(w not in cfg or w not in cuts for w in names):
        die(f'the windows {names}: each must be of config/showcase.json and of the cuts\' file')
    windows = [(w, f'{cfg[w]["name"].upper()}, the window {cfg[w]["width"]}x{cfg[w]["height"]}') for w in names]
    CUT = {w: tuple(cuts[w]) for w in names}
    for w in names:
        l, t, r, b = CUT[w]
        if (r - l, b - t) != (CW, CH) or l < 0 or t < 0 or r > cfg[w]['width'] or b > cfg[w]['height']:
            die(f'{w}: the cut {CUT[w]} is not {CW}x{CH} inside the window')
    measures = {'main': MAIN, 'head': HEAD, 'floor': FLOOR, 'cut': {w: list(CUT[w]) for w in names}, 'windows': {}}
    films = []
    for window, title in windows:
        jr, rim = load(window, 'rim')
        jh, half = load(window, 'half')
        n = len(rim)
        if n != len(half) or n == 0:
            die(f'{window}: {n} pictures of the rim, {len(half)} of the half')
        if jr.get('perSecond') not in (None, PER_SECOND):
            die(f'{window}: the ride steps {jr.get("perSecond")} a second')
        if (jr['width'], jr['height']) != (cfg[window]['width'], cfg[window]['height']):
            die(f'{window}: the pictures were drawn at {jr["width"]}x{jr["height"]}')
        for a, b in zip(jr['pictures'], jh['pictures']):
            if (a['tick'], a['step'], a['shapes'], a['rider']) != (b['tick'], b['step'], b['shapes'], b['rider']):
                die(f'{window}: picture {a["frame"]} is not the same ride in the two ways')
        if jr['mark'] != jh['mark'] or jr['mark'] is None:
            die(f'{window}: the stand-in mark is not the same in the two ways')
        ticks = [p['tick'] for p in jr['pictures']]
        steps = [p['step'] for p in jr['pictures']]
        # one picture a STEP of the scene. Where the rules' tick stands over several steps a hand of cards is open (src/sim/loop/sim.ts: an overlay
        # holds the tick; the dev page's rider answers it with its first card as soon as the gate lets him, and the page draws no hand): the film keeps
        # those pictures, as the scene drew them, and its bar says so on each
        if steps != list(range(steps[0], steps[0] + n)) or any(b - a not in (0, 1) for a, b in zip(ticks, ticks[1:])):
            die(f'{window}: the pictures do not run on a step a picture, or a tick is leapt')
        stands = {}
        for a, b in zip(ticks, ticks[1:]):
            if a == b:
                stands[a] = stands.get(a, 0) + 1
        tw_r = sorted({t['tick'] for t in jr['twins'] if ticks[0] <= t['tick'] <= ticks[-1]})
        tw_h = sorted({t['tick'] for t in jh['twins'] if ticks[0] <= t['tick'] <= ticks[-1]})
        if tw_r != tw_h or not tw_r or tw_r != list(range(tw_r[0], tw_r[-1] + 1)):
            die(f'{window}: the tell\'s ticks {tw_r} / {tw_h}')
        radius_l = {t['r'] for t in jr['twins'] if ticks[0] <= t['tick'] <= ticks[-1]}
        if len(radius_l) != 1:
            die(f'{window}: the twins\' radii {radius_l}')
        radius_l = radius_l.pop()
        ring = [p for p in jr['pictures'] if p['shapes']]
        if not ring:
            die(f'{window}: the rules list no ring in the film')
        ring_from = ring[0]['shapes'][0]['from']
        ring_until = ring[0]['shapes'][0]['until']
        if ring_from != tw_r[-1] + 1 or ring[0]['tick'] != ring_from:
            die(f'{window}: the ring begins at {ring_from}, the tell\'s last tick is {tw_r[-1]}')
        if any(tw_r[0] <= t <= tw_r[-1] for t in stands):
            die(f'{window}: the rules stand inside the tell ({stands}): the tell is not whole in motion')
        if ring_until > ticks[-1]:
            die(f'{window}: the film ends at {ticks[-1]}, before the ring\'s last tick {ring_until}')
        px_per_l = jr['pxPerL']
        want = 2 * radius_l * px_per_l
        outside_differ, tell_rows = 0, []
        drawn = {}
        for pa, pb in zip(jr['pictures'], jh['pictures']):
            if pa['drawn']['knight'] != pb['drawn']['knight']:
                die(f'{window}: picture {pa["frame"]}: the knight\'s point is not the same in the two ways')
            drawn[pa['tick']] = pa['drawn']
        if jr.get('alpha') != 1 or jh.get('alpha') != 1:
            die(f'{window}: the pictures are not drawn at the end of their tick')
        for i, t in enumerate(ticks):
            d = (rim[i].astype(int) - half[i].astype(int))
            moved = np.abs(d).max(axis=2) > 0
            if t in tw_r:
                if not moved.any():
                    die(f'{window}: tick {t}: the two ways are equal in the tell')
                ys, xs = np.nonzero(moved)
                if drawn[t]['knight'] is None:
                    die(f'{window}: tick {t}: the picture says no knight\'s point')
                knight = drawn[t]['knight']
                twin = [it for it in drawn[t]['items'] if it['state'] == 'tell']
                if len(twin) != 1:
                    die(f'{window}: tick {t}: {len(twin)} tells listed in the picture')
                if xs.min() == 0 or ys.min() == 0 or xs.max() == CW - 1 or ys.max() == CH - 1:
                    die(f'{window}: tick {t}: the round touches the cut\'s edge: it is not whole in the film')
                cx, cy = (xs.min() + xs.max() + 1) / 2 + CUT[window][0], (ys.min() + ys.max() + 1) / 2 + CUT[window][1]
                tell_rows.append({'tick': t, 'pixels_differ': int(moved.sum()), 'wide_px': int(xs.max() - xs.min() + 1), 'high_px': int(ys.max() - ys.min() + 1),
                                  'middle_off_px': [round(cx - knight['px'], 1), round(cy - knight['py'], 1)],
                                  'listed_off_px': [round(twin[0]['px'] - knight['px'], 1), round(twin[0]['py'] - knight['py'], 1)]})
            else:
                outside_differ += int(moved.sum())
        if outside_differ:
            die(f'{window}: {outside_differ} pixels differ between the two ways outside the tell\'s ticks')
        # the mark, read back from the DRAWN picture: the px that lean toward rose (rosy), against the picture of the tick before it is laid; and against
        # the sector's own area as the page says it laid it (a check of the reading, not the reading)
        m = jr['mark']
        before = ticks.index(m['laidAtTick']) - 1
        if before < 0:
            die(f'{window}: the film has no picture before the mark')
        if not (m['laidAtTick'] < tw_r[0]):
            die(f'{window}: the mark is laid at {m["laidAtTick"]}, not before the round\'s tell: it cannot be read alone')
        alone = ticks.index(tw_r[0] - 1)   # the last tick before the round's tell: the mark stands, the round's light does not
        in_tell = ticks.index(tw_r[len(tw_r) // 2])
        live = [i for i, t in enumerate(ticks) if m['liveAt'] <= t < m['endAt']]
        gone = [i for i, t in enumerate(ticks) if t >= m['endAt']]
        mark_px = {'the tick before it is laid': int(rosy(rim[before]).sum()), 'the tick it is laid': int(rosy(rim[before + 1]).sum()),
                   'the last tick before the round\'s tell': int(rosy(rim[alone]).sum()),
                   'in the round\'s tell (the rim)': int(rosy(rim[in_tell]).sum()), 'in the round\'s tell (the half)': int(rosy(half[in_tell]).sum())}
        if live:
            mark_px['live'] = int(rosy(rim[live[len(live) // 2]]).sum())
        if gone:
            mark_px['after its end'] = int(rosy(rim[gone[-1]]).sum())
        if not (m['tellAt'] <= ticks[in_tell] < m['endAt']):
            die(f'{window}: the mark does not stand in the middle of the round\'s tell')
        laid_area = m['shape']['halfAngle'] * m['rPx'] ** 2 if m['shape']['kind'] == 'sector' else None
        if laid_area is None:
            die(f'{window}: the mark is no sector: this script reads a sector')
        gained = mark_px['the last tick before the round\'s tell'] - mark_px['the tick before it is laid']
        if gained < 0.5 * laid_area:
            die(f'{window}: the mark is not read from the drawn picture: {mark_px}, the sector as laid {laid_area:.0f} px')
        mark_px['gained by the last tick before the round\'s tell'] = gained
        mark_px['the sector as the page says it laid it'] = round(laid_area)
        widths = [r['wide_px'] for r in tell_rows]
        measures['windows'][window] = {
            'pictures': n, 'ticks': [ticks[0], ticks[-1]], 'px_per_L': px_per_l, 'the_round_L': radius_l, 'the_round_across_px_by_the_page': round(want, 1),
            'tell_ticks': [tw_r[0], tw_r[-1]], 'ring_ticks_by_the_rules': [ring_from, ring_until],
            'steps': [steps[0], steps[-1]], 'the_rules_stand_at_tick_for_so_many_steps_a_hand_of_cards_open': stands,
            'the_two_ways_differ_outside_the_tell_px': outside_differ,
            'the_two_ways_differ_in_the_tell': {'ticks': len(tell_rows), 'pixels_least': min(r['pixels_differ'] for r in tell_rows), 'pixels_most': max(r['pixels_differ'] for r in tell_rows),
                                                'wide_px': [min(widths), max(widths)], 'high_px': [min(r['high_px'] for r in tell_rows), max(r['high_px'] for r in tell_rows)],
                                                'middle_of_the_drawn_round_off_the_knights_point_of_that_picture_px_each_tick': [r['middle_off_px'] for r in tell_rows],
                                                'the_listed_twin_off_the_knights_point_px_each_tick': [r['listed_off_px'] for r in tell_rows],
                                                },
            'bodies_in_the_round_as_the_ring_begins': ring[0]['near'],
            'mark': {'a_copy_of': jr['markFrom'], 'attack': m['attack'], 'class': m['class'], 'laid_at_tick': m['laidAtTick'], 'tell_from': m['tellAt'], 'live_from': m['liveAt'], 'end': m['endAt'],
                     'pixels_that_lean_toward_rose_in_the_cut': mark_px},
            'rideAs': jr.get('rideAs'), 'level': jr.get('level'),
        }
        print(json.dumps({k: v for k, v in measures['windows'][window].items() if k != 'rideAs'}, indent=1))
        films.append((window, title, jr, rim, half, tw_r, ring_from, ring_until, m, stands))
    if LOOK:
        out = Path('/tmp/rf/look'); out.mkdir(parents=True, exist_ok=True)
        for window, title, jr, rim, half, tw, ring_from, ring_until, m, stands in films:
            ticks = [p['tick'] for p in jr['pictures']]
            for nm, t in (('tell-first', tw[0]), ('tell-last', tw[-1]), ('ring-early', ring_from + 4), ('ring-mid', (ring_from + ring_until) // 2), ('ring-last', ring_until)):
                i = ticks.index(t)
                Image.fromarray(np.concatenate([rim[i], half[i]], axis=1)).save(out / f'{TAG}-{window}-{nm}-{t}.png')
        print('look:', out)
        return

    # the film: each window at true speed, then at a quarter
    f_lab, f_small = font(19, True), font(15)
    total = sum(len(x[3]) * (1 + SLOW) for x in films)
    MAIL.mkdir(parents=True, exist_ok=True)
    # the file's name holds at most 255 bytes: DK_FILM_WORDS and DK_FILM_NAME_FLOOR say the windows and the floor shorter in the NAME alone (the bar says them whole)
    words = os.environ.get('DK_FILM_WORDS') or ' and '.join(cfg[w]['name'] for w in names).replace('wide screen', 'computer')
    stem = (f'Dusk Knight - The tell of a round about him then the strike in a crowd, RIM beside HALF, a foe\'s danger mark across it, true speed then a quarter, '
            f'{words}, {os.environ.get("DK_FILM_NAME_FLOOR") or FLOOR}, a stand-in - main {MAIN[:8]} under {HEAD[:8]} - {2 * CW}x{CH + BAR}')
    out = MAIL / f'{stem}.mp4'
    if len(out.name.encode()) > 255:
        die(f'the film\'s name is {len(out.name.encode())} bytes, over 255')
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    raw = Path(f'/tmp/rf/{TAG}_lossless.mkv')
    raw.parent.mkdir(parents=True, exist_ok=True)
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{2 * CW}x{CH + BAR}', '-r', str(PER_SECOND), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    for window, title, jr, rim, half, tw, ring_from, ring_until, m, stands in films:
        for speed, times in (('TRUE SPEED', 1), ('A QUARTER OF THE SPEED', SLOW)):
            for i, p in enumerate(jr['pictures']):
                t = p['tick']
                what = 'THE TELL (the page\'s stand-in over the rules\' own wind-up)' if tw[0] <= t <= tw[-1] else 'THE STRIKE (the rules\' ring, the game\'s painter)' if ring_from <= t <= ring_until else 'before' if t < tw[0] else 'after'
                mark = 'the mark: its tell' if m['tellAt'] <= t < m['liveAt'] else 'the mark: live' if m['liveAt'] <= t < m['endAt'] else 'no mark'
                im = Image.new('RGB', (2 * CW, CH + BAR), BG)
                im.paste(Image.fromarray(rim[i]), (0, 0))
                im.paste(Image.fromarray(half[i]), (CW, 0))
                d = ImageDraw.Draw(im)
                d.line([(CW, 0), (CW, CH)], fill=BG, width=2)
                d.text((12, CH + 6), 'RIM: the game\'s painter, switched OFF in the game', font=f_lab, fill=INK)
                half_head = 'HALF: the sheet\'s trial, the fallback'
                d.text((CW + 12, CH + 6), half_head, font=f_lab, fill=INK)
                # the two tails stand right of the HALF's heading and of the Partner line and are proved clear of both (as one line on the first row it ran over the heading)
                tail = f'The mark: a stand-in copy of a foe\'s {m["attack"]}, it hurts nobody.'
                where = f'Main {MAIN[:8]} under {HEAD[:8]}.'
                if CW + 12 + d.textlength(half_head, font=f_lab) + 24 > 2 * CW - 12 - d.textlength(tail, font=f_small):
                    die('the mark\'s words on the bar run over the heading beside them')
                if 12 + d.textlength(LINE, font=f_small) + 24 > 2 * CW - 12 - d.textlength(where, font=f_small):
                    die('the main\'s words on the bar run over the line beside them')
                d.text((2 * CW - 12 - d.textlength(tail, font=f_small), CH + 9), tail, font=f_small, fill=DIM)
                d.text((2 * CW - 12 - d.textlength(where, font=f_small), CH + 54), where, font=f_small, fill=DIM)
                stood = i > 0 and jr['pictures'][i - 1]['tick'] == t
                if stood:
                    what = 'THE RULES STAND, a hand of cards is open (this page draws none)'
                line = f'{title}, {FLOOR}, cut about him at 100 percent. {speed}. Tick {t}: {what}; {mark}.'
                if d.textlength(line, font=f_small) > 2 * CW - 24 or d.textlength(LINE, font=f_small) > 2 * CW - 24:
                    die('a line of the bar is wider than the film')
                d.text((12, CH + 32), line, font=f_small, fill=INK)
                d.text((12, CH + 54), LINE, font=f_small, fill=DIM)
                b = im.tobytes()
                for _ in range(times):
                    enc.stdin.write(b)
    enc.stdin.close()
    if enc.wait() != 0:
        raw.unlink(missing_ok=True)
        die('ffmpeg (the lossless pass) failed')
    seconds = total / PER_SECOND
    rate = int((CAP_B - 120_000) * 8 / seconds / 1000)
    common = ['-c:v', 'libx264', '-preset', 'veryslow', '-b:v', f'{rate}k', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
              '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an']
    for no in ('1', '2'):
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), *common, '-pass', no, '-passlogfile', f'/tmp/rf/{TAG}_pass', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])])
        if r.returncode != 0:
            raw.unlink()
            die(f'ffmpeg pass {no} failed')
    raw.unlink()
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        die(f'the film is {size} B, over {CAP_B}')
    measures['film'] = {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures_a_second': PER_SECOND, 'kbit_a_second_asked': rate,
                        'order': 'each window at true speed, then at a quarter (each picture four times), in the order named'}
    (HERE / 'proof' / f'film-{TAG}-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out}  {size} B  {seconds:.2f} s')


if __name__ == '__main__':
    main()
