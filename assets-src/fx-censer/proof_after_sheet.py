#!/usr/bin/env python3
"""
O1036, THE PROOF AFTER (kit/addenda/022-the-censers-smoke-outside-a-mark.md, rule 7; kit/addenda/049, rules 6 and 7; the lead's order of
Dec 8, 2026, 11:17 AM MT): the stills of the BUILT GAME, the scene showing the Censer's smoke outside a mark at its own setting
(`censer_smoke_alpha_max_outside_mark`) by a layer of its own, the pack holding the curl with the paler line. The palest paving and the darkest
floor, the computer and the upright phone, a mark half way through its tell with the smoke over it, a gem in the smoke.

OF THE GAME in every still: the scene, its two layers and their strengths, the smoke's painter, the pack, R87 and R88. NOT OF THE GAME: the
danger mark, a STAND-IN (a copy of a mark of a ride, laid by the dev page into a copy of the state, half way through its tell: dev.ts,
marksStand), and the ride's rider (the dev page's own, kept alive). The mark is therefore READ BACK FROM THE DRAWN PICTURE, never from the
state it was laid into.

THE STILLS: assets-src/fx-censer/proof_after_stills.sh <pack> stills. Then:
    DK_MAIN=<main> DK_SCENE=<the scene's sha> DK_PACK=<the pack's sha> [DK_LOOK=1] python3 -u assets-src/fx-censer/proof_after_sheet.py
    DK_LOOK=1: to /tmp/pa/look, no proof file.

THE SCRIPT PROVES ON THE STILLS THEMSELVES and stops where one fails, before a leaf is written:
  (1) THE STRENGTH, READ BACK FROM THE DRAWN TREE (dev.ts, smokeShown): the smoke's own picture is shown at the setting brought down to a whole
      step of a screen's channel; nothing of the page's hand is on it (the page's `own` twin is the game's still pixel for pixel);
  (2) THE MARK, READ BACK FROM THE DRAWN PICTURE (the still with it against the still without, no ground look in either): a circle fitted to
      the farthest changed px along RAYS rays; its middle against the place the scene's camera gives (the offset said, 0 wanted, held to SLACK)
      and its radius against the mark as painted. A ray a body covers is left out and counted; over COVERED of the round covered the place is
      not read (the raw offset said). Its share of its tell is its own tellAt and liveAt against the still's tick (0.5 wanted);
  (3) THE SMOKE (the still without the mark against the still with no ground look and no mark) lies within the Censer's circle about the
      place the scene lists it at; and SMOKE LIES OVER THE MARK: px of it inside the mark as painted, counted (IN_MARK_PX at least);
  (4) THE STRENGTH MEASURED ON THE PICTURE against a yardstick: the same tick drawn by the scene with its hold inside a mark switched off, in
      which by the scene's own rule the smoke lies in the one layer at `weapon_ground_alpha_max` in every place (that strength read back from
      the drawn tree). OUTSIDE the mark as painted, where a curl asks its whole, the game's smoke is the setting over the cap times
      the yardstick's (read px by px, the strongest hundredth, held to STRENGTH_SLACK over and twice that under). INSIDE the mark it is at or under the setting times `effect_in_mark_alpha` (rule 2 of addendum 022);
  (5) A GEM IN THE SMOKE: the scene lists a gem inside the Censer's circle at the still's tick; its blue is counted at its place and the gem
      said READ or COVERED;
  (6) THE FLOORS: the median light of the bare floor in the cut (no ground look, no mark), said; the palest lighter than the darkest in both windows;
  (7) the four game stills are four unlike pictures, and each cut of a leaf holds px of smoke.
No number of the game is typed here: the settings are read by name from src/data.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
PROOF = HERE / 'proof'
MAIN = os.environ.get('DK_MAIN', '')[:8]
SCENE = os.environ.get('DK_SCENE', '')[:8]
PACK = os.environ.get('DK_PACK', '')[:8]
LOOK = os.environ.get('DK_LOOK', '') == '1'
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
SETTINGS = json.loads((ROOT / 'src/data/settings.json').read_text())
SMOKE = SETTINGS['censer_smoke_alpha_max_outside_mark']['value']
CAP = SETTINGS['weapon_ground_alpha_max']['value']
IN_MARK = SETTINGS['effect_in_mark_alpha']['value']
OUTSET = SETTINGS['mark_paint_outset_L']['value']
WHOLE = 255            # a screen's channel, a fact of the screen
SLACK = 3              # PICK: px the drawn mark's middle may lie off the scene's (a soft rim's last px, the camera's rounding)
STRENGTH_SLACK = 0.02  # PICK: how far a strength measured on the picture may lie off the wanted (a channel's rounding on faint px)
SEEN = 8               # PICK: a change of a channel an eye catches
BLUE = 20              # PICK: px of a gem's blue at its place for it to count as read on the still
RAYS = 720             # PICK: rays the drawn rim is read along
FIT = 1.5              # PICK: px a ray's end may lie off the fitted rim before it counts as covered
COVERED = 0.25         # PICK: the share of a rim that may be covered for its place still to be read from the rest
RIM = 3                # PICK: px left out on either side of the mark's painted rim (its soft edge)
STRONG = 32            # PICK: steps of a channel the yardstick's smoke changes a px by for the px to be read by itself
IN_MARK_PX = 200       # PICK: px of smoke inside the mark for "the smoke over it" to be claimed
CUT_L = (5.4, 4.2)     # PICK: a cut of the leaf in L (the longer side along the mark's way from him)
DETAIL_L = (1.25, 1.05)  # PICK: a detail's cut in L, shown at DETAIL_X
DETAIL_X = 3
CAP_B = 3_000_000
FLOORS = [('p', 'the palest paving'), ('d', 'the darkest floor')]
WINDOWS = [('wide', 'THE COMPUTER', 'computer'), ('phoneUpright', 'THE UPRIGHT PHONE', 'upright phone')]
BG, INK, DIM, WARM = (16, 16, 20), (236, 236, 240), (168, 168, 178), (255, 214, 130)


def die(msg):
    print(f'proof after sheet: STOPPED: {msg}', file=sys.stderr)
    sys.exit(1)


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(ROOT / p).convert('RGB')).astype(np.int32)


def diff(a, b):
    return np.abs(a - b).max(axis=2)


def one_case(floor, window):
    d = WORK / f'pa_{floor}_{window}'
    files = sorted(d.glob('FACTS-*.json'))
    if not files:
        die(f'no stills of {floor} {window}')
    facts = json.loads(files[0].read_text())
    stills = [s for s in facts['stills'] if 'groundAs' in s]
    if len(stills) != 1:
        die(f'{floor} {window}: {len(stills)} stills with twins, one wanted')
    s = stills[0]
    L = s['pxPerL']
    twins = {str(t['asked']): t for t in s['groundAs']}
    if set(twins) != {'0', 'own'}:
        die(f'{floor} {window}: the twins asked are {sorted(twins)}')
    game, game_bare = load(s['file']), load(s['nomarks'])
    none, none_bare = load(twins['0']['file']), load(twins['0']['nomarks'])
    own, own_bare, nodim = load(twins['own']['file']), load(twins['own']['nomarks']), load(twins['own']['nodim'])
    out = {'floor': floor, 'window': window, 'tick': s['tick'], 'pxPerL': L, 'file': s['file'], 'sha256': s.get('sha256')}
    H, W = game.shape[:2]
    # (1)
    want = int(SMOKE * WHOLE + 1e-9) / WHOLE
    read = s['smokeShownAt']
    if len(read) != 1 or abs(read[0] - want) > 1e-9:
        die(f'{floor} {window}: the scene shows the smoke\'s picture at {read}, {want} wanted')
    if (diff(game, own) > 0).any() or (diff(game_bare, own_bare) > 0).any():
        die(f'{floor} {window}: the page\'s `own` twin is not the game\'s still')
    if twins['0']['smokeShownAt'] != [0]:
        die(f'{floor} {window}: the twin with no ground look shows the smoke at {twins["0"]["smokeShownAt"]}')
    out['shownAt'] = {'smoke': read[0], 'smokeSteps': round(read[0] * WHOLE), 'groundUnderIt': s['groundShownAt'], 'thePagesOwnTwinIsTheGames': True}
    # (2)
    m = diff(none, none_bare) > 0
    ys, xs = np.nonzero(m)
    if len(xs) == 0:
        die(f'{floor} {window}: no mark is read from the drawn picture')
    box = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
    laid = s['marks']['laid'][0]
    r_painted = (laid['shape']['r'] + OUTSET) * L
    place = s['marksPx'][0]
    if box[0] <= 0 or box[1] <= 0 or box[2] >= W - 1 or box[3] >= H - 1:
        die(f'{floor} {window}: the mark runs off the picture, its place is not read')
    raw = ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2)
    ang = np.arange(RAYS) * 2 * np.pi / RAYS
    steps = np.arange(0, int(r_painted * 1.5), 0.5)
    rx = np.clip(np.rint(raw[0] + np.outer(np.cos(ang), steps)).astype(int), 0, W - 1)
    ry = np.clip(np.rint(raw[1] + np.outer(np.sin(ang), steps)).astype(int), 0, H - 1)
    hit = m[ry, rx]
    last = hit.shape[1] - 1 - np.argmax(hit[:, ::-1], axis=1)
    pts = np.stack([raw[0] + np.cos(ang) * steps[last], raw[1] + np.sin(ang) * steps[last]], axis=1)[hit.any(axis=1)]
    keep = np.ones(len(pts), bool)
    for _ in range(6):
        q = pts[keep]
        sol = np.linalg.lstsq(np.c_[q, np.ones(len(q))], -(q ** 2).sum(axis=1), rcond=None)[0]
        mid = (-sol[0] / 2, -sol[1] / 2)
        rad = float(np.sqrt(mid[0] ** 2 + mid[1] ** 2 - sol[2]))
        res = np.abs(np.hypot(pts[:, 0] - mid[0], pts[:, 1] - mid[1]) - rad)
        keep = res <= max(FIT, float(np.median(res[keep])) * 3)
    covered = 1 - float(keep.sum()) / RAYS
    off = (round(float(mid[0] - place['px']), 1), round(float(mid[1] - place['py']), 1))
    raw_off = (round(float(raw[0] - place['px']), 1), round(float(raw[1] - place['py']), 1))
    if covered > COVERED:
        die(f'{floor} {window}: {covered:.2f} of the mark\'s rim is covered; its place is not read (raw offset {raw_off} px)')
    if max(abs(off[0]), abs(off[1])) > SLACK:
        die(f'{floor} {window}: the drawn mark lies {off} px off the scene\'s place (0 wanted); raw {raw_off}')
    if abs(rad - r_painted) > SLACK:
        die(f'{floor} {window}: the drawn mark\'s rim lies {rad:.1f} px from its middle, {r_painted:.1f} as painted')
    tell = (s['tick'] - laid['tellAt']) / (laid['liveAt'] - laid['tellAt'])
    if abs(tell - 0.5) > 0.01:
        die(f'{floor} {window}: the mark stands at {tell:.3f} of its tell, half wanted')
    out['mark'] = {'attack': laid.get('attack'), 'tellShare': round(tell, 3), 'tellAt': laid['tellAt'], 'liveAt': laid['liveAt'], 'rL': laid['shape']['r'],
                   'middleOffPx': off, 'rawMiddleOffPx': raw_off, 'rimPx': round(rad, 1), 'paintedRadiusPx': round(r_painted, 1),
                   'rimCoveredShare': round(covered, 3), 'px': int(m.sum())}
    yy, xx = np.mgrid[0:H, 0:W]
    far = np.hypot(xx - mid[0], yy - mid[1])
    inside, outside = far < r_painted - RIM, far > r_painted + RIM
    # (3)
    cen = [x for x in s['shapes'] if x['look'] == 'censer']
    if len(cen) != 1:
        die(f'{floor} {window}: {len(cen)} Censer shapes listed')
    cen = cen[0]
    smoke = diff(game_bare, none_bare)
    from_him = np.hypot(xx - cen['px'], yy - cen['py'])
    beyond = int(((smoke > 0) & (from_him > cen['sizeL'] * L + RIM)).sum())
    if beyond:
        die(f'{floor} {window}: {beyond} px of the smoke lie beyond the Censer\'s circle')
    smoky = smoke >= SEEN
    over = int((smoky & inside).sum())
    if over < IN_MARK_PX:
        die(f'{floor} {window}: only {over} px of smoke lie over the mark; move the mark')
    out['smoke'] = {'px': int((smoke > 0).sum()), 'seenPx': int(smoky.sum()), 'radiusL': cen['sizeL'], 'beyondTheCirclePx': 0,
                    'strongestStepOnThisFloor': int(smoke.max()), 'seenPxOverTheMark': over}
    # (4)
    # THE YARDSTICK: the scene's own picture with the hold inside a mark switched off (dev.ts, dimShown). By the scene's own rule (src/scenes/level/view.ts,
    # SMOKE_LAYER, "WHAT KEEPS THE ONE CAP": "a picture laid with the dim or the cap switched off") the smoke then lies in the ground looks' ONE layer at
    # `weapon_ground_alpha_max` in every place, the mark's inside too: a picture of the same smoke at a strength READ BACK FROM THE DRAWN TREE.
    yard = twins['own'].get('nodimShownAt') or {}
    cap_shown = int(CAP * WHOLE + 1e-9) / WHOLE
    if yard.get('smoke') != [] or len(yard.get('ground', [])) != 1 or abs(yard['ground'][0] - cap_shown) > 1e-9:
        die(f'{floor} {window}: with the hold off the scene shows {yard}; the one layer at {cap_shown} wanted')
    zone_out = outside & (diff(nodim, none) >= SEEN)
    zone = inside & (diff(nodim, none) >= SEEN)
    if int(zone.sum()) < IN_MARK_PX or int(zone_out.sum()) < IN_MARK_PX:
        die(f'{floor} {window}: {int(zone.sum())} px of smoke inside the mark and {int(zone_out.sum())} outside it with the hold off')
    ratio_out = float(np.abs(game - none)[zone_out].sum() / np.abs(nodim - none)[zone_out].sum())
    ratio_in = float(np.abs(game - none)[zone].sum() / np.abs(nodim - none)[zone].sum())
    strength_in = ratio_in * cap_shown
    # A curl that fades asks a share of its most, and the one layer holds a part that asks over ITS most to its whole: so the yardstick is the game's smoke
    # scaled only where a curl asks its whole. There the game's is setting / cap times the yardstick's; elsewhere less. Read px by px where the yardstick's
    # change is STRONG steps at least (a channel's rounding is then a small share), the strongest hundredth is the strength where a curl asks its whole.
    strong = outside & (diff(nodim, none) >= STRONG)
    if int(strong.sum()) < IN_MARK_PX:
        die(f'{floor} {window}: only {int(strong.sum())} px of strong smoke outside the mark')
    per_px = (np.abs(game - none).sum(axis=2)[strong] / np.abs(nodim - none).sum(axis=2)[strong]) * cap_shown
    strength_out = float(np.percentile(per_px, 99))
    if strength_out > want + STRENGTH_SLACK or strength_out < want - 2 * STRENGTH_SLACK:
        die(f'{floor} {window}: outside the mark the smoke measures {strength_out:.3f} on the picture where a curl asks its whole, {want:.3f} wanted')
    most_in = SMOKE * IN_MARK
    if strength_in > most_in + STRENGTH_SLACK or strength_in < most_in - 3 * STRENGTH_SLACK:
        die(f'{floor} {window}: inside the mark the smoke measures {strength_in:.3f} on the picture, {most_in:.3f} at most wanted')
    out['inMark'] = {'smokePxInsideTheMark': int(zone.sum()), 'smokePxOutsideIt': int(zone_out.sum()), 'yardstickShownAt': cap_shown,
                     'timesTheYardstickOutsideBySums': round(ratio_out, 3), 'strongPxOutside': int(strong.sum()), 'medianStrengthOutsidePxByPx': round(float(np.median(per_px)), 3), 'timesTheYardstickInside': round(ratio_in, 3),
                     'strengthOutsideOnThePicture': round(strength_out, 3), 'strengthInsideOnThePicture': round(strength_in, 3),
                     'stepsOutside': round(strength_out * WHOLE, 1), 'stepsInside': round(strength_in * WHOLE, 1), 'mostInsideByTheRule': round(most_in, 3),
                     'insideOverOutside': round(strength_in / strength_out, 3)}
    # (5)
    gems = []
    for g in s['gems']:
        dist = float(np.hypot(g['px'] - cen['px'], g['py'] - cen['py'])) / L
        if dist >= cen['sizeL']:
            continue
        x0, y0 = int(g['px']) - 14, int(g['py']) - 22
        cut = game[max(0, y0):y0 + 34, max(0, x0):x0 + 28]
        blue = int(((cut[:, :, 2] - cut[:, :, 0] > 60) & (cut[:, :, 2] > 150)).sum())
        gems.append({'look': g['look'], 'px': [g['px'], g['py']], 'fromHimL': round(dist, 2), 'bluePxAtItsPlace': blue, 'readsBlueOnTheStill': blue >= BLUE,
                     'insideTheMark': bool(np.hypot(g['px'] - mid[0], g['py'] - mid[1]) < r_painted)})
    if not gems:
        die(f'{floor} {window}: the scene lists no gem inside the Censer\'s circle at tick {s["tick"]}')
    out['gemsInTheSmoke'] = gems
    out['bodiesNear'] = int(sum(1 for b in s['inView'] if np.hypot(b['px'] - cen['px'], b['py'] - cen['py']) / L < 2))
    # the cuts
    to_mark = np.array([mid[0] - cen['px'], mid[1] - cen['py']])
    reach = float(np.hypot(*to_mark))
    unit = to_mark / reach
    centre = np.array([cen['px'], cen['py']]) + unit * min(reach, 0.9 * L)
    w = min(W, int((CUT_L[1] + (CUT_L[0] - CUT_L[1]) * abs(unit[0])) * L))
    h = min(H, int((CUT_L[1] + (CUT_L[0] - CUT_L[1]) * abs(unit[1])) * L))
    x0 = int(min(max(centre[0] - w / 2, 0), W - w))
    y0 = int(min(max(centre[1] - h / 2, 0), H - h))
    ring = 0.82 * cen['sizeL'] * L
    a = (ring ** 2 - r_painted ** 2 + reach ** 2) / (2 * reach)
    hh = max(ring ** 2 - a ** 2, 0) ** 0.5
    foot = np.array([cen['px'], cen['py']]) + unit * a
    perp = np.array([-unit[1], unit[0]])
    dw, dh = int(DETAIL_L[0] * L), int(DETAIL_L[1] * L)
    best = None
    for sign in (1, -1):
        p = foot + perp * hh * sign
        dx0 = int(min(max(p[0] - dw / 2, 0), W - dw))
        dy0 = int(min(max(p[1] - dh / 2, 0), H - dh))
        part = smoky[dy0:dy0 + dh, dx0:dx0 + dw]
        weight = min(int((part & inside[dy0:dy0 + dh, dx0:dx0 + dw]).sum()), int((part & outside[dy0:dy0 + dh, dx0:dx0 + dw]).sum()))
        if best is None or weight > best[0]:
            best = (weight, dx0, dy0)
    _, dx0, dy0 = best
    g0 = gems[0]
    gx0 = int(min(max(g0['px'][0] - dw / 2, 0), W - dw))
    gy0 = int(min(max(g0['px'][1] - dh / 2, 0), H - dh))
    out['cut'], out['detail'], out['gemDetail'] = [x0, y0, w, h], [dx0, dy0, dw, dh], [gx0, gy0, dw, dh]
    # (6)
    lum = none_bare[y0:y0 + h, x0:x0 + w].astype(float) @ np.array([0.2126, 0.7152, 0.0722])
    out['floorMedianLight'] = round(float(np.median(lum)), 1)
    # (7)
    if int(smoky[y0:y0 + h, x0:x0 + w].sum()) == 0 or int(smoky[dy0:dy0 + dh, dx0:dx0 + dw].sum()) == 0:
        die(f'{floor} {window}: a cut holds no smoke')
    out['smokeSeenPxInTheCut'] = int(smoky[y0:y0 + h, x0:x0 + w].sum())
    cells = {'cut': game[y0:y0 + h, x0:x0 + w], 'detail': game[dy0:dy0 + dh, dx0:dx0 + dw], 'gem': game[gy0:gy0 + dh, gx0:gx0 + dw], 'whole': game}
    return out, cells


def wrap(draw, text, fnt, width):
    lines, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if draw.textlength(t, font=fnt) <= width:
            line = t
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


def big(arr):
    return Image.fromarray(arr.astype(np.uint8)).resize((arr.shape[1] * DETAIL_X, arr.shape[0] * DETAIL_X), Image.NEAREST)


def sheet(floor, fname, cases, words):
    pad, gap = 22, 12
    f_h, f_b, f_t, f_s = font(22, True), font(15, True), font(14), font(13)
    rows, width = [], 0
    for (m, cells), (_, wname, _) in zip(cases, WINDOWS):
        ims = [Image.fromarray(cells['cut'].astype(np.uint8)), big(cells['detail']), big(cells['gem'])]
        rows.append((m, wname, ims))
        width = max(width, sum(i.size[0] for i in ims) + gap * 2)
    Wd = width + pad * 2
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    m0 = cases[0][0]
    head = [
        (f_h, INK, f'O1036, the proof after: the Censer\'s smoke at its own setting in the BUILT GAME, {fname}.'),
        (f_t, DIM, f'THE TREE: main {MAIN} under the scene\'s {SCENE} (which holds the effects\' piece 7b2298f8), the pack of {PACK}; the dev page\'s tools over it, on no pushed branch. '
                   f'Seed 20261202; the page\'s own rider carrying the Censer alone (kept alive), each window its own field. Every cut at 100 percent; the details at {DETAIL_X}00 percent.'),
        (f_t, DIM, f'OF THE GAME: the scene, the smoke\'s painter, the pack, the scene\'s two layers. censer_smoke_alpha_max_outside_mark {SMOKE} is READ BACK FROM THE DRAWN TREE as '
                   f'{m0["shownAt"]["smokeSteps"]} steps of {WHOLE} ({m0["shownAt"]["smoke"]:.3f}); weapon_ground_alpha_max {CAP}; inside a mark AS PAINTED the smoke at effect_in_mark_alpha {IN_MARK} of itself (R87, R88). '
                   'NOT OF THE GAME: the danger mark, ONE STAND-IN (a copy of a boss\'s round mark laid by the dev page into a copy of the state, half way through its tell; it hurts nobody), '
                   'read back from the drawn picture below; and the rider.'),
        (f_t, DIM, 'GEMS: by the rules no gem LIES in the smoke: it is drawn to him from pickup_reach_L, and the Censer\'s circle is narrower at the first rank. A gem inside the circle is a gem in '
                   'flight for a few ticks after the Censer\'s own beat. The still stands on such a tick; its gem is said READ (its blue counted at its place) or COVERED.'),
        (f_t, DIM, LINE),
    ]
    foot = [(f_b, INK, 'THE TWO TESTS OF RULE 7 BY MY EYE, and what a fresh eye would fault (by the kinds of kit/FAULTS.md; no picture gets a number)')] + [(f_t, DIM, w) for w in words]

    def height(block):
        return sum(len(wrap(probe, t, f, Wd - pad * 2)) * (f.size + 5) + 6 for f, _, t in block)
    row_h = sum(30 + 62 + max(i.size[1] for i in ims) + 44 + 14 for _, _, ims in rows)
    Ht = pad + height(head) + 8 + row_h + height(foot) + pad
    im = Image.new('RGB', (Wd, Ht), BG)
    dr = ImageDraw.Draw(im)
    y = pad

    def block(bl, y):
        for f, col, t in bl:
            for ln in wrap(dr, t, f, Wd - pad * 2):
                dr.text((pad, y), ln, font=f, fill=col)
                y += f.size + 5
            y += 6
        return y
    y = block(head, y) + 8
    for m, wname, ims in rows:
        g = m['gemsInTheSmoke']
        dr.text((pad, y), f'{wname}, {fname}, tick {m["tick"]}: the mark at {m["mark"]["tellShare"]:.2f} of its tell, the smoke over it; {len(g)} gem{"s" if len(g) != 1 else ""} listed in the smoke, '
                          f'{sum(1 for x in g if x["readsBlueOnTheStill"])} read by its blue; {m["bodiesNear"]} bodies within 2 L of him', font=f_b, fill=INK)
        y += 30
        meas = (f'MEASURED on the stills: the smoke\'s picture shown at {m["shownAt"]["smokeSteps"]} of {WHOLE}; the mark\'s middle {m["mark"]["middleOffPx"][0]:+.1f}, {m["mark"]["middleOffPx"][1]:+.1f} px off the scene\'s place '
                f'(0 wanted; {round(m["mark"]["rimCoveredShare"] * 100)} percent of its rim covered and left out; raw offset {m["mark"]["rawMiddleOffPx"][0]:+.1f}, {m["mark"]["rawMiddleOffPx"][1]:+.1f}), its rim {m["mark"]["rimPx"]} px out against '
                f'{m["mark"]["paintedRadiusPx"]} as painted; {m["smoke"]["seenPxOverTheMark"]} px of smoke over the mark, 0 px of smoke beyond the Censer\'s circle; the smoke measured on the picture against the one cap\'s yardstick: '
                f'{m["inMark"]["strengthOutsideOnThePicture"]:.3f} outside the mark where a curl asks its whole ({SMOKE} wanted) and {m["inMark"]["strengthInsideOnThePicture"]:.3f} inside it ({SMOKE * IN_MARK:.2f} at most wanted); the bare floor\'s median light in the cut {m["floorMedianLight"]} of {WHOLE}.')
        for ln in wrap(dr, meas, f_s, Wd - pad * 2)[:3]:
            dr.text((pad, y), ln, font=f_s, fill=DIM)
            y += 18
        y += 8
        x, top = pad, y
        tall = max(i.size[1] for i in ims)
        caps = ['THE GAME\'S OWN STILL, a cut at 100 percent.', f'{DETAIL_X}00 percent: the mark\'s rim across a curl.',
                f'{DETAIL_X}00 percent: the gem listed in the smoke ({"READ" if g[0]["readsBlueOnTheStill"] else "COVERED"}, {g[0]["bluePxAtItsPlace"]} px of its blue; {g[0]["fromHimL"]} L from him).']
        for i, c in zip(ims, caps):
            im.paste(i, (x, top))
            yy = top + i.size[1] + 6
            for ln in wrap(dr, c, f_s, i.size[0])[:2]:
                dr.text((x, yy), ln, font=f_s, fill=WARM)
                yy += 17
            x += i.size[0] + gap
        y = top + tall + 44 + 14
    block(foot, y)
    return im


def save(im, stem, measures, kind):
    target = Path('/tmp/pa/look') if LOOK else PROOF
    target.mkdir(parents=True, exist_ok=True)
    for ext, kw in (('png', {'optimize': True}), ('jpg', {'quality': 95, 'subsampling': 0}), ('jpg', {'quality': 90, 'subsampling': 0})):
        name = f'{stem} - {im.size[0]}x{im.size[1]}.{ext}'
        if len(name.encode()) > 255:
            die(f'the name is {len(name.encode())} bytes: {name}')
        im.save(target / name, **kw)
        size = (target / name).stat().st_size
        if size <= CAP_B:
            break
        (target / name).unlink()
    else:
        die(f'{stem}: over {CAP_B} B in every form')
    if not LOOK:
        MAIL.mkdir(parents=True, exist_ok=True)
        (MAIL / name).write_bytes((target / name).read_bytes())
    measures[kind].append({'file': name, 'bytes': size, 'px': list(im.size), 'form': ext if ext == 'png' else f'jpg q{kw["quality"]}'})
    print(name, size)


def main():
    if not MAIN or not SCENE or not PACK:
        die('DK_MAIN, DK_SCENE and DK_PACK say the tree')
    words = json.loads((HERE / 'proof_after_words.json').read_text()) if (HERE / 'proof_after_words.json').exists() else {}
    measures = {'main': MAIN, 'scene': SCENE, 'pack': PACK,
                'picks': {'RAYS': RAYS, 'FIT': FIT, 'COVERED': COVERED, 'BLUE': BLUE, 'SLACK': SLACK, 'STRENGTH_SLACK': STRENGTH_SLACK, 'SEEN': SEEN, 'RIM': RIM, 'IN_MARK_PX': IN_MARK_PX, 'STRONG': STRONG, 'CUT_L': CUT_L, 'DETAIL_L': DETAIL_L},
                'read': {'censer_smoke_alpha_max_outside_mark': SMOKE, 'weapon_ground_alpha_max': CAP, 'effect_in_mark_alpha': IN_MARK, 'mark_paint_outset_L': OUTSET},
                'cases': {}, 'sheets': [], 'stills': []}
    done = {}
    for floor, fname in FLOORS:
        done[floor] = [one_case(floor, w) for w, _, _ in WINDOWS]
        for (m, _), (w, _, _) in zip(done[floor], WINDOWS):
            measures['cases'][f'{floor} {w}'] = m
            print(f'{floor} {w}: tick {m["tick"]}; smoke at {m["shownAt"]["smokeSteps"]}; mark off {m["mark"]["middleOffPx"]} px, covered {m["mark"]["rimCoveredShare"]}; over the mark {m["smoke"]["seenPxOverTheMark"]} px; '
                  f'outside {m["inMark"]["strengthOutsideOnThePicture"]} inside {m["inMark"]["strengthInsideOnThePicture"]}; gems {[(g["fromHimL"], g["bluePxAtItsPlace"]) for g in m["gemsInTheSmoke"]]}; floor {m["floorMedianLight"]}')
    # (6) and (7)
    for i, (w, _, _) in enumerate(WINDOWS):
        if not done['p'][i][0]['floorMedianLight'] > done['d'][i][0]['floorMedianLight']:
            die(f'{w}: the palest floor is not lighter than the darkest')
    wholes = [(f, i, done[f][i][1]['whole']) for f, _ in FLOORS for i in range(len(WINDOWS))]
    for a in range(len(wholes)):
        for b in range(a + 1, len(wholes)):
            if wholes[a][2].shape == wholes[b][2].shape and not (diff(wholes[a][2], wholes[b][2]) > 0).any():
                die('two of the four stills are one picture')
    for floor, fname in FLOORS:
        im = sheet(floor, fname, done[floor], words.get(floor, ['(the tests and the faults are written after the leaf is looked at)']))
        save(im, f'Dusk Knight - O1036 proof after, the Censers smoke at its setting in the built game over a stand-in mark half through its tell, a gem in the smoke, {fname}, computer and upright phone - main {MAIN} scene {SCENE} pack {PACK}', measures, 'sheets')
        for (m, cells), (_, _, wsay) in zip(done[floor], WINDOWS):
            save(Image.fromarray(cells['whole'].astype(np.uint8)), f'Dusk Knight - O1036 proof after, the built games own still, the Censers smoke over a stand-in mark half through its tell, {fname}, {wsay}, tick {m["tick"]} - main {MAIN} scene {SCENE} pack {PACK}', measures, 'stills')
    out = Path('/tmp/pa/look/proof-after-measures.json') if LOOK else PROOF / 'proof-after-measures.json'
    out.write_text(json.dumps(measures, indent=1) + '\n')


main()
