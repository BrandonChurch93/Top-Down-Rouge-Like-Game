#!/usr/bin/env python3
"""THE TELL OF A ROUND ABOUT HIM AND THEN THE STRIKE: THE FILM, RIM BESIDE HALF (the lead's order of Dec 6, 2026,
6:38 PM MT: "ONE film, true speed then a quarter, computer and upright phone, the tell and then the strike in a
crowd, RIM beside HALF, with a danger mark of a foe lying beside and across the round, on the palest paving").

Reads the pictures the dev page made, one a step of the scene (src/world/effects/dev/still.mjs --tellfilm, RECIPE.md
says the commands), each already cut to the film's own cut about him (CUT, lossless), and their json. It types no
number of the game: the round's radius, the ticks of the tell, of the ring and of the mark are read from the json
(what the page listed and what the rules listed) and measured on the drawn pictures.

PROVES before it writes the film, and dies otherwise:
  - RIM and HALF are the same ride: picture for picture the same tick, the same place of the knight, the same shapes
    of the rules, the same stand-in mark;
  - the tell's ticks run on without a gap and the rules' ring begins on the tick after the last of them;
  - outside the tell's ticks the two ways are equal pixel for pixel (in the cut), and on every tick of the tell they differ;
  - on the drawn pictures: how wide the two ways differ on a tell's tick (the round, against the radius the page
    listed) and where its middle lies against the knight's ground point OF THAT PICTURE (0 wanted): the point by the
    scene's own camera and shake (dev.ts, blowsDrawn; each picture is drawn at the end of its tick, the share 1, where
    the knight and a shape about him are at one place as in the game's own draw);
  - the stand-in mark is read back from the DRAWN picture (the pixels of its fill's colour in the cut, the tick before
    it is laid and after), never from the state it was laid into.

  python3 -u assets-src/fx-tell/film.py      the film to out/work/mail (it is committed nowhere) and proof/film-measures.json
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
WORK = Path(os.environ.get('DK_STILLS', str(ROOT / 'out/work/tf_film')))
MAIL = ROOT / 'out/work/mail'
MAIN = os.environ.get('DK_MAIN', '')
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
WINDOWS = [('wide', 'COMPUTER, the window 1920x1080'), ('phoneUpright', 'UPRIGHT PHONE, the window 1179x2556')]
# the film's own cut of each window's picture (left, top, right, bottom), made by the compactor for the disk: about him, at 100 percent
CUT = {'wide': (480, 40, 1440, 1040), 'phoneUpright': (110, 701, 1070, 1701)}
CW, CH, BAR = 960, 1000, 80
SLOW = 4          # a quarter: each picture so many times
PER_SECOND = 60   # the scene's steps a second (the json says the ride's; checked)
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'film.py: {msg}')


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


def pink(a):
    """The pixels of a danger mark's fill over the paving, by colour alone: red well over green, green and blue close."""
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (r > 150) & (r - g > 45) & (abs(g - b) < 28)


def main():
    if not MAIN:
        die('say the main the tree holds as DK_MAIN')
    measures = {'main': MAIN, 'cut': CUT, 'windows': {}}
    films = []
    for window, title in WINDOWS:
        jr, rim = load(window, 'rim')
        jh, half = load(window, 'half')
        n = len(rim)
        if n != len(half) or n == 0:
            die(f'{window}: {n} pictures of the rim, {len(half)} of the half')
        if jr.get('perSecond') not in (None, PER_SECOND):
            die(f'{window}: the ride steps {jr.get("perSecond")} a second')
        # the same ride
        for a, b in zip(jr['pictures'], jh['pictures']):
            if (a['tick'], a['step'], a['shapes'], a['rider']) != (b['tick'], b['step'], b['shapes'], b['rider']):
                die(f'{window}: picture {a["frame"]} is not the same ride in the two ways')
        if jr['mark'] != jh['mark'] or jr['mark'] is None:
            die(f'{window}: the stand-in mark is not the same in the two ways')
        ticks = [p['tick'] for p in jr['pictures']]
        # the tell's ticks and the ring's
        tw_r = sorted({t['tick'] for t in jr['twins'] if ticks[0] <= t['tick'] <= ticks[-1]})
        tw_h = sorted({t['tick'] for t in jh['twins'] if ticks[0] <= t['tick'] <= ticks[-1]})
        if tw_r != tw_h or not tw_r or tw_r != list(range(tw_r[0], tw_r[-1] + 1)):
            die(f'{window}: the tell\'s ticks {tw_r} / {tw_h}')
        radius_l = {t['r'] for t in jr['twins']}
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
        if ring_until > ticks[-1]:
            die(f'{window}: the film ends at {ticks[-1]}, before the ring\'s last tick {ring_until}')
        # the two ways: equal outside the tell, different in it; the round measured on the drawn pictures
        px_per_l = jr['pxPerL']
        want = 2 * radius_l * px_per_l
        outside_differ, tell_rows = 0, []
        # the knight's point of each drawn picture (the scene's own camera and shake), the same in the two ways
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
                cx, cy = (xs.min() + xs.max() + 1) / 2 + CUT[window][0], (ys.min() + ys.max() + 1) / 2 + CUT[window][1]
                tell_rows.append({'tick': t, 'pixels_differ': int(moved.sum()), 'wide_px': int(xs.max() - xs.min() + 1), 'high_px': int(ys.max() - ys.min() + 1),
                                  'middle_off_px': [round(cx - knight['px'], 1), round(cy - knight['py'], 1)],
                                  'listed_off_px': [round(twin[0]['px'] - knight['px'], 1), round(twin[0]['py'] - knight['py'], 1)]})
            else:
                outside_differ += int(moved.sum())
        if outside_differ:
            die(f'{window}: {outside_differ} pixels differ between the two ways outside the tell\'s ticks')
        # the mark, read from the drawn picture
        m = jr['mark']
        before = ticks.index(m['laidAtTick']) - 1
        if before < 0:
            die(f'{window}: the film has no picture before the mark')
        in_tell = ticks.index(tw_r[len(tw_r) // 2])
        live = [i for i, t in enumerate(ticks) if m['liveAt'] <= t < m['endAt']]
        gone = [i for i, t in enumerate(ticks) if t >= m['endAt']]
        mark_px = {'the tick before it is laid': int(pink(rim[before]).sum()), 'in the round\'s tell (the rim)': int(pink(rim[in_tell]).sum()),
                   'in the round\'s tell (the half)': int(pink(half[in_tell]).sum())}
        if live:
            mark_px['live'] = int(pink(rim[live[len(live) // 2]]).sum())
        if gone:
            mark_px['after its end'] = int(pink(rim[gone[-1]]).sum())
        if mark_px['in the round\'s tell (the rim)'] < 20 * max(1, mark_px['the tick before it is laid']) and mark_px['in the round\'s tell (the rim)'] < 20000:
            die(f'{window}: the mark is not read from the drawn picture: {mark_px}')
        widths = [r['wide_px'] for r in tell_rows]
        measures['windows'][window] = {
            'pictures': n, 'ticks': [ticks[0], ticks[-1]], 'px_per_L': px_per_l, 'the_round_L': radius_l, 'the_round_across_px_by_the_page': round(want, 1),
            'tell_ticks': [tw_r[0], tw_r[-1]], 'ring_ticks_by_the_rules': [ring_from, ring_until],
            'the_two_ways_differ_outside_the_tell_px': outside_differ,
            'the_two_ways_differ_in_the_tell': {'ticks': len(tell_rows), 'pixels_least': min(r['pixels_differ'] for r in tell_rows), 'pixels_most': max(r['pixels_differ'] for r in tell_rows),
                                                'wide_px': [min(widths), max(widths)], 'high_px': [min(r['high_px'] for r in tell_rows), max(r['high_px'] for r in tell_rows)],
                                                'middle_of_the_drawn_round_off_the_knights_point_of_that_picture_px_each_tick': [r['middle_off_px'] for r in tell_rows],
                                                'the_listed_twin_off_the_knights_point_px_each_tick': [r['listed_off_px'] for r in tell_rows],
                                                },
            'bodies_in_the_round_as_the_ring_begins': ring[0]['near'],
            'mark': {'a_copy_of': jr['markFrom'], 'attack': m['attack'], 'class': m['class'], 'laid_at_tick': m['laidAtTick'], 'tell_from': m['tellAt'], 'live_from': m['liveAt'], 'end': m['endAt'],
                     'pixels_of_its_fill_colour_in_the_cut': mark_px},
        }
        print(json.dumps(measures['windows'][window], indent=1))
        films.append((window, title, jr, rim, half, tw_r, ring_from, ring_until, m))

    # the film: each window at true speed, then at a quarter
    f_lab, f_small = font(19, True), font(15)
    total = sum(len(x[3]) * (1 + SLOW) for x in films)
    MAIL.mkdir(parents=True, exist_ok=True)
    stem = f'Dusk Knight - The tell of a round about him then the strike in a crowd, RIM beside HALF, a foe\'s danger mark across it, true speed then a quarter, computer and upright phone, a stand-in - main {MAIN[:8]} - {2 * CW}x{CH + BAR}'
    out = MAIL / f'{stem}.mp4'
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    raw = Path('/tmp/gs/tf_lossless.mkv')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{2 * CW}x{CH + BAR}', '-r', str(PER_SECOND), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    for window, title, jr, rim, half, tw, ring_from, ring_until, m in films:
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
                d.text((CW + 12, CH + 6), 'HALF: the sheet\'s trial, the fallback', font=f_lab, fill=INK)
                tail = f'The mark: a stand-in copy of a foe\'s {m["attack"]}, it hurts nobody. Main {MAIN[:8]}.'
                d.text((2 * CW - 12 - d.textlength(tail, font=f_small), CH + 9), tail, font=f_small, fill=DIM)
                line = f'{title}, cut about him at 100 percent. {speed}. Tick {t}: {what}; {mark}.'
                if d.textlength(line, font=f_small) > 2 * CW - 24 or d.textlength(LINE, font=f_small) > 2 * CW - 24:
                    die('a line of the bar is wider than the film')
                d.text((12, CH + 32), line, font=f_small, fill=INK)
                d.text((12, CH + 54), LINE, font=f_small, fill=DIM)
                b = im.tobytes()
                for _ in range(times):
                    enc.stdin.write(b)
    enc.stdin.close()
    if enc.wait() != 0:
        die('ffmpeg (the lossless pass) failed')
    seconds = total / PER_SECOND
    rate = int((CAP_B - 120_000) * 8 / seconds / 1000)
    common = ['-c:v', 'libx264', '-preset', 'veryslow', '-b:v', f'{rate}k', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
              '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an']
    for no in ('1', '2'):
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), *common, '-pass', no, '-passlogfile', '/tmp/gs/tf_pass', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])])
        if r.returncode != 0:
            die(f'ffmpeg pass {no} failed')
    raw.unlink()
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        die(f'the film is {size} B, over {CAP_B}')
    measures['film'] = {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures_a_second': PER_SECOND, 'kbit_a_second_asked': rate,
                        'order': 'each window at true speed, then at a quarter (each picture four times); the computer first'}
    (HERE / 'proof' / 'film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out}  {size} B  {seconds:.2f} s')


if __name__ == '__main__':
    main()
