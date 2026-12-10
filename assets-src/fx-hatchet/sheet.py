#!/usr/bin/env python3
"""THE CINDER HATCHETS ON A SHEET, BEFORE THE BUILD: the plan's words, the plan's picture, and a draft laid BY
THIS SCRIPT on bare stills of the dev page (the lead's order of Dec 6, 2026, 12:30 AM MT: "Each on a sheet
first with your faults and pick, then built red first, on the computer and the upright phone at the closer
view"; 3:23 AM MT: "Cinder Hatchets' sheet of the plan's words and a code-drawn draft, no take before my
look"; 2:37 AM MT: "a picture is never drawn larger than its file").

  DK_MAIN=<main's first eight> python3 -u assets-src/fx-hatchet/sheet.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/hat_look (to be looked at before the faults are written)

THE DRAFT IS NOT THE GAME'S PAINTER. Each picture is laid by this script as the game's sink lays one (a place,
a size, a turn, a strength, as paint) with Pillow's own resampling; the game's sampling of its packed sheet
may be softer. The hatchets' paths are the SHEET'S OWN by the plan's words (the speed, the range, the fan and
the count, each read from src/data by name), from the knight's place on the still: not the rules' flight. The
build reads the rules' shapes (src/sim/weapons/cinder_hatchets.ts: a capsule a tick, from where the hatchet
was to where it is, born at its throw).

NO TAKE: the hatchet is the weapon's own icon (cut.py), the tongue and the sparks are the Fireball's kept ball
(assets-src/fx-fireball/pieces/ball.png), the shadow is the plan's (game-plan/BALANCE-feel.md l.200).

THE SCRIPT PROVES BEFORE IT WRITES: every still differs from the bare still it was laid on; every two of a row
differ; the hatchet's drawn size and place are MEASURED on the drawn picture (the pixels that differ from the
bare still when the hatchet alone is laid), never read from what was asked of the lay.
"""
import io
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402  the helpers of the Pyre's sheet: the fonts, the sheet's frame, the cap, the line every sheet carries

S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
ROOT = S.ROOT
WORK = S.WORK
# the plan's words, by file and line: the script reads each line and dies if the words it quotes are not on it
WORDS = [
    ('game-plan/GAME-PLAN-catalogue.md', 25, 'A fan of iron hatchets with ember edges.'),
    ('game-plan/BALANCE-weapons.md', 379, 'A fixed fan of hatchets thrown on the facing. Wildfire Volley widens the fan and each hatchet bursts at its last hit.'),
    ('game-plan/BALANCE-weapons.md', 129, 'All hatchets leave at 0.10 s, spread evenly across the fan centred on the facing (3 in 30 deg: minus 15, 0, plus 15).'),
    ('game-plan/BALANCE-weapons.md', 392, 'hatchet hit radius; Area scales it'),
    ('game-plan/BALANCE-weapons.md', 407, 'Evolved play change: the fan becomes a wall of fire across the front at 3 L.'),
    ('game-plan/BALANCE-weapons.md', 409, 'Hatchets fly flat on the facing instead of arcing up'),
    ('game-plan/sound/cues.tsv', 38, 'Several short iron hatchets thrown together: a quick stack of tumbling, chopping spins fanning away, their edges trailing a thin hiss of sparks.'),
    ('references/drafts/round-3/prompts/WE4_t1.txt', 0, 'Three compact iron hatchets spin out in a forward fan, up to two horse-lengths from the saddle. Each iron head has a gold-white cutting edge and drags a short deep-orange tongue off its heel as it tumbles. Show distinct handles and separate flight lanes with no flame between them; a few sparks fall below the enemies and drops.'),
]
PARENT = 'references/drafts/round-3/clean/Rouge lite Game - Round 3 WE4 - Clean - 1672x941.png'

# THE DRAFT'S PICKS (looks, none a number of the game; every size, speed and time of the game is read by name below)
SPIN = 3.0          # turns a second, the edge leading over the top: "tumbling, chopping spins"
TONGUE = 1.5        # the tongue's length as a multiple of the hit radius: "a short deep-orange tongue"
SPARKS = 3          # sparks behind a hatchet at one time
SPARK_EVERY = 4     # ticks between two sparks shed from the heel
SPARK_L = 0.3       # a spark's length as a share of the tongue's
LIFT = 0.5          # MY PICK: the hatchet flies at this share of the height a shot flies at (shot_flight_height_L), as the Rune Stones' stone; the plan's whole height is shown beside it
APART = 0.381966    # each hatchet of a fan begins its turn this share of a turn after its neighbour (the Rune Stones' own share): no two stand alike
CLEAR = 48          # a pixel counts as the hatchet's body when the lay moves it by more than this (the sum over red, green and blue)
FEATHER_DISCS = 3   # the discs the shadow's soft edge is made of (as the bolts', src/world/effects/shots.ts)
WINDOWS4 = [('wide', 'computer', 'hat2_w_bare'), ('ipad', 'iPad', 'hat2_i_bare'), ('phoneUpright', 'upright phone', 'hat2_p_bare'), ('phoneSideways', 'sideways phone', 'hat2_s_bare')]
LAND = 'level 3 of land 4 (where the plan reveals the weapon: game-plan/GAME-PLAN-catalogue.md l.25)'


def plan_words():
    out = []
    for path, line, words in WORDS:
        p = ROOT / path
        text = p.read_text() if p.exists() else S.git_show(path).decode()
        if line:
            if words not in text.split('\n')[line - 1]:
                S.die(f'{path} l.{line} does not hold the words quoted: {words[:50]}')
            out.append(f'{path} l.{line}: "{words}"')
        else:
            at = [i + 1 for i, l in enumerate(text.split('\n')) if words in l]
            if not at:
                S.die(f'{path} does not hold the words quoted: {words[:50]}')
            out.append(f'{path} l.{at[0]} (the words the picture WE4-1 was made from; a draft of round 3, not approved): "{words}"')
    return out


def bare_of(window, folder):
    j = json.loads((WORK / folder / f'keys-{window}-bare.json').read_text())
    s = j['stills'][0]
    return s, np.array(Image.open(WORK / folder / Path(s['file']).name).convert('RGB')), (j.get('rideAs') or '').split(', cap row')[0]


def lay(base, piece, anchor, x, y, sx, sy, rot=0.0, alpha=1.0, flip=False):
    """Lays `piece` (RGBA) on `base` (float RGB) as the game's sink lays a picture: `anchor` (px of the piece) on (x, y),
    sx by sy px, turned by `rot` (clockwise on the screen), at strength `alpha`; `flip` mirrors it top to bottom first."""
    w, h = max(1, round(sx)), max(1, round(sy))
    if w > piece.width or h > piece.height:
        S.die(f'a picture is drawn larger than its file: {w}x{h} of {piece.width}x{piece.height}')
    im = piece.resize((w, h), Image.LANCZOS)
    ax, ay = anchor[0] * w / piece.width, anchor[1] * h / piece.height
    if flip:
        im, ay = im.transpose(Image.FLIP_TOP_BOTTOM), h - ay
    R = int(math.ceil(max(math.hypot(ax, ay), math.hypot(w - ax, ay), math.hypot(ax, h - ay), math.hypot(w - ax, h - ay)))) + 2
    sq = Image.new('RGBA', (2 * R, 2 * R), (0, 0, 0, 0))
    ox, oy = R - ax, R - ay
    fx, fy = x - R, y - R
    ix, iy = int(math.floor(fx)), int(math.floor(fy))
    sq.alpha_composite(im, (int(round(ox + (fx - ix))), int(round(oy + (fy - iy)))))
    if rot:
        sq = sq.rotate(-math.degrees(rot), resample=Image.BICUBIC, center=(R + (fx - ix), R + (fy - iy)))
    a = np.asarray(sq, dtype=np.float64)
    rgb, al = a[:, :, :3], a[:, :, 3:4] / 255.0 * alpha
    H, W = base.shape[:2]
    x0, y0, x1, y1 = max(ix, 0), max(iy, 0), min(ix + 2 * R, W), min(iy + 2 * R, H)
    if x1 <= x0 or y1 <= y0:
        return
    src = (slice(y0 - iy, y1 - iy), slice(x0 - ix, x1 - ix))
    dst = (slice(y0, y1), slice(x0, x1))
    base[dst] = base[dst] * (1 - al[src]) + rgb[src] * al[src]


def ellipse(base, x, y, rx, ry, rgb, alpha):
    """A filled ellipse laid as paint, its edge one pixel soft (4 by 4 samples a pixel)."""
    x0, y0 = int(math.floor(x - rx)) - 1, int(math.floor(y - ry)) - 1
    w, h = int(math.ceil(2 * rx)) + 3, int(math.ceil(2 * ry)) + 3
    m = Image.new('L', (w * 4, h * 4), 0)
    ImageDraw.Draw(m).ellipse(((x - rx - x0) * 4, (y - ry - y0) * 4, (x + rx - x0) * 4, (y + ry - y0) * 4), fill=255)
    al = np.asarray(m.resize((w, h), Image.BOX), dtype=np.float64)[:, :, None] / 255.0 * alpha
    H, W = base.shape[:2]
    a0, b0, a1, b1 = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if a1 <= a0 or b1 <= b0:
        return
    src = (slice(b0 - y0, b1 - y0), slice(a0 - x0, a1 - x0))
    dst = (slice(b0, b1), slice(a0, a1))
    base[dst] = base[dst] * (1 - al[src]) + np.array(rgb, dtype=np.float64) * al[src]


def ring(img, x, y, r, rgb=(255, 255, 255)):
    """THE SHEET'S OWN LINE (never the game's): a thin circle on a copy of a still, to show the hit circle."""
    im = Image.fromarray(img)
    ImageDraw.Draw(im).ellipse((x - r, y - r, x + r, y + r), outline=rgb, width=1)
    return np.asarray(im)


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    words = plan_words()
    hz = S.setting('sim_step_hz')
    radius = S.setting('w_hatchets_radius_L')
    speed = S.setting('w_hatchets_speed_L_s')
    reach = S.setting('w_hatchets_range_L')
    counts = S.setting('w_hatchets_count') + [S.setting('w_hatchets_count_evolved')]
    fans = S.setting('w_hatchets_fan_deg') + [S.setting('w_hatchets_fan_deg_evolved')]
    flight_l = S.setting('shot_flight_height_L')
    lift_l = flight_l * LIFT
    sh_w, sh_h, sh_a, sh_f = (S.setting(n) for n in ('shot_shadow_w_share', 'shot_shadow_h_share', 'shot_shadow_alpha', 'shot_shadow_feather_L'))
    hexc = S.setting('contact_shadow_rgb')
    sh_rgb = tuple(int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    area_cap = S.setting('area_mult_cap')
    zooms = S.setting('field_zoom_start_choices')
    life = round(reach / speed * hz)

    index = json.loads((HERE / 'pieces/index.json').read_text())
    hatchet = Image.open(HERE / 'pieces/hatchet.png').convert('RGBA')
    butt, toe, heel = index['buttPx'], index['toePx'], index['heelPx']
    ends = index['endsPx']
    mid_len = ((ends[0][0] + ends[1][0]) / 2, (ends[0][1] + ends[1][1]) / 2)
    hs = np.asarray(hatchet)[:, :, 3] >= 128
    hy, hx = np.nonzero(hs)
    # the farthest solid paint from the middle of the hatchet's length: the disc it sweeps when it turns there
    sweep_len = float(np.hypot(hx + 0.5 - mid_len[0], hy + 0.5 - mid_len[1]).max())
    # THE TWO WAYS TO HOLD IT: A (THE PICK) turns it about the middle of its length, the disc it sweeps laid to the hit
    # circle; B turns it about the middle of its paint (the head is the heavy end), that larger disc laid to the hit circle
    HOLD = {'A': (mid_len, sweep_len), 'B': (tuple(index['middlePx']), index['sweepRadiusPx'])}
    # the picture's own way: from the butt to the head's top along the haft, as an angle on the screen
    own = math.atan2(ends[1][1] - ends[0][1], ends[1][0] - ends[0][0]) if ends[0] == butt else math.atan2(ends[0][1] - ends[1][1], ends[0][0] - ends[1][0])
    ball = Image.open(ROOT / 'assets-src/fx-fireball/pieces/ball.png').convert('RGBA')
    ball = ball.crop(ball.getbbox())
    ba = np.asarray(ball).astype(np.float64)
    light = ba[:, :, :3].sum(axis=2) * (ba[:, :, 3] > 128)
    cy_, cx_ = np.nonzero(light > light.max() * 0.92)
    ball_core = (float(cx_.mean() + 0.5), float(cy_.mean() + 0.5))   # the ball's bright head, where it hangs on the heel

    def hatchet_px(k, hold='A', share=1.0, r_l=radius):
        return r_l * k * share / HOLD[hold][1]

    def turned(pt, pivot, s, rot, flip):
        """Where a point of the picture stands, from the pivot, once the picture is flipped, scaled and turned."""
        dx, dy = (pt[0] - pivot[0]) * s, (pt[1] - pivot[1]) * s * (-1 if flip else 1)
        return dx * math.cos(rot) - dy * math.sin(rot), dx * math.sin(rot) + dy * math.cos(rot)

    def one(f, k, x, y, way, age, hold='A', share=1.0, shadow=True, tongue=True, sparks=True, spin=True, r_l=radius, n=0, lift_share=LIFT):
        """One hatchet `age` ticks after its throw at (x, y) px on the ground, flying `way`."""
        s = hatchet_px(k, hold, share, r_l)
        pivot = HOLD[hold][0]
        left = math.cos(way) < 0
        lift = lift_l * lift_share * k
        if shadow:
            each = 1 - (1 - sh_a) ** (1 / FEATHER_DISCS)
            for i in range(FEATHER_DISCS):
                g = sh_f * k * (0.5 - i / (FEATHER_DISCS - 1))
                ellipse(f, x, y, r_l * k * sh_w + g, r_l * k * sh_h + g, sh_rgb, each)
        # the edge leads over the top: clockwise flying right, the picture mirrored and counter-clockwise flying left
        def rot_at(a):
            turn = (2 * math.pi * (SPIN * a / hz + APART * n)) if spin else 0.0
            return (way - own + turn) if not left else (way + own - turn)
        rot = rot_at(age)
        tl = TONGUE * r_l * k
        ts = tl / ball.width
        if sparks:
            step = speed / hz * k
            for n in range(SPARKS):
                born = (age // SPARK_EVERY - n) * SPARK_EVERY
                old = age - born
                if born < 1 or old >= SPARKS * SPARK_EVERY:
                    continue
                # shed where the heel stood then; it stays there and falls a little, thinning
                hx_, hy_ = turned(heel, pivot, s, rot_at(born), left)
                px_, py_ = x - math.cos(way) * step * old + hx_, y - math.sin(way) * step * old + hy_ - lift
                fall = (old / (SPARKS * SPARK_EVERY)) ** 2 * lift
                lay(f, ball, ball_core, px_, py_ + fall, ball.width * ts * SPARK_L, ball.height * ts * SPARK_L, way, 1 - old / (SPARKS * SPARK_EVERY))
        if tongue:
            hx_, hy_ = turned(heel, pivot, s, rot, left)
            lay(f, ball, ball_core, x + hx_, y - lift + hy_, ball.width * ts, ball.height * ts, way)
        lay(f, hatchet, pivot, x, y - lift, hatchet.width * s, hatchet.height * s, rot, flip=left)

    def fan(n, deg, facing):
        return [facing + math.radians(-deg / 2 + i * deg / (n - 1)) for i in range(n)] if n > 1 else [facing]

    def throw(a, s, row, t, **kw):
        k, r = s['rider']['pxPerL'], s['rider']
        f = a.astype(np.float64)
        facing = math.pi if r['facing'] < 0 else 0.0
        at = []
        for n, way in enumerate(fan(counts[row], fans[row], facing)):
            if t > life:
                continue
            x, y = r['px'] + math.cos(way) * speed / hz * t * k, r['py'] + math.sin(way) * speed / hz * t * k
            one(f, k, x, y, way, t, n=n, **kw)
            at.append((x, y, way))
        return np.clip(np.round(f), 0, 255).astype(np.uint8), at

    measures, rows, sizes = [], [], []
    close = {}
    for window, name, folder in WINDOWS4:
        s, a, _ = bare_of(window, folder)
        k = s['rider']['pxPerL']
        sc = hatchet_px(k)
        # MEASURED on the drawn picture: the hatchet alone laid on the bare still, as the file holds it, lifted clear of the knight
        px, py = s['rider']['px'], s['rider']['py'] - 3 * k
        f = a.astype(np.float64)
        lay(f, hatchet, HOLD['A'][0], px, py, hatchet.width * sc, hatchet.height * sc)
        c = np.clip(np.round(f), 0, 255).astype(np.uint8)
        ys, xs = np.nonzero(np.any(c != a, axis=2))
        if not len(xs):
            S.die(f'{window}: the hatchet laid changes no pixel')
        # the farthest pixel the hatchet moves by more than CLEAR (the sum over red, green and blue): its soft rim of a pixel or two is not its body
        cys, cxs = np.nonzero(np.abs(c.astype(int) - a.astype(int)).sum(axis=2) > CLEAR)
        far = float(np.hypot(cxs + 0.5 - px, cys + 0.5 - py).max())
        got = {'window': window, 'width': s['width'], 'height': s['height'], 'pxPerL': k, 'askedPx': [round(hatchet.width * sc, 1), round(hatchet.height * sc, 1)],
               'drawnPx': [int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)],
               # the farthest pixel that differs, from the place asked: the disc it sweeps, against the hit circle
               'sweepDrawnPx': round(far, 1), 'hitRadiusPx': round(radius * k, 1),
               'offPx': [round((xs.max() + xs.min() + 1) / 2 - (px + (hatchet.width / 2 - HOLD['A'][0][0]) * sc), 2), round((ys.max() + ys.min() + 1) / 2 - (py + (hatchet.height / 2 - HOLD['A'][0][1]) * sc), 2)],
               'movedPx': int(np.any(c != a, axis=2).sum()),
               # the largest the game can draw it in this window: the closest start view and the cap of Area
               'largestPx': [round(v * (zooms[1] / min(zooms)) * area_cap, 1) for v in (hatchet.width * sc, hatchet.height * sc)]}
        if abs(got['drawnPx'][0] - hatchet.width * sc) > 2 or abs(got['drawnPx'][1] - hatchet.height * sc) > 2 or max(abs(v) for v in got['offPx']) > 1 or abs(far - radius * k) > 2:
            S.die(f'{window}: the hatchet as drawn is not the size or at the place asked: {got}')
        if got['largestPx'][0] > hatchet.width or got['largestPx'][1] > hatchet.height:
            S.die(f'{window}: the hatchet at its largest is drawn larger than its file: {got}')
        sizes.append((name, got))
        measures.append(got)
        x0, y0 = int(px - 60), int(py - 60)
        close[name] = c[y0:y0 + 120, x0:x0 + 120]

    # ROW 1: the plan's picture, the cut, the hatchet as drawn in the four windows (each pixel 3 by 3)
    parent = Image.open(io.BytesIO(S.git_show(PARENT))).convert('RGBA')
    third = parent.crop((0, 170, parent.width * 37 // 100, 780))
    first = [('THE PLAN\'S PICTURE WE4-1 (a draft of round 3 under references/drafts, not approved), its own size: three hatchets in a fan, each with a long tongue of fire behind it and a lit edge; a few sparks under the horse.', S.on_grey(third)),
             (f'THE CUT (assets-src/fx-hatchet/cut.py: the weapon\'s own icon, the box of the items\' recipe), its own size {hatchet.width}x{hatchet.height} px; {index["lengthPx"]} px from end to end; the disc it sweeps about the middle of its length has a radius of {sweep_len:.1f} px, which the draft lays to the hit radius.', S.on_grey(hatchet))]
    for name, got in sizes:
        first.append((f'{name.upper()} {got["width"]}x{got["height"]} at the closer view: drawn {got["drawnPx"][0]}x{got["drawnPx"][1]} px, its farthest paint {got["sweepDrawnPx"]} px from its place, the hit radius {got["hitRadiusPx"]} px (MEASURED on the picture; 3 by 3 here).', np.asarray(Image.fromarray(close[name]).resize((360, 360), Image.NEAREST))))
    rows.append(('THE PLAN\'S PICTURE, THE CUT AND THE HATCHET AS DRAWN IN THE FOUR WINDOWS', first))

    starts = {}
    for window, name, folder in (WINDOWS4[0], WINDOWS4[2]):
        starts[window] = len(rows)
        s, a, ride = bare_of(window, folder)
        k, r = s['rider']['pxPerL'], s['rider']
        said = (f'{name.upper()} {s["width"]}x{s["height"]}, the closer view (the start value {zooms[1]} of field_zoom_start_choices), {k:.1f} px a L STATED by the page; {ride}, tick {s["tick"]}, {LAND}; '
                f'{speed} L/s (w_hatchets_speed_L_s), {reach} L (w_hatchets_range_L: {life} ticks), hit radius {radius} L (w_hatchets_radius_L), lifted {lift_l} L ({LIFT} of shot_flight_height_L)')

        def piece(img, cx, cy, hw, hh, big=1):
            x0, y0 = int(max(min(cx - hw, img.shape[1] - 2 * hw), 0)), int(max(min(cy - hh, img.shape[0] - 2 * hh), 0))
            c = img[y0:y0 + 2 * hh, x0:x0 + 2 * hw]
            return c if big == 1 else np.asarray(Image.fromarray(c).resize((c.shape[1] * big, c.shape[0] * big), Image.NEAREST))

        ticks = (5, 18, 33) if window == 'wide' else (5, 14, 25)
        moments = [(ticks[0], 'just thrown: the three still close, each on its own lane'), (ticks[1], f'at {speed * ticks[1] / hz:.1f} L'), (ticks[2], f'at {speed * ticks[2] / hz:.1f} L of the {reach} L it flies')]
        half_w, half_h = (420, 190) if window == 'wide' else (300, 260)
        whole, near = [], []
        for t, what in moments:
            img, at = throw(a, s, 0, t)
            moved = int(np.any(img != a, axis=2).sum())
            if moved == 0:
                S.die(f'{window} tick {t}: the draft changes no pixel of the bare still')
            inside = sum(1 for (x, y, _) in at if 0 <= x < s['width'] and 0 <= y < s['height'])
            measures.append({'window': window, 'tick': t, 'what': what, 'movedPx': moved, 'hatchetsInTheWindow': inside})
            mx = sum(x for x, _, _ in at) / len(at)
            whole.append((f'{t} ticks after the throw: {what}. {inside} of {len(at)} in the window. {moved} px differ from the bare still.', piece(img, (mx + r['px']) / 2, r['py'] - 20, half_w, half_h)))
            x, y, _ = at[len(at) // 2]
            near.append((f'{t} ticks: the middle hatchet, 3 by 3.', piece(img, x + 22, y - lift_l * k * 0.6, 70, 55, 3)))
        S.differ(whole, window)
        S.differ(near, window)
        rows.append((f'THE DRAFT, THREE MOMENTS OF ONE THROW OF RANK 1 ({counts[0]} hatchets in {fans[0]} deg), 100 percent. {said}', whole))
        rows.append((f'{name.upper()}: THE SAME THREE MOMENTS at the middle hatchet, each pixel of the picture 3 by 3 (no smoothing)', near))

        # WHAT THE DRAFT IS MADE OF, step by step, on the middle hatchet at tick 18
        t = 18
        steps = [('THE HATCHET ALONE, on the ground, turned to its tick.', dict(shadow=False, tongue=False, sparks=False), False),
                 (f'LIFTED {lift_l} L ({LIFT} of the height a shot flies at) over the plan\'s shadow (as wide as the hit circle, {sh_h} of it tall, strength {sh_a}).', dict(tongue=False, sparks=False), True),
                 (f'WITH THE TONGUE off the heel ({TONGUE} hit radii long, against the flight).', dict(sparks=False), True),
                 (f'WITH THE SPARKS shed from the heel every {SPARK_EVERY} ticks, {SPARKS} at a time. THE DRAFT.', dict(), True)]
        opts, imgs = [], []
        for cap, kw, lifted in steps:
            f = a.astype(np.float64)
            _, at = throw(a, s, 0, t)
            x, y, way = at[len(at) // 2]
            if not lifted:
                # on the ground: the same lay with no lift (the sheet's own, to show what the lift and the shadow add)
                sc = hatchet_px(k)
                left = math.cos(way) < 0
                turn = 2 * math.pi * (SPIN * t / hz + APART * (len(at) // 2))
                lay(f, hatchet, HOLD['A'][0], x, y, hatchet.width * sc, hatchet.height * sc, (way - own + turn) if not left else (way + own - turn), flip=left)
            else:
                one(f, k, x, y, way, t, n=len(at) // 2, **kw)
            img = np.clip(np.round(f), 0, 255).astype(np.uint8)
            imgs.append(img)
            opts.append((cap, piece(img, x + 22, y - lift_l * k * 0.4, 80, 65, 3)))
        S.differ(opts, window)
        # the lift, MEASURED on the two stills: the upper edge of what differs from the bare still in the hatchet's columns
        f0, f1 = a.astype(np.float64), a.astype(np.float64)
        sc = hatchet_px(k)
        lay(f0, hatchet, HOLD['A'][0], x, y, hatchet.width * sc, hatchet.height * sc)
        lay(f1, hatchet, HOLD['A'][0], x, y - lift_l * k, hatchet.width * sc, hatchet.height * sc)
        win = (slice(int(y - 1.4 * k), int(y + 0.6 * k)), slice(int(x - 0.4 * k), int(x + 0.4 * k)))
        top = lambda fl: int(np.nonzero(np.any(np.clip(np.round(fl), 0, 255).astype(np.uint8)[win] != a[win], axis=2).any(axis=1))[0].min())
        lifted_px = top(f0) - top(f1)
        if abs(lifted_px - lift_l * k) > 1.5:
            S.die(f'{window}: the lift drawn is {lifted_px} px where {lift_l * k:.1f} were asked')
        # the shadow alone, MEASURED: its width and height on the still against the hit circle's
        fs = a.astype(np.float64)
        one(fs, k, x, y, way, t, tongue=False, sparks=False)
        fh = a.astype(np.float64)
        lay(fh, hatchet, HOLD['A'][0], x, y - lift_l * k, 1, 1)   # nothing but a dot: the shadow is read where the hatchet is not
        d = np.abs(np.clip(np.round(fs), 0, 255) - a).sum(axis=2)
        band = d[int(y - radius * k * sh_h - 4):int(y + radius * k * sh_h + 5), :]
        cols = np.nonzero((band > 12).any(axis=0))[0]
        cols = cols[(cols > x - radius * k - 6) & (cols < x + radius * k + 6)]
        shadow_w = int(cols.max() - cols.min() + 1)
        if abs(shadow_w - 2 * radius * k * sh_w) > 4:
            S.die(f'{window}: the shadow drawn is {shadow_w} px wide where {2 * radius * k * sh_w:.1f} were asked')
        measures.append({'window': window, 'liftDrawnPx': lifted_px, 'liftAskedPx': round(lift_l * k, 1), 'shadowDrawnWidePx': shadow_w, 'shadowAskedWidePx': round(2 * radius * k * sh_w, 1)})
        rows.append((f'{name.upper()}: WHAT THE DRAFT IS MADE OF, STEP BY STEP, the middle hatchet at {t} ticks, 3 by 3. MEASURED on the stills: the lifted hatchet\'s upper edge stands {lifted_px} px above the grounded one\'s ({lift_l * k:.1f} asked); the shadow is {shadow_w} px wide ({2 * radius * k * sh_w:.1f} asked, the hit circle\'s width).', opts))

        # THE TWO WAYS TO HOLD IT AND THE SIZE, with the hit circle as the sheet's own thin line
        _, at = throw(a, s, 0, t)
        x, y, way = at[len(at) // 2]
        holds = []
        for cap, kw in ((f'A, MY PICK: turned about the middle of its length, the disc it sweeps laid to the hit circle: {index["lengthPx"] * hatchet_px(k):.0f} px long.', dict(hold='A')),
                        (f'B: turned about the middle of its paint (the head is the heavy end), that disc laid to the hit circle: {index["lengthPx"] * hatchet_px(k, "B"):.0f} px long; the haft whirls wider than the head.', dict(hold='B')),
                        (f'C: as A at two thirds (the Rune Stones\' ruled share): {index["lengthPx"] * hatchet_px(k, "A", 2 / 3):.0f} px long; the shadow alone tells the hit.', dict(hold='A', share=2 / 3))):
            f = a.astype(np.float64)
            one(f, k, x, y, way, t, **kw)
            img = ring(np.clip(np.round(f), 0, 255).astype(np.uint8), x, y - lift_l * k, radius * k)
            holds.append((cap + ' The thin white line is the SHEET\'S (the hit circle, lifted with the hatchet), not the game\'s.', piece(img, x + 10, y - lift_l * k * 0.5, 80, 70, 3)))
        S.differ(holds, window)
        rows.append((f'{name.upper()}: HOW IT IS HELD AND HOW LARGE, the middle hatchet at {t} ticks, 3 by 3', holds))

        if window == 'wide':
            sc = hatchet_px(k)
            turns = []
            for i in range(8):
                f = a[int(r['py']) - 320:int(r['py']) - 220, int(r['px']) - 50:int(r['px']) + 50].astype(np.float64)
                rot = math.pi + own - i * math.pi / 4
                lay(f, hatchet, HOLD['A'][0], 50, 50, hatchet.width * sc, hatchet.height * sc, rot, flip=True)
                turns.append((f'{i * 45} deg', np.asarray(Image.fromarray(np.clip(np.round(f), 0, 255).astype(np.uint8)).resize((300, 300), Image.NEAREST))))
            S.differ(turns, 'turns')
            rows.append((f'{name.upper()}: THE HATCHET\'S TURN flying left ({SPIN:.0f} turns a second, {hz / SPIN / 8:.1f} ticks an eighth: {SPIN * reach / speed:.1f} turns in a flight), 3 by 3: the picture is turned whole, its lit side with it', turns))

        # THE LARGER FANS at 3 L ("a wall of fire across the front at 3 L")
        t3 = round(3 / speed * hz)
        wide_fans = []
        for row, label in ((0, 'RANK 1'), (4, 'RANK 5'), (5, 'EVOLVED, Wildfire Volley (its burst at the last hit is NOT in this draft)')):
            img, at = throw(a, s, row, t3)
            apart = math.hypot(at[0][0] - at[1][0], at[0][1] - at[1][1])
            measures.append({'window': window, 'fan': label, 'hatchets': len(at), 'deg': fans[row], 'apartPx': round(apart, 1), 'hitDiameterPx': round(2 * radius * k, 1)})
            mx = sum(x for x, _, _ in at) / len(at)
            wide_fans.append((f'{label}: {len(at)} in {fans[row]} deg, {t3} ticks after the throw (3 L). Neighbours stand {apart:.0f} px apart; a hit circle is {2 * radius * k:.0f} px wide.', piece(img, mx + (30 if r['facing'] < 0 else -30), r['py'] - 20, 190, 190 if window == 'wide' else 200)))
        S.differ(wide_fans, window)
        rows.append((f'{name.upper()}: THE THREE FANS AT 3 L, 100 percent, lifted {lift_l} L ({LIFT} of shot_flight_height_L)', wide_fans))
        # THE LIFT: my pick beside the plan's whole height, on the widest fan and on rank 1
        lifts = []
        for row, label in ((0, 'RANK 1'), (5, 'EVOLVED')):
            for share, cap in ((LIFT, f'MY PICK, {LIFT} of the height a shot flies at ({lift_l} L): the hatchet hangs just over its own shadow'), (1.0, f'THE PLAN\'S WHOLE HEIGHT ({flight_l} L, as an enemy\'s bolt flies)')):
                img, at = throw(a, s, row, t3, lift_share=share)
                mx = sum(x for x, _, _ in at) / len(at)
                lifts.append((f'{label}, {cap}.', piece(img, mx + (30 if r['facing'] < 0 else -30), r['py'] - 20, 150, 190 if window == 'wide' else 200)))
        S.differ(lifts, window)
        rows.append((f'{name.upper()}: THE LIFT, at 3 L, 100 percent: where the fan flies sideways each hatchet of the plan\'s height stands on its upper neighbour\'s shadow', lifts))

    if S.LOOK:
        out = Path('/tmp/lvl/hat_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:160])
            for j, (c, p) in enumerate(pics):
                Image.fromarray(p).save(out / f'row{i}-{j}.png')
                print(f'  row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c[:200]}')
        print(json.dumps(measures)[:3000])
        return
    faults_file = HERE / 'faults' / 'sheet.txt'
    if not faults_file.exists():
        S.die('faults/sheet.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    label = dict((w, nm) for w, nm, _ in WINDOWS4)
    head = [f'THE HATCHET\'S DRAWN SIZE beside the cut\'s own {hatchet.width}x{hatchet.height} px, at the closer view (MEASURED on the drawn picture), then the largest the game can ask (the closest start view {min(zooms)} and Area at its cap {area_cap}, arithmetic): '
            + '; '.join(f'{name} {g["width"]}x{g["height"]}: {g["drawnPx"][0]}x{g["drawnPx"][1]} px, at most {g["largestPx"][0]:.0f}x{g["largestPx"][1]:.0f}' for name, g in sizes)
            + '. In no window is the hatchet drawn larger than its file; the script refuses to lay any picture larger than its file, the Fireball\'s ball too.',
            S.LINE,
            f'Made by assets-src/fx-hatchet/sheet.py on bare stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). THE DRAFT IS LAID BY THE SCRIPT, NOT BY THE GAME\'S PAINTER: no line of src/world/effects/ draws a hatchet yet. NO TAKE: the hatchet is the weapon\'s own icon '
            f'(the planning\'s clean sheet of round 3; the same file and box as the item icon), the tongue and the sparks are the Fireball\'s kept ball (assets-src/fx-fireball/pieces/ball.png), the shadow is the plan\'s (game-plan/BALANCE-feel.md l.200, read by its names). '
            f'THE PATHS ARE THE SHEET\'S OWN by the plan\'s words from the knight\'s place, not the rules\' flight; the knight faces left on these stills. The ground is {LAND}; the bodies stand as the page laid them and none is hit. NOTHING IS ASKED OF THE CONTRACT OR THE SCENE: the rules already show each hatchet as a capsule a tick, from where it was to where it is, with the tick of its throw.',
            'THE PLAN\'S WORDS:'] + ['  ' + w for w in words] + [
            'MEASURED by this script before the sheet was written: every picture of the draft differs from the bare still it was laid on; every two of a row differ pixel for pixel; the hatchet alone as drawn is the size asked within 2 px, its farthest paint within 2 px of the hit radius, and at the place asked within 1 px '
            + '(off by ' + ', '.join(f'{g["offPx"][0]:+} and {g["offPx"][1]:+} px on the {name}' for name, g in sizes) + '; 0 wanted); the lift as drawn: '
            + ', '.join(f'{m["liftDrawnPx"]} px of {m["liftAskedPx"]} on the {label[m["window"]]}' for m in measures if 'liftDrawnPx' in m) + '; the shadow\'s width as drawn: '
            + ', '.join(f'{m["shadowDrawnWidePx"]} px of {m["shadowAskedWidePx"]} on the {label[m["window"]]}' for m in measures if 'liftDrawnPx' in m) + '. All numbers: proof/hatchet-sheet-measures.json.']
    sheets = []
    order = list(starts)
    for n, window in enumerate(order):
        mine = rows[starts[window]:starts[order[n + 1]] if n + 1 < len(order) else len(rows)]
        if n == 0:
            mine = rows[:starts[window]] + mine
        other = ', '.join(label[w] for w in order if w != window)
        im = S.build_sheet(f'DUSK KNIGHT. CINDER HATCHETS: THE PLAN\'S WORDS AND A DRAFT LAID BY SCRIPT, BEFORE THE BUILD. THE {label[window].upper()} (the {other}: its own sheet, made by the same run)', head, mine, faults)
        fname, size = S.save(im, f'Dusk Knight - Cinder Hatchets the plan\'s words and the draft laid by script, {label[window]} at the closer view - main {S.MAIN}')
        sheets.append({'sheet': fname, 'bytes': size})
    (S.OUT / 'hatchet-sheet-measures.json').write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'cut': index, 'measures': measures}, indent=1) + '\n')
    for name, g in sizes:
        print(name, g)


if __name__ == '__main__':
    main()
