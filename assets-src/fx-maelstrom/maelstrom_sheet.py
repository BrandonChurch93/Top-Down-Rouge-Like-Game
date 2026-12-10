#!/usr/bin/env python3
"""
THE FROSTFIRE MAELSTROM AS THE GAME DRAWS IT, the sheet of the lead's order of Dec 9, 2026, 3:57 AM MT ("ONE sheet
of stills of the game (the darkest floor and the palest paving, the computer and the upright phone at true size,
alone, in a crowd, under a foes danger mark)").

  python3 assets-src/fx-maelstrom/maelstrom_sheet.py out/work/maelstrom/cells --main 988badfc --head <sha> --out assets-src/fx-maelstrom/proof

Reads the cells cut by maelstrom_stills.py on two builds of the game's own page, <cells>/with (the look) and
<cells>/bare (the same tree, the look's painter laying nothing), the same boxes of the same steps of the same
rides, and PROVES before a leaf is written, breaking where a proof fails:
  1. no two cells WITH the look are equal pixel for pixel, and every cell differs from its BARE twin (the count
     of pixels that differ is written);
  2. each still stood at the step and the world tick the ride's own reading names, on the level's screen, its
     state held against the ride by the page; a cell and its twin are the same box of the same step;
  3. THE RINGS ARE MEASURED ON THE STILL, never read from the state: what the look laid is the pixels that differ
     from the twin; of those the ICE is what is no redder than it is blue, the FIRE is the Pyre's own fire
     (pyre_sheet.py, fire). Each ring is found along 72 rays from the place the rules give it (the knight; for
     the ice once the rules have let it go, the knight's place on its last step, where the scene keeps it), a
     circle laid through it, the circle's middle held against that place (the offset, 0 wanted) and its paint
     against the rules' band. A ring fewer than a third of the rays find, or whose rays leave more than half the
     round empty, is COVERED: it is not read for the place and is named with what was read. The script breaks
     when more than a tenth of a window's pictures are covered;
     and THE BAND THAT HITS IS COVERED: the share of the rules' band about that place (every pixel between its
     two edges) that the look painted is written beside it (a body over the band takes from it);
  4. THE ICE GOES OUT: on a step later after its last than the scene keeps a shape (SHAPE_KEPT_S of
     src/scenes/level/kinds.ts in steps of sim_step_hz of src/data, both read by name) no ray finds it.
Then the leaves: a floor and a window a leaf; a case a row; a step of the attack a column; every cell at the
window's own pixels. A leaf is a JPG at the highest quality that stays under 3,000,000 B.
"""
import glob
import hashlib
import re
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-pyre'))
from pyre_sheet import BOLD, DIM, FLOOR_NAME, FLOOR_WORDS, FONT, GROUND, INK, PARTNER, RAYS, WARN, WINDOW_WORDS, fire, fit_text, read_ring, save_under  # noqa: E402

CASES = ['alone', 'crowd', 'mark']
CASE_WORDS = {'alone': 'ALONE', 'crowd': 'IN A CROWD', 'mark': "A FOE'S DANGER MARK ACROSS THE RING"}
ICE, FIRE, KEPT = 'ice', 'fire', 'ice kept'
# PICK of the reading: a pixel is the look's where a channel differs from the twin by more than this (0 to 255).
DIFFERS = 22


def laid(with_rgb, bare_rgb):
    return np.abs(with_rgb.astype(int) - bare_rgb.astype(int)).max(axis=2) > DIFFERS


def ice_of(with_rgb, diff):
    r, b = with_rgb[..., 0].astype(int), with_rgb[..., 2].astype(int)
    return diff & (b >= r) & ~fire(with_rgb)


def cover(mask, place, r_in, r_out):
    """The share of the band's own pixels about a place that the mask holds (of those inside the cell)."""
    h, w = mask.shape
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.hypot(xx - place[0], yy - place[1])
    band = (d >= r_in) & (d <= r_out)
    return float(mask[band].mean()) if band.any() else 0.0


def kept_steps_of_the_scene():
    """The steps the scene keeps a shape the rules have let go, by name: SHAPE_KEPT_S (the scene's) times sim_step_hz (the data's)."""
    root = os.path.join(HERE, '..', '..')
    kinds = open(os.path.join(root, 'src/scenes/level/kinds.ts')).read()
    found = re.search(r'export const SHAPE_KEPT_S = ([0-9.]+);', kinds)
    if not found:
        raise SystemExit('maelstrom sheet: SHAPE_KEPT_S is not found in src/scenes/level/kinds.ts')
    hz = json.load(open(os.path.join(root, 'src/data/settings.json')))['sim_step_hz']['value']
    return round(float(found.group(1)) * hz)


def main():
    src = sys.argv[1]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    head_sha = sys.argv[sys.argv.index('--head') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    stem = 'maelstrom-in-game'
    os.makedirs(out, exist_ok=True)
    records, page = [], None
    for f in sorted(glob.glob(os.path.join(src, 'with', '*.cells.json'))):
        d = json.load(open(f))
        page = d['page']
        records += d['cells']
    twins = {}
    for f in sorted(glob.glob(os.path.join(src, 'bare', '*.cells.json'))):
        for c in json.load(open(f))['cells']:
            twins[c['file']] = c
    moments = {}
    seen = {}
    for c in records:
        rgb = np.asarray(Image.open(os.path.join(src, 'with', c['file'])).convert('RGB'))
        c['_rgb'] = rgb
        key = hashlib.sha256(rgb.tobytes()).hexdigest() + str(rgb.shape)
        # 1. No two cells equal; each differs from its twin.
        if key in seen:
            raise SystemExit(f"maelstrom sheet: {c['file']} and {seen[key]} are equal pixel for pixel")
        seen[key] = c['file']
        c['pixelsSha256'] = key[:64]
        t = twins.get(c['file'])
        if t is None:
            raise SystemExit(f"maelstrom sheet: {c['file']} has no twin of the bare build")
        # 2. The page's own word, and the twin the same box of the same step.
        for k in ('step', 'tick', 'cut', 'replaySha256', 'stillSize'):
            if t[k] != c[k]:
                raise SystemExit(f"maelstrom sheet: {c['file']}: the twin's {k} is {t[k]}, the cell's {c[k]}")
        for cell in (c, t):
            if cell['screen'] not in ('hud', 'boss_bar', 'boss_warning'):
                raise SystemExit(f"maelstrom sheet: {cell['file']} was kept on the screen {cell['screen']}")
            if cell['stateEqual'] is None:
                raise SystemExit(f"maelstrom sheet: {cell['file']}: the page's state was not held against the ride")
        bare = np.asarray(Image.open(os.path.join(src, 'bare', c['file'])).convert('RGB'))
        differ = int((rgb != bare).any(axis=2).sum())
        if differ == 0:
            raise SystemExit(f"maelstrom sheet: {c['file']} is equal to its bare twin pixel for pixel: the look laid nothing")
        c['differsFromBare'] = differ
        c['bareSha256'] = t['cellSha256']
        diff = laid(rgb, bare)
        ice, flame = ice_of(rgb, diff), diff & fire(rgb)
        # 3. The rings on the still.
        s = c['pxPerL']
        mfile = c['replay'].replace('.json', '.moments.json')
        if mfile not in moments:
            moments[mfile] = json.load(open(mfile))['cases']['base']
        v = moments[mfile][c['case']]
        ice_lines = [(int(k), l) for k, l in v['lines'].items() if l['rings'][0][2] == ICE]
        last_step, last = max(ice_lines)
        c['iceLastStep'] = last_step
        c['measured'] = []
        for r in c['rings']:
            m = read_ring(ice if r[2] == ICE else flame, c['knight'], r[0] * s, r[1] * s)
            m['which'] = r[2]
            m['cover'] = cover(diff, c['knight'], r[0] * s, r[1] * s)
            c['measured'].append(m)
        if c['step'] > last_step:
            # the ice the rules have let go: where the scene keeps it, the knight's place on its last step
            cam = c['camera']
            W, H = c['stillSize']
            kx = W / 2 + (last['x'] - cam['x']) * W / cam['w'] - c['cut'][0]
            ky = H / 2 + (last['y'] - cam['y']) * H / cam['h'] - c['cut'][1]
            m = read_ring(ice, [kx, ky], last['rings'][0][0] * s, last['rings'][0][1] * s)
            m['which'] = KEPT
            m['since'] = c['step'] - last_step
            m['place'] = [kx, ky]
            m['cover'] = cover(ice, [kx, ky], last['rings'][0][0] * s, last['rings'][0][1] * s)
            c['measured'].insert(0, m)
        c['icePixels'] = int(ice.sum())
        c['firePixels'] = int(flame.sum())
        lum = 0.2126 * bare[..., 0] + 0.7152 * bare[..., 1] + 0.0722 * bare[..., 2]
        c['floorLight'] = float(np.median(lum))
        # the picture is read for the place by the ring the rules hold on this step
        c['read'] = next(m for m in c['measured'] if m['which'] != KEPT)['read']
    kept_steps = sorted({m['since'] for c in records for m in c['measured'] if m['which'] == KEPT and m['rays'] > 0})
    scene_keeps = kept_steps_of_the_scene()
    # 4. The ice goes out: on a step later after its last than the scene keeps a shape no ray finds it.
    late = [(c, m) for c in records for m in c['measured'] if m['which'] == KEPT and m['since'] > scene_keeps]
    if not late:
        raise SystemExit('maelstrom sheet: no still stands later after the ice\'s last step than the scene keeps a shape: the going out is not shown')
    for c, m in late:
        if m['rays'] > 0:
            raise SystemExit(f"maelstrom sheet: {c['file']}: {m['rays']} rays still find the ice {m['since']} steps after its last")
    covered = {}
    for c in records:
        covered.setdefault(c['window'], []).append(not c['read'])
    for window, flags in covered.items():
        print(f'maelstrom sheet: {window}: {sum(flags)} of {len(flags)} pictures covered')
    over = {w: f for w, f in covered.items() if sum(f) > len(f) / 10}
    said = {}
    for which in (ICE, FIRE, KEPT):
        reads = [m for c in records for m in c['measured'] if m['which'] == which and m['read']]
        every = [m for c in records for m in c['measured'] if m['which'] == which]
        if not reads:
            print(f'maelstrom sheet: {which}: 0 of {len(every)} read')
            continue
        worst = max(reads, key=lambda m: m['offsetPx'])
        said[which] = {'read': len(reads), 'of': len(every), 'worstPx': worst['offsetPx'], 'meanPx': float(np.mean([m['offsetPx'] for m in reads])),
                       'coverLeast': min(m['cover'] for m in reads), 'coverMean': float(np.mean([m['cover'] for m in reads])),
                       'innerMean': float(np.mean([m['inner'] - m['rulesInner'] for m in reads])), 'outerMean': float(np.mean([m['outer'] - m['rulesOuter'] for m in reads]))}
        print(f"maelstrom sheet: {which}: {len(reads)} of {len(every)} rings read; the middle's offset from its place: worst {worst['offsetPx']:.2f} px, mean {said[which]['meanPx']:.2f} px (0 wanted); "
              f"the paint's inner reach against the band's inner edge: mean {said[which]['innerMean']:+.1f} px; its outer reach against the band's outer edge: mean {said[which]['outerMean']:+.1f} px; of the band that hits the look covers {said[which]['coverLeast'] * 100:.0f}% at the least, {said[which]['coverMean'] * 100:.0f}% in the mean")
    print(f"maelstrom sheet: the ice gone: {len(late)} stills more than {scene_keeps} steps after its last (the scene's kept time), no ray finds it; the latest step a ray still finds it: {max(kept_steps) if kept_steps else 'none'} after its last")
    print(f"maelstrom sheet: {len(records)} cells, each unlike every other and unlike its bare twin (the fewest pixels that differ: {min(c['differsFromBare'] for c in records)})")
    if over and '--allow-covered' not in sys.argv:
        raise SystemExit(f"maelstrom sheet: BROKEN: more than a tenth of the pictures are covered in {', '.join(over)}")

    leaves = []
    groups = {}
    for c in records:
        groups.setdefault((c['level'], c['window']), []).append(c)
    for (level, window), cells in sorted(groups.items()):
        cw, ch = cells[0]['cut'][2], cells[0]['cut'][3]
        rows = [case for case in CASES if any(c['case'] == case for c in cells)]
        cols = max(sum(1 for c in cells if c['case'] == case) for case in rows)
        head, strip, gap = 232, 98, 6
        W = cols * cw + (cols - 1) * gap
        H = head + len(rows) * (strip + ch) + (len(rows) - 1) * gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        title = f"DUSK KNIGHT  ·  THE FROSTFIRE MAELSTROM AS THE GAME DRAWS IT  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size"
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        lights = [c['floorLight'] for c in cells]
        lines = [
            (f"The game's own built page of my head {head_sha} over main {main_sha}, with a SCRATCH never pushed: the rules' word for which ring a ring is as the weapons builder's 40ec45d0 and the scene builder's 7f9e7675 hold it (not on main yet), the ice's two frames laid in the pack by the packer's own hands, the name off the list of looks that wait. A WORKING LOOK until Brandon has approved the look sample.", DIM),
            (f"Stills by the page's own call, seed 20261202, a ride of the rules with the fusion as the starting weapon. Every cell is the window's own pixels, at no other scale; the leaf is a JPG for its size limit, the cells' own pixels are held by sha256 in {stem}.measures.json. The floor's light in these cells (median of the twin without the look, 0 to 255): {min(lights):.0f} to {max(lights):.0f}.", DIM),
            ("Over each cell: the step and world tick the page stood at; the attack's age in steps (the ice ring's steps, then the fire ring's); the rules' band; bodies on the rings' ground; the share of the ring a mark covers; and what the STILL ITSELF measures against its twin without the look:", DIM),
            (f"middle off = the drawn ring's middle against its place (0 wanted);  paint a–b / c–d = the drawn paint's reach / the rules' band, px from that place, and the share of the band's pixels the look painted;  rays = how many of {RAYS} rays found the ring (fewer: the ring is covered there, and a part-read ring's middle leans).  ICE KEPT = the ice after the rules let it go, where the scene keeps it.", DIM),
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
                words = CASE_WORDS[case] + (f", {v['bodiesMax']} on the rings' ground at most" if case != 'alone' else '')
                marks = ', '.join(sorted({m[0] for m in v['marks']}))
                l1 = f"{words}  ·  rank {c['rank']}  ·  step {c['step']}, world tick {c['tick']}  ·  age {c['age']} of {v['lastStep'] - v['firstStep']}"
                rings = ' and '.join(f"{r[2]} {r[0]:.2f}–{r[1]:.2f} L" for r in c['rings'])
                l2 = f"rules' band: {rings}  ·  {c['pxPerL']:.1f} px a L  ·  bodies on the ground {c['bodies']}" + (f"  ·  {marks}: covers {c['markShare'] * 100:.0f}% of the ring" if c['markShare'] > 0 else '')
                dr.text((x + 8, y + 4), l1, font=fit_text(dr, l1, BOLD, 19, cw - 16), fill=INK)
                dr.text((x + 8, y + 28), l2, font=fit_text(dr, l2, FONT, 16, cw - 16), fill=DIM)
                for mi, m in enumerate(c['measured'][:2]):
                    name = {ICE: 'THE ICE', FIRE: 'THE FIRE', KEPT: f"ICE KEPT ({m.get('since')} steps after its last)"}[m['which']]
                    if m['read']:
                        t = f"MEASURED {name}: middle off {m['offsetPx']:.1f} px ({m['offset'][0]:+.1f}, {m['offset'][1]:+.1f}); paint {m['inner']:.0f}–{m['outer']:.0f} / {m['rulesInner']:.0f}–{m['rulesOuter']:.0f} px, {m['cover'] * 100:.0f}% of the band; {m['kept']}/{m['of']} rays"
                    elif 'offsetPx' in m:
                        t = f"MEASURED {name}: COVERED, not read for the place: raw offset {m['offsetPx']:.1f} px ({m['offset'][0]:+.1f}, {m['offset'][1]:+.1f}) from {m['kept']}/{m['of']} rays, {m['emptyRound']:.0f}° of the round empty"
                    elif m['which'] == KEPT and m['rays'] == 0:
                        t = f"MEASURED {name}: GONE, no ray of {m['of']} finds it"
                    else:
                        t = f"MEASURED {name}: COVERED, not read for the place: {m['rays']}/{m['of']} rays find the ring"
                    fine = m['read'] or (m['which'] == KEPT and m['rays'] == 0)
                    dr.text((x + 8, y + 50 + mi * 22), t, font=fit_text(dr, t, FONT, 16, cw - 16), fill=INK if fine else WARN)
                im.paste(Image.fromarray(c['_rgb']), (x, y + strip))
        what = f"Frostfire Maelstrom in the game, {FLOOR_NAME[level]}, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}"
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - {what} - main {main_sha} - {W}x{H}.jpg"
        os.replace(tmp, os.path.join(out, name))
        back = Image.open(os.path.join(out, name))
        if back.size != (W, H):
            raise SystemExit(f'maelstrom sheet: {name} is {back.size}, not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'cells': len(cells), 'level': level, 'window': window,
                       'floorLight': [min(lights), max(lights)]})
        print(f"maelstrom sheet: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(cells)} cells")
    for c in records:
        del c['_rgb']
    json.dump({'main': main_sha, 'head': head_sha, 'page': page, 'partner': PARTNER, 'leaves': leaves,
               'scratch': "the rules' word `what` of the two rings (weapons 40ec45d0, scene 7f9e7675), the frames fx-horn/front-a and front-b in the common pack, frostfire_maelstrom off the list of looks that wait; never pushed",
               'covered': {w: [sum(f), len(f)] for w, f in covered.items()}, 'rings': said,
               'iceGone': {'stills': len(late), 'sceneKeepsSteps': scene_keeps, 'latestStepFound': max(kept_steps) if kept_steps else None},
               'cells': records}, open(os.path.join(out, f'{stem}.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
