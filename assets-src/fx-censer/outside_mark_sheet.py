#!/usr/bin/env python3
"""
THE CENSER'S SMOKE OUTSIDE A MARK, A SHEET BEFORE A BUILD (the keeper's row O1036; kit/addenda/022-the-censers-smoke-outside-a-mark.md, rule 7;
kit/PROGRESS.md, Decision 270: the setting stands at 0.45). NOTHING OF IT IS IN THE GAME: the setting `censer_smoke_alpha_max_outside_mark` is in
no file of src/data on this main, so the stronger smoke is shown by the dev page's hand (dev.ts, groundShownAs: the ground looks' one layer shown
at another strength than the scene's). What IS the game's: the smoke's painter, the scene's cap, and R87 and R88 (the scene's dim inside a danger
mark AS PAINTED, to the pixel: src/scenes/level/dim.ts, in-mark.ts), which this sheet shows at work and measures on the drawn picture. The danger
mark is a STAND-IN: a copy of a mark of a ride, laid by the page into a copy of the state (dev.ts, marksStand), half way through its tell.

THE STILLS: assets-src/fx-censer/outside_mark_stills.sh (one ride a floor and a window; never beside a tsc or a packer). Then:
    DK_MAIN=<main> DK_HEAD=<this tree's head> [DK_LOOK=1] python3 -u assets-src/fx-censer/outside_mark_sheet.py
    DK_LOOK=1: the sheets to /tmp/dg/cz_look, no proof file.

THE SCRIPT PROVES ON THE STILLS THEMSELVES, and stops where one fails, before a sheet is written:
  (1) the two stills set side by side (the cap as built, the stronger smoke) are not equal pixel for pixel; the px that differ are counted;
  (2) the strength each was shown at is READ BACK FROM THE DRAWN TREE (dev.ts, groundShown) and is the strength asked brought down to a whole step
      of a screen's channel; and the page's hand at the cap's own strength draws the game's own still pixel for pixel;
  (3) THE MARK IS READ BACK FROM THE DRAWN PICTURE (the still with it against the still without, no ground look in either): a circle fitted to
      the farthest changed px along RAYS rays; its middle against the place the scene's camera gives the mark's middle (the offset said, 0
      wanted, held to SLACK px) and its radius against the mark as painted (the rules' radius grown by `mark_paint_outset_L`). Where a body
      covers the rim the ray is left out and counted; over COVERED of the round covered, the place is not read (the raw offset is said beside);
  (4) THE SMOKE (the still at the cap against the still with no ground look, no mark in either) lies within the Censer's circle about the place
      the scene lists it at;
  (5) R88 AT WORK, on the drawn picture: OUTSIDE the mark as painted the still is the still with the dim off, pixel for pixel; INSIDE it, on the
      px of the smoke, the smoke left is the share `effect_in_mark_alpha` of the smoke with the dim off (held to DIM_SLACK);
  (6) A GEM IN THE SMOKE: the scene lists a gem inside the Censer's circle at the still's tick; its blue is counted on the drawn picture at its
      place and the gem said READ or COVERED (it is there in the ticks after the Censer's own beat, under the beat's sparks and the bodies' white).
SAID and not held: of the mark's own change of the floor, the share left where a curl lies over it (measured with the dim off, as the game drew
before R88; with the dim, summed from that and the measure of (5), and said to be a sum).
No number of the game is typed here: the cap, the share inside a mark and the outset are read by name from src/data; the stronger strength is read
from the stills' facts (the shell that makes them says where it comes from).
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
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LOOK = os.environ.get('DK_LOOK', '') == '1'
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
SETTINGS = json.loads((ROOT / 'src/data/settings.json').read_text())
CAP = SETTINGS['weapon_ground_alpha_max']['value']
IN_MARK = SETTINGS['effect_in_mark_alpha']['value']
OUTSET = SETTINGS['mark_paint_outset_L']['value']
WHOLE = 255            # a screen's channel, a fact of the screen
SLACK = 3              # PICK of this script: px the drawn mark's middle may lie off the scene's (a soft rim's last px, the camera's rounding)
DIM_SLACK = 0.05       # PICK: how far the measured share inside a mark may lie off the data's (a channel's rounding on faint px)
SEEN = 8               # PICK: a change of a channel an eye catches (as on the wings' sheets)
BLUE = 20              # PICK: px of a gem's blue at its listed place for it to count as read on the still
RAYS = 720             # PICK: rays the drawn rim is read along
FIT = 1.5              # PICK: px a ray's end may lie off the fitted rim before it counts as covered
COVERED = 0.25         # PICK: the share of a rim that may be covered for its place still to be read from the rest
RIM = 3                # PICK: px left out on either side of the mark's painted rim (its soft edge)
CUT_L = (4.6, 3.5)     # PICK: a cut of the sheet in L: the shorter side, grown to the longer by the share of the mark's way from him that lies along it
DETAIL_L = (1.25, 1.05)  # PICK: the detail's cut in L, shown at DETAIL_X
DETAIL_X = 3
CAP_B = 3_000_000
FLOORS = [('p', 'the palest paving'), ('d', 'the darkest floor')]
WINDOWS = [('wide', 'THE COMPUTER'), ('phoneUpright', 'THE UPRIGHT PHONE')]
BG, INK, DIM, WARM = (16, 16, 20), (236, 236, 240), (168, 168, 178), (255, 214, 130)


def die(msg):
    print(f'outside mark sheet: STOPPED: {msg}', file=sys.stderr)
    sys.exit(1)


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(ROOT / p).convert('RGB')).astype(np.int32)


def diff(a, b):
    return np.abs(a - b).max(axis=2)


def one_case(floor, window):
    d = WORK / f'cz_{floor}_{window}'
    files = sorted(d.glob('FACTS-*.json'))
    if not files:
        die(f'no stills of {floor} {window}')
    facts = json.loads(files[0].read_text())
    stills = [s for s in facts['stills'] if 'groundAs' in s]
    if len(stills) != 1:
        die(f'{floor} {window}: {len(stills)} stills with twins, one wanted')
    s = stills[0]
    L = s['pxPerL']
    twins = {round(t['asked'] * 100): t for t in s['groundAs']}
    cap_key = round(CAP * 100)
    strong_key = max(twins)
    if 0 not in twins or cap_key not in twins or strong_key == cap_key:
        die(f'{floor} {window}: the twins asked are {sorted(twins)}')
    strong = twins[strong_key]['asked']
    game = load(s['file'])
    game_bare = load(s['nomarks'])
    none, none_bare = load(twins[0]['file']), load(twins[0]['nomarks'])
    capd, capd_nodim = load(twins[cap_key]['file']), load(twins[cap_key]['nodim'])
    st, st_bare, st_nodim = load(twins[strong_key]['file']), load(twins[strong_key]['nomarks']), load(twins[strong_key]['nodim'])
    out = {'floor': floor, 'window': window, 'tick': s['tick'], 'pxPerL': L, 'stronger': strong, 'ground': s.get('ground'),
           'riderHurt': s.get('riderHurt'), 'carried': None}
    # (1)
    px = int((diff(game, st) > 0).sum())
    if px == 0:
        die(f'{floor} {window}: the cap and the stronger smoke are equal pixel for pixel')
    out['capAgainstStrongerPx'] = px
    out['capAgainstStrongerSeenPx'] = int((diff(game, st) >= SEEN).sum())
    # (2)
    want_cap, want_strong = int(CAP * WHOLE) / WHOLE, int(strong * WHOLE + 1e-9) / WHOLE
    read_cap, read_strong = s['groundShownAt'], twins[strong_key]['shownAt']
    if len(read_cap) != 1 or abs(read_cap[0] - want_cap) > 1e-9:
        die(f'{floor} {window}: the scene shows its ground looks at {read_cap}, {want_cap} wanted')
    if len(read_strong) != 1 or abs(read_strong[0] - want_strong) > 1e-9:
        die(f'{floor} {window}: the stronger smoke was shown at {read_strong}, {want_strong} wanted')
    if (diff(game, capd) > 0).any():
        die(f'{floor} {window}: the page\'s hand at the cap\'s own strength is not the game\'s still')
    out['shownAt'] = {'cap': read_cap[0], 'stronger': read_strong[0], 'thePagesHandAtTheCapIsTheGames': True}
    # (3)
    m = diff(none, none_bare) > 0
    ys, xs = np.nonzero(m)
    if len(xs) == 0:
        die(f'{floor} {window}: no mark is read from the drawn picture')
    box = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
    laid = s['marks']['laid'][0]
    r_painted = (laid['shape']['r'] + OUTSET) * L
    want = s['marksPx'][0]
    if box[0] <= 0 or box[1] <= 0 or box[2] >= game.shape[1] - 1 or box[3] >= game.shape[0] - 1:
        die(f'{floor} {window}: the mark runs off the picture, its place is not read')
    # the rim as drawn: along RAYS rays from the middle of the changed px, the farthest changed px; a circle fitted to them. Where a body stands
    # over the rim (the knight, whose smoke the rim must cross) the ray ends short: such a ray is left out of the fit and COUNTED, and a rim
    # covered over more than COVERED of its round is not read for the place at all (the lead's rule of 7:02 PM Dec 7: a covered picture is not
    # read for the place); the raw offset of the changed px' own box is said beside it
    raw = ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2)
    ang = np.arange(RAYS) * 2 * np.pi / RAYS
    steps = np.arange(0, int(r_painted * 1.5), 0.5)
    rx = np.clip(np.rint(raw[0] + np.outer(np.cos(ang), steps)).astype(int), 0, game.shape[1] - 1)
    ry = np.clip(np.rint(raw[1] + np.outer(np.sin(ang), steps)).astype(int), 0, game.shape[0] - 1)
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
    off = (round(float(mid[0] - want['px']), 1), round(float(mid[1] - want['py']), 1))
    raw_off = (round(float(raw[0] - want['px']), 1), round(float(raw[1] - want['py']), 1))
    if covered > COVERED:
        die(f'{floor} {window}: {covered:.2f} of the mark\'s rim is covered; its place is not read (raw offset {raw_off} px)')
    if max(abs(off[0]), abs(off[1])) > SLACK:
        die(f'{floor} {window}: the drawn mark lies {off} px off the scene\'s place (0 wanted); raw {raw_off}')
    if abs(rad - r_painted) > SLACK:
        die(f'{floor} {window}: the drawn mark\'s rim lies {rad:.1f} px from its middle, {r_painted:.1f} as painted')
    out['mark'] = {'attack': laid.get('attack'), 'tellShare': round((s['tick'] - laid['tellAt']) / (laid['liveAt'] - laid['tellAt']), 3), 'tellAt': laid['tellAt'], 'liveAt': laid['liveAt'], 'rL': laid['shape']['r'],
                   'boxPx': box, 'middleOffPx': off, 'rawMiddleOffPx': raw_off, 'rimPx': round(rad, 1), 'paintedRadiusPx': round(r_painted, 1),
                   'rimCoveredShare': round(covered, 3), 'px': int(m.sum())}
    yy, xx = np.mgrid[0:game.shape[0], 0:game.shape[1]]
    far = np.hypot(xx - mid[0], yy - mid[1])
    inside, outside = far < r_painted - RIM, far > r_painted + RIM
    # (4)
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
    out['smoke'] = {'px': int((smoke > 0).sum()), 'seenPx': int(smoky.sum()), 'radiusL': cen['sizeL'], 'beyondTheCirclePx': 0,
                    'strongestStep': int(smoke.max()), 'strongerStrongestStep': int(diff(st_bare, none_bare).max())}
    out['strongerOverCapOutside'] = round(float(diff(st_bare, none_bare)[smoky].sum() / smoke[smoky].sum()), 3)
    # (5)
    rows = {}
    for key, with_dim, no_dim in (('cap', game, capd_nodim), ('stronger', st, st_nodim)):
        touched_outside = int(((diff(with_dim, no_dim) > 0) & outside).sum())
        if touched_outside:
            die(f'{floor} {window}: {key}: the dim changes {touched_outside} px outside the mark as painted')
        zone = inside & (diff(no_dim, none) >= SEEN)
        if int(zone.sum()) < 200:
            die(f'{floor} {window}: {key}: only {int(zone.sum())} px of smoke inside the mark; move the mark')
        share = float(np.abs(with_dim - none)[zone].sum() / np.abs(no_dim - none)[zone].sum())
        if abs(share - IN_MARK) > DIM_SLACK:
            die(f'{floor} {window}: {key}: inside the mark the smoke stands at {share:.3f} of itself, {IN_MARK} wanted')
        # the mark's own change of the floor left under a curl, the dim off (as before R88): X_nodim - X_nomarks = (1 - a)(M - B)
        bare = game_bare if key == 'cap' else st_bare
        left_off = float(np.abs(no_dim - bare)[zone].sum() / np.abs(none - none_bare)[zone].sum())
        rows[key] = {'smokePxInsideTheMark': int(zone.sum()), 'shareOfItselfInside': round(share, 3), 'pxTheDimChangesOutside': 0,
                     'pxTheDimChangesInside': int(((diff(with_dim, no_dim) > 0) & inside).sum()),
                     'markLeftUnderACurlDimOff': round(left_off, 3), 'markLeftUnderACurlWithTheDimSummed': round(1 - share * (1 - left_off), 3)}
    out['inMark'] = rows
    # (6)
    gems = []
    for g in s['gems']:
        dist = float(np.hypot(g['px'] - cen['px'], g['py'] - cen['py'])) / L
        if dist >= cen['sizeL']:
            continue
        x0, y0 = int(g['px']) - 14, int(g['py']) - 22
        cut = game[max(0, y0):y0 + 34, max(0, x0):x0 + 28]
        blue = int(((cut[:, :, 2] - cut[:, :, 0] > 60) & (cut[:, :, 2] > 150)).sum())
        gems.append({'look': g['look'], 'px': [g['px'], g['py']], 'fromHimL': round(dist, 2), 'bluePxAtItsPlace': blue,
                     'insideTheMark': bool(np.hypot(g['px'] - mid[0], g['py'] - mid[1]) < r_painted)})
    if not gems:
        die(f'{floor} {window}: the scene lists no gem inside the Censer\'s circle at tick {s["tick"]}')
    # a gem inside the circle is there in the ticks after the Censer's own beat (it falls from a body the beat killed), under the beat's sparks and
    # the bodies' white: where no blue of it is found at its place it is said COVERED, never passed over
    for g in gems:
        g['readsBlueOnTheStill'] = g['bluePxAtItsPlace'] >= BLUE
    out['gemsInTheSmoke'] = gems
    out['bodiesNear'] = int(sum(1 for b in s['inView'] if np.hypot(b['px'] - cen['px'], b['py'] - cen['py']) / L < 2))
    # the cuts
    to_mark = np.array([mid[0] - cen['px'], mid[1] - cen['py']])
    reach = float(np.hypot(*to_mark))
    unit = to_mark / reach
    centre = np.array([cen['px'], cen['py']]) + unit * min(reach, 0.75 * L)
    # the cut's longer side runs the way the mark lies from him, so that the whole circle of the smoke and the rim across it are both in it
    w, h = int((CUT_L[1] + (CUT_L[0] - CUT_L[1]) * abs(unit[0])) * L), int((CUT_L[1] + (CUT_L[0] - CUT_L[1]) * abs(unit[1])) * L)
    x0 = int(min(max(centre[0] - w / 2, 0), game.shape[1] - w))
    y0 = int(min(max(centre[1] - h / 2, 0), game.shape[0] - h))
    # the detail: where the painted rim crosses the ring of curls (two circles' crossing), the side whose cut holds smoke on BOTH sides of the rim (the lesser of the two counts, the greater of the two sides)
    ring = 0.82 * cen['sizeL'] * L
    a = (ring ** 2 - r_painted ** 2 + reach ** 2) / (2 * reach)
    hh = max(ring ** 2 - a ** 2, 0) ** 0.5
    foot = np.array([cen['px'], cen['py']]) + unit * a
    perp = np.array([-unit[1], unit[0]])
    dw, dh = int(DETAIL_L[0] * L), int(DETAIL_L[1] * L)
    best = None
    for sign in (1, -1):
        p = foot + perp * hh * sign
        dx0 = int(min(max(p[0] - dw / 2, 0), game.shape[1] - dw))
        dy0 = int(min(max(p[1] - dh / 2, 0), game.shape[0] - dh))
        part = smoky[dy0:dy0 + dh, dx0:dx0 + dw]
        weight = min(int((part & inside[dy0:dy0 + dh, dx0:dx0 + dw]).sum()), int((part & outside[dy0:dy0 + dh, dx0:dx0 + dw]).sum()))
        if best is None or weight > best[0]:
            best = (weight, dx0, dy0)
    _, dx0, dy0 = best
    out['cut'] = [x0, y0, w, h]
    out['detail'] = [dx0, dy0, dw, dh]
    cells = {'cap': game[y0:y0 + h, x0:x0 + w], 'stronger': st[y0:y0 + h, x0:x0 + w],
             'capDetail': game[dy0:dy0 + dh, dx0:dx0 + dw], 'strongerDetail': st[dy0:dy0 + dh, dx0:dx0 + dw]}
    if not (diff(cells['cap'], cells['stronger']) > 0).any() or not (diff(cells['capDetail'], cells['strongerDetail']) > 0).any():
        die(f'{floor} {window}: a cut of the cap equals its cut of the stronger smoke')
    out['cutsDifferPx'] = [int((diff(cells['cap'], cells['stronger']) > 0).sum()), int((diff(cells['capDetail'], cells['strongerDetail']) > 0).sum())]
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


def sheet(floor, fname, cases, words):
    pad, gap = 22, 12
    f_h, f_b, f_t, f_s = font(22, True), font(15, True), font(14), font(13)
    rows = []
    width = 0
    for (m, cells), (_, wname) in zip(cases, WINDOWS):
        det = tuple(Image.fromarray(cells[k].astype(np.uint8)).resize((cells[k].shape[1] * DETAIL_X, cells[k].shape[0] * DETAIL_X), Image.NEAREST) for k in ('capDetail', 'strongerDetail'))
        ims = [Image.fromarray(cells['cap'].astype(np.uint8)), Image.fromarray(cells['stronger'].astype(np.uint8)), det[0], det[1]]
        rows.append((m, wname, ims))
        width = max(width, sum(i.size[0] for i in ims) + gap * 3)
    W = width + pad * 2
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    strong = cases[0][0]['stronger']
    head = [
        (f_h, INK, f'The Censer\'s smoke outside a danger mark: the cap as built beside {strong}, {fname}. Nothing built.'),
        (f_t, DIM, f'A SHEET BEFORE A BUILD (the keeper\'s row O1036; kit/addenda/022, rule 7; kit/PROGRESS.md l.1242, Decision 270: the setting stands at {strong}). THE TREE: main {MAIN[:8]} under the effects\' head {HEAD[:8]}; seed 20261202; the page\'s own rider with the Censer, before he carries a second weapon; the closer view; every cut at 100 percent, the detail at {DETAIL_X}00 percent.'),
        (f_t, DIM, f'OF THE GAME: the smoke\'s painter, the scene\'s cap ({CAP}, shown at {cases[0][0]["shownAt"]["cap"]:.3f} of a channel) and R87 with R88, the scene\'s dim: inside a danger mark AS PAINTED the smoke is drawn at {IN_MARK} of itself, to the pixel, and the mark is never dimmed. NOT OF THE GAME: the stronger smoke (the setting is in no file of src/data; the dev page shows the ground looks\' one layer at {cases[0][0]["shownAt"]["stronger"]:.3f} in place of the scene\'s) and THE MARK, a STAND-IN: a copy of a ride\'s own mark ({cases[0][0]["mark"]["attack"]}, {cases[0][0]["mark"]["rL"]} L), half way through its tell, laid by the page into a copy of the state; it hurts nobody.'),
        (f_t, DIM, 'GEMS: by the rules no gem LIES in the smoke: a gem is drawn to him from pickup_reach_L (1.5 L at the start) at pickup_pull_speed_L_s, and the Censer\'s circle is narrower (w_censer_radius_L, 1.4 L at the first rank; src/data/settings.json, by name). A gem in the smoke is a gem in flight for a few ticks; each row is shot on such a tick.'),
        (f_t, DIM, LINE),
    ]
    foot = [(f_b, INK, 'MY OWN LIST OF FAULTS (by the kinds of kit/FAULTS.md; no picture gets a number), and my pick')] + [(f_t, DIM, w) for w in words]
    def height(block):
        return sum(len(wrap(probe, t, f, W - pad * 2)) * (f.size + 5) + 6 for f, _, t in block)
    row_h = 0
    for m, wname, ims in rows:
        row_h += 30 + 62 + max(i.size[1] for i in ims) + 62 + 14
    H = pad + height(head) + 8 + row_h + height(foot) + pad
    im = Image.new('RGB', (W, H), BG)
    dr = ImageDraw.Draw(im)
    y = pad
    def block(bl, y):
        for f, col, t in bl:
            for ln in wrap(dr, t, f, W - pad * 2):
                dr.text((pad, y), ln, font=f, fill=col)
                y += f.size + 5
            y += 6
        return y
    y = block(head, y) + 8
    for m, wname, ims in rows:
        g = m['gemsInTheSmoke']
        dr.text((pad, y), f'{wname}, {fname}, tick {m["tick"]}: the mark\'s rim across the ring of curls; {len(g)} gem{"s" if len(g) != 1 else ""} listed in the smoke, {sum(1 for x in g if x["readsBlueOnTheStill"])} read by its blue on the still; {m["bodiesNear"]} bodies within 2 L of him', font=f_b, fill=INK)
        y += 30
        meas = (f'MEASURED on the stills: the mark\'s middle {m["mark"]["middleOffPx"][0]:+.1f}, {m["mark"]["middleOffPx"][1]:+.1f} px off the scene\'s place (0 wanted; read from the rim not covered by a body, {round(m["mark"]["rimCoveredShare"] * 100)} percent of it covered; raw {m["mark"]["rawMiddleOffPx"][0]:+.1f}, {m["mark"]["rawMiddleOffPx"][1]:+.1f}), its rim {m["mark"]["rimPx"]:.1f} px out against {m["mark"]["paintedRadiusPx"]:.1f} px as painted; '
                f'outside the mark the dim changes 0 px; inside it the smoke stands at {m["inMark"]["cap"]["shareOfItselfInside"]:.2f} of itself at the cap and {m["inMark"]["stronger"]["shareOfItselfInside"]:.2f} at {strong} ({IN_MARK} wanted); the two stills differ in {m["capAgainstStrongerPx"]} px ({m["capAgainstStrongerSeenPx"]} by {SEEN} or more).')
        for ln in wrap(dr, meas, f_s, W - pad * 2)[:3]:
            dr.text((pad, y), ln, font=f_s, fill=DIM)
            y += 18
        y += 8
        x = pad
        top = y
        tall = max(i.size[1] for i in ims)
        caps = [
            f'THE CAP AS BUILT ({CAP}): the game\'s own still. Strongest step of the smoke on bare floor {m["smoke"]["strongestStep"]} of {WHOLE}. Of the mark\'s own change of the floor, {round(m["inMark"]["cap"]["markLeftUnderACurlWithTheDimSummed"] * 100)} percent left under a curl (a sum; {round(m["inMark"]["cap"]["markLeftUnderACurlDimOff"] * 100)} with the dim off).',
            f'AT {strong}, by the page\'s hand: the smoke on bare floor {m["strongerOverCapOutside"]:.2f} times the cap\'s, strongest step {m["smoke"]["strongerStrongestStep"]}. Of the mark\'s change, {round(m["inMark"]["stronger"]["markLeftUnderACurlWithTheDimSummed"] * 100)} percent left under a curl (a sum; {round(m["inMark"]["stronger"]["markLeftUnderACurlDimOff"] * 100)} with the dim off).',
            f'THE CAP, {DETAIL_X}00 percent: the rim across a curl.',
            f'AT {strong}, {DETAIL_X}00 percent: the same place.',
        ]
        for i, c in zip(ims, caps):
            im.paste(i, (x, top))
            yy = top + i.size[1] + 6
            for ln in wrap(dr, c, f_s, i.size[0])[:3]:
                dr.text((x, yy), ln, font=f_s, fill=WARM if c.startswith('THE CAP AS') or c.startswith('AT') and 'by the page' in c else DIM)
                yy += 17
            x += i.size[0] + gap
        y = top + tall + 62 + 14
    block(foot, y)
    return im


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD say the tree')
    words = json.loads((HERE / 'outside_mark_words.json').read_text()) if (HERE / 'outside_mark_words.json').exists() else {}
    measures = {'main': MAIN, 'head': HEAD, 'picks': {'RAYS': RAYS, 'FIT': FIT, 'COVERED': COVERED, 'BLUE': BLUE, 'SLACK': SLACK, 'DIM_SLACK': DIM_SLACK, 'SEEN': SEEN, 'RIM': RIM, 'CUT_L': CUT_L, 'DETAIL_L': DETAIL_L},
                'read': {'weapon_ground_alpha_max': CAP, 'effect_in_mark_alpha': IN_MARK, 'mark_paint_outset_L': OUTSET}, 'cases': {}, 'sheets': []}
    only = os.environ.get('DK_FLOORS', 'pd')
    for floor, fname in FLOORS:
        if floor not in only:
            continue
        cases = [one_case(floor, w) for w, _ in WINDOWS]
        for (m, _), (w, _) in zip(cases, WINDOWS):
            measures['cases'][f'{floor} {w}'] = m
            print(f'{floor} {w}: tick {m["tick"]}; mark off {m["mark"]["middleOffPx"]} px; inside the mark {m["inMark"]["cap"]["shareOfItselfInside"]} / {m["inMark"]["stronger"]["shareOfItselfInside"]}; '
                  f'the mark left under a curl {m["inMark"]["cap"]["markLeftUnderACurlWithTheDimSummed"]} / {m["inMark"]["stronger"]["markLeftUnderACurlWithTheDimSummed"]}; gems {[(g["fromHimL"], g["bluePxAtItsPlace"], g["insideTheMark"]) for g in m["gemsInTheSmoke"]]}; stronger over cap {m["strongerOverCapOutside"]}')
        im = sheet(floor, fname, cases, words.get(floor, ['(the faults are written after the sheet is looked at)']))
        strong = cases[0][0]['stronger']
        stem = f'Dusk Knight - The Censers smoke outside a danger mark, the cap beside {strong} by the dev pages hand, a stand-in mark half through its tell, {fname}, computer and upright phone, nothing built - main {MAIN[:8]} under {HEAD[:8]}'
        name = f'{stem} - {im.size[0]}x{im.size[1]}.png'
        if len(name.encode()) > 255:
            die(f'the name is {len(name.encode())} bytes')
        target = Path('/tmp/dg/cz_look') if LOOK else PROOF
        target.mkdir(parents=True, exist_ok=True)
        im.save(target / name, 'PNG', optimize=True)
        size = (target / name).stat().st_size
        if size > CAP_B:
            die(f'{name}: {size} B')
        if not LOOK:
            MAIL.mkdir(parents=True, exist_ok=True)
            (MAIL / name).write_bytes((target / name).read_bytes())
        measures['sheets'].append({'file': name, 'bytes': size, 'px': list(im.size)})
        print(name, size)
    out = Path('/tmp/dg/cz_look/outside-mark-measures.json') if LOOK else PROOF / 'outside-mark-measures.json'
    out.write_text(json.dumps(measures, indent=1) + '\n')


main()
