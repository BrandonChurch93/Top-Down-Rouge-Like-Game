#!/usr/bin/env python3
"""
THE OGRE'S THREE QUICK PUFFS COUNTED IN A REAL WRONG FOOT (the lead's ruling of Dec 7, 2026, 6:47 AM MT, (d): "three quick puffs are counted in a real
Wrong Foot after the row lands; until then that row stays OPEN in work/OWED.md, by your pen"; his order of 7:02 PM MT: "Then the three quick puffs counted
in a real Wrong Foot."; my own words for the row, the report's entry of 6:59 AM: "each found, none swallowing the next, the breadth within his boots").
A LOOK and a measure: nothing built into the game, no take.

THE STILLS (src/world/effects/dev/still.mjs; one ride of the page a window, seed 20261202, level 1.3, the real Siege-Breaker Ogre of the rules; from tick
12800 the page's rider rides ROUND him, close past his shoulder (dev.ts, round, ROUND_L: the card's own close pass, game-plan/boss-cards/
LA1-borderland-keep.md l.39), so the rules' own turn, steps (the beat B016) and trip (the beat B017) are heard; on every tick a puff is listed three kinds of
picture: the game as this tree draws it, its twin (the look painted by nothing), and each listed puff ALONE (the others by nothing)):
    node src/world/effects/dev/still.mjs --windows wide --level 1.3 --zoom 0.75 --packed public/assets --round 12800 --dustride 13228:48 --dustages all --dustonly --dustbox 9 --out out/work/tr_w
    node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.3 --zoom 0.75 --packed public/assets --round 12800 --dustride 13205:48 --dustages all --dustonly --dustbox 9 --out out/work/tr_p
  DK_MAIN=<the landed main under the tree> DK_HEAD=<this tree's head> DK_JOIN=<what the tree is> python3 -u assets-src/fx-ogre/trip_count.py

WHAT THE SCRIPT PROVES before it writes a sheet, for each window (it stops where one fails):
  A REAL WRONG FOOT  the rules said the trip (B017) inside the pictured ticks; the three steps (B016) before it fall inside the rules' own window
                     (`ogre.wrongfoot_window_s`, read by name from src/data) and all turn one way
  ONE ITEM A STEP    the scene listed one ring of the look for each of the three steps, begun on the step's own tick
  THEY DIFFER        on every tick a listed puff is younger than its life, the game is not its twin, pixel for pixel
  ALONE IS THE GAME  on every tick one puff alone is listed, the picture of that puff alone IS the game, pixel for pixel
  THE CUT            the pictures are a box of the window that stands still on the screen (--dustbox: whole-window pictures of a row of ticks fill the
                     disk); the first pictured tick's cut is the whole window's own px in that box, pixel for pixel
  ONE RIDE           inside the cut, outside FAR radii of his about every listed step's ground point, the game IS its twin, pixel for pixel
  EACH FOUND         on every tick a puff is younger than WHOLE of its life, its own picture is not the twin (px that differ by FOUND or more: counted)
  NONE SWALLOWED     on no tick two puffs are both younger than WHOLE of their lives does the px of one lie wholly inside the px of the other
  THE BREADTH        on no tick is a puff's own px broader across the screen than his two boots' span (its share of his radius read from ogre.ts) and SLACK
SAID, not held, tick by tick: each puff's px, strength and breadth; for every two puffs that stand at once, how far their middles lie apart (px and his
radii) and what share of each lies on the other; on every tick, what share of the NEWEST puff's px lies on the px of the older ones.
(A count of separate pale cores in the game's picture was tried and dropped: one soft puff alone breaks into three by it, so it counts crumbs and not puffs.)
It writes proof/trip-count-measures.json and one sheet a window under proof/ and in out/work/mail (cuts at 100 percent, and the dust's place enlarged twice,
each px a square).
"""
import json
import os
import re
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
JOIN = os.environ.get('DK_JOIN', '')
SETS = [s.split(':') for s in os.environ.get('DK_SETS', 'wide:tr_w,phoneUpright:tr_p').split(',')]
FOUND = 8          # PICK: a px is the puff's where the sum of its three colours stands this far from the twin's (of 765); the sheet of the dust in the game used it
FAR = 4.0          # PICK: radii of his about a step's ground point outside which the game must be its twin
WHOLE = 0.75       # PICK: a puff is held to be found while younger than this share of its life (it thins evenly to nothing after half)
SLACK = 2          # PICK: px of leave on the breadth (a soft rim's rounding)
CUT = 3.0          # PICK: the side of a cut, in L
NEAR = 1.5         # PICK: the side of the cut that is enlarged, in L
ENLARGE = 2        # PICK: how many times it is enlarged, each px a square
AFTER = ((1, 4), (2, 4), (3, 2), (3, 6), (3, 10), (3, 16))   # PICK: the ticks shown: so many ticks after the step of that number
SAID = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
PARTNER = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
BG, INK, DIM = (20, 20, 24), (236, 232, 222), (176, 172, 164)


def die(msg):
    sys.exit(f'trip_count.py: {msg}')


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
    """The step's cue's length in ticks, read from the data by name (src/scenes/level/kinds.ts, shuffleDustTicks: the cue B016's length_s by the rules' rate)."""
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


def boots_share():
    """His two boots' span, a share of his radius."""
    return share_of('boots')


def thrown_to(item):
    """Where the painter throws a step's puff on the ground, in L, RECKONED from the item's own words by the painter's own rule and shares (ogre.ts, shuffleBoot and shuffleDust: the boot's way across his bearing, its part up the screen turned over; the cap of the top left out). Not measured on a still."""
    import math
    sign = -1 if item['facing'] < 0 else 1
    wx, wy = -math.sin(item['angle']) * sign, math.cos(item['angle']) * sign
    to, flat = share_of('to'), share_of('flat')
    return item['x'] + wx * item['size'] * to, item['y'] + abs(wy) * item['size'] * to * flat


def one_window(name, folder, life, boots, window_ticks):
    D = WORK / folder
    j = json.loads((D / f'dust-{name}.json').read_text())
    first, last = j['from'], j['from'] + j['count'] - 1
    # THE CUT: every picture is a box of the window that stands still on the screen (still.mjs, --dustbox); the places the page says are the window's, less the box's corner
    box = j.get('box') or [0, 0, j['width'], j['height']]
    if j.get('whole'):
        at = int(re.search(r'-t(\d+)-whole', j['whole']).group(1))
        cutp = [s for s in j['stills'] if s['tick'] == at]
        if not cutp or (load(D / j['whole'])[box[1]:box[1] + box[3], box[0]:box[0] + box[2]] != load(D / cutp[0]['file'])).any():
            die(f'{name}: the cut of tick {at} is not the whole window\'s own px in its box')
    for s in j['stills']:
        for d in s['dust']:
            for key in ('atPx', 'bootPx'):
                d[key] = {'px': d[key]['px'] - box[0], 'py': d[key]['py'] - box[1]}
        for b in s['inView']:
            b['px'], b['py'] = b['px'] - box[0], b['py'] - box[1]
    trips = [t for t in j['heard']['trips'] if first <= t['tick'] <= last]
    if not trips:
        die(f'{name}: the rules said no trip (B017) in the pictured ticks {first} to {last}')
    trip = trips[0]['tick']
    heard = [s for s in j['heard']['steps'] if s['tick'] <= trip][-3:]
    if len(heard) != 3 or trip - heard[0]['tick'] > window_ticks:
        die(f'{name}: no three steps inside the rules\' window of {window_ticks} ticks before the trip of tick {trip}')
    if len({s['way'] for s in heard}) != 1:
        die(f'{name}: the three steps do not turn one way')
    step_ticks = [s['tick'] for s in heard]
    ids, items = [], []
    for t in step_ticks:
        its = [s for s in j['steps'] if s['stepTick'] == t]
        if len(its) != 1:
            die(f'{name}: the scene listed {len(its)} rings for the step of tick {t} (1 wanted)')
        ids.append(its[0]['id'])
        items.append(its[0])
    places = [thrown_to(i) for i in items]
    walked = [float(np.hypot(items[k + 1]['x'] - items[k]['x'], items[k + 1]['y'] - items[k]['y'])) for k in range(2)]
    apart = [float(np.hypot(places[k + 1][0] - places[k][0], places[k + 1][1] - places[k][1])) for k in range(2)]
    rows, per = [], {i: [] for i in ids}
    pair = {}
    stills = {s['tick']: s for s in j['stills']}
    cache = {}
    for tick in sorted(stills):
        s = stills[tick]
        mine = [d for d in s['dust'] if d['id'] in ids]
        if len(mine) != len(s['dust']):
            continue   # a step of another turn stands in the picture: not a tick of this count
        game, twin = load(D / s['file']), load(D / s['twin'])
        rise = (game - twin).sum(2)
        change = np.abs(game - twin).sum(2)
        young = [d for d in mine if d['age'] + 1 < life]
        if young and not change.any():
            die(f'{name}: tick {tick}: the game IS its twin with a puff listed younger than its life')
        r_px = mine[0]['radiusPx']
        h, w = change.shape
        yy, xx = np.mgrid[0:h, 0:w]
        near = np.zeros((h, w), bool)
        for d in mine:
            near |= (xx - d['atPx']['px']) ** 2 + (yy - d['atPx']['py']) ** 2 <= (FAR * r_px) ** 2
        if (change[~near] != 0).any():
            die(f'{name}: tick {tick}: the game is not its twin outside {FAR} radii of his')
        masks = {}
        for d in mine:
            only = load(D / s['only'][str(d['id'])])
            if len(mine) == 1 and (only != game).any():
                die(f'{name}: tick {tick}: the puff alone is not the game, with one puff listed')
            ch = np.abs(only - twin).sum(2)
            m = ch >= FOUND
            k = ids.index(d['id']) + 1
            n = int(m.sum())
            if d['age'] + 1 < WHOLE * life and n == 0:
                die(f'{name}: tick {tick}: the puff of step {k} (age {d["age"]}) is not found: its own picture is the twin')
            fact = {'tick': tick, 'age': d['age'], 'share_of_its_life': round((d['age'] + 1) / life, 3), 'px': n}
            if n:
                ys, xs = np.nonzero(m)
                wt = ch[m].astype(float)
                broad = int(xs.max() - xs.min() + 1)
                if broad > boots * r_px + SLACK:
                    die(f'{name}: tick {tick}: the puff of step {k} is {broad} px broad, over his boots\' span {boots * r_px:.1f} px and {SLACK}')
                fact.update({'mean_change_of_255': round(float(wt.mean()) / 3, 1), 'greatest_change_of_765': int(ch.max()), 'broad_px': broad, 'tall_px': int(ys.max() - ys.min() + 1),
                             'middle_px': [round(float((xs * wt).sum() / wt.sum()), 1), round(float((ys * wt).sum() / wt.sum()), 1)]})
            per[d['id']].append(fact)
            masks[k] = (m, fact, d)
        for a in sorted(masks):
            for b in sorted(masks):
                if b <= a:
                    continue
                (ma, fa, da), (mb, fb, db) = masks[a], masks[b]
                if not fa['px'] or not fb['px']:
                    continue
                both = int((ma & mb).sum())
                bothyoung = da['age'] + 1 < WHOLE * life and db['age'] + 1 < WHOLE * life
                if bothyoung and both >= min(fa['px'], fb['px']):
                    die(f'{name}: tick {tick}: of the puffs of steps {a} and {b} one lies wholly inside the other')
                dist = float(np.hypot(fa['middle_px'][0] - fb['middle_px'][0], fa['middle_px'][1] - fb['middle_px'][1]))
                pair.setdefault(f'{a} and {b}', []).append({'tick': tick, 'ages': [da['age'], db['age']], 'both_younger_than_WHOLE': bothyoung, 'middles_apart_px': round(dist, 1), 'middles_apart_radii': round(dist / r_px, 2),
                                                           'share_of_the_older_on_the_newer': round(both / fa['px'], 3), 'share_of_the_newer_on_the_older': round(both / fb['px'], 3)})
        top = int(rise.max())
        # the newest puff against the older ones that stand with it
        newest = max(masks) if masks else None
        on_older = None
        if newest is not None and len(masks) > 1 and masks[newest][1]['px']:
            older = np.zeros((h, w), bool)
            for k in masks:
                if k != newest:
                    older |= masks[k][0]
            on_older = round(float((masks[newest][0] & older).sum()) / masks[newest][1]['px'], 3)
        ogre = next((b for b in s['inView'] if b['id'] == heard[0]['id']), None)
        rows.append({'tick': tick, 'puffs_listed_of_steps': [ids.index(d['id']) + 1 for d in mine], 'ages': [d['age'] for d in mine], 'px_the_game_differs_from_its_twin_by_FOUND': int((change >= FOUND).sum()),
                     'greatest_rise_of_765': top, 'share_of_the_newest_puff_on_the_older_ones': on_older, 'his_radius_px': r_px, 'his_ground_point_px': [ogre['px'], ogre['py']] if ogre else None})
        cache[tick] = (game, twin, mine, rows[-1])
    if not all(per[i] for i in ids):
        die(f'{name}: a step of the three has no picture')
    facts = {'said': SAID[name], 'size': [j['width'], j['height']], 'the_box_cut_from_the_window': box, 'the_cut_is_the_windows_own_px': bool(j.get('whole')), 'level': j['level'], 'ride': j['rideAs'], 'seed': j['seed'], 'the_rider_rides_round_him_from_tick': j['heard']['round'], 'card': j['heard']['card'],
             'the_rules_trip_B017_on_tick': trip, 'the_three_steps_B016_on_ticks': step_ticks, 'ticks_between_the_steps': [step_ticks[1] - step_ticks[0], step_ticks[2] - step_ticks[1]],
             'the_rules_window_ticks': window_ticks, 'all_turn_one_way': True, 'his_radius_px': rows[0]['his_radius_px'], 'his_boots_span_px': round(boots * rows[0]['his_radius_px'], 1),
             'ticks_three_puffs_listed_at_once': sum(1 for r in rows if len(r['puffs_listed_of_steps']) == 3), 'ticks_two_listed': sum(1 for r in rows if len(r['puffs_listed_of_steps']) == 2),
             'each_puff': {f'step {k + 1}': {'ticks_found': sum(1 for f in per[i] if f['px']), 'ticks_listed': len(per[i]), 'broadest_px': max(f.get('broad_px', 0) for f in per[i]),
                                            'strongest_mean_change_of_255': max(f.get('mean_change_of_255', 0) for f in per[i]), 'most_px': max(f['px'] for f in per[i]), 'tick_by_tick': per[i]} for k, i in enumerate(ids)},
             'two_at_once': pair, 'rows': rows}
    young = [p for k in ('1 and 2', '2 and 3') for p in pair.get(k, []) if p['both_younger_than_WHOLE']]
    if not young:
        die(f'{name}: no two puffs of steps that follow each other stand at once and young')
    px_l = j['stills'][0]['pxPerL']
    facts['the_places_the_three_puffs_are_thrown_to'] = {'said': 'RECKONED from the items\' own words by the painter\'s rule and shares (ogre.ts), not measured on a still', 'L': [[round(x, 2), round(y, 2)] for x, y in places],
                                                         'apart_from_one_step_to_the_next_L': [round(a, 2) for a in apart], 'apart_px': [round(a * px_l, 1) for a in apart],
                                                         'he_walked_between_the_steps_L': [round(a, 2) for a in walked], 'a_puff_is_broad_at_the_most_L': round(share_of('wide') * items[0]['size'], 2)}
    facts['young_pairs'] = {'ticks': len(young), 'apart': [min(p['middles_apart_radii'] for p in young), max(p['middles_apart_radii'] for p in young)], 'apart_px': [min(p['middles_apart_px'] for p in young), max(p['middles_apart_px'] for p in young)],
                            'on': [min(p['share_of_the_newer_on_the_older'] for p in young), max(p['share_of_the_newer_on_the_older'] for p in young)]}
    return facts, cache, step_ticks


def cut_of(pic, cx, cy, side):
    h, w = pic.shape[:2]
    x0 = int(round(min(max(cx - side / 2, 0), w - side)))
    y0 = int(round(min(max(cy - side / 2, 0), h - side)))
    return pic[y0:y0 + side, x0:x0 + side]


def sheet(name, facts, cache, step_ticks, px_per_l):
    side = int(round(CUT * px_per_l))
    near = int(round(NEAR * px_per_l))
    big = near * ENLARGE
    cols = [(k, a, step_ticks[k - 1] + a) for k, a in AFTER if step_ticks[k - 1] + a in cache]
    if len(cols) != len(AFTER):
        die(f'{name}: a tick of the sheet has no picture')
    cell = max(side, big)
    f_h, f_b, f_s = font(17, True), font(13), font(12)
    head = [f'The Ogre\'s three quick puffs counted in a real Wrong Foot, {SAID[name]} {facts["size"][0]}x{facts["size"][1]} at true size',
            f'A LOOK and a measure, no hand-in, nothing built for it. {JOIN}; tree {HEAD[:8]}. Level 1.3, the real Siege-Breaker Ogre of the rules, seed 20261202; the page\'s rider rides round him from tick {facts["the_rider_rides_round_him_from_tick"]}.',
            f'The rules said the trip on tick {facts["the_rules_trip_B017_on_tick"]}; the three steps before it on ticks {", ".join(map(str, step_ticks))} ({facts["ticks_between_the_steps"][0]} and {facts["ticks_between_the_steps"][1]} ticks apart; the rules\' window {facts["the_rules_window_ticks"]} ticks).',
            f'MEASURED on the stills: one ring listed a step; the game is not its twin on every tick a puff lives; each puff found alone; none wholly inside another; none broader than his boots\' span ({facts["his_boots_span_px"]} px).',
            f'Three puffs are listed at once on {facts["ticks_three_puffs_listed_at_once"]} ticks. Where two stand at once and both are young their middles lie {facts["young_pairs"]["apart"][0]} to {facts["young_pairs"]["apart"][1]} of his radius apart and {facts["young_pairs"]["on"][0]} to {facts["young_pairs"]["on"][1]} of the newer lies on the older.',
            f'RECKONED from the items: the three puffs are thrown to places {facts["the_places_the_three_puffs_are_thrown_to"]["apart_from_one_step_to_the_next_L"][0]} L and {facts["the_places_the_three_puffs_are_thrown_to"]["apart_from_one_step_to_the_next_L"][1]} L apart, each puff up to {facts["the_places_the_three_puffs_are_thrown_to"]["a_puff_is_broad_at_the_most_L"]} L broad; he walked {facts["the_places_the_three_puffs_are_thrown_to"]["he_walked_between_the_steps_L"][0]} L and {facts["the_places_the_three_puffs_are_thrown_to"]["he_walked_between_the_steps_L"][1]} L between the steps.',
            'A working picture; Brandon has not seen it. Under each column: the puffs listed and how many ticks old each is; what share of the newest puff lies on the older ones.',
            PARTNER]
    label_w = 170
    gap = 8
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    need = max(int(probe.textlength(head[0], font=f_h)), max(int(probe.textlength(t, font=f_b)) for t in head[1:])) + 24
    W = max(label_w + len(cols) * (cell + gap) + 12, need)
    head_h = 30 + (len(head) - 1) * 18 + 10
    cap_h = 64
    H = head_h + 2 * (side + gap) + (big + gap) + cap_h + 10
    im = Image.new('RGB', (W, H), BG)
    dr = ImageDraw.Draw(im)
    dr.text((12, 8), head[0], font=f_h, fill=INK)
    for i, t in enumerate(head[1:]):
        dr.text((12, 34 + i * 18), t, font=f_b, fill=DIM)
    y_twin, y_game, y_big = head_h, head_h + side + gap, head_h + 2 * (side + gap)
    for y, hh, t in ((y_twin, side, 'no dust:\nthe look painted\nby nothing'), (y_game, side, 'the game'), (y_big, big, f'the game,\nthe dust\'s place\nenlarged {ENLARGE} times,\neach px a square')):
        dr.multiline_text((12, y + hh // 2 - 24), t, font=f_b, fill=INK, spacing=3)
    for c, (k, a, tick) in enumerate(cols):
        game, twin, mine, row = cache[tick]
        cx, cy = row['his_ground_point_px'] if row['his_ground_point_px'] else (mine[-1]['atPx']['px'], mine[-1]['atPx']['py'])
        x = label_w + c * (cell + gap)
        ox = x + (cell - side) // 2
        im.paste(Image.fromarray(cut_of(twin, cx, cy, side).astype(np.uint8)), (ox, y_twin))
        im.paste(Image.fromarray(cut_of(game, cx, cy, side).astype(np.uint8)), (ox, y_game))
        # the dust's place: the middle of the listed steps' boots
        bx = sum(d['bootPx']['px'] for d in mine) / len(mine)
        by = sum(d['bootPx']['py'] for d in mine) / len(mine)
        im.paste(Image.fromarray(cut_of(game, bx, by, near).astype(np.uint8)).resize((big, big), Image.NEAREST), (x + (cell - big) // 2, y_big))
        cap = [f'tick {tick}: {a} ticks after step {k}',
               'puffs, ticks old: ' + ', '.join(f'{p} ({g})' for p, g in zip(row['puffs_listed_of_steps'], row['ages'])),
               'newest on the older: ' + ('none older' if row['share_of_the_newest_puff_on_the_older_ones'] is None else f'{round(row["share_of_the_newest_puff_on_the_older_ones"] * 100)} of 100 px'),
               f'greatest rise {row["greatest_rise_of_765"]} of 765']
        for i, t in enumerate(cap):
            dr.text((x, y_big + big + 6 + i * 14), t, font=f_s, fill=INK if i == 0 else DIM)
    out = f'Dusk Knight - The Ogres three quick puffs counted in a real Wrong Foot, the game beside its twin, {SAID[name].replace("the ", "")} at true size and the place enlarged, a look - tree {HEAD[:8]} over main {MAIN[:8]} - {W}x{H}.png'
    PROOF.mkdir(exist_ok=True)
    MAIL.mkdir(parents=True, exist_ok=True)
    im.save(PROOF / out, optimize=True)
    size = (PROOF / out).stat().st_size
    if size > 3_000_000:
        (PROOF / out).unlink()
        die(f'{name}: the sheet is {size} B, over 3,000,000')
    im.save(MAIL / out, optimize=True)
    return {'name': out, 'bytes': size, 'ticks_shown': [t for _, _, t in cols]}


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD are wanted')
    life, boots = life_ticks(), boots_share()
    window_ticks = int(round(setting('ogre.wrongfoot_window_s') * setting('sim_step_hz')))
    out = {'main': MAIN, 'head': HEAD, 'tree': JOIN, 'picks': {'FOUND': FOUND, 'FAR_radii': FAR, 'WHOLE': WHOLE, 'SLACK': SLACK, 'CUT_L': CUT, 'NEAR_L': NEAR, 'ENLARGE': ENLARGE, 'AFTER': AFTER},
           'lifeTicks_read_from_src_data': life, 'boots_share_read_from_ogre_ts': boots, 'windows': {}, 'sheets': []}
    for name, folder in SETS:
        facts, cache, step_ticks = one_window(name, folder, life, boots, window_ticks)
        px_per_l = json.loads((WORK / folder / f'dust-{name}.json').read_text())['stills'][0]['pxPerL']
        facts['px_per_L'] = px_per_l
        out['windows'][name] = facts
        if not os.environ.get('DK_PROVE_ONLY'):
            out['sheets'].append(sheet(name, facts, cache, step_ticks, px_per_l))
        print(f'{name}: EVERY HOLD STANDS. trip {facts["the_rules_trip_B017_on_tick"]}, steps {step_ticks}; three at once on {facts["ticks_three_puffs_listed_at_once"]} ticks; young pairs {facts["young_pairs"]}; thrown to {facts["the_places_the_three_puffs_are_thrown_to"]}')
        for k, v in facts['each_puff'].items():
            print(f'   {k}: found on {v["ticks_found"]} of {v["ticks_listed"]} ticks listed; broadest {v["broadest_px"]} px (boots {facts["his_boots_span_px"]}); strongest mean {v["strongest_mean_change_of_255"]} of 255; most px {v["most_px"]}')
        for k, v in facts['two_at_once'].items():
            y = [p for p in v if p['both_younger_than_WHOLE']]
            if y:
                print(f'   steps {k}: at once and both young on {len(y)} ticks; middles apart {min(p["middles_apart_px"] for p in y)} to {max(p["middles_apart_px"] for p in y)} px ({min(p["middles_apart_radii"] for p in y)} to {max(p["middles_apart_radii"] for p in y)} radii); the newer on the older {min(p["share_of_the_newer_on_the_older"] for p in y)} to {max(p["share_of_the_newer_on_the_older"] for p in y)}; the older on the newer {min(p["share_of_the_older_on_the_newer"] for p in y)} to {max(p["share_of_the_older_on_the_newer"] for p in y)}')
    (PROOF / 'trip-count-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    for s in out['sheets']:
        print(s['name'], s['bytes'])


if __name__ == '__main__':
    main()
