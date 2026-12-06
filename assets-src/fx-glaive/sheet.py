#!/usr/bin/env python3
"""THE RIME GLAIVE ON A SHEET, BEFORE THE BUILD: the plan's words, the plan's picture, and a draft laid BY THIS
SCRIPT on bare stills of the dev page (the lead's order of Dec 6, 2026, 12:30 AM MT: "Each on a sheet first with
your faults and pick, then built red first, on the computer and the upright phone at the closer view"; the order
of the four: Pyre Nova, Rune Stones, Cinder Hatchets, Rime Glaive; 2:37 AM MT: "a picture is never drawn larger
than its file").

  DK_MAIN=<main's first eight> python3 -u assets-src/fx-glaive/sheet.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/gl_look (to be looked at before the faults are written)

THE DRAFT IS NOT THE GAME'S PAINTER. Each picture is laid by this script as the game's sink lays one (a place, a
size, a turn, a strength, as paint) with Pillow's own resampling. The glaive's path is THE SHEET'S OWN by the
plan's words (the throw, the speed, each read from src/data by name): straight out at the nearest body of the
still, then straight back to the knight, who stands still on a still. The build reads the rules' shapes
(src/sim/weapons/rime_glaive.ts), whose back leg homes on the knight's place of each tick.

NO TAKE: the glaive is the weapon's own icon (cut.py); the chips are corners cut by this script from the blade's
own ice; the trace is two flat lines in the blade's two colours (read from its paint by cut.py); the shadow is
the plan's (game-plan/BALANCE-feel.md l.200, read by its names).

THE SCRIPT PROVES BEFORE IT WRITES: every still differs from the bare still it was laid on; every two of a row
differ; the glaive's drawn size and place are MEASURED on the drawn picture (the pixels that differ from the
bare still when the glaive alone is laid), never read from what was asked of the lay.
"""
import importlib.util
import io
import json
import math
import os
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402  the Pyre's helpers: the sheet's frame, the cap, the line every sheet carries

_spec = importlib.util.spec_from_file_location('hatchet_sheet', HERE.parent / 'fx-hatchet' / 'sheet.py')
H = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(H)   # the hatchets' lay of a picture, of an ellipse, of the sheet's own thin circle, the reader of a bare still
S.OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
ROOT, WORK = S.ROOT, S.WORK

WORDS = [
    ('game-plan/GAME-PLAN-catalogue.md', 'A curved throwing blade rimed with ice.'),
    ('game-plan/BALANCE-weapons.md', 'A boomerang thrown toward the nearest foe, out and back. Winter\'s Crescent throws two, one at the nearest and one the opposite way.'),
    ('game-plan/BALANCE-weapons.md', 'Thrown at 0.10 s toward the target\'s position, flies straight out its throw distance, then flies back toward the knight\'s current position at the same speed.'),
    ('game-plan/BALANCE-weapons.md', 'glaive hit radius; Area scales it'),
    ('game-plan/BALANCE-weapons.md', 'Evolved play change: the back of the knight is covered too.'),
    ('game-plan/sound/cues.tsv', 'A curved throwing blade flung flat from the hand: one sharp, short swish and the first turn of a spinning edge with a cold glassy ring.'),
    ('game-plan/sound/cues.tsv', 'A spinning blade caught in a leather gauntlet'),
    ('references/drafts/round-3/prompts/WE4_t1.txt', 'A short haft with a long hooked blade spins out ahead, hooks sharply at one and three quarters horse-lengths from the saddle, then returns along a slightly offset lane. The blade stays ice-white with a glacier-cyan edge. The outbound trace is a thin broken line and the return sheds small angular chips, leaving bare ground between paths.'),
]
PARENT = 'references/drafts/round-3/clean/Rouge lite Game - Round 3 WE4 - Clean - 1672x941.png'

# THE DRAFT'S PICKS (looks, none a number of the game; every size, speed and time of the game is read by name below)
SPIN = 3.0          # turns a second, the hook leading over the top: "a flat blade spinning fast" (the hatchets' own)
LARGER = 1.3        # B: the head this many times A's, as the hatchets' other column (the lead's word of 3:50 AM for them)
RIM = 0.04          # the smallest circle about the picture is laid to the hit circle less this share: its soft rim stays within
CUT_TOP = 318       # px along the haft from the butt: the cut's upper end, just under the upper steel band (looked at on the cut)
SOFT = 4            # px along the haft over which its two parts cross-fade at the cut
LIFT = 0.5          # the glaive flies at this share of the height a shot flies at (shot_flight_height_L), as the stone and the hatchet
EASE_L = 1.0        # born at the knight's seat and caught there: on its lane after this many L, off it over the last as many
DASH_EVERY = 3      # ticks from one stroke of the outbound trace to the next: "a thin broken line"
DASH_ON = 1.5       # ticks of flight one stroke is long
TRACE_TICKS = 18    # ticks a stroke lasts, thinning
TRACE_L = 0.03      # the stroke's width in L (its pale core a third of it)
CHIP_EVERY = 3      # ticks between two chips shed on the back leg: "the return sheds small angular chips"
CHIP_TICKS = 20     # ticks a chip lasts: it falls to the ground, then thins
CHIP_L = 0.2        # the size in L of the square of the blade a chip is a corner of (the corner itself is about half of it across)
CHIPS = 6           # the corners cut from the blade
CHIP_PX = 44        # px of the blade a corner is cut from
CLEAR = H.CLEAR
LAND = 'level 3 of land 5 (where the plan reveals the weapon: game-plan/GAME-PLAN-catalogue.md l.26)'
WINDOWS4 = [('wide', 'computer', 'gl_w_bare'), ('ipad', 'iPad', 'gl_i_bare'), ('phoneUpright', 'upright phone', 'gl_p_bare'), ('phoneSideways', 'sideways phone', 'gl_s_bare')]


def plan_words():
    out = []
    for path, words in WORDS:
        p = ROOT / path
        text = p.read_text() if p.exists() else S.git_show(path).decode()
        at = [i + 1 for i, l in enumerate(text.split('\n')) if words in l]
        if not at:
            S.die(f'{path} does not hold the words quoted: {words[:50]}')
        note = ' (the words the picture WE4-2 was made from; a draft of round 3, not approved)' if 'prompts' in path else ''
        out.append(f'{path} l.{at[0]}{note}: "{words}"')
    return out


def frac(i, salt):
    """A share of one from two whole numbers: the sheet's own, the same on every run (no chance, no clock)."""
    return ((i * 2654435761 + salt * 40503 + 12345) % 4294967296 >> 9) % 1000 / 1000


def shortened(pic, index, sweep_len):
    """The glaive with a piece of its haft taken out under the upper band, the butt slid up to the cut along the
    haft's own line: the least piece that brings the smallest circle about the picture, at LARGER times A's
    scale, within the hit circle less RIM. The head is not touched."""
    a = np.asarray(pic).astype(np.float64)
    butt, ends = index['buttPx'], index['endsPx']
    top = ends[1] if ends[0] == butt else ends[0]
    long = math.hypot(top[0] - butt[0], top[1] - butt[1])
    ux, uy = (top[0] - butt[0]) / long, (top[1] - butt[1]) / long
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    t = (xx + 0.5 - butt[0]) * ux + (yy + 0.5 - butt[1]) * uy
    hy, hx = np.nonzero((a[:, :, 3] >= 128) & (t > CUT_TOP * 0.3) & (t < CUT_TOP))
    pts = np.stack([hx - hx.mean(), hy - hy.mean()], axis=1)
    w_, v_ = np.linalg.eigh(pts.T @ pts)
    sx_, sy_ = v_[:, np.argmax(w_)]
    if sx_ * ux + sy_ * uy < 0:
        sx_, sy_ = -sx_, -sy_
    allowed = sweep_len / LARGER * (1 - RIM)
    only_alpha = np.array([0, 0, 0, 1.0])
    h, w = a.shape[:2]
    for d in range(0, CUT_TOP):
        dx, dy = round(d * sx_), round(d * sy_)
        d_true = dx * ux + dy * uy
        low = np.zeros_like(a)
        src = a * np.clip((CUT_TOP - d_true + SOFT / 2 - t) / SOFT, 0, 1)[:, :, None].repeat(4, axis=2) ** only_alpha
        y0, y1, x0, x1 = max(dy, 0), min(h + dy, h), max(dx, 0), min(w + dx, w)
        low[y0:y1, x0:x1] = src[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
        up = a * np.clip((t - CUT_TOP + SOFT / 2) / SOFT, 0, 1)[:, :, None].repeat(4, axis=2) ** only_alpha
        al_u, al_l = up[:, :, 3:4] / 255, low[:, :, 3:4] / 255
        al = al_u + al_l * (1 - al_u)
        rgb = np.where(al > 0, (up[:, :, :3] * al_u + low[:, :, :3] * al_l * (1 - al_u)) / np.maximum(al, 1e-9), 0)
        out = np.concatenate([rgb, al * 255], axis=2)
        ys, xs = np.nonzero(out[:, :, 3] >= 128)
        (cx, cy), _ = cv2.minEnclosingCircle(np.stack([xs + 0.5, ys + 0.5], axis=1).astype(np.float32))
        r = float(np.hypot(xs + 0.5 - cx, ys + 0.5 - cy).max())
        if r <= allowed:
            return Image.fromarray(np.clip(np.round(out), 0, 255).astype(np.uint8), 'RGBA'), (float(cx), float(cy)), r, d_true, long
    S.die('no piece of the haft under the band is long enough to bring the larger glaive within the hit circle')


def poly(base, pts, rgb, alpha):
    """A filled many-sided shape laid as paint, its edge one pixel soft (4 by 4 samples a pixel)."""
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    x0, y0 = int(math.floor(min(xs))) - 1, int(math.floor(min(ys))) - 1
    w, h = int(math.ceil(max(xs))) - x0 + 2, int(math.ceil(max(ys))) - y0 + 2
    m = Image.new('L', (w * 4, h * 4), 0)
    ImageDraw.Draw(m).polygon([((x - x0) * 4, (y - y0) * 4) for x, y in pts], fill=255)
    al = np.asarray(m.resize((w, h), Image.BOX), dtype=np.float64)[:, :, None] / 255.0 * alpha
    H_, W_ = base.shape[:2]
    a0, b0, a1, b1 = max(x0, 0), max(y0, 0), min(x0 + w, W_), min(y0 + h, H_)
    if a1 <= a0 or b1 <= b0:
        return
    src = (slice(b0 - y0, b1 - y0), slice(a0 - x0, a1 - x0))
    dst = (slice(b0, b1), slice(a0, a1))
    base[dst] = base[dst] * (1 - al[src]) + np.array(rgb, dtype=np.float64) * al[src]


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    words = plan_words()
    hz = S.setting('sim_step_hz')
    radius = S.setting('w_glaive_radius_L')
    speeds = S.setting('w_glaive_speed_L_s') + [S.setting('w_glaive_speed_L_s_evolved')]
    throws = S.setting('w_glaive_throw_L') + [S.setting('w_glaive_throw_L_evolved')]
    second = S.setting('w_glaive_second_throw_L_evolved')
    aim_reach = S.setting('aim_reach_nearest_L')
    flight_l = S.setting('shot_flight_height_L')
    lift_l = flight_l * LIFT
    sh_w, sh_h, sh_a, sh_f = (S.setting(n) for n in ('shot_shadow_w_share', 'shot_shadow_h_share', 'shot_shadow_alpha', 'shot_shadow_feather_L'))
    hexc = S.setting('contact_shadow_rgb')
    sh_rgb = tuple(int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    area_cap = S.setting('area_mult_cap')
    zooms = S.setting('field_zoom_start_choices')
    rig = json.loads((ROOT / 'src/world/rider/rig.json').read_text())
    seat = rig['states'][rig['gallop'][0]]['seat']
    seats_y = [rig['states'][n]['seat'][1] for n in rig['gallop'] + rig['halt']]

    index = json.loads((HERE / 'pieces/index.json').read_text())
    glaive = Image.open(HERE / 'pieces/glaive.png').convert('RGBA')
    butt, ends, tip = index['buttPx'], index['endsPx'], index['tipPx']
    pale, cyan = tuple(index['icePaleRgb']), tuple(index['iceCyanRgb'])
    mid_len = ((ends[0][0] + ends[1][0]) / 2, (ends[0][1] + ends[1][1]) / 2)
    ys, xs = np.nonzero(np.asarray(glaive)[:, :, 3] >= 128)
    sweep_len = float(np.hypot(xs + 0.5 - mid_len[0], ys + 0.5 - mid_len[1]).max())
    own = math.atan2(ends[1][1] - ends[0][1], ends[1][0] - ends[0][0]) if ends[0] == butt else math.atan2(ends[0][1] - ends[1][1], ends[0][0] - ends[1][0])
    short, short_mid, short_r, taken, long = shortened(glaive, index, sweep_len)
    # A: the icon whole, turned about the middle of its length, the disc it sweeps laid to the hit circle less the rim.
    # B, THE DRAFT: the head LARGER times A's, the haft shortened ("a short haft with a long hooked blade"), turned about the middle of the smallest circle about it.
    COL = {'A': (glaive, mid_len, (1 - RIM) / sweep_len), 'B': (short, short_mid, LARGER / sweep_len)}
    NAME = {'A': 'A, THE ICON WHOLE', 'B': 'B, THE DRAFT'}
    # the chips: corners cut from the blade's own ice
    bx0, by0, bw, bh = index['bladeBoxPx']
    ga = np.asarray(glaive)
    chips = []
    for i in range(CHIPS * 40):
        cx, cy = bx0 + frac(i, 1) * (bw - CHIP_PX), by0 + frac(i, 2) * (bh - CHIP_PX)
        patch = ga[int(cy):int(cy) + CHIP_PX, int(cx):int(cx) + CHIP_PX]
        if (patch[:, :, 3] >= 250).mean() < 0.98:
            continue   # a corner is cut from where the blade is solid alone
        m = Image.new('L', (CHIP_PX, CHIP_PX), 0)
        ImageDraw.Draw(m).polygon([(frac(i, 3 + 2 * j) * CHIP_PX * 0.4 + (0, 0.6, 0.3)[j] * CHIP_PX, frac(i, 4 + 2 * j) * CHIP_PX * 0.4 + (0, 0.1, 0.6)[j] * CHIP_PX) for j in range(3)], fill=255)
        c = patch.copy()
        c[:, :, 3] = np.asarray(m)
        chips.append(Image.fromarray(c, 'RGBA'))
        if len(chips) == CHIPS:
            break
    if len(chips) < CHIPS:
        S.die('the blade holds too few solid corners for the chips')

    def flight(s, row, opposite=False):
        """The sheet's own path of one glaive on a still: its way, its ticks out, its ticks in all."""
        r, k = s['rider'], s['rider']['pxPerL']
        near = sorted((math.hypot(b['px'] - r['px'], b['py'] - r['py']), b['px'], b['py']) for b in s['bodies'])
        if near and near[0][0] <= aim_reach * k and near[0][0] > 0:
            way = math.atan2(near[0][2] - r['py'], near[0][1] - r['px'])
        else:
            way = math.pi if r['facing'] < 0 else 0.0
        if opposite:
            way += math.pi
        step = speeds[row] / hz
        out_ticks = (second if opposite else throws[row]) / step
        return way, step, out_ticks, (near[0][0] / k if near else None)

    def one(f, col, s, row, age, opposite=False, parts=('shadow', 'trace', 'chips', 'glaive'), saddle=True, spin=True):
        """One glaive of column `col`, `age` ticks after its throw, on the float picture `f`. Returns its place on the ground and as drawn."""
        pic, pivot, share = COL[col]
        r, k = s['rider'], s['rider']['pxPerL']
        way, step, out_ticks, _ = flight(s, row, opposite)
        sc = radius * k * share
        left = math.cos(way) < 0
        side = -1 if r['facing'] < 0 else 1
        total = 2 * out_ticks
        ease_ticks = EASE_L / step

        def place(a):
            far = (a if a <= out_ticks else total - a) * step * k
            gx, gy = r['px'] + math.cos(way) * far, r['py'] + math.sin(way) * far
            if not saddle:
                return gx, gy, gx, gy - lift_l * k, 1.0
            e = min(max(min(a, total - a) / ease_ticks, 0.0), 1.0)
            e = e * e * (3 - 2 * e)
            bx, by = gx + seat[0] * side * k, gy + seat[1] * k
            return gx, gy, bx + (gx - bx) * e, by + (gy - lift_l * k - by) * e, e

        def rot_at(a):
            turn = 2 * math.pi * SPIN * a / hz if spin else 0.0
            return (way - own + turn) if not left else (way + own - turn)

        def turned(pt, rot):
            dx, dy = (pt[0] - pivot[0]) * sc, (pt[1] - pivot[1]) * sc * (-1 if left else 1)
            return dx * math.cos(rot) - dy * math.sin(rot), dx * math.sin(rot) + dy * math.cos(rot)

        gx, gy, x, y, on = place(age)
        if 'shadow' in parts and on > 0:
            each = 1 - (1 - sh_a * on) ** (1 / H.FEATHER_DISCS)
            for i in range(H.FEATHER_DISCS):
                g = sh_f * k * (0.5 - i / (H.FEATHER_DISCS - 1))
                H.ellipse(f, gx, gy, radius * k * sh_w + g, radius * k * sh_h + g, sh_rgb, each)
        if 'trace' in parts:
            # the outbound leg alone: strokes where the glaive's middle passed, each thinning from the tick it was drawn
            n = 0
            while n * DASH_EVERY < min(age, out_ticks):
                a0 = n * DASH_EVERY
                a1 = min(a0 + DASH_ON, age, out_ticks)
                old = age - a1
                n += 1
                if a1 <= a0 or old >= TRACE_TICKS:
                    continue
                _, _, x0, y0, _ = place(a0)
                _, _, x1, y1, _ = place(a1)
                nx, ny = -(y1 - y0), x1 - x0
                ln = math.hypot(nx, ny) or 1.0
                for width, rgb in ((TRACE_L * k, cyan), (TRACE_L * k / 3, pale)):
                    ox, oy = nx / ln * width / 2, ny / ln * width / 2
                    poly(f, [(x0 + ox, y0 + oy), (x1 + ox, y1 + oy), (x1 - ox, y1 - oy), (x0 - ox, y0 - oy)], rgb, 1 - old / TRACE_TICKS)
        if 'chips' in parts and age > out_ticks:
            first = int(math.ceil(out_ticks / CHIP_EVERY))
            for n in range(first, int(age // CHIP_EVERY) + 1):
                born = n * CHIP_EVERY
                old = age - born
                if old < 0 or old >= CHIP_TICKS or born > total:
                    continue
                _, gy0, bx_, by_, _ = place(born)
                tx, ty = turned(tip, rot_at(born))
                # it leaves the blade's tip, drifts a little to one side and falls to the ground under where it was shed
                fall = min(old / (CHIP_TICKS * 0.6), 1.0) ** 2
                cx = bx_ + tx + (frac(n, 7) - 0.5) * 0.3 * k * fall
                cy = (by_ + ty) + (gy0 - (by_ + ty)) * fall + (frac(n, 8) - 0.5) * 0.2 * k * fall
                c = chips[n % CHIPS]
                size = CHIP_L * k * (0.7 + 0.6 * frac(n, 9))
                H.lay(f, c, (CHIP_PX / 2, CHIP_PX / 2), cx, cy, size, size, frac(n, 10) * 6.283 + old * 0.2 * (1 - fall), min(1.0, (CHIP_TICKS - old) / (CHIP_TICKS * 0.3)))
        if 'glaive' in parts:
            H.lay(f, pic, pivot, x, y, pic.width * sc, pic.height * sc, rot_at(age), flip=left)
        return gx, gy, x, y

    def still(a, s, col, row, age, both=False, **kw):
        f = a.astype(np.float64)
        at = [one(f, col, s, row, age, **kw)]
        if both and age <= 2 * flight(s, row, True)[2]:
            at.append(one(f, col, s, row, age, opposite=True, **kw))
        return np.clip(np.round(f), 0, 255).astype(np.uint8), at

    def piece(img, cx, cy, hw, hh, big=1):
        hw, hh = min(hw, img.shape[1] // 2), min(hh, img.shape[0] // 2)
        x0, y0 = int(max(min(cx - hw, img.shape[1] - 2 * hw), 0)), int(max(min(cy - hh, img.shape[0] - 2 * hh), 0))
        c = img[y0:y0 + 2 * hh, x0:x0 + 2 * hw]
        return c if big == 1 else np.asarray(Image.fromarray(c).resize((c.shape[1] * big, c.shape[0] * big), Image.NEAREST))

    def drawn(a, pic, pivot, sc, px, py):
        """The picture alone laid on the bare still, as its file holds it: what differs, MEASURED."""
        f = a.astype(np.float64)
        H.lay(f, pic, pivot, px, py, pic.width * sc, pic.height * sc)
        c = np.clip(np.round(f), 0, 255).astype(np.uint8)
        body = np.abs(c.astype(int) - a.astype(int)).sum(axis=2) > CLEAR
        ys, xs = np.nonzero(body)
        if not len(xs):
            S.die('a picture laid changes no pixel')
        py_, px_ = np.nonzero(np.asarray(pic)[:, :, 3] >= 128)
        want = (px + ((px_.min() + px_.max() + 1) / 2 - pivot[0]) * sc, py + ((py_.min() + py_.max() + 1) / 2 - pivot[1]) * sc)
        return c, {'boxPx': [int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)], 'paintPx': int(body.sum()),
                   'farthestPx': round(float(np.hypot(xs + 0.5 - px, ys + 0.5 - py).max()), 1),
                   'middlePx': [round(float((xs.max() + xs.min() + 1) / 2), 1), round(float((ys.max() + ys.min() + 1) / 2), 1)],
                   'offPx': [round((xs.max() + xs.min() + 1) / 2 - want[0], 2), round((ys.max() + ys.min() + 1) / 2 - want[1], 2)]}

    measures, rows, sizes, close = [], [], [], {}
    for window, name, folder in WINDOWS4:
        s, a, _ = H.bare_of(window, folder)
        k, r = s['rider']['pxPerL'], s['rider']
        hit = radius * k
        px, py = r['px'], r['py'] - 3 * k
        got = {}
        for col in 'AB':
            pic, pivot, share = COL[col]
            c, m = drawn(a, pic, pivot, hit * share, px, py)
            m.update({'window': window, 'column': col, 'width': s['width'], 'height': s['height'], 'pxPerL': k, 'hitRadiusPx': round(hit, 1),
                      'largestPx': [round(v * hit * share * (zooms[1] / min(zooms)) * area_cap, 1) for v in (pic.width, pic.height)]})
            if max(abs(v) for v in m['offPx']) > 1 or m['farthestPx'] > hit:
                S.die(f'{window} {col}: the glaive as drawn is not at the place asked or stands past the hit radius: {m}')
            if m['largestPx'][0] > pic.width or m['largestPx'][1] > pic.height:
                S.die(f'{window} {col}: the glaive at its largest is drawn larger than its file: {m}')
            got[col] = (c, m)
            measures.append(m)
        sizes.append((name, got['A'][1], got['B'][1]))
        close[name] = H.ring(got['B'][0], px, py, hit)[int(py) - 60:int(py) + 60, int(px) - 60:int(px) + 60]

    parent = Image.open(io.BytesIO(S.git_show(PARENT))).convert('RGBA')
    middle = parent.crop((parent.width * 34 // 100, 150, parent.width * 68 // 100, 800))
    first = [('THE PLAN\'S PICTURE WE4-2 (a draft of round 3 under references/drafts, not approved), its own size: the glaive at the far end of a closed loop, the outbound side a streak with chips on it, the return a streak with chips.', S.on_grey(middle)),
             (f'THE CUT (assets-src/fx-glaive/cut.py: the weapon\'s own icon, the box of the items\' recipe), its own size {glaive.width}x{glaive.height} px, {long:.0f} px from end to end. A is this, whole.', S.on_grey(glaive)),
             (f'B, THE DRAFT: the same with {taken:.0f} px of its haft taken out under the upper band and the butt slid up to the cut (this script; no take): {long - taken:.0f} px from end to end; the head is not touched. "A short haft with a long hooked blade."', S.on_grey(short))]
    rows.append(('THE PLAN\'S PICTURE, THE CUT, AND THE GLAIVE OF THE DRAFT', first))
    rows.append(('B AS DRAWN IN THE FOUR WINDOWS at the closer view, each pixel 3 by 3; the thin line is the SHEET\'S (the hit circle). MEASURED on the drawn picture.',
                 [(f'{name.upper()} {b["width"]}x{b["height"]}: {b["boxPx"][0]}x{b["boxPx"][1]} px, its farthest paint {b["farthestPx"]} px of the hit radius {b["hitRadiusPx"]} (A, whole: {a_["boxPx"][0]}x{a_["boxPx"][1]} px, {a_["farthestPx"]}).', np.asarray(Image.fromarray(close[name]).resize((360, 360), Image.NEAREST))) for name, a_, b in sizes]))

    starts = {}
    for window, name, folder in (WINDOWS4[0], WINDOWS4[2]):
        starts[window] = len(rows)
        s, a, ride = H.bare_of(window, folder)
        k, r = s['rider']['pxPerL'], s['rider']
        hit = radius * k
        way, step, out_ticks, near_l = flight(s, 0)
        total = 2 * out_ticks
        turn_x, turn_y = r['px'] + math.cos(way) * throws[0] * k, r['py'] + math.sin(way) * throws[0] * k
        said = (f'{name.upper()} {s["width"]}x{s["height"]}, the closer view (the start value {zooms[1]} of field_zoom_start_choices), {k:.1f} px a L STATED by the page; {ride}, tick {s["tick"]}, {LAND}; rank 1: {speeds[0]} L/s (w_glaive_speed_L_s), '
                f'thrown {throws[0]} L (w_glaive_throw_L: {out_ticks:.1f} ticks out, as many back), hit radius {radius} L (w_glaive_radius_L), lifted {lift_l} L ({LIFT} of shot_flight_height_L); thrown at the nearest body of the still ({near_l:.1f} L off, {math.degrees(way):.0f} deg on the screen)')
        # MEASURED: where the glaive stands at its turn, on the drawn picture
        pic, pivot, share = COL['B']
        _, mt = drawn(a, pic, pivot, hit * share, turn_x, turn_y - lift_l * k)
        if max(abs(v) for v in mt['offPx']) > 1:
            S.die(f'{window}: the glaive at its turn is not at the place asked: {mt}')
        measures.append({'window': window, 'turnAskedPx': [round(turn_x, 1), round(turn_y - lift_l * k, 1)], 'turnOffPx': mt['offPx'], 'throwPx': round(throws[0] * k, 1), 'riderPx': [round(r['px'], 1), round(r['py'], 1)]})
        cx, cy = (r['px'] + turn_x) / 2, (r['py'] + turn_y) / 2 - 0.3 * k
        hw, hh = int(abs(turn_x - r['px']) / 2 + 1.1 * k), int(abs(turn_y - r['py']) / 2 + 1.1 * k)
        moments = [(4, 'just thrown, falling from the saddle to its lane'), (round(out_ticks * 0.55), 'on its way out, the broken trace behind it'), (round(out_ticks), 'at its turn'),
                   (round(out_ticks * 1.45), 'on its way back, shedding chips'), (round(total - 4), 'about to be caught')]
        whole, near = [], []
        for t, what in moments:
            img, at = still(a, s, 'B', 0, t)
            moved = int(np.any(img != a, axis=2).sum())
            if moved == 0:
                S.die(f'{window} tick {t}: the draft changes no pixel of the bare still')
            measures.append({'window': window, 'tick': t, 'what': what, 'movedPx': moved})
            whole.append((f'{t} ticks after the throw: {what}. {moved} px differ from the bare still.', piece(img, cx, cy, hw, hh)))
            near.append((f'{t} ticks, 3 by 3.', piece(img, at[0][2], at[0][3] + 0.1 * k, 70, 60, 3)))
        S.differ(whole, window)
        S.differ(near, window)
        rows.append((f'THE DRAFT, FIVE MOMENTS OF ONE THROW OF RANK 1, 100 percent. {said}', whole))
        rows.append((f'{name.upper()}: THE SAME FIVE MOMENTS at the glaive, each pixel 3 by 3 (no smoothing)', near))

        # WHAT THE DRAFT IS MADE OF
        t_out, t_back = round(out_ticks * 0.55), round(out_ticks * 1.45)
        steps = [('THE GLAIVE ALONE on the ground, turned to its tick.', t_out, dict(parts=('glaive',), saddle=False), 0),
                 (f'LIFTED {lift_l} L over the plan\'s shadow (as wide as the hit circle, {sh_h} of it tall, strength {sh_a}).', t_out, dict(parts=('shadow', 'glaive')), 1),
                 (f'WITH THE OUTBOUND TRACE: a stroke every {DASH_EVERY} ticks, {DASH_ON} ticks long, {TRACE_L} L wide, in the blade\'s two colours, gone in {TRACE_TICKS} ticks.', t_out, dict(), 1),
                 (f'ON THE WAY BACK: no trace; a chip of the blade\'s own ice (a corner of a square of {CHIP_L} L) shed from its tip every {CHIP_EVERY} ticks, fallen to the ground and gone in {CHIP_TICKS} ticks.', t_back, dict(), 1)]
        opts = []
        for cap, t, kw, lifted in steps:
            f = a.astype(np.float64)
            if not lifted:
                gx, gy, _, _ = one(a.astype(np.float64), 'B', s, 0, t, **kw)
                # on the ground: the lay with no lift (the sheet's own, to show what the lift and the shadow add)
                left = math.cos(way) < 0
                turn = 2 * math.pi * SPIN * t / hz
                H.lay(f, pic, pivot, gx, gy, pic.width * hit * share, pic.height * hit * share, (way - own + turn) if not left else (way + own - turn), flip=left)
                x, y = gx, gy
            else:
                _, _, x, y = one(f, 'B', s, 0, t, **kw)
            opts.append((cap, piece(np.clip(np.round(f), 0, 255).astype(np.uint8), x - math.cos(way) * 0.5 * k * (1 if t <= out_ticks else -1), y + 0.1 * k - math.sin(way) * 0.5 * k * (1 if t <= out_ticks else -1), 110, 80, 3)))
        S.differ(opts, window)
        # the lift and the shadow, MEASURED on the stills
        gx, gy, _, _ = one(a.astype(np.float64), 'B', s, 0, t_out)
        f0, f1 = a.astype(np.float64), a.astype(np.float64)
        H.lay(f0, pic, pivot, gx, gy, pic.width * hit * share, pic.height * hit * share)
        H.lay(f1, pic, pivot, gx, gy - lift_l * k, pic.width * hit * share, pic.height * hit * share)
        win = (slice(int(gy - 1.6 * k), int(gy + 0.8 * k)), slice(int(gx - 0.5 * k), int(gx + 0.5 * k)))
        top = lambda fl: int(np.nonzero(np.any(np.clip(np.round(fl), 0, 255).astype(np.uint8)[win] != a[win], axis=2).any(axis=1))[0].min())
        lifted_px = top(f0) - top(f1)
        if abs(lifted_px - lift_l * k) > 1.5:
            S.die(f'{window}: the lift drawn is {lifted_px} px where {lift_l * k:.1f} were asked')
        fs = a.astype(np.float64)
        one(fs, 'B', s, 0, t_out, parts=('shadow',))
        d = np.abs(np.clip(np.round(fs), 0, 255) - a).sum(axis=2)
        band = d[int(gy - hit * sh_h - 4):int(gy + hit * sh_h + 5), :]
        cols = np.nonzero((band > 12).any(axis=0))[0]
        cols = cols[(cols > gx - hit - 6) & (cols < gx + hit + 6)]
        shadow_w = int(cols.max() - cols.min() + 1)
        if abs(shadow_w - 2 * hit * sh_w) > 4:
            S.die(f'{window}: the shadow drawn is {shadow_w} px wide where {2 * hit * sh_w:.1f} were asked')
        measures.append({'window': window, 'liftDrawnPx': lifted_px, 'liftAskedPx': round(lift_l * k, 1), 'shadowDrawnWidePx': shadow_w, 'shadowAskedWidePx': round(2 * hit * sh_w, 1)})
        rows.append((f'{name.upper()}: WHAT THE DRAFT IS MADE OF, 3 by 3. MEASURED on the stills: the lifted glaive\'s upper edge stands {lifted_px} px above the grounded one\'s ({lift_l * k:.1f} asked); the shadow is {shadow_w} px wide ({2 * hit * sh_w:.1f} asked, the hit circle\'s width).', opts))

        # A BESIDE B, in flight, with the hit circle
        holds = []
        for col in 'AB':
            f = a.astype(np.float64)
            _, _, x, y = one(f, col, s, 0, t_out)
            img = H.ring(np.clip(np.round(f), 0, 255).astype(np.uint8), x, y, hit)
            m = next(m for m in measures if m.get('window') == window and m.get('column') == col)
            holds.append((f'{NAME[col]}: {m["boxPx"][0]}x{m["boxPx"][1]} px, its farthest paint {m["farthestPx"]} px of the hit radius {hit:.1f}.' + (' The icon whole, turned about the middle of its length.' if col == 'A' else f' The head {LARGER} times A\'s, the haft {taken:.0f} px of {long:.0f} shorter, turned about the middle of the smallest circle about it.') + ' The thin line is the SHEET\'S.', piece(img, x, y, 70, 60, 3)))
        S.differ(holds, window)
        if window == 'wide':
            turns = []
            for i in range(8):
                f = a[int(r['py']) - 380:int(r['py']) - 260, int(r['px']) - 60:int(r['px']) + 60].astype(np.float64)
                H.lay(f, pic, pivot, 60, 60, pic.width * hit * share, pic.height * hit * share, i * math.pi / 4, flip=False)
                turns.append((f'{i * 45} deg', np.asarray(Image.fromarray(np.clip(np.round(f), 0, 255).astype(np.uint8)).resize((240, 240), Image.NEAREST))))
            S.differ(turns, 'turns')
            rows.append((f'{name.upper()}: A BESIDE B in flight, 3 by 3; then B\'S TURN ({SPIN:.0f} turns a second, {hz / SPIN / 8:.1f} ticks an eighth: {SPIN * total / hz:.1f} turns in a flight), an eighth a picture, 2 by 2: the picture is turned whole', holds + turns))
        else:
            rows.append((f'{name.upper()}: A BESIDE B in flight, 3 by 3', holds))

        # THE BIRTH AND THE CATCH
        ends_ = []
        for t in (0, 2, round(total - 2), round(total)):
            img, at = still(a, s, 'B', 0, t)
            ends_.append((f'{t} ticks: the glaive stands {at[0][1] - at[0][3]:.0f} px over its place on the ground.', piece(img, r['px'] + math.cos(way) * 0.5 * k, r['py'] - 0.45 * k + math.sin(way) * 0.5 * k, 130, 110, 2)))
        S.differ(ends_, window)
        rows.append((f'{name.upper()}: THE BIRTH AND THE CATCH, 2 by 2: born at the knight\'s seat ({-seat[1]} L over his place on the ground) and caught there ("flung flat from the hand", "caught in a leather gauntlet"), on its lane after {EASE_L} L and off it over the last {EASE_L} L, the shadow with it', ends_))

        # THE EVOLVED FORM: two, one at the nearest and one the opposite way
        ev = []
        wayE, stepE, outE, _ = flight(s, 5)
        outE2 = flight(s, 5, True)[2]
        for t, what in ((round(outE2 * 0.6), 'both on their way out'), (round(outE2), 'the second at its turn'), (round(outE), 'the first at its turn, the second on its way back')):
            img, at = still(a, s, 'B', 5, t, both=True)
            ev.append((f'{t} ticks: {what}.', piece(img, r['px'] + math.cos(wayE) * (throws[5] - second) / 2 * k, r['py'] - 0.3 * k + math.sin(wayE) * (throws[5] - second) / 2 * k, int(abs(math.cos(wayE)) * (throws[5] + second) / 2 * k + 1.1 * k), int(abs(math.sin(wayE)) * (throws[5] + second) / 2 * k + 1.1 * k))))
        S.differ(ev, window)
        rows.append((f'{name.upper()}: THE EVOLVED FORM, Winter\'s Crescent, 100 percent: two glaives at {speeds[5]} L/s, the first {throws[5]} L at the nearest, the second {second} L the opposite way (w_glaive_second_throw_L_evolved)', ev))

    if S.LOOK:
        out = Path('/tmp/lvl/gl_look')
        out.mkdir(parents=True, exist_ok=True)
        for i, (title, pics) in enumerate(rows):
            print(title[:300])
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
    head = [f'THE GLAIVE\'S DRAWN SIZE (B, the draft) beside its file\'s {short.width}x{short.height} px, at the closer view (MEASURED on the drawn picture), then the largest the game can ask (the closest start view {min(zooms)} and Area at its cap {area_cap}, arithmetic): '
            + '; '.join(f'{name} {b["width"]}x{b["height"]}: {b["boxPx"][0]}x{b["boxPx"][1]} px, at most {b["largestPx"][0]:.0f}x{b["largestPx"][1]:.0f}' for name, _, b in sizes)
            + '. In no window is it drawn larger than its file; the script refuses to lay any picture larger than its file, a chip too.',
            S.LINE,
            f'Made by assets-src/fx-glaive/sheet.py on bare stills of the dev page of agent/world-effects (the main it holds: {S.MAIN}). THE DRAFT IS LAID BY THE SCRIPT, NOT BY THE GAME\'S PAINTER: no line of src/world/effects/ draws a glaive yet. NO TAKE: the glaive is the weapon\'s own icon '
            f'(the planning\'s clean sheet of round 3; the same file and box as the item icon), the chips are corners cut from the blade\'s own ice, the trace is two flat lines in the blade\'s two colours as cut.py reads them from its paint, the shadow is the plan\'s (game-plan/BALANCE-feel.md l.200, read by its names). '
            f'THE PATH IS THE SHEET\'S OWN by the plan\'s words: straight out at the nearest body of the still and straight back to the knight, who stands still on a still (the rules\' back leg homes on his place of each tick, so a riding knight draws the return on another lane). The ground is {LAND}; the bodies stand as the page laid them and none is hit; the Chill a hit lays from rank 3 is the marks\' and not drawn. '
            f'The seat is STATED from src/world/rider/rig.json (the seat of {rig["gallop"][0]}; the keys\' seats lie between {-max(seats_y)} and {-min(seats_y)} L up; which key the still holds is NOT READ). NOTHING IS ASKED OF THE CONTRACT OR THE SCENE HERE; what the rules show of a glaive a tick is read at the build.',
            'THE PLAN\'S WORDS:'] + ['  ' + w for w in words] + [
            'MEASURED by this script before the sheet was written: every picture of the draft differs from the bare still it was laid on; every two of a row differ pixel for pixel; the glaive alone as drawn stands within the hit radius and at the place asked within 1 px '
            + '(B off by ' + ', '.join(f'{b["offPx"][0]:+} and {b["offPx"][1]:+} px on the {name}' for name, _, b in sizes) + '; 0 wanted), at its turn too ('
            + ', '.join(f'{m["turnOffPx"][0]:+} and {m["turnOffPx"][1]:+} px on the {label[m["window"]]}, {m["throwPx"]} px from the knight' for m in measures if 'turnOffPx' in m) + '); the lift as drawn: '
            + ', '.join(f'{m["liftDrawnPx"]} px of {m["liftAskedPx"]} on the {label[m["window"]]}' for m in measures if 'liftDrawnPx' in m) + '; the shadow\'s width as drawn: '
            + ', '.join(f'{m["shadowDrawnWidePx"]} px of {m["shadowAskedWidePx"]} on the {label[m["window"]]}' for m in measures if 'liftDrawnPx' in m) + '. All numbers: proof/glaive-sheet-measures.json.']
    sheets = []
    order = list(starts)
    for n, window in enumerate(order):
        mine = rows[starts[window]:starts[order[n + 1]] if n + 1 < len(order) else len(rows)]
        if n == 0:
            mine = rows[:starts[window]] + mine
        other = ', '.join(label[w] for w in order if w != window)
        im = S.build_sheet(f'DUSK KNIGHT. RIME GLAIVE: THE PLAN\'S WORDS AND A DRAFT LAID BY SCRIPT, BEFORE THE BUILD. THE {label[window].upper()} (the {other}: its own sheet, made by the same run)', head, mine, faults)
        fname, size = S.save(im, f'Dusk Knight - Rime Glaive the plan\'s words and the draft laid by script, {label[window]} at the closer view - main {S.MAIN}')
        sheets.append({'sheet': fname, 'bytes': size})
    (S.OUT / 'glaive-sheet-measures.json').write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'cut': index, 'takenOutPx': taken, 'lengthPx': long, 'circlePx': [short_mid, short_r], 'measures': measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
