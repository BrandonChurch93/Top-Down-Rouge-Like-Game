#!/usr/bin/env python3
"""
THE OGRE'S THREE QUICK PUFFS TOLD APART: ONE SHEET A WINDOW OF TWO OFFERS, NOTHING BUILT (the lead's order of Dec 7, 2026, 8:17 PM MT: "ONE sheet first,
nothing built, no new take. IN IT: (i) your offer, each puff set on round him by the steps own turn from the first steps ground; (ii) BEFORE you draw, your
own reckoning of how far apart the three then lie (l.37 gives 30 degrees a step): if by it more than half of a newer puff still lies on an older, add ONE
second offer of your pick in the same sheet that parts them by size or by time, not by a new picture; (iii) the same real Wrong Foot, the same six moments,
the game as it is above, computer and upright phone at true size and enlarged, the line newest on the older under each as today; (iv) under each offer how
far each puff lies from the boot that steps (l.41 says dust under the boot) and whether a puff falls behind his body. THE END OF THE HUNT: if by your own
look neither offer shows three shapes at true size, say so in the sheets head"). The plan: game-plan/boss-cards/LA1-borderland-keep.md l.37 and l.41.

THE OFFERS (src/world/effects/dev/dev.ts, ShuffleOffer; on the dev page's stills alone, the game's painter src/world/effects/ogre.ts not edited):
  (i)   the game's own painter, each puff thrown from the ground point of the FIRST step of its run by its own step's bearing
  (ii)  MY PICK, BY SIZE, on top of (i): each puff no broader than the gap between two neighbours a step apart at the throw's end (the breadth's share of his
        radius reckoned from the data's turn step and the painter's own throw; nothing typed)

THE STILLS (the same ride as the count's, assets-src/fx-ogre/trip_count.py: level 1.3, seed 20261202, the real Siege-Breaker Ogre of the rules, the page's
rider riding round him from tick 12800; on the ticks named, for the game's painter and for each offer: all the puffs, each puff ALONE, each puff alone with
the fight's body LEFT OUT; the twins; and the page's copy of the painter at the game's breadth):
    node src/world/effects/dev/still.mjs --windows wide --level 1.3 --zoom 0.75 --packed public/assets --round 12800 --dustride 13228:40 --dustages all --dustticks 13232,13236,13239,13241,13245,13248,13249,13251,13255,13256,13259,13265 --dustoffers --dustbox 5 --out out/work/of_w
    node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.3 --zoom 0.75 --packed public/assets --round 12800 --dustride 13205:40 --dustages all --dustticks 13209,13213,13216,13218,13222,13225,13226,13228,13232,13233,13236,13242 --dustoffers --dustbox 5 --out out/work/of_p
  DK_MAIN=<the landed main under the tree> DK_HEAD=<this tree's head> DK_JOIN=<what the tree is> [DK_HUNT=<my look's word for the sheet's head>] python3 -u assets-src/fx-ogre/trip_offers.py

WHAT THE SCRIPT PROVES before it writes a sheet, for each window (it stops where one fails):
  THE SAME WRONG FOOT  the rules said the trip inside the ride; its three steps are on the ticks the count measured (proof/trip-count-measures.json), turn one way
  THE CUT              the first pictured tick's cut is the whole window's own px in its box, pixel for pixel
  THE COPY IS THE GAME on every pictured tick the page's copy of the painter at the game's breadth IS the game, pixel for pixel; so is the game's painter named again
  ONE FIRST GROUND     the page words the same first step for the three puffs, and its ground is the scene's own word for that step's item
  THEY DIFFER          on every pictured tick: offer (ii) is not the game and not offer (i); offer (i) is not the game where a puff of a later step is listed, and
                       IS the game where the first step's puff alone is listed (it is thrown from its own ground), pixel for pixel
  THE PLACE            the body left out, every px that differs from the twin at all: the rim of each later puff under offer (i) fits the rim of its like in the game,
                       moved by the way from its own ground to the first step's as the page says the two points in the picture, best within PLACE_LEAVE px
                       (rims_fit; the offset is said, 0 wanted). Where something stands over the puff in one of the two (COVER) and the fit lies over the leave, the
                       hold BREAKS: the script stops, or under DK_SAY_BROKEN=1 draws the sheet with NOT PROVEN and the readings named in its head. Where nothing
                       stands over the puff the middles of the found px are held to the same way too, within PLACE_LEAVE px
  THE SIZE             the body left out: no puff under offer (ii) broader than the gap's share of his radius and SLACK; each under offer (i) as broad as in the game within SLACK
                       where nothing stands over it (COVER)
  NOT CUT OFF          no found px of a puff on the rim of the cut
  ON THE SHEET         every px found of a puff, under every way, lies inside the true-size cell and inside the enlarged cell of its moment
SAID, not held, for the game and each offer on each moment: what share of the newest puff's px lies on the older ones (the puffs alone against the twin, as
the count); for each puff, how far the middle of its px (the body left out) lies from the boot that stepped, in his radii, and what share of its px lies
behind his body (found with the body left out, not found with him in). RECKONED, not measured: the painter's rule laid on the two kept pieces' own shapes
from the pack, for the ride's own steps and for 24 bearings both ways.
It writes proof/trip-offers-measures.json and one sheet a window under proof/ and in out/work/mail.
"""
import json
import math
import os
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
PROOF = HERE / 'proof'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
JOIN = os.environ.get('DK_JOIN', '')
HUNT = os.environ.get('DK_HUNT', '')
SETS = [s.split(':') for s in os.environ.get('DK_SETS', 'wide:of_w,phoneUpright:of_p').split(',')]
FOUND = 8            # PICK (the count's): a px is the puff's where the sum of its three colours stands this far from the twin's (of 765)
SLACK = 2            # PICK (the count's): px of leave on a breadth (a soft rim's rounding)
PLACE_LEAVE = 2.0    # PICK: px of leave on a place (the puff lies on another floor under each offer, so its found px are not the same px moved)
CUT = (2.6, 2.4)     # PICK: a true-size cell, wide and high, in L
NEAR = 1.7           # PICK: the side of the cut that is enlarged, in L
CELL_OF = {k: tuple(float(x) for x in v.split('x')) for k, v in (c.split(':') for c in os.environ.get('DK_CELL_OF', '').split(',') if c)}   # a window's own cut, wide x high x enlarged side in L, where its sheet is over the cap of 3,000,000 B (said in the sheet)
ENLARGE = 2          # PICK: how many times it is enlarged, each px a square
COVER = 0.9          # PICK: a later puff whose found px in the game are under this share of its found px under offer (i), or the reverse, has something standing over it in one of the two: its middle and breadth are not read
FIT = 8              # PICK: the rims are fitted over every whole-px move up to this far each way from the way said (289 moves)
SAY_BROKEN = os.environ.get('DK_SAY_BROKEN', '')   # draw the sheet though the place's hold breaks on readings with something over the puff alone; the sheet's head then says NOT PROVEN and names them
LOW = 8              # PICK: px of the true-size cell left under the lowest px of a puff
AFTER = ((1, 4), (2, 4), (3, 2), (3, 6), (3, 10), (3, 16))   # the count's six moments: so many ticks after the step of that number
RECKON_AT = 0.25     # PICK of the reckoning: a px is a puff's where the pale shape laid as the painter lays it covers this share or more
WAYS = (('game', 'THE GAME AS IT IS'), ('i', 'OFFER (i): from the first step\'s ground'), ('ii', 'OFFER (ii), my pick: (i) and smaller'))
SAID = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
PARTNER = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
BG, INK, DIM = (20, 20, 24), (236, 232, 222), (176, 172, 164)


def die(msg):
    sys.exit(f'trip_offers.py: {msg}')


def font(size, bold=False):
    for p in (f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', f'/usr/share/fonts/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def load(p):
    return np.asarray(Image.open(p).convert('RGB')).astype(np.int16)


def setting(name):
    return float(json.loads((ROOT / 'src/data/settings.json').read_text())[name]['value'])


def life_ticks():
    cue = json.loads((ROOT / 'src/data/sound.json').read_text())['cues']['B016']['length_s']
    return int(round(float(cue) * setting('sim_step_hz')))


def share_of(name):
    """A share of the look, read from the painter's own file (never typed here)."""
    src = (ROOT / 'src/world/effects/ogre.ts').read_text()
    body = src[src.index('export const SHUFFLE_DUST = {'):]
    body = body[:body.index('} as const;')]
    m = re.search(rf'\b{name}: ([0-9./ ]+?)[,\n]', body)
    if not m:
        die(f'ogre.ts: no share `{name}`')
    return float(eval(m.group(1), {'__builtins__': {}}))


def gap_share():
    """Offer (ii)'s breadth, a share of his radius: the gap of two neighbours a step apart at the throw's end (dev.ts, shuffleGapShare)."""
    return 2 * share_of('to') * math.sin(math.radians(setting('ogre.turn_step_deg')) / 2)


# ---- THE RECKONING (before a still is drawn): the painter's rule laid on the two kept pieces' own shapes from the pack ----
def pieces():
    pk = json.loads((ROOT / 'public/assets/common/pack.json').read_text())
    out = {}
    for n in ('fx-steel/dust-1', 'fx-steel/dust-2'):
        f = pk['frames'][n]
        s0 = pk['sheets'][f['sheet']]
        sheet = Image.open(ROOT / 'public/assets/common' / (s0['file'] if isinstance(s0, dict) else s0))
        out[n] = (f, np.asarray(sheet.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).convert('RGBA'))[..., 3] / 255.0)
    return out


def reckon_puff(P, D, ground, r, ang, sign, age, life, wide_share, ppl=80, n=480):
    """The cover of one puff at an age, on a field of n by n px whose middle is the ground (0, 0) in L; None where its life is over."""
    c01 = lambda v: max(0.0, min(1.0, v))
    mix = lambda a, b, t: a + (b - a) * t
    t = c01((age + 1) / life)
    if t >= 1:
        return None
    wx, wy = -math.sin(ang) * sign, math.cos(ang) * sign
    far = c01(t / D['by'])
    gone = 1 - (1 - far) * (1 - far)
    side = mix(D['side'], D['to'], gone)
    strength = 1 if t < D['hold'] else (1 - t) / (1 - D['hold'])
    thick = 1 - c01(t / D['thickTo'])
    wide = r * wide_share * mix(D['born'], 1, gone)
    live, reach = [], 0
    for name, share in (('fx-steel/dust-1', thick), ('fx-steel/dust-2', 1 - thick)):
        f, a = P[name]
        if share <= 0:
            continue
        w = min(wide, f['wL'])
        h = w * f['hL'] / f['wL']
        live.append((f, a, share, w, h))
        reach = max(reach, f['ay'] * h)
    ox = ground[0] + wx * r * side
    oy = max(ground[1] + abs(wy) * r * side * D['flat'], ground[1] - r * D['top'] + reach)
    cov = np.zeros((n, n))
    for f, a, share, w, h in live:
        pw, ph = max(1, round(w * ppl)), max(1, round(h * ppl))
        im = np.asarray(Image.fromarray((a * 255).astype('uint8')).resize((pw, ph), Image.BILINEAR)) / 255.0
        if sign < 0:
            im = im[:, ::-1]
        x0, y0 = int(round(n / 2 + ox * ppl - f['ax'] * pw)), int(round(n / 2 + oy * ppl - f['ay'] * ph))
        one = 1 - (1 - np.clip(im * share * strength * D['paleAlpha'], 0, 1)) ** int(D['paleTimes'])
        cov[y0:y0 + ph, x0:x0 + pw] = 1 - (1 - cov[y0:y0 + ph, x0:x0 + pw]) * (1 - one)
    return cov, (ox, oy)


def reckon_case(P, D, steps, life, wide_share, first_ground):
    """steps: (tick, x, y, r, angle, sign) of the three; first_ground: every puff thrown from the first step's ground, or each from its own."""
    rows = []
    x0, y0 = steps[0][1], steps[0][2]
    for k, after in AFTER:
        now = steps[k - 1][0] + after
        ps = []
        for j, (tick, x, y, r, ang, sign) in enumerate(steps[:k]):
            g = (0.0, 0.0) if first_ground else (x - x0, y - y0)
            p = reckon_puff(P, D, g, r, ang, sign, now - tick, life, wide_share)
            if p:
                ps.append((j + 1, p[0] >= RECKON_AT, p[1]))
        row = {'after': [k, after], 'puffs': [j for j, _, _ in ps]}
        if len(ps) >= 2:
            older = np.zeros_like(ps[0][1])
            for q in ps[:-1]:
                older |= q[1]
            new = ps[-1][1]
            union = older | new
            row.update({'newest_on_the_older': round(float((new & older).sum()) / max(1, int(new.sum())), 2), 'joined_shapes': int(ndimage.label(union)[1]),
                        'thrown_apart_L': [round(math.hypot(ps[i + 1][2][0] - ps[i][2][0], ps[i + 1][2][1] - ps[i][2][1]), 2) for i in range(len(ps) - 1)]})
        rows.append(row)
    return rows


def reckon(real_steps, life):
    P = pieces()
    D = {k: share_of(k) for k in ('side', 'flat', 'to', 'by', 'top', 'thickTo', 'wide', 'born', 'hold', 'paleTimes', 'paleAlpha')}
    turn = math.radians(setting('ogre.turn_step_deg'))
    one = real_steps[next(iter(real_steps))]
    ticks, radius = [st[0] for st in one], one[0][3]   # the sweep's steps: as far apart in ticks as the first window's own, of his own radius
    out = {'said': 'RECKONED by the painter\'s rule (ogre.ts) laid on the two kept pieces\' own shapes from the pack; not measured on a still', 'a_px_is_a_puffs_at_cover': RECKON_AT, 'offers': {}}
    for word, ws, first in (('game', D['wide'], False), ('i', D['wide'], True), ('ii', gap_share(), True)):
        o = {'breadth_share_of_his_radius': round(ws, 3)}
        for name, steps in real_steps.items():
            o[f'the_rides_own_steps_{name}'] = reckon_case(P, D, steps, life, ws, first)
        if first:
            cases = []
            for deg in range(0, 360, 15):
                for sign in (1, -1):
                    steps = [(t - ticks[0], 0, 0, radius, math.radians(deg) + j * turn * sign, sign) for j, t in enumerate(ticks)]
                    rows = [r for r in reckon_case(P, D, steps, life, ws, True) if 'newest_on_the_older' in r]
                    cases.append({'deg': deg, 'way': sign, 'most_on': max(r['newest_on_the_older'] for r in rows), 'shapes_two_ticks_after_the_third': next(r['joined_shapes'] for r in rows if r['after'] == [3, 2]),
                                  'one_joined_shape_at_every_moment': all(r['joined_shapes'] == 1 for r in rows)})
            o['of_48_bearings_both_ways'] = {'over_half_of_the_newest_on_the_older_at_some_moment': sum(1 for c in cases if c['most_on'] > 0.5), 'one_joined_shape_at_every_moment': sum(1 for c in cases if c['one_joined_shape_at_every_moment']),
                                             'three_shapes_two_ticks_after_the_third_step': sum(1 for c in cases if c['shapes_two_ticks_after_the_third'] == 3)}
        out['offers'][word] = o
    return out


# ---- THE STILLS ----
def found(pic, twin):
    ch = np.abs(pic - twin).sum(2)
    return ch >= FOUND, ch


def rim(m):
    p = np.pad(m, 1)
    return m & ~(p[1:-1, 1:-1] & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])


def moved(m, dx, dy):
    out = np.zeros_like(m)
    h, w = m.shape
    out[max(dy, 0):min(h + dy, h), max(dx, 0):min(w + dx, w)] = m[max(-dy, 0):min(h - dy, h), max(-dx, 0):min(w - dx, w)]
    return out


def rims_fit(game, offer, want):
    """THE PLACE, read where something stands over a puff: the rim of the game's puff (every px that differs from the twin at all) laid on the rim of the
    offer's puff moved back by every whole-px move within FIT of the way said; the move on which the most rim px fall on each other is the best fit, and how
    far it lies from the way said is the offset (0 wanted). A rim cut by a cover falls on no rim of the other, so it does not pull the fit."""
    bg, ba = rim(game), rim(offer)
    wx, wy = round(want[0]), round(want[1])
    score = {(dx, dy): int((bg & moved(ba, -(wx + dx), -(wy + dy))).sum()) for dy in range(-FIT, FIT + 1) for dx in range(-FIT, FIT + 1)}
    top = max(score.values())
    best = [k for k, v in score.items() if v == top]
    ax, ay = sum(k[0] for k in best) / len(best), sum(k[1] for k in best) / len(best)
    return {'offset_px': round(math.hypot(wx + ax - want[0], wy + ay - want[1]), 2), 'rim_px_of_the_game': int(bg.sum()), 'rim_px_on_each_other_at_the_best': top,
            'at_the_next_best': sorted(score.values())[-2], 'at_the_way_said': score[(0, 0)], 'moves_tried': len(score)}


def middle(m):
    ys, xs = np.nonzero(m)
    return (float(xs.mean()), float(ys.mean())) if len(xs) else None


def one_window(name, folder, life):
    D = WORK / folder
    j = json.loads((D / f'dust-{name}.json').read_text())
    first, last = j['from'], j['from'] + j['count'] - 1
    box = j.get('box')
    if not box or not j.get('whole'):
        die(f'{name}: the stills are not a cut with its whole picture beside')
    at = int(re.search(r'-t(\d+)-whole', j['whole']).group(1))
    cutp = [s for s in j['stills'] if s['tick'] == at]
    if not cutp or (load(D / j['whole'])[box[1]:box[1] + box[3], box[0]:box[0] + box[2]] != load(D / cutp[0]['file'])).any():
        die(f'{name}: the cut of tick {at} is not the whole window\'s own px in its box')
    off = lambda p: (p['px'] - box[0], p['py'] - box[1])
    count = json.loads((PROOF / 'trip-count-measures.json').read_text())['windows'][name]
    trips = [t for t in j['heard']['trips'] if first <= t['tick'] <= last]
    if not trips or trips[0]['tick'] != count['the_rules_trip_B017_on_tick']:
        die(f'{name}: the rules\' trip is not on the count\'s tick {count["the_rules_trip_B017_on_tick"]}')
    trip = trips[0]['tick']
    heard = [s for s in j['heard']['steps'] if s['tick'] <= trip][-3:]
    step_ticks = [s['tick'] for s in heard]
    if step_ticks != count['the_three_steps_B016_on_ticks'] or len({s['way'] for s in heard}) != 1:
        die(f'{name}: the three steps {step_ticks} are not the count\'s {count["the_three_steps_B016_on_ticks"]}, or do not turn one way')
    items = []
    for t in step_ticks:
        its = [s for s in j['steps'] if s['stepTick'] == t]
        if len(its) != 1:
            die(f'{name}: the scene listed {len(its)} rings for the step of tick {t} (1 wanted)')
        items.append(its[0])
    ids = [i['id'] for i in items]
    stills = {s['tick']: s for s in j['stills']}
    moments = [(k, a, step_ticks[k - 1] + a) for k, a in AFTER]
    if any(t not in stills for _, _, t in moments):
        die(f'{name}: a moment of the six has no picture')
    gap_px_share = gap_share()
    rows, cache, worst_place, breadths = [], {}, 0.0, {'i': 0, 'ii': 0, 'game': 0}
    readings, covered, unread, worst_middle = 0, [], [], 0.0
    for tick in sorted(stills):
        s = stills[tick]
        o = s.get('offers')
        if not o:
            die(f'{name}: tick {tick}: the still holds no offers (--dustoffers)')
        mine = [d for d in s['dust'] if d['id'] in ids]
        if len(mine) != len(s['dust']):
            die(f'{name}: tick {tick}: a puff of another step stands in the picture')
        r_px = mine[0]['radiusPx']
        game, twin, nobody = load(D / s['file']), load(D / s['twin']), load(D / o['nobody'])
        if (load(D / o['same']) != game).any() or (load(D / o['ways']['game']['all']) != game).any():
            die(f'{name}: tick {tick}: the page\'s copy of the painter at the game\'s breadth, or the game\'s painter named again, is not the game px for px')
        said = {p['id']: p for p in o['said']['puffs']}
        for d in mine:
            p = said[d['id']]
            if p['firstTick'] != step_ticks[0] or not p['firstGroundIsTheScenesWord'] or abs(p['firstX'] - items[0]['x']) > 1e-9 or abs(p['firstY'] - items[0]['y']) > 1e-9:
                die(f'{name}: tick {tick}: the first ground of the puff of step {ids.index(d["id"]) + 1} is not the scene\'s word for the first step\'s item')
        if abs(o['said']['gapShare'] - gap_px_share) > 1e-9 or abs(o['said']['gameShare'] - share_of('wide')) > 1e-9:
            die(f'{name}: tick {tick}: the page\'s breadths are not this script\'s')
        alls = {w: load(D / o['ways'][w]['all']) for w, _ in WAYS}
        later = any(d['id'] != ids[0] for d in mine)
        if not (alls['ii'] != game).any() or not (alls['ii'] != alls['i']).any():
            die(f'{name}: tick {tick}: offer (ii) IS the game or IS offer (i), px for px')
        if later != bool((alls['i'] != game).any()):
            die(f'{name}: tick {tick}: offer (i) {"IS" if later else "is not"} the game px for px, with {"a later" if later else "the first"} step\'s puff listed')
        per = {}
        for w, _ in WAYS:
            masks = {}
            for d in mine:
                k = ids.index(d['id']) + 1
                seen, _ = found(load(D / o['ways'][w]['only'][str(d['id'])]), twin)
                whole, ch = found(load(D / o['ways'][w]['bare'][str(d['id'])]), nobody)
                n = int(whole.sum())
                if whole[0].any() or whole[-1].any() or whole[:, 0].any() or whole[:, -1].any():
                    die(f'{name}: tick {tick}: {w}: the puff of step {k} reaches the rim of the cut (it may be cut off)')
                fact = {'step': k, 'age': d['age'], 'px_with_the_body_left_out': n, 'px_with_him_in': int(seen.sum())}
                if n:
                    ys, xs = np.nonzero(whole)
                    mid = middle(whole)
                    boot = off(d['bootPx'])
                    fact.update({'broad_px': int(xs.max() - xs.min() + 1), 'middle_px': [round(mid[0], 1), round(mid[1], 1)], 'from_the_boot_that_stepped_px': round(math.hypot(mid[0] - boot[0], mid[1] - boot[1]), 1),
                                 'from_the_boot_that_stepped_radii': round(math.hypot(mid[0] - boot[0], mid[1] - boot[1]) / r_px, 2), 'share_behind_his_body': round(float((whole & ~seen).sum()) / n, 3)})
                    breadths[w] = max(breadths[w], fact['broad_px'])
                masks[k] = (seen, whole, fact, d, ch >= 1)
            newest = max(masks)
            on = None
            if len(masks) > 1 and masks[newest][2]['px_with_him_in']:
                older = np.zeros_like(masks[newest][0])
                for k in masks:
                    if k != newest:
                        older |= masks[k][0]
                on = round(float((masks[newest][0] & older).sum()) / masks[newest][2]['px_with_him_in'], 3)
            apart = []
            ks = sorted(masks)
            for a, b in zip(ks, ks[1:]):
                fa, fb = masks[a][2], masks[b][2]
                if 'middle_px' in fa and 'middle_px' in fb:
                    apart.append(round(math.hypot(fa['middle_px'][0] - fb['middle_px'][0], fa['middle_px'][1] - fb['middle_px'][1]) / r_px, 2))
            per[w] = {'puffs': [masks[k][2] for k in ks], 'share_of_the_newest_puff_on_the_older_ones': on, 'middles_apart_step_to_step_radii': apart, '_masks': masks}
        # THE PLACE and THE SIZE, on the puffs with the body left out
        for d in mine:
            k = ids.index(d['id']) + 1
            g, a, b = per['game']['_masks'][k][2], per['i']['_masks'][k][2], per['ii']['_masks'][k][2]
            if 'broad_px' in b and b['broad_px'] > gap_px_share * r_px + SLACK:
                die(f'{name}: tick {tick}: under offer (ii) the puff of step {k} is {b["broad_px"]} px broad, over the gap {gap_px_share * r_px:.1f} px and {SLACK}')
            if k == 1:
                continue
            any_g, any_a = per['game']['_masks'][k][4], per['i']['_masks'][k][4]
            ng, na = int(any_g.sum()), int(any_a.sum())
            if not ng and not na:
                continue
            readings += 1
            fp, own = off(said[d['id']]['firstPx']), off(d['atPx'])
            want = (fp[0] - own[0], fp[1] - own[1])
            a['the_way_from_its_own_ground_to_the_first_px'] = [round(want[0], 1), round(want[1], 1)]
            a['px_that_differ_at_all_game_and_offer'] = [ng, na]
            fit = rims_fit(any_g, any_a, want) if ng and na else None
            a['the_rims_fit'] = fit
            over = not fit or min(g['px_with_the_body_left_out'], a['px_with_the_body_left_out']) < COVER * max(g['px_with_the_body_left_out'], a['px_with_the_body_left_out'])
            if over:
                # something stands over the puff in one of the two pictures (the fight's body is left out of both): its middle and breadth are not read
                covered.append({'tick': tick, 'step': k, 'age': d['age'], 'px_found_in_the_game': g['px_with_the_body_left_out'], 'px_found_under_offer_i': a['px_with_the_body_left_out']})
            if not fit or fit['offset_px'] > PLACE_LEAVE:
                if not over:
                    die(f'{name}: tick {tick}: under offer (i) the rim of the puff of step {k}, nothing over it, fits {fit["offset_px"]:.2f} px off the place the page says (over {PLACE_LEAVE})')
                a['the_place_not_proven'] = f'{ng} px differ at all in the game, {na} under offer (i); the rims fit {fit["offset_px"] if fit else "nowhere"} px off'
                unread.append({'tick': tick, 'step': k, 'age': d['age'], 'px_in_the_game': ng, 'px_under_offer_i': na, 'raw_offset_px': fit and fit['offset_px']})
                continue
            worst_place = max(worst_place, fit['offset_px'])
            if over:
                continue
            got = (a['middle_px'][0] - g['middle_px'][0], a['middle_px'][1] - g['middle_px'][1])
            a['middles_off_the_way_said_px'] = round(math.hypot(got[0] - want[0], got[1] - want[1]), 2)
            worst_middle = max(worst_middle, a['middles_off_the_way_said_px'])
            if a['middles_off_the_way_said_px'] > PLACE_LEAVE:
                die(f'{name}: tick {tick}: under offer (i) the middle of the puff of step {k}, nothing over it, lies {a["middles_off_the_way_said_px"]:.2f} px off the place the page says (over {PLACE_LEAVE})')
            if abs(a['broad_px'] - g['broad_px']) > SLACK:
                die(f'{name}: tick {tick}: under offer (i) the puff of step {k} is {a["broad_px"]} px broad, the game\'s {g["broad_px"]}')
        ogre = next((bb for bb in s['inView'] if bb['id'] == heard[0]['id']), None)
        if not ogre:
            die(f'{name}: tick {tick}: the fight\'s body is not in the picture')
        row = {'tick': tick, 'puffs_listed_of_steps': [ids.index(d['id']) + 1 for d in mine], 'ages': [d['age'] for d in mine], 'his_radius_px': r_px, 'his_ground_point_px': [ogre['px'] - box[0], ogre['py'] - box[1]],
               'ways': {w: {k: v for k, v in per[w].items() if k != '_masks'} for w, _ in WAYS}}
        rows.append(row)
        cache[tick] = (alls, per, row, mine)
    px_l = j['stills'][0]['pxPerL']
    facts = {'said': SAID[name], 'size': [j['width'], j['height']], 'the_box_cut_from_the_window': box, 'the_cut_is_the_windows_own_px': True, 'level': j['level'], 'seed': j['seed'], 'px_per_L': px_l,
             'the_rules_trip_on_tick': trip, 'the_three_steps_on_ticks': step_ticks, 'the_same_wrong_foot_as_the_count': True, 'his_radius_px': rows[0]['his_radius_px'],
             'he_walked_between_the_steps_L': [round(math.hypot(items[k + 1]['x'] - items[k]['x'], items[k + 1]['y'] - items[k]['y']), 2) for k in range(2)],
             'his_bearing_on_each_step_deg': [round(math.degrees(i['angle']), 1) for i in items],
             'offer_ii_breadth_share_of_his_radius': round(gap_px_share, 3), 'offer_ii_breadth_px_at_the_most': round(gap_px_share * rows[0]['his_radius_px'], 1), 'broadest_px_measured': breadths,
             'offer_i_off_the_place_said_px_at_the_most': round(worst_place, 2),
             'the_place': {'readings_a_later_puff_on_a_pictured_tick': readings, 'the_rims_fit_within_the_leave': readings - len(unread), 'not_proven_the_rims_fit_over_the_leave_with_something_over_the_puff': unread,
                           'the_hold_stands': not unread, 'something_stands_over_the_puff_in_one_of_the_two': covered,
                           'middles_off_the_way_said_px_at_the_most_where_nothing_stands_over': round(worst_middle, 2)}, 'rows': rows}
    if unread:
        word = f'{name}: THE PLACE\'S HOLD BREAKS on {len(unread)} of {readings} readings, each with something over the puff: ' + '; '.join(f'tick {u["tick"]} step {u["step"]}: {u["px_in_the_game"]} px in the game, {u["px_under_offer_i"]} under (i), fit {u["raw_offset_px"]} px off' for u in unread)
        if not SAY_BROKEN:
            die(word + ' (DK_SAY_BROKEN=1 draws the sheet and says NOT PROVEN in its head)')
        print(word)
    steps = [(i['stepTick'], i['x'], i['y'], i['size'], i['angle'], -1 if i['facing'] < 0 else 1) for i in items]
    return facts, cache, moments, steps


def cut_at(pic, cx, cy, w, h):
    H, W = pic.shape[:2]
    x0 = int(round(min(max(cx - w / 2, 0), W - w)))
    y0 = int(round(min(max(cy - h / 2, 0), H - h)))
    return x0, y0


def sheet(name, facts, cache, moments, rk):
    ppl = facts['px_per_L']
    cut_l = CELL_OF.get(name, (CUT[0], CUT[1], NEAR))
    cw, ch, near = int(round(cut_l[0] * ppl)), int(round(cut_l[1] * ppl)), int(round(cut_l[2] * ppl))
    big = near * ENLARGE
    cell = max(cw, big)
    f_h, f_b, f_s = font(17, True), font(13), font(12)
    g, a, b = (rk['offers'][w][f'the_rides_own_steps_{name}'] for w in ('game', 'i', 'ii'))
    on = lambda rows: ', '.join(f'{round(r["newest_on_the_older"] * 100)}' for r in rows if 'newest_on_the_older' in r)
    shapes = lambda rows: ', '.join(str(r['joined_shapes']) for r in rows if 'joined_shapes' in r)
    s48 = {w: rk['offers'][w]['of_48_bearings_both_ways'] for w in ('i', 'ii')}
    pl = facts['the_place']
    un, n_cov, n_all = pl['not_proven_the_rims_fit_over_the_leave_with_something_over_the_puff'], len(pl['something_stands_over_the_puff_in_one_of_the_two']), pl['readings_a_later_puff_on_a_pictured_tick']
    place_word = (f'under (i) the rim of each later puff fits the rim of its like in the game, moved by the way said, within {facts["offer_i_off_the_place_said_px_at_the_most"]} px (0 wanted) on {pl["the_rims_fit_within_the_leave"]} of {n_all} readings'
                  + (f' ({n_cov} with the knight or his wing\'s light over the puff)' if n_cov else '')
                  + ('; NOT PROVEN on ' + ', '.join(f'tick {u["tick"]} step {u["step"]} (fit {u["raw_offset_px"]} px off)' for u in un) + ', the knight over the puff' if un else ''))
    head = [f'The Ogre\'s three quick puffs told apart: two offers beside the game as it is, the same real Wrong Foot, {SAID[name]} {facts["size"][0]}x{facts["size"][1]} at true size and enlarged',
            f'A SHEET FIRST, NOTHING BUILT, no take: the offers stand on my dev page alone. {JOIN}; tree {HEAD[:8]}. Level 1.3, the real Siege-Breaker Ogre of the rules, seed 20261202; trip on tick {facts["the_rules_trip_on_tick"]}, steps on {", ".join(map(str, facts["the_three_steps_on_ticks"]))}.',
            f'OFFER (i): each puff thrown from the FIRST step\'s ground by its own step\'s bearing (he walked {facts["he_walked_between_the_steps_L"][0]} and {facts["he_walked_between_the_steps_L"][1]} L between the steps). OFFER (ii), my pick, BY SIZE on top of (i): no puff broader than {facts["offer_ii_breadth_share_of_his_radius"]} of his radius ({facts["offer_ii_breadth_px_at_the_most"]} px), the gap of two neighbours a step apart.',
            f'RECKONED BEFORE DRAWING for this ride: of 100 px of the newest on the older at the {len([r for r in g if 'newest_on_the_older' in r])} moments of the six with two or more listed, the game {on(g)}; (i) {on(a)}; (ii) {on(b)}. Joined shapes: the game {shapes(g)}; (i) {shapes(a)}; (ii) {shapes(b)}.',
            f'RECKONED for 24 bearings both ways: (i) one joined shape at every moment in {s48["i"]["one_joined_shape_at_every_moment"]} of 48, over half of the newest on the older at some moment in {s48["i"]["over_half_of_the_newest_on_the_older_at_some_moment"]}; so (ii) was added: three shapes two ticks after the third step in {s48["ii"]["three_shapes_two_ticks_after_the_third_step"]} of 48, over half at some moment in {s48["ii"]["over_half_of_the_newest_on_the_older_at_some_moment"]}.',
            f'MEASURED on the stills: the page\'s copy of the painter IS the game px for px; (ii) is not the game nor (i), and (i) is not the game where a later step\'s puff stands; THE PLACE: {place_word}; broadest puff: the game {facts["broadest_px_measured"]["game"]} px, (i) {facts["broadest_px_measured"]["i"]}, (ii) {facts["broadest_px_measured"]["ii"]}.',
            'Under each cell: of 100 px of the newest puff, how many lie on the older ones; then for each puff by its step: how far the middle of its px lies from the boot that stepped, in his radii, and of 100 of its px how many lie behind his body (where the knight stands over a puff: of the px seen).',
            *([HUNT] if HUNT else []),
            'A working picture; Brandon has not seen it.',
            PARTNER]
    label_w, gap = 190, 8
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    W = max(label_w + len(moments) * (cell + gap) + 12, int(probe.textlength(head[0], font=f_h)) + 24)
    lines = []   # the head's lines after the first, broken by words to the sheet's breadth; (text, is my look's word)
    for t in head[1:]:
        cur = ''
        for word in t.split(' '):
            if cur and probe.textlength(cur + ' ' + word, font=f_b) > W - 24:
                lines.append((cur, t == HUNT and bool(HUNT)))
                cur = word
            else:
                cur = (cur + ' ' + word) if cur else word
        lines.append((cur, t == HUNT and bool(HUNT)))
    head_h = 30 + len(lines) * 18 + 10
    title_h, cap_h, col_h = 20, 4 * 14 + 8, 34
    H = head_h + col_h + title_h + len(WAYS) * (ch + cap_h) + title_h + len(WAYS) * (big + gap) + 10
    im = Image.new('RGB', (W, H), BG)
    dr = ImageDraw.Draw(im)
    dr.text((12, 8), head[0], font=f_h, fill=INK)
    for i, (t, mine_word) in enumerate(lines):
        dr.text((12, 34 + i * 18), t, font=f_b, fill=INK if mine_word else DIM)
    y0 = head_h
    for c, (k, after, tick) in enumerate(moments):
        row = cache[tick][2]
        for i, t in enumerate((f'tick {tick}: {after} ticks after step {k}', 'step (ticks old): ' + ', '.join(f'{p} ({g2})' for p, g2 in zip(row['puffs_listed_of_steps'], row['ages'])))):
            if dr.textlength(t, font=f_s) > cell:
                die(f'a caption is wider than its cell: {t}')
            dr.text((label_w + c * (cell + gap), y0 + i * 14), t, font=f_s, fill=INK if i == 0 else DIM)
    y = y0 + col_h
    dr.text((12, y + 2), f'The stills\' own px, 100 percent ({cw}x{ch} px a cell, {cut_l[0]} by {cut_l[1]} L)', font=f_b, fill=INK)
    y += title_h
    places = {}
    for w, said in WAYS:
        for m, t in enumerate(said.replace(': ', ':\n').replace(', my pick', ',\nmy pick').split('\n')):
            if dr.textlength(t, font=f_s) > label_w - 20:
                die(f'a row\'s label is wider than its column: {t}')
            dr.text((12, y + ch // 2 - 20 + m * 15), t, font=f_s, fill=INK)
        for c, (k, after, tick) in enumerate(moments):
            alls, per, row, mine = cache[tick]
            # one place a moment for every way: the middle between his ground point and the middle of every puff's px under every way
            if tick not in places:
                every = np.zeros(alls['game'].shape[:2], bool)
                for ww, _ in WAYS:
                    for kk in per[ww]['_masks']:
                        every |= per[ww]['_masks'][kk][1] | per[ww]['_masks'][kk][0]
                ys, xs = np.nonzero(every)
                gx, gy = row['his_ground_point_px']
                lo_x, hi_x, hi_y = min(xs.min(), gx - row['his_radius_px']), max(xs.max(), gx + row['his_radius_px']), ys.max()
                # the true-size cell: across, his body and every puff; down, from the lowest px of a puff (and LOW px more) up
                tx = int(round(min(max((lo_x + hi_x) / 2 - cw / 2, 0), alls['game'].shape[1] - cw)))
                ty = int(min(max(hi_y + LOW - ch, 0), alls['game'].shape[0] - ch))
                nx, ny = cut_at(alls['game'], (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, near, near)
                if xs.min() < tx or xs.max() >= tx + cw or ys.min() < ty or ys.max() >= ty + ch:
                    die(f'{name}: tick {tick}: a puff\'s px lie outside the true-size cell')
                if xs.min() < nx or xs.max() >= nx + near or ys.min() < ny or ys.max() >= ny + near:
                    die(f'{name}: tick {tick}: a puff\'s px lie outside the enlarged cell ({xs.max() - xs.min() + 1} by {ys.max() - ys.min() + 1} px in {near})')
                places[tick] = (tx, ty, nx, ny)
            tx, ty, nx, ny = places[tick]
            x = label_w + c * (cell + gap)
            im.paste(Image.fromarray(alls[w][ty:ty + ch, tx:tx + cw].astype(np.uint8)), (x + (cell - cw) // 2, y))
            p = per[w]
            cap = ['newest on the older: ' + ('none older' if p['share_of_the_newest_puff_on_the_older_ones'] is None else f'{round(p["share_of_the_newest_puff_on_the_older_ones"] * 100)} of 100 px')]
            for f in p['puffs']:
                cap.append(f'step {f["step"]}: not found' if 'middle_px' not in f else f'step {f["step"]}: {f["from_the_boot_that_stepped_radii"]} radii off its boot, {round(f["share_behind_his_body"] * 100)} behind')
            for i, t in enumerate(cap):
                if dr.textlength(t, font=f_s) > cell:
                    die(f'a caption is wider than its cell: {t}')
                dr.text((x, y + ch + 4 + i * 14), t, font=f_s, fill=INK if i == 0 else DIM)
        y += ch + cap_h
    dr.text((12, y + 2), f'The dust\'s place enlarged {ENLARGE} times, each px a square ({cut_l[2]} L, {near} px of the still)', font=f_b, fill=INK)
    y += title_h
    for w, said in WAYS:
        for m, t in enumerate(said.replace(': ', ':\n').replace(', my pick', ',\nmy pick').split('\n')):
            dr.text((12, y + big // 2 - 20 + m * 15), t, font=f_s, fill=INK)
        for c, (k, after, tick) in enumerate(moments):
            alls = cache[tick][0]
            _, _, nx, ny = places[tick]
            x = label_w + c * (cell + gap)
            im.paste(Image.fromarray(alls[w][ny:ny + near, nx:nx + near].astype(np.uint8)).resize((big, big), Image.NEAREST), (x + (cell - big) // 2, y))
        y += big + gap
    out = f'Dusk Knight - The Ogres three quick puffs told apart, two offers beside the game as it is, the same real Wrong Foot, {SAID[name].replace("the ", "")} at true size and enlarged, a sheet first - tree {HEAD[:8]} over main {MAIN[:8]} - {W}x{H}.png'
    if len(out.encode()) > 255:
        die(f'the sheet\'s name is {len(out.encode())} bytes long')
    PROOF.mkdir(exist_ok=True)
    MAIL.mkdir(parents=True, exist_ok=True)
    for old in list(PROOF.glob(f'Dusk Knight - The Ogres three quick puffs told apart*{SAID[name].replace("the ", "")} at true size*')) + list(MAIL.glob(f'Dusk Knight - The Ogres three quick puffs told apart*{SAID[name].replace("the ", "")} at true size*')):
        old.unlink()
    im.save(PROOF / out, optimize=True)
    size = (PROOF / out).stat().st_size
    if size > 3_000_000:
        (PROOF / out).unlink()
        die(f'{name}: the sheet is {size} B, over 3,000,000 ({W}x{H})')
    if Image.open(PROOF / out).size != (W, H):
        die('the sheet is not the size its name says')
    im.save(MAIL / out, optimize=True)
    return {'name': out, 'bytes': size, 'ticks_shown': [t for _, _, t in moments]}


def main():
    if not MAIN or not HEAD or not JOIN:
        die('DK_MAIN, DK_HEAD and DK_JOIN are wanted')
    life = life_ticks()
    out = {'main': MAIN, 'head': HEAD, 'tree': JOIN, 'my_looks_word_in_the_head': HUNT or None,
           'picks': {'FOUND': FOUND, 'SLACK': SLACK, 'PLACE_LEAVE': PLACE_LEAVE, 'CUT_L': CUT, 'NEAR_L': NEAR, 'CELL_OF': CELL_OF, 'COVER': COVER, 'FIT': FIT, 'ENLARGE': ENLARGE, 'LOW': LOW, 'AFTER': AFTER, 'RECKON_AT': RECKON_AT},
           'lifeTicks_read_from_src_data': life, 'turn_step_deg_read_from_src_data': setting('ogre.turn_step_deg'), 'windows': {}, 'sheets': []}
    got = {}
    for name, folder in SETS:
        got[name] = one_window(name, folder, life)
    rk = reckon({name: g[3] for name, g in got.items()}, life)
    out['the_reckoning'] = rk
    for name, _ in SETS:
        facts, cache, moments, _ = got[name]
        out['windows'][name] = facts
        if not os.environ.get('DK_PROVE_ONLY'):
            out['sheets'].append(sheet(name, facts, cache, moments, rk))
        print(f'{name}: {"EVERY HOLD STANDS" if facts["the_place"]["the_hold_stands"] else "EVERY HOLD BUT THE PLACE STANDS"}. steps {facts["the_three_steps_on_ticks"]}; bearings {facts["his_bearing_on_each_step_deg"]}; walked {facts["he_walked_between_the_steps_L"]}; (i) the rims fit {facts["offer_i_off_the_place_said_px_at_the_most"]} px off the place said at the most on {facts["the_place"]["the_rims_fit_within_the_leave"]} of {facts["the_place"]["readings_a_later_puff_on_a_pictured_tick"]} readings ({len(facts["the_place"]["something_stands_over_the_puff_in_one_of_the_two"])} more with something over the puff), the hold {"stands" if facts["the_place"]["the_hold_stands"] else "BREAKS"}; broadest {facts["broadest_px_measured"]}')
        for _, _, tick in moments:
            row = cache[tick][2]
            print(f'   tick {tick} puffs {row["puffs_listed_of_steps"]} ages {row["ages"]}: ' + '; '.join(
                f'{w}: on {row["ways"][w]["share_of_the_newest_puff_on_the_older_ones"]}, apart {row["ways"][w]["middles_apart_step_to_step_radii"]}, boot {[p.get("from_the_boot_that_stepped_radii") for p in row["ways"][w]["puffs"]]}, behind {[p.get("share_behind_his_body") for p in row["ways"][w]["puffs"]]}' for w, _ in WAYS))
    for w in ('game', 'i', 'ii'):
        o = rk['offers'][w]
        print(f'RECKONED {w}: breadth {o["breadth_share_of_his_radius"]}; ' + '; '.join(f'{k[20:]}: on {[r.get("newest_on_the_older") for r in v]}, shapes {[r.get("joined_shapes") for r in v]}, apart {[r.get("thrown_apart_L") for r in v][2]}' for k, v in o.items() if k.startswith('the_rides')) + (f'; 48: {o["of_48_bearings_both_ways"]}' if 'of_48_bearings_both_ways' in o else ''))
    (PROOF / 'trip-offers-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    for s in out['sheets']:
        print(s['name'], s['bytes'])


if __name__ == '__main__':
    main()
