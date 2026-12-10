#!/usr/bin/env python3
"""
The cells of the arsenal's leaf: ONE still of the GAME's own page a weapon (assets-src/fx-pyre/pyre_views.mjs:
the built site, the ride loaded by the page's own call, no dev page and no stand-in), cut about the knight and
the weapon's shapes, and its TWIN: the same cut with the rules' own shapes of that weapon drawn over it as thin
lines, so that an eye can set the look against what hits.

  python3 assets-src/fx-arsenal/arsenal_stills.py <moments.json> --out out/work/arsenal/cells

ONE browser at a time, a weapon after a weapon. Writes <weapon>.png, <weapon>.twin.png and cells.json.

THE CUT: CELL px square of the window, never drawn larger than its file. Its middle stands LIFT over the
knight's place on the ground (his picture in the middle), then half way toward the middle of the weapon's live
shapes, no farther than REACH px on either axis, so that the knight is whole in every cell.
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
        tmp = os.path.join(out, f"tmp-{m['weapon']}")
        r = subprocess.run(['node', 'assets-src/fx-pyre/pyre_views.mjs', '--replay', m['ride'], '--window', m['window'], '--steps', str(m['show']), '--out', tmp],
                           cwd=ROOT, capture_output=True, text=True)
        if r.returncode != 0:
            raise SystemExit(f"arsenal stills: the view of {m['ride']} failed:\n{r.stdout[-1500:]}\n{r.stderr[-1500:]}")
        views = json.load(open(os.path.join(ROOT, tmp, 'views.json')))
        page = {k: views[k] for k in ('commit', 'dirty', 'made', 'browser', 'drawing')}
        im = Image.open(os.path.join(ROOT, tmp, f"s{m['show']}.png")).convert('RGB')
        W, H = im.size
        cam = m['view']
        per, pery = W / cam['w'], H / cam['h']
        px = lambda p: (W / 2 + (p[0] - cam['x']) * per, H / 2 + (p[1] - cam['y']) * pery)
        kx, ky = px(m['knight'])
        live = [x['shape'] for x in m['shapes'] if x['phase'] == 'live']
        cx = sum(px(middle(s))[0] for s in live) / len(live)
        cy = sum(px(middle(s))[1] for s in live) / len(live)
        clamp = lambda v: max(-REACH, min(REACH, v))
        mx = kx + clamp((cx - kx) / 2)
        my = ky - LIFT * per + clamp((cy - ky) / 2)
        x0 = min(max(int(round(mx - CELL / 2)), 0), W - CELL)
        y0 = min(max(int(round(my - CELL / 2)), 0), H - CELL)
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
        shutil.rmtree(os.path.join(ROOT, tmp))
        cells.append({**{k: v for k, v in m.items() if k not in ('view',)}, 'file': f"{m['weapon']}.png", 'twin': f"{m['weapon']}.twin.png", 'page': page,
                      'windowPx': [W, H], 'per': per, 'cut': [x0, y0, CELL, CELL], 'knightAt': [gx, gy], 'shapesListed': len(m['shapes']), 'whollyIn': wholly,
                      'sha256': hashlib.sha256(cut.tobytes()).hexdigest()})
        print(f"arsenal stills: {m['number']:>2} {m['weapon']}: step {m['show']}, the page of {page['commit'][:8]} (dirty: {page['dirty']}), {wholly} of {len(m['shapes'])} shapes wholly in the cell", flush=True)
    json.dump({'level': src['level'], 'window': src['window'], 'seed': src['seed'], 'after': src['after'], 'cell': CELL, 'reach': REACH, 'lift': LIFT, 'cells': cells},
              open(os.path.join(ROOT, out, 'cells.json'), 'w'))
    print(f'arsenal stills: {len([c for c in cells if not c.get("none")])} cells of {len(cells)} weapons')


if __name__ == '__main__':
    main()
