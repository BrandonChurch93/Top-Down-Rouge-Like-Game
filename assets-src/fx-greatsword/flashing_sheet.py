#!/usr/bin/env python3
"""THE GREATSWORD'S BLOW UNDER THE PLAYER'S `flashing`, FOUR WAYS SIDE BY SIDE (the lead's ruling of Dec 6, 2026, 6:44 PM MT on
my pick of 6:41 PM; game-plan/GAME-PLAN-settings.md l.36: reduced "drops bright strike flares", off "removes all flashes").

The game's own painter of the blow lays its picture twice: as paint and, over it, as ADDED LIGHT (greatsword.ts, SWING.body,
SWING.glow). Today it reads no word of `flashing`. The four ways of the sheet:
  ON                   the game as it is
  REDUCED BY THE PLAN  the scene under `reduced`, the added light NOT LAID, the paint whole
  REDUCED AT HALF      the scene under `reduced`, the added light at half (my offer)
  OFF                  the scene under `off`, the added light not laid, the paint whole
The three last are the DEV PAGE's alone (dev.ts, reachWay `glow`: the game's painter handed a sink that lays its pictures of
added light at a share): nothing of them in the game. Each over a common body of a crowd and over the Powder-Badger, a
blow of the page's own ride on land 1's level 5, computer and upright phone at true size.

  the stills (two jobs at a time; <k> c: the crowd, b: the Badger):
    C="node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level 1.5 --zoom 0.75 --starter greatsword --meet 900
       --reach greatsword --packed out/work/pack_t53/assets"
    c: $C --reachfrom 900 --reachages 1,2,3,4,5,6,7,8 --reachnear 2.2 --reachcrowd 7
    b: $C --reachfrom 12990 --reachwithin 600 --reachages 2,5,6,7,8 --reachnear 3 --reachcrowd 1 --reachbody powder_badger
    each with:  --reachstate today                                              --out out/work/fl_<k>_on
                --reachstate today --flashing reduced --reachway glow:0         --out out/work/fl_<k>_plan
                --reachstate today --flashing reduced --reachway glow:0.5       --out out/work/fl_<k>_half
                --reachstate today --flashing off --reachway glow:0             --out out/work/fl_<k>_off
                --reachstate none [--flashing reduced|off]                      --out out/work/fl_<k>_bare<on|red|off>
                --reachstate today --flashing off                               --out out/work/fl_<k>_today_off
  DK_MAIN=<the main the branch holds> python3 assets-src/fx-greatsword/flashing_sheet.py     (DK_LOOK=1: the rows alone)

THE SCRIPT PROVES BEFORE IT WRITES, ON THE DRAWN STILLS and never from the state: every way is the same blow at the same tick
with the knight on the same pixel; no two stills set side by side are equal; each way differs from its twin with the
blow's painter laying nothing; the white in the box about the body in every way and at every step, and how much of it is
the blow's own (white on the still, not white on the twin). THE BOX is the sheet's (BOX, a PICK of this script, in radii of
the rules about the body's ground point); the script measures how much of a lone body's own white shape of a hit lies in it.
"""
import importlib.util
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('pyre_sheet', HERE.parent / 'fx-pyre' / 'sheet.py')
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)
S.OUT = HERE / 'proof'

LUM = np.array([0.2126, 0.7152, 0.0722])
WHITE = 230   # PICK of this script: a pixel is white where each of its three channels is this or more, of 255
HIT = 250     # a body's own white shape of a hit: each channel this or more
# PICK of this script: the box about a body, in its radius of the rules, about its ground point (x left, x right, y up, y down)
BOX = (1.7, 1.7, 3.2, 0.1)
WAYS = (('on', 'on', 'today', 'bareon', 'none', 'ON, the game as it is'),
        ('plan', 'plan', 'today-glow-0-flashing-reduced', 'barered', 'none-flashing-reduced', 'REDUCED BY THE PLAN: the added light not laid'),
        ('half', 'half', 'today-glow-0.5-flashing-reduced', 'barered', 'none-flashing-reduced', 'REDUCED AT HALF (my offer): the added light at half'),
        ('off', 'off', 'today-glow-0-flashing-off', 'bareoff', 'none-flashing-off', 'OFF: the added light not laid'))
TODAY_OFF = ('today_off', 'today-flashing-off')
# the folders of a case's stills by the window: each window's ride is its own (the rules call bodies by the window's view), so the cut of the two that crosses the
# Badger's box (the plan's left cut and right cut by turns, BALANCE-weapons.md l.120 to l.124) begins at another tick in each
CASES = (('c', 'A COMMON BODY IN A CROWD', {'wide': 'c', 'phoneUpright': 'c'}), ('b', 'THE POWDER-BADGER', {'wide': 'd', 'phoneUpright': 'b'}))
DENSE = 8     # the cut's picture: where the way at half is this much lighter than the way with no added light, of 255
WINDOWS = (('wide', 'computer 1920x1080'), ('phoneUpright', 'upright phone 1179x2556'))
CROP = (230, 250, 110)   # the piece shown about the body's ground point: half its width, up, down, px of the still
MARK = (0, 230, 255)


def said(k, folder, name, w):
    return json.loads((S.WORK / f'fl_{k}_{folder}/reach-{w}-greatsword-{name}.json').read_text())


def load(k, folder, still):
    return np.asarray(Image.open(S.WORK / f'fl_{k}_{folder}' / Path(still['file']).name).convert('RGB'))


def box_of(b, shape):
    r = b['rPx']
    x0, x1 = int(round(b['px'] - BOX[0] * r)), int(round(b['px'] + BOX[1] * r))
    y0, y1 = int(round(b['py'] - BOX[2] * r)), int(round(b['py'] + BOX[3] * r))
    if x0 < 0 or y0 < 0 or x1 > shape[1] or y1 > shape[0]:
        return None
    return x0, y0, x1, y1


def white(a):
    return np.all(a >= WHITE, axis=2)


def in_box(a, twin, box):
    """The white of the box on a still; on its twin with no blow; the blow's own (white here, not on the twin); the share of the box the blow's paint lies on;
    and how much lighter the blow makes the box, of 255."""
    x0, y0, x1, y1 = box
    p, q = a[y0:y1, x0:x1], twin[y0:y1, x0:x1]
    wp, wq = white(p), white(q)
    n = wp.size
    return {'white': round(float(wp.sum()) / n, 4), 'whiteTwin': round(float(wq.sum()) / n, 4), 'whiteOfBlow': round(float((wp & ~wq).sum()) / n, 4),
            'blowOn': round(float(np.any(p != q, axis=2).sum()) / n, 4), 'lighter': round(float(((p.astype(float) - q.astype(float)) @ LUM).mean()), 1)}


def own_shape(a, b):
    """A body's own white shape of a hit about its ground point: the greatest joined piece of pure white that begins in its box; its pixels and the share in the box."""
    box = box_of(b, a.shape)
    if box is None:
        return None
    lab, _ = ndimage.label(np.all(a >= HIT, axis=2))
    x0, y0, x1, y1 = box
    sub = lab[y0:y1, x0:x1]
    ids, cnt = np.unique(sub[sub > 0], return_counts=True)
    if not len(ids):
        return None
    piece = lab == ids[cnt.argmax()]
    n = int(piece.sum())
    return {'px': n, 'inBox': round(float(piece[y0:y1, x0:x1].sum()) / n, 4), 'ofBox': round(float(piece[y0:y1, x0:x1].sum()) / ((x1 - x0) * (y1 - y0)), 4)}


def marked(a, box, rider_box):
    """The piece shown, the box's four corners marked by the sheet (nothing else of the still touched)."""
    x0, y0, x1, y1 = box
    cx0, cy0, cx1, cy1 = rider_box
    p = a[cy0:cy1, cx0:cx1].copy()
    L = 14
    for (x, y, dx, dy) in ((x0, y0, 1, 1), (x1 - 1, y0, -1, 1), (x0, y1 - 1, 1, -1), (x1 - 1, y1 - 1, -1, -1)):
        for i in range(L):
            for px, py in ((x + dx * i, y), (x + dx * i, y + dy), (x, y + dy * i), (x + dx, y + dy * i)):
                if cx0 <= px < cx1 and cy0 <= py < cy1:
                    p[py - cy0, px - cx0] = MARK
    return p


def pct(v):
    return f'{v * 100:.1f}'


def main():
    if not S.MAIN:
        S.die('DK_MAIN is not set')
    out = {'main': S.MAIN, 'white': WHITE, 'box': BOX, 'cases': {}}
    rows, side, head_bits = [], [], {}
    for case_key, kname, folders in CASES:
        for w, wname in WINDOWS:
            k = folders[w]
            js = {key: said(k, folder, name, w) for key, folder, name, _, _, _ in WAYS}
            jt = {key: said(k, tf, tn, w) for key, _, _, tf, tn, _ in WAYS}
            jo = said(k, *TODAY_OFF, w)
            began = js['on']['began']['tick']
            for key, j in list(js.items()) + [('twin ' + key, j) for key, j in jt.items()] + [('today off', jo)]:
                if j['began']['tick'] != began or [s['tick'] for s in j['stills']] != [s['tick'] for s in js['on']['stills']]:
                    S.die(f'{k} {w} {key}: not the same blow at the same ticks as the way ON')
                for s, t in zip(j['stills'], js['on']['stills']):
                    if abs(s['rider']['px'] - t['rider']['px']) > 1e-6 or abs(s['rider']['py'] - t['rider']['py']) > 1e-6:
                        S.die(f'{k} {w} {key} step {s["age"]}: the knight does not stand where he stands in the way ON')
            ages = [s['age'] for s in js['on']['stills']]
            pics = {(key, i): load(k, folder, js[key]['stills'][i]) for key, folder, _, _, _, _ in WAYS for i in range(len(ages))}
            twins = {(key, i): load(k, tf, jt[key]['stills'][i]) for key, _, _, tf, _, _ in WAYS for i in range(len(ages))}
            shape = pics[('on', 0)].shape
            # the body: the Badger; of the crowd, the body with the most white of the blow's own in its box at a step of the way ON (each window's ride is its own: the rules call bodies by the window's view)
            rider = js['on']['stills'][0]['rider']
            best = None
            for i, s in enumerate(js['on']['stills']):
                for b in s['bodies']:
                    if (case_key == 'b') != ('powder_badger' in b['body']):
                        continue
                    box = box_of(b, shape)
                    if box is None or abs(b['px'] - rider['px']) > 420 or abs(b['py'] - rider['py']) > 420:
                        continue
                    m = in_box(pics[('on', i)], twins[('on', i)], box)
                    if best is None or m['whiteOfBlow'] > best[0]:
                        best = (m['whiteOfBlow'], b['id'], i)
            if best is None:
                S.die(f'{k} {w}: no body of the case stands in the picture')
            _, bid, at = best
            steps = {}
            for key, _, _, _, _, _ in WAYS:
                steps[key] = []
                for i, s in enumerate(js[key]['stills']):
                    b = [x for x in s['bodies'] if x['id'] == bid]
                    box = box_of(b[0], shape) if b else None
                    steps[key].append(None if box is None else {'step': s['age'], 'tick': s['tick'], **in_box(pics[(key, i)], twins[(key, i)], box)})
            # as the game is today under off: the blow whole
            st = jo['stills'][at]
            b_at = [x for x in js['on']['stills'][at]['bodies'] if x['id'] == bid][0]
            box = box_of(b_at, shape)
            today_off = in_box(load(k, TODAY_OFF[0], st), twins[('off', at)], box)
            # a lone body's own white shape of a hit, in the box (the Badger's own; of the crowd: every boar of the stills ON whose shape lies clear)
            shapes = []
            for i, s in enumerate(js['on']['stills']):
                for b in s['bodies']:
                    if (case_key == 'b') != ('powder_badger' in b['body']):
                        continue
                    o = own_shape(pics[('on', i)], b)
                    r = b['rPx']
                    if o and 0.15 * (3.4 * r * 3.3 * r) <= o['px'] <= 0.45 * (3.4 * r * 3.3 * r):
                        shapes.append({'step': s['age'], 'id': b['id'], **o})
            # THE CUT'S PICTURE ITSELF: where the way at half is lighter than the way with no added light (both under reduced: nothing else differs); how far it stands
            # over the picture with no blow in each way, the median of that place; and the fill's own lift of the floor beside it
            rise = (pics[('half', at)].astype(float) - pics[('plan', at)].astype(float)) @ LUM
            dense = rise >= DENSE
            if int(dense.sum()) < 500:
                S.die(f'{k} {w}: the cut\'s picture is not found (the way at half against the way with no added light)')
            cut = {key: round(float(np.median(((pics[(key, at)].astype(float) - twins[(key, at)].astype(float)) @ LUM)[dense])), 1) for key, _, _, _, _, _ in WAYS}
            beside = np.any(pics[('plan', at)] != twins[('plan', at)], axis=2) & ~ndimage.binary_dilation(rise > 0.5, iterations=6)
            fill_lift = round(float(np.median(((pics[('plan', at)].astype(float) - twins[('plan', at)].astype(float)) @ LUM)[beside])), 1) if int(beside.sum()) >= 500 else None
            case = {'folder': f'fl_{k}_*', 'cutOverNoBlow': cut, 'cutPx': int(dense.sum()), 'fillLift': fill_lift, 'body': b_at['body'], 'id': bid, 'radiusPx': b_at['rPx'], 'began': began, 'step': ages[at], 'box': list(box), 'pxPerL': round(js['on']['pxPerL'], 2),
                    'steps': steps, 'todayUnderOff': today_off, 'ownShapes': shapes}
            out['cases'][f'{case_key} {w}'] = case
            rd = js['on']['stills'][at]['rider']
            cx, cy = int(round((b_at['px'] + rd['px']) / 2)), b_at['py']
            piece = (max(cx - CROP[0], 0), max(cy - CROP[1], 0), min(cx + CROP[0], shape[1]), min(cy + CROP[2], shape[0]))
            cells = []
            for key, _, _, _, _, title in WAYS:
                m = steps[key][at]
                p = marked(pics[(key, at)], box, piece)
                cells.append((f'{title}. MEASURED in the box on this still: white {pct(m["white"])} percent of it; with no blow {pct(m["whiteTwin"])}; the blow\'s own {pct(m["whiteOfBlow"])}. '
                              f'The blow lies on {pct(m["blowOn"])} percent of the box and makes it {m["lighter"]:.0f} of 255 lighter.', p))
                side.append((f'{key} {case_key} {w}', pics[(key, at)][piece[1]:piece[3], piece[0]:piece[2]]))
                if np.array_equal(pics[(key, at)], twins[(key, at)]):
                    S.die(f'{k} {w} {key}: the still is equal to its twin with no blow')
            rows.append((f'{kname} ({case["body"]}, radius {case["radiusPx"]} px) - {wname}, true size, {case["pxPerL"]} px a L; step {ages[at]} of the blow that began at tick {began}', cells))
            print(f'{case_key} {w}: body {bid} {case["body"]} step {ages[at]} box {box}; today under off: {today_off}; the cut over no blow {cut} on {case["cutPx"]} px; the fill beside it {fill_lift}')
            for key in steps:
                print(f'  {key:5s} ' + ' | '.join('-' if m is None else f'{m["step"]}: {pct(m["white"])} / {pct(m["whiteTwin"])} / {pct(m["whiteOfBlow"])} on {pct(m["blowOn"])} +{m["lighter"]:.0f}' for m in steps[key]))
            print(f'  own shapes: {len(shapes)}; in the box {min((o["inBox"] for o in shapes), default=None)} to {max((o["inBox"] for o in shapes), default=None)}; of the box {min((o["ofBox"] for o in shapes), default=None)} to {max((o["ofBox"] for o in shapes), default=None)}')
            if S.LOOK:
                look = Path('/tmp/gs/fl_look')
                look.mkdir(parents=True, exist_ok=True)
                strip = np.concatenate([c[1] for c in cells], axis=1)
                Image.fromarray(strip).save(look / f'{case_key}-{w}.png')
    least = S.differ(side, 'flashing')
    out['leastDiffer'] = least
    # THE BOX AGAINST A BODY'S OWN SHAPE: the Badger's own white shape of a hit (the first cut of the pair strikes him; the stills of fl_v_on), its share in the box
    jv = said('v', 'on', 'today', 'wide')
    held = []
    for s in jv['stills']:
        for b in s['bodies']:
            if 'powder_badger' in b['body']:
                o = own_shape(load('v', 'on', s), b)
                if o:
                    held.append({'step': s['age'], 'tick': s['tick'], **o})
    if not held:
        S.die('the Badger\'s own white shape of a hit is not found on the stills of fl_v_on')
    out['badgerOwnShape'] = held
    print('the Badger\'s own white shape:', held)
    if S.LOOK:
        (Path('/tmp/gs/fl_look') / 'measures.json').write_text(json.dumps(out, indent=1))
        print(f'the rows alone: /tmp/gs/fl_look; the least two stills side by side differ by: {least} px')
        return
    faults_file = HERE / 'faults/flashing.txt'
    if not faults_file.exists():
        S.die(f'{faults_file}: the faults are written after the rows are looked at (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    C = out['cases']

    def rng(vals, places=1, scale=100.0):
        lo, hi = f'{min(vals) * scale:.{places}f}', f'{max(vals) * scale:.{places}f}'
        return lo if lo == hi else f'{lo} to {hi}'

    def shown(key, field):
        return [next(m for m in c['steps'][key] if m and m['step'] == c['step'])[field] for c in C.values()]

    n_stills = sum(len(c['steps'][key]) for c in C.values() for key in c['steps']) + sum(len(c['steps'][key]) for c in C.values() for key in ('on', 'plan', 'off')) + len(C)
    crowd = [c for name, c in C.items() if name.startswith('c ')]
    badger = [c for name, c in C.items() if name.startswith('b ')]

    def most(cases, key, field):
        return max(m[field] for c in cases for m in c['steps'][key] if m)

    covered = [sum(1 for m in c['steps']['off'] if m and m['blowOn'] >= 0.9) for c in crowd]
    covered_word = str(min(covered)) if min(covered) == max(covered) else f'{min(covered)} to {max(covered)}'
    head = [
        'The Greatsword\'s blow by the game\'s own painter (src/world/effects/greatsword.ts: its picture laid as paint, SWING.body, and over it as ADDED LIGHT, SWING.glow), a blow of the page\'s own ride on land 1\'s level 5 '
        '(the palest paving), seed 20261202, no interface, the view as the game sets it at that tick (each row says its px a L: the game draws back at the Badger\'s fight), main ' + S.MAIN[:8] + '. FOUR WAYS: ON, the game as it is. REDUCED BY THE PLAN (GAME-PLAN-settings.md l.36, "drops bright strike flares"; '
        'the lead\'s ruling of Dec 6, 2026, 6:44 PM MT): the scene under reduced, the added light NOT LAID, the paint whole. REDUCED AT HALF, my offer: the added light at half. OFF: the scene under off, the added light not laid, the paint whole. '
        'The three last are a STAND-IN of the dev page (dev.ts, reachWay glow: the game\'s own painter handed a sink that lays its added light at a share): NOTHING OF THEM IS IN THE GAME; today the blow reads no word of Flashing.',
        f'THE BOX (its four corners marked in each picture by the sheet; a PICK of the script): {BOX[0]} radii of the rules to each side of the body\'s ground point, {BOX[2]} up, {BOX[3]} down. WHITE (a PICK of the script): each channel {WHITE} or more of 255. '
        f'The Powder-Badger\'s own white shape of a hit lies {rng([o["inBox"] for o in held])} percent inside his box and fills {rng([o["ofBox"] for o in held])} percent of it (MEASURED on stills of the cut before, which strikes him). '
        'Each window\'s ride is its own, so the body and the step are each window\'s: the step where the blow\'s own white in the box is the most under ON. Of the two cuts by turns it is the one whose side crosses the Badger.',
        f'MEASURED on the drawn stills, {n_stills} read (four ways and their twins with the blow\'s painter laying nothing, two bodies, two windows, every step shot): every way is the same blow at the same ticks with the knight on the same pixel; '
        f'no still shown equals its twin; no two pictures set side by side are equal (the least differ by {least:,} px). THE BLOW\'S OWN WHITE IN THE BOX at the step shown (white on the still, not on its twin): '
        f'ON {rng(shown("on", "whiteOfBlow"))} percent; REDUCED BY THE PLAN {rng(shown("plan", "whiteOfBlow"))}; AT HALF {rng(shown("half", "whiteOfBlow"))}; OFF {rng(shown("off", "whiteOfBlow"))}. '
        f'AS THE GAME IS TODAY under off the blow is laid whole, its own white {rng([c["todayUnderOff"]["whiteOfBlow"] for c in C.values()])} percent of the box: not thinned (the bodies builder\'s finding).',
        f'DOES THE BLOW READ WITH THE PAINT ALONE: the cut\'s own picture stands, over the picture with no blow, {rng([c["cutOverNoBlow"]["on"] for c in C.values()], 0, 1)} of 255 under ON, '
        f'{rng([c["cutOverNoBlow"]["plan"] for c in C.values()], 0, 1)} with the paint alone under reduced, {rng([c["cutOverNoBlow"]["half"] for c in C.values()], 0, 1)} at half, {rng([c["cutOverNoBlow"]["off"] for c in C.values()], 0, 1)} under off '
        f'(the fill of the reach beside it lifts the floor by {rng([c["fillLift"] for c in C.values() if c["fillLift"] is not None], 0, 1)}). '
        f'DOES THE PAINT ALONE TURN A SMALL BODY WHITE (the lead\'s sixth point): under OFF the blow\'s own white of the common body\'s box is {most(crowd, "off", "whiteOfBlow") * 100:.1f} percent at the most at any step shot '
        f'(ON: {most(crowd, "on", "whiteOfBlow") * 100:.1f}); the blow lies on nine tenths or more of that box for {covered_word} of the 8 steps shot and lifts it by {most(crowd, "off", "lighter"):.0f} of 255 at the most; '
        f'over the Badger {most(badger, "off", "whiteOfBlow") * 100:.1f} percent at the most (ON: {most(badger, "on", "whiteOfBlow") * 100:.1f}).',
        S.LINE,
    ]
    im = S.build_sheet('The Greatsword\'s blow under Flashing - ON, REDUCED BY THE PLAN, REDUCED AT HALF, OFF', head, rows, faults)
    name, size = S.save(im, f'Dusk Knight - The Greatsword\'s blow under Flashing, on, reduced by the plan, reduced at half and off, a common body and the Powder-Badger, computer and upright phone at true size, a stand-in - main {S.MAIN[:8]}')
    out['sheet'] = {'file': name, 'bytes': size}
    (S.OUT / 'flashing-measures.json').write_text(json.dumps(out, indent=1) + '\n')


if __name__ == '__main__':
    main()
