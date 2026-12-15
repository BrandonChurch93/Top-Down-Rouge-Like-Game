#!/usr/bin/env python3
"""NO POINT OF A HEAL OVER HIS COLLAR, BEFORE AND AFTER, EVERY TICK OF ONE HEAL (Dec 12, 2026; the keeper's row O2821).

The fault: the heal built for row O2735 holds the MIDDLE of each piece at or under the knight's collar; a piece is
laid about its middle, so the upper points of a glint (and the upper edge of a mote) stood over the collar and
crossed his helm. The cure: src/world/effects/rings.ts (RINGS.heal, RINGS.healGlints: where a piece is born and how
far it rises), tests/world/effects/heal-points.test.ts (red first): the UPPER EDGE of every piece at or under the
collar, the lower edge over his place, no piece dropped.

TWO HANDS, run from the repository's root:
  python3 -B assets-src/fx-rings/heal_points_sheet.py stills <folder under out/work/healpoints/>
          (--painter <commit> | --trial <word>) [--mute [--hiderider]] [--window wide|ipad|phoneUpright|phoneSideways]
      ONE job of the dev page's own tool (src/world/effects/dev/still.mjs): the page's own first ride of Borderland
      Keep level 1, the tick before the heal and SPAN ticks from its first, every tick on end; with --mute the heal's
      ring is painted by nothing (the page's `--mute heal`); with --hiderider beside it the knight's own picture is
      painted by nothing too (the page's `--hiderider`): what differs from the muted set is HIS OWN DRAWN PIXELS. --painter: the painter in the tree must be the one of
      <commit> (its blob at src/world/effects/rings.ts), no other tracked file may be changed, and between <commit>
      and HEAD no file under src/ may differ but the painter: so the page is the page of <commit>. --trial: the
      painter in the tree is of no commit yet (a look before a commit; its blob is written down); such stills go on
      no leaf but a --look. Writes <folder>/ (the tool's stills, its facts, and its copy of the pack, `assets`, and
      `.vite`, which STAY: this script removes nothing) and <folder>/HEAD.json.
      The disk (the seat's rule of Dec 12, 2026): no job under START_MB free or with a browser, a page's server, a
      test run or a tsc alive; the free space is read every 2 s and the job is stopped under STOP_MB.
  python3 -B assets-src/fx-rings/heal_points_sheet.py sheet --before <folder> --after <folder> --none <folder>
          --hidden <folder> --main <sha> --faults <words> --before-top-l <L> [--look]
      (--hidden: the stills made with --mute --hiderider on the painter of the --none set: clause 5)
      (--before-top-l: the figure the painter's own test gave for the BEFORE's painter, the highest upper edge of a
      piece in L over his place: the red line of tests/world/effects/heal-points.test.ts; handed, never typed here)
      the leaf and its record (heal-points-<window>.measures.json) under assets-src/fx-rings/proof/; with --look a
      first leaf and its record into out/work/healpoints/leaves/look-<n>, to be looked at before the faults are written.

PROVED before the leaf is written (the script stops where one fails), ON THE STILLS THEMSELVES AND THEIR RECORDS:
  1. BEFORE and AFTER are of two painters (two blobs), each the painter of the commit its record names (a --look
     may hold a trial); between the two commits no file under src/ differs but the painter; the third set holds
     the heal muted and the two others do not;
  2. every still is the file its facts name (sha256), of the window named; the three sets are every tick on end of
     one ride: tick for tick the knight at the same pixel, the bodies as many, the pixels a L equal;
  3. THE HEAL is what differs from the still with the heal muted. The ticks at which a heal is drawn are ONE RUN,
     the same in BEFORE and AFTER, with a tick before it and a tick after it in the sets, at which the three stills
     are equal pixel for pixel; at EVERY tick of the run BEFORE and AFTER are NOT equal pixel for pixel, and every
     pixel of either heal lies inside the cut shown;
  4. THE PLACE, measured on the still: the collar's line is the rig's own (src/world/rider/rig.json: the seat of a
     key and the collar from it, at its lowest over his gallop and his halt) at the still's pixels a L over the
     knight's place. HIS PLACE is the one the scene lists BY THE CAMERA OF THAT PICTURE, unrounded (the facts'
     `shapes`, "the knight": dev.ts shapesListed), one and the same in the three sets; NOT the facts' `knight`
     (dev.ts placesOf: rounded, by the state's view of the tick; a still is drawn at share 0 of its tick, so that
     one lies a tick of the camera's ride off the picture: about 5 px on these stills, which a first look took for
     pixels over the line). IT IS CHECKED ON THE DRAWN PICTURE before anything is measured by it: the BEFORE's
     highest pixel over it must stand within PLACE_PX of --before-top-l times the pixels a L. AFTER: at every tick of the run NO pixel of the heal stands over that
     line (0 wanted, 0 held). BEFORE: at one tick or more pixels of the heal stand over it (the fault, measured).
  5. HIS PLACE BY HIS OWN DRAWN PIXELS (--hidden: a fourth set, the heal muted and his painter painting nothing, of
     the painter of the muted set). Clause 4 holds the heal to a figure of the painter's own geometry; this one hangs
     on the picture alone. What differs between the muted still and the hidden still of a tick is what his painter
     drew, and nothing farther than FAR_L from him may differ. Among it HIS CONTACT SHADOW, which his painter lays by
     its centre at his place on the ground (src/world/rider/index.ts, "the shadow stays on the rider's place on the
     ground"; assets-src/body-common/part.json, "anchor": "centre"): a pixel's SHARE is how far the muted pixel is
     the hidden pixel mixed toward the shadow's colour (src/data/settings.json contact_shadow_rgb), read where two
     channels or more can say it and agree and say no more than the shadow's own share (contact_shadow_alpha_pct);
     a pixel under his body is NOT READ. THE PATTERN is the share at the tick where the oval is seen most nearly
     whole and is most even across a point (chosen by the pictures alone; neither place is asked), its middle the
     point it is most even about. At EVERY tick the pattern is slid by half pixels over that tick's share; the best
     slide says where the shadow's middle stands. Printed at every tick against BOTH places (the list's and the
     facts' rounded one). The script dies where, at a tick of the heal's run, the middle is not read, or the list's
     place is not the nearer of the two, or lies more than PLACE_PX from it.
     A STILL OF THE HIDDEN SET WHOSE FACTS DO NOT SAY his painter painted nothing (the tool's first still: found on
     Dec 12, 2026, the look refused by it) must BE the muted still pixel for pixel, or the script dies; no place is
     read of it, it is printed as NOT HIDDEN, and the script dies where such a tick is a tick of the heal's run.
Said as measures, without a bound: tick by tick the pixels of each heal, its highest pixel over his place, its
lowest, its pixels over the collar's line, its middle. No number of the game is typed here.
"""
import argparse
import hashlib
import json
import os
import shutil
import signal
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import heal_reads_sheet as H  # noqa: E402  (its readers alone: the heal's first tick by window, the collar, git; its `stills` hand is called by no one)

PAINTER = 'src/world/effects/rings.ts'
WORK = 'out/work/healpoints/'
# The sheet's own frame, nothing of the game: how many ticks from the heal's first are made (the run measured on the
# stills must end before the last of them); the least cut about the knight's place, px to the left, to the right, up
# and down (his whole figure and his horse); the px left about the heals' own box; how many times a pixel is drawn;
# the cells of a band; the width of the rail beside a cell (the collar's line and his place are marked in it, never
# on the picture).
SPAN = 21
ROOM = (70, 70, 150, 34)
EDGE = 6
TIMES = 2
BAND = 10
RAIL = 12
GOLD = (236, 196, 110)
# How far (px) the BEFORE's highest pixel may stand from the test's own figure before his place is not believed.
PLACE_PX = 2.0
# HIS PLACE BY HIS OWN DRAWN PIXELS (clause 5), the frame of that measure and nothing of the game: how far the channels'
# shares may lie apart; the least share counted as shadow in the weights; how far over the shadow's own share a pixel
# may read (8-bit rounding); how far the ground must lie from the shadow's colour for a channel to say a share; the
# window, px to each side of the point half way between the two places (so it favours neither); how far from that
# point a middle is tried, px; the share of the shadow's weight the pixels compared must hold; the share the pattern
# tick must hold; how far from him (L) nothing but he may differ.
SHADE = {'tol': 0.08, 'least': 0.03, 'over': 0.03, 'den': 24, 'half': (50, 26), 'reach': 8.0, 'paired': 0.35, 'whole': 0.8}
FAR_L = 1.5
# The seat's rule of Dec 12, 2026 for a still job (megabytes free on the clone's disk, 1,048,576 B each).
START_MB = 1750
STOP_MB = 1650
ALIVE = 'chrome|vite|still.mjs|vitest|tsc'
WINDOW_WORDS = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}


def free_mb():
    return shutil.disk_usage(str(ROOT)).free // (1024 * 1024)


def clock():
    return subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()


def blob_of(commit):
    r = H.git('rev-parse', f'{commit}:{PAINTER}')
    if r.returncode != 0:
        S.die(f'{commit} holds no {PAINTER}: {r.stderr.strip()}')
    return r.stdout.strip()


def make_stills(a):
    out = Path(a.folder)
    if not str(out).startswith(WORK) or '..' in out.parts:
        S.die(f'the folder of the stills is one under {WORK}')
    if (ROOT / out).exists():
        S.die(f'{out} stands already: no job')
    if (a.painter is None) == (a.trial is None):
        S.die('one of --painter <commit> and --trial <word>')
    if a.hiderider and not a.mute:
        S.die('--hiderider goes with --mute alone: the set that shows his own pixels holds no heal')
    head = H.git('rev-parse', 'HEAD').stdout.strip()
    changed = [l for l in H.git('-c', 'status.renames=false', 'status', '--short').stdout.splitlines() if not l.startswith('??')]
    if changed not in ([], [f' M {PAINTER}']):
        S.die(f'the tree holds changed tracked files other than the painter: {changed}')
    blob = H.git('hash-object', PAINTER).stdout.strip()
    painter = None
    if a.painter is not None:
        painter = H.git('rev-parse', '--verify', f'{a.painter}^{{commit}}').stdout.strip()
        if not painter:
            S.die(f'no commit {a.painter}')
        if blob != blob_of(painter):
            S.die(f'the painter in the tree ({blob}) is not the painter of {painter} ({blob_of(painter)})')
        moved = H.git('diff', '--no-renames', '--name-only', painter, head, '--', 'src').stdout.split()
        if moved not in ([], [PAINTER]):
            S.die(f'between {painter} and HEAD more of src/ differs than the painter: {moved}')
    alive = subprocess.run(['pgrep', '-fc', ALIVE], capture_output=True, text=True).stdout.strip()
    if alive != '0':
        S.die(f'ALIVE {alive}: no job')
    before = free_mb()
    if before < START_MB:
        S.die(f'{before} MB free: under {START_MB}, no job')
    first = H.HEALS[a.window]
    ticks = [first - 1, *range(first, first + SPAN)]
    p = subprocess.Popen(['node', 'src/world/effects/dev/still.mjs', '--tick', str(ticks[0]), '--more', ','.join(str(t) for t in ticks[1:]), '--windows', a.window,
                          *(['--mute', 'heal'] if a.mute else []), *(['--hiderider'] if a.hiderider else []), '--packed', 'public/assets', '--out', str(out)], cwd=ROOT, start_new_session=True)
    low, stopped = before, None
    while p.poll() is None:
        f = free_mb()
        low = min(low, f)
        if f < STOP_MB and stopped is None:
            stopped = f
            os.killpg(p.pid, signal.SIGTERM)
        time.sleep(2)
    after = free_mb()
    print(f'{out} | painter {"of " + painter[:8] if painter else "a trial, " + a.trial} | muted {bool(a.mute)} | free before {before} | lowest {low} | after {after} MB | exit {p.returncode}')
    if stopped is not None:
        S.die(f'STOPPED at {stopped} MB free; nothing is removed')
    if p.returncode != 0:
        S.die('the stills failed; nothing is removed')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'painterOf': painter, 'trial': a.trial, 'painterBlob': blob, 'treeOf': head, 'trackedFilesChanged': changed, 'made': clock(), 'window': a.window,
                                                      'healMuted': bool(a.mute), 'riderHidden': bool(a.hiderider), 'ticks': ticks, 'freeMB': {'before': before, 'lowest': low, 'after': after}}, indent=1) + '\n')
    print(f'the stills of ticks {ticks[0]} to {ticks[-1]} in {out}; the tool\'s copy of the pack stays: {out}/assets')


def one_run(ticks, lit, word):
    run = [t for t in ticks if lit[t]]
    if not run or run != list(range(run[0], run[-1] + 1)):
        S.die(f'{word}: the ticks at which a heal is drawn are {run}: one run is wanted')
    if run[0] == ticks[0] or run[-1] == ticks[-1]:
        S.die(f'{word}: the stills must hold a tick before the heal and one after its last')
    return run


def shade_window(none, hid, lst, state, per, t):
    """The cut of the muted still and of the still without him about the point half way between his two places; dies
    where he was not hidden or where more than he differs."""
    differs = (none != hid).any(axis=2)
    if not differs.any():
        S.die(f'tick {t}: the still with his painter painting nothing is equal to the muted still: he was not hidden')
    far = differs.copy()
    far[max(0, int(lst[1] - FAR_L * per)):int(lst[1] + FAR_L * per) + 1, max(0, int(lst[0] - FAR_L * per)):int(lst[0] + FAR_L * per) + 1] = False
    if far.any():
        S.die(f'tick {t}: {int(far.sum())} px differ farther than {FAR_L} L from him between the muted still and the still without him: the difference is not his alone')
    half = ((state[0] + lst[0]) / 2, (state[1] + lst[1]) / 2)
    x0, y0 = int(round(half[0])) - SHADE['half'][0], int(round(half[1])) - SHADE['half'][1]
    if x0 < 0 or y0 < 0 or x0 + 2 * SHADE['half'][0] > none.shape[1] or y0 + 2 * SHADE['half'][1] > none.shape[0]:
        S.die(f'tick {t}: the window about his shadow runs past the picture')
    box = (slice(y0, y0 + 2 * SHADE['half'][1]), slice(x0, x0 + 2 * SHADE['half'][0]))
    return none[box].astype(np.float64), hid[box].astype(np.float64), x0, y0, half


def shade_share(a, b, tone, most):
    """(share, read) of each pixel of the window: how far the muted pixel `a` is the hidden pixel `b` mixed toward the shadow's colour."""
    differs = np.abs(a - b).sum(axis=2) > 0
    den = b - tone
    ok = np.abs(den) >= SHADE['den']
    each = (b - a) / np.where(ok, den, 1)
    n = ok.sum(axis=2)
    lo = np.where(ok, each, np.inf).min(axis=2)
    hi = np.where(ok, each, -np.inf).max(axis=2)
    mean = np.where(ok, each, 0).sum(axis=2) / np.maximum(n, 1)
    read = ~differs | ((n >= 2) & (lo >= -SHADE['tol']) & (hi <= most) & (hi - lo <= SHADE['tol']))
    return np.where(differs & read, np.clip(mean, 0, None), 0.0), read


def shade_unlike(m, read, other, other_read, inside):
    """How unlike two shares are over the pixels read in both (0 alike, 1 nothing alike), and the share of the first's
    shadow weight those pixels hold; None where they hold less than SHADE['paired'] of it."""
    both = read & inside & other_read & (np.maximum(m, other) >= SHADE['least'])
    whole = float((m[read & (m >= SHADE['least'])] ** 2).sum())
    held = float((m[both & (m >= SHADE['least'])] ** 2).sum())
    den = float((m[both] ** 2 + other[both] ** 2).sum())
    if whole == 0 or den == 0 or held / whole < SHADE['paired']:
        return None, held / whole if whole else 0.0
    return float(((m[both] - other[both]) ** 2).sum()) / den, held / whole


def shade_even(m, read, kx, ky):
    """The window set against itself across a point: kx, ky are the sums of the two columns and of the two rows of a pair."""
    h, w = m.shape
    jy, jx = np.mgrid[0:h, 0:w]
    ry, rx = ky - jy, kx - jx
    inside = (ry >= 0) & (ry < h) & (rx >= 0) & (rx < w)
    ry, rx = np.clip(ry, 0, h - 1), np.clip(rx, 0, w - 1)
    return shade_unlike(m, read, m[ry, rx], read[ry, rx], inside)


def shade_slide(m, read, pat, pat_read, dy, dx):
    """The pattern slid by dy, dx over the tick's share (both doubled: a step is half a pixel)."""
    h, w = m.shape
    jy, jx = np.mgrid[0:h, 0:w]
    py, px = jy - dy, jx - dx
    inside = (py >= 0) & (py < h) & (px >= 0) & (px < w)
    py, px = np.clip(py, 0, h - 1), np.clip(px, 0, w - 1)
    return shade_unlike(m, read, pat[py, px], pat_read[py, px], inside)


def his_drawn_place(shade, ticks, run, true, other):
    """Clause 5: the middle of his contact shadow on the drawn picture at every tick, against both places; printed; dies
    where at a tick of the run it is not read, or the list's place is not the nearer, or lies more than PLACE_PX off."""
    v = int(str(S.setting('contact_shadow_rgb')).lstrip('#'), 16)
    tone = np.array([(v >> 16) & 255, (v >> 8) & 255, v & 255], dtype=np.float64)
    most = S.setting('contact_shadow_alpha_pct') / 100 + SHADE['over']
    reach = int(SHADE['reach'] * 2)
    twice = lambda q: np.repeat(np.repeat(q, 2, axis=0), 2, axis=1)   # noqa: E731
    cell = {}
    for t in ticks:
        if shade[t] is None:
            continue
        a, b, x0, y0, half = shade[t]
        m, read = shade_share(a, b, tone, most)
        best = None
        for cy2 in range(round(half[1] * 2) - reach, round(half[1] * 2) + reach + 1):
            for cx2 in range(round(half[0] * 2) - reach, round(half[0] * 2) + reach + 1):
                s, held = shade_even(m, read, cx2 - 1 - 2 * x0, cy2 - 1 - 2 * y0)
                if s is not None and (best is None or s < best[0]):
                    best = (s, cx2 / 2, cy2 / 2, held)
        cell[t] = {'x0': x0, 'y0': y0, 'half': half, 'm': twice(m), 'read': twice(read), 'even': best}
    fit = [t for t in cell if cell[t]['even'] is not None and cell[t]['even'][3] >= SHADE['whole']]
    if not fit:
        S.die(f'his shadow: at no tick do the pairs across a point hold {SHADE["whole"]} of its weight: no pattern, his place is not read on the picture')
    pt = min(fit, key=lambda t: cell[t]['even'][0])
    c = cell[pt]
    pmx, pmy = 2 * (c['even'][1] - c['x0']), 2 * (c['even'][2] - c['y0'])
    print(f'HIS PLACE BY HIS OWN DRAWN PIXELS. The pattern tick: {pt} (of {len(fit)} ticks whose pairs hold {SHADE["whole"]} or more of the shadow\'s weight); its score across a point {c["even"][0]:.4f}, '
          f'weight held {c["even"][3]:.2f}; its middle by evenness {c["even"][1]}, {c["even"][2]}')
    print('tick | of the heal\'s run | the facts\' rounded place | the list\'s place | THE SHADOW\'S MIDDLE x, y; its score; weight held | off the facts\' place dx, dy, far | off the list\'s place dx, dy, far | the nearer')
    rows, faults = [], []
    for t in ticks:
        if t not in cell:
            rows.append({'tick': t, 'ofTheRun': t in run, 'theFactsRoundedPlacePx': list(other[t]), 'theListsPlacePx': [round(true[t][0], 2), round(true[t][1], 2)], 'read': False,
                         'hisPainterPaintedNothing': False, 'theStillIsTheMutedStillPixelForPixel': True})
            print(f'{t} | {"yes" if t in run else "no"} | {tuple(other[t])} | ({true[t][0]:.2f}, {true[t][1]:.2f}) | NOT HIDDEN: its facts do not say his painter painted nothing and the still IS the muted still pixel for pixel: no place is read of it')
            if t in run:
                faults.append(f'tick {t}: he was not hidden at a tick of the heal\'s run')
            continue
        k = cell[t]
        bx, by = int(round(2 * (k['half'][0] - k['x0']) - pmx)), int(round(2 * (k['half'][1] - k['y0']) - pmy))
        found, most_held = None, 0.0
        for dy in range(by - reach, by + reach + 1):
            for dx in range(bx - reach, bx + reach + 1):
                s, held = shade_slide(k['m'], k['read'], c['m'], c['read'], dy, dx)
                most_held = max(most_held, held)
                if s is not None and (found is None or s < found[0]):
                    found = (s, dy, dx, held)
        row = {'tick': t, 'ofTheRun': t in run, 'theFactsRoundedPlacePx': list(other[t]), 'theListsPlacePx': [round(true[t][0], 2), round(true[t][1], 2)]}
        head = f'{t} | {"yes" if t in run else "no"} | {tuple(other[t])} | ({true[t][0]:.2f}, {true[t][1]:.2f})'
        if found is None:
            row.update({'read': False, 'mostOfTheWeightASlideHeld': round(most_held, 3)})
            print(f'{head} | NOT READ: no slide holds {SHADE["paired"]} of the shadow\'s weight (the most held: {most_held:.3f})')
            if t in run:
                faults.append(f'tick {t}: the shadow\'s middle is not read')
        else:
            mx, my = k['x0'] + (pmx + found[2]) / 2, k['y0'] + (pmy + found[1]) / 2
            ds, dl = (mx - other[t][0], my - other[t][1]), (mx - true[t][0], my - true[t][1])
            fs, fl = float(np.hypot(*ds)), float(np.hypot(*dl))
            row.update({'read': True, 'theShadowsMiddlePx': [mx, my], 'score': round(found[0], 4), 'weightHeld': round(found[3], 2), 'offTheFactsRoundedPlacePx': [round(ds[0], 2), round(ds[1], 2), round(fs, 2)],
                        'offTheListsPlacePx': [round(dl[0], 2), round(dl[1], 2), round(fl, 2)], 'theNearer': 'the list' if fl < fs else 'the facts rounded place' if fs < fl else 'neither'})
            print(f'{head} | {mx}, {my}; {found[0]:.4f}; {found[3]:.2f} | {ds[0]:+.2f}, {ds[1]:+.2f}, {fs:.2f} px | {dl[0]:+.2f}, {dl[1]:+.2f}, {fl:.2f} px | {row["theNearer"].upper()}')
            if t in run and not fl < fs:
                faults.append(f'tick {t}: the list\'s place lies {fl:.2f} px from the shadow\'s middle, the facts\' rounded place {fs:.2f}: the list\'s is not the nearer')
            if t in run and fl > PLACE_PX:
                faults.append(f'tick {t}: the list\'s place lies {fl:.2f} px from the shadow\'s middle: more than {PLACE_PX}')
        rows.append(row)
    if faults:
        S.die('HIS PLACE IS NOT PROVED ON THE DRAWN PICTURE: ' + '; '.join(faults))
    seen = [r for r in rows if r['ofTheRun']]
    return {'by': 'his contact shadow on the drawn picture: what differs between the muted still and the still of the same tick with his painter painting nothing, the shadow\'s own drawn share at the pattern tick slid over every tick',
            'patternTick': pt, 'patternsMiddleByEvennessPx': [c['even'][1], c['even'][2]], 'frame': SHADE, 'nothingDiffersFartherFromHimThanL': FAR_L, 'withinPxWanted': PLACE_PX,
            'farthestFromTheListsPlacePxInTheRun': max(r['offTheListsPlacePx'][2] for r in seen), 'nearestToTheFactsRoundedPlacePxInTheRun': min(r['offTheFactsRoundedPlacePx'][2] for r in seen),
            'ticksOfTheRunRead': len(seen), 'ticks': rows}


def sheet(a):
    heads, facts = {}, {}
    for word, folder in (('before', a.before), ('after', a.after), ('none', a.none), ('hidden', a.hidden)):
        if not str(Path(folder)).startswith(WORK):
            S.die(f'{folder}: a folder under {WORK}')
        h = json.load(open(ROOT / folder / 'HEAD.json'))
        if h['painterOf'] is None:
            if not a.look:
                S.die(f'{folder}: a trial\'s stills go on no leaf but a --look')
        elif h['painterBlob'] != blob_of(h['painterOf']):
            S.die(f'{folder}: its painter is not the painter of the commit it names')
        if bool(h['healMuted']) != (word in ('none', 'hidden')):
            S.die(f'{folder}: the heal muted or not, against its place on the sheet')
        if bool(h.get('riderHidden')) != (word == 'hidden'):
            S.die(f'{folder}: the knight\'s painter painting nothing or not, against its place on the sheet')
        heads[word] = h
        j = json.load(open(ROOT / folder / f'FACTS-t{h["ticks"][0]}.json'))
        if j['replay'] is not None:
            S.die(f'{folder}: a stored ride, not the page\'s own')
        facts[word] = (j, {s['tick']: s for s in j['stills'] if s['mode'] == 'painted'})
    window = heads['after']['window']
    if any(h['window'] != window or h['ticks'] != heads['after']['ticks'] for h in heads.values()):
        S.die('the sets are not the same ticks of one window')
    if heads['before']['painterBlob'] == heads['after']['painterBlob']:
        S.die('BEFORE and AFTER are of one painter')
    if heads['hidden']['painterBlob'] != heads['none']['painterBlob'] or heads['hidden']['painterOf'] != heads['none']['painterOf']:
        S.die('the set without the knight is not of the painter of the muted set')
    moved = None
    if heads['before']['painterOf'] and heads['after']['painterOf']:
        moved = H.git('diff', '--no-renames', '--name-only', heads['before']['painterOf'], heads['after']['painterOf'], '--', 'src').stdout.split()
        if moved != [PAINTER]:
            S.die(f'between the two commits more of src/ differs than the painter: {moved}')
    ticks = heads['after']['ticks']
    if ticks != list(range(ticks[0], ticks[-1] + 1)):
        S.die('the stills are not every tick on end')
    seed = facts['after'][0]['seed']
    pics, place, true, other, shade = {}, {}, {}, {}, {}
    for t in ticks:
        fs = {}
        for word in ('before', 'after', 'none', 'hidden'):
            f = facts[word][1].get(t)
            if f is None:
                S.die(f'tick {t}: no still of it in {word}')
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != window or facts[word][0]['seed'] != seed:
                S.die(f'{path}: not the window {window} of the seed {seed}')
            if ('heal' in json.dumps(f.get('mutedRings', {}))) != (word in ('none', 'hidden')):
                S.die(f'{path}: its facts name the heal muted or not, against its place on the sheet')
            if word != 'hidden' and f.get('riderHidden'):
                S.die(f'{path}: its facts name the knight\'s painter painting nothing, against its place on the sheet')
            fs[word] = f
            pics[word, t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
        for word in ('before', 'none', 'hidden'):
            if json.dumps(fs[word]['knight'], sort_keys=True) != json.dumps(fs['after']['knight'], sort_keys=True) or fs[word]['bodies'] != fs['after']['bodies'] or fs[word]['pxPerL'] != fs['after']['pxPerL']:
                S.die(f'tick {t}: the knight or the bodies do not stand alike in {word} and AFTER: not one ride')
        # HIS PLACE ON THE PICTURE: as the scene lists it BY THE CAMERA OF THAT PICTURE (dev.ts shapesListed, the look "the knight", unrounded).
        # NOT the facts' `knight` (dev.ts placesOf): that one is laid by the state's view of the tick, and a still is drawn at share 0 of its
        # tick by the picture's own camera, "a tick of the camera's ride off". The rounded place is for the cuts alone.
        kn = {word: [s for s in fs[word]['shapes'] if s['look'] == 'the knight'] for word in fs}
        if len(kn['after']) != 1 or any(len(kn[word]) != 1 or (kn[word][0]['px'], kn[word][0]['py']) != (kn['after'][0]['px'], kn['after'][0]['py']) for word in ('before', 'none', 'hidden')):
            S.die(f'tick {t}: the scene lists not one knight, or not at one place in the four sets')
        true[t] = (kn['after'][0]['px'], kn['after'][0]['py'])
        other[t] = (fs['after']['knight'][0]['px'], fs['after']['knight'][0]['py'])
        place[t] = (round(true[t][0]), round(true[t][1]), fs['after']['pxPerL'])
        # the set without him is kept as the window about his shadow alone (clause 5); the whole still is let go
        hid = pics.pop(('hidden', t))
        if fs['hidden'].get('riderHidden'):
            shade[t] = shade_window(pics['none', t], hid, true[t], other[t], fs['after']['pxPerL'], t)
        elif (hid != pics['none', t]).any():
            S.die(f'tick {t}: the facts of the set without him do not say his painter painted nothing, yet its still is not the muted still pixel for pixel')
        else:
            shade[t] = None   # the tool did not hide him at this tick: the two stills ARE equal; no place is read of it, and his_drawn_place dies where it is a tick of the run
    heal = {(word, t): np.abs(pics[word, t] - pics['none', t]).sum(axis=2) for word in ('before', 'after') for t in ticks}
    run = one_run(ticks, {t: bool(heal['after', t].any()) for t in ticks}, 'AFTER')
    if run != one_run(ticks, {t: bool(heal['before', t].any()) for t in ticks}, 'BEFORE'):
        S.die('the run of the heal is not the same ticks in BEFORE and AFTER')
    quiet = [t for t in ticks if t not in run]
    first, last = run[0], run[-1]
    h, w = pics['after', first].shape[:2]
    up_l = H.collar_up_l()
    # one cut for the leaf: the knight's whole figure, and every pixel of either heal at every tick with EDGE about it
    x0, x1, y0, y1 = w, 0, h, 0
    for t in run:
        kx, ky, _ = place[t]
        ys, xs = np.nonzero(heal['before', t] + heal['after', t])
        x0, x1 = min(x0, int(xs.min()) - kx), max(x1, int(xs.max()) + 1 - kx)
        y0, y1 = min(y0, int(ys.min()) - ky), max(y1, int(ys.max()) + 1 - ky)
    cut = (max(ROOM[0], -x0 + EDGE), max(ROOM[1], x1 + EDGE), max(ROOM[2], -y0 + EDGE), max(ROOM[3], y1 + EDGE))
    rows_i = np.arange(h)[:, None] + 0.5

    def close(word, t, times=TIMES):
        """The cut about his place, and at its left a rail with the collar's line (gold) and his place (grey): never on the picture."""
        kx, ky, per = place[t]
        bx = (kx - cut[0], ky - cut[2], kx + cut[1], ky + cut[3])
        if bx[0] < 0 or bx[1] < 0 or bx[2] > w or bx[3] > h:
            S.die(f'tick {t}: the cut about the knight runs past the window')
        c = pics[word, t][bx[1]:bx[3], bx[0]:bx[2]].astype(np.uint8)
        if times > 1:
            c = np.repeat(np.repeat(c, times, axis=0), times, axis=1)
        rail = np.empty((c.shape[0], RAIL, 3), dtype=np.uint8)
        rail[:] = S.BG
        yc, yp = round((cut[2] + true[t][1] - ky - up_l * per) * times), round((cut[2] + true[t][1] - ky) * times)
        rail[max(yc - 1, 0):yc + 1, :RAIL - 3] = GOLD
        rail[max(yp - 1, 0):yp + 1, 4:RAIL - 3] = S.DIM_INK
        return np.concatenate([rail, c], axis=1)

    # THE PLACE IS CHECKED ON THE DRAWN PICTURE FIRST (a clause that can fail): the BEFORE's highest pixel over his place, at the highest of
    # its run, against the figure the painter's own test gave for the same painter (tests/world/effects/heal-points.test.ts, its red line, in L).
    top_px = round(max(float(true[t][1] - np.nonzero(heal['before', t])[0].min()) for t in run), 1)
    want_px = a.before_top_l * place[run[0]][2]
    if abs(top_px - want_px) > PLACE_PX:
        S.die(f'the BEFORE\'s highest pixel stands {top_px} px over his place, the test\'s figure says {want_px:.2f}: more than {PLACE_PX} px apart: the place is not his place on the picture')
    off = round(max(max(abs(true[t][0] - other[t][0]), abs(true[t][1] - other[t][1])) for t in run), 2)
    # AND BY HIS OWN DRAWN PIXELS (clause 5; the prober's word of Dec 12, 2026: a figure of the painter's geometry proves nothing of where HE is drawn)
    drawn = his_drawn_place(shade, ticks, run, true, other)

    cells = []
    for t in run:
        kx, ky, per = place[t]
        ty = true[t][1]
        line = ty - up_l * per                # the collar's line on the still, in rows from the top
        cell = {'tick': t, 'knightPlacePx': [round(true[t][0], 2), round(ty, 2)], 'theFactsRoundedPlaceByTheStatesViewPx': list(other[t]), 'pxPerL': per, 'collarOverHisPlacePx': round(up_l * per, 2)}
        if not (pics['before', t] != pics['after', t]).any():
            S.die(f'tick {t}: BEFORE and AFTER are equal pixel for pixel')
        cell['pxThatDifferBeforeAndAfter'] = int((pics['before', t] != pics['after', t]).any(axis=2).sum())
        for word in ('before', 'after'):
            g = heal[word, t]
            ys, xs = np.nonzero(g)
            if xs.min() < kx - cut[0] or ys.min() < ky - cut[2] or xs.max() + 1 > kx + cut[1] or ys.max() + 1 > ky + cut[3]:
                S.die(f'tick {t}: pixels of the {word}\'s heal lie outside the cut shown')
            total = float(g.sum())
            over = g[:int(np.floor(line))]    # the rows that lie wholly over the collar's line
            middle = ty - float((g * rows_i).sum() / total)
            cell[word] = {'pxOfTheHeal': int((g > 0).sum()), 'highestPxOverHisPlace': round(float(ty - ys.min()), 1), 'lowestPxOverHisPlace': round(float(ty - (ys.max() + 1)), 1),
                          'pxOverTheCollar': int((over > 0).sum()), 'shareOfItOverTheCollar': round(float(over.sum() / total), 4),
                          'middleOverHisPlacePx': round(middle, 2)}
        if cell['after']['pxOverTheCollar'] != 0:
            S.die(f'tick {t}: {cell["after"]["pxOverTheCollar"]} px of the AFTER\'s heal stand over the collar\'s line (its highest {cell["after"]["highestPxOverHisPlace"]} px over his place, the collar {cell["collarOverHisPlacePx"]})')
        S.differ([('before', close('before', t)), ('after', close('after', t))], f'the closes of tick {t}')
        cells.append(cell)
    for t in quiet:
        if (pics['before', t] != pics['none', t]).any() or (pics['after', t] != pics['none', t]).any():
            S.die(f'tick {t}: not of the run and not equal pixel for pixel in the three')
    if not any(c['before']['pxOverTheCollar'] > 0 for c in cells):
        S.die('no pixel of the BEFORE\'s heal stands over the collar\'s line at any tick: the fault is not on these stills')
    worst = max(cells, key=lambda c: c['before']['pxOverTheCollar'])
    tw = worst['tick']
    kx, ky, per = place[tw]
    wx0, wx1 = max(0, kx - 420), min(w, kx + 420)
    wy0, wy1 = max(0, ky - 300), min(h, ky + 180)
    whole = lambda word: pics[word, tw][wy0:wy1, wx0:wx1].astype(np.uint8)   # noqa: E731
    S.differ([('before', whole('before')), ('after', whole('after'))], 'the window\'s cut')
    cw, chh = cut[0] + cut[1], cut[2] + cut[3]
    by = {c['tick']: c for c in cells}
    say = lambda word, t: f'tick {t} ({t - first + 1} of {len(run)}): highest {by[t][word]["highestPxOverHisPlace"]} px, {by[t][word]["pxOverTheCollar"]} px over the collar'   # noqa: E731
    name_of = lambda hd: (hd['painterOf'][:8] if hd['painterOf'] else f'a trial ({hd["trial"]})')   # noqa: E731
    rows = [(f'WHAT A PLAYER SEES, the window\'s own size (100 percent), tick {tw}, where the BEFORE stands furthest over his collar ({worst["before"]["pxOverTheCollar"]} px over the line): BEFORE on the left, AFTER on the right, '
             f'the same moment of the same ride. A cut of {wx1 - wx0}x{wy1 - wy0} px of the {w}x{h} window about the knight.',
             [(f'BEFORE ({name_of(heads["before"])}), tick {tw}', whole('before')), (f'AFTER ({name_of(heads["after"])}), tick {tw}', whole('after'))])]
    for k in range(0, len(run), BAND):
        part = run[k:k + BAND]
        rows.append((f'BEFORE ({name_of(heads["before"])}): EVERY TICK, ticks {part[0]} to {part[-1]}; {cw}x{chh} px of the still about his place, each pixel drawn {TIMES} times. In the rail at each cell\'s left: the gold mark is the line of his collar, '
                     'the grey mark his place. Under each: the heal\'s highest pixel over his place and its pixels over the collar\'s line.', [(say('before', t), close('before', t)) for t in part]))
        rows.append((f'AFTER ({name_of(heads["after"])}): the same ticks of the same ride.', [(say('after', t), close('after', t)) for t in part]))
    half = (len(run) + 1) // 2
    rows.append((f'THE SAME {len(run)} TICKS AT THE WINDOW\'S OWN SIZE (100 percent), AFTER; ticks {run[0]} to {run[half - 1]}, then {run[half]} to {run[-1]}.', [(str(t), close('after', t, 1)) for t in run[:half]]))
    rows.append(('', [(str(t), close('after', t, 1)) for t in run[half:]]))
    c0 = cells[0]
    made = {word: (H.made_when(heads[word]['painterOf']) if heads[word]['painterOf'] else 'not committed') for word in heads}
    over_b = ', '.join(str(c['before']['pxOverTheCollar']) for c in cells)
    high_b = ', '.join(str(c['before']['highestPxOverHisPlace']) for c in cells)
    high_a = ', '.join(str(c['after']['highestPxOverHisPlace']) for c in cells)
    low_a = min(c['after']['lowestPxOverHisPlace'] for c in cells)
    head = [
        f'WHAT IT IS: the knight is healed; the game lays a heal on him: green motes that rise on his body and his horse and four-pointed green glints beside them (src/world/effects/rings.ts). THE FAULT (row O2821): the middle of each piece '
        f'was held under his collar, its upper points were not, and they crossed his helm. THE CURE: where a piece is born and how far it rises, so that the UPPER EDGE of every piece stands at or under the collar; no piece smaller, none dropped. '
        f'The stills: the dev page\'s own first ride of Borderland Keep level 1 (seed {seed}, {WINDOW_WORDS[window]}\'s window {w}x{h}, {c0["pxPerL"]:.2f} px a L, the pack as it stands on main {a.main[:8]}; NOT a stored ride, NOT the build), '
        f'every tick from {ticks[0]} to {ticks[-1]}, three times: BEFORE (the painter of {name_of(heads["before"])}, made {made["before"]}), AFTER (the painter of {name_of(heads["after"])}, made {made["after"]}) and with the heal painted by nothing '
        f'(the page\'s --mute heal; not shown). EVERY TICK OF THE HEAL IS ON THIS LEAF, in order; it is no film: how it reads at speed is NOT SEEN here. The other windows are NOT on this leaf.',
        f'PROVED by the script before this leaf was written, MEASURED ON THE STILLS THEMSELVES: ' + ('of src/ the painter alone differs between the two commits; ' if moved else 'A LOOK: a painter of no commit is on it; ')
        + f'three sets of one ride (tick for tick the knight at the same pixel, the bodies as many). THE HEAL is what differs from the still with the heal muted: it is drawn on ticks {first} to {last}, ONE RUN of {len(run)} ticks, the same in the two; '
        f'on the ticks {", ".join(str(t) for t in quiet)} the three stills ARE equal pixel for pixel (not shown); at EVERY tick of the run BEFORE and AFTER are NOT equal pixel for pixel ({min(c["pxThatDifferBeforeAndAfter"] for c in cells)} px differ at the least), '
        f'and every pixel of either heal lies inside the cut shown. THE PLACE: his collar\'s line stands {c0["collarOverHisPlacePx"]} px over his place (the rig\'s own, {up_l:.4f} L). HIS PLACE is the one the scene lists by the camera of that '
        f'picture, unrounded (STATED by the scene), and CHECKED ON THE DRAWN PICTURE: by it the BEFORE\'s highest pixel stands {top_px} px over him, the painter\'s own test said {want_px:.1f} ({a.before_top_l:.4f} L): {abs(top_px - want_px):.1f} px apart '
        f'(within {PLACE_PX} wanted). The facts\' other place of him (rounded, by the state\'s view of the tick) lies up to {off} px off it and is NOT used. '
        f'AND BY HIS OWN DRAWN PIXELS: a fourth set holds the heal muted and his painter painting nothing; what differs from the muted still is he alone; the middle of his contact shadow (which his painter lays by its centre at his place) '
        f'was found at each of the {drawn["ticksOfTheRunRead"]} ticks by sliding the shadow\'s own drawn picture of tick {drawn["patternTick"]} over it: it lies {drawn["farthestFromTheListsPlacePxInTheRun"]} px from the list\'s place at the farthest '
        f'(within {PLACE_PX} wanted) and {drawn["nearestToTheFactsRoundedPlacePxInTheRun"]} px from the facts\' rounded place at the nearest. '
        f'AFTER: at every tick NO pixel of the heal stands over that line (0 wanted, 0 measured at each of the {len(run)} ticks); its highest pixel over his place, tick by tick: {high_a}; its lowest stands {low_a} px over his place at the least. '
        f'BEFORE: the heal\'s pixels over the line, tick by tick: {over_b}; its highest pixel over his place: {high_b}.',
        S.LINE,
        H.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. NO POINT OF A HEAL OVER HIS COLLAR: EVERY TICK OF ONE HEAL, BEFORE AND AFTER, a working look (the keeper\'s row O2821)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    if a.look:
        n = 1
        while (ROOT / WORK / 'leaves' / f'look-{n}').exists():
            n += 1
        S.OUT = ROOT / WORK / 'leaves' / f'look-{n}'
    else:
        S.OUT = HERE / 'proof'
    record = S.OUT / f'heal-points-{window}.measures.json'
    if record.exists():
        S.die(f'{record} stands: a record of a leaf is not written over')
    name, size = S.save(im, f'Dusk Knight - No point of a heal over his collar, every tick of one heal, BEFORE and AFTER, Borderland Keep level 1 from tick {first}, {WINDOW_WORDS[window]}, '
                            f'the painters of {name_of(heads["before"])} and {name_of(heads["after"])} - main {a.main[:8]}')
    out = {'window': window, 'main': a.main, 'before': heads['before'], 'after': heads['after'], 'withTheHealMuted': heads['none'], 'filesOfSrcThatDiffer': moved, 'seed': seed,
           'collarOverHisPlaceL': round(up_l, 4), 'cutAboutHisPlacePx': cut,
           'hisPlace': {'by': 'the scene\'s list by the camera of the picture (dev.ts shapesListed, "the knight"), unrounded', 'beforesHighestPxOverIt': top_px, 'theTestsFigureL': a.before_top_l,
                        'theTestsFigurePx': round(want_px, 2), 'apartPx': round(abs(top_px - want_px), 2), 'withinPxWanted': PLACE_PX, 'theFactsRoundedPlaceLiesOffItByUpToPx': off, 'byHisOwnDrawnPixels': drawn},
           'withTheHealMutedAndHisPainterPaintingNothing': heads['hidden'], 'firstTickOfTheHeal': first, 'lastTickOfTheHeal': last, 'ticksEqualPixelForPixelInTheThree': quiet,
           'ticks': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    record.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'first': first, 'last': last, 'quiet': quiet, 'cut': cut, 'collarPx': c0['collarOverHisPlacePx'], 'beforeOver': over_b, 'beforeHighest': high_b, 'afterHighest': high_a, 'afterLowest': low_a, 'leaf': out['leaf']}))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='hand', required=True)
    s = sub.add_parser('stills')
    s.add_argument('folder')
    s.add_argument('--painter')
    s.add_argument('--trial')
    s.add_argument('--mute', action='store_true')
    s.add_argument('--hiderider', action='store_true')
    s.add_argument('--window', default='wide', choices=sorted(H.HEALS))
    t = sub.add_parser('sheet')
    t.add_argument('--before', required=True)
    t.add_argument('--after', required=True)
    t.add_argument('--none', required=True)
    t.add_argument('--hidden', required=True)
    t.add_argument('--main', required=True)
    t.add_argument('--faults', required=True)
    t.add_argument('--before-top-l', type=float, required=True)
    t.add_argument('--look', action='store_true')
    a = ap.parse_args()
    (make_stills if a.hand == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
