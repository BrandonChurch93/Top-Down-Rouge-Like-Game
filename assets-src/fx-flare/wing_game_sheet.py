#!/usr/bin/env python3
"""THE LIGHT OF THE WING SWEEP IN THE GAME, A WORKING LOOK: ONE SHEET OF WHAT A PLAYER SEES (row O2121; the lead's fx171 of Dec 13, 2026,
4:30 AM MT: "THE THIRD PANE, the offer at the blows reach in the form of a spread wing, is THE WORKING LOOK"; "Show it on the palest paving on
the sheet of your hand-in."; "nothing of it is called finished before the look sample").

The stills are made by wing_game_stills.sh, which says what in them is of the game and what is not. THE STAND-IN (dev.ts, wingsTold: the two
words the scene's builder is to tell and the place of the sweep's tick) IS READ BACK HERE FROM THE DRAWN STILLS, never from the state:
  the sheet sets states side by side (as the game lists the sweep today; the working look with Flashing on; the same under Flashing reduced), so
  this script PROVES the stills differ before it writes a sheet, picture by picture, and ends where a pair that should differ is equal;
  THE LIGHT LIES ON THE GROUND: over the steps the light stands open, how far the paving moved in the window and how far the light moved, each
  read from the pictures alone (the peak of the two pictures' own correlation); the difference is the offset (0 wanted);
  THE ROOT IS AT THE DRAWN WING: on the sweep's tick, the px of bare floor between the light and the wing as the knight's painter drew it
  (the wing's own px: the twin against the job `none`); 0 wanted;
  HIS REAR: the light's middle lies behind his point along his rear on the ground, riding right and riding left (each against its own twin);
  ITS LIFE: the px of light picture by picture, and that the last picture holds none;
  NO MORE THAN THE HIT: the farthest light from his point of the sweep's tick (carried on by the paving's own move, read from the pictures),
  in px and by the still's own px a L, beside the far end of the rules' box as the page says it (STATED, not read from the picture);
  BOTH STRENGTHS: the light as first laid (the feathers at the pane's strengths; the job told-first) and as it stands, their lift over the twin.
A px counts as light where the picture stands SEEN steps of 255 or more off its twin (the same ride, the look painted by nothing).

  python3 -B assets-src/fx-flare/wing_game_sheet.py <the full sha of the tree the stills were drawn on> ["<the clock of the drawing, as read>"]

Reads out/work/o2121/<job>/ (jobs: told, told-first, reduced, built, twin, none, left, lefttwin, phone). Writes TWO files and no other, removes
nothing: assets-src/fx-flare/proof/Dusk Knight - the light of the wing sweep, a working look - <W>x<H>.png and
assets-src/fx-flare/proof/wing-game-measures.json (into the folder WG_PROOF names instead, where it is set: a trial under out/). No number of the game is typed: the ticks and the life are read from the stills' facts.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/o2121'
PROOF = Path(os.environ['WG_PROOF']).resolve() if os.environ.get('WG_PROOF') else HERE / 'proof'
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a '
        'copyright line before Brandon\'s word in writing.')
# PICKS of this script (none a number of the game)
SEEN = 8            # a px counts as light where it stands this much of 255 off its twin (as wing_three_film.py's FOUND)
WING_SEEN = 8       # a px counts as the drawn wing where the twin stands this much of 255 off the job `none`
SHEET_W = 1920
CELL = (300, 420)   # a cell of the strips, px of the still, about the knight's point
BIG = (520, 560)    # a cell of the large row, px of the still
PATCH = 256         # the side of the square of paving the ground's move is read on
BG = (18, 20, 26)
INK = (232, 232, 236)
DIM = (160, 164, 176)
GOLD = (240, 226, 170)
GREEN = (170, 215, 170)


def die(why):
    print(f'wing_game_sheet: {why}', file=sys.stderr)
    sys.exit(1)


def font(size, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def load(job):
    """A job's stills by tick: the still's own facts and its picture (the painted still alone)."""
    out = WORK / job
    stills = {}
    for jf in sorted(out.glob('FACTS-*.json')):
        for s in json.loads(jf.read_text())['stills']:
            f = out / Path(s['file']).name
            if s.get('mode', 'painted') != 'painted' or not f.exists():
                continue
            stills[s['tick']] = (s, np.asarray(Image.open(f).convert('RGB')).astype(np.int16))
    if not stills:
        die(f'{job}: no stills under {out}')
    return stills


def his_point(s):
    """His point in the window, from the still's own facts (STATED by the tool: where the page drew him)."""
    r = s.get('riderAt')
    if r and 'px' in r:
        return float(r['px']), float(r['py'])
    k = s.get('knight')
    if isinstance(k, list) and k and isinstance(k[0], dict) and 'px' in k[0]:
        return float(k[0]['px']), float(k[0]['py'])
    return s['width'] / 2, s['height'] / 2


def moved(a, b):
    """How far the picture `b` lies from `a`, in whole px (dx, dy): the peak of the two pictures' own correlation (their phases alone)."""
    fa, fb = np.fft.rfft2(a - a.mean()), np.fft.rfft2(b - b.mean())
    cross = fb * np.conj(fa)
    cross /= np.maximum(np.abs(cross), 1e-9)
    peak = np.fft.irfft2(cross, s=a.shape)
    y, x = np.unravel_index(int(np.argmax(peak)), peak.shape)
    return (int(x) if x <= a.shape[1] // 2 else int(x) - a.shape[1]), (int(y) if y <= a.shape[0] // 2 else int(y) - a.shape[0])


def lum(p):
    return 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]


def crop(pic, cx, cy, size):
    w, h = size
    x0 = int(min(max(round(cx - w / 2), 0), pic.shape[1] - w))
    y0 = int(min(max(round(cy - h / 2), 0), pic.shape[0] - h))
    return Image.fromarray(pic[y0:y0 + h, x0:x0 + w].astype(np.uint8))


def wrap(draw, text, f, width):
    lines, cur = [], ''
    for word in text.split(' '):
        t = (cur + ' ' + word).strip()
        if draw.textlength(t, font=f) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def main():
    if len(sys.argv) < 2 or len(sys.argv[1]) != 40:
        die('the full sha of the tree the stills were drawn on is the first word')
    sha, clock = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'not said')
    told, first, reduced, built, twin, none, left, lefttwin, phone = (load(j) for j in ('told', 'told-first', 'reduced', 'built', 'twin', 'none', 'left', 'lefttwin', 'phone'))
    ticks = sorted(twin)
    for name, job in (('told', told), ('told-first', first), ('reduced', reduced), ('built', built)):
        if sorted(job) != ticks:
            die(f'the job {name} holds other ticks than its twin')
        for t in ticks:
            if his_point(job[t][0]) != his_point(twin[t][0]):
                die(f'the job {name} is not its twin\'s ride at tick {t}')
    # the sweep's tick: the first picture on which the working look differs from its twin; the first still of the job (the tick before) holds none
    lit = {t: np.abs(told[t][1] - twin[t][1]).max(2) for t in ticks}
    with_light = [t for t in ticks if (lit[t] >= SEEN).any()]
    if not with_light or with_light[0] == ticks[0]:
        die('no picture before the sweep, or no light at all, on the working look')
    at = with_light[0]
    if with_light != list(range(at, at + len(with_light))):
        die(f'the light is not seen on one run of pictures: {with_light}')
    life = len(with_light)
    if with_light[-1] == ticks[-1]:
        die('the last picture still holds light: its end is not shown')
    px_per_l = float(told[at][0]['pxPerL'])

    def lift_of(job, t):
        d = np.abs(job[t][1] - twin[t][1]).max(2)
        return int((d >= SEEN).sum()), (round(float(d[d >= SEEN].mean()), 1) if (d >= SEEN).any() else 0.0)

    # 1. THE STILLS DIFFER, picture by picture
    rows = []
    for t in ticks:
        row = {'tick': t, 'stepAfterTheSweep': t - at,
               'pxUnlike': {'theLookAndItsTwin': int((lit[t] > 0).sum()), 'theLookAndAsBuilt': int((told[t][1] != built[t][1]).any(2).sum()),
                            'onAndReduced': int((told[t][1] != reduced[t][1]).any(2).sum()), 'asBuiltAndTheTwin': int((built[t][1] != twin[t][1]).any(2).sum()),
                            'reducedAndTheTwin': int((reduced[t][1] != twin[t][1]).any(2).sum())},
               'lightPx': int((lit[t] >= SEEN).sum()), 'strongestStepOf255': int(lit[t].max()),
               'meanLiftStepsOf255': lift_of(told, t)[1],
               'asFirstLaid': {'pxUnlikeTheLook': int((first[t][1] != told[t][1]).any(2).sum()), 'lightPx': lift_of(first, t)[0], 'meanLiftStepsOf255': lift_of(first, t)[1]},
               'asBuilt': {'lightPx': lift_of(built, t)[0], 'meanLiftStepsOf255': lift_of(built, t)[1]},
               'reducedLightPx': int((np.abs(reduced[t][1] - twin[t][1]).max(2) >= SEEN).sum()), 'reducedStrongestStepOf255': int(np.abs(reduced[t][1] - twin[t][1]).max())}
        rows.append(row)
    for row in rows:
        if at <= row['tick'] < at + life:
            for pair in ('theLookAndItsTwin', 'theLookAndAsBuilt', 'onAndReduced'):
                if row['pxUnlike'][pair] == 0:
                    die(f'tick {row["tick"]}: the pair {pair} is EQUAL where the sheet sets the two side by side')
            if row['asFirstLaid']['pxUnlikeTheLook'] == 0:
                die(f'tick {row["tick"]}: the light as first laid is EQUAL to the light as it stands')

    # 2. THE ROOT AT THE DRAWN WING, on the sweep's tick: the wing's own px (the twin against `none`), and the floor between it and the light
    from scipy import ndimage
    if at not in none:
        die(f'the job none holds no still of the sweep\'s tick {at}')
    wing = np.abs(twin[at][1] - none[at][1]).max(2) >= WING_SEEN
    if wing.sum() < 50:
        die(f'the wing is not seen on the twin at tick {at} ({int(wing.sum())} px)')
    wy, wx = np.nonzero(wing)
    mx, my = (wx.min() + wx.max() + 1) / 2, (wy.min() + wy.max() + 1) / 2
    near = ndimage.distance_transform_edt(~wing)
    light_at = lit[at] >= SEEN
    gap = int(max(0, round(float(near[light_at].min())) - 1))
    ly, lx = np.nonzero(light_at)
    # THE PAVING'S MOVE between two pictures of a job, from the pictures alone: read on two squares of paving at the window's upper corners
    # (well off him and off the light); the two must say the same, or the script ends
    h, w = twin[at][1].shape[:2]

    def paving(job, t0, t1):
        a = moved(lum(job[t0][1][:PATCH, :PATCH]), lum(job[t1][1][:PATCH, :PATCH]))
        b = moved(lum(job[t0][1][:PATCH, w - PATCH:]), lum(job[t1][1][:PATCH, w - PATCH:]))
        if a != b:
            die(f'the paving\'s move from tick {t0} to {t1} reads {a} on one square and {b} on the other')
        return a

    # 3. HIS REAR, riding right (this ride) and riding left (the jobs left and lefttwin, a sweep of their own): his rear ON THE GROUND is the way
    # the paving moves in the window less the way his own point moves in it (the paving from the pictures; his point STATED by the still's
    # facts); the measure is how far the light's middle lies from his point along that way (over 0 wanted: behind him)
    def behind(job, light_of, t):
        g = paving(job, t - 1, t)
        hx, hy = his_point(job[t][0])
        px, py = his_point(job[t - 1][0])
        rx, ry = g[0] - (hx - px), g[1] - (hy - py)
        long = float(np.hypot(rx, ry))
        if not long > 0:
            die(f'tick {t}: he does not move on the ground')
        ys, xs = np.nonzero(light_of >= SEEN)
        return float(((xs.mean() + 0.5 - hx) * rx + (ys.mean() + 0.5 - hy) * ry) / long), [round(rx / long, 3), round(ry / long, 3)]

    spread = at + (life // 2)
    rear_right, rear_right_way = behind(twin, lit[spread], spread)
    lt = sorted(left)
    if sorted(lefttwin) != lt:
        die('the job lefttwin holds other ticks than the job left')
    llit = {t: np.abs(left[t][1] - lefttwin[t][1]).max(2) for t in lt}
    if (llit[lt[0]] >= SEEN).any() or not (llit[lt[-1]] >= SEEN).any():
        die('riding left: light before the sweep, or none on the job\'s last picture')
    rear_left, rear_left_way = behind(lefttwin, llit[lt[-1]], lt[-1])
    if not (rear_right_way[0] < 0 < rear_left_way[0]):
        die(f'the two rides are not one to the right and one to the left: his rear lies {rear_right_way} and {rear_left_way}')

    # 4. THE LIGHT LIES ON THE GROUND: over the steps it stands open, the paving's move and the light's move, each from the pictures alone
    open_from, open_to = at + (life + 1) // 2 - 1, at + life - 2
    if open_to <= open_from:
        die(f'the light\'s life of {life} pictures is too short to read its move on')
    px0, py0 = his_point(twin[open_from][0])
    ground = paving(twin, open_from, open_to)
    # the light alone: what the look adds to its twin, in a box about all its px over the two pictures
    both = (lit[open_from] >= SEEN) | (lit[open_to] >= SEEN)
    by, bx = np.nonzero(both)
    pad = 48
    x0, x1 = max(0, bx.min() - pad), min(w, bx.max() + pad)
    y0, y1 = max(0, by.min() - pad), min(h, by.max() + pad)
    light = moved(lit[open_from][y0:y1, x0:x1].astype(np.float64), lit[open_to][y0:y1, x0:x1].astype(np.float64))
    him = (round(his_point(twin[open_to][0])[0] - px0, 1), round(his_point(twin[open_to][0])[1] - py0, 1))
    offset = (light[0] - ground[0], light[1] - ground[1])

    # 5. NO MORE THAN THE HIT: the farthest light from his point of the sweep's tick, that point carried on by the paving's own move
    hx0, hy0 = his_point(told[at][0])
    far, far_at = 0.0, at
    for t in with_light:
        g = (0, 0) if t == at else paving(twin, at, t)
        yy2, xx2 = np.nonzero(lit[t] >= SEEN)
        d = float(np.hypot(xx2 + 0.5 - (hx0 + g[0]), yy2 + 0.5 - (hy0 + g[1])).max())
        if d > far:
            far, far_at = d, t
    seen = told[at][0].get('wingsToldSeen') or []
    rider = told[at][0].get('riderAt') or {}
    box_far = max((float(np.hypot(b['x2'] - rider['x'], b['y2'] - rider['y'])) for b in seen), default=None) if rider else None
    # the paving under the light, on the twin: how pale the floor is where the light lies when it stands whole
    under = lum(twin[spread][1])[lit[spread] >= SEEN]
    lift = lit[spread][lit[spread] >= SEEN]
    first_lift, built_lift = lift_of(first, spread)[1], lift_of(built, spread)[1]

    red_ticks = [r['tick'] for r in rows if r['reducedLightPx'] > 0]
    if not red_ticks:
        die('under reduced no picture holds the paint')
    said = {
        'row': 'O2121', 'tree': sha, 'drawn': clock, 'theJobToldFirst': 'drawn before the three figures of the strength were raised (WING_LIGHT: tipShare, the feather\'s paint and light); every other job on the tree named', 'window': 'wide 1920x1080 (one cell: the upright phone 1179x2556)', 'level': '1.5, the palest paving', 'seed': told[at][0].get('seed'),
        'whatIsNotOfTheGame': 'the dev page tells the scene one sweep and hands the rider\'s painter the stage; in the jobs told, reduced, left and phone the page hands the game\'s painter the box with his facing and his way and at the place of the first picture it was drawn in (dev.ts, wingsTold), as the scene\'s builder is to list it; the job built is the game as it lists the sweep today',
        'aPxCountsAsLightFromStepsOf255': SEEN, 'pxPerL_statedByTheStill': px_per_l,
        'theSweepsTick_readFromThePictures': at, 'theLightsLifeInPictures_readFromThePictures': life,
        'theStandInsWord_notRead': told[at][0].get('wingsToldSeen'),
        'underReduced_thePicturesWithPaint': red_ticks,
        'pictures': rows,
        'theRootAtTheDrawnWing_onTheSweepsTick': {'theDrawnWingsPx': int(wing.sum()), 'theDrawnWingsMiddleInTheWindow': [round(float(mx), 1), round(float(my), 1)], 'pxOfFloorBetweenTheLightAndTheWing_0wanted': gap,
                                                'theLightsMiddleFromTheDrawnWingsMiddlePx': [round(float(lx.mean() + 0.5 - mx), 1), round(float(ly.mean() + 0.5 - my), 1)]},
        'hisRear': {'said': 'how far the light\'s middle lies behind his point along his rear on the ground, px (over 0 wanted); his rear: the paving\'s move in the window (from the pictures) less his own point\'s (STATED by the still)',
                    'ridingRight': {'tick': spread, 'hisRearInTheWindow': rear_right_way, 'theLightsMiddleBehindHimPx': round(rear_right, 1)},
                    'ridingLeft': {'tick': lt[-1], 'hisRearInTheWindow': rear_left_way, 'theLightsMiddleBehindHimPx': round(rear_left, 1), 'ticks': lt}},
        'theLightLiesOnTheGround': {'fromTick': open_from, 'toTick': open_to, 'thePavingMovedPx': list(ground), 'theLightMovedPx': list(light), 'hisPointMovedPx_statedByTheStill': list(him), 'offsetPx_0wanted': list(offset),
                                    'thePavingsSquares': [[0, 0, PATCH, PATCH], [w - PATCH, 0, PATCH, PATCH]]},
        'theFarthestLightFromHisPointOfTheSweepsTick': {'px': round(far, 1), 'L': round(far / px_per_l, 3), 'onTick': far_at, 'theFarEndOfTheRulesBoxFromHisPlace_L_statedByThePage': None if box_far is None else round(box_far, 3)},
        'thePavingUnderTheLight_whereItStandsWhole': {'tick': spread, 'meanLuminanceOf255': round(float(under.mean()), 1), 'theLightsMeanLiftStepsOf255': round(float(lift.mean()), 1), 'px': int(len(lift)),
                                                      'asFirstLaidMeanLiftStepsOf255': first_lift, 'theLookAsBuiltMeanLiftStepsOf255': built_lift},
    }

    # THE SHEET
    f_t, f_h, f_s, f_m = font(30, True), font(19, True), font(15), font(16)
    # six cells a strip: the hit's step and the two after, one of the middle of the thinning, the last picture with light, the first with none
    shown = with_light + [at + life]
    if len(shown) > 6:
        shown = sorted({shown[0], shown[1], shown[2], shown[(len(shown) + 1) // 2], shown[-2], shown[-1]})
    cw = (SHEET_W - 40 - 8 * (len(shown) - 1)) // len(shown)
    scale = cw / CELL[0]
    ch = round(CELL[1] * scale)
    strips = (('AS THE GAME LISTS THE SWEEP TODAY (the look as built: the two crescents, riding with him to the step his wing begins to close)', built),
              ('THE WORKING LOOK, FLASHING ON (the spread wing at the blow\'s reach; it lies where the hit fell and is gone within the life of a flash)', told),
              ('THE SAME, FLASHING REDUCED (paint alone, no added light)', reduced))
    big_w = (SHEET_W - 40 - 8 * 3) // 4
    big_h = round(BIG[1] * big_w / BIG[0])
    notes = [
        (f_m, GOLD, 'A WORKING LOOK, judged by nobody and finished in nothing before the look sample. NOT OF THE GAME on this sheet: the dev page tells the scene one sweep (no ride of the page reaches the Holy line) and, in every '
                    'picture but the first strip, hands the game\'s own painter the two words the scene\'s builder is still to tell (his facing as drawn, his way on the ground) and the place of the sweep\'s tick. Until his head stands '
                    'the game draws the first strip.'),
        (f_m, GREEN, f'MEASURED on these stills alone (a px counts as light where it stands {SEEN} steps of 255 or more off its twin, the same ride with the look painted by nothing): THE STILLS DIFFER on every picture of the light\'s life '
                     f'(the look and as built: {min(r["pxUnlike"]["theLookAndAsBuilt"] for r in rows if at <= r["tick"] < at + life):,} px or more; on and reduced: {min(r["pxUnlike"]["onAndReduced"] for r in rows if at <= r["tick"] < at + life):,} px or more). '
                     f'ITS LIFE: {life} pictures from the sweep\'s tick {at}; the picture after holds {rows[[r["tick"] for r in rows].index(at + life)]["lightPx"]} px of light. '
                     f'IT LIES ON THE GROUND: from tick {open_from} to {open_to} the paving moved {ground[0]}, {ground[1]} px in the window and the light {light[0]}, {light[1]} px: offset {offset[0]}, {offset[1]} px (0 wanted); his own point moved {him[0]}, {him[1]} px. '
                     f'THE ROOT: on the sweep\'s tick {gap} px of bare floor lie between the light and the wing as his painter drew it (0 wanted). '
                     f'HIS REAR ON THE GROUND (the paving\'s move less his own point\'s): riding right the light\'s middle lies {abs(round(rear_right, 1))} px {"behind" if rear_right > 0 else "AHEAD OF"} his point; riding up and left (a sweep and a twin of its own) {abs(round(rear_left, 1))} px {"behind" if rear_left > 0 else "AHEAD OF"} it. '
                     f'NO MORE THAN THE HIT: the farthest light lies {far / px_per_l:.3f} L ({far:.1f} px) from his point of the sweep\'s tick' + ('' if box_far is None else f'; the far end of the rules\' box lies {box_far:.3f} L ({box_far * px_per_l:.1f} px) from it, STATED by the page') + '. '
                     f'THE STRENGTH: where it stands whole the light lifts the paving {lift.mean():.0f} steps of 255 in the mean, as first laid {first_lift:.0f}, the look as built {built_lift:.0f}. '
                     f'THE FLOOR UNDER IT where it stands whole: mean luminance {under.mean():.0f} of 255, the light\'s mean lift {lift.mean():.0f} steps; the strongest step {max(r["strongestStepOf255"] for r in rows)}. '
                     f'UNDER REDUCED the paint alone is seen on {len(red_ticks)} pictures, tick {red_ticks[0]} to {red_ticks[-1]}, its strongest step {max(r["reducedStrongestStepOf255"] for r in rows)}: the scene lists the box there for its short kept time in the ground looks\' capped layer (src/scenes/level/kinds.ts, WING_LOOK, (d)), as it does the look as built.'),
        (f_m, INK, f'The tree: {sha}, drawn {clock} (the cell AS FIRST LAID before the strength was raised). Seed {told[at][0].get("seed")}, level 1.5 (the palest paving), the wide window; one cell the upright phone. Stills by assets-src/fx-flare/wing_game_stills.sh, this sheet and its figures by '
                   'assets-src/fx-flare/wing_game_sheet.py (figures whole: proof/wing-game-measures.json).'),
        (f_s, DIM, LINE),
    ]
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    note_lines = [(f, ink, wrap(probe, text, f, SHEET_W - 40)) for f, ink, text in notes]
    note_h = sum(len(ls) * (f.size + 6) + 10 for f, _, ls in note_lines)
    height = 20 + 44 + len(strips) * (30 + ch + 26) + 30 + big_h + 30 + note_h + 16
    sheet = Image.new('RGB', (SHEET_W, height), BG)
    d = ImageDraw.Draw(sheet)
    y = 20
    d.text((20, y), 'DUSK KNIGHT: THE LIGHT OF THE WING SWEEP, A WORKING LOOK (O2121)', font=f_t, fill=INK)
    y += 44
    for title, job in strips:
        d.text((20, y), title, font=f_h, fill=INK)
        y += 30
        for i, t in enumerate(shown):
            cx, cy = his_point(job[t][0])
            cell = crop(job[t][1], cx, cy, CELL).resize((cw, ch), Image.LANCZOS)
            x = 20 + i * (cw + 8)
            sheet.paste(cell, (x, y))
            d.text((x + 4, y + ch + 3), 'the hit\'s step' if t == at else f'{t - at} step{"s" if t - at > 1 else ""} after', font=f_s, fill=DIM)
        y += ch + 26
    d.text((20, y), 'LARGER, where it stands whole: the working look; AS FIRST LAID (the feathers at the pane\'s strengths, for the eye to weigh the pick); riding left; the upright phone', font=f_h, fill=INK)
    y += 30
    pt = sorted(phone)
    cells = ((told[spread], BIG), (first[spread], BIG), (left[lt[-1]], BIG), (phone[pt[-1]], BIG))
    for i, ((s, pic), size) in enumerate(cells):
        cx, cy = his_point(s)
        sheet.paste(crop(pic, cx, cy, size).resize((big_w, big_h), Image.LANCZOS), (20 + i * (big_w + 8), y))
    y += big_h + 30
    for f, ink, ls in note_lines:
        for ln in ls:
            d.text((20, y), ln, font=f, fill=ink)
            y += f.size + 6
        y += 10
    PROOF.mkdir(exist_ok=True)
    out = PROOF / f'Dusk Knight - the light of the wing sweep, a working look - {SHEET_W}x{height}.png'
    sheet.save(out, optimize=True)
    if out.stat().st_size > CAP_B:
        pal = sheet.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
        pal.save(out, optimize=True)
        said['theSheet'] = 'laid in 256 colours: whole it weighed over the cap of a proof'
        if out.stat().st_size > CAP_B:
            die(f'the sheet weighs {out.stat().st_size} B, over {CAP_B}, in 256 colours too')
    said['sheet'] = {'file': out.name, 'bytes': out.stat().st_size, 'px': [SHEET_W, height], 'ticksShown': shown}
    (PROOF / 'wing-game-measures.json').write_text(json.dumps(said, indent=1) + '\n')
    print(json.dumps({k: said[k] for k in ('theSweepsTick_readFromThePictures', 'theLightsLifeInPictures_readFromThePictures', 'theRootAtTheDrawnWing_onTheSweepsTick', 'hisRear', 'theLightLiesOnTheGround',
                                           'theFarthestLightFromHisPointOfTheSweepsTick', 'thePavingUnderTheLight_whereItStandsWhole', 'sheet')}, indent=1))


if __name__ == '__main__':
    main()
