#!/usr/bin/env python3
"""A line of the mount's mutations in motion: every tick of ONE shape of it, as the game draws it.

Row O1147 of work/OWED.md (the looks of the frost's breath and of the steel pulse were sheets of stand-ins and
films "not made"); the look sample's list names them e-frost and e-pulse. The rules lay such a shape for ONE
tick (src/sim/weapons/mutation.ts: the breath a sector at the knight, the pulse a circle at him) and the scene
lists it on for a short time of its own (src/scenes/level/kinds.ts, SHAPE_KEPT_S; a line's circle of one tick
for the ticks of standin-style.ts LIFE_S.burst). This script cuts a strip of every tick of one such shape from
stills of the game's own ride and measures the look on the stills. Nothing of the game is moved by it.

  pick <scan> --line frost|steel [--stage 1] --out out/work/lines/<name>/moments.json
      A scan of assets-src/fx-falcon/falcon_ride.mjs made with --look mutation_<line> --dangers (the real
      rules, the riders' own rider, the starter a weapon of that line's element). Taken: the EARLIEST shape of
      the line at that stage of the mount with a body within its reach, no foe's danger mark over any part of
      it, the whole of it inside the view, the gate's overlays shut on every tick shown. Writes the ticks:
      BEFORE before the shape's one tick, its tick, the ticks the scene keeps it, AFTER after.
  sheet --dir lines/<name> --main <sha> [--look] [--faults "..."]
      out/work/<dir>/with and /without: the dev page's stills of those ticks of that replay as recorded, the
      twin with the line's shapes painted by nothing (still.mjs --muteshapes mutation_<line>).
      PROVED before the leaf is written (it dies otherwise): the tree was clean and one commit made every still;
      no still was drawn with a stand-in; every still is of that replay as recorded, of one view with its twin,
      the twin alone muted; the knight stands where the scan puts him (one ride); the cut WITH differs from its
      twin on the shape's own tick; no two cuts WITH of the ticks it is seen on are equal pixel for pixel; no
      pixel differs outside the cut on any tick; the last tick shown equals its twin (the strip holds its end).
      A STILL OF THIS PAGE IS DRAWN AT THE TICK'S START (the share 0 of the tick; the facts of each still say
      `share`): what moves, the knight and the camera too, stands where it stood a step before. A place the
      rules state is therefore taken through the view of the step before.
      MEASURED on each still (read from the drawn picture, not from the state): the pixels in which the still
      differs from its twin by more than SEEN of 255; their sum of change as a share of the strongest tick's;
      the greatest change; THE REACH: how far the farthest seen pixel lies from the stated place, as a share of
      the stated reach (1 = the edge of the shape that acts); THE NEAR END: the gap from the stated place under
      which a twentieth of the seen pixels lie; the share of the seen pixels inside the stated shape; THE PLACE: the middle of the change from the stated place, beside the knight's drawn ground point.

No number of the game is typed here: the shape, its reach and its angle are the scan's (the rules' own), the kept
time is read by name from the scene's files, the step rate from src/data/settings.json. BEFORE, AFTER, PAD,
TIMES, SMALL, PER, ROOM, KNIGHT, POINTS are this sheet's own frame; SEEN, EDGE, NEAR are cap_states.py's.
"""
import argparse
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'assets-src/fx-hunt'))
import cap_states as C  # noqa: E402  (sets the path of fx-pyre's sheet and fx-stone's reader)
S, R = C.S, C.R

BEFORE = 1      # PICK, ticks shown before the shape's one tick
AFTER = 3       # PICK, ticks shown after the last tick the scene keeps it (the strip must hold its end)
PAD = 1.5       # PICK, lengths: the cut is the box about the stated shape, this much wider each way (the mount's picture stands about his ground point and is to be whole in it)
ROUND = 0.5     # PICK, lengths: the same for a circle at the knight (he stands at its middle: his picture is whole inside the circle itself)
TIMES = 2       # a cell is drawn that many times the window's size, not smoothed, where the cut is no wider than SMALL; a wider cut is set at the window's own size alone
SMALL = 300     # PICK, px: see TIMES (a leaf holds to its cap of bytes)
PER = 11        # PICK: at most this many ticks in one band of the leaf; a longer strip is set in bands, one under the other
ROOM = 3        # PICK, px: the stated shape is taken this much wider before a pixel is said to lie outside it (a frame drawn at a part of a pixel)
KNIGHT = 0.1    # PICK, lengths: where a still names the knight's picture alone (the first of a job), it stands within this of the scan's ground point as drawn (the picture's own point is not his ground point; cap_states.py's PICTURE is the same in px of one window)
POINTS = 24     # PICK: the shape is tried against the foes' danger marks on a grid of this many points each way
LINES = {
    'frost': {'look': 'mutation_frost', 'element': 'Frost', 'kind': 'sector', 'part': 'fx-frost', 'what': "THE FROST'S BREATH", 'name': 'The frosts breath', 'it': 'the breath', 'id': 'e-frost', 'marked': False},
    'steel': {'look': 'mutation_steel', 'element': 'Steel', 'kind': 'circle', 'part': 'fx-pulse', 'what': 'THE STEEL PULSE', 'name': 'The steel pulse', 'it': 'the pulse', 'id': 'e-pulse', 'marked': True, 'streaks': True},
    # the rot at a death: the circle of the spread about the fallen body (the stain on the ground) AND the splash on that death's burst, which is no
    # shape: its twin wants the dev page's `--rot none` beside the muted look (src/world/effects/dev/dev.ts, RotMode)
    'blight': {'look': 'mutation_blight', 'element': 'Blight', 'kind': 'circle', 'part': 'fx-rot', 'what': 'THE ROT AT A DEATH', 'name': 'The rot at a death', 'it': 'the rot', 'id': 'e-rot', 'marked': False,
               'death': True, 'twin': ['--rot', 'none']},
}
# PICK, `marked`: the pulse goes off on the tick the knight is HURT (src/sim/weapons/mutation.ts, steel: `m.hurt`), so a foe's danger mark
# lies under it more often than not (all four of the ride of Dec 11): for that line a shape under a mark is taken too and the leaf says so.
# The breath goes off by its own clock: for it a shape under a mark is passed over, the look is shown on plain ground.
LEVELS = {**C.LEVELS, 'LA1.1': 'Borderland Keep level 1'}


def kept_ticks(kind, death=False):
    """The ticks the scene lists a shape of one tick after that tick, by the scene's own names."""
    hz = S.setting('sim_step_hz')
    if kind == 'circle':
        src = (ROOT / 'src/scenes/level/standin-style.ts').read_text()
        at = src.index('export const LIFE_S = {')
        m = re.search(r'\bburst:\s*([0-9.]+)\s*,', src[at:src.index('}', at)])
        name = 'standin-style.ts LIFE_S.burst'
    else:
        m = re.search(r'export const SHAPE_KEPT_S = ([0-9.]+);', (ROOT / 'src/scenes/level/kinds.ts').read_text())
        name = 'kinds.ts SHAPE_KEPT_S'
    if not m:
        S.die(f'{name} is not read')
    kept, by = round(float(m.group(1)) * hz), f'{name} {m.group(1)} s at {hz:g} steps a second'
    if death:
        # the splash rides the death's own burst, which the scene lists for the ticks of `steel_blood_fade_s` (src/scenes/level/kinds.ts, deathBurstTicks)
        burst = round(S.setting('steel_blood_fade_s') * hz)
        return max(kept, burst), f'the circle: {by}; the death\'s burst, which bears the splash: {burst} ticks, kinds.ts deathBurstTicks, the setting steel_blood_fade_s'
    return kept, by


def in_shape(s, px, py):
    """Whether a point lies in a shape of the contract (falcon_ride.mjs, inShape)."""
    k = s['kind']
    if k == 'circle':
        return math.hypot(px - s['x'], py - s['y']) <= s['r']
    if k == 'ring':
        return s['rInner'] <= math.hypot(px - s['x'], py - s['y']) <= s['rOuter']
    if k == 'sector':
        d = math.hypot(px - s['x'], py - s['y'])
        if d < s.get('rInner', 0) or d > s.get('rOuter', s.get('r', 0)):
            return False
        t = math.atan2(py - s['y'], px - s['x']) - s['dir']
        return abs(math.atan2(math.sin(t), math.cos(t))) <= s['halfAngle']
    if k == 'capsule':
        dx, dy = s['x1'] - s['x0'], s['y1'] - s['y0']
        l2 = dx * dx + dy * dy
        u = max(0, min(1, ((px - s['x0']) * dx + (py - s['y0']) * dy) / l2)) if l2 > 0 else 0
        return math.hypot(px - (s['x0'] + u * dx), py - (s['y0'] + u * dy)) <= s['r']
    if k == 'box':
        ln = math.hypot(s['hx'], s['hy'])
        if not ln > 0:
            return False
        ux, uy = s['hx'] / ln, s['hy'] / ln
        return abs((px - s['x']) * ux + (py - s['y']) * uy) <= ln and abs(-(px - s['x']) * uy + (py - s['y']) * ux) <= s['w']
    S.die(f'a shape of the kind {k}: not read')


def under_a_mark(sh, dangers):
    for i in range(POINTS):
        for j in range(POINTS):
            x, y = sh['x'] - sh['r'] + (i + 0.5) / POINTS * 2 * sh['r'], sh['y'] - sh['r'] + (j + 0.5) / POINTS * 2 * sh['r']
            if in_shape(sh, x, y) and any(in_shape(d['shape'], x, y) for d in dangers):
                return True
    return False


def pick(a):
    line = LINES[a.line]
    s = json.load(open(a.scan))
    if s.get('look') != line['look']:
        S.die(f'{a.scan}: a scan of the look {s.get("look")}')
    kept, kept_by = kept_ticks(line['kind'], line.get('death', False))
    steps = {}
    for ln in s['lines']:
        steps.setdefault(ln['tick'], []).append(ln)
    # a tick the gate held (a hand open) has more than one step: such a tick is not shown
    plain = {t: v[0] for t, v in steps.items() if len(v) == 1 and v[0]['overlay'] is None and v[0]['phase'] == 'live'}
    shapes = [(t, sh, plain[t]) for t in sorted(plain) for sh in plain[t]['shapes']]
    counts = {'shapes': sum(1 for _, o, _ in shapes if o['kind'] == line['kind']), 'ofAnotherStage': 0, 'aHandOpenOnATickOfTheStrip': 0, 'nearTheEdge': 0, 'underADangerMark': 0, 'noBodyWithinItsReach': 0, 'anotherShapeOfTheLineOnTheStrip': 0}
    found = []
    for t, sh, ln in shapes:
        if sh['kind'] != line['kind']:
            continue
        if ln['mutation'].get(line['element']) != a.stage:
            counts['ofAnotherStage'] += 1
            continue
        ticks = list(range(t - BEFORE, t + kept + AFTER + 1))
        if line.get('death') and (abs(sh['x'] - ln['x']) < 1e-9 and abs(sh['y'] - ln['y']) < 1e-9):
            continue   # the line's other circle, at the knight where he is hurt: not a death's
        if any(q not in plain for q in ticks + [t - BEFORE - 1]):
            counts['aHandOpenOnATickOfTheStrip'] += 1
            continue
        # the pulse's own streaks are of its strip: the rules list one capsule a pushed body on the pulse's tick (src/sim/weapons/mutation.ts, R114)
        own = {o['id'] for o in ln['shapes'] if o['kind'] == 'capsule' and o['from'] == sh['from']} if line.get('streaks') else set()
        if any(o['id'] != sh['id'] and o['id'] not in own for q in ticks for o in plain[q]['shapes']):
            counts['anotherShapeOfTheLineOnTheStrip'] += 1
            continue
        reach = sh['r'] + C.EDGE
        if not all(abs(sh['x'] - plain[q]['view']['x']) <= plain[q]['view']['w'] / 2 - reach and abs(sh['y'] - plain[q]['view']['y']) <= plain[q]['view']['h'] / 2 - reach for q in ticks):
            counts['nearTheEdge'] += 1
            continue
        marked = under_a_mark(sh, ln.get('dangers', []))
        if marked:
            counts['underADangerMark'] += 1
            if not line['marked']:
                continue
        if not any(g <= sh['r'] for g in sh['gaps']):
            counts['noBodyWithinItsReach'] += 1
            continue
        found.append((t, sh, ticks, marked, [{k: o[k] for k in ('id', 'x0', 'y0', 'x1', 'y1', 'r')} for o in ln['shapes'] if o['id'] in own]))
    if not found:
        S.die(f'{a.scan}: none taken: {counts}')
    t, sh, ticks, marked, streaks = found[0]
    moments = []
    for q in ticks:
        ln, pl = plain[q], plain[q - 1]
        moments.append({'line': a.line, 'look': line['look'], 'stage': a.stage, 'starter': s['weapon'], 'level': s['level'], 'window': s['window'], 'seed': s['seed'], 'scan': str(a.scan), 'replay': str(a.scan).replace('.scan.json', '.json'),
                        'tick': q, 'step': ln['step'], 'listed': q == t, 'underADangerMark': marked, 'twin': ['--muteshapes', line['look']] + line.get('twin', []), 'bodiesThrown': len(streaks), 'streaks': streaks, 'shape': {k: sh[k] for k in ('id', 'kind', 'x', 'y', 'r', 'dir', 'halfAngle', 'from', 'until') if k in sh}, 'bodiesWithinItsReach': sum(1 for g in sh['gaps'] if g <= sh['r']),
                        'view': ln['view'], 'knight': {'x': ln['x'], 'y': ln['y']}, 'cameraStepL': [ln['view']['x'] - pl['view']['x'], ln['view']['y'] - pl['view']['y']], 'knightStepL': [ln['x'] - pl['x'], ln['y'] - pl['y']]})
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_text(json.dumps({'counts': counts, 'fit': len(found), 'keptTicks': kept, 'keptBy': kept_by, 'moments': moments}, indent=1) + '\n')
    print(f'{s["level"]} {s["window"]} {line["look"]} stage {a.stage}: {counts}; {len(found)} fit; taken: shape {sh["id"]} of tick {t}, r {sh["r"]:.2f} L, {moments[0]["bodiesWithinItsReach"]} bodies within its reach; kept {kept} ticks ({kept_by})')
    print('ticks', moments[0]['tick'], ','.join(str(m['tick']) for m in moments[1:]))


def sheet(a):
    folder = S.WORK / a.dir
    book = json.load(open(folder / 'moments.json'))
    moments = book['moments']
    m0 = moments[0]
    win, line = m0['window'], LINES[m0['line']]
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
    sh = m0['shape']
    cells, shown = [], {}
    # the rules' own tick first: it sets the cut for every tick
    for m in sorted(moments, key=lambda q: not q['listed']):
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
            if (side == 'without') != (muted == [line['look']]):
                S.die(f'{dname}, tick {m["tick"]}: the muted looks are {muted}')
            # the strip's first still is the page's `--tick` still: the page lays `--rot` at the stills after it (still.mjs, the loop of --more), so that one
            # bears no word of the rot; it is the tick BEFORE the death, when the death's burst is not yet (and a splash of an earlier death would show as a
            # difference outside the cut on the ticks after, at which the leaf dies)
            before_the_death = m['tick'] == min(q['tick'] for q in moments) and not m['listed'] and 'rot' not in st
            if line.get('death') and not before_the_death and (side == 'without') != ((st.get('rot') or {}).get('mode') == 'none'):
                S.die(f'{dname}, tick {m["tick"]}: the page\'s rot is {st.get("rot")}')
            if st.get('share') not in (None, 0):
                S.die(f'{dname}, tick {m["tick"]}: the still is drawn at the share {st.get("share")} of its tick, not at its start')
            facts[side] = st
            pics[side] = np.asarray(Image.open(ROOT / st['file']).convert('RGB')).astype(np.int16)
        st = facts['with']
        k, v = st['pxPerL'], m['view']
        if abs(k - facts['without']['pxPerL']) > 1e-9 or abs(k - st['width'] / v['w']) > 0.01:
            S.die(f'tick {m["tick"]}: the pair is not of one view, or not of the scan\'s')
        place = lambda x, y: ((x - v['x'] + v['w'] / 2) * k, (y - v['y'] + v['h'] / 2) * k)   # noqa: E731
        # what the rules state is drawn through the view of the step before (the share 0)
        drawn = lambda x, y: ((x - (v['x'] - m['cameraStepL'][0]) + v['w'] / 2) * k, (y - (v['y'] - m['cameraStepL'][1]) + v['h'] / 2) * k)   # noqa: E731
        kx, ky = place(m['knight']['x'], m['knight']['y'])
        at = st.get('riderAt')
        if at is not None:
            if math.hypot(at['px'] - kx, at['py'] - ky) > C.NEAR:
                S.die(f'tick {m["tick"]}: the knight stands at {at["px"]:.1f}, {at["py"]:.1f} px by the still\'s record and {kx:.1f}, {ky:.1f} by the scan: not one ride')
        # the knight's ground point as drawn at the share 0: where he stood a step before, through the view of the step before
        nx, ny = drawn(m['knight']['x'] - m['knightStepL'][0], m['knight']['y'] - m['knightStepL'][1])
        if at is None and math.hypot(st['knight'][0]['px'] - nx, st['knight'][0]['py'] - ny) > KNIGHT * k:
            S.die(f'tick {m["tick"]}: the knight\'s picture stands {st["knight"][0]["px"]}, {st["knight"][0]["py"]} px and the scan puts him at {nx:.1f}, {ny:.1f} as drawn: not one ride')
        gx, gy = drawn(sh['x'], sh['y'])
        wi, wo = pics['with'], pics['without']
        h, w = wi.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w]
        px, py = xx + 0.5, yy + 0.5
        far = np.hypot(px - gx, py - gy)
        inside = far <= sh['r'] * k + ROOM
        if sh['kind'] == 'sector':
            # the cone, ROOM wider each way: a point is in it where it lies within ROOM of a point of the cone
            t = np.arctan2(py - gy, px - gx) - sh['dir']
            t = np.abs(np.arctan2(np.sin(t), np.cos(t)))
            inside &= (t <= sh['halfAngle']) | (far * np.sin(np.minimum(t - sh['halfAngle'], math.pi / 2)) <= ROOM)
        # the pulse's streaks are of the stated shape: a capsule from the knight to the thrown body's place, as wide as the body
        for c in m.get('streaks', []):
            (ax, ay), (bx, by) = drawn(c['x0'], c['y0']), drawn(c['x1'], c['y1'])
            ln2 = max((bx - ax) ** 2 + (by - ay) ** 2, 1e-9)
            u = np.clip(((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ln2, 0, 1)
            inside |= np.hypot(px - (ax + u * (bx - ax)), py - (ay + u * (by - ay))) <= c['r'] * k + ROOM
        # the cut: the box about the stated shape on the rules' own tick, PAD wider, set on every tick by the stated place as drawn (one size for the strip)
        if m['listed']:
            ys, xs = np.nonzero(inside)
            pad = round((PAD if sh['kind'] == 'sector' else ROUND) * k)
            reach_box = (round(xs.min() - gx) - pad, round(ys.min() - gy) - pad, round(xs.max() + 1 - gx) + pad, round(ys.max() + 1 - gy) + pad)
        cut = (round(gx) + reach_box[0], round(gy) + reach_box[1], round(gx) + reach_box[2], round(gy) + reach_box[3])
        if cut[0] < 0 or cut[1] < 0 or cut[2] > w or cut[3] > h:
            S.die(f'tick {m["tick"]}: the cut runs past the window')
        in_cut = np.zeros((h, w), bool)
        in_cut[cut[1]:cut[3], cut[0]:cut[2]] = True
        d = np.abs(wi - wo).max(axis=2)
        if (d[~in_cut] > 0).any():
            S.die(f'tick {m["tick"]}: {int((d[~in_cut] > 0).sum())} px differ outside the cut: the leaf would not show the whole of the look')
        seen = d > C.SEEN
        c = {'tick': m['tick'], 'listedByTheRules': m['listed'], 'shareOfTheTickDrawnAt': 0, 'statedPlaceDrawnAtPx': [round(gx, 1), round(gy, 1)], 'pxPerL': k, 'statedReachPx': round(sh['r'] * k, 1),
             'pxThatDifferAtAll': int((d > 0).sum()), 'pxSeen': int(seen.sum()), 'pxSeenInsideTheStatedShape': int((seen & inside).sum()), 'sumOfChange': int(d[seen].sum()), 'greatestChangeOf255': int(d.max()),
             'cameraStepPx': [round(m['cameraStepL'][0] * k, 1), round(m['cameraStepL'][1] * k, 1)], 'knightStepPx': [round(m['knightStepL'][0] * k, 1), round(m['knightStepL'][1] * k, 1)],
             'theKnightsGroundPointFromTheStatedPlacePx': [round(nx - gx, 1), round(ny - gy, 1)]}
        if seen.any():
            wsum = d[seen].sum()
            c['farthestSeenPxAsAShareOfTheStatedReach'] = round(float(far[seen].max() / (sh['r'] * k)), 3)
            c['nearestSeenPxAsAShareOfTheStatedReach'] = round(float(far[seen].min() / (sh['r'] * k)), 3)
            # the nearest end of the BODY of the look: the gap from the stated place under which a twentieth of the seen pixels lie (a stray speck does not set it)
            c['nearEndOfItsBodyAsAShareOfTheStatedReach'] = round(float(np.quantile(far[seen], 0.05) / (sh['r'] * k)), 3)
            c['shareOfTheSeenPxInsideTheStatedShape'] = round(c['pxSeenInsideTheStatedShape'] / c['pxSeen'], 3)
            c['middleOfTheChangeFromTheStatedPlacePx'] = [round(float((d[seen] * px[seen]).sum() / wsum - gx), 1), round(float((d[seen] * py[seen]).sum() / wsum - gy), 1)]
        cells.append(c)
        c['cutPx'] = list(cut)
        crop = lambda arr: arr[cut[1]:cut[3], cut[0]:cut[2]]   # noqa: E731
        # the stated shape's edge, one pixel wide, for the row of where the two differ
        edge = inside & ~(np.roll(inside, 1, 0) & np.roll(inside, -1, 0) & np.roll(inside, 1, 1) & np.roll(inside, -1, 1))
        mark = np.where(seen & inside, 255, np.where(seen, 170, np.where(d > 0, 80, 0))).astype(np.uint8)
        mark = np.where(crop(edge) & (crop(mark) == 0), 120, crop(mark)).astype(np.uint8)
        shown[m['tick']] = (crop(wi).astype(np.uint8), crop(wo).astype(np.uint8), mark[:, :, None].repeat(3, axis=2))

    def close(tick, i, times):
        c = shown[tick][i]
        if times == 0.5:
            # a twin or a difference of a split strip: at half the size (a picture is drawn smaller than its file, never larger)
            return np.asarray(Image.fromarray(c).resize((c.shape[1] // 2, c.shape[0] // 2), Image.LANCZOS))
        return c if times == 1 else np.repeat(np.repeat(c, times, axis=0), times, axis=1)

    cells.sort(key=lambda c: c['tick'])
    ticks = [c['tick'] for c in cells]
    by = {c['tick']: c for c in cells}
    seen_on = [c for c in cells if c['pxSeen'] > 0]
    differs_on = [c for c in cells if c['pxThatDifferAtAll'] > 0]
    if not seen_on:
        S.die('no pixel is seen on any tick')
    if by[ticks[-1]]['pxThatDifferAtAll'] != 0:
        S.die(f'the last tick shown ({ticks[-1]}) still differs from its twin: the strip does not hold the look\'s end')
    first = next(c['tick'] for c in cells if c['listedByTheRules'])
    for c in differs_on:
        S.differ([('with', close(c['tick'], 0, 1)), ('without', close(c['tick'], 1, 1))], f'tick {c["tick"]}, with and without')
    least = S.differ([(str(c['tick']), close(c['tick'], 0, 1)) for c in differs_on], 'the cuts with the look') if len(differs_on) > 1 else None
    most = max(c['sumOfChange'] for c in cells)
    for c in cells:
        c['shareOfTheStrongestTick'] = round(c['sumOfChange'] / most, 3)
    made = R.made_when(head_sha)
    run = [c['tick'] for c in differs_on]
    one_run = run == list(range(run[0], run[-1] + 1))
    word = lambda c: f'tick {c["tick"]}' + (': the rules\' one tick' if c['listedByTheRules'] else (': before' if c['tick'] < first else f': {c["tick"] - first} after'))   # noqa: E731
    note = lambda c: (f'{c["pxSeen"]} px seen, {c["shareOfTheStrongestTick"] * 100:.0f} of 100 of the strongest tick, the greatest change {c["greatestChangeOf255"]} of 255'   # noqa: E731
                      + (f'; reach {c["farthestSeenPxAsAShareOfTheStatedReach"] * 100:.0f} of 100 of the stated; {c["shareOfTheSeenPxInsideTheStatedShape"] * 100:.0f} of 100 inside the stated shape' if c['pxSeen'] else ''))
    # a death's strip is MADE to the end of the death's burst and SHOWN to AFTER ticks past the last tick that differs from its twin: the ticks beyond are
    # measured like the others (equal to their twins pixel for pixel, or the leaf had died above) and said in the header, not drawn
    all_ticks = ticks
    if line.get('death'):
        ticks = [t for t in ticks if t <= differs_on[-1]['tick'] + AFTER]
    unshown = [t for t in all_ticks if t not in ticks]
    bands = [ticks[i:i + PER] for i in range(0, len(ticks), PER)]
    part = ''
    if a.of:
        # a strip too long for one leaf under the cap of bytes: --of N leaves, this one the --leaf K; the measures are of the WHOLE strip on every leaf
        n = -(-len(ticks) // a.of)
        bands = [ticks[(a.leaf - 1) * n:a.leaf * n]]
        part = f', leaf {a.leaf} of {a.of}, ticks {bands[0][0]} to {bands[0][-1]}'
    lesser = 0.5 if a.of else None
    cw, ch = shown[ticks[0]][0].shape[1], shown[ticks[0]][0].shape[0]
    times = TIMES if max(cw, ch) <= SMALL else 1
    size_word = 'the window\'s own size (100 percent)' if times == 1 else f'{times} times the window\'s size, NOT smoothed'
    rows = []
    if len(bands) == 1 and times > 1:
        rows.append((f'WHAT A PLAYER SEES, the window\'s own size (100 percent), {cw}x{ch} px about the shape the rules state for {line["it"]}, every tick. THE GAME AS IT IS.', [(word(by[t]), close(t, 0, 1)) for t in ticks]))
    for band in bands:
        of = '' if len(bands) == 1 else f' Ticks {band[0]} to {band[-1]}.'
        rows.append((f'WHAT A PLAYER SEES, {size_word}, {cw}x{ch} px about the shape the rules state for {line["it"]}, every tick. WITH the look: THE GAME AS IT IS.{of}', [(word(by[t]) + '; ' + note(by[t]), close(t, 0, times)) for t in band]))
        rows.append((f'THE SAME, WITHOUT (the dev page paints the shapes of the look `{line["look"]}` by nothing' + (' and takes the rot\'s word off the death\'s burst, so the splash is painted by nothing too' if line.get('death') else '') + ')' + (', at HALF the size' if lesser else '') + f'.{of}', [(f'tick {t}', close(t, 1, lesser or times)) for t in band]))
        rows.append((f'WHERE THE TWO DIFFER: white = changed by more than {C.SEEN} of 255 inside the shape the rules state; pale grey = so changed outside it; dark grey = changed by less; the thin line = the edge of the stated shape; black = equal' + (' (at HALF the size)' if lesser else '') + f'.{of}',
                     [(f'tick {t}; {by[t]["pxThatDifferAtAll"]} px differ' if lesser else f'tick {t}; {by[t]["pxThatDifferAtAll"]} px differ at all', close(t, 2, lesser or times)) for t in band]))
    shape_word = (f'a sector at the knight, {sh["r"]:.2f} L long, {math.degrees(2 * sh["halfAngle"]):.0f} degrees wide' if sh['kind'] == 'sector' else (f'a circle about the fallen body, {sh["r"]:.2f} L in radius: the spread; the splash is laid on that death\'s own burst' if line.get('death') else f'a circle at the knight, {sh["r"]:.2f} L in radius') + ('' if line.get('death') else f', and one capsule a body it throws, {m0["bodiesThrown"]} here: the streaks' if m0.get('bodiesThrown') else ', no body thrown by this one'))
    ints = lambda key: ', '.join(str(c[key]) for c in differs_on)   # noqa: E731
    head = [
        f'WHAT IT IS: a line of the mount\'s mutations, the look `{line["look"]}`, at the stage {m0["stage"]} of the mount. The rules lay its shape for ONE tick ({shape_word}, by the scan of the ride: the rules\' own) and the scene lists it on '
        f'for {book["keptTicks"]} ticks ({book["keptBy"]}). Here ONE of them, every tick: {BEFORE} before, its tick ({first}), the ticks after to {all_ticks[-1]}' + (f'; DRAWN here to tick {ticks[-1]}: on the ticks {unshown[0]} to {unshown[-1]} ({len(unshown)}) the still and its twin are equal pixel for pixel and they are not drawn' if unshown else '') + '. '
        f'{LEVELS.get(m0["level"], m0["level"])}, {C.WINDOWS[win]}; the ride: the real rules, the riders\' own rider with the weapon `{m0["starter"]}` as his starter, kept alive by the contract\'s switch of a test, seed {m0["seed"]}; NOT a stored ride. '
        f'Of the ride\'s {book["counts"]["shapes"]} shapes of the line {book["fit"]} fit (this stage, a body within its reach, ' + ('a foe\'s danger mark over it or not: it goes off where the knight is hurt' if LINES[m0['line']]['marked'] else 'no foe\'s danger mark over it') + ', whole in the view, no hand open); taken: the earliest' + (', which lies UNDER A FOE\'S DANGER MARK' if m0.get('underADangerMark') else '') + '. '
        f'The stills: the effects\' dev page playing that replay as recorded, of {head_sha[:8]} over main {a.main[:8]} (made {made}); the twin is the same tick with the look\'s shapes painted by nothing. Stills, no film; the other windows are NOT on this leaf.',
        'A STILL OF THIS PAGE IS DRAWN AT THE TICK\'S START (the share 0 of the tick, by the stills\' own facts): what moves, the knight and the camera too, stands where it stood a step before; a place the rules state is taken through the view of the step before. '
        f'On the rules\' tick the knight\'s ground point so drawn stands {by[first]["theKnightsGroundPointFromTheStatedPlacePx"][0]:+.1f}, {by[first]["theKnightsGroundPointFromTheStatedPlacePx"][1]:+.1f} px from the stated place (his step of that tick; in the game at most that, for the frames of one tick).',
        f'MEASURED on the stills themselves (read back from the drawn picture, not from the state). A pixel is SEEN where the still differs from its twin by more than {C.SEEN} of 255. The two differ on {len(differs_on)} ticks ({run[0]} to {run[-1]}'
        f'{", ONE RUN" if one_run else ", NOT one run"}) and are equal pixel for pixel on the others' + ('' if by[first]['pxThatDifferAtAll'] else f" (THE RULES' OWN TICK, {first}, AMONG THEM: at its start nothing of the look is drawn yet)") + f'; no pixel differs outside the cut on any tick. Tick by tick over that run: seen pixels ' + ints('pxSeen')
        + '; THE STRENGTH (their sum of change as a share of the strongest tick): ' + ', '.join(f'{c["shareOfTheStrongestTick"] * 100:.0f}' for c in differs_on) + ' of 100; the greatest change of 255: ' + ints('greatestChangeOf255')
        + f'. THE REACH (the farthest seen pixel from the stated place, as a share of the stated reach, {by[first]["statedReachPx"]:g} px): ' + ', '.join(f'{c["farthestSeenPxAsAShareOfTheStatedReach"] * 100:.0f}' for c in seen_on)
        + ' of 100. THE NEAR END (the gap from the stated place under which a twentieth of the seen pixels lie, as a share of the stated reach; 0 = at the stated place): ' + ', '.join(f'{c["nearEndOfItsBodyAsAShareOfTheStatedReach"] * 100:.0f}' for c in seen_on)
        + ' of 100. The share of the seen pixels inside the stated shape: ' + ', '.join(f'{c["shareOfTheSeenPxInsideTheStatedShape"] * 100:.0f}' for c in seen_on)
        + ' of 100. THE PLACE (the middle of the change from the stated place, px across and down): ' + '; '.join(f'{c["middleOfTheChangeFromTheStatedPlacePx"][0]:+.1f}, {c["middleOfTheChangeFromTheStatedPlacePx"][1]:+.1f}' for c in seen_on)
        + '; the knight\'s drawn ground point from it: ' + '; '.join(f'{c["theKnightsGroundPointFromTheStatedPlacePx"][0]:+.1f}, {c["theKnightsGroundPointFromTheStatedPlacePx"][1]:+.1f}' for c in seen_on) + '. '
        + (f'No two cuts with the look are equal (the least pair by {least} px).' if least is not None else ''),
        S.LINE, R.GUARD]
    title = f'DUSK KNIGHT. {line["what"]}, EVERY TICK OF ONE{part.upper()}. a working look, the game as it is (O1147)'
    if ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(title, font=S.label_font(21, True)) > C.im_width(rows) - 44:
        S.die('the title runs past the leaf')
    im = S.build_sheet(title, head, rows, ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = folder / 'leaves' if a.look else ROOT / 'assets-src' / line['part'] / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - {line["name"]} at stage {m0["stage"]}, every tick of one from {ticks[0]}, with and without, {LEVELS.get(m0["level"], m0["level"]).split(" (")[0]}, {C.WINDOWS[win]}{part}, the page of {head_sha[:8]} - main {a.main[:8]}')
    out = {'main': a.main, 'page': head_sha, 'made': made, 'picks': {'BEFORE': BEFORE, 'AFTER': AFTER, 'PAD': PAD, 'ROUND': ROUND, 'TIMES': TIMES, 'SMALL': SMALL, 'PER': PER, 'ROOM': ROOM, 'KNIGHT': KNIGHT, 'POINTS': POINTS, 'SEEN': C.SEEN, 'EDGE': C.EDGE},
           'ride': {k: book[k] for k in ('counts', 'fit', 'keptTicks', 'keptBy')}, 'moments': moments, 'cells': cells, 'theTwoDifferOnTicks': run, 'oneRun': one_run, 'leastPxBetweenTwoCutsWith': least,
           'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / (f'{line["id"]}-strip-stage-{m0["stage"]}-{win}-{head_sha[:8]}' + (f'-leaf-{a.leaf}-of-{a.of}' if a.of else '') + '.measures.json')
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    for c in cells:
        print(c['tick'], c['listedByTheRules'], c['pxThatDifferAtAll'], c['pxSeen'], c['shareOfTheStrongestTick'], c['greatestChangeOf255'], c.get('farthestSeenPxAsAShareOfTheStatedReach'), c.get('shareOfTheSeenPxInsideTheStatedShape'),
              c.get('middleOfTheChangeFromTheStatedPlacePx'), c['theKnightsGroundPointFromTheStatedPlacePx'])
    print(json.dumps(out['leaf']))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('pick')
    p.add_argument('scan')
    p.add_argument('--line', required=True, choices=sorted(LINES))
    p.add_argument('--stage', type=int, default=1)
    p.add_argument('--out', required=True)
    s = sub.add_parser('sheet')
    s.add_argument('--dir', required=True)
    s.add_argument('--main', required=True)
    s.add_argument('--look', action='store_true')
    s.add_argument('--of', type=int, default=0)
    s.add_argument('--leaf', type=int, default=1)
    s.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    if a.cmd == 'pick':
        pick(a)
    else:
        sheet(a)


if __name__ == '__main__':
    main()
