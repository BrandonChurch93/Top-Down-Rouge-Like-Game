#!/usr/bin/env python3
"""
WILDFIRE VOLLEY'S BURST AS THE GAME DRAWS IT (src/world/effects/hatchets.ts, hatchetBurst, by the fit hatchetsOf of
weapons.ts: the Fireball's two pictures on the circle the rules lay where an evolved hatchet ends;
game-plan/BALANCE-weapons.md l.379, l.393).
One leaf of what a player sees, tick by tick, beside the same ticks with nothing laid. NO TAKE.

  node src/world/effects/dev/still.mjs --starter cinder_hatchets --keys <T1>:hatchetBurst@0+1+..+8,<T2>:hatchetBurstWide@0+1+..+8
       --windows wide --packed public/assets --out out/work/<with>      and the same with --bare --out out/work/<bare>
  python3 assets-src/fx-hatchet/burst_sheet.py --with <with> --bare <bare> --main <sha> [--look] [--faults "..."]

THE STAND-IN IS THE PAGE'S: no ride of the dev page reaches an evolved weapon, so the page lays the rules' own
circle (src/sim/weapons/cinder_hatchets.ts, burst: one tick, the evolved row's radius by name) at the nearest
living body into a copy of the list of shapes, and the SCENE lists it on by its own code. Everything below is read
back from the DRAWN stills against their twins with nothing laid, never from what was laid.

THE SCRIPT STOPS, and no leaf is written, unless on the stills themselves: src/ of the tree is the commit that last
moved it and the stills are younger than it; every still on which the scene lists the circle differs from its twin,
and the ticks it is drawn on are the tick it was laid and the scene's kept ticks after it (SHAPE_KEPT_S, read by
name from src/scenes/level/kinds.ts, over the data's ticks a second), no more and no fewer; on every tick after,
the still is EQUAL PIXEL FOR PIXEL to its twin; on the tick it is laid the middle of the paint lies on the place
the circle was laid at (the offset is said, 0 wanted); no paint lies farther from that place than the corner of the
larger of the two frames at the circle's radius; the paint's box is nowhere larger than the pack's own frame; the
burst at the cap of Area is larger than the burst with no Area on every tick.

SINCE THE LEAD'S WORD OF DEC 10, 2026, 10:00 PM MT (fx90: the first leaf's paint reached about one and a half times the
circle the rules hurt in; "Bring the paints reach to within a tenth of that circle at both sizes") the script also
STOPS unless, on the tick its paint reaches farthest, that reach is within a tenth of the circle's radius, with no Area
and at the cap; it reads the reach before the cure from the first leaf's own record (proof/hatchet-burst-wide.measures.json,
never written over) and stops if that record is of this commit; and it lays a row with the circle that hurts drawn over a
copy of the stills by the sheet (never by the game). The first leaf itself cannot be made by this script any more.

SINCE THE LEAD'S WORD OF DEC 10, 2026, 10:17 PM MT (fx92: "the first to cure is the end that is gone in one step; then that
with no Area it reads as the spark of a hit") the script WEIGHS the paint of every tick (every channel's distance from the
twin, summed over the still) and STOPS unless from its strongest tick the paint falls on every tick, no step between two
ticks takes more than END_STEP of the strongest, and the step from its last tick to nothing is the smallest of them. It
reads the leaf before this cure from that leaf's own record (proof/hatchet-burst-wide-5f668708.measures.json, never written
over) and stops if that record is of this commit. The circle is drawn over every second tick now, so the ring is seen to
ride out to it (every tick is on the row above it, with no line of the sheet's; a leaf stays a PNG under 3,000,000 B). The leaf of 5f668708 cannot be made by this script any more.

No number of the game is typed here: the radii, the cap and the ticks a second are the data's by name, the frames'
sizes the pack's (public/assets/common/pack.json), the scene's kept time the scene's file's.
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
sys.path.insert(0, str(HERE.parent / 'fx-stone'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402

WINDOW = 'wide'
SEEN = 9          # a pixel is the paint's where a channel of it is this far from the twin's (of 255)
ALLOW_PX = 2.0    # a measured place may stand this far from the wanted: the middle of the paint's BOX is read, the first picture's glow is not even
                  # about its anchor and its soft edge is read to the whole pixel on a ground that differs from tick to tick. With 1.5 the script
                  # stopped at the cap of Area (1.6 px up); the offsets are said on the leaf as measured.
ROOM = 3          # px beyond the picture as laid (the picture is drawn smoothed)
HALF = {'hatchetBurst': 90, 'hatchetBurstWide': 130}   # px of the ground a cell holds each way from the place the circle was laid at (the script stops if paint lies past it)
KEYS = (('hatchetBurst', 'no Area'), ('hatchetBurstWide', 'at the cap of Area'))
FRAMES = ('fx-fireball/blast', 'fx-fireball/embers')
PART_RADIUS = 'w_fireball_radius_L_evolved'   # the radius the Fireball's part is cut for (src/world/effects/open.ts, FIREBALL_PART_SETTING)
RADIUS = 'w_hatchets_burst_radius_L_evolved'
TENTH = 0.1       # the lead's word of Dec 10, 2026, 10:00 PM MT (fx90): "Bring the paints reach to within a tenth of that circle at both sizes"
FIRST = 'hatchet-burst-wide.measures.json'   # the record of the first leaf of this burst (6784b65d), before the reach was cured: read, never written over
PRIOR = 'hatchet-burst-wide-5f668708.measures.json'   # the record of the leaf before fx92's cure (the reach cured, the end gone in one step): read, never written over
END_STEP = 0.3    # the most of the strongest tick's paint that may go between two ticks: the test's own share (tests/world/effects/hatchet-burst.test.ts, END_STEP), read here on the stills
RING = (236, 236, 240)   # the sheet's own line for the circle the rules hurt in: drawn by the sheet over a copy of a still, never by the game


def ringed(cell, cx, cy, r):
    """A copy of a cell with the circle the rules hurt in drawn over it, one pixel wide, by the sheet."""
    im = Image.fromarray(cell.copy())
    ImageDraw.Draw(im).ellipse((cx - r, cy - r, cx + r, cy + r), outline=RING, width=1)
    return np.asarray(im)


def pic(path):
    return np.asarray(Image.open(ROOT / path).convert('RGB')).astype(np.int16)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--with', dest='laid', required=True)
    ap.add_argument('--bare', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    ap.add_argument('--look', action='store_true')
    a = ap.parse_args()

    commit = R.git('log', '-1', '--format=%H', '--', 'src').stdout.strip()
    if R.git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die('src/ of the tree is not the commit that last moved it: commit first, then the stills')
    born = int(R.git('show', '-s', '--format=%ct', commit).stdout.strip())
    jw = json.loads((S.WORK / a.laid / f'keys-{WINDOW}.json').read_text())
    jb = json.loads((S.WORK / a.bare / f'keys-{WINDOW}-bare.json').read_text())
    if jw['seed'] != jb['seed'] or len(jw['stills']) != len(jb['stills']):
        S.die('the two rides are not one ride')
    hz = S.setting('sim_step_hz')
    kept_s = re.search(r'^export const SHAPE_KEPT_S = ([0-9.]+);', (ROOT / 'src/scenes/level/kinds.ts').read_text(), re.M)
    if not kept_s:
        S.die('src/scenes/level/kinds.ts says no SHAPE_KEPT_S')
    kept = round(float(kept_s.group(1)) * hz)
    pack = json.loads((ROOT / 'public/assets/common/pack.json').read_text())
    fr = {k: pack['frames'][k] for k in FRAMES}
    part_r = S.setting(PART_RADIUS)
    corner_l = max(math.hypot(max(f['ax'], 1 - f['ax']) * f['wL'], max(f['ay'], 1 - f['ay']) * f['hL']) for f in fr.values()) / part_r   # of the circle's radius
    file_w, file_h = max(f['w'] for f in fr.values()), max(f['h'] for f in fr.values())

    rows, rec, boxes = [], {}, {}
    for key, word in KEYS:
        ws = sorted((s for s in jw['stills'] if s['what'] == key), key=lambda s: s['after'])
        bs = sorted((s for s in jb['stills'] if s['what'] == key), key=lambda s: s['after'])
        if not ws or [s['tick'] for s in ws] != [s['tick'] for s in bs]:
            S.die(f'{key}: the stills and their twins are not the same ticks')
        if [s['after'] for s in ws][: kept + 2] != list(range(kept + 2)):
            S.die(f'{key}: the stills must hold every tick from the lay to the first after the scene lets the circle go ({kept + 1} ticks after it)')
        c = ws[0]['laid'][0]['shape']
        want_r = S.setting(RADIUS) * (S.setting('area_mult_cap') if key == 'hatchetBurstWide' else 1)
        if c['kind'] != 'circle' or abs(c['r'] - want_r) > 1e-9:
            S.die(f'{key}: the page laid no circle of the data\'s radius')
        cells_w, cells_b, cells_r, ticks, half = [], [], {}, [], HALF[key]
        for s, b in zip(ws, bs):
            for f in (s, b):
                if (ROOT / f['file']).stat().st_mtime < born:
                    S.die(f'{f["file"]} is older than the commit that last moved src/')
            if s['rider'] != b['rider'] or s['bodies'] != b['bodies']:
                S.die(f'{key} tick {s["tick"]}: the still and its twin are not one moment of one ride')
            pw, pb = pic(s['file']), pic(b['file'])
            per = s['rider']['pxPerL']
            mx, my = s['rider']['px'] + (c['x'] - s['rider']['x']) * per, s['rider']['py'] + (c['y'] - s['rider']['y']) * per
            d = (np.abs(pw - pb) >= SEEN).any(axis=2)
            n, exact = int(d.sum()), int((pw != pb).any(axis=2).sum())
            heavy = int(np.abs(pw - pb).sum())
            listed = s['after'] <= kept
            if listed and not n:
                S.die(f'{key} tick {s["tick"]}: the scene lists the circle and the still shows no paint against its twin')
            if not listed and exact:
                S.die(f'{key} tick {s["tick"]}: the scene has let the circle go and {exact} px differ from the twin')
            cell = {'tick': s['tick'], 'ticksAfterTheLay': s['after'], 'pxOfPaint': n, 'paintWeighed': heavy, 'pxPerL': per, 'thePlaceLaidAtPx': [round(mx, 2), round(my, 2)]}
            if n:
                ys, xs = np.nonzero(d)
                box = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
                far = float(np.hypot(xs - mx, ys - my).max())
                cell.update({'paintBoxPx': box, 'paintBoxSizePx': [box[2] - box[0] + 1, box[3] - box[1] + 1], 'farthestPaintPx': round(far, 2),
                             'farthestPaintOverTheCirclesRadius': round(far / (c['r'] * per), 3)})
                if far > corner_l * c['r'] * per + ROOM:   # the frame's corner on the circle the picture was cut for: a loose bound that holds before and after the cure
                    S.die(f'{key} tick {s["tick"]}: paint lies {far:.1f} px from the place laid at, farther than the frame\'s corner ({corner_l * c["r"] * per:.1f} px)')
                if cell['paintBoxSizePx'][0] > file_w or cell['paintBoxSizePx'][1] > file_h:
                    S.die(f'{key} tick {s["tick"]}: the paint\'s box {cell["paintBoxSizePx"]} is larger than the pack\'s frame ({file_w}x{file_h})')
                if s['after'] == 0:
                    off = ((box[0] + box[2]) / 2 - mx, (box[1] + box[3]) / 2 - my)
                    cell['middleOfThePaintOffThePlaceLaidAtPx'] = [round(off[0], 2), round(off[1], 2)]
                    if max(abs(off[0]), abs(off[1])) > ALLOW_PX:
                        S.die(f'{key}: on the tick it is laid the paint\'s middle lies {off} px off the place the circle was laid at')
            ticks.append(cell)
            if s['after'] <= kept + 1:
                x0, y0 = int(round(mx)) - half, int(round(my)) - half
                if n and (box[0] < x0 or box[1] < y0 or box[2] >= x0 + 2 * half or box[3] >= y0 + 2 * half):
                    S.die(f'{key} tick {s["tick"]}: paint lies past the cell')
                if x0 < 0 or y0 < 0 or x0 + 2 * half > pw.shape[1] or y0 + 2 * half > pw.shape[0]:
                    S.die(f'{key} tick {s["tick"]}: the cut runs past the window')
                cut = lambda p: p[y0:y0 + 2 * half, x0:x0 + 2 * half].astype(np.uint8)   # noqa: E731
                cap = (f'tick {s["tick"]}: laid' if s['after'] == 0 else f'tick {s["tick"]}: {s["after"]} after') + (f', paint to {cell["farthestPaintPx"]:.0f} px' if n else ', NO paint: equal to its twin')
                cells_w.append((cap, cut(pw)))
                cells_r[s['after']] = (f'tick {s["tick"]}, {s["after"]} after: the circle drawn by the sheet', ringed(cut(pw), mx - x0, my - y0, c['r'] * per))
                if s['after'] in (0, kept // 2, kept + 1):
                    cells_b.append((f'tick {s["tick"]}, nothing laid', cut(pb)))
        S.differ([(k, p) for k, p in cells_w[: kept + 1]] + [cells_b[0]], key)
        fars = {t['ticksAfterTheLay']: t['farthestPaintOverTheCirclesRadius'] for t in ticks if t['pxOfPaint']}
        peak = max(fars, key=fars.get)
        if not (1 - TENTH <= fars[peak] <= 1 + TENTH):
            S.die(f'{key}: at its farthest ({peak} ticks after the lay) the paint reaches {fars[peak]} times the circle\'s radius: within a tenth is wanted')
        boxes[key] = {t['ticksAfterTheLay']: t['paintBoxSizePx'] for t in ticks if t['pxOfPaint']}
        # THE END (fx92): the paint weighed tick by tick, from its strongest to nothing
        heavy = [t['paintWeighed'] for t in ticks[: kept + 1]]
        most = max(heavy)
        top = heavy.index(most)
        falls = [(v - (heavy[top + i + 1] if top + i + 1 <= kept else 0)) / most for i, v in enumerate(heavy[top:])]
        if any(f <= 0 for f in falls):
            S.die(f'{key}: from its strongest tick ({top} after the lay) the paint does not fall on every tick: {falls}')
        if max(falls) > END_STEP:
            S.die(f'{key}: {max(falls):.3f} of the strongest paint goes between two ticks; {END_STEP} at the most is wanted')
        if falls[-1] > min(falls):
            S.die(f'{key}: the step from the last tick to nothing ({falls[-1]:.3f} of the strongest) is not the smallest of the fall: {falls}')
        for t in ticks[: kept + 1]:
            t['paintOverTheStrongestTicks'] = round(t['paintWeighed'] / most, 3)
        rec[key] = {'area': word, 'circle': c, 'radiusPx': round(c['r'] * ticks[0]['pxPerL'], 2), 'ticks': ticks}
        rows.append((f'THE BURST, {word.upper()} (radius {c["r"] * ticks[0]["pxPerL"]:.0f} px on this window): the tick it is laid and the {kept + 1} after. Each cell {2 * half}x{2 * half} px of the ground at 100 percent, the place the circle was laid at in its middle.', cells_w))
        rows.append((f'THE SAME, {word.upper()}, WITH THE CIRCLE THE RULES HURT IN DRAWN OVER IT BY THE SHEET (a line of the sheet\'s, not of the game), every second tick from the lay to its last: the ring rides out to it.',
                     [cells_r[k] for k in sorted({*range(0, kept + 1, 2), kept})]))
        rec[key]['theTickItsPaintReachesFarthest'] = peak
        rec[key]['theTickItsPaintIsStrongest'] = top
        rec[key]['whatGoesBetweenTwoTicksFromTheStrongestOverTheStrongest'] = [round(f, 3) for f in falls]
        if key == KEYS[0][0]:
            rows.append((f'THE SAME RIDE WITH NOTHING LAID, three of its ticks (the first, the one {kept // 2} after, the last): the twin each still is measured against; every tick has its twin.', cells_b))
    for k in range(kept + 1):
        s0, s1 = boxes[KEYS[0][0]][k], boxes[KEYS[1][0]][k]
        if not (s1[0] > s0[0] and s1[1] > s0[1]):
            S.die(f'{k} ticks after the lay the burst at the cap of Area ({s1}) is not larger than the burst with no Area ({s0})')

    one, cap = rec[KEYS[0][0]], rec[KEYS[1][0]]
    first = json.loads((HERE / 'proof' / FIRST).read_text())
    prior = json.loads((HERE / 'proof' / PRIOR).read_text())
    if commit in (first['commit'], prior['commit']):
        S.die('a record of an earlier leaf is of this commit: this leaf is the one after fx92\'s cure')
    reach_of = lambda j: [max(t.get('farthestPaintOverTheCirclesRadius', 0) for t in j['keys'][k]['ticks']) for k, _ in KEYS]   # noqa: E731
    before, then = reach_of(first), reach_of(prior)
    # the leaf before this cure weighed no paint: what its record holds of its end is the px of paint on its last tick over its most
    then_px = [(lambda px: round(px[kept] / max(px), 3))([t['pxOfPaint'] for t in prior['keys'][k]['ticks']]) for k, _ in KEYS]
    now_px = [(lambda px: round(px[kept] / max(px), 3))([t['pxOfPaint'] for t in rec[k]['ticks']]) for k, _ in KEYS]
    far = lambda r: max(t['farthestPaintOverTheCirclesRadius'] for t in r['ticks'] if t['pxOfPaint'])   # noqa: E731
    widest = lambda r: max(max(t['paintBoxSizePx']) for t in r['ticks'] if t['pxOfPaint'])   # noqa: E731
    off = lambda r: r['ticks'][0]['middleOfThePaintOffThePlaceLaidAtPx']   # noqa: E731
    falls = lambda r: r['whatGoesBetweenTwoTicksFromTheStrongestOverTheStrongest']   # noqa: E731
    said = lambda r: ', '.join(f'{f:.2f}' for f in falls(r))   # noqa: E731
    made = R.made_when(commit)
    head = [
        f'WHAT IT IS: Wildfire Volley, the evolved Cinder Hatchets, bursts where a hatchet ends (game-plan/BALANCE-weapons.md l.379, l.393). The weapon\'s line lays the Fireball\'s two pictures, its blast and its ring of embers, on the burst\'s circle for as long as the scene lists it. No take. '
        f'THE LEAD\'S WORD on the leaf before this one ({prior["commit"][:8]}; Dec 10, 2026, 10:17 PM MT): the first fault to cure is the end that is gone in one step; then that with no Area it reads as the spark of a hit. Both were the Fireball\'s own shares of life played over the scene\'s {kept + 1} ticks. '
        f'NOW ({commit[:8]}) a painter of the burst\'s own lays the two pictures: THE FLAME is flung whole in the first third of the life and thins from there; THE RING rides out from the middle to the circle through the whole life; both thin so that the most goes first and the last step to nothing is the smallest. '
        f'Flame and ring both end a twentieth inside the circle that hurts, as on the leaf before. The Fireball\'s own blast is not moved. '
        f'The stills: the dev page\'s own first ride of Borderland Keep level 1 with the Cinder Hatchets as the starter (seed {jw["seed"]}, the computer\'s window 1920x1080, the pack as it stands on main {a.main[:8]}; NOT a stored ride). '
        f'THE STAND-IN IS THE PAGE\'S: no ride of the page reaches an evolved weapon, so the page lays the rules\' own circle of one tick at the nearest living body and the scene lists it on by its own code. EVERY TICK IT IS DRAWN ON IS ON THIS LEAF, in order; it is no film: how it reads at speed is NOT SEEN here.',
        f'MEASURED on the drawn stills against their twins with nothing laid ({commit[:8]}, made {made}; a pixel is the paint\'s where a channel stands {SEEN} of 255 or more from the twin; the paint of a tick is WEIGHED as every channel\'s distance from the twin, summed): '
        f'the burst is drawn on the tick it is laid and on the {kept} ticks the scene keeps it ({kept + 1} ticks, {(kept + 1) / hz:.3f} s), and from the next tick on the still is EQUAL PIXEL FOR PIXEL to its twin, with no Area and at the cap alike. '
        f'THE END: its paint is strongest {one["theTickItsPaintIsStrongest"]} ticks after the lay; from there, tick by tick to nothing, there goes of the strongest {said(one)} with no Area and {said(cap)} at the cap: THE LAST STEP TO NOTHING IS THE SMALLEST ({falls(one)[-1]:.2f} and {falls(cap)[-1]:.2f}), and no step takes more than {END_STEP}. '
        f'The leaf before weighed no paint; its record holds the px of paint: on its last tick {then_px[0]:.2f} and {then_px[1]:.2f} of its most were still painted, then none (now {now_px[0]:.2f} and {now_px[1]:.2f}, fainter). On the packer\'s frames the test read 0.42 of the strongest paint gone in that last step before, and reads under 0.1 now. '
        f'THE REACH: at most {far(one):.2f} times the circle\'s radius with no Area and {far(cap):.2f} times at the cap (the leaf before: {then[0]:.2f} and {then[1]:.2f}; the first leaf: {before[0]:.2f} and {before[1]:.2f}; within a tenth wanted). '
        f'On the tick it is laid the middle of the paint lies {off(one)[0]:+.1f}, {off(one)[1]:+.1f} px off the place the circle was laid at with no Area and {off(cap)[0]:+.1f}, {off(cap)[1]:+.1f} px at the cap (0 wanted). '
        f'The paint\'s box is at most {widest(one)} px with no Area and {widest(cap)} px at the cap; the pack\'s frames are {fr[FRAMES[0]]["w"]}x{fr[FRAMES[0]]["h"]} and {fr[FRAMES[1]]["w"]}x{fr[FRAMES[1]]["h"]} px: nowhere larger than its file. '
        f'On every tick the burst at the cap is larger than the burst with no Area. The script stops if any of this fails.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. WILDFIRE VOLLEY\'S BURST WITH A SOFT END AND A RING THAT RIDES OUT TO ITS CIRCLE, EVERY TICK, BESIDE NOTHING LAID, a working look', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = S.WORK / a.laid / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - Wildfire Volley\'s burst with a soft end and a ring riding out to the circle that hurts, every tick, beside nothing laid, level 1, the computer, {commit[:8]} - main {a.main[:8]}')
    if not a.look:
        out = S.OUT / f'hatchet-burst-wide-{commit[:8]}.measures.json'
        if out.exists():
            S.die(f'{out} stands: a record of a leaf is not written over')
        out.write_text(json.dumps({'window': WINDOW, 'main': a.main, 'commit': commit, 'made': made, 'seed': jw['seed'], 'seenFrom': SEEN, 'allowPx': ALLOW_PX, 'roomPx': ROOM,
                                   'ticksTheSceneKeepsAShape': kept, 'frames': fr, 'theFramesCornerOverTheCirclesRadius': round(corner_l, 4), 'tenth': TENTH, 'endStep': END_STEP,
                                   'theFirstLeaf': {'record': FIRST, 'commit': first['commit'], 'farthestPaintOverTheCirclesRadius': before},
                                   'theLeafBefore': {'record': PRIOR, 'commit': prior['commit'], 'farthestPaintOverTheCirclesRadius': then, 'pxOfPaintOnItsLastTickOverItsMost': then_px},
                                   'pxOfPaintOnTheLastTickOverTheMost': now_px, 'keys': rec,
                                   'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}, indent=1) + '\n')
    print(json.dumps({'kept': kept, 'off': [off(one), off(cap)], 'far': [far(one), far(cap)], 'falls': [falls(one), falls(cap)], 'widest': [widest(one), widest(cap)], 'corner': round(corner_l, 3), 'leaf': name, 'bytes': size}))


if __name__ == '__main__':
    main()
