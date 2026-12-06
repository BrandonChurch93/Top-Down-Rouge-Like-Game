#!/usr/bin/env python3
"""THE CROW SWEEP, ONE CROW A BODY BESIDE NINE A BODY: the sheet Brandon sees (the lead's ruling of Dec 5, 2026,
1:52 PM MT, A: "ONE sheet: a sweep of 12 and of 20 as planSweep forms it, one crow a body, BESIDE the same sweep
with nine a body, wide and upright phone at 100 percent and wide at 300, the four headings, the two hangs over
the lane").

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/body-la1-carrion-crow-swarm/cut-keys.py
     MAIN=<short sha> FLOOR_MAIN=<short sha> python3 assets-src/body-la1-carrion-crow-swarm/sweep-proof.py

NOT THE GAME'S WINDOW: no key of the crow is in a pack and no line of the game draws it. This script lays the
pictures on cuts of the game's own stills of land 1's painted floor, by the rules' own figures:
  THE PLACES of a sweep are planSweep's (src/sim/director/sweep.ts, read, not run): `columns` abreast over the
    lane's width (the card's Strike, by name), a rank every two body radii behind the head row (the Fodder's radius
    of the plan's table), the size the least and the most of `ev_stampede_size`.
  THE LANE is the game's own mark: the marks' painter's tool src/world/marks/dev/on-floor.ts (read and run, not
    written) lays a lane of the card's width by the painter's own parts at the window's px a L, at the END of its
    tell (the crossing slides inside the printed lane: game-plan/ENEMIES-behaviours.md l.117). A lane heading
    down, up or left is the same mark turned by this script.
  ONE CROW A BODY: the three keys of the strike cut from the take of the single crow (cut-keys.py), at the plan's
    drawn length of its class along the crow's own length, beak to tail; every body stands in the wingbeat at a
    share of the turn of its own by its id (src/world/bodies/clip.ts, `phased`: the id times the golden share;
    the ids here are 1 to the size, in the places' order: the game's ids are the rules').
  NINE A BODY: the approved flock (a cut of the approved sheet, passed-in/, NOT a take) on every body, at the
    plan's drawn length along its larger side, as the look's sheet laid it.
  THE HEADING (src/world/bodies/regular.ts, headingOf): right as painted, left mirrored, down and up turned a
    quarter and not mirrored. The shadow is never turned.
  THE HANG (clip.ts, levelOf): the body is drawn its lift over its ground point, up the screen; the shadow lies at
    the ground point: the game's shared shadow picture (assets-src/body-common/shadow.png) no wider than the body's
    drawn length, in the plan's shadow colour at the strength of `shot_shadow_alpha` (the lead's ruling D of the
    same mail). A body is laid after the bodies above it on the screen, its shadow just before itself.
No number of the game is typed: the windows' px a L are the stills' own; every length is read by name from
src/data or from the plan's lines; ZOOM, EDGE, PAD and the choice of the floor's place are the sheet's own layout.
"""
import importlib.util, io, json, math, os, subprocess, sys
from PIL import Image, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


L = load('look-proof')   # the plan's readers (table_row, lane_width, sweep_sizes) and the floor's (R.places)
R = L.R
NAME, REF, MAIN, FLOOR_MAIN = L.NAME, L.REF, L.MAIN, L.FLOOR_MAIN
SHOWN = ('wide', 'phoneUpright')
ZOOM = 3
EDGE = 1.0            # the floor shown round a sweep, in drawn lengths
PAD = R.PAD
WORK = 'out/work/bodies/crow-lane'
APART_SHARE = (math.sqrt(5) - 1) / 2   # clip.ts, APART_SHARE
HEADINGS = {'right': (1, 0), 'left': (-1, 0), 'down': (0, 1), 'up': (0, -1)}
LOOSE_SHARE = math.sqrt(2) - 1         # the sheet's own: a second share that never repeats, for how far a loose body is drawn off its place
TURNS = {'right': 0, 'down': 3, 'left': 2, 'up': 1}   # quarter turns of np.rot90 (against the clock) that turn a mark heading right


def setting(name):
    return json.load(open(os.path.join(ROOT, 'src/data/settings.json')))[name]['value']


def line(name):
    return json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values'][name]['value']


def lane_mark(px_l, width_l, length_l):
    """The game's lane mark heading right as what it adds to a floor (on-floor.ts): [h, w, 4] float, the share let through and the colour added."""
    os.makedirs(os.path.join(ROOT, WORK), exist_ok=True)
    ticks = os.path.join(ROOT, WORK, 'ticks.json')
    json.dump({'attacks': [{'attack': 'Crow Sweep', 'first': [{'shape': {'kind': 'capsule', 'x0': 0, 'y0': 0, 'x1': length_l, 'y1': 0, 'r': width_l / 2}}]}]}, open(ticks, 'w'))
    out = os.path.join(ROOT, WORK, f'lane-{px_l:.2f}')
    env = dict(os.environ, MARKS_TICKS=ticks, MARKS_ATTACK='Crow Sweep', MARKS_T='1', MARKS_PX=repr(px_l), MARKS_OUT=out)
    env.pop('GIT_NO_LAZY_FETCH', None)
    run = subprocess.run(['npx', 'vitest', 'run', '-c', 'src/world/marks/dev/on-floor.config.ts'], cwd=ROOT, env=env, capture_output=True, text=True)
    if run.returncode != 0:
        sys.exit(f'STOPPED, no sheet written: the marks\' tool failed: {run.stdout[-500:]} {run.stderr[-500:]}')
    meta = json.load(open(out + '.json'))
    return np.fromfile(out + '.bin', dtype=np.float32).reshape(meta['h'], meta['w'], 4), meta


def shadow_of(px_l, drawn_l):
    """The shared shadow at the size regular.ts lays it for a body of this drawn length, as an alpha at the strength of shot_shadow_alpha."""
    part = json.load(open(os.path.join(HERE, '..', 'body-common', 'part.json')))
    pic = Image.open(os.path.join(HERE, '..', 'body-common', 'shadow.png')).convert('RGBA')
    w_l = part['size']['L']
    share = min(1, drawn_l / line('enemy_contact_shadow_w_L'))
    w = max(1, round(w_l * share * px_l))
    h = max(1, round(w_l * pic.height / pic.width * share * px_l))
    a = np.asarray(pic.resize((w, h), Image.LANCZOS))[:, :, 3].astype(float) / 255 * setting('shot_shadow_alpha')
    rgb = tuple(int(line('contact_shadow_rgb')[i:i + 2], 16) for i in (1, 3, 5))
    out = np.zeros((h, w, 4), np.uint8)
    out[:, :, :3] = rgb
    out[:, :, 3] = np.rint(a * 255)
    return Image.fromarray(out, 'RGBA')


def turned(pic, heading):
    """A picture painted heading right, laid for a heading (regular.ts, headingOf)."""
    if heading == 'left':
        return pic.transpose(Image.FLIP_LEFT_RIGHT)
    if heading == 'down':
        return pic.transpose(Image.ROTATE_270)   # a quarter with the clock: the head leads down the screen
    if heading == 'up':
        return pic.transpose(Image.ROTATE_90)
    return pic


def crow_keys(px_l, drawn_l):
    """The three keys of the strike at the game's size: the canvas' middle is the body's point."""
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    length = next(iter(index['sheets'].values()))['lengthPx']
    f = drawn_l * px_l / length
    out = []
    for k in range(1, line('crow_sweep_strike_keys') + 1):
        im = Image.open(os.path.join(HERE, 'keys', f'strike-{k}.png')).convert('RGBA')
        out.append(im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS))
    return out


def sweep_cell(still, at, px_l, size, heading, lift_l, bodies, shadow, mark, width_l, r_l, drawn_l, one, loose=False):
    """One sweep on a cut of the floor with the lane under it. `bodies`: the keys of one crow (`one`) or the one flock picture.
    `loose`: THE OFFER AGAINST THE GRID (not built, the sheet's own stand-in): every body and its shadow are drawn off the
    body's place by its id, as far as its own body radius at the most (the way by the id times the golden share of a
    turn, how far by the root of the id times LOOSE_SHARE's fraction, so the bodies fill their rounds evenly)."""
    dx, dy = HEADINGS[heading]
    columns = max(1, int(width_l // (2 * r_l)))
    ranks = (size - 1) // columns + 1
    along_l = ranks * 2 * r_l + drawn_l + 2 * EDGE * drawn_l
    across_l = width_l + 2 * EDGE * drawn_l + (drawn_l if dx else 0)   # heading right or left the lift needs room over the lane
    w, h = (round(along_l * px_l), round(across_l * px_l)) if dx else (round((width_l + 2 * EDGE * drawn_l) * px_l), round((along_l + drawn_l) * px_l))
    x0, y0 = at
    floor = np.asarray(still.crop((x0, y0, x0 + w, y0 + h)).convert('RGB'), dtype=np.float32)
    # the lane's middle line: heading right or left, a row; down or up, a column
    m = np.rot90(mark, TURNS[heading])
    mh, mw = m.shape[:2]
    if dx:
        cy = h - (EDGE * drawn_l + width_l / 2) * px_l
        top, left = round(cy - mh / 2), (mw - w) // 2
        ys = slice(max(0, top), min(h, top + mh))
        floor[ys] = floor[ys] * m[ys.start - top:ys.stop - top, left:left + w, :1] + m[ys.start - top:ys.stop - top, left:left + w, 1:] * 255
    else:
        cx = w / 2
        left, top = round(cx - mw / 2), (mh - h) // 2
        xs = slice(max(0, left), min(w, left + mw))
        floor[:, xs] = floor[:, xs] * m[top:top + h, xs.start - left:xs.stop - left, :1] + m[top:top + h, xs.start - left:xs.stop - left, 1:] * 255
    out = Image.fromarray(np.uint8(np.rint(np.clip(floor, 0, 255)))).convert('RGBA')
    # the head row's place along the heading, and the bodies' ground points
    spots = []
    for i in range(size):
        across = (i % columns + 0.5) * (width_l / columns) - width_l / 2
        back = (i // columns) * 2 * r_l
        if dx:
            head = w - (EDGE * drawn_l + drawn_l / 2) * px_l if dx > 0 else (EDGE * drawn_l + drawn_l / 2) * px_l
            gx, gy = head - dx * back * px_l, cy + dx * across * px_l
        else:
            head = h - (EDGE * drawn_l + drawn_l / 2) * px_l if dy > 0 else (EDGE * drawn_l + drawn_l / 2) * px_l + drawn_l * px_l
            gx, gy = cx - dy * across * px_l, head - dy * back * px_l
        if loose:
            turn, far = 2 * math.pi * ((i + 1) * APART_SHARE % 1), r_l * math.sqrt((i + 1) * LOOSE_SHARE % 1) * px_l
            gx, gy = gx + far * math.cos(turn), gy + far * math.sin(turn)
        spots.append((gy, gx, i + 1))
    for gy, gx, body_id in sorted(spots):
        out.alpha_composite(shadow, (round(gx - shadow.width / 2), round(gy - shadow.height / 2)))
        key = bodies[int(((body_id * APART_SHARE) % 1) * len(bodies))] if one else bodies[0]
        pic = turned(key, heading)
        px, py = round(gx - pic.width / 2), round(gy - lift_l * px_l - pic.height / 2)
        if px < 0 or py < 0 or px + pic.width > w or py + pic.height > h:
            sys.exit(f'STOPPED, no sheet written: a body of the sweep of {size} heading {heading} does not fit its cell of {w}x{h} px')
        out.alpha_composite(pic, (px, py))
    return out.convert('RGB'), columns, ranks


def main():
    stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, L.STILLS)))['stills']}
    drawn_l, r_l, width_l = L.table_row('Drawn length (L)'), L.table_row('Body radius (L)'), L.lane_width()
    small, large = L.sweep_sizes()
    columns = max(1, int(width_l // (2 * r_l)))
    longest = ((large - 1) // columns + 1) * 2 * r_l + 2 * drawn_l + 2 * EDGE * drawn_l
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    font, head = ImageFont.load_default(size=11), ImageFont.load_default(size=18)
    play = load('../body-la1-siege-sapper/play-proof')
    captioned, titled, stack = play.captioned, play.titled, play.stack
    parts, said, measures = {'100': [], '300': []}, [], {}
    for w in SHOWN:
        st = stills[w]
        px_l, zoom = st['pxPerL'], st['zoom']
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        mark, meta = lane_mark(px_l, width_l, longest + 2)
        side = int(np.ceil(longest * px_l)) + 1
        found, _ = R.places(still, side, px_l)
        if found['palest'][1:] == found['darkest'][1:]:
            sys.exit(f'STOPPED, no sheet written: {w}: the palest place and the darkest are one')
        keys = crow_keys(px_l, drawn_l)
        boxes = [k.getbbox() for k in keys]
        flock, got = S.at_length(approved, drawn_l * px_l, approved.height > approved.width, tuple(int(v) for v in np.asarray(still).reshape(-1, 3).mean(axis=0)), f'{NAME}, {w}')
        shadow = shadow_of(px_l, drawn_l)
        measures[w] = {'pxPerL': px_l, 'zoom': zoom, 'planPx': round(drawn_l * px_l, 1), 'crowKeysPx': [[b[2] - b[0], b[3] - b[1]] for b in boxes], 'flockPx': [flock.width, flock.height],
                       'shadowPx': [shadow.width, shadow.height], 'lane': {k: meta[k] for k in ('lengthL', 'radiusL', 'parts', 't', 'look', 'edge')}, 'floor': {p: {'atPx': list(v[1:]), 'luminance': v[0]} for p, v in found.items()}}
        said.append(f'{S.WINDOWS[w]} ({px_l:.2f} px a L, zoom {zoom:.2f}): the plan\'s length {drawn_l * px_l:.1f} px; the crow\'s three keys, length x span: {", ".join(f"{b[2] - b[0]}x{b[3] - b[1]}" for b in boxes)} px; the approved flock {flock.width}x{flock.height} px; the shadow {shadow.width}x{shadow.height} px')

        def cell(size, heading, lift, one, place, loose=False):
            return sweep_cell(still, found[place][1:], px_l, size, heading, lift, keys if one else [flock], shadow, mark, width_l, r_l, drawn_l, one, loose)

        # 1. one crow a body beside nine a body, both sizes
        row, big = [], []
        for size in (small, large):
            a, cols, ranks = cell(size, 'right', drawn_l, True, 'darkest')
            b, _, _ = cell(size, 'right', drawn_l, False, 'darkest')
            if S and (np.asarray(a) == np.asarray(b)).all():
                sys.exit(f'STOPPED, no sheet written: {w}: the sweep of {size} with one crow a body and with nine a body are one picture')
            measures[w][f'sweep{size}'] = {'columns': cols, 'ranks': ranks, 'cellPx': list(a.size)}
            row += [captioned(a, [f'{size} bodies, ONE CROW A BODY', f'{cols} abreast, {ranks} ranks'], font), captioned(b, [f'{size} bodies, NINE A BODY', 'the approved flock on each'], font)]
            if w == 'wide':
                big.append(titled(R.row_of([captioned(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), [t], ImageFont.load_default(size=22)) for c, t in ((a, f'{size} bodies, ONE CROW A BODY'), (b, f'{size} bodies, NINE A BODY (the approved flock on each)'))]),
                                  f'WIDE at {ZOOM}00 percent, nearest pixel. THE SWEEP OF {size}, heading right over its lane, on the darkest place of the floor', ImageFont.load_default(size=26)))
        parts['100'].append(titled(R.row_of(row), f'{S.WINDOWS[w].upper()} at 100 percent, {px_l:.2f} px a L. THE SWEEP as the rules form it, heading right over its lane, hung its drawn length: ONE CROW A BODY beside NINE A BODY, on the darkest place of the floor', head))
        parts['300'] += big
        # 1b. the offer against the grid: the same sweeps, every body drawn off its place by its id
        row, big = [], []
        for size in (small, large):
            a = cell(size, 'right', drawn_l, True, 'darkest')[0]
            b = cell(size, 'right', drawn_l, True, 'darkest', True)[0]
            if (np.asarray(a) == np.asarray(b)).all():
                sys.exit(f'STOPPED, no sheet written: {w}: the sweep of {size} in its ranks and drawn loose are one picture')
            row += [captioned(a, [f'{size} bodies, IN THEIR RANKS', 'as the rules place them'], font), captioned(b, [f'{size} bodies, DRAWN LOOSE', 'off its place by its id'], font)]
            if w == 'wide':
                big.append(titled(R.row_of([captioned(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), [t], ImageFont.load_default(size=22)) for c, t in ((a, f'{size} bodies, IN THEIR RANKS'), (b, f'{size} bodies, DRAWN LOOSE (the offer)'))]),
                                  f'WIDE at {ZOOM}00 percent, nearest pixel. THE OFFER AGAINST THE GRID, the sweep of {size}: in its ranks beside drawn loose', ImageFont.load_default(size=26)))
        parts['100'].append(titled(R.row_of(row), f'{S.WINDOWS[w].upper()} at 100 percent. THE OFFER AGAINST THE GRID (not built): one crow a body IN ITS RANKS beside DRAWN LOOSE, each body and its shadow off its place by its id, a body radius at the most', head))
        parts['300'] += big
        if w != 'wide':
            continue
        # 2. the four headings
        cells = {hd: cell(small, hd, drawn_l, True, 'palest')[0] for hd in HEADINGS}
        names = list(cells)
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                if cells[a].size == cells[b].size and (np.asarray(cells[a]) == np.asarray(cells[b])).all():
                    sys.exit(f'STOPPED, no sheet written: the sweeps heading {a} and {b} are one picture')
        words = {'right': 'RIGHT: as painted', 'left': 'LEFT: mirrored', 'down': 'DOWN: turned a quarter', 'up': 'UP: turned a quarter'}
        parts['100'].append(titled(R.row_of([captioned(c, [words[hd], 'the shadow not turned'], font) for hd, c in cells.items()]),
                                   f'WIDE at 100 percent. THE FOUR HEADINGS of a sweep of {small}, one crow a body, on the palest place of the floor', head))
        parts['300'].append(titled(R.row_of([captioned(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), [words[hd], 'the shadow not turned'], ImageFont.load_default(size=22)) for hd, c in cells.items()]),
                                   f'WIDE at {ZOOM}00 percent, nearest pixel. THE FOUR HEADINGS of a sweep of {small}, one crow a body, on the palest place of the floor', ImageFont.load_default(size=26)))
        # 3. the two hangs
        hangs = [(hd, lift, cell(small, hd, lift, True, 'palest')[0]) for hd in ('right', 'down') for lift in (drawn_l, drawn_l / 2)]
        for (h1, l1, c1), (h2, l2, c2) in zip(hangs[::2], hangs[1::2]):
            if (np.asarray(c1) == np.asarray(c2)).all():
                sys.exit(f'STOPPED, no sheet written: heading {h1}, the two hangs are one picture')
        hang_words = [(f'heading {hd.upper()}', 'HUNG ITS DRAWN LENGTH' if lift == drawn_l else 'HUNG HALF OF IT', f'{lift * px_l:.1f} px over its shadow') for hd, lift, _ in hangs]
        parts['100'].append(titled(R.row_of([captioned(c, list(t), font) for (_, _, c), t in zip(hangs, hang_words)]),
                                   f'WIDE at 100 percent. THE TWO HANGS over the lane, a sweep of {small}, one crow a body, heading right and heading down, on the palest place of the floor', head))
        parts['300'].append(titled(R.row_of([captioned(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), list(t), ImageFont.load_default(size=22)) for (_, _, c), t in zip(hangs, hang_words)]),
                                   f'WIDE at {ZOOM}00 percent, nearest pixel. THE TWO HANGS over the lane, a sweep of {small}, heading right and heading down', ImageFont.load_default(size=26)))
    takes = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['sheets']
    common = [
        'WHAT IS ASKED OF BRANDON: one crow a body (left of each pair), or nine crows a body as the approved picture has them (right of each pair). The rules are the same in both: 12 to 20 bodies cross in ranks, and the band alone hurts.',
        f'NOT THE GAME\'S WINDOW: no key of the crow is packed and no line of the game draws it yet. LAID BY THIS SCRIPT on cuts of the game\'s own stills of land 1\'s painted floor (seed 20261202, the run\'s first tick; floor of main {FLOOR_MAIN}), by the rules\' own figures: the places are planSweep\'s (src/sim/director/sweep.ts: {columns} abreast over the lane\'s {width_l} L, a rank every two body radii of {r_l} L), the sizes the least and the most of ev_stampede_size ({small}, {large}).',
        'THE LANE IS THE GAME\'S OWN MARK: the marks\' painter\'s parts for a lane of the card\'s width at the end of its tell (src/world/marks/dev/on-floor.ts), turned by the sheet for the other headings. The lane on the sheet is cut at the cell\'s edges; in the game it crosses the whole view.',
        f'ONE CROW A BODY: the three keys of the strike (burst, flat, upsweep) cut from ONE take of the single crow ({", ".join(takes)}), each at the plan\'s drawn length of a Fodder body, {drawn_l} L, beak to tail (a pick: the plan\'s table gives the class one length and says no side of it). Every body stands in the wingbeat at a share of the turn of its own by its id, so the wings do not beat as one. NINE A BODY: the approved {REF} (a cut of the approved sheet, NOT a take) on every body, {drawn_l} L along its larger side.',
        'THE HEADING is laid by code: right as painted, left mirrored, down and up turned a quarter. THE SHADOW is laid by code at the body\'s ground point, never turned, in the plan\'s shadow colour at the strength of shot_shadow_alpha. THE HANG is how far over its shadow a body is drawn: its drawn length (as the Rookery Gargoyle), or half of it.',
        f'WHAT A FRESH EYE WOULD FAULT. ONE CROW A BODY: the rules place the bodies {2 * r_l:g} L apart along the way and {width_l / columns:.3f} L across, and a crow is {drawn_l} L long and wider than that across its open wings, so the crows lie over each other and the sweep reads as a grid, beak on tail. Hung its drawn length, the far rank is drawn over the lane\'s edge, off the band that hurts. NINE A BODY: at the game\'s size no crow reads; the sweep is dark bars.',
        'THE OFFER AGAINST THE GRID (the painter\'s, NOT BUILT, asked of the lead): every body and its shadow drawn off the body\'s place by its id, a body radius at the most. No rule changes: the band alone hurts, a body\'s own place hurts nobody.',
        'MEASURED: ' + '. '.join(said) + '. Before a sheet was written: each pair of one crow and nine a body differs, each pair in its ranks and drawn loose differs, the four headings differ, the two hangs differ.',
        f'THE CROW\'S KEYS are generated working pictures, NOT APPROVED (assets-src/body-la1-carrion-crow-swarm/RECIPE.md says each take\'s model). Made on main {MAIN}.',
        L.STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} sweep, one crow a body beside nine a body, the four headings and the two hangs over its lane (main {MAIN}, floor of {FLOOR_MAIN})'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))

    def fits(rows):
        buf = io.BytesIO()
        S.legend(stack(rows), 'x' * 240, common).save(buf, 'JPEG', quality=92)
        return buf.tell() <= S.LIMIT * 0.97

    sheets = []
    for rows, where in ((parts['100'], 'at 100 percent'), (parts['300'], f'wide at {ZOOM}00 percent')):
        held = []
        for r in rows:
            if held and not fits(held + [r]):
                sheets.append((held, where))
                held = []
            held.append(r)
        sheets.append((held, where))
    names = []
    for n, (rows, where) in enumerate(sheets):
        sheet = S.legend(stack(rows), f'{NAME}: THE CROW SWEEP, ONE CROW A BODY BESIDE NINE A BODY, at the game\'s size on land 1\'s painted floor over its Stampede lane; the four headings; the two hangs; {where} (part {n + 1} of {len(sheets)}; each row is named over it)', common)
        name = f'{stem}, part {n + 1} of {len(sheets)}, {where} - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(folder, name))
        names.append({'sheet': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    json.dump({'tree': S.tree(), 'drawnL': drawn_l, 'radiusL': r_l, 'laneWidthL': width_l, 'sizes': [small, large], 'windows': measures, 'sheets': names},
              open(os.path.join(folder, 'sweep-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
