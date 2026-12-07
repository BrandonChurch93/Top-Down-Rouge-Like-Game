#!/usr/bin/env python3
"""
THE OGRE'S SHUFFLE DUST AS RULED, IN MOTION: ONE FILM BEFORE ANY BUILD (the lead's mail of Dec 7, 2026, 5:57 AM MT, on the sheet of 86a6c11d: "(a) B, changed in
three ways before its film: the cloud SOFT at its rim from its first tick (no hard disc), no wider than his two boots, strongest on the step and thinned to nothing
by its end, so that what is left behind him is a thinning puff and not a patch; the clods two or three, fallen back within the first third of the life, and OUT if
the film reads them as pebbles. Then ONE film of it at true size, the computer and the upright phone side by side, three steps running, before any build. (b) YES:
the dust stays where the step fell ... say in the film whether the three puffs can be COUNTED while he walks, that is what the card needs of them.").
A scratch film: it rides in no round and is committed nowhere. The dust is a draft on the dev page (src/world/effects/dev/ogre.ts, the way R); nothing of the game.

THE STILLS (still.mjs --ogrefilm: one ride of the page a window, level 1.3, a real fight of the rules; from tick 15430 each of 215 ticks two pictures, the game as
it is and the ruled dust, each cut from the window at its own size; on six ticks a third with the fight's body left out of the drawn copy):
  node src/world/effects/dev/still.mjs --windows wide --level 1.3 --zoom 0.75 --packed public/assets --ogrefilm 15430:215 --ogrebox 500,216,448,416
    --ogrenobody 15436,15438,15582,15584,15611,15613 --out out/work/of_w
  node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.3 --zoom 0.75 --packed public/assets --ogrefilm 15430:215 --ogrebox 110,1330,960,420
    --ogrenobody 15436,15438,15585,15587,15616,15618 --out out/work/of_p
    (the two at once, each its own --out, never beside a tsc or a packer; the boxes picked from a run with no box, which writes where he stands at each tick)
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-ogre/ogre_dust_film.py

WHAT THE SCRIPT PROVES before it makes the film, on the drawn pictures alone, for each window:
  THE CUT       the first tick's cut is the whole picture's own px in that box, pixel for pixel
  ONE RIDE      on every tick the dust's picture is the game as it is, pixel for pixel, outside FAR radii of his about each living step's boot; on a tick no step
                lives it is the game as it is whole
  THEY DIFFER   on each step's tick and the ticks after it the dust's picture differs from the game as it is; said: the last tick of each life a px still differs
  GONE          from the tick a step's life ends no px of it is left (0 wanted)
  THINNING      the light the cloud adds (the sum of the rise of every px lighter than the game as it is by FOUND or more) tick by tick: where it is most, and
                whether it falls from there to the end without a rise
  THE BREADTH   the breadth of the cloud (the px lighter by FOUND or more) at its broadest, against the breadth the draft may lay (its share of his radius, read
                from dev/ogre.ts) AND against his two boots as drawn: the px the twin with no body says are his (BODY or more off it), in the band BAND radii above
                the lowest of them, on the ticks that twin was made
  THE PLACE     the middle of the cloud on a step's first three ticks against the boot's px of the page (0 wanted, said in px)
  THE CLODS     the px darker than the game as it is by FOUND or more: how many on each tick, and the last tick of a life any stands (the first third wanted)
  COUNTED       the ticks between one puff's last px and the next puff's first, and how many separate runs of ticks carry dust
It writes proof/ogre-dust-film-measures.json and, in out/work/mail, the film and one strip of stills at 100 percent (the strip is committed under proof/).
"""
import json
import os
import re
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
WINDOWS = [('wide', 'computer', 'of_w'), ('phoneUpright', 'upright phone', 'of_p')]
FOUND = 8        # PICK of this script (as the sheets'): a px is changed where it stands so far off
FAR = 4.0        # PICK: the box about a boot inside which that step's dust may lie, in radii of his
BODY = 48        # PICK: a px is his where the picture stands so far off the twin with no body (his shadow on the grass stands under it)
BAND = 0.3       # PICK: his boots are his px within so many radii above the lowest of them
SLACK = 2        # PICK: px of leave on a breadth (a soft edge's last px)
TRUE_TIMES, SLOW, SLOW_TIMES = 2, 4, 1   # PICK: the ride twice at true speed, then each step once at a quarter (each picture four times)
LEAD, TAIL = 4, 4                          # PICK: the quarter-speed part shows so many ticks before a step and after its life
BAR = 76
CAP_B = 3_000_000
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'ogre_dust_film.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def picks():
    src = (ROOT / 'src/world/effects/dev/ogre.ts').read_text()
    def one(name):
        m = re.search(r'\b' + name + r': (-?[0-9.]+(?: / [0-9.]+)?)', src)
        if not m:
            die(f'dev/ogre.ts names no {name}')
        return float(eval(m.group(1)))  # a number or a share of two numbers, the draft's own
    return {k: one(k) for k in ('ruledWide', 'ruledClodGone', 'ruledClods')}


def lum(a):
    return a[..., 0].astype(np.float64) * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD are wanted')
    P = picks()
    measures = {'main': MAIN, 'head': HEAD, 'FOUND': FOUND, 'FAR_radii': FAR, 'BODY': BODY, 'BAND_radii': BAND, 'picks_read_from_dev_ogre_ts': P, 'windows': {}}
    films = {}
    for window, said, folder in WINDOWS:
        D = WORK / folder / f'ogrefilm-{window}'
        facts = json.loads((WORK / folder / f'ogrefilm-{window}.json').read_text())
        box = facts['box']
        pics = facts['pictures']
        life = pics[0]['laid']['lifeTicks']
        hz = facts['perSecond']
        m = {'said': said, 'size': [facts['width'], facts['height']], 'box': box, 'level': facts['level'], 'seed': facts['seed'], 'px_per_L': facts['pxPerL'],
             'ticks': [pics[0]['tick'], pics[-1]['tick']], 'life_ticks': life, 'per_second': hz}
        if [p['tick'] for p in pics] != list(range(pics[0]['tick'], pics[0]['tick'] + len(pics))):
            die(f'{window}: the pictures are not one tick after another')
        # THE CUT
        whole = load(D / facts['wholeOfFirst'])
        first = load(D / 'R-0000.png')
        if not np.array_equal(whole[box[1]:box[1] + box[3], box[0]:box[0] + box[2]], first):
            die(f'{window}: the first cut is not the whole picture\'s own px')
        m['cut_equals_the_whole_picture'] = True
        steps = {}
        frames = []
        rise_of, dark_of, breadth_of, any_of = {}, {}, {}, {}
        boots = []
        for p in pics:
            n = f'{p["frame"]:04d}'
            R, bare = load(D / f'R-{n}.png'), load(D / f'bare-{n}.png')
            if R.shape != bare.shape or R.shape[:2] != (box[3], box[2]):
                die(f'{window} tick {p["tick"]}: a cut is not of the box')
            frames.append(R)
            diff = (R != bare).any(axis=2)
            allowed = np.zeros(diff.shape, bool)
            for l in p['live']:
                bx, by, r = l['boot']['px'] - box[0], l['boot']['py'] - box[1], l['body']['rPx']
                x0, x1, y0, y1 = max(0, int(bx - FAR * r)), min(box[2], int(bx + FAR * r)), max(0, int(by - FAR * r)), min(box[3], int(by + FAR * r))
                allowed[y0:y1, x0:x1] = True
                steps.setdefault(l['tick'], {'radius_px': r, 'way': l['way']})
            out = int((diff & ~allowed).sum())
            if out:
                die(f'{window} tick {p["tick"]}: {out} px off the game as it is outside every living step\'s box: not one ride')
            d = lum(R) - lum(bare)
            lighter, darker = d >= FOUND, d <= -FOUND
            any_of[p['tick']] = int(diff.sum())
            rise_of[p['tick']] = float(d[lighter].sum())
            dark_of[p['tick']] = int(darker.sum())
            # one step lives at a time in this ride (proved below): the breadth and the middle are that step's
            if lighter.any():
                ys, xs = np.nonzero(lighter)
                wt = d[ys, xs]
                breadth_of[p['tick']] = (int(xs.max() - xs.min() + 1), float((xs * wt).sum() / wt.sum()) + box[0], float((ys * wt).sum() / wt.sum()) + box[1])
            if len(p['live']) > 1:
                die(f'{window} tick {p["tick"]}: two steps live at once; the script measures one at a time')
            if p['nobody']:
                nb = load(D / f'nobody-{n}.png')
                his = np.abs(bare.astype(np.int16) - nb.astype(np.int16)).max(axis=2) >= BODY
                if not his.any():
                    die(f'{window} tick {p["tick"]}: the twin with no body differs nowhere')
                ys, xs = np.nonzero(his)
                r = p['boss']['r'] * facts['pxPerL']
                low = ys.max()
                band = ys >= low - BAND * r
                boots.append({'tick': p['tick'], 'his_px': int(his.sum()), 'boots_breadth_px': int(xs[band].max() - xs[band].min() + 1), 'lowest_row': int(low) + box[1], 'radius_px': round(r, 2)})
        m['his_two_boots_as_drawn'] = boots
        boots_px = min(b['boots_breadth_px'] for b in boots)
        rows = []
        runs, in_run = [], False
        for p in pics:
            lit = any_of[p['tick']] > 0
            if lit and not in_run:
                runs.append([p['tick'], p['tick']])
            elif lit:
                runs[-1][1] = p['tick']
            in_run = lit
        for at in sorted(steps):
            r = steps[at]['radius_px']
            ticks = [t for t in range(at, at + life) if t in any_of]
            if len(ticks) < life:
                die(f'{window}: the step of tick {at} is not whole in the film')
            if not any_of[at]:
                die(f'{window}: on the step\'s own tick {at} no px differs')
            after = [t for t in range(at + life, at + life + 3) if t in any_of and not any(s != at and s <= t < s + life for s in steps)]
            left = sum(any_of[t] for t in after)
            if left:
                die(f'{window}: {left} px of the step of tick {at} are left after its life')
            last = max(t for t in ticks if any_of[t])
            rises = [rise_of[t] for t in ticks]
            peak = int(np.argmax(rises))
            falls = all(b <= a + 1e-9 for a, b in zip(rises[peak:], rises[peak + 1:]))
            broad = max(breadth_of[t][0] for t in ticks if t in breadth_of)
            cap = P['ruledWide'] * r
            if broad > cap + SLACK:
                die(f'{window}: the cloud of the step of tick {at} is {broad} px broad, the draft\'s cap is {cap:.1f} px')
            place = []
            for p in pics:
                if at <= p['tick'] < at + 3 and p['tick'] in breadth_of:
                    b = p['live'][0]['boot']
                    _, cx, cy = breadth_of[p['tick']]
                    place.append({'ticks_on': p['tick'] - at, 'middle_px': [round(cx, 2), round(cy, 2)], 'boot_px': [b['px'], b['py']], 'off_px': [round(cx - b['px'], 2), round(cy - b['py'], 2)]})
            clod_last = max([t for t in ticks if dark_of[t]], default=None)
            rows.append({'step_tick': at, 'radius_px': r, 'px_differ_on_its_tick': any_of[at], 'last_tick_a_px_differs': last, 'ticks_seen': last - at + 1, 'px_left_after_its_life': left,
                         'light_added_by_tick': [round(v) for v in rises], 'most_light_ticks_on': peak, 'falls_from_there_without_a_rise': bool(falls),
                         'cloud_broadest_px': broad, 'draft_cap_px': round(cap, 2), 'his_two_boots_px': boots_px, 'cloud_over_his_boots_px': broad - boots_px,
                         'place_first_three_ticks': place, 'clod_px_by_tick': [dark_of[t] for t in ticks], 'clods_last_tick_on': None if clod_last is None else clod_last - at,
                         'clods_first_third_ends_ticks_on': life * P['ruledClodGone']})
        m['steps'] = rows
        m['runs_of_ticks_with_dust'] = runs
        m['ticks_with_no_dust_between_puffs'] = [b[0] - a[1] - 1 for a, b in zip(runs, runs[1:])]
        m['ticks_between_steps'] = [b - a for a, b in zip(sorted(steps), sorted(steps)[1:])]
        measures['windows'][window] = m
        films[window] = (frames, pics, sorted(steps), life, hz)
        print(f'{window}: {len(pics)} ticks, the cut is the whole picture\'s px; one ride on every tick; steps {sorted(steps)}; '
              + '; '.join(f'step {r["step_tick"]}: seen {r["ticks_seen"]} of {life} ticks, 0 px left after, most light {r["most_light_ticks_on"]} ticks on, '
                          f'falls without a rise {r["falls_from_there_without_a_rise"]}, broadest {r["cloud_broadest_px"]} px (cap {r["draft_cap_px"]}, boots {boots_px}), '
                          f'clods last {r["clods_last_tick_on"]} ticks on' for r in rows)
              + f'; runs {runs}; gaps {m["ticks_with_no_dust_between_puffs"]}')
    # THE FILM: the two cuts side by side at 100 percent, each tick one picture
    (fw, pw, sw, life, hz), (fp, pp, sp, _, hz2) = films['wide'], films['phoneUpright']
    if hz != hz2 or len(fw) != len(fp):
        die('the two windows are not of one length and one rate')
    hz = int(round(hz))
    H = max(fw[0].shape[0], fp[0].shape[0])
    GAP = 8
    W = fw[0].shape[1] + GAP + fp[0].shape[1]
    W += W % 2
    f_lab, f_small = font(13, True), font(12)
    MAIL.mkdir(parents=True, exist_ok=True)
    out = MAIL / f'Dusk Knight - The Ogres shuffle dust as ruled, three steps running, computer and upright phone side by side at true size, true speed twice then each step at a quarter, SCRATCH - main {MAIN[:8]} - {W}x{H + BAR + (H + BAR) % 2}.mp4'
    FH = H + BAR + (H + BAR) % 2
    if len(out.name.encode()) > 255:
        die('the film\'s name is over 255 bytes')
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    Path('/tmp/of').mkdir(exist_ok=True)
    raw = Path('/tmp/of/lossless.mkv')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{FH}', '-r', str(hz), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    where = f'LEFT the computer (1920x1080), RIGHT the upright phone (1179x2556), each cut from its window at 100 percent. Level 1.3, a real fight. A draft on the dev page, nothing built. SCRATCH: main {MAIN[:8]} under {HEAD[:8]}.'
    slow = sorted({i for s in sw for i in range(s - LEAD - pw[0]['tick'], s + life + TAIL - pw[0]['tick'])} | {i for s in sp for i in range(s - LEAD - pp[0]['tick'], s + life + TAIL - pp[0]['tick'])})
    slow = [i for i in slow if 0 <= i < len(fw)]
    total = 0

    def said_of(pics, steps, i):
        t = pics[i]['tick']
        for k, s in enumerate(steps):
            if s <= t < s + life:
                return f'step {k + 1}, {t - s} ticks on of {life}'
        return 'no dust'

    for speed_word, times, shows, which in (('TRUE SPEED', 1, TRUE_TIMES, list(range(len(fw)))), ('A QUARTER OF THE SPEED, the steps alone', SLOW, SLOW_TIMES, slow)):
        for show in range(shows):
            for i in which:
                im = Image.new('RGB', (W, FH), BG)
                im.paste(Image.fromarray(fw[i]), (0, 0))
                im.paste(Image.fromarray(fp[i]), (fw[0].shape[1] + GAP, 0))
                d = ImageDraw.Draw(im)
                line = f'{speed_word}, showing {show + 1} of {shows}. Computer: tick {pw[i]["tick"]}, {said_of(pw, sw, i)}. Upright phone: tick {pp[i]["tick"]}, {said_of(pp, sp, i)}.'
                for words in (line, where, LINE):
                    if d.textlength(words, font=f_small) > W - 24:
                        die(f'a line of the bar is wider than the film: {words[:60]}')
                d.text((12, H + 8), line, font=f_lab if d.textlength(line, font=f_lab) <= W - 24 else f_small, fill=INK)
                d.text((12, H + 30), where, font=f_small, fill=DIM)
                d.text((12, H + 50), LINE, font=f_small, fill=DIM)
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
              '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an']
    for no in ('1', '2'):
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), *common, '-pass', no, '-passlogfile', '/tmp/of/pass', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])])
        if r.returncode != 0:
            raw.unlink()
            die(f'ffmpeg pass {no} failed')
    raw.unlink()
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        die(f'the film is {size} B, over {CAP_B}')
    measures['film'] = {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures_a_second': hz, 'kbit_a_second_asked': rate,
                        'order': f'the ride {TRUE_TIMES} times at true speed, then the steps alone ({LEAD} ticks before each to {TAIL} after its life) {SLOW_TIMES} time at a quarter (each picture {SLOW} times)'}
    # THE STRIP: each step at 0, 4, 8, 12, 16, 20 ticks on, both windows, cut about the boot at 100 percent (what the film's faults are read from)
    ages = (0, 4, 8, 12, 16, 20)
    cw, ch = 200, 150
    left, top, gap = 150, 58, 6
    SW, SH = left + len(ages) * (cw + gap), top + 6 * (ch + gap) + 44
    strip = Image.new('RGB', (SW, SH), BG)
    d = ImageDraw.Draw(strip)
    d.text((12, 8), f'The Ogre\'s shuffle dust as ruled: three steps, {", ".join(str(a) for a in ages)} ticks on of {life}; each cut at 100 percent. Main {MAIN[:8]} under {HEAD[:8]}; a draft, nothing built.', font=font(13, True), fill=INK)
    for c, a in enumerate(ages):
        d.text((left + c * (cw + gap), top - 20), f'{a} ticks on', font=font(12, True), fill=INK)
    row = 0
    for window, said, _ in WINDOWS:
        frames, pics, steps, _, _ = films[window]
        box = measures['windows'][window]['box']
        for k, s in enumerate(steps):
            y = top + row * (ch + gap)
            d.text((12, y + 4), said, font=font(12, True), fill=INK)
            d.text((12, y + 22), f'step {k + 1}, tick {s}', font=font(12), fill=DIM)
            for c, a in enumerate(ages):
                i = s + a - pics[0]['tick']
                b = pics[i]['live'][0]['boot']
                cx, cy = int(b['px'] - box[0]), int(b['py'] - box[1])
                x0 = min(max(0, cx - cw // 2), box[2] - cw)
                y0 = min(max(0, cy - ch * 2 // 3), box[3] - ch)
                strip.paste(Image.fromarray(frames[i][y0:y0 + ch, x0:x0 + cw]), (left + c * (cw + gap), y))
            row += 1
    words, line, yy = LINE.split(' '), '', SH - 38
    for wd in words:
        if d.textlength(line + ' ' + wd, font=font(11)) > SW - 24:
            d.text((12, yy), line.strip(), font=font(11), fill=DIM)
            yy += 15
            line = ''
        line += ' ' + wd
    d.text((12, yy), line.strip(), font=font(11), fill=DIM)
    name = f'Dusk Knight - The Ogres shuffle dust as ruled, three steps tick by tick, computer and upright phone at true size, a draft on the dev page - main {MAIN[:8]} - {SW}x{SH}.png'
    for old in (HERE / 'proof').glob('Dusk Knight - The Ogres shuffle dust as ruled, three steps tick by tick*'):
        old.unlink()
    strip.save(HERE / 'proof' / name, optimize=True)
    if (HERE / 'proof' / name).stat().st_size > CAP_B:
        die('the strip is over the cap')
    (MAIL / name).write_bytes((HERE / 'proof' / name).read_bytes())
    measures['strip'] = {'name': name, 'bytes': (HERE / 'proof' / name).stat().st_size}
    (HERE / 'proof' / 'ogre-dust-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out.name}  {size} B  {seconds:.2f} s')
    print(f'{name}  {measures["strip"]["bytes"]} B')


if __name__ == '__main__':
    main()
