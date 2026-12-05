#!/usr/bin/env python3
"""The pike clump's keys, cut from the tool's sheet (original/t1_look.png) by keys.json.

  python3 assets-src/body-la1-castellan-vane-pikes/cut-keys.py

The sheet holds four figures in a row: the clump breaching, half risen, nearly up and standing. Each is found by
the empty columns between them, held to the standing figure's scale by the pitch of its five pikes (keys.json,
`yardRow`), and laid on the working canvas (keys.json, `work`: the take's own size) with the middle of its five pikes on footX and
the ground line on footY; then every key is brought down by one share to the part's own canvas (keys.json, `canvas`),
at Vane's px a L.
Writes keys/<name>.png and keys/index.json (what was measured). Stops on a figure it cannot measure, on paint at
the canvas's edge, and on paint under the ground line that keys.json does not name in `ground`.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ALPHA_MIN = 8          # under this a pixel is no paint
APART = 20             # empty columns between two figures
PIKES = 5              # the pikes of a clump: the prompt's own count


def stop(why):
    print('cut-keys: ' + why, file=sys.stderr); sys.exit(1)


def runs_of(row):
    r = np.diff(np.concatenate([[0], row.astype(int), [0]]))
    return list(zip(np.where(r == 1)[0], np.where(r == -1)[0] - 1))


def scaled(im, f):
    w, h = max(1, round(im.width * f)), max(1, round(im.height * f))
    p = np.asarray(im).astype(float)
    p[..., :3] *= p[..., 3:4] / 255.0
    q = [Image.fromarray(p[..., i].astype(np.float32), 'F').resize((w, h), Image.LANCZOS) for i in range(4)]
    q = np.stack([np.asarray(c) for c in q], -1)
    al = np.clip(q[..., 3:4], 0, 255)
    rgb = np.where(al > 0, q[..., :3] * 255.0 / np.maximum(al, 1e-6), 0)
    return Image.fromarray(np.clip(np.round(np.concatenate([rgb, al], -1)), 0, 255).astype(np.uint8), 'RGBA')


def bar_off(can, foot_x, pitch, rule, name):
    """The locking bar run off both sides of the clump (the floors' builder's line, the lead, Dec 5, 2026, 8:24 AM MT:
    the bars of neighbour clumps meet end to end and the join shows unless a clump's bar runs off both sides).
    The bar's rows are those that hold paint in the bare column between two pikes. Its end cap goes, and the bar's own
    iron between the two outer pikes is laid on outward, mirrored, to half the clump's pitch and `overPx` more."""
    px = np.asarray(can).copy(); al = px[..., 3] >= ALPHA_MIN
    half = pitch * PIKES / 2
    between = int(round(foot_x - pitch * 1.5))                      # the bare column between the first two pikes
    rows = np.where(al[:, between - 2:between + 3].all(1))[0]
    rows = rows[rows < al.shape[0] // 2 + 200]
    runs = np.split(rows, np.where(np.diff(rows) > 1)[0] + 1)
    bar = max(runs, key=len); y0, y1 = int(bar[0]), int(bar[-1]) + 1
    if not (rule['barRowsMin'] <= y1 - y0 <= rule['barRowsMax']): stop(f'{name}: the bar is {y1 - y0} rows high, outside what keys.json names')
    mid = (y0 + y1) // 2; xs = np.where(al[mid])[0]; x0, x1 = int(xs[0]), int(xs[-1]) + 1
    cap = rule['capPx']; plain = int(round(pitch * rule['plainShare']))     # the plain iron between two rivets
    out = {}
    for side in (-1, 1):
        inner = x0 + cap if side < 0 else x1 - cap                   # where the kept bar ends
        to = int(round(foot_x + side * (half + rule['overPx'])))      # where the bar must reach
        n = abs(to - inner)
        if n > plain: stop(f'{name}: the bar must run {n} px on and the plain iron between two rivets is {plain} px')
        c = int(round(foot_x + side * pitch * 1.5))                   # the middle between the two outer pikes
        src = px[y0:y1, c - plain // 2:c - plain // 2 + n][:, ::-1] if side > 0 else px[y0:y1, c + plain // 2 - n:c + plain // 2][:, ::-1]
        if side < 0:
            px[y0:y1, x0:inner] = 0; px[y0:y1, to:inner] = src
        else:
            px[y0:y1, inner:x1] = 0; px[y0:y1, inner:to] = src
        out['left' if side < 0 else 'right'] = dict(wasPx=abs(int(round(foot_x)) - (x0 if side < 0 else x1)), isPx=abs(int(round(foot_x)) - to))
    out.update(rows=[y0, y1], halfPitchPx=round(half, 2), overPx=rule['overPx'])
    return Image.fromarray(px, 'RGBA'), out


def seam(cost, x_lo, x_hi, lean):
    """The cheapest way down the band between two columns, at most `lean` columns aside a row: it runs in the dark
    earth between the stones. Returns a column for each row and the dearest pixel it crossed."""
    c = cost[:, x_lo:x_hi + 1].astype(float); h, w = c.shape
    acc = c.copy(); back = np.zeros((h, w), int)
    for y in range(1, h):
        cand = []
        for d in range(-lean, lean + 1):
            r = np.full(w, np.inf)
            if d < 0: r[-d:] = acc[y - 1, :w + d]
            elif d > 0: r[:w - d] = acc[y - 1, d:]
            else: r = acc[y - 1].copy()
            cand.append(r + abs(d) * 0.5)
        cand = np.stack(cand); back[y] = cand.argmin(0) - lean; acc[y] += cand.min(0)
    x = int(acc[-1].argmin()); path = np.zeros(h, int)
    for y in range(h - 1, -1, -1):
        path[y] = x; x += back[y, x]
    return path + x_lo, float(max(c[y, path[y]] for y in range(h)))


def band_keys(k, cv, ref_px, pitch_px, index):
    """The band of broken paving under the pikes (the lead's ruling of Dec 5, 2026, 8:29 AM MT): a flat piece of the
    ground, its own keys, never baked under a clump (the scene thins a clump's part over its foot; the ground is not
    thinned). A key is one clump's step of the band: a rear strip behind the ground line and a front strip before it,
    each a stretch of the take cut along the earth between its stones (so no stone is cut), a little wider than the
    step so that neighbours lap. The band's own body (the median of its edge, the loose stones beyond not counted)
    is as deep as the card's footprint."""
    b = k['band']
    m = json.load(open(os.path.join(HERE, '..', '..', 'src/data/enemy-card-measures.json')))[b['card']]
    wide_l = m['Strike']['named']['wide_L']
    deep_px = wide_l / k['height']['L'] * ref_px                    # the footprint's depth on the canvas
    im = Image.open(os.path.join(HERE, b['sheet'])).convert('RGBA'); a = np.asarray(im)
    al = a[..., 3] >= ALPHA_MIN
    cols = np.where(al.any(0))[0]
    tops = np.array([np.where(al[:, x])[0].min() for x in cols]); bots = np.array([np.where(al[:, x])[0].max() + 1 for x in cols])
    top, bot = float(np.median(tops)), float(np.median(bots)); y0, y1 = int(tops.min()), int(bots.max())
    s = (deep_px + b['lapPx']) / (2 * (bot - top))                   # the take's scale on the canvas
    lum = a[..., :3].astype(float).mean(-1); cost = np.where(al, np.maximum(0, lum - b['earthLum']) ** 2, 0)[y0:y1]
    step_src = pitch_px / s
    dark = np.percentile(a[..., :3][al].reshape(-1, 3), b['darkPct'], axis=0).astype(np.uint8)   # the take's own outline colour
    segs = []
    for n in range(2 * len(b['keys'])):
        c = b['firstPx'] + n * b['everyPx']
        left, dl = seam(cost, int(round(c - step_src / 2 - b['lap'][1])), int(round(c - step_src / 2 - b['lap'][0])), b['lean'])
        right, dr = seam(cost, int(round(c + step_src / 2 + b['lap'][0])), int(round(c + step_src / 2 + b['lap'][1])), b['lean'])
        if right.max() >= im.width or left.min() < 0: stop(f'the band: stretch {n} leaves the take')
        px = a[y0:y1].copy(); xs = np.arange(im.width)[None, :]
        inside = (xs >= left[:, None]) & (xs <= right[:, None])
        lip = inside & ~((xs >= left[:, None] + b['lipPx']) & (xs <= right[:, None] - b['lipPx'])) & al[y0:y1]
        px[..., :3][lip] = dark                                      # the cut's own dark outline: a stone the cut crosses reads as a broken one
        px[..., 3] = np.where(inside, px[..., 3], 0)
        x0 = int(left.min()); x1 = int(right.max()) + 1
        segs.append(dict(im=scaled(Image.fromarray(px[:, x0:x1], 'RGBA'), s), cx=(c - x0) * s, top=(top - y0) * s, bot=(bot - y0) * s, at=[x0, x1], dearest=round(max(dl, dr), 1)))
    index['band'] = dict(sheet=b['sheet'], scale=round(s, 4), bodyPx=[round(top, 1), round(bot, 1)], footprintL=wide_l, footprintWorkPx=round(deep_px, 1), keys={})
    made = {}
    for i, name in enumerate(b['keys']):
        rear, front = segs[i], segs[i + len(b['keys'])]
        can = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
        can.alpha_composite(rear['im'], (round(cv['footX'] - rear['cx']), round(cv['footY'] + b['lapPx'] / 2 - rear['bot'])))
        can.alpha_composite(front['im'], (round(cv['footX'] - front['cx']), round(cv['footY'] - b['lapPx'] / 2 - front['top'])))
        aa = np.asarray(can)[..., 3] >= ALPHA_MIN; yy, xx = np.where(aa)
        if xx.min() <= 0 or yy.min() <= 0 or xx.max() >= cv['width'] - 1 or yy.max() >= cv['height'] - 1: stop(f"{name}: paint at the canvas's edge")
        if name not in k.get('ground', {}): stop(f'{name}: paint under the ground line and keys.json does not name it in `ground`')
        half = pitch_px / 2
        mid = aa[:, round(cv['footX'] - half):round(cv['footX'] + half)]
        holes = int((~mid[round(cv['footY'] - deep_px / 2 + b['edgePx']):round(cv['footY'] + deep_px / 2 - b['edgePx'])]).sum())
        if holes: stop(f'{name}: {holes} bare pixels inside the step of the band')
        made[name] = can
        index['band']['keys'][name] = dict(rear=rear['at'], front=front['at'], dearest=max(rear['dearest'], front['dearest']))
    return made


def main():
    k = json.load(open(os.path.join(HERE, 'keys.json')))
    im = Image.open(os.path.join(HERE, k['sheet'])).convert('RGBA')
    a = np.asarray(im)[..., 3] >= ALPHA_MIN
    xs = np.where(a.any(0))[0]
    figs = []; s = p = xs[0]
    for x in xs[1:]:
        if x - p > APART: figs.append((int(s), int(p))); s = x
        p = x
    figs.append((int(s), int(p)))
    if len(figs) != len(k['figures']): stop(f"the sheet holds {len(figs)} figures, keys.json names {len(k['figures'])}")
    gy, cv = k['groundY'], k['work']
    seen = []
    for name, (x0, x1) in zip(k['figures'], figs):
        # the five pikes on the yard row: a tip's or a shaft's five runs; the nearest row over the line that holds five
        row = None
        for up in range(k['yardRow'], k['yardRow'] + 80):
            r = runs_of(a[gy - up, x0:x1 + 1])
            if len(r) == PIKES: row = r; break
        if row is None: stop(f'{name}: no row of {PIKES} pikes over the ground line')
        mids = [x0 + (s + e) / 2 for s, e in row]
        ys = np.where(a[:, x0:x1 + 1].any(1))[0]
        seen.append(dict(name=name, x0=x0, x1=x1, top=int(ys.min()), bottom=int(ys.max()), mids=mids, pitch=(mids[-1] - mids[0]) / (PIKES - 1), yardUp=up))
    ref = seen[-1]
    if ref['name'] != 'stand-1': stop('the last figure is not the standing clump')
    out = os.path.join(HERE, 'keys'); os.makedirs(out, exist_ok=True)
    index = dict(sheet=k['sheet'], work=cv, groundY=gy, keys={})
    work = {}
    for f in seen:
        factor = ref['pitch'] / f['pitch']
        cut = im.crop((f['x0'], f['top'], f['x1'] + 1, f['bottom'] + 1))
        if abs(factor - 1) > 1e-9: cut = scaled(cut, factor)
        mid = (f['mids'][0] + f['mids'][-1]) / 2
        px = round(cv['footX'] - (mid - f['x0']) * factor)
        py = round(cv['footY'] - (gy - f['top']) * factor)
        can = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0)); can.alpha_composite(cut, (px, py))
        off = None
        if f['name'] in k.get('barOff', {}).get('keys', []):
            can, off = bar_off(can, cv['footX'], ref['pitch'], k['barOff'], f['name'])
        work[f['name']] = can
        index['keys'][f['name']] = dict(factor=round(float(factor), 4))
        if off: index['keys'][f['name']]['barOffWork'] = off
    al = np.asarray(work['stand-1'])[..., 3] >= ALPHA_MIN
    high_work = int(cv['footY'] - np.where(al.any(1))[0].min())           # the standing clump on the working canvas
    pitch_work = ref['pitch'] * PIKES
    if 'band' in k: work.update(band_keys(k, cv, high_work, pitch_work, index))

    # THE PART'S OWN SIZE: Vane's px a L (his keys.json: reference.heightPx over the Lord row's drawn length, which
    # his make-part.py reads from the plan's table), times the row's height. The working canvas is the take's size;
    # every key is brought down by one share, the foot kept on a whole pixel.
    vane = json.load(open(os.path.join(HERE, '..', 'body-la1-castellan-vane', 'keys.json')))
    vpart = json.load(open(os.path.join(HERE, '..', 'body-la1-castellan-vane', 'part.json')))
    if vpart['size']['px'] != vane['reference']['heightPx']: stop('Vane\'s part.json and keys.json part: run his make-part.py')
    per_l = vane['reference']['heightPx'] / vpart['size']['L']
    want = round(per_l * k['height']['L'])
    if want != k['reference']['heightPx']: stop(f"keys.json reference.heightPx is {k['reference']['heightPx']} and Vane's px a L times the row's height is {want}")
    share = want / high_work
    best = None
    for p in range(0, 3):
        for q in range(0, 3):
            for r in range(0, 16):
                for t in range(0, 16):
                    w, h = (cv['width'] + p + r) * share, (cv['height'] + q + t) * share
                    fx, fy = (cv['footX'] + p) * share, (cv['footY'] + q) * share
                    err = max(abs(w - round(w)) / w, abs(h - round(h)) / h) * 1000 + abs(fx - round(fx)) + abs(fy - round(fy))
                    if best is None or err < best[0]: best = (err, p, q, r, t, round(w), round(h), round(fx), round(fy), abs(fx - round(fx)), abs(fy - round(fy)))
    _, p, q, r, t, fw, fh, ffx, ffy, ex, ey = best
    final = dict(width=fw, height=fh, footX=ffx, footY=ffy)
    if final != k['canvas']: stop(f"keys.json canvas is {k['canvas']} and the cut makes {final}")
    index.update(canvas=final, share=round(share, 5), pad=[p, q, r, t], footOffPx=[round(ex, 3), round(ey, 3)])
    for name, can in work.items():
        big = Image.new('RGBA', (cv['width'] + p + r, cv['height'] + q + t), (0, 0, 0, 0)); big.alpha_composite(can, (p, q))
        fin = scaled(big, share)
        if fin.size != (fw, fh): stop(f'{name}: the key came {fin.size} and the canvas is {(fw, fh)}')
        al = np.asarray(fin)[..., 3] >= ALPHA_MIN
        yy, xx = np.where(al)
        if xx.min() <= 0 or yy.min() <= 0 or xx.max() >= fw - 1 or yy.max() >= fh - 1: stop(f"{name}: paint at the canvas's edge")
        under = int(yy.max()) + 1 - ffy
        if under > 0 and name not in k.get('ground', {}): stop(f"{name}: paint under the ground line and keys.json does not name it in `ground`")
        fin.save(os.path.join(out, name + '.png'))
        rec = dict(box=[int(xx.min()), int(yy.min()), int(xx.max()) + 1, int(yy.max()) + 1], highPx=int(ffy - yy.min()), underPx=under, widePx=int(xx.max() + 1 - xx.min()))
        if name in index['keys']: index['keys'][name].update(rec, sheet=k['sheet'])
        else: index['band']['keys'][name].update(rec, sheet=k['band']['sheet'])
    st = index['keys']['stand-1']
    if abs(st['highPx'] - want) > 1: stop(f"the standing clump came {st['highPx']} px high and the part's size is {want}")
    index['reference'] = dict(heightPx=want, measuredPx=st['highPx'], pxPerL=round(per_l, 2), say='the standing clump from its ground line to its tallest tip, on the canvas: Vane\'s px a L times the row\'s height (keys.json, `height`)')
    index['clumpPitchPx'] = round(float(pitch_work * share), 2)
    index['clumpPitchSay'] = 'five times the pitch of the standing clump\'s pikes: clumps laid this far apart stand as one even row'
    if 'band' in index:
        index['band']['footprintPx'] = round(index['band']['footprintWorkPx'] * share, 1)
        half = index['clumpPitchPx'] / 2
        for name, v in index['band']['keys'].items():
            v['overPx'] = [int(round(ffx - half)) - v['box'][0], v['box'][2] - int(round(ffx + half))]
    json.dump(index, open(os.path.join(out, 'index.json'), 'w'), indent=1)
    for n, v in list(index['keys'].items()) + list(index.get('band', {}).get('keys', {}).items()): print(n, v)
    print('reference', want, 'px (measured', st['highPx'], '), clump pitch', index['clumpPitchPx'], 'canvas', final, 'the foot off by', index['footOffPx'], 'px')


if __name__ == '__main__':
    main()
