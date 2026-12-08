#!/usr/bin/env python3
"""THE TELLS BEFORE THE HIT, ONE SHEET A SHAPE: the wedge, the round, the beam, each laid by the GAME'S OWN painter of the
tell (src/world/effects/reach.ts, tellFill: the reach fill as ruled for the Greatsword, no line) on the palest and the
darkest floor of Land 1, the computer and the upright phone at true size (the lead's row of Dec 6, 2026, 5:41 PM MT: "ONE
sheet of each shape on the palest and the darkest floor, computer and upright phone at true size, before any is switched
on in the game").

  node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level <1.5|1.1> --zoom 0.75 --after 0 \
       --packed out/work/pack_t53/assets --out out/work/tl_<level> --keys "900:tellCut1,...,900:tellDive"
  the same with --keys "900:tellCut1" --bare --out out/work/tl_<level>_bare      (the same tick with nothing laid)
  DK_MAIN=<the main the branch holds> python3 assets-src/fx-tell/sheet.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/tell_look (to be looked at before faults/*.txt are written)

THE SHAPES ARE STAND-INS OF THE DEV PAGE (dev.ts, the keys tell...): the rules list no tell for these weapons yet (the
weapons builder's word of 5:57 PM MT, STATED, not built) and the scene has no row for one. Each is the hit's whole shape as
its rule lays the hit, the first rank's or the evolved row's numbers by name from src/data, no Area; the page lists a twin
where the scene lists the ground under the marks and hands the game's painter the item.

THE SCRIPT PROVES BEFORE IT WRITES, ON THE DRAWN STILLS and never from the state: every still differs from the still of the
same tick with nothing laid; no pixel differs outside the rules' shape (0 wanted); how far the paint reaches from the
shape's own point against the shape's size (the offset, 0 wanted); the fill's strength where all its layers lie (the
ruled 0.5 wanted), read from the rise of each pixel toward the fill's colour; and how much lighter the floor is under it.
"""
import importlib.util
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('pyre_sheet', HERE.parent / 'fx-pyre' / 'sheet.py')
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)
import os
if not os.environ.get('DK_OUT'):
    S.OUT = HERE / 'proof'

TICK = 900
FLOORS = (('pale', 'the palest paving (level 1.5)', '1.5'), ('dark', 'the darkest floor (level 1.1)', '1.1'))
WINDOWS = (('wide', 'computer 1920x1080'), ('phoneUpright', 'upright phone 1179x2556'))
LUM = np.array([0.2126, 0.7152, 0.0722])
EDGE_PX = 1.5        # a pixel and a half: what a drawn edge may stand outside the rules' line by its own smoothing
SHEETS = (
    ('wedge', 'THE WEDGE (a sector of the rules)', (
        ('tellCut1', 'THE GREATSWORD, the first cut (the second is its mirror: measured, not shown)'),
        ('tellOath', 'THE CRIMSON OATH, the cut all the way round'),
        ('tellHorn', 'THE FROST HORN, the cone'))),
    ('round', 'THE ROUND (a circle of the rules)', (
        ('tellPyre', 'THE PYRE NOVA, the whole ground its ring will cross (the Frostfire Maelstrom is the same round a little smaller: measured, not shown)'),
        ('tellDive', 'A DIVE (the Falcons, the Eagles, the Wild Hunt), the strike\'s round at the nearest living body of the ride'))),
    ('beam', 'THE BEAM (a box of the rules)', (
        ('tellRay', 'THE SAINT\'S RAY, the beam where it will appear (the Eye of Dawn is two of it, back to back: measured, not shown)'),
        ('tellStar', 'THE CATHEDRAL OF DAWN, the six beams of its star'))),
)
ALL = ('tellCut1', 'tellCut2', 'tellOath', 'tellHorn', 'tellPyre', 'tellMaelstrom', 'tellDive', 'tellRay', 'tellEye', 'tellStar')


def steel():
    src = (S.ROOT / 'src/world/effects/reach.ts').read_text()
    import re
    m = re.search(r'colour: 0x([0-9a-fA-F]{6})', src)
    a = re.search(r'alpha: ([0-9.]+)', src)
    if not m or not a:
        S.die('reach.ts: the fill\'s colour or strength is not found')
    v = int(m.group(1), 16)
    return np.array([(v >> 16) & 255, (v >> 8) & 255, v & 255], float), float(a.group(1))


def load(path):
    return np.asarray(Image.open(S.ROOT / path).convert('RGB')).astype(np.int16)


def inside(tell, rider, xs, ys, grow):
    """Which of the pixels (xs, ys) lie in the rules' shape of the tell, grown by `grow` pixels; and each pixel's distance from the shape's own point."""
    k = rider['pxPerL']
    ax, ay = rider['px'] + (tell['x'] - rider['x']) * k, rider['py'] + (tell['y'] - rider['y']) * k
    dx, dy = xs + 0.5 - ax, ys + 0.5 - ay
    dist = np.hypot(dx, dy)
    if tell['shape'] == 'circle':
        return dist <= tell['size'] * k + grow, dist
    if tell['shape'] == 'sector':
        ok = dist <= tell['size'] * k + grow
        if tell['arc'] < math.pi - 1e-9:
            off = np.abs((np.arctan2(dy, dx) - tell['angle'] + math.pi) % (2 * math.pi) - math.pi)
            # across the side line by no more than `grow` pixels (and anything within `grow` of the point)
            ok &= (off <= tell['arc']) | (dist * np.sin(np.minimum(off - tell['arc'], math.pi / 2)) <= grow) | (dist <= grow)
        return ok, dist
    if tell['shape'] == 'box':
        ux, uy = math.cos(tell['angle']), math.sin(tell['angle'])
        half = math.hypot(tell['x2'] - tell['x'], tell['y2'] - tell['y']) * k
        along, across = dx * ux + dy * uy, -dx * uy + dy * ux
        return (np.abs(along) <= half + grow) & (np.abs(across) <= tell['size'] * k + grow), np.hypot(along, across)
    S.die(f'no shape {tell["shape"]}')


def core(tell, rider, xs, ys):
    """The pixels where every layer of the fill lies (the wedge's middle, away from its soft rim and sides; a beam's middle line)."""
    k = rider['pxPerL']
    ax, ay = rider['px'] + (tell['x'] - rider['x']) * k, rider['py'] + (tell['y'] - rider['y']) * k
    dx, dy = xs + 0.5 - ax, ys + 0.5 - ay
    dist = np.hypot(dx, dy)
    if tell['shape'] == 'box':
        ux, uy = math.cos(tell['angle']), math.sin(tell['angle'])
        half = math.hypot(tell['x2'] - tell['x'], tell['y2'] - tell['y']) * k
        along, across = dx * ux + dy * uy, -dx * uy + dy * ux
        return (np.abs(along) <= half * 0.6) & (np.abs(across) <= tell['size'] * k * 0.3)
    ok = (dist >= tell['size'] * k * 0.35) & (dist <= tell['size'] * k * 0.75)
    if tell['shape'] == 'sector' and tell['arc'] < math.pi - 1e-9:
        off = np.abs((np.arctan2(dy, dx) - tell['angle'] + math.pi) % (2 * math.pi) - math.pi)
        ok &= off <= tell['arc'] * 0.5
    return ok


def measure(laid, bare, still, colour):
    """One still against the still of its tick with nothing laid."""
    rider = still['rider']
    k = rider['pxPerL']
    diff = np.any(laid != bare, axis=2)
    n = int(diff.sum())
    if n == 0:
        S.die(f'{still["file"]}: equal pixel for pixel to the still with nothing laid')
    ys, xs = np.nonzero(diff)
    out = {'differ': n, 'pxPerL': round(k, 2), 'shapes': []}
    within = np.zeros(len(xs), bool)
    hh, ww = diff.shape
    gy, gx = np.mgrid[0:hh, 0:ww]
    mid = np.zeros(diff.shape, bool)
    for l in still['laid']:
        t = l['tell']
        ok, dist = inside(t, rider, xs, ys, EDGE_PX)
        within |= ok
        size_px = (math.hypot(t['x2'] - t['x'], t['y2'] - t['y']) if t['shape'] == 'box' else t['size']) * k
        # the far reach of this shape's own paint: the farthest differing pixel that lies in it, from its own point (a box: from its middle to a far corner's line)
        if t['shape'] == 'box':
            ux, uy = math.cos(t['angle']), math.sin(t['angle'])
            ax, ay = rider['px'] + (t['x'] - rider['x']) * k, rider['py'] + (t['y'] - rider['y']) * k
            # toward the box's far end alone, and its width away from its near end: where several beams leave one point the others' paint lies about that point
            along = (xs[ok] + 0.5 - ax) * ux + (ys[ok] + 0.5 - ay) * uy
            across = np.abs(-(xs[ok] + 0.5 - ax) * uy + (ys[ok] + 0.5 - ay) * ux)
            reach, wide = float(along.max()), float(across[along >= 0].max())
            out['shapes'].append({'shape': 'box', 'look': t['look'], 'halfLengthPx': round(size_px, 2), 'reachPx': round(reach, 2), 'reachOffPx': round(reach - size_px, 2),
                                  'halfWidthPx': round(t['size'] * k, 2), 'widePx': round(wide, 2), 'wideOffPx': round(wide - t['size'] * k, 2)})
        else:
            reach = float(dist[ok].max())
            out['shapes'].append({'shape': t['shape'], 'look': t['look'], 'radiusPx': round(size_px, 2), 'reachPx': round(reach, 2), 'reachOffPx': round(reach - size_px, 2)})
        mid |= core(t, rider, gx, gy)
    out['outside'] = int((~within).sum())
    # THE STRENGTH where every layer lies and nothing is drawn over the fill: each pixel's rise toward the fill's colour, in the channels that have room to rise
    m = mid & diff
    a, b = laid[m].astype(float), bare[m].astype(float)
    room = colour[None, :] - b
    use = np.abs(room) >= 40
    if use.sum() < 200:
        S.die(f'{still["file"]}: too few pixels to read the strength from ({int(use.sum())})')
    out['strength'] = round(float(np.median(((a - b) / np.where(use, room, 1))[use])), 3)
    out['covered'] = round(1 - float(m.sum()) / max(1, int(mid.sum())), 3)   # the share of the middle where the still equals the bare one: something lies over the fill there, or the floor is the fill's colour
    out['lighter'] = round(float(((a - b) @ LUM).mean()), 1)
    # THE STRONGEST the fill stands anywhere on the still (where two shapes of one tell cross, their fills add): the same rise, over every pixel that differs
    a2, b2 = laid[diff].astype(float), bare[diff].astype(float)
    room2 = colour[None, :] - b2
    use2 = np.abs(room2) >= 40
    rise2 = np.where(use2, (a2 - b2) / np.where(use2, room2, 1), np.nan)
    out['strongest'] = round(float(np.nanpercentile(np.nanmedian(rise2, axis=1), 99.5)), 3)
    # WHERE TWO OR MORE SHAPES OF ONE TELL LIE OVER EACH OTHER (the beams of a star about his point): the pixels well inside two of them that differ, and how strong the fill stands there
    if len(still['laid']) > 1:
        n = np.zeros(diff.shape, int)
        for l in still['laid']:
            n += inside(l['tell'], rider, gx, gy, -2.0)[0]
        m2 = (n >= 2) & diff
        if int(m2.sum()) >= 5:
            a3, b3 = laid[m2].astype(float), bare[m2].astype(float)
            room3 = colour[None, :] - b3
            use3 = np.abs(room3) >= 40
            med = np.nanmedian(np.where(use3, (a3 - b3) / np.where(use3, room3, 1), np.nan), axis=1)
            med = med[~np.isnan(med)]
            out['crossing'] = {'px': int(m2.sum()), 'ofPx': int((n >= 2).sum()), 'median': round(float(np.median(med)), 3), 'most': round(float(med.max()), 3)}
    out['floorLuma'] = round(float((b @ LUM).mean()), 1)
    return out


def box_of(still, pad=44):
    """The piece of the still that holds every shape laid and the knight, at 100 percent."""
    r = still['rider']
    k = r['pxPerL']
    x0 = x1 = r['px']
    y0 = y1 = r['py']
    for l in still['laid']:
        t = l['tell']
        ax, ay = r['px'] + (t['x'] - r['x']) * k, r['py'] + (t['y'] - r['y']) * k
        if t['shape'] == 'box':
            ex, ey = r['px'] + (t['x2'] - r['x']) * k, r['py'] + (t['y2'] - r['y']) * k
            pts = [(ex, ey), (2 * ax - ex, 2 * ay - ey)]
            rad = t['size'] * k
        elif t['shape'] == 'sector' and t['arc'] < math.pi - 1e-9:
            n = 24
            pts = [(ax, ay)] + [(ax + math.cos(t['angle'] - t['arc'] + 2 * t['arc'] * i / n) * t['size'] * k, ay + math.sin(t['angle'] - t['arc'] + 2 * t['arc'] * i / n) * t['size'] * k) for i in range(n + 1)]
            rad = 0
        else:
            pts = [(ax, ay)]
            rad = t['size'] * k
        for px, py in pts:
            x0, x1, y0, y1 = min(x0, px - rad), max(x1, px + rad), min(y0, py - rad), max(y1, py + rad)
    # the knight whole: his picture stands over his ground point
    return int(x0 - pad - 40), int(y0 - pad - 70), int(x1 + pad + 40), int(y1 + pad)


def main():
    if not S.MAIN:
        S.die('DK_MAIN is not set')
    colour, alpha = steel()
    stills, bares = {}, {}
    for floor, _, level in FLOORS:
        for w, _ in WINDOWS:
            j = json.loads((S.WORK / f'tl_{level}/keys-{w}.json').read_text())
            jb = json.loads((S.WORK / f'tl_{level}_bare/keys-{w}-bare.json').read_text())
            b = [s for s in jb['stills'] if s['tick'] == TICK]
            if len(b) != 1:
                S.die(f'{floor} {w}: no one bare still of tick {TICK}')
            bares[(floor, w)] = (b[0], load(b[0]['file']))
            for s in j['stills']:
                if s['tick'] != TICK or s['laidAt'] != TICK:
                    S.die(f'{s["file"]}: not of tick {TICK}')
                if abs(s['rider']['px'] - b[0]['rider']['px']) > 1e-6 or abs(s['rider']['py'] - b[0]['rider']['py']) > 1e-6:
                    S.die(f'{s["file"]}: the knight does not stand where he stands on the bare still')
                stills[(floor, w, s['what'])] = s
    out = {'main': S.MAIN, 'tick': TICK, 'fill': {'colour': [int(c) for c in colour], 'alpha': alpha}, 'edgePx': EDGE_PX, 'stills': {}}
    pics = {}
    for (floor, w, what), s in sorted(stills.items()):
        laid = load(s['file'])
        bs, bare = bares[(floor, w)]
        if laid.shape != bare.shape:
            S.die(f'{s["file"]}: not the size of its bare still')
        m = measure(laid, bare, s, colour)
        m['file'], m['sha256'], m['bare'] = s['file'], s['sha256'], bs['file']
        out['stills'][f'{what} {floor} {w}'] = m
        x0, y0, x1, y1 = box_of(s)
        hh, ww = laid.shape[:2]
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, ww), min(y1, hh)
        pics[(floor, w, what)] = (laid[y0:y1, x0:x1].astype(np.uint8), m)
    # a shape whose paint ends well before its edge: something of the field lies over its end on that still (looked at: the wall of level 1.5 over a beam's end)
    offs = [(key, sh['reachOffPx']) for key, m in out['stills'].items() for sh in m['shapes']]
    short = [(key, off) for key, off in offs if off < -EDGE_PX]
    whole = [off for _, off in offs if off >= -EDGE_PX]
    worst = {
        'outside': max(m['outside'] for m in out['stills'].values()),
        'shapes': len(offs), 'short': [f'{key} {off:+.1f}' for key, off in short],
        'reachOffPx': [min(whole), max(whole)],
        'crossing': {key: m['crossing'] for key, m in out['stills'].items() if 'crossing' in m},
        'strength': [min(m['strength'] for m in out['stills'].values()), max(m['strength'] for m in out['stills'].values())],
        'differ': min(m['differ'] for m in out['stills'].values()),
    }
    out['worst'] = worst
    print(json.dumps(worst))
    for key, m in out['stills'].items():
        print(f'{key:34s} differ {m["differ"]:7d} outside {m["outside"]:5d} strength {m["strength"]:.3f} covered {m["covered"]:.3f} strongest {m["strongest"]:.3f} lighter {m["lighter"]:5.1f} of floor {m["floorLuma"]:5.1f}  ' + ' '.join(f'{sh["reachOffPx"]:+.2f}' + (f'/{sh["wideOffPx"]:+.2f}' if 'wideOffPx' in sh else '') for sh in m['shapes']))
    if worst['outside'] != 0:
        S.die(f'paint outside the rules\' shape: {worst["outside"]} pixels at the worst (0 wanted)')
    if S.LOOK:
        look = Path('/tmp/lvl/tell_look')
        look.mkdir(parents=True, exist_ok=True)
        for (floor, w, what), (p, _) in pics.items():
            Image.fromarray(p).save(look / f'{what}-{floor}-{w}.png')
        (look / 'measures.json').write_text(json.dumps(out, indent=1))
        print(f'the rows alone: {look}')
        return
    said = {}
    for stem, title, rows_of in SHEETS:
        faults_file = HERE / f'faults/{stem}.txt'
        if not faults_file.exists():
            S.die(f'{faults_file}: the faults are written after the rows are looked at (DK_LOOK=1)')
        faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
        rows = []
        side = []
        for what, name in rows_of:
            for w, wname in WINDOWS:
                cells = []
                for floor, fname, _ in FLOORS:
                    p, m = pics[(floor, w, what)]
                    sh = m['shapes']
                    offs = [x['reachOffPx'] for x in sh] + [x['wideOffPx'] for x in sh if 'wideOffPx' in x]
                    fmt = lambda v: f'{v:+.1f}'.replace('-0.0', '0.0').replace('+0.0', '0.0')
                    reach = fmt(min(offs)) + (' to ' + fmt(max(offs)) if fmt(min(offs)) != fmt(max(offs)) else '')
                    reach += (f' over its {len(sh)} shapes' if len(sh) > 1 else '') + (' (the short ends lie under the wall)' if min(offs) < -2 else '')
                    cells.append((f'{fname}. MEASURED on this still: {m["differ"]:,} px differ from the bare still, {m["outside"]} outside the rules\' shape; the paint ends {reach} px from the shape\'s edge (0 wanted); strength {m["strength"]:.2f} (0.5 ruled); the floor {m["lighter"]:.0f} of 255 lighter under it.', p))
                    side.append((f'{what} {floor} {w}', p))
                rows.append((f'{name} - {wname}, true size, {pics[("pale", w, what)][1]["pxPerL"]} px a L', cells))
        S.differ(side, stem)
        head = [
            f'The game\'s own painter of the tell (src/world/effects/reach.ts, tellFill: the Greatsword\'s reach fill, {alpha} in the cut\'s pale steel, no line) on a STAND-IN of the dev page: the rules list no tell for these weapons yet. '
            f'Each shape is the hit\'s whole shape by its rule, the first rank\'s or the evolved row\'s numbers by name from src/data, no Area. Seed 20261202, tick {TICK} of the page\'s ride, no interface, the level\'s view at its start, main {S.MAIN[:8]}. '
            'NOTHING OF IT IS SWITCHED ON IN THE GAME. Under every mark and every body here is my pick of a row the scene does not have yet.',
            f'MEASURED on the drawn stills, all {len(out["stills"])} (ten shapes, two floors, two windows), each against the still of its tick with nothing laid: none equal; pixels outside the rules\' shape {worst["outside"]} (0 wanted); '
            f'the paint\'s far end against the shape\'s edge {worst["reachOffPx"][0]:+.2f} to {worst["reachOffPx"][1]:+.2f} px (0 wanted) on {worst["shapes"] - len(worst["short"])} of {worst["shapes"]} shapes, and on {len(worst["short"])} beams of the pale floor '
            f'it ends {min(o for _, o in short):.0f} to {max(o for _, o in short):.0f} px short, under the wall of that level (looked at); the strength where all layers lie {worst["strength"][0]:.2f} to {worst["strength"][1]:.2f} (0.5 ruled).',
            S.LINE,
        ]
        im = S.build_sheet(f'The tell before the hit - {title}', head, rows, faults)
        name, size = S.save(im, f'Dusk Knight - The tell before the hit, {stem}, the palest and the darkest floor, computer and upright phone at true size, a stand-in - main {S.MAIN[:8]}')
        said[stem] = {'file': name, 'bytes': size}
    out['sheets'] = said
    (S.OUT / 'tell-measures.json').write_text(json.dumps(out, indent=1) + '\n')


if __name__ == '__main__':
    main()
