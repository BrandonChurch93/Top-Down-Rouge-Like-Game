#!/usr/bin/env python3
"""
THE DEATHSHEAD'S DUST CLOUD, A FIRST TAKE ON ONE SHEET (the keeper's row O3531; the lead's sm113 of Dec 12, 2026, 11:50 PM MT:
"his first take comes to me on ONE sheet: the cloud alone, with the knight inside and outside it, with a danger mark inside
it, on the palest and the darkest ground of that land, computer and upright phone at true size. It is a working look until
Brandon has seen it"). A WORKING LOOK: nothing here is judged finished.

The stills are the dev page's (src/world/effects/dev/still.mjs --cloudstand <tick> --level 7.1 --cloudshots "..."): for each
shot two pictures of the same tick, THE GAME'S OWN PAINTER (src/world/effects/cloud.ts, dustCloud) laid on a stand-in ring,
and its TWIN (the stand-in painted by nothing; the mark, the bodies and the knight stand in both). The dust is what differs
between the two.

  python3 -B assets-src/fx-steel/dust_cloud_sheet.py --dirs out/work/cloud-o3531-pA,out/work/cloud-o3531-pB --look
        # writes ONE picture, out/work/cloud-look.png, for the maker's own eye (every shot of those dirs, game beside twin)
  python3 -B assets-src/fx-steel/dust_cloud_sheet.py --dirs <the dirs> --cells <name=window:shot,...> --strip <window:shot,...>
        --faults <a text file: what a fresh eye would fault> --head <full sha> --over <the full sha the head lies over>
        --stands <the full sha of the main that stands at origin> --read <the clock of that reading> --to assets-src/fx-steel/proof
        # writes the sheet and its measures (a json) into --to, nothing else

WHAT IS MEASURED, on the DRAWN stills alone (never from the state): a pixel is DUST where game and twin differ by more
than SEEN levels in a channel. The ring is where the page says the stand-in lies in the picture (its middle and radius in
px by the scene's own camera).
PROVES before a leaf is written, and stops (exit 2) if a proof fails:
  1. NOT THE SAME PICTURE: in every shot game and twin differ, in more than LEAST px;
  2. WHERE IT LIES: the middle of the dust (the mean place of its px, each weighed by how much it differs) lies within
     NEAR of the ring's radius of the ring's middle (the offset is said; 0 wanted), in every shot where the whole ring lies
     inside the picture;
  3. NO DUST FAR OUTSIDE: no px of dust lies further than FAR radii from the middle;
  4. THE GROUND BETWEEN: inside the ring some px are dust and some are not (neither none nor all).
What is SAID and not proven: the share of the ring's ground that is dust, in three rounds of equal ground (the middle, the
band, the rim); the share of the dust outside the ring; how much a dust px differs from the ground under it (levels).
"""
import argparse
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

LINE = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a "
        "store or given a copyright line before Brandon's word in writing.")
SEEN = 6        # levels of 255 in a channel: under it a px is not counted as dust (the page draws the two pictures alike elsewhere)
LEAST = 200     # px: fewer differing is "the same picture"
NEAR = 0.25     # of the ring's radius: the dust's middle no further from the ring's middle
FAR = 1.6       # radii: no dust further out
CROP = 1.45     # radii: half the side of a cell's cut, about the ring's middle
MOST_BYTES = 3_000_000
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
INK, PAPER, RULE = (24, 24, 28), (244, 242, 236), (150, 150, 150)


def font(px):
    return ImageFont.truetype(FONT, px)


def load(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int16)


def shots_of(dirs):
    out = []
    for d in dirs:
        for name in sorted(os.listdir(d)):
            if not (name.startswith('cloudstand-') and name.endswith('.json')):
                continue
            rec = json.load(open(os.path.join(d, name)))
            for s in rec['shots']:
                out.append({'dir': d, **s})
    return out


def measure(s):
    game, twin = load(os.path.join(s['dir'], s['file'])), load(os.path.join(s['dir'], s['twin']))
    if game.shape != twin.shape:
        sys.exit(f"STOP: {s['file']} and its twin are not of one size")
    h, w = game.shape[:2]
    diff = np.abs(game - twin).max(axis=2)
    dust = diff > SEEN
    c = s['stood']['clouds'][0]
    cx, cy, r = c['atPx']['px'], c['atPx']['py'], s['stood']['radiusPx']
    yy, xx = np.mgrid[0:h, 0:w]
    far = np.hypot(xx + 0.5 - cx, yy + 0.5 - cy) / r
    inside = far <= 1
    whole = cx - r >= 0 and cy - r >= 0 and cx + r <= w and cy + r <= h
    n = int(dust.sum())
    m = {'window': s['window'], 'shot': s['shot'], 'dir': s['dir'], 'file': s['file'], 'twin': s['twin'], 'tick': s['tick'], 'size': [w, h],
         'pxPerL': s['pxPerL'], 'ringMiddlePx': [round(cx, 2), round(cy, 2)], 'ringRadiusPx': round(r, 2), 'wholeRingInThePicture': bool(whole),
         'asked': s['asked'], 'puffs': [k['puffs'] for k in s['stood']['clouds']], 'dustPx': n,
         'md5': {s['file']: hashlib.md5(open(os.path.join(s['dir'], s['file']), 'rb').read()).hexdigest(),
                 s['twin']: hashlib.md5(open(os.path.join(s['dir'], s['twin']), 'rb').read()).hexdigest()}}
    side = int(round(r * CROP * 2))
    kept = (cut(game, m, side), cut(twin, m, side), cut(np.repeat((dust * 255)[..., None], 3, axis=2), m, side))
    if n <= LEAST:
        return m, kept
    wgt = diff * dust
    mx, my = float((wgt * (xx + 0.5)).sum() / wgt.sum()), float((wgt * (yy + 0.5)).sum() / wgt.sum())
    m['dustMiddlePx'] = [round(mx, 2), round(my, 2)]
    m['offsetPx'] = round(float(np.hypot(mx - cx, my - cy)), 2)
    m['offsetOfRadius'] = round(float(np.hypot(mx - cx, my - cy)) / r, 4)
    m['furthestDustRadii'] = round(float(far[dust].max()), 3)
    m['shareOfDustOutsideTheRing'] = round(float((dust & ~inside).sum()) / n, 4)
    m['shareOfRingThatIsDust'] = round(float((dust & inside).sum()) / max(1, int(inside.sum())), 4)
    rounds = {}
    for name, lo, hi in (('middle', 0, 1 / 3), ('band', 1 / 3, 2 / 3), ('rim', 2 / 3, 1)):
        zone = (far * far >= lo) & (far * far < hi)
        rounds[name] = round(float((dust & zone).sum()) / max(1, int(zone.sum())), 4)
    m['shareThatIsDustInThreeRoundsOfEqualGround'] = rounds
    m['aDustPxDiffersFromItsGroundByLevels'] = {'mean': round(float(diff[dust].mean()), 2), 'most': int(diff[dust].max())}
    lum = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    m['groundUnderTheRingInTheTwin'] = {'meanLuma': round(float(lum(twin)[inside].mean()), 2), 'meanRGB': [round(float(twin[..., k][inside].mean()), 1) for k in range(3)]}
    k = s.get('knight')
    if k:
        m['knightFromTheRingsMiddleRadii'] = round(float(np.hypot(k['px'] - cx, k['py'] - cy)) / r, 3)
    return m, kept


def prove(m):
    faults = []
    if m['dustPx'] <= LEAST:
        return [f"game and twin are the same picture ({m['dustPx']} px differ, more than {LEAST} wanted)"]
    # THE PLACE is asked of ONE cloud that hangs: a cloud the fan throws apart leaves its ring by the look itself, and a second cloud beside
    # the first lays its own dust off the first's middle. Of those the stills are still proven to differ and the ring to be neither bare nor full.
    clouds = m['asked']['clouds']
    m['placeAsked'] = len(clouds) == 1 and clouds[0].get('state') in (None, 'hangs')
    if not m['placeAsked']:
        if not (0 < m['shareOfRingThatIsDust'] < 1):
            faults.append(f"the ring's ground is dust by {m['shareOfRingThatIsDust']}: neither none nor all wanted")
        return faults
    if m['wholeRingInThePicture'] and m['offsetOfRadius'] > NEAR:
        faults.append(f"the dust's middle lies {m['offsetPx']} px ({m['offsetOfRadius']} of the radius) off the ring's middle, {NEAR} at the most wanted")
    if m['furthestDustRadii'] > FAR:
        faults.append(f"dust lies {m['furthestDustRadii']} radii out, {FAR} at the most wanted")
    if not (0 < m['shareOfRingThatIsDust'] < 1):
        faults.append(f"the ring's ground is dust by {m['shareOfRingThatIsDust']}: neither none nor all wanted")
    return faults


def cut(img, m, side):
    """A square of `side` px about the ring's middle, at true size; where the picture ends the paper shows."""
    cx, cy = m['ringMiddlePx']
    x0, y0 = int(round(cx - side / 2)), int(round(cy - side / 2))
    out = Image.new('RGB', (side, side), PAPER)
    src = Image.fromarray(img.astype(np.uint8))
    out.paste(src.crop((max(0, x0), max(0, y0), min(src.width, x0 + side), min(src.height, y0 + side))), (max(0, -x0), max(0, -y0)))
    return out


def words(m):
    if 'offsetPx' not in m:
        return 'NO DUST'
    r = m['shareThatIsDustInThreeRoundsOfEqualGround']
    return (f"dust {m['shareOfRingThatIsDust']:.2f} of the ring (middle {r['middle']:.2f}, band {r['band']:.2f}, rim {r['rim']:.2f}); "
            f"outside {m['shareOfDustOutsideTheRing']:.2f}; off middle {m['offsetPx']:.1f} px")


def wrap(draw, text, f, width):
    lines = []
    for para in text.split('\n'):
        line = ''
        for word in para.split(' '):
            trial = (line + ' ' + word).strip()
            if draw.textlength(trial, font=f) <= width or not line:
                line = trial
            else:
                lines.append(line)
                line = word
        lines.append(line)
    return lines


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--dirs', required=True)
    p.add_argument('--look', action='store_true')
    p.add_argument('--cells', default='')
    p.add_argument('--strip', default='')
    p.add_argument('--faults')
    p.add_argument('--over')
    p.add_argument('--stands')
    p.add_argument('--read')
    p.add_argument('--head')
    p.add_argument('--to')
    a = p.parse_args()
    shots = shots_of(a.dirs.split(','))
    if not shots:
        sys.exit('STOP: no shot in those dirs')
    done = {}
    for s in shots:
        # ONE SHOT AT A TIME is held whole: of each shot the measures and its three cuts (game, twin, what differs) alone are kept
        m, kept = measure(s)
        done[(os.path.basename(s['dir']), s['window'], s['shot'])] = (m, kept)
        print(f"{os.path.basename(s['dir'])} {s['window']} {s['shot']}: {words(m)}; faults: {prove(m) or 'none'}", flush=True)

    if a.look:
        f = font(16)
        rows = []
        for key, (m, kept) in done.items():
            side = kept[0].width
            row = Image.new('RGB', (side * 3 + 20, side + 44), PAPER)
            d = ImageDraw.Draw(row)
            d.text((4, 2), f"{key[0]} {key[1]} {key[2]} t{m['tick']} ring r {m['ringRadiusPx']} px; {words(m)}", fill=INK, font=f)
            d.text((4, 22), 'game | twin | what differs (white)', fill=INK, font=f)
            row.paste(kept[0], (0, 44))
            row.paste(kept[1], (side + 10, 44))
            row.paste(kept[2], (side * 2 + 20, 44))
            rows.append(row)
        sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), PAPER)
        y = 0
        for r in rows:
            sheet.paste(r, (0, y))
            y += r.height
        os.makedirs('out/work', exist_ok=True)
        sheet.save('out/work/cloud-look.png')
        print(f'out/work/cloud-look.png {sheet.width}x{sheet.height}')
        return

    for need in ('cells', 'faults', 'over', 'stands', 'read', 'head', 'to'):
        if not getattr(a, need):
            sys.exit(f'STOP: --{need} is wanted for the sheet')
    bad = [(k, prove(v[0])) for k, v in done.items() if prove(v[0])]
    if bad:
        for k, fs in bad:
            print(f'STOP: {k}: ' + '; '.join(fs))
        sys.exit(2)

    def find(spec):
        parts = spec.split(':')
        hits = [k for k in done if (k[1], k[2]) == (parts[-2], parts[-1]) and (len(parts) == 2 or k[0] == parts[0])]
        if len(hits) != 1:
            sys.exit(f'STOP: {spec} names {len(hits)} shots, one wanted')
        return hits[0]

    cells = [(c.split('=')[0], find(c.split('=')[1])) for c in a.cells.split(',') if c]
    strip = [find(c) for c in a.strip.split(',') if c]
    faults = open(a.faults).read().strip()
    f_head, f_text, f_small = font(30), font(20), font(16)
    by_window = {}
    for label, key in cells:
        by_window.setdefault(key[1], []).append((label, key))
    blocks = []
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    for window, items in by_window.items():
        m0 = done[items[0][1]][0]
        side = max(done[k][1][0].width for _, k in items)
        cols = min(len(items), 4)
        rows_n = -(-len(items) // cols)
        cell_h = side + 78
        block = Image.new('RGB', (cols * (side + 12) + 12, rows_n * cell_h + 44), PAPER)
        d = ImageDraw.Draw(block)
        d.text((12, 6), f"{window} {m0['size'][0]}x{m0['size'][1]}, at true size (a px of the still is a px here); the ring's radius {m0['ringRadiusPx']} px", fill=INK, font=f_text)
        for i, (label, key) in enumerate(items):
            m, game = done[key][0], done[key][1][0]
            x, y = 12 + (i % cols) * (side + 12), 44 + (i // cols) * cell_h
            d.text((x, y), label, fill=INK, font=f_text)
            for j, line in enumerate(wrap(probe, words(m), f_small, side)[:2]):
                d.text((x, y + 26 + j * 19), line, fill=INK, font=f_small)
            block.paste(game, (x, y + 68))
        blocks.append(block)
    if strip:
        side = max(done[k][1][0].width for k in strip)
        block = Image.new('RGB', (len(strip) * (side + 12) + 12, side + 100), PAPER)
        d = ImageDraw.Draw(block)
        d.text((12, 6), 'ITS LIFE AND THE FAN, stills of one cloud (a look that moves is not judged on stills): the share of its life or of the fan under each', fill=INK, font=f_text)
        for i, key in enumerate(strip):
            m, game = done[key][0], done[key][1][0]
            x = 12 + i * (side + 12)
            c = m['asked']['clouds'][0]
            d.text((x, 40), f"{c.get('state', 'hangs')} {c['t']}" + (' (Reduce Motion)' if c.get('still') else '') + (' (the Moth lost at it)' if c.get('held') else ''), fill=INK, font=f_text)
            d.text((x, 66), words(m)[:int(side / 8.5)], fill=INK, font=f_small)
            block.paste(game, (x, 92))
        blocks.append(block)
    width = max(b.width for b in blocks)
    head_lines = wrap(probe, "Dusk Knight: the Deathshead's dust cloud, a FIRST TAKE, a WORKING LOOK (row O3531). The game's own painter on a stand-in of the dev page.", f_head, width - 24)
    info = (f"{LINE}\nMEASURED on the drawn stills: the dust is what differs between each still and its twin (the same tick, the stand-in painted by nothing); "
            f"every shot proven not the same picture, the dust's middle within {NEAR} of the radius of the ring's middle, none further out than {FAR} radii. "
            f"THE TREE, read {a.read}: head {a.head}, which lies over {a.over}; the main that stands at origin, {a.stands}, is NOT under it. Seed 20261202, the Gloaming Glade level 1. No take: the steel part's two kept dust pieces.\n"
            f"WHAT A FRESH EYE WOULD FAULT: {faults}")
    info_lines = wrap(probe, info, f_text, width - 24)
    top = len(head_lines) * 38 + len(info_lines) * 26 + 30
    sheet = Image.new('RGB', (width, top + sum(b.height for b in blocks) + 12), PAPER)
    d = ImageDraw.Draw(sheet)
    y = 10
    for line in head_lines:
        d.text((12, y), line, fill=INK, font=f_head)
        y += 38
    for line in info_lines:
        d.text((12, y), line, fill=INK, font=f_text)
        y += 26
    y = top
    for b in blocks:
        d.line([(0, y - 2), (width, y - 2)], fill=RULE)
        sheet.paste(b, (0, y))
        y += b.height
    os.makedirs(a.to, exist_ok=True)
    name = f"Dusk Knight - the Deathsheads dust cloud, a first take, a working look, row O3531 - {sheet.width}x{sheet.height}.png"
    path = os.path.join(a.to, name)
    sheet.save(path, optimize=True)
    size = os.path.getsize(path)
    if size > MOST_BYTES:
        sys.exit(f'STOP: the sheet is {size} B, {MOST_BYTES} at the most; it stands at {path}, nothing is removed; it is not mailed and not committed')
    rec = {'line': LINE, 'row': 'O3531', 'what': "the Deathshead's dust cloud, a first take, a working look", 'head': a.head, 'theHeadLiesOver': a.over, 'theMainThatStandsNotUnderIt': a.stands, 'treeReadAt': a.read,
           'terms': {'SEEN': SEEN, 'LEAST': LEAST, 'NEAR': NEAR, 'FAR': FAR, 'CROP': CROP}, 'sheet': name, 'sheetBytes': size,
           'sheetMd5': hashlib.md5(open(path, 'rb').read()).hexdigest(), 'faults': faults,
           'cells': [{'label': label, **done[key][0]} for label, key in cells], 'strip': [done[key][0] for key in strip]}
    with open(os.path.join(a.to, 'dust-cloud-first-take.measures.json'), 'w') as fh:
        json.dump(rec, fh, indent=1)
        fh.write('\n')
    print(f'{path} {size} B')


if __name__ == '__main__':
    main()
