#!/usr/bin/env python3
"""
THE COMET FLAIL AS THE GAME DRAWS IT, the sheet for the lead's look (his order of Dec 9, 2026, 3:57 AM MT: "ONE
sheet of stills of the game (the darkest floor and the palest paving, the computer and the upright phone at true
size, alone, in a crowd, under a foes danger mark)").

  python3 assets-src/fx-comet/comet_sheet.py out/work/comet/cells --main 988badfc --out assets-src/fx-comet/proof [--rev 2 --head <sha>]

Reads the cells cut by assets-src/fx-falcon/falcon_stills.py (the moments: comet_moments.py) from TWO builds of the
game's own page at the same steps of the same rides: <cells>/with (the look's name off the list of looks that
wait, the ten frames of fx-comet laid in the common pack by the packer's own code) and <cells>/bare (THE TWIN: the
same build with one line set in the painter so that it lays nothing: the floor, the bodies and every other paint
as in the first, and no comet, no chain and no fireball). FROM REV 2 <cells>/with is the head as it is committed
(the name off the list, the frames read from the shared pack of the tree) and the twin a scratch of that head
with the same one line; the script breaks if the pages' own records say otherwise.
PROVES before a leaf is written, and breaks if a proof fails:
  1. no two cells shown are equal pixel for pixel, and every cell shown differs from its twin without the look;
  2. each still stood at the step and the world tick the ride's own reading names, on a screen of the level,
     its state held against the ride by the page; the twin stood at the same step of the same ride, cut by the
     same box;
  3. THE BALL IS MEASURED ON THE STILL (the rows of the ball). The cut's own picture of the ball
     (pieces/ball.png), turned as the rules' chain lies and sized for the rules' radius at the still's scale, is
     laid over the still at every whole pixel within REACH px of the rules' place and at every size from
     1 - SIZES to 1 + SIZES of the rules' radius in steps of SIZE_STEP; the place and the size at which the
     still's light follows the picture's best (the correlation of the two inside the ball's own paint) are THE
     MEASURED PLACE AND SIZE: the offset in px (0 wanted) and the size as a share of the rules' radius (1
     wanted). A still on which the best fit is under FIT is COVERED OR FAINT: it is not read for the place and
     is named with its raw offset; the script breaks when more than a tenth of a window's pictures are.
  4. NOTHING OF THE LOOK LIES WHERE THE RULES DO NOT PUT IT: laid = the pixels that differ from the twin by more
     than SEEN on a channel; outside = the laid pixels outside the ball's own disc with its wreath, the ring
     about the knight the tail and the sparks lie on (the ball's reach, the cut's half width of the tail each
     way), the chain's line, and, where a fireball is in the air or lands, its way from the knight and its
     blast's circle with the drift of its dying ring (the Fireball's own pick, src/world/effects/open.ts,
     FIREBALL.embersOut, read by name; the Fireball's flames that reach past that, within PAST radii of a
     blast, are counted apart and named), and the circle of a blast the rules have let go within the scene's kept time (the scene
     shows a shape let go a short time more; read from the ride's own scan) (0 wanted). AHEAD = the laid pixels on that ring in front of the ball, the way it turns
     (0 wanted: the tail lies behind). SWEEP = how far behind the ball the tail is laid along the circle, in
     degrees about the knight, against the length the cut measured on the icon's own tail (within SWEEP
     degrees; not read where a fireball lies across the tail). The script breaks on any pixel outside or ahead.
Then the leaves: a floor and a window a leaf; a case a row; four steps a row; every cell at the window's own
pixels. And one leaf of the ball close (enlarged, said so on it). A leaf is a JPG at the highest quality that
stays under 3,000,000 B.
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
REACH = 6          # PICK, px: the ball's picture is tried this far from the rules' place each way
SIZES = 0.12       # PICK: ... and from this share under the rules' radius to this share over it
SIZE_STEP = 0.02
SWEEP = 4          # PICK, degrees: the tail's sweep on the still stands this near the cut's own, where it is read
FIT = 0.5          # PICK: under this correlation the ball is covered or faint and is not read
PAINT = 200        # PICK, of 255: the ball's own paint is where its picture is this opaque
GRACE = 2          # PICK, px, about every region the look may lie in
SHAKEN = 3         # PICK: a still within this many of the camera's shake decay times (camera_shake_decay_s, by name) after the knight's hp fell may stand off the rules' place by the camera's shake
OFF = 1.5          # PICK, px: a still further than this off the rules' place is a shaken one, or the script breaks
INSIDE = 0.6       # PICK: the ball is read on a fireball's cell where at least this share of its paint lies inside the cell
PAST = 1.5         # PICK: laid pixels within this many radii of a fireball's blast and outside its circle are counted apart, as the Fireball's own flames past its circle
BIG = 3            # PICK: the enlargement of the close leaf
CLOSE = 3.4        # PICK: the close cut's side in radii of the ball
CASES = ['alone', 'crowd', 'mark', 'fire']
CASE_WORDS = {'alone': 'ALONE', 'crowd': 'IN A CROWD', 'mark': "THE BALL IN A FOE'S DANGER MARK", 'fire': 'THE FIREBALL OF A FULL CIRCLE (cut about its landing place)'}
COL_WORDS = {'q0': 'the ball', 'q1': 'a quarter of a circle on', 'q2': 'half a circle on', 'q3': 'three quarters on',
             'air-a-third': 'in the air, a third of its way', 'air-two-thirds': 'in the air, two thirds', 'opens': 'its blast opens', 'last': "the blast's last tick"}


def named():
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    index = json.load(open(os.path.join(HERE, 'pieces/index.json')))
    src = open(os.path.join(ROOT, 'src/world/effects/comet.ts')).read()
    pick = lambda name: float(src.split(f'  {name}: ')[1].split(',')[0])
    kinds = open(os.path.join(ROOT, 'src/scenes/level/kinds.ts')).read()
    kept_s = float(re.search(r'^export const SHAPE_KEPT_S = ([0-9.]+);$', kinds, re.M).group(1))
    hz = settings['sim_step_hz']['value']
    fire = open(os.path.join(ROOT, 'src/world/effects/open.ts')).read()
    return {'embersOut': float(re.search(r'^  embersOut: ([0-9.]+),$', fire, re.M).group(1)),
            'keptTicks': (round(kept_s * 1000) * hz + 999) // 1000,   # src/sim/contract/ticks.ts, ticksAtRate
            'blastL': settings['f_comet_blast_radius_L']['value'], 'partRadiusPx': index['partRadiusPx'], 'wreathOut': index['read']['wreath'][1], 'half': index['read']['half'],
            'lengthInRadii': index['tail']['lengthInRadii'], 'sparkOut': pick('sparkOut'), 'sparkSize': pick('sparkSize'),
            'inMark': settings['effect_in_mark_alpha']['value'], 'hz': hz,
            'shakeTicks': math.ceil(SHAKEN * settings['camera_shake_decay_s']['value'] * hz), 'shakeMaxL': settings['camera_shake_max_L']['value']}


def save_under(im, path):
    for q in range(95, 39, -1):
        im.save(path, 'JPEG', quality=q, subsampling=0 if q >= 80 else 1, optimize=True)
        if os.path.getsize(path) <= LIMIT - 40_000:
            return q
    raise SystemExit(f'comet sheet: {path} does not come under {LIMIT} B at any quality kept')


def load(src, which):
    cells, pages = [], {}
    for f in sorted(glob.glob(os.path.join(src, which, '*.cells.json'))):
        d = json.load(open(f))
        pages[os.path.basename(f)[:-len('.cells.json')]] = d['page']
        for c in d['cells']:
            c['_dir'] = os.path.join(src, which)
            cells.append(c)
    return cells, pages


_GONE = {}


def let_go(c, blast_l, kept):
    """The fireballs' circles the rules listed last within the scene's kept time before the cell's step (the scene shows a shape let go a short time more): [(x, y, r)] in L, read from the ride's own scan."""
    scan = c['replay'][:-len('.json')] + '.scan.json'
    if scan not in _GONE:
        last = {}
        for l in json.load(open(os.path.join(ROOT, scan)))['lines']:
            for q in l['shapes']:
                if q['r'] >= blast_l:
                    last[q['id']] = (l['tick'], q['x'], q['y'], q['r'])
        _GONE[scan] = last
    listed = {o[0] for o in c['pool']['others']}
    return [(x, y, r) for i, (t, x, y, r) in _GONE[scan].items() if i not in listed and t < c['tick'] <= t + kept + 1]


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


def drawn_shift(rgb, ball_png, at, turn, radius_px, part_radius_px, reach):
    """Where the still draws the ball against the rules' place, tried `reach` px each way at the rules' own size, the ball's
    picture cut by the cell's edge where it is: (dx, dy, correlation), or None where under INSIDE of its paint lies inside the cell at every place tried."""
    lum = light(rgb.astype(float))
    H, W = lum.shape
    turned = ball_png.rotate(-math.degrees(turn), resample=Image.BICUBIC)
    side = max(8, int(round(ball_png.size[0] * radius_px / part_radius_px)))
    t = np.asarray(turned.resize((side, side), Image.LANCZOS)).astype(float)
    mask = t[..., 3] >= PAINT
    tl = light(t[..., :3])
    m = reach + side
    lum_p = np.pad(lum, m)
    in_p = np.pad(np.ones((H, W), bool), m)
    x0 = int(round(at[0] - side / 2)) + m
    y0 = int(round(at[1] - side / 2)) + m
    need = INSIDE * mask.sum()
    best = None
    for dy in range(-reach, reach + 1):
        for dx in range(-reach, reach + 1):
            xa, ya = x0 + dx, y0 + dy
            if xa < 0 or ya < 0 or xa + side > W + 2 * m or ya + side > H + 2 * m:
                continue
            sel = mask & in_p[ya:ya + side, xa:xa + side]
            if sel.sum() < need:
                continue
            sv = lum_p[ya:ya + side, xa:xa + side][sel]
            tv = tl[sel]
            sv = sv - sv.mean()
            tv = tv - tv.mean()
            d = math.sqrt((sv * sv).sum() * (tv * tv).sum())
            cc = float((sv * tv).sum() / d) if d > 0 else -1.0
            if best is None or cc > best[2]:
                best = (xa - m + side / 2 - at[0], ya - m + side / 2 - at[1], cc)
    return best


def light(rgb):
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114


def fit_ball(rgb, ball_png, at, turn, radius_px, part_radius_px):
    """The place and the size at which the still follows the ball's own picture best: (dx, dy, size share, correlation)."""
    lum = light(rgb.astype(float))
    H, W = lum.shape
    turned = ball_png.rotate(-math.degrees(turn), resample=Image.BICUBIC)
    best = (-2.0, 0, 0, 1.0)
    for step in range(-int(round(SIZES / SIZE_STEP)), int(round(SIZES / SIZE_STEP)) + 1):
        share = 1 + step * SIZE_STEP
        side = max(8, int(round(ball_png.size[0] * radius_px * share / part_radius_px)))
        t = np.asarray(turned.resize((side, side), Image.LANCZOS)).astype(float)
        mask = t[..., 3] >= PAINT
        tl = light(t[..., :3])[mask]
        tl = tl - tl.mean()
        norm = math.sqrt((tl * tl).sum())
        x0 = int(round(at[0] - side / 2))
        y0 = int(round(at[1] - side / 2))
        for dy in range(-REACH, REACH + 1):
            for dx in range(-REACH, REACH + 1):
                xa, ya = x0 + dx, y0 + dy
                if xa < 0 or ya < 0 or xa + side > W or ya + side > H:
                    continue
                s = lum[ya:ya + side, xa:xa + side][mask]
                s = s - s.mean()
                d = math.sqrt((s * s).sum()) * norm
                c = float((s * tl).sum() / d) if d > 0 else -1.0
                # the picture's own middle against the rules' place: the whole pixel tried and the part of a pixel the corner was rounded by
                if c > best[0]:
                    best = (c, x0 + dx + side / 2 - at[0], y0 + dy + side / 2 - at[1], share)
    return best[1], best[2], best[3], best[0]


def main():
    src = sys.argv[1]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    # --rev N --head <sha>: the sheet of a later rev (rev 2: the look off the list of looks that wait, the frames from the shared pack). The leaves'
    # names say the rev and the record is comet-in-game-rev<N>.measures.json; the rev before stands untouched.
    rev = int(sys.argv[sys.argv.index('--rev') + 1]) if '--rev' in sys.argv else 1
    head_sha = sys.argv[sys.argv.index('--head') + 1] if '--head' in sys.argv else None
    if rev > 1 and not head_sha:
        raise SystemExit('comet sheet: --rev over 1 needs --head <sha>')
    stem = 'comet-in-game' if rev == 1 else f'comet-in-game-rev{rev}'
    revw = '' if rev == 1 else f', rev {rev}'
    os.makedirs(out, exist_ok=True)
    n = named()
    ball_png = Image.open(os.path.join(HERE, 'pieces/ball.png')).convert('RGBA')
    records, pages = load(src, 'with')
    bare_records, bare_pages = load(src, 'bare')
    twins = {t['file']: t for t in bare_records}
    if rev > 1:
        for tag, page in pages.items():
            if page['dirty'] or not page['commit'].startswith(head_sha):
                raise SystemExit(f"comet sheet: the stills of with/{tag} are of {page['commit']} (dirty: {page['dirty']}), not of the head {head_sha} as it is committed")
        for tag, page in bare_pages.items():
            if not page['dirty']:
                raise SystemExit(f'comet sheet: the twin bare/{tag} is not of a scratch')
    seen = {}
    for c in records:
        t = twins.get(c['file'])
        if t is None:
            raise SystemExit(f"comet sheet: {c['file']} has no twin without the look")
        for k in ('step', 'tick', 'replaySha256', 'cut', 'stillSize'):
            if c[k] != t[k]:
                raise SystemExit(f"comet sheet: {c['file']}: the twin's {k} is {t[k]}, not {c[k]}")
        for who in (c, t):
            if who['screen'] not in ('hud', 'boss_bar', 'boss_warning'):
                raise SystemExit(f"comet sheet: {who['file']} was kept on the screen {who['screen']}")
            if who['stateEqual'] is None:
                raise SystemExit(f"comet sheet: {who['file']}: the page's state was not held against the ride")
        rgb = np.asarray(Image.open(os.path.join(c['_dir'], c['file'])).convert('RGB'))
        bare = np.asarray(Image.open(os.path.join(t['_dir'], t['file'])).convert('RGB'))
        c['_rgb'] = rgb
        key = hashlib.sha256(rgb.tobytes()).hexdigest() + str(rgb.shape)
        if key in seen:
            raise SystemExit(f"comet sheet: {c['file']} and {seen[key]} are equal pixel for pixel")
        seen[key] = c['file']
        c['pixelsSha256'] = key[:64]
        c['twinPixelsSha256'] = hashlib.sha256(bare.tobytes()).hexdigest()
        diff = np.abs(rgb.astype(int) - bare.astype(int)).max(axis=2)
        c['differPx'] = int((diff > 0).sum())
        if c['differPx'] == 0:
            raise SystemExit(f"comet sheet: {c['file']} is its twin without the look, pixel for pixel")
        laid = diff > SEEN
        c['laidPx'] = int(laid.sum())
        H, W = diff.shape
        yy, xx = np.mgrid[0:H, 0:W]
        s = c['pxPerL']
        px = lambda wx, wy: (c['place'][0] + (wx - c['pool']['x']) * s, c['place'][1] + (wy - c['pool']['y']) * s)
        rp = c['pool']['pool']['ball'][2] * s
        # A FIREBALL'S CELL is cut about the landing place and its ball is not held to the rules' place below: there the still's own
        # place is read from the DRAWN ball first. A still a little after a blow that took hp stands off the rules' place by the
        # camera's shake (the build team's; the twin is shaken alike): its places are read from the drawn ball, and the shift is named.
        c['shift'] = None
        ox = oy = 0.0
        if c['case'] == 'fire':
            b0, k0 = px(*c['pool']['pool']['ball'][:2]), px(*c['pool']['pool']['knight'])
            hit = hit_before(c, n['shakeTicks'])
            got = drawn_shift(rgb, ball_png, b0, math.atan2(b0[1] - k0[1], b0[0] - k0[0]), rp, n['partRadiusPx'], int(math.ceil(n['shakeMaxL'] * s)) + REACH)
            read = got is not None and got[2] >= FIT
            c['shift'] = {'read': read, 'dx': got[0] if got else None, 'dy': got[1] if got else None, 'px': math.hypot(got[0], got[1]) if got else None,
                          'fit': got[2] if got else None, 'hitTick': hit, 'ticksAfterHit': None if hit is None else c['tick'] - hit}
            if read:
                if c['shift']['px'] > OFF and hit is None:
                    raise SystemExit(f"comet sheet: {c['file']}: the drawn ball stands {c['shift']['px']:.1f} px off the rules' place and no blow took hp within {n['shakeTicks']} ticks before")
                ox, oy = got[0], got[1]
        px0 = px
        px = lambda wx, wy: (px0(wx, wy)[0] + ox, px0(wx, wy)[1] + oy)
        bx, by = px(*c['pool']['pool']['ball'][:2])
        kx, ky = px(*c['pool']['pool']['knight'])
        reach = math.hypot(bx - kx, by - ky)
        turn = math.atan2(by - ky, bx - kx)
        c['floorLight'] = float(np.median(light(bare.astype(float))))
        # the regions the look may lie in
        from_ball = np.hypot(xx + 0.5 - bx, yy + 0.5 - by)
        from_knight = np.hypot(xx + 0.5 - kx, yy + 0.5 - ky)

        def capsule(ax, ay, cx, cy, half):
            vx, vy = cx - ax, cy - ay
            ln = max(vx * vx + vy * vy, 1e-9)
            u = np.clip(((xx + 0.5 - ax) * vx + (yy + 0.5 - ay) * vy) / ln, 0, 1)
            return np.hypot(xx + 0.5 - ax - u * vx, yy + 0.5 - ay - u * vy) <= half

        disc = from_ball <= n['wreathOut'] * rp + GRACE
        ring = np.abs(from_knight - reach) <= n['half'] * rp + GRACE
        allowed = disc | ring | capsule(kx, ky, bx, by, 0.4 * rp + GRACE)
        fire = np.zeros((H, W), bool)
        near_fire = np.zeros((H, W), bool)
        for _, _, ox, oy, orr, _, _ in c['pool']['others']:
            fx, fy = px(ox, oy)
            near_fire |= np.hypot(xx + 0.5 - fx, yy + 0.5 - fy) <= orr * s * PAST
            fire |= np.hypot(xx + 0.5 - fx, yy + 0.5 - fy) <= orr * s * (1 + n['embersOut']) + GRACE
            fire |= capsule(kx, ky, fx, fy, orr * s + GRACE)
        gone = let_go(c, n['blastL'], n['keptTicks'])
        for ox, oy, orr in gone:
            fx, fy = px(ox, oy)
            near_fire |= np.hypot(xx + 0.5 - fx, yy + 0.5 - fy) <= orr * s * PAST
            fire |= np.hypot(xx + 0.5 - fx, yy + 0.5 - fy) <= orr * s * (1 + n['embersOut']) + GRACE
        c['fireballs'] = len(c['pool']['others'])
        c['letGo'] = len(gone)
        c['laidOutside'] = int((laid & ~allowed & ~fire & ~near_fire).sum())
        c['outsideAt'] = [[int(x), int(y), int(diff[y, x])] for y, x in np.argwhere(laid & ~allowed & ~fire & ~near_fire)[:6]]
        c['pastBlast'] = int((laid & ~allowed & ~fire & near_fire).sum())
        if c['case'] == 'fire':
            c['measured'] = None
            c['notRead'] = bool(not c['shift']['read'] and c['shift']['hitTick'] is not None)
            if c['notRead']:
                # the camera may be shaken and the drawn ball gives no place: not read for the place, named with what was counted raw
                c['rawOutside'], c['laidOutside'], c['outsideAt'] = c['laidOutside'], 0, []
            continue
        # the ring's angle about the knight, counted from the ball the way it turns (clockwise on the screen: the y axis points down)
        ang = (np.arctan2(yy + 0.5 - ky, xx + 0.5 - kx) - turn + math.pi) % (2 * math.pi) - math.pi
        tail = laid & ring & ~disc & ~fire & ~near_fire & (from_knight >= reach - n['half'] * rp)
        c['aheadPx'] = int((tail & (ang > 0)).sum())
        behind = np.degrees(-ang[tail & (ang < 0)])
        bins = np.bincount(behind.astype(int), minlength=181) if behind.size else np.zeros(181, int)
        full = [i for i in range(181) if bins[i] >= 3]
        c['cutSweepDeg'] = math.degrees(n['lengthInRadii'] * rp / reach)
        # the sweep is read only where no fireball's way or blast comes onto the ring behind the ball as far as the cut's tail reaches
        crossed = ring & ~disc & (ang < 0) & (-ang <= math.radians(c['cutSweepDeg'])) & (fire | near_fire)
        c['sweepDeg'] = None if crossed.any() else (float(full[-1] + 1) if full else 0.0)
        dx, dy, share, fit = fit_ball(rgb, ball_png, (bx, by), turn, rp, n['partRadiusPx'])
        c['measured'] = {'read': fit >= FIT, 'offsetPx': math.hypot(dx, dy), 'dx': dx, 'dy': dy, 'sizeShare': share, 'fit': fit, 'radiusPx': rp, 'reachPx': reach, 'turnDeg': math.degrees(turn)}
        c['_ball'] = (bx, by, rp)

    # the breaks
    for c in records:
        if c['laidOutside'] or c.get('aheadPx'):
            raise SystemExit(f"comet sheet: {c['file']}: {c['laidOutside']} px of the look outside its own places (the first, x, y, how far from the twin: {c['outsideAt']}), {c.get('aheadPx')} px ahead of the ball")
        if c['measured'] and c['sweepDeg'] is not None and abs(c['sweepDeg'] - c['cutSweepDeg']) > SWEEP:
            raise SystemExit(f"comet sheet: {c['file']}: the tail sweeps {c['sweepDeg']:.0f} degrees, the cut's {c['cutSweepDeg']:.0f}")
    fires = [c for c in records if c['case'] == 'fire']
    if sum(1 for c in fires if c['notRead']) * 10 > len(fires):
        raise SystemExit(f"comet sheet: {sum(1 for c in fires if c['notRead'])} of {len(fires)} cells of the fireball are not read for the place: {[c['file'] for c in fires if c['notRead']]}")
    for window in sorted({c['window'] for c in records}):
        balls = [c for c in records if c['window'] == window and c['measured']]
        covered = [c for c in balls if not c['measured']['read']]
        if len(covered) * 10 > len(balls):
            raise SystemExit(f"comet sheet: {window}: {len(covered)} of {len(balls)} pictures of the ball are covered or faint: {[c['file'] for c in covered]}")
        for c in balls:
            m = c['measured']
            if m['read'] and (m['offsetPx'] > 1.5 or abs(m['sizeShare'] - 1) > SIZE_STEP + 1e-9):
                raise SystemExit(f"comet sheet: {c['file']}: the ball is measured {m['offsetPx']:.2f} px off the rules' place at {m['sizeShare']:.2f} of the rules' radius (fit {m['fit']:.2f})")

    def words(c):
        m = c['measured']
        if m is None:
            sh = c['shift']
            past = f"the Fireball's flames past its circle {c['pastBlast']} px"
            if c['notRead']:
                return f"MEASURED: {c['laidPx']} px laid; NOT READ FOR THE PLACE: a blow took hp {sh['ticksAfterHit']} ticks before (the camera's shake) and the drawn ball gives no place; raw, by the rules' place: outside {c['rawOutside']} px; {past}", WARN
            if not sh['read']:
                return f"MEASURED: {c['laidPx']} px laid; outside {c['laidOutside']} px by the rules' place (the ball not in the cell or covered; no blow took hp just before); {past}", INK
            if sh['px'] > OFF:
                return f"MEASURED: THE STILL STANDS {sh['px']:.1f} px OFF THE RULES' PLACE, read on the drawn ball (fit {sh['fit']:.2f}): the camera's shake, a blow took hp {sh['ticksAfterHit']} ticks before; by the drawn place: {c['laidPx']} px laid; outside {c['laidOutside']} px; {past}", WARN
            return f"MEASURED: the drawn ball {sh['px']:.1f} px off the rules' place (fit {sh['fit']:.2f}); {c['laidPx']} px laid; outside {c['laidOutside']} px; {past}", INK
        sweep = f"the tail sweeps {c['sweepDeg']:.0f} deg (the cut: {c['cutSweepDeg']:.0f})" if c['sweepDeg'] is not None else "sweep not read (a fireball lies across the tail)"
        rest = f"outside {c['laidOutside']} px; ahead {c['aheadPx']} px; {sweep}" + (f"; the Fireball's flames past its circle {c['pastBlast']} px" if c['pastBlast'] else '')
        if m['read']:
            return f"MEASURED: the ball {m['offsetPx']:.1f} px off the rules' place, {m['sizeShare']:.2f} of the rules' radius (fit {m['fit']:.2f}); {rest}", INK
        return f"MEASURED: COVERED OR FAINT, not read: raw offset {m['offsetPx']:.1f} px (fit {m['fit']:.2f}); {rest}", WARN

    leaves = []
    for level, window in sorted({(c['level'], c['window']) for c in records}):
        cells = [c for c in records if c['level'] == level and c['window'] == window]
        cw, ch = cells[0]['cut'][2], cells[0]['cut'][3]
        rows = [case for case in CASES if any(c['case'] == case for c in cells)]
        cols = max(len([c for c in cells if c['case'] == case]) for case in rows)
        strip, gap = 92, 6
        W = cols * cw + (cols - 1) * gap
        balls = [c for c in cells if c['measured'] and c['measured']['read']]
        title = f"DUSK KNIGHT  ·  THE COMET FLAIL AS THE GAME DRAWS IT  ·  {FLOOR_WORDS[level]}  ·  {WINDOW_WORDS[window]}, true size"
        lines = [
            ((f"The game's own built page, my head over main {main_sha} with the look's name off the list of looks that wait and the ten frames of its part (fx-comet: the ball, its wreath, eight pieces of the tail, all cut by script from the fusion's own icon WE-FU4-3, a WORKING PICK, NOT APPROVED; no take) laid in the common pack by the packer's own code." if rev == 1 else f"REV {rev}: THE LOOK OFF THE LIST OF LOOKS THAT WAIT. The game's own built page of my head {head_sha} over main {main_sha}, as it is committed (the page's record says the commit, not dirty): the ten frames of its part (fx-comet: the ball, its wreath, eight pieces of the tail, all cut by script from the fusion's own icon WE-FU4-3; no take), the Flail's chain and the Fireball's own are read from the shared pack of the tree (public/assets/common). THE TWIN each cell was held against, at the same step of the same ride: a scratch of the same head with one line set in the painter so that it lays nothing. A WORKING LOOK: none is called finished before Brandon has approved the look sample.") + f" The real rules, seed 20261202, a new save, the rider's own steering, kept alive; THE FUSION IS CARRIED AS THE STARTER (the rules lay its shapes as for a fused one; the ride ends where a chest draws it a rank, which a fused weapon is never drawn).", INK),
            (f"Every cell is the window's own pixels, at no other scale: the three rows of the ball about the knight (the chain's root), the fireball's row about its landing place. The leaf is a JPG for its size limit; the cells' own pixels are held by sha256 in {stem}.measures.json. The floor's light in these cells (the middle pixel of the twin, of 255): {min(c['floorLight'] for c in cells):.0f} to {max(c['floorLight'] for c in cells):.0f}.", DIM),
            (f"MEASURED on these stills against THE TWIN (the same build, the painter laying nothing, the same steps of the same ride): no two cells equal pixel for pixel, every cell differs from its twin. The ball's place and size are read back from the drawn picture (the cut's own ball laid over the still at every pixel within {REACH} px and every size within {SIZES:.0%} in steps of {SIZE_STEP:.0%}; the best fit is the measure): "
             + (f"offset {max(c['measured']['offsetPx'] for c in balls):.1f} px at the most (0 wanted), size {min(c['measured']['sizeShare'] for c in balls):.2f} to {max(c['measured']['sizeShare'] for c in balls):.2f} of the rules' radius, in {len(balls)} of {len([c for c in cells if c['measured']])} pictures of the ball." if balls else "no picture of the ball could be read."), INK),
            (f"outside = laid pixels (differing from the twin by more than {SEEN} of 255) outside the ball's disc with its wreath, the ring the tail and sparks lie on, the chain's line and any fireball's way and blast, its dying ring's drift with it (0 wanted); the Fireball's own flames that reach past its circle (within {PAST} radii of a blast) are counted apart and named; a still a little after a blow that took hp stands off the rules' place by the camera's shake: there the places are read from the drawn ball and the cell says so;  ahead = laid pixels on the ring in front of the ball (0 wanted);  sweep = how far behind the ball the tail is laid, degrees about the knight, against the icon's own tail as cut. In a danger mark the scene holds the whole look down to {n['inMark']:.2f} of its strength (BALANCE-weapons.md l.1208).", DIM),
            ("NOT ON THIS LEAF: the ball larger than at Area 1 (no ride here gives the fusion Area; held by the test alone); the evolved or fused forms of other weapons beside it.", DIM),
            (PARTNER, INK),
        ]
        laid, hfont, head = head_of(lines, W)
        H = head + len(rows) * (strip + ch + gap)
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
        for t, ink, ty in laid:
            dr.text((16, ty), t, font=hfont, fill=ink)
        for ri, case in enumerate(rows):
            line = sorted([c for c in cells if c['case'] == case], key=lambda c: c['n'])
            y = head + ri * (strip + ch + gap)
            for ci, c in enumerate(line):
                x = ci * (cw + gap)
                l1 = f"{CASE_WORDS[case]}  ·  {COL_WORDS.get(c['col'], c['col'])}"
                marks = ', '.join(sorted({f"{k['mark'] or k['kind']} ({k['phase']})" for k in c['marks']})) or 'none'
                l2 = f"step {c['step']}, world tick {c['tick']}; {c['pxPerL']:.1f} px a L; bodies in the window {c['near']}, about the {'blast' if case == 'fire' else 'ball'} {c['pool'].get('inside')}; fireballs listed {c['fireballs']}" + (f", let go and still shown {c['letGo']}" if c['letGo'] else '')
                l2b = f"danger marks over the {'landing place' if case == 'fire' else 'ball'}: {marks}"
                l3, ink = words(c)
                dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, cw - 12), fill=INK)
                dr.text((x + 6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 45), l2b, font=fit_text(dr, l2b, FONT, 15, cw - 12), fill=DIM)
                dr.text((x + 6, y + 66), l3, font=fit_text(dr, l3, FONT, 15, cw - 12), fill=ink)
                im.paste(Image.fromarray(c['_rgb']), (x, y + strip))
        name = f"Dusk Knight - Comet Flail in the game{revw}, {FLOOR_NAME[level]}, {'computer' if window == 'wide' else 'upright phone'} - main {main_sha} - {W}x{H}.jpg"
        q = save_under(im, os.path.join(out, name))
        leaves.append({'file': name, 'size': [W, H], 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q})
        print(f"comet sheet: {name}  {leaves[-1]['bytes']} B, quality {q}")

    # THE BALL CLOSE: alone and in a mark, each floor and window, enlarged
    close = [c for c in records if c['col'] == 'q0' and c['case'] in ('alone', 'mark')]
    close.sort(key=lambda c: (c['case'], c['level'], c['window']))
    if close:
        side = int(max(CLOSE * c['_ball'][2] for c in close)) // 2 * 2
        strip, gap = 70, 6
        per = 4
        W = per * side * BIG + (per - 1) * gap
        title = f"DUSK KNIGHT  ·  THE COMET FLAIL'S BALL CLOSE, ENLARGED {BIG} TIMES (not true size: each a {side} px cut of a cell of the other leaves)"
        lines = [
            (f"The same stills as the other leaves (my head over main {main_sha}), the first step of the rows ALONE and IN A FOE'S DANGER MARK, cut about the rules' place of the ball and enlarged {BIG} times with no smoothing, so that the ball, its spikes, its wreath and the tail's root can be judged. In a mark the scene holds the look down to {n['inMark']:.2f} of its strength.", INK),
            (PARTNER, INK),
        ]
        laid, hfont, head = head_of(lines, W)
        rows_n = (len(close) + per - 1) // per
        H = head + rows_n * (strip + side * BIG + gap)
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 30, W - 32), fill=INK)
        for t, ink, ty in laid:
            dr.text((16, ty), t, font=hfont, fill=ink)
        for i, c in enumerate(close):
            x = (i % per) * (side * BIG + gap)
            y = head + (i // per) * (strip + side * BIG + gap)
            bx, by, rp = c['_ball']
            h, w = c['_rgb'].shape[:2]
            x0 = min(max(int(round(bx - side / 2)), 0), w - side)
            y0 = min(max(int(round(by - side / 2)), 0), h - side)
            cut = Image.fromarray(c['_rgb'][y0:y0 + side, x0:x0 + side]).resize((side * BIG, side * BIG), Image.NEAREST)
            l1 = f"{CASE_WORDS[c['case']]}  ·  {FLOOR_NAME[c['level']]}  ·  {'computer' if c['window'] == 'wide' else 'upright phone'}"
            l2 = f"step {c['step']}; {c['pxPerL']:.1f} px a L; the ball's radius {rp:.1f} px on the still"
            m = c['measured']
            l3 = f"MEASURED: {m['offsetPx']:.1f} px off, {m['sizeShare']:.2f} of the radius (fit {m['fit']:.2f})" + ('' if m['read'] else ': COVERED OR FAINT, not read')
            dr.text((x + 6, y + 3), l1, font=fit_text(dr, l1, BOLD, 17, side * BIG - 12), fill=INK)
            dr.text((x + 6, y + 25), l2, font=fit_text(dr, l2, FONT, 15, side * BIG - 12), fill=DIM)
            dr.text((x + 6, y + 46), l3, font=fit_text(dr, l3, FONT, 15, side * BIG - 12), fill=INK if m['read'] else WARN)
            im.paste(cut, (x, y + strip))
        name = f"Dusk Knight - Comet Flail in the game{revw}, the ball close, enlarged {BIG} times - main {main_sha} - {W}x{H}.jpg"
        q = save_under(im, os.path.join(out, name))
        leaves.append({'file': name, 'size': [W, H], 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q})
        print(f"comet sheet: {name}  {leaves[-1]['bytes']} B, quality {q}")

    keep = lambda c: {k: v for k, v in c.items() if not k.startswith('_')}
    json.dump({'main': main_sha, 'rev': rev, 'head': head_sha, 'pages': pages, 'twinPages': bare_pages, 'picks': {'seen': SEEN, 'reach': REACH, 'sizes': SIZES, 'sizeStep': SIZE_STEP, 'fit': FIT, 'paint': PAINT, 'grace': GRACE, 'past': PAST, 'shaken': SHAKEN, 'off': OFF, 'inside': INSIDE}, 'named': n,
               'leaves': leaves, 'cells': [keep(c) for c in records]}, open(os.path.join(out, f'{stem}.measures.json'), 'w'), indent=1)
    balls = [c for c in records if c['measured']]
    read = [c for c in balls if c['measured']['read']]
    print(f"comet sheet: {len(records)} cells, none equal, each differs from its twin; the ball read in {len(read)} of {len(balls)}: offset at most {max(c['measured']['offsetPx'] for c in read):.2f} px, "
          f"size {min(c['measured']['sizeShare'] for c in read):.2f} to {max(c['measured']['sizeShare'] for c in read):.2f}; outside {sum(c['laidOutside'] for c in records)} px in all "
          f"({sum(c['laidOutside'] for c in records if c['case'] == 'alone')} alone); ahead {sum(c['aheadPx'] for c in balls)} px; sweep {min(c['sweepDeg'] for c in balls if c['sweepDeg'] is not None):.0f} to {max(c['sweepDeg'] for c in balls if c['sweepDeg'] is not None):.0f} deg in {sum(1 for c in balls if c['sweepDeg'] is not None)} read (the cut: {balls[0]['cutSweepDeg']:.0f}); the Fireball's flames past its circle {sum(c['pastBlast'] for c in records)} px")
    fr = [c for c in fires if c['shift']['read']]
    shaken = [c for c in fr if c['shift']['px'] > OFF]
    print(f"comet sheet: the fireball's {len(fires)} cells: the drawn ball read in {len(fr)}; off the rules' place by at most {max([c['shift']['px'] for c in fr if c['shift']['px'] <= OFF] or [0]):.1f} px in {len(fr) - len(shaken)}; "
          f"SHAKEN (a blow took hp within {n['shakeTicks']} ticks before; the camera's shake, the twin shaken alike; the places read from the drawn ball): {[(c['file'], round(c['shift']['px'], 1), c['shift']['ticksAfterHit']) for c in shaken]}; "
          f"not read for the place: {[c['file'] for c in fires if c['notRead']]}")


if __name__ == '__main__':
    main()
