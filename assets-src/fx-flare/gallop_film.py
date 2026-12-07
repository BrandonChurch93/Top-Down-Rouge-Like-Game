#!/usr/bin/env python3
"""THE WING SWEEP AND THE STATIC CHARGE'S SMALL SPARKS AT THE GALLOP, ONE FILM FOR A LOOK, NOTHING WIRED (the lead's ruling of
Dec 6, 2026, 10:52 PM MT: "BEFORE THE WIRING: one film at the gallop, computer and upright phone, true speed then a quarter,
the sweep under a ring mark and a lane mark; I look at it, then ONE sha red first." and "small in place of the crown ..., wired
only after the same film at the gallop shows them read as his own sparks and not as a hit; if they are lost in a crowd the
film says so and I rule again.").

NOTHING HERE IS BUILT. The sweep under the marks, its shape after the pass, the stand-in marks and the small sparks are laid by
the dev page alone (src/world/effects/dev/dev.ts, dev/wings.ts, dev/sparks.ts). The game's painters and the scene are not
touched.

  the pictures, one a tick of the rules (two jobs at a time, never beside a tsc; the pack is the tree's own committed one), into
  out/work/<job>_<p|d> (p: level 1.5, the palest paving; d: level 1.1, the darkest floor):
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level <1.5|1.1> --zoom 0.75 --starter knight_lance --meet 900
      --tick 903 --more <the ticks> --packed public/assets, and
      glw  (904..952):      --pulse 938 --flash holyUnder --wings 0.7,0.7,offer --marksat 904 --marksfrom out/work/tf_scan2/tellscan-wide.json
                            --marksstand "circle,4.36,1.07,0.3;capsule,1.36,1.42,0.15,quarter"
      glwb (936..948):      the same with --wings 0,0,offer            (the twin: the sweep laid at nothing)
      gls  (904..952):      --pulse 934 --flash storm --sparks small --sparkskeep 0.75,1.3,0.1,0.5,0.3 --sparkspaint 0.7
      glsb (932..952):      --pulse 934 --flash storm --hide mutation_storm        (the twin: the sparks painted by nothing)
    and on the palest paving alone (the lead's word of 11:24 PM MT Dec 6, and today's crown for the eye):
      glwr (904..952):      as glw with --flashing reduced --wings 1,1,offer,2     (Reduced, the paint whole, no light laid)
      glwrb (936..948):     as glwb with --flashing reduced
      glst (904..952):      --pulse 934 --flash storm                              (the Static Charge as the game lays it today)
    beside them, for the disk: python3 assets-src/fx-flare/gallop_film_compact.py
  DK_MAIN=<the head the tree holds> [DK_FLOORS=p] python3 -u assets-src/fx-flare/gallop_film.py   (DK_LOOK=1: the measures alone)
    two films to out/work/mail (committed nowhere), the sweep's and the sparks', and proof/gallop-film-measures.json

THE RIDE: the page's rider steers at the crowd from tick 900 and is not halted; he gallops into it. The marks are laid at
tick 904 where he will be when the sweep is laid, and stand there (they hurt nobody).

PROVES before it writes, on the drawn pictures, and dies otherwise: a film's job and its twin are one ride (the same ticks,
his place the same, every picture before the thing is laid equal pixel for pixel); the thing differs from its twin on every
picture of its life, in one run, and the sweep's life is no shorter than the box's 6 steps; he is AT THE GALLOP for
the whole life (his place of the state moves every tick at no less than GALLOP of the fastest of the film). MEASURES on the
drawn pictures: the sweep's px and how far it stands off the twin, and how many px of a mark's EDGE it changes (0 or it
dies); the ticks at which he stands white of a hit (the scene's, said in the bar);
the sparks' px, how wide they lie, how many lie in the box of a foe's picture, and how many foes stand in the scan.
"""
import importlib.util
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
_spec = importlib.util.spec_from_file_location('gallop_film_compact', HERE / 'gallop_film_compact.py')
C = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(C)

WORK = ROOT / 'out/work'
MAIL = ROOT / 'out/work/mail'
MAIN = os.environ.get('DK_MAIN', '')
LOOK = os.environ.get('DK_LOOK', '') == '1'
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
HZ = json.loads((ROOT / 'src/data/settings.json').read_text())['sim_step_hz']['value']   # the rules' ticks a second: the film's pictures a second at true speed
LUM = np.array([0.2126, 0.7152, 0.0722])
FOUND = 8        # PICK of this script: a pixel counts as changed where it stands this much of 255 off the twin
EDGE_DARK = 70   # PICK of this script (as the sheets'): a mark's pixel is of its EDGE where the marked picture's light is under this ...
EDGE_DROP = 50   # ... and at least this much darker than the picture without the marks
WHITE, WHITE_SHARE = 245, 0.25   # PICKS of this script: he stands white of a hit where so many px of his picture's box (as a share of a square L) have every channel at this or over
GALLOP = 0.9     # PICK of this script: at the gallop = no slower than this share of the film's fastest tick
SLOW = 4         # a quarter: each picture so many times
BEFORE, AFTER = 4, 5   # PICK of this script: the quarter begins so many pictures before the thing's first and ends so many after its last
CW, CH, BAR = C.SIZE[0], C.SIZE[1], 80
FLOORS = [('p', 'the palest paving (level 1.5)'), ('d', 'the darkest floor (level 1.1)')]
WINDOWS = [('wide', 'COMPUTER 1920x1080'), ('phoneUpright', 'UPRIGHT PHONE 1179x2556')]
PARTS = [
    # the film it goes into, the part, the job, its twin without the thing, the least pictures of its life, the bar's title, the short word, the floors
    ('wings', 'wings', 'glw', 'glwb', 6, 'THE WING SWEEP after the pass, under the marks at 0.7, a ring mark and a lane mark across it (ON)', 'the sweep', 'pd'),
    # the lead's word of 11:24 PM MT Dec 6: the sweep at the gallop under Reduced too, on the palest paving, where a pale fan would be lost
    ('wings', 'wings reduced', 'glwr', 'glwrb', 6, 'THE WING SWEEP under REDUCED, the paint whole, no light laid, under the same two marks', 'the sweep', 'p'),
    ('sparks', 'sparks', 'gls', 'glsb', 1, 'THE STATIC CHARGE, the offer of SMALL sparks in place of the crown (ON)', 'the sparks', 'pd'),
    # for the eye: what the game lays today, at the same gallop
    ('sparks', 'sparks today', 'glst', 'glsb', 1, 'THE STATIC CHARGE AS BUILT TODAY, the crown of crackles (ON), for the eye', 'the crown', 'p'),
]
FILMS = {
    'wings': 'The wing sweep under a ring mark and a lane mark at the gallop, ON and under Reduced',
    'sparks': 'The Static Charge at the gallop into a crowd, the small sparks beside today\'s crown',
}
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'gallop_film.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def job(tag, f, window):
    d = WORK / f'{tag}_{f}'
    if window == 'phoneUpright' and (WORK / f'{tag}_{f}ph').is_dir():
        d = WORK / f'{tag}_{f}ph'   # a job of the upright phone alone (the darkest floor's, drawn again with the cut about him)
    j = json.loads(next(d.glob('FACTS-*.json')).read_text())
    return d, {s['tick']: s for s in j['stills'] if s['window'] == window and s.get('mode') == 'painted' and 'riderAt' in s}


def pic(d, s, key='file'):
    im = Image.open(d / Path(s[key]).name)
    if im.size != C.SIZE:
        die(f'{d.name} {Path(s[key]).name} is {im.size}, not the cut')
    return np.asarray(im.convert('RGB'))


def off(a, b):
    return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2)


def lum(a):
    return a.astype(float) @ LUM


def case(part, tag, twin_tag, life_wanted, f, window):
    where = f'{part} {f} {window}'
    d, A = job(tag, f, window)
    td, T = job(twin_tag, f, window)
    ticks = sorted(A)
    if ticks != list(range(ticks[0], ticks[-1] + 1)):
        die(f'{where}: the film\'s ticks are not one a picture')
    cut = C.cut_of(f, window)
    k = A[ticks[0]]['pxPerL']
    pulse = next(s['pulse']['tick'] for s in A.values() if s.get('pulse'))
    pics = {t: pic(d, A[t]) for t in ticks}
    # his place of the state, tick by tick: the gallop
    speed = {}
    for t in ticks[1:]:
        a, b = A[t - 1]['riderAt'], A[t]['riderAt']
        speed[t] = float(np.hypot(b['x'] - a['x'], b['y'] - a['y']))
    fastest = max(speed.values())
    # the scene's white of a hit on him (not the thing's): the near-white px in the box of his picture, picture by picture
    white = {}
    for t in ticks:
        rx, ry = A[t]['riderAt']['px'] - cut[0], A[t]['riderAt']['py'] - cut[1]
        box = pics[t][int(max(0, ry - 2.6 * k)):int(max(0, ry + 0.3 * k)), int(max(0, rx - 1.6 * k)):int(max(0, rx + 1.6 * k))]
        white[t] = int((box.min(axis=2) >= WHITE).sum())
    hit = [t for t in ticks if white[t] >= WHITE_SHARE * k * k]
    rows, life = [], []
    for t in sorted(T):
        if t not in A:
            continue
        a, b = A[t]['riderAt'], T[t]['riderAt']
        if abs(a['px'] - b['px']) > 1e-6 or abs(a['py'] - b['py']) > 1e-6 or a['facing'] != b['facing']:
            die(f'{where} tick {t}: the twin is not the same ride (his place)')
        z = pic(td, T[t])
        same = np.array_equal(pics[t], z)
        if t < pulse and not same:
            die(f'{where} tick {t}: the picture differs from its twin before the thing is laid')
        if same:
            continue
        life.append(t)
        o = off(pics[t], z)
        ch = o >= FOUND
        row = {'tick': t, 'step': t - pulse, 'px': int(ch.sum()), 'standsOff': round(float(o[ch].mean()), 1) if ch.any() else 0.0,
               'light': round(float((lum(pics[t]) - lum(z))[ch].mean()), 1) if ch.any() else 0.0, 'speedLs': round(speed[t] * HZ, 2), 'facing': A[t]['riderAt']['facing']}
        ys, xs = np.nonzero(ch)
        if ch.any():
            row['box'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
            row['wide'] = int(xs.max() - xs.min() + 1)
        rx, ry = A[t]['riderAt']['px'] - cut[0], A[t]['riderAt']['py'] - cut[1]
        row['hisGroundPointInTheCut'] = [round(rx, 1), round(ry, 1)]
        if part.startswith('wings'):
            zn = pic(td, T[t], 'nomarks')
            mark = off(z, zn) >= FOUND
            edge = mark & (lum(z) < EDGE_DARK) & (lum(zn) - lum(z) >= EDGE_DROP)
            an = pic(d, A[t], 'nomarks')
            sweep = off(an, zn) >= FOUND      # where the sweep lies, found on the pictures without the marks
            row.update({'sweepPxWithoutTheMarks': int(sweep.sum()), 'sweepInAMarkPx': int((sweep & mark).sum()), 'edgePxInTheSweep': int((sweep & edge).sum()),
                        'edgePxChanged': int((ch & edge).sum()), 'markPxInTheCut': int(mark.sum())})
        else:
            # the foes of the page's list at this picture: in the scan (the data's radius about his ground point) and the sparks' px in the box of a foe's picture
            scan = json.loads((ROOT / 'src/data/settings.json').read_text())['mutation_storm_static_charge']['value'][2] * k
            foes = [b for b in A[t].get('inView', [])]
            near = [b for b in foes if np.hypot(b['px'] - A[t]['riderAt']['px'], b['py'] - A[t]['riderAt']['py']) <= scan]
            on_foe = np.zeros(ch.shape, bool)
            h, w = ch.shape
            for b in foes:
                x, y, r = b['px'] - cut[0], b['py'] - cut[1], b['rPx']
                x0, x1, y0, y1 = int(max(0, x - r)), int(min(w, x + r + 1)), int(max(0, y - 2.5 * r)), int(min(h, y + 0.5 * r + 1))
                if x1 > x0 and y1 > y0:
                    on_foe[y0:y1, x0:x1] = True
            far = np.hypot(xs - rx, ys - ry) if ch.any() else np.zeros(0)
            row.update({'foesInTheScan': len(near), 'foesInTheCut': int(sum(1 for b in foes if 0 <= b['px'] - cut[0] < w and 0 <= b['py'] - cut[1] < h)),
                        'pxInTheBoxOfAFoe': int((ch & on_foe).sum()), 'furthestFromHisGroundPointL': round(float(far.max()) / k, 2) if far.size else 0.0,
                        'whitePx': int((ch & (pics[t].min(axis=2) >= 235)).sum())})
        rows.append(row)
    if not life:
        die(f'{where}: no picture differs from its twin')
    if life != list(range(life[0], life[-1] + 1)):
        die(f'{where}: the life is not one run of pictures ({life})')
    if len(life) < life_wanted:
        die(f'{where}: the thing differs from its twin on {len(life)} pictures, {life_wanted} wanted')
    slow = [t for t in life if speed[t] < GALLOP * fastest]
    if slow:
        die(f'{where}: he is not at the gallop at the ticks {slow} of the life ({[round(speed[t] * HZ, 2) for t in slow]} L a second, the fastest {fastest * HZ:.2f})')
    turned = sorted({A[t]['riderAt']['facing'] for t in life})
    m = {'pxPerL': round(k, 2), 'cut': list(cut), 'ticks': [ticks[0], ticks[-1]], 'laidAtTick': pulse, 'life': [life[0], life[-1]], 'pictures_of_the_life': len(life),
         'gallop': {'fastest_L_a_second': round(fastest * HZ, 2), 'slowest_of_the_life_L_a_second': round(min(speed[t] for t in life) * HZ, 2), 'facing_over_the_life': turned,
                    'L_a_second_tick_by_tick': {t: round(speed[t] * HZ, 2) for t in ticks[1:]}},
         'heStandsWhiteOfAHitAtTheTicks': hit, 'ofThemInTheLife': [t for t in hit if t in life],
         'twinEqualBeforeItIsLaid': int(sum(1 for t in T if t in A and t < pulse)), 'rows': rows}
    if part.startswith('wings'):
        m['marks'] = next(s['marks']['laid'] for s in A.values() if s.get('marks'))
        m['edgePxChangedOverTheLife'] = int(sum(r['edgePxChanged'] for r in rows))
        m['edgePxInTheSweepOverTheLife'] = int(sum(r['edgePxInTheSweep'] for r in rows))
        if m['edgePxChangedOverTheLife']:
            die(f'{where}: {m["edgePxChangedOverTheLife"]} px of a mark\'s edge changed: the sweep is not under the marks')
        if not m['edgePxInTheSweepOverTheLife']:
            die(f'{where}: the sweep crosses no edge of a mark: the film would not show it under one')
    lo, hi = max(ticks[0], life[0] - BEFORE), min(ticks[-1], life[-1] + AFTER)
    return m, A, pics, (lo, hi), life, set(hit)


def main():
    if not MAIN:
        die('say the head the tree holds as DK_MAIN')
    floors = [x for x in FLOORS if x[0] in os.environ.get('DK_FLOORS', 'pd')]
    measures = {'head': MAIN, 'picksOfTheScript': {'found': FOUND, 'edgeDark': EDGE_DARK, 'edgeDrop': EDGE_DROP, 'gallop': GALLOP}, 'cases': {}}
    segs = []
    for f, floor in floors:
        for film, part, tag, twin, life_wanted, title, short, on_floors in PARTS:
            if f not in on_floors or (LOOK and os.environ.get('DK_PARTS') and part not in os.environ['DK_PARTS'].split(',')):
                continue
            got = {}
            for window, wname in WINDOWS:
                m, A, pics, span, life, hit = case(part, tag, twin, life_wanted, f, window)
                measures['cases'][f'{part} {f} {window}'] = m
                got[window] = (m, A, pics, span, life, hit)
                print(f'   he stands white of a hit at {m["heStandsWhiteOfAHitAtTheTicks"]}')
                r = m['rows']
                print(f'{part} {f} {window}: laid at {m["laidAtTick"]}, life {m["life"]} ({m["pictures_of_the_life"]} pictures), gallop {m["gallop"]["slowest_of_the_life_L_a_second"]} to {m["gallop"]["fastest_L_a_second"]} L/s, facing {m["gallop"]["facing_over_the_life"]}')
                print('   px: ' + ' '.join(str(x['px']) for x in r) + ' | off: ' + ' '.join(str(x['standsOff']) for x in r))
                if part.startswith('wings'):
                    print(f'   edge px changed {m["edgePxChangedOverTheLife"]} of {m["edgePxInTheSweepOverTheLife"]} in the sweep; in a mark: ' + ' '.join(str(x['sweepInAMarkPx']) for x in r))
                else:
                    print('   foes in the scan: ' + ' '.join(str(x['foesInTheScan']) for x in r) + ' | px in a foe\'s box: ' + ' '.join(str(x['pxInTheBoxOfAFoe']) for x in r) + ' | wide: ' + ' '.join(str(x.get('wide', 0)) for x in r)
                          + ' | furthest L: ' + ' '.join(str(x['furthestFromHisGroundPointL']) for x in r))
            segs.append((film, f, floor, part, title, short, got))
    if LOOK:
        Path('/tmp/gs/gl/measures.json').write_text(json.dumps(measures, indent=1))
        print('the measures alone: /tmp/gs/gl/measures.json')
        return
    MAIL.mkdir(parents=True, exist_ok=True)
    measures['films'] = []
    for film, what_it_shows in FILMS.items():
        mine = [x[1:] for x in segs if x[0] == film]
        if mine:
            measures['films'].append(write_film(film, what_it_shows, mine))
    (HERE / 'proof' / 'gallop-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')


def write_film(film, what_it_shows, segs):
    f_lab, f_small = font(19, True), font(15)
    W, H = 2 * CW, CH + BAR
    stem = f'Dusk Knight - {what_it_shows}, computer beside upright phone, true speed then a quarter, a trial not built - T55 trial {MAIN[:8]} - {W}x{H}'
    out = MAIL / f'{stem}.mp4'
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    raw = Path(f'/tmp/gs/gl_lossless_{film}.mkv')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(HZ), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    total = 0
    order = []
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for f, floor, part, title, short, got in segs:
        longest = f'{title}. {floor}. A QUARTER OF THE SPEED. Tick 999. Cuts at 100 percent. A TRIAL, NOTHING WIRED. T55 trial {MAIN[:8]}.'
        if probe.textlength(longest, font=f_small) > W - 24:
            die(f'a line of the bar is wider than the film ({probe.textlength(longest, font=f_small):.0f} px): {longest}')
    for f, floor, part, title, short, got in segs:
        wA, wP = got['wide'], got['phoneUpright']
        ticks = list(range(wA[0]['ticks'][0], wA[0]['ticks'][1] + 1))
        lo, hi = min(wA[3][0], wP[3][0]), max(wA[3][1], wP[3][1])
        for speed, times, span in (('TRUE SPEED', 1, ticks), ('A QUARTER OF THE SPEED', SLOW, list(range(lo, hi + 1)))):
            order.append({'floor': f, 'part': part, 'speed': speed, 'ticks': [span[0], span[-1]], 'pictures': len(span) * times})
            for t in span:
                im = Image.new('RGB', (W, H), BG)
                d = ImageDraw.Draw(im)
                for n, (window, wname) in enumerate(WINDOWS):
                    m, A, pics, _, life, hit = got[window]
                    im.paste(Image.fromarray(pics[t]), (n * CW, 0))
                    what = f'{short}, {t - life[0] + 1} of {len(life)}' if t in life else f'no {short.split(" ")[1]} laid'
                    if t in life and not part.startswith('wings'):
                        row = m['rows'][t - life[0]]
                        what += f'; {row["pxInTheBoxOfAFoe"]} of {row["px"]} px on a foe'
                    if t in hit:
                        what += '; HE IS HIT'
                    label = f'{wname}: {what}'
                    if d.textlength(label, font=f_lab) > CW - 24:
                        die(f'a label of the bar is wider than its half: {label}')
                    d.text((n * CW + 12, CH + 6), label, font=f_lab, fill=INK)
                d.line([(CW, 0), (CW, CH)], fill=BG, width=2)
                line = f'{title}. {floor}. {speed}. Tick {t}. Cuts at 100 percent. A TRIAL, NOTHING WIRED. T55 trial {MAIN[:8]}.'
                if d.textlength(line, font=f_small) > W - 24 or d.textlength(LINE, font=f_small) > W - 24:
                    die(f'a line of the bar is wider than the film: {line}')
                d.text((12, CH + 32), line, font=f_small, fill=INK)
                d.text((12, CH + 54), LINE, font=f_small, fill=DIM)
                b = im.tobytes()
                for _ in range(times):
                    enc.stdin.write(b)
                total += times
    enc.stdin.close()
    if enc.wait() != 0:
        die('ffmpeg (the lossless pass) failed')
    seconds = total / HZ
    rate = int((CAP_B - 120_000) * 8 / seconds / 1000)
    common = ['-c:v', 'libx264', '-preset', 'veryslow', '-b:v', f'{rate}k', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
              '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an']
    for no in ('1', '2'):
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), *common, '-pass', no, '-passlogfile', f'/tmp/gs/gl_pass_{film}', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])])
        if r.returncode != 0:
            die(f'ffmpeg pass {no} failed')
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        die(f'the film is {size} B, over {CAP_B}')
    print(f'{out}  {size} B  {seconds:.2f} s; the lossless film stays at {raw} for a look at how the film holds it')
    return {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures_a_second': HZ, 'kbit_a_second_asked': rate, 'order': order}


if __name__ == '__main__':
    main()
