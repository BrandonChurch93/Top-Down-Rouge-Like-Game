#!/usr/bin/env python3
"""
The cells of the arsenal's leaf: ONE still of the GAME's own page a weapon (assets-src/fx-pyre/pyre_views.mjs:
the built site, the ride loaded by the page's own call, no dev page and no stand-in), cut about the knight and
the weapon's shapes, and its TWIN: the same cut with the rules' own shapes of that weapon drawn over it as thin
lines, so that an eye can set the look against what hits.

  python3 assets-src/fx-arsenal/arsenal_stills.py <moments.json> --out out/work/arsenal/cells

ONE browser at a time, a weapon after a weapon. Writes <weapon>.png, <weapon>.twin.png and cells.json.

THE CUT: CELL px square of the window, never drawn larger than its file. Three cases, said in each cell's
record (`how`): (1) the knight's picture and every live shape of the weapon fit: the cell stands on the middle
of both; (2) they do not, but the live shapes fit alone: the shapes whole, the cell drawn toward the knight as
far as they stay whole; (3) the shapes are larger than a cell (a beam): the knight whole, the cell's middle LIFT
over his place on the ground and half way toward the shapes' middle, no farther than REACH px on either axis.
The whole still of each weapon is kept beside the cells (whole/), so that a cut made anew costs no browser.
THE TWIN'S LINES are WORKED from the rules' shape and the view of that step (the scan's track), not measured on
the still: a live shape cyan, a tell pale and thin, a small cross at the knight's place on the ground, worked the
same way, so that the eye can check the working against his picture. A shape that runs out of the cell is cut by
the cell and counted (`whollyIn`).
"""
import hashlib
import json
import math
import os
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CELL = 440       # PICK, px of the window: the knight whole and a shape of the first rank about him
REACH = 100      # PICK, px: how far the cell's middle may leave the knight toward the shapes
LIFT = 0.4       # PICK, L: as assets-src/fx-curse/rooted_stills.py l.28
HIM = (70, 120, 30)   # PICK, px: the knight's picture about his place on the ground: half its width, its height over it, its depth under it
EDGE = 10        # PICK, px: the least room between a shape and the cell's edge
LIVE = (0, 255, 255)
TELL = (236, 232, 220)


def outline(s):
    """The rules' shape as closed rings of world points (src/sim/contract/types.ts l.1026 to l.1029 and l.1044)."""
    k = s['kind']
    arc = lambda x, y, r, a0, a1, n=48: [(x + r * math.cos(a0 + (a1 - a0) * i / n), y + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
    if k == 'circle':
        return [arc(s['x'], s['y'], s['r'], 0, 2 * math.pi)]
    if k == 'ring':
        return [arc(s['x'], s['y'], s['rOuter'], 0, 2 * math.pi), arc(s['x'], s['y'], s['rInner'], 0, 2 * math.pi)]
    if k == 'sector':
        a0, a1 = s['dir'] - s['halfAngle'], s['dir'] + s['halfAngle']
        outer = arc(s['x'], s['y'], s['rOuter'], a0, a1)
        inner = arc(s['x'], s['y'], s['rInner'], a1, a0) if s['rInner'] > 0 else [(s['x'], s['y'])]
        return [outer + inner + [outer[0]]]
    if k == 'capsule':
        a = math.atan2(s['y1'] - s['y0'], s['x1'] - s['x0'])
        one = arc(s['x1'], s['y1'], s['r'], a - math.pi / 2, a + math.pi / 2, 16)
        two = arc(s['x0'], s['y0'], s['r'], a + math.pi / 2, a + 3 * math.pi / 2, 16)
        return [one + two + [one[0]]]
    if k == 'box':
        n = math.hypot(s['hx'], s['hy']) or 1
        nx, ny = -s['hy'] / n * s['w'], s['hx'] / n * s['w']
        p = [(s['x'] - s['hx'] + nx, s['y'] - s['hy'] + ny), (s['x'] + s['hx'] + nx, s['y'] + s['hy'] + ny),
             (s['x'] + s['hx'] - nx, s['y'] + s['hy'] - ny), (s['x'] - s['hx'] - nx, s['y'] - s['hy'] - ny)]
        return [p + [p[0]]]
    raise SystemExit(f'arsenal stills: a kind of shape not known: {k}')


def middle(s):
    if s['kind'] == 'capsule':
        return ((s['x0'] + s['x1']) / 2, (s['y0'] + s['y1']) / 2)
    return (s['x'], s['y'])


def main():
    src = json.load(open(sys.argv[1]))
    out = sys.argv[sys.argv.index('--out') + 1]
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    cells = []
    for m in src['moments']:
        if m.get('none'):
            cells.append({'weapon': m['weapon'], 'number': m['number'], 'shown': m['shown'], 'none': True})
            continue
        whole = os.path.join(ROOT, out, 'whole', f"{m['weapon']}-s{m['show']}.png")
        if not os.path.exists(whole):
            tmp = os.path.join(out, f"tmp-{m['weapon']}")
            r = subprocess.run(['node', 'assets-src/fx-pyre/pyre_views.mjs', '--replay', m['ride'], '--window', m['window'], '--steps', str(m['show']), '--out', tmp],
                               cwd=ROOT, capture_output=True, text=True)
            if r.returncode != 0:
                raise SystemExit(f"arsenal stills: the view of {m['ride']} failed:\n{r.stdout[-1500:]}\n{r.stderr[-1500:]}")
            views = json.load(open(os.path.join(ROOT, tmp, 'views.json')))
            os.makedirs(os.path.dirname(whole), exist_ok=True)
            shutil.move(os.path.join(ROOT, tmp, f"s{m['show']}.png"), whole)
            json.dump({k: views[k] for k in ('commit', 'dirty', 'made', 'browser', 'drawing')}, open(whole + '.json', 'w'))
            shutil.rmtree(os.path.join(ROOT, tmp))
        page = json.load(open(whole + '.json'))
        im = Image.open(whole).convert('RGB')
        W, H = im.size
        cam = m['view']
        per, pery = W / cam['w'], H / cam['h']
        px = lambda p: (W / 2 + (p[0] - cam['x']) * per, H / 2 + (p[1] - cam['y']) * pery)
        kx, ky = px(m['knight'])
        live = [x['shape'] for x in m['shapes'] if x['phase'] == 'live']
        pts = [px(p) for s in live for ring in outline(s) for p in ring]
        sx0, sy0, sx1, sy1 = min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)
        him = (kx - HIM[0], ky - HIM[1], kx + HIM[0], ky + HIM[2])
        ux0, uy0, ux1, uy1 = min(sx0, him[0]), min(sy0, him[1]), max(sx1, him[2]), max(sy1, him[3])
        room = CELL - 2 * EDGE
        if ux1 - ux0 <= room and uy1 - uy0 <= room:
            how, mx, my = 'the knight and the live shapes whole', (ux0 + ux1) / 2, (uy0 + uy1) / 2
        elif sx1 - sx0 <= room and sy1 - sy0 <= room:
            # the shapes whole, and the cell drawn toward him as far as they stay whole
            how = 'the live shapes whole, the knight not whole in the cell'
            lean = lambda lo, hi, k: min(max(k, hi + EDGE - CELL / 2), lo - EDGE + CELL / 2)
            mx, my = lean(sx0, sx1, kx), lean(sy0, sy1, ky - LIFT * per)
        else:
            how = 'the knight whole, the live shapes larger than the cell'
            clamp = lambda v: max(-REACH, min(REACH, v))
            mx = kx + clamp(((sx0 + sx1) / 2 - kx) / 2)
            my = ky - LIFT * per + clamp(((sy0 + sy1) / 2 - ky) / 2)
        x0 = min(max(int(round(mx - CELL / 2)), 0), W - CELL)
        y0 = min(max(int(round(my - CELL / 2)), 0), H - CELL)
        if (x0, y0) != (int(round(mx - CELL / 2)), int(round(my - CELL / 2))):
            how = how.replace('the live shapes whole', 'the live shapes as the window holds them') + '; the cell held in by the window\'s edge'
        cut = im.crop((x0, y0, x0 + CELL, y0 + CELL))
        twin = cut.copy()
        d = ImageDraw.Draw(twin)
        wholly = 0
        for x in m['shapes']:
            rings = [[(px(p)[0] - x0, px(p)[1] - y0) for p in ring] for ring in outline(x['shape'])]
            inside = all(0 <= p[0] < CELL and 0 <= p[1] < CELL for ring in rings for p in ring)
            wholly += 1 if inside else 0
            for ring in rings:
                d.line(ring, fill=LIVE if x['phase'] == 'live' else TELL, width=2 if x['phase'] == 'live' else 1)
        gx, gy = kx - x0, ky - y0
        d.line([(gx - 7, gy), (gx + 7, gy)], fill=(255, 255, 255), width=1)
        d.line([(gx, gy - 7), (gx, gy + 7)], fill=(255, 255, 255), width=1)
        cut.save(os.path.join(ROOT, out, f"{m['weapon']}.png"))
        twin.save(os.path.join(ROOT, out, f"{m['weapon']}.twin.png"))
        cells.append({**{k: v for k, v in m.items() if k not in ('view',)}, 'file': f"{m['weapon']}.png", 'twin': f"{m['weapon']}.twin.png", 'page': page,
                      'windowPx': [W, H], 'per': per, 'cut': [x0, y0, CELL, CELL], 'how': how, 'knightAt': [gx, gy], 'shapesListed': len(m['shapes']), 'whollyIn': wholly,
                      'sha256': hashlib.sha256(cut.tobytes()).hexdigest()})
        print(f"arsenal stills: {m['number']:>2} {m['weapon']}: step {m['show']}, the page of {page['commit'][:8]} (dirty: {page['dirty']}), {wholly} of {len(m['shapes'])} shapes wholly in the cell; {how}", flush=True)
    json.dump({'level': src['level'], 'window': src['window'], 'seed': src['seed'], 'after': src['after'], 'cell': CELL, 'reach': REACH, 'lift': LIFT, 'cells': cells},
              open(os.path.join(ROOT, out, 'cells.json'), 'w'))
    print(f'arsenal stills: {len([c for c in cells if not c.get("none")])} cells of {len(cells)} weapons')


if __name__ == '__main__':
    main()
