#!/usr/bin/env python3
"""THE RUNE STONE'S TRACE, IN THE GAME, BEFORE AND AFTER (Dec 10, 2026; the keeper's row O2742).

The fault: "the Rune Stone reads as a gem at the horse's feet". What sets a thrown stone apart from a gem on one
frame is the trace behind it, and as built the trace was a hair. The cure: src/world/effects/stones.ts,
STONE_TRACE (tests/world/effects/stone-reads.test.ts, red first).

TWO HANDS, run from the repository's root:
  python3 assets-src/fx-stone/stone_reads_sheet.py stills <folder under out/work> --as <commit>
      eight ticks on end of the dev page's own first ride with the Rune Stones as the starter
      (src/world/effects/dev/still.mjs --starter rune_stones, the computer's window, the pack as it stands in
      public/assets). Refuses a tree whose src/ is not that of the commit named, and a disk under the lead's line.
  python3 assets-src/fx-stone/stone_reads_sheet.py sheet --before <folder> --after <folder> --main <sha> [--look]
      the leaf and its record under assets-src/fx-stone/proof/.

PROVED before the leaf is written (the script stops where one fails):
  1. the two folders are of two commits, and between the two no file under src/ differs but the stones' painter;
  2. every still is the file its facts name; at every tick the knight and the stones stand at the same pixels in
     the two and the bodies are as many (one ride);
  3. at every tick shown the two are NOT equal pixel for pixel, and every pixel that differs lies inside the cut;
  4. MEASURED ON THE STILLS THEMSELVES: every pixel that differs lies in the band of a trace behind a stone: for
     a stone whose last step is a straight one (its place a tick before, by the facts, with the window's own
     move over the ground taken out, lies one step of the data's speed behind it: proved on twelve stones or
     more, or the script stops), the band along that step's way from the drawn stone's middle back to the
     trace's far end as laid and as wide as its widest length as laid; for a stone at a corner or let go, the
     round of that reach about it.
     In each straight stone's band: how wide across the way the pixels that differ lie (against the length's
     width as laid) and how far behind the stone the farthest lies (against the reach as laid).
The picks are read by name from the AFTER commit's and the BEFORE commit's own painter; the bolt's frame from
the pack's own file (public/assets/common/pack.json); the radius, the speed and the flight's height by name
from src/data. None is typed here.
"""
import argparse
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402

S.OUT = HERE / 'proof'
GUARD = ('A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, '
         'Borderland Keep level 1.')
# The sheet's own frame, nothing of the game. The ticks: a second of the ride's twentieth, where three stones fly
# beside the knight in the computer's window and one of them strikes a foe (read on a first look of the ride).
LOOK = 'rune_stones'
PAINTER = 'src/world/effects/stones.ts'
FIRST, SHOWN = 1200, 6          # the first tick shown and how many; the tick before it and the tick after the last are made too
CUT = (930, 200, 1320, 730)     # the cut of the window shown in every cell, px
CLOSE = 55                      # half the side of a close about a stone, px; each pixel drawn CLOSE_TIMES
CLOSE_TIMES = 3
VIEW = 'the knight'             # the facts' entry whose second point (p2x, p2y) is a fixed point of the ground, in the window's px
STEP_ROOM = 0.1                 # px a stone's step over the ground may differ from the data's speed's step and still be called a straight one
ROOM = 3                        # px a band is given beyond the picture as laid (the picture is drawn smoothed)
FREE_MB = 1200
WINDOW = 'wide'


def git(*a):
    return subprocess.run(['git', '-C', str(ROOT), *a], capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1', TZ='America/Boise'))


def made_when(commit):
    return git('show', '-s', '--format=%cd', '--date=format-local:%b %-d, %Y, %-I:%M %p MT', commit).stdout.strip()


def make_stills(a):
    out = Path('out/work') / a.folder
    commit = git('rev-parse', a.commit).stdout.strip()
    if len(commit) != 40:
        S.die(f'{a.commit}: no commit')
    if git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die(f'the tree\'s src/ is not that of {commit[:8]}')
    free = shutil.disk_usage(ROOT).free // (1024 * 1024)
    if free < FREE_MB:
        S.die(f'{free} MB free: under {FREE_MB}, no still job')
    r = subprocess.run(['node', 'src/world/effects/dev/still.mjs', '--starter', LOOK, '--tick', str(FIRST - 1), '--more', ','.join(str(FIRST + t) for t in range(SHOWN + 1)), '--windows', WINDOW,
                        '--packed', 'public/assets', '--out', str(out)], cwd=ROOT, capture_output=True, text=True)
    shutil.rmtree(ROOT / out / 'assets', ignore_errors=True)
    shutil.rmtree(ROOT / out / '.vite', ignore_errors=True)
    if r.returncode != 0:
        S.die(f'still.mjs: exit {r.returncode}: {r.stderr[-400:]}')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': commit, 'srcOfTheTreeIsTheCommits': True, 'made': made_when(commit), 'window': WINDOW, 'starter': LOOK}, indent=1) + '\n')
    print(f'{out}: the stills of {commit[:8]}')


def picks(commit):
    """The painter's own picks of that commit, read by name from its file: the trace's and the stone's."""
    text = git('show', f'{commit}:{PAINTER}').stdout
    def block(name):
        m = re.search(r'export const ' + name + r' = \{(.*?)\n\} as const;', text, re.S)
        if not m:
            S.die(f'{commit[:8]}: no {name} in {PAINTER}')
        return m.group(1)
    def num(body, key):
        m = re.search(r'^\s*' + key + r': ([0-9.]+)(?: / ([0-9.]+))?,', body, re.M)
        if not m:
            S.die(f'{commit[:8]}: no {key}')
        return float(m.group(1)) / float(m.group(2) or 1)
    tr, st = block('STONE_TRACE'), block('STONES')
    return {'bits': int(num(tr, 'bits')), 'bitOfHit': num(tr, 'bitOfHit'), 'gapOfHit': num(tr, 'gapOfHit'), 'fromStone': num(tr, 'fromStone'), 'thin': num(tr, 'thin'),
            'share': num(st, 'share'), 'low': num(st, 'low')}


def laid(p, radius_l, per):
    """The trace as the painter lays it by those picks, px: its far end behind the drawn stone's middle, and its length's width."""
    frame = json.load(open(ROOT / 'public/assets/common/pack.json'))['frames']['fx-bell/bolt']
    reach = radius_l * (p['share'] * p['fromStone'] + p['bits'] * p['bitOfHit'] + (p['bits'] - 1) * p['gapOfHit']) * per
    wide = frame['wL'] / (frame['hL'] * frame['ay']) * p['bitOfHit'] * radius_l * p['thin'] * per
    return reach, wide


def sheet(a):
    BEFORE_TICK, TICKS = FIRST - 1, tuple(FIRST + t for t in range(SHOWN))
    heads, F = {}, {}
    for word, folder in (('before', a.before), ('after', a.after)):
        heads[word] = json.load(open(ROOT / 'out/work' / folder / 'HEAD.json'))
        if not heads[word].get('srcOfTheTreeIsTheCommits') or heads[word].get('starter') != LOOK:
            S.die(f'{folder}: not made of a commit\'s src/ with the Rune Stones as the starter')
        heads[word]['made'] = made_when(heads[word]['commit'])
        facts = json.load(open(ROOT / 'out/work' / folder / f'FACTS-t{BEFORE_TICK}.json'))
        F[word] = {s['tick']: s for s in facts['stills'] if s['mode'] == 'painted'}
        seed = facts['seed']
    if heads['before']['commit'] == heads['after']['commit']:
        S.die('BEFORE and AFTER are of one commit')
    moved = sorted(git('diff', '--name-only', heads['before']['commit'], heads['after']['commit'], '--', 'src').stdout.split())
    if moved != [PAINTER]:
        S.die(f'between the two commits more or less of src/ differs than the stones\' painter: {moved}')
    pics, stones = {}, {}
    for t in (BEFORE_TICK, *TICKS):
        fb, fa = F['before'].get(t), F['after'].get(t)
        if fb is None or fa is None:
            S.die(f'tick {t}: no still of it in the two')
        for word, f in (('before', fb), ('after', fa)):
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW:
                S.die(f'{path}: not the window {WINDOW}')
            pics[word, t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
        mine = [[s for s in f['shapes'] if s['look'] == LOOK] for f in (fb, fa)]
        if json.dumps(fb['knight'], sort_keys=True) != json.dumps(fa['knight'], sort_keys=True) or fb['bodies'] != fa['bodies'] or fb['pxPerL'] != fa['pxPerL'] \
                or json.dumps(mine[0], sort_keys=True) != json.dumps(mine[1], sort_keys=True):
            S.die(f'tick {t}: the knight, the bodies or the stones do not stand alike in the two: not one ride')
        if not mine[1]:
            S.die(f'tick {t}: no stone is listed')
        stones[t] = mine[1]
    per = F['after'][FIRST]['pxPerL']
    sizes = {s['sizeL'] for t in TICKS for s in stones[t]}
    if len(sizes) != 1:
        S.die(f'the stones are not of one size: {sizes}')
    radius_l = sizes.pop()
    P = {w: picks(heads[w]['commit']) for w in ('before', 'after')}
    L = {w: laid(P[w], radius_l, per) for w in ('before', 'after')}
    reach, wide = max(L['before'][0], L['after'][0]), max(L['before'][1], L['after'][1])
    if P['before']['low'] != P['after']['low'] or P['before']['share'] != P['after']['share']:
        S.die('the stone itself is not laid alike in the two')
    lift = S.setting('shot_flight_height_L') * P['after']['low'] * per
    step_px = S.setting('w_runestones_speed_L_s')[0] / S.setting('sim_step_hz') * per   # one tick's flight of a stone of the first rank, px
    H, Wd = pics['after', FIRST].shape[:2]
    yy, xx = np.mgrid[0:H, 0:Wd]
    cells = []
    for t in TICKS:
        differs = np.abs(pics['before', t] - pics['after', t]).max(axis=2) > 0
        if not differs.any():
            S.die(f'tick {t}: BEFORE and AFTER are equal pixel for pixel')
        ys, xs = np.nonzero(differs)
        dbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        if dbox[0] < CUT[0] or dbox[1] < CUT[1] or dbox[2] > CUT[2] or dbox[3] > CUT[3]:
            S.die(f'tick {t}: pixels differ outside the cut: {dbox} beside {CUT}')
        inside = np.zeros_like(differs)
        # the window's move over the ground since the tick before: how far a fixed point of the ground moved in the window
        fixed = [[f['shapes'][i] for i in range(len(f['shapes'])) if f['shapes'][i]['look'] == VIEW] for f in (F['after'][t - 1], F['after'][t])]
        if len(fixed[0]) != 1 or len(fixed[1]) != 1:
            S.die(f'tick {t}: the facts hold no one fixed point of the ground')
        shift = (fixed[1][0]['p2x'] - fixed[0][0]['p2x'], fixed[1][0]['p2y'] - fixed[0][0]['p2y'])
        cell = {'tick': t, 'theWindowsMoveOverTheGroundPx': [round(-v, 3) for v in shift], 'pxThatDiffer': int(differs.sum()), 'boxOfWhatDiffers': dbox, 'pxPerL': per, 'stones': []}
        for s in stones[t]:
            mx, my = s['px'], s['py'] - lift                      # the drawn stone's middle
            rec = {'placePx': [round(s['px'], 2), round(s['py'], 2)], 'drawnMiddlePx': [round(mx, 2), round(my, 2)]}
            # its place a tick before: the stone of that tick that lies one step of the data's speed behind it on the ground
            # (the window's own move between the two ticks taken out: the facts' fixed point of the ground, VIEW)
            steps = [((s['px'] - o['px']) - shift[0], (s['py'] - o['py']) - shift[1]) for o in stones[t - 1] if 'endAt' not in o]
            st = min(steps, key=lambda v: abs(math.hypot(*v) - step_px), default=None)
            far = math.hypot(*st) if st else 0
            straight = 'endAt' not in s and st is not None and abs(far - step_px) <= STEP_ROOM
            if straight:
                ux, uy = st[0] / far, st[1] / far
                along = -((xx - mx) * ux + (yy - my) * uy)        # px behind the stone
                across = -(xx - mx) * uy + (yy - my) * ux
                band = (along >= -ROOM) & (along <= reach + ROOM) & (np.abs(across) <= wide / 2 + ROOM)
                got = differs & band
                rec.update({'lastStepPx': round(far, 2), 'wayDeg': round(math.degrees(math.atan2(uy, ux)), 2)})
                if got.any():
                    rec['acrossPx'] = round(float(across[got].max() - across[got].min()) + 1, 2)
                    rec['farthestBehindPx'] = round(float(along[got].max()), 2)
                inside |= band
            else:
                rec['how'] = 'at a corner or let go: the round of the reach about it'
                inside |= (xx - mx) ** 2 + (yy - my) ** 2 <= (math.hypot(reach, wide / 2) + ROOM) ** 2
            cell['stones'].append(rec)
        out = int((differs & ~inside).sum())
        if out:
            S.die(f'tick {t}: {out} px differ outside the band of a trace behind a stone')
        cells.append(cell)
    straight_n = sum(1 for c in cells for r in c['stones'] if 'lastStepPx' in r)
    if straight_n < SHOWN * 2:
        S.die(f'only {straight_n} stones of the ticks shown fly one step of the data\'s speed: the window\'s move is not read rightly')
    seen = [r for c in cells for r in c['stones'] if 'acrossPx' in r]
    if not seen:
        S.die('no stone with a straight step has a trace that differs')
    widest, farthest = max(r['acrossPx'] for r in seen), max(r['farthestBehindPx'] for r in seen)
    if not (0.5 * L['after'][1] <= widest <= L['after'][1] + 2 * ROOM):
        S.die(f'the trace as drawn lies {widest:.1f} px across its way, against {L["after"][1]:.1f} px as laid')
    if not (0.5 * L['after'][0] <= farthest <= reach + ROOM):
        S.die(f'the trace as drawn ends {farthest:.1f} px behind the stone, against {L["after"][0]:.1f} px as laid')
    # the leaf
    cw, ch, gap = CUT[2] - CUT[0], CUT[3] - CUT[1], 8
    W = SHOWN * cw + (SHOWN - 1) * gap + 32
    font, bold, small, title_font = S.label_font(15), S.label_font(15, True), S.label_font(13), S.label_font(22, True)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    texts = [
        (title_font, S.INK, 'DUSK KNIGHT. THE RUNE STONE\'S TRACE, IN THE GAME: BEFORE AND AFTER, a working look (the keeper\'s row O2742)'),
        (font, S.INK, f'WHAT IT IS: the dev page\'s own first ride of Borderland Keep level 1 with the Rune Stones as the starter (seed {seed}, the computer\'s window 1920x1080, the pack as it stands on main {a.main[:8]}; NOT a stored ride), '
                      f'the same {SHOWN} ticks on end of the same ride twice, from tick {TICKS[0]} (the ride\'s twentieth second). Every cell is the same cut of the window ({cw}x{ch} px), each pixel drawn once; '
                      f'under the two rows, two stones of tick {TICKS[0]} close, each pixel drawn {CLOSE_TIMES} times. '
                      f'BEFORE: {heads["before"]["commit"][:8]} (made {heads["before"]["made"]}). AFTER: {heads["after"]["commit"][:8]} (made {heads["after"]["made"]}); of src/ the stones\' painter alone differs between the two '
                      f'(stones.ts, the trace\'s picks: each length {P["after"]["bitOfHit"]:g} of the hit radius long, was {P["before"]["bitOfHit"]:g}; the bolt at {P["after"]["thin"]:g} of its own shape, was {P["before"]["thin"]:g}; whole paint at the stone). The stone itself is as it was.'),
        (font, S.DIM_INK, f'MEASURED on the stills themselves: at every tick shown the two are NOT equal pixel for pixel (the count stands under each cell) and every pixel that differs lies inside the cut and in the band of a trace behind a stone '
                          f'(along its last step\'s way, from the drawn stone\'s middle back to the trace\'s far end as laid; for a stone at a corner or let go, the round of that reach about it). The knight and the stones stand at the same pixels in the two at every tick '
                          f'(0 px between them). Across a stone\'s way the pixels that differ lie at most {widest:.0f} px wide (the AFTER\'s length as laid: {L["after"][1]:.0f} px; the BEFORE\'s: {L["before"][1]:.0f} px); '
                          f'the farthest lies {farthest:.0f} px behind the drawn stone\'s middle (the AFTER\'s trace as laid ends at {L["after"][0]:.0f} px; the BEFORE\'s at {L["before"][0]:.0f} px).'),
        (font, (236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        (font, (236, 196, 110), S.LINE),
        (font, (236, 196, 110), GUARD),
    ]
    lines = []
    for fnt, ink, text in texts:
        for l in S.wrap(probe, text, fnt, W - 32):
            lines.append((fnt, ink, l))
        lines.append((font, S.INK, ''))
    head_h = sum((f.size + 7) if t else 6 for f, _, t in lines) + 16
    side = 2 * CLOSE * CLOSE_TIMES
    im = Image.new('RGB', (W, head_h + 2 * (24 + ch) + 26 + 24 + side + 24 + 16), S.BG)
    d = ImageDraw.Draw(im)
    y = 14
    for fnt, ink, t in lines:
        if t:
            d.text((16, y), t, font=fnt, fill=ink)
            y += fnt.size + 7
        else:
            y += 6
    for word in ('before', 'after'):
        d.text((16, y + 3), f'{word.upper()} ({heads[word]["commit"][:8]})', font=bold, fill=S.INK)
        y += 24
        for i, c in enumerate(cells):
            im.paste(Image.fromarray(pics[word, c['tick']][CUT[1]:CUT[3], CUT[0]:CUT[2]].astype(np.uint8)), (16 + i * (cw + gap), y))
        y += ch
    for i, c in enumerate(cells):
        d.text((16 + i * (cw + gap), y + 4), f'tick {c["tick"]} · {c["pxThatDiffer"]} px differ', font=small, fill=S.DIM_INK)
    y += 26
    d.text((16, y + 3), f'CLOSE, tick {TICKS[0]}, each pixel drawn {CLOSE_TIMES} times: two stones, BEFORE then AFTER', font=bold, fill=S.INK)
    y += 24
    two = sorted(cells[0]['stones'], key=lambda r: r['drawnMiddlePx'][1])[1:3]
    x = 16
    for r in two:
        mx, my = (round(v) for v in r['drawnMiddlePx'])
        for word in ('before', 'after'):
            cut = Image.fromarray(pics[word, TICKS[0]][my - CLOSE:my + CLOSE, mx - CLOSE:mx + CLOSE].astype(np.uint8)).resize((side, side), Image.NEAREST)
            im.paste(cut, (x, y))
            d.text((x, y + side + 4), f'{word.upper()}, the stone at {mx}, {my}', font=small, fill=S.DIM_INK)
            x += side + gap
    if a.look:
        S.OUT = ROOT / 'out/work/stone/leaves'
        S.OUT.mkdir(parents=True, exist_ok=True)
    stem = (f'Dusk Knight - The Rune Stone trace, in the game, before and after, six ticks on end, level 1 from tick {FIRST}, the computer, '
            f'{heads["before"]["commit"][:8]} and {heads["after"]["commit"][:8]} - main {a.main[:8]}')
    name, size = S.save(im, stem)
    if not a.look:
        (S.OUT / 'stone-reads-game-wide.measures.json').write_text(json.dumps({
            'window': WINDOW, 'main': a.main, 'before': heads['before'], 'after': heads['after'], 'filesOfSrcThatDiffer': moved, 'starter': LOOK, 'cut': CUT, 'room': ROOM,
            'picks': P, 'traceAsLaidPx': {w: {'reach': round(L[w][0], 2), 'wide': round(L[w][1], 2)} for w in L}, 'liftPx': round(lift, 2),
            'widestAcrossPx': widest, 'farthestBehindPx': farthest, 'cells': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}, indent=1) + '\n')
    print(json.dumps({'widest': widest, 'farthest': farthest, 'laid': {w: [round(v, 1) for v in L[w]] for w in L}, 'differ': [c['pxThatDiffer'] for c in cells]}))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='hand', required=True)
    s = sub.add_parser('stills')
    s.add_argument('folder')
    s.add_argument('--as', dest='commit', required=True)
    t = sub.add_parser('sheet')
    t.add_argument('--before', required=True)
    t.add_argument('--after', required=True)
    t.add_argument('--main', required=True)
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/stone/leaves, no record: to be looked at before the faults are written')
    a = ap.parse_args()
    (make_stills if a.hand == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
