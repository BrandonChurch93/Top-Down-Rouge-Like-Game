#!/usr/bin/env python3
"""
THE MOUNT'S FIRE TRAIL AT A SHARP TURN, AS THE GAME DRAWS IT, IN MOTION: BEFORE THE CURE, CURED, AND WITHOUT IT (the
keeper's row O2740: "THE MOUNT'S FIRE TRAIL UNDER A FIRE STARTER SHOWS FLAT BROWN PATCHES WITH STRAIGHT HARD EDGES AND
A NOTCH AT EACH TURN"; cured on main and seen on a turn of 10 degrees a length alone: fade_strip.py; "a sharper turn
NOT SEEN"). FOUND by this script's first stills: at a joint over a right angle the trail was broken.
THE SECOND CURE (Dec 12, 2026; the lead's word of 6:20 AM MT): the first cure (fx155) left a run of bare ground at
every joint of 55 degrees and over, because a length gave way to the whole picture of every length before it. Now it
gives way to the BAND of the lengths it joins alone, and the scene's one layer of the ground looks holds the cap. This
script now sets the first cure (BEFORE) beside the second (CURED): its scratch is out/work/trail-turn2, and the leaf of
the first cure, made by this script as it stood at c2af9d40, is not made again.
The turn is the dev page's own rider's (dev.ts, `veer`: straight legs, each turned so many degrees from the leg
before, a new leg every so many stamps of the trail): NOT a stored ride, NOT the build, and said so on the leaf.

  python3 assets-src/fx-trail/turn_strip.py stills <degrees> --as <commit> [--mute | --cured]
      one set of stills of the computer's window under out/work/trail-turn2/<degrees>[-mute | -cured]: the page's rider
      with a Fire starter on Borderland Keep level 1, veering from tick FROM, a still every STEP ticks from the tick he
      turns to one step past the tick he turns again; --mute: the same with the trail painted by nothing
      (--muteshapes mutation_fire); --cured: the set of the cure's commit. Refuses a tree whose src/ is not the
      commit's, and under FREE_MB.
  python3 assets-src/fx-trail/turn_strip.py sheet --main <sha> [--look] [--faults "..."]
      the leaf of every angle whose three sets stand.

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS, for each angle:
  1. BEFORE and WITHOUT are of one commit, CURED of another; from the one to the other CURE_PATHS move and nothing
     else (git), and src/ of this tree is the cure's;
  2. every still is the file its facts name (sha256), of the computer's window; the three sets say the same veer and
     the angle of their folder; WITHOUT alone says the trail muted; tick for tick the knight stands at the same pixel
     in the three and the bodies are as many (one ride);
  3. on every tick CURED and WITHOUT, and BEFORE and WITHOUT, are NOT equal pixel for pixel, in the cuts shown too;
     every pixel that differs between any two of the three lies inside the trail's own box. The second cure moves
     the picture a hair inside every length that joins another (cut band to band): the pixels in which CURED
     differs from BEFORE OUTSIDE the cut about the corner are counted on every tick and said on the leaf, and the
     whole trail of the last tick is shown once an angle, the three side by side and proved not equal;
  4. at a joint over a right angle CURED is NOT equal to BEFORE on the last still; at a joint under one the leaf says
     on how many stills the two are equal and how many pixels differ on the last (the second cure moves those too);
     BEFORE is shown at every angle;
  5. THE TURN IS READ BACK FROM THE DRAWN PICTURE, not from the state: the way of each of the two lengths at the
     corner is the line through its white-hot middle as drawn (`ridge`); EACH of the two stands within WAY_OFF
     degrees of the way the scene lists for it and its drawn middle within PLACE_OFF px of the listed line, and the
     turn between the two as drawn is SAID with how far it stands from the joint listed (which is not the steer
     asked: the trail is laid behind the rider's middle). CHANGED with the second cure, said on the leaf: the first
     leaf's bar lay on the turn (within 6.0 degrees); a turn laid whole shows the whole newer length, whose vein
     leans the other way from the older's, and the turn read fell 7.0 short with each length within 4.6 of its own.
MEASURED beside it on the same still: how far the drawn middles lie from the lines the scene lists (0 wanted), and
THE BARE GROUND ALONG THE NEW LENGTH on three lines, before the cure and cured (`bare_runs`; the same lines along the
older length are the measure's own control; a line stops where a body is drawn over it, `outline_of`). STATED, from the scene's list in the facts (used to find the corner and
where to look, never for the proof of the angle): the ends of each length in the window and half the trail's width.
No number of the game is typed here: the ticks, the pad and the times drawn are the sheet's own frame.
"""
import argparse
import hashlib
import json
import math
import os
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-stone'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402

WINDOW = 'wide'
LOOK = 'mutation_fire'
STARTER = 'fireball'
SCRATCH = 'trail-turn2'
FROM = 1107        # the tick the page's rider begins to veer at: the tick a stamp of the trail is laid on in this ride (read on two trial stills' facts: stamps on 1137, 1152, 1167), so that a turn falls between two lengths and not inside one
LEG = 2            # stamps of the trail in one straight leg
STEP = 3           # a still every so many ticks
PAD = 14           # px of the still left about the trail's own box in the cut
TIMES = 3          # the corner's cut drawn so many times its size, not smoothed
A_ROW = 6          # cells in one row of the strip
FREE_MB = 1750     # no still job under so much free disk (the prober's line)
WAY_OFF = 6.0      # degrees the way of a length as drawn may stand from the way the scene lists for it
PLACE_OFF = 2.0    # px the drawn middle of a length may lie from the line the scene lists for it (the median of its slices)
KINDS = {'before': '', 'cured': 'cured', 'without': 'mute'}   # the three sets of an angle and the ends of their folders' names
CURE_PATHS = ['src/world/effects/mutations.ts', 'tests/world/effects/mutations.test.ts', 'tests/world/effects/trail-ends.test.ts']   # all that moves from the commit of BEFORE to that of CURED
RIDGE = 9          # px to either side of a length's stated line in which its white-hot middle is looked for
CREST = 0.45       # a slice is read where its strongest change is at least so much of the strongest in the still
BARE = 12          # of 765: a pixel is bare where the still differs by less from the still without the trail
TO = 0.8           # the bare runs are read from the corner to this share of the new length (its newest end is soft)
OUTLINE_PALE = 215 # of 255: a pixel of a body's pale outline has no channel under this (READ on a still: the knight's rim is 231 230 225)
OUTLINE_GREY = 12  # and its channels stand no farther apart than this
OUTLINE_PAD = 2    # px the outline is grown by before a line is stopped at it
CORNER = 0.75      # the corner's cut reaches so much of a length to every side of the corner
STRIP = 1.15       # and the cut of the strip in motion so much
OVER_MUST_DIFFER = True   # at a joint over a right angle CURED is not equal to BEFORE on the last still, or no leaf (slit_strip.py reads a joint laid whole, which its cure leaves as it was, and says so itself)
NEAR = 1.5         # px within which a length listed on two ticks is the same length (the window's picture of the field sways a little from tick to tick: MEASURED on the lists, a length's own px change by up to 0.6)


def stamp_ticks():
    """The ticks between two stamps of the trail, read by name from the data (the first number of mutation_fire_trail_cadence, seconds) and the rules' ticks a second."""
    js = ("import('./src/data/index.ts').then(async (d) => { const t = await import('./src/sim/contract/ticks.ts');"
          " console.log(t.ticksOf(d.settingNumbers('mutation_fire_trail_cadence')[0])); })")
    r = subprocess.run(['npx', 'tsx', '-e', js], cwd=ROOT, capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'))
    if r.returncode != 0 or not r.stdout.strip().isdigit():
        S.die(f'the stamp\'s ticks are not read: {r.stderr[-300:]}')
    return int(r.stdout.strip())


def folder(deg, kind):
    """`kind`: '' (the trail as the commit of the set draws it), 'mute' (painted by nothing) or 'cured' (the trail of the cure's commit)."""
    return Path('out/work') / SCRATCH / (str(deg) + ('-' + kind if kind else ''))


def make_stills(a):
    if a.mute and a.cured:
        S.die('--mute or --cured, not both')
    # `kind`: a set of another name, asked by a script that reads its own three (slit_strip.py)
    kind = getattr(a, 'kind', None)
    out = folder(a.degrees, kind or ('mute' if a.mute else 'cured' if a.cured else ''))
    commit = R.git('rev-parse', a.commit).stdout.strip()
    if len(commit) != 40:
        S.die(f'{a.commit}: no commit')
    if R.git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die(f'the tree\'s src/ is not that of {commit[:8]}')
    free = shutil.disk_usage(ROOT).free // (1024 * 1024)
    if free < FREE_MB:
        S.die(f'{free} MB free: under {FREE_MB}, no still job')
    leg = stamp_ticks() * LEG
    # from the tick he turns to one step past the tick he turns again (the length laid on that tick is then listed)
    ticks = list(range(FROM + leg, FROM + 2 * leg + STEP + 1, STEP))
    cmd = ['node', 'src/world/effects/dev/still.mjs', '--starter', STARTER, '--veer', f'{FROM},{a.degrees},{LEG}', '--tick', str(ticks[0]), '--more', ','.join(str(t) for t in ticks[1:]),
           '--windows', WINDOW, '--packed', 'public/assets', '--out', str(out)]
    if a.mute:
        cmd += ['--muteshapes', LOOK]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'))
    # the job's own copy of the pack and of the page: the two paths named to the prober before the job
    shutil.rmtree(ROOT / out / 'assets', ignore_errors=True)
    shutil.rmtree(ROOT / out / '.vite', ignore_errors=True)
    if r.returncode != 0:
        S.die(f'still.mjs: exit {r.returncode}: {r.stderr[-400:]}')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': commit, 'srcOfTheTreeIsTheCommits': True, 'made': R.made_when(commit), 'window': WINDOW, 'starter': STARTER,
                                                      'veer': {'fromTick': FROM, 'degreesALeg': a.degrees, 'stampsALeg': LEG}, 'theTrailPainted': not a.mute, 'set': kind or ('without' if a.mute else 'cured' if a.cured else 'before'), 'ticks': ticks}, indent=1) + '\n')
    print(f'{out}: {len(ticks)} stills of {commit[:8]}, a turn of {a.degrees} degrees, the trail {"muted" if a.mute else "painted"}; {shutil.disk_usage(ROOT).free // (1024 * 1024)} MB free')


def page(deg, kind):
    d = ROOT / folder(deg, KINDS[kind])
    h = json.load(open(d / 'HEAD.json'))
    facts = [json.load(open(p)) for p in sorted(d.glob('FACTS-t*.json'))]
    if len(facts) != 1:
        S.die(f'{d}: one FACTS file is wanted, {len(facts)} stand')
    return h, facts[0], {s['tick']: s for s in facts[0]['stills'] if s['mode'] == 'painted'}


def frame_of(s):
    """A length's own frame, STATED (the scene's list): its start, its unit way, the unit line across it, how long it is."""
    long = math.hypot(s['p2x'] - s['px'], s['p2y'] - s['py'])
    ux, uy = (s['p2x'] - s['px']) / long, (s['p2y'] - s['py']) / long
    return (s['px'], s['py']), (ux, uy), (-uy, ux), long


def ridge(change, s):
    """The way of a length AS DRAWN: the trail's white-hot middle is its strongest change; in every slice across the
    length's stated line (which only says where to look, RIDGE px to either side) the middle of that crest is taken, and
    the line through those middles is the drawn way (the median slope of every two of them, eight slices apart or more).
    THE MIDDLE IS A BRANCHING VEIN THAT WANDERS in the picture, and every other length is laid end for end: the way
    read on it leans a few degrees to one side or the other of the length's own (READ on the stills of the two cures:
    0.3 to 4.6 degrees a length), so two lengths may lean apart and the turn read stands farther off than either.
    Returns the way in degrees, the slices read, and how far the drawn middle lies from the stated line (median, px)."""
    (ax, ay), (ux, uy), (nx, ny), long = frame_of(s)
    top = change.max()
    pts = []
    for i in np.arange(0.1 * long, 0.9 * long, 1.0):
        vals = []
        for j in range(-RIDGE, RIDGE + 1):
            xi, yi = int(round(ax + ux * i + nx * j)), int(round(ay + uy * i + ny * j))
            vals.append(change[yi - 1:yi + 2, xi - 1:xi + 2].mean())
        vals = np.array(vals)
        if vals.max() >= CREST * top:
            w = np.clip(vals - 0.7 * vals.max(), 0, None)
            pts.append((i, float((w * np.arange(-RIDGE, RIDGE + 1)).sum() / w.sum())))
    if len(pts) < 12:
        S.die(f'the white-hot middle of a length is read in {len(pts)} slices: too few for its way')
    slopes = [(pts[b][1] - pts[a][1]) / (pts[b][0] - pts[a][0]) for a in range(len(pts)) for b in range(a + 8, len(pts))]
    return math.degrees(math.atan2(uy, ux)) + math.degrees(math.atan(float(np.median(slopes)))), len(pts), float(np.median([p[1] for p in pts]))


def outline_of(without):
    """Where a body's pale outline is drawn (the knight's and the bodies' own rim, read on the still without the trail:
    a bright pixel of no colour), grown by OUTLINE_PAD px: a line of `bare_runs` is read no farther than its first
    pixel there, for under a body the three stills are equal and the ground is not bare but hidden."""
    pale = (without.min(axis=2) >= OUTLINE_PALE) & ((without.max(axis=2) - without.min(axis=2)) <= OUTLINE_GREY)
    grown = pale.copy()
    for dy in range(-OUTLINE_PAD, OUTLINE_PAD + 1):
        for dx in range(-OUTLINE_PAD, OUTLINE_PAD + 1):
            grown |= np.roll(np.roll(pale, dy, axis=0), dx, axis=1)
    return grown


def bare_runs(change, s, other, half, body):
    """The longest run of bare pixels (the still differs from the still without the trail by under BARE) along three lines
    of a length, from its start to TO of its length or to where a body is drawn over the line (`body`, `outline_of`),
    whichever comes first: its middle, and half way to its edge on the outside of the turn and
    on the inside (`other`: the length it is joined to at its start; `half`: half the trail's width, STATED).
    FOUND with the second cure, and it corrects the first leaf: there the lines ran under the knight at 90 degrees,
    and the 12 and 10 px said bare on the outside and the inside, before and cured alike, were his plume and his
    horse drawn over the trail (the three stills are equal under a body). `readPx` says how far each line was read."""
    (ax, ay), (ux, uy), (nx, ny), long = frame_of(s)
    (ox, oy), _, _, _ = frame_of(other)
    # the far end of the length it is joined to lies on the inside of the turn
    inside = 1 if (ox - ax) * nx + (oy - ay) * ny > 0 else -1
    out = {'readPx': {}}
    for name, off in (('outside', -inside * half / 2), ('middle', 0.0), ('inside', inside * half / 2)):
        best = run = 0
        out['readPx'][name] = int(TO * long)
        for i in range(int(TO * long)):
            if body[int(round(ay + uy * i + ny * off)), int(round(ax + ux * i + nx * off))]:
                out['readPx'][name] = i
                break
            if change[int(round(ay + uy * i + ny * off)), int(round(ax + ux * i + nx * off))] < BARE:
                run += 1
                best = max(best, run)
            else:
                run = 0
        out[name] = best
    return out


def living(still):
    return [s for s in still['shapes'] if s['look'] == LOOK and 'endAt' not in s]


def moved_by(here, there, where):
    """How far the window's picture of the field has moved from one tick's list of lengths to another's (px, STATED): the
    one shift by which the most lengths of `here` lie, both ends, within NEAR px of a length of `there`. Stops where no
    length does."""
    best = (0, None)
    for a in here:
        for b in there:
            dx, dy = b['px'] - a['px'], b['py'] - a['py']
            n = sum(1 for p in here if any(abs(p['px'] + dx - q['px']) < NEAR and abs(p['py'] + dy - q['py']) < NEAR and abs(p['p2x'] + dx - q['p2x']) < NEAR and abs(p['p2y'] + dy - q['p2y']) < NEAR for q in there))
            if n > best[0]:
                best = (n, (dx, dy))
    if best[0] < 1:
        S.die(f'{where}: no length is listed on both ticks: the window\'s move is not read')
    return best[1]


def read_turn(change, lengths, px_per_l):
    """The turn as drawn. The corner is where the scene says the sharpest joint of its lengths (STATED: it only finds where
    to look); the two ways are read on the drawn picture (`ridge`)."""
    ways = [math.atan2(s['p2y'] - s['py'], s['p2x'] - s['px']) for s in lengths]
    joints = [abs((ways[i + 1] - ways[i] + math.pi) % (2 * math.pi) - math.pi) for i in range(len(ways) - 1)]
    k = int(np.argmax(joints))
    before, after = lengths[k], lengths[k + 1]
    read = [ridge(change, s) for s in (before, after)]
    return {'cornerStatedPx': [round((before['p2x'] + after['px']) / 2, 1), round((before['p2y'] + after['py']) / 2, 1)], 'turnStatedDeg': round(math.degrees(joints[k]), 1),
            'turnDrawnDeg': round(abs((read[1][0] - read[0][0] + 180) % 360 - 180), 1),
            'legs': [{'wayStatedDeg': round(math.degrees(w), 1), 'wayDrawnDeg': round(r[0], 1), 'slicesRead': r[1], 'drawnMiddleFromTheStatedLinePx': round(r[2], 1),
                      'lengthStatedPx': round(frame_of(s)[3], 1)} for s, w, r in zip((before, after), (ways[k], ways[k + 1]), read)],
            'halfWidthStatedPx': round(after['sizeL'] * px_per_l, 1), '_lengths': (before, after)}


def commits_rule(deg, heads):
    """Rule 1 of this script's leaf: BEFORE and WITHOUT of one commit, and from it to CURED's the cure's paths alone move."""
    if heads['before']['commit'] != heads['without']['commit']:
        S.die(f'{deg}: BEFORE and WITHOUT are of two commits')
    moved_paths = R.git('diff', '--name-only', '--no-renames', heads['before']['commit'], heads['cured']['commit']).stdout.split()
    if moved_paths != CURE_PATHS:
        S.die(f'{deg}: from the commit of BEFORE to that of CURED these paths move: {moved_paths}; wanted {CURE_PATHS} alone')


def one_angle(deg):
    pages = {kind: page(deg, kind) for kind in KINDS}
    heads = {kind: pages[kind][0] for kind in KINDS}
    commits_rule(deg, heads)
    if R.git('diff', '--quiet', heads['cured']['commit'], '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {heads["cured"]["commit"][:8]}')
    stills = {kind: pages[kind][2] for kind in KINDS}
    ticks = sorted(stills['cured'])
    for kind in KINDS:
        if sorted(stills[kind]) != ticks or ticks != heads[kind]['ticks'] or pages[kind][1]['seed'] != pages['cured'][1]['seed'] or pages[kind][1]['replay'] is not None:
            S.die(f'{deg}: the three sets are not the same ticks of the page\'s own ride of one seed')
    pics, change, trail_px, moved_px = {}, {}, {}, {}
    for t in ticks:
        three = {kind: stills[kind][t] for kind in KINDS}
        for kind, f in three.items():
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW:
                S.die(f'{path}: not the window {WINDOW}')
            v = f.get('veer') or {}
            if (v.get('fromTick'), v.get('degreesALeg'), v.get('stampsALeg')) != (FROM, deg, LEG):
                S.die(f'{path}: its facts do not say the veer of {deg} degrees from tick {FROM}')
            if (kind == 'without') != (LOOK in json.dumps(f.get('mutedShapes', {}))) or (kind != 'without' and 'mutedShapes' in f):
                S.die(f'{deg}, tick {t}, {kind}: WITHOUT alone names the trail muted')
            if json.dumps(f['knight'], sort_keys=True) != json.dumps(three['cured']['knight'], sort_keys=True) or f['bodies'] != three['cured']['bodies'] or f['pxPerL'] != three['cured']['pxPerL']:
                S.die(f'{deg}, tick {t}: the knight or the bodies do not stand alike in the three: not one ride')
        pics[t] = {kind: np.asarray(Image.open(ROOT / three[kind]['file']).convert('RGB')).astype(np.int16) for kind in KINDS}
        change[t] = {kind: np.abs(pics[t][kind] - pics[t]['without']).sum(axis=2) for kind in ('before', 'cured')}
        for kind in ('before', 'cured'):
            if not change[t][kind].any():
                S.die(f'{deg}, tick {t}: {kind} and WITHOUT are equal pixel for pixel: no trail is drawn')
        trail_px[t] = {kind: int((change[t][kind] > 0).sum()) for kind in ('before', 'cured')}
        moved_px[t] = int((np.abs(pics[t]['cured'] - pics[t]['before']).sum(axis=2) > 0).sum())
    h, w = pics[ticks[0]]['cured'].shape[:2]
    boxes = {}
    for t in ticks:
        ys, xs = np.nonzero(change[t]['before'] + change[t]['cured'])
        boxes[t] = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    cut = (max(0, min(b[0] for b in boxes.values()) - PAD), max(0, min(b[1] for b in boxes.values()) - PAD), min(w, max(b[2] for b in boxes.values()) + PAD), min(h, max(b[3] for b in boxes.values()) + PAD))
    for t in ticks:
        for a, b in (('before', 'without'), ('cured', 'without'), ('cured', 'before')):
            outside = np.abs(pics[t][a] - pics[t][b]).sum(axis=2)
            outside[cut[1]:cut[3], cut[0]:cut[2]] = 0
            if outside.any():
                S.die(f'{deg}, tick {t}: {a} and {b} differ outside the trail\'s own box')
    last = ticks[-1]
    lengths = living(stills['cured'][last])
    if len(lengths) < 2:
        S.die(f'{deg}: under two living lengths on the last still')
    turn = read_turn(change[last]['cured'].astype(float), lengths, stills['cured'][last]['pxPerL'])
    for leg in turn['legs']:
        leg['wayDrawnFromTheStatedDeg'] = round(abs((leg['wayDrawnDeg'] - leg['wayStatedDeg'] + 180) % 360 - 180), 1)
        if leg['wayDrawnFromTheStatedDeg'] > WAY_OFF or abs(leg['drawnMiddleFromTheStatedLinePx']) > PLACE_OFF:
            S.die(f'{deg}: a length at the corner is drawn {leg["wayDrawnFromTheStatedDeg"]} degrees and {leg["drawnMiddleFromTheStatedLinePx"]} px from the line the scene lists: not within {WAY_OFF} and {PLACE_OFF}')
    before, after = turn.pop('_lengths')
    over = turn['turnStatedDeg'] > 90
    turn['overARightAngle'] = over
    body = outline_of(pics[last]['without'])
    turn['bareRunsAlongTheNewLengthPx'] = {kind: bare_runs(change[last][kind], after, before, turn['halfWidthStatedPx'], body) for kind in ('before', 'cured')}
    # the measure's own control: the same three lines along the older length, read from the corner back
    turned = dict(before, px=before['p2x'], py=before['p2y'], p2x=before['px'], p2y=before['py'])
    back = dict(after, px=after['p2x'], py=after['p2y'], p2x=after['px'], p2y=after['py'])
    turn['bareRunsAlongTheOlderLengthPx'] = bare_runs(change[last]['cured'], turned, back, turn['halfWidthStatedPx'], body)
    # the cut of the strip: about the corner; all that the cure moves lies inside it, and the trail is drawn in it on every tick
    # The window follows the rider: the corner's place in it on another tick is STATED (it only says where to cut), by
    # how far the lengths the scene lists on two ticks next to each other have moved in the window (`moved_by`).
    reach = int(max(leg['lengthStatedPx'] for leg in turn['legs']) * STRIP)
    place = {last: tuple(turn['cornerStatedPx'])}
    for i in range(len(ticks) - 2, -1, -1):
        dx, dy = moved_by(living(stills['cured'][ticks[i + 1]]), living(stills['cured'][ticks[i]]), f'{deg}, ticks {ticks[i + 1]} and {ticks[i]}')
        x, y = place[ticks[i + 1]][0] + dx, place[ticks[i + 1]][1] + dy
        # where a length listed on this tick ends there, its end is the corner's place
        ends = sorted((math.hypot(q['p2x'] - x, q['p2y'] - y), q['p2x'], q['p2y']) for q in living(stills['cured'][ticks[i]]))
        place[ticks[i]] = (ends[0][1], ends[0][2]) if ends and ends[0][0] < NEAR else (x, y)
    strip = {t: (max(0, int(place[t][0]) - reach), max(0, int(place[t][1]) - reach), min(w, int(place[t][0]) + reach), min(h, int(place[t][1]) + reach)) for t in ticks}
    # THE SECOND CURE MOVES THE WHOLE TRAIL A HAIR, not the corner alone: a length is cut band to band where it was cut
    # picture to picture, so the picture that fills what is left of it sits a little otherwise in every length that
    # joins another, at any angle. What differs outside the cut about the corner is therefore COUNTED and SAID, and the
    # whole trail is shown once an angle (`whole`): nothing the cure moves is left off the leaf.
    beyond = {}
    for t in ticks:
        outside = np.abs(pics[t]['cured'] - pics[t]['before']).sum(axis=2)
        outside[strip[t][1]:strip[t][3], strip[t][0]:strip[t][2]] = 0
        beyond[t] = (int((outside > 0).sum()), int(outside.max()))
    whole = (max(0, boxes[last][0] - PAD), max(0, boxes[last][1] - PAD), min(w, boxes[last][2] + PAD), min(h, boxes[last][3] + PAD))
    same = [t for t in ticks if moved_px[t] == 0]
    if OVER_MUST_DIFFER and over and moved_px[last] == 0:
        S.die(f'{deg}: a joint of {turn["turnStatedDeg"]} degrees, and CURED equals BEFORE pixel for pixel on the last still: the cure draws nothing')
    return {'deg': deg, 'heads': heads, 'seed': pages['cured'][1]['seed'], 'pxPerL': stills['cured'][last]['pxPerL'], 'ticks': ticks, 'cut': cut, 'strip': strip, 'whole': whole, 'window': (w, h), 'pics': pics, 'over': over,
            'turn': turn, 'knight': [stills['cured'][last]['knight'][0]['px'], stills['cured'][last]['knight'][0]['py']], 'ticksCuredEqualsBefore': same,
            'perTick': [{'tick': t, 'pxOfTheTrailCured': trail_px[t]['cured'], 'pxOfTheTrailBefore': trail_px[t]['before'], 'pxCuredDiffersFromBefore': moved_px[t], 'pxCuredDiffersFromBeforeOutsideTheCutShownInTheStrip': beyond[t][0], 'theMostAPixelDiffersThereOf765': beyond[t][1], 'boxInTheWindowPx': boxes[t],
                         'lengthsLivingStated': len(living(stills['cured'][t])), 'cornerPlaceInTheWindowStatedPx': [round(place[t][0], 1), round(place[t][1], 1)]} for t in ticks]}


def sheet(a):
    here = ROOT / 'out/work' / SCRATCH
    degs = sorted(int(p.name) for p in here.iterdir() if p.name.isdigit() and all((here / (p.name + ('-' + k if k else ''))).is_dir() for k in KINDS.values()))
    if not degs:
        S.die('no angle stands with its three sets')
    sets = [one_angle(d) for d in degs]
    if len({s['heads']['cured']['commit'] for s in sets}) != 1 or len({s['heads']['before']['commit'] for s in sets}) != 1:
        S.die('the angles are not of one commit before the cure and one after')
    commit, was = sets[0]['heads']['cured']['commit'], sets[0]['heads']['before']['commit']
    rows, record = [], []
    for s in sets:
        last = s['ticks'][-1]
        t = s['turn']
        cx, cy = t['cornerStatedPx']
        half = int(max(leg['lengthStatedPx'] for leg in t['legs']) * CORNER)
        box = (max(0, int(cx) - half), max(0, int(cy) - half), min(s['window'][0], int(cx) + half), min(s['window'][1], int(cy) + half))

        def close(kind, tick, times=1, b=None, s=s):
            b = b or s['strip'][tick]
            c = s['pics'][tick][kind][b[1]:b[3], b[0]:b[2]].astype(np.uint8)
            return np.repeat(np.repeat(c, times, axis=0), times, axis=1) if times > 1 else c

        shown = ['before', 'cured', 'without']
        S.differ([(kind, close(kind, last, TIMES, box)) for kind in shown], f'{s["deg"]}: the corner\'s cuts')
        for tick in s['ticks']:
            S.differ([('cured', close('cured', tick)), ('without', close('without', tick))], f'{s["deg"]}: the cuts of tick {tick}')
        legs, runs, older = t['legs'], t['bareRunsAlongTheNewLengthPx'], t['bareRunsAlongTheOlderLengthPx']
        said = {'before': f'BEFORE THIS CURE ({was[:8]}: the first cure, fx155)', 'cured': f'CURED ({commit[:8]})', 'without': 'the same moment WITHOUT the trail'}
        end = s['perTick'][-1]
        how = (f'CURED differs from BEFORE on {len(s["ticks"]) - len(s["ticksCuredEqualsBefore"])} of {len(s["ticks"])} stills, in {end["pxCuredDiffersFromBefore"]} px of the last, '
               f'{end["pxCuredDiffersFromBeforeOutsideTheCutShownInTheStrip"]} of them outside the cut about the corner (there no pixel by more than {end["theMostAPixelDiffersThereOf765"]} of 765: the whole trail is the row below). '
               f'BARE GROUND ALONG THE NEW LENGTH, from the corner to {TO} of its length or to where a body\'s pale outline is drawn over the line (read {runs["cured"]["readPx"]["outside"]} | {runs["cured"]["readPx"]["middle"]} | {runs["cured"]["readPx"]["inside"]} px; under a body the three stills are equal), the longest run of pixels that differ from the still without the trail by under {BARE} of 765, '
               f'on three lines (half way to its edge on the outside of the turn | its middle | half way on the inside): before this cure {runs["before"]["outside"]} | {runs["before"]["middle"]} | {runs["before"]["inside"]} px, '
               f'CURED {runs["cured"]["outside"]} | {runs["cured"]["middle"]} | {runs["cured"]["inside"]} px (0 wanted; the same three lines along the older length, the measure\'s control: {older["outside"]} | {older["middle"]} | {older["inside"]}; '
               f'the band is {2 * t["halfWidthStatedPx"]:.0f} px wide, STATED). ')
        rows.append((f'A STEER OF {s["deg"]} DEGREES. THE CORNER, tick {last}, {box[2] - box[0]}x{box[3] - box[1]} px of the still drawn {TIMES} times its size, NOT smoothed (an edge here is an edge of the game\'s own picture): '
                     + ', '.join(said[k] for k in shown) + f'. MEASURED on the drawn trail (CURED): the turn {t["turnDrawnDeg"]} degrees, read on the white-hot middles of the two lengths '
                     f'(the scene lists a joint of {t["turnStatedDeg"]}: off {abs(round(t["turnDrawnDeg"] - t["turnStatedDeg"], 1))}, 0 wanted; the steer asked was {s["deg"]}: the trail is laid behind the rider\'s middle); '
                     f'each length\'s way as drawn stands {legs[0]["wayDrawnFromTheStatedDeg"]} and {legs[1]["wayDrawnFromTheStatedDeg"]} degrees from the way the scene lists for it, '
                     f'and the drawn middles lie {abs(legs[0]["drawnMiddleFromTheStatedLinePx"])} and {abs(legs[1]["drawnMiddleFromTheStatedLinePx"])} px from the lines the scene lists (0 wanted). ' + how,
                     [(f'{k.upper()}, {s["deg"]} degrees, tick {last}, {TIMES} times', close(k, last, TIMES, box)) for k in shown]))
        wb = s['whole']
        S.differ([(kind, close(kind, last, 1, wb)) for kind in shown], f'{s["deg"]}: the whole trail\'s cuts')
        rows.append((f'{s["deg"]} DEGREES, THE WHOLE TRAIL, tick {last}, {wb[2] - wb[0]}x{wb[3] - wb[1]} px of the still at the window\'s own size (100 percent): ' + ', '.join(said[k] for k in shown)
                     + '. The second cure cuts every length band to band, so the picture inside a length that joins another sits a hair otherwise all along the trail, the gentle joints too: all that differs between the two lies in this cut.',
                     [(f'{k.upper()}, {s["deg"]} degrees, tick {last}, the whole trail', close(k, last, 1, wb)) for k in shown]))
        by = {p['tick']: p for p in s['perTick']}
        for k in range(0, len(s['ticks']), A_ROW):
            part = s['ticks'][k:k + A_ROW]
            rows.append(((f'{s["deg"]} DEGREES IN MOTION, CURED (the game): a still every {STEP} ticks, ticks {s["ticks"][0]} to {last}, from the tick the rider turns to the tick he turns again; '
                          f'{s["strip"][last][2] - s["strip"][last][0]}x{s["strip"][last][3] - s["strip"][last][1]} px of the still about the corner at the window\'s own size (100 percent; the window follows the rider, the cut stays on the corner: its place on each tick STATED, by the lengths the scene lists on that tick and the next; the older lengths run out of the cut). Under each: the trail\'s pixels (before the cure in brackets) and the lengths the scene lists living (STATED).') if k == 0 else '',
                         [(f'tick {tick}: {by[tick]["pxOfTheTrailCured"]} px ({by[tick]["pxOfTheTrailBefore"]}), {by[tick]["lengthsLivingStated"]} lengths', close('cured', tick)) for tick in part]))
        record.append({'degreesSteered': s['deg'], 'ticks': s['ticks'], 'theTrailsOwnBoxInTheWindowPx': s['cut'], 'theWholeTrailsCutOnTheLastTickPx': s['whole'], 'stripCutInTheWindowPxByTick': {str(k): v for k, v in s['strip'].items()}, 'cornerCutInTheWindowPx': box, 'knightPlacePxOnTheLastTick': s['knight'], 'theTurnReadOnTheLastStill': t,
                       'ticksOnWhichCuredEqualsBeforePixelForPixel': s['ticksCuredEqualsBefore'], 'perTick': s['perTick']})
    made = R.made_when(commit)
    w, h = sets[0]['window']
    stamp = stamp_ticks()
    head = [
        f'WHAT IT IS: with the Fire line the horse leaves a trail of fire behind his rear hooves; the game lays it length by length, a length every {stamp} ticks (src/world/effects/mutations.ts). '
        f'Row O2740 (flat patches with hard edges and a notch at each turn). HERE: SHARP TURNS, steers of {", ".join(str(d) for d in degs)} degrees, and THE SECOND CURE of them. '
        f'THE FIRST CURE ({was[:8]}, fx155) filled the notch of a joint over a right angle and left a run of bare ground at every joint of 55 degrees and over: the painter held the plan\'s cap by itself, '
        f'a length giving way across its whole width to the whole picture of every length before it, its thin outer flames too. THE SECOND ({commit[:8]}; a failing test first, c83f8680): a length gives way to the BAND '
        f'of the lengths it joins alone; a turn sharper than 135 degrees is laid whole over the length it joins (a pick); the cap is held by the scene\'s one layer of the ground looks, which stands on main since Dec 3, 2026. '
        f'No new picture, no take. '
        f'THE STILLS: the dev page\'s own rider on Borderland Keep level 1 with a Fire starter (--starter {STARTER}; seed {sets[0]["seed"]}, the computer\'s window {w}x{h}, {sets[0]["pxPerL"]:.2f} px a L, the pack as it stands on main {a.main[:8]}); '
        f'from tick {FROM} the page steers him in straight legs of {LEG} lengths, each turned the angle from the leg before (STATED: the dev page\'s --veer; a player turns so with one push of the stick). '
        f'NOT a stored ride, NOT the build. Each angle three times: before this cure and without the trail (--muteshapes {LOOK}), both of {was[:8]}; cured, of {commit[:8]} (made {made}). '
        f'It is no film: how it reads at speed is NOT SEEN here. The first stage of the Fire line alone, the computer\'s window alone.',
        f'MEASURED on the stills themselves, for each angle (the script stops otherwise): from {was[:8]} to {commit[:8]} the painter\'s file and its two tests move and nothing else; three sets of one ride (tick for tick the knight at the same pixel, the bodies as many); '
        f'on every tick CURED and WITHOUT, and BEFORE and WITHOUT, are NOT equal pixel for pixel (the cuts shown too), and every pixel that differs between two of the three lies in the trail\'s own box; the second cure moves the picture a hair inside every length that joins another, '
        f'so CURED differs from BEFORE outside the cut about the corner too (on the last still: ' + ', '.join(f'{s["deg"]}: {s["perTick"][-1]["pxCuredDiffersFromBeforeOutsideTheCutShownInTheStrip"]} px' for s in sets) + '), and the whole trail is shown once an angle; '
        f'at a joint over a right angle CURED is NOT equal to BEFORE on the last still (' + ', '.join(f'{s["deg"]}: {s["perTick"][-1]["pxCuredDiffersFromBefore"]} px differ' for s in sets if s['over']) + '); at a joint under one, the stills on which the two are equal and the px that differ on the last: '
        + (', '.join(f'{s["deg"]}: {len(s["ticksCuredEqualsBefore"])} of {len(s["ticks"])}, {s["perTick"][-1]["pxCuredDiffersFromBefore"]} px' for s in sets if not s['over']) or 'no such angle') + '. '
        f'THE TURN IS READ BACK FROM THE DRAWN TRAIL (the white-hot middle of each length: the crest of what differs from the still without, in slices across the line the scene lists): '
        + '; '.join(f'{s["turn"]["turnStatedDeg"]} listed, {s["turn"]["turnDrawnDeg"]} drawn (off {abs(round(s["turn"]["turnDrawnDeg"] - s["turn"]["turnStatedDeg"], 1))}; 0 wanted; its two lengths {s["turn"]["legs"][0]["wayDrawnFromTheStatedDeg"]} and {s["turn"]["legs"][1]["wayDrawnFromTheStatedDeg"]} from their own ways)' for s in sets)
        + f'. THE BAR OF THIS READ IS CHANGED FROM THE FIRST LEAF AND SAID: there the turn stood within 6.0 degrees of the joint listed or no leaf was made; here each length stands within {WAY_OFF} degrees and {PLACE_OFF} px of its own listed line or no leaf is made, '
        f'and the turn is said as read. The middle read is a branching vein that wanders, and every other length is laid end for end: two lengths may lean apart. '
        f'THE FIRST LEAF IS CORRECTED HERE AND NOT MADE AGAIN: at 90 degrees it said 12 and 10 px bare on the outside and the inside, before and cured alike; they were the knight\'s plume and his horse drawn over the far end of the lines. '
        f'A line of the bare runs now stops where a body\'s pale outline is drawn over it (found on the still without the trail), and how far each was read is said.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. THE MOUNT\'S FIRE TRAIL AT A SHARP TURN: THE FIRST CURE, THE SECOND, AND WITHOUT THE TRAIL, IN MOTION, a working look (row O2740)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = ROOT / 'out/work' / SCRATCH / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    # a look's leaf is never written over: each is named by how many stand
    look = f', look {len(list(S.OUT.iterdir())) + 1}' if a.look else ''
    name, size = S.save(im, f'Dusk Knight - The mounts fire trail at sharp turns of {" ".join(str(d) for d in degs)} degrees, the first cure, the second and without, in motion, Borderland Keep level 1, the computer, the page of {commit[:8]}{look} - main {a.main[:8]}')
    out = {'window': WINDOW, 'main': a.main, 'pageCured': sets[0]['heads']['cured'], 'pageBeforeAndWithout': sets[0]['heads']['before'], 'thePathsThatMoveBetweenTheTwo': CURE_PATHS, 'made': made, 'seed': sets[0]['seed'], 'pxPerL': sets[0]['pxPerL'],
           'veerFromTickStated': FROM, 'stampsALegStated': LEG, 'ticksOfAStamp': stamp, 'aPixelIsBareUnderThisChangeOf765': BARE, 'theBareRunsAreReadToThisShareOfTheLength': TO,
           'aSliceIsReadWhereItsCrestIsThisShareOfTheStrongestChange': CREST, 'angles': record, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'turn-strip-wide-{commit[:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'angles': [{'deg': r['degreesSteered'], 'turn': r['theTurnReadOnTheLastStill'], 'same': len(r['ticksOnWhichCuredEqualsBeforePixelForPixel'])} for r in record], 'leaf': out['leaf']}))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    st = sub.add_parser('stills')
    st.add_argument('degrees', type=int)
    st.add_argument('--as', dest='commit', required=True)
    st.add_argument('--mute', action='store_true')
    st.add_argument('--cured', action='store_true', help='the set of the cure\'s commit: its folder is <degrees>-cured')
    sh = sub.add_parser('sheet')
    sh.add_argument('--main', required=True)
    sh.add_argument('--look', action='store_true', help='a look for the maker: the leaf goes under out/work, no record')
    sh.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    (make_stills if a.cmd == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
