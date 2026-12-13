#!/usr/bin/env python3
"""
THE THORN, THE HEX BOLT AND THE SPIT IN FLIGHT AS THE GAME'S PAINTER LAYS THEM, EVERY TICK OF A STRETCH OF A FLIGHT,
BEFORE AND AFTER (src/world/effects/shots.ts: shotPainter, THROWN, FIGURES, thrownShot; game-plan/BALANCE-feel.md
l.196 to l.207, "The shot in flight"; the contract's WorldItem.by). NO TAKE: the three kept pieces.

  the lead's fx141 of Dec 11, 2026, 10:20 PM MT: "YOUR THREE PICKS STAND as working looks under the guard ... Cut and
  build them"; and of Dec 10, 2026, 10:17 PM MT (fx92): "no look that moves is listed for a round on stills alone; a
  strip of every step in motion ... goes with the head".

WHAT THE STILLS ARE (said on the sheet too): STAND-INS OF THE DEV PAGE, since no level this tree's pack can show holds
a Thorn Archer, an Elder Briar Witch or a Venom Toad (lands 2 and 3). Sixteen flights that leave no bow, each on its
own way a sixteenth of a turn apart, shown to the scene in a copy of the state (dev.ts, quarrelsHere, `flights`), each
with the missile's own disk and, tick after tick, one step of the rules farther along its way (dev.ts, thrownFacts:
both read by name). The scene lists each as an item of the kind `shot` and the GAME'S OWN painter lays it:
  NONE    no shot laid: the twin the missile's paint is measured against;
  BEFORE  the game's painter with no word of whose missile it is: the arrow with the Crossbowman's quarrel (what the
          game lays for these three bodies until the pack holds their pieces);
  AFTER   the same item handed over with the page's stand-in for the scene's word `by` (the body's id).
The three pieces are laid into a SCRATCH COPY of the common pack by the packer's own hands
(assets-src/fx-falcon/sheet_pack.mjs --parts fx-thorn,fx-hexbolt,fx-spit; never committed: the pack is the sheets
builder's), then
  node src/world/effects/dev/still.mjs --quarrel floor:<tick> --quarrelways 16 --thrown <steps> --windows wide
       --level <level> --packed public/assets --out out/work/<dir>
  python3 assets-src/fx-thorn/flight_sheet.py --stills out/work/<dir> --main <sha> [--look] [--faults <file>]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORD:
  1. the page's pack holds each of the three frames, and the page says sixteen flights laid in every AFTER still;
  2. at every tick of every missile NONE, BEFORE and AFTER are no two EQUAL pixel for pixel;
  3. THE PLACE AND THE SIZE of every missile, read on the DRAWN AFTER still against NONE (never from the state), in
     the missile's own way about the place the scene lists, lifted by `shot_flight_height_L`: its point's end against
     half the frame's length with the two lines, its breadth against the frame's with the two lines, the middle of its
     breadth off that place (0 wanted): each within ALLOW_PX, the point alone up to SHORT_PX short. A missile whose
     point stands over its own shadow (it flies down the picture) is counted and its point not measured;
  4. THE MOTION: from each tick to the next the point's end, read on the stills, has gone one step of the rules along
     its way, within STEP_PX.
No number of the game is typed here: the height, the lines and the length's cap are the data's by name, the disk and
the step the page's facts (read by name there), the frame's size the page's pack's.
"""
import argparse
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402

LINE = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
GUARD = 'A WORKING LOOK under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
WINDOW = 'wide'
SEEN = 9          # a pixel is the missile's paint where a channel of it is this far from the twin's (of 255), as assets-src/fx-knife/lane_sheet.py
ALLOW_PX = 1.5    # the missile is turned and laid on a place that is no whole pixel
SHORT_PX = 2.5    # the point alone may stand this far short (never long): the lines about a point run out thinner than a pixel
STEP_PX = 2.0     # a step is the DIFFERENCE of two such readings of a point's end, each on whole pixels of a slanted way: since Dec 12, 2026 (the javelin's thin point read 1.56 px off in 2 steps of 65; the three of fx141 read within 1.24 and stand as they were). The sheet says the worst read
ROOM = 3          # px beyond the figure a pixel may lie and still be read as that missile's
STRIP_WAY = 1     # PICK: the flight of the strip, the second of the sixteen (a slant of a sixteenth of a turn: no row and no column of pixels flatters it)
TIMES = 3         # the strip's enlargement, said in its caption (nearest pixel: no pixel is made up)
CLOSE = 44        # px each side of a missile's place in the row of the sixteen ways, at true size
NAMES = {'thorn': "THE THORN ARCHER'S THORN", 'hexbolt': "THE ELDER BRIAR WITCH'S HEX BOLT", 'spit': "THE VENOM TOAD'S SPIT"}
# WHAT A SHEET OF OTHER MISSILES SAYS IN ITS OWN WORDS (assets-src/fx-javelin/flight_sheet.py hands another of these to
# `main`; the measures are this file's and are not written twice). The three of fx141 are the default.
CFG = {
    'names': NAMES,
    'consts': {'thorn': 'THORN', 'hexbolt': 'HEXBOLT', 'spit': 'SPIT'},
    'word': 'The lead\'s fx141 of Dec 11, 2026, 10:20 PM MT: "YOUR THREE PICKS STAND as working looks under the guard ... Cut and build them".',
    'count': 'three',
    'title': 'DUSK KNIGHT. THE THORN, THE HEX BOLT AND THE SPIT IN FLIGHT, EVERY TICK, BEFORE AND AFTER. working looks, stand-ins of the dev page',
    'file': 'The thorn, the hex bolt and the spit in flight',
    'out': HERE,
}


def pic(folder, name):
    return np.array(Image.open(folder / name).convert('RGB')).astype(np.int16)


def cut(p, x0, y0, w, h, times=1):
    c = p[y0:y0 + h, x0:x0 + w].astype(np.uint8)
    return np.repeat(np.repeat(c, times, axis=0), times, axis=1) if times > 1 else c


def main(cfg=CFG):
    names = cfg['names']
    ap = argparse.ArgumentParser()
    ap.add_argument('--stills', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--look', action='store_true')
    ap.add_argument('--faults')
    a = ap.parse_args()
    folder = (ROOT / a.stills).resolve()
    facts = json.loads((folder / f'quarrel-{WINDOW}.json').read_text())
    head = json.loads((folder / 'HEAD.json').read_text())
    if head.get('trackedOrNewFilesChangedUnderSrc') != 0:
        S.die('the stills\' HEAD.json does not say a clean src/')
    # the page's facts name every thrown missile of the game; a sheet reads those it is of
    thrown = [m for m in next(f for f in facts if f['what'] == 'thrown-facts')['thrown'] if m['frame'].split('/')[1] in names]
    if len(thrown) != len(names):
        S.die('the page\'s facts do not name every missile of this sheet')
    by_what = {f['what']: f for f in facts if f['what'] != 'thrown-facts'}
    pack = json.loads((folder / 'assets/common/pack.json').read_text())
    frames = pack['frames'] if isinstance(pack.get('frames'), dict) else {}
    most, lift = S.setting('shot_body_max_len_L'), S.setting('shot_flight_height_L')
    dark_l, bright_l = S.setting('shot_rim_dark_L'), S.setting('shot_rim_bright_L')
    shots_ts = (ROOT / 'src/world/effects/shots.ts').read_text()
    rows, record, said = [], {'main': a.main, 'head': head, 'window': WINDOW, 'seenOf255': SEEN, 'allowPx': ALLOW_PX, 'shortPx': SHORT_PX, 'stepPx': STEP_PX, 'missiles': {}}, []
    for m in thrown:
        tag = m['frame'].split('/')[1]
        if not m['held'] or not m['frameL']:
            S.die(f'{tag}: the page\'s pack holds no frame {m["frame"]}')
        # the figure's broadest part as a share of the piece's breadth (shots.ts, FIGURES: `wide`; 1 for the three of fx141), read in the code itself
        block = re.search(r'\[' + cfg['consts'][tag] + r'\]: \{(.*?)\n  \},', shots_ts, re.S)
        wides = [float(w) for w in re.findall(r'wide: ([0-9.]+)', block.group(1))] if block else []
        if not wides or not 0.5 < max(wides) <= 1:
            S.die(f'{tag}: shots.ts, FIGURES: no broadest part is read; the breadth wanted is not known')
        broadest = max(wides)
        steps = sorted(int(w.split('-')[1][1:]) for w in by_what if w.startswith(tag + '-s') and w.endswith('-after'))
        if steps != list(range(len(steps))) or len(steps) < 2:
            S.die(f'{tag}: the steps are not one run')
        fr = frames.get(m['frame'])
        out = {'by': m['by'], 'frame': m['frame'], 'frameL': m['frameL'], 'theFiguresBroadestPartOfThePiecesBreadth': broadest, 'diskRadiusL': m['rL'], 'stepL': m['stepL'], 'fileOfThePagesPackPx': [fr['w'], fr['h']] if fr else None, 'steps': []}
        points = {}
        pics = {}
        worst = {'pointPx': 0.0, 'breadthPx': 0.0, 'middlePx': 0.0, 'stepPx': 0.0}
        for s in steps:
            fa, fb, fn = (by_what[f'{tag}-s{s}-{w}'] for w in ('after', 'before', 'none'))
            pa, pb, pn = pic(folder, fa['file']), pic(folder, fb['file']), pic(folder, fn['file'])
            pics[s] = (pb, pa, pn)
            row = {'step': s, 'pxBeforeNotAfter': int((pa != pb).any(axis=2).sum()), 'pxAfterNotNone': int((pa != pn).any(axis=2).sum()), 'pxBeforeNotNone': int((pb != pn).any(axis=2).sum()), 'flights': []}
            if not (row['pxBeforeNotAfter'] and row['pxAfterNotNone'] and row['pxBeforeNotNone']):
                S.die(f'{tag} step {s}: two of the three stills are equal pixel for pixel')
            shots = fa['seen']['shots']
            if len(shots) != 16 or fa['laid']['flights'] != 16:
                S.die(f'{tag} step {s}: {len(shots)} shots laid by the game\'s painter, sixteen wanted')
            per = fa['pxPerL']
            dark = max(2, round(dark_l * per))
            lines = dark + max(max(1, round(bright_l * per)), dark)
            half_long = min(m['frameL'][0], most) * per / 2 + lines
            half_wide = broadest * m['frameL'][1] * per / 2 + lines
            d = np.abs(pa - pn).max(axis=2) > SEEN
            for j, sh in enumerate(shots):
                if abs(sh['r'] - m['rL']) > 1e-9:
                    S.die(f'{tag} step {s}: a shot of the radius {sh["r"]}, the missile\'s own {m["rL"]} wanted')
                cx, cy = sh['drawnPx']
                gx, gy = sh['groundPx']
                if abs((gy - cy) - lift * per) > 0.02:
                    S.die(f'{tag} step {s} flight {j}: the place the page says is drawn is not the flight height over the ground point')
                way = sh['way']
                reach = int(math.ceil(half_long + ROOM + 2))
                x0, y0 = int(round(cx)) - reach, int(round(cy)) - reach
                ys, xs = np.nonzero(d[y0:y0 + 2 * reach, x0:x0 + 2 * reach])
                px, py = xs + x0 + 0.5 - cx, ys + y0 + 0.5 - cy
                al, ac = px * math.cos(way) + py * math.sin(way), -px * math.sin(way) + py * math.cos(way)
                # the missile's own: within ROOM of its figure with the lines, and not the shadow on the ground point (a disc of the disk's radius there)
                own = (np.abs(al) <= half_long + ROOM) & (np.abs(ac) <= half_wide + ROOM) & (np.hypot(xs + x0 + 0.5 - gx, ys + y0 + 0.5 - gy) > m['rL'] * per + ROOM)
                # ahead of the butt alone for the breadth and the middle: the tail behind it is the shot's, not the missile's
                body = own & (al >= -half_long + lines)
                if body.sum() < 30:
                    S.die(f'{tag} step {s} flight {j}: no paint of a missile is read at the place the scene lists')
                tipx, tipy = cx + math.cos(way) * half_long, cy + math.sin(way) * half_long
                over_shadow = math.hypot(tipx - gx, tipy - gy) <= m['rL'] * per + ROOM + 2
                point = float(al[own].max() + 0.5)
                breadth = float(ac[body].max() - ac[body].min() + 1)
                middle = float((ac[body].max() + ac[body].min()) / 2)
                f = {'flight': j, 'wayDeg': round(math.degrees(way), 1), 'placePx': [cx, cy], 'pointPx': round(point, 2), 'pointWantedPx': round(half_long, 2), 'breadthPx': round(breadth, 2), 'breadthWantedPx': round(2 * half_wide, 2), 'middleOffThePlacePx': round(middle, 2), 'pointOverItsShadow': over_shadow}
                row['flights'].append(f)
                if not over_shadow:
                    if point - half_long > ALLOW_PX or half_long - point > SHORT_PX:
                        S.die(f'{tag} step {s} flight {j} ({f["wayDeg"]} deg): the point\'s end is read {point:.2f} px ahead of the place, {half_long:.2f} wanted')
                    worst['pointPx'] = max(worst['pointPx'], abs(point - half_long))
                    points.setdefault(j, {})[s] = (cx * math.cos(way) + cy * math.sin(way)) + point
                if abs(breadth - 2 * half_wide) > 2 * ALLOW_PX:
                    S.die(f'{tag} step {s} flight {j} ({f["wayDeg"]} deg): the breadth is read {breadth:.2f} px, {2 * half_wide:.2f} wanted')
                if abs(middle) > ALLOW_PX:
                    S.die(f'{tag} step {s} flight {j} ({f["wayDeg"]} deg): the middle of the breadth stands {middle:.2f} px off the place (0 wanted)')
                worst['breadthPx'] = max(worst['breadthPx'], abs(breadth - 2 * half_wide))
                worst['middlePx'] = max(worst['middlePx'], abs(middle))
            out['steps'].append(row)
        step_px = m['stepL'] * per
        for j, at in points.items():
            for s in steps[:-1]:
                if s in at and s + 1 in at:
                    went = at[s + 1] - at[s]
                    if abs(went - step_px) > STEP_PX:
                        S.die(f'{tag} flight {j}: from step {s} to {s + 1} the point went {went:.2f} px along its way, {step_px:.2f} wanted')
                    worst['stepPx'] = max(worst['stepPx'], abs(went - step_px))
        laid = [round(min(m['frameL'][0], most) * per, 1), round(m['frameL'][1] * per, 1)]
        out.update({'pxPerL': per, 'linesPx': lines, 'laidPx': laid, 'stepPx': round(step_px, 2), 'worstOffTheWanted': {k: round(v, 2) for k, v in worst.items()}, 'flightsWhosePointIsMeasured': len(points)})
        record['missiles'][tag] = out
        larger = fr and (laid[0] > fr['w'] + 1e-6 or laid[1] > fr['h'] + 1e-6)
        said.append(f'{names[tag]}: MEASURED on the stills, sixteen ways at {len(steps)} ticks: the point at most {worst["pointPx"]:.2f} px, the breadth {worst["breadthPx"]:.2f} px off the wanted; the middle {worst["middlePx"]:.2f} px off the place the scene lists (0 wanted); a step of {step_px:.2f} px a tick read to within {worst["stepPx"]:.2f} px. Laid {laid[0]}x{laid[1]} px; its frame in the page\'s pack is {fr["w"]}x{fr["h"]} px' + (': LARGER THAN ITS FILE in this window, as the quarrel and the knife are (the pack\'s px a L is the sheets builder\'s).' if larger else ': no larger than its file.'))
        # the rows: the strip of every tick (BEFORE over AFTER), and the sixteen ways at the first tick
        j = STRIP_WAY
        sh0, sh1 = by_what[f'{tag}-s0-after']['seen']['shots'][j], by_what[f'{tag}-s{steps[-1]}-after']['seen']['shots'][j]
        xa, xb = sorted((sh0['drawnPx'][0], sh1['drawnPx'][0]))
        ya, yb = sorted((sh0['drawnPx'][1], sh1['drawnPx'][1]))
        bx0, by0 = int(xa - 62), int(ya - 30)
        bw, bh = int(xb - xa + 124), int(yb + lift * per + m['rL'] * per + 8 - by0)
        for label, k in (('BEFORE', 0), ('AFTER', 1)):
            rows.append((f'{names[tag]}, {label}: {"the arrow with the quarrel (no word of whose missile it is)" if k == 0 else "its own piece (the page hands the body\'s id as `by`)"}. Every tick of {len(steps)}, one flight on a slant of {math.degrees(sh0["way"]):.1f} degrees, the same cut of each still, {TIMES} times its size (nearest pixel)',
                         [(f'tick {s}', cut(pics[s][k], bx0, by0, bw, bh, TIMES)) for s in steps]))
        p0 = pics[0][1]
        rows.append((f'{names[tag]}, AFTER, the sixteen ways at the first tick, each AT TRUE SIZE with its shadow',
                     [(f'{math.degrees(sh["way"]):.0f}', cut(p0, int(sh['drawnPx'][0]) - CLOSE, int(sh['drawnPx'][1]) - CLOSE + 12, 2 * CLOSE, 2 * CLOSE + 12)) for sh in by_what[f'{tag}-s0-after']['seen']['shots']]))
    first = by_what[next(w for w in by_what if w.endswith('-s0-after'))]
    lines_head = [
        LINE, GUARD,
        f'{cfg["word"]} Looks line {head["commit"][:8]} over main {a.main[:8]}; the computer 1920x1080, {first["pxPerL"]:.2f} px a length; Land 1 level {first["level"]}, tick {first["tick"]}, seed {first["seed"]}.',
        'STAND-INS OF THE DEV PAGE, SAID: no level this pack can show holds one of the ' + cfg['count'] + ' bodies. Sixteen flights that leave no bow are shown to the scene in a copy of the state, each with the missile\'s own disk and a step of the rules farther tick after tick (both read by name); the scene lists them and the GAME\'S painter lays them. The ' + cfg['count'] + ' pieces lie in a scratch copy of the common pack (never committed). UNKNOWN: each on a floor of its own land (this is a floor of Land 1); a ride of the rules with the body that looses it.',
        'MEASURED by the script before this sheet was written (it stops otherwise): at every tick NONE, BEFORE and AFTER are no two equal pixel for pixel; every place and size below is read on the DRAWN still against its twin, never from the state.',
    ] + said
    faults = Path(a.faults).read_text().strip().split('\n') if a.faults else ['(the look before the faults are written)']
    im = S.build_sheet(cfg['title'], lines_head, rows, faults)
    if a.look:
        im.save('/tmp/gs/flight-look.png')
        print('\n'.join(said))
        print('look: /tmp/gs/flight-look.png', im.size)
        return
    S.OUT = cfg['out'] / 'proof'
    name, size = S.save(im, f'Dusk Knight - Working - {cfg["file"]}, every tick of {len(steps)}, before and after, stand-ins of the dev page, {head["commit"][:8]} - main {a.main[:8]}')
    record.update({'sheet': name, 'bytes': size, 'said': said})
    (cfg['out'] / 'proof' / f'flight-{head["commit"][:8]}-main-{a.main[:8]}.measures.json').write_text(json.dumps(record, indent=1) + '\n')


if __name__ == '__main__':
    main()
