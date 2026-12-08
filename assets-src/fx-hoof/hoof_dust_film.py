#!/usr/bin/env python3
"""
THE BADGER'S HOOF-DUST, K IN MOTION BESIDE THE GAME AS IT IS: ONE FILM BEFORE ANY RULING (the lead's ruling of Dec 7, 2026, 8:09 AM MT on the sheet of 1a321567:
"(a) YES, one film before any ruling, K beside the game as it is, riding through a tell and then stopping, computer and upright phone at true size, true speed
then a quarter, AFTER the wings film. (b) YES to your pick: if the film still loses K under the fill, one take of a hoof-dust piece with a firm rim, a line to me
first; Kg is dropped, it weakens the mark. Neither P nor O is built."). The plan: game-plan/boss-cards/LA1-borderland-keep.md l.93 ("a small ring of hoof-dust
puffs under the horse with every stride. When the horse stops, the puffs stop") and l.245. A scratch film: it rides in no round and is committed nowhere. The
dust is a draft on the dev page (src/world/effects/dev/hoof.ts, the way K, listed under the marks); nothing of the game. No take.

THE STILLS (still.mjs --hooffilm: ONE ride of the page a window, the real Powder-Badger of level 1.5, seed 20261202; the page's rider lets the reins go at tick
13745; from tick 13676 each of 125 ticks two pictures, K and the game as it is, each cut from the window at its own size):
  node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --packed public/assets --halt 13745 --hooffilm 13676:125 --hoofbox 880,700,540,380 --out out/work/hk_w
  node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.5 --zoom 0.75 --packed public/assets --halt 13745 --hooffilm 13676:125 --hoofbox 480,1940,400,460 --out out/work/hk_p
    (the two at once, each its own --out, never beside a tsc or a packer; the boxes picked from a run with no box, which writes where he rides at each tick)
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-hoof/hoof_dust_film.py

WHAT THE SCRIPT PROVES before it makes the film, on the drawn pictures alone, for each window (it stops where one fails):
  THE CUT        the first tick's cut is the whole picture's own px in that box, pixel for pixel
  ONE RIDE       the pictures are one tick after another, and on every tick no stride of the page lives, K IS the game as it is, pixel for pixel
  THEY DIFFER    on every tick a stride in the first half of its life lies in the box, K differs from the game as it is (said: the last tick a px differs)
  THROUGH A TELL every stride that wears dust fell while the rules said a throw's tell was on and counted no standing tick of his
  WHEN HE STOPS  from the first tick the rules count him standing, no new stride wears dust; and from the tick the last stride's life ends to the film's end K
                 IS the game as it is (said: how many ticks of the tell were still left then, and the strides' ticks that fell while he stood, each with no dust)
SAID, not held: for each stride, tick by tick, the px K lightens by FOUND or more and the px K changes at all (what is SEEN of it: the horse and the mark's
fill stand over part); the light of the floor and of the mark's fill there are not told apart by this script.
It writes proof/hoof-dust-film-measures.json and, in out/work/mail, the film and one strip of stills at 100 percent (the strip is committed under proof/).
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
WINDOWS = [('wide', 'computer', 'hk_w'), ('phoneUpright', 'upright phone', 'hk_p')]
FOUND = 8        # PICK of this script (as the sheets'): a px is lightened where the sum of its three colours stands so far over the game as it is
TRUE_TIMES, SLOW, SLOW_TIMES = 2, 4, 1   # PICK: the ride twice at true speed, then once at a quarter (each picture four times)
BAR = 96
GAP = 6
CAP_B = 3_000_000
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'hoof_dust_film.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD are wanted')
    measures = {'main': MAIN, 'head': HEAD, 'FOUND': FOUND, 'windows': {}}
    films = {}
    for window, said, folder in WINDOWS:
        D = WORK / folder / f'hooffilm-{window}'
        facts = json.loads((WORK / folder / f'hooffilm-{window}.json').read_text())
        box, pics, life, hz = facts['box'], facts['pictures'], facts['lifeTicks'], facts['perSecond']
        first = pics[0]['tick']
        m = {'said': said, 'size': [facts['width'], facts['height']], 'box': box, 'level': facts['level'], 'seed': facts['seed'], 'px_per_L': facts['pxPerL'],
             'ticks': [first, pics[-1]['tick']], 'stride_life_ticks': life, 'per_second': hz, 'reins_let_go_at_tick': facts['halt']}
        if [p['tick'] for p in pics] != list(range(first, first + len(pics))):
            die(f'{window}: the pictures are not one tick after another')
        # THE CUT
        whole = load(D / facts['wholeOfFirst'])
        k0 = load(D / 'K-0000.png')
        if not np.array_equal(whole[box[1]:box[1] + box[3], box[0]:box[0] + box[2]], k0):
            die(f'{window}: the first cut is not the whole picture\'s px in its box')
        m['cut_equals_the_whole_picture'] = True
        K = [load(D / f'K-{i:04d}.png') for i in range(len(pics))]
        B = [load(D / f'bare-{i:04d}.png') for i in range(len(pics))]
        inbox = lambda s: box[0] <= s['px'] < box[0] + box[2] and box[1] <= s['py'] < box[1] + box[3]
        strides = {}
        for i, p in enumerate(pics):
            same = np.array_equal(K[i], B[i])
            if not p['live']:
                if not same:
                    die(f'{window} tick {p["tick"]}: no stride lives and K is not the game as it is')
                continue
            if same and any(inbox(s) and s['age'] * 2 < life for s in p['live']):
                die(f'{window} tick {p["tick"]}: a stride in the first half of its life lies in the box and K IS the game as it is')
            rise = K[i].astype(np.int32).sum(2) - B[i].astype(np.int32).sum(2)
            changed = (K[i] != B[i]).any(2)
            for s in p['live']:
                e = strides.setdefault(s['tick'], {'stride_tick': s['tick'], 'fell_at_px_in_the_cut': [round(s['px'] - box[0], 1), round(s['py'] - box[1], 1)], 'broadest_px_the_draft_lays': 0, 'px_lightened_by_tick': [], 'px_changed_by_tick': [], 'last_tick_a_px_differs': None})
                e['broadest_px_the_draft_lays'] = max(e['broadest_px_the_draft_lays'], s['widePx'])
                # one stride lives at a time where the life is one stride long; where two live, the count is said for both
                e['px_lightened_by_tick'].append(int((rise >= FOUND).sum()))
                e['px_changed_by_tick'].append(int(changed.sum()))
                if changed.any():
                    e['last_tick_a_px_differs'] = p['tick']
        if not strides:
            die(f'{window}: no stride wears dust in the film')
        # THROUGH A TELL: what the rules said on the tick each dusted stride fell (the page's own log of the strides, with the rules' words of that tick)
        seen = {}
        for p in pics:
            for s in p['lastStrides']:
                seen[s['tick']] = s
        for t in strides:
            s = seen.get(t)
            if s is None:
                die(f'{window}: the stride of tick {t} is not in the page\'s log')
            if not s['told'] or not s['rode'] or s['still'] != 0:
                die(f'{window}: the stride of tick {t} wears dust but the rules said told {s["told"]}, standing ticks {s["still"]}')
        # WHEN HE STOPS
        stood = [p['tick'] for p in pics if p['still'] and p['still'] > 0]
        if not stood:
            die(f'{window}: the rules never count him standing in the film')
        stood_from = stood[0]
        if any(t >= stood_from for t in strides):
            die(f'{window}: a stride wears dust from tick {stood_from} on, when the rules count him standing')
        last_end = max(strides) + life
        for i, p in enumerate(pics):
            if p['tick'] >= last_end and not np.array_equal(K[i], B[i]):
                die(f'{window} tick {p["tick"]}: after the last stride\'s life K is not the game as it is')
        told_after = [p['tick'] for p in pics if p['tick'] >= last_end and p['told']]
        m.update({'strides_that_wear_dust': sorted(strides), 'strides': [strides[t] for t in sorted(strides)],
                  'rules_count_him_standing_from_tick': stood_from, 'last_dust_gone_from_tick': last_end,
                  'ticks_of_a_tell_still_on_after_the_last_dust': len(told_after),
                  'stride_ticks_that_fell_with_no_dust': sorted(t for t, s in seen.items() if t >= first and t not in strides),
                  'the_rules_words_of_those': [{'tick': t, 'told': seen[t]['told'], 'rode': seen[t]['rode'], 'standing_ticks': seen[t]['still']} for t in sorted(seen) if t >= first and t not in strides],
                  'keg_lob_rings_from_liveAt': [[k['from'], k['liveAt']] for k in (pics[-1].get('lobs') or [])]})
        measures['windows'][window] = m
        films[window] = (K, B, pics, sorted(strides), life, hz, box)

    (Kw, Bw, pw, sw, life, hz, bw), (Kp, Bp, pp, sp, _, hz2, bp) = films['wide'], films['phoneUpright']
    if hz != hz2 or len(Kw) != len(Kp):
        die('the two windows are not of one length and rate')
    H = max(bw[3], bp[3])
    W = 2 * bw[2] + 2 * bp[2] + 3 * GAP
    W += W % 2
    FH = H + 22 + BAR
    FH += FH % 2
    MAIL.mkdir(parents=True, exist_ok=True)
    out = MAIL / f'Dusk Knight - The Badgers hoof-dust K beside the game as it is, riding through a tell and stopping, computer and upright phone at true size, a draft on the dev page - main {MAIN[:8]} - {W}x{FH}.mp4'
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    Path('/tmp/hf').mkdir(exist_ok=True)
    raw = Path('/tmp/hf/lossless.mkv')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{FH}', '-r', str(hz), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    f_lab, f_small = font(14, True), font(12)
    xs = [0, bw[2] + GAP, 2 * bw[2] + 2 * GAP, 2 * bw[2] + bp[2] + 3 * GAP]
    heads = ['COMPUTER: the game as it is', 'COMPUTER: K, my offer', 'UPRIGHT PHONE: the game as it is', 'UPRIGHT PHONE: K, my offer']
    where = f'Each pane cut from its window (1920x1080, 1179x2556) at 100 percent. Level 1.5, the real Powder-Badger; the reins let go at tick {measures["windows"]["wide"]["reins_let_go_at_tick"]}. A draft on the dev page, nothing built. SCRATCH: main {MAIN[:8]} under {HEAD[:8]}.'

    def said_of(pics, strides, i):
        p = pics[i]
        t = p['tick']
        dust = next((f'dust of the stride of tick {s}, {t - s} ticks on of {life}' for s in strides if s <= t < s + life), 'no dust')
        return f'tick {t}, {"a tell on" if p["told"] else "no tell"}, {"HE STANDS" if p["still"] else "he rides"}, {dust}'

    total = 0
    for speed_word, times, shows in (('TRUE SPEED', 1, TRUE_TIMES), ('A QUARTER OF THE SPEED', SLOW, SLOW_TIMES)):
        for show in range(shows):
            for i in range(len(Kw)):
                im = Image.new('RGB', (W, FH), BG)
                d = ImageDraw.Draw(im)
                for x, pic, words in zip(xs, (Bw[i], Kw[i], Bp[i], Kp[i]), heads):
                    d.text((x + 4, 3), words, font=f_small, fill=INK)
                    im.paste(Image.fromarray(pic), (x, 22))
                line = f'{speed_word}, showing {show + 1} of {shows}. Computer: {said_of(pw, sw, i)}.'
                line2 = f'Upright phone: {said_of(pp, sp, i)}.'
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
              '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an']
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
    measures['film'] = {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures_a_second': hz, 'kbit_a_second_asked': rate,
                        'order': f'the ride {TRUE_TIMES} times at true speed, then {SLOW_TIMES} time at a quarter (each picture {SLOW} times)'}
    # THE STRIP: each dusted stride 2, 6 and 12 ticks on, then the tick 4 after the first stride that fell while he stood; the game as it is over K, each window, at 100 percent
    cw, ch = 230, 190
    left, top, gap = 130, 58, 6
    cols = []
    for window, said, _ in WINDOWS:
        Kf, Bf, pics, strides, _, _, box = films[window]
        m = measures['windows'][window]
        ticks = [(s + a, f'stride {s}, {a} on') for s in strides[-2:] for a in (2, 6, 12) if a < life]
        nod = [t for t in m['stride_ticks_that_fell_with_no_dust'] if t >= m['rules_count_him_standing_from_tick']]
        if nod and nod[0] + 4 <= pics[-1]['tick']:
            ticks.append((nod[0] + 4, f'HE STANDS, {nod[0]}+4'))
        cols.append((window, said, ticks))
    ncol = max(len(c[2]) for c in cols)
    SW, SH = left + ncol * (cw + gap) + 6, top + 4 * (ch + gap) + 14 + 44
    strip = Image.new('RGB', (SW, SH), BG)
    d = ImageDraw.Draw(strip)
    d.text((12, 8), f'The Badger\'s hoof-dust: K beside the game as it is, through a Keg Lob\'s tell and after he stops; each cut at 100 percent about the knight.', font=font(13, True), fill=INK)
    d.text((12, 28), f'Level 1.5, a real fight, the reins let go at tick {measures["windows"]["wide"]["reins_let_go_at_tick"]}. Main {MAIN[:8]} under {HEAD[:8]}; a draft on the dev page, nothing built.', font=font(12), fill=DIM)
    row = 0
    for window, said, ticks in cols:
        Kf, Bf, pics, strides, _, _, box = films[window]
        for what, frames in (('the game as it is', Bf), ('K, my offer', Kf)):
            y = top + row * (ch + gap) + (14 if row >= 2 else 0)
            d.text((8, y + 4), said, font=font(12, True), fill=INK)
            d.text((8, y + 22), what, font=font(11), fill=DIM)
            for c, (t, words) in enumerate(ticks):
                i = t - pics[0]['tick']
                k = pics[i]['knight']
                cx, cy = int(k['px'] - box[0]), int(k['py'] - box[1])
                x0 = min(max(0, cx - cw // 2), box[2] - cw)
                y0 = min(max(0, cy - ch // 2), box[3] - ch)
                strip.paste(Image.fromarray(frames[i][y0:y0 + ch, x0:x0 + cw]), (left + c * (cw + gap), y))
                if what.startswith('the game'):
                    d.text((left + c * (cw + gap), y - 14), f'tick {t}: {words}', font=font(11), fill=INK)
            row += 1
    words, line, yy = LINE.split(' '), '', SH - 38
    for wd in words:
        if d.textlength(line + ' ' + wd, font=font(11)) > SW - 24:
            d.text((12, yy), line.strip(), font=font(11), fill=DIM)
            yy += 15
            line = ''
        line += ' ' + wd
    d.text((12, yy), line.strip(), font=font(11), fill=DIM)
    name = f'Dusk Knight - The Badgers hoof-dust K beside the game as it is, the last two strides of the tell and the stop, computer and upright phone at true size, a draft on the dev page - main {MAIN[:8]} - {SW}x{SH}.png'
    for old in (HERE / 'proof').glob('Dusk Knight - The Badgers hoof-dust K beside the game as it is, the last two strides*'):
        old.unlink()
    strip.save(HERE / 'proof' / name, optimize=True)
    if (HERE / 'proof' / name).stat().st_size > CAP_B:
        die('the strip is over the cap')
    (MAIL / name).write_bytes((HERE / 'proof' / name).read_bytes())
    measures['strip'] = {'name': name, 'bytes': (HERE / 'proof' / name).stat().st_size}
    (HERE / 'proof' / 'hoof-dust-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out.name}  {size} B  {seconds:.2f} s')
    print(f'{name}  {measures["strip"]["bytes"]} B')


if __name__ == '__main__':
    main()
