#!/usr/bin/env python3
"""THE PYRE NOVA'S RING IN TWO HALVES (kit/REQUESTS.md R192): the far half under the knight and the bodies, the
near half over them. A STRIP OF EVERY STEP of one ring and PAIRS at true size, BEFORE beside AFTER, from the
GAME's own page (pyre_views.mjs: the build of the working tree, no dev page, no stand-in).

  BEFORE: the painter as it stood (the ring whole, listed once, under the marks and the bodies).
  AFTER:  the painter of src/world/effects/pyre.ts with `twice`, the scene listing the ring twice (the scene
          builder's 5606db2d over the contract builder's 88cec705). Where the scene's head does not stand under
          the tree yet, its diff is laid UNCOMMITTED for the pictures and taken out again; the names say so.

  python3 -u assets-src/fx-pyre/sheet_twice.py --ride <ride>.scan.json --before <dir>[,<dir>] --after <dir>[,<dir>] \
      --rings <first step>:<words>,<first step>:<words> --head <sha8> --scene <sha8> --main <sha8> [--look <dir>]

It types no number of the game: the ring's life and radii, the knight's place and the camera are read from
the ride's own scan (pyre_ride.mjs), `rider_body_radius_L` by name from src/data.

THE SCRIPT PROVES BEFORE IT WRITES (and dies where a proof fails):
  - every still of the two sets stands at the ride's own step and tick (views.json against the scan);
  - the two sets are not one: on the steps it names, BEFORE and AFTER differ pixel for pixel;
  - on the steps where they are equal pixel for pixel it says so: there the two halves ARE the whole ring,
    with no seam where they meet (nothing stood between the two listings);
  - WHERE the two differ, measured on the stills: the px that changed, how many of them lie at or under the
    row of the ring's middle (the knight's place on the ground), and how far over that row the highest stands
    (a chord at the middle's height goes whole to the near half and reaches up by half its length);
  - how many px changed inside the knight's own circle (the rules' body circle about his place), under and
    over the middle's row;
  - THE LINE OF A FOE'S DANGER MARK (game-plan/BALANCE-weapons.md l.1208: "Enemy danger marks must stay readable
    over every weapon effect"): the px of the mark's bright line (the plan's own colour, read by name from the
    plan's table of the palettes in src/data) on BEFORE, how many of them no longer hold that colour on AFTER,
    and by how much of 255 they moved. Where any moved, the pairs sheet closes with that place at MARK_SCALE.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2] if Path(__file__).resolve().parent.name == 'fx-pyre' else Path('/home/user/workspace/dusk-knight')
HERE = ROOT / 'assets-src/fx-pyre'
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
GUARD = ('A working look under the guard: no painted look is called finished or judged before Brandon has approved the look '
         'sample, Borderland Keep level 1.')
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)
KEPT = 6            # the steps after the rules' last that the strip still shows (the scene keeps a ring some steps, fainter)
STRIP_SCALE = 0.5   # the strip's cells are drawn at half size (never larger than the file); the pairs at true size
STRIP_COLS = 7
PAIRS = 4           # pairs a ring, the steps where the most px changed, no two nearer than PAIR_GAP steps
PAIR_GAP = 3
MARK_SCALE = 4      # the place where a mark's line moved, shown at four times its size (each px a square, nothing smoothed)
MARK_NEAR = 2       # of 255: a px holds the mark's line colour where no channel stands farther from it


def die(msg):
    print(f'sheet twice: {msg}', file=sys.stderr)
    sys.exit(1)


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def setting(name):
    s = json.loads((ROOT / 'src/data/settings.json').read_text())
    return s[name]['value']


def mark_line():
    """The bright line of a danger mark in the default palette, by name from the plan's own table (GAME-PLAN.md's table
    of `danger_mark_palette`, as `npm run data` wrote it): the column `Bright interior motion` of the row `default`."""
    tables = json.loads((ROOT / 'src/data/plan-tables/GAME-PLAN-settings.json').read_text())['tables']
    t = next(t for t in tables if t['header'] and t['header'][0].startswith('Palette (`danger_mark_palette`)'))
    row = next(r for r in t['rows'] if r[0].startswith('`default`'))
    hexa = row[t['header'].index('Bright interior motion')].strip('`').lstrip('#')
    return np.array([int(hexa[i:i + 2], 16) for i in (0, 2, 4)], np.int16), '#' + hexa


def wrap(draw, text, f, width):
    out, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if draw.textlength(t, font=f) <= width or not line:
            line = t
        else:
            out.append(line)
            line = word
    if line:
        out.append(line)
    return out


def text_block(lines, width, size=22, ink=INK, pad=14):
    f = font(size)
    d = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    rows = []
    for ln in lines:
        rows += wrap(d, ln, f, width - 2 * pad) if ln else ['']
    h = pad * 2 + len(rows) * int(size * 1.35)
    im = Image.new('RGB', (width, h), BG)
    d = ImageDraw.Draw(im)
    for i, r in enumerate(rows):
        d.text((pad, pad + i * int(size * 1.35)), r, font=f, fill=ink)
    return im


def stack(parts, gap=0):
    w = max(p.width for p in parts)
    h = sum(p.height for p in parts) + gap * (len(parts) - 1)
    im = Image.new('RGB', (w, h), BG)
    y = 0
    for p in parts:
        im.paste(p, (0, y))
        y += p.height + gap
    return im


def beside(parts, gap=6):
    h = max(p.height for p in parts)
    w = sum(p.width for p in parts) + gap * (len(parts) - 1)
    im = Image.new('RGB', (w, h), BG)
    x = 0
    for p in parts:
        im.paste(p, (x, 0))
        x += p.width + gap
    return im


def save(im, stem, out):
    """PNG where it fits the cap, else JPEG at the best quality that does; the name says the size."""
    out.mkdir(parents=True, exist_ok=True)
    name = f'{stem} - {im.width}x{im.height}'
    p = out / f'{name}.png'
    im.save(p, optimize=True)
    if p.stat().st_size <= CAP_B:
        return p
    p.unlink()
    for q in (92, 88, 84, 80, 75, 70, 64, 58):
        p = out / f'{name}.jpg'
        im.save(p, quality=q, subsampling=0 if q >= 84 else 2)
        if p.stat().st_size <= CAP_B:
            return p
    die(f'{name}: over {CAP_B} B at every quality')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ride', required=True)
    ap.add_argument('--before', required=True)
    ap.add_argument('--after', required=True)
    ap.add_argument('--rings', required=True)
    ap.add_argument('--head', required=True)
    ap.add_argument('--scene', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--window', default='wide')
    ap.add_argument('--look')
    ap.add_argument('--out', default=str(HERE / 'proof'))
    a = ap.parse_args()
    scan = json.loads(Path(a.ride).read_text())
    by_step = {l['step']: l for l in scan['lines']}
    views = {}
    for which in ('before', 'after'):
        views[which] = {}
        for folder in getattr(a, which).split(','):      # one folder a run of pyre_views.mjs; the steps of all of them
            v = json.loads((Path(folder) / 'views.json').read_text())
            views[which].update({s['step']: s for s in v['stills']})
    body_l = setting('rider_body_radius_L')
    line_rgb, line_hex = mark_line()
    wname = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}[a.window]
    faults_file = HERE / 'faults/twice.txt'
    if not a.look and not faults_file.exists():
        die(f'{faults_file} is not written: look at the rows first (--look <dir>), then write what a fresh eye would fault')
    measures = {'made by': 'assets-src/fx-pyre/sheet_twice.py', 'ride': a.ride, 'window': a.window, 'head': a.head, 'scene': a.scene, 'main': a.main,
                'riderBodyRadiusL': body_l, 'rings': []}
    sheets = []
    for spec in a.rings.split(','):
        first, words = spec.split(':', 1)
        first = int(first)
        # the ring born on that step: listed there and not on the step before (the scan's `from` and `until` are the world's ticks, not steps)
        before_ids = {s['id'] for s in by_step.get(first - 1, {'shapes': []})['shapes'] if s['kind'] == 'ring'}
        ring = next((s for s in by_step[first]['shapes'] if s['kind'] == 'ring' and s['id'] not in before_ids), None)
        if ring is None:
            die(f'step {first}: the scan lists no ring born there')
        last = max(st for st, l in by_step.items() if any(s['kind'] == 'ring' and s['id'] == ring['id'] for s in l['shapes']))
        steps = list(range(first, last + 1 + KEPT))
        rows, cells = [], {}
        for step in steps:
            line = by_step.get(step) or by_step[max(s for s in by_step if s <= step)]
            arr = {}
            for which in ('before', 'after'):
                s = views[which].get(step)
                if s is None:
                    die(f'{which}: no still of step {step}')
                if s['run']['step'] != step or (step in by_step and s['run']['tick'] != by_step[step]['tick']):
                    die(f"{which} step {step}: the page stands at step {s['run']['step']}, tick {s['run']['tick']}")
                arr[which] = np.asarray(Image.open(ROOT / s['file']).convert('RGB'))
            H, W = arr['after'].shape[:2]
            cam = line['view']
            k = W / cam['w']
            kx = W / 2 + (line['x'] - cam['x']) * k
            ky = H / 2 + (line['y'] - cam['y']) * H / cam['h']
            changed = np.any(arr['before'] != arr['after'], axis=2)
            by = np.abs(arr['before'].astype(np.int16) - arr['after'].astype(np.int16)).max(axis=2)
            ys, xs = np.nonzero(changed)
            yy, xx = np.mgrid[0:H, 0:W]
            body = (xx - kx) ** 2 + (yy - ky) ** 2 <= (body_l * k) ** 2
            live = first <= step <= last
            line_b = np.abs(arr['before'].astype(np.int16) - line_rgb).max(axis=2) <= MARK_NEAR
            moved = np.abs(arr['after'].astype(np.int16) - line_rgb).max(axis=2)
            lost = line_b & (moved > MARK_NEAR)
            now = next((s for s in line['shapes'] if s['kind'] == 'ring' and s['id'] == ring['id']), None) if step in by_step else None
            row = {'step': step, 'tick': line['tick'], 'age': step - first, 'live': live, 'knightPx': [round(kx, 2), round(ky, 2)], 'pxPerL': round(k, 3),
                   'ringL': [now['rInner'], now['rOuter']] if now else None, 'bodiesOnTheRing': line.get('near'), 'bodiesInView': line.get('inView'),
                   'changedPx': int(changed.sum()),
                   'changedByMostOf255': int(by.max()), 'changedByMeanOf255': round(float(by[changed].mean()), 2) if changed.any() else 0,
                   'changedByOver16Of255Px': int((by > 16).sum()),
                   'changedAtOrUnderTheMiddlePx': int((ys >= ky).sum()),
                   'highestChangedOverTheMiddlePx': round(float(ky - ys.min()), 2) if ys.size else None,
                   'farthestChangedFromTheKnightPx': round(float(np.sqrt((xs - kx) ** 2 + (ys - ky) ** 2).max()), 2) if ys.size else None,
                   'changedInTheKnightsCirclePx': int((changed & body).sum()),
                   'changedInTheKnightsCircleOverTheMiddlePx': int((changed & body & (yy < ky)).sum()),
                   'markLinePxBefore': int(line_b.sum()), 'markLinePxMoved': int(lost.sum()),
                   'markLineMovedByMeanOf255': round(float(moved[lost].mean()), 1) if lost.any() else 0,
                   'markLineMovedByMostOf255': int(moved[lost].max()) if lost.any() else 0,
                   'markLineMovedByOver40Of255Px': int((lost & (moved > 40)).sum()),
                   'theKnightsPlaceIsExact': step in by_step}
            rows.append(row)
            cells[step] = (arr, kx, ky, k, changed)
            if lost.any():
                ly, lx = np.nonzero(lost)
                row['_lost'] = (int(lx.min()), int(lx.max()), int(ly.min()), int(ly.max()))
        differ = [r for r in rows if r['changedPx'] > 0]
        equal = [r for r in rows if r['changedPx'] == 0]
        if not differ:
            die(f'ring of step {first}: BEFORE and AFTER are equal pixel for pixel on every step: the two sets are one')
        outer = max(r['ringL'][1] for r in rows if r['ringL'])
        k = rows[0]['pxPerL']
        half = int(round((outer + 2 * body_l) * k))          # the ring at its widest and the flames' reach beyond it: a cell that holds both
        H, W = cells[first][0]['after'].shape[:2]
        half = min(half, H // 2)

        def cut(step, which, hw, hh=None):
            arr, kx, ky, _, _ = cells[step]
            hh = hw if hh is None else hh
            x0 = int(min(max(round(kx - hw), 0), W - 2 * hw))
            y0 = int(min(max(round(ky - hh), 0), H - 2 * hh))
            return Image.fromarray(arr[which][y0:y0 + 2 * hh, x0:x0 + 2 * hw]), (x0, y0)

        def mark(step, hw):
            arr, kx, ky, _, changed = cells[step]
            x0 = int(min(max(round(kx - hw), 0), W - 2 * hw))
            y0 = int(min(max(round(ky - hw), 0), H - 2 * hw))
            m = np.zeros((2 * hw, 2 * hw, 3), np.uint8) + 16
            c = changed[y0:y0 + 2 * hw, x0:x0 + 2 * hw]
            m[c] = (255, 255, 255)
            im = Image.fromarray(m)
            d = ImageDraw.Draw(im)
            d.line([(0, ky - y0), (2 * hw, ky - y0)], fill=(90, 160, 255), width=1)     # the row of the ring's middle
            return im

        # THE STRIP: every step of the ring, AFTER, at STRIP_SCALE
        f = font(16)
        tiles = []
        for r in rows:
            c, _ = cut(r['step'], 'after', half)
            c = c.resize((int(c.width * STRIP_SCALE), int(c.height * STRIP_SCALE)), Image.LANCZOS)
            cap = Image.new('RGB', (c.width, 24), BG)
            ImageDraw.Draw(cap).text((4, 3), f"step {r['step']}, age {r['age']}" + ('' if r['live'] else ', kept') + ('' if r['changedPx'] else ', equal to before'), font=f, fill=DIM)
            tiles.append(stack([cap, c]))
        grid = stack([beside(tiles[i:i + STRIP_COLS]) for i in range(0, len(tiles), STRIP_COLS)], gap=6)
        # THE PAIRS: the steps where the most px changed
        picked = []
        for r in sorted(differ, key=lambda r: (-r['changedInTheKnightsCirclePx'], -r['changedPx'], r['step'])):
            if all(abs(r['step'] - p['step']) >= PAIR_GAP for p in picked):
                picked.append(r)
            if len(picked) == PAIRS:
                break
        picked.sort(key=lambda r: r['step'])
        close = int(round(min(half, max(3 * body_l * k, 180))))
        prow = []
        for r in picked:
            b, _ = cut(r['step'], 'before', close)
            af, _ = cut(r['step'], 'after', close)
            trio = beside([b, af, mark(r['step'], close)])
            over = r['highestChangedOverTheMiddlePx']
            cap = text_block([f"step {r['step']}, age {r['age']} of the ring: BEFORE | AFTER | the px that changed (white; the blue line is the row of the ring's middle). "
                              f"MEASURED on the two stills: {r['changedPx']} px changed, {r['changedAtOrUnderTheMiddlePx']} of them at or under the middle's row, the highest {over} px over it (under it where the figure is less than 0); by {r['changedByMostOf255']} of 255 at the most, {r['changedByOver16Of255Px']} px by more than 16; "
                              f"in the knight's own circle {r['changedInTheKnightsCirclePx']} px, {r['changedInTheKnightsCircleOverTheMiddlePx']} of them over the middle's row."], trio.width, 17, DIM, 8)
            prow.append(stack([cap, trio]))
        worst = max(rows, key=lambda r: (r['markLinePxMoved'], -r['step']))
        if worst['markLinePxMoved']:
            x0, x1, y0, y1 = worst['_lost']
            wide = prow[0].width // (2 * MARK_SCALE) - 2          # two crops beside each other, no wider than the pairs
            mx, my = (x0 + x1) // 2, (y0 + y1) // 2
            hw, hh = wide // 2, min(max((y1 - y0) // 2 + 14, 30), 60)
            cx0, cy0 = int(min(max(mx - hw, 0), W - 2 * hw)), int(min(max(my - hh, 0), H - 2 * hh))
            arr = cells[worst['step']][0]
            two = [Image.fromarray(arr[w][cy0:cy0 + 2 * hh, cx0:cx0 + 2 * hw]).resize((2 * hw * MARK_SCALE, 2 * hh * MARK_SCALE), Image.NEAREST) for w in ('before', 'after')]
            two = beside(two)
            cap = text_block([f"THE FOE'S DANGER MARK WHERE THE NEAR HALF CROSSES ITS LINE, step {worst['step']}, BEFORE | AFTER at {MARK_SCALE} times the size (each px a square). "
                              f"MEASURED on the two stills: of the {worst['markLinePxBefore']} px that hold the mark's bright line ({line_hex}, the plan's own colour by name) BEFORE, "
                              f"{worst['markLinePxMoved']} no longer hold it AFTER; they moved by {worst['markLineMovedByMeanOf255']} of 255 in the mean, {worst['markLineMovedByMostOf255']} at the most, "
                              f"{worst['markLineMovedByOver40Of255Px']} of them by more than 40. BEFORE the whole ring lay under the mark; AFTER the near half lies over the mark's line, held down inside the mark by the scene."],
                             two.width, 17, DIM, 8)
            prow.append(stack([cap, two]))
        for r in rows:
            r.pop('_lost', None)
        pairs = stack(prow, gap=10)
        live_rows = [r for r in rows if r['live']]
        got = {'firstStep': first, 'lastStep': last, 'words': words, 'steps': rows,
               'stepsThatDiffer': len(differ), 'stepsEqualPixelForPixel': len(equal), 'equalSteps': [r['step'] for r in equal],
               'liveStepsThatDiffer': sum(1 for r in live_rows if r['changedPx'] > 0), 'liveSteps': len(live_rows),
               'changedPxMost': max(r['changedPx'] for r in rows),
               'changedByMostOf255': max(r['changedByMostOf255'] for r in rows), 'changedByOver16Of255PxMost': max(r['changedByOver16Of255Px'] for r in rows),
               'shareAtOrUnderTheMiddle': round(sum(r['changedAtOrUnderTheMiddlePx'] for r in differ) / sum(r['changedPx'] for r in differ), 4),
               'highestChangedOverTheMiddlePxWorst': max(r['highestChangedOverTheMiddlePx'] for r in differ),
               'markLineColour': line_hex, 'markLinePxMovedMost': worst['markLinePxMoved'], 'markLinePxMovedMostAtStep': worst['step'] if worst['markLinePxMoved'] else None,
               'markLinePxBeforeAtThatStep': worst['markLinePxBefore'] if worst['markLinePxMoved'] else None,
               'markLineMovedByMostOf255': max(r['markLineMovedByMostOf255'] for r in rows), 'stepsWhereTheMarkLineMoved': sum(1 for r in rows if r['markLinePxMoved']),
               'pairsShown': [r['step'] for r in picked], 'stripCellPx': 2 * half, 'pairCellPx': 2 * close}
        measures['rings'].append(got)
        print(json.dumps({k2: v for k2, v in got.items() if k2 != 'steps'}))
        sheets.append((words, first, last, grid, pairs, got))
    if a.look:
        out = Path(a.look)
        out.mkdir(parents=True, exist_ok=True)
        for words, first, last, grid, pairs, got in sheets:
            grid.save(out / f'strip-{first}.png')
            pairs.save(out / f'pairs-{first}.png')
        (out / 'measures.json').write_text(json.dumps(measures, indent=1))
        print(f'looked: {out}')
        return
    faults = [ln for ln in faults_file.read_text().splitlines() if ln.strip()]
    out = Path(a.out)
    tail = f'head {a.head} with the scene\'s {a.scene} laid uncommitted - main {a.main}'
    written = []
    for words, first, last, grid, pairs, got in sheets:
        head_lines = [
            f'DUSK KNIGHT, WORKING: the Pyre Nova\'s ring of flame in two halves (R192), {words}, {wname}. The GAME\'s own page, one ride of the real rules (seed {scan["seed"]}, {scan["level"]}), ring of the steps {first} to {last} and the {KEPT} steps the scene keeps it after.',
            f'AFTER on every step, at half size: the far half is laid on the scene\'s first listing (under the marks, the bodies and the knight), the near half on the second (over them). Read left to right, top to bottom.',
            f'MEASURED by the script on the stills against the same steps BEFORE (the ring whole, listed once): {got["stepsThatDiffer"]} of {len(got["steps"])} steps differ pixel for pixel ({got["liveStepsThatDiffer"]} of the {got["liveSteps"]} live), {got["stepsEqualPixelForPixel"]} are equal pixel for pixel (there the two halves are the whole ring and no seam stands where they meet); of the px that changed {round(100 * got["shareAtOrUnderTheMiddle"], 1)} in 100 lie at or under the row of the ring\'s middle; the highest stands {got["highestChangedOverTheMiddlePxWorst"]} px over it; a px changed by {got["changedByMostOf255"]} of 255 at the most, and on the worst step {got["changedByOver16Of255PxMost"]} px changed by more than 16 of 255.',
            LINE, GUARD]
        strip = stack([text_block(head_lines, grid.width, 20), grid])
        written.append(save(strip, f'Dusk Knight - Working - Pyre Nova in two halves, every step of one ring, {words}, {wname} - {tail}', out))
        pair_lines = [
            f'DUSK KNIGHT, WORKING: the Pyre Nova\'s ring in two halves (R192), {words}, {wname}: BEFORE beside AFTER at true size, on the {len(got["pairsShown"])} steps where the most px changed in the knight\'s own circle (chosen by the count, by no eye).',
            'BEFORE: the ring whole, listed once, under the bodies and the knight. AFTER: the far half under them, the near half over them.',
            'WHAT A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number until the comparison sets exist):'] + faults + [LINE, GUARD]
        sheet = stack([text_block(pair_lines, pairs.width, 19), pairs])
        written.append(save(sheet, f'Dusk Knight - Working - Pyre Nova in two halves, before beside after at true size, {words}, {wname} - {tail}', out))
    measures['sheets'] = [p.name for p in written]
    (out / 'pyre-twice-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    for p in written:
        print(p.stat().st_size, p.name)


if __name__ == '__main__':
    main()
