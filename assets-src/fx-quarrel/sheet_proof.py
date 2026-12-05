#!/usr/bin/env python3
"""The Crossbowman's QUARREL IN FLIGHT and the SIGHT GLINT on his W3: the sheet, by code alone, nothing built in
the game (the lead's order of Dec 5, 2026, 2:20 AM MT; the mapper's row O1398; the lead's word of 2:43 AM MT: a
shot flying up and one flying down the picture beside one along the row).

Run from the repository's root, the stills first (src/world/effects/dev/still.mjs --quarrel; the sheet's painter
src/world/effects/dev/quarrel.ts; the release point and the sight read from the knight's painter's release.json):
    node src/world/effects/dev/still.mjs --quarrel <T> --points <release.json> --windows wide --level <land 1's level> --out out/work/q_wide
    node src/world/effects/dev/still.mjs --quarrel floor:<T> --points <release.json> --windows wide --level 5.1 --out out/work/qfloor5_wide
    python3 assets-src/fx-quarrel/sheet_proof.py --main <main's short sha> --bodies <the bodies' sha> --pale 5.1 --dark 2.1 wide:<T> ipad:<T> phoneSideways:<T> phoneUpright:<T>

THE SCRIPT PROVES, on the drawn stills alone, before it writes a sheet:
  - every still set beside another is not equal to it pixel for pixel;
  - THE RELEASE: the bow's front end is found ON THE DRAWN BODY (the pixels the still with the body holds over
    the still without it, above the feet: the farthest column on his facing's side and the middle row of its
    paint) and the offset of the point the page laid from release.json is SAID (0 wanted);
  - THE FIRST STEP: the missile of a flight one step old is found on the still (its own paint, the shadow's
    taken out by its colour) and the offset of its middle from the place the painter's rule gives is SAID;
  - THE HEIGHT: the settled missile's middle over its shadow's middle, in px and in L (shot_flight_height_L wanted);
  - THE SHADOW: its width and height on the still (the disk's width times shot_shadow_w_share, h_share wanted);
  - THE FIT: every pixel of the collision disk lifted to the missile's middle lies within shot_fit_tolerance_L
    of a drawn pixel of the shot; the farthest is SAID;
  - THE DARK RIM: the least run of the rim's colour across the shaft, in device px (never under 2);
  - THE GLINT: its paint's middle against the sight's point of release.json (0 wanted) and its size;
  - ON THE PALEST AND THE DARKEST FLOOR: the plan's gauge for an edge (BALANCE-feel.md l.216), the 10th
    percentile of the contour's contrast, said pass or fail, never asserted.
PNGs into proof/ and the numbers into proof/quarrel-measured.json. Nothing is repainted.
"""
import re
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SEEN = 6
NEAR = 2
GAUGE = 3.0
PAD, BG, INK, DIM = 16, (24, 24, 28), (236, 236, 230), (170, 170, 164)
NAMES = {'wide': 'WIDE 1920x1080', 'ipad': 'IPAD 2048x1536', 'phoneSideways': 'SIDEWAYS PHONE 2556x1179', 'phoneUpright': 'UPRIGHT PHONE 1179x2556'}
LINE = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
SETTINGS = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))


def setting(name):
    s = SETTINGS[name] if name in SETTINGS else SETTINGS['settings'][name]
    return s['value']


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def wrapped(d, xy, text, fnt, fill, width, step=20):
    """Text laid inside `width` pixels, broken at spaces; returns the y under it."""
    x, y = xy
    line = ''
    for word in text.split(' '):
        trial = (line + ' ' + word).strip()
        if d.textlength(trial, font=fnt) > width and line:
            d.text((x, y), line, font=fnt, fill=fill); y += step; line = word
        else:
            line = trial
    if line:
        d.text((x, y), line, font=fnt, fill=fill); y += step
    return y


def linear(rgb):
    c = rgb.astype(np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin[..., 0] * 0.2126 + lin[..., 1] * 0.7152 + lin[..., 2] * 0.0722


def ratio(a, b):
    hi, lo = np.maximum(a, b), np.minimum(a, b)
    return (hi + 0.05) / (lo + 0.05)


# the quarrel's length as a share of the plan's most (the sheet's pick Q1), read off the painter's own file
QUARREL_LEN = float(re.search(r'^\s*len:\s*([0-9.]+),', open(os.path.join(ROOT, 'src', 'world', 'effects', 'dev', 'quarrel.ts')).read(), re.M).group(1))


def gauge(still, bare, contour, near=None):
    near = NEAR if near is None else near
    lum = linear(still)
    own = diff(still, bare)
    _, (iy, ix) = ndimage.distance_transform_edt(own, return_indices=True)
    out = []
    h, w = lum.shape
    for y, x in contour:
        floor = lum[iy[y, x], ix[y, x]]
        y0, y1, x0, x1 = max(0, y - near), min(h, y + near + 1), max(0, x - near), min(w, x + near + 1)
        part, mine = lum[y0:y1, x0:x1], own[y0:y1, x0:x1]
        out.append(float(ratio(part[mine], floor).max()) if mine.any() else 1.0)
    return np.array(out)


def diff(a, b, over=SEEN):
    return np.abs(a.astype(int) - b.astype(int)).sum(axis=2) > over


def hexrgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float64)


def shadow_like(still, bare, shadow_rgb, most):
    """The pixels of `still` that are the bare floor darkened toward the shadow's colour by at most `most`."""
    s, b = still.astype(np.float64), bare.astype(np.float64)
    to = shadow_rgb[None, None, :] - b
    den = (to * to).sum(axis=2)
    a = np.where(den > 0, ((s - b) * to).sum(axis=2) / np.maximum(den, 1e-9), 0)
    err = np.abs(s - (b + a[..., None] * to)).sum(axis=2)
    return (a > 0.01) & (a <= most + 0.03) & (err <= 9)


def window_of(arr, cx, cy, half):
    h, w = arr.shape[:2]
    x0, y0 = int(max(0, min(w - 2 * half, cx - half))), int(max(0, min(h - 2 * half, cy - half)))
    return x0, y0


def load(folder, facts, what):
    f = next(x for x in facts if x['what'] == what)
    return f, np.asarray(Image.open(os.path.join(folder, f['file'])).convert('RGB'))


def measure_flight(still, bare, shot, px, shadow_rgb):
    """One settled or young flight on a still: the missile's own paint and its shadow's, about the shot's places."""
    r = shot['r'] * px
    gx, gy = shot['groundPx']
    dx, dy = shot['drawnPx']
    reach = (setting('shot_body_max_len_L') + setting('shot_tail_len_L')) * px + 3 * r
    x0, x1 = int(max(0, min(gx, dx) - reach)), int(min(still.shape[1], max(gx, dx) + reach))
    y0, y1 = int(max(0, min(gy, dy) - reach)), int(min(still.shape[0], max(gy, dy) + reach))
    if x1 <= x0 or y1 <= y0:   # a shot off the window: nothing measured
        return {'shadowPx': 0, 'missilePx': 0}, np.zeros((0, 0), bool), np.zeros((0, 0), bool), (x0, y0)
    s, b = still[y0:y1, x0:x1], bare[y0:y1, x0:x1]
    own = diff(s, b)
    sh = shadow_like(s, b, shadow_rgb, setting('shot_shadow_alpha')) & own
    # a shadow is looked for where the rule lays one and nowhere else (a dark shaft over a dark floor is like a shadow to the colour test: seen Dec 5): the disk's box on the ground point, a soft edge and 2 px wider
    yy, xx = np.mgrid[y0:y1, x0:x1]
    room = setting('shot_shadow_feather_L') * px + 2
    sh &= (np.abs(xx + 0.5 - gx) <= r * setting('shot_shadow_w_share') + room) & (np.abs(yy + 0.5 - gy) <= r * setting('shot_shadow_h_share') + room)
    # the shadow's own piece: the one about the ground point
    lab, n = ndimage.label(sh)
    at = lab[int(min(max(gy - y0, 0), sh.shape[0] - 1)), int(min(max(gx - x0, 0), sh.shape[1] - 1))]
    shadow = lab == at if at else np.zeros_like(sh)
    missile = own & ~sh
    lab, n = ndimage.label(ndimage.binary_dilation(missile, iterations=1))
    at = lab[int(min(max(dy - y0, 0), sh.shape[0] - 1)), int(min(max(dx - x0, 0), sh.shape[1] - 1))]
    piece = (lab == at) & missile if at else np.zeros_like(sh)
    out = {'shadowPx': int(shadow.sum()), 'missilePx': int(piece.sum())}
    if shadow.any():
        ys, xs = np.nonzero(shadow)
        out['shadow'] = {'w': int(xs.max() - xs.min() + 1), 'h': int(ys.max() - ys.min() + 1), 'cx': round(float((xs.min() + xs.max()) / 2 + 0.5 + x0), 2), 'cy': round(float((ys.min() + ys.max()) / 2 + 0.5 + y0), 2),
                         'wantW': round(2 * r * setting('shot_shadow_w_share'), 2), 'wantH': round(2 * r * setting('shot_shadow_h_share'), 2), 'offGround': [round(float((xs.min() + xs.max()) / 2 + 0.5 + x0 - gx), 2), round(float((ys.min() + ys.max()) / 2 + 0.5 + y0 - gy), 2)]}
    if piece.any():
        # the missile without its tail: the tail is a blend (no pixel of it is far from the floor in every channel); the body and its lines are whole paint
        far = np.abs(s.astype(int) - b.astype(int)).max(axis=2)
        # the rule's word is `a drawn pixel of the shot`: for the fit a pixel is drawn where the still differs from the bare one AT ALL (the dark rim over a dark floor differs by less than what the eye's mask asks: seen Dec 5, 4.0 px read where 3.0 is drawn); the shadow's own box is left out
        # the shadow is not of the shot, but the DARK RIM is, and where a flight stands over its own shadow (flying down the
        # picture, one step old: its lead forward is its height up) the colour test took the rim for shadow: MEASURED Dec 5,
        # 4.0 px for 3.2 allowed, by that mistake alone. A pixel of the rim's own colour, whole (within 12 a channel of the
        # dark colour this crop shows most), is a drawn pixel of the shot wherever it lies.
        changed = np.abs(s.astype(int) - b.astype(int)).sum(axis=2) > 0
        darks = s[changed & (s.astype(int).sum(axis=2) <= 110)]
        if len(darks):
            vals, counts = np.unique(darks, axis=0, return_counts=True)
            rim = np.abs(s.astype(int) - vals[counts.argmax()].astype(int)).max(axis=2) <= 12
        else:
            rim = np.zeros_like(changed)
        drawn = changed & ~(sh & ~rim)
        away = ndimage.distance_transform_edt(~drawn)
        disk = np.hypot(*np.mgrid[y0:y1, x0:x1][::-1] - np.array([dx, dy])[:, None, None]) <= r
        out['fitFarthestPx'] = round(float(away[disk].max()), 2) if disk.any() else None
        out['fitFarthestSeenPx'] = round(float(ndimage.distance_transform_edt(~piece)[disk].max()), 2) if disk.any() else None
        out['fitWantedPx'] = round(setting('shot_fit_tolerance_L') * px, 2)
        out['box'] = [x0, y0, x1, y1]
    return out, piece, shadow, (x0, y0)


def lines_across(still, bare, shot, px):
    """The two lines across the shaft of a flight along the row: over the columns about the missile's middle, the pixels
    of the bright colour and of the dark rim's on each side of the shaft. A pixel counts for a line where it is that
    line's colour whole (within 10 a channel of the colour the still itself shows most); blended ones are said apart."""
    dx, dy = shot['drawnPx']
    r = int(np.ceil(shot['r'] * px)) + 6
    x0, y0 = int(dx) - 3, int(dy) - r
    s, b = still[y0:y0 + 2 * r, x0:x0 + 7].astype(int), bare[y0:y0 + 2 * r, x0:x0 + 7].astype(int)
    own = np.abs(s - b).sum(axis=2) > 0
    cols = s[own]
    def most(mask):
        vals, counts = np.unique(cols[mask], axis=0, return_counts=True)
        return vals[counts.argmax()]
    bright_rgb = most(cols[:, 0] >= 240)
    dark_rgb = most(cols.sum(axis=1) <= 110)
    is_bright = (np.abs(s - bright_rgb).max(axis=2) <= 10) & own
    is_dark = (np.abs(s - dark_rgb).max(axis=2) <= 10) & own
    blend_bright = (np.abs(s - bright_rgb).max(axis=2) <= 60) & own & ~is_bright
    mid = dy - y0
    rows_ = np.arange(s.shape[0])[:, None] + 0.5
    up, down = np.broadcast_to(rows_ < mid, is_bright.shape), np.broadcast_to(rows_ >= mid, is_bright.shape)
    med = lambda mask: float(np.median(mask.sum(axis=0)))
    return {'brightRgb': '#%02x%02x%02x' % tuple(int(v) for v in bright_rgb), 'darkRgb': '#%02x%02x%02x' % tuple(int(v) for v in dark_rgb),
            'brightPx': [med(is_bright & up), med(is_bright & down)], 'brightBlendedPx': [med(blend_bright & up), med(blend_bright & down)],
            'darkPx': [med(is_dark & up), med(is_dark & down)], 'columns': int(s.shape[1]),
            'wantedBrightPx': max(1, round(setting('shot_rim_bright_L') * px)), 'wantedDarkPx': max(2, round(setting('shot_rim_dark_L') * px))}


def body_core(piece, s, b, way, dx, dy, x0, y0, px):
    """The missile's body and lines along its way: the run of paint through its middle along the way (the tail is behind it and fainter)."""
    ys, xs = np.nonzero(piece)
    ux, uy = np.cos(way), np.sin(way)
    along = (xs + 0.5 + x0 - dx) * ux + (ys + 0.5 + y0 - dy) * uy
    across = -(xs + 0.5 + x0 - dx) * uy + (ys + 0.5 + y0 - dy) * ux
    strong = np.abs(s[ys, xs].astype(int) - b[ys, xs].astype(int)).max(axis=1)
    return along, across, strong


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    opt = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
    main_sha, bodies_sha, pale, dark = opt('--main', 'UNKNOWN'), opt('--bodies', 'UNKNOWN'), opt('--pale'), opt('--dark')
    shadow_rgb = hexrgb('#101112')
    for line in open(os.path.join(ROOT, 'game-plan', 'BALANCE-feel.md')) if os.path.exists(os.path.join(ROOT, 'game-plan', 'BALANCE-feel.md')) else []:
        m = re.search(r"contact-shadow colour `(#[0-9A-Fa-f]{6})`", line)
        if m:
            shadow_rgb = hexrgb(m.group(1))
    out = {'main': main_sha, 'bodies': bodies_sha, 'windows': {}}
    rows = []
    for arg in args:
        window, tick = arg.split(':')[0], int(arg.split(':')[1])
        folder = os.path.join(ROOT, 'out', 'work', f'q_{window}')
        facts = [f for f in json.load(open(os.path.join(folder, f'quarrel-{window}.json'))) if f['tick'] == tick]
        px = facts[0]['pxPerL']
        m = {'tick': tick, 'pxPerL': px, 'level': facts[0].get('level'), 'rideAs': facts[0].get('rideAs')}
        # THE RELEASE: the bow's front end on the drawn body
        fb, with_body = load(folder, facts, 's1-row-bare')
        fn, no_body = load(folder, facts, 's1-nobody')
        man = next(b for b in fb['seen']['bodies'] if b['id'] == fb['laid']['bowman'])
        gx, gy = man['groundPx']
        body = diff(with_body, no_body)
        assert body.sum() > 0, (window, 'the still with the body is the still without it')
        lab, n = ndimage.label(body)
        box = 1.4 * px
        near = np.zeros_like(body)
        near[int(max(0, gy - 2 * box)):int(gy + 0.2 * px), int(max(0, gx - box)):int(gx + box)] = True
        # above the feet: the contact shadow and the feet are not the bow
        up = np.zeros_like(body)
        up[:int(gy - 0.15 * px), :] = True
        b2 = body & near & up
        ys, xs = np.nonzero(b2)
        face = man['facing']
        front = xs.max() if face > 0 else xs.min()
        col = ys[np.abs(xs - front) <= 1]
        found = [float(front + (1 if face > 0 else 0)), float((col.min() + col.max()) / 2 + 0.5)]
        m['release'] = {'facing': face, 'key': man.get('key'), 'tiltRad': round(man.get('tilt', 0), 4), 'squash': round(man.get('squash', 0), 4), 'frontOnTheDrawnBodyPx': [round(found[0], 2), round(found[1], 2)], 'pointLaidPx': man['releasePx'], 'offsetPx': [round(man['releasePx'][0] - found[0], 2), round(man['releasePx'][1] - found[1], 2)],
                        'frontForwardL': round(abs(found[0] - gx) / px, 4), 'frontUpL': round((gy - found[1]) / px, 4), 'wantedForwardL': fb['points']['release']['forward'], 'wantedUpL': fb['points']['release']['up']}
        m['flights'] = {}
        cells = []
        for what in ('row', 'up', 'down'):
            fbare, bare = load(folder, facts, f's1-{what}-bare')
            ffirst, first = load(folder, facts, f's1-{what}-first')
            fall, allf = load(folder, facts, f's1-{what}')
            fgame, game = load(folder, facts, f's1-{what}-game')
            for a, b, why in ((first, bare, 'first/bare'), (allf, bare, 'flights/bare'), (allf, first, 'flights/first'), (game, bare, 'game/bare'), (game, allf, 'game/flights')):
                assert (a != b).any(), (window, what, why, 'equal pixel for pixel')
            s0 = ffirst['seen']['shots'][0]
            got, piece, shadow, (x0, y0) = measure_flight(first, bare, s0, px, shadow_rgb)
            fm = {'way': what, 'first': {'travelledL': round(s0['travelled'], 4), 'drawnWantedPx': s0['drawnPx'], 'heightL': round(s0['drawn']['height'], 4), 'sideL': round(s0['drawn']['side'], 4), 'leadL': round(s0['drawn'].get('lead', 0), 4), **got}}
            if piece.any():
                yy, xx = np.nonzero(piece)
                along, across, strong = body_core(piece, first[y0:, x0:][:piece.shape[0], :piece.shape[1]], bare[y0:, x0:][:piece.shape[0], :piece.shape[1]], s0['way'], s0['drawnPx'][0], s0['drawnPx'][1], x0, y0, px)
                fm['first']['middleOffAcrossPx'] = round(float((across.min() + across.max()) / 2), 2)
                fm['first']['aheadOfMiddlePx'] = round(float(along.max()), 2)
            settled = []
            for s in fall['seen']['shots']:
                g, pc, sh, (bx, by) = measure_flight(allf, bare, s, px, shadow_rgb)
                row = {'travelledL': round(s['travelled'], 3), **g}
                if pc.any() and sh.any():
                    along, across, strong = body_core(pc, allf[by:, bx:][:pc.shape[0], :pc.shape[1]], bare[by:, bx:][:pc.shape[0], :pc.shape[1]], s['way'], s['drawnPx'][0], s['drawnPx'][1], bx, by, px)
                    row['middleOffAcrossPx'] = round(float((across.min() + across.max()) / 2), 2)
                    row['acrossPx'] = round(float(across.max() - across.min()), 2)
                    row['aheadPx'] = round(float(along.max()), 2)
                    row['behindPx'] = round(float(-along.min()), 2)
                    row['heightOverShadowPx'] = round(float(g['shadow']['cy'] - s['drawnPx'][1]), 2) if what == 'row' and s['travelled'] >= setting('shot_settle_L') else None
                settled.append(row)
            fm['settled'] = settled
            m['flights'][what] = fm
            cells.append((what, bare, first, allf, game, fall, ffirst))
        # THE TWO LINES across the shaft of the settled flight along the row: the pixels of the bright colour and of the dark rim's, a side
        frow, rowstill = load(folder, facts, 's1-row')
        _, rowbare = load(folder, facts, 's1-row-bare')
        m['lines'] = lines_across(rowstill, rowbare, frow['seen']['shots'][1], px)
        # THE THREE LOOKS along the row: the lines hugging the painted quarrel alone, the same with the fit's ring, the code arrow of the first sheet
        m['looks'] = {}
        lookcells = []
        for look, tail in (('fitted', ''), ('hugged', '-hugged'), ('code', '-code')):
            fl_, st_ = load(folder, facts, f's1-row{tail}')
            ff_, fi_ = load(folder, facts, f's1-row-first{tail}')
            assert (st_ != rowbare).any() and (fi_ != rowbare).any(), (window, look, 'equal to the bare still')
            fits, seen_ = [], []
            for s in fl_['seen']['shots'] + ff_['seen']['shots'][:1]:
                g, pc, sh, _o = measure_flight(st_ if s in fl_['seen']['shots'] else fi_, rowbare, s, px, shadow_rgb)
                if g.get('fitFarthestPx') is not None:
                    fits.append(g['fitFarthestPx']); seen_.append(g['fitFarthestSeenPx'])
            m['looks'][look] = {'fitFarthestPx': max(fits), 'fitFarthestSeenPx': max(seen_), 'fitWantedPx': round(setting('shot_fit_tolerance_L') * px, 2), 'passes': bool(max(fits) <= setting('shot_fit_tolerance_L') * px),
                                'unlikeFittedPx': int((st_ != rowstill).any(axis=2).sum())}
            lookcells.append((look, st_, fl_))
        assert m['looks']['hugged']['unlikeFittedPx'] > 0 and m['looks']['code']['unlikeFittedPx'] > 0, (window, 'two looks are equal pixel for pixel')
        # THE GLINT
        m['glint'] = []
        gl = []
        for f in facts:
            mm = re.fullmatch(r'tell-s(\d+)', f['what'])
            if not mm:
                continue
            _, lit = load(folder, facts, f['what'])
            _, unlit = load(folder, facts, f['what'] + '-noglint')
            bodyf = next(b for b in f['seen']['bodies'] if b['id'] == f['laid']['bowman'])
            d = diff(lit, unlit, 0)
            row = {'tellShare': int(mm.group(1)) / 100, 'w3Share': None if bodyf['glint'] is None else round(bodyf['glint'], 3), 'paintedPx': int(d.sum()), 'sightPx': bodyf['sightPx']}
            if d.any():
                ys, xs = np.nonzero(d)
                row.update({'w': int(xs.max() - xs.min() + 1), 'h': int(ys.max() - ys.min() + 1), 'offsetPx': [round(float((xs.min() + xs.max()) / 2 + 0.5 - bodyf['sightPx'][0]), 2), round(float((ys.min() + ys.max()) / 2 + 0.5 - bodyf['sightPx'][1]), 2)]})
                g = gauge(lit, unlit, np.argwhere(d & ~ndimage.binary_erosion(d)))
                row['contourP10'] = round(float(np.percentile(g, 10)), 2)
            assert (row['w3Share'] is None) == (row['paintedPx'] == 0), (window, f['what'], 'a glint outside W3, or none in it', row)
            m['glint'].append(row)
            gl.append((row, lit, unlit, bodyf))
        assert any(r['paintedPx'] > 0 for r in m['glint']), (window, 'no still holds a glint')
        out['windows'][window] = m
        rows.append((window, m, cells, gl, man, lookcells))
        print(window, json.dumps(m)[:3000])
    # ON THE PALEST AND THE DARKEST FLOOR
    floors = []
    for tag, lvl in (('pale', pale), ('dark', dark)):
        if not lvl:
            continue
        for window in [a.split(':')[0] for a in args]:
            folder = os.path.join(ROOT, 'out', 'work', f'qfloor{lvl.split(".")[0]}_{window}')
            if not os.path.exists(folder):
                continue
            facts = json.load(open(os.path.join(folder, f'quarrel-{window}.json')))
            px = facts[0]['pxPerL']
            fbare, bare = load(folder, facts, 'bare')
            ffl, fl = load(folder, facts, 'flights')
            fg, game = load(folder, facts, 'game')
            assert (fl != bare).any() and (game != bare).any() and (game != fl).any(), (window, lvl, 'equal pixel for pixel')
            # THE PLACES OF THE FACTS ARE PROVED ON THE DRAWN STILL before one of them is used: the shadows of the flights along the row (free of the tail) lie on their ground points. A still caught in the camera's shake stands off them (SEEN Dec 5: the wide still of level 2.1 at tick 600, every shadow 5 px right and 5 px down): it is refused, another tick is asked
            changed = np.abs(fl.astype(int) - bare.astype(int)).sum(axis=2) > 0
            offs = []
            for s in ffl['seen']['shots']:
                if abs(np.sin(s['way'])) > 0.5:
                    continue
                gx, gy = s['groundPx']
                hw, hh = int(s['r'] * px * setting('shot_shadow_w_share')) + 4, int(s['r'] * px * setting('shot_shadow_h_share')) + 4
                x0, y0 = int(gx) - hw, int(gy) - hh
                ys, xs = np.nonzero(changed[y0:y0 + 2 * hh, x0:x0 + 2 * hw])
                if len(xs):
                    offs.append((xs.mean() + 0.5 + x0 - gx, ys.mean() + 0.5 + y0 - gy))
            assert offs, (window, lvl, 'no shadow of a flight along the row was found')
            shift = [round(float(np.median([o[0] for o in offs])), 2), round(float(np.median([o[1] for o in offs])), 2)]
            assert abs(shift[0]) <= 1 and abs(shift[1]) <= 1, (window, lvl, 'the still stands off the places its facts say (a shake of the camera?): another tick', shift)
            per = []
            for s in ffl['seen']['shots']:
                g, pc, sh, (bx, by) = measure_flight(fl, bare, s, px, shadow_rgb)
                if not pc.any():
                    continue
                full = np.zeros(fl.shape[:2], bool)
                full[by:by + pc.shape[0], bx:bx + pc.shape[1]] = pc
                contour = np.argwhere(full & ~ndimage.binary_erosion(full))
                # the gauge is an EDGE's: of the missile and its two lines, not of the tail, which the rule fades to nothing (BALANCE-feel.md l.201: with the tail in, the 10th percentile read 1.0 to 1.2 on every floor, Dec 5)
                ux, uy = np.cos(s['way']), np.sin(s['way'])
                along = (contour[:, 1] + 0.5 - s['drawnPx'][0]) * ux + (contour[:, 0] + 0.5 - s['drawnPx'][1]) * uy
                back = (setting('shot_body_max_len_L') * QUARREL_LEN / 2 + setting('shot_rim_dark_L') + setting('shot_rim_bright_L')) * px + 1
                contour = contour[along >= -back]
                gg = gauge(fl, bare, contour)
                # a shot's edge is its TWO lines, the dark outside and the bright just inside it (l.200): on a dark floor the dark line is the floor's own depth and the bright one carries the shot, and it lies farther in than a body's gauge looks (2 px). Both are said: within 2 px, and within the two lines' own width
                lines = int(np.ceil((setting('shot_rim_dark_L') + setting('shot_rim_bright_L')) * px))
                g2 = gauge(fl, bare, contour, lines)
                ring = ndimage.binary_dilation(full, iterations=8) & ~full
                per.append({'way': round(s['way'], 3), 'floorOf255': round(float(np.median(bare[ring].mean(axis=1))), 1), 'floorLinear': round(float(np.median(linear(bare)[ring])), 4), 'p10': round(float(np.percentile(gg, 10)), 2), 'median': round(float(np.median(gg)), 2), 'linesPx': lines, 'p10Lines': round(float(np.percentile(g2, 10)), 2),
                            'fitFarthestPx': g.get('fitFarthestPx'), 'drawnPx': s['drawnPx'], 'groundPx': s['groundPx'], 'shadowW': g.get('shadow', {}).get('w'), 'shadowH': g.get('shadow', {}).get('h')})
            per.sort(key=lambda p: p['floorLinear'])
            pick = per[-1] if tag == 'pale' else per[0]
            fm = {'level': lvl, 'window': window, 'pxPerL': px, 'tick': facts[0]['tick'], 'rideAs': facts[0].get('rideAs'), 'flights': len(per), 'worstP10': min(p['p10'] for p in per), 'allPass': all(p['p10'] >= GAUGE for p in per), 'linesPx': per[0]['linesPx'], 'worstP10Lines': min(p['p10Lines'] for p in per), 'allPassLines': all(p['p10Lines'] >= GAUGE for p in per), 'stillShiftPx': shift,
                  'fitFarthestPx': max(p['fitFarthestPx'] for p in per), 'fitWantedPx': round(setting('shot_fit_tolerance_L') * px, 2), 'shown': pick, 'floorsOf255': [per[0]['floorOf255'], per[-1]['floorOf255']]}
            out.setdefault(tag, {})[window] = fm
            floors.append((tag, window, fm, bare, fl, game, per))
            print(tag, window, json.dumps(fm))
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(out, open(os.path.join(HERE, 'proof', 'quarrel-painted-measured.json'), 'w'), indent=1)
    f, small = font(19), font(15)
    made = []
    # SHEET 1: the release and the glint, a row a window, at 100 percent and at 300
    Z = 3
    for window, m, cells, gl, man, lookcells in rows:
        px = m['pxPerL']
        cw, ch = int(2.4 * px), int(1.8 * px)
        gx, gy = man['groundPx']
        cols = []
        lit = [g for g in gl if g[0]['paintedPx'] > 0]
        best = lit[-1] if lit else gl[-1]
        cols.append(('W3, no glint (the game today)', best[2], best[3]['sightPx']))
        cols.append((f'W3, the glint (W3 share {best[0]["w3Share"]})', best[1], best[3]['sightPx']))
        for what, bare, first, allf, game, fall, ffirst in cells:
            cols.append((f'S1, flying {what}: the first step', first, ffirst['seen']['shots'][0]['drawnPx']))
        sheet = Image.new('RGB', (max(PAD + len(cols) * (cw * Z + PAD), 2300), 130 + ch * Z + 190), BG)
        d = ImageDraw.Draw(sheet)
        d.text((PAD, PAD), f'O1398, the Crossbowman\'s SIGHT GLINT on W3 and his QUARREL LEAVING THE BOW on S1, {NAMES.get(window, window)}, {px:.1f} px a L, at 300 percent. THE MISSILE IS PAINTED (one take of fx-quarrel, kept); the two lines and the tail are code. A sheet: nothing built in the game.', font=f, fill=INK)
        d.text((PAD, PAD + 28), f'Main {main_sha}; the body and release.json of the knight\'s painter {bodies_sha}; {m["rideAs"] or "a stored ride"}; tick {m["tick"]}. The dev page shows the living Crossbowman nearest the knight in the act and lays stand-in shots as the rules lay them.', font=small, fill=DIM)
        r = m['release']
        d.text((PAD, PAD + 50), f'MEASURED on these stills: the outermost drawn pixel of the bow\'s front end (its dark outline with it) stands {r["frontForwardL"]} L forward, {r["frontUpL"]} L up of his ground point; release.json says {r["wantedForwardL"]}, {r["wantedUpL"]} on the key; the point laid, turned with the body\'s lean on {r["key"]} ({r["tiltRad"]} rad), lies {r["offsetPx"][0]:+g}, {r["offsetPx"][1]:+g} px from that pixel (0 wanted).', font=small, fill=INK)
        d.text((PAD, PAD + 72), LINE, font=small, fill=DIM)
        for i, (label, arr, (cx, cy)) in enumerate(cols):
            x = PAD + i * (cw * Z + PAD)
            x0, y0 = int(gx + 0.25 * px * face) - cw // 2, int(gy - 0.35 * px) - ch // 2
            x0, y0 = max(0, min(arr.shape[1] - cw, x0)), max(0, min(arr.shape[0] - ch, y0))
            sheet.paste(Image.fromarray(arr[y0:y0 + ch, x0:x0 + cw]).resize((cw * Z, ch * Z), Image.NEAREST), (x, 130))
            d.text((x, 108), label, font=small, fill=INK)
            said = []
            if i == 1:
                g = best[0]
                said = [f'glint {g["w"]}x{g["h"]} px, {g["paintedPx"]} px painted', f'its middle {g["offsetPx"][0]:+g}, {g["offsetPx"][1]:+g} px from the sight\'s point (0 wanted)', f'contour contrast, 10th percentile: {g["contourP10"]}:1 ({"pass" if g["contourP10"] >= GAUGE else "FAIL"} of {GAUGE:g}:1)']
            if i >= 2:
                fm = m['flights'][cells[i - 2][0]]['first']
                said = [f'one step flown ({fm["travelledL"]} L): height {fm["heightL"]} L, {fm["leadL"]:+g} L ahead of its ground point along its way, {fm["sideL"]:+g} L beside it', f'missile {fm["missilePx"]} px; THE SLIDE: its middle {fm.get("middleOffAcrossPx", "?")} px off its way\'s line through the place the rule gives (0 wanted)', f'fit: the disk\'s farthest pixel {fm.get("fitFarthestPx")} px from paint ({fm.get("fitWantedPx")} allowed)']
            yy = 130 + ch * Z + 8
            for line in said:
                yy = wrapped(d, (x, yy), line, small, INK, cw * Z)
        path = os.path.join(HERE, 'proof', f'Dusk Knight - O1398 Crossbowman sight glint and PAINTED quarrel leaving the bow, {window}, 300 percent - main {main_sha} - {sheet.width}x{sheet.height}.png')
        sheet.save(path, optimize=True)
        made.append(path)
    # SHEET 2: the flights at 100 percent, a row a window: along the row, up, down, each beside the game's today
    # a sheet holds two windows (four made a file over the 3,000,000 B a proof may weigh: MEASURED 3,114,135 B, Dec 5)
    for part in range(0, len(rows), 2):
        rows2 = rows[part:part + 2]
        tiles = []
        for window, m, cells, gl, man, lookcells in rows2:
            px = m['pxPerL']
            gx, gy = man['groundPx']
            for what, bare, first, allf, game, fall, ffirst in cells:
                pts = [s['drawnPx'] for s in fall['seen']['shots']] + [s['groundPx'] for s in fall['seen']['shots']] + [[gx, gy - 0.6 * px], [gx, gy + 0.2 * px]]
                xs, ys = [p[0] for p in pts], [p[1] for p in pts]
                mrg = 0.7 * px
                x0, x1 = int(max(0, min(xs) - mrg)), int(min(allf.shape[1], max(xs) + mrg))
                y0, y1 = int(max(0, min(ys) - mrg)), int(min(allf.shape[0], max(ys) + mrg))
                tiles.append((window, what, allf[y0:y1, x0:x1], game[y0:y1, x0:x1], m))
        wmax = max(t[2].shape[1] for t in tiles)
        H = 120 + sum(max(t[2].shape[0], 60) + 64 for t in tiles) + 20
        sheet = Image.new('RGB', (max(PAD * 3 + 2 * wmax, 1900), H), BG)
        d = ImageDraw.Draw(sheet)
        d.text((PAD, PAD), 'O1398, the QUARREL IN FLIGHT at 100 percent: three moments of one flight in one still, along the row, up and down the picture. LEFT the sheet\'s look, RIGHT what the game lays today.', font=f, fill=INK)
        d.text((PAD, PAD + 28), f'Main {main_sha}; bodies {bodies_sha}. The keys only mirror: his bow points along the row whatever way he shoots (the lead\'s word of 2:43 AM MT: judged on this sheet). The missile is the painted piece of fx-quarrel; lines and tail by code; nothing built in the game. B: laid from the release point turned about the bow\'s hub by the aim. C: the bright line never fewer whole pixels than the plain dark rim.', font=small, fill=DIM)
        d.text((PAD, PAD + 50), LINE, font=small, fill=DIM)
        y = 120
        for window, what, a, g, m in tiles:
            fm = m['flights'][what]
            st = [s for s in fm['settled'] if 'acrossPx' in s]
            hs = [s['heightOverShadowPx'] for s in st if s.get('heightOverShadowPx') is not None]
            sw = [f'{s["shadow"]["w"]}x{s["shadow"]["h"]}' for s in fm['settled'] if 'shadow' in s]
            want = next((s['shadow'] for s in fm['settled'] if 'shadow' in s), {})
            d.text((PAD, y), f'{NAMES.get(window, window)}, {m["pxPerL"]:.1f} px a L, flying {what}: lengths flown {[s["travelledL"] for s in fm["settled"]]} L (the first while it settles from the bow\'s front end to its line, over {setting("shot_settle_L")} L)', font=small, fill=INK)
            d.text((PAD, y + 20), f'MEASURED: ' + (f'shadows {", ".join(sw)} px ({want.get("wantW")}x{want.get("wantH")} wanted); ' if sw else 'no shadow found whole (the tail or the missile lies over it); ') + (f'height over the shadow {hs} px ({round(setting("shot_flight_height_L") * m["pxPerL"], 2)} wanted); ' if hs else '') + f'fit farthest {[s.get("fitFarthestPx") for s in fm["settled"]]} px ({fm["first"].get("fitWantedPx")} allowed)', font=small, fill=INK)
            sheet.paste(Image.fromarray(a), (PAD, y + 44))
            sheet.paste(Image.fromarray(g), (PAD * 2 + wmax, y + 44))
            y += max(a.shape[0], 60) + 64
        path = os.path.join(HERE, 'proof', f'Dusk Knight - O1398 PAINTED quarrel in flight along the row, up and down, {' and '.join(r[0] for r in rows2)}, 100 percent - main {main_sha} - {sheet.width}x{sheet.height}.png')
        sheet.save(path, optimize=True)
        made.append(path)
    # SHEET 4: the three looks along the row at 100 and 300 percent, a row a window
    Z = 3
    cw, ch = 150, 80
    sheet = Image.new('RGB', (max(PAD + 3 * (cw + cw * Z + PAD * 2), 2700), 150 + len(rows) * (ch * Z + 110) + 10), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'O1398, THE FIT of the painted quarrel: the same settled flight along the row under three looks, at 100 and at 300 percent. Nothing built in the game.', font=f, fill=INK)
    d.text((PAD, PAD + 28), f'Main {main_sha}; bodies {bodies_sha}. FITTED: the two lines hug the painted outline and also stand as a ring whose outer edge is one pixel short of shot_fit_tolerance_L inside the disk. HUGGED: the hugging lines alone. CODE: the arrow of the first sheet, no painted piece (the stand-in where no piece is cut).', font=small, fill=DIM)
    d.text((PAD, PAD + 50), 'MEASURED on each still (BALANCE-feel.md l.202): the farthest point of the collision disk, lifted to the missile\'s middle, from a drawn pixel of the shot (missile, lines, tail), over the three settled flights and the first step; shot_fit_tolerance_L allowed. The stills are proved unlike pixel for pixel.', font=small, fill=INK)
    d.text((PAD, PAD + 72), LINE, font=small, fill=DIM)
    for j, (window, m, cells, gl, man, lookcells) in enumerate(rows):
        y = 150 + j * (ch * Z + 110)
        ln = m['lines']
        d.text((PAD, y - 22), f'{NAMES.get(window, window)}, {m["pxPerL"]:.1f} px a L. THE LINES across the shaft (C), above and below it: bright {ln["brightPx"]} px whole and {ln["brightBlendedPx"]} blended ({ln["wantedBrightPx"]} by shot_rim_bright_L alone); dark rim {ln["darkPx"]} px ({ln["wantedDarkPx"]} by shot_rim_dark_L).', font=small, fill=INK)
        for i, (look, arr, fl_) in enumerate(lookcells):
            x = PAD + i * (cw + cw * Z + PAD * 2)
            sx, sy = fl_['seen']['shots'][1]['drawnPx']
            x0, y0 = max(0, min(arr.shape[1] - cw, int(sx - cw / 2))), max(0, min(arr.shape[0] - ch, int(sy - ch / 2)))
            tile = Image.fromarray(arr[y0:y0 + ch, x0:x0 + cw])
            sheet.paste(tile, (x, y))
            sheet.paste(tile.resize((cw * Z, ch * Z), Image.NEAREST), (x + cw + 6, y))
            lk = m['looks'][look]
            for k, line in enumerate((f'{look.upper()}: the disk\'s farthest point {lk["fitFarthestPx"]} px from paint',
                                      f'({lk["fitWantedPx"]} allowed): {"PASSES" if lk["passes"] else "FAILS"}',
                                      f'unlike the fitted still on {lk["unlikeFittedPx"]} px' if look != 'fitted' else 'the sheets\' look')):
                d.text((x + cw + 6, y + ch * Z + 6 + k * 19), line, font=small, fill=INK)
    path = os.path.join(HERE, 'proof', f'Dusk Knight - O1398 PAINTED quarrel the fit under three looks, {len(rows)} windows, 100 and 300 percent - main {main_sha} - {sheet.width}x{sheet.height}.png')
    sheet.save(path, optimize=True)
    made.append(path)
    # SHEET 3: the palest and the darkest floor, the four windows, at 100 percent
    if floors:
        cw, ch = 300, 150
        sheet = Image.new('RGB', (PAD + 4 * (2 * cw + PAD * 2), 130 + len({t for t, *_ in floors}) * (ch + 130) + 10), BG)
        d = ImageDraw.Draw(sheet)
        d.text((PAD, PAD), 'O1398, the QUARREL IN FLIGHT on the PALEST and the DARKEST floor the game shows, the four windows, at 100 percent. In each pair: LEFT the sheet\'s look, RIGHT what the game lays today.', font=f, fill=INK)
        d.text((PAD, PAD + 28), f'Main {main_sha}. The floors of lands 2 to 8 are the scene\'s stand-ins by code in the plan\'s median ground (GAME-PLAN-settings.md l.214 to l.221): palest LA5, darkest LA2. Flights that leave no bow, settled, laid by the dev page; of each window the flight on the palest (or darkest) floor under it.', font=small, fill=DIM)
        d.text((PAD, PAD + 50), 'MEASURED by the plan\'s gauge for an edge (BALANCE-feel.md l.216): the 10th percentile over the missile\'s contour of the contrast of its best ink within 2 px against the nearest floor, and the same within the two lines of the shot (the dark and the bright one); 3.0:1 passes.', font=small, fill=INK)
        d.text((PAD, PAD + 72), LINE, font=small, fill=DIM)
        order = [a.split(':')[0] for a in args]
        for tag, window, fm, bare, fl, game, per in floors:
            j = 0 if tag == 'pale' else (1 if any(t == 'pale' for t, *_ in floors) else 0)
            i = order.index(window)
            x, y = PAD + i * (2 * cw + PAD * 2), 130 + j * (ch + 130)
            p = fm['shown']
            cx, cy = (p['drawnPx'][0] + p['groundPx'][0]) / 2, (p['drawnPx'][1] + p['groundPx'][1]) / 2
            x0, y0 = max(0, min(fl.shape[1] - cw, int(cx - cw / 2))), max(0, min(fl.shape[0] - ch, int(cy - ch / 2)))
            sheet.paste(Image.fromarray(fl[y0:y0 + ch, x0:x0 + cw]), (x, y))
            sheet.paste(Image.fromarray(game[y0:y0 + ch, x0:x0 + cw]), (x + cw + 4, y))
            for k, line in enumerate((f'{tag.upper()} floor, level LA{fm["level"]}, {NAMES.get(window, window)}', f'{fm["pxPerL"]:.1f} px a L; floor {p["floorOf255"]:g} of 255', f'this flight: 10th percentile {p["p10"]}:1, median {p["median"]}:1',
                                      f'all {fm["flights"]} flights, worst: {fm["worstP10"]}:1 within 2 px ({"all pass" if fm["allPass"] else "NOT all"})', f'{fm["worstP10Lines"]}:1 within its two lines, {fm["linesPx"]} px ({"all pass" if fm["allPassLines"] else "NOT all"})', f'fit farthest {fm["fitFarthestPx"]} px ({fm["fitWantedPx"]} allowed); ' + (f'shadow {p["shadowW"]}x{p["shadowH"]} px' if p["shadowW"] else 'its shadow lies under its tail'))):
                d.text((x, y + ch + 6 + k * 19), line, font=small, fill=INK)
        path = os.path.join(HERE, 'proof', f'Dusk Knight - O1398 PAINTED quarrel in flight on the palest and the darkest floor, four windows, 100 percent - main {main_sha} - {sheet.width}x{sheet.height}.png')
        sheet.save(path, optimize=True)
        made.append(path)
    for path in made:
        size = os.path.getsize(path)
        assert size <= 3_000_000, (path, size)
        print(os.path.relpath(path, ROOT), size)


if __name__ == '__main__':
    main()
