#!/usr/bin/env python3
"""
THE SAINT'S RAY AS THE GAME DRAWS IT, the sheet for the lead's look (his order of Dec 9, 2026, 3:57 AM MT:
"ONE sheet of stills of the game (the darkest floor and the palest paving, the computer and the upright phone
at true size, alone, in a crowd, under a foes danger mark)").

  python3 assets-src/fx-ray/ray_sheet.py out/work/ray/cells --main 988badfc --out assets-src/fx-ray/proof

Reads the cells cut by ray_stills.py from TWO builds of the game's own page at the same steps of the same rides:
<cells>/with (the look's name off the list of looks that wait) and <cells>/without (the list as the head holds
it). PROVES before a leaf is written, and breaks if a proof fails:
  1. no two cells shown are equal pixel for pixel, and every cell shown differs from its twin without the look;
  2. each still stood at the step and the world tick the ride's own reading names, on the level's screen, its
     state held against the ride by the page; the twin stood at the same step of the same ride, cut by the
     same box;
  3. THE BEAM IS MEASURED ON THE STILL, each beam of a cell by itself: the pixels the look lays (those that
     differ from the twin by more than SEEN on a channel) and that are NOT darker than the twin on every
     channel (the twin shows today's white stand-in box where the look's gold is darker), within the box the
     rules list for the beam on that step widened to WIDE of its width. Of those, the STRONG ones (changed by
     half or more of the strongest change there: the beam's core and inner glow, not the faint light behind
     it). Read from the strong ones: their middle's gap from the box's middle line (0 wanted); the turn of the
     line through the knight's end that fits them best against the box's way (0 wanted); how far along the box
     the farthest stands (the box's length at the most). Read from all the laid ones: the pixels AHEAD of the
     box in its turn, more than AHEAD_PX outside its edge (0 wanted: the look never runs ahead of the rules;
     the light behind it is laid behind). A beam with fewer strong pixels than a third of its core's own
     area (let go, of the core closed to the share of its width the painter closes it to) is FAINT OR COVERED: it is not read for the place and is named with what was read. The script
     breaks when more than a tenth of a window's beams are. The last column (the beam let go, closing) is read
     against the box the rules listed last.
  4. REV 2 ON (--rev 2 --head <sha>: the look has left the list, its painter is in the game's register; WITH is
     the head's own build and WITHOUT a scratch, never pushed, in which the look's painter lays nothing): THE
     WIDTH THE EYE CAN SEE, each beam in its turn: over the middle of its length (MIDDLE), at each pixel step
     along it, how far across the box the look's pixels reach from side to side inside the rules' box; the
     middle one of all the steps as a share of the box's own width (1 wanted: what is seen is what hits).
Then the leaves: a floor, a window and a form a leaf; a case a row; a step of the sweep a column; every cell at
the window's own pixels. A leaf is a JPG at the highest quality that stays under 3,000,000 B.
"""
import glob
import hashlib
import json
import math
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PARTNER = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
GROUND = (16, 16, 20)
INK = (232, 228, 216)
DIM = (168, 164, 152)
WARN = (236, 190, 96)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
LIMIT = 3_000_000
SEEN = 24       # PICK: a pixel is the look's where it differs from the twin by more than this of 255 on a channel
WIDE = 3        # PICK: the beam is read within its box widened to this many of its widths
AHEAD_PX = 2    # PICK: a pixel is AHEAD of the box when it stands more than this outside the box's leading edge (the smoothing of an edge is a pixel)
CASES = ['alone', 'crowd', 'mark']
CASE_WORDS = {'alone': 'ALONE', 'crowd': 'IN A CROWD', 'mark': "ACROSS A FOE'S DANGER MARK"}
COLS = ['first', 'turn-a', 'turn-b', 'after']
WINDOW_WORDS = {'wide': 'the computer (wide screen)', 'phoneUpright': 'the upright phone'}
# STATED (the naming of my sheets since Dec 6, 2026; the light of each is measured and printed on its leaf): the two floors of land 1.
FLOOR_WORDS = {'LA1.1': 'the darkest floor (the grass, level 1 of land 1)', 'LA1.5': 'the palest paving (level 5 of land 1)'}
FLOOR_NAME = {'LA1.1': 'the darkest floor', 'LA1.5': 'the palest paving'}
FORM_WORDS = {'base': "THE SAINT'S RAY (base)", 'evolved': 'THE EYE OF DAWN (evolved: two beams)'}
FORM_NAME = {'base': "Saint's Ray base", 'evolved': 'Eye of Dawn evolved'}


MIDDLE = (0.4, 0.8)  # PICK: a beam's seen width is read over this share of its length


def named():
    """The painter's picks the measure needs, read from its own file by name."""
    src = open(os.path.join(ROOT, 'src/world/effects/ray.ts')).read()
    core = float(re.search(r'core: \{ wide: ([0-9.]+),', src).group(1))
    root = float(re.search(r'^\s+root: ([0-9.]+),$', src, re.M).group(1))
    tip = float(re.search(r'^\s+tip: ([0-9.]+),$', src, re.M).group(1))
    kindle = float(re.search(r'kindle: \{ ofTurn: [0-9.]+, from: ([0-9.]+) \}', src).group(1))
    return {'coreWide': core, 'root': root, 'tip': tip, 'kindleFrom': kindle}


def fit_text(draw, text, font_path, size, width):
    f = ImageFont.truetype(font_path, size)
    while size > 9 and draw.textlength(text, font=f) > width:
        size -= 1
        f = ImageFont.truetype(font_path, size)
    return f


def save_under(im, path):
    for q in range(95, 39, -1):
        im.save(path, 'JPEG', quality=q, subsampling=0 if q >= 80 else 1, optimize=True)
        if os.path.getsize(path) <= LIMIT - 40_000:
            return q
    raise SystemExit(f'ray sheet: {path} does not come under {LIMIT} B at any quality kept')


def read_beam(b, diff, brighter, n, closing):
    """One beam on the still: see the head, 3."""
    rx, ry = b['root']
    tx, ty = b['tip']
    length = math.hypot(tx - rx, ty - ry)
    ux, uy = (tx - rx) / length, (ty - ry) / length
    h = b['halfPx']
    ys, xs = np.nonzero(brighter)
    dx, dy = xs + 0.5 - rx, ys + 0.5 - ry
    along = dx * ux + dy * uy
    # across, signed: over 0 is AHEAD in the beam's turn (clockwise on a screen whose y grows down: the way turned a quarter on)
    across = dy * ux - dx * uy
    near = (along >= 0) & (along <= length) & (np.abs(across) <= WIDE * 2 * h)
    m = {'lengthPx': length, 'halfPx': h, 'laidInBoxWidenedPx': int(near.sum())}
    # the core's own area on this step: whole in the turn; let go, the beam closes down to the kindling's share of its width (ray.ts, RAY.kindle.from)
    own = length * (1 - n['root'] - n['tip']) * 2 * h * n['coreWide'] * (n['kindleFrom'] if closing else 1)
    m['coreOwnPx'] = own
    ahead = near & (across > h + AHEAD_PX) & (along >= length * n['root'])
    m['aheadPx'] = int(ahead.sum())
    if near.sum() == 0:
        m['read'] = False
        return m
    d = diff[ys[near], xs[near]].astype(float)
    strong = d >= max(SEEN, d.max() / 2)
    a, c = along[near][strong], across[near][strong]
    m['strongPx'] = int(strong.sum())
    m['offLinePx'] = float(c.mean())
    m['turnOffDeg'] = float(math.degrees(math.atan2(float((a * c).sum()), float((a * a).sum()))))
    m['farthestShare'] = float(a.max() / length)
    # the width the eye can see: inside the rules' own box, over the middle of the beam's length, the span across at each pixel step along
    mid = near & (np.abs(across) <= h + 1) & (along >= MIDDLE[0] * length) & (along <= MIDDLE[1] * length)
    if mid.any():
        step_of = along[mid].astype(int)
        acr = across[mid]
        spans = [float(acr[step_of == q].max() - acr[step_of == q].min() + 1) for q in np.unique(step_of)]
        m['seenWidthShare'] = float(np.median(spans) / (2 * h))
    else:
        m['seenWidthShare'] = None
    m['read'] = bool(strong.sum() >= own / 3)
    return m


def main():
    src = sys.argv[1]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    rev = int(sys.argv[sys.argv.index('--rev') + 1]) if '--rev' in sys.argv else 1
    head_sha = sys.argv[sys.argv.index('--head') + 1] if '--head' in sys.argv else None
    if rev > 1 and not head_sha:
        raise SystemExit('ray sheet: --rev 2 on needs --head <sha>, the head whose build the stills are of')
    stem = 'ray-in-game' if rev == 1 else f'ray-in-game-rev{rev}'
    os.makedirs(out, exist_ok=True)
    n = named()
    records, twins, pages = [], {}, {}
    for which in ('with', 'without'):
        for f in sorted(glob.glob(os.path.join(src, which, '*.cells.json'))):
            d = json.load(open(f))
            pages.setdefault(which, {})[os.path.basename(f)[:-len('.cells.json')]] = d['page']
            for c in d['cells']:
                if which == 'with':
                    records.append(c)
                else:
                    twins[c['file']] = c
    seen = {}
    for c in records:
        t = twins.get(c['file'])
        if t is None:
            raise SystemExit(f"ray sheet: {c['file']} has no twin without the look")
        # 2. The page's own word, and the twin's.
        for k in ('step', 'tick', 'replaySha256', 'cut', 'stillSize'):
            if c[k] != t[k]:
                raise SystemExit(f"ray sheet: {c['file']}: the twin's {k} is {t[k]}, not {c[k]}")
        for who in (c, t):
            if who['screen'] not in ('hud', 'boss_bar', 'boss_warning'):
                raise SystemExit(f"ray sheet: {who['file']} was kept on the screen {who['screen']}")
            if who['stateEqual'] is None:
                raise SystemExit(f"ray sheet: {who['file']}: the page's state was not held against the ride")
        rgb = np.asarray(Image.open(os.path.join(src, 'with', c['file'])).convert('RGB'))
        bare = np.asarray(Image.open(os.path.join(src, 'without', c['file'])).convert('RGB'))
        c['_rgb'] = rgb
        # 1. No two cells equal; the cell differs from its twin.
        key = hashlib.sha256(rgb.tobytes()).hexdigest() + str(rgb.shape)
        if key in seen:
            raise SystemExit(f"ray sheet: {c['file']} and {seen[key]} are equal pixel for pixel")
        seen[key] = c['file']
        c['pixelsSha256'] = key[:64]
        c['twinPixelsSha256'] = hashlib.sha256(bare.tobytes()).hexdigest()
        diff = np.abs(rgb.astype(int) - bare.astype(int)).max(axis=2)
        c['differPx'] = int((diff > 0).sum())
        if c['differPx'] == 0:
            raise SystemExit(f"ray sheet: {c['file']} is its twin without the look, pixel for pixel")
        # 3. Each beam measured on the still.
        c['laidPx'] = int((diff > SEEN).sum())
        brighter = (diff > SEEN) & ~((bare.astype(int) - rgb.astype(int)).min(axis=2) > 0)
        c['laidNotDarkerPx'] = int(brighter.sum())
        c['measured'] = [read_beam(b, diff, brighter, n, c['col'] == 'after') for b in c['beams']]
        lum = 0.2126 * bare[..., 0] + 0.7152 * bare[..., 1] + 0.0722 * bare[..., 2]
        c['floorLight'] = float(np.median(lum))
    covered = {}
    for c in records:
        for m in c['measured']:
            covered.setdefault(c['window'], []).append(not m['read'])
    for window, flags in covered.items():
        print(f'ray sheet: {window}: {sum(flags)} of {len(flags)} beams faint or covered')
    reads = [(c, m) for c in records for m in c['measured'] if m['read']]
    kinds = {'the first step (kindling)': [x for x in reads if x[0]['col'] == 'first'], 'in its turn': [x for x in reads if x[0]['col'] in ('turn-a', 'turn-b')],
             'let go (closing)': [x for x in reads if x[0]['col'] == 'after']}
    offsets = {}
    for k, cs in kinds.items():
        if cs:
            off = [abs(m['offLinePx']) for _, m in cs]
            turn = [abs(m['turnOffDeg']) for _, m in cs]
            far = [m['farthestShare'] for _, m in cs]
            offsets[k] = {'beams': len(cs), 'worstOffLinePx': max(off), 'meanOffLinePx': float(np.mean(off)), 'worstTurnOffDeg': max(turn), 'meanTurnOffDeg': float(np.mean(turn)),
                          'farthestShareMost': max(far), 'farthestShareLeast': min(far)}
            print(f"ray sheet: {k}: {len(cs)} beams read; off the box's middle line: worst {max(off):.2f} px, mean {np.mean(off):.2f} px (0 wanted); turned against the box's way: worst {max(turn):.2f} deg, mean {np.mean(turn):.2f} deg (0 wanted); the farthest strong pixel at {min(far):.3f} to {max(far):.3f} of the box's length")
    for lv in sorted({c['level'] for c in records}):
        for w in sorted({c['window'] for c in records}):
            sw = [m['seenWidthShare'] for c, m in kinds['in its turn'] if c['level'] == lv and c['window'] == w and m.get('seenWidthShare') is not None and not c['marked']]
            if sw:
                print(f"ray sheet: the width seen in its turn, outside a mark, {lv} {w}: {min(sw):.2f} to {max(sw):.2f} of the box's width, the middle one {float(np.median(sw)):.2f} ({len(sw)} beams)")
    ahead = [m['aheadPx'] for c in records for m in c['measured']]
    print(f"ray sheet: pixels laid ahead of a box in its turn, more than {AHEAD_PX} px outside its edge: {sum(ahead)} in all, the most in one beam {max(ahead)} (0 wanted)")
    print(f"ray sheet: {len(records)} cells, none equal to another, each unlike its twin: the fewest pixels that differ {min(c['differPx'] for c in records)}")
    over = {w: f for w, f in covered.items() if sum(f) > len(f) / 10}
    if over:
        raise SystemExit(f"ray sheet: BROKEN: more than a tenth of the beams are faint or covered in {', '.join(over)}")

    leaves = []
    groups = {}
    for c in records:
        groups.setdefault((c['level'], c['window'], c['form']), []).append(c)
    for (level, window, form), cells in sorted(groups.items()):
        side = max(c['cut'][2] for c in cells)
        rows = [case for case in CASES if any(c['case'] == case for c in cells)]
        head, strip, gap = 264, 92, 6
        kept = any(c['replay'].endswith('-kept.json') for c in cells)
        W = len(COLS) * side + (len(COLS) - 1) * gap
        H = head + len(rows) * (strip + side) + (len(rows) - 1) * gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        title = f"DUSK KNIGHT  ·  {FORM_WORDS[form]} AS THE GAME DRAWS IT  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size"
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        lights = [c['floorLight'] for c in cells]
        lines = [
            ((f"The game's own built page, my head over main {main_sha} with the look's name off the list of looks that wait (a scratch, never pushed); the look is laid by code alone: no take, no picture of a pack; stills by the page's own call; seed 20261202; a ride of the rules with the Saint's Ray as the starting weapon" if rev == 1 else
              f"REV {rev}. The game's own built page of my head {head_sha} over main {main_sha}: THE LOOK HAS LEFT THE LIST OF LOOKS THAT WAIT and the game draws it, with two cures (the gold's outer band stronger: what is seen is what hits; the light behind the beam in six steps, not three). Laid by code alone: no take, no picture of a pack; stills by the page's own call; seed 20261202; a ride of the rules with the Saint's Ray as the starting weapon") + (", the knight under the contract's switch of a test (he is hurt and does not die)." if kept else "."), DIM),
            ("NOT IN THESE PICTURES: the wind-up's tell (a shape on the floor before a blow is danger's language: the painter lays nothing for it). THE TWIN, not shown: " + ("the same step in today's game, which draws a thin white stand-in box for the beam and for its tell." if rev == 1 else "the same step of the same ride on a scratch build, never pushed, in which the look's painter lays nothing. seen = how far across the rules' box the look's pixels reach over the middle of the beam's length, as a share of the box's width (1 wanted)."), DIM),
            (f"Every cell is the window's own pixels about the knight, as wide as the beam's whole reach about him, at no other scale; the leaf is a JPG for its size limit, the cells' own pixels are held by sha256 in {stem}.measures.json. The floor's light in these cells without the look (median, 0 to 255): {min(lights):.0f} to {max(lights):.0f}.", DIM),
            ("A row is ONE sweep at four of its steps. Over each cell: the step and world tick the page stood at; how much of its circle the beam has turned; the bodies its box touches and those inside its reach; the foe's mark it crosses; and what the STILL ITSELF measures against its twin, the same step drawn without the look, a beam a line:", DIM),
            (f"laid = pixels the look changes by more than {SEEN} of 255;  off line / turn = the strong pixels' middle against the middle line of the box the rules list, and the line through the knight's end that fits them against the box's way (0 wanted);  far = the farthest strong pixel along the box (1 = its far end);  ahead = pixels laid ahead of the box in its turn (0 wanted).", DIM),
            (PARTNER, INK),
        ]
        for li, (t, ink) in enumerate(lines):
            dr.text((16, 62 + li * 32), t, font=fit_text(dr, t, FONT, 22, W - 32), fill=ink)
        for ri, case in enumerate(rows):
            line = sorted([c for c in cells if c['case'] == case], key=lambda c: c['n'])
            y = head + ri * (strip + side + gap)
            for c in line:
                x = COLS.index(c['col']) * (side + gap)
                if c['col'] == 'first':
                    what = 'the 1st step (kindling)'
                elif c['col'] == 'after':
                    what = 'let go, 3 steps after its last (closing)'
                else:
                    what = f"{c['turned'] * 100:.0f} % of its circle turned"
                l1 = f"{'BASE' if form == 'base' else 'EVOLVED'} · {CASE_WORDS[case]} · {what}"
                marks = ', '.join(sorted({m[0] for b in c['beams'] for m in b['marks']}))
                l2 = f"step {c['step']}, tick {c['tick']} · rank {c['rank']} · {c['pxPerL']:.1f} px a L · bodies touched {c['touched']}, in reach {c['inReach']}" + (f" · across the mark of {marks}" if marks else '')
                dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, side - 12), fill=INK)
                dr.text((x + 6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, side - 12), fill=DIM)
                for bi, m in enumerate(c['measured']):
                    who = f"beam {bi + 1}: " if len(c['measured']) > 1 else ''
                    if m['read']:
                        l3 = f"MEASURED: {who}{m['laidInBoxWidenedPx']} px laid; off line {m['offLinePx']:+.1f} px, turn {m['turnOffDeg']:+.2f} deg, far {m['farthestShare']:.2f}, ahead {m['aheadPx']} px" + (f", seen {m['seenWidthShare']:.2f} of the box's width" if rev > 1 and m.get('seenWidthShare') is not None and c['col'] in ('turn-a', 'turn-b') else '')
                    elif 'offLinePx' in m:
                        l3 = f"MEASURED: {who}FAINT OR COVERED, not read for the place: raw off line {m['offLinePx']:+.1f} px, turn {m['turnOffDeg']:+.2f} deg from {m['strongPx']} of {m['coreOwnPx']:.0f} px; ahead {m['aheadPx']} px"
                    else:
                        l3 = f"MEASURED: {who}FAINT OR COVERED, not read for the place: no pixel laid about the box ({c['laidPx']} px laid in the cell)"
                    dr.text((x + 6, y + 46 + bi * 21), l3, font=fit_text(dr, l3, FONT, 15, side - 12), fill=INK if m['read'] else WARN)
                im.paste(Image.fromarray(c['_rgb']), (x, y + strip))
        what = f"{FORM_NAME[form]} in the game{'' if rev == 1 else f', rev {rev}'}, {FLOOR_NAME[level]}, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}"
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - {what} - main {main_sha} - {W}x{H}.jpg"
        os.replace(tmp, os.path.join(out, name))
        back = Image.open(os.path.join(out, name))
        if back.size != (W, H):
            raise SystemExit(f'ray sheet: {name} is {back.size}, not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'cells': len(cells), 'level': level, 'window': window, 'form': form,
                       'floorLight': [min(lights), max(lights)]})
        print(f"ray sheet: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(cells)} cells")
    for c in records:
        del c['_rgb']
    json.dump({'main': main_sha, 'pages': pages, 'partner': PARTNER, 'named': n, 'seen': SEEN, 'wide': WIDE, 'aheadPx': AHEAD_PX, 'leaves': leaves,
               'covered': {w: [sum(f), len(f)] for w, f in covered.items()}, 'offsets': offsets, 'aheadPxInAll': sum(ahead), 'aheadPxMostInOneBeam': max(ahead),
               'fewestPxUnlikeTheTwin': min(c['differPx'] for c in records), 'cells': records}, open(os.path.join(out, f'{stem}.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
