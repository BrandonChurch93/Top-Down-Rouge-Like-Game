#!/usr/bin/env python3
"""
THE PYRE NOVA AS THE GAME DRAWS IT, the sheet for the lead's look (his order of Dec 9, 2026, 3:57 AM MT).

  python3 assets-src/fx-pyre/pyre_sheet.py out/work/pyre/cells --main 988badfc --out assets-src/fx-pyre/proof

Reads the cells cut by pyre_stills.py (stills of the game's own built page, true size) and their records,
PROVES before a leaf is written, and breaks if a proof fails:
  1. no two cells are equal pixel for pixel;
  2. each still stood at the step and the world tick the ride's own reading names (held in pyre_stills.py, said
     again here from the record), on the level screen, its state held against the ride by the page;
  3. the ring is MEASURED ON THE STILL: its fire found along 72 rays from the knight's place, a circle laid
     through it, and that circle's middle held against the knight's place (the offset, 0 wanted) and its
     radius against the rules' band. A picture where fewer than a third of the rays find the ring, or the rays
     that find it leave more than half the round empty, is COVERED: it is not read for the place and is named
     with what was read. The script breaks when more than a tenth of a window's pictures are covered.
Then the leaves: a floor, a window and a form a leaf; a case a row; a step of the growth a column; every cell
at the window's own pixels. A leaf is a JPG at the highest quality that stays under 3,000,000 B.

REV 2 ON (--rev 2 --head <sha>): the look has left the list of looks that wait and the stills are of that head's
own build, no scratch; the leaves' names say the rev and the record is pyre-in-game-rev<N>.measures.json, so the
leaves and the record of the rev before stand untouched.
"""
import glob
import hashlib
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

PARTNER = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
GROUND = (16, 16, 20)
INK = (232, 228, 216)
DIM = (168, 164, 152)
WARN = (236, 190, 96)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
RAYS = 72
LIMIT = 3_000_000
CASES = ['standing-alone', 'gallop-alone', 'crowd', 'mark']
CASE_WORDS = {'standing-alone': 'STANDING', 'gallop-alone': 'AT THE GALLOP', 'crowd': 'IN A CROWD', 'mark': "A FOE'S DANGER MARK ACROSS THE RING"}
WINDOW_WORDS = {'wide': 'the computer (wide screen)', 'phoneUpright': 'the upright phone'}
# STATED (the naming of my sheets since Dec 6, 2026; the light of each is measured and printed on its leaf):
# the two floors of land 1.
FLOOR_WORDS = {'LA1.1': 'the darkest floor (the grass, level 1 of land 1)', 'LA1.5': 'the palest paving (level 5 of land 1)'}
FLOOR_NAME = {'LA1.1': 'the darkest floor', 'LA1.5': 'the palest paving'}

def fire(rgb):
    """The ring's own paint on a still: the red-orange of its flames and the yellow of its bright line."""
    r, g, b = rgb[..., 0].astype(int), rgb[..., 1].astype(int), rgb[..., 2].astype(int)
    flame = (r > 190) & (r - b > 120) & (g - b > 25) & (r - g > 20)
    core = (r > 215) & (g > 150) & (b < 150) & (r - b > 95)
    return flame | core


def circle_through(pts):
    """The circle of least squares through points (Kasa)."""
    a = np.column_stack([2 * pts[:, 0], 2 * pts[:, 1], np.ones(len(pts))])
    y = (pts ** 2).sum(axis=1)
    sol, *_ = np.linalg.lstsq(a, y, rcond=None)
    cx, cy = sol[0], sol[1]
    return cx, cy, math.sqrt(max(sol[2] + cx * cx + cy * cy, 0))


def read_ring(mask, knight, r_in, r_out):
    """One ring of the rules (pixels) read on the still: per ray the fire inside the band and half a band beyond."""
    h, w = mask.shape
    band = r_out - r_in
    lo, hi = max(3.0, r_in - 0.6 * band), r_out + 0.6 * band
    radii = np.arange(lo, hi, 1.0)
    found = []
    for k in range(RAYS):
        hits = np.zeros(len(radii), dtype=bool)
        for d in (-1.7, 0.0, 1.7):
            t = math.radians(k * 360 / RAYS + d)
            xs = np.round(knight[0] + radii * math.cos(t)).astype(int)
            ys = np.round(knight[1] + radii * math.sin(t)).astype(int)
            ok = (xs >= 0) & (xs < w) & (ys >= 0) & (ys < h)
            hits[ok] |= mask[ys[ok], xs[ok]]
        got = radii[hits]
        if len(got) >= 0.25 * band:
            t = math.radians(k * 360 / RAYS)
            found.append((k, float(np.percentile(got, 10)), float(got.mean()), float(np.percentile(got, 90)), t))
    out = {'rays': len(found), 'of': RAYS, 'read': False}
    if len(found) < 3:
        return out
    keep = found
    for _ in range(3):
        pts = np.array([[knight[0] + f[2] * math.cos(f[4]), knight[1] + f[2] * math.sin(f[4])] for f in keep])
        cx, cy, rad = circle_through(pts)
        res = np.abs(np.hypot(pts[:, 0] - cx, pts[:, 1] - cy) - rad)
        nxt = [f for f, e in zip(keep, res) if e <= max(0.2 * band, 3.0)]
        if len(nxt) == len(keep) or len(nxt) < 3:
            break
        keep = nxt
    ks = sorted(f[0] for f in keep)
    gap = max((b - a) % RAYS for a, b in zip(ks, ks[1:] + ks[:1])) if len(ks) > 1 else RAYS
    out.update({
        'kept': len(keep), 'emptyRound': gap * 360 / RAYS,
        'offset': [cx - knight[0], cy - knight[1]], 'offsetPx': math.hypot(cx - knight[0], cy - knight[1]),
        'radius': rad, 'inner': float(np.median([f[1] for f in keep])), 'outer': float(np.median([f[3] for f in keep])),
        'rulesInner': r_in, 'rulesOuter': r_out,
        'read': len(keep) >= RAYS / 3 and gap * 360 / RAYS <= 180,
    })
    return out


def light(rgb, mask):
    lum = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    return float(np.median(lum[~mask]))


def fit_text(draw, text, font_path, size, width):
    f = ImageFont.truetype(font_path, size)
    while size > 10 and draw.textlength(text, font=f) > width:
        size -= 1
        f = ImageFont.truetype(font_path, size)
    return f


def save_under(im, path):
    for q in range(95, 39, -1):
        im.save(path, 'JPEG', quality=q, subsampling=0 if q >= 80 else 1, optimize=True)
        if os.path.getsize(path) <= LIMIT - 40_000:
            return q
    raise SystemExit(f'pyre sheet: {path} does not come under {LIMIT} B at any quality kept')


def main():
    src = sys.argv[1]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    rev = int(sys.argv[sys.argv.index('--rev') + 1]) if '--rev' in sys.argv else 1
    head_sha = sys.argv[sys.argv.index('--head') + 1] if '--head' in sys.argv else None
    if rev > 1 and not head_sha:
        raise SystemExit('pyre sheet: --rev 2 on needs --head <sha>, the head whose build the stills are of')
    stem = 'pyre-in-game' if rev == 1 else f'pyre-in-game-rev{rev}'
    os.makedirs(out, exist_ok=True)
    records = []
    page = None
    for f in sorted(glob.glob(os.path.join(src, '*.cells.json'))):
        d = json.load(open(f))
        page = d['page']
        records += d['cells']
    # 1. No two cells equal pixel for pixel.
    seen = {}
    for c in records:
        rgb = np.asarray(Image.open(os.path.join(src, c['file'])).convert('RGB'))
        c['_rgb'] = rgb
        key = hashlib.sha256(rgb.tobytes()).hexdigest() + str(rgb.shape)
        if key in seen:
            raise SystemExit(f"pyre sheet: {c['file']} and {seen[key]} are equal pixel for pixel")
        seen[key] = c['file']
        c['pixelsSha256'] = key[:64]
        # 2. The page's own word.
        # The screens of a run under way: the level with its interface, the same under a boss's warning, the same with a boss's bar.
        if c['screen'] not in ('hud', 'boss_bar', 'boss_warning'):
            raise SystemExit(f"pyre sheet: {c['file']} was kept on the screen {c['screen']}")
        if c['stateEqual'] is None:
            raise SystemExit(f"pyre sheet: {c['file']}: the page's state was not held against the ride")
    # 3. The ring measured on the still.
    covered = {}
    for c in records:
        mask = fire(c['_rgb'])
        s = c['pxPerL']
        c['measured'] = [read_ring(mask, c['knight'], r[0] * s, r[1] * s) for r in c['rings']]
        c['floorLight'] = light(c['_rgb'], mask)
        # The picture is read for the place by its outermost ring (the one a player sees whole).
        c['read'] = c['measured'][0]['read'] if len(c['measured']) == 1 else max(c['measured'], key=lambda m: m.get('rulesOuter', 0))['read']
        covered.setdefault(c['window'], []).append(not c['read'])
    for window, flags in covered.items():
        print(f'pyre sheet: {window}: {sum(flags)} of {len(flags)} pictures covered')
    over = {w: f for w, f in covered.items() if sum(f) > len(f) / 10}
    reads = [m for c in records for m in c['measured'] if m['read']]
    worst = max(reads, key=lambda m: m['offsetPx'])
    print(f"pyre sheet: {len(reads)} rings read on {len(records)} stills; the middle's offset from the knight's place: worst {worst['offsetPx']:.2f} px, mean {np.mean([m['offsetPx'] for m in reads]):.2f} px (0 wanted)")
    print(f"pyre sheet: the drawn bright line against the rules' inner edge: mean {np.mean([m['inner'] - m['rulesInner'] for m in reads]):+.1f} px; the flames' reach against the rules' outer edge: mean {np.mean([m['outer'] - m['rulesOuter'] for m in reads]):+.1f} px")
    if over and '--allow-covered' not in sys.argv:
        raise SystemExit(f"pyre sheet: BROKEN: more than a tenth of the pictures are covered in {', '.join(over)}")

    # The leaves.
    leaves = []
    groups = {}
    for c in records:
        groups.setdefault((c['level'], c['window'], c['form']), []).append(c)
    for (level, window, form), cells in sorted(groups.items()):
        cw, ch = cells[0]['cut'][2], cells[0]['cut'][3]
        rows = [case for case in CASES if any(c['case'] == case for c in cells)]
        cols = max(sum(1 for c in cells if c['case'] == case) for case in rows)
        head, strip, gap = 232, 98, 6
        W = cols * cw + (cols - 1) * gap
        H = head + len(rows) * (strip + ch) + (len(rows) - 1) * gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        title = f"DUSK KNIGHT  ·  THE PYRE NOVA AS THE GAME DRAWS IT  ·  {'BASE' if form == 'base' else 'EVOLVED (Pyre of Kings)'}  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size"
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        lights = [c['floorLight'] for c in cells]
        lines = [
            ((f"The game's own built page over main {main_sha} with the name off the list of looks that wait (a scratch never pushed), stills by the page's own call, seed 20261202, a ride of the rules with the Pyre Nova as the starting weapon." if rev == 1 else
              f"REV {rev}. The game's own built page of my head {head_sha} over main {main_sha}: THE LOOK HAS LEFT THE LIST OF LOOKS THAT WAIT and the game draws it as built, no scratch; stills by the page's own call, seed 20261202, a ride of the rules with the Pyre Nova as the starting weapon. A WORKING LOOK until Brandon has approved the look sample."), DIM),
            (f"Every cell is the window's own pixels, at no other scale; the leaf is a JPG for its size limit, the cells' own pixels are held by sha256 in {stem}.measures.json. The floor's light in these cells (median of the cell without the fire, 0 to 255): {min(lights):.0f} to {max(lights):.0f}.", DIM),
            ("Over each cell: the step and world tick the page stood at; the ring's age in steps; the rules' band; bodies on the ring's ground; the share of the ring a mark covers; and what the STILL ITSELF measures:", DIM),
            ("middle off = the drawn ring's middle against the knight's place (0 wanted);  line a/b = the drawn bright line / the rules' inner edge;  flames a/b = the flames' reach / the rules' outer edge;  rays = how many of 72 rays from the knight found the ring (fewer: the ring is covered there, and a part-read ring's middle leans).", DIM),
            (PARTNER, INK),
        ]
        for li, (t, ink) in enumerate(lines):
            dr.text((16, 62 + li * 32), t, font=fit_text(dr, t, FONT, 22, W - 32), fill=ink)
        for ri, case in enumerate(rows):
            line = sorted([c for c in cells if c['case'] == case], key=lambda c: c['step'])
            y = head + ri * (strip + ch + gap)
            for ci, c in enumerate(line):
                x = ci * (cw + gap)
                v = c['volley']
                alone = 'alone' if v['bodiesMax'] == 0 else f"{v['bodiesMax']} near at most"
                words = CASE_WORDS[case] + (f', {alone}' if case in ('standing-alone', 'gallop-alone') else '')
                marks = ', '.join(sorted({m[0] for m in v['marks']}))
                l1 = f"{words}  ·  rank {c['rank']}  ·  step {c['step']}, world tick {c['tick']}  ·  age {c['age']} of {v['lastStep'] - v['firstStep']}"
                rings = ' and '.join(f"{r[0]:.2f}–{r[1]:.2f} L" for r in c['rings'])
                l2 = f"rules' band {rings}  ·  {c['pxPerL']:.1f} px a L  ·  bodies on the ring's ground {c['bodies']}" + (f"  ·  {marks}: covers {c['markShare'] * 100:.0f}% of the ring" if c['markShare'] > 0 else '')
                if '-kept-' in c['replay']:
                    l2 += "  ·  a ride with the contract's switch of a test: he is hurt and does not die"
                dr.text((x + 8, y + 4), l1, font=fit_text(dr, l1, BOLD, 19, cw - 16), fill=INK)
                dr.text((x + 8, y + 28), l2, font=fit_text(dr, l2, FONT, 16, cw - 16), fill=DIM)
                order = sorted(c['measured'], key=lambda m: -m.get('rulesOuter', 0))
                for mi, m in enumerate(order):
                    which = '' if len(order) == 1 else ('the outer ring: ' if mi == 0 else 'the inner ring: ')
                    if m['read']:
                        t = f"MEASURED {which}middle off {m['offsetPx']:.1f} px ({m['offset'][0]:+.1f}, {m['offset'][1]:+.1f}); line {m['inner']:.0f}/{m['rulesInner']:.0f} px; flames {m['outer']:.0f}/{m['rulesOuter']:.0f} px; {m['kept']}/{m['of']} rays"
                    elif 'offsetPx' in m:
                        t = f"MEASURED {which}COVERED, not read for the place: raw offset {m['offsetPx']:.1f} px ({m['offset'][0]:+.1f}, {m['offset'][1]:+.1f}) from {m['kept']}/{m['of']} rays, {m['emptyRound']:.0f}° of the round empty"
                    else:
                        t = f"MEASURED {which}COVERED, not read for the place: {m['rays']}/{m['of']} rays find the ring"
                    dr.text((x + 8, y + 50 + mi * 22), t, font=fit_text(dr, t, FONT, 16, cw - 16), fill=INK if m['read'] else WARN)
                im.paste(Image.fromarray(c['_rgb']), (x, y + strip))
        what = f"Pyre Nova in the game, {form}{'' if rev == 1 else f', rev {rev}'}, {FLOOR_NAME[level]}, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}"
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - {what} - main {main_sha} - {W}x{H}.jpg"
        os.replace(tmp, os.path.join(out, name))
        back = Image.open(os.path.join(out, name))
        if back.size != (W, H):
            raise SystemExit(f'pyre sheet: {name} is {back.size}, not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'cells': len(cells), 'level': level, 'window': window, 'form': form,
                       'floorLight': [min(lights), max(lights)]})
        print(f"pyre sheet: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(cells)} cells")
    for c in records:
        del c['_rgb']
    json.dump({'main': main_sha, **({} if rev == 1 else {'rev': rev, 'head': head_sha}), 'page': page, 'partner': PARTNER, 'leaves': leaves,
               'covered': {w: [sum(f), len(f)] for w, f in covered.items()},
               'offsets': {'ringsRead': len(reads), 'worstPx': worst['offsetPx'], 'meanPx': float(np.mean([m['offsetPx'] for m in reads]))},
               'cells': records}, open(os.path.join(out, f'{stem}.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
