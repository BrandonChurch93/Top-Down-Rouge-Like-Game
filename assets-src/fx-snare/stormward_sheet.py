#!/usr/bin/env python3
"""
THE STORMWARD SNARES AS THE GAME DRAWS THEM (the fusion of the Thunder Bell and the Iron Snares; one form), the
sheet of the look's leaving the list of looks that wait (the lead's order of Dec 9, 2026, 3:57 AM MT: "ONE sheet
of stills of the game (the darkest floor and the palest paving, the computer and the upright phone at true size,
alone, in a crowd, under a foes danger mark)").

  python3 assets-src/fx-snare/stormward_sheet.py out/work/stormward/cells --main 817cc4b7 --head <sha> --out assets-src/fx-snare/proof

Reads the cells cut by assets-src/fx-falcon/falcon_stills.py (--cell 460x480) from THREE builds of the game's own
page at the same steps of the same rides (assets-src/fx-snare/stormward_moments.py names them):
  <cells>/with   the head as it is committed (the page's record says the commit, not dirty): the look off the list,
                 its snares by the Iron Snares' painter, its bolt by the Thunder Bell's;
  <cells>/trap   a scratch on which the look's line gives the bolt to a painter that lays nothing: the snares alone;
  <cells>/bare   a scratch on which the look's line lays nothing at all.
So, pixel against pixel in the same box: WHAT THE SNARES LAY is trap against bare, WHAT THE BOLT LAYS is with
against trap. PROVES before a leaf is written, and breaks if a proof fails:
  1. no two cells shown are equal pixel for pixel; every cell shown differs from its twin with no look; on every
     step of a snap on which the Bell's painter lays (the share of the strike's life under one) the cell differs
     from its twin with no bolt;
  2. each still stood at the step and the world tick the ride's own reading names, on a screen of the level, its
     state held against the ride by the page; the twins stood at the same step of the same ride, cut by the same
     box; the cells shown are of the head as committed, the twins of a scratch;
  3. THE TRAP IS MEASURED ON THE STILL, armed: the middle of the pixels the snares lay inside the circle the rules
     list for the waiting snare, against the place the rules list (the offset, 0 wanted). A picture in which fewer
     such pixels stand there than a third of the iron's own solid paint at that size is FAINT OR COVERED and is
     named so; the script breaks when more than a tenth of a window's armed pictures are;
  4. THE BOLT IS MEASURED ON THE STILL, on each step of the snap shown (a still is the world standing at the END
     of its tick, src/scenes/level/model.ts, STANDS_AT: the snap's 1st step stands a fifth into the strike's life,
     its 5th at the life's end, where the painter lays nothing and the script breaks if a pixel of a bolt stands
     in a row named ALONE): the pixels the bolt lays; of those at or
     under the row of the place the rules list for the bolt and within the strike's own reach, the middle across
     against that place (0 wanted: the strike on the ground is laid round about the place, the bolt stands over
     it); the highest row the bolt lays against the place (the bolt's height as drawn, beside the height the
     painter lays the piece at); and on the steps the bolt itself is gone, the middle of all the strike lays
     against the place, both ways (0 wanted).
Then the leaves: a floor and a window a leaf; a case a row; a step of the snare's life a column; every cell at the
window's own pixels, and under each cell a band of it enlarged 3 times, pixel for pixel (no smoothing): about the
trap where it lands, waits and is let go, about the bolt's foot on the steps of the snap. A leaf is a JPG at the
highest quality that stays under 3,000,000 B.
"""
import glob
import hashlib
import json
import math
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, fit_text, head_of, save_under  # noqa: E402

SEEN = 12   # PICK: a pixel is laid where it differs from the twin by more than this of 255 on a channel
BIG = 3     # PICK: the enlargement under each cell
BAND_H = 100  # PICK, px of the window: the height of the band enlarged under each cell
CASES = ['alone', 'crowd', 'mark']
CASE_WORDS = {'alone': 'ALONE', 'crowd': 'IN A CROWD', 'mark': "IN A FOE'S DANGER MARK"}
COLS = ['landing', 'armed', 'sprung-1', 'sprung-2', 'sprung-3', 'sprung-4', 'after']
ORDINAL = {0: '1st', 1: '2nd', 2: '3rd', 3: '4th', 4: '5th', 5: '6th'}
WINDOW_WORDS = {'wide': 'the computer (wide screen)', 'phoneUpright': 'the upright phone'}
# STATED (the naming of my sheets since Dec 6, 2026; the light of each is measured and printed on its leaf): the two floors of land 1.
FLOOR_WORDS = {'LA1.1': 'the darkest floor (the grass, level 1 of land 1)', 'LA1.5': 'the palest paving (level 5 of land 1)'}
FLOOR_NAME = {'LA1.1': 'the darkest floor', 'LA1.5': 'the palest paving'}


def named():
    """The numbers the measures need, each read by name: the painter's picks from its own file, the cuts' from their indexes."""
    src = open(os.path.join(ROOT, 'src/world/effects/open.ts')).read()
    block = re.search(r'export const BELL = \{(.*?)\} as const;', src, re.S).group(1)
    bell = {k: float(v) for k, v in re.findall(r'^\s+(\w+): ([0-9.]+),$', block, re.M)}
    snare = json.load(open(os.path.join(HERE, 'pieces/index.json')))
    piece = json.load(open(os.path.join(ROOT, 'assets-src/fx-bell/pieces/index.json')))
    box, strike = piece['pieces']['bolt']['paintBox'], piece['pieces']['strike']['paintBox']
    part = json.load(open(os.path.join(ROOT, 'assets-src/fx-bell/part.json')))
    stands = float(re.search(r'^export const STANDS_AT = ([0-9.]+);$', open(os.path.join(ROOT, 'src/scenes/level/model.ts')).read(), re.M).group(1))
    return {'bell': bell, 'standsAt': stands, 'ironSolidPx': snare['solidAreaPx'], 'ironPartRadiusPx': snare['partRadiusPx'],
            'boltTallInRadii': (part['anchor'][1] - box[1]) / piece['radiusPx'], 'boltUnderInRadii': (box[3] - part['anchor'][1]) / piece['radiusPx'],
            'strikeHalfWideInRadii': (strike[2] - strike[0]) / 2 / piece['radiusPx']}


def main():
    src = sys.argv[1]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    head_sha = sys.argv[sys.argv.index('--head') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    os.makedirs(out, exist_ok=True)
    n = named()
    bell = n['bell']
    sets, pages = {}, {}
    for which in ('with', 'trap', 'bare'):
        sets[which] = {}
        for f in sorted(glob.glob(os.path.join(src, which, '*.cells.json'))):
            d = json.load(open(f))
            pages.setdefault(which, {})[os.path.basename(f)[:-len('.cells.json')]] = d['page']
            for c in d['cells']:
                sets[which][c['file']] = c
    # 2. the cells shown are of the head as committed, the twins of a scratch
    for tag, page in pages['with'].items():
        if page['dirty'] or not page['commit'].startswith(head_sha):
            raise SystemExit(f"stormward sheet: the stills of {tag} are of {page['commit']} (dirty: {page['dirty']}), not of the head {head_sha} as it is committed")
    for which in ('trap', 'bare'):
        for tag, page in pages[which].items():
            if not page['dirty'] or not page['commit'].startswith(head_sha):
                raise SystemExit(f"stormward sheet: the twin {which} of {tag} is not of a scratch over the head {head_sha} (commit {page['commit']}, dirty: {page['dirty']})")
    records = list(sets['with'].values())
    seen = {}
    for c in records:
        twins = {}
        for which in ('trap', 'bare'):
            t = sets[which].get(c['file'])
            if t is None:
                raise SystemExit(f"stormward sheet: {c['file']} has no twin {which}")
            for k in ('step', 'tick', 'replaySha256', 'cut', 'stillSize'):
                if c[k] != t[k]:
                    raise SystemExit(f"stormward sheet: {c['file']}: the twin {which}'s {k} is {t[k]}, not {c[k]}")
            twins[which] = t
        for who in (c, twins['trap'], twins['bare']):
            if who['screen'] not in ('hud', 'boss_bar', 'boss_warning'):
                raise SystemExit(f"stormward sheet: {who['file']} was kept on the screen {who['screen']}")
            if who['stateEqual'] is None:
                raise SystemExit(f"stormward sheet: {who['file']}: the page's state was not held against the ride")
        rgb = np.asarray(Image.open(os.path.join(src, 'with', c['file'])).convert('RGB'))
        trap = np.asarray(Image.open(os.path.join(src, 'trap', c['file'])).convert('RGB'))
        bare = np.asarray(Image.open(os.path.join(src, 'bare', c['file'])).convert('RGB'))
        c['_rgb'] = rgb
        # 1. No two cells equal; the cell differs from its twin with no look.
        key = hashlib.sha256(rgb.tobytes()).hexdigest() + str(rgb.shape)
        if key in seen:
            raise SystemExit(f"stormward sheet: {c['file']} and {seen[key]} are equal pixel for pixel")
        seen[key] = c['file']
        c['pixelsSha256'] = key[:64]
        c['twinPixelsSha256'] = {'trap': hashlib.sha256(trap.tobytes()).hexdigest(), 'bare': hashlib.sha256(bare.tobytes()).hexdigest()}
        look = np.abs(rgb.astype(int) - bare.astype(int)).max(axis=2)
        snares = np.abs(trap.astype(int) - bare.astype(int)).max(axis=2)
        bolt = np.abs(rgb.astype(int) - trap.astype(int)).max(axis=2)
        c['differPx'] = int((look > 0).sum())
        if c['differPx'] == 0:
            raise SystemExit(f"stormward sheet: {c['file']} is its twin with no look, pixel for pixel")
        s = c['pxPerL']
        own = c['own']
        # the places on the cell: the cell's middle place is `place`; the trap's and the bolt's lie from it by the rules' own gap, at the window's scale
        mid = c['pool']
        tx, ty = c['place'][0] + (own['trap'][0] - mid['x']) * s, c['place'][1] + (own['trap'][1] - mid['y']) * s
        c['trapAt'] = [tx, ty]
        yy, xx = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
        c['snaresLaidPx'] = int((snares > SEEN).sum())
        c['boltLaidPx'] = int((bolt > SEEN).sum())
        lum = 0.2126 * bare[..., 0] + 0.7152 * bare[..., 1] + 0.0722 * bare[..., 2]
        c['floorLight'] = float(np.median(lum))
        m = {}
        # 3. The trap, armed.
        if c['col'] == 'armed':
            radius = c['r'] * s
            ys, xs = np.nonzero(snares > SEEN)
            inside = np.hypot(xs + 0.5 - tx, ys + 0.5 - ty) <= radius
            solid = n['ironSolidPx'] * (radius / n['ironPartRadiusPx']) ** 2
            m['trap'] = {'wanted': [tx, ty], 'radiusPx': radius, 'inCircle': int(inside.sum()), 'ironSolidPx': solid, 'read': bool(inside.sum() >= solid / 3)}
            if inside.sum() > 0:
                cx, cy = float(xs[inside].mean() + 0.5), float(ys[inside].mean() + 0.5)
                m['trap'].update({'offset': [cx - tx, cy - ty], 'offsetPx': math.hypot(cx - tx, cy - ty)})
            disc = np.hypot(xx + 0.5 - tx, yy + 0.5 - ty) <= radius
            c['changeInCircle'] = float(snares[disc].mean()) if disc.any() else 0.0
        # 4. The bolt, on the steps of the snap.
        b = own['bolt']
        if b is not None:
            bx, by = c['place'][0] + (b['x'] - mid['x']) * s, c['place'][1] + (b['y'] - mid['y']) * s
            c['boltAt'] = [bx, by]
            # THE SHARE OF THE STRIKE'S LIFE ON A STILL: a world that stands is drawn at the END of its tick (src/scenes/level/model.ts, STANDS_AT),
            # so the snap's 1st step stands one tick into the bolt's life, not at its start
            t = min(1.0, (c['tick'] - b['from'] + n['standsAt']) / (b['until'] - b['from']))
            lays = t < 1   # the strike thins to nothing at the end of its life (BELL.fadeFrom to one); the bolt is gone at BELL.boltGone
            stands = t < bell['boltGone']
            r = b['r'] * s
            ys, xs = np.nonzero(bolt > SEEN)
            mb = {'wanted': [bx, by], 'share': t, 'painterLays': lays, 'boltStands': stands, 'strikeRadiusPx': r, 'laidPx': int(len(xs)), 'marks': [k[0] for k in b['marks']]}
            if lays and (bolt > 0).sum() == 0:
                raise SystemExit(f"stormward sheet: {c['file']}: the bolt lays nothing on a step the Bell's painter lays at (share {t:.2f})")
            if not lays and (bolt > SEEN).sum() > 0 and c['case'] == 'alone':
                raise SystemExit(f"stormward sheet: {c['file']}: {int((bolt > SEEN).sum())} px of a bolt on a step the Bell's painter lays nothing at (share {t:.2f})")
            reach = r * bell['to'] * n['strikeHalfWideInRadii']
            foot = (ys + 0.5 >= by) & (np.hypot(xs + 0.5 - bx, ys + 0.5 - by) <= reach)
            if foot.sum() > 0:
                mb['footAcross'] = float(xs[foot].mean() + 0.5 - bx)
                mb['footPx'] = int(foot.sum())
            if len(xs) > 0:
                mb['topOverPlacePx'] = float(by - ys.min())
                mb['tallAsLaidPx'] = n['boltTallInRadii'] * r
            if not stands and len(xs) > 0:
                near = np.hypot(xs + 0.5 - bx, ys + 0.5 - by) <= reach
                if near.sum() > 0:
                    cx, cy = float(xs[near].mean() + 0.5), float(ys[near].mean() + 0.5)
                    mb.update({'strikeOffset': [cx - bx, cy - by], 'strikeOffsetPx': math.hypot(cx - bx, cy - by)})
            m['bolt'] = mb
        c['measured'] = m
    # the armed pictures
    covered = {}
    for c in records:
        if 'trap' in c['measured']:
            covered.setdefault(c['window'], []).append(not c['measured']['trap']['read'])
    for window, flags in covered.items():
        print(f'stormward sheet: {window}: {sum(flags)} of {len(flags)} armed pictures faint or covered')
    reads = [c for c in records if 'trap' in c['measured'] and c['measured']['trap']['read']]
    offsets = {}
    if reads:
        offs = [c['measured']['trap']['offsetPx'] for c in reads]
        offsets['the trap, armed'] = {'pictures': len(reads), 'worstPx': max(offs), 'meanPx': float(np.mean(offs))}
        print(f"stormward sheet: the trap, armed: {len(reads)} pictures read; the middle of what the snares lay in the rules' circle against the rules' place: worst {max(offs):.2f} px, mean {np.mean(offs):.2f} px (0 wanted)")
    bolts = [c for c in records if 'bolt' in c['measured']]
    feet = [abs(c['measured']['bolt']['footAcross']) for c in bolts if 'footAcross' in c['measured']['bolt']]
    if feet:
        offsets['the bolt, its foot across'] = {'pictures': len(feet), 'worstPx': max(feet), 'meanPx': float(np.mean(feet))}
        print(f"stormward sheet: the bolt: {len(feet)} pictures; the middle across of what it lays at and under the rules' place, against that place: worst {max(feet):.2f} px, mean {np.mean(feet):.2f} px (0 wanted)")
    strikes = [c['measured']['bolt']['strikeOffsetPx'] for c in bolts if 'strikeOffsetPx' in c['measured']['bolt']]
    if strikes:
        offsets['the strike alone, the bolt gone'] = {'pictures': len(strikes), 'worstPx': max(strikes), 'meanPx': float(np.mean(strikes))}
        print(f"stormward sheet: the strike alone (the bolt gone): {len(strikes)} pictures; the middle of what it lays against the rules' place: worst {max(strikes):.2f} px, mean {np.mean(strikes):.2f} px (0 wanted)")
    talls = [(c['measured']['bolt']['topOverPlacePx'], c['measured']['bolt']['tallAsLaidPx']) for c in bolts if c['col'] == 'sprung-1' and 'topOverPlacePx' in c['measured']['bolt']]
    if talls:
        gaps = [a - w for a, w in talls]
        offsets['the bolt whole, its top over the place against the height it is laid at'] = {'pictures': len(talls), 'leastPx': min(gaps), 'mostPx': max(gaps)}
        print(f"stormward sheet: the bolt whole (the snap's 1st step): {len(talls)} pictures; its highest row over the rules' place, less the height the painter lays the piece at: {min(gaps):+.1f} to {max(gaps):+.1f} px (0 wanted)")
    quiet = [c for c in records if c['col'] in ('landing', 'armed')]
    print(f"stormward sheet: before a snap (landing, armed): {sum(1 for c in quiet if c['boltLaidPx'] == 0)} of {len(quiet)} pictures hold no pixel of a bolt (another snare's bolt may stand in a cell)")
    stand = {}
    for level in sorted({c['level'] for c in records}):
        cs = [c for c in records if c['level'] == level and c['col'] == 'armed']
        stand[f'{level}, armed'] = {'pictures': len(cs), 'least': min(c['changeInCircle'] for c in cs), 'most': max(c['changeInCircle'] for c in cs)}
        print(f"stormward sheet: {level}, armed: the mean change of a pixel in the rules' circle against the twin: {stand[f'{level}, armed']['least']:.1f} to {stand[f'{level}, armed']['most']:.1f} of 255 ({len(cs)} pictures)")
    print(f"stormward sheet: {len(records)} cells, none equal to another, each unlike its twin with no look: the fewest pixels that differ {min(c['differPx'] for c in records)}")
    over = {w: f for w, f in covered.items() if sum(f) > len(f) / 10}
    if over and '--faint' not in sys.argv:
        raise SystemExit(f"stormward sheet: BROKEN: more than a tenth of the armed pictures are faint or covered in {', '.join(over)}")

    leaves = []
    groups = {}
    for c in records:
        groups.setdefault((c['level'], c['window']), []).append(c)
    for (level, window), cells in sorted(groups.items()):
        cw, ch = cells[0]['cut'][2], cells[0]['cut'][3]
        rows = [case for case in CASES if any(c['case'] == case for c in cells)]
        missing = [CASE_WORDS[case].lower() for case in CASES if case not in rows]
        strip, gap, midgap = 90, 6, 3
        bh = BAND_H * BIG
        W = len(COLS) * cw + (len(COLS) - 1) * gap
        dr = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        title = f"DUSK KNIGHT  ·  THE STORMWARD SNARES AS THE GAME DRAWS THEM  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size and enlarged {BIG} times"
        lights = [c['floorLight'] for c in cells]
        lines = [
            (f"THE LOOK OFF THE LIST OF LOOKS THAT WAIT. The game's own built page of my head {head_sha} over main {main_sha} (round B2 merged under it), as it is committed (the page's record says the commit, not dirty). The fusion of the Thunder Bell and the Iron Snares has no picture of its own: its snares are laid by the Iron Snares' painter, the bolt each snap calls by the Thunder Bell's, both from the shared pack of the tree. The rides are the real rules with the fusion as the starter (the riders' own rider, seed 20261202, kept alive), stored nowhere. A WORKING LOOK: no painted look is called finished before the look sample is approved.", INK),
            ("THE SNARES LIE ON THE GROUND while they wait, under every body, and over the bodies once sprung; THE BOLT stands on the place of the foe that sprang the snare, not on the trap (src/sim/weapons/stormward_snares.ts). TWO TWINS of every cell, the same step of the same ride in the same box: a scratch on which the bolt is laid by nothing, and one on which the look lays nothing. What the snares lay is read as the one against the other, what the bolt lays as the cell against the first.", INK),
            (f"Every upper cell is the window's own pixels, at no other scale, about one place of the world for the whole row (the middle of the box that holds the snap's circle and the bolt at its height). Under it a band of it enlarged {BIG} times, pixel for pixel: about the trap where it lands, waits and is let go, about the bolt's foot on the steps of the snap. The leaf is a JPG for its size limit; the cells' own pixels are held by sha256 in assets-src/fx-snare/proof/stormward-in-game.measures.json.", DIM),
            ("A row is ONE snare at seven steps of its life with the bolt its snap called. ALONE and IN A CROWD are named by the bodies near; IN A FOE'S DANGER MARK by the rules' list of hazards, which holds a lord's sweeping or charging mark as its moving band alone: the whole of such a mark can be drawn about a place the list says is in none, on that row or another. Inside a mark the look is held down by the plan's rule of the list (game-plan/BALANCE-weapons.md l.1208), the snares and the bolt. Other weapons the rider took on his way stand in some cells; they are not of this look.", DIM),
            (f"MEASURED on each still (laid = pixels changed by more than {SEEN} of 255 against the twin): armed, `off`: the middle of what the snares lay inside the rules' circle against the rules' place (0 wanted), and `change`: the mean change of a pixel in that circle, of 255; on the snap, what the bolt lays, `foot`: the middle across of what it lays at and under the rules' place of the bolt against that place (0 wanted), `top`: its highest row over that place beside the height the piece is laid at; the bolt gone, `off`: the middle of the strike against the place (0 wanted). A still is the world standing at the END of its tick: the snap's 1st step stands a fifth into the bolt's life, its 5th at the life's end, where the bolt lays nothing.  Floor light of this leaf (median of the twin with no look, of 255): {min(lights):.0f} to {max(lights):.0f}.", INK),
            ((f"Not on this leaf (the ride holds no such snare whole inside the window): {', '.join(missing)}." if missing else "The three cases are on this leaf."), DIM),
            (PARTNER, INK),
        ]
        laid, hfont, head = head_of(lines, W)
        H = head + len(rows) * (strip + ch + midgap + bh) + (len(rows) - 1) * gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        for t, ink, ty in laid:
            dr.text((16, ty), t, font=hfont, fill=ink)
        for ri, case in enumerate(rows):
            line = sorted([c for c in cells if c['case'] == case], key=lambda c: c['n'])
            y = head + ri * (strip + ch + midgap + bh + gap)
            for c in line:
                x = COLS.index(c['col']) * (cw + gap)
                m = c['measured']
                if c['col'] == 'landing':
                    word = 'landing, a quarter into its tell'
                elif c['col'] == 'armed':
                    word = 'armed, waiting'
                elif c['col'] == 'after':
                    word = 'let go, 3 steps after'
                else:
                    word = f"the snap, {ORDINAL[c['into']]} step · bolt's life {m['bolt']['share']:.1f}"
                l1 = f"{CASE_WORDS[case]} · {word}"
                marks = ', '.join(sorted({k[0] for k in c['marks']} | set(m['bolt']['marks'] if 'bolt' in m else [])))
                l2 = f"step {c['step']}, tick {c['tick']} · rank {c['rank']} · {c['pxPerL']:.1f} px a L"
                l2b = f"bodies near {c['near']}" + (f" · in the mark of {marks}" if marks else ' · in no mark of the list')
                warn = False
                if 'trap' in m:
                    t = m['trap']
                    if t['read']:
                        l3 = f"MEASURED: trap {c['snaresLaidPx']} px; off {t['offsetPx']:.1f} px ({t['offset'][0]:+.1f}, {t['offset'][1]:+.1f}); change {c['changeInCircle']:.0f}"
                    else:
                        warn = True
                        l3 = f"MEASURED: FAINT OR COVERED, not read: {t['inCircle']} of {t['ironSolidPx']:.0f} px in the circle"
                elif 'bolt' in m:
                    b = m['bolt']
                    if b['laidPx'] == 0:
                        l3 = f"MEASURED: bolt 0 px (strike thinned out); trap {c['snaresLaidPx']} px"
                    elif 'strikeOffsetPx' in b:
                        l3 = f"MEASURED: strike {b['laidPx']} px, bolt gone; off {b['strikeOffsetPx']:.1f} px ({b['strikeOffset'][0]:+.1f}, {b['strikeOffset'][1]:+.1f})"
                    else:
                        l3 = f"MEASURED: bolt {b['laidPx']} px; foot {b.get('footAcross', float('nan')):+.1f} px; top {b['topOverPlacePx']:.0f} px (laid {b['tallAsLaidPx']:.0f})"
                else:
                    l3 = f"MEASURED: trap {c['snaresLaidPx']} px, bolt {c['boltLaidPx']} px; no place claimed ({'on its way down' if c['col'] == 'landing' else 'going out'})"
                dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, cw - 12), fill=INK)
                dr.text((x + 6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 45), l2b, font=fit_text(dr, l2b, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 66), l3, font=fit_text(dr, l3, FONT, 15, cw - 12), fill=WARN if warn else INK)
                cell = Image.fromarray(c['_rgb'])
                im.paste(cell, (x, y + strip))
                # the band enlarged, pixel for pixel: about the trap, or about the bolt's foot on the steps of the snap
                ax, ay = c['boltAt'] if 'boltAt' in c else c['trapAt']
                if 'boltAt' in c:
                    ay -= BAND_H / 6   # a little of the bolt over its foot
                bw = cw // BIG
                bx0 = min(max(int(round(ax - bw / 2)), 0), cw - bw)
                by0 = min(max(int(round(ay - BAND_H / 2)), 0), ch - BAND_H)
                c['band'] = [bx0, by0, bw, BAND_H]
                im.paste(cell.crop((bx0, by0, bx0 + bw, by0 + BAND_H)).resize((bw * BIG, bh), Image.NEAREST), (x, y + strip + ch + midgap))
        what = f"Stormward Snares in the game, {FLOOR_NAME[level]}, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}"
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - {what} - main {main_sha} - {W}x{H}.jpg"
        os.replace(tmp, os.path.join(out, name))
        back = Image.open(os.path.join(out, name))
        if back.size != (W, H):
            raise SystemExit(f'stormward sheet: {name} is {back.size}, not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'cells': len(cells), 'level': level, 'window': window,
                       'floorLight': [min(lights), max(lights)], 'notOnTheLeaf': missing})
        print(f"stormward sheet: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(cells)} cells")
    for c in records:
        del c['_rgb']
    json.dump({'main': main_sha, 'head': head_sha, 'pages': pages, 'partner': PARTNER, 'named': n, 'seen': SEEN, 'leaves': leaves,
               'armedCovered': {w: [sum(f), len(f)] for w, f in covered.items()}, 'offsets': offsets, 'standsOffTheFloor': stand,
               'fewestPxUnlikeTheTwin': min(c['differPx'] for c in records), 'cells': records}, open(os.path.join(out, 'stormward-in-game.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
