#!/usr/bin/env python3
"""
THE CATHEDRAL OF DAWN AS THE GAME DRAWS IT, the sheet for the lead's look (his order of Dec 9, 2026, 3:57 AM MT: "ONE
sheet of stills of the game (the darkest floor and the palest paving, the computer and the upright phone at true
size, alone, in a crowd, under a foes danger mark)").

  python3 assets-src/fx-cathedral/cathedral_sheet.py out/work/cathedral/cells --main 988badfc --out assets-src/fx-cathedral/proof [--rev 2 --head <sha>]

Reads the cells cut by assets-src/fx-falcon/falcon_stills.py (the moments: cathedral_moments.py) from TWO builds of
the game's own page at the same steps of the same rides: <cells>/with (the look's name off the list of looks that
wait, the one frame of fx-cathedral laid in the common pack by the packer's own code) and <cells>/bare (THE TWIN:
the same build with one line set in each of the look's two painters so that they lay nothing: the floor, the bodies
and every other paint as in the first, and no smoke and no beam). FROM REV 2 <cells>/with is the head as it is
committed (the name off the list, the frame read from the shared pack of the tree) and the twin a scratch of that
head with the same lines; the script breaks if the pages' own records say otherwise.
PROVES before a leaf is written, and breaks if a proof fails:
  1. no two cells shown are equal pixel for pixel, and every cell shown differs from its twin without the look;
  2. each still stood at the step and the world tick the ride's own reading names, on a screen of the level, its
     state held against the ride by the page; the twin stood at the same step of the same ride, cut by the same box;
  3. THE SMOKE IS MEASURED ON THE STILL. laid = the pixels that differ from the twin by more than SEEN on a
     channel. The cut's own picture of the smoke (pieces/smoke.png, its alpha), turned as the painter turns it at
     the page's moment of the still (a world that stands is drawn at the END of its last tick: the tick and one,
     src/scenes/level/view.ts l.882 to l.887) and sized for the rules' radius at the still's scale, is laid over
     what the look changed of the still (the difference from the twin) at every whole pixel within REACH px of
     the rules' place; there at every turn within TURNS degrees of the moment's in steps of HALF A TICK'S TURN,
     and at the best of them at every size from 1 - SIZES to 1 + SIZES of the rules' radius in steps of
     SIZE_STEP; the place, the size and the turn at which the change follows
     the picture best (the correlation of the two inside the rules' circle, the beams' boxes left out) are THE
     MEASURED PLACE, SIZE AND TURN: the offset in px (0 wanted), the size as a share of the rules' radius (1
     wanted), the turn's offset in degrees (0 wanted). A still on which the best fit is under FIT is COVERED OR
     FAINT: it is not read for the place and is named with its raw offset; the script breaks when more than a
     tenth of a window's pictures are. A still a little after a blow that took hp may stand off the rules' place
     by the camera's shake (the build team's; the twin is shaken alike): there the smoke is looked for as far as
     the shake reaches, the shift is named, and every other place of the still is read by it.
  4. NOTHING OF THE LOOK LIES WHERE THE RULES DO NOT PUT IT: outside = the laid pixels outside the smoke's circle
     and the six boxes of the flash (GRACE px about each) (0 wanted; the script breaks on any). On the tick
     BEFORE the flash the boxes are tells and are not among the places: a pixel of a tell would be outside.
  5. THE BEAMS ARE MEASURED ON THE STILL, each of the six in its own box outside the smoke's circle: the middle
     line of its light against the box's own (the offset across in px and the angle in degrees, 0 wanted), how
     far it reaches as a share of the box's length (it falls to nothing at the tip), its width over the middle of
     its length as a share of the box's (1 wanted on the flash). On the ticks after the flash: its light as a
     share of the flash's, and its width; the script breaks unless both fall from the flash to the first tick
     shown after it and on to the next.
Then the leaves: a floor and a window a leaf; a case a row; the four steps of one flash a row; every cell at the
window's own pixels. And one leaf of the smoke close (enlarged, said so on it). A leaf is a JPG at the highest
quality that stays under 3,000,000 B.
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
sys.path.insert(0, os.path.join(ROOT, 'assets-src/fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, LIMIT, PARTNER, WARN, FLOOR_NAME, FLOOR_WORDS, WINDOW_WORDS, fit_text, head_of  # noqa: E402

SEEN = 6           # PICK: a pixel is the look's where it differs from the twin by more than this of 255 on a channel
REACH = 6          # PICK, px: the smoke's picture is tried this far from the rules' place each way
SIZES = 0.12       # PICK: ... and from this share under the rules' radius to this share over it
SIZE_STEP = 0.02
TURNS = 6          # PICK, degrees: ... and this far from the moment's turn each way, in steps of half a tick's turn (four ticks each way)
DRAWN_AT = 1       # a still is drawn at the end of its last tick: the page's moment is the tick and this (src/scenes/level/view.ts l.882 to l.887: `now` = the tick + the share, the whole share where the world stands)
FIT = 0.35         # PICK: under this correlation the smoke is covered or faint and is not read
GRACE = 2          # PICK, px, about every region the look may lie in
SHAKEN = 3         # PICK: a still within this many of the camera's shake decay times (camera_shake_decay_s, by name) after the knight's hp fell may stand off the rules' place by the camera's shake
OFF = 1.5          # PICK, px: a still further than this off the rules' place is a shaken one, or the script breaks
MIDDLE = (0.4, 0.8)  # PICK: a beam's width is read over this share of its length
BIG = 2            # PICK: the enlargement of the close leaf
CLOSE = 2.6        # PICK: the close cut's side in radii of the smoke
CASES = ['alone', 'crowd', 'mark']
CASE_WORDS = {'alone': 'ALONE', 'crowd': 'IN A CROWD', 'mark': "THE KNIGHT IN A FOE'S DANGER MARK"}
COL_WORDS = {'before': 'the tick before the flash: the smoke alone', 'flash': "THE FLASH'S ONE TICK: the six beams", 'plus-2': 'two ticks after: cut off', 'plus-4': 'four ticks after'}


def named():
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    index = json.load(open(os.path.join(HERE, 'pieces/index.json')))
    src = open(os.path.join(ROOT, 'src/world/effects/cathedral.ts')).read()
    pick = lambda name: float(re.search(rf'^  {name}: ([0-9.]+),$', src, re.M).group(1))
    kinds = open(os.path.join(ROOT, 'src/scenes/level/kinds.ts')).read()
    kept_s = float(re.search(r'^export const SHAPE_KEPT_S = ([0-9.]+);$', kinds, re.M).group(1))
    hz = settings['sim_step_hz']['value']
    return {'keptTicks': (round(kept_s * 1000) * hz + 999) // 1000,   # src/sim/contract/ticks.ts, ticksAtRate
            'turnTicks': int(round(settings['f_cathedral_tick_s']['value'] * hz)) * int(pick('ticksATurn')), 'rimPx': index['smoke']['rimPx'],
            'leaves': pick('leaves'), 'closeTo': pick('closeTo'), 'cap': settings['weapon_ground_alpha_max']['value'], 'inMark': settings['effect_in_mark_alpha']['value'], 'hz': hz,
            'shakeTicks': math.ceil(SHAKEN * settings['camera_shake_decay_s']['value'] * hz), 'shakeMaxL': settings['camera_shake_max_L']['value']}


def save_under(im, path):
    for q in range(95, 39, -1):
        im.save(path, 'JPEG', quality=q, subsampling=0 if q >= 80 else 1, optimize=True)
        if os.path.getsize(path) <= LIMIT - 40_000:
            return q
    raise SystemExit(f'cathedral sheet: {path} does not come under {LIMIT} B at any quality kept')


def load(src, which):
    cells, pages = [], {}
    for f in sorted(glob.glob(os.path.join(src, which, '*.cells.json'))):
        d = json.load(open(f))
        pages[os.path.basename(f)[:-len('.cells.json')]] = d['page']
        for c in d['cells']:
            c['_dir'] = os.path.join(src, which)
            cells.append(c)
    return cells, pages


_HITS = {}


def hit_before(c, ticks):
    """The last tick at or before the cell's, and no more than `ticks` before it, on which the knight's hp fell (the ride's own scan), or None."""
    scan = c['replay'][:-len('.json')] + '.scan.json'
    if scan not in _HITS:
        falls, prev = [], None
        for l in json.load(open(os.path.join(ROOT, scan)))['lines']:
            if prev is not None and l['hp'] < prev:
                falls.append(l['tick'])
            prev = l['hp']
        _HITS[scan] = falls
    near = [t for t in _HITS[scan] if c['tick'] - ticks <= t <= c['tick']]
    return near[-1] if near else None


def template(alpha_png, turn_deg, radius_px, rim_px):
    """The smoke's alpha (0 to 1), turned `turn_deg` the way the page turns it (clockwise on the screen: its y axis points down) and sized so that its rim lies on `radius_px`."""
    turned = alpha_png.rotate(-turn_deg, resample=Image.BICUBIC)
    side = max(8, int(round(alpha_png.size[0] * radius_px / rim_px)))
    return np.asarray(turned.resize((side, side), Image.LANCZOS)).astype(float) / 255.0


def fit_at(change, keep, t, at, reach):
    """The whole pixel within `reach` of `at` at which `change` follows the picture `t` best inside `keep`: (correlation, dx, dy)."""
    H, W = change.shape
    side = t.shape[0]
    m = reach + side
    ch = np.pad(change, m)
    kp = np.pad(keep, m)
    yy, xx = np.mgrid[0:side, 0:side]
    inside = np.hypot(xx + 0.5 - side / 2, yy + 0.5 - side / 2) <= side / 2
    x0 = int(round(at[0] - side / 2)) + m
    y0 = int(round(at[1] - side / 2)) + m
    best = (-2.0, 0.0, 0.0)
    for dy in range(-reach, reach + 1):
        for dx in range(-reach, reach + 1):
            xa, ya = x0 + dx, y0 + dy
            sel = inside & kp[ya:ya + side, xa:xa + side]
            if sel.sum() < inside.sum() / 4:
                continue
            sv = ch[ya:ya + side, xa:xa + side][sel]
            tv = t[sel]
            sv = sv - sv.mean()
            tv = tv - tv.mean()
            d = math.sqrt((sv * sv).sum() * (tv * tv).sum())
            cc = float((sv * tv).sum() / d) if d > 0 else -1.0
            if cc > best[0]:
                best = (cc, xa - m + side / 2 - at[0], ya - m + side / 2 - at[1])
    return best


def fit_smoke(change, keep, alpha_png, at, turn_deg, radius_px, rim_px, reach, turn_step):
    """(dx, dy, size share, turn offset in degrees, correlation): the place first at the rules' size and the moment's turn, then the turn there, then the size at that turn, then the place again."""
    c0, dx, dy = fit_at(change, keep, template(alpha_png, turn_deg, radius_px, rim_px), at, reach)
    here = (at[0] + dx, at[1] + dy)
    share, turn, best = 1.0, 0.0, c0
    for tstep in range(-int(round(TURNS / turn_step)), int(round(TURNS / turn_step)) + 1):
        cc, _, _ = fit_at(change, keep, template(alpha_png, turn_deg + tstep * turn_step, radius_px, rim_px), here, 1)
        if cc > best + 1e-9:
            best, turn = cc, tstep * turn_step
    for step in range(-int(round(SIZES / SIZE_STEP)), int(round(SIZES / SIZE_STEP)) + 1):
        cc, _, _ = fit_at(change, keep, template(alpha_png, turn_deg + turn, radius_px * (1 + step * SIZE_STEP), rim_px), here, 1)
        if cc > best + 1e-9:
            best, share = cc, 1 + step * SIZE_STEP
    cc, ddx, ddy = fit_at(change, keep, template(alpha_png, turn_deg + turn, radius_px * share, rim_px), here, 2)
    return dx + ddx, dy + ddy, share, turn, cc


def main():
    src = sys.argv[1]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    # --rev N --head <sha>: the sheet of a later rev (rev 2: the look off the list of looks that wait, the frame from the shared pack). The leaves'
    # names say the rev and the record is cathedral-in-game-rev<N>.measures.json; the rev before stands untouched.
    rev = int(sys.argv[sys.argv.index('--rev') + 1]) if '--rev' in sys.argv else 1
    head_sha = sys.argv[sys.argv.index('--head') + 1] if '--head' in sys.argv else None
    if rev > 1 and not head_sha:
        raise SystemExit('cathedral sheet: --rev over 1 needs --head <sha>')
    stem = 'cathedral-in-game' if rev == 1 else f'cathedral-in-game-rev{rev}'
    revw = '' if rev == 1 else f', rev {rev}'
    os.makedirs(out, exist_ok=True)
    n = named()
    alpha_png = Image.open(os.path.join(HERE, 'pieces/smoke.png')).convert('RGBA').getchannel('A')
    records, pages = load(src, 'with')
    bare_records, bare_pages = load(src, 'bare')
    twins = {t['file']: t for t in bare_records}
    if rev > 1:
        for tag, page in pages.items():
            if page['dirty'] or not page['commit'].startswith(head_sha):
                raise SystemExit(f"cathedral sheet: the stills of with/{tag} are of {page['commit']} (dirty: {page['dirty']}), not of the head {head_sha} as it is committed")
        for tag, page in bare_pages.items():
            if not page['dirty']:
                raise SystemExit(f'cathedral sheet: the twin bare/{tag} is not of a scratch')
    seen = {}
    for c in records:
        t = twins.get(c['file'])
        if t is None:
            raise SystemExit(f"cathedral sheet: {c['file']} has no twin without the look")
        for k in ('step', 'tick', 'replaySha256', 'cut', 'stillSize'):
            if c[k] != t[k]:
                raise SystemExit(f"cathedral sheet: {c['file']}: the twin's {k} is {t[k]}, not {c[k]}")
        for who in (c, t):
            if who['screen'] not in ('hud', 'boss_bar', 'boss_warning'):
                raise SystemExit(f"cathedral sheet: {who['file']} was kept on the screen {who['screen']}")
            if who['stateEqual'] is None:
                raise SystemExit(f"cathedral sheet: {who['file']}: the page's state was not held against the ride")
        rgb = np.asarray(Image.open(os.path.join(c['_dir'], c['file'])).convert('RGB'))
        bare = np.asarray(Image.open(os.path.join(t['_dir'], t['file'])).convert('RGB'))
        c['_rgb'] = rgb
        key = hashlib.sha256(rgb.tobytes()).hexdigest() + str(rgb.shape)
        if key in seen:
            raise SystemExit(f"cathedral sheet: {c['file']} and {seen[key]} are equal pixel for pixel")
        seen[key] = c['file']
        c['pixelsSha256'] = key[:64]
        c['twinPixelsSha256'] = hashlib.sha256(bare.tobytes()).hexdigest()
        signed = rgb.astype(int) - bare.astype(int)
        diff = np.abs(signed).max(axis=2)
        change = np.abs(signed).sum(axis=2).astype(float)
        c['differPx'] = int((diff > 0).sum())
        if c['differPx'] == 0:
            raise SystemExit(f"cathedral sheet: {c['file']} is its twin without the look, pixel for pixel")
        laid = diff > SEEN
        c['laidPx'] = int(laid.sum())
        H, W = diff.shape
        yy, xx = np.mgrid[0:H, 0:W]
        s = c['pxPerL']
        pool = c['pool']['pool']
        px0 = lambda wx, wy: (c['place'][0] + (wx - c['pool']['x']) * s, c['place'][1] + (wy - c['pool']['y']) * s)
        k0 = px0(*pool['smoke'][:2])
        rp = pool['smoke'][2] * s
        after = c['tick'] - pool['flashTick']
        beams_on = 0 <= after <= n['keptTicks']

        def boxes(ox, oy, grace):
            """Each beam's box of the flash on the cell: (the knight's end, the unit way, the length px, the half width px, the mask)."""
            out_ = []
            for bx, by, hx, hy, w in pool['beams']:
                ax, ay = px0(bx - hx, by - hy)
                ax, ay = ax + ox, ay + oy
                ln = 2 * math.hypot(hx, hy) * s
                ux, uy = hx / math.hypot(hx, hy), hy / math.hypot(hx, hy)
                u = (xx + 0.5 - ax) * ux + (yy + 0.5 - ay) * uy
                v = -(xx + 0.5 - ax) * uy + (yy + 0.5 - ay) * ux
                out_.append((u, v, ln, w * s, (u >= -grace) & (u <= ln + grace) & (np.abs(v) <= w * s + grace)))
            return out_

        any_box = np.zeros((H, W), bool)
        hit = hit_before(c, n['shakeTicks'])
        if beams_on:
            # the smoke is read where no beam lies: every box of the flash, and on a still a blow may have shaken as wide again as the camera's shake could carry it
            for _, _, _, _, m in boxes(0, 0, GRACE + (int(math.ceil(n['shakeMaxL'] * s)) if hit is not None else 0)):
                any_box |= m
        reach = REACH + (int(math.ceil(n['shakeMaxL'] * s)) if hit is not None else 0)
        turn_step = 180.0 / n['turnTicks']
        turn_deg = ((c['tick'] + DRAWN_AT) / n['turnTicks']) * 360.0
        dx, dy, share, turn_off, fit = fit_smoke(change, ~any_box, alpha_png, k0, turn_deg, rp, n['rimPx'], reach, turn_step)
        read = fit >= FIT
        off = math.hypot(dx, dy)
        c['hitTick'] = hit
        c['ticksAfterHit'] = None if hit is None else c['tick'] - hit
        c['shaken'] = bool(read and off > OFF and hit is not None)
        if read and off > OFF and hit is None:
            raise SystemExit(f"cathedral sheet: {c['file']}: the drawn smoke stands {off:.1f} px off the rules' place (fit {fit:.2f}) and no blow took hp within {n['shakeTicks']} ticks before")
        ox, oy = (dx, dy) if c['shaken'] else (0.0, 0.0)
        kx, ky = k0[0] + ox, k0[1] + oy
        c['measured'] = {'read': read, 'offsetPx': off, 'dx': dx, 'dy': dy, 'sizeShare': share, 'turnOffsetDeg': turn_off, 'fit': fit, 'radiusPx': rp, 'turnDeg': turn_deg % 360}
        c['_smoke'] = (kx, ky, rp)
        c['floorLight'] = float(np.median(bare.astype(float) @ np.array([0.299, 0.587, 0.114])))
        from_knight = np.hypot(xx + 0.5 - kx, yy + 0.5 - ky)
        disc = from_knight <= rp + GRACE
        # how much the smoke changes the floor where the cut's picture is most opaque (of 255, the largest channel): what a player has to see it by
        t_at = template(alpha_png, turn_deg, rp, n['rimPx'])
        side = t_at.shape[0]
        x0, y0 = int(round(kx - side / 2)), int(round(ky - side / 2))
        if 0 <= x0 and 0 <= y0 and x0 + side <= W and y0 + side <= H:
            sel = (t_at >= 0.5 * t_at.max()) & ~any_box[y0:y0 + side, x0:x0 + side]
            c['smokeChange'] = float(np.median(diff[y0:y0 + side, x0:x0 + side][sel])) if sel.any() else None
        else:
            c['smokeChange'] = None
        allowed = disc.copy()
        c['beams'] = None
        if beams_on:
            bs = boxes(ox, oy, GRACE)
            rows = []
            for u, v, ln, hw, m in bs:
                allowed |= m
                mine = laid & m & ~disc
                if mine.sum() < 20:
                    rows.append({'laidPx': int(mine.sum())})
                    continue
                wgt = change[mine]
                uu, vv = u[mine], v[mine]
                mu, mv = float((wgt * uu).sum() / wgt.sum()), float((wgt * vv).sum() / wgt.sum())
                slope = float((wgt * (uu - mu) * (vv - mv)).sum() / max((wgt * (uu - mu) ** 2).sum(), 1e-9))
                mid = mine & (u >= MIDDLE[0] * ln) & (u <= MIDDLE[1] * ln)
                # the width: across the beam, the span of the pixels laid at each step along it, the middle one of all the steps
                width = None
                if mid.any():
                    step_of = (u[mid]).astype(int)
                    spans = []
                    for q in np.unique(step_of):
                        vq = v[mid][step_of == q]
                        spans.append(float(vq.max() - vq.min() + 1))
                    width = float(np.median(spans))
                rows.append({'laidPx': int(mine.sum()), 'acrossPx': mv, 'angleDeg': math.degrees(math.atan(slope)), 'farShare': float(uu.max() / ln), 'nearShare': float(uu.min() / ln),
                             'widthShare': None if width is None else width / (2 * hw), 'light': float(wgt.sum()), 'lengthPx': ln, 'widthPx': 2 * hw})
            c['beams'] = rows
        outside = laid & ~allowed
        c['laidOutside'] = int(outside.sum())
        c['outsideAt'] = [[int(x), int(y), int(diff[y, x])] for y, x in np.argwhere(outside)[:6]]

    # the breaks
    for c in records:
        if c['laidOutside']:
            raise SystemExit(f"cathedral sheet: {c['file']}: {c['laidOutside']} px of the look outside its own places (the first, x, y, how far from the twin: {c['outsideAt']})")
    for window in sorted({c['window'] for c in records}):
        cells = [c for c in records if c['window'] == window]
        covered = [c for c in cells if not c['measured']['read']]
        if len(covered) * 10 > len(cells):
            raise SystemExit(f"cathedral sheet: {window}: {len(covered)} of {len(cells)} pictures of the smoke are covered or faint: {[(c['file'], round(c['measured']['fit'], 2)) for c in covered]}")
        for c in cells:
            m = c['measured']
            if m['read'] and not c['shaken'] and (abs(m['sizeShare'] - 1) > SIZE_STEP + 1e-9 or abs(m['turnOffsetDeg']) > 180.0 / n['turnTicks'] + 1e-9):
                raise SystemExit(f"cathedral sheet: {c['file']}: the smoke is measured at {m['sizeShare']:.2f} of the rules' radius, turned {m['turnOffsetDeg']:.2f} degrees off the moment's (fit {m['fit']:.2f})")
    rows = {}
    for c in records:
        rows.setdefault((c['level'], c['window'], c['case']), {})[c['col']] = c
    for key, r in rows.items():
        fl = r['flash']
        full = [b for b in fl['beams'] if 'light' in b]
        if len(full) != len(fl['beams']):
            raise SystemExit(f"cathedral sheet: {fl['file']}: {len(fl['beams']) - len(full)} of the flash's beams lay under twenty pixels outside the smoke")
        for b in full:
            if abs(b['acrossPx']) > 1.5 or abs(b['angleDeg']) > 1.0 or b['farShare'] > 1 + 1e-9:
                raise SystemExit(f"cathedral sheet: {fl['file']}: a beam's light lies {b['acrossPx']:.2f} px across and {b['angleDeg']:.2f} degrees off its box's middle line, to {b['farShare']:.3f} of its length")
        light = [sum(b.get('light', 0.0) for b in r[col]['beams']) for col in ('flash', 'plus-2', 'plus-4')]
        wide = [float(np.median([b['widthShare'] for b in r[col]['beams'] if b.get('widthShare') is not None] or [0.0])) for col in ('flash', 'plus-2', 'plus-4')]
        for col, l_, w_ in zip(('flash', 'plus-2', 'plus-4'), light, wide):
            r[col]['row'] = {'lightOfFlash': l_ / light[0], 'widthShare': w_}
        if not (light[0] > light[1] > light[2] > 0) or not (wide[0] > wide[1] > wide[2]):
            raise SystemExit(f"cathedral sheet: {key}: the beams do not fall from the flash on: light {[round(v / light[0], 3) for v in light]}, width {[round(v, 3) for v in wide]}")

    def words(c):
        m = c['measured']
        if not m['read']:
            first, ink = f"MEASURED: THE SMOKE COVERED OR FAINT, not read: raw offset {m['offsetPx']:.1f} px (fit {m['fit']:.2f})", WARN
        elif c['shaken']:
            first, ink = f"MEASURED: THE STILL STANDS {m['offsetPx']:.1f} px OFF THE RULES' PLACE, read on the drawn smoke (fit {m['fit']:.2f}): the camera's shake, a blow took hp {c['ticksAfterHit']} ticks before; by the drawn place:", WARN
        else:
            first, ink = f"MEASURED: the smoke {m['offsetPx']:.1f} px off the rules' place, {m['sizeShare']:.2f} of the rules' radius, turn {m['turnOffsetDeg']:+.2f} deg off the moment's, 0 wanted (fit {m['fit']:.2f});", INK
        first += f" outside {c['laidOutside']} px" + (f"; the smoke changes the floor by {c['smokeChange']:.0f} of 255" if c['smokeChange'] is not None else '')
        if c['beams'] is None:
            return first, "the six beams of the flash to come are tells: none is drawn (a pixel of one would be outside)", ink
        full = [b for b in c['beams'] if 'light' in b]
        if not full:
            return first, "the beams: under twenty pixels each outside the smoke", ink
        second = (f"the {len(full)} beams: across {max(abs(b['acrossPx']) for b in full):.1f} px and {max(abs(b['angleDeg']) for b in full):.2f} deg off their boxes' middle lines at the most; "
                  f"reach {min(b['farShare'] for b in full):.2f} to {max(b['farShare'] for b in full):.2f} of the length; width {c['row']['widthShare']:.2f} of the box's; light {c['row']['lightOfFlash']:.2f} of the flash's")
        return first, second, ink

    leaves = []
    for level, window in sorted({(c['level'], c['window']) for c in records}):
        cells = [c for c in records if c['level'] == level and c['window'] == window]
        cw, ch = cells[0]['cut'][2], cells[0]['cut'][3]
        rws = [case for case in CASES if any(c['case'] == case for c in cells)]
        cols = max(len([c for c in cells if c['case'] == case]) for case in rws)
        strip, gap = 112, 6
        W = cols * cw + (cols - 1) * gap
        read = [c for c in cells if c['measured']['read'] and not c['shaken']]
        fl = [b for c in cells if c['col'] == 'flash' for b in c['beams'] if 'light' in b]
        title = f"DUSK KNIGHT  ·  THE CATHEDRAL OF DAWN AS THE GAME DRAWS IT  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size"
        lines = [
            ((f"The game's own built page, my head over main {main_sha} with the look's name off the list of looks that wait and the one frame of its part (fx-cathedral: the Censer's own curls in the gold measured on the fusion's icon WE-FU4-2, by script; NO TAKE) laid in the common pack by the packer's own code." if rev == 1 else f"REV {rev}: THE LOOK OFF THE LIST OF LOOKS THAT WAIT. The game's own built page of my head {head_sha} over main {main_sha}, as it is committed (the page's record says the commit, not dirty): the one frame of its part (fx-cathedral: the Censer's own curls in the gold measured on the fusion's icon WE-FU4-2, by script; NO TAKE) is read from the shared pack of the tree (public/assets/common). THE TWIN each cell was held against, at the same step of the same ride: a scratch of the same head with one line set in each of the look's two painters so that they lay nothing. A WORKING LOOK: none is called finished before Brandon has approved the look sample.") + f" The star's beams are code alone. Rides of the real rules, seed 20261202, the fusion as the starter. A WORKING LOOK: the icon is a working pick and no approved picture of the look stands.", INK),
            (f"Every cell is the window's own pixels, at no other scale, cut about the knight; a row is ONE flash of the star at four steps. The leaf is a JPG for its size limit; the cells' own pixels are held by sha256 in {stem}.measures.json.", DIM),
            (f"MEASURED on these stills against THE TWIN (the same build, the look's two painters laying nothing, the same steps of the same ride): no two cells equal pixel for pixel, every cell differs from its twin. The smoke's place, size and turn are read back from the drawn picture (the cut's own picture of it laid over what the look changed, the best fit within {REACH} px, {SIZES:.2f} of the radius and {TURNS} degrees in steps of half a tick's turn, {180.0 / n['turnTicks']:.2f} deg): "
             + (f"offset {max(c['measured']['offsetPx'] for c in read):.1f} px at the most (0 wanted), size {min(c['measured']['sizeShare'] for c in read):.2f} to {max(c['measured']['sizeShare'] for c in read):.2f} of the rules' radius, turn {max(abs(c['measured']['turnOffsetDeg']) for c in read):.2f} degrees off the page's moment at the most (0 wanted; the moment is the still's tick and one: a standing world is drawn at the end of its last tick), in {len(read)} of {len(cells)} cells on this leaf. " if read else 'no cell read on this leaf. ')
             + (f"The beams, each read in its own box outside the smoke on the flash: {max(abs(b['acrossPx']) for b in fl):.1f} px across and {max(abs(b['angleDeg']) for b in fl):.2f} degrees off the box's middle line at the most (0 wanted), reaching {min(b['farShare'] for b in fl):.2f} to {max(b['farShare'] for b in fl):.2f} of its length (the tip falls to nothing)." if fl else ''), INK),
            (f"outside = laid pixels (differing from the twin by more than {SEEN} of 255) outside the smoke's circle and the six boxes of the flash, {GRACE} px about each (0 wanted). Before the flash the boxes are tells and no place of the look. Words in this colour: a still not read, or one that stands off the rules' place by the camera's shake after a blow (the twin is shaken alike).", DIM),
            (f"NOT ON THIS LEAF: the smoke or the star larger than at Area 1 where no ride here gives the fusion Area (held by the test); the look under the player's Flashing reduced and off (it lays the same there: all of it is paint; a question of the hand-in).", DIM),
            (PARTNER, INK),
        ]
        laid_, hfont, head = head_of(lines, W)
        H = head + len(rws) * (strip + ch + gap)
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        for t, ink, ty in laid_:
            dr.text((16, ty), t, font=hfont, fill=ink)
        for ri, case in enumerate(rws):
            line = sorted([c for c in cells if c['case'] == case], key=lambda c: c['n'])
            y = head + ri * (strip + ch + gap)
            for ci, c in enumerate(line):
                x = ci * (cw + gap)
                l1 = f"{CASE_WORDS[case]}  ·  {COL_WORDS.get(c['col'], c['col'])}"
                marks = ', '.join(sorted({f"{k['attack']} ({k['mark'] or k['kind']}, {k['phase']})" for k in c['marks']})) or 'none'
                l2 = f"step {c['step']}, world tick {c['tick']}; {c['pxPerL']:.1f} px a L; bodies in the window {c['near']}, in the smoke's reach {c['pool'].get('inside')}; the floor's light {c['floorLight']:.0f} of 255"
                l2b = f"danger marks over the knight: {marks}" + (f"; over the beams' middles: {sum(pool_ > 0 for pool_ in c['pool']['pool']['beamMarks'])} of {len(c['pool']['pool']['beamMarks'])}" if c['col'] != 'before' else '')
                l3, l4, ink = words(c)
                dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, cw - 12), fill=INK)
                dr.text((x + 6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 45), l2b, font=fit_text(dr, l2b, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 66), l3, font=fit_text(dr, l3, FONT, 15, cw - 12), fill=ink)
                dr.text((x + 6, y + 87), l4, font=fit_text(dr, l4, FONT, 15, cw - 12), fill=INK)
                im.paste(Image.fromarray(c['_rgb']), (x, y + strip))
        name = f"Dusk Knight - Cathedral of Dawn in the game{revw}, {FLOOR_NAME[level]}, {'computer' if window == 'wide' else 'upright phone'} - main {main_sha} - {W}x{H}.jpg"
        q = save_under(im, os.path.join(out, name))
        leaves.append({'file': name, 'size': [W, H], 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q})
        print(f"cathedral sheet: {name}  {leaves[-1]['bytes']} B, quality {q}")

    # THE SMOKE CLOSE: alone and in a mark, before the flash and on it, each floor and window, enlarged
    close = [c for c in records if c['col'] in ('before', 'flash') and c['case'] in ('alone', 'mark')]
    close.sort(key=lambda c: (c['case'], c['level'], c['window'], c['n']))
    if close:
        side = int(max(CLOSE * c['_smoke'][2] for c in close)) // 2 * 2
        strip, gap = 70, 6
        per = 4
        W = per * side * BIG + (per - 1) * gap
        title = f"DUSK KNIGHT  ·  THE CATHEDRAL OF DAWN'S SMOKE CLOSE, ENLARGED {BIG} TIMES (not true size: each a {side} px cut of a cell of the other leaves)"
        lines = [
            (f"The same stills as the other leaves (my head over main {main_sha}), the rows ALONE and IN A FOE'S DANGER MARK, the tick before the flash and the flash's tick, cut about the rules' place of the knight and enlarged {BIG} times with no smoothing, so that the curls, their edge, the clear middle and the beams' roots can be judged. The plan's cap of a ground effect ({n['cap']}) holds the smoke; inside a mark the scene holds it down further.", INK),
            (PARTNER, INK),
        ]
        laid_, hfont, head = head_of(lines, W)
        rows_n = (len(close) + per - 1) // per
        H = head + rows_n * (strip + side * BIG + gap)
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 30, W - 32), fill=INK)
        for t, ink, ty in laid_:
            dr.text((16, ty), t, font=hfont, fill=ink)
        for i, c in enumerate(close):
            x = (i % per) * (side * BIG + gap)
            y = head + (i // per) * (strip + side * BIG + gap)
            kx, ky, rp = c['_smoke']
            h, w = c['_rgb'].shape[:2]
            x0 = min(max(int(round(kx - side / 2)), 0), w - side)
            y0 = min(max(int(round(ky - side / 2)), 0), h - side)
            cut = Image.fromarray(c['_rgb'][y0:y0 + side, x0:x0 + side]).resize((side * BIG, side * BIG), Image.NEAREST)
            l1 = f"{CASE_WORDS[c['case']]}  ·  {FLOOR_NAME[c['level']]}  ·  {'computer' if c['window'] == 'wide' else 'upright phone'}  ·  {'before the flash' if c['col'] == 'before' else 'the flash'}"
            l2 = f"step {c['step']}; {c['pxPerL']:.1f} px a L; the smoke's radius {rp:.1f} px on the still; the floor's light {c['floorLight']:.0f} of 255"
            m = c['measured']
            l3 = f"MEASURED: {m['offsetPx']:.1f} px off, {m['sizeShare']:.2f} of the radius (fit {m['fit']:.2f})" + ('' if m['read'] else ': COVERED OR FAINT, not read') + (f"; changes the floor by {c['smokeChange']:.0f} of 255" if c['smokeChange'] is not None else '')
            dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, side * BIG - 12), fill=INK)
            dr.text((x + 6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, side * BIG - 12), fill=DIM)
            dr.text((x + 6, y + 46), l3, font=fit_text(dr, l3, FONT, 15, side * BIG - 12), fill=INK if m['read'] else WARN)
            im.paste(cut, (x, y + strip))
        name = f"Dusk Knight - Cathedral of Dawn in the game{revw}, the smoke close, enlarged {BIG} times - main {main_sha} - {W}x{H}.jpg"
        q = save_under(im, os.path.join(out, name))
        leaves.append({'file': name, 'size': [W, H], 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q})
        print(f"cathedral sheet: {name}  {leaves[-1]['bytes']} B, quality {q}")

    keep = lambda c: {k: v for k, v in c.items() if not k.startswith('_')}
    json.dump({'main': main_sha, 'rev': rev, 'head': head_sha, 'pages': pages, 'twinPages': bare_pages, 'picks': {'seen': SEEN, 'reach': REACH, 'sizes': SIZES, 'sizeStep': SIZE_STEP, 'turns': TURNS, 'turnStepDeg': 180.0 / n['turnTicks'], 'drawnAt': DRAWN_AT, 'fit': FIT, 'grace': GRACE, 'shaken': SHAKEN, 'off': OFF, 'middle': MIDDLE}, 'named': n,
               'leaves': leaves, 'cells': [keep(c) for c in records]}, open(os.path.join(out, f'{stem}.measures.json'), 'w'), indent=1)
    read = [c for c in records if c['measured']['read'] and not c['shaken']]
    fl = [b for c in records if c['col'] == 'flash' for b in c['beams'] if 'light' in b]
    print(f"cathedral sheet: {len(records)} cells, none equal, each differs from its twin; the smoke read in {len(read)} of {len(records)}: offset at most {max(c['measured']['offsetPx'] for c in read):.2f} px, "
          f"size {min(c['measured']['sizeShare'] for c in read):.2f} to {max(c['measured']['sizeShare'] for c in read):.2f}, turn {max(abs(c['measured']['turnOffsetDeg']) for c in read):.2f} deg off the page's moment at the most; outside {sum(c['laidOutside'] for c in records)} px in all; "
          f"the {len(fl)} beams of the flashes: across at most {max(abs(b['acrossPx']) for b in fl):.2f} px, angle at most {max(abs(b['angleDeg']) for b in fl):.2f} deg, reach {min(b['farShare'] for b in fl):.3f} to {max(b['farShare'] for b in fl):.3f}, "
          f"width {min(b['widthShare'] for b in fl):.2f} to {max(b['widthShare'] for b in fl):.2f} of the box's")
    for col in ('plus-2', 'plus-4'):
        rs = [c['row'] for c in records if c['col'] == col]
        print(f"cathedral sheet: {col}: light {min(r['lightOfFlash'] for r in rs):.2f} to {max(r['lightOfFlash'] for r in rs):.2f} of the flash's, width {min(r['widthShare'] for r in rs):.2f} to {max(r['widthShare'] for r in rs):.2f} of the box's")
    for level in sorted({c['level'] for c in records}):
        ch_ = [c['smokeChange'] for c in records if c['level'] == level and c['col'] == 'before' and c['case'] != 'mark' and c['smokeChange'] is not None]
        mk = [c['smokeChange'] for c in records if c['level'] == level and c['col'] == 'before' and c['case'] == 'mark' and c['smokeChange'] is not None]
        print(f"cathedral sheet: {level}: the smoke changes the floor by {min(ch_):.0f} to {max(ch_):.0f} of 255 outside a mark, {min(mk):.0f} to {max(mk):.0f} with the knight in one" if ch_ and mk else f"cathedral sheet: {level}: {ch_} {mk}")
    shaken = [c for c in records if c['shaken']]
    print(f"cathedral sheet: SHAKEN (a blow took hp within {n['shakeTicks']} ticks before; read from the drawn smoke): {[(c['file'], round(c['measured']['offsetPx'], 1), c['ticksAfterHit']) for c in shaken]}; "
          f"not read: {[(c['file'], round(c['measured']['fit'], 2)) for c in records if not c['measured']['read']]}")


if __name__ == '__main__':
    main()
