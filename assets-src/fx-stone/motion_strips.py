#!/usr/bin/env python3
"""THE TWO STRIPS IN MOTION: THE RUNE STONES AND THE THUNDER BELL, TICK BY TICK, ONE STATE (Dec 10, 2026; the
lead's fx73: "Go on with the two strips in motion (Bell, stones)").

A strip is ONE head's look on ticks on end of the game's own first level: what a film would show, frame by frame,
with the step of every tick MEASURED on the stills themselves. It is no film: nothing here says how it reads at
speed.

THE CONTROL: every tick is drawn twice from the same ride, once as the game draws it and once with the weapon's
shape painted by nothing (src/world/effects/dev/still.mjs --muteshapes, a hook of the dev page alone). What
differs between the two IS what the painter drew, read from the drawn picture and not from the state.

TWO HANDS, run from the repository's root:
  python3 assets-src/fx-stone/motion_strips.py stills stones|bell <folder under out/work> --as <commit>
      the two rides' stills of that subject's ticks (the computer's window, the pack as it stands in
      public/assets), one job after the other. Refuses a tree whose src/ is not that of the commit named, and a
      disk under the lead's line.
  python3 assets-src/fx-stone/motion_strips.py sheet stones|bell --of <folder> --main <sha> [--look] [--faults ..]
      the leaf and its record under the subject's own proof/ folder.

PROVED before a leaf is written (the script stops where one fails):
  1. the folder is of one commit, its src/ the tree's when the stills were made; every still is the file its
     facts name; at every tick the two rides hold the same knight, the same bodies and the same shapes at the
     same pixels (one ride, twice);
  2. at every tick where the facts list the subject's shape in the cut, the two stills are NOT equal pixel for
     pixel there; at every tick where they list none, the two are equal pixel for pixel in the whole window;
  3. THE STONES, for the one stone followed in each row, MEASURED ON THE STILLS: every pixel that differs about it
     lies within the trace's reach as laid (and the room said) of the drawn stone's middle or of its shadow;
     the stone's FRONT (the foremost pixel the painter lit along its way) moves over the ground, from tick to
     tick of a straight flight, by the step of the data's speed (the room said; the window's own move over the
     ground is taken out by the ground's fixed point of the facts); how far behind the front the last lit pixel
     lies, tick by tick (the trace's length as drawn);
  4. THE BELL, for each strike of the peal, MEASURED ON THE STILLS: every pixel that differs lies in the bolt's
     box as laid over a strike (the pack's own frame) with the room said; the bolt's foot (the lowest row it
     lit) against the strike's place, and its middle column against the strike's (the offset said, 0 wanted);
     the weight of what it painted, tick by tick, as a share of its heaviest tick (the fade as drawn).
The radius, the speed and the flight's height are read by name from src/data, the picks from the commit's own
painter, the bolt's frame from the pack's own file. None is typed here.
"""
import argparse
import hashlib
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # the sheets' helpers (this folder holds a sheet.py of its own: fx-pyre's goes first)
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402

GUARD = R.GUARD
WINDOW = 'wide'
FREE_MB = 1200
VIEW = 'the knight'
# The sheets' own frames, nothing of the game: the ticks shown (each row a moment; the tick before a row's first
# is made too), read on a first ride of 100 ticks on end from tick 1180 (the stones) and on the peal of the leaf
# of 3:20 PM (the bell).
SUBJECTS = {
    'stones': {
        'look': 'rune_stones', 'starter': 'rune_stones', 'folder': HERE,
        'rows': [
            ('A CAST: the tick before the stone is thrown, the throw, eight ticks of its flight', 1256, 10),
            ('A TURN: the stone turns on its way', 1268, 5),
            ('AN END: the stone\'s last two ticks of flight, the ticks the scene keeps it after the rules let it go, the tick after', 1236, 10),
        ],
    },
    'bell': {
        'look': 'thunder_bell', 'starter': 'thunder_bell', 'folder': HERE.parent / 'fx-bell',
        'rows': [('ONE PEAL: the tick before it, its ticks, the tick after', 326, 8)],
    },
}
STEP_ROOM = 1.5     # px a measured step of a front may differ from the data's step (a front is read to the whole pixel on two stills)
ROOM = 3            # px beyond the picture as laid (the picture is drawn smoothed)
LIT = 10            # a pixel counts as lit by the painter where a channel is this much lighter than the control (of 255): the shadow darkens and is left out


def ticks_of(sub):
    out = []
    for _, first, n in SUBJECTS[sub]['rows']:
        out += list(range(first - 1, first + n))
    return sorted(set(out))


def make_stills(a):
    sub = SUBJECTS[a.subject]
    out = Path('out/work') / a.folder
    commit = R.git('rev-parse', a.commit).stdout.strip()
    if len(commit) != 40:
        S.die(f'{a.commit}: no commit')
    if R.git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die(f'the tree\'s src/ is not that of {commit[:8]}')
    ts = ticks_of(a.subject)
    for word, more in (('with', []), ('without', ['--muteshapes', sub['look']])):
        free = shutil.disk_usage(ROOT).free // (1024 * 1024)
        if free < FREE_MB:
            S.die(f'{free} MB free: under {FREE_MB}, no still job')
        r = subprocess.run(['node', 'src/world/effects/dev/still.mjs', '--starter', sub['starter'], '--tick', str(ts[0]), '--more', ','.join(str(t) for t in ts[1:]), '--windows', WINDOW,
                            '--packed', 'public/assets', '--out', str(out / word), *more], cwd=ROOT, capture_output=True, text=True)
        shutil.rmtree(ROOT / out / word / 'assets', ignore_errors=True)
        shutil.rmtree(ROOT / out / word / '.vite', ignore_errors=True)
        if r.returncode != 0:
            S.die(f'still.mjs ({word}): exit {r.returncode}: {r.stderr[-400:]}')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': commit, 'srcOfTheTreeIsTheCommits': True, 'made': R.made_when(commit), 'window': WINDOW, 'starter': sub['starter'], 'subject': a.subject}, indent=1) + '\n')
    print(f'{out}: the two rides of {commit[:8]}, ticks {ts[0]} to {ts[-1]} ({len(ts)})')


def load(a):
    sub = SUBJECTS[a.subject]
    base = ROOT / 'out/work' / a.of
    head = json.load(open(base / 'HEAD.json'))
    if not head.get('srcOfTheTreeIsTheCommits') or head.get('subject') != a.subject:
        S.die(f'{a.of}: not made of a commit\'s src/ for {a.subject}')
    head['made'] = R.made_when(head['commit'])
    ts = ticks_of(a.subject)
    F, pics = {}, {}
    for word in ('with', 'without'):
        facts = json.load(open(base / word / f'FACTS-t{ts[0]}.json'))
        F[word] = {s['tick']: s for s in facts['stills'] if s['mode'] == 'painted'}
        for t in ts:
            f = F[word].get(t)
            if f is None:
                S.die(f'{word}: no still of tick {t}')
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW:
                S.die(f'{path}: not the window {WINDOW}')
            if (word == 'without') != (f.get('mutedShapes', {}).get('looks') == [sub['look']]):
                S.die(f'{path}: the control is not said in its facts as it must be')
            pics[word, t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
    for t in ts:
        w, n = F['with'][t], F['without'][t]
        if w['bodies'] != n['bodies'] or w['pxPerL'] != n['pxPerL'] or json.dumps(w['shapes'], sort_keys=True) != json.dumps(n['shapes'], sort_keys=True):
            S.die(f'tick {t}: the two rides are not one ride (the bodies, the pixels a L or the shapes differ)')
    return sub, head, ts, F['with'], pics


def view(f):
    k = [s for s in f['shapes'] if s['look'] == VIEW]
    if len(k) != 1:
        S.die(f'tick {f["tick"]}: no one entry "{VIEW}" in the facts')
    return np.array([k[0]['p2x'], k[0]['p2y']])


def differ(pics, t):
    return (pics['with', t] != pics['without', t]).any(axis=2)


def lit(pics, t):
    return ((pics['with', t] - pics['without', t]) >= LIT).any(axis=2)


def text_block(texts, width):
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = []
    for fnt, ink, text in texts:
        for l in S.wrap(probe, text, fnt, width):
            lines.append((fnt, ink, l))
        lines.append((fnt, S.INK, ''))
    return lines, sum((f.size + 7) if t else 6 for f, _, t in lines) + 16


def draw_block(d, lines, y):
    for fnt, ink, t in lines:
        if t:
            d.text((16, y), t, font=fnt, fill=ink)
            y += fnt.size + 7
        else:
            y += 6
    return y


TIMES = 2           # each pixel of a cell drawn this many times
CUT_SIDE = 260      # px of the ground a cell of the stones' leaf holds, each way (the script stops if a row's stone and trace take more)
MARGIN = 20         # px of ground kept about what the painter drew, at the least
PER_LINE = 5        # cells a line
GAP = 8


def lay_rows(title, texts, rows, cut_w, cut_h, per_line):
    """The leaf: the head's words, then every row: its label, its cells (each a cut of a still, each pixel drawn TIMES), a caption under each."""
    font, bold, small, title_font = S.label_font(15), S.label_font(15, True), S.label_font(13), S.label_font(22, True)
    cw, ch = cut_w * TIMES, cut_h * TIMES
    W = per_line * cw + (per_line - 1) * GAP + 32
    lines, head_h = text_block([(title_font, S.INK, title)] + [(font, ink, tx) for ink, tx in texts], W - 32)
    cap_h = 3 * (small.size + 5) + 8
    total = head_h
    for label, cells in rows:
        total += 28 + math.ceil(len(cells) / per_line) * (ch + cap_h)
    im = Image.new('RGB', (W, total + 16), S.BG)
    d = ImageDraw.Draw(im)
    y = draw_block(d, lines, 14)
    for label, cells in rows:
        d.text((16, y + 5), label, font=bold, fill=S.INK)
        y += 28
        for i, (cut, caps) in enumerate(cells):
            x = 16 + (i % per_line) * (cw + GAP)
            if i and i % per_line == 0:
                y += ch + cap_h
            im.paste(Image.fromarray(cut.astype(np.uint8)).resize((cw, ch), Image.NEAREST), (x, y))
            for j, c in enumerate(caps):
                d.text((x, y + ch + 4 + j * (small.size + 5)), c, font=small, fill=S.DIM_INK)
        y += ch + cap_h
    return im


def ground_cut(pic, v, middle_g, cut_w, cut_h):
    """The cut of a still about a point of the GROUND (px from the ground's fixed point of the facts): the ground stands still from cell to cell."""
    x0, y0 = round(middle_g[0] + v[0] - cut_w / 2), round(middle_g[1] + v[1] - cut_h / 2)
    H, W = pic.shape[:2]
    out = np.empty((cut_h, cut_w, 3), dtype=pic.dtype)
    out[:] = S.BG                      # past the window's edge the sheet's own ground shows (said in the head)
    ax0, ay0, ax1, ay1 = max(x0, 0), max(y0, 0), min(x0 + cut_w, W), min(y0 + cut_h, H)
    if ax1 <= ax0 or ay1 <= ay0:
        S.die(f'a cut about the ground\'s point lies outside the window: {x0}, {y0}, {cut_w}x{cut_h}')
    out[ay0 - y0:ay1 - y0, ax0 - x0:ax1 - x0] = pic[ay0:ay1, ax0:ax1]
    return out, (x0, y0)


def sheet_stones(a):
    sub, head, ts, F, pics = load(a)
    look = sub['look']
    per = F[ts[0]]['pxPerL']
    seed = json.load(open(ROOT / 'out/work' / a.of / 'with' / f'FACTS-t{ts[0]}.json'))['seed']
    P = R.picks(head['commit'])
    radius_l = S.setting('w_runestones_radius_L')
    reach, wide = R.laid(P, radius_l, per)
    lift = S.setting('shot_flight_height_L') * P['low'] * per
    step_px = S.setting('w_runestones_speed_L_s')[0] / S.setting('sim_step_hz') * per
    drawn_r = radius_l * P['share'] * per
    H, Wd = pics['with', ts[0]].shape[:2]
    yy, xx = np.mgrid[0:H, 0:Wd]
    stones = {t: [s for s in F[t]['shapes'] if s['look'] == look] for t in ts}
    V = {t: view(F[t]) for t in ts}
    for t in ts:
        if any(s['sizeL'] != radius_l for s in stones[t]):
            S.die(f'tick {t}: a stone is not of the data\'s radius')
        # proof 2: what differs in the whole window lies about a stone the facts list
        d = differ(pics, t)
        near = np.zeros_like(d)
        for s in stones[t]:
            near |= (xx - s['px']) ** 2 + (yy - (s['py'] - lift)) ** 2 <= (reach + ROOM) ** 2
        out = int((d & ~near).sum())
        if out:
            S.die(f'tick {t}: {out} px differ farther than the trace\'s reach as laid from every stone the facts list')
    rows_out, rows_rec = [], []
    cut_side = CUT_SIDE
    for label, first, n in sub['rows']:
        row_ts = list(range(first, first + n))
        # the tracks of the row: a stone of a tick is the stone of the tick before that lies nearest it on the ground, no farther than a step and a half
        tracks = []
        for t in [first - 1] + row_ts:
            free = list(stones[t])
            for tr in tracks:
                if tr['last'] != t - 1:
                    continue
                g0 = tr['g'][-1]
                best = min(free, key=lambda s: math.hypot(s['px'] - V[t][0] - g0[0], s['py'] - V[t][1] - g0[1]), default=None)
                if best is not None and math.hypot(best['px'] - V[t][0] - g0[0], best['py'] - V[t][1] - g0[1]) <= 1.5 * step_px:
                    free.remove(best)
                    tr['ticks'].append(t); tr['s'].append(best); tr['g'].append((best['px'] - V[t][0], best['py'] - V[t][1])); tr['last'] = t
            for s in free:
                tracks.append({'ticks': [t], 's': [s], 'g': [(s['px'] - V[t][0], s['py'] - V[t][1])], 'last': t})
        def turns(tr):
            ways = [math.atan2(b[1] - a_[1], b[0] - a_[0]) for a_, b in zip(tr['g'], tr['g'][1:]) if math.hypot(b[0] - a_[0], b[1] - a_[1]) > 0.5 * step_px]
            return any(abs(math.remainder(w2 - w1, math.tau)) > math.radians(5) for w1, w2 in zip(ways, ways[1:]))
        if label.startswith('A CAST'):
            mine = [tr for tr in tracks if tr['ticks'][0] > first - 1]
        elif label.startswith('A TURN'):
            mine = [tr for tr in tracks if turns(tr) and not any('endAt' in s for s in tr['s'])]
        else:
            mine = [tr for tr in tracks if any('endAt' in s for s in tr['s'])]
        if len(mine) != 1:
            S.die(f'{label[:6]}: {len(mine)} stones of the row fit its word, one wanted')
        tr = mine[0]
        # the cut: about the middle of the box of the stone's drawn middles over the row, on the ground
        # (and of what the painter drew about it there: the box of the pixels that differ from the control, on the ground)
        bx = []
        for t_, s_ in zip(tr['ticks'], tr['s']):
            if t_ not in row_ts:
                continue
            d_ = differ(pics, t_) & ((xx - s_['px']) ** 2 + (yy - (s_['py'] - lift)) ** 2 <= (reach + ROOM) ** 2)
            ys_, xs_ = np.nonzero(d_)
            if len(ys_):
                bx.append((xs_.min() - V[t_][0], ys_.min() - V[t_][1], xs_.max() - V[t_][0], ys_.max() - V[t_][1]))
        mid = ((min(b[0] for b in bx) + max(b[2] for b in bx)) / 2, (min(b[1] for b in bx) + max(b[3] for b in bx)) / 2)
        need = max(max(b[2] for b in bx) - min(b[0] for b in bx), max(b[3] for b in bx) - min(b[1] for b in bx)) + 2 * MARGIN
        if need > cut_side:
            S.die(f'{label[:6]}: what the painter drew over the row takes {need:.0f} px of the ground with its margin, the cut is {cut_side}')
        cells, recs = [], []
        way, last_front = None, None
        for t in row_ts:
            cut, origin = ground_cut(pics['with', t], V[t], mid, cut_side, cut_side)
            d = differ(pics, t)
            box = np.zeros_like(d)
            box[origin[1]:origin[1] + cut_side, origin[0]:origin[0] + cut_side] = True
            rec = {'tick': t, 'pxThatDifferInTheCut': int((d & box).sum())}
            if t not in tr['ticks']:
                if rec['pxThatDifferInTheCut']:
                    S.die(f'tick {t}: the stone is not listed and {rec["pxThatDifferInTheCut"]} px differ in the cut')
                rec['stone'] = 'not listed'
                caps = [f'tick {t}', 'the stone is not listed', 'equal to the control pixel for pixel in the cut']
                way, last_front = None, None
            else:
                i = tr['ticks'].index(t)
                s, g = tr['s'][i], tr['g'][i]
                if not rec['pxThatDifferInTheCut']:
                    S.die(f'tick {t}: the stone is listed and the two stills are equal pixel for pixel in the cut')
                mx, my = s['px'], s['py'] - lift
                about = (xx - mx) ** 2 + (yy - my) ** 2 <= (reach + ROOM) ** 2
                if int((d & box & ~about).sum()):
                    S.die(f'tick {t}: px differ in the cut farther than the reach as laid from the stone followed')
                weight = float(np.abs(pics['with', t] - pics['without', t])[about].sum()) / 255
                # the step the facts tell since the tick before, over the ground
                far, turned, let_go = None, False, 'endAt' in s
                if i > 0 and not let_go:
                    g0 = tr['g'][i - 1]
                    step = (g[0] - g0[0], g[1] - g0[1])
                    far = math.hypot(*step)
                    new_way = (step[0] / far, step[1] / far) if far > 0.5 * step_px else None
                    turned = way is not None and new_way is not None and abs(math.remainder(math.atan2(new_way[1], new_way[0]) - math.atan2(way[1], way[0]), math.tau)) > math.radians(1)
                    one_step = new_way is not None and abs(far - step_px) <= R.STEP_ROOM
                    straight = one_step and way is not None and not turned and last_front is not None
                    measured = one_step and not turned
                    way = new_way if new_way is not None else way
                else:
                    straight, measured = False, let_go and way is not None
                rec.update({'placePx': [round(s['px'], 2), round(s['py'], 2)], 'drawnMiddlePx': [round(mx, 2), round(my, 2)], 'weight': round(weight, 1),
                            **({'letGoAtTick': s['endAt']} if let_go else {}), **({'stepByTheFactsPx': round(far, 2)} if far is not None else {})})
                l = lit(pics, t) & about
                caps = [f'tick {t}' + (f' · let go by the rules at {s["endAt"]}' if let_go else '')]
                if measured and l.any():
                    along = (xx - mx) * way[0] + (yy - my) * way[1]
                    across = -(xx - mx) * way[1] + (yy - my) * way[0]
                    front, back = float(along[l].max()), float(-along[l].min())
                    rec.update({'wayDeg': round(math.degrees(math.atan2(way[1], way[0])), 2), 'frontAheadOfTheMiddlePx': round(front, 2), 'lastLitBehindTheMiddlePx': round(back, 2),
                                'acrossPx': round(float(across[l].max() - across[l].min()) + 1, 2)})
                    if straight:
                        moved = far + front - last_front
                        rec['frontsStepOverTheGroundPx'] = round(moved, 2)
                        if abs(moved - step_px) > STEP_ROOM:
                            S.die(f'tick {t}: the stone\'s front moved {moved:.2f} px over the ground, the data\'s step is {step_px:.2f} px')
                    last_front = None if let_go else front
                    caps.append(f'front moved {rec["frontsStepOverTheGroundPx"]:.1f} px over the ground' if straight else ('it stands where it struck and fades' if let_go else 'a straight step, none before it to measure from'))
                    caps.append(f'lit from {front:.0f} px ahead to {back:.0f} px behind · weight {weight:.0f}')
                else:
                    last_front = None
                    caps.append('at a turn: no one straight step to measure along' if (turned or (far is not None and far > 0.5 * step_px)) else 'it stands (no step by the facts)')
                    caps.append(f'weight {weight:.0f}')
            cells.append((cut, caps))
            recs.append(rec)
        rows_out.append((f'{label}. Ticks {row_ts[0]} to {row_ts[-1]}.', cells))
        rows_rec.append({'row': label, 'cutPx': cut_side, 'theCutsMiddleOnTheGroundPx': [round(v, 2) for v in mid], 'cells': recs})
    steps = [c['frontsStepOverTheGroundPx'] for r in rows_rec for c in r['cells'] if 'frontsStepOverTheGroundPx' in c]
    if len(steps) < 8:
        S.die(f'only {len(steps)} steps of a front were measured')
    fronts = [c['frontAheadOfTheMiddlePx'] for r in rows_rec for c in r['cells'] if 'frontsStepOverTheGroundPx' in c]
    behind = max(c.get('lastLitBehindTheMiddlePx', 0) for r in rows_rec for c in r['cells'])
    if behind > reach + ROOM:
        S.die(f'a lit pixel lies {behind:.1f} px behind a stone, the trace as laid ends at {reach:.1f}')
    texts = [
        (S.INK, f'WHAT IT IS: ONE head\'s look, {head["commit"][:8]} (made {head["made"]}), on ticks on end of the dev page\'s own first ride of Borderland Keep level 1 with the Rune Stones as the starter (seed {seed}, the computer\'s window 1920x1080, '
                f'the pack as it stands on main {a.main[:8]}; NOT a stored ride). Each row follows ONE stone; every cell is the same {cut_side}x{cut_side} px of the GROUND (the cut moves with the window, so the grass stands still and what moves is the stone), '
                f'each pixel drawn {TIMES} times; where a cut reaches past the window\'s edge the sheet\'s own ground shows. It is no film: how it reads at speed is NOT SEEN here.'),
        (S.DIM_INK, f'MEASURED on the stills themselves, against a control (the same tick of the same ride drawn with the stones painted by nothing, still.mjs --muteshapes): at every tick, in the whole window, every pixel that differs from the control lies within '
                    f'the trace\'s reach as laid ({reach:.0f} px, and {ROOM} px of room) of the drawn middle of a stone the facts list; where the stone followed is not listed the cut is equal to the control pixel for pixel. '
                    f'The stone\'s FRONT (the foremost pixel the painter lit along its way, {LIT} of 255 lighter than the control or more) moved over the ground, on {len(steps)} straight steps, by {min(steps):.1f} to {max(steps):.1f} px a tick '
                    f'(the data\'s speed: {step_px:.2f} px a tick; room {STEP_ROOM} px); it lies {min(fronts):.0f} to {max(fronts):.0f} px ahead of the middle as laid (the stone\'s radius as drawn: {drawn_r:.1f} px). '
                    f'The farthest lit pixel behind a stone: {behind:.0f} px (the trace as laid ends at {reach:.0f} px). "weight": the sum of what differs from the control about the stone, in whole pixels of full light.'),
        ((236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        ((236, 196, 110), S.LINE),
        ((236, 196, 110), GUARD),
    ]
    im = lay_rows('DUSK KNIGHT. THE RUNE STONES IN MOTION, IN THE GAME: A CAST, A TURN AND AN END, TICK BY TICK, a working look', texts, rows_out, cut_side, cut_side, PER_LINE)
    S.OUT = ROOT / 'out/work' / a.of / 'leaves' if a.look else sub['folder'] / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    stem = f'Dusk Knight - The Rune Stones in motion, in the game, a cast, a turn and an end tick by tick, level 1 from tick {min(f for _, f, _ in sub["rows"])}, the computer, {head["commit"][:8]} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    rec = {'window': WINDOW, 'main': a.main, 'head': head, 'starter': sub['starter'], 'control': 'still.mjs --muteshapes ' + look, 'litFrom': LIT, 'roomPx': ROOM, 'stepRoomPx': STEP_ROOM, 'pxPerL': per,
           'picks': P, 'asLaidPx': {'reach': round(reach, 2), 'traceWide': round(wide, 2), 'lift': round(lift, 2), 'stoneRadiusDrawn': round(drawn_r, 2), 'stepOfTheDatasSpeed': round(step_px, 3)},
           'frontsStepsPx': steps, 'rows': rows_rec, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        (S.OUT / 'stones-in-motion-game-wide.measures.json').write_text(json.dumps(rec, indent=1) + '\n')
    print(json.dumps({'steps': steps, 'fronts': fronts, 'behind': behind, 'reach': round(reach, 1), 'stepData': round(step_px, 2), 'drawnR': round(drawn_r, 1),
                      'rows': [[(c['tick'], c.get('lastLitBehindTheMiddlePx'), c.get('weight'), c.get('stepByTheFactsPx')) for c in r['cells']] for r in rows_rec]}))


BELL_PART = 'fx-bell'
BELL_PAINTER = 'src/world/effects/open.ts'


def bell_picks(commit):
    """The Bell's own picks of that commit, read by name from its painter."""
    import re
    text = R.git('show', f'{commit}:{BELL_PAINTER}').stdout
    m = re.search(r'export const BELL = \{(.*?)\n\} as const;', text, re.S)
    if not m:
        S.die(f'{commit[:8]}: no BELL in {BELL_PAINTER}')
    out = {}
    for key in ('boltUntil', 'boltGone', 'flip', 'from', 'to', 'fadeFrom'):
        k = re.search(r'^\s*' + key + r': ([0-9.]+),', m.group(1), re.M)
        if not k:
            S.die(f'{commit[:8]}: no {key} in BELL')
        out[key] = float(k.group(1))
    return out


def sheet_bell(a):
    sub, head, ts, F, pics = load(a)
    look = sub['look']
    per = F[ts[0]]['pxPerL']
    seed = json.load(open(ROOT / 'out/work' / a.of / 'with' / f'FACTS-t{ts[0]}.json'))['seed']
    P = bell_picks(head['commit'])
    frames = json.load(open(ROOT / 'public/assets/common/pack.json'))['frames']
    bolt, strike = frames[f'{BELL_PART}/bolt'], frames[f'{BELL_PART}/strike']
    part = json.load(open(sub['folder'] / 'part.json'))
    label, first, n = sub['rows'][0]
    row_ts = list(range(first, first + n))
    strikes = {t: [s for s in F[t]['shapes'] if s['look'] == look] for t in ts}
    V = {t: view(F[t]) for t in ts}
    live = [t for t in row_ts if any('endAt' not in s for s in strikes[t])]
    if not live or live != list(range(live[0], live[-1] + 1)):
        S.die(f'the ticks at which the rules list a strike are not one span: {live}')
    sizes = {s['sizeL'] for t in live for s in strikes[t]}
    if len(sizes) != 1:
        S.die(f'the strikes are not of one size: {sizes}')
    k = sizes.pop() / S.setting(part['size']['setting']) * per     # px a L of the piece as laid
    side, up, down = max(bolt['ax'], 1 - bolt['ax']) * bolt['wL'] * k, bolt['ay'] * bolt['hL'] * k, (1 - bolt['ay']) * bolt['hL'] * k
    def share(t):      # the share of the strike's life the scene says: 0 on its first tick, 1 on its last
        return (t - live[0]) / (len(live) - 1)
    def round_r(t):    # the strike's piece as laid, turned any way: the round that holds it
        return math.hypot(strike['wL'], strike['hL']) / 2 * k * (P['from'] + (P['to'] - P['from']) * share(t))
    def stands(t):     # the bolt's strength as laid
        return 1 - min(1, max(0, (share(t) - P['boltUntil']) / (P['boltGone'] - P['boltUntil'])))
    H, Wd = pics['with', ts[0]].shape[:2]
    yy, xx = np.mgrid[0:H, 0:Wd]
    # the cut: the ground the peal's bolts and strikes take as laid over its whole span, and a margin
    gx0 = min(s['px'] - V[t][0] - max(side, round_r(t)) for t in live for s in strikes[t])
    gx1 = max(s['px'] - V[t][0] + max(side, round_r(t)) for t in live for s in strikes[t])
    gy0 = min(s['py'] - V[t][1] - up for t in live for s in strikes[t])
    gy1 = max(s['py'] - V[t][1] + max(down, round_r(t)) for t in live for s in strikes[t])
    cut_w, cut_h = 2 * math.ceil((gx1 - gx0) / 2 + 36), 2 * math.ceil((gy1 - gy0) / 2 + 24)
    mid = ((gx0 + gx1) / 2, (gy0 + gy1) / 2)
    cells, recs, top_g = [], [], None
    for t in row_ts:
        cut, origin = ground_cut(pics['with', t], V[t], mid, cut_w, cut_h)
        d = differ(pics, t)
        rec = {'tick': t, 'pxThatDiffer': int(d.sum())}
        painted = t in live and share(t) < 1
        if not painted:
            if rec['pxThatDiffer']:
                S.die(f'tick {t}: nothing of the Bell is laid and {rec["pxThatDiffer"]} px differ from the control')
            rec['bell'] = 'the rules list no strike' if t not in live and not strikes[t] else ('the last tick of the strike\'s life: the scene says 1 and nothing is laid' if t in live else 'kept by the scene after the rules let it go: nothing is laid')
            caps = [f'tick {t}', rec['bell'][:60], 'equal to the control pixel for pixel, the whole window']
        else:
            if not rec['pxThatDiffer']:
                S.die(f'tick {t}: a strike is laid and the two stills are equal pixel for pixel')
            ss = sorted(strikes[t], key=lambda s: s['py'])
            allowed = np.zeros_like(d)
            for s in ss:
                allowed |= (np.abs(xx - s['px']) <= side + ROOM) & (yy >= s['py'] - up - ROOM) & (yy <= s['py'] + down + ROOM)
                allowed |= (xx - s['px']) ** 2 + (yy - s['py']) ** 2 <= (round_r(t) + ROOM) ** 2
            out = int((d & ~allowed).sum())
            if out:
                S.die(f'tick {t}: {out} px differ outside every bolt\'s box and every strike\'s round as laid')
            ys, xs = np.nonzero(d)
            top, low = int(ys.min()), int(ys.max())
            # the rows the upper bolt has to itself: over the upper strike's round
            alone = d & (yy < ss[0]['py'] - round_r(t) - ROOM)
            ays, axs = np.nonzero(alone)
            if not len(ays):
                S.die(f'tick {t}: nothing differs over the upper strike\'s round: no bolt')
            # the sides of the bolts as drawn against the boxes as laid: the leftmost and the rightmost pixel over the strikes' rounds
            left_laid, right_laid = min(s['px'] - side for s in ss), max(s['px'] + side for s in ss)
            weight = float(np.abs(pics['with', t] - pics['without', t])[alone].sum()) / 255
            rec.update({'shareTheSceneSays': round(share(t), 4), 'boltsStrengthAsLaid': round(stands(t), 4), 'laidMirrored': share(t) >= P['flip'],
                        'strikesPx': [[round(s['px'], 2), round(s['py'], 2)] for s in ss],
                        'topRowOfTheBoltPx': top, 'topAsLaidPx': round(ss[0]['py'] - up, 2), 'topOffsetPx': round(top - (ss[0]['py'] - up), 2),
                        'leftOffsetPx': round(int(axs.min()) - left_laid, 2), 'rightOffsetPx': round(int(axs.max()) - right_laid, 2),
                        'lowestRowPx': low, 'lowestAsLaidPx': round(ss[-1]['py'] + round_r(t), 2), 'lowestOffsetPx': round(low - (ss[-1]['py'] + round_r(t)), 2),
                        'strikesRoundAsLaidPx': round(round_r(t), 2), 'weightOfTheBoltOverTheStrikes': round(weight, 1)})
            g = top - V[t][1]
            if top_g is not None:
                rec['topMovedOverTheGroundPx'] = round(g - top_g, 2)
                if abs(g - top_g) > STEP_ROOM:
                    S.die(f'tick {t}: the bolt\'s top moved {g - top_g:.2f} px over the ground from the tick before (0 wanted)')
            top_g = g
            if abs(rec['topOffsetPx']) > ROOM + STEP_ROOM:
                S.die(f'tick {t}: the bolt\'s top lies {rec["topOffsetPx"]} px from its place as laid')
            caps = [f'tick {t} · share {share(t):.1f} · bolt laid at {stands(t):.2f}' + (', mirrored' if share(t) >= P['flip'] else ''),
                    f'top {rec["topOffsetPx"]:+.1f} px from as laid' + (f' · moved {rec["topMovedOverTheGroundPx"]:+.1f} px on the ground' if 'topMovedOverTheGroundPx' in rec else ''),
                    f'bolt\'s weight {weight:.0f} · strike\'s round {round_r(t):.0f} px']
        cells.append((cut, caps))
        recs.append(rec)
    laid_cells = [r for r in recs if 'weightOfTheBoltOverTheStrikes' in r]
    heaviest = max(r['weightOfTheBoltOverTheStrikes'] for r in laid_cells)
    for r, (cut, caps) in zip(recs, cells):
        if 'weightOfTheBoltOverTheStrikes' in r:
            r['weightAsAShareOfTheHeaviest'] = round(r['weightOfTheBoltOverTheStrikes'] / heaviest, 3)
            caps[2] = f'bolt\'s weight {r["weightAsAShareOfTheHeaviest"]:.2f} of its heaviest · strike\'s round {r["strikesRoundAsLaidPx"]:.0f} px'
    tops = [r['topOffsetPx'] for r in laid_cells]
    moves = [r['topMovedOverTheGroundPx'] for r in laid_cells if 'topMovedOverTheGroundPx' in r]
    texts = [
        (S.INK, f'WHAT IT IS: ONE head\'s look, {head["commit"][:8]} (made {head["made"]}), on ticks on end of the dev page\'s own first ride of Borderland Keep level 1 with the Thunder Bell as the starter (seed {seed}, the computer\'s window 1920x1080, '
                f'the pack as it stands on main {a.main[:8]}; NOT a stored ride): the peal of tick {live[0]}, {len(strikes[live[0]])} strikes. Every cell is the same {cut_w}x{cut_h} px of the GROUND (the cut moves with the window, so the grass stands still), '
                f'each pixel drawn {TIMES} times. It is no film: how it reads at speed is NOT SEEN here.'),
        (S.DIM_INK, f'MEASURED on the stills themselves, against a control (the same tick of the same ride drawn with the Bell painted by nothing, still.mjs --muteshapes): at tick {row_ts[0]}, at the last tick of the strike\'s life and after it the two are equal pixel for pixel '
                    f'in the whole window; at the {len(laid_cells)} ticks between they are not, and every pixel that differs lies in a bolt\'s box as laid over a strike (the pack\'s own frame: {2 * side:.0f} px wide, {up:.0f} px tall, its foot on the strike\'s place) or in the strike\'s round '
                    f'as laid, with {ROOM} px of room. The bolt\'s top row lies {min(tops):+.1f} to {max(tops):+.1f} px from its place as laid (0 wanted) and moved {min(moves):+.1f} to {max(moves):+.1f} px over the ground from tick to tick (0 wanted: it stands where it struck while the window rides on). '
                    f'"weight": the sum of what differs from the control in the rows over the upper strike\'s round (the bolt alone), as a share of its heaviest tick; "laid at": the strength the painter lays the bolt at by its picks.'),
        ((236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        ((236, 196, 110), S.LINE),
        ((236, 196, 110), GUARD),
    ]
    im = lay_rows('DUSK KNIGHT. THE THUNDER BELL IN MOTION, IN THE GAME: ONE PEAL, TICK BY TICK, a working look', texts, [(f'{label}. Ticks {row_ts[0]} to {row_ts[-1]}.', cells)], cut_w, cut_h, len(cells))
    S.OUT = ROOT / 'out/work' / a.of / 'leaves' if a.look else sub['folder'] / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    stem = f'Dusk Knight - The Thunder Bell in motion, in the game, one peal tick by tick, level 1 from tick {row_ts[0]}, the computer, {head["commit"][:8]} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    rec = {'window': WINDOW, 'main': a.main, 'head': head, 'starter': sub['starter'], 'control': 'still.mjs --muteshapes ' + look, 'roomPx': ROOM, 'stepRoomPx': STEP_ROOM, 'pxPerL': per, 'picks': P,
           'asLaidPx': {'boltToEachSide': round(side, 2), 'boltUp': round(up, 2), 'boltDown': round(down, 2)}, 'cutPx': [cut_w, cut_h], 'cells': recs, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        (S.OUT / 'bell-in-motion-game-wide.measures.json').write_text(json.dumps(rec, indent=1) + '\n')
    print(json.dumps([{k2: r.get(k2) for k2 in ('tick', 'topOffsetPx', 'topMovedOverTheGroundPx', 'leftOffsetPx', 'rightOffsetPx', 'lowestOffsetPx', 'weightAsAShareOfTheHeaviest', 'boltsStrengthAsLaid')} for r in recs]))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='hand', required=True)
    s = sub.add_parser('stills')
    s.add_argument('subject', choices=sorted(SUBJECTS))
    s.add_argument('folder')
    s.add_argument('--as', dest='commit', required=True)
    t = sub.add_parser('sheet')
    t.add_argument('subject', choices=sorted(SUBJECTS))
    t.add_argument('--of', required=True)
    t.add_argument('--main', required=True)
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/<folder>/leaves, no record: to be looked at before the faults are written')
    a = ap.parse_args()
    if a.hand == 'stills':
        make_stills(a)
    elif a.subject == 'stones':
        sheet_stones(a)
    else:
        sheet_bell(a)


if __name__ == '__main__':
    main()
