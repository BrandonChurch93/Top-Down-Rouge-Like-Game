#!/usr/bin/env python3
"""THE RUNE STONES ON A SHEET, BEFORE THE BUILD: the plan's words, the plan's picture, and a draft laid BY THIS
SCRIPT on bare stills of the dev page (the lead's order of Dec 6, 2026, 12:30 AM MT: "Each on a sheet first
with your faults and pick, then built red first, on the computer and the upright phone at the closer view";
2:37 AM MT: "build the draft on the item's own icon picture cut for the stone and the bell's kept pieces for
the flash; one bound, the ruling of tonight: a picture is never drawn larger than its file, so say in the
sheet's first line the stone's drawn size in pixels in each of the four windows beside the cut's own size").

  DK_MAIN=<main's first eight> python3 -u assets-src/fx-stone/sheet.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/stone_look (to be looked at before the faults are written)

THE DRAFT IS NOT THE GAME'S PAINTER. Each picture is laid by this script as the game's sink lays one (a place,
a size, a turn, a strength, a tint, as paint or as light) with Pillow's own resampling; the game's sampling of
its packed sheet may be softer. The stones' paths are the SHEET'S OWN walk by the plan's words (the speed, the
fan, the hit radius, the bounce's reach and the box, each read from src/data by name), on the bodies the still
itself lists: not the rules' flight. The build reads the rules' shapes.

THE SCRIPT PROVES BEFORE IT WRITES: every still differs from the bare still it was laid on; every two of a row
differ; the stone's drawn size and place are MEASURED on the drawn picture (the pixels that differ from the
bare still when the stone alone is laid), never read from what was asked of the lay.
"""
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402  the helpers of the Pyre's sheet: the fonts, the sheet's frame, the cap, the line every sheet carries

S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
ROOT = S.ROOT
WORK = S.WORK
# the plan's words, by file and line: the script reads each line and dies if the words it quotes are not on it
S.WORDS = [
    ('game-plan/GAME-PLAN-catalogue.md', 22, 'Chipped stones with bright storm runes.'),
    ('game-plan/BALANCE-weapons.md', 703, 'Stones launch along the facing in a tight fan, then bounce off foes and off the edges of a fixed 10.0 x 10.0 L box centred on the knight'),
    ('game-plan/BALANCE-weapons.md', 136, 'Stones leave at 0.12 s on the facing: 1 stone at 0 deg; 2 at plus and minus 6 deg; 3 at 0 and plus and minus 10 deg.'),
    ('game-plan/BALANCE-weapons.md', 716, 'stone hit radius; Area scales it'),
    ('game-plan/sound/cues.tsv', 61, 'Fist-sized carved stones flung from the hand: a short gritty scrape, a low whoosh, and a faint prickle of static riding on them'),
    ('references/drafts/round-3/prompts/WE3_t1.txt', 0, 'Two flat slate stones skip low from the saddle, each turning on a different sharp ricochet within two horse-lengths. A white-blue flash marks the corner of each bounce, with a fine violet-indigo tick showing the new direction. Keep the connecting traces short and broken so the two paths read as zigzags, not a net across enemies or drops.'),
]
PARENT = 'references/drafts/round-3/clean/Rouge lite Game - Round 3 WE3 - Clean - 1672x941.png'

# THE DRAFT'S PICKS (looks, none a number of the game; every size, speed and time of the game is read by name below)
RANK = 2            # the first rank that throws two stones (w_runestones_count), as the plan's picture shows two
SPIN = 1.5          # turns a second: a skipped stone spins flat
TRACE_L = 1.0       # the trace behind a stone, in L ("Keep the connecting traces short and broken")
TRACE_THIN = 0.5    # the bolt's width, as a share of its own shape at that length
FLASH_OF_STONE = 1.0   # the flash's radius (the bell's strike, its radius of the pack) as a multiple of the stone's hit radius
FLASH_TICKS = 6     # ticks a flash stands, falling and drawing in
TICK_L = 0.7        # the violet-indigo tick along the new way, in L
VIOLET = (150, 96, 255)   # violet-indigo, by eye from the ticks of the plan's picture
LIFT = 0.5          # the stone flies at this share of the height a shot flies at (shot_flight_height_L): "skip low"
SHADOW = 0.32       # the strength of the stone's own shape as its shadow on the ground
SHADOW_FLAT = 0.55  # the shadow's height as a share of the stone's
WINDOWS4 = [('wide', 'computer', 'pyreb_w_ebare'), ('ipad', 'iPad', 'stone_i_bare'), ('phoneUpright', 'upright phone', 'pyreb_p_ebare'), ('phoneSideways', 'sideways phone', 'stone_s_bare')]


def bare_of(window, folder):
    j = json.loads((WORK / folder / f'keys-{window}-bare.json').read_text())
    s = j['stills'][0]
    return s, np.array(Image.open(WORK / folder / Path(s['file']).name).convert('RGB')), (j.get('rideAs') or '').split(', cap row')[0]


def lay(base, piece, anchor, x, y, sx, sy, rot=0.0, alpha=1.0, tint=None, add=False):
    """Lays `piece` (RGBA) on `base` (float RGB) as the game's sink lays a picture: `anchor` (px of the piece) on (x, y),
    sx by sy px, turned by `rot` (clockwise on the screen), at strength `alpha`, tinted, as paint or as light."""
    w, h = max(1, round(sx)), max(1, round(sy))
    if w > piece.width or h > piece.height:
        S.die(f'a picture is drawn larger than its file: {w}x{h} of {piece.width}x{piece.height}')
    im = piece.resize((w, h), Image.LANCZOS)
    ax, ay = anchor[0] * w / piece.width, anchor[1] * h / piece.height
    R = int(math.ceil(max(math.hypot(ax, ay), math.hypot(w - ax, ay), math.hypot(ax, h - ay), math.hypot(w - ax, h - ay)))) + 2
    sq = Image.new('RGBA', (2 * R, 2 * R), (0, 0, 0, 0))
    # the anchor on the square's middle, its share of a pixel kept by the place asked
    ox, oy = R - ax, R - ay
    fx, fy = x - R, y - R
    ix, iy = int(math.floor(fx)), int(math.floor(fy))
    sq.alpha_composite(im, (int(round(ox + (fx - ix))), int(round(oy + (fy - iy)))))
    if rot:
        cx, cy = R + (fx - ix), R + (fy - iy)
        sq = sq.rotate(-math.degrees(rot), resample=Image.BICUBIC, center=(cx, cy))
    a = np.asarray(sq, dtype=np.float64)
    rgb, al = a[:, :, :3], a[:, :, 3:4] / 255.0 * alpha
    if tint is not None:
        rgb = rgb * (np.array(tint, dtype=np.float64) / 255.0)
    H, W = base.shape[:2]
    x0, y0, x1, y1 = max(ix, 0), max(iy, 0), min(ix + 2 * R, W), min(iy + 2 * R, H)
    if x1 <= x0 or y1 <= y0:
        return
    src = (slice(y0 - iy, y1 - iy), slice(x0 - ix, x1 - ix))
    dst = (slice(y0, y1), slice(x0, x1))
    if add:
        base[dst] = base[dst] + rgb[src] * al[src]
    else:
        base[dst] = base[dst] * (1 - al[src]) + rgb[src] * al[src]


def walk(still, k, speed, radius, reach, box, hz, bounces, half_fan, ticks):
    """THE SHEET'S OWN WALK of two stones by the plan's words, on the bodies the still lists (px): each tick's place and way,
    and the corners (tick, place, new way). Not the rules' flight."""
    r = still['rider']
    bodies = [(b['px'], b['py'], b['rPx']) for b in still['bodies']]
    facing = math.pi if r['facing'] < 0 else 0.0
    out = []
    for sign in (1, -1):
        way = facing + sign * math.radians(half_fan)
        x, y = r['px'], r['py']
        hit, left, path, corners = set(), bounces, [], []
        for t in range(ticks):
            x += math.cos(way) * speed / hz * k
            y += math.sin(way) * speed / hz * k
            # the box's edges, round the knight where the stones left him: free and unlimited
            for axis, (p, c) in enumerate(((x, r['px']), (y, r['py']))):
                if abs(p - c) > box / 2 * k:
                    way = math.pi - way if axis == 0 else -way
                    corners.append((t, x, y, way, 'edge'))
            for i, (bx, by, br) in enumerate(bodies):
                if i in hit or left < 0 or math.hypot(bx - x, by - y) > br + radius * k:
                    continue
                hit.add(i)
                near = sorted((math.hypot(ox - bx, oy - by), j) for j, (ox, oy, _) in enumerate(bodies) if j not in hit and math.hypot(ox - bx, oy - by) <= reach * k)
                if near and left > 0:
                    way = math.atan2(bodies[near[0][1]][1] - y, bodies[near[0][1]][0] - x)
                    corners.append((t, x, y, way, 'foe'))
                left -= 1
                break
            path.append((x, y, way))
        out.append((path, corners))
    return out


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    words = S.plan_words()
    hz = S.setting('sim_step_hz')
    radius = S.setting('w_runestones_radius_L')
    speed = S.setting('w_runestones_speed_L_s')[RANK - 1]
    count = S.setting('w_runestones_count')[RANK - 1]
    half_fan = S.setting('w_runestones_fan_deg')[count - 1]
    reach = S.setting('w_runestones_bounce_reach_L')
    box = S.setting('w_runestones_box_L')
    bounces = S.setting('w_runestones_bounces')[RANK - 1]
    life = round(S.setting('w_runestones_life_s') * hz)
    lift_l = S.setting('shot_flight_height_L') * LIFT
    area_cap = S.setting('area_mult_cap')
    zooms = S.setting('field_zoom_start_choices')
    bell_r_px = json.loads((ROOT / 'assets-src/fx-bell/part.json').read_text())['size']['px']
    if count != 2:
        S.die(f'rank {RANK} throws {count} stones: the draft is of two')

    index = json.loads((HERE / 'pieces/index.json').read_text())
    stone = Image.open(HERE / 'pieces/stone.png').convert('RGBA')
    stone_mid = (index['middle'][0] * stone.width, index['middle'][1] * stone.height)
    bolt = Image.open(ROOT / 'assets-src/fx-bell/pieces/bolt.png').convert('RGBA')
    strike = Image.open(ROOT / 'assets-src/fx-bell/pieces/strike.png').convert('RGBA')
    bb = bolt.getbbox()
    bolt_c, bolt_foot = bolt.crop(bb), (bolt.width / 2 - bb[0], bolt.height / 2 - bb[1])
    sb = strike.getbbox()
    strike_c, strike_mid = strike.crop(sb), (strike.width / 2 - sb[0], strike.height / 2 - sb[1])
    shadow = stone.copy()

    def stone_px(k, r_l=radius):
        s = r_l * k / index['roundRadiusPx']
        return stone.width * s, stone.height * s

    measures, rows, sizes = [], [], []
    # THE FIRST LINE'S NUMBERS: the stone's drawn size in each of the four windows, beside the cut's own
    close = {}
    for window, name, folder in WINDOWS4:
        s, a, _ = bare_of(window, folder)
        k = s['rider']['pxPerL']
        sx, sy = stone_px(k)
        # MEASURED on the drawn picture: the stone alone laid on the bare still, upright, at the knight's place lifted clear of him
        px, py = s['rider']['px'], s['rider']['py'] - 3 * k
        f = a.astype(np.float64)
        lay(f, stone, stone_mid, px, py, sx, sy)
        d = np.any(np.clip(np.round(f), 0, 255).astype(np.uint8) != a, axis=2)
        ys, xs = np.nonzero(d)
        if not len(xs):
            S.die(f'{window}: the stone laid changes no pixel')
        solid = np.abs(np.clip(np.round(f), 0, 255) - a).sum(axis=2) > 0
        wgt = solid.astype(np.float64)
        got = {'window': window, 'width': s['width'], 'height': s['height'], 'pxPerL': k, 'askedPx': [round(sx, 1), round(sy, 1)],
               'drawnPx': [int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)],
               # the middle of the drawn box against the place asked (0 wanted; the stone's own middle is the box's within a pixel)
               'offPx': [round((xs.max() + xs.min() + 1) / 2 - (px - stone_mid[0] * sx / stone.width + sx / 2), 2), round((ys.max() + ys.min() + 1) / 2 - (py - stone_mid[1] * sy / stone.height + sy / 2), 2)],
               'movedPx': int(wgt.sum()),
               # the largest the game can draw it in this window: the closest start view and the cap of Area
               'largestPx': [round(v * (zooms[1] / min(zooms)) * area_cap, 1) for v in (sx, sy)]}
        if abs(got['drawnPx'][0] - sx) > 2 or abs(got['drawnPx'][1] - sy) > 2 or max(abs(v) for v in got['offPx']) > 1:
            S.die(f'{window}: the stone as drawn is not the size or at the place asked: {got}')
        if got['largestPx'][0] > stone.width or got['largestPx'][1] > stone.height:
            S.die(f'{window}: the stone at its largest is drawn larger than its file: {got}')
        sizes.append((name, got))
        measures.append(got)
        c = np.clip(np.round(f), 0, 255).astype(np.uint8)
        x0, y0 = int(px - 60), int(py - 60)
        close[name] = c[y0:y0 + 120, x0:x0 + 120]

    # ROW 1: the plan's picture, the cut at its own size, the stone as drawn in the four windows (each pixel 3 by 3)
    parent = Image.open(__import__('io').BytesIO(S.git_show(PARENT))).convert('RGBA')
    quarter = parent.crop((parent.width // 2, parent.height // 2, parent.width, parent.height))
    first = [('THE PLAN\'S PICTURE WE3-4 (a draft of round 3 under references/drafts, not approved), its own size: two flat stones, a white-blue zigzag trace behind each, a white-blue flash with violet ticks at the bounce. Its runes are gold; the catalogue\'s words say storm runes.', S.on_grey(quarter)),
             (f'THE CUT (assets-src/fx-stone/cut.py: the weapon\'s own icon, the box of the items\' recipe), its own size {stone.width}x{stone.height} px; the circle of its painted area has a radius of {index["roundRadiusPx"]} px, which the draft lays to the hit radius of the data. No pixel scaled.', S.on_grey(stone))]
    for name, got in sizes:
        c = close[name]
        first.append((f'{name.upper()} {got["width"]}x{got["height"]} at the closer view: drawn {got["drawnPx"][0]}x{got["drawnPx"][1]} px (MEASURED on the picture; 3 by 3 here).', np.asarray(Image.fromarray(c).resize((360, 360), Image.NEAREST))))
    rows.append(('THE PLAN\'S PICTURE, THE CUT AND THE STONE AS DRAWN IN THE FOUR WINDOWS', first))

    def draw(a, k, paths, t, lifted=True, trace=True, flash=True, spin=True):
        f = a.astype(np.float64)
        lift = lift_l * k if lifted else 0.0
        sx, sy = stone_px(k)
        for n, (path, corners) in enumerate(paths):
            if t >= len(path):
                continue
            x, y, way = path[t]
            if lifted:
                lay(f, shadow, stone_mid, x, y, sx, sy * SHADOW_FLAT, 0.0, SHADOW, tint=(0, 0, 0))
            if trace:
                # behind the stone, back along its way; cut short at the corner it left last
                since = min([t - c[0] for c in corners if c[0] <= t] + [t + 1])
                length = min(TRACE_L * k, since * speed / hz * k)
                if length > 6:
                    bw = bolt_c.width * length / bolt_c.height * TRACE_THIN
                    for add, al in ((False, 0.75), (True, 0.5)):
                        lay(f, bolt_c, bolt_foot, x, y - lift, bw, length, way - math.pi / 2, al, add=add)
            turn = (SPIN * 2 * math.pi * t / hz + n * 2.1) if spin else 0.0
            lay(f, stone, stone_mid, x, y - lift, sx, sy, turn)
        if flash:
            for path, corners in paths:
                for ct, cx, cy, way, _ in corners:
                    age = t - ct
                    if age < 0 or age >= FLASH_TICKS:
                        continue
                    left = 1 - age / FLASH_TICKS
                    fr = FLASH_OF_STONE * radius * k * (1 - 0.4 * age / FLASH_TICKS)
                    fs = fr / bell_r_px
                    for add, al in ((False, 0.9 * left ** 3), (True, 0.7 * left)):  # the paint goes first, the light last: the paint alone greys the ground
                        lay(f, strike_c, strike_mid, cx, cy - lift, strike_c.width * fs, strike_c.height * fs, 0.6 * (ct % 7), al, add=add)
                    tl = TICK_L * k
                    lay(f, bolt_c, bolt_foot, cx + math.cos(way) * tl, cy - lift + math.sin(way) * tl, bolt_c.width * tl / bolt_c.height * 0.45, tl, way - math.pi / 2, 0.95 * left ** 0.5, tint=VIOLET)
        return np.clip(np.round(f), 0, 255).astype(np.uint8)

    starts = {}
    for window, name, folder in (WINDOWS4[0], WINDOWS4[2]):
        starts[window] = len(rows)
        s, a, ride = bare_of(window, folder)
        k = s['rider']['pxPerL']
        r = s['rider']
        paths = walk(s, k, speed, radius, reach, box, hz, bounces, half_fan, life)
        every = sorted(c for _, cs in paths for c in cs)
        # the corners inside the window: on the upright phone the box's side edges lie outside the picture
        corners = [c for c in every if 20 < c[1] < s['width'] - 20 and 20 < c[2] < s['height'] - 20]
        out_ticks = [sum(1 for (x, y, _) in path if not (0 <= x < s['width'] and 0 <= y < s['height'])) for path, _ in paths]
        measures.append({'window': window, 'corners': len(every), 'cornersInTheWindow': len(corners), 'ticksOutOfTheWindow': out_ticks, 'lifeTicks': life,
                         'cornersAt': [[c[0], round(c[1]), round(c[2]), c[4]] for c in every]})
        if not corners:
            S.die(f'{window}: the walk meets no corner inside the window: {every}')
        first_c = corners[0]
        moments = [(6, 'just thrown, the two stones in their fan'), (24, 'in flight, the traces whole'),
                   (first_c[0] + 1, f'the tick after the first corner inside the window ({"a foe" if first_c[4] == "foe" else "the box\'s edge"}): the flash whole, the tick along the new way'),
                   (first_c[0] + 4, 'three ticks on: the flash drawing in, a new trace begun')]
        said = (f'{name.upper()} {s["width"]}x{s["height"]}, the closer view (the start value {zooms[1]} of field_zoom_start_choices), {k:.1f} px a L STATED by the page; {ride}, tick {s["tick"]}; rank {RANK}: {count} stones at plus and minus {half_fan} deg '
                f'(w_runestones_fan_deg), {speed} L/s (w_runestones_speed_L_s), hit radius {radius} L (w_runestones_radius_L), lifted {lift_l} L ({LIFT} of shot_flight_height_L)')
        half_w, half_h = (640, 330) if window == 'wide' else (560, 420)

        def piece(img, cx, cy, hw, hh, big=1):
            x0, y0 = int(max(min(cx - hw, img.shape[1] - 2 * hw), 0)), int(max(min(cy - hh, img.shape[0] - 2 * hh), 0))
            c = img[y0:y0 + 2 * hh, x0:x0 + 2 * hw]
            return c if big == 1 else np.asarray(Image.fromarray(c).resize((c.shape[1] * big, c.shape[0] * big), Image.NEAREST))

        whole, near = [], []
        for t, what in moments:
            img = draw(a, k, paths, t)
            moved = int(np.any(img != a, axis=2).sum())
            if moved == 0:
                S.die(f'{window} tick {t}: the draft changes no pixel of the bare still')
            measures.append({'window': window, 'tick': t, 'what': what, 'movedPx': moved})
            mx = (paths[0][0][t][0] + paths[1][0][t][0]) / 2
            my = (paths[0][0][t][1] + paths[1][0][t][1]) / 2
            whole.append((f'{t} ticks after the throw: {what}. {moved} px differ from the bare still.', piece(img, (mx + r['px']) / 2, (my + r['py']) / 2, half_w // 2 + 60, half_h // 2 + 40)))
            fx, fy = (first_c[1], first_c[2]) if t > 24 else (paths[0][0][t][0] - 30 * math.cos(paths[0][0][t][2]), paths[0][0][t][1])
            near.append((f'{t} ticks: 3 by 3.', piece(img, fx, fy - lift_l * k, 75, 60, 3)))
        S.differ(whole, window)
        S.differ(near, window)
        rows.append((f'THE DRAFT, FOUR MOMENTS OF ONE THROW, 100 percent. {said}', whole))
        rows.append((f'{name.upper()}: THE SAME FOUR MOMENTS at the stone and the first corner, each pixel of the picture 3 by 3 (no smoothing)', near))
        # what the scene gives a painter today, and what the draft asks more
        t = first_c[0] + 1
        cx, cy = first_c[1], first_c[2] - lift_l * k
        opts = [('WHAT A PAINTER CAN DRAW TODAY: the rules\' circle says a place and a size and no way, and the scene lists nothing on a bounce: the stone alone, on the ground.', draw(a, k, paths, t, lifted=False, trace=False, flash=False)),
                (f'LIFTED {lift_l} L ({LIFT} of the height a shot flies at) with its own shape as a shadow on the ground: no ask.', draw(a, k, paths, t, trace=False, flash=False)),
                ('WITH THE TRACE: needs the way of the stone\'s last move from the scene (asked).', draw(a, k, paths, t, flash=False)),
                ('WITH THE FLASH AND THE TICK: needs an item of the scene on the rules\' beat `bounce` (asked). THE DRAFT.', draw(a, k, paths, t))]
        opts = [(c, piece(img, cx, cy + 20, 110, 80, 3)) for c, img in opts]
        S.differ(opts, window)
        # the lift, MEASURED on the two stills: the stone alone on the ground and lifted, the upper edge of what differs from the bare still
        g = draw(a, k, paths, t, lifted=False, trace=False, flash=False, spin=False)
        up = draw(a, k, paths, t, trace=False, flash=False, spin=False)
        x, y, _ = paths[0][0][t]
        win = (slice(int(y - 1.2 * k), int(y + 0.6 * k)), slice(int(x - 0.5 * k), int(x + 0.5 * k)))
        top = lambda img: int(np.nonzero(np.any(img[win] != a[win], axis=2).any(axis=1))[0].min())
        lifted_px = top(g) - top(up)
        if abs(lifted_px - lift_l * k) > 1.5:
            S.die(f'{window}: the lift drawn is {lifted_px} px where {lift_l * k:.1f} were asked')
        measures.append({'window': window, 'liftDrawnPx': lifted_px, 'liftAskedPx': round(lift_l * k, 1)})
        rows.append((f'{name.upper()}: WHAT THE DRAFT ASKS, STEP BY STEP, the tick after the first corner, 3 by 3. MEASURED on the stills: the lifted stone\'s upper edge stands {lifted_px} px above the grounded one\'s ({lift_l * k:.1f} asked).', opts))
        if window == 'wide':
            sx, sy = stone_px(k)
            turns = []
            for i in range(8):
                f = np.full((90, 90, 3), S.GREY, dtype=np.float64)
                f[:] = a[int(r['py']) - 300:int(r['py']) - 210, int(r['px']) - 45:int(r['px']) + 45]
                lay(f, stone, stone_mid, 45, 45, sx, sy, i * math.pi / 4)
                turns.append((f'{i * 45} deg', np.asarray(Image.fromarray(np.clip(np.round(f), 0, 255).astype(np.uint8)).resize((270, 270), Image.NEAREST))))
            S.differ(turns, 'turns')
            rows.append((f'{name.upper()}: THE STONE\'S TURN ({SPIN} turns a second, {hz / SPIN / 8:.0f} ticks an eighth), 3 by 3: the picture is turned whole, its lit edge with it', turns))

    if S.LOOK:
        out = Path('/tmp/lvl/stone_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:200])
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'  row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c[:230]}')
        print(json.dumps(sizes))
        return
    faults_file = HERE / 'faults' / 'sheet.txt'
    if not faults_file.exists():
        S.die('faults/sheet.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    head = [f'THE STONE\'S DRAWN SIZE beside the cut\'s own {stone.width}x{stone.height} px, at the closer view (MEASURED on the drawn picture), then the largest the game can ask (the closest start view {min(zooms)} and Area at its cap {area_cap}, area_mult_cap; STATED, by sum): '
            + '; '.join(f'{name} {g["width"]}x{g["height"]}: {g["drawnPx"][0]}x{g["drawnPx"][1]} px, at most {g["largestPx"][0]:.0f}x{g["largestPx"][1]:.0f}' for name, g in sizes)
            + '. In no window is the stone drawn larger than its file; the script refuses to lay any picture larger than its file, the bell\'s bolt and strike too.',
            S.LINE,
            f'Made by assets-src/fx-stone/sheet.py on bare stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). THE DRAFT IS LAID BY THE SCRIPT, NOT BY THE GAME\'S PAINTER: no line of src/world/effects/ draws a stone yet. NO TAKE: the stone is cut from the weapon\'s own icon picture '
            f'(the planning\'s clean sheet of round 3; the same file and box as the item icon), the trace, the flash and the tick are the Thunder Bell\'s kept bolt and strike (assets-src/fx-bell/), the tick tinted violet-indigo. '
            f'THE PATHS ARE THE SHEET\'S OWN WALK by the plan\'s words on the bodies the still lists (bounce reach {reach} L, box {box} L, {bounces} bounces, read by name), not the rules\' flight. The page shows the flat ground of the dev level and the horse without the knight.',
            'THE PLAN\'S WORDS:'] + ['  ' + w for w in words] + [
            'MEASURED by this script before the sheet was written: every picture of the draft differs from the bare still it was laid on; every two of a row differ pixel for pixel; the stone alone as drawn is the size asked within 2 px and at the place asked within 1 px in all four windows '
            + '(off by ' + ', '.join(f'{g["offPx"][0]:+} and {g["offPx"][1]:+} px on the {name}' for name, g in sizes) + '; 0 wanted); the lift as drawn: '
            + ', '.join(f'{m["liftDrawnPx"]} px of {m["liftAskedPx"]} on the {dict((w, n) for w, n, _ in WINDOWS4)[m["window"]]}' for m in measures if 'liftDrawnPx' in m) + '. All numbers: proof/stone-sheet-measures.json.']
    sheets = []
    order = list(starts)
    for n, window in enumerate(order):
        mine = rows[starts[window]:starts[order[n + 1]] if n + 1 < len(order) else len(rows)]
        if n == 0:
            mine = rows[:starts[window]] + mine
        label = dict((w, nm) for w, nm, _ in WINDOWS4)
        other = ', '.join(label[w] for w in order if w != window)
        im = S.build_sheet(f'DUSK KNIGHT. RUNE STONES: THE PLAN\'S WORDS AND A DRAFT LAID BY SCRIPT, BEFORE THE BUILD. THE {label[window].upper()} (the {other}: its own sheet, made by the same run)', head, mine, faults)
        fname, size = S.save(im, f'Dusk Knight - Rune Stones the plan\'s words and the draft laid by script, {label[window]} at the closer view - main {S.MAIN}')
        sheets.append({'sheet': fname, 'bytes': size})
    (S.OUT / 'stone-sheet-measures.json').write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'cut': index, 'measures': measures}, indent=1) + '\n')
    for name, g in sizes:
        print(name, g)


if __name__ == '__main__':
    main()
