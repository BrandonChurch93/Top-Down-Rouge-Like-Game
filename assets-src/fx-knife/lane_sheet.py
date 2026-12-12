#!/usr/bin/env python3
"""
THE RUNNER'S KNIFE IN ITS LANE AS THE GAME DRAWS IT, EVERY TICK OF ONE FLIGHT, BEFORE AND AFTER
(src/world/effects/shots.ts: shotPainter, THROWN, KNIFE, knifeShot; game-plan/BALANCE-feel.md l.196 to l.207,
"The shot in flight"; the contract's WorldItem.by, src/contracts/world.ts). NO TAKE: the kept piece fx-knife/knife.

  the lead's word of Dec 11, 2026, 5:08 PM MT (fx133): "Your next (the enemy shots that are no quarrel, the Runners
  knives first): go on"; and of Dec 10, 2026, 10:17 PM MT (fx92): "no look that moves is listed for a round on stills
  alone; a strip of every step in motion ... goes with the head".

THREE PAGES, ONE RIDE, the dev page's own rider on the level of the Fox (--level 1.6, kept alive by the contract's test
switch; NOT a stored ride). Nothing is laid by the page: the Fox throws by the rules, the scene lists each knife as an
item of the kind `shot` with the word `by`, and the game's own painter lays it:
  AFTER   the head of the looks line;
  BEFORE  a LOCAL TRIAL, never pushed: that head with THROWN empty, so every shot is laid as before `by` was read
          (the Crossbowman's quarrel inside the arrow's two lines);
  NONE    a LOCAL TRIAL, never pushed: that head with the shot's painter laying nothing: the twin the missile's own
          paint is measured against. (The lane is the marks' and stays. The page's own switch --noshots is NOT that
          twin: it takes the knife's hazard out of the copy the scene is shown, and the lane, which is that hazard's
          own mark, goes with it; MEASURED Dec 11, 2026, between 5:23 PM and 5:28 PM MT: about 199,000 px of each flight still.)
On each page, the tree clean:
  node src/world/effects/dev/still.mjs --level 1.6 --windows wide --packed public/assets --out out/work/<dir>
       --bare --keepshots --keys <t>:knife@0+1+...+19      (from two ticks before the release to three after the last
       tick a knife is listed; the release found by `--level 1.6 --shotscan 0,36000`)
  and a HEAD.json beside the stills: {"commit": the page's, "trackedOrNewFilesChanged": 0, "made": ...}.
  python3 assets-src/fx-knife/lane_sheet.py --before <dir> --after <dir> --none <dir> --main <sha> [--look] [--faults "..."]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS:
  1. each page's tree was clean; AFTER's commit is the commit that last moved src/ of this tree; BEFORE and NONE each
     differ from it under src/ in src/world/effects/shots.ts alone (git);
  2. the three sets are one ride: tick for tick the knight, the bodies and the missiles as the scene lists them are
     equal; every missile listed is the Fox's by the scene's own word `by`, all of one radius;
  3. on the ticks no missile is listed the three stills are EQUAL PIXEL FOR PIXEL; on every tick one is listed BEFORE
     is NOT equal to AFTER and neither is equal to NONE; the ticks a knife is listed are one run, the card's strike time
     by the data (`sim_step_hz`) and the Runner's kit;
  4. THE PLACE AND THE SIZE of every knife that stands whole in the window and clear of the other two (their middles a
     figure's length apart or more), read on the DRAWN still against NONE: the dark line about the knife (paint that is
     darker than DARK) and the farthest paint ahead, turned into the knife's own way about the place the scene lists,
     lifted by `shot_flight_height_L`. The middle of the breadth off that place (0 wanted), the butt's end and the point
     against the frame's own length with the two lines, the breadth against the frame's with the two lines: each within
     ALLOW_PX, the point alone up to SHORT_PX short (its lines run out thinner than a pixel). A knife something of the
     picture is drawn over (there the still equals its twin on the knife's own middle line; SEEN on the first flick: the
     edge lines of a neighbouring lane, near the root) is counted and not measured;
  5. the knife is drawn no larger than its file (the pack's frame, public/assets/common/pack.json).
No number of the game is typed here: the height, the lines, the length's cap and the ticks a second are the data's by
name, the frame's size the pack's, the strike's time the kit's card's (src/data/attack-cards.json, by name).
"""
import argparse
import json
import math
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
FOX = 'enemy_la1_fox_plunder_rider'
FRAME = 'fx-knife/knife'
SHOTS = 'src/world/effects/shots.ts'
SEEN = 9          # a pixel is the missile's paint where a channel of it is this far from the twin's (of 255): the burst's own line (assets-src/fx-hatchet/burst_sheet.py)
DARK = 90         # ... and of the DARK line about it where its brightest channel is under this (the shadow on the lane and the bright line are not)
ALLOW_PX = 1.5    # the knife is turned and laid on a place that is no whole pixel: a line's edge is read to the pixel it covers half or more
SHORT_PX = 2.5    # THE POINT ALONE may stand this far SHORT (never long): the lines about a point run out in a sliver thinner than a pixel, and a code shape colours a pixel only where it holds the pixel's middle (STATED: my reading of the drawn edges, which are stepped, not smoothed)
ROOM = 3          # px beyond the figure a pixel may lie and still be read as that knife's (the shadow lies a flight's height under it and is not reached)
CLOSE = (76, 56)  # a close about one knife and its shadow, px of the still; drawn at 100 percent and TIMES
MOUTH = (100, 80)
TIMES = 3
SPINE = 2         # px each side of the knife's middle line that are read for something drawn over it


def pic(path):
    return np.asarray(Image.open(ROOT / path).convert('RGB')).astype(np.int16)


def page(folder):
    head = json.loads((S.WORK / folder / 'HEAD.json').read_text())
    if head['trackedOrNewFilesChanged'] != 0:
        S.die(f'{folder}: the tree was not clean when its stills were made')
    j = json.loads((S.WORK / folder / f'keys-{WINDOW}-bare.json').read_text())
    return head, j, sorted(j['stills'], key=lambda s: s['tick'])


def data(name):
    return json.loads((ROOT / 'src/data' / name).read_text())


def card_of_the_flick():
    """The Runner's Knife Flick as the data says it (src/data/attack-cards.json: the kit's card R2 of the Runner): its strike's seconds, by name."""
    found = [c for c in data('attack-cards.json')['cards'] if c.get('card') == 'R2' and c.get('set') == 'kit' and c.get('who') == 'Runner']
    if len(found) != 1 or 'strike_s' not in found[0]:
        S.die(f'src/data/attack-cards.json names the Runner\'s kit card R2 with a strike\'s time {len(found)} times: one is wanted')
    return found[0]


def cut(p, cx, cy, size, times=1):
    w, h = size
    x0, y0 = int(round(cx)) - w // 2, int(round(cy)) - h // 2
    if x0 < 0 or y0 < 0 or x0 + w > p.shape[1] or y0 + h > p.shape[0]:
        return None
    c = p[y0:y0 + h, x0:x0 + w].astype(np.uint8)
    return np.repeat(np.repeat(c, times, axis=0), times, axis=1) if times > 1 else c


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--before', required=True)
    ap.add_argument('--after', required=True)
    ap.add_argument('--none', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    ap.add_argument('--look', action='store_true')
    a = ap.parse_args()

    (hb, jb, sb), (ha, ja, sa), (hn, jn, sn) = page(a.before), page(a.after), page(a.none)
    commit = R.git('log', '-1', '--format=%H', '--', 'src').stdout.strip()
    if R.git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die('src/ of the tree is not the commit that last moved it: commit first, then the stills')
    if R.git('diff', '--quiet', commit, ha['commit'], '--', 'src').returncode != 0:
        S.die(f'AFTER ({ha["commit"][:8]}) is not src/ of this tree ({commit[:8]})')
    for word, h in (('BEFORE', hb), ('NONE', hn)):
        moved = R.git('diff', '--name-only', ha['commit'], h['commit'], '--', 'src').stdout.split()
        if moved != [SHOTS]:
            S.die(f'{word} ({h["commit"][:8]}) differs from AFTER under src/ in {moved}: {SHOTS} alone is wanted')
    if not (ja['seed'] == jb['seed'] == jn['seed']) or not ([s['tick'] for s in sa] == [s['tick'] for s in sb] == [s['tick'] for s in sn]):
        S.die('the three sets are not the same ticks of one seed')

    hz = S.setting('sim_step_hz')
    lift_l = S.setting('shot_flight_height_L')
    dark_l, bright_l = S.setting('shot_rim_dark_L'), S.setting('shot_rim_bright_L')
    card = card_of_the_flick()
    strike = max(1, round(card['strike_s'] * hz))
    pack = json.loads((ROOT / 'public/assets/common/pack.json').read_text())
    fr = pack['frames'][FRAME]
    len_l = min(fr['wL'], S.setting('shot_body_max_len_L'))

    ticks, pics = [], {}
    for s, b, n in zip(sa, sb, sn):
        if not (s['rider'] == b['rider'] == n['rider']) or not (s['bodies'] == b['bodies'] == n['bodies']) or not (s['shots'] == b['shots'] == n['shots']):
            S.die(f'tick {s["tick"]}: the three stills are not one moment of one ride')
        for sh in s['shots']:
            if sh['by'] != FOX or sh['r'] != s['shots'][0]['r']:
                S.die(f'tick {s["tick"]}: a missile of {sh["by"]} with the radius {sh["r"]}: the Fox\'s knives alone, of one radius, are wanted')
        pa, pb, pn = pic(s['file']), pic(b['file']), pic(n['file'])
        pics[s['tick']] = (pb, pa, pn)
        row = {'tick': s['tick'], 'knivesListed': len(s['shots']), 'pxBeforeNotAfter': int((pa != pb).any(axis=2).sum()), 'pxAfterNotNone': int((pa != pn).any(axis=2).sum()), 'pxBeforeNotNone': int((pb != pn).any(axis=2).sum()), 'knives': []}
        if not s['shots'] and (row['pxBeforeNotAfter'] or row['pxAfterNotNone']):
            S.die(f'tick {s["tick"]}: no missile is listed and the three stills are not equal pixel for pixel')
        if s['shots'] and not (row['pxBeforeNotAfter'] and row['pxAfterNotNone'] and row['pxBeforeNotNone']):
            S.die(f'tick {s["tick"]}: a missile is listed and two of the three stills are equal pixel for pixel')
        per = s['rider']['pxPerL']
        # the two lines by whole pixels, as the painter counts them (shots.ts, lineWidths): the dark at least two, the bright at least the dark
        dark = max(2, round(dark_l * per))
        lines = dark + max(max(1, round(bright_l * per)), dark)
        long_px, wide_px = len_l * per, fr['hL'] * per
        if long_px > fr['w'] + 1e-6 or fr['hL'] * per > fr['h'] + 1e-6:
            S.die(f'tick {s["tick"]}: the knife is laid {long_px:.1f}x{wide_px:.1f} px, larger than its file ({fr["w"]}x{fr["h"]})')
        d = np.abs(pa - pn).max(axis=2)
        dim = pa.max(axis=2) < DARK
        places = [(sh['groundPx'][0], sh['groundPx'][1] - lift_l * per) for sh in s['shots']]
        for i, sh in enumerate(s['shots']):
            cx, cy = places[i]
            k = {'id': sh['id'], 'wayRad': round(sh['angle'], 4), 'flownL': round(sh['flown'], 3), 'groundPx': [round(v, 2) for v in sh['groundPx']], 'placePx': [round(cx, 2), round(cy, 2)]}
            reach = long_px / 2 + lines + ROOM
            if not (reach <= cx < pa.shape[1] - reach and reach <= cy < pa.shape[0] - reach):
                k['notMeasured'] = 'not whole in the window'
            elif any(j != i and math.hypot(places[j][0] - cx, places[j][1] - cy) < long_px + 2 * lines for j in range(len(places))):
                k['notMeasured'] = 'another knife\'s middle within a figure\'s length'
            else:
                x0, y0 = int(cx - reach) - 1, int(cy - reach) - 1
                x1, y1 = int(cx + reach) + 2, int(cy + reach) + 2
                ys, xs = np.mgrid[y0:y1, x0:x1]
                dx, dy = xs + 0.5 - cx, ys + 0.5 - cy
                cos, sin = math.cos(sh['angle']), math.sin(sh['angle'])
                along, across = dx * cos + dy * sin, -dx * sin + dy * cos
                near = (np.abs(along) <= long_px / 2 + lines + ROOM) & (np.abs(across) <= wide_px / 2 + lines + ROOM)
                paint = near & (d[y0:y1, x0:x1] >= SEEN)
                line = paint & dim[y0:y1, x0:x1]
                if not line.any():
                    S.die(f'tick {s["tick"]}, knife {sh["id"]}: no dark line is drawn at the place the scene lists')
                # SOMETHING DRAWN OVER THE KNIFE (seen: the scene lays the edge lines of a lane above a shot that crosses them): along the knife's own middle line, from
                # inside the butt's line to the point of the piece, every pixel is the missile's paint unless something lies over it; there the still equals its twin
                spine = (np.abs(across) <= SPINE) & (along >= -(long_px / 2 + lines) + ALLOW_PX) & (along <= long_px / 2 - 1)
                k['pxOfTheMiddleLineEqualToTheTwin'] = int((spine & (d[y0:y1, x0:x1] == 0)).sum())
                if k['pxOfTheMiddleLineEqualToTheTwin']:
                    k['notMeasured'] = 'something of the picture is drawn over it'
                    row['knives'].append(k)
                    continue
                butt, top, bottom = along[line].min() - 0.5, across[line].min() - 0.5, across[line].max() + 0.5
                point = along[paint & (along > 0)].max() + 0.5
                k.update({
                    'middleOfTheBreadthOffThePlacePx': round((top + bottom) / 2, 2),
                    'breadthPx': round(bottom - top, 2), 'breadthWantedPx': round(wide_px + 2 * lines, 2),
                    'buttOffPx': round(butt + (long_px / 2 + lines), 2), 'pointOffPx': round(point - (long_px / 2 + lines), 2),
                    'lengthPx': round(point - butt, 2), 'lengthWantedPx': round(long_px + 2 * lines, 2),
                    'pxOfTheDarkLine': int(line.sum()), 'pxOfPaint': int(paint.sum()),
                })
                for what, off in (('the middle of the breadth', k['middleOfTheBreadthOffThePlacePx']), ('the breadth', k['breadthPx'] - k['breadthWantedPx']), ('the butt', k['buttOffPx'])):
                    if abs(off) > ALLOW_PX:
                        S.die(f'tick {s["tick"]}, knife {sh["id"]}: {what} lies {off:+.2f} px off; {ALLOW_PX} is allowed. {k}')
                if not (-SHORT_PX <= k['pointOffPx'] <= ALLOW_PX):
                    S.die(f'tick {s["tick"]}, knife {sh["id"]}: the point lies {k["pointOffPx"]:+.2f} px off; {SHORT_PX} short or {ALLOW_PX} long is allowed. {k}')
            row['knives'].append(k)
        row.update({'pxPerL': per, 'linesPx': lines, 'laidPx': [round(long_px, 2), round(wide_px, 2)]})
        ticks.append(row)

    # 3. THE TICKS, counted on the stills and their records
    flight = [t['tick'] for t in ticks if t['knivesListed']]
    if not flight or flight != list(range(flight[0], flight[-1] + 1)) or len(flight) != strike:
        S.die(f'the ticks a knife is listed are {flight}: one run of {strike} ({card["strike_s"]} s by the card) is wanted')
    first, last = flight[0], flight[-1]
    if ticks[0]['tick'] > first - 1 or ticks[-1]['tick'] < last + 1:
        S.die('the stills must hold a tick before the release and one after the last knife')
    by = {t['tick']: t for t in ticks}
    measured = [(t['tick'], k) for t in ticks for k in t['knives'] if 'notMeasured' not in k]
    left = [(t['tick'], k['id'], k['notMeasured']) for t in ticks for k in t['knives'] if 'notMeasured' in k]
    if len(measured) < strike:
        S.die(f'only {len(measured)} knives stand whole and clear: too few for the leaf\'s claim')
    worst = lambda key, wanted=None: max(measured, key=lambda m: abs(m[1][key] - (m[1][wanted] if wanted else 0)))   # noqa: E731
    w_mid, w_butt, w_point, w_wide = worst('middleOfTheBreadthOffThePlacePx'), worst('buttOffPx'), worst('pointOffPx'), worst('breadthPx', 'breadthWantedPx')
    lead = min(by[first]['knives'], key=lambda k: k['wayRad'])['id']   # the knife whose way lies nearest the window's own: the strip follows it
    place = {t: next(k for k in by[t]['knives'] if k['id'] == lead) for t in flight}
    per = by[first]['pxPerL']
    up = lift_l * per / 2

    def close(page_i, t, size=CLOSE, times=TIMES, knife=None):
        k = knife or place[min(max(t, first), last)]
        c = cut(pics[t][page_i], k['groundPx'][0], k['groundPx'][1] - up, size, times)
        if c is None:
            S.die(f'tick {t}: the close about knife {k["id"]} runs past the window')
        return c

    run = list(range(first - 1, last + 2))
    say = lambda t: (f'tick {t}: the last tick of the tell, the knife in the fingers (the leg\'s)' if t < first else f'tick {t}: no knife is listed' if t > last else f'tick {t}, flown {place[t]["flownL"]:.1f} L')   # noqa: E731
    for t in flight:
        S.differ([('before', close(0, t)), ('after', close(1, t)), ('none', close(2, t))], f'the closes of tick {t}')
    half = (len(run) + 1) // 2
    mid = flight[len(flight) // 2]
    xs = [k['groundPx'][0] for t in flight for k in by[t]['knives']] + [b['px'] for b in sa[0]['bodies'] if b['body'] == FOX]
    ys = [k['groundPx'][1] for t in flight for k in by[t]['knives']] + [b['py'] for b in sa[0]['bodies'] if b['body'] == FOX]
    h, w = pics[mid][0].shape[:2]
    bx0, bx1 = max(0, int(min(xs)) - 110), min(w, int(max(xs)) + 60)
    by0, by1 = max(0, int(min(ys)) - 90), min(h, int(max(ys)) + 60)
    if bx1 - bx0 > 1150:
        bx1 = bx0 + 1150
    whole = lambda i, t: pics[t][i][by0:by1, bx0:bx1].astype(np.uint8)   # noqa: E731
    S.differ([('before', whole(0, mid)), ('after', whole(1, mid))], 'the window\'s cut')
    three = by[mid]['knives']
    early = [first, first + 1, first + 2]
    mouth = lambda i, t: close(i, t, MOUTH, TIMES, by[t]['knives'][len(by[t]['knives']) // 2])   # noqa: E731
    rows = [
        (f'WHAT A PLAYER SEES, the window\'s own size (100 percent), tick {mid}: BEFORE ({hb["commit"][:8]}, a local trial: the head with every shot laid as main lays it) on the left, AFTER ({ha["commit"][:8]}) on the right. '
         f'A cut of {bx1 - bx0}x{by1 - by0} px of the {w}x{h} window; the Fox at the left, its three lanes (the marks\' paint, not this piece\'s), a knife in each.',
         [(f'BEFORE, tick {mid}: three arrows of the Crossbowman', whole(0, mid)), (f'AFTER, tick {mid}: three knives', whole(1, mid))]),
        (f'BEFORE: EVERY TICK, the knife of the uppermost lane and its shadow, {CLOSE[0]}x{CLOSE[1]} px of the still drawn {TIMES} times its size; ticks {run[0]} to {run[half - 1]}.', [(say(t), close(0, t)) for t in run[:half]]),
        (f'AFTER: the same ticks of the same ride.', [(say(t), close(1, t)) for t in run[:half]]),
        (f'BEFORE: ticks {run[half]} to {run[-1]}.', [(say(t), close(0, t)) for t in run[half:]]),
        (f'AFTER: the same ticks.', [(say(t), close(1, t)) for t in run[half:]]),
        (f'THE SAME {len(run)} TICKS AT THE WINDOW\'S OWN SIZE (100 percent), BEFORE above AFTER.', [(str(t), close(0, t, CLOSE, 1)) for t in run]),
        ('', [(str(t), close(1, t, CLOSE, 1)) for t in run]),
        (f'THE THREE KNIVES OF ONE TICK ({mid}), each in its own way, {TIMES} times their size: BEFORE the three on the left, AFTER the three after them; then THE SAME RIDE WITH THE SHOT\'S PAINTER LAYING NOTHING (NONE, {hn["commit"][:8]}): the twin every knife is measured against.',
         [(f'BEFORE, way {math.degrees(k["wayRad"]):.0f} degrees', close(0, mid, knife=k)) for k in three] + [(f'AFTER, way {math.degrees(k["wayRad"]):.0f} degrees', close(1, mid, knife=k)) for k in three] + [(f'NONE, way {math.degrees(k["wayRad"]):.0f} degrees', close(2, mid, knife=k)) for k in three]),
        (f'THE RELEASE, ticks {early[0]} to {early[2]}, {MOUTH[0]}x{MOUTH[1]} px about the middle knife, {TIMES} times their size: the three leave one place, so on the first tick they lie over each other. BEFORE the three on the left, AFTER the three on the right.',
         [(f'BEFORE, tick {t}', mouth(0, t)) for t in early] + [(f'AFTER, tick {t}', mouth(1, t)) for t in early]),
    ]
    made = R.made_when(ha['commit'])
    lines = by[first]['linesPx']
    laid = by[first]['laidPx']
    head = [
        f'WHAT IT IS: the Plunder Fox, the boss of Borderland Keep, flicks three knives in a fan; each flies down its own lane in {strike} ticks ({card["strike_s"]} s) and hurts where it is. The rules and the scene are as they were. '
        f'UNTIL NOW the game drew each knife as the Crossbowman\'s arrow (one painter for every enemy\'s shot). Since the contract says whose missile a shot is (WorldItem.by), the painter lays the Fox\'s own knife: '
        f'the painted piece the fingers hold through the tell (the kept take, fx-knife/knife; no new take), at the size its frame says, point first, with the plan\'s two lines about the knife\'s own figure, the tail and the shadow as about every shot. Every other shooter\'s shot is drawn as before. '
        f'The stills: the dev page\'s own rider on the Fox\'s level (seed {ja["seed"]}, the computer\'s window 1920x1080, the pack as it stands on main {a.main[:8]}; NOT a stored ride, NOT the build), the first flick of that ride. Nothing is laid by the page. '
        f'EVERY TICK OF THE FLIGHT IS ON THIS LEAF, in order; it is no film: how it reads at speed is NOT SEEN here. The other three windows are NOT on this leaf.',
        f'MEASURED on the drawn stills against their twins ({ha["commit"][:8]}, made {made}; three pages, one ride: tick for tick the knight, the bodies and the knives as the scene lists them equal; paint is a pixel a channel of which stands {SEEN} of 255 or more from the twin, the dark line paint darker than {DARK}): '
        f'knives are listed on ticks {first} to {last} ({strike} ticks, the card\'s); on those ticks BEFORE is NOT equal to AFTER ({min(by[t]["pxBeforeNotAfter"] for t in flight)} to {max(by[t]["pxBeforeNotAfter"] for t in flight)} px differ) and neither is equal to NONE; on the ticks before and after the three stills are EQUAL PIXEL FOR PIXEL. '
        f'THE PLACE AND THE SIZE, read on {len(measured)} drawn knives that stand whole in the window and clear of the others ({len(left)} are not measured: {sum(1 for x in left if "window" in x[2])} not whole in the window, {sum(1 for x in left if "another" in x[2])} within a figure\'s length of another near the release, {sum(1 for x in left if "over it" in x[2])} with something of the picture drawn over them, where the still equals its twin on the knife\'s own middle line), '
        f'each turned into its own way about the place the scene lists, lifted by the data\'s flight height: the middle of the breadth lies at most {w_mid[1]["middleOfTheBreadthOffThePlacePx"]:+.2f} px off that place (0 wanted; tick {w_mid[0]}); '
        f'the butt\'s end at most {w_butt[1]["buttOffPx"]:+.2f} px and the point at most {w_point[1]["pointOffPx"]:+.2f} px off the frame\'s own length with its two lines ({laid[0]:.1f} px and {lines} px at each end); '
        f'the breadth {min(m[1]["breadthPx"] for m in measured):.1f} to {max(m[1]["breadthPx"] for m in measured):.1f} px, {laid[1] + 2 * lines:.1f} wanted ({laid[1]:.1f} px and {lines} px at each side); each within {ALLOW_PX} px (the point up to {SHORT_PX} px short: its lines run out thinner than a pixel) or the script stops. '
        f'THE FILE: the knife is laid {laid[0]:.1f}x{laid[1]:.1f} px here; its frame in the pack is {fr["w"]}x{fr["h"]} px: nowhere larger than its file.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. THE RUNNER\'S KNIFE IN ITS LANE: THE FOX\'S OWN KNIFE WHERE THE GAME DREW AN ARROW, EVERY TICK OF ONE FLIGHT, BEFORE AND AFTER, a working look', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = S.WORK / a.after / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - The Runners knife in its lane, the Foxs own knife where the game drew an arrow, every tick of one flight, before and after, Borderland Keep level 6, the computer, the pages of {hb["commit"][:8]} and {ha["commit"][:8]} - main {a.main[:8]}')
    out = {'window': WINDOW, 'main': a.main, 'pages': {'before': hb, 'after': ha, 'none': hn}, 'made': made, 'seed': ja['seed'], 'seenFrom': SEEN, 'darkUnder': DARK, 'allowPx': ALLOW_PX, 'thePointMayStandShortPx': SHORT_PX,
           'theCard': {'at': 'src/data/attack-cards.json, card R2 of the kit, the Runner', 'name': card['name'], 'strike_s': card['strike_s']}, 'theKnifesRadiusL': by[first]['knives'] and sa[[s['tick'] for s in sa].index(first)]['shots'][0]['r'], 'ticksOfTheStrike': strike, 'firstTickListed': first, 'lastTickListed': last, 'frame': fr,
           'knivesMeasured': len(measured), 'knivesNotMeasured': left,
           'worst': {'middleOfTheBreadthOffThePlacePx': [w_mid[0], w_mid[1]['middleOfTheBreadthOffThePlacePx']], 'buttOffPx': [w_butt[0], w_butt[1]['buttOffPx']], 'pointOffPx': [w_point[0], w_point[1]['pointOffPx']],
                     'breadthPx': [w_wide[0], w_wide[1]['breadthPx'], w_wide[1]['breadthWantedPx']]},
           'ticks': ticks, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'knife-lane-wide-{ha["commit"][:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({k: out[k] for k in ('firstTickListed', 'lastTickListed', 'knivesMeasured', 'knivesNotMeasured', 'worst', 'leaf')}))


if __name__ == '__main__':
    main()
