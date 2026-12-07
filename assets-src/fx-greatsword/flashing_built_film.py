#!/usr/bin/env python3
"""THE BUILT RULE OF THE PLAYER'S `flashing` IN MOTION: THE FILM, ON BESIDE REDUCED BESIDE OFF (the lead's ruling of Dec 6,
2026, 7:09 PM MT: "a film of the built rule (on, reduced, off)"; his sixth point, a pulse on small bodies: "UNKNOWN until
the film").

The Greatsword's cuts of the page's own ride in a crowd on the palest paving, the game's own painter, the scene handed the
player's word; computer and upright phone, each at true speed and then at a quarter. Nothing of the dev page lays anything.

  the pictures, one a step of the scene (two jobs at a time, never beside a tsc; the pack is the main's own, copied to
  out/work/pack_t54/assets), for <W> of wide, phoneUpright and each word and its twin with the blow's painter laying nothing:
    node src/world/effects/dev/still.mjs --windows <W> --level 1.5 --zoom 0.75 --meet 900 --halt 926 --starter greatsword --reach greatsword
      --reachfrom 924 --reachfilm 64 --packed out/work/pack_t54/assets
      --reachstate today [--flashing reduced|off]   --out out/work/fbf_<W>_<on|red|off>
      --reachstate none  [--flashing reduced|off]   --out out/work/fbf_<W>_<bareon|barered|bareoff>
    beside them, for the disk: python3 assets-src/fx-greatsword/flashing_built_film_compact.py (each picture cut to the film's
    own cut about him, lossless; it waits on /tmp/gs/fbf/queue.done)
  DK_MAIN=<the main the tree holds> python3 -u assets-src/fx-greatsword/flashing_built_film.py
  THE SECOND FILM, iPad and sideways phone (the lead's word of Dec 6, 10:28 PM MT), on a trial's head with its own committed pack
  (--packed public/assets): DK_WINDOWS=ipad,phoneSideways DK_HEAD_WORD="T55 trial" DK_MAIN=<the head> python3 -u ...; its measures
  to proof/flashing-built-film-measures-ipad-phoneSideways.json
    the film to out/work/mail (committed nowhere) and proof/flashing-built-film-measures.json

PROVES before it writes, on the drawn pictures, and dies otherwise: the six of a window are one ride (picture for picture the
same tick, the same step, the same shapes of the rules, the knight on the same pixel); on every picture on which the page
lists a cut as drawn and not yet spent each word differs from its twin (the pictures of a spent cut equal to it are counted); under REDUCED and under OFF no more than LIGHTER of the cut's pixels are lighter than
under ON by more than 1 of 255 (where the twins are equal). MEASURES, picture by picture of each cut: the far end against the
picture with no blow and how far the cut is found (as the sheet of stills does), and the box about ONE small body in the cut
(the one with the most of the cut's own white under ON): how much lighter the box stands than in the twin, and from one
picture to the next how much that changes: the pulse, if there is one.
"""
import importlib.util
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('fb_sheet', HERE / 'flashing_built_sheet.py')
FB = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(FB)

WORK = ROOT / 'out/work'
MAIL = ROOT / 'out/work/mail'
MAIN = os.environ.get('DK_MAIN', '')
CAP_B = 3_000_000
LINE = FB.S.LINE
LOOK = 'greatsword'
ALL_WINDOWS = {'wide': ('COMPUTER, the window 1920x1080', 'computer'), 'phoneUpright': ('UPRIGHT PHONE, the window 1179x2556', 'upright phone'),
               'ipad': ('IPAD, the window 2048x1536', 'iPad'), 'phoneSideways': ('SIDEWAYS PHONE, the window 2556x1179', 'sideways phone')}
# DK_WINDOWS: the two windows of this film, in their order (the first film: wide,phoneUpright; the second: ipad,phoneSideways)
ASKED = os.environ.get('DK_WINDOWS', 'wide,phoneUpright').split(',')
WINDOWS = [(w, ALL_WINDOWS[w][0]) for w in ASKED]
# DK_HEAD_WORD: what the head the tree holds is called in the film's name and bar (main, or a trial's name)
HEAD_WORD = os.environ.get('DK_HEAD_WORD', 'main')
# the film's own cut of each window's picture (left, top, right, bottom), made by the compactor for the disk: about him, at 100 percent
# (the iPad's and the sideways phone's: about his ground point as the page's facts gave it on a first short run, 1018, 953 and 1272, 636)
CUT = {'wide': (640, 215, 1280, 935), 'phoneUpright': (263, 1530, 903, 2250), 'ipad': (698, 534, 1338, 1254), 'phoneSideways': (952, 216, 1592, 936)}
CW, CH, BAR = 640, 720, 80
WAYS = (('on', 'today', 'bareon', 'none', 'ON'), ('red', 'today-flashing-reduced', 'barered', 'none-flashing-reduced', 'REDUCED'),
        ('off', 'today-flashing-off', 'bareoff', 'none-flashing-off', 'OFF'))
SLOW = 4          # a quarter: each picture so many times
PER_SECOND = 60   # the scene's steps a second (the json says the ride's; checked)
BEFORE, AFTER = 6, 10   # PICK of this script: the film begins so many pictures before the first cut's first and ends so many after the last cut's last
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'flashing_built_film.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(window, folder, name):
    j = json.loads((WORK / f'fbf_{window}_{folder}/reachfilm-{window}-{LOOK}-{name}.json').read_text())
    pics = []
    for p in j['pictures']:
        im = Image.open(WORK / f'fbf_{window}_{folder}/reachfilm-{window}-{LOOK}-{name}' / f'{p["frame"]:04d}.png')
        if im.size != (CW, CH):
            die(f'{window} {folder} picture {p["frame"]} is {im.size}, not the cut')
        pics.append(np.asarray(im.convert('RGB')))
    return j, pics


def window_case(window):
    cut = CUT[window]
    js, pics, twins = {}, {}, {}
    for key, name, tf, tn, _ in WAYS:
        js[key], pics[key] = load(window, key, name)
        jt, twins[key] = load(window, tf, tn)
        for which, j in ((key, js[key]), ('twin ' + key, jt)):
            if j.get('perSecond') not in (None, PER_SECOND):
                die(f'{window} {which}: the ride steps {j.get("perSecond")} a second')
            if len(j['pictures']) != len(js['on']['pictures']):
                die(f'{window} {which}: {len(j["pictures"])} pictures, ON has {len(js["on"]["pictures"])}')
            for a, b in zip(j['pictures'], js['on']['pictures']):
                if (a['tick'], a['step'], a['shapes']) != (b['tick'], b['step'], b['shapes']) or abs(a['rider']['px'] - b['rider']['px']) > 1e-6 or abs(a['rider']['py'] - b['rider']['py']) > 1e-6:
                    die(f'{window} {which}: picture {a["frame"]} is not the same ride as ON')
    P = js['on']['pictures']
    n = len(P)
    cuts = {}
    # a cut's pictures: those on which the page lists its shape as drawn (dev.ts, blowsDrawn: the state `live`), which is the scene's own clock; the rules may stand on a
    # tick meanwhile (a hit holds them) and still list it
    spent = {}
    for i, p in enumerate(P):
        for it in p['drawn']['items']:
            if it['look'] == LOOK and it['state'] == 'live':
                if not cuts.get(it['id']) or cuts[it['id']][-1] != i:
                    cuts.setdefault(it['id'], []).append(i)
                spent[(it['id'], i)] = it['t']
    if not cuts:
        die(f'{window}: the page lists no cut as drawn in the film')
    lum = {key: [a.astype(float) @ FB.LUM for a in pics[key]] for key in pics}
    tlum = {key: [a.astype(float) @ FB.LUM for a in twins[key]] for key in pics}
    blows = []
    lighter_px, moved_on = {'red': 0, 'off': 0}, 0
    equal = {key: 0 for key in pics}
    for bid, idx in cuts.items():
        rows = []
        for i in idx:
            item = FB.shape_of(P[i], LOOK)
            row = {'picture': i, 'tick': P[i]['tick'], 'step': P[i]['step']}
            for key in pics:
                if np.array_equal(pics[key][i], twins[key][i]):
                    # a spent cut is listed a few pictures more and lays nothing by its end: counted and said; the script dies where a cut not yet spent equals its twin
                    if spent[(bid, i)] < 1:
                        die(f'{window} {key}: picture {i} (tick {P[i]["tick"]}) is equal to its twin while the cut is not spent')
                    equal[key] += 1
                    row[key] = None
                    continue
                m = FB.far_end(pics[key][i], twins[key][i], item, 'sector', cut, FB.others_of(P[i], LOOK, item)) if item else None
                row[key] = None if m is None else {'farLiftAbs': m['farLiftAbs'], 'foundTo': m['foundTo'], 'floorUneven': m['floorUneven']}
            same = np.all(twins['on'][i] == twins['red'][i], axis=2) & np.all(twins['on'][i] == twins['off'][i], axis=2)
            moved_on += int(np.any(pics['on'][i] != twins['on'][i], axis=2).sum())
            for key in ('red', 'off'):
                lighter_px[key] += int(((lum[key][i] - lum['on'][i])[same] > 1.0).sum())
            rows.append(row)
        # ONE small body in the cut: the one with the most of the cut's own white in its box under ON, on any picture of the cut
        best = None
        for i in idx:
            for b in P[i]['bodies']:
                m = FB.box_white(pics['on'][i], twins['on'][i], b, cut)
                if m and m['blowOn'] > 0.2 and (best is None or m['whiteOfBlow'] > best[0]):
                    best = (m['whiteOfBlow'], b['id'], i)
        body = None
        if best:
            _, body_id, at = best
            track = []
            for i in range(max(0, idx[0] - 2), min(n, idx[-1] + AFTER + 1)):
                b = [x for x in P[i]['bodies'] if x['id'] == body_id]
                if not b:
                    continue
                per = {key: FB.box_white(pics[key][i], twins[key][i], b[0], cut) for key in pics}
                if any(v is None for v in per.values()):
                    continue
                track.append({'picture': i, 'tick': P[i]['tick'], 'step': P[i]['step'], **{key: {'lighter': per[key]['lighter'], 'whiteOfBlow': per[key]['whiteOfBlow']} for key in per}})
            b0 = [x for x in P[at]['bodies'] if x['id'] == body_id][0]
            pulse = {}
            for key in pics:
                v = [t[key]['lighter'] for t in track]
                steps = [abs(v[k + 1] - v[k]) for k in range(len(v) - 1) if track[k + 1]['picture'] == track[k]['picture'] + 1]
                peak = max(v) if v else 0.0
                pulse[key] = {'most': round(peak, 1), 'most_change_picture_to_picture': round(max(steps), 1) if steps else 0.0,
                              'pictures_over_half_of_the_most': int(sum(1 for x in v if peak > 0 and x >= peak / 2)),
                              'white_of_cut_most_percent': round(max(t[key]['whiteOfBlow'] for t in track) * 100, 1) if track else 0.0}
            body = {'body': b0['body'], 'radiusPx': b0['rPx'], 'pictures_tracked': len(track), 'pulse': pulse, 'track': track}
        shown = [r['picture'] for r in rows if r['on']]
        blows.append({'id': bid, 'pictures': [idx[0], idx[-1]], 'pictures_on_which_it_differs_from_the_twin_under_on': len(shown), 'ticks': [P[idx[0]]['tick'], P[idx[-1]]['tick']], 'steps': [P[idx[0]]['step'], P[idx[-1]]['step']],
                      'the_rules_stand_on_one_tick_for_pictures': int(max((sum(1 for q in P if q['tick'] == P[i]['tick']) for i in idx), default=1)), 'rows': rows, 'body': body})
    if max(lighter_px.values()) > FB.LIGHTER * moved_on:
        die(f'{window}: {lighter_px} pixels are lighter under reduced or off than under on, of {moved_on} of the cut')
    # how long the cut's picture stands after the rules' last tick: the pictures where a word still differs from its twin
    last = max(i for b in blows for i in range(b['pictures'][0], b['pictures'][1] + 1))
    stays = {key: int(sum(1 for i in range(last + 1, n) if not np.array_equal(pics[key][i], twins[key][i]))) for key in pics}
    first = min(b['pictures'][0] for b in blows)
    lo, hi = max(0, first - BEFORE), min(n, last + AFTER + 1)
    return {'pictures': n, 'shown': [lo, hi - 1], 'ticks': [P[lo]['tick'], P[hi - 1]['tick']], 'steps': [P[lo]['step'], P[hi - 1]['step']], 'pxPerL': round(js['on']['pxPerL'], 2),
            'lighterThanOnPx': lighter_px, 'picturesOfACutEqualToTheTwin': equal, 'pixelsOfTheCutUnderOn': moved_on, 'picturesAfterTheLastCutStillDifferentFromTheTwin': stays, 'cuts': blows}, P, pics, (lo, hi)


def main():
    if not MAIN:
        die('say the main the tree holds as DK_MAIN')
    measures = {'main': MAIN, 'headWord': HEAD_WORD, 'cut': {w: CUT[w] for w in ASKED}, 'windows': {}}
    films = []
    for window, title in WINDOWS:
        m, P, pics, span = window_case(window)
        measures['windows'][window] = m
        films.append((window, title, m, P, pics, span))
        for b in m['cuts']:
            rows = [r for r in b['rows'] if r['on'] and r['red'] and r['off']]
            print(f'{window}: cut {b["id"]} ticks {b["ticks"]} steps {b["steps"]}; far end on/red/off, picture by picture: ' + ' '.join(f'{r["on"]["farLiftAbs"]:.0f}/{r["red"]["farLiftAbs"]:.0f}/{r["off"]["farLiftAbs"]:.0f}' for r in rows))
            print(f'   found to: ' + ' '.join(f'{r["on"]["foundTo"]:.2f}/{r["red"]["foundTo"]:.2f}/{r["off"]["foundTo"]:.2f}' for r in rows))
            if b['body']:
                print(f'   body {b["body"]["body"]} r {b["body"]["radiusPx"]}: {json.dumps(b["body"]["pulse"])}')
                print('   box lighter on/red/off: ' + ' '.join(f'{t["on"]["lighter"]:.0f}/{t["red"]["lighter"]:.0f}/{t["off"]["lighter"]:.0f}' for t in b['body']['track']))
        print(f'{window}: shown {m["shown"]}, lighter than on {m["lighterThanOnPx"]} of {m["pixelsOfTheCutUnderOn"]}; after the last cut {m["picturesAfterTheLastCutStillDifferentFromTheTwin"]}')
    if os.environ.get('DK_LOOK') == '1':
        Path('/tmp/gs/fbf').mkdir(parents=True, exist_ok=True)
        Path('/tmp/gs/fbf/measures.json').write_text(json.dumps(measures, indent=1))
        print('the measures alone: /tmp/gs/fbf/measures.json')
        return
    f_lab, f_small = font(19, True), font(15)
    total = sum((x[5][1] - x[5][0]) * (1 + SLOW) for x in films)
    MAIL.mkdir(parents=True, exist_ok=True)
    W, H = 3 * CW, CH + BAR
    stem = f'Dusk Knight - The Greatsword\'s cut under Flashing, the built rule, ON beside REDUCED beside OFF, on the palest paving, true speed then a quarter, {" and ".join(ALL_WINDOWS[w][1] for w in ASKED)} - {HEAD_WORD} {MAIN[:8]} - {W}x{H}'
    out = MAIL / f'{stem}.mp4'
    if out.exists():
        die(f'{out.name} exists: a film already made is not made again')
    raw = Path('/tmp/gs/fbf_lossless.mkv')
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(PER_SECOND), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', '-pix_fmt', 'yuv444p', str(raw)], stdin=subprocess.PIPE)
    for window, title, m, P, pics, (lo, hi) in films:
        cut_of = {}
        for b in m['cuts']:
            for i in range(b['pictures'][0], b['pictures'][1] + 1):
                cut_of[i] = (i - b['pictures'][0] + 1, b['pictures'][1] - b['pictures'][0] + 1)
        for speed, times in (('TRUE SPEED', 1), ('A QUARTER OF THE SPEED', SLOW)):
            for i in range(lo, hi):
                im = Image.new('RGB', (W, H), BG)
                d = ImageDraw.Draw(im)
                for k, (key, _, _, _, word) in enumerate(WAYS):
                    im.paste(Image.fromarray(pics[key][i]), (k * CW, 0))
                    d.text((k * CW + 12, CH + 6), {'on': 'ON: the cut as paint and, over it, as added light', 'red': 'REDUCED: the added light not laid, the paint stays',
                                                  'off': 'OFF: the added light not laid, the paint stays'}[key], font=f_lab, fill=INK)
                for k in (1, 2):
                    d.line([(k * CW, 0), (k * CW, CH)], fill=BG, width=2)
                what = f'THE CUT, picture {cut_of[i][0]} of {cut_of[i][1]} of its life by the rules' if i in cut_of else 'no cut listed by the rules'
                line = f'{title}, cut about him at 100 percent. {speed}. Step {P[i]["step"]} of the scene, tick {P[i]["tick"]}: {what}. The game\'s own painter; the page lays nothing. {HEAD_WORD[0].upper() + HEAD_WORD[1:]} {MAIN[:8]}.'
                if d.textlength(line, font=f_small) > W - 24 or d.textlength(LINE, font=f_small) > W - 24:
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
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), *common, '-pass', no, '-passlogfile', '/tmp/gs/fbf_pass', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])])
        if r.returncode != 0:
            die(f'ffmpeg pass {no} failed')
    raw.unlink()
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        die(f'the film is {size} B, over {CAP_B}')
    measures['film'] = {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures_a_second': PER_SECOND, 'kbit_a_second_asked': rate,
                        'order': f'each window at true speed, then at a quarter (each picture four times); the {ALL_WINDOWS[ASKED[0]][1]} first'}
    name = 'flashing-built-film-measures.json' if ASKED == ['wide', 'phoneUpright'] else f'flashing-built-film-measures-{"-".join(ASKED)}.json'
    (HERE / 'proof' / name).write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out}  {size} B  {seconds:.2f} s')


if __name__ == '__main__':
    main()
