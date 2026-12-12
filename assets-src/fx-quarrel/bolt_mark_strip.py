#!/usr/bin/env python3
"""
A BOLT OF THE QUARRELMASTER'S TRACKING BURST OVER THE NEXT LINE'S MARK, TICK BY TICK (the keeper's row O1612; the
look sample's list, LOT IG, e-bolt-mark: "a bolt of the Tracking Burst over the next line's mark, tick by tick").
(src/world/effects/shots.ts, the arrowed shot: its two lines by game-plan/BALANCE-feel.md l.200, a dark rim in the
palette's rim colour and inside it a bright line in the palette's bright colour; the marks on the ground are the
scene's and carry the same two colours by the plan.)
NOTHING OF THE GAME MOVES HERE: no file of src/, no take.

THE STILLS, of ONE ride of the dev page (its own rider on Borderland Keep level 4, the fight with the Brigand
Quarrelmaster; NOT a stored ride, NOT the build), on a clean tree of one commit:
  node src/world/effects/dev/still.mjs --windows wide --packed public/assets --out out/work/<dir>/scan --level 1.4 --shotscan 600,30000
  node src/world/effects/dev/still.mjs --windows wide --packed public/assets --out out/work/<dir>/stills --level 1.4 --slowed <ticks> --bareonly --noshots
At each tick the page makes `bare` (THE GAME AS IT IS, nothing laid) and `noshots`: the same tick with the live
missiles left out of the copy the scene is shown (dev.ts, shotsHide; the state untouched). With the missile goes
the mark of ITS OWN line (the scene draws the mark of a line in flight from its missile); the marks of the OTHER
lines stay: so `noshots` shows what lies under the bolt of the next line's mark.
  python3 assets-src/fx-quarrel/bolt_mark_strip.py --dir <dir>/stills --main <sha> [--look] [--faults "..."]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS:
  1. the tree was clean when the stills were made and src/ of this tree is that commit's (git);
  2. at every tick shown `bare` and `noshots` are NOT equal pixel for pixel in the cut shown;
  3. THE MISSILE IS FOUND ON THE STILL, not taken from the state: near the ground point the page states, the pixels
     of the head's colour (shots.ts, QUARREL.head, read by name, to TOL of 255 a channel); the two colours most often
     found about them are its two lines' (read from the still); its BRIGHT LINE is the connected piece of the bright
     colour that lies against the head. On `noshots` the same box holds NO pixel of the head's colour (the twin
     proves the reading);
  4. no two cuts of a flight are equal pixel for pixel.
MEASURED, a tick: THE PLACE: the middle of the bright line's box against the page's stated ground point (the missile
flies over its ground point: the offset is its height, and it is wanted THE SAME on every tick of a flight; the
script says its spread). THE OUTLINE: the pixels of the dark colour are joined into connected pieces; those that
lie against the missile's bright line are its outline. It is JOINED when one of them runs on to the edge of a field
RUN px wider than the cut (a mark's edge line is one piece with it: the outline is no longer a line of its own);
else the script says its px, its pieces (one where the dark line is closed; more where it is open at a corner) and
the GAP: the least distance to any other pixel of that colour in the field. UNDER IT: on `noshots`, the pixels of
the dark colour inside the box of the missile's outline: another line's edge lying where the bolt's own is drawn.
No number of the game is typed here: the cuts, TOL, RUN and the times drawn are the sheet's own frame.
"""
import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-stone'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402

WINDOW = 'wide'
TOL = 2                 # PICK of the reading: a pixel is of a colour where no channel is further from it than this of 255
SEEK = (60, 90, 30)     # PICK of the reading: the missile's paint is sought this far to either side of, above and below the stated ground point, px
CUT = (84, 60)          # the cut about the missile's middle, the window's own pixels
RUN = 24                # PICK of the reading: the field about the cut in which a dark piece is followed, px
TIMES = 4
WIDE = (700, 240)       # the cut of the whole burst at the window's own size


def colours():
    """The missile's own paint, read by name from the painter: nothing of the game is typed here."""
    src = open(ROOT / 'src/world/effects/shots.ts').read()
    body = src[src.index('export const QUARREL = {'):]
    body = body[:body.index('} as const;')]
    out = {}
    for name in ('shaft', 'head', 'vane'):
        m = re.search(r'\b' + name + r':\s*0x([0-9a-fA-F]{6})', body)
        if not m:
            S.die(f'shots.ts, QUARREL holds no colour `{name}`')
        out[name] = np.array([int(m.group(1)[i:i + 2], 16) for i in (0, 2, 4)])
    return out


def of(rgb, colour):
    return np.abs(rgb.astype(int) - colour).max(axis=2) <= TOL


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--look', action='store_true')
    ap.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    folder = S.WORK / a.dir
    hd = json.load(open(folder / 'HEAD.json'))
    if hd.get('trackedOrNewFilesChanged') != 0:
        S.die('the tree was not clean when the stills were made')
    if R.git('diff', '--quiet', hd['commit'], '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {hd["commit"][:8]}')
    paint = colours()
    facts = json.load(open(folder / f'slowed-{WINDOW}.json'))
    by = {}
    for f in facts:
        by.setdefault(f['tick'], {})[f['what']] = f
    flights = {}
    for t in sorted(by):
        shots = by[t]['bare'].get('shots') or []
        if len(shots) == 1:
            flights.setdefault(shots[0]['id'], []).append(t)
        elif len(shots) > 1:
            S.die(f'tick {t}: more than one missile in flight; the script reads one')
    if not flights:
        S.die('no tick of these stills holds a missile in flight')
    cells, pics, wide = [], {}, {}
    for shot_id, ticks in flights.items():
        for t in ticks:
            bare, none = by[t]['bare'], by[t]['noshots']
            if bare['body'] != none['body'] or json.dumps(bare['knight'], sort_keys=True) != json.dumps(none['knight'], sort_keys=True):
                S.die(f'tick {t}: the two stills do not name one body and one place of the knight')
            pa = np.asarray(Image.open(folder / bare['file']).convert('RGB'))
            pb = np.asarray(Image.open(folder / none['file']).convert('RGB'))
            h, w = pa.shape[:2]
            gx, gy = bare['shots'][0]['groundPx']
            sx0, sx1, sy0, sy1 = round(gx) - SEEK[0], round(gx) + SEEK[0], round(gy) - SEEK[1], round(gy) + SEEK[2]
            if sx0 < 0 or sy0 < 0 or sx1 > w or sy1 > h:
                S.die(f'tick {t}: the field sought runs past the window')
            seek = pa[sy0:sy1, sx0:sx1]
            head = of(seek, paint['head'])
            if not head.any():
                S.die(f'tick {t}: no pixel of the head\'s colour near the stated ground point: the missile is not found on the still')
            # the two lines' colours, read from the still: the two colours most often found within three pixels of the head's paint
            about = ndimage.binary_dilation(head, iterations=4) & ~head
            near = [c for c, _ in Counter(map(tuple, seek[about].tolist())).most_common(2)]
            if len(near) < 2:
                S.die(f'tick {t}: two line colours are not found about the head')
            dark, bright = sorted((np.array(c) for c in near), key=lambda c: int(c.sum()))
            # THE MISSILE ON THE STILL: its bright line, the connected piece of the bright colour that lies against the most pixels of the
            # head's colour. The missile is drawn over the marks and its dark rim lies outside its bright line, so that piece is its own.
            bl, _ = ndimage.label(of(seek, bright), structure=np.ones((3, 3)))
            touch = Counter(bl[ndimage.binary_dilation(head, iterations=2) & (bl > 0)].tolist())
            if not touch:
                S.die(f'tick {t}: no bright line lies against the head\'s paint')
            own = np.zeros((h, w), bool)
            own[sy0:sy1, sx0:sx1] = bl == touch.most_common(1)[0][0]
            ys, xs = np.nonzero(own)
            box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
            mx, my = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
            if of(pb[box[1]:box[3], box[0]:box[2]], paint['head']).any():
                S.die(f'tick {t}: the still without the shot holds the head\'s colour at the missile\'s place: the twin does not prove the reading')
            cut = (round(mx) - CUT[0] // 2, round(my) - CUT[1] // 2, round(mx) - CUT[0] // 2 + CUT[0], round(my) - CUT[1] // 2 + CUT[1])
            field = (cut[0] - RUN, cut[1] - RUN, cut[2] + RUN, cut[3] + RUN)
            if field[0] < 0 or field[1] < 0 or field[2] > w or field[3] > h:
                S.die(f'tick {t}: the field about the cut runs past the window')
            fa = pa[field[1]:field[3], field[0]:field[2]]
            fb = pb[field[1]:field[3], field[0]:field[2]]
            dk = of(fa, dark)
            dl, _ = ndimage.label(dk, structure=np.ones((3, 3)))
            # THE OUTLINE: every piece of the dark colour that lies against the missile's bright line
            against = ndimage.binary_dilation(own[field[1]:field[3], field[0]:field[2]], structure=np.ones((3, 3)))
            ids = sorted(set(dl[against & dk].tolist()))
            if not ids:
                S.die(f'tick {t}: no pixel of the dark rim\'s colour lies against the missile\'s bright line')
            loop = np.isin(dl, ids)
            edge = np.zeros_like(loop)
            edge[0, :] = edge[-1, :] = edge[:, 0] = edge[:, -1] = True
            joined = bool((loop & edge).any())
            other = dk & ~loop
            gap = None
            if not joined and other.any():
                gap = round(float(ndimage.distance_transform_edt(~other)[loop].min()), 1)
            # under it: on the still without the shot, the dark colour inside the box of the missile's outline (its paint and its two lines)
            rim = 5
            ub = (box[0] - rim - field[0], box[1] - rim - field[1], box[2] + rim - field[0], box[3] + rim - field[1])
            under = int(of(fb, dark)[ub[1]:ub[3], ub[0]:ub[2]].sum())
            ca, cb = pa[cut[1]:cut[3], cut[0]:cut[2]], pb[cut[1]:cut[3], cut[0]:cut[2]]
            if np.array_equal(ca, cb):
                S.die(f'tick {t}: the cut with the bolt equals the cut without it pixel for pixel')
            pics[t] = (ca, cb)
            cells.append({'tick': t, 'flight': shot_id, 'tickOfTheFlight': t - ticks[0], 'brightLinePx': int(len(xs)), 'brightLineBoxPx': [box[2] - box[0], box[3] - box[1]], 'missileMiddlePx': [mx, my], 'groundPointStatedPx': [gx, gy],
                          'offsetFromTheGroundPointPx': [round(mx - gx, 2), round(my - gy, 2)], 'darkColourRead': [int(v) for v in dark], 'brightColourRead': [int(v) for v in bright], 'outlinePiecePx': int(loop.sum()), 'outlinePieces': len(ids),
                          'joinedToAnotherDarkLine': joined, 'gapToTheNextDarkPx': gap, 'darkOfOtherMarksUnderItsOutlineBoxPx': under, 'cutInTheWindowPx': cut,
                          'boss': {'act': bare['body']['state'], 'share': bare['body']['share']}})
        # the whole burst at the window's own size: at the first tick of the flight that is joined, else its third
        mine = [c for c in cells if c['flight'] == shot_id]
        pick = next((c for c in mine if c['joinedToAnotherDarkLine']), mine[min(2, len(mine) - 1)])
        t = pick['tick']
        pa = np.asarray(Image.open(folder / by[t]['bare']['file']).convert('RGB'))
        mx, my = pick['missileMiddlePx']
        x0 = min(max(round(mx) - WIDE[0] // 3, 0), pa.shape[1] - WIDE[0])
        y0 = min(max(round(my) - WIDE[1] // 2, 0), pa.shape[0] - WIDE[1])
        wide[shot_id] = (t, pa[y0:y0 + WIDE[1], x0:x0 + WIDE[0]])
    for shot_id in flights:
        mine = [c['tick'] for c in cells if c['flight'] == shot_id]
        S.differ([(f'tick {t}', pics[t][0]) for t in mine], f'the cuts of flight {shot_id}')
    big = lambda arr: np.repeat(np.repeat(arr, TIMES, axis=0), TIMES, axis=1)   # noqa: E731

    def word(c):
        if c['joinedToAnotherDarkLine']:
            return f'tick {c["tick"]}: JOINED to another dark line ({c["outlinePiecePx"]} px in one piece); {c["darkOfOtherMarksUnderItsOutlineBoxPx"]} px of another mark\'s dark edge under it'
        gap = 'no other dark line in the field' if c['gapToTheNextDarkPx'] is None else f'the next dark line {c["gapToTheNextDarkPx"]} px off'
        return f'tick {c["tick"]}: its own line, {c["outlinePiecePx"]} px in {c["outlinePieces"]} piece{"s" if c["outlinePieces"] > 1 else ""}; {gap}; {c["darkOfOtherMarksUnderItsOutlineBoxPx"]} px of another mark under it'
    order = {i: n for n, i in enumerate(sorted(flights), 1)}
    names = {1: 'THE FIRST BOLT', 2: 'THE SECOND BOLT', 3: 'THE THIRD BOLT'}
    rows = [(f'WHAT A PLAYER SEES, the window\'s own size (100 percent), {WIDE[0]}x{WIDE[1]} px: each bolt of the burst in flight over the marks, at its first joined tick (else its third).',
             [(f'{names.get(order[i], "A BOLT")}, tick {wide[i][0]}', wide[i][1]) for i in sorted(flights)])]
    for i in sorted(flights):
        mine = [c for c in cells if c['flight'] == i]
        rows.append((f'{names.get(order[i], "A BOLT")} (missile {i}), every tick of its first {len(mine)}, {TIMES} times the window\'s size, NOT smoothed, {CUT[0]}x{CUT[1]} px about the missile. THE GAME AS IT IS.',
                     [(word(c), big(pics[c['tick']][0])) for c in mine]))
        rows.append(('THE SAME TICKS AND PLACES WITHOUT THE SHOT (the dev page leaves the missile out; the mark of its own line goes with it): what lies under the bolt of the OTHER lines\' marks.',
                     [(f'tick {c["tick"]}', big(pics[c['tick']][1])) for c in mine]))
    made = R.made_when(hd['commit'])
    f0 = facts[0]
    said = []
    for i in sorted(flights):
        mine = [c for c in cells if c['flight'] == i]
        joined = [c['tick'] for c in mine if c['joinedToAnotherDarkLine']]
        free = [c for c in mine if not c['joinedToAnotherDarkLine']]
        offs = np.array([c['offsetFromTheGroundPointPx'] for c in (free or mine)])
        gaps = [c['gapToTheNextDarkPx'] for c in free if c['gapToTheNextDarkPx'] is not None]
        said.append(f'{names.get(order[i], "a bolt").lower()} (ticks {mine[0]["tick"]} to {mine[-1]["tick"]}): its outline is JOINED to another dark line on {len(joined)} of {len(mine)} ticks'
                    + (f' ({", ".join(str(t) for t in joined)})' if joined else '')
                    + (f'; on the others it is a line of its own of {min(c["outlinePiecePx"] for c in free)} to {max(c["outlinePiecePx"] for c in free)} px, in one piece on {sum(1 for c in free if c["outlinePieces"] == 1)} of {len(free)} ticks and in two or more on the rest (the dark line open at a corner of the arrow)' if free else '')
                    + (f', the next dark line {min(gaps)} px off at the nearest' if gaps else '')
                    + f'; another mark\'s dark edge under its outline\'s box: {max(c["darkOfOtherMarksUnderItsOutlineBoxPx"] for c in mine)} px at the most, on {sum(1 for c in mine if c["darkOfOtherMarksUnderItsOutlineBoxPx"] > 0)} ticks'
                    + f'; THE PLACE: the missile\'s middle stands {offs[:, 0].mean():+.1f} px across and {offs[:, 1].mean():+.1f} px down from the ground point the page states (its height over the ground), the same to within {max(np.ptp(offs[:, 0]), np.ptp(offs[:, 1])):.1f} px on every tick where its outline is its own (on a joined tick its bright line is read only in part)')
    head = [
        f'WHAT IT IS: the Brigand Quarrelmaster\'s Tracking Burst, three lines one after the other, each with its mark on the ground and then its bolt. By the plan (game-plan/BALANCE-feel.md l.200) a shot carries two lines round it, a dark rim and a bright line, in the same two colours as the edge of a mark on the ground. '
        f'The keeper\'s row O1612: "A bolt of the Tracking Burst loses its outline for a tick or two where it crosses the next line\'s mark, whose two colours are the bolt\'s own". THE QUESTION: does it, on today\'s main, and for how long? '
        f'The stills: the dev page\'s own rider on Borderland Keep level 4, the fight with {f0["body"]["body"]} (seed {f0["seed"]}, the computer\'s window {f0["width"]}x{f0["height"]}, {f0["pxPerL"]:.2f} px a L, the pack as it stands on main {a.main[:8]}; NOT a stored ride, NOT the build), '
        f'the game as it is, nothing laid; the twin of each tick is the same tick with the missile left out by the dev page. Of {hd["commit"][:8]} (made {made}). Stills, no film; the first ticks of each flight, not its end; one burst, one window: the other three windows are NOT on this leaf.',
        f'MEASURED on the stills themselves (the missile found by its own paint\'s colours, read by name from shots.ts; the dark rim\'s colour read from the still: {tuple(cells[0]["darkColourRead"])}; a piece of that colour is JOINED when it runs from the missile to the edge of a field {RUN} px wider than the cut): '
        + '; '.join(said) + '. Every cut with the bolt differs from its twin; no two cuts of a flight are equal; on no twin does the head\'s colour stand at the missile\'s place.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. A BOLT OF THE TRACKING BURST OVER THE NEXT LINE\'S MARK, TICK BY TICK: DOES IT KEEP ITS OUTLINE? a working look, the game as it is (row O1612)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = folder / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - A bolt of the Tracking Burst over the next lines mark, every tick, with the shot and without, Borderland Keep level 4 from tick {min(by)}, the computer, the page of {hd["commit"][:8]} - main {a.main[:8]}')
    out = {'window': WINDOW, 'main': a.main, 'page': hd, 'made': made, 'seed': f0['seed'], 'level': f0['level'], 'pxPerL': f0['pxPerL'], 'paintReadByName': {k: [int(x) for x in v] for k, v in paint.items()},
           'reading': {'tol': TOL, 'seekPx': SEEK, 'cutPx': CUT, 'runPx': RUN}, 'ticks': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'bolt-mark-wide-{hd["commit"][:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'said': said, 'leaf': out['leaf']}))
    for c in cells:
        print(c['tick'], c['brightLinePx'], c['brightLineBoxPx'], c['outlinePieces'], c['offsetFromTheGroundPointPx'], c['outlinePiecePx'], c['joinedToAnotherDarkLine'], c['gapToTheNextDarkPx'], c['darkOfOtherMarksUnderItsOutlineBoxPx'])


if __name__ == '__main__':
    main()
