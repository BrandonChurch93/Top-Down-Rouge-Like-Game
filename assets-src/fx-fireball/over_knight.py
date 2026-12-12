#!/usr/bin/env python3
"""
THE FIREBALL'S BLAST WHERE IT LANDS ON THE KNIGHT, AS THE GAME DRAWS IT, EVERY TICK (the keeper's row O2651, e-fireball of
the look sample's list: "the Fireball's blast over the knight": the pair `fireball`, `circle`, STATED from the code, not
seen). NO TAKE; nothing of the game moves. A working look under the guard.

  the lead's word of Dec 10, 2026, 10:17 PM MT (fx92): "no look that moves is listed for a round on stills alone; a strip
  of every step in motion, or a film, goes with the head".

THE RIDE is the game's own (assets-src/fx-falcon/falcon_ride.mjs --weapon fireball --look fireball --every --kept --dangers: the
real rules, the riders' own rider with the Fireball as his starter, kept alive; NOT a stored ride). Nothing is laid by the
dev page: the rules fire the weapon and the scene lists the rules' own circles.

  pick <scan> --form base|evolved --out out/work/lines/<name>/moments.json
      Of the ride's blasts of that form (a circle of the weapon in its phase `live`: the ticks it hurts), those whose strip
      holds no hand of cards and stands EDGE inside the view; taken: the one whose place lies NEAREST THE KNIGHT on the
      tick it lands (none is chosen by the eye). The strip: BEFORE ticks before it lands, the ticks it hurts, the ticks
      the scene keeps the circle after (kinds.ts SHAPE_KEPT_S), AFTER after.
  FOUR SETS OF STILLS of those ticks, the tree clean, one commit, each with a HEAD.json (src/world/effects/dev/still.mjs
  --replay <the ride> --tick <the tick before the strip> --more <the strip's ticks>):
      game     no word more: THE GAME AS IT IS
      nofire   --muteshapes fireball             the weapon's shapes painted by nothing
      norider  --hiderider                       the knight's picture painted by nothing
      neither  --muteshapes fireball --hiderider
  sheet --dir lines/<name> --main <sha> [--look] [--of N --leaf K] [--faults "..."]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS: the tree was clean and one
commit made every still; no kind is drawn as a stand-in; every still is of the ride as recorded, at the share 0 of its
tick; each set's record says its own words of the page and no other (the muted look, the hidden knight); the knight's
picture is found on every tick (nofire differs from neither); on every tick the blast hurts the game differs from nofire
and from norider; no two cuts set side by side are equal pixel for pixel.

WHAT IS MEASURED, tick by tick, on the drawn pictures alone (never on the state):
  THE KNIGHT'S PIXELS   where nofire differs from neither (his picture, as the rider's painter lays it);
  THE WEAPON'S PAINT    where norider differs from neither by more than SEEN;
  of his pixels: how many lie under the weapon's paint; how many of those the game shows changed by more than SEEN from
  nofire (THE PAINT LIES OVER HIM THERE), how many equal to nofire to the pixel (he is drawn whole: the paint is under him
  or does not reach), how many equal to norider to the pixel (he is NOT DRAWN AT ALL there);
  HOW MUCH OF HIM SHOWS THROUGH: over his pixels under the paint, the sum of the game's distance from norider over the sum
  of nofire's distance from neither (1 = as plain as without the weapon, 0 = gone).

No number of the game is typed here: the ticks the blast hurts are the scan's (the rules' phase), the kept time the
scene's file's, the step rate src/data/settings.json's. BEFORE, AFTER, REACH, ROOM_L, PER are this sheet's own frame;
SEEN and EDGE are cap_states.py's.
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
sys.path.insert(0, str(ROOT / 'assets-src/fx-frost'))
import line_strip as LS  # noqa: E402  (sets the path of cap_states, fx-pyre's sheet and fx-stone's reader)
C, S, R = LS.C, LS.S, LS.R

LOOK = 'fireball'
BEFORE = 2      # PICK, ticks shown before the blast lands (the ball's flight and the tell)
AFTER = 2       # PICK, ticks shown after the scene lets the circle go
REACH = 1.5     # PICK, the cut holds this many radii about the blast's place (the paint may reach past the circle that hurts)
ROOM_L = (1.3, 2.4, 0.7)   # PICK, lengths about the knight's ground point held by the cut: to each side, up, down (his picture)
PER = 11        # PICK, ticks a leaf at the most
SIDES = {'game': ([], False), 'nofire': ([LOOK], False), 'norider': ([], True), 'neither': ([LOOK], True)}


def pick(a):
    s = json.load(open(a.scan))
    if s.get('weapon') != LOOK or s.get('look', LOOK) != LOOK:
        S.die(f'{a.scan}: a scan of the weapon {s.get("weapon")}, the look {s.get("look")}')
    kept, kept_by = LS.kept_ticks('sector')
    steps = {}
    for ln in s['lines']:
        steps.setdefault(ln['tick'], []).append(ln)
    plain = {t: v[0] for t, v in steps.items() if len(v) == 1 and v[0]['overlay'] is None and v[0]['phase'] == 'live'}
    live = {}
    for t in sorted(steps):
        for sh in steps[t][0]['shapes']:
            if sh['kind'] == 'circle' and sh['phase'] == 'live' and steps[t][0]['form'] == a.form:
                live.setdefault(sh['id'], []).append(t)
    counts = {'blastsOfTheForm': len(live), 'theKnightInsideTheCircleOnTheTickItLands': 0, 'aHandOpenOnATickOfTheStrip': 0, 'nearTheEdge': 0}
    found = []
    for i, ts in live.items():
        t0, t1 = ts[0], ts[-1]
        ticks = list(range(t0 - BEFORE, t1 + kept + AFTER + 1))
        ln0 = steps[t0][0]
        sh = next(o for o in ln0['shapes'] if o['id'] == i)
        gap = math.hypot(sh['x'] - ln0['x'], sh['y'] - ln0['y'])
        if gap <= sh['r']:
            counts['theKnightInsideTheCircleOnTheTickItLands'] += 1
        if any(q not in plain for q in ticks + [t0 - BEFORE - 1, t0 - BEFORE - 2]) or ts != list(range(t0, t1 + 1)):
            counts['aHandOpenOnATickOfTheStrip'] += 1
            continue
        reach = sh['r'] * REACH + C.EDGE
        if not all(abs(sh['x'] - plain[q]['view']['x']) <= plain[q]['view']['w'] / 2 - reach and abs(sh['y'] - plain[q]['view']['y']) <= plain[q]['view']['h'] / 2 - reach
                   and abs(plain[q]['x'] - plain[q]['view']['x']) <= plain[q]['view']['w'] / 2 - ROOM_L[0] - C.EDGE and abs(plain[q]['y'] - plain[q]['view']['y']) <= plain[q]['view']['h'] / 2 - ROOM_L[1] - C.EDGE
                   for q in ticks):
            counts['nearTheEdge'] += 1
            continue
        found.append((gap, t0, t1, sh, ticks))
    if not found:
        S.die(f'{a.scan}: none taken: {counts}')
    found.sort(key=lambda f: (f[0], f[1]))
    gap, t0, t1, sh, ticks = found[0]
    moments = []
    for q in ticks:
        ln, pl = plain[q], plain[q - 1]
        now = next((o for o in ln['shapes'] if o['id'] == sh['id']), None)
        moments.append({'look': LOOK, 'form': a.form, 'rank': steps[t0][0]['rank'], 'starter': s['weapon'], 'level': s['level'], 'window': s['window'], 'seed': s['seed'], 'scan': str(a.scan),
                        'replay': str(a.scan).replace('.scan.json', '.json'), 'tick': q, 'step': ln['step'], 'phase': now['phase'] if now else None, 'hurts': t0 <= q <= t1,
                        'shape': {k: sh[k] for k in ('id', 'x', 'y', 'r', 'from', 'until')}, 'shapesOfTheWeaponListed': len(ln['shapes']),
                        'view': ln['view'], 'viewOfTheStepBefore': pl['view'], 'knight': {'x': ln['x'], 'y': ln['y']}, 'knightAStepBefore': {'x': pl['x'], 'y': pl['y']},
                        'theKnightFromTheBlastsPlaceL': round(math.hypot(sh['x'] - ln['x'], sh['y'] - ln['y']), 3)})
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_text(json.dumps({'counts': counts, 'fit': len(found), 'keptTicks': kept, 'keptBy': kept_by, 'hurtsOnTicks': [t0, t1], 'theKnightFromItsPlaceOnTheTickItLandsL': round(gap, 3),
                                       'theFitNearestFirstL': [round(f[0], 2) for f in found[:8]], 'moments': moments}, indent=1) + '\n')
    print(f'{s["level"]} {s["window"]} {LOOK} {a.form}: {counts}; {len(found)} fit; taken: circle {sh["id"]}, r {sh["r"]:.2f} L, hurts on ticks {t0} to {t1}, the knight {gap:.2f} L from its place as it lands; kept {kept} ticks ({kept_by})')
    print('ticks', ticks[0] - 1, ','.join(str(q) for q in ticks))


def sheet(a):
    folder = S.WORK / a.dir
    book = json.load(open(folder / 'moments.json'))
    moments = book['moments']
    m0 = moments[0]
    win = m0['window']
    stills, heads = {}, set()
    for side in SIDES:
        d = folder / side
        hd = json.load(open(d / 'HEAD.json'))
        if hd.get('trackedOrNewFilesChanged') != 0:
            S.die(f'{d}: the tree was not clean when the stills were made')
        heads.add(hd['commit'])
        for fp in sorted(d.glob('FACTS-t*.json')):
            fj = json.load(open(fp))
            for st in fj['stills']:
                if st['mode'] == 'painted' and st['window'] == win:
                    stills[(side, st['tick'])] = (fj, st)
    if len(heads) != 1:
        S.die(f'the stills are of more than one commit: {sorted(heads)}')
    head_sha = heads.pop()
    if R.git('diff', '--quiet', head_sha, '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {head_sha[:8]}')
    pics = {}
    for m in moments:
        for side, (muted_want, hidden_want) in SIDES.items():
            if (side, m['tick']) not in stills:
                S.die(f'{a.dir}/{side}: no painted still of tick {m["tick"]}')
            fj, st = stills[(side, m['tick'])]
            if st['counts']['standIns'] != 0:
                S.die(f'{side}, tick {m["tick"]}: the page drew {st["counts"]["standIns"]} kinds as stand-ins')
            if fj.get('replay') != m['replay'] or not str(fj['rideAs'].get(win, '')).startswith('as recorded'):
                S.die(f'{side}: the still is not of the replay {m["replay"]} as it was recorded')
            if ((st.get('mutedShapes') or {}).get('looks') or []) != muted_want:
                S.die(f'{side}, tick {m["tick"]}: the muted looks are {(st.get("mutedShapes") or {}).get("looks")}')
            if bool(st.get('riderHidden')) != hidden_want:
                S.die(f'{side}, tick {m["tick"]}: the record\'s riderHidden is {st.get("riderHidden")}')
            if st.get('share') not in (None, 0):
                S.die(f'{side}, tick {m["tick"]}: the still is drawn at the share {st.get("share")} of its tick')
            pics[(side, m['tick'])] = np.asarray(Image.open(ROOT / st['file']).convert('RGB')).astype(np.int16)
    st0 = stills[('game', m0['tick'])][1]
    k = st0['pxPerL']
    h, w = pics[('game', m0['tick'])].shape[:2]
    if abs(k - w / m0['view']['w']) > 0.01:
        S.die('the stills are not of the scan\'s view')
    # the cut, one box for the strip: the blast's place REACH radii wide and the knight's room, each as drawn (a still stands at the share 0 of its
    # tick: through the view of the step before, the knight where he stood a step before), over every tick
    sh = m0['shape']
    x0 = y0 = 1e9
    x1 = y1 = -1e9
    drawn_at = {}
    for m in moments:
        v = m['viewOfTheStepBefore']
        kt = w / v['w']   # the camera may draw nearer or farther from tick to tick: each still by the width of its own view, never by the first still's
        place = lambda x, y: (w / 2 + (x - v['x']) * kt, h / 2 + (y - v['y']) * kt)   # noqa: E731
        bx, by = place(sh['x'], sh['y'])
        nx, ny = place(m['knightAStepBefore']['x'], m['knightAStepBefore']['y'])
        drawn_at[m['tick']] = (bx, by, nx, ny, kt)
        r = sh['r'] * REACH * kt
        x0, y0 = min(x0, bx - r, nx - ROOM_L[0] * kt), min(y0, by - r, ny - ROOM_L[1] * kt)
        x1, y1 = max(x1, bx + r, nx + ROOM_L[0] * kt), max(y1, by + r, ny + ROOM_L[2] * kt)
    cut = (math.floor(x0), math.floor(y0), math.ceil(x1), math.ceil(y1))
    if cut[0] < 0 or cut[1] < 0 or cut[2] > w or cut[3] > h:
        S.die(f'the cut {cut} runs past the window')
    crop = lambda arr: arr[cut[1]:cut[3], cut[0]:cut[2]]   # noqa: E731
    cells, shown = [], {}
    for m in moments:
        t = m['tick']
        g, nf, nr, ne = (crop(pics[(side, t)]) for side in SIDES)
        knight = np.abs(nf - ne).max(axis=2) > 0
        paint = np.abs(nr - ne).max(axis=2) > C.SEEN
        if not knight.any():
            S.die(f'tick {t}: the knight\'s picture is not found (nofire equals neither in the cut)')
        both = knight & paint
        ch = np.abs(g - nf).max(axis=2)
        over = both & (ch > C.SEEN)
        bx, by, nx, ny, kt = drawn_at[t]
        c = {'tick': t, 'theBlastHurts': m['hurts'], 'phaseOfTheCircle': m['phase'], 'theKnightFromTheBlastsPlaceL': m['theKnightFromTheBlastsPlaceL'], 'pxPerL': round(kt, 3),
             'theBlastsPlaceDrawnAtPx': [round(bx, 1), round(by, 1)], 'theKnightsGroundPointDrawnAtPx': [round(nx, 1), round(ny, 1)],
             'knightPx': int(knight.sum()), 'paintPx': int(paint.sum()), 'knightPxUnderThePaint': int(both.sum()),
             'ofThoseChangedByMoreThanSeen': int(over.sum()), 'ofThoseEqualToTheStillWithoutTheWeapon': int((both & (ch == 0)).sum()),
             'ofThoseEqualToTheStillWithoutTheKnight': int((both & (np.abs(g - nr).max(axis=2) == 0)).sum()),
             'greatestChangeOnTheKnightOf255': int(ch[knight].max()), 'meanChangeOnHisPxUnderThePaintOf255': round(float(ch[both].mean()), 1) if both.any() else None}
        c['shareOfTheKnightUnderThePaint'] = round(c['knightPxUnderThePaint'] / c['knightPx'], 3)
        c['shareOfTheKnightThePaintLiesOver'] = round(c['ofThoseChangedByMoreThanSeen'] / c['knightPx'], 3)
        if both.any():
            was = int(np.abs(nf - ne)[both].sum())
            c['howMuchOfHimShowsThrough'] = round(float(np.abs(g - nr)[both].sum()) / was, 3)
        if m['shapesOfTheWeaponListed'] == 1:
            # the paint against the round of the rules, on the whole still: only where the scene lists this one shape of the weapon and no other
            whole = np.abs(pics[('norider', t)] - pics[('neither', t)]).max(axis=2) > C.SEEN
            yy, xx = np.nonzero(whole)
            ys, xs = np.mgrid[0:h, 0:w]
            disc = np.hypot(xs - bx, ys - by) <= sh['r'] * kt
            if len(xx) and disc.any():
                c['thePaintsFarthestPxFromTheBlastsPlaceL'] = round(float(np.hypot(xx - bx, yy - by).max()) / kt, 2)
                c['thatAsAShareOfTheRadius'] = round(c['thePaintsFarthestPxFromTheBlastsPlaceL'] / sh['r'], 2)
                c['shareOfTheRoundUnderThePaint'] = round(float((whole & disc).sum()) / float(disc.sum()), 2)
                c['paintPxOutsideTheRound'] = int((whole & ~disc).sum())
        if m['hurts'] and (not (g != nf).any() or not (g != nr).any()):
            S.die(f'tick {t}: the blast hurts, and the game\'s still equals a twin')
        cells.append(c)
        mark = np.where(over, 255, np.where(knight, 120, np.where(paint, 55, 0))).astype(np.uint8)
        shown[t] = (g.astype(np.uint8), nf.astype(np.uint8), nr.astype(np.uint8), mark[:, :, None].repeat(3, axis=2))
    ticks = [c['tick'] for c in cells]
    by = {c['tick']: c for c in cells}
    hurt = [c for c in cells if c['theBlastHurts']]
    S.differ([(str(t), shown[t][0]) for t in ticks], 'the game\'s cuts')
    for c in hurt:
        S.differ([('game', shown[c['tick']][0]), ('nofire', shown[c['tick']][1]), ('norider', shown[c['tick']][2])], f'tick {c["tick"]}')
    worst = max(cells, key=lambda c: c['shareOfTheKnightThePaintLiesOver'])
    least = min((c for c in cells if 'howMuchOfHimShowsThrough' in c), key=lambda c: c['howMuchOfHimShowsThrough'], default=None)
    made = R.made_when(head_sha)

    def close(t, i, half):
        c = shown[t][i]
        return np.asarray(Image.fromarray(c).resize((c.shape[1] // 2, c.shape[0] // 2), Image.LANCZOS)) if half else c

    bands, part = [ticks[i:i + PER] for i in range(0, len(ticks), PER)], ''
    if a.of:
        n = -(-len(ticks) // a.of)
        bands = [ticks[(a.leaf - 1) * n:a.leaf * n]]
        part = f', leaf {a.leaf} of {a.of}, ticks {bands[0][0]} to {bands[0][-1]}'
    cw, chh = cut[2] - cut[0], cut[3] - cut[1]
    pc = lambda x: f'{x * 100:.0f}'   # noqa: E731
    word = lambda c: (f'tick {c["tick"]}: ' + ('THE BLAST HURTS' if c['theBlastHurts'] else ('before it lands' if c['tick'] < hurt[0]['tick'] else 'after')) + f'; the knight {c["theKnightFromTheBlastsPlaceL"]:.2f} L from its place; '   # noqa: E731
                      f'of his {c["knightPx"]} px {pc(c["shareOfTheKnightUnderThePaint"])} of 100 lie under the weapon\'s paint and {pc(c["shareOfTheKnightThePaintLiesOver"])} of 100 are changed by it'
                      + (f'; he shows through at {pc(c["howMuchOfHimShowsThrough"])} of 100' if 'howMuchOfHimShowsThrough' in c else ''))
    rows = []
    for band in bands:
        of = '' if len(bands) == 1 else f' Ticks {band[0]} to {band[-1]}.'
        rows.append((f'WHAT A PLAYER SEES, the window\'s own size (100 percent), {cw}x{chh} px about the blast and the knight, every tick: THE GAME AS IT IS.{of}', [(word(by[t]), close(t, 0, False)) for t in band]))
        rows.append((f'THE SAME WITHOUT THE WEAPON (the dev page paints the shapes of the look `{LOOK}` by nothing), at HALF the size.{of}', [(f'tick {t}', close(t, 1, True)) for t in band]))
        rows.append((f'THE SAME WITHOUT THE KNIGHT (the dev page paints his picture by nothing), at HALF the size.{of}', [(f'tick {t}', close(t, 2, True)) for t in band]))
        rows.append((f'WHERE: white = a pixel of the knight\'s picture that the game shows changed by more than {C.SEEN} of 255 under the weapon\'s paint (the paint lies OVER him there); grey = his other pixels; dark = the weapon\'s paint beside him; black = neither (at HALF the size).{of}',
                     [(f'tick {t}; {by[t]["ofThoseChangedByMoreThanSeen"]} px of him changed', close(t, 3, True)) for t in band]))
    ints = lambda key, cs=None: ', '.join(str(c.get(key)) for c in (cs or cells))   # noqa: E731
    head = [
        f'WHAT IT IS: the Fireball\'s blast (the look `{LOOK}`, the circle of the rules, {sh["r"]:.2f} L in radius; the weapon in its form `{m0["form"]}` at rank {m0["rank"]}) on the tick it lands and to its end, WHERE IT LANDS ON THE KNIGHT: '
        f'of the ride\'s {book["counts"]["blastsOfTheForm"]} blasts of this form {book["counts"]["theKnightInsideTheCircleOnTheTickItLands"]} land with the knight inside the circle, {book["fit"]} fit a strip (no hand open, {C.EDGE} L inside the view); '
        f'taken, by the script and not by the eye: the one that lands nearest him, {book["theKnightFromItsPlaceOnTheTickItLandsL"]:.2f} L from his ground point. It hurts on ticks {book["hurtsOnTicks"][0]} to {book["hurtsOnTicks"][1]} (the rules\' phase `live`, by the scan); '
        f'the scene keeps the circle {book["keptTicks"]} ticks after ({book["keptBy"]}). Here every tick: {BEFORE} before it lands to {AFTER} after the scene lets it go ({ticks[0]} to {ticks[-1]}). '
        f'{LS.LEVELS.get(m0["level"], m0["level"])}, {C.WINDOWS[win]}; the ride: the real rules, the riders\' own rider with the weapon `{m0["starter"]}` as his starter, kept alive by the contract\'s switch of a test, seed {m0["seed"]}; NOT a stored ride. '
        f'On these ticks the scene lists {min(m["shapesOfTheWeaponListed"] for m in moments)} to {max(m["shapesOfTheWeaponListed"] for m in moments)} shapes of the weapon in all: the weapon\'s paint measured here is that of ALL of them in the cut, not of the one circle alone. '
        f'The stills: the effects\' dev page playing that replay as recorded, of {head_sha[:8]} over main {a.main[:8]} (made {made}); stills, no film; the other windows are NOT on this leaf. A still of this page is drawn at the tick\'s start (the share 0).',
        f'MEASURED on the stills themselves (read back from the drawn pictures, not from the state), four stills a tick: the game; the game without the weapon\'s shapes; without the knight\'s picture; without both. THE KNIGHT\'S PIXELS: where the still without the weapon differs from the still without both. '
        f'THE WEAPON\'S PAINT: where the still without the knight differs from the still without both by more than {C.SEEN} of 255. Tick by tick, his pixels: {ints("knightPx")}; of them under the weapon\'s paint: {ints("knightPxUnderThePaint")}; '
        f'of those the game shows changed by more than {C.SEEN} from the still without the weapon (THE PAINT LIES OVER HIM): {ints("ofThoseChangedByMoreThanSeen")}; equal to that still to the pixel (he is drawn whole): {ints("ofThoseEqualToTheStillWithoutTheWeapon")}; '
        f'equal to the still without the knight to the pixel (he is NOT DRAWN AT ALL there): {ints("ofThoseEqualToTheStillWithoutTheKnight")}. The greatest change on him, of 255: {ints("greatestChangeOnTheKnightOf255")}. '
        f'HOW MUCH OF HIM SHOWS THROUGH under the paint (the game\'s distance from the still without him over his own distance from the ground without the weapon; 100 = as plain as without the weapon, 0 = gone), of 100: '
        f'{", ".join(pc(c["howMuchOfHimShowsThrough"]) if "howMuchOfHimShowsThrough" in c else "none under it" for c in cells)}. '
        f'THE WORST TICK: {worst["tick"]}, the paint over {pc(worst["shareOfTheKnightThePaintLiesOver"])} of 100 of his picture' + (f'; he shows through least on tick {least["tick"]}, at {pc(least["howMuchOfHimShowsThrough"])} of 100' if least else '') + '. No two cuts set side by side are equal pixel for pixel.',
        *([f'THE PAINT AGAINST THE ROUND OF THE RULES (r {sh["r"]:.2f} L about the blast\'s place; on the whole still, the ticks where the scene lists this one shape of the weapon; hurting ticks in capitals): '
           + '; '.join((f'TICK {c["tick"]}' if c['theBlastHurts'] else f'tick {c["tick"]}') + f': the paint\'s farthest pixel {c["thePaintsFarthestPxFromTheBlastsPlaceL"]:.2f} L out ({pc(c["thatAsAShareOfTheRadius"])} of 100 of the radius), '
                       f'{pc(c["shareOfTheRoundUnderThePaint"])} of 100 of the round under it, {c["paintPxOutsideTheRound"]} px of it outside the round' for c in cells if 'thatAsAShareOfTheRadius' in c) + '.']
          if any('thatAsAShareOfTheRadius' in c for c in cells) else []),
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
        R.GUARD,
    ]
    title = f'DUSK KNIGHT. THE FIREBALL\'S BLAST WHERE IT LANDS ON THE KNIGHT, EVERY TICK{part.upper()}. a working look, the game as it is (O2651)'
    im = S.build_sheet(title, head, rows, ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = folder / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - The Fireballs blast where it lands on the knight, the form {m0["form"]}, every tick from {ticks[0]}, with and without, {LS.LEVELS.get(m0["level"], m0["level"]).split(" (")[0]}, {C.WINDOWS[win]}{part}, the page of {head_sha[:8]} - main {a.main[:8]}')
    out = {'main': a.main, 'page': head_sha, 'made': made, 'picks': {'BEFORE': BEFORE, 'AFTER': AFTER, 'REACH': REACH, 'ROOM_L': ROOM_L, 'PER': PER, 'SEEN': C.SEEN, 'EDGE': C.EDGE}, 'cutPx': list(cut),
           'ride': {q: book[q] for q in ('counts', 'fit', 'keptTicks', 'keptBy', 'hurtsOnTicks', 'theKnightFromItsPlaceOnTheTickItLandsL', 'theFitNearestFirstL')}, 'moments': moments, 'cells': cells,
           'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / (f'e-fireball-over-the-knight-{m0["form"]}-{win}-{head_sha[:8]}' + (f'-leaf-{a.leaf}-of-{a.of}' if a.of else '') + '.measures.json')
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    for c in cells:
        print(c['tick'], c['theBlastHurts'], c['theKnightFromTheBlastsPlaceL'], c['knightPx'], c['knightPxUnderThePaint'], c['ofThoseChangedByMoreThanSeen'], c['ofThoseEqualToTheStillWithoutTheWeapon'], c['ofThoseEqualToTheStillWithoutTheKnight'],
              c['greatestChangeOnTheKnightOf255'], c.get('howMuchOfHimShowsThrough'))
    print(json.dumps(out['leaf']))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('pick')
    p.add_argument('scan')
    p.add_argument('--form', required=True, choices=['base', 'evolved'])
    p.add_argument('--out', required=True)
    s = sub.add_parser('sheet')
    s.add_argument('--dir', required=True)
    s.add_argument('--main', required=True)
    s.add_argument('--look', action='store_true')
    s.add_argument('--of', type=int, default=0)
    s.add_argument('--leaf', type=int, default=1)
    s.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    (pick if a.cmd == 'pick' else sheet)(a)


if __name__ == '__main__':
    main()
