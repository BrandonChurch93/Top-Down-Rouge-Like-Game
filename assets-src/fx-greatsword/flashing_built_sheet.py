#!/usr/bin/env python3
"""THE BUILT RULE OF THE PLAYER'S `flashing` ON THE STILLS (the lead's rulings of Dec 6, 2026, 6:44 PM and 7:09 PM MT: "under
REDUCED it is NOT LAID ...; under OFF it is not laid; the paint stays in both"; "stills on the palest paving and the darkest
floor, computer and upright phone; say there whether the far end of the cut can be found on the palest paving under reduced
and off"; "The Lance, the darkest floor, the iPad and the sideways phone: with the built rule, not before").

The rule is the game's own now (src/world/effects/flare.ts and the weapons' files; game-plan/GAME-PLAN-settings.md l.36): no
stand-in of the dev page lays anything here. Each still is a blow of the page's own ride, the scene handed the player's word
(dev.ts, sceneMotion): ON, REDUCED, OFF, and beside each its twin with the blow's painter laying nothing.

  the stills (two jobs at a time, never beside a tsc; the pack is the main's own committed one, copied: public/assets/common,
  la1, la4, la5 to out/work/pack_t54/assets), <w> g: the Greatsword, l: the Lance; <f> p: level 1.5, the palest paving, d: level 1.1,
  the darkest floor:
    C="node src/world/effects/dev/still.mjs --windows wide,ipad,phoneUpright,phoneSideways --level <1.5|1.1> --zoom 0.75 --meet 900
       --packed out/work/pack_t54/assets"
    g: $C --starter greatsword --reach greatsword --reachfrom 900 --reachages 2,3,5,7 --reachnear 2.2 --reachcrowd 7
    l: $C --starter knight_lance --reach knight_lance --reachfrom 900 --reachages 7,8,10,12 --reachnear 2.8 --reachcrowd 6 --reachphase tell
    each with:  --reachstate today                       --out out/work/fb_<w>_<f>_on
                --reachstate today --flashing reduced    --out out/work/fb_<w>_<f>_red
                --reachstate today --flashing off        --out out/work/fb_<w>_<f>_off
                --reachstate none [--flashing reduced|off]   --out out/work/fb_<w>_<f>_bare<on|red|off>
    and after each, for the disk: python3 assets-src/fx-greatsword/flashing_built_compact.py <out> (a piece about him, lossless)
  DK_MAIN=<the main the tree holds> python3 assets-src/fx-greatsword/flashing_built_sheet.py      (DK_LOOK=1: the rows alone)

THE SCRIPT PROVES BEFORE IT WRITES, ON THE DRAWN STILLS and never from the state: the six of a case are the same blow at the
same ticks with the knight on the same pixel; no still shown equals its twin; no two pictures side by side are equal; the
blow's paint lies where the page listed its shape (the middle of what differs from the twin, against the way of the shape);
under REDUCED and under OFF no pixel of the blow is lighter than under ON by more than a rounding, and the two are equal to
each other where the bodies' own flashes are equal (said, not demanded: the bodies' flashes are the scene's).
THE FAR END: the outer fifth of the rules' reach (a sector's radius from the knight's point; a capsule's length from its
start), inside the shape. How far the blow is FOUND: the furthest place along the reach where the blow stands, in the mean
across the shape, FOUND or more of 255 lighter or darker than the picture with no blow.
"""
import importlib.util
import json
import math
import os
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('pyre_sheet', HERE.parent / 'fx-pyre' / 'sheet.py')
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)
S.OUT = HERE / 'proof'

LUM = np.array([0.2126, 0.7152, 0.0722])
FOUND = 8      # PICK of this script: the blow counts as found where it stands this much of 255 off the picture with no blow, in the mean across the shape
LIGHTER = 0.005   # PICK of this script: the share of the blow's pixels that may be lighter (by more than 1 of 255) without the added light than with it before the script dies
OTHER = 1.5    # PICK of this script: an earlier blow's place left out of the measures is its listed shape by this much of its width (a capsule) or of its arc (a sector)
FAR = 0.8      # PICK of this script: the far end is the reach from this share of it to its end
WHITE = 230    # PICK of this script (as on the sheet of four ways): a pixel is white where each channel is this or more
BOX = (1.7, 1.7, 3.2, 0.1)   # PICK (as on the sheet of four ways): the box about a body, in its radius of the rules, about its ground point
WEAPONS = {'g': ('greatsword', 'THE GREATSWORD\'S CUT', 'sector'), 'l': ('knight_lance', 'THE LANCE\'S THRUST', 'capsule')}
FLOORS = (('p', 'the palest paving (land 1, level 5)'), ('d', 'the darkest floor (land 1, level 1)'))
WAYS = (('on', 'today', 'bareon', 'none', 'ON'), ('red', 'today-flashing-reduced', 'barered', 'none-flashing-reduced', 'REDUCED'),
        ('off', 'today-flashing-off', 'bareoff', 'none-flashing-off', 'OFF'))
TITLES = {'wide': 'computer 1920x1080', 'phoneUpright': 'upright phone 1179x2556', 'ipad': 'iPad 2048x1536', 'phoneSideways': 'sideways phone 2556x1179'}
SHEETS = (('g', ('wide', 'phoneUpright')), ('l', ('wide', 'phoneUpright')), ('g', ('ipad', 'phoneSideways')), ('l', ('ipad', 'phoneSideways')))


def said(w, f, folder, look, name, window):
    return json.loads((S.WORK / f'fb_{w}_{f}_{folder}/reach-{window}-{look}-{name}.json').read_text())


def load(w, f, folder, still):
    return np.asarray(Image.open(S.WORK / f'fb_{w}_{f}_{folder}' / Path(still['file']).name).convert('RGB'))


def shape_of(still, look):
    """The weapon's shape the page listed as drawn on this still (dev.ts, blowsDrawn): its state `live` (the blow's own picture)."""
    items = [i for i in still['drawn']['items'] if i['look'] == look and i['state'] == 'live']
    return items[0] if items else None


def others_of(still, look, item):
    """The weapon's OTHER shapes the page listed as drawn on this still (an earlier blow whose picture still fades): one of each id."""
    seen = {}
    for i in still['drawn']['items']:
        if i['look'] == look and i['id'] != item['id']:
            seen.setdefault(i['id'], i)
    return list(seen.values())


def along_across(item, kind, shape, cut):
    """For every pixel of the piece: its place ALONG the reach as a share of it (0 at the knight's point or the capsule's start, 1 at the far end) and whether it lies INSIDE the shape."""
    h, w = shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    dx, dy = xx + 0.5 + cut[0] - item['px'], yy + 0.5 + cut[1] - item['py']
    if kind == 'sector':
        dist = np.hypot(dx, dy)
        ang = np.arctan2(dy, dx) - item['angle']
        ang = (ang + np.pi) % (2 * np.pi) - np.pi
        return dist / item['sizePx'], np.abs(ang) <= item['arc'], (math.cos(item['angle']), math.sin(item['angle']))
    ax, ay = item['p2x'] - item['px'], item['p2y'] - item['py']
    length = math.hypot(ax, ay)
    ux, uy = ax / length, ay / length
    s = dx * ux + dy * uy
    across = np.abs(-dx * uy + dy * ux)
    return s / length, across <= item['sizePx'], (ux, uy)


def far_end(a, twin, item, kind, cut, others=()):
    """On the drawn still against its twin: the blow's lift (lum of 255, signed mean) in the far end and in the near half; the floor's own unevenness in the far end (the twin's);
    how far along the reach the blow is found; and the way the paint lies from the shape's start (the middle of what differs), against the shape's own way."""
    share, inside, way = along_across(item, kind, a.shape, cut)
    lift = (a.astype(float) - twin.astype(float)) @ LUM
    # an earlier blow whose picture still fades on the still is not this blow: its own place (the shape the page listed, by OTHER of its width or arc) is left out of every measure
    other = np.zeros(a.shape[:2], dtype=bool)
    for o in others:
        wide = dict(o, sizePx=o['sizePx'] * OTHER) if kind != 'sector' else dict(o, arc=o['arc'] * OTHER)
        sh, ins, _ = along_across(wide, kind, a.shape, cut)
        other |= ins & (sh >= -0.2) & (sh <= 1.3)
    inside = inside & ~other
    far = inside & (share >= FAR) & (share <= 1.0)
    near = inside & (share >= 0.3) & (share < 0.6)
    if int(far.sum()) < 200 or int(near.sum()) < 200:
        return None
    # the profile along the reach: the mean across the shape, in steps of a fiftieth of the reach, out to 1.3 of it
    bins = np.clip((share * 50).astype(int), 0, 65)
    ok = inside & (share >= 0) & (share < 1.3)
    num = np.bincount(bins[ok], weights=np.abs(lift[ok]), minlength=66)
    den = np.maximum(np.bincount(bins[ok], minlength=66), 1)
    prof = num / den
    found = np.nonzero(prof[:65] >= FOUND)[0]
    moved = np.any(a != twin, axis=2) & ~other
    ys, xs = np.nonzero(moved)
    if len(xs) == 0:
        return None
    mx, my = xs.mean() + 0.5 + cut[0] - item['px'], ys.mean() + 0.5 + cut[1] - item['py']
    norm = math.hypot(mx, my)
    return {'farLift': round(float(lift[far].mean()), 1), 'farLiftAbs': round(float(np.abs(lift[far]).mean()), 1), 'nearLift': round(float(lift[near].mean()), 1),
            'floorUneven': round(float((twin[far].astype(float) @ LUM).std()), 1), 'floorLum': round(float((twin[far].astype(float) @ LUM).mean()), 1),
            'foundTo': round(float((found.max() + 1) / 50), 2) if len(found) else 0.0, 'farPx': int(far.sum()),
            'wayDot': round(float((mx * way[0] + my * way[1]) / norm), 3) if norm > 0 else 0.0, 'movedPx': int(moved.sum()), 'otherBlowsPx': int(other.sum())}


def box_white(a, twin, b, cut):
    r = b['rPx']
    x0, x1 = int(round(b['px'] - BOX[0] * r)) - cut[0], int(round(b['px'] + BOX[1] * r)) - cut[0]
    y0, y1 = int(round(b['py'] - BOX[2] * r)) - cut[1], int(round(b['py'] + BOX[3] * r)) - cut[1]
    if x0 < 0 or y0 < 0 or x1 > a.shape[1] or y1 > a.shape[0]:
        return None
    p, q = a[y0:y1, x0:x1], twin[y0:y1, x0:x1]
    wp, wq = np.all(p >= WHITE, axis=2), np.all(q >= WHITE, axis=2)
    return {'whiteOfBlow': round(float((wp & ~wq).sum()) / wp.size, 4), 'blowOn': round(float(np.any(p != q, axis=2).sum()) / wp.size, 4),
            'lighter': round(float(((p.astype(float) - q.astype(float)) @ LUM).mean()), 1)}


def case(w, f, window):
    look, _, kind = WEAPONS[w]
    js = {key: said(w, f, key, look, name, window) for key, name, _, _, _ in WAYS}
    jt = {key: said(w, f, tf, look, tn, window) for key, _, tf, tn, _ in WAYS}
    began = js['on']['began']['tick']
    where = f'{w} {f} {window}'
    for key, j in list(js.items()) + [('twin ' + key, j) for key, j in jt.items()]:
        if j['began']['tick'] != began or [s['tick'] for s in j['stills']] != [s['tick'] for s in js['on']['stills']]:
            S.die(f'{where} {key}: not the same blow at the same ticks as ON')
        for s, t in zip(j['stills'], js['on']['stills']):
            if abs(s['rider']['px'] - t['rider']['px']) > 1e-6 or abs(s['rider']['py'] - t['rider']['py']) > 1e-6 or s['cut'] != t['cut']:
                S.die(f'{where} {key} step {s["age"]}: the knight does not stand where he stands under ON')
    n = len(js['on']['stills'])
    pics = {(key, i): load(w, f, key, js[key]['stills'][i]) for key, _, _, _, _ in WAYS for i in range(n)}
    twins = {(key, i): load(w, f, tf, jt[key]['stills'][i]) for key, _, tf, _, _ in WAYS for i in range(n)}
    steps = {key: [] for key, _, _, _, _ in WAYS}
    for i in range(n):
        st = js['on']['stills'][i]
        item = shape_of(st, look)
        for key, _, _, _, _ in WAYS:
            it = shape_of(js[key]['stills'][i], look)
            if (it is None) != (item is None) or (item and (abs(it['px'] - item['px']) > 1e-6 or abs(it['sizePx'] - item['sizePx']) > 1e-6)):
                S.die(f'{where} {key} step {st["age"]}: the shape listed is not the one listed under ON')
            m = far_end(pics[(key, i)], twins[(key, i)], item, kind, st['cut'], others_of(st, look, item)) if item else None
            steps[key].append(None if m is None else {'step': st['age'], 'tick': st['tick'], **m})
    # the step shown: where the far end stands the most off the picture with no blow under ON
    have = [i for i in range(n) if all(steps[key][i] for key in steps)]
    if not have:
        S.die(f'{where}: at no step shot is the blow\'s shape listed in every way')
    at = max(have, key=lambda i: steps['on'][i]['farLiftAbs'])
    st = js['on']['stills'][at]
    item = shape_of(st, look)
    for key in steps:
        m = steps[key][at]
        if m['wayDot'] < 0.5:
            S.die(f'{where} {key}: the blow\'s paint on the still does not lie the way the page listed its shape (the middle of what differs: {m["wayDot"]})')
        if np.array_equal(pics[(key, at)], twins[(key, at)]):
            S.die(f'{where} {key}: the still is equal to its twin with no blow')
    # the rule on the still: no pixel of the blow lighter under REDUCED or OFF than under ON (where the pictures with no blow are equal)
    same_floor = np.all(twins[('on', at)] == twins[('red', at)], axis=2) & np.all(twins[('on', at)] == twins[('off', at)], axis=2)
    lum = {key: pics[(key, at)].astype(float) @ LUM for key in steps}
    over = {key: round(float((lum[key] - lum['on'])[same_floor].max()), 1) for key in ('red', 'off')}
    over_px = {key: int(((lum[key] - lum['on'])[same_floor] > 1.0).sum()) for key in ('red', 'off')}
    moved_on = int(np.any(pics[('on', at)] != twins[('on', at)], axis=2).sum())
    if max(over_px.values()) > LIGHTER * moved_on:
        S.die(f'{where}: {over_px} pixels are lighter under reduced or off than under on (by up to {over} of 255)')
    light = {key: round(float((lum['on'] - lum[key])[same_floor].max()), 1) for key in ('red', 'off')}
    red_off = int((np.any(pics[('red', at)] != pics[('off', at)], axis=2) & same_floor).sum())
    # a body of the crowd in the blow: the one with the most of the blow's own white in its box under ON, at any step shot
    best = None
    for i in have:
        for b in js['on']['stills'][i]['bodies']:
            m = box_white(pics[('on', i)], twins[('on', i)], b, js['on']['stills'][i]['cut'])
            if m and m['blowOn'] > 0.2 and (best is None or m['whiteOfBlow'] > best[0]):
                best = (m['whiteOfBlow'], b['id'], i)
    body = None
    if best:
        _, bid, bi = best
        b = [x for x in js['on']['stills'][bi]['bodies'] if x['id'] == bid][0]
        body = {'body': b['body'], 'radiusPx': b['rPx'], 'step': js['on']['stills'][bi]['age'],
                **{key: box_white(pics[(key, bi)], twins[(key, bi)], b, js['on']['stills'][bi]['cut']) for key in steps}}
    # the piece shown: about the middle of the reach, at 100 percent
    cut = st['cut']
    if kind == 'sector':
        reach = item['sizePx']
        mx, my = item['px'] + 0.5 * reach * math.cos(item['angle']), item['py'] + 0.5 * reach * math.sin(item['angle'])
    else:
        reach = math.hypot(item['p2x'] - item['px'], item['p2y'] - item['py'])
        mx, my = (item['px'] + item['p2x']) / 2, (item['py'] + item['p2y']) / 2
    half = int(0.75 * reach) + 50 if kind == 'sector' else int(0.5 * reach) + 80
    h, wd = pics[('on', at)].shape[:2]
    cx, cy = int(round(mx)) - cut[0], int(round(my)) - cut[1]
    x0, y0 = min(max(cx - half, 0), max(wd - 2 * half, 0)), min(max(cy - half, 0), max(h - 2 * half, 0))
    piece = (x0, y0, min(x0 + 2 * half, wd), min(y0 + 2 * half, h))
    out = {'began': began, 'step': st['age'], 'tick': st['tick'], 'pxPerL': round(js['on']['pxPerL'], 2), 'reachPx': round(reach, 1), 'steps': steps,
           'lighterThanOnAtMost': over, 'lighterThanOnPx': over_px, 'onLighterAtMost': light, 'reducedAgainstOffPxDiffer': red_off, 'body': body,
           'pieceOnStill': [piece[0] + cut[0], piece[1] + cut[1], piece[2] + cut[0], piece[3] + cut[1]]}
    cells = [('WITH NO BLOW (the twin under on: the blow\'s painter lays nothing).', twins[('on', at)][piece[1]:piece[3], piece[0]:piece[2]])]
    side = [(f'bare {where}', cells[0][1])]
    # REDUCED and OFF lay the same paint: where the two pieces are equal pixel for pixel they are shown ONCE and said so (two equal pictures are never set side by side as two)
    same_two = np.array_equal(pics[('red', at)][piece[1]:piece[3], piece[0]:piece[2]], pics[('off', at)][piece[1]:piece[3], piece[0]:piece[2]])
    out['reducedEqualsOffInThePiece'] = bool(same_two)
    for key, _, _, _, title in (WAYS[:1] + (('red', '', '', '', 'REDUCED AND OFF, equal pixel for pixel in this piece (MEASURED), shown once'),) if same_two else WAYS):
        m = steps[key][at]
        p = pics[(key, at)][piece[1]:piece[3], piece[0]:piece[2]]
        cells.append((f'{title}. MEASURED: the far end stands {m["farLiftAbs"]:.0f} of 255 off the picture with no blow (the floor\'s own unevenness there {m["floorUneven"]:.0f}); '
                      f'the blow is found out to {m["foundTo"] * 100:.0f} percent of the reach.', p))
        side.append((f'{key} {where}', p))
    return out, cells, side, at


def main():
    if not S.MAIN:
        S.die('DK_MAIN is not set')
    measures = {'main': S.MAIN, 'found': FOUND, 'far': FAR, 'white': WHITE, 'box': BOX, 'cases': {}}
    sheets = []
    only = os.environ.get('DK_WEAPONS', 'g,l').split(',')   # DK_WEAPONS=g: the Greatsword's sheets alone
    for w, windows in SHEETS:
        if w not in only:
            continue
        look, wname, kind = WEAPONS[w]
        rows, side = [], []
        for f, fname in FLOORS:
            for window in windows:
                c, cells, sd, at = case(w, f, window)
                measures['cases'][f'{w} {f} {window}'] = c
                side += sd
                rows.append((f'{wname} on {fname} - {TITLES[window]}, true size, {c["pxPerL"]} px a L; step {c["step"]} of the blow that began at tick {c["began"]} (tick {c["tick"]})', cells))
                o = c['steps']
                print(f'{w} {f} {window}: step {c["step"]} reach {c["reachPx"]} px; far end on/red/off {o["on"][at]["farLiftAbs"]} / {o["red"][at]["farLiftAbs"]} / {o["off"][at]["farLiftAbs"]} '
                      f'(signed {o["on"][at]["farLift"]} / {o["red"][at]["farLift"]} / {o["off"][at]["farLift"]}; floor {o["on"][at]["floorLum"]} uneven {o["on"][at]["floorUneven"]}); '
                      f'found to {o["on"][at]["foundTo"]} / {o["red"][at]["foundTo"]} / {o["off"][at]["foundTo"]}; near {o["on"][at]["nearLift"]} / {o["red"][at]["nearLift"]} / {o["off"][at]["nearLift"]}; '
                      f'lighter than on at most {c["lighterThanOnAtMost"]}, on lighter at most {c["onLighterAtMost"]}; reduced against off {c["reducedAgainstOffPxDiffer"]} px; body {c["body"]}')
                if S.LOOK:
                    look_dir = Path('/tmp/gs/fb_look')
                    look_dir.mkdir(parents=True, exist_ok=True)
                    Image.fromarray(np.concatenate([p for _, p in cells], axis=1)).save(look_dir / f'{w}-{f}-{window}.png')
        least = S.differ(side, f'flashing built {w} {windows}')
        sheets.append((w, windows, rows, least))
    if S.LOOK:
        (Path('/tmp/gs/fb_look') / 'measures.json').write_text(json.dumps(measures, indent=1))
        print('the rows alone: /tmp/gs/fb_look')
        return
    faults_file = HERE / 'faults/flashing-built.txt'
    if not faults_file.exists():
        S.die(f'{faults_file}: the faults are written after the rows are looked at (DK_LOOK=1)')
    faults_all = [l for l in faults_file.read_text().split('\n') if l.strip()]
    C = measures['cases']

    def rng(vals, places=0):
        lo, hi = f'{min(vals):.{places}f}', f'{max(vals):.{places}f}'
        return lo if lo == hi else f'{lo} to {hi}'

    measures['sheets'] = []
    for w, windows, rows, least in sheets:
        look, wname, kind = WEAPONS[w]
        mine = {name: c for name, c in C.items() if name.split(' ')[0] == w and name.split(' ')[2] in windows}

        def shown(key, field, floor):
            return [next(m for m in c['steps'][key] if m and m['step'] == c['step'])[field] for name, c in mine.items() if name.split(' ')[1] == floor]

        bodies = [c['body'] for c in mine.values() if c['body']]
        head = [
            f'{wname} by the game\'s own painter under the player\'s Flashing, THE BUILT RULE (the lead\'s rulings of Dec 6, 2026, 6:44 PM and 7:09 PM MT; game-plan/GAME-PLAN-settings.md l.36): under ON the blow\'s picture is laid as paint and, over it, '
            f'as ADDED LIGHT; under REDUCED and under OFF the added light is NOT LAID and the paint stays. Nothing of the dev page lays anything: the scene is handed the player\'s word and the game\'s painter does the rest. '
            f'A blow of the page\'s own ride in a crowd, seed 20261202, no interface, the view as the game sets it, the main\'s own pack of pictures, main {S.MAIN[:8]}. Each window\'s ride is its own, so the blow and its step are each window\'s.',
            f'THE FAR END (a PICK of the script): the reach from {FAR * 100:.0f} percent of it to its end, inside the shape the page listed as drawn (a sector\'s radius from the knight\'s point, a capsule\'s length from its start). '
            f'FOUND (a PICK of the script): the furthest place along the reach where the blow stands, in the mean across the shape, {FOUND} or more of 255 off the picture with no blow. The step shown: of the steps shot, the one whose far end stands the most off under ON.',
            f'MEASURED on the drawn stills, {len(mine) * 6 * 4} read (three words and their twins with the blow\'s painter laying nothing, two floors, two windows, four steps of each blow): the six of a case are the same blow at the same ticks with the knight on the same pixel; '
            f'no still shown equals its twin; no two pictures set side by side are equal (the least differ by {least:,} px); the paint lies the way the page listed the shape (where an earlier blow\'s picture still fades on the still, its own listed place is left out of every measure); under reduced and off {max(max(c["lighterThanOnPx"].values()) for c in mine.values())} pixels at the most are lighter than under on by more than 1 of 255 '
            f'(by {max(max(c["lighterThanOnAtMost"].values()) for c in mine.values()):.1f} at the most), and ON is lighter by up to {rng([max(c["onLighterAtMost"].values()) for c in mine.values()])} of 255: the added light, which the rule takes away.',
            f'THE FAR END, of 255 off the picture with no blow, at the step shown: ON THE PALEST PAVING on {rng(shown("on", "farLiftAbs", "p"))}, reduced {rng(shown("red", "farLiftAbs", "p"))}, off {rng(shown("off", "farLiftAbs", "p"))} '
            f'(the paving\'s own unevenness there {rng(shown("on", "floorUneven", "p"))}); found out to {rng([v * 100 for v in shown("on", "foundTo", "p")])} percent of the reach under on, {rng([v * 100 for v in shown("red", "foundTo", "p")])} under reduced, '
            f'{rng([v * 100 for v in shown("off", "foundTo", "p")])} under off. ON THE DARKEST FLOOR on {rng(shown("on", "farLiftAbs", "d"))}, reduced {rng(shown("red", "farLiftAbs", "d"))}, off {rng(shown("off", "farLiftAbs", "d"))} '
            f'(unevenness {rng(shown("on", "floorUneven", "d"))}); found out to {rng([v * 100 for v in shown("on", "foundTo", "d")])}, {rng([v * 100 for v in shown("red", "foundTo", "d")])} and {rng([v * 100 for v in shown("off", "foundTo", "d")])} percent.',
            (f'A SMALL BODY IN THE BLOW (the lead\'s sixth point; the box about it as on the sheet of four ways): the blow\'s own white in the box, at the step where it is the most under ON: ON {rng([b["on"]["whiteOfBlow"] * 100 for b in bodies], 1)} percent of the box, '
             f'reduced {rng([b["red"]["whiteOfBlow"] * 100 for b in bodies], 1)}, off {rng([b["off"]["whiteOfBlow"] * 100 for b in bodies], 1)}; the box lifted by {rng([b["on"]["lighter"] for b in bodies])} of 255 under ON, '
             f'{rng([b["red"]["lighter"] for b in bodies])} under reduced, {rng([b["off"]["lighter"] for b in bodies])} under off.' if bodies else 'A SMALL BODY IN THE BLOW: none stood whole in the piece at a step shot.'),
            S.LINE,
        ]
        faults = [l for l in faults_all if not l.startswith('[') or l.startswith(f'[{w}]') or l.startswith('[all]')]
        faults = [l.split('] ', 1)[1] if l.startswith('[') else l for l in faults]
        wins = ' and '.join({'wide': 'computer', 'phoneUpright': 'upright phone', 'ipad': 'iPad', 'phoneSideways': 'sideways phone'}[x] for x in windows)
        title = 'The Greatsword\'s cut' if w == 'g' else 'The Lance\'s thrust'
        im = S.build_sheet(f'{title} under Flashing, the built rule - WITH NO BLOW, ON, REDUCED, OFF', head, rows, faults)
        name, size = S.save(im, f'Dusk Knight - {title} under Flashing, the built rule, on, reduced and off, the palest paving and the darkest floor, {wins} at true size - main {S.MAIN[:8]}')
        measures['sheets'].append({'file': name, 'bytes': size, 'leastDiffer': least})
    (S.OUT / 'flashing-built-measures.json').write_text(json.dumps(measures, indent=1) + '\n')


if __name__ == '__main__':
    main()
