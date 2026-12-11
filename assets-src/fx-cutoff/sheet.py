#!/usr/bin/env python3
"""
THE HART'S PALE ARROW AT THE INSIDE END OF BRAMBLE CUTOFF (src/world/effects/cutoff.ts; kit/REQUESTS.md R45;
game-plan/boss-cards/LA2-blackwood-weald.md l.167: "The inside end shows a pale arrow and a dry snap").
A STAND-IN ON THE DEV PAGE: the scene of this main lists no arrow (its half is the scene builder's 784f7eb9) and
no ride of this main reaches the Hart; each arrow is laid by the game's own painter on a stand-in shot beside a
stand-in disc laid by the game's neutral cue (dev.ts, arrowView), so it lies where the scene lays a shot.

  python3 assets-src/fx-cutoff/sheet.py stills <name> [--window wide] [--level 2.5] [--tick 300] [--life]
      the stills of the dev page into out/work/<name> (scratch, never committed): `bare`, `disc`, `arrow`, and
      with --life a cut of every step of one arrow's life, twice. Refuses a tree whose src/ differs from HEAD,
      and writes HEAD's sha beside the stills.
  python3 assets-src/fx-cutoff/sheet.py sheet --wide <name> --windows <name> --painted <name> --main <sha> [--look]
      the four leaves and the record beside them. THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS
      THEMSELVES (the drawn picture against its twin, never the state laid): the three stills of a set differ;
      every pixel the arrows change lies in an arrow's own reach; each arrow laid begins where it was asked to
      (the offset said, 0 wanted) outside the disc's DRAWN rim, ends where asked and short of the gap, lies on
      the line from the end to the gap and is turned to it, is as broad as asked at its head and its shaft and
      broader past its first quarter (the head at the gap's end), and holds the cue's two colours of the plan and no other; where the gap is too
      near nothing is drawn; and through the life: it grows, it nudges as many times as the painter says, it
      fades, no pixel of it changes its light before the fade, and under Reduce Motion it stands as ONE picture
      until the fade.

No number of the game is typed here: the sizes wanted are the dev page's own facts of what it asked of the
painter (made of the painter's picks and the data by name); the sizes said are counted on the picture; the two
colours are read by name from src/data/settings.json.
"""
import argparse
import json
import math
import os
import shutil
import subprocess
import sys
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
os.environ.setdefault('DK_OUT', str(HERE / 'proof'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402

WORK = ROOT / 'out/work'
GUARD = ('A working look under the guard: no painted look is called finished or judged before Brandon has approved the look '
         'sample, Borderland Keep level 1.')
NAMES = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
# a pixel is the arrow's where it differs from its twin at all (the browser's own noise: none seen)
NOISE = 0
# the room of a measure, in pixels of the still: a drawn edge falls on whole pixels, half a pixel a side, and a slanted one a little more
ROOM = 1.5
# the room of the way, in degrees (the way is found from the drawn pixels' own long axis)
ROOM_DEG = 1.0
# while it fades the faintest edge pixels round to the floor's own: the places are held to their room down to this strength
HELD_TO = 0.5


def git(*a):
    env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
    return subprocess.run(['git', *a], cwd=ROOT, env=env, capture_output=True, text=True, check=True).stdout.strip()


def rgb(name):
    v = S.setting(name).lstrip('#')
    return tuple(int(v[i:i + 2], 16) for i in (0, 2, 4))


def stills(a):
    if git('-c', 'status.renames=false', 'status', '--short', '--', 'src'):
        S.die('src/ differs from HEAD: a still of a leaf is made of a commit')
    out = WORK / a.name
    if out.exists():
        S.die(f'{out} stands already')
    cmd = ['node', 'src/world/effects/dev/still.mjs', '--windows', a.window, '--arrow', str(a.tick), '--level', a.level, '--packed', 'public/assets', '--out', str(out.relative_to(ROOT))]
    if a.life:
        cmd += ['--arrowlife']
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    shutil.rmtree(out / 'assets', ignore_errors=True)
    if r.returncode != 0:
        S.die(f'still.mjs failed: {r.stderr[-400:]}')
    (out / 'HEAD').write_text(git('rev-parse', 'HEAD') + '\n')
    print(f'{out.relative_to(ROOT)}: {len([p for p in out.iterdir() if p.suffix == ".png"])} stills')


def pic(path):
    return np.array(Image.open(path).convert('RGB')).astype(np.int16)


def load(name, window):
    d = WORK / name
    facts = json.loads((d / f'arrow-{window}.json').read_text())
    by = {}
    for f in facts:
        by.setdefault(f['what'], []).append(f)
    for what in ('bare', 'disc', 'arrow'):
        if len(by.get(what, [])) != 1:
            S.die(f'{name}: not one still of {what}')
    st = {'name': name, 'window': window, 'dir': d, 'head': (d / 'HEAD').read_text().strip(), 'by': by}
    for what in ('bare', 'disc', 'arrow'):
        f = by[what][0]
        st[what] = pic(d / f['file'])
        if st[what].shape[:2] != (f['height'], f['width']):
            S.die(f'{name}: {f["file"]} is not {f["width"]}x{f["height"]}')
    st['facts'] = by['arrow'][0]
    return st


def measure(twin, drawn, bare, row, looks, origin=(0, 0), others=None, ends=None):
    """One arrow read from the DRAWN picture against its twin (the same picture with the disc alone). `row`: what the page asked of the painter."""
    h, w = twin.shape[:2]
    ex, ey = row['endPx'][0] - origin[0], row['endPx'][1] - origin[1]
    gx, gy = row['gapPx'][0] - origin[0], row['gapPx'][1] - origin[1]
    far = math.hypot(gx - ex, gy - ey)
    ux, uy = (gx - ex) / far, (gy - ey) / far
    R = row['radiusPx']
    ys, xs = np.mgrid[0:h, 0:w]
    al = (xs + 0.5 - ex) * ux + (ys + 0.5 - ey) * uy
    ac = -(xs + 0.5 - ex) * uy + (ys + 0.5 - ey) * ux
    laid = row['laid']
    # an arrow's own reach: what it was asked to cover and the room of a measure about it; where none is asked, the way from the disc to the gap and past it.
    # A pixel changed outside every reach stops the script (whole_set), so an arrow drawn larger than asked is not passed by its reach.
    if laid is None:
        zone = (al > -R) & (al < far + R) & (np.abs(ac) < R * (looks['headWide'] + 0.5))
    else:
        half_ = math.atan2(laid['headWidePx'] / 2, laid['headLongPx'])
        hw_ = laid['headWidePx'] / 2
        in_ = hw_ * laid['headLongPx'] / (hw_ + math.hypot(hw_, laid['headLongPx']))
        zone = (al > laid['footPx'] - 2 * ROOM) & (al < laid['paleTipPx'] + laid['darkPx'] / math.sin(half_) + 2 * ROOM) & (np.abs(ac) < hw_ * (in_ + laid['darkPx']) / in_ + 2 * ROOM)
    # an arrow cut by the window's edge is no measure: the sheet's places keep every disc and every arrow inside the window
    for t_ in (-R, R * (1 + looks['off'] + looks['long'] + looks['nudge'] + 0.5)):
        for o_ in (-R * (looks['headWide'] / 2 + 0.3), R * (looks['headWide'] / 2 + 0.3)):
            cx, cy = ex + ux * t_ - uy * o_, ey + uy * t_ + ux * o_
            if not (0 <= cx <= w and 0 <= cy <= h):
                S.die(f'an arrow at {row["endPx"]} reaches out of the picture ({w}x{h}): it is not measured cut')
    if others is not None:
        others |= zone
    diff = (np.abs(drawn - twin).max(axis=2) > NOISE) & zone
    if laid is None:
        if diff.any():
            S.die(f'an arrow the painter lays nothing of changed {int(diff.sum())} pixels')
        return {'laid': False, 'pixels that differ': 0, 'the gap from the end px': round(far, 2), 'the disc radius px': R}
    if not diff.any():
        S.die('the arrow and its twin are equal pixel for pixel')
    a, c = al[diff], ac[diff]
    ha, hc = 0.5 * (abs(ux) + abs(uy)), 0.5 * (abs(ux) + abs(uy))
    foot, tip = float(a.min() - ha), float(a.max() + ha)
    half = math.atan2(laid['headWidePx'] / 2, laid['headLongPx'])
    dark = laid['darkPx']
    tip_want = laid['paleTipPx'] + dark / math.sin(half)
    hw = laid['headWidePx'] / 2
    inner = hw * laid['headLongPx'] / (hw + math.hypot(hw, laid['headLongPx']))
    head_want = laid['headWidePx'] * (inner + dark) / inner
    neck = laid['paleTipPx'] - laid['headLongPx']
    sh = (a > laid['footPx'] + dark + 2) & (a < neck - dark - 2)
    shaft = float(c[sh].max() - c[sh].min() + 2 * hc) if sh.any() else None
    # the head stands at the gap's end: the quarter next to the disc is shaft alone, narrower than what lies past it
    mid = foot + (tip - foot) / 4
    near_b = float(np.ptp(c[a < mid])) if (a < mid).any() else 0.0
    far_b = float(np.ptp(c[a >= mid]))
    # the way: the long axis of the drawn pixels, turned to the end where they are broader
    py, px = np.nonzero(diff)
    pts = np.stack([px - px.mean(), py - py.mean()])
    vals, vecs = np.linalg.eigh(np.cov(pts))
    ax = vecs[:, int(np.argmax(vals))]
    if ax[0] * ux + ax[1] * uy < 0:
        ax = -ax
    way = math.atan2(ax[1], ax[0])
    off_deg = math.degrees(math.atan2(math.sin(way - laid['way']), math.cos(way - laid['way'])))
    # the disc's DRAWN rim: what the disc changed of the bare picture about the end
    rim = None
    if bare is not None:
        # the rim's own band about this end, less what lies in the same band of another disc (two discs of the sheet stand near each other)
        band = lambda cx, cy: (np.hypot(xs + 0.5 - cx, ys + 0.5 - cy) > R * 0.75) & (np.hypot(xs + 0.5 - cx, ys + 0.5 - cy) < R * 1.3)  # noqa: E731
        dd = (np.abs(twin - bare).max(axis=2) > NOISE) & band(ex, ey)
        for ox, oy in (ends or []):
            if (ox, oy) != (row['endPx'][0], row['endPx'][1]):
                dd &= ~band(ox - origin[0], oy - origin[1])
        if dd.any():
            rim = float(np.hypot(xs[dd] + 0.5 - ex, ys[dd] + 0.5 - ey).max() + 0.71)
    nearest = float(np.hypot(px + 0.5 - ex, py + 0.5 - ey).min())
    cols = Counter(map(tuple, drawn[py, px].tolist()))
    strength = float(np.abs(drawn - twin)[diff].sum())
    m = {
        'laid': True, 'pixels that differ': int(diff.sum()), 'strength (the sum of the change)': strength, 'alpha asked': laid['alpha'],
        'foot px from the end (drawn, asked, offset)': [round(foot, 2), laid['footPx'], round(foot - laid['footPx'], 2)],
        'tip px from the end (drawn, asked, offset)': [round(tip, 2), round(tip_want, 2), round(tip - tip_want, 2)],
        'middle px across the line (drawn, 0 wanted)': round(float((c.min() + c.max()) / 2), 2),
        'head px broad (drawn, asked, offset)': [round(float(np.ptp(c) + 2 * hc), 2), round(head_want, 2), round(float(np.ptp(c) + 2 * hc) - head_want, 2)],
        'shaft px broad (drawn, asked, offset)': None if shaft is None else [round(shaft, 2), round(laid['shaftPx'] + 2 * dark, 2), round(shaft - laid['shaftPx'] - 2 * dark, 2)],
        'broad at the quarter next to the disc, past it px': [round(near_b, 2), round(far_b, 2)],
        'way degrees (drawn, asked, offset)': [round(math.degrees(way), 2), round(math.degrees(laid['way']), 2), round(off_deg, 2)],
        'the disc radius px': R, 'the disc drawn rim px from the end': None if rim is None else round(rim, 2),
        'foot outside the drawn rim by px': None if rim is None else round(foot - rim, 2),
        'nearest arrow pixel from the end px': round(nearest, 2),
        'the gap from the end px': round(far, 2), 'tip short of the gap by px': round(far - tip, 2),
        'colours (the two commonest, their pixels; others)': [list(map(list, [k for k, _ in cols.most_common(2)])), [n for _, n in cols.most_common(2)], len(cols) - 2],
        'the dark line px (asked)': dark,
    }
    return m


def hold(m, tag, whole=True):
    """The clauses of one arrow: the script stops where one fails."""
    def bad(what):
        S.die(f'{tag}: {what}: {json.dumps(m)[:600]}')
    if abs(m['foot px from the end (drawn, asked, offset)'][2]) > ROOM:
        bad('the foot is not where it was asked')
    if abs(m['tip px from the end (drawn, asked, offset)'][2]) > ROOM:
        bad('the tip is not where it was asked')
    if abs(m['middle px across the line (drawn, 0 wanted)']) > ROOM:
        bad('it does not lie on the line from the end to the gap')
    if abs(m['head px broad (drawn, asked, offset)'][2]) > 2 * ROOM:
        bad('the head is not as broad as asked')
    s = m['shaft px broad (drawn, asked, offset)']
    if s is not None and abs(s[2]) > 2 * ROOM:
        bad('the shaft is not as broad as asked')
    nb, fb = m['broad at the quarter next to the disc, past it px']
    if not fb > nb:
        bad('it is not broader past its first quarter: no head at the gap\'s end')
    if abs(m['way degrees (drawn, asked, offset)'][2]) > ROOM_DEG:
        bad('it is not turned to the gap')
    if m['foot outside the drawn rim by px'] is not None and not m['foot outside the drawn rim by px'] > 0:
        bad('it begins on or inside the disc\'s drawn rim')
    if not m['nearest arrow pixel from the end px'] >= m['the disc radius px']:
        bad('a pixel of it lies inside the disc')
    if not m['tip short of the gap by px'] >= 0:
        bad('it reaches past the gap\'s middle')
    if whole:
        cols, _, others = m['colours (the two commonest, their pixels; others)']
        if {tuple(c) for c in cols} != {rgb('neutral_cue_inner_rgb'), rgb('neutral_cue_outer_rgb')} or others != 0:
            bad('its colours are not the neutral cue\'s two of the plan alone')


def whole_set(st):
    """The three whole stills of one window: every arrow measured, and nothing else changed."""
    f = st['facts']
    looks = f['laid']['looks']
    if not (np.abs(st['disc'] - st['bare']).max(axis=2) > NOISE).any():
        S.die(f'{st["name"]}: bare and disc are equal pixel for pixel')
    all_diff = np.abs(st['arrow'] - st['disc']).max(axis=2) > NOISE
    if not all_diff.any():
        S.die(f'{st["name"]}: disc and arrow are equal pixel for pixel')
    zones = np.zeros(all_diff.shape, bool)
    out = {}
    for tag, row in zip(f['tags'], f['seen']):
        m = measure(st['disc'], st['arrow'], st['bare'], row, looks, others=zones, ends=[tuple(r_['endPx']) for r_ in f['seen']])
        if m['laid']:
            hold(m, f'{st["name"]} {tag}')
        out[tag] = m
    if (all_diff & ~zones).any():
        S.die(f'{st["name"]}: {int((all_diff & ~zones).sum())} pixels changed away from every arrow')
    return {'window': st['window'], 'tick': f['tick'], 'level': f['level'], 'pxPerL': f['pxPerL'], 'pixels the arrows changed': int(all_diff.sum()),
            'pixels the discs changed': int((np.abs(st['disc'] - st['bare']).max(axis=2) > NOISE).sum()), 'arrows': out}


def life(st):
    """Every step of one arrow's life, as the game moves it and under Reduce Motion: read from the cuts."""
    by, d = st['by'], st['dir']
    if 'life-moves' not in by:
        S.die(f'{st["name"]}: no life was made (--life)')
    looks = st['facts']['laid']['looks']
    n = by['life-moves'][0]['life']
    cut = by['life-moves'][0]['cut']
    bare, disc = pic(d / by['life-bare'][0]['file']), pic(d / by['life-disc'][0]['file'])
    runs = {}
    for what in ('life-moves', 'life-still'):
        fs = sorted(by[what], key=lambda f: f['s'])
        if [f['s'] for f in fs] != list(range(n)) or any(f['cut'] != cut for f in fs):
            S.die(f'{st["name"]}: {what} is not every step of the life in one cut')
        runs[what] = [(f, pic(d / f['file'])) for f in fs]
    # the cut is the whole picture's own pixels
    wf = by['life-whole'][0]
    whole = pic(d / wf['file'])
    x0, y0, cw, ch = cut
    if not np.array_equal(whole[y0:y0 + ch, x0:x0 + cw], runs['life-moves'][wf['s']][1]):
        S.die(f'{st["name"]}: the cut of step {wf["s"]} is not the whole picture\'s own pixels')
    pale = rgb('neutral_cue_inner_rgb')
    grown = math.ceil(looks['inBy'] * n)          # the first step at which it is whole
    fade = math.floor(looks['fadeFrom'] * n) + 1  # the first step of the fade
    out = {'steps': n, 'cut': cut, 'the cut of step %d equals the whole picture' % wf['s']: True, 'whole from step': grown, 'fading from step': fade}
    for what, run in runs.items():
        ms = []
        for f, p in run:
            m = measure(disc, p, bare, f['seen'][0], looks, origin=(x0, y0))
            if not m['laid']:
                S.die(f'{what} step {f["s"]}: nothing laid')
            if m['alpha asked'] >= HELD_TO:
                hold(m, f'{what} step {f["s"]}', whole=m['alpha asked'] == 1)
            ms.append(m)
        foot = [m['foot px from the end (drawn, asked, offset)'][0] for m in ms]
        tip = [m['tip px from the end (drawn, asked, offset)'][0] for m in ms]
        strength = [m['strength (the sum of the change)'] for m in ms]
        o = {
            'foot offset px, the most (steps held)': max(abs(m['foot px from the end (drawn, asked, offset)'][2]) for m in ms if m['alpha asked'] >= HELD_TO),
            'tip offset px, the most (steps held)': max(abs(m['tip px from the end (drawn, asked, offset)'][2]) for m in ms if m['alpha asked'] >= HELD_TO),
            'foot px from the end, least and most before the fade': [min(foot[grown:fade]), max(foot[grown:fade])],
            'tip px from the end at steps 0 to whole': [round(t, 2) for t in tip[:grown + 1]],
            'the last step still differs from the disc alone by pixels': ms[-1]['pixels that differ'],
        }
        # the fade: its strength falls at every step, and before it no pixel of the arrow changes its light
        if any(not strength[s] < strength[s - 1] for s in range(fade, n)):
            S.die(f'{what}: the strength does not fall at every step of the fade')
        o['strength at the fade\'s first and last step, of the whole'] = [round(strength[fade] / strength[fade - 1], 4), round(strength[-1] / strength[fade - 1], 4)]
        for s in range(grown, fade):
            cols, _, others = ms[s]['colours (the two commonest, their pixels; others)']
            if others != 0 or pale not in {tuple(c) for c in cols}:
                S.die(f'{what} step {s}: a pixel of the arrow is not one of the cue\'s two colours before the fade')
        o['before the fade every pixel of it is one of the cue\'s two colours'] = True
        same = sum(1 for s in range(1, n) if np.array_equal(run[s][1], run[s - 1][1]))
        o['steps equal pixel for pixel to the step before'] = same
        if what == 'life-moves':
            # it grows out of the rim: the tip never falls back over the first steps and stands farther when whole
            if any(tip[s] < tip[s - 1] for s in range(1, grown + 1)) or not tip[grown] > tip[0]:
                S.die('the arrow does not grow over its first steps')
            # the nudges: runs of steps with the foot past half its swing
            lo, hi = min(foot[grown:fade]), max(foot[grown:fade])
            out_steps = [f_ > (lo + hi) / 2 for f_ in foot]
            beats = sum(1 for s in range(1, n) if out_steps[s] and not out_steps[s - 1]) + (1 if out_steps[0] else 0)
            if beats != looks['beats']:
                S.die(f'{beats} nudges are drawn, {looks["beats"]} are the painter\'s')
            asked = ms[0]['the disc radius px'] * looks['nudge']
            if abs((hi - lo) - asked) > 2 * ROOM:
                S.die(f'the nudge drawn is {hi - lo:.2f} px, asked {asked:.2f}')
            o['nudges drawn (the painter\'s)'] = [beats, looks['beats']]
            o['the nudge px (drawn, asked)'] = [round(hi - lo, 2), round(asked, 2)]
            o['the foot moves between two steps by px, the most'] = round(max(abs(foot[s] - foot[s - 1]) for s in range(grown + 1, fade)), 2)
            o['the tip moves between two steps by px, the most, as it grows'] = round(max(tip[s] - tip[s - 1] for s in range(1, grown + 1)), 2)
        else:
            # under Reduce Motion: ONE picture from its first step until the fade
            if any(not np.array_equal(run[s][1], run[0][1]) for s in range(1, fade)):
                S.die('under Reduce Motion the arrow is not one picture until the fade')
            o['one picture pixel for pixel, steps'] = [0, fade - 1]
        out[what] = o
    # the two runs: equal where the nudge is at rest, not equal half a beat on
    beat = n / looks['beats']
    rest = [round(b * beat) for b in range(1, looks['beats']) if grown <= round(b * beat) < fade and abs(b * beat - round(b * beat)) < 1e-9]
    halfb = [round((b + 0.5) * beat) for b in range(looks['beats']) if grown <= round((b + 0.5) * beat) < fade]
    eq = [s for s in rest if np.array_equal(runs['life-moves'][s][1], runs['life-still'][s][1])]
    ne = [s for s in halfb if not np.array_equal(runs['life-moves'][s][1], runs['life-still'][s][1])]
    if eq != rest or ne != halfb:
        S.die(f'the moving run and the still one: equal at {eq} of {rest}, not equal at {ne} of {halfb}')
    out['the two runs are equal pixel for pixel at the whole beats (steps)'] = rest
    out['and differ half a beat on (steps)'] = halfb
    return out, runs, (bare, disc), cut


def crop(a, box, scale=1):
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    h, w = a.shape[:2]
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(w, x1), min(h, y1)
    im = Image.fromarray(a[y0:y1, x0:x1].astype(np.uint8))
    if scale != 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.NEAREST if scale > 1 else Image.LANCZOS)
    return np.array(im)


def about(st, tag, half_w, half_h, toward=0.5):
    f = st['facts']
    row = dict(zip(f['tags'], f['seen']))[tag]
    (ex, ey), (gx, gy) = row['endPx'], row['gapPx']
    far = math.hypot(gx - ex, gy - ey)
    reach = row['radiusPx'] * (1 + f['laid']['looks']['off'] + f['laid']['looks']['long']) * toward
    cx, cy = ex + (gx - ex) / far * reach, ey + (gy - ey) / far * reach
    return (cx - half_w, cy - half_h, cx + half_w, cy + half_h)


def changed(twin, drawn, box, scale):
    """The pixels the arrow changed, white on black, at the same cut."""
    m = (np.abs(drawn - twin).max(axis=2) > NOISE)
    return crop(np.repeat((m * 255)[:, :, None], 3, axis=2), box, scale)


def grid(pics, steps, cols, tile_box):
    """Tiles at their own size, every step, its number at the head of each row."""
    x0, y0, x1, y1 = tile_box
    tw, th = x1 - x0, y1 - y0
    rows = math.ceil(len(pics) / cols)
    margin, gap = 64, 2
    im = Image.new('RGB', (margin + cols * (tw + gap), rows * (th + gap)), (20, 20, 22))
    d = ImageDraw.Draw(im)
    f = S.label_font(13)
    for i, (p, s) in enumerate(zip(pics, steps)):
        r, c = divmod(i, cols)
        im.paste(Image.fromarray(p[y0:y1, x0:x1].astype(np.uint8)), (margin + c * (tw + gap), r * (th + gap)))
        if c == 0:
            d.text((4, r * (th + gap) + th // 2 - 8), f'step {s}', font=f, fill=(210, 210, 210))
    return np.array(im)


def sheet(a):
    wide = load(a.wide, 'wide')
    painted = load(a.painted, 'wide')
    others = [load(a.windows, w) for w in ('ipad', 'phoneUpright', 'phoneSideways')]
    heads = {s['head'] for s in [wide, painted, *others]}
    if len(heads) != 1:
        S.die(f'the stills are of more than one head: {heads}')
    head = heads.pop()
    sets = {'the computer, Land 2 level 5': whole_set(wide), 'the computer, Land 1 level 1 (a painted floor)': whole_set(painted)}
    for o in others:
        sets[f'{NAMES[o["window"]]}, Land 2 level 5'] = whole_set(o)
    lf, runs, (lbare, ldisc), cut = life(wide)
    looks = wide['facts']['laid']['looks']
    k = wide['facts']['pxPerL']
    faults = [l for l in (HERE / 'faults/arrow.txt').read_text().splitlines() if l.strip()] if (HERE / 'faults/arrow.txt').exists() else ['(the look leaf: no faults written yet)']
    mr = sets['the computer, Land 2 level 5']['arrows']['right']
    mn = sets['the computer, Land 2 level 5']['arrows']['near']
    worst = lambda key: max(abs(m[key][2]) for s in sets.values() for m in s['arrows'].values() if m['laid'])  # noqa: E731
    said = (f"MEASURED on the stills themselves, the drawn picture against its twin with the disc alone (the script stops otherwise): in each of the {len(sets)} sets bare, disc and arrow are NOT equal pixel for pixel, "
            f"and no pixel changed away from an arrow. Each of the five arrows laid, in every set: the foot where asked (offset at the most {worst('foot px from the end (drawn, asked, offset)')} px, 0 wanted, {ROOM} px room), "
            f"the tip where asked (at the most {worst('tip px from the end (drawn, asked, offset)')} px), turned to the gap (at the most {worst('way degrees (drawn, asked, offset)')} degrees off), "
            f"on the computer {mr['foot outside the drawn rim by px']} px outside the disc's DRAWN rim, the head {mr['head px broad (drawn, asked, offset)'][0]} px broad ({mr['head px broad (drawn, asked, offset)'][1]} asked), "
            f"the shaft {mr['shaft px broad (drawn, asked, offset)'][0]} px ({mr['shaft px broad (drawn, asked, offset)'][1]} asked), its colours the cue's two of the plan and no other. "
            f"The near gap: the arrow drawn smaller and {mn['tip short of the gap by px']} px short of the gap's middle. The gap too near: 0 pixels changed.")
    lm, ls = lf['life-moves'], lf['life-still']
    said_life = (f"MEASURED on the {lf['steps']} cuts of each run (the cut of step {[k_ for k_ in lf if k_.startswith('the cut of step')][0].split()[4]} equal to the whole picture's own pixels): AS THE GAME MOVES IT: whole from step {lf['whole from step']}, "
                 f"the tip rising by {lm['the tip moves between two steps by px, the most, as it grows']} px a step at the most; {lm['nudges drawn (the painter' + chr(39) + 's)'][0]} nudges of {lm['the nudge px (drawn, asked)'][0]} px "
                 f"({lm['the nudge px (drawn, asked)'][1]} asked), the foot moving {lm['the foot moves between two steps by px, the most']} px a step at the most; before the fade every pixel of it is one of the cue's two colours "
                 f"(it moves, it does not change its light); from step {lf['fading from step']} its strength falls at every step. UNDER REDUCE MOTION: steps {ls['one picture pixel for pixel, steps'][0]} to {ls['one picture pixel for pixel, steps'][1]} "
                 f"are ONE picture pixel for pixel, then the same fade. The two runs are equal pixel for pixel at the whole beats and differ half a beat on. Foot and tip where asked at every step held (offset at the most "
                 f"{max(lm['foot offset px, the most (steps held)'], lm['tip offset px, the most (steps held)'])} px).")
    not_shown = ("NOT SHOWN, because this main cannot show it: the wall's own five discs, the husks, the Hart, a real fight. The scene of this main lists no arrow (the scene builder's 784f7eb9 does) and no ride of this main reaches "
                 "the Hart. So: each arrow is laid by the GAME's painter on a stand-in shot, where the scene lays a shot; each disc is the game's neutral cue on a circle of the card's radius, a stand-in of the wall's inside end. "
                 "Land 2 has no painted floor or bodies on this main: its stills show the scene's stand-ins.")
    intro = (f"THE HART'S PALE ARROW AT THE INSIDE END OF BRAMBLE CUTOFF (kit/REQUESTS.md R45; src/world/effects/cutoff.ts of {head[:8]}; main {a.main[:8]} under it). game-plan/boss-cards/LA2-blackwood-weald.md l.167: "
             "\"The inside end shows a pale arrow and a dry snap\"; l.168: \"Keep a gap on the inside of the Hart's bend\"; game-plan/GAME-PLAN-settings.md l.120: \"a neutral graphite #30343C outer and off-white #DEDFDD inner\". "
             "The code's own paint, no take.")

    def leaf(stem, lines, rows):
        name = f"Dusk Knight - Working - {stem}, {head[:8]} - main {a.main[:8]}"
        im = S.build_sheet(name, [intro, *lines, S.LINE, GUARD], rows, faults)
        if a.look:
            out = WORK / 'arrow-look'
            out.mkdir(exist_ok=True)
            p = out / (stem.replace(',', '').replace(' ', '-') + '.jpg')
            im.convert('RGB').save(p, quality=88)
            print(f'look: {p} {im.width}x{im.height}')
            return None
        return S.save(im, name)

    full = lambda st: (0, 0, st['arrow'].shape[1], st['arrow'].shape[0])  # noqa: E731
    leaves = []
    leaves.append(leaf('The pale arrow of Bramble Cutoff, a stand-in on the dev page, the computer', [not_shown, said], [
        (f"THE COMPUTER, 1920x1080, Land 2 level 5 at tick {wide['facts']['tick']} (the scene's stand-in floor and bodies), each at 60 percent of its file", [
            ('six discs, an arrow at five: four ways, a near gap (smaller, short of the gap), a gap too near (none)', crop(wide['arrow'], full(wide), 0.6)),
            ('the twin: the same tick, the discs alone', crop(wide['disc'], full(wide), 0.6)),
        ]),
        ('PIECES OF THE SAME STILL at 300 percent (each pixel of the file three wide): the arrow to the right; its twin; the pixels it changed', [
            ('with the arrow', crop(wide['arrow'], about(wide, 'right', 150, 60), 3)),
            ('the disc alone', crop(wide['disc'], about(wide, 'right', 150, 60), 3)),
            ('the pixels that differ', changed(wide['disc'], wide['arrow'], about(wide, 'right', 150, 60), 3)),
        ]),
        ('PIECES at 300 percent: a slanted way; the near gap and the gap too near', [
            ('down and left: the slanted edges', crop(wide['arrow'], about(wide, 'down-left', 110, 110), 3)),
            ('left: the gap too near, no arrow; right: the near gap, a smaller arrow', crop(wide['arrow'], (dict(zip(wide['facts']['tags'], wide['facts']['seen']))['too-near']['endPx'][0] - 90, dict(zip(wide['facts']['tags'], wide['facts']['seen']))['near']['endPx'][1] - 80, dict(zip(wide['facts']['tags'], wide['facts']['seen']))['near']['gapPx'][0] + 60, dict(zip(wide['facts']['tags'], wide['facts']['seen']))['near']['endPx'][1] + 80), 3)),
        ]),
    ]))
    # the life: every step, at its own size
    row0 = runs['life-moves'][0][0]['seen'][0]
    ex, ey = row0['endPx'][0] - cut[0], row0['endPx'][1] - cut[1]
    gx, gy = row0['gapPx'][0] - cut[0], row0['gapPx'][1] - cut[1]
    far = math.hypot(gx - ex, gy - ey)
    R = row0['radiusPx']
    reach = R * (1 + looks['off'] + looks['long'] + looks['nudge'] + 0.45)
    xs_ = [ex + (gx - ex) / far * R * 0.55, ex + (gx - ex) / far * reach]
    ys_ = [ey + (gy - ey) / far * R * 0.55, ey + (gy - ey) / far * reach]
    hw = R * looks['headWide'] * 0.85
    tile = (max(0, int(min(xs_) - hw * 0.4)), max(0, int(min(ys_) - hw)), min(cut[2], int(max(xs_) + hw * 0.4)), min(cut[3], int(max(ys_) + hw)))
    n = lf['steps']
    fade = lf['fading from step']
    moves = [p for _, p in runs['life-moves']]
    still = [p for _, p in runs['life-still']]
    per = n // looks['beats'] // 3
    leaves.append(leaf('The pale arrow of Bramble Cutoff, every step of its life as the game moves it', [not_shown, said_life], [
        (f"AS THE GAME MOVES IT: EVERY STEP of the life ({n} steps), each tile the file's own pixels (100 percent), {per} steps a row: it grows out of the rim (steps 0 to {lf['whole from step']}), nudges toward the gap once in three rows, fades from step {fade}", [
            ('the disc\'s rim at the left of each tile; the gap lies to the right and a little down', grid(moves, list(range(n)), per, tile)),
        ]),
    ]))
    leaves.append(leaf('The pale arrow of Bramble Cutoff, under Reduce Motion and in the other windows', [not_shown, said_life, said], [
        (f"UNDER REDUCE MOTION, the computer: steps 0 to {fade - 1} are ONE picture pixel for pixel (MEASURED), shown once; then EVERY STEP of the fade (steps {fade} to {n - 1}), each tile at 100 percent", [
            (f'steps 0 to {fade - 1}: one picture', grid(still[:1], [0], 1, tile)),
            ('the fade, every step', grid(still[fade:], list(range(fade, n)), 12, tile)),
        ]),
        ('THE OTHER WINDOWS, Land 2 level 5 at the same tick, pieces at 100 percent of each file: the arrow to the right and the slanted one', [
            (f"{NAMES[o['window']]}, {o['arrow'].shape[1]}x{o['arrow'].shape[0]}: {sets[NAMES[o['window']] + ', Land 2 level 5']['arrows']['right']['the dark line px (asked)']} px of dark line", np.concatenate([
                crop(o['arrow'], about(o, 'right', 190 * o['facts']['pxPerL'] / k, 80 * o['facts']['pxPerL'] / k)),
                crop(o['arrow'], about(o, 'right', 190 * o['facts']['pxPerL'] / k, 80 * o['facts']['pxPerL'] / k, toward=0.5))[:4] * 0 + 20,
                crop(o['arrow'], about(o, 'down-left', 190 * o['facts']['pxPerL'] / k, 120 * o['facts']['pxPerL'] / k)),
            ], axis=0)) for o in others
        ]),
    ]))
    leaves.append(leaf('The pale arrow of Bramble Cutoff over a painted floor, Land 1 level 1, the computer', [not_shown + ' THIS LEAF: the same arrows over Land 1\'s painted floor and bodies, which is NOT the Hart\'s land: it shows how the cue\'s two colours read over a painted floor, nothing more.', said], [
        (f"THE COMPUTER, 1920x1080, Land 1 level 1 at tick {painted['facts']['tick']}, each at 60 percent of its file", [
            ('with the arrows', crop(painted['arrow'], full(painted), 0.6)),
            ('the twin: the discs alone', crop(painted['disc'], full(painted), 0.6)),
        ]),
        ('PIECES at 300 percent', [
            ('to the right', crop(painted['arrow'], about(painted, 'right', 150, 60), 3)),
            ('down and left', crop(painted['arrow'], about(painted, 'down-left', 110, 110), 3)),
            ('up', crop(painted['arrow'], about(painted, 'up', 70, 130), 3)),
        ]),
    ]))
    if a.look:
        (WORK / 'arrow-look/measures.json').write_text(json.dumps({'sets': sets, 'life': lf}, indent=1))
        print(said)
        print(said_life)
        return
    record = {
        'leaves': [{'file': f, 'bytes': b} for f, b in leaves], 'head': head, 'main': a.main,
        'stills': {'wide': a.wide, 'painted': a.painted, 'windows': a.windows},
        'how': 'the dev page (src/world/effects/dev/dev.ts, arrowView; still.mjs --arrow, --arrowlife): stand-in shots shown to the scene in a copy of the state, each laid as one arrow by the game\'s painter beside a stand-in disc laid by the game\'s neutral cue; read back from the drawn picture against its twin',
        'sets': sets, 'life': lf, 'room px': ROOM, 'room degrees': ROOM_DEG, 'faults': faults, 'line': S.LINE, 'guard': GUARD,
    }
    rec = S.OUT / 'arrow-standin.measures.json'
    if rec.exists():
        S.die(f'{rec.name} stands already: the record of a leaf mailed is never written over')
    rec.write_text(json.dumps(record, indent=1) + '\n')
    print(f'{rec.name} written')


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('stills')
    s.add_argument('name'); s.add_argument('--window', default='wide'); s.add_argument('--level', default='2.5'); s.add_argument('--tick', type=int, default=300); s.add_argument('--life', action='store_true')
    t = sub.add_parser('sheet')
    t.add_argument('--wide', required=True); t.add_argument('--windows', required=True); t.add_argument('--painted', required=True)
    t.add_argument('--main', required=True); t.add_argument('--look', action='store_true')
    a = p.parse_args()
    (stills if a.cmd == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
