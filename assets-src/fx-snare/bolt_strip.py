#!/usr/bin/env python3
"""e-snare-bolt of the look sample's list (row O2557): THE STORMWARD SNARES' BOLT IN MOTION, EVERY TICK OF ONE SNAP.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a
store or given a copyright line before Brandon's word in writing.
A working look under the guard: no painted look is called finished or judged before Brandon has approved the
look sample, Borderland Keep level 1.

WHAT THE ROW SAYS: the leaves of Dec 10 (stormward_sheet.py) show four steps of a snap; "whether the bolt pops in
motion" could not be said from them. The bolt is the Thunder Bell's own painter (src/world/effects/open.ts,
`bellBolt`; weapons.ts, `stormwardOf`), on the rules' circle that says the word `bolt`. This script shows EVERY
tick of one snap as the game draws it and measures the bolt on the stills.

  pick <scan.json> --out out/work/snarebolt/<window>/moments.json
      The scan is of a real ride (assets-src/fx-falcon/falcon_ride.mjs --kept --dangers; the Stormward Snares as
      the rider's starter). A BOLT: a shape of the rules that says `bolt`, with the ticks it is listed on. Its
      BOX: the frame the pack holds of the Bell's bolt, laid as the painter lays it (its foot on the rules' place,
      as wide either way as its wider side: it is mirrored on the way). THE BOLT'S OWN PART of the box: what lies
      outside every snare's zone (the rules' circle times ZONE, cap_states.py) and outside every other bolt's box
      on any tick of the strip: a snap throws its own burst about the snare and the twin takes all the weapon's
      paint away. Taken: of the bolts with no danger mark over them, whose box stays inside the view by EDGE on
      every tick of the strip and the knight's ground point clear of it by RIDER, the one with the greatest own
      part; of equals the first. The strip: the BEFORE ticks before its first and the AFTER ticks after its last.
  sheet --dir snarebolt/<window> --main <sha> [--look] [--faults "..."]
      THE STILLS, on a clean tree of one commit, by the effects' dev page playing THAT replay as recorded
      (still.mjs --replay <ride> --windows <w> --tick <first> --more <the others>) into
      out/work/snarebolt/<window>/with, and the same with --muteshapes stormward_snares into .../without.
      PROVED before the leaf is written (it dies otherwise): the tree was clean and one commit made every still;
      no still was drawn with a stand-in; every still is of that replay as recorded, of one view with its twin,
      the twin alone muted; the knight stands where the scan puts him (one ride); on every tick the rules list
      the bolt the cut WITH differs from its twin, and no two cuts WITH of the strip are equal pixel for pixel.
      A STILL OF THIS PAGE IS DRAWN AT THE TICK'S START (the share 0 of the tick: still.mjs, its stills of a
      tick; the facts of each say `share`): what moves, the camera too, stands where it stood a step before. So
      a thing that stands still in the world (the bolt, a snare) is DRAWN at its stated place seen through the
      view of the step before: every place below is taken so.
      MEASURED on each still, on the bolt's own part (read from the drawn picture, not from the state): the
      pixels in which the still differs from its twin by more than SEEN of 255; THE STRENGTH: their sum of change
      as a share of the strongest tick's, on the part of it that no tick of the strip shows as the white of a
      hit body in the twin (a bolt of light moves a white pixel by less; WHITE); the greatest change; the pixels
      seen past the box as laid (0 wanted); THE PLACE: the middle across of the seen pixels, over the rows of
      the box wholly clear of the snares, against the place it is drawn at (0 wanted).

No number of the game is typed here: the frame is read from the pack the stills were made of
(public/assets/common/pack.json), its setting by name (assets-src/fx-bell/part.json, src/data/settings.json), the
painter's shares from src/world/effects/open.ts by name. BEFORE, AFTER, CUT, TIMES, ROOM, LEAST are this sheet's
own frame, WHITE and GROW too; ZONE, SEEN, EDGE, RIDER, NEAR, PICTURE are cap_states.py's.
"""
import argparse
import functools
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'assets-src/fx-hunt'))
import cap_states as C  # noqa: E402  (sets the path of fx-pyre's sheet and fx-stone's reader)
S, R = C.S, C.R

BEFORE = 1      # PICK, ticks shown before the bolt's first
AFTER = 3       # PICK, ticks shown after the bolt's last
CUT = (100, 250, 50)   # PICK, px: the cell at the window's own size: to each side of the stated place, up, down
TIMES = 2       # the cell drawn that many times the window's size, not smoothed
ROOM = 3        # PICK, px: the box as laid is taken this much wider each way before a pixel is said to lie past it; a snare's zone likewise
WHITE = 215     # PICK, of 255: a pixel of the twin is the white of a hit body where its least channel stands at this or over
GROW = 2        # PICK, px: the white of a hit body is taken this much wider each way (its soft rim; the cut is placed to the whole pixel)
LEAST = 0.25    # PICK: a bolt with less than this share of its box clear of the snares' zones is not taken
SNARES = 'stormward_snares'
BOLT = 'bolt'
BELL_PART = 'fx-bell'


def bell_picks():
    src = (ROOT / 'src/world/effects/open.ts').read_text()
    at = src.index('export const BELL = {')
    block = src[at:src.index('} as const;', at)]
    out = {}
    for name in ('boltUntil', 'boltGone', 'flip'):
        m = re.search(rf'\b{name}:\s*([0-9.]+)\s*,', block)
        if not m:
            S.die(f'open.ts: BELL.{name} is not read')
        out[name] = float(m.group(1))
    return out


@functools.lru_cache(maxsize=None)
def bolt_box_l(size_l):
    """The bolt's box about its foot as the painter lays it, in L, for a strike of `size_l`: to each side, up, down (bell_reads_sheet.py, bolt_box_px)."""
    frame = json.load(open(ROOT / 'public/assets/common/pack.json'))['frames'][f'{BELL_PART}/bolt']
    part = json.load(open(ROOT / 'assets-src' / BELL_PART / 'part.json'))
    k = size_l / S.setting(part['size']['setting'])
    return max(frame['ax'], 1 - frame['ax']) * frame['wL'] * k, frame['ay'] * frame['hL'] * k, (1 - frame['ay']) * frame['hL'] * k


def clear_share(b, others, n=40):
    """The share of the bolt's box (a grid of n by n points) outside every other shape's zone or box."""
    side, up, down = bolt_box_l(b['r'])
    free = 0
    for i in range(n):
        for j in range(n):
            x, y = b['x'] - side + (i + 0.5) / n * 2 * side, b['y'] - up + (j + 0.5) / n * (up + down)
            if not any(covers(o, x, y) for o in others):
                free += 1
    return free / (n * n)


def covers(o, x, y):
    if o.get('what') == BOLT:
        side, up, down = bolt_box_l(o['r'])
        return abs(x - o['x']) <= side and -up <= y - o['y'] <= down
    return math.hypot(x - o['x'], y - o['y']) <= o['r'] * C.ZONE[SNARES]


def pick(path, out):
    s = json.load(open(path))
    if s['weapon'] != SNARES:
        S.die(f'{path}: a scan of {s["weapon"]}')
    steps = {}
    for l in s['lines']:
        if l['overlay'] is None and l['phase'] == 'live':
            steps.setdefault(l['tick'], l)
    bolts = {}
    for t in sorted(steps):
        for sh in steps[t]['shapes']:
            if sh.get('what') == BOLT:
                bolts.setdefault(sh['id'], {})[t] = sh
    found, marked, cut_off = [], 0, 0
    for b, B in bolts.items():
        first, last = min(B), max(B)
        ticks = list(range(first - BEFORE, last + AFTER + 1))
        if any(q not in steps for q in ticks + [first - BEFORE - 1]) or any(q not in B for q in range(first, last + 1)):
            continue
        sh = B[first]
        side, up, down = bolt_box_l(sh['r'])
        if any(m for q in B for m in B[q]['marks']):
            marked += 1
            continue
        inside = all(abs(sh['x'] - steps[q]['view']['x']) <= steps[q]['view']['w'] / 2 - C.EDGE - side and sh['y'] - up - C.EDGE >= steps[q]['view']['y'] - steps[q]['view']['h'] / 2
                     and sh['y'] + down + C.EDGE <= steps[q]['view']['y'] + steps[q]['view']['h'] / 2 for q in ticks)
        rider = all(not (abs(steps[q]['x'] - sh['x']) <= side + C.RIDER and -up - C.RIDER <= steps[q]['y'] - sh['y'] <= down + C.RIDER + up) for q in ticks)
        if not inside or not rider:
            cut_off += 1
            continue
        others = {}
        for q in ticks:
            for o in steps[q]['shapes']:
                if o['id'] != b:
                    others[(o['id'], o['phase'])] = o
        share = clear_share(sh, list(others.values()))
        if share >= LEAST:
            found.append((-round(share, 4), first, b, ticks, list(others.values())))
    if not found:
        S.die(f'{path}: {len(bolts)} bolts, none taken ({marked} under a danger mark, {cut_off} near the view\'s edge or the knight)')
    found.sort()
    share, first, b, ticks, others = found[0]
    B = bolts[b]
    moments = []
    for q in ticks:
        l, pl = steps[q], steps[q - 1]
        sh = B.get(q)
        moments.append({'weapon': SNARES, 'level': s['level'], 'window': s['window'], 'seed': s['seed'], 'scan': str(path), 'replay': str(path).replace('.scan.json', '.json'), 'tick': q, 'step': l['step'],
                        'listed': sh is not None, 'bolt': {k: B[first][k] for k in ('id', 'x', 'y', 'r', 'from', 'until')}, 'bodiesNear': len(B[first]['gaps']), 'view': l['view'], 'knight': {'x': l['x'], 'y': l['y']},
                        'others': [{k: o.get(k) for k in ('id', 'what', 'phase', 'x', 'y', 'r')} for o in others],
                        'cameraStepL': [l['view']['x'] - pl['view']['x'], l['view']['y'] - pl['view']['y']]})
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    Path(out).write_text(json.dumps({'boltsOfTheRide': len(bolts), 'underADangerMark': marked, 'nearTheEdgeOrTheKnight': cut_off, 'withEnoughOfTheBoxClear': len(found), 'clearShareOfTheBox': -share, 'moments': moments}, indent=1) + '\n')
    print(f'{s["level"]} {s["window"]}: {len(bolts)} bolts, {marked} under a danger mark, {cut_off} near the edge or the knight, {len(found)} with {LEAST:g} of the box clear; taken: bolt {b}, ticks {first} to {max(B)}, {-share:.2f} of its box clear')
    print('ticks', moments[0]['tick'], ','.join(str(m['tick']) for m in moments[1:]))


def sheet(a):
    folder = S.WORK / a.dir
    book = json.load(open(folder / 'moments.json'))
    moments = book['moments']
    win = moments[0]['window']
    picks = bell_picks()
    stills, heads = {}, set()
    for side in ('with', 'without'):
        d = folder / side
        hd = json.load(open(d / 'HEAD.json'))
        if hd.get('trackedOrNewFilesChanged') != 0:
            S.die(f'{d}: the tree was not clean when the stills were made')
        heads.add(hd['commit'])
        for fp in sorted(d.glob('FACTS-t*.json')):
            fj = json.load(open(fp))
            for st in fj['stills']:
                if st['mode'] == 'painted' and st['window'] == win:
                    stills[(side, st['tick'])] = (fj, st, f'{a.dir}/{side}')
    if len(heads) != 1:
        S.die(f'the stills are of more than one commit: {sorted(heads)}')
    head_sha = heads.pop()
    if R.git('diff', '--quiet', head_sha, '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {head_sha[:8]}')
    cells, shown = [], {}
    b = moments[0]['bolt']
    side_l, up_l, down_l = bolt_box_l(b['r'])
    for m in moments:
        pics, facts = {}, {}
        for side in ('with', 'without'):
            if (side, m['tick']) not in stills:
                S.die(f'{a.dir}/{side}: no painted still of tick {m["tick"]}')
            fj, st, dname = stills[(side, m['tick'])]
            if st['counts']['standIns'] != 0:
                S.die(f'{dname}, tick {m["tick"]}: the page drew {st["counts"]["standIns"]} kinds as stand-ins: the still is not the game\'s look')
            if fj.get('replay') != m['replay'] or not str(fj['rideAs'].get(win, '')).startswith('as recorded'):
                S.die(f'{dname}: the still is not of the replay {m["replay"]} as it was recorded')
            muted = (st.get('mutedShapes') or {}).get('looks') or []
            if (side == 'without') != (muted == [SNARES]):
                S.die(f'{dname}, tick {m["tick"]}: the muted looks are {muted}')
            facts[side] = st
            pics[side] = np.asarray(Image.open(ROOT / st['file']).convert('RGB')).astype(np.int16)
        st = facts['with']
        k, v = st['pxPerL'], m['view']
        if abs(k - facts['without']['pxPerL']) > 1e-9 or abs(k - st['width'] / v['w']) > 0.01:
            S.die(f'tick {m["tick"]}: the pair is not of one view, or not of the scan\'s')
        place = lambda x, y: ((x - v['x'] + v['w'] / 2) * k, (y - v['y'] + v['h'] / 2) * k)   # noqa: E731
        share = st.get('share')
        if share not in (None, 0) or facts['without'].get('share') not in (None, 0):
            S.die(f'tick {m["tick"]}: the still is drawn at the share {share} of its tick, not at its start')
        # what stands still in the world is drawn through the view of the step before (the share 0)
        drawn = lambda x, y: ((x - (v['x'] - m['cameraStepL'][0]) + v['w'] / 2) * k, (y - (v['y'] - m['cameraStepL'][1]) + v['h'] / 2) * k)   # noqa: E731
        kx, ky = place(m['knight']['x'], m['knight']['y'])
        at = st.get('riderAt')
        if at is not None:
            if math.hypot(at['px'] - kx, at['py'] - ky) > C.NEAR:
                S.die(f'tick {m["tick"]}: the knight stands at {at["px"]:.1f}, {at["py"]:.1f} px by the still\'s record and {kx:.1f}, {ky:.1f} by the scan: not one ride')
        elif math.hypot(st['knight'][0]['px'] - kx, st['knight'][0]['py'] - ky) > C.PICTURE:
            S.die(f'tick {m["tick"]}: the knight\'s picture stands {st["knight"][0]["px"]}, {st["knight"][0]["py"]} px and the scan puts him at {kx:.1f}, {ky:.1f}: not one ride')
        gx, gy = drawn(b['x'], b['y'])
        wi, wo = pics['with'], pics['without']
        h, w = wi.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w]
        px, py = xx + 0.5, yy + 0.5
        box = (np.abs(px - gx) <= side_l * k + ROOM) & (py - gy >= -up_l * k - ROOM) & (py - gy <= down_l * k + ROOM)
        taken = np.zeros((h, w), bool)
        for o in m['others']:
            ox, oy = drawn(o['x'], o['y'])
            if o.get('what') == BOLT:
                s2, u2, d2 = bolt_box_l(o['r'])
                taken |= (np.abs(px - ox) <= s2 * k + ROOM) & (py - oy >= -u2 * k - ROOM) & (py - oy <= d2 * k + ROOM)
            else:
                taken |= np.hypot(px - ox, py - oy) <= o['r'] * C.ZONE[SNARES] * k + ROOM
        cut = (round(gx) - CUT[0], round(gy) - CUT[1], round(gx) + CUT[0], round(gy) + CUT[2])
        if cut[0] < 0 or cut[1] < 0 or cut[2] > w or cut[3] > h:
            S.die(f'tick {m["tick"]}: the cut runs past the window')
        in_cut = np.zeros((h, w), bool)
        in_cut[cut[1]:cut[3], cut[0]:cut[2]] = True
        d = np.abs(wi - wo).max(axis=2)
        own = box & ~taken
        seen = own & (d > C.SEEN)
        # what differs in the cut, clear of every zone, and NOT in the box as laid: paint past the box (0 wanted)
        past = in_cut & ~taken & ~box & (d > C.SEEN)
        if m['listed'] and not (d[in_cut] > 0).any():
            S.die(f'tick {m["tick"]}: the rules list the bolt and the still equals its twin pixel for pixel in the cut')
        # the rows of the box wholly clear of every zone: the place is read on them alone
        whole_rows = box.any(axis=1) & ~(box & taken).any(axis=1)
        c = {'tick': m['tick'], 'listedByTheRules': m['listed'], 'shareOfTheTickDrawnAt': 0, 'drawnPlacePx': [round(gx, 1), round(gy, 1)], 'pxPerL': k, 'boxAsLaidPx': {'eachSide': round(side_l * k, 1), 'up': round(up_l * k, 1), 'down': round(down_l * k, 1)},
             'pxOfTheBoxClearOfTheSnares': int(own.sum()), 'shareOfTheBoxClear': round(float(own.sum()) / max(1, int(box.sum())), 3), 'pxSeen': int(seen.sum()), 'sumOfChange': int(d[seen].sum()),
             'greatestChangeOf255': int(d[own].max()) if own.any() else 0, 'pxThatDifferInTheCutAtAll': int((d[in_cut] > 0).sum()), 'pxSeenPastTheBoxClearOfTheSnares': int(past.sum()),
             'cameraStepPx': [round(m['cameraStepL'][0] * k, 1), round(m['cameraStepL'][1] * k, 1)], 'sha256': {'with': st['sha256'], 'without': facts['without']['sha256']}}
        if seen.any():
            ys, xs = np.nonzero(seen)
            c['boxSeenFromTheDrawnPlacePx'] = {'left': round(float(xs.min() - gx), 1), 'right': round(float(xs.max() + 1 - gx), 1), 'top': round(float(ys.min() - gy), 1), 'bottom': round(float(ys.max() + 1 - gy), 1)}
            if (seen & whole_rows[:, None]).any():
                xr = np.nonzero(seen & whole_rows[:, None])[1]
                c['middleAcrossFromTheDrawnPlacePx'] = round(float((xr.min() + xr.max() + 1) / 2 - gx), 1)
                c['rowsOfTheBoxWhollyClear'] = int(whole_rows.sum())
            # which way the picture stands: the sum of change left of the stated place against right of it
            lw, rw = float(d[seen & (px < gx)].sum()), float(d[seen & (px >= gx)].sum())
            c['shareOfTheChangeLeftOfThePlace'] = round(lw / max(1.0, lw + rw), 3)
        cells.append(c)
        crop = lambda arr: arr[cut[1]:cut[3], cut[0]:cut[2]]   # noqa: E731
        shown[m['tick']] = [wi, wo, cut, None, crop(d).copy(), crop(own).copy(), crop(wo.min(axis=2) >= WHITE).copy()]

    # THE WHITE OF A HIT BODY on any tick of the strip, in the cut's own pixels, GROW wider: the strength is read off it
    white = np.zeros_like(shown[moments[0]['tick']][6])
    for t in shown:
        white |= shown[t][6]
    white = np.asarray(Image.fromarray((white * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * GROW + 1))) > 0
    for c in cells:
        d, own = shown[c['tick']][4], shown[c['tick']][5]
        steady = own & ~white
        c['pxOfItsOwnPartOffTheWhite'] = int(steady.sum())
        c['pxSeenOffTheWhite'] = int((steady & (d > C.SEEN)).sum())
        c['sumOfChangeOffTheWhite'] = int(d[steady & (d > C.SEEN)].sum())
        shown[c['tick']][3] = np.where(steady & (d > C.SEEN), 255, np.where(own & (d > 0), 150, np.where(d > 0, 70, 0))).astype(np.uint8)

    def close(tick, i, times):
        cut = shown[tick][2]
        c = shown[tick][3][:, :, None].repeat(3, axis=2) if i == 3 else shown[tick][i][cut[1]:cut[3], cut[0]:cut[2]].astype(np.uint8)
        return c if times == 1 else np.repeat(np.repeat(c, times, axis=0), times, axis=1)

    ticks = [c['tick'] for c in cells]
    by = {c['tick']: c for c in cells}
    for t in ticks:
        if by[t]['listedByTheRules']:
            S.differ([('with', close(t, 0, 1)), ('without', close(t, 1, 1))], f'tick {t}, with and without')
    least = S.differ([(str(t), close(t, 0, 1)) for t in ticks], 'the cuts with the look')
    most = max(c['sumOfChangeOffTheWhite'] for c in cells)
    if most <= 0:
        S.die('no pixel of the bolt\'s own part differs on any tick')
    for c in cells:
        c['shareOfTheStrongestTick'] = round(c['sumOfChangeOffTheWhite'] / most, 3)
    live = [c for c in cells if c['listedByTheRules']]
    first, last = live[0]['tick'], live[-1]['tick']
    seen_on = [c for c in cells if c['pxSeen'] > 0]
    steps = [abs(cells[i]['shareOfTheStrongestTick'] - cells[i - 1]['shareOfTheStrongestTick']) for i in range(1, len(cells))]
    made = R.made_when(head_sha)
    m0 = moments[0]
    word = lambda c: f'tick {c["tick"]}' + (f': the bolt\'s tick {c["tick"] - first + 1} of {last - first + 1}' if c['listedByTheRules'] else (': before' if c['tick'] < first else ': after'))   # noqa: E731
    note = lambda c: (f'{c["pxSeen"]} px seen on the bolt\'s own part, {c["shareOfTheStrongestTick"] * 100:.0f} of 100 of the strongest tick, the greatest change {c["greatestChangeOf255"]} of 255'   # noqa: E731
                      + (f'; its middle across {c["middleAcrossFromTheDrawnPlacePx"]:+.1f} px from the place it is drawn at (0 wanted)' if 'middleAcrossFromTheDrawnPlacePx' in c else '')
                      + f'; past the box {c["pxSeenPastTheBoxClearOfTheSnares"]} px')
    rows = [(f'WHAT A PLAYER SEES, the window\'s own size (100 percent), {2 * CUT[0]}x{CUT[1] + CUT[2]} px about the place the rules state for the bolt, every tick. THE GAME AS IT IS.', [(word(by[t]), close(t, 0, 1)) for t in ticks]),
            (f'THE SAME, {TIMES} times the window\'s size, NOT smoothed. WITH the look.', [(note(by[t]), close(t, 0, TIMES)) for t in ticks]),
            ('THE SAME, WITHOUT (the dev page paints the Stormward Snares\' shapes by nothing: the snares, their burst and the bolt).', [(f'tick {t}', close(t, 1, TIMES)) for t in ticks]),
            (f'WHERE THE TWO DIFFER, {TIMES} times: white = the bolt\'s own part (its box as laid, clear of every snare\'s zone) changed by more than {C.SEEN} of 255; '
             'pale grey = its own part changed by less, or under the white of a hit body (seen, not counted for the strength); dark grey = differs elsewhere (a snare, its burst, the bolt\'s foot inside a snare\'s zone); black = equal.', [(f'tick {t}; {by[t]["pxThatDifferInTheCutAtAll"]} px differ in the cut at all', close(t, 3, TIMES)) for t in ticks])]
    head = [
        'WHAT IT IS: the Stormward Snares (the fusion of the Thunder Bell and the Iron Snares) answer a snare\'s snap with a bolt on the foe that sprang it. The bolt is the Thunder Bell\'s own painter on the rules\' circle that says '
        f'`{BOLT}` (weapons.ts, stormwardOf; open.ts, bellBolt: the bolt upright with its foot on the place, whole until {picks["boltUntil"]:g} of the strike\'s life, gone at {picks["boltGone"]:g}, laid mirrored from {picks["flip"]:g} on, by name). '
        f'Here ONE snap, every tick: {BEFORE} before the bolt\'s first tick, the {last - first + 1} ticks the rules list it ({first} to {last}), {AFTER} after. '
        f'{C.LEVELS.get(m0["level"], m0["level"])}, {C.WINDOWS[win]}; the ride: the real rules, the riders\' own rider with the Stormward Snares as his starter, kept alive by the contract\'s switch of a test, seed {m0["seed"]}; NOT a stored ride. '
        f'Of its {book["boltsOfTheRide"]} bolts {book["underADangerMark"]} stood under a danger mark, {book["nearTheEdgeOrTheKnight"]} near the view\'s edge or the knight; taken: the one with the most of its box clear of the snares\' zones '
        f'({book["clearShareOfTheBox"] * 100:.0f} of 100 by the scan). The stills: the effects\' dev page playing that replay as recorded, of {head_sha[:8]} over main {a.main[:8]} (made {made}); the twin is the same tick with the '
        'weapon\'s shapes painted by nothing. Stills, no film; the other windows are NOT on this leaf.',
        'A STILL OF THIS PAGE IS DRAWN AT THE TICK\'S START (the share 0 of the tick, by the stills\' own facts): what moves, the camera too, stands where it stood a step before; a thing that stands still in the world is drawn at its stated place '
        f'seen through the view of the step before (here the camera moved {min(c["cameraStepPx"][0] for c in cells):+.1f} to {max(c["cameraStepPx"][0] for c in cells):+.1f} px across a tick). Every place below is taken so.',
        f'MEASURED on the stills themselves (read back from the drawn picture, not from the state), on THE BOLT\'S OWN PART: its box as the painter lays it ({live[0]["boxAsLaidPx"]["eachSide"]:g} px each side of its place, '
        f'{live[0]["boxAsLaidPx"]["up"]:g} px up, by the pack\'s own frame), {ROOM} px wider each way, outside every snare\'s zone: {live[0]["shareOfTheBoxClear"] * 100:.0f} of 100 of the box. '
        f'A pixel is SEEN where the still differs from its twin by more than {C.SEEN} of 255. The bolt is seen on {len(seen_on)} ticks ({", ".join(str(c["tick"]) for c in seen_on)}); the rules list it on {len(live)}. '
        'Seen pixels of its own part, tick by tick: ' + ', '.join(str(c['pxSeen']) for c in cells) + '; the greatest change of 255: ' + ', '.join(str(c['greatestChangeOf255']) for c in cells) + '. '
        f'THE STRENGTH (the sum of change of the seen pixels, on the part of its own that no tick of the strip shows as the white of a hit body in the twin: {cells[0]["pxOfItsOwnPartOffTheWhite"]} px; a bolt of light moves a white pixel by less) '
        'as a share of the strongest tick: ' + ', '.join(f'{c["shareOfTheStrongestTick"] * 100:.0f}' for c in cells) + f' of 100; THE GREATEST STEP between two ticks: {max(steps) * 100:.0f} of 100. '
        'Which way it stands (the share of its change left of its place): ' + ', '.join(f'{c["shareOfTheChangeLeftOfThePlace"] * 100:.0f}' for c in seen_on) + ' of 100. '
        'THE PLACE: the middle across of its seen pixels, over the rows of the box wholly clear of the snares, from the place it is drawn at: ' + ', '.join(f'{c["middleAcrossFromTheDrawnPlacePx"]:+.1f}' for c in seen_on if 'middleAcrossFromTheDrawnPlacePx' in c)
        + f' px (0 wanted; the picture is not even about its foot). Pixels seen past the box, clear of the snares: {sum(c["pxSeenPastTheBoxClearOfTheSnares"] for c in cells)} over all ticks (0 wanted). '
        f'On every tick the rules list the bolt the cut differs from its twin; no two cuts with the look are equal (the least pair by {least} px).',
        S.LINE, R.GUARD]
    title = 'DUSK KNIGHT. THE STORMWARD SNARES\' BOLT, EVERY TICK OF ONE SNAP. a working look, the game as it is (O2557)'
    if ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(title, font=S.label_font(21, True)) > C.im_width(rows) - 44:
        S.die('the title runs past the leaf')
    im = S.build_sheet(title, head, rows, ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = folder / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - The Stormward Snares bolt, every tick of one snap from {ticks[0]}, with and without, {C.LEVELS.get(m0["level"], m0["level"]).split(" (")[0]}, {C.WINDOWS[win]}, the page of {head_sha[:8]} - main {a.main[:8]}')
    out = {'main': a.main, 'page': head_sha, 'made': made, 'picks': {'BEFORE': BEFORE, 'AFTER': AFTER, 'CUT': CUT, 'TIMES': TIMES, 'ROOM': ROOM, 'LEAST': LEAST, 'WHITE': WHITE, 'GROW': GROW, 'ZONE': C.ZONE[SNARES], 'SEEN': C.SEEN, 'EDGE': C.EDGE, 'RIDER': C.RIDER},
           'bell': picks, 'ride': {k: book[k] for k in ('boltsOfTheRide', 'underADangerMark', 'nearTheEdgeOrTheKnight', 'withEnoughOfTheBoxClear', 'clearShareOfTheBox')}, 'moments': moments, 'cells': cells,
           'greatestStepBetweenTwoTicks': round(max(steps), 3), 'leastPxBetweenTwoCutsWith': least, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'bolt-strip-{win}-{head_sha[:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    for c in cells:
        print(c['tick'], c['listedByTheRules'], c['pxSeen'], c['shareOfTheStrongestTick'], c['greatestChangeOf255'], c['pxSeenOffTheWhite'], c.get('middleAcrossFromTheDrawnPlacePx'), c.get('shareOfTheChangeLeftOfThePlace'), c['cameraStepPx'], c['pxSeenPastTheBoxClearOfTheSnares'], c.get('boxSeenFromTheDrawnPlacePx'))
    print(json.dumps(out['leaf']))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('pick')
    p.add_argument('scan')
    p.add_argument('--out', required=True)
    s = sub.add_parser('sheet')
    s.add_argument('--dir', required=True)
    s.add_argument('--main', required=True)
    s.add_argument('--look', action='store_true')
    s.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    if a.cmd == 'pick':
        pick(a.scan, a.out)
    else:
        sheet(a)


if __name__ == '__main__':
    main()
