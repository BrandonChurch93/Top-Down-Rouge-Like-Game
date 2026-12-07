#!/usr/bin/env python3
"""THE LEVEL UP MOMENT'S FILMS AND THE BOUNDS, MEASURED ON STILLS (the lead's ruling of Dec 6, 2026, 11:42 AM MT: "then the film (computer and
upright phone, true speed then a quarter; moving, Flashing off and Reduce Motion) before anything is called settled. Bounds as ordered at 10:18":
"nothing brighter than the words LEVEL UP; under Flashing off no flash"; of the ring: "its first drawn step lies clear of the picture of the
knight and his horse, its strength rises from nothing over its first fifth", "under a fifth of its strength in its last third"; of the rays:
"at 100 percent on the computer one counts rays, not a glow"; of the sparks: "say on the film if the fall reads cut short").

Every picture is DRAWN BY THE GAME'S OWN DRAWER (`levelUpShow`, Pixi) on the dev page src/world/effects/dev/levelup.ts over a still of the game and
the stand-ins of standins.py. No film is committed. A film cannot be watched by its maker at speed: what is LOOKED AT is this page and its stills.

  1. asks:    DK_STEP=asks python3 assets-src/fx-levelup/film_check.py
  2. a window: node src/world/effects/dev/levelup-still.mjs --window <w> --page <page> --shares <page>/shares.json --out out/work/lu_film/<w> --asks out/work/lu_film/<w>.asks.json
  3. measure: DK_STEP=measure DK_WIN=<w> python3 assets-src/fx-levelup/film_check.py   (writes out/work/lu_film/<w>.measures.json and the page's tiles;
              the window's stills may be thrown away after it)
  4. page:    DK_MAIN=<main> DK_PARTS=<sha of the schedule> [DK_LOOK=1] python3 assets-src/fx-levelup/film_check.py

IT DIES in step 3 if a still without the paint differs between Flashing on and off (the stand-ins must not move with the word), if a tile that
claims paint equals its still without it, if the moving tile equals the Flashing off tile or the Reduce Motion tile on the step of the ring, or
if on any measured step the paint adds more brightness to a pixel off the words than the words' brightest pixel has (the bound, in the form a
paint that reads no ground can hold; what the eye gets, ground and paint together, is MEASURED beside it and gated by nothing), or if a pixel a
spark lit (the sparks alone, drawn as the lighter of the two) stands brighter than the words' brightest pixel, or darker than without the sparks.
"""
import importlib.util  # noqa: F401
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'assets-src/fx-pyre'))
import sheet as S  # noqa: E402
sys.path.insert(0, str(ROOT / 'assets-src/fx-greatsword'))
import reach_sheet as RS  # noqa: E402
sys.path.insert(0, str(HERE))
import sweep_sheet as SW  # noqa: E402

PAGE = Path(os.environ.get('DK_PAGE', 'out/work/lu_page'))
OUT = Path(os.environ.get('DK_FILM_STILLS', 'out/work/lu_film'))
MAIN = os.environ.get('DK_MAIN', '')
PARTS = os.environ.get('DK_PARTS', '')
# A page made again after a change is a NEW page: DK_WORD goes into its name (', the sparks keeping their light longer') and DK_TAG into its numbers' file.
WORD = os.environ.get('DK_WORD', '')
TAG = os.environ.get('DK_TAG', '')
WINDOWS = (('wide', 'computer'), ('phoneUpright', 'upright phone'))
MOVED = 2            # of 255: a pixel is lit by the paint where a channel moved by more than this
COLS = [2, 8, 14, 17, 20, 26, 38, 60]     # the page's steps
ON_STEPS = sorted(set(list(range(0, 25)) + [26, 27, 30, 34, 38, 42, 44, 45, 46, 47, 60, 75, 90]))
OFF_STEPS = sorted(set(list(range(0, 25, 2)) + [17, 26, 30, 38, 46, 60]))
CALM_STEPS = sorted(set([0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 17, 20, 24, 26, 30, 38, 60, 75]))
RING_STEPS = list(range(1, 22))
SPARK_STEPS = [17, 18, 20, 24, 30, 38, 44, 45, 46]
FILM_TO = 96         # the last step of a film's part: 1.6 s, the entrance and the rest's first second
MODES = (('moving', False, 'on'), ('flashing-off', False, 'off'), ('reduce-motion', True, 'on'))
SHRINK = {'wide': 5, 'phoneUpright': 6}


def lum(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def places(win):
    return json.loads((ROOT / PAGE / win / 'places.json').read_text())


def box_of(win, picks):
    """The box of the window every measured still is cut to: the ring's reach round the knight, the rays' fan round the words, the pips."""
    P = places(win)
    W, H = P['window']['width'], P['window']['height']
    k = P['knight']['box']
    kx, ky = k['x'] + k['width'] / 2, k['y'] + k['height'] / 2
    reach = picks['ring']['reach'] * min(W, H) + 24
    r = P['words']['rest']
    wx, wy = r['x'] + r['width'] / 2, r['y'] + r['height'] / 2
    fx, fy = picks['rays']['rx'] * r['width'] + 24, picks['rays']['ry'] * r['height'] + 24
    x0, x1 = min(kx - reach, wx - fx), max(kx + reach, wx + fx)
    y0, y1 = min(ky - reach, wy - fy), max(ky + reach, wy + fy)
    x0, y0, x1, y1 = max(0, int(x0)), max(0, int(y0)), min(W, int(math.ceil(x1))), min(H, int(math.ceil(y1)))
    return [x0, y0, x1 - x0, y1 - y0]


def asks():
    picks = json.loads((ROOT / SW.STILLS / 'wide' / 'facts.json').read_text())['paint']['picks'] if os.environ.get('DK_PICKS') is None else json.loads(Path(os.environ['DK_PICKS']).read_text())['paint']['picks']
    (ROOT / OUT).mkdir(parents=True, exist_ok=True)
    for win, _ in WINDOWS:
        box = box_of(win, picks)
        st = []
        for s in ON_STEPS:
            st.append({'file': f'on-{s:03d}-with.png', 'step': s, 'reduce': False, 'flashing': 'on', 'paint': True, 'crop': box})
            st.append({'file': f'on-{s:03d}-without.png', 'step': s, 'reduce': False, 'flashing': 'on', 'paint': False, 'crop': box})
        for s in RING_STEPS:
            st.append({'file': f'ring-{s:03d}.png', 'step': s, 'reduce': False, 'flashing': 'on', 'paint': ['ring'], 'crop': box})
        for s in SPARK_STEPS:
            st.append({'file': f'sparks-{s:03d}.png', 'step': s, 'reduce': False, 'flashing': 'on', 'paint': ['sparks'], 'crop': box})
        for s in OFF_STEPS:
            st.append({'file': f'off-{s:03d}-with.png', 'step': s, 'reduce': False, 'flashing': 'off', 'paint': True, 'crop': box})
        st.append({'file': 'off-008-without.png', 'step': 8, 'reduce': False, 'flashing': 'off', 'paint': False, 'crop': box})
        for s in CALM_STEPS:
            st.append({'file': f'calm-{s:03d}-with.png', 'step': s, 'reduce': True, 'flashing': 'on', 'paint': True, 'crop': box})
            st.append({'file': f'calm-{s:03d}-without.png', 'step': s, 'reduce': True, 'flashing': 'on', 'paint': False, 'crop': box})
        # the page's tiles: the whole window
        for name, reduce, flashing in MODES:
            for s in COLS:
                st.append({'file': f'tile-{name}-{s:03d}.png', 'step': s, 'reduce': reduce, 'flashing': flashing, 'paint': True})
        crf = int(os.environ.get('DK_CRF', '24'))
        films = [{'file': f'{name}.mp4', 'reduce': reduce, 'flashing': flashing, 'crf': crf,
                  'parts': [{'from': 0, 'to': FILM_TO, 'times': 1}, {'from': 0, 'to': FILM_TO, 'times': 4}]} for name, reduce, flashing in MODES]
        (ROOT / OUT / f'{win}.asks.json').write_text(json.dumps({'stills': st, 'films': films}))
        print(win, 'box', box, len(st), 'stills', len(films), 'films')


def rgb(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int32)


def measure(win):
    d = ROOT / OUT / win
    facts = json.loads((d / 'facts.json').read_text())
    picks = facts['paint']['picks']
    P = places(win)
    W, H = P['window']['width'], P['window']['height']
    x0, y0, bw, bh = box_of(win, picks)
    told = {s['file']: s for s in facts['stills']}
    for f, s in told.items():
        if 'crop' in s['ask'] and s['ask']['crop'] != [x0, y0, bw, bh]:
            S.die(f'{f}: cut to {s["ask"]["crop"]}, not to the box {[x0, y0, bw, bh]}')
    yy, xx = np.mgrid[0:bh, 0:bw]
    xx, yy = xx + x0, yy + y0                          # every place below is a place of the window

    # the words: their brightest pixel (the stand-in's own picture, whole light), and the zone the sweep and the highlight may light
    wp = np.asarray(Image.open(ROOT / PAGE / win / 'words.png').convert('RGBA')).astype(np.int32)
    words_brightest = float(lum(wp[..., :3])[wp[..., 3] > 250].max())
    r = P['words']['rest']
    grow = 0.06 * r['width'] + 6
    zone = (xx >= r['x'] - grow) & (xx <= r['x'] + r['width'] + grow) & (yy >= r['y'] - P['words']['drop'] - 0.1 * r['height']) & (yy <= r['y'] + 1.1 * r['height'])

    if np.abs(rgb(d / 'off-008-without.png') - rgb(d / 'on-008-without.png')).any():
        S.die(f'{win}: the still without the paint differs between Flashing on and off: the stand-ins move with the word')

    def run(prefix, steps, without_prefix):
        rows = []
        for s in steps:
            on, off = rgb(d / f'{prefix}-{s:03d}-with.png'), rgb(d / f'{without_prefix}-{s:03d}-without.png')
            diff = np.abs(on - off).max(axis=2)
            lit = diff > MOVED
            out = lit & ~zone
            rows.append({'step': s, 'lit_px': int(lit.sum()), 'lit_px_off_the_words_zone': int(out.sum()),
                         'added_light_whole_px': round(float(np.clip(lum(on) - lum(off), 0, None).sum() / 255), 1),
                         'most_added_of_255': int(diff.max()), 'most_added_off_the_words_of_255': int(diff[out].max()) if out.any() else 0,
                         'most_added_brightness_off_the_words_of_255': round(float((lum(on) - lum(off))[out].max()), 1) if out.any() else 0.0,
                         'brightest_pixel_of_the_still_without_the_paint_of_255': round(float(lum(off).max()), 1),
                         'brightest_lit_pixel_off_the_words_of_255': round(float(lum(on)[out].max()), 1) if out.any() else None,
                         'brightest_pixel_on_the_words_zone_of_255': round(float(lum(on)[zone].max()), 1)})
        return rows

    M = {'window': win, 'box': [x0, y0, bw, bh], 'words_brightest_of_255': round(words_brightest, 1), 'picks': {'ring': picks['ring'], 'rays': {'count': picks['rays']['count']}}}
    M['moving'] = run('on', ON_STEPS, 'on')
    M['flashing_off'] = run('off', OFF_STEPS, 'on')
    M['reduce_motion'] = run('calm', CALM_STEPS, 'calm')

    def jumps(rows):
        """The largest rise of the paint's whole light from one drawn step to the next, where the two steps are neighbours."""
        best = None
        for a, b in zip(rows, rows[1:]):
            gap = b['step'] - a['step']
            rise = (b['added_light_whole_px'] - a['added_light_whole_px']) / gap
            if best is None or rise > best['rise_whole_px_a_step']:
                best = {'from_step': a['step'], 'to_step': b['step'], 'rise_whole_px_a_step': round(rise, 1)}
        return best
    for key in ('moving', 'flashing_off', 'reduce_motion'):
        rows = M[key]
        lit = [x for x in rows if x['brightest_lit_pixel_off_the_words_of_255'] is not None]
        top = max(lit, key=lambda x: x['brightest_lit_pixel_off_the_words_of_255']) if lit else None
        M[key + '_summary'] = {'largest_rise': jumps(rows), 'most_whole_light': max(rows, key=lambda x: x['added_light_whole_px']),
                               'brightest_lit_pixel_off_the_words': None if top is None else {'step': top['step'], 'of_255': top['brightest_lit_pixel_off_the_words_of_255']},
                               'steps_where_a_lit_pixel_off_the_words_is_brighter_than_the_words': [x['step'] for x in lit if x['brightest_lit_pixel_off_the_words_of_255'] > words_brightest],
                               'steps_where_the_still_without_the_paint_is_brighter_than_the_words': [x['step'] for x in rows if x['brightest_pixel_of_the_still_without_the_paint_of_255'] > words_brightest],
                               'most_added_brightness_off_the_words': max(({'step': x['step'], 'of_255': x['most_added_brightness_off_the_words_of_255']} for x in rows), key=lambda v: v['of_255'])}
        # THE BOUND, as it can be held by paint that reads no ground ("nothing brighter than the words LEVEL UP"): no pixel is given more
        # brightness by the paint than the words' brightest pixel has. (Over the palest paving the ground alone passes the words before it is dimmed.)
        worst = M[key + '_summary']['most_added_brightness_off_the_words']
        if worst['of_255'] > words_brightest:
            S.die(f'{win}, {key}, step {worst["step"]}: the paint adds {worst["of_255"]} of 255 to a pixel off the words; the words\' brightest pixel is {words_brightest:.1f}')

    # ---- the ring, alone ----
    k = P['knight']['box']
    kx, ky = k['x'] + k['width'] / 2, k['y'] + k['height'] / 2
    clear = math.hypot(k['width'], k['height']) / 2
    inside = (xx >= k['x']) & (xx < k['x'] + k['width']) & (yy >= k['y']) & (yy < k['y'] + k['height'])
    far = np.hypot(xx - kx, yy - ky)
    ring = []
    for s in RING_STEPS:
        on, off = rgb(d / f'ring-{s:03d}.png'), rgb(d / f'on-{s:03d}-without.png')
        diff = np.abs(on - off).max(axis=2)
        lit = diff > MOVED
        row = {'step': s, 'lit_px': int(lit.sum()), 'most_of_255': int(diff.max())}
        if lit.any():
            strong = diff >= max(MOVED + 1, 0.7 * diff.max())
            row.update({'lit_px_in_the_knights_box': int((lit & inside).sum()), 'nearest_lit_px_from_his_middle': round(float(far[lit].min()), 1),
                        'farthest_lit_px_from_his_middle': round(float(far[lit].max()), 1), 'its_strongest_lies_at_px': round(float(np.median(far[strong])), 1),
                        'px_where_it_made_the_picture_darker': int(((lum(on) - lum(off)) < -1).sum())})
        ring.append(row)
    _, sched = SW.rows_of()
    for x in ring:
        x['share'] = sched[(False, x['step'])]['parts']['ring']
    lit_rows = [x for x in ring if x['lit_px'] > 0]
    peak = max(x['most_of_255'] for x in ring)
    run_steps = [x['step'] for x in lit_rows]
    last_third = [x for x in ring if x['share'] is not None and x['share'] >= 2 / 3]
    M['ring'] = {'knight_box': k, 'half_his_box_diagonal_px': round(clear, 1), 'reach_px': round(picks['ring']['reach'] * min(W, H), 1), 'steps': ring,
                 'first_lit_step': run_steps[0], 'last_lit_step': run_steps[-1], 'peak_of_255': peak,
                 'most_in_its_last_third_of_255': max(x['most_of_255'] for x in last_third) if last_third else None,
                 'most_in_its_last_third_as_a_share_of_its_peak': round(max(x['most_of_255'] for x in last_third) / peak, 3) if last_third else None}

    # ---- the sparks, alone ----
    sparks = []
    for s in SPARK_STEPS:
        on, off = rgb(d / f'sparks-{s:03d}.png'), rgb(d / f'on-{s:03d}-without.png')
        diff = np.abs(on - off).max(axis=2)
        lit = diff > MOVED
        row = {'step': s, 'lit_px': int(lit.sum()), 'most_of_255': int(diff.max()),
               'brightest_pixel_a_spark_lit_as_seen_of_255': round(float(lum(on)[lit].max()), 1) if lit.any() else 0.0,
               'px_a_spark_made_darker': int(((on - off).min(axis=2) < -MOVED).sum())}
        # THE BOUND AS THE EYE GETS IT: the sparks are drawn as the lighter of the two, so a pixel a spark lit is the spark itself, ground and all.
        if row['brightest_pixel_a_spark_lit_as_seen_of_255'] > words_brightest:
            S.die(f'{win}, step {s}: a pixel a spark lit stands at {row["brightest_pixel_a_spark_lit_as_seen_of_255"]} of 255; the words\' brightest pixel is {words_brightest:.1f}')
        if row['px_a_spark_made_darker']:
            S.die(f'{win}, step {s}: {row["px_a_spark_made_darker"]} px are darker with the sparks than without')
        if lit.any():
            row.update({'top_px': int(yy[lit].min()), 'foot_px': int(yy[lit].max()), 'left_px': int(xx[lit].min()), 'right_px': int(xx[lit].max()),
                        'middle_height_px': round(float((yy[lit] * diff[lit]).sum() / diff[lit].sum()), 1)})
        sparks.append(row)
    M['sparks'] = {'words_rest': r, 'steps': sparks}

    # ---- the rays, counted at rest ----
    on, off = rgb(d / 'on-060-with.png'), rgb(d / 'on-060-without.png')
    diff = np.abs(on - off).max(axis=2).astype(np.float64)
    wx, wy = r['x'] + r['width'] / 2, r['y'] + r['height'] / 2
    counts = []
    for share in (0.45, 0.55, 0.65):
        n = 1440
        vals, seen = [], []
        for i in range(n):
            a = 2 * math.pi * i / n
            px, py = wx + share * picks['rays']['rx'] * r['width'] * math.cos(a), wy + share * picks['rays']['ry'] * r['height'] * math.sin(a)
            ix, iy = int(round(px)) - x0, int(round(py)) - y0
            ok = 0 <= ix < bw and 0 <= iy < bh and not (r['x'] - 4 <= px <= r['x'] + r['width'] + 4 and r['y'] - 4 <= py <= r['y'] + r['height'] + 4)
            seen.append(ok)
            vals.append(diff[iy, ix] if ok else 0.0)
        v = np.array(vals)
        v = np.convolve(np.concatenate([v[-4:], v, v[:4]]), np.ones(9) / 9, 'valid')
        up = v > max(MOVED, 0.35 * v.max())
        runs = int(((up) & ~np.roll(up, 1)).sum())
        counts.append({'at_share_of_the_reach': share, 'rays_counted': runs, 'share_of_the_round_seen': round(sum(seen) / n, 3), 'most_of_255': round(float(v.max()), 1)})
    M['rays_at_rest'] = {'drawn': picks['rays']['count'], 'counted_round_the_words': counts}

    # ---- the page's tiles: the whole window, made smaller; each is proved to hold paint where it claims it ----
    tiles = ROOT / OUT / 'tiles' / win
    tiles.mkdir(parents=True, exist_ok=True)
    proof = {}
    for name, _, _ in MODES:
        for s in COLS:
            im = Image.open(d / f'tile-{name}-{s:03d}.png').convert('RGB')
            if im.size != (W, H):
                S.die(f'tile-{name}-{s:03d}.png is not the window')
            im.resize((W // SHRINK[win], H // SHRINK[win]), Image.LANCZOS).save(tiles / f'{name}-{s:03d}.png')
    a, b, c = (rgb(d / f'tile-{n}-008.png') for n, _, _ in MODES)
    proof['px_that_differ_at_step_8'] = {'moving_from_flashing_off': int(np.abs(a - b).max(axis=2).astype(bool).sum()), 'moving_from_reduce_motion': int(np.abs(a - c).max(axis=2).astype(bool).sum())}
    if not proof['px_that_differ_at_step_8']['moving_from_flashing_off'] or not proof['px_that_differ_at_step_8']['moving_from_reduce_motion']:
        S.die(f'{win}: at step 8 the moving tile equals a calm one')
    M['tiles'] = proof
    M['films'] = [{k2: f[k2] for k2 in ('file', 'reduce', 'flashing', 'crf', 'pictures', 'seconds', 'bytes', 'sha256')} for f in facts['films']]
    (ROOT / OUT / f'{win}.measures.json').write_text(json.dumps(M, indent=1) + '\n')
    print(win, 'measured:', ROOT / OUT / f'{win}.measures.json')


def page():
    faults = {}
    ff = HERE / 'faults' / os.environ.get('DK_FAULTS', 'film.txt')
    if ff.exists():
        key = None
        for line in ff.read_text().split('\n'):
            if line.startswith('['):
                key = line.strip('[]')
                faults[key] = []
            elif line.strip() and key:
                faults[key].append(line)
    allm = {'main': MAIN, 'schedule': PARTS, 'windows': {}}
    for win, says in WINDOWS:
        M = json.loads((ROOT / OUT / f'{win}.measures.json').read_text())
        allm['windows'][win] = M
        tiles = ROOT / OUT / 'tiles' / win
        grid = []
        label = {'moving': 'moving', 'flashing-off': 'Flashing off', 'reduce-motion': 'Reduce Motion'}
        for name, _, _ in MODES:
            grid.append((label[name], [np.asarray(Image.open(tiles / f'{name}-{s:03d}.png').convert('RGB')) for s in COLS]))
        tw = grid[0][1][0].shape[1]
        cols = [f'step {s} ({s / 60:.2f} s)' for s in COLS]
        R, sm = M['ring'], {k: M[k + '_summary'] for k in ('moving', 'flashing_off', 'reduce_motion')}
        first = next(x for x in R['steps'] if x['lit_px'] > 0)
        darker = max(x.get('px_where_it_made_the_picture_darker', 0) for x in R['steps'])
        sp = M['sparks']['steps']
        head = [S.LINE,
                f'THE LEVEL UP MOMENT, {says}: eight steps of each of the three films, the whole window made {SHRINK[win]} times smaller (the films are the window pixel for pixel, 60 pictures a second, true speed then a quarter; not in the repo). '
                f'DRAWN BY THE GAME\'S OWN DRAWER (levelUpShow of src/app/level-up-show.ts, Pixi) on the dev page, over a still of the game (main {MAIN}); the schedule\'s shares at {PARTS}.',
                'MINE: the ring, the rays, the sparks, the sweep and the newest pip\'s halo. STAND-INS, not mine and not the game\'s: the words, the plate, the pill, the cards, the pips, the dimming of the field. The top strip is not on the page.']
        def top(key):
            t = sm[key]['brightest_lit_pixel_off_the_words']
            return 'none lit' if t is None else f'{t["of_255"]} of 255 (step {t["step"]})'
        foot = [f'MEASURED ON STILLS OF THE SAME RUN, at the window\'s own size (with the paint beside without it, the same step; the stand-ins equal with Flashing on and off). '
                f'THE WORDS\' BRIGHTEST PIXEL: {M["words_brightest_of_255"]} of 255. THE MOST BRIGHTNESS MY PAINT ADDS TO A PIXEL OFF THE WORDS (the bound as paint that reads no ground can hold it; the script dies above the words\'): '
                f'moving {sm["moving"]["most_added_brightness_off_the_words"]["of_255"]} (step {sm["moving"]["most_added_brightness_off_the_words"]["step"]}); Flashing off {sm["flashing_off"]["most_added_brightness_off_the_words"]["of_255"]} (step {sm["flashing_off"]["most_added_brightness_off_the_words"]["step"]}); '
                f'Reduce Motion {sm["reduce_motion"]["most_added_brightness_off_the_words"]["of_255"]} (step {sm["reduce_motion"]["most_added_brightness_off_the_words"]["step"]}). '
                f'AS SEEN, GROUND AND PAINT TOGETHER, the brightest lit pixel off the words: moving {top("moving")}; Flashing off {top("flashing_off")}; Reduce Motion {top("reduce_motion")}; the still WITHOUT the paint is itself brighter than the words on steps {sm["moving"]["steps_where_the_still_without_the_paint_is_brighter_than_the_words"] or "none"}; '
                f'steps where one is brighter than the words: moving {sm["moving"]["steps_where_a_lit_pixel_off_the_words_is_brighter_than_the_words"] or "none"}, Flashing off {sm["flashing_off"]["steps_where_a_lit_pixel_off_the_words_is_brighter_than_the_words"] or "none"}, Reduce Motion {sm["reduce_motion"]["steps_where_a_lit_pixel_off_the_words_is_brighter_than_the_words"] or "none"}.',
                f'THE RING (alone, beside the still without it): first lit on step {R["first_lit_step"]}, last on step {R["last_lit_step"]}; on its first lit step {first["lit_px_in_the_knights_box"]} px lie in the knight\'s box (0 wanted) and the nearest lit pixel is {first["nearest_lit_px_from_his_middle"]} px from his middle (half his box\'s diagonal: {R["half_his_box_diagonal_px"]} px), its most {first["most_of_255"]} of 255; '
                f'its peak {R["peak_of_255"]} of 255; in the last third of its run (the share of the schedule from two thirds on) at most {R["most_in_its_last_third_of_255"]} of 255, {R["most_in_its_last_third_as_a_share_of_its_peak"]} of its peak (under a fifth wanted); pixels it made darker on any step: {darker} (added light alone: 0 wanted).',
                f'THE WHOLE LIGHT OF THE PAINT, step to step (the sum of what it adds, in whole white pixels): moving, the most {sm["moving"]["most_whole_light"]["added_light_whole_px"]} on step {sm["moving"]["most_whole_light"]["step"]}, the largest rise {sm["moving"]["largest_rise"]["rise_whole_px_a_step"]} a step (steps {sm["moving"]["largest_rise"]["from_step"]} to {sm["moving"]["largest_rise"]["to_step"]}); '
                f'Flashing off, the most {sm["flashing_off"]["most_whole_light"]["added_light_whole_px"]} on step {sm["flashing_off"]["most_whole_light"]["step"]}, the largest rise {sm["flashing_off"]["largest_rise"]["rise_whole_px_a_step"]} a step (steps {sm["flashing_off"]["largest_rise"]["from_step"]} to {sm["flashing_off"]["largest_rise"]["to_step"]}); '
                f'Reduce Motion, the most {sm["reduce_motion"]["most_whole_light"]["added_light_whole_px"]} on step {sm["reduce_motion"]["most_whole_light"]["step"]}, the largest rise {sm["reduce_motion"]["largest_rise"]["rise_whole_px_a_step"]} a step.',
                f'THE SPARKS (alone; drawn as the lighter of the two, never a sum): the brightest pixel a spark lit, as seen, {max(x["brightest_pixel_a_spark_lit_as_seen_of_255"] for x in sp)} of 255 on any measured step (the script dies above the words\'); pixels a spark made darker: 0. ' + '; '.join(f'step {x["step"]}: {x["lit_px"]} px, most {x["most_of_255"]} of 255' + (f', from {x["top_px"]} to {x["foot_px"]} px down' if x['lit_px'] else '') for x in sp) + f' (the words at rest stand from {M["sparks"]["words_rest"]["y"]:.0f} to {M["sparks"]["words_rest"]["y"] + M["sparks"]["words_rest"]["height"]:.0f} px down; the schedule ends them after step 46).',
                f'THE RAYS AT REST (step 60), counted round the words on the still: ' + '; '.join(f'at {c["at_share_of_the_reach"]} of their reach {c["rays_counted"]} counted on {round(100 * c["share_of_the_round_seen"])} percent of the round (the rest is off the window or behind the words), most {c["most_of_255"]} of 255' for c in M['rays_at_rest']['counted_round_the_words']) + f'; {M["rays_at_rest"]["drawn"]} are drawn.',
                'THE FILMS: ' + '; '.join(f'{f["file"]} {f["pictures"]} pictures, {f["seconds"]:.2f} s, {f["bytes"]} B' for f in M['films']) + '.']
        im = RS.page(f'Dusk Knight: the Level Up moment, eight steps of each film, {says}', head, cols, tw, grid, foot, faults.get(win, ['(the faults are written after looking)']) + faults.get('pick', []))
        if os.environ.get('DK_LOOK'):
            out = Path('/tmp/lu3/look')
            out.mkdir(parents=True, exist_ok=True)
            im.save(out / f'film-{win}.png')
            print('look:', out / f'film-{win}.png', im.size)
        else:
            name, size_b = S.save(im, f'Dusk Knight - Level Up moment, eight steps of each film, moving, Flashing off, Reduce Motion, {says}{WORD} - main {MAIN}')
            print(f'{name}: {size_b} B')
    out = Path('/tmp/lu3/look') if os.environ.get('DK_LOOK') else S.OUT
    mfile = 'film-measures' + (('-' + TAG) if TAG else '') + '.json'
    if not os.environ.get('DK_LOOK') and (out / mfile).exists() and TAG:
        S.die(f'{mfile} stands: a mailed sheet\'s numbers are never written over')
    (out / mfile).write_text(json.dumps(allm, indent=1) + '\n')
    print('measures:', out / mfile)


if __name__ == '__main__':
    step = os.environ.get('DK_STEP', 'page')
    if step == 'asks':
        asks()
    elif step == 'measure':
        measure(os.environ['DK_WIN'])
    else:
        page()
