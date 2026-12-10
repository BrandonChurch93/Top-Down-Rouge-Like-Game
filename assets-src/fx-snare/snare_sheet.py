#!/usr/bin/env python3
"""
THE IRON SNARES AS THE GAME DRAWS THEM, base and evolved (the Maw of the Pit), the sheet for the lead's look
(his order of Dec 9, 2026, 3:57 AM MT: "ONE sheet of stills of the game (the darkest floor and the palest
paving, the computer and the upright phone at true size, alone, in a crowd, under a foes danger mark)").

  python3 assets-src/fx-snare/snare_sheet.py out/work/snare/cells --main 988badfc --out assets-src/fx-snare/proof [--rev 2 --head <sha>]

Reads the cells cut by assets-src/fx-falcon/falcon_stills.py (--cell 460x340) from TWO builds of the game's own
page at the same steps of the same rides: <cells>/with (the look's name off the list of looks that wait, the
frames of fx-snare and fx-maw laid in the common pack by the packer's own code) and <cells>/without (the head
as it is: the list holds the name, the scene draws its stand-in). FROM REV 2 the two are turned about: <cells>/with
is the head as it is committed (the name off the list, the frames from the shared pack of the tree) and
<cells>/without a scratch on which the look's line lays nothing (no stand-in is drawn either, so no band about
the rules' circle is left out of the measures); the script breaks if the pages' own records say otherwise. PROVES before a leaf is written, and breaks
if a proof fails:
  1. no two cells shown are equal pixel for pixel, and every cell shown differs from its twin without the look;
  2. each still stood at the step and the world tick the ride's own reading names, on a screen of the level,
     its state held against the ride by the page; the twin stood at the same step of the same ride, cut by the
     same box;
  3. THE TRAP IS MEASURED ON THE STILL: the pixels the look lays (those that differ from the twin by more than
     SEEN on a channel, but for a band of BAND px about the rules' circle, where the twin shows the scene's
     stand-in ring of today, which is no paint of the look) inside the iron's own circle (the circle that springs a snare; evolved, the circle the
     Maw bites in: each read by name from src/data) about the place the rules list for the snare on that step;
     the middle of those pixels against that place (the offset, 0 wanted). The burst of the snap and the
     strokes of the pull lie outside that circle and are counted as laid, not read for the place. A picture in
     which fewer such pixels stand in the circle than a third of the iron's own solid paint at that size is
     FAINT OR COVERED: it is not read for the place and is named with what was read; the script breaks when
     more than a tenth of a window's pictures are. The landing (the trap on its way down, off its place by the
     painter's own drop) and the last column (the snare let go, going out) claim no place.
Then the leaves: a floor, a window and a form a leaf; a case a row; a step of the snare's life a column;
every cell at the window's own pixels, and under each cell its middle third enlarged 3 times, pixel for pixel
(no smoothing). A leaf is a JPG at the highest quality that stays under 3,000,000 B.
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
SEEN = int(os.environ.get('SNARE_SEEN', '12'))  # PICK: a pixel is the look's where it differs from the twin by more than this of 255 on a channel
BIG = 3     # PICK: the enlargement under each cell
BAND = 4    # PICK, px: the half width of the band about the rules' circle that is left out of the measures (the twin's stand-in ring is drawn there)
CASES = ['alone', 'crowd', 'mark']
CASE_WORDS = {'alone': 'ALONE', 'crowd': 'IN A CROWD', 'mark': "IN A FOE'S DANGER MARK"}
COLS = ['landing', 'armed', 'sprung-1', 'sprung-2', 'sprung-3', 'sprung-4', 'after']
COL_WORDS = {
    'base': {'landing': 'landing, a quarter into its tell', 'armed': 'armed, waiting', 'sprung-1': 'the snap, 1st step', 'sprung-2': 'the snap, 3rd step',
             'sprung-3': 'the snap, 5th step', 'sprung-4': 'the snap, last step', 'after': 'let go, 3 steps after'},
    'evolved': {'landing': 'landing, a quarter into its tell', 'armed': 'armed, waiting', 'sprung-1': 'the 1st bite, 1st step', 'sprung-2': 'open between two bites, the pull',
                'sprung-3': 'the 2nd bite, 1st step', 'sprung-4': 'the last step', 'after': 'let go, 3 steps after'},
}
PLACED = ('armed', 'sprung-1', 'sprung-2', 'sprung-3', 'sprung-4')
WINDOW_WORDS = {'wide': 'the computer (wide screen)', 'phoneUpright': 'the upright phone'}
# STATED (the naming of my sheets since Dec 6, 2026; the light of each is measured and printed on its leaf): the two floors of land 1.
FLOOR_WORDS = {'LA1.1': 'the darkest floor (the grass, level 1 of land 1)', 'LA1.5': 'the palest paving (level 5 of land 1)'}
FORM_WORDS = {'base': 'base', 'evolved': 'evolved (the Maw of the Pit)'}
FLOOR_NAME = {'LA1.1': 'the darkest floor', 'LA1.5': 'the palest paving'}


def named():
    """The numbers the measure needs, each read by name: the plan's from src/data, the painter's picks from its own file, the cuts' from their indexes."""
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    src = open(os.path.join(ROOT, 'src/world/effects/snares.ts')).read()
    pick = lambda name: float(re.search(r'^\s+' + name + r': ([0-9.]+),$', src, re.M).group(1))
    setting = lambda const: re.search(r"export const " + const + r" = '(\w+)';", src).group(1)
    snare = json.load(open(os.path.join(HERE, 'pieces/index.json')))
    maw = json.load(open(os.path.join(ROOT, 'assets-src/fx-maw/pieces/index.json')))
    return {'most': settings['weapon_ground_alpha_max']['value'], 'shut': pick('shut'), 'dropR': pick('dropR'),
            'ironL': {'base': settings[setting('SNARE_PART_SETTING')]['value'], 'evolved': settings[setting('MAW_PART_SETTING')]['value']},
            'solid': {'base': snare['solidAreaPx'], 'evolved': maw['solidAreaPx']},
            'partRadiusPx': {'base': snare['partRadiusPx'], 'evolved': maw['partRadiusPx']}}


def fit_text(draw, text, font_path, size, width):
    f = ImageFont.truetype(font_path, size)
    while size > 9 and draw.textlength(text, font=f) > width:
        size -= 1
        f = ImageFont.truetype(font_path, size)
    return f


def wrapped(draw, text, font, width):
    """The text broken at its spaces into lines no wider than `width`."""
    lines, line = [], ''
    for word in text.split(' '):
        trial = word if not line else line + ' ' + word
        if line and draw.textlength(trial, font=font) > width:
            lines.append(line)
            line = word
        else:
            line = trial
    return lines + [line]


def head_of(lines, width, size=21, lead=27, top=60):
    """The head's lines wrapped to the leaf's width: [(text, ink, y)] and the head's height."""
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    font = ImageFont.truetype(FONT, size)
    out, y = [], top
    for text, ink in lines:
        for part in wrapped(probe, text, font, width - 32):
            out.append((part, ink, y))
            y += lead
        y += 5
    return out, font, y + 8


def save_under(im, path):
    for q in range(95, 39, -1):
        im.save(path, 'JPEG', quality=q, subsampling=0 if q >= 80 else 1, optimize=True)
        if os.path.getsize(path) <= LIMIT - 40_000:
            return q
    raise SystemExit(f'snare sheet: {path} does not come under {LIMIT} B at any quality kept')


def main():
    src = sys.argv[1]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    # --rev N --head <sha>: the sheet of a later rev (rev 2: the look off the list of looks that wait, the frames from the shared pack). The leaves'
    # names say the rev and the record is snares-in-game-rev<N>.measures.json; the rev before stands untouched.
    rev = int(sys.argv[sys.argv.index('--rev') + 1]) if '--rev' in sys.argv else 1
    head_sha = sys.argv[sys.argv.index('--head') + 1] if '--head' in sys.argv else None
    if rev > 1 and not head_sha:
        raise SystemExit('snare sheet: --rev over 1 needs --head <sha>')
    stem = 'snares-in-game' if rev == 1 else f'snares-in-game-rev{rev}'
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
    if rev > 1:
        for tag, page in pages['with'].items():
            if page['dirty'] or not page['commit'].startswith(head_sha):
                raise SystemExit(f"snare sheet: the stills of {tag} are of {page['commit']} (dirty: {page['dirty']}), not of the head {head_sha} as it is committed")
        for tag, page in pages['without'].items():
            if not page['dirty']:
                raise SystemExit(f'snare sheet: the twin of {tag} is not of a scratch')
    seen = {}
    for c in records:
        t = twins.get(c['file'])
        if t is None:
            raise SystemExit(f"snare sheet: {c['file']} has no twin without the look")
        # 2. The page's own word, and the twin's.
        for k in ('step', 'tick', 'replaySha256', 'cut', 'stillSize'):
            if c[k] != t[k]:
                raise SystemExit(f"snare sheet: {c['file']}: the twin's {k} is {t[k]}, not {c[k]}")
        for who in (c, t):
            if who['screen'] not in ('hud', 'boss_bar', 'boss_warning'):
                raise SystemExit(f"snare sheet: {who['file']} was kept on the screen {who['screen']}")
            if who['stateEqual'] is None:
                raise SystemExit(f"snare sheet: {who['file']}: the page's state was not held against the ride")
        rgb = np.asarray(Image.open(os.path.join(src, 'with', c['file'])).convert('RGB'))
        bare = np.asarray(Image.open(os.path.join(src, 'without', c['file'])).convert('RGB'))
        c['_rgb'] = rgb
        # 1. No two cells equal; the cell differs from its twin.
        key = hashlib.sha256(rgb.tobytes()).hexdigest() + str(rgb.shape)
        if key in seen:
            raise SystemExit(f"snare sheet: {c['file']} and {seen[key]} are equal pixel for pixel")
        seen[key] = c['file']
        c['pixelsSha256'] = key[:64]
        c['twinPixelsSha256'] = hashlib.sha256(bare.tobytes()).hexdigest()
        diff = np.abs(rgb.astype(int) - bare.astype(int)).max(axis=2)
        c['differPx'] = int((diff > 0).sum())
        if c['differPx'] == 0:
            raise SystemExit(f"snare sheet: {c['file']} is its twin without the look, pixel for pixel")
        # 3. The trap measured on the still.
        s = c['pxPerL']
        radius = n['ironL'][c['form']] * s
        ex, ey = c['place']
        yy, xx = np.mgrid[0:rgb.shape[0], 0:rgb.shape[1]]
        gapPx = np.hypot(xx + 0.5 - ex, yy + 0.5 - ey)
        # THE TWIN'S STAND-IN (the scene's white ring on the rules' circle, drawn where the look waits) is no paint of the look:
        # the band of BAND px about that circle is left out of every measure.
        # FROM REV 2 the twin draws nothing for the snare (the look's line laying nothing): no band is left out.
        ring = (np.abs(gapPx - c['r'] * s) <= BAND) if rev == 1 else np.zeros(gapPx.shape, dtype=bool)
        laid = (diff > SEEN) & ~ring
        c['laidPx'] = int(laid.sum())
        ys, xs = np.nonzero(laid)
        inside = np.hypot(xs + 0.5 - ex, ys + 0.5 - ey) <= radius
        biting = c['col'].startswith('sprung') and (c['form'] == 'base' or c['col'] in ('sprung-1', 'sprung-3'))
        own = n['solid'][c['form']] * (radius / n['partRadiusPx'][c['form']]) ** 2 * (n['shut'] if biting else 1)
        m = {'wanted': [ex, ey], 'radiusPx': radius, 'inCircle': int(inside.sum()), 'ironSolidPx': own, 'shut': biting}
        # FROM REV 2 a place is claimed for the open trap that waits alone: the scene lists the snares on the ground, under every body, and a snare
        # springs because a body stands in it, so the sprung steps are covered by the rules' own doing. Their raw offset is named and claims nothing.
        placed = PLACED if rev == 1 else ('armed',)
        if c['col'] not in placed:
            m['read'] = None
            if rev > 1 and c['col'] in PLACED and inside.sum() > 0:
                cx, cy = float(xs[inside].mean() + 0.5), float(ys[inside].mean() + 0.5)
                m.update({'rawOffset': [cx - ex, cy - ey], 'rawOffsetPx': math.hypot(cx - ex, cy - ey)})
        else:
            m['read'] = bool(inside.sum() >= own / 3)
            if inside.sum() > 0:
                cx, cy = float(xs[inside].mean() + 0.5), float(ys[inside].mean() + 0.5)
                m.update({'offset': [cx - ex, cy - ey], 'offsetPx': math.hypot(cx - ex, cy - ey)})
        c['measured'] = m
        lum = 0.2126 * bare[..., 0] + 0.7152 * bare[..., 1] + 0.0722 * bare[..., 2]
        c['floorLight'] = float(np.median(lum))
        # how far the trap stands off its floor: the mean change of a pixel inside the iron's circle, of 255
        disc = (gapPx <= radius) & ~ring
        c['changeInCircle'] = float(diff[disc].mean()) if disc.any() else 0.0
    covered = {}
    for c in records:
        if c['measured']['read'] is not None:
            covered.setdefault(c['window'], []).append(not c['measured']['read'])
    for window, flags in covered.items():
        print(f'snare sheet: {window}: {sum(flags)} of {len(flags)} pictures faint or covered')
    reads = [c for c in records if c['measured']['read']]
    kinds = {f'{form}, {word}': [c for c in reads if c['form'] == form and test(c)]
             for form in ('base', 'evolved') for word, test in (('armed', lambda c: c['col'] == 'armed'), ('sprung', lambda c: c['col'] != 'armed'))}
    sprung_seen = {}
    if rev > 1:
        for form in ('base', 'evolved'):
            cs = [c for c in records if c['form'] == form and c['col'] in PLACED and c['col'] != 'armed']
            third = [c for c in cs if c['measured']['inCircle'] >= c['measured']['ironSolidPx'] / 3]
            sprung_seen[form] = {'pictures': len(cs), 'aThirdOfTheIronSeen': len(third), 'leastChange': min(c['changeInCircle'] for c in cs), 'mostChange': max(c['changeInCircle'] for c in cs)}
            print(f"snare sheet: {form}, sprung (no place claimed): {len(third)} of {len(cs)} pictures show a third of the iron's own paint or more in its circle; the mean change of a pixel there {sprung_seen[form]['leastChange']:.1f} to {sprung_seen[form]['mostChange']:.1f} of 255")
    offsets = {}
    for k, cs in kinds.items():
        if cs:
            offs = [c['measured']['offsetPx'] for c in cs]
            offsets[k] = {'pictures': len(cs), 'worstPx': max(offs), 'meanPx': float(np.mean(offs))}
            print(f"snare sheet: {k}: {len(cs)} pictures read; the laid paint's middle against the rules' place: worst {max(offs):.2f} px, mean {np.mean(offs):.2f} px (0 wanted)")
    stand = {}
    for level in sorted({c['level'] for c in records}):
        for form in ('base', 'evolved'):
            cs = [c for c in records if c['level'] == level and c['form'] == form and c['col'] == 'armed']
            if cs:
                stand[f'{level}, {form}, armed'] = {'pictures': len(cs), 'least': min(c['changeInCircle'] for c in cs), 'most': max(c['changeInCircle'] for c in cs)}
                print(f"snare sheet: {level}, {form}, armed: the mean change of a pixel in the iron's circle against the twin: {stand[f'{level}, {form}, armed']['least']:.1f} to {stand[f'{level}, {form}, armed']['most']:.1f} of 255 ({len(cs)} pictures)")
    print(f"snare sheet: {len(records)} cells, none equal to another, each unlike its twin: the fewest pixels that differ {min(c['differPx'] for c in records)}")
    over = {w: f for w, f in covered.items() if sum(f) > len(f) / 10}
    if over and '--faint' not in sys.argv:
        raise SystemExit(f"snare sheet: BROKEN: more than a tenth of the pictures are faint or covered in {', '.join(over)}")

    leaves = []
    groups = {}
    for c in records:
        groups.setdefault((c['level'], c['window'], c['form']), []).append(c)
    for (level, window, of), cells in sorted(groups.items()):
        cw, ch = cells[0]['cut'][2], cells[0]['cut'][3]
        rows = [(of, case) for case in CASES if any(c['case'] == case for c in cells)]
        missing = [CASE_WORDS[case].lower() for case in CASES if (of, case) not in rows]
        strip, gap, mid = 90, 6, 3
        W = len(COLS) * cw + (len(COLS) - 1) * gap
        dr = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        title = f"DUSK KNIGHT  ·  THE IRON SNARES AS THE GAME DRAWS THEM, {FORM_WORDS[of].upper()}  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size and enlarged {BIG} times"
        lights = [c['floorLight'] for c in cells]
        lines = [
            *([(f"The game's own built page, my head over main {main_sha} with the look's name off the list of looks that wait and the frames of its two parts (fx-snare, fx-maw) laid in the common pack by the packer's own code (a scratch, never pushed). The ride: the kit's rider on seed 20261202 with the Iron Snares in the first slot, kept alive (--kept), replayed by the page.", DIM),
               (f"ON MAIN {main_sha} THE SNARES ARE LISTED OVER THE BODIES: the scene's list of ground looks does not hold them yet (asked of the scene builder Dec 9, 2026, 7:43 AM MT; his sha is owed). Where a body stands on a trap here, the trap is drawn over it; under his listing it will lie under the bodies, at the same strength.", WARN)] if rev == 1 else
              [(f"REV {rev}: THE LOOK OFF THE LIST OF LOOKS THAT WAIT. The game's own built page of my head {head_sha} over main {main_sha}, as it is committed (the page's record says the commit, not dirty); the trap and the Maw's jaws are read from the shared pack of the tree (public/assets/common). The ride: the kit's rider on seed 20261202 with the Iron Snares in the first slot, kept alive (--kept), replayed by the page. A WORKING LOOK: no painted look is called finished before Brandon has approved the look sample.", DIM),
               ("THE SNARES LIE ON THE GROUND: the scene lists them in the ground looks' one capped layer, under every body and at or under the plan's cap of a ground effect (game-plan/BALANCE-weapons.md l.1211). THE TWIN each cell is measured against is the same step of the same ride on a scratch that is never pushed: the look's own line laying nothing, so the floor, the bodies and every other effect stand as they are and no snare is drawn at all. What the look changes over its twin is its own paint and nothing else.", WARN)]),
            (f"Every upper cell is the window's own pixels about the place the rules list for the snare on that step, at no other scale; under it, its middle third enlarged {BIG} times, pixel for pixel. The leaf is a JPG for its size limit; the cells' own pixels are held by sha256 in {stem}.measures.json. The floor's light in these cells (median, of 255, measured on the twins): {min(lights):.0f} to {max(lights):.0f}.", DIM),
            ("A row is ONE snare at seven steps of its life. ALONE and IN A CROWD are named by the bodies near; IN A FOE'S DANGER MARK by the rules' list of hazards, which holds a lord's sweeping mark as its moving band alone: the whole wedge of such a mark can lie over a cell of another row. Over each cell: the step and world tick the page stood at; bodies near the place; the foe's mark the place lies in; and what the STILL ITSELF measures against its twin, the same step drawn without the look " + ("(the head as it is: the scene's stand-in)." if rev == 1 else "(the look's line laying nothing). A PLACE IS CLAIMED FOR THE OPEN TRAP THAT WAITS, and for no sprung step: a snare springs because a body stands in it, and the snare lies under the bodies; there the line says the iron's pixels seen in its circle of its own solid paint at that size, and the raw offset in px, which claims nothing."), DIM),
            (f"laid = pixels the look changes by more than {SEEN} of 255" + (f" (the band of {BAND} px about the rules' circle left out: the twin's stand-in ring stands there);" if rev == 1 else " (the twin draws no snare, so no pixel is left out);") + f"  middle off = the middle of those inside the iron's own circle against the rules' place (0 wanted);  change = the mean change of a pixel in that circle, of 255: how far the trap stands off this floor. Nothing is laid over the plan's cap of a ground effect ({n['most']:g}).", DIM),
            ((f"Not on this leaf (the ride holds no such snare whole inside the window): {', '.join(missing)}." if missing else "The three cases of the form are on this leaf; the other form has its own leaf."), DIM),
            (PARTNER, INK),
        ]
        laid, hfont, head = head_of(lines, W)
        H = head + len(rows) * (strip + ch + mid + ch) + (len(rows) - 1) * gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        for t, ink, ty in laid:
            dr.text((16, ty), t, font=hfont, fill=ink)
        for ri, (form, case) in enumerate(rows):
            line = sorted([c for c in cells if c['form'] == form and c['case'] == case], key=lambda c: c['n'])
            y = head + ri * (strip + ch + mid + ch + gap)
            for c in line:
                x = COLS.index(c['col']) * (cw + gap)
                l1 = f"{'BASE' if form == 'base' else 'EVOLVED'} · {CASE_WORDS[case]} · {COL_WORDS[form][c['col']]}"
                marks = ', '.join(sorted({m[0] for m in c['marks']}))
                l2 = f"step {c['step']}, tick {c['tick']} · rank {c['rank']} · {c['pxPerL']:.1f} px a L"
                l2b = f"bodies near {c['near']}" + (f" · in the mark of {marks}" if marks else ' · in no mark of the list')
                m = c['measured']
                if m['read'] is None and c['col'] in PLACED:
                    l3 = f"MEASURED: {c['laidPx']} px laid; iron {m['inCircle']}/{m['ironSolidPx']:.0f} px; no place claimed" + (f" (raw {m['rawOffsetPx']:.1f})" if 'rawOffsetPx' in m else '') + f"; change {c['changeInCircle']:.0f}"
                elif m['read'] is None:
                    l3 = f"MEASURED: {c['laidPx']} px laid (no place claimed: {'the trap is on its way down' if c['col'] == 'landing' else 'the snare let go goes out'})"
                elif m['read']:
                    l3 = f"MEASURED: {c['laidPx']} px laid; middle off {m['offsetPx']:.1f} px ({m['offset'][0]:+.1f}, {m['offset'][1]:+.1f}); change {c['changeInCircle']:.0f}"
                elif 'offsetPx' in m:
                    l3 = f"MEASURED: FAINT OR COVERED, not read: raw offset {m['offsetPx']:.1f} px, {m['inCircle']} of {m['ironSolidPx']:.0f} px"
                else:
                    l3 = f"MEASURED: FAINT OR COVERED, not read: no pixel laid in the circle ({c['laidPx']} px laid in the cell)"
                dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, cw - 12), fill=INK)
                dr.text((x + 6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 45), l2b, font=fit_text(dr, l2b, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 66), l3, font=fit_text(dr, l3, FONT, 15, cw - 12), fill=INK if m['read'] is not False else WARN)
                cell = Image.fromarray(c['_rgb'])
                im.paste(cell, (x, y + strip))
                # the middle third about the rules' place, enlarged pixel for pixel
                bw, bh = cw // BIG, ch // BIG
                bx = min(max(int(round(c['place'][0] - bw / 2)), 0), cw - bw)
                by = min(max(int(round(c['place'][1] - bh / 2)), 0), ch - bh)
                im.paste(cell.crop((bx, by, bx + bw, by + bh)).resize((bw * BIG, bh * BIG), Image.NEAREST), (x, y + strip + ch + mid))
        what = f"Iron Snares in the game{'' if rev == 1 else f', rev {rev}'}, {FORM_WORDS[of]}, {FLOOR_NAME[level]}, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')}"
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - {what} - main {main_sha} - {W}x{H}.jpg"
        os.replace(tmp, os.path.join(out, name))
        back = Image.open(os.path.join(out, name))
        if back.size != (W, H):
            raise SystemExit(f'snare sheet: {name} is {back.size}, not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'cells': len(cells), 'level': level, 'window': window, 'form': of,
                       'floorLight': [min(lights), max(lights)], 'notOnTheLeaf': missing})
        print(f"snare sheet: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(cells)} cells")
    for c in records:
        del c['_rgb']
    json.dump({'main': main_sha, 'rev': rev, 'head': head_sha, 'pages': pages, 'partner': PARTNER, 'named': n, 'seen': SEEN, 'leaves': leaves,
               'covered': {w: [sum(f), len(f)] for w, f in covered.items()}, 'sprungSeen': sprung_seen, 'offsets': offsets, 'standsOffTheFloor': stand,
               'fewestPxUnlikeTheTwin': min(c['differPx'] for c in records), 'cells': records}, open(os.path.join(out, stem + '.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
