#!/usr/bin/env python3
"""
CAP: THE WILD HUNT'S MARK AND THE WAITING SNARE OF THE STORMWARD SNARES AT THE PLAN'S CAP, WHERE THEY ARE HARDEST
TO FIND: the mark in a crowd, the mark inside a foe's danger mark, the waiting snare inside a foe's danger mark on
the palest paving (the keeper's rows O2558 and O2589; picture CAP of the look sample's list). Both are ground
looks laid at the plan's most (`weapon_ground_alpha_max`, game-plan/BALANCE-weapons.md l.1211; the lead's fx29:
the cap stands). NOTHING OF THE GAME MOVES HERE: no file of src/, no take.

  python3 assets-src/fx-hunt/cap_states.py pick <scan.json> [...] --out out/work/cap/moments.json
  python3 assets-src/fx-hunt/cap_states.py sheet --dir cap --main <sha> [--look] [--faults "..."]

THE RIDES are of the real rules, the riders' own rider with the weapon as his starter, kept alive by the
contract's switch of a test (assets-src/fx-falcon/falcon_ride.mjs --weapon <id> --name <word> --level <LA1.x>
--window <w> --kept --dangers --until 14000): a replay and its scan (every shape of the weapon on every step, the
bodies about it and the foes' danger marks its middle lies in). NOT stored rides.
WHICH MOMENTS (`pick`; none is chosen by the eye). Of a step: no hand of cards over the field, the shape EDGE
lengths inside the view. THE MARK IN A CROWD: the tick on which a mark that stands whole (not yet in its fade:
hunt.ts, MARK.fadeLast, read by name) with no hazard over its middle has the most bodies within an eighth of
the view's height; of equals the first. INSIDE A DANGER MARK (the mark whole; the snare armed and waiting): the
unbroken run of ticks on which one shape's middle lies in one foe's danger mark that holds the most ticks alone
in its zone (see below); its MIDDLE tick and its LAST (a tell's paint stands fullest at its end); of equal runs the first. EVERY MOMENT IS ONE ON WHICH THE SHAPE
STANDS ALONE IN ITS ZONE: no other shape of the weapon (an arrow, a dive, another snare, a bolt) within CLEAR
lengths of the zone measured, so that what differs there from the twin is this look's alone, and the
knight's ground point further than RIDER lengths from that zone (his picture would cover the look); of a stay, the
tick alone in its zone nearest its middle, and its last such tick.
THE STILLS, on a clean tree of one commit, by the effects' dev page playing THAT replay as it was recorded
(src/world/effects/dev/still.mjs --replay <ride> --windows <w> --tick <t> --more <t,...>), into
<dir>/<word>-<window>-with, and the same with `--muteshapes <weapon>` (the weapon's shapes painted by nothing)
into <dir>/<word>-<window>-without: the twin of the same ride and tick.

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS:
  1. the tree was clean when each set was made and src/ of this tree is that commit's (git);
  2. each pair is of one replay, window and tick, the twin alone names the muted look, the page draws the view
     at the scan's own px a length on that tick, and the knight stands where the scan puts him (his ground point
     to NEAR px where the still's record names it, else his picture to PICTURE px): the page's ride IS the scan's;
  3. the page drew no kind as a stand-in on either still (its own count: the pack was whole);
  4. the still with the look and its twin are NOT equal pixel for pixel inside the zone measured.
THE LOOK IS READ BACK FROM THE DRAWN PICTURE: it is the pixels of the ZONE (a disc about the place the scan states,
ZONE times the look's drawn radius: the mark's ring stands at MARK.over of its foe's circle, the trap within its own) in which the still differs from its twin. MEASURED there: its pixels; of
SECTORS equal slices about the stated place, those that hold one; the greatest and the mean change of a pixel
(the greatest channel, of 255); the pixels a fresh eye could find (changed by more than SEEN of 255); THE CAP ON
THE STILL by two bounds: (a) whatever lies over the paint, paint at the cap moves no channel by more than the cap
of 255 (the pixels moved further are counted, 0 wanted); (b) where nothing see-through lies over it, by no more
than the cap times its way from the twin's pixel to black or to white (counted too; passed under a see-through
glow, where the ground's colour is not the twin's pixel, so no proof of a fault by itself); THE PLACE: of the
mark, the distance of its ring's pixels from the stated place against the stated radius, read within BAND of it
(what differs elsewhere in the zone is counted apart: the weapon's other paint); of the snare, the middle of the
box of what differs against the stated place (0 wanted); and the floor's lightness
under it on the twin (the mean of the three channels over the zone).
No number of the game is typed here: the cap is read by name from src/data/settings.json, the mark's picks from
src/world/effects/hunt.ts; CUT, ZONE, BAND, CLEAR, RIDER, SEEN, SECTORS, TIMES and EDGE are the sheet's own frame.
"""
import argparse
import json
import math
import re
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-stone'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402

CLEAR = 0.0     # PICK, lengths: no other shape of the weapon nearer the zone than this (0: its rules' shape stays out of the zone itself)
EDGE = 1.5      # PICK, lengths: the shape stands this far inside the view on a moment (the cut is whole)
CUT = 240       # PICK, px: the cell at the window's own size, about the stated place
ZONE = {'the_wild_hunt': 1.3, 'stormward_snares': 1.15}   # PICK: the disc measured, times the look's drawn radius (the ring's whole line; the trap within its circle)
RIDER = 1.5     # PICK, lengths: the knight's ground point stands further than this from the zone (his picture stands up from it and would cover the look)
BAND = 0.1      # PICK, lengths: the mark's ring is read within this of its stated radius (wider than its line; what differs elsewhere in the zone is the weapon's other paint: an arrow's trace, a hit's spark, which are no ground effect and not under the cap)
SEEN = 12       # PICK, of 255: a pixel a fresh eye could find (the Stormward sheet's own, stormward_sheet.py)
SECTORS = 36
NEAR = 0.2      # px: the knight's ground point on the still's record against the scan's
PICTURE = 9     # px: the knight's picture against the scan's ground point, where the still names the picture alone
TIMES = 3       # the zone drawn that many times the window's size, not smoothed
WINDOWS = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
LEVELS = {'LA1.2': 'Borderland Keep level 2', 'LA1.5': 'Borderland Keep level 5 (the palest paving)'}
STATES = {'crowd': 'THE MARK IN A CROWD', 'mark-mid': "THE MARK INSIDE A FOE'S DANGER MARK, the middle of its stay", 'mark-last': "THE MARK INSIDE A FOE'S DANGER MARK, the last tick of its stay",
          'snare-mid': "THE WAITING SNARE INSIDE A FOE'S DANGER MARK, the middle of its stay", 'snare-last': "THE WAITING SNARE INSIDE A FOE'S DANGER MARK, the last tick of its stay"}


def mark_picks():
    src = (ROOT / 'src/world/effects/hunt.ts').read_text()
    block = src[src.index('export const MARK = {'):]
    over = float(re.search(r'\n\s*over:\s*([0-9.]+)', block).group(1))
    m = re.search(r'fadeLast:\s*([0-9.]+)\s*/\s*([0-9.]+)', block)
    if not m:
        S.die('MARK.fadeLast is not a share a / b in src/world/effects/hunt.ts any more')
    return over, float(m.group(1)) / float(m.group(2))


def gap_to(o, x, y):
    """The least distance from a point to another shape of the weapon as the rules hold it (a circle, or a capsule by its two ends)."""
    if o['kind'] == 'capsule':
        ax, ay, bx, by = o['x0'], o['y0'], o['x1'], o['y1']
        dx, dy = bx - ax, by - ay
        q = 0 if dx == 0 and dy == 0 else max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
        return math.hypot(x - ax - q * dx, y - ay - q * dy) - o['r']
    if o['kind'] != 'circle':
        S.die(f'a shape of the kind {o["kind"]}: this script reads circles and capsules alone')
    return math.hypot(x - o['x'], y - o['y']) - o['r']


def im_width(rows):
    # the leaf's width as fx-pyre/sheet.py lays it (its pad 22, its gap 14, its least 1100)
    return max(max(sum(p.shape[1] for _, p in pics) + 14 * (len(pics) - 1) for _, pics in rows), 1100) + 44


def pick(paths, out):
    over, fade_share = mark_picks()
    moments = []
    for p in paths:
        s = json.load(open(p))
        weapon, hunt = s['weapon'], s['weapon'] == 'the_wild_hunt'
        steps = {}
        for l in s['lines']:
            if l['overlay'] is None and l['phase'] == 'live':
                steps.setdefault(l['tick'], l)
        best, stays, clear = None, defaultdict(list), set()
        for t in sorted(steps):
            l = steps[t]
            v = l['view']
            for sh in l['shapes']:
                if hunt != (sh.get('what') == 'mark') or (not hunt and (sh.get('what') is not None or sh['phase'] != 'armed')):
                    continue
                if abs(sh['x'] - v['x']) > v['w'] / 2 - EDGE or abs(sh['y'] - v['y']) > v['h'] / 2 - EDGE:
                    continue
                if hunt and sh['until'] - t + 1 <= round((sh['until'] - sh['from'] + 1) * fade_share):
                    continue   # in its fade: not the whole mark
                # ALONE IN ITS ZONE: no other shape of the weapon (an arrow, a dive, another snare, a bolt) reaches within CLEAR lengths of the
                # zone measured, so that what differs there from the twin is this look's alone; and the knight's ground point further than RIDER from it
                reach = sh['r'] * (over if hunt else 1) * ZONE[weapon] + CLEAR
                if all(gap_to(o, sh['x'], sh['y']) > reach for o in l['shapes'] if o['id'] != sh['id']) and math.hypot(l['x'] - sh['x'], l['y'] - sh['y']) > reach + RIDER:
                    clear.add((sh['id'], t))
                    if hunt and sh['under'] == 0 and (best is None or len(sh['gaps']) > best[0]):
                        best = (len(sh['gaps']), t, sh['id'])
                for m in sh['marks']:
                    stays[(sh['id'], m['id'], m['attack'], m['mark'])].append(t)
        runs = []
        for key, ticks in stays.items():
            run = [ticks[0]]
            for t in ticks[1:]:
                if t == run[-1] + 1:
                    run.append(t)
                else:
                    runs.append((key, run))
                    run = [t]
            runs.append((key, run))
        runs = [(key, run, [t for t in run if (key[0], t) in clear]) for key, run in runs]
        runs = [r for r in runs if r[2]]
        runs.sort(key=lambda kr: (-len(kr[2]), kr[1][0]))
        chosen = []
        if hunt:
            if best is None:
                S.die(f'{p}: no whole mark alone in its zone with no hazard over it stands inside the view')
            chosen.append(('crowd', best[1], best[2], {'bodiesWithinAnEighthOfTheViewsHeight': best[0]}))
        if not runs:
            S.die(f'{p}: no {"mark" if hunt else "armed snare"} of this ride lies inside a foe\'s danger mark alone in its zone')
        (sid, did, attack, kind), run, free = runs[0]
        word = 'mark' if hunt else 'snare'
        middle = run[len(run) // 2]
        for name, t in ((f'{word}-mid', min(free, key=lambda x: (abs(x - middle), x))), (f'{word}-last', free[-1])):
            chosen.append((name, t, sid, {'dangerMark': {'id': did, 'attack': attack, 'kind': kind}, 'theStay': [run[0], run[-1]], 'ticksOfIt': len(run), 'ticksOfItAloneInItsZone': len(free)}))
        for name, t, sid, more in chosen:
            l = steps[t]
            v = l['view']
            sh = next(x for x in l['shapes'] if x['id'] == sid)
            moments.append({'state': name, 'weapon': weapon, 'level': s['level'], 'window': s['window'], 'seed': s['seed'], 'scan': str(p), 'replay': str(p).replace('.scan.json', '.json'), 'tick': t, 'step': l['step'],
                            'shape': {'id': sid, 'x': sh['x'], 'y': sh['y'], 'r': sh['r'], 'from': sh['from'], 'until': sh['until']}, 'drawnRadiusL': sh['r'] * (over if hunt else 1), 'view': v,
                            'knight': {'x': l['x'], 'y': l['y']}, 'bodiesNear': len(sh['gaps']), 'dangerMarksOverIt': [m['attack'] for m in sh['marks']], **more})
    Path(out).write_text(json.dumps(moments, indent=1) + '\n')
    for m in moments:
        print(m['weapon'], m['level'], m['window'], m['state'], 'tick', m['tick'], 'bodies', m['bodiesNear'], m['dangerMarksOverIt'], m.get('theStay'))


def sheet(a):
    folder = S.WORK / a.dir
    moments = json.load(open(folder / 'moments.json'))
    cap = float(S.setting('weapon_ground_alpha_max'))
    heads, cells, shown = set(), [], {}
    for m in moments:
        word = 'hunt' if m['weapon'] == 'the_wild_hunt' else 'stormward'
        pics, facts = {}, {}
        for side in ('with', 'without'):
            d = folder / f'{word}-{m["window"]}-{side}'
            hd = json.load(open(d / 'HEAD.json'))
            if hd.get('trackedOrNewFilesChanged') != 0:
                S.die(f'{d.name}: the tree was not clean when the stills were made')
            heads.add(hd['commit'])
            book = None
            for fp in sorted(d.glob('FACTS-t*.json')):
                fj = json.load(open(fp))
                for st in fj['stills']:
                    if st['tick'] == m['tick'] and st['mode'] == 'painted' and st['window'] == m['window']:
                        book = (fj, st)
            if book is None:
                S.die(f'{d.name}: no painted still of tick {m["tick"]}')
            fj, st = book
            if st['counts']['standIns'] != 0:
                S.die(f'{d.name}, tick {m["tick"]}: the page drew {st["counts"]["standIns"]} kinds as stand-ins: the pack was not whole under it, the still is not the game\'s look')
            if fj.get('replay') != m['replay'] or not str(fj['rideAs'].get(m['window'], '')).startswith('as recorded'):
                S.die(f'{d.name}: the still is not of the replay {m["replay"]} as it was recorded')
            muted = (st.get('mutedShapes') or {}).get('looks') or []
            if (side == 'without') != (muted == [m['weapon']]):
                S.die(f'{d.name}, tick {m["tick"]}: the muted looks are {muted}')
            facts[side] = st
            pics[side] = np.asarray(Image.open(ROOT / st['file']).convert('RGB')).astype(np.int16)
        st = facts['with']
        if abs(st['pxPerL'] - facts['without']['pxPerL']) > 1e-9:
            S.die(f'tick {m["tick"]}: the pair is not of one view')
        k, v = st['pxPerL'], m['view']
        if abs(k - st['width'] / v['w']) > 0.01:
            S.die(f'tick {m["tick"]}: the page draws {k:.3f} px a L and the scan\'s view says {st["width"] / v["w"]:.3f}')
        place = lambda x, y: ((x - v['x'] + v['w'] / 2) * k, (y - v['y'] + v['h'] / 2) * k)   # noqa: E731
        kx, ky = place(m['knight']['x'], m['knight']['y'])
        # the page's own record of the ride: where a still names the knight's ground point (`riderAt`, the stills of --more) it is the scan's to
        # NEAR px; the still of --tick names his PICTURE alone (it leans and bobs about his ground point), held to PICTURE px of the scan's place
        at = st.get('riderAt')
        if at is not None:
            if math.hypot(at['px'] - kx, at['py'] - ky) > NEAR:
                S.die(f'tick {m["tick"]}, {m["window"]}: the knight stands at {at["px"]:.1f}, {at["py"]:.1f} px by the still\'s record and {kx:.1f}, {ky:.1f} by the scan: not one ride')
        elif math.hypot(st['knight'][0]['px'] - kx, st['knight'][0]['py'] - ky) > PICTURE:
            S.die(f'tick {m["tick"]}, {m["window"]}: the knight\'s picture stands {st["knight"][0]["px"]}, {st["knight"][0]["py"]} px and the scan puts him at {kx:.1f}, {ky:.1f}: not one ride')
        proof = 'the ground point' if at is not None else 'the picture'
        gx, gy = place(m['shape']['x'], m['shape']['y'])
        rad = m['drawnRadiusL'] * k
        zone = rad * ZONE[m['weapon']]
        h, w = pics['with'].shape[:2]
        yy, xx = np.mgrid[0:h, 0:w]
        disc = (xx + 0.5 - gx) ** 2 + (yy + 0.5 - gy) ** 2 <= zone ** 2
        wi, wo = pics['with'], pics['without']
        ch = np.abs(wi - wo)
        d = ch.max(axis=2)
        dist = np.sqrt((xx + 0.5 - gx) ** 2 + (yy + 0.5 - gy) ** 2)
        ring = m['weapon'] == 'the_wild_hunt'
        look = disc & (np.abs(dist - rad) <= BAND * k) if ring else disc
        other = int(((d > 0) & disc & ~look).sum())
        dz = np.where(look, d, 0)
        if not dz.any():
            S.die(f'{m["weapon"]}, {m["window"]}, tick {m["tick"]}: the still with the look equals its twin pixel for pixel where the look is read')
        ys, xs = np.nonzero(dz)
        box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        seen = {int(((math.atan2(y + 0.5 - gy, x + 0.5 - gx) + math.pi) / (2 * math.pi)) * SECTORS) % SECTORS for x, y in zip(xs.tolist(), ys.tolist())}
        room = np.maximum(wo, 255 - wo).astype(float)
        over_cap = (ch > cap * room + 1.0).any(axis=2) & look
        share = float((ch / room).max(axis=2)[look].max())
        strong = dist[dz > SEEN] if (dz > SEEN).any() else dist[dz > 0]
        radius = {'statedPx': round(rad, 1), 'meanPx': round(float(strong.mean()), 1), 'leastPx': round(float(strong.min()), 1), 'mostPx': round(float(strong.max()), 1)} if ring else None
        cut = (round(gx) - CUT // 2, round(gy) - CUT // 2, round(gx) - CUT // 2 + CUT, round(gy) - CUT // 2 + CUT)
        near = (math.floor(gx - zone) - 4, math.floor(gy - zone) - 4, math.ceil(gx + zone) + 4, math.ceil(gy + zone) + 4)
        for c in (cut, near):
            if c[0] < 0 or c[1] < 0 or c[2] > w or c[3] > h:
                S.die(f'tick {m["tick"]}, {m["window"]}: a cut runs past the window')
        key = (m['window'], m['state'])
        diff = np.where(dz[near[1]:near[3], near[0]:near[2], None] > SEEN, 255, np.where(dz[near[1]:near[3], near[0]:near[2], None] > 0, 110, 0)).astype(np.uint8).repeat(3, axis=2)
        shown[key] = (wi, wo, cut, near, diff)
        cells.append({'state': m['state'], 'weapon': m['weapon'], 'level': m['level'], 'window': m['window'], 'tick': m['tick'], 'bodiesNear': m['bodiesNear'], 'dangerMarksOverIt': m['dangerMarksOverIt'],
                      'oneRideProvedBy': proof, 'statedPlacePx': [round(gx, 1), round(gy, 1)], 'drawnRadiusPx': round(rad, 1), 'zoneRadiusPx': round(zone, 1), 'pxPerL': k,
                      'pxThatDiffer': int(len(xs)), 'pxChangedMoreThanSEEN': int((dz > SEEN).sum()), 'sectorsThatHoldOne': len(seen), 'ofSectors': SECTORS,
                      'greatestChangeOf255': int(dz.max()), 'meanChangeOf255': round(float(dz[dz > 0].mean()), 1), 'pxOverTheCapTimes255': int((dz > cap * 255 + 1.0).sum()), 'pxOverTheCapsBound': int(over_cap.sum()), 'greatestShareOfTheWay': round(share, 3),
                      'pxThatDifferInTheZoneOutsideTheRingsBand': other if ring else None, 'ringRadius': radius, 'boxPx': [box[2] - box[0], box[3] - box[1]], 'offsetFromTheStatedPlacePx': [round((box[0] + box[2]) / 2 - gx, 1), round((box[1] + box[3]) / 2 - gy, 1)],
                      'floorLightnessOnTheTwin': round(float(wo[disc].mean()), 1), 'sha256': {'with': st['sha256'], 'without': facts['without']['sha256']}})
    if len(heads) != 1:
        S.die(f'the stills are of more than one commit: {sorted(heads)}')
    head_sha = heads.pop()
    if R.git('diff', '--quiet', head_sha, '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {head_sha[:8]}')

    def close(key, i, which):
        box = shown[key][2 if which == 'cut' else 3]
        c = shown[key][i][box[1]:box[3], box[0]:box[2]].astype(np.uint8)
        return c if which == 'cut' else np.repeat(np.repeat(c, TIMES, axis=0), TIMES, axis=1)

    by = {(c['window'], c['state']): c for c in cells}
    rows = []
    for win, wname in WINDOWS.items():
        keys = [(win, s) for s in STATES if (win, s) in by]
        if not keys:
            continue
        for key in keys:
            S.differ([('with', close(key, 0, 'near')), ('without', close(key, 1, 'near'))], f'the close cuts of {key}')
        S.differ([(f'{k1}', close(k1, 0, 'cut')) for k1 in keys], f'the cuts of {wname}')
        say = lambda key: f'{STATES[key[1]]}: {LEVELS[by[key]["level"]]}, tick {by[key]["tick"]}; {by[key]["bodiesNear"]} bodies near' + (f'; inside the mark of {", ".join(by[key]["dangerMarksOverIt"])}' if by[key]['dangerMarksOverIt'] else '')   # noqa: E731
        where = lambda c: (f'tick {c["tick"]}: the ring\'s line stands {c["ringRadius"]["leastPx"]} to {c["ringRadius"]["mostPx"]} px from the stated place, {c["ringRadius"]["meanPx"]} at the mean ({c["ringRadius"]["statedPx"]} stated; {c["ringRadius"]["meanPx"] - c["ringRadius"]["statedPx"]:+.1f}, 0 wanted); {c["pxThatDifferInTheZoneOutsideTheRingsBand"]} px more differ in the zone off the ring: the weapon\'s other paint' if c['ringRadius']   # noqa: E731
                           else f'tick {c["tick"]}: the middle of what differs {c["offsetFromTheStatedPlacePx"][0]:+.1f} px across, {c["offsetFromTheStatedPlacePx"][1]:+.1f} px down from the stated place (0 wanted)')
        note = lambda key: (f'{by[key]["pxThatDiffer"]} px differ, {by[key]["pxChangedMoreThanSEEN"]} of them by more than {SEEN} of 255; the greatest {by[key]["greatestChangeOf255"]}, the mean {by[key]["meanChangeOf255"]}; '   # noqa: E731
                            f'in {by[key]["sectorsThatHoldOne"]} of {SECTORS} slices of the round; the floor\'s lightness {by[key]["floorLightnessOnTheTwin"]:.0f} of 255')
        rows += [(f'{wname.upper()}: WHAT A PLAYER SEES, the window\'s own size (100 percent), {CUT}x{CUT} px about the place the rules state. THE GAME AS IT IS.', [(say(key), close(key, 0, 'cut')) for key in keys]),
                 (f'{wname.upper()}: THE SAME TICKS WITHOUT THE WEAPON\'S LOOK (the dev page paints its shapes by nothing).', [(f'tick {by[key]["tick"]}', close(key, 1, 'cut')) for key in keys]),
                 (f'{wname.upper()}: THE ZONE MEASURED, {TIMES} times the window\'s size, NOT smoothed. WITH the look.', [(note(key), close(key, 0, 'near')) for key in keys]),
                 (f'{wname.upper()}: THE SAME, WITHOUT.', [(f'tick {by[key]["tick"]}', close(key, 1, 'near')) for key in keys]),
                 (f'{wname.upper()}: WHERE THE TWO DIFFER inside the zone, {TIMES} times: white = changed by more than {SEEN} of 255, grey = changed by less, black = equal (or outside the zone).',
                  [(where(by[key]), np.repeat(np.repeat(shown[key][4], TIMES, axis=0), TIMES, axis=1)) for key in keys])]
    made = R.made_when(head_sha)
    worst = max(cells, key=lambda c: c['greatestShareOfTheWay'])
    head = [
        'WHAT IT IS: two ground looks laid at the plan\'s most for a weapon\'s ground effect '
        f'(`weapon_ground_alpha_max`, {cap:g} by name; game-plan/BALANCE-weapons.md l.1211; the lead ruled the cap to stand), shown where each is hardest to find: the Wild Hunt\'s mark (a ring of four arcs at the feet of the foe a falcon marked) '
        'in a crowd and inside a foe\'s danger mark; the waiting snare of the Stormward Snares inside a foe\'s danger mark on the palest paving (the keeper\'s rows O2558 and O2589). '
        f'The rides: the real rules, the riders\' own rider with the weapon as his starter, kept alive by the contract\'s switch of a test, seed {moments[0]["seed"]}; NOT stored rides. The moments are picked by the script from the rules\' own list, none by the eye. '
        f'The stills: the effects\' dev page playing each replay as recorded, of {head_sha[:8]} over main {a.main[:8]} (made {made}), the pack as it stands on that main; the twin is the same ride and tick with the weapon\'s shapes painted by nothing. '
        'Stills, no film; the iPad and the sideways phone are NOT on this leaf.',
        'MEASURED on the stills themselves (the look = the pixels of the zone in which the still differs from its twin; read back from the drawn picture, not from the state): '
        + '; '.join(f'{WINDOWS[c["window"]]}, {STATES[c["state"]].lower()} (tick {c["tick"]}): {c["pxThatDiffer"]} px, {c["pxChangedMoreThanSEEN"]} by more than {SEEN} of 255, the greatest {c["greatestChangeOf255"]}, in {c["sectorsThatHoldOne"]} of {SECTORS} slices, '
                    + (f'the ring {c["ringRadius"]["meanPx"]} px from the stated place at the mean, {c["ringRadius"]["statedPx"]} stated ({c["ringRadius"]["meanPx"] - c["ringRadius"]["statedPx"]:+.1f}, 0 wanted), {c["pxThatDifferInTheZoneOutsideTheRingsBand"]} px of the weapon\'s other paint off the ring left out' if c['ringRadius'] else f'{c["offsetFromTheStatedPlacePx"][0]:+.1f} and {c["offsetFromTheStatedPlacePx"][1]:+.1f} px from the stated place') for c in cells)
        + f'. THE CAP ON THE STILL, two bounds. (a) Whatever lies over the paint, paint at {cap:g} moves no channel by more than {cap:g} of 255 = {cap * 255:.1f}: pixels moved further: {sum(c["pxOverTheCapTimes255"] for c in cells)} in all (0 wanted); the greatest move {max(c["greatestChangeOf255"] for c in cells)}. '
        f'(b) Where NOTHING see-through lies over the paint it moves a channel by no more than {cap:g} of its way from the twin\'s pixel to black or to white: pixels moved further: {sum(c["pxOverTheCapsBound"] for c in cells)} in all ({", ".join(str(c["pxOverTheCapsBound"]) for c in cells)}, in the order above); '
        f'the greatest share of that way: {worst["greatestShareOfTheWay"]} ({WINDOWS[worst["window"]]}, tick {worst["tick"]}). Bound (b) is no proof of a fault where it is passed: paint under a see-through glow moves the pixel from the GROUND\'s colour, which the twin\'s pixel is not. '
        'Every pair differs; no two cuts of a window are equal.',
        S.LINE,
        R.GUARD,
    ]
    title = 'DUSK KNIGHT. THE WILD HUNT\'S MARK AND THE WAITING SNARE AT THE CAP: A CROWD, A DANGER MARK, THE PALEST PAVING. a working look (O2558, O2589)'
    if ImageDraw.Draw(Image.new('RGB', (8, 8))).textlength(title, font=S.label_font(21, True)) > im_width(rows) - 44:
        S.die('the title runs past the leaf')
    im = S.build_sheet(title, head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = folder / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - The Wild Hunts mark and the waiting Stormward snare at the plans cap, in a crowd and inside a danger mark, with and without, the computer and the upright phone, the page of {head_sha[:8]} - main {a.main[:8]}')
    out = {'main': a.main, 'page': head_sha, 'made': made, 'cap': cap, 'picks': {'EDGE': EDGE, 'CUT': CUT, 'ZONE': ZONE, 'BAND': BAND, 'CLEAR': CLEAR, 'RIDER': RIDER, 'SEEN': SEEN, 'SECTORS': SECTORS, 'TIMES': TIMES}, 'moments': moments, 'cells': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'cap-states-{head_sha[:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    for c in cells:
        print(c['window'], c['state'], c['tick'], c['pxThatDiffer'], c['pxChangedMoreThanSEEN'], c['greatestChangeOf255'], c['meanChangeOf255'], c['sectorsThatHoldOne'], c['pxOverTheCapsBound'], c['greatestShareOfTheWay'], c['ringRadius'] or c['offsetFromTheStatedPlacePx'], c['pxThatDifferInTheZoneOutsideTheRingsBand'], c['boxPx'], c['floorLightnessOnTheTwin'])
    print(json.dumps(out['leaf']))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('pick')
    p.add_argument('scans', nargs='+')
    p.add_argument('--out', required=True)
    s = sub.add_parser('sheet')
    s.add_argument('--dir', required=True)
    s.add_argument('--main', required=True)
    s.add_argument('--look', action='store_true')
    s.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    if a.cmd == 'pick':
        pick(a.scans, a.out)
    else:
        sheet(a)


if __name__ == '__main__':
    main()
