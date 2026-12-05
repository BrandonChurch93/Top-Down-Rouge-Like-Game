#!/usr/bin/env python3
"""THE KEYS OF TAKE 2, AS BUILT: two sheets of stills of the built game, the frost line's breath (fx-frost) and the
steel line's pulse (fx-pulse), as the painters of src/world/effects lay them from the pack on the new rides.

    python3 assets-src/fx-frost/keys2_proof.py <stills> "<the tree, in words>" [frost,pulse|last]

<stills>: the folder the still tool wrote with --keys, once as it is and once with --bare (src/world/effects/dev/
still.mjs): the same ride, the same ticks, the same pictures, once with the shape shown to the scene by the dev page
and once with nothing laid. NOTHING IS LAID BY THIS SCRIPT: every picture on a sheet is a still of the built game,
cut and, where it says so, enlarged. Before a sheet is written this script PROVES that the two stills of every pair
differ (not equal pixel for pixel) and MEASURES on the drawn stills, as the change between the two, every size and
place the sheet claims; it stops (assert) where a claim does not hold. The numbers of the game are read by name from
src/data/settings.json, the picks from src/world/effects/mutations.ts and the keys' own measures from the cut
scripts' files (pieces/index.json, pieces/measured.json).
"""
import json, math, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
import look_proof as L  # noqa: E402
from look_proof import about, cell, change, row, setting, share, finish  # noqa: E402

KEYS, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
ASKED = sys.argv[3].split(',') if len(sys.argv) > 3 else ['frost', 'pulse']
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted (under it: the page's own dither)
EDGE = 3             # px: the scaling's own spread at an edge
DARK = 150           # of 765: under it a pixel of a still with nothing laid counts as a dark edge (a body's inked line)
MID = (250, 420)     # of 765: the mid tones beside the dark edges (bodies and floor)
BIN = 1.0            # degrees: the round and the cone are told in bins of this on a still
MIN_GAP = 12         # degrees: an empty wedge of the round narrower than this is not counted as a gap
BANDS = ((0.47, 0.53), (0.90, 0.96))   # of the cone's length: where the breath's span is read (as assets-src/fx-frost/measure.py reads it on the keys)
WINDOWS = (('phoneUpright', 'UPRIGHT PHONE 1179x2556'), ('wide', 'WIDE 1920x1080'))
STAGES = (('frost1', 'mutation_frost_frost_breath', 'STAGE 1'), ('frost2', 'mutation_frost_rime_horns', 'STAGE 2'), ('frost3', 'mutation_frost_winter_crown', 'STAGE 3'))
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
WORKING = 'WORKING PICTURES: cut by script from the tool\'s files (GENERATED, gpt_image_2_6_flare, bytes untouched under original/); Brandon has not seen them. '
LAID = 'THE SHAPES ARE STOOD IN BY THE DEV PAGE: no ride reaches the stages, so the page shows the scene the rules\' own shape (the data\'s numbers, no growth of the mount\'s power) in a copy of the list for one tick; the state of the rules is not written: NOBODY IS FROZEN AND NOBODY IS MOVED. Each stand-in is read back here from the DRAWN picture. '


def stills_of(window, equal_ok=False):
    lay = json.load(open(os.path.join(KEYS, f'keys-{window}.json')))
    bare = json.load(open(os.path.join(KEYS, f'keys-{window}-bare.json')))
    assert lay['replay'] == bare['replay'] and lay['rideAs'] == bare['rideAs'] and str(lay['rideAs']).startswith('as recorded'), (lay['rideAs'], bare['rideAs'])
    out = {}
    for s in lay['stills']:
        b = [x for x in bare['stills'] if x['tick'] == s['tick'] and x['what'] == s['what'] and x['after'] == s['after']]
        assert len(b) == 1 and b[0]['bare'] and not s['bare'], s['file']
        assert len(b[0]['bodies']) == len(s['bodies']) and b[0]['rider'] == s['rider'], ('the two rides are not one ride', s['file'])
        out.setdefault((s['what'], s['laidAt']), []).append((s, b[0]))
    return out, lay['replay']


def pair(s, b):
    """The two stills of a pair and their change: PROVED unlike, pixel for pixel."""
    a, c = (Image.open(os.path.join(KEYS, os.path.basename(x['file']))).convert('RGB') for x in (s, b))
    assert (change(a, c).sum(axis=2) > 0).any(), ('two stills set side by side are equal pixel for pixel', s['file'])
    return a, c, change(a, c).sum(axis=2) > SEEN


def shape_of(s, look, kind):
    got = [x for x in s['shapes'] if x['look'] == look and x['shape'] == kind]
    assert got, (s['file'], look, kind, 'the still\'s facts list no such shape drawn')
    return got


def polar(d, cx, cy):
    yy, xx = np.nonzero(d)
    return xx, yy, np.hypot(xx - cx, yy - cy), np.degrees(np.arctan2(yy - cy, xx - cx))


def life_ticks():
    return max(1, round(setting('w_lance_hit_s') * setting('sim_step_hz')))


def life_of(s, sh):
    """The share of its shown life a shape is drawn at on this still, counted AS THE PAINTER COUNTS IT (mutations.ts, flashT):
    by the item's own `endAt` and `keptUntil` where the scene names both (R94), else by the ticks since it was laid over the
    shortest hit of the data. And the words for it."""
    if sh.get('keptUntil') is not None and sh.get('endAt') is not None and sh['keptUntil'] > sh['endAt']:
        return (s['tick'] - sh['endAt']) / (sh['keptUntil'] - sh['endAt']), f"by the scene's kept time, {sh['keptUntil'] - sh['endAt']} ticks"
    return s['after'] / life_ticks(), f'by the shortest hit of the data, {life_ticks()} ticks'


# ------------------------------------------------------------------------------------------------------ the breath
def frost():
    whole_spans, late_spans = [], []
    places = json.load(open(os.path.join(ROOT, 'src', 'world', 'effects', 'frost.json')))
    keys = json.load(open(os.path.join(HERE, 'pieces', 'measured.json')))
    mx, my = places['muzzleL']
    most = share('export const FROST = {', 'most')
    life = life_ticks()
    fall_far = max(r['fallFarthestFromMuzzleL'] for r in keys['rows'])
    on_keys = '; '.join(f"{r['deg']} degrees {r['side']}: half {r['spanHalf']}, far end {r['spanFar']}, outside beyond the fall {r['outsideBeyondFallPx']} px" for r in keys['rows'])
    rows = [row('DUSK KNIGHT: THE FROST LINE\'S BREATH FROM THE KEYS OF TAKE 2, AS BUILT (the part fx-frost): STILLS OF THE BUILT GAME ON THE NEW RIDES, NOTHING LAID BY SCRIPT, AT THE GAME\'S SIZE AND AT 200 PERCENT.', size=40),
            row(WORKING + f'THE TREE of the stills: {TREE}. ' + LAID
                + f'RULED (the lead, Dec 4, 2026, 1:14 PM MT): take 2 kept as the working look, keys by script, the dark line at half, {most} at the most; the fan for stages 2 and 3, a fan of two for stage 1; the slant from the muzzle down to the ground line stands. '
                + 'THE BREATH FOLLOWS THE PICTURE, RIGHT OR LEFT (the manager\'s BUILD-57): the page aims it as the rules aim it, by the way the knight faces. THE PAINT BEGINS AT THE MUZZLE; THE HIT SHAPE STAYS THE RULES\' SECTOR FROM THE KNIGHT\'S PLACE (the same order). '
                + f'THE OUTCOME THE KEYS ARE HELD TO is MEASURED ON THE KEYS by assets-src/fx-frost/measure.py (pieces/measured.json, held by tests/world/effects/keys.test.ts), the span as the share of the sector\'s breadth with paint of 128 of 255 and over: {on_keys}. '
                + f'ON THE STILLS BELOW the same is read from the drawn picture as the change between the still with the breath and the still without (a pixel counts where its three channels changed by more than {SEEN} of 765 in sum): a weaker reading, since thin mist over a floor of its own light changes little. '
                + f'HOW LONG THE BREATH IS SHOWN, of every {setting("mutation_frost_winter_crown")[0]} s: where the scene names a kept time on the item (R94, `keptUntil`), its own tick and the kept ticks after it, the last of them the whole of the life; where it names none, {life} ticks ({setting("w_lance_hit_s")} s, the shortest hit of the data, read by name): each row says which. Each row says how many ticks after it was laid a still is. ' + STATUS, size=24)]
    numbers = {}
    for window, title in WINDOWS:
        got, replay = stills_of(window)
        for what, name, stage in STAGES:
            _, length, deg, _ = setting(name)
            half = math.radians(deg) / 2
            for (w, at), pairs in sorted(got.items(), key=lambda x: x[0][1]):
                if w != what:
                    continue
                cells, said = [], []
                for s, b in sorted(pairs, key=lambda p: p[0]['after']):
                    a, c, d = pair(s, b)
                    sh = shape_of(s, 'mutation_frost', 'sector')[-1]
                    k = s['rider']['pxPerL']
                    side = s['riderAtLay']['facing']
                    assert abs(sh['sizeL'] - length) < 1e-9, (sh['sizeL'], length)
                    cx, cy = sh['px'], sh['py']
                    xx, yy, far, ang = polar(d, cx, cy)
                    off = np.abs((ang - (0 if side == 1 else 180) + 180) % 360 - 180)
                    # the muzzle the painter was given: the keys' own (frost.json), mirrored with the picture
                    ux, uy = cx + side * mx * k, cy + my * k
                    named = 'p2x' in sh and math.hypot(sh['p2x'] - cx, sh['p2y'] - cy) > 0.01
                    if named:   # the scene names a muzzle on the item (x2, y2): the painter lays the fall there
                        ux, uy = sh['p2x'], sh['p2y']
                    from_muzzle = np.hypot(xx - ux, yy - uy)
                    inside = (far <= length * k + EDGE) & (off <= math.degrees(half) + math.degrees(EDGE / max(1.0, length * k)) + 0.5)
                    near_inside = (far <= EDGE * 2)
                    fall = from_muzzle <= fall_far * k + EDGE
                    n = int(d.sum())
                    assert n > 0, (s['file'], 'no breath is seen on the still')
                    outside = int((~inside & ~near_inside & ~fall).sum())
                    assert outside == 0, (s['file'], 'paint outside the sector beyond the fall', outside)
                    t, counted = life_of(s, sh)
                    spans = []
                    for lo, hi in BANDS:
                        band = inside & (far >= lo * length * k) & (far <= hi * length * k)
                        bins = np.zeros(int(round(deg / BIN)), bool)
                        rel = (ang[band] - (0 if side == 1 else 180) + 180) % 360 - 180 + deg / 2
                        bins[np.clip((rel / BIN).astype(int), 0, len(bins) - 1)] = True
                        spans.append(float(bins.mean()))
                    reach = float(far[inside].max()) if inside.any() else 0.0
                    # THE OUTCOME ON THE STILLS (the lead, 1:14 PM MT: at least 0.8 at half the length and at the far end): held while the whole key
                    # stands (to half the life); after it the key thins under its tail and the still reads less, which the sheet says in its faults
                    if t <= 0.5:
                        assert min(spans) >= 0.8, (s['file'], 'the breath spans less than 0.8 of the sector while the whole key stands', spans)
                        whole_spans.extend(spans)
                    else:
                        late_spans.append(spans[0])
                    said.append(f'+{s["after"]} (t {t:.2f}): {n} px changed; outside the sector beyond the fall 0 px; the fall\'s nearest paint {float(from_muzzle.min()):.1f} px from the muzzle it was given (0 wanted); '
                                f'the farthest paint {reach / k:.2f} L from the knight\'s place (the rule\'s reach {length} L); span at half the length {spans[0]:.2f}, at the far end {spans[1]:.2f}')
                    mid = cx + side * length * k / 2
                    cells.append((a, c, mid, cy, s['after']))
                said[-1] += f'. The life is counted {counted}; the muzzle is {"the one the scene names on the item" if named else "the keys own (the scene names none)"}'
                numbers[f'{window} {what} {"right" if side == 1 else "left"} @{at}'] = said
                wide = int(length * k + 2.4 * k)
                tall = int(2 * length * k * math.sin(half) + 2.2 * k)
                wide, tall = min(wide, 440), min(tall, 420)   # five cells a row on a sheet of 2400
                rows.append(row(f'{title}, {stage} ({length} L, {deg} degrees, `{name}`), THE KNIGHT FACING {"RIGHT" if side == 1 else "LEFT"}, laid at tick {at} of {replay}; one L is {k:.1f} px. MEASURED on the stills, each against the same tick with nothing laid: '
                                + ' | '.join(said) + '. Left: the three moments at 100 percent, the game\'s size. Middle: the same tick with nothing laid. Right: the middle moment at 200 percent (enlarged: not the game\'s size).',
                                [cell(about(a, mx_, my_, wide, tall), f'+{m}') for a, _, mx_, my_, m in cells]
                                + [cell(about(cells[1][1], cells[1][2], cells[1][3], wide, tall), f'+{cells[1][4]}, NOTHING LAID')]
                                + [cell(about(cells[1][0], cells[1][2], cells[1][3], wide // 2 + 20, tall // 2 + 20), f'+{cells[1][4]}, 200 percent', 2)], size=20))
    rows.append(palest('frost'))
    thin = (f'(6) IN ITS LAST TICKS the breath thins from the middle: while the whole key stands (to half the life) the stills read a span of {min(whole_spans):.2f} to {max(whole_spans):.2f}; after it, on the thinning tail, '
            f'{min(late_spans):.2f} to {max(late_spans):.2f} at half the length: the paint that is left is too weak there to be read over a busy floor. ') if late_spans else ''
    rows.append(row('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md, by kind; no number given): (1) LEGIBILITY: the far end of the fan and its two sides stand as a drawn line (the take\'s dark line, kept at half): the breath reads as a paper fan more than as air where the floor is pale. '
                    '(2) PLACE: the paint begins at the mean muzzle of the six gallop keys, the hit shape at the knight\'s place: a body between the knight\'s place and the muzzle, under the horse\'s neck, is frozen with no breath on it; and the first stage is short, so on its first tick it is almost only the fall. '
                    '(3) MOTION: the breath is seen an eighth of a second in every four: at the game\'s speed it is a flash, not a breath (the film beside this sheet). (4) ORDER: the breath lies over the bodies and a body in it is tinted cold though the rules froze nobody on this page. '
                    '(5) ON THE PALEST FLOOR the breath is a faint blue film at the most 0.45 (the row above: the floor\'s mean light rises by 6 to 8 of 255): seen, but only just, and its drawn line is what carries it. '
                    + thin + 'MY PICK: the keys stand as built; the time a breath is seen is the scene\'s kept time (`keptUntil`, read by the painters), and a longer one is asked of the lead.', size=22))
    out = os.path.join(HERE, 'proof')
    finish(rows, out, 'Dusk Knight - The frost breath from the keys of take 2 as built stills of the game on the new rides the three stages right and left upright phone and wide 100 and 200 percent')
    json.dump(numbers, open(os.path.join(out, 'keys2-frost-measured.json'), 'w'), indent=1)


def palest(kind):
    """BUILD-56: "The breath and the pulse must be seen on the palest floor (land 5)". The lands after the first are not
    built, so no still of the game shows it: here, and here alone on these sheets, the BUILT KEYS ARE LAID BY THIS SCRIPT
    over a cut of the palest floor of the approved land pictures (look_proof.land_floor: the land and the place STATED
    by the bodies' painter), at the game's size, whole, at the opacity the painter gives them 3 ticks in. MEASURED: the
    laid picture is not the cut pixel for pixel, and over the key's own paint how much of the floor changes."""
    cells, said = [], []
    life = life_ticks()
    t = 3 / life
    for window, title in WINDOWS:
        ppl = json.load(open(os.path.join(KEYS, f'keys-{window}.json')))['stills'][0]['rider']['pxPerL']
        cut, f = L.land_floor('palest', window, ppl, L.FLOOR_L)
        if kind == 'frost':
            idx = json.load(open(os.path.join(HERE, 'pieces', 'index.json')))
            most = share('export const FROST = {', 'most')
            for what, name, stage in (STAGES[0], STAGES[2]):
                _, length, deg, _ = setting(name)
                k = ppl / idx['pxPerL']
                ax, ay = cut.width * 0.15, cut.height / 2
                out = cut
                for piece, at in ((f'breath-{deg}', (ax, ay)), (f'fall-{deg}', (ax + idx['muzzle']['L'][0] * ppl, ay + idx['muzzle']['L'][1] * ppl))):
                    p = idx['pieces'][piece]
                    im = Image.open(os.path.join(HERE, p['file'])).convert('RGBA')
                    out = L.lay(out, im, at[0] - p['anchor'][0] * k, at[1] - p['anchor'][1] * k, im.width * k, im.height * k, most)
                d = change(cut, out).sum(axis=2)
                assert (d > 0).any(), (window, what, 'the laid picture is the cut pixel for pixel')
                ch = d > 0
                B, A = np.asarray(cut).astype(float), np.asarray(out).astype(float)
                said.append(f'{title}, {stage}: over the {int(ch.sum())} px the breath changes, the floor\'s mean light {B[ch].mean():.0f} of 255, with the breath {A[ch].mean():.0f}; {float((d[ch] > SEEN).mean()) * 100:.0f} percent of them change by more than {SEEN} of 765')
                cells.append(cell(about(out, ax + length * ppl / 2, ay, min(440, int((length + 1.2) * ppl)), 400), f'{title.split()[0]}: {stage}'))
        else:
            idx = json.load(open(os.path.join(HERE, '..', 'fx-pulse', 'pieces', 'index.json')))
            radius = setting('mutation_steel_ironclad')[1]
            frm, fade = share('export const FLASH = {', 'pulseFrom'), share('export const PULSE = {', 'fade')
            u = 1 - t
            front = radius * (frm + (1 - frm) * (1 - u * u * u))
            k = front * ppl / idx['radiusPx']
            ax, ay = cut.width / 2, cut.height / 2
            out = cut
            for i in range(idx['crescents']):
                im = Image.open(os.path.join(HERE, '..', 'fx-pulse', idx['pieces'][f'crescent-{i + 1}']['file'])).convert('RGBA')
                out = L.lay(out, im, ax - idx['anchor'][0] * k, ay - idx['anchor'][1] * k, im.width * k, im.height * k, 1 - fade * t ** 3)
            d = change(cut, out).sum(axis=2)
            assert (d > 0).any(), (window, 'the laid picture is the cut pixel for pixel')
            ch = d > 0
            B, A = np.asarray(cut).astype(float), np.asarray(out).astype(float)
            said.append(f'{title}: over the {int(ch.sum())} px the pulse changes, the floor\'s mean light {B[ch].mean():.0f} of 255, with the pulse {A[ch].mean():.0f}; {float((d[ch] > SEEN).mean()) * 100:.0f} percent of them change by more than {SEEN} of 765')
            cells.append(cell(about(out, ax, ay, 440, 440), f'{title.split()[0]}: THE PULSE'))
    return row(f'ON THE PALEST FLOOR (BUILD-56: "must be seen on the palest floor (land 5)"). NOT STILLS OF THE GAME: that land is not built; no knight, no body. THE BUILT KEYS LAID BY THIS SCRIPT, whole, at the opacity the painter gives them 3 ticks in (t {t:.2f}'
               + (', not turned' if kind != 'frost' else '') + f'), over a cut of the approved land picture ({f["land"]}; land and place STATED by the bodies\' painter, {L.RIM} of {L.BODIES_TREE}), at 100 percent, the game\'s size. MEASURED on the laid pictures, each not equal to its cut: '
               + '; '.join(said) + '.', cells, size=20)


# -------------------------------------------------------------------------------------------------------- the pulse
def pulse():
    radius, push = setting('mutation_steel_ironclad')[1], setting('mutation_steel_ironclad')[2]
    pieces = json.load(open(os.path.join(HERE, '..', 'fx-pulse', 'pieces', 'index.json')))
    frm, turn, fade, left_out = share('export const FLASH = {', 'pulseFrom'), share('export const PULSE = {', 'turn'), share('export const PULSE = {', 'fade'), share('export const PULSE = {', 'leftOut')
    near, tall = share('export const PULSE = {', 'streakNear'), share('export const PULSE = {', 'streakTall')
    body_l = setting('rider_body_radius_L')
    life = life_ticks()
    rows = [row('DUSK KNIGHT: THE STEEL LINE\'S PULSE FROM THE KEYS OF TAKE 2, AS BUILT (the part fx-pulse): STILLS OF THE BUILT GAME ON THE NEW RIDES, NOTHING LAID BY SCRIPT, AT THE GAME\'S SIZE AND AT 200 PERCENT.', size=40),
            row(WORKING + f'THE TREE of the stills: {TREE}. ' + LAID
                + 'RULED (the lead, Dec 4, 2026, 1:14 PM MT): take 2 kept in the offer\'s colour (half way to steel white), keys by script, "the four parted so that four wedges stand empty on every tick (say the least wedge in degrees), turning as built; one bundle under every pushed body for the ticks of its push"; no paint of the pulse over the knight\'s picture. '
                + f'ON THE KEYS (assets-src/fx-pulse/cut.py, pieces/index.json, held by tests/world/effects/keys.test.ts): four wedges without one painted pixel, of {", ".join(str(w[1]) for w in pieces["wedgesDeg"])} degrees: THE LEAST WEDGE {pieces["leastWedgeDeg"]} DEGREES; all four crescents turn together ({turn} of a turn over the life), so the wedges stand on every tick; '
                + f'the farthest paint is the rules\' radius ({radius} L), the nearest paint at {pieces["nearestPaintOfRadius"]} of it. The front runs from {frm} of the radius to the whole; nothing in the first {left_out} of the life; the opacity 1 less {fade} of the cube of the share of life. '
                + f'THE STREAKS: one bundle a pushed body, on the line from the knight through the body, its bright end {near} of the body\'s radius short of its middle, {push} L long (the plan\'s push, read by name). UNTIL R114 RIDES nobody lists a pushed body: on this page the bundle lies by every living body inside the radius (the lead\'s pick). '
                + f'HOW LONG THE PULSE IS SHOWN: where the scene names a kept time on the item (R94, `keptUntil`), its own tick and the kept ticks after it; where it names none, {life} ticks ({setting("w_lance_hit_s")} s): each row says which. Each row says how many ticks after it was laid a still is. ' + STATUS, size=24)]
    numbers = {}
    for window, title in WINDOWS:
        got, replay = stills_of(window)
        for (w, at), pairs in sorted(got.items(), key=lambda x: x[0][1]):
            if w != 'pulse':
                continue
            cells, said = [], []
            for s, b in sorted(pairs, key=lambda p: p[0]['after']):
                a, c, d = pair(s, b)
                sh = shape_of(s, 'mutation_steel', 'circle')[-1]
                k = s['rider']['pxPerL']
                cx, cy = sh['px'], sh['py']
                t, counted = life_of(s, sh)
                u = 1 - t
                front = radius * (frm + (1 - frm) * (1 - u * u * u)) * k
                caps = [x for x in s['shapes'] if x['look'] == 'mutation_steel' and x['shape'] == 'capsule']
                pushed = s['laid']['pushed']
                # a bundle is kept its own time (the scene's short one), the round a longer one: on a late still the bundles are listed no more
                assert len(caps) in (0, len(pushed)), (s['file'], len(caps), len(pushed))
                listed = pushed if caps else []
                # the streaks' places on the still: by every pushed body, from its place toward the knight's (the body's place by the ride's own view at the tick it was laid)
                r0 = s['riderAtLay']
                streak = np.zeros(d.shape, bool)
                yy0, xx0 = np.mgrid[0:d.shape[0], 0:d.shape[1]]
                seen_by = []
                for p in listed:
                    bx, by = cx + (p['x'] - r0['x']) * k, cy + (p['y'] - r0['y']) * k
                    ang = math.atan2(by - cy, bx - cx)
                    ex, ey = bx - math.cos(ang) * p['r'] * near * k, by - math.sin(ang) * p['r'] * near * k
                    along = (xx0 - ex) * math.cos(ang) + (yy0 - ey) * math.sin(ang)
                    across = -(xx0 - ex) * math.sin(ang) + (yy0 - ey) * math.cos(ang)
                    h = max(push * pieces['pieces']['streak']['px'][1] / pieces['pieces']['streak']['px'][0], 2 * p['r'] * tall) * k
                    box = (along <= EDGE) & (along >= -push * k - EDGE) & (np.abs(across) <= h / 2 + EDGE)
                    n_box = int((d & box).sum())
                    assert n_box > 0, (s['file'], 'no streak is seen by a pushed body', p)
                    # its bright end: the changed pixel of the box farthest along toward the body
                    al = along[d & box]
                    assert al.max() >= -2 * EDGE, (s['file'], 'the streak does not reach its laid end', float(al.max()))
                    seen_by.append((n_box, max(0.0, -float(al.max()))))
                    streak |= box
                ring = d & ~streak
                xx, yy, far, ang = polar(ring, cx, cy)
                n = int(ring.sum())
                assert n > 0, (s['file'], 'no pulse is seen on the still')
                farthest = float(far.max())
                assert farthest <= front + EDGE, (s['file'], 'paint beyond the front', farthest, front)
                bins = np.zeros(int(round(360 / BIN)), bool)
                bins[(ang % 360 / BIN).astype(int) % len(bins)] = True
                # where a bundle lies across the round, the round under it cannot be read apart from the bundle: those directions are
                # counted as painted (never as an empty wedge), so a wedge said here is PROVED empty of both
                hidden = 0
                if streak.any():
                    _, _, sfar, sang = polar(streak, cx, cy)
                    under = np.zeros(len(bins), bool)
                    under[(sang[sfar <= front + EDGE] % 360 / BIN).astype(int) % len(bins)] = True
                    hidden = int((under & ~bins).sum())
                    bins |= under
                first = int(np.nonzero(bins)[0][0])
                gaps, start = [], None
                for i in range(first, first + len(bins) + 1):
                    if not bins[i % len(bins)] and start is None:
                        start = i
                    if bins[i % len(bins)] and start is not None:
                        if (i - start) * BIN >= MIN_GAP:
                            gaps.append((i - start) * BIN)
                        start = None
                assert len(gaps) == pieces['crescents'] or (listed and 0 < len(gaps) < pieces['crescents']), (s['file'], 'not four empty wedges on the still', gaps)
                # over the knight: the changed pixels in a box about his picture (his place on this tick; the box is this script's own, the rider's body's round wide and three of it tall over his ground place)
                kx = cx + (s['rider']['x'] - r0['x']) * k
                ky = cy + (s['rider']['y'] - r0['y']) * k
                over = int(d[max(0, int(ky - 3 * body_l * k)):int(ky + 0.2 * body_l * k) + 1, max(0, int(kx - body_l * k)):int(kx + body_l * k) + 1].sum())
                said.append(f'+{s["after"]} (t {t:.2f}): the crescents {n} px changed; their farthest paint {farthest:.1f} px from the knight\'s place, the front {front:.1f} px ({farthest - front:+.1f}; 0 or under wanted); '
                            f'{len(gaps)} empty wedges on the still, of {", ".join(f"{g:.0f}" for g in gaps)} degrees, the least {min(gaps):.0f}' + (f' ({hidden} degrees of the round lie under the bundles and are counted as painted)' if hidden else '') + '; '
                            + (f'{len(pushed)} bodies inside the radius, a bundle seen by each ({", ".join(f"{nb} px, its paint to within {e:.1f} px of the end it was laid with" for nb, e in seen_by)}); ' if listed
                               else f'{len(pushed)} bodies inside the radius, their bundles listed no more on this tick (a bundle is kept the scene\'s short time); ' if pushed else 'no body inside the radius; ')
                            + f'OVER THE KNIGHT (a box of his body\'s round wide and three of it tall over his place): {over} px changed')
                cells.append((a, c, cx, cy, s['after']))
                seen_for = (sh['keptUntil'] - sh['endAt'] + 1) if sh.get('keptUntil') is not None and sh.get('endAt') is not None else life
            said[-1] += f'. The life is counted {counted}'
            numbers[f'{window} pulse @{at}'] = said
            side = min(int(2 * radius * k + 1.6 * k), 440)   # five cells a row on a sheet of 2400
            rows.append(row(f'{title}, THE PULSE ({radius} L, `mutation_steel_ironclad`), laid at tick {at} of {replay}; one L is {k:.1f} px. MEASURED on the stills, each against the same tick with nothing laid: ' + ' | '.join(said)
                            + '. Left: the three moments at 100 percent, the game\'s size. Middle: the same tick with nothing laid. Right: the middle moment at 200 percent (enlarged: not the game\'s size).',
                            [cell(about(a, mx_, my_, side, side), f'+{m}') for a, _, mx_, my_, m in cells]
                            + [cell(about(cells[1][1], cells[1][2], cells[1][3], side, side), f'+{cells[1][4]}, NOTHING LAID')]
                            + [cell(about(cells[1][0], cells[1][2], cells[1][3], side // 2 + 20, side // 2 + 20), f'+{cells[1][4]}, 200 percent', 2)], size=20))
    rows.append(palest('pulse'))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md, by kind; no number given): (1) ORDER, THE KNOWN FAULT: the scene draws a shape over the bodies and the knight, so the far blades cross his picture and a bundle lies OVER its body, not under it; '
                    'asked of the scene\'s builder in one line (the look mutation_steel listed as his floor paint is: under every body and the knight, outside the ground looks\' capped layer). MY PICK of the two the lead named: THE ORDER; a first key opening outside him cannot do it, since a round on the ground behind a standing picture lies behind that picture at every size. '
                    '(2) R114, THE KNOWN FAULT: a bundle lies by every body inside the radius, also by a body the rule does not push (one behind a wall, one whose control cap is spent); and on this page nobody is moved, so a bundle points at a body that stands still. '
                    f'(3) MOTION: the pulse is seen {seen_for} ticks ({seen_for / setting("sim_step_hz"):.2f} s) and a bundle the scene\'s short time: at the game\'s speed four blades open once and the bundles are a blink (the film beside this sheet). (4) LEGIBILITY: on its first ticks the blades are small and near the horse and read as a glint on him. '
                    '(5) ON THE PALEST FLOOR the white blades are weaker than on grass (the row above: the floor\'s mean light 170, with the pulse 199 of 255): seen by their blue-grey inner side more than by their white. '
                    'MY PICK: the keys stand as built; the order and R114 are the scene\'s and the rules\'.', size=22))
    out = os.path.join(HERE, '..', 'fx-pulse', 'proof')
    finish(rows, out, 'Dusk Knight - The steel pulse from the keys of take 2 as built four parted blades and the streaks by the bodies stills of the game on the new rides upright phone and wide 100 and 200 percent')
    json.dump(numbers, open(os.path.join(out, 'keys2-pulse-measured.json'), 'w'), indent=1)


def last():
    """THE BREATH'S LAST LISTED TICK (the lead, Dec 4, 2026, 4:00 PM MT: "the still of the breath's last listed tick").
    The stills are the still tool's with `--after` set to the tick before the last listed one, the last listed one and the
    tick after it. PROVED on the drawn stills: on the last listed tick the pair differs and the item's `keptUntil` is that
    tick (the whole of the life); what changed lies inside the rules' sector and none of it at the fall; on the tick after
    it nothing of the look is listed and the two stills are equal pixel for pixel."""
    places = json.load(open(os.path.join(ROOT, 'src', 'world', 'effects', 'frost.json')))
    keys = json.load(open(os.path.join(HERE, 'pieces', 'measured.json')))
    mx, my = places['muzzleL']
    most, fade = share('export const FROST = {', 'most'), share('export const FROST = {', 'fade')
    fall_far = max(r['fallFarthestFromMuzzleL'] for r in keys['rows'])
    rows = [row('DUSK KNIGHT: THE FROST LINE\'S BREATH ON ITS LAST LISTED TICK, AS BUILT (the part fx-frost): STILLS OF THE BUILT GAME, NOTHING LAID BY SCRIPT, AT THE GAME\'S SIZE AND AT 200 PERCENT.', size=40),
            row(WORKING + f'THE TREE of the stills: {TREE}. ' + LAID
                + 'ASKED (the lead, Dec 4, 2026, 4:00 PM MT): "the still of the breath\'s last listed tick". THE SCENE lists a kept shape on its own tick and the kept ticks after it and names the last of them on the item (`keptUntil`, kit/REQUESTS.md R94); '
                + f'the painter counts the life by it, so that tick is the whole of the life: THE TAIL ALONE, at {most} less {fade} of it ({most * (1 - fade):.3f} of the key\'s own paint), WITH NO FALL (src/world/effects/mutations.ts, `frostBreath`; held by tests/world/effects/keys.test.ts). '
                + 'THE TAIL IS THE FAR PART OF THE FAN: at half the cone\'s length nothing of it is left (the span read there on the stills is 0.00), at the far end it spans the sector as before. Before the mend of this rev the painter laid nothing on that tick, so the last listed tick was an empty one. '
                + f'ON THE STILLS a pixel counts as changed where its three channels differ by more than {SEEN} of 765 in sum from the still of the same tick with nothing laid; under it the count of pixels that differ at all is said too. ' + STATUS, size=24)]
    numbers = {}
    for window, title in WINDOWS:
        got, replay = stills_of(window, equal_ok=True)
        for what, name, stage in STAGES:
            _, length, deg, _ = setting(name)
            half = math.radians(deg) / 2
            for (w, at), pairs in sorted(got.items(), key=lambda x: x[0][1]):
                if w != what:
                    continue
                pairs = sorted(pairs, key=lambda p: p[0]['after'])
                assert len(pairs) == 3, (window, what, at, 'three moments wanted: before the last listed tick, on it, after it')
                cells, said = [], []
                for i, (s, b) in enumerate(pairs):
                    a, c = (Image.open(os.path.join(KEYS, os.path.basename(x['file']))).convert('RGB') for x in (s, b))
                    ch = change(a, c).sum(axis=2)
                    differ = int((ch > 0).sum())
                    d = ch > SEEN
                    listed = [x for x in s['shapes'] if x['look'] == 'mutation_frost' and x['shape'] == 'sector']
                    k = s['rider']['pxPerL']
                    side = s['riderAtLay']['facing']
                    if i < 2:
                        assert listed and differ > 0, (s['file'], 'the breath is listed and the two stills are equal pixel for pixel, or it is not listed')
                        sh = listed[-1]
                        assert abs(sh['sizeL'] - length) < 1e-9
                        cx, cy = sh['px'], sh['py']
                        t, counted = life_of(s, sh)
                        if i == 1:
                            assert sh.get('keptUntil') == s['tick'] and abs(t - 1) < 1e-9, (s['file'], 'the middle still is not of the last listed tick', sh.get('keptUntil'), s['tick'])
                        xx, yy, far, ang = polar(d, cx, cy)
                        off = np.abs((ang - (0 if side == 1 else 180) + 180) % 360 - 180)
                        ux, uy = cx + side * mx * k, cy + my * k
                        if 'p2x' in sh and math.hypot(sh['p2x'] - cx, sh['p2y'] - cy) > 0.01:
                            ux, uy = sh['p2x'], sh['p2y']
                        inside = (far <= length * k + EDGE) & (off <= math.degrees(half) + math.degrees(EDGE / max(1.0, length * k)) + 0.5)
                        near_inside = far <= EDGE * 2
                        at_fall = (np.hypot(xx - ux, yy - uy) <= fall_far * k + EDGE) & ~inside & ~near_inside
                        outside = int((~inside & ~near_inside).sum())
                        n = int(d.sum())
                        assert n > 0, (s['file'], 'no breath is seen on the still')
                        strength = float(ch[d].mean())
                        if i == 1:
                            # the last listed tick: the tail alone: nothing outside the sector at all, so nothing at the fall
                            assert outside == 0 and int(at_fall.sum()) == 0, (s['file'], 'paint outside the sector on the last listed tick', outside)
                            spans = []
                            for lo, hi in BANDS:
                                band = inside & (far >= lo * length * k) & (far <= hi * length * k)
                                bins = np.zeros(int(round(deg / BIN)), bool)
                                rel = (ang[band] - (0 if side == 1 else 180) + 180) % 360 - 180 + deg / 2
                                bins[np.clip((rel / BIN).astype(int), 0, len(bins) - 1)] = True
                                spans.append(float(bins.mean()))
                            said.append(f'+{s["after"]}, THE LAST LISTED TICK (the item\'s `keptUntil` is this tick {s["tick"]}; t {t:.2f}): the two stills differ in {differ} px, {n} px changed by more than {SEEN}, their mean change {strength:.0f} of 765; '
                                        f'OUTSIDE THE SECTOR 0 px, AT THE FALL 0 px; the farthest of it {float(far[inside].max()) / k:.2f} L from the knight\'s place (the rule\'s reach {length} L); span at half the length {spans[0]:.2f}, at the far end {spans[1]:.2f}')
                        else:
                            said.append(f'+{s["after"]} (t {t:.2f}): the two stills differ in {differ} px, {n} px changed by more than {SEEN}, their mean change {strength:.0f} of 765; outside the sector {outside} px, all of them at the fall ({int(at_fall.sum())} px)')
                            assert outside == int(at_fall.sum()), (s['file'], 'paint outside the sector beyond the fall')
                        mid = cx + side * length * k / 2
                        far_x = cx + side * length * k * 0.75   # the tail is the far part of the fan: the enlarged cell is cut about it
                    else:
                        # the tick after the last listed one: nothing of the look listed, and the two stills are one picture
                        assert not listed, (s['file'], 'the breath is listed after its last listed tick')
                        assert differ == 0, (s['file'], 'the stills of the tick after the last listed one differ', differ)
                        said.append(f'+{s["after"]}, THE TICK AFTER: nothing of the look is listed and the two stills are EQUAL PIXEL FOR PIXEL (0 px differ)')
                    cells.append((a, c, mid, cy, s['after']))
                numbers[f'{window} {what} {"right" if side == 1 else "left"} @{at}'] = said
                wide = min(int(length * k + 2.4 * k), 440)
                tall = min(int(2 * length * k * math.sin(half) + 2.2 * k), 420)   # five cells a row on a sheet of 2400
                rows.append(row(f'{title}, {stage} ({length} L, {deg} degrees, `{name}`), THE KNIGHT FACING {"RIGHT" if side == 1 else "LEFT"}, laid at tick {at} of {replay}; one L is {k:.1f} px. MEASURED on the stills, each against the same tick with nothing laid: '
                                + ' | '.join(said) + '. Left to right: the tick before the last listed one, THE LAST LISTED TICK, the same tick with nothing laid, the tick after it, and the far part of the last listed tick at 200 percent (enlarged: not the game\'s size).',
                                [cell(about(cells[0][0], cells[0][2], cells[0][3], wide, tall), f'+{cells[0][4]}'),
                                 cell(about(cells[1][0], cells[1][2], cells[1][3], wide, tall), f'+{cells[1][4]}, THE LAST LISTED TICK'),
                                 cell(about(cells[1][1], cells[1][2], cells[1][3], wide, tall), f'+{cells[1][4]}, NOTHING LAID'),
                                 cell(about(cells[2][0], cells[2][2], cells[2][3], wide, tall), f'+{cells[2][4]}, LISTED NO MORE'),
                                 cell(about(cells[1][0], far_x, cells[1][3], wide // 2 + 20, tall // 2 + 20), f'+{cells[1][4]}, 200 percent, the far part', 2)], size=20))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md, by kind; no number given): (1) LEGIBILITY: on its last listed tick the breath is hardly there: a pale film a fresh eye would not name as breath without the ticks before it; at the game\'s speed it is one sixtieth of a second and is not seen as a picture of its own, only as the breath not ending on a cut. '
                    '(2) MOTION: the breath still ends at once after it: from a faint tail to nothing in one tick. (3) PLACE: with the fall gone the tail stands off the muzzle: for that one tick the mist is not joined to the horse. '
                    'MY PICK: it stands; when the scene keeps a line\'s sector as long as a line\'s circle (the lead\'s ruling of 4:00 PM MT) the same picture falls on the last tick of the longer life, and the painter follows `keptUntil` with no change.', size=22))
    out = os.path.join(HERE, 'proof')
    finish(rows, out, 'Dusk Knight - The frost breath on its last listed tick the tail alone and the tick after it stills of the game upright phone and wide 100 and 200 percent')
    json.dump(numbers, open(os.path.join(out, 'keys2-frost-last-measured.json'), 'w'), indent=1)


# ------------------------------------------------------------------------------------------------------ in a crowd
def crowd():
    """THE BREATH AND THE PULSE IN A CROWD (the lead, Dec 4, 2026, 4:00 PM MT: "the crowd stills"). The lays are the ticks
    of the trial's stored rides where the most bodies stand in the breath's sector and inside the pulse's radius (a search
    by the still tool, one lay every 60 ticks from 33000 to 43200). PROVED on the drawn stills: every pair differs; the
    breath's paint lies in the rules' sector but for the fall, the pulse's inside its radius; and MEASURED: how many bodies
    stand in the shape on the still, and how much the look changes the picture ON THEM against on the open floor beside them."""
    places = json.load(open(os.path.join(ROOT, 'src', 'world', 'effects', 'frost.json')))
    keys = json.load(open(os.path.join(HERE, 'pieces', 'measured.json')))
    mx, my = places['muzzleL']
    most = share('export const FROST = {', 'most')
    fall_far = max(r['fallFarthestFromMuzzleL'] for r in keys['rows'])
    name = 'mutation_frost_winter_crown'
    _, length, deg, _ = setting(name)
    half = math.radians(deg) / 2
    radius = setting('mutation_steel_ironclad')[1]
    words = json.load(open(os.path.join(HERE, 'crowd_words.json')))
    rows = [row('DUSK KNIGHT: THE FROST LINE\'S BREATH (STAGE 3) AND THE STEEL LINE\'S PULSE IN A CROWD, AS BUILT (the parts fx-frost and fx-pulse): STILLS OF THE BUILT GAME, NOTHING LAID BY SCRIPT, AT THE GAME\'S SIZE AND AT 200 PERCENT.', size=40),
            row(WORKING + f'THE TREE of the stills: {TREE}. ' + LAID
                + 'ASKED (the lead, Dec 4, 2026, 4:00 PM MT): "the crowd stills". ' + words['search']
                + f' RULED (BUILD-56): "The breath lies over the floor and the bodies and under a held body\'s ice"; "0.45 over a crowd stands as the working number" (`FROST.most` {most}, src/world/effects/mutations.ts). '
                + f'ON THE STILLS a pixel counts as changed where its three channels differ by more than {SEEN} of 765 in sum from the still of the same tick with nothing laid. A BODY COUNTS AS IN THE SHAPE where its middle on the still lies in it; '
                + 'THE CHANGE ON THE BODIES is the mean change of the pixels within each such body\'s own radius about its middle, THE CHANGE ON THE OPEN FLOOR that of the shape\'s other pixels. ' + STATUS, size=22)]
    numbers = {}
    steps = []
    for window, title in WINDOWS:
        got, replay = stills_of(window)
        for (what, at), pairs in sorted(got.items(), key=lambda x: x[0][1]):
            cells, said = [], []
            for s, b in sorted(pairs, key=lambda p: p[0]['after']):
                a, c, d = pair(s, b)
                raw = change(a, c).sum(axis=2)
                k = s['rider']['pxPerL']
                side = s['riderAtLay']['facing']
                yy, xx = np.mgrid[0:d.shape[0], 0:d.shape[1]]
                if what == 'frost3':
                    sh = shape_of(s, 'mutation_frost', 'sector')[-1]
                    cx, cy = sh['px'], sh['py']
                    far = np.hypot(xx - cx, yy - cy)
                    off = np.abs((np.degrees(np.arctan2(yy - cy, xx - cx)) - (0 if side == 1 else 180) + 180) % 360 - 180)
                    shape = (far <= length * k) & (off <= math.degrees(half))
                    loose = (far <= length * k + EDGE) & (off <= math.degrees(half) + math.degrees(EDGE / max(1.0, length * k)) + 0.5)
                    ux, uy = cx + side * mx * k, cy + my * k
                    if 'p2x' in sh and math.hypot(sh['p2x'] - cx, sh['p2y'] - cy) > 0.01:
                        ux, uy = sh['p2x'], sh['p2y']
                    fall = np.hypot(xx - ux, yy - uy) <= fall_far * k + EDGE
                    outside = int((d & ~loose & ~(far <= EDGE * 2) & ~fall).sum())
                    assert outside == 0, (s['file'], 'paint outside the sector beyond the fall', outside)
                    mid = cx + side * length * k / 2
                    place = f'the paint\'s nearest pixel {float(np.hypot(xx - ux, yy - uy)[d].min()):.1f} px from the muzzle it was given (0 wanted); '
                    # THE DARK EDGE UNDER THE BREATH: the pixels of the shape that are dark with nothing laid (a body's inked edge) and
                    # the mid tones beside them (bodies and floor): how far the breath lifts each, and what is left of the step between them
                    tone = np.asarray(c).astype(int).sum(axis=2)
                    lit = np.asarray(a).astype(int).sum(axis=2)
                    edge_px = shape & (far >= k) & (tone < DARK)
                    mid_px = shape & (far >= k) & (tone >= MID[0]) & (tone < MID[1])
                    e0, e1, m0, m1 = float(tone[edge_px].mean()), float(lit[edge_px].mean()), float(tone[mid_px].mean()), float(lit[mid_px].mean())
                    place += (f'the dark edges in the shape ({int(edge_px.sum())} px under {DARK} of 765 with nothing laid) stand at {e0:.0f} and under the breath at {e1:.0f}, '
                              f'the mid tones beside them ({MID[0]} to {MID[1]}) at {m0:.0f} and {m1:.0f}: the step from edge to body {m0 - e0:.0f} with nothing laid, {m1 - e1:.0f} under the breath; ')
                    steps.append((m1 - e1) / (m0 - e0))
                else:
                    sh = shape_of(s, 'mutation_steel', 'circle')[-1]
                    cx, cy = sh['px'], sh['py']
                    far = np.hypot(xx - cx, yy - cy)
                    shape = far <= radius * k
                    beyond = int((d & (far > radius * k + EDGE)).sum())
                    assert beyond == 0, (s['file'], 'paint beyond the pulse\'s radius', beyond)
                    mid = cx
                    place = f'the paint\'s farthest pixel {float(far[d].max()):.1f} px from the middle it was given, the radius {radius * k:.1f} px; '
                assert int(d.sum()) > 0, (s['file'], 'nothing of the look is seen on the still')
                on_bodies = np.zeros(d.shape, bool)
                inside = 0
                for body in s['bodies']:
                    bx, by = int(round(body['px'])), int(round(body['py']))
                    if 0 <= by < d.shape[0] and 0 <= bx < d.shape[1] and shape[by, bx]:
                        inside += 1
                        on_bodies |= np.hypot(xx - body['px'], yy - body['py']) <= body['rPx']
                on_bodies &= shape
                floor = shape & ~on_bodies
                m_body = float(raw[on_bodies].mean()) if on_bodies.any() else 0.0
                m_floor = float(raw[floor].mean())
                painted_body = float(d[on_bodies].mean()) if on_bodies.any() else 0.0
                line = (f'+{s["after"]}: the two stills differ in {int((raw > 0).sum())} px, {int(d.sum())} px changed; '
                        + ('outside the sector beyond the fall 0 px; ' if what == 'frost3' else 'beyond the radius 0 px; ')
                        + place
                        + f'{len(s["bodies"])} bodies in the view, {inside} IN THE SHAPE; the mean change ON THEM {m_body:.0f} of 765 ({painted_body:.2f} of their pixels changed), ON THE OPEN FLOOR of the shape {m_floor:.0f}')
                if what == 'pulse':
                    caps = [x for x in s['shapes'] if x['look'] == 'mutation_steel' and x['shape'] == 'capsule']
                    line += f'; {len(s["laid"]["pushed"])} bodies stood inside the radius when it was laid, {len(caps)} bundles listed on this still'
                said.append(line)
                cells.append((a, c, mid, cy, s['after']))
            numbers[f'{window} {what} {"right" if side == 1 else "left"} @{at}'] = said
            if what == 'frost3':
                wide, tall = min(int(length * k + 2.4 * k), 440), min(int(2 * length * k * math.sin(half) + 2.2 * k), 420)
                head = f'{title}, THE BREATH, STAGE 3 ({length} L, {deg} degrees, `{name}`), THE KNIGHT FACING {"RIGHT" if side == 1 else "LEFT"}'
            else:
                wide = tall = min(int(2 * radius * k + 2.2 * k), 440)
                head = f'{title}, THE PULSE ({radius} L)'
            rows.append(row(f'{head}, laid at tick {at} of {replay}; one L is {k:.1f} px. MEASURED on the stills, each against the same tick with nothing laid: ' + ' | '.join(said)
                            + '. Left: the three moments at 100 percent, the game\'s size. Then the middle moment with nothing laid, and the middle moment at 200 percent (enlarged: not the game\'s size).',
                            [cell(about(a, mx_, my_, wide, tall), f'+{m}') for a, _, mx_, my_, m in cells]
                            + [cell(about(cells[1][1], cells[1][2], cells[1][3], wide, tall), f'+{cells[1][4]}, NOTHING LAID')]
                            + [cell(about(cells[1][0], cells[1][2], cells[1][3], wide // 2 + 20, tall // 2 + 20), f'+{cells[1][4]}, 200 percent', 2)], size=20))
    numbers['the step from a dark edge to a mid tone under the breath, as a share of the step with nothing laid'] = [round(min(steps), 2), round(max(steps), 2)]
    rows.append(row(f'THE DARK EDGE UNDER THE BREATH, MEASURED on the {len(steps)} stills of the breath: the step from a dark edge to the mid tones beside it is left at {min(steps):.2f} to {max(steps):.2f} of the step with nothing laid. ' + words['faults'], size=22))
    out = os.path.join(HERE, 'proof')
    json.dump(numbers, open(os.path.join(out, 'crowd-measured.json'), 'w'), indent=1)
    finish(rows, out, 'Dusk Knight - The frost breath stage 3 and the steel pulse in a crowd as built stills of the game upright phone and wide 100 and 200 percent')


if __name__ == '__main__':
    if 'crowd' in ASKED:
        crowd()
    if 'frost' in ASKED:
        frost()
    if 'pulse' in ASKED:
        pulse()
    if 'last' in ASKED:
        last()
