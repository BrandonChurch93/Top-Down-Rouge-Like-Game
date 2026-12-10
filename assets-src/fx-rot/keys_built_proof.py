#!/usr/bin/env python3
"""THE KEYS AS FILES, AS BUILT: the sheets of the blight death's burst and stain (fx-rot), the steel line's pulse
(fx-pulse) and the frost line's breath (fx-frost) as the painters of src/world/effects lay them from the pack.

    python3 assets-src/fx-rot/keys_built_proof.py <stills> <stills of before> "<the tree, in words>" [rot,pulse,frost]

<stills>: the folders the still tool wrote (src/world/effects/dev/still.mjs), named below; <stills of before>: the
folders of the sheet of the burst as it was built before (assets-src/fx-curse/rot_burst_proof.py), the same deaths
and ticks. NOTHING IS LAID BY THIS SCRIPT: every picture on a sheet is a still of the built game, cut and, where it
says so, enlarged. This script PROVES, before a sheet is written, that every two stills set side by side differ
(not equal pixel for pixel), and MEASURES on the stills themselves, as the change between two stills of one tick,
every size and place the sheet claims; it stops (assert) where a claim does not hold. The numbers of the game are
read by name from src/data/settings.json and the picks from src/world/effects/mutations.ts.
"""
import json, math, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import look_proof as L  # noqa: E402
from look_proof import about, cell, change, row, setting, share, still, finish  # noqa: E402

KEYS, BEFORE, TREE = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3]
ASKED = sys.argv[4].split(',') if len(sys.argv) > 4 else ['rot', 'pulse', 'frost']
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted (under it: the page's own dither)
EDGE = 2             # px: the scaling's own spread at an edge
ROT_TICKS = (1, 4, 8, 15)
WAVE_TICKS = (1, 3, 5)
GONE = 7             # ticks after it was laid at which a wave's shown life is spent: the still equals the ride as it is
MIN_GAP = 12         # degrees: an empty wedge of the round narrower than this is not counted as a gap
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
WORKING = 'WORKING PICTURES: cut by script from the tool\'s files (GENERATED, gpt_image_2_6_flare, bytes untouched under original/); Brandon has not seen them. '


def seen(a, b):
    return change(a, b).sum(axis=2) > SEEN


def box_of(d):
    ys, xs = np.nonzero(d)
    return (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if len(xs) else None


def unlike(a, b, what):
    n = int((change(a, b).sum(axis=2) > 0).sum())
    assert n > 0, ('two stills set side by side are equal pixel for pixel', what)
    return n


def look_of(s, look):
    got = [sh for sh in s.get('shapes', []) if sh['look'] == look]
    assert got, (s['tick'], look, 'the still\'s facts list no such look drawn')
    return got[-1]


# ---------------------------------------------------------------------------------------------------------- the rot
def rot():
    cap = setting('weapon_ground_alpha_max')
    low, sag = share('const ROT_KEYS', 'lowUntil'), share('const ROT_KEYS', 'sagFrom')
    life_s, life = L.burst_ticks()
    rows = [row('DUSK KNIGHT: THE BLIGHT DEATH\'S BURST AND STAIN FROM THEIR KEYS, AS BUILT (the part fx-rot): STILLS OF THE BUILT GAME, NOTHING LAID BY SCRIPT, AT THE GAME\'S SIZE AND AT 300 PERCENT.', size=40),
            row(WORKING + f'THE TREE of the stills: {TREE}. THE DEATHS: the four of the sheets before (the palest and the darkest floor, the wide window and the upright phone). The rot at a death is STOOD IN BY THE DEV PAGE (the rules of this ride carry no blight line): the spread\'s circle in a copy of the list of shapes and the word the scene will lay itself on the burst; the rules\' state is not written. '
                f'THREE STILLS A TICK: the ride as it is (no rot); the ground alone (the spread\'s stain and curls); the whole (the burst too). THE BURST is measured as the change between the whole and the ground alone, THE GROUND as the change between the ground alone and the ride as it is, on the stills themselves (a pixel counts where its three channels changed by more than {SEEN} of 765 in sum). '
                f'AS BUILT: one key a moment over the burst\'s shown life ({life_s} s, {life} ticks, read by name): bursting low until {low} of it, whole until {sag}, then sagging and thinning to nothing; all at one fit, the largest at which the whole key fits the dying body\'s own box, its foot on the box\'s foot; the stain in its own colours under the curls, with them at the most {cap} (weapon_ground_alpha_max). '
                + STATUS, size=24)]
    numbers = {}
    for key, title, window, death in L.CASES:
        cells, said, was_cells = [], [], []
        for m in ROT_TICKS:
            s_off, off, _ = still(os.path.join(KEYS, f'{key}-off'), death + m, window)
            s_g, ground, _ = still(os.path.join(KEYS, f'{key}-ground'), death + m, window)
            s_w, whole, _ = still(os.path.join(KEYS, f'{key}-whole'), death + m, window)
            _, was, _ = still(os.path.join(BEFORE, f'{key}-whole'), death + m, window)
            assert s_off['bodies'] == s_g['bodies'] == s_w['bodies'], (key, m)
            k0 = [k for k in s_w['rot']['deaths'] if k['tick'] == death][0]
            assert k0['by'] == 'deathBoxL', k0
            x0, y0, x1, y1 = k0['box']
            n_g = int((change(ground, off).sum(axis=2) > 0).sum())   # counted, not set side by side: 0 once the scene has let the spread's circle go
            n_was = unlike(whole, was, (key, m, 'whole, before'))
            d = seen(whole, ground)
            # other deaths of the ride near in time lay their own bursts: this death's is the change within a body's box of its place
            near = np.zeros(d.shape, bool)
            bw, bh = x1 - x0, y1 - y0
            near[max(0, int(y0 - bh)):int(y1 + bh) + 1, max(0, int(x0 - bw)):int(x1 + bw) + 1] = True
            mine = d & near
            b = box_of(mine)
            cx, cy = round((x0 + x1) / 2), round((y0 + y1) / 2)
            if m < life:
                unlike(whole, ground, (key, m, 'whole, ground'))
                assert b, (key, m, 'no burst is seen on the still')
                inside = np.zeros(d.shape, bool)
                inside[max(0, int(np.floor(y0)) - EDGE):int(np.ceil(y1)) + EDGE + 1, max(0, int(np.floor(x0)) - EDGE):int(np.ceil(x1)) + EDGE + 1] = True
                out = int((mine & ~inside).sum())
                assert out == 0, (key, m, 'the burst leaves the body\'s box', out, b, k0['box'])
                said.append(f'+{m} (t {m / life:.2f}): the burst {b[2] - b[0] + 1}x{b[3] - b[1] + 1} px, {int(mine.sum())} px, outside the body\'s box 0 px, its lowest paint {b[3] - y1:+.1f} px from the box\'s foot (0 wanted), its middle {(b[0] + b[2]) / 2 - (x0 + x1) / 2:+.1f} px from the box\'s middle; the ground (stain and curls) {n_g} px changed' + ('' if n_g else ' (the scene has let the spread\'s circle go)') + f'; unlike the still of before in {n_was} px')
            else:
                said.append(f'+{m} (t {m / life:.2f}): the burst {int(mine.sum())} px (its life is spent); the ground {n_g} px changed')
            if m == ROT_TICKS[0]:
                assert n_g > 0, (key, 'no stain nor curl is seen on the first still')
            cells.append((whole, cx, cy, f'+{m}'))
            was_cells.append((was, cx, cy, f'+{m}'))
        numbers[key] = said
        rows.append(row(f'{title}. The death at tick {death} of a {k0["body"].replace("enemy_la1_", "").replace("_", " ")}; the body\'s box {round(bw)}x{round(bh)} px (STATED by the bodies\' painter, read by the camera of the drawn picture). MEASURED on the stills: ' + '; '.join(said)
                        + '. Left: the whole as built now, 100 percent, the game\'s size. Middle: the same at 300 percent (enlarged: not the game\'s size). Last: THE BURST AS IT WAS BUILT BEFORE (the Blight Curse\'s strike, tinted), 300 percent, the second tick shown.',
                        [cell(about(o, cx, cy, 150, 150), t) for o, cx, cy, t in cells] + [cell(about(o, cx, cy, 110, 110), t + ', 300 percent', 3) for o, cx, cy, t in cells] + [cell(about(o, cx, cy, 110, 110), t + ', BEFORE, 300 percent', 3) for o, cx, cy, t in was_cells[1:2]], gap=10, size=22))
    # the player's words
    key, _, window, death = L.CASES[0]
    cells, said = [], []
    for m in ROT_TICKS[:2]:
        _, ground, _ = still(os.path.join(KEYS, f'{key}-ground'), death + m, window)
        s_w, whole, _ = still(os.path.join(KEYS, f'{key}-whole'), death + m, window)
        k0 = [k for k in s_w['rot']['deaths'] if k['tick'] == death][0]
        x0, y0, x1, y1 = k0['box']
        cx, cy = round((x0 + x1) / 2), round((y0 + y1) / 2)
        cut = (max(0, int(x0 - (x1 - x0))), max(0, int(y0 - (y1 - y0))), int(x1 + (x1 - x0)) + 1, int(y1 + (y1 - y0)) + 1)
        got = {'as built': whole}
        for word in ('reduced', 'foff'):
            got[word] = still(os.path.join(KEYS, f'{key}-{word}-whole'), death + m, window)[1]
        unlike(got['as built'], got['reduced'], (m, 'whole, reduced'))
        unlike(got['as built'], got['foff'], (m, 'whole, off'))
        unlike(got['reduced'], got['foff'], (m, 'reduced, off'))
        for word, im in got.items():
            d = seen(im.crop(cut), ground.crop(cut))
            b = box_of(d)
            most = int(change(im.crop(cut), ground.crop(cut)).max())
            said.append(f'+{m}, {"Flashing off" if word == "foff" else "Flashing " + word if word == "reduced" else word}: {int(d.sum())} px changed from the ground alone' + (f', {b[2] - b[0] + 1}x{b[3] - b[1] + 1} px, the largest change of a channel {most} of 255' if b else ''))
            cells.append(cell(about(im, cx, cy, 110, 110), f'+{m}: ' + ('FLASHING OFF' if word == 'foff' else word.upper()), 3))
    rows.append(row(f'THE PLAYER\'S WORD (game-plan/GAME-PLAN-settings.md l.36), the palest floor, the wide window, 300 percent: as built; Flashing reduced (the burst held at or under ROT_BURST.reducedCap, {share("const ROT_BURST =", "reducedCap")}); Flashing off (no burst: the splash at the feet alone, which only thins). MEASURED, the three stills of a tick differ each from each; against the ground alone as built, within a body\'s box of the death (on +1 the change under a word of Flashing holds the dying body\'s own white flash too, which that word takes away: the burst is not told apart there; on +4 it is): ' + '; '.join(said) + '.', cells, gap=10, size=22))
    numbers['flashing'] = said
    w = L.words('rotbuilt')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, 'proof'), 'Dusk Knight - The blight death burst and stain from their keys as built stills of the game on the palest and darkest floor wide and upright phone 100 and 300 percent with the burst of before')
    print(json.dumps(numbers, indent=1))


# --------------------------------------------------------------------------------------------------- the two waves
def polar(d, px, py):
    ys, xs = np.nonzero(d)
    return np.hypot(xs - px, ys - py), np.degrees(np.arctan2(ys - py, xs - px)), xs, ys


def gaps(deg):
    """The empty wedges of the round, at least MIN_GAP degrees wide, among these angles: [(middle, width)]."""
    full = np.zeros(360, bool)
    full[np.floor(deg).astype(int) % 360] = True
    if full.all() or not full.any():
        return []
    start = int(np.flatnonzero(full)[0])
    out, run = [], 0
    for i in range(1, 361):
        a = (start + i) % 360
        if not full[a]:
            run += 1
        else:
            if run >= MIN_GAP:
                out.append((((start + i - run / 2) % 360), run))
            run = 0
    return out


def gone(base_folder, folder, at, window):
    """At GONE ticks the wave's life is spent: the still with it equals the still without, pixel for pixel (the two are NOT set side by side)."""
    _, base, _ = still(base_folder, at + GONE, window)
    _, with_, _ = still(folder, at + GONE, window)
    n = int((change(with_, base).sum(axis=2) > 0).sum())
    assert n == 0, (folder, 'the wave is still seen', n)
    return f'+{GONE}: its shown life is spent, the still equals the ride as it is pixel for pixel (not shown)'


SCENES = (('calm-wide', 'wide', 'WIDE 1920x1080, THE CALM STRETCH', 18330), ('calm-up', 'phoneUpright', 'UPRIGHT PHONE 1179x2556, THE CALM STRETCH', 18330),
          ('crowd-wide', 'wide', 'WIDE 1920x1080, A CROWD ON THE DARKEST FLOOR', 20781), ('crowd-up', 'phoneUpright', 'UPRIGHT PHONE 1179x2556, A CROWD ON THE DARKEST FLOOR', 14371))


def pulse():
    radius = setting('mutation_steel_ironclad')[1]
    feather = json.load(open(os.path.join(HERE, '..', 'fx-pulse', 'pieces', 'index.json')))['shares']['feather']
    life_ticks = (round(setting('w_lance_hit_s') * 1000) * setting('sim_step_hz') + 999) // 1000   # the shown life of a shape of one tick (src/world/effects/index.ts, sunderLifeTicks; ticksOf of LR86)
    left, turn, frm = share('const PULSE =', 'leftOut'), share('const PULSE =', 'turn'), share('const FLASH =', 'pulseFrom')
    rows = [row('DUSK KNIGHT: THE STEEL LINE\'S PULSE FROM ITS CRESCENTS, AS BUILT (the part fx-pulse): STILLS OF THE BUILT GAME, NOTHING LAID BY SCRIPT, AT THE GAME\'S SIZE AND AT 200 PERCENT.', size=40),
            row(WORKING + f'THE TREE of the stills: {TREE}. THE PULSE IS STOOD IN BY THE DEV PAGE (no ride of the page reaches the stage that lays it): the rules\' circle at the knight in a copy of the list of shapes, its radius the data\'s ({radius} L, mutation_steel_ironclad), for one tick; the rules\' state is not written. TWO STILLS A TICK: the ride as it is, and the same with the pulse; THE PULSE is measured as the change between the two, on the stills themselves '
                f'(a pixel counts where its three channels changed by more than {SEEN} of 765 in sum), about the place the still\'s facts give for the DRAWN look. AS BUILT: four crescents in the offer\'s colour (half toward steel white), paint and no light, their brightest round on the front, which runs from {frm} of the radius to the whole; turned {turn} of a turn clockwise over the wave\'s shown life ({life_ticks} ticks, w_lance_hit_s, as every shape of one tick); nothing in its first {left}; NO hit spark (the pulse deals no damage). '
                + STATUS, size=24)]
    numbers = {}
    for name, window, title, at in SCENES:
        cells, said, angles = [], [], []
        for m in WAVE_TICKS:
            s_b, base, _ = still(os.path.join(KEYS, f'base-{name}'), at + m, window)
            s_p, with_, _ = still(os.path.join(KEYS, f'p-{name}'), at + m, window)
            assert s_b['bodies'] == s_p['bodies'], (name, m)
            unlike(with_, base, (name, m, 'pulse, base'))
            lk = look_of(s_p, 'mutation_steel')
            ppl = s_p['pxPerL']
            d = seen(with_, base)
            r, deg, xs, ys = polar(d, lk['px'], lk['py'])
            assert len(r), (name, m, 'no pulse is seen on the still')
            far = float(r.max()) / ppl
            assert far <= radius * (1 + feather) + EDGE / ppl, (name, m, 'paint beyond the rule\'s radius and the take\'s soft edge', far)
            rim = r >= np.percentile(r, 60)
            g = gaps(deg[rim])
            angles.append(min(g, key=lambda w: w[0] % 90)[0] % 90 if len(g) == 4 else None)
            said.append(f'+{m}: {int(d.sum())} px, its farthest paint {far:.2f} L from the place of the drawn look (the rule\'s radius {radius} L; never beyond it by more than the take\'s soft edge), {len(g)} empty wedges of {MIN_GAP} degrees or more in its outer part' + (' (widths ' + ', '.join(str(w) for _, w in g) + ')' if g else ''))
            cells.append((with_, round(lk['px']), round(lk['py']), f'+{m}', ppl))
        if all(a is not None for a in angles):
            # the same wedge from tick to tick: the nearest to where the last one stood, a quarter round apart at the most
            turned = [((b - a + 45) % 90) - 45 for a, b in zip(angles, angles[1:])]
            said.append('the wedges\' middles turned, clockwise on the screen, by ' + ' and '.join(f'{t:+.0f}' for t in turned) + f' degrees from still to still (as built: {turn * 360 / life_ticks * 2:.0f} degrees every two ticks)')
            assert all(t > 0 for t in turned), (name, 'the crescents do not turn clockwise', turned)
        said.append(gone(os.path.join(KEYS, f'base-{name}'), os.path.join(KEYS, f'p-{name}'), at, window))
        numbers[name] = said
        side = int(2 * radius * cells[0][4] * 1.25)
        side = min(side, 300)
        rows.append(row(f'{title}; the pulse let off at tick {at}. MEASURED on the stills: ' + '; '.join(said) + '. Left: 100 percent, the game\'s size. Right: 200 percent (enlarged: not the game\'s size).',
                        [cell(about(o, cx, cy, side, side), t) for o, cx, cy, t, _ in cells] + [cell(about(o, cx, cy, min(side - 40, 230), min(side - 40, 230)), t + ', 200 percent', 2) for o, cx, cy, t, _ in cells], gap=10, size=22))
    w = L.words('pulsebuilt')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, '..', 'fx-pulse', 'proof'), 'Dusk Knight - The steel pulse from its crescents as built stills of the game on the calm stretch and in a crowd wide and upright phone 100 and 200 percent')
    print(json.dumps(numbers, indent=1))


def frost():
    most, out_by, tail = share('const FROST =', 'most'), share('const FROST =', 'outBy'), share('const FROST =', 'tailFrom')
    body = setting('rider_body_radius_L')
    rows = [row('DUSK KNIGHT: THE FROST LINE\'S BREATH FROM ITS KEYS, AS BUILT (the part fx-frost), AT THE MOST ' + str(most) + ': STILLS OF THE BUILT GAME, NOTHING LAID BY SCRIPT, AT THE GAME\'S SIZE AND AT 200 PERCENT.', size=40),
            row(WORKING + f'THE TREE of the stills: {TREE}. THE BREATH IS STOOD IN BY THE DEV PAGE (no ride of the page reaches the line): the rules\' sector at the knight in a copy of the list of shapes, its length and angle the data\'s for the stage, for one tick; AIMED BY THE PAGE where the fewest bodies stand (the calm stretch) or the most (the crowd); the rules\' state is not written. TWO STILLS A TICK: the ride as it is, and the same with the breath; '
                f'THE BREATH is measured as the change between the two, on the stills themselves (a pixel counts where its three channels changed by more than {SEEN} of 765 in sum), about the place the still\'s facts give for the DRAWN look. AS BUILT: the stage\'s key from the knight\'s place along the cone, at the rules\' length and angle, paint and no light, at the most {most} (RULED by the lead, Dec 4, 2026, 9:21 AM MT); its front alone on the tick it is laid, '
                f'the whole key from {out_by} of its shown life, the near part going from {tail}; nothing inside the rider\'s body\'s round ({body} L) until the lance\'s point is given. THE SCENE holds a weapon look\'s pictures low inside a danger mark (R87): where a mark lies in the cone the breath is paler there. ' + STATUS, size=24)]
    numbers = {}
    sets = (('f1-calm-wide', 'base-calm-wide', 'wide', 'WIDE 1920x1080, THE CALM STRETCH, THE FIRST STAGE', 18330), ('f2-calm-wide', 'base-calm-wide', 'wide', 'WIDE, THE CALM STRETCH, THE SECOND STAGE', 18330),
            ('f3c-calm-wide', 'base-calm-wide', 'wide', 'WIDE, THE CALM STRETCH, THE THIRD STAGE', 18330), ('f3-calm-wide', 'base-calm-wide', 'wide', 'WIDE, THE CALM STRETCH, THE THIRD STAGE AIMED AT THE BOAR RAIDER AND ACROSS HIS MARK', 18330),
            ('f1-calm-up', 'base-calm-up', 'phoneUpright', 'UPRIGHT PHONE 1179x2556, THE CALM STRETCH, THE FIRST STAGE', 18330), ('f2-calm-up', 'base-calm-up', 'phoneUpright', 'UPRIGHT PHONE, THE CALM STRETCH, THE SECOND STAGE', 18330),
            ('f3-calm-up', 'base-calm-up', 'phoneUpright', 'UPRIGHT PHONE, THE CALM STRETCH, THE THIRD STAGE', 18330),
            ('f1-crowd-wide', 'base-crowd-wide', 'wide', 'WIDE, A CROWD ON THE DARKEST FLOOR, THE FIRST STAGE', 20781), ('f3-crowd-wide', 'base-crowd-wide', 'wide', 'WIDE, A CROWD ON THE DARKEST FLOOR, THE THIRD STAGE', 20781),
            ('f1-crowd-up', 'base-crowd-up', 'phoneUpright', 'UPRIGHT PHONE, A CROWD ON THE DARKEST FLOOR, THE FIRST STAGE', 14371), ('f3-crowd-up', 'base-crowd-up', 'phoneUpright', 'UPRIGHT PHONE, A CROWD ON THE DARKEST FLOOR, THE THIRD STAGE', 14371))
    for name, base_name, window, title, at in sets:
        cells, said = [], []
        for m in WAVE_TICKS:
            s_b, base, _ = still(os.path.join(KEYS, base_name), at + m, window)
            s_f, with_, _ = still(os.path.join(KEYS, name), at + m, window)
            assert s_b['bodies'] == s_f['bodies'], (name, m)
            unlike(with_, base, (name, m, 'breath, base'))
            lk = look_of(s_f, 'mutation_frost')
            sh = s_f['pulse']['laid'][0]['shape']
            ppl = s_f['pxPerL']
            d = seen(with_, base)
            r, deg, xs, ys = polar(d, lk['px'], lk['py'])
            assert len(r), (name, m, 'no breath is seen on the still')
            off = np.abs((deg - math.degrees(sh['dir']) + 180) % 360 - 180)
            far, nearest = float(r.max()) / ppl, float(r.min()) / ppl
            # the angle of a pixel near the cone's point is coarse: a pixel is in the cone if it is within EDGE px of it sideways
            beside = np.maximum(0, r * np.sin(np.radians(np.minimum(off, 90) - math.degrees(sh['halfAngle']))))
            beside[off - math.degrees(sh['halfAngle']) <= 0] = 0
            assert far <= sh['rOuter'] + EDGE / ppl, (name, m, 'paint beyond the cone\'s length', far)
            assert beside.max() <= EDGE, (name, m, 'paint beside the cone', float(beside.max()))
            assert nearest >= body - EDGE / ppl, (name, m, 'paint inside the rider\'s body\'s round', nearest)
            most_ch = int(change(with_, base).max())
            weight = change(with_, base).sum(axis=2).astype(float)[ys, xs]
            middle = float((r * weight).sum() / weight.sum()) / ppl / sh['rOuter']
            said.append(f'+{m}: {int(d.sum())} px, from {nearest:.2f} to {far:.2f} L of the place of the drawn look (the rule\'s length {sh["rOuter"]} L, the rider\'s round {body} L), at the most {float(off.max()):.1f} degrees off its middle (the rule\'s half angle {math.degrees(sh["halfAngle"]):.1f}), beside the cone by at the most {float(beside.max()):.1f} px; the middle of its paint, by the weight of the change, at {middle:.2f} of the length; the largest change of a channel {most_ch} of 255')
            mx, my = lk['px'] + math.cos(sh['dir']) * sh['rOuter'] * ppl / 2, lk['py'] + math.sin(sh['dir']) * sh['rOuter'] * ppl / 2
            cells.append((with_, round(mx), round(my), f'+{m}', base))
        said.append(gone(os.path.join(KEYS, base_name), os.path.join(KEYS, name), at, window))
        numbers[name] = said
        side = int(min(400, sh['rOuter'] * ppl + 110))
        side2 = min(side, 260)
        room = (L.R.W - 10 - 4 * (side + 10)) // (2 * side2 + 10)
        rows.append(row(f'{title} ({s_f["pulse"]["laid"][0]["what"]}); the breath laid at tick {at}, {s_f["bodies"]} bodies in the window. MEASURED on the stills: ' + '; '.join(said) + '. Left: 100 percent, the game\'s size. Then the ride as it is at the second tick shown. Right: 200 percent (enlarged: not the game\'s size).',
                        [cell(about(o, cx, cy, side, side), t) for o, cx, cy, t, _ in cells] + [cell(about(cells[1][4], cells[1][1], cells[1][2], side, side), 'NO BREATH, +' + str(WAVE_TICKS[1]))]
                        + [cell(about(o, cx, cy, side2, side2), t + ', 200 percent', 2) for o, cx, cy, t, _ in (cells[1:2] if room < 2 else cells[:room])], gap=10, size=22))
    w = L.words('frostbuilt')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, '..', 'fx-frost', 'proof'), 'Dusk Knight - The frost breath from its keys as built at the most 0.45 stills of the game the three stages on the calm stretch and in a crowd wide and upright phone 100 and 200 percent')
    print(json.dumps(numbers, indent=1))


if __name__ == '__main__':
    for what, fn in (('rot', rot), ('pulse', pulse), ('frost', frost)):
        if what in ASKED:
            fn()
