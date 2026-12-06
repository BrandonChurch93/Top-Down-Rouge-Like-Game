"""THE LEVEL UP MOMENT'S PAINT DRAWN AGAINST THE SCHEDULE'S SHARES: ONE SHEET, before anything is built (the lead's order of Dec 6, 2026,
10:18 AM MT; kit/addenda/037, rule 17: "sheets first").

"the look of THE RING that runs out from the knight, THE SPARKS and THE RAYS behind the words, and the pips' pulse; each drawn against a SHARE the
cards and chests builder's schedule says (0 to 1; you read a share and no setting) ... one sheet on the game's dimmed field (field light 0.4) at the
knight, the computer and the upright phone, five moments of the entrance, with Reduce Motion's calm row beside it (no ring run, no sparks flight: a
fade). Bounds: nothing brighter than the words LEVEL UP; under Flashing off no flash".

WHAT IT DOES.
 1. THE SHARES ARE THE SCHEDULE'S OWN. `shares_run.ts` (beside this file) is bundled with the cards and chests builder's
    src/app/hand-moment/{index,parts,stage,data}.ts as they stand at the sha named in DK_PARTS, over this tree's src/data and src/sim/contract
    (RECIPE.md says how), and run by node: for every step of a second, moving and under Reduce Motion, `partsOf` and `stageOf` say the frame.
    This script reads that file and nothing of the settings: the four drawers below take a share (and the place the layer gives them), no time
    and no setting.
 2. THE FIELD is a still of the game (the dev page of src/world/effects, main as DK_MAIN names it, the view at the data's field_zoom_start), with
    the knight's place read from the still's own record of what was DRAWN. It is dimmed here by the schedule's `field` share.
 3. STAND-INS, not mine, drawn so the paint is judged where it will lie: the words LEVEL UP (the game's face, the kit's gold), the soft dark plate,
    the pill, the cards, the pips, the tools; their places by the addendum's own lines. The top strip and the XP bar are not on the dev page.
 4. IT PROVES before it writes: every pair of stills set side by side differs unless the row names it ONE PICTURE; the ring is read back from the
    drawn still (its radius and its middle against the knight's place, 0 wanted); nothing my paint lights is brighter than the words; under
    Flashing off the most light that comes in one step is measured beside the moving form's.

Run:  node <the bundle of shares_run.ts> > <shares.json>   (RECIPE.md)
      DK_MAIN=<main's short sha> DK_PARTS=<the schedule's sha> DK_SHARES=<shares.json> python3 assets-src/fx-levelup/share_sheet.py
      DK_LOOK=1 writes to /tmp/lu/pages for a look; the faults (faults/shares.txt) are written after looking.
Every value of LOOK2 is a PICK of the look, a share or a colour's share; none is a number of the game.
"""
import importlib.util
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


sys.path.insert(0, str(ROOT / 'assets-src/fx-pyre'))
import sheet as S  # noqa: E402  (the page's tools: fonts, wrap, save, the line)
sys.path.insert(0, str(ROOT / 'assets-src/fx-greatsword'))
import reach_sheet as RS  # noqa: E402  (page(): a grid with rows of unequal height)
L = _load('lvl_sheet', HERE / 'sheet.py')  # the first round's stand-ins and layout


MAIN = os.environ.get('DK_MAIN', '')
PARTS = os.environ.get('DK_PARTS', '')
SHARES = Path(os.environ.get('DK_SHARES', '/tmp/lu/shares.json'))
LOOKING = os.environ.get('DK_LOOK') == '1'
S.OUT = Path('/tmp/lu/pages') if LOOKING else HERE / 'proof'   # after reach_sheet, which names its own folder at its import
FIELDS = {'wide': ('out/work/reach_w_pale', 'the palest floor'), 'phoneUpright': ('out/work/reach_p_dark', 'the darkest floor')}
STILL = ('cinder_hatchets', 'none', 4)       # the still of the dev page: the ride, the state with no painter of the weapon, the step
MOMENTS = (7, 18, 29, 38, 48)                # the lead's five moments of the entrance (0.12, 0.30, 0.48, 0.64, 0.80 s), as steps of the schedule
SEED = 20261202

GOLD, BONE, DARK = L.GOLD, L.BONE, L.DARK
LOOK2 = {
    'palest': 0.25,            # the palest the paint goes: this share of the way from the kit's gold to the bone colour. The stand-in words' top is at 0.30
    'ring_reach': 0.30,        # the ring's last radius, as a share of the window's shorter side
    'ring_start': 0.04,        # its first radius, the same share
    'ring_width': (14.0, 1.6), # the soft half width of its band at its birth and at its end, in points of the layout
    'ring_thin': 3.0,          # how early it thins: the share of the broad width left is (1 - share)^this
    'ring_core': 0.6,          # the palest gold fills this share of the band's half width
    'ring_light': 0.95,        # its strongest share of gold
    'ring_fade': 2.2,          # the light left is 1 - share^this
    'ring_wake': 0.22,         # the faint glow it leaves inside itself, as a share of the band's light
    'ring_rise': 0.4,          # FLASHING OFF: its light comes up over this share of its run, where the moving form is born whole
    'ring_calm': 0.6,          # FLASHING OFF: and stands at this share of the moving form's light
    'rays_rx': 0.64,           # the rays' reach to the sides, in widths of the words
    'rays_ry': 1.25,           # and up and down, in sizes of the letters
    'rays_light': 0.50,
    'rays_glow': 0.22,
    'rays_pale': 0.6,          # at the fan's middle the gold goes this share of the way to `palest`
    'burst': 0.29,             # THE SPARKS are struck at this share of their life: where the words are at their largest by the stage of today
    'burst_spread': 0.024,     # and within this share after it (two steps of the schedule today)
    'burst_spread_off': 0.20,  # FLASHING OFF: struck over this share, a rain and not a burst
    'spark_life': (0.37, 0.66),   # a spark's own life, as a share of the sparks' life
    'spark_size': (0.07, 0.14),   # in sizes of the letters
    'spark_speed': (1.4, 3.6),    # how far it would fly with no fall, least and most, in sizes of the letters
    'spark_drag': 5.0,            # thrown hard and slowed by the air: of its way, 1 - e^(-this x the share flown) is behind it. A burst leaves the letters at once
    'spark_up': (-0.10, 0.35),    # the way it is thrown: this share of a quarter turn above the level, least and most; to the side its end of the words is on
    'spark_fall': 7.0,            # sizes of the letters a whole share, each whole share: they are thrown out and they fall, past the letters' foot
    'spark_foot': 0.30,           # struck on the letters' foot: this share of their size under their middle
    'spark_tail': 0.10,           # it draws the way it came in this share behind it
    'pip_halo': (0.50, 0.78),     # the halo's soft radius at its low and its high, in sizes of the pip
    'pip_light': (0.18, 0.62),    # the halo's share of gold at its low and its high
    'pip_steady': 0.5,            # FLASHING OFF: where between low and high the steady halo stands
    # STAND-INS OF THIS SHEET for two counts no share of the schedule gives yet (my question in the mail): the steps of one turn of the rays and of
    # one breath of the newest pip. The drawers take a share that goes round (0 to 1); the sheet makes it from the step.
    'turn_steps': 2880,
    'breath_steps': 72,
    'drop': 0.35,                 # STAND-IN (the apps builder's fall): the words begin this share of their size over their line
}
PALEST = L.mix(GOLD, BONE, LOOK2['palest'])


def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def smooth(u):
    u = clamp(u)
    return u * u * (3 - 2 * u)


# ---- the place the layer gives ---------------------------------------------------------------------------------------------------------
class Place:
    """A window's field and the places the layer will give the drawers: the knight (read from what the still DREW), the words' box, a pip."""

    def __init__(self, win):
        folder, self.floor = FIELDS[win]
        look, state, age = STILL
        d = ROOT / folder
        j = json.loads((d / f'reach-{win}-{look}-{state}.json').read_text())
        st = next(s for s in j['stills'] if s['age'] == age)
        self.win, self.tick = win, st['tick']
        self.field = np.asarray(Image.open(d / f'reach-{win}-{look}-{state}-a{age}.png').convert('RGB')).astype(np.float32)
        self.H, self.W = self.field.shape[:2]
        if (self.W, self.H) != (j['width'], j['height']):
            S.die('a still is not its window')
        self.knight = (st['drawn']['knight']['px'], st['drawn']['knight']['py'])
        self.shape = L.SHAPES[win]
        self.lay = L.layout(self.shape, self.W)
        self.p = self.lay['ppp']
        hud = json.loads((ROOT / f'src/ui/layouts/hud/hud_wave_{self.shape}.json').read_text())
        field = next(e for e in hud['elements'] if e['name'].startswith('the field'))
        unit = self.W / field['box'][2]
        slot = next(e for e in hud['elements'] if e['name'] == 'weapon slot 1')
        self.pip = next(c for c in slot['children'] if c['name'].endswith('rank pip 1'))['box'][2] * unit
        self.size = self.lay['letters'] * self.p
        self.font = L.heading_font(self.size)
        self.text_w = self.font.getlength(L.HEADING)
        self.cx, self.cy = self.W / 2, self.lay['top'] * self.p + self.size / 2
        self.rx, self.ry = LOOK2['rays_rx'] * self.text_w, LOOK2['rays_ry'] * self.size
        self.R, self.r0 = LOOK2['ring_reach'] * min(self.W, self.H), LOOK2['ring_start'] * min(self.W, self.H)
        self.rays = L.deal_rays()
        self.sparks = {}


# ---- THE FOUR DRAWERS: a share in, paint out; no time, no setting ----------------------------------------------------------------------------
def ring_radius(g, share):
    return g.r0 + (g.R - g.r0) * (1 - (1 - share) ** 2)


def draw_ring(img, g, share, flashing=True):
    """The gold ring's run out from the knight: `share` 0 at the knight, toward 1 at its end. Born a broad band, it thins as it runs."""
    kx, ky = g.knight
    r = ring_radius(g, share)
    w0, w1 = LOOK2['ring_width']
    w = (w1 + (w0 - w1) * (1 - share) ** LOOK2['ring_thin']) * g.p
    A = LOOK2['ring_light'] * (1 - share ** LOOK2['ring_fade'])
    if not flashing:
        A *= LOOK2['ring_calm'] * clamp(share / LOOK2['ring_rise'])
    pad = int(r + 6 * w + 2)
    x0, y0 = int(kx) - pad, int(ky) - pad
    yy, xx = np.mgrid[y0:y0 + 2 * pad, x0:x0 + 2 * pad].astype(np.float32)
    d = np.hypot(xx + 0.5 - kx, yy + 0.5 - ky) - r
    line = np.exp(-(d / w) ** 4)
    core = np.exp(-(d / (LOOK2['ring_core'] * w)) ** 2)
    wake = np.where(d < 0, np.exp(d / (5 * w)), 0) * LOOK2['ring_wake']
    col = GOLD + (PALEST - GOLD) * core[..., None]
    L.over(img, x0, y0, col.astype(np.float32), (A * np.maximum(line, wake)).astype(np.float32))


def draw_rays(img, g, light, turn):
    """The rays behind the words. `light` 0 to 1 (the words' own light and fall, given by the stage); `turn` a share of one turn, 0 where they stand still."""
    if light <= 0:
        return
    x0, y0 = int(g.cx - g.rx), int(g.cy - g.ry)
    w, h = int(2 * g.rx), int(2 * g.ry)
    yy, xx = np.mgrid[y0:y0 + h, x0:x0 + w].astype(np.float32)
    dx, dy = (xx + 0.5 - g.cx) / g.rx, (yy + 0.5 - g.cy) / g.ry
    rho = np.hypot(dx, dy)
    th = np.arctan2(dy, dx)
    fan = np.zeros_like(rho)
    for phi, sig, wt, way in g.rays:
        d = np.angle(np.exp(1j * (th - phi - way * 2 * math.pi * turn)))
        fan = np.maximum(fan, wt * np.exp(-(d / sig) ** 2))
    reach = np.clip(1 - rho, 0, 1)
    a = light * (LOOK2['rays_light'] * fan * reach ** 1.3 + LOOK2['rays_glow'] * reach ** 2)
    col = GOLD + (PALEST - GOLD) * (np.clip(1 - rho * 2.2, 0, 1) * LOOK2['rays_pale'])[..., None]
    L.over(img, x0, y0, col.astype(np.float32), a.astype(np.float32))


def deal_sparks(g, most, flashing):
    """`most` sparks, no more: all are struck at the burst, so never more than `most` live. Each: when it is struck and how long it lives (shares
    of the sparks' life), where on the words' foot, and its way, in sizes of the letters."""
    key = (most, flashing)
    if key in g.sparks:
        return g.sparks[key]
    r = L.rng(SEED)
    out = []
    n = int(most)
    lo = LOOK2
    for i in range(n):
        side = (i + 0.5) / n * 2 - 1 + (r() - 0.5) * (1.5 / n)
        rise = (lo['spark_up'][0] + (lo['spark_up'][1] - lo['spark_up'][0]) * r()) * math.pi / 2
        vx, vy = (1.0 if side >= 0 else -1.0) * math.cos(rise) * (0.35 + 0.65 * r()), -math.sin(rise)
        norm = 1.0
        speed = (lo['spark_speed'][0] + (lo['spark_speed'][1] - lo['spark_speed'][0]) * r()) * g.size
        life = lo['spark_life'][0] + (lo['spark_life'][1] - lo['spark_life'][0]) * r()
        foot, size, late = r(), r(), r()
        born = lo['burst'] + (lo['burst_spread'] * (i % 2) if flashing else lo['burst_spread_off'] * late)
        out.append({'born': born, 'life': min(life, 1 - born), 'ox': side * 0.52 * g.text_w, 'oy': lo['spark_foot'] * g.size * (0.6 + 0.4 * foot),
                    'vx': vx / norm * speed, 'vy': vy / norm * speed, 'size': (lo['spark_size'][0] + (lo['spark_size'][1] - lo['spark_size'][0]) * size) * g.size})
    g.sparks[key] = out
    return out


def sparks_alive(g, share, most, flashing=True):
    return [s for s in deal_sparks(g, most, flashing) if s['born'] <= share < s['born'] + s['life']]


def draw_sparks(img, g, share, most, flashing=True):
    """The sparks: `share` of their life that is gone, `most` alive at once. Each a head and the streak of the way it came: thrown out to its side and a little up, then falling."""
    fall = LOOK2['spark_fall'] * g.size
    for s in sparks_alive(g, share, most, flashing):
        age = (share - s['born']) / s['life']
        tau = share - s['born'] + LOOK2['burst_spread']             # on its first step it has flown a step already: a streak, never a dot on a row
        size = s['size'] * (1 - 0.45 * age)
        light = (1 - age) ** 0.8
        k = LOOK2['spark_drag']
        flown, pace = 1 - math.exp(-k * tau), k * math.exp(-k * tau)
        x = g.cx + s['ox'] + s['vx'] * flown
        y = g.cy + s['oy'] + s['vy'] * flown + 0.5 * fall * tau * tau
        vx, vy = s['vx'] * pace, s['vy'] * pace + fall * tau
        back = min(tau, LOOK2['spark_tail'])
        lx, ly = vx * back, vy * back
        ln = math.hypot(lx, ly)
        pad = int(ln + size * 3 + 3)
        x0, y0 = int(x) - pad, int(y) - pad
        yy, xx = np.mgrid[y0:y0 + 2 * pad, x0:x0 + 2 * pad].astype(np.float32)
        ddx, ddy = xx + 0.5 - x, yy + 0.5 - y
        core = np.exp(-(ddx ** 2 + ddy ** 2) / (0.6 * size) ** 2)
        if ln > 0.5:
            ux, uy = lx / ln, ly / ln
            along = -(ddx * ux + ddy * uy)
            across = ddx * uy - ddy * ux
            on = np.clip(along / ln, 0, 1)
            tail = np.where((along >= 0) & (along <= ln), (1 - on) * np.exp(-(across / (0.32 * size * (1 - 0.6 * on))) ** 2), 0)
        else:
            tail = 0
        a = light * np.clip(np.maximum(core, 0.75 * tail), 0, 1)
        col = GOLD + (PALEST - GOLD) * core[..., None]
        L.over(img, x0, y0, col.astype(np.float32), a.astype(np.float32))


def pip_halo(breath):
    """The newest pip's pulse: `breath` a share that goes round (0 its low, a half its high); None where it does not pulse and has no halo."""
    if breath is None:
        return None
    return 0.5 - 0.5 * math.cos(2 * math.pi * breath)


# ---- a frame: the field dimmed by the schedule, the stand-ins, and the paint ------------------------------------------------------------------
FORMS = {'moving': 'moving', 'calm': 'Reduce Motion', 'steady': 'Flashing off'}


def frame(g, rows, step, form, paint=True, breath_at=None, only=None):
    """form: moving; calm (Reduce Motion: the schedule's own calm rows); steady (Flashing off: the moving rows, no share changed, the drawers' steady forms)."""
    row = rows[(form == 'calm', step)]
    p, st = row['parts'], row['stage']
    flashing = form != 'steady'
    img = g.field * np.float32(p['field'])
    part = lambda name: paint and (only is None or only == name)
    if part('ring') and p['ring'] is not None:
        draw_ring(img, g, p['ring'], flashing)
    w = st['words']
    open_ = w['light'] * smooth(w['fall']) if w else 0.0
    L.draw_plate(img, g, open_)
    if part('rays') and p['rays'] is not None:
        draw_rays(img, g, open_, (step % LOOK2['turn_steps']) / LOOK2['turn_steps'] if p['rays'] == 'turning' else 0.0)
    if w:
        L.draw_heading(img, g, {'head': w['light'], 'scale': w['scale'], 'drop': -(1 - w['fall']) * LOOK2['drop'], 'sparks': None, 'steady': 0.0, 'sweep': None}, frozenset())
    if part('sparks') and p['sparks'] is not None:
        draw_sparks(img, g, p['sparks']['share'], p['sparks']['most'], flashing)
    if form == 'calm':
        halo = None                                                    # rule 14: the newest pip keeps its own state and does not pulse
    elif form == 'steady':
        halo = LOOK2['pip_steady']                                     # a steady highlight in the pulse's place
    else:
        halo = pip_halo(((step if breath_at is None else breath_at) % LOOK2['breath_steps']) / LOOK2['breath_steps'])
    m = {'cards': [(c['light'], (1 - c['rise']) ** 3 * 0.22) for c in p['cards']], 'tools': p['tools'], 'chosen': None, 'pip': halo}
    L.LOOK['pip_halo'], L.LOOK['pip_light'] = LOOK2['pip_halo'], LOOK2['pip_light']
    L.draw_cards(img, g, m, frozenset(('pip',)) if part('pip') else frozenset())
    return np.clip(np.rint(img), 0, 255).astype(np.uint8)


def lum(a):
    a = a.astype(np.float32)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def boxes(g):
    """The two crops of a cell, at 100 percent: at the words (rays, sparks) and at the knight (the ring)."""
    ww = int(min(g.W, 2 * g.rx + 0.6 * g.size))
    wh = int(g.cy + g.ry + 1.1 * g.size)
    kw = int(min(g.W, 2 * (g.R + 10 * g.p)))
    return (int(g.cx - ww / 2), 0, ww, wh), (int(clamp(g.knight[0] - kw / 2, 0, g.W - kw)), int(g.knight[1] - kw / 2), kw, kw)


def cut(a, b):
    x, y, w, h = b
    return a[y:y + h, x:x + w]


def read_ring(g, with_, without, share):
    """The ring read back from the drawn still (the ring alone beside the still with no paint): a circle fitted by least squares to the band of
    the paint (every pixel at half of its strong light or more; the radius is the middle of that band), so that an arc the words or a card cover, or the window cuts, moves nothing.
    The knight's place only says where to look (a box of one and a half radii about him); the middle and the radius are the paint's."""
    d = np.abs(with_.astype(int) - without.astype(int)).sum(axis=2).astype(np.float32)
    kx, ky = g.knight
    want = ring_radius(g, share)
    y0, y1 = max(0, int(ky - want * 1.5)), min(g.H, int(ky + want * 1.5))
    x0, x1 = max(0, int(kx - want * 1.5)), min(g.W, int(kx + want * 1.5))
    sub = d[y0:y1, x0:x1]
    lit = sub[sub > 12]
    if lit.size < 50:
        return None
    top = float(np.percentile(lit, 99))                       # the paint's strong light; what lies under it (a shadow, a dark body) moves the very top
    ys, xs = np.nonzero(sub >= 0.5 * top)
    if len(ys) < 50:
        return None
    X, Y = x0 + xs + 0.5, y0 + ys + 0.5
    A = np.stack([X, Y, np.ones(len(X))], axis=1).astype(np.float64)
    sol, *_ = np.linalg.lstsq(A, (X * X + Y * Y).astype(np.float64), rcond=None)
    cx, cy = sol[0] / 2, sol[1] / 2
    r = float(np.median(np.hypot(X - cx, Y - cy)))            # the middle of the band, where half of its strong paint lies inside and half outside
    seen = len(np.unique(np.round(np.degrees(np.arctan2(Y - cy, X - cx))).astype(int)))
    return {'radius_px': round(float(r), 2), 'radius_wanted_px': round(float(want), 2), 'middle_from_the_knight_px': [round(float(cx - kx), 2), round(float(cy - ky), 2)],
            'band_px': int(len(X)), 'degrees_of_the_round_seen': int(min(360, seen))}


def times3(a):
    return np.repeat(np.repeat(a, 3, axis=0), 3, axis=1)


def main():
    if not MAIN or not PARTS:
        S.die('say DK_MAIN (the main the stills are of) and DK_PARTS (the sha of the schedule)')
    data = json.loads(SHARES.read_text())
    rows = {(r['reduce'], r['step']): r for r in data['rows']}
    faults = {}
    fp = HERE / 'faults/shares.txt'
    if fp.exists():
        for l in fp.read_text().splitlines():
            if ' | ' in l:
                k, t = l.split(' | ', 1)
                faults.setdefault(k.strip(), []).append(t)
    measures = {'schedule': PARTS, 'main': MAIN, 'look': {k: v for k, v in LOOK2.items()}, 'windows': {}}
    for win in ('wide', 'phoneUpright'):
        g = Place(win)
        says = L.SAYS[win]
        wb, kb = boxes(g)
        M = {'floor': g.floor, 'tick': g.tick, 'knight_px': [round(v, 2) for v in g.knight], 'words_crop': wb, 'knight_crop': kb, 'moments': {}}
        # the words' own brightest light, on the stand-ins alone, at rest
        rest = frame(g, rows, MOMENTS[-1], 'moving', paint=False)
        x0, y0, fill, _ = L.letters_mask(g, 1.0, 0.0)
        hh, ww = fill.shape
        words_l = lum(rest[y0:y0 + hh, x0:x0 + ww])[fill > 0.99]
        words_top = float(words_l.max())
        M['the_words_brightest_light'] = round(words_top, 2)
        grid_w = {f: [] for f in ('moving', 'calm')}
        grid_k = {f: [] for f in ('moving', 'calm')}
        equal, least = [], None
        for step in MOMENTS:
            mm = {}
            pics = {}
            for form in ('moving', 'calm', 'steady'):
                on, off = frame(g, rows, step, form), frame(g, rows, step, form, paint=False)
                pics[form] = on
                mine = np.abs(on.astype(int) - off.astype(int)).max(axis=2) > 2
                top = float(lum(on)[mine].max()) if mine.any() else 0.0
                if top > words_top + 0.5:
                    S.die(f'{says} step {step} {form}: the paint is brighter ({top:.1f}) than the words ({words_top:.1f})')
                r = rows[(form == 'calm', step)]
                mm[form] = {'paint_px': int(mine.sum()), 'paint_share_of_the_window': round(float(mine.mean()), 4), 'brightest_paint_light': round(top, 2),
                            'shares': {'field': r['parts']['field'], 'ring': r['parts']['ring'], 'sparks': r['parts']['sparks'], 'rays': r['parts']['rays'], 'words': r['stage']['words']}}
                if form != 'calm' and r['parts']['ring'] is not None:
                    mm[form]['ring_read_back'] = read_ring(g, frame(g, rows, step, form, only='ring'), off, r['parts']['ring'])
                if form != 'calm' and r['parts']['sparks'] is not None:
                    mm[form]['sparks_alive'] = len(sparks_alive(g, r['parts']['sparks']['share'], r['parts']['sparks']['most'], form != 'steady'))
            for crop, grid, name in ((wb, grid_w, 'words'), (kb, grid_k, 'knight')):
                a, b = cut(pics['moving'], crop), cut(pics['calm'], crop)
                n = int((a != b).any(axis=2).sum())
                mm[f'moving_differs_from_calm_at_the_{name}_px'] = n
                if n == 0:
                    S.die(f'{says} step {step}: the moving form and Reduce Motion are one picture at the {name}')
                least = n if least is None else min(least, n)
                grid[('moving')].append(a)
                grid[('calm')].append(b)
            M['moments'][str(step)] = mm
        # between the moments of one row: which neighbours are one picture
        for form in ('moving', 'calm'):
            for grid, name in ((grid_w, 'words'), (grid_k, 'knight')):
                for i in range(len(MOMENTS) - 1):
                    if not (grid[form][i] != grid[form][i + 1]).any():
                        equal.append((form, name, MOMENTS[i], MOMENTS[i + 1]))
        if any(e[0] == 'moving' and e[1] == 'words' for e in equal):
            S.die(f'{says}: two moving moments at the words are one picture: {equal}')
        M['one_picture'] = equal
        M['least_differing_px_moving_beside_calm'] = least
        # the pips, at 300 percent: low and high of the breath; Flashing off's steady; Reduce Motion's own state
        size, places, newest = L.pip_places(g, 1)
        px, py = places[newest]
        pw = int(size * 9)
        pb = (int(px - pw / 2), int(py - pw / 2), pw, pw)
        pips, pl = [], []
        for label, form, at in (('breath 0: low', 'moving', 0), ('breath a half: high', 'moving', LOOK2['breath_steps'] // 2),
                                ('Flashing off: steady, half way between the two', 'steady', 0), ('Reduce Motion: its own state, no halo', 'calm', 0)):
            pips.append(times3(cut(frame(g, rows, MOMENTS[-1], form, breath_at=at), pb)))
            pl.append(label)
        for i in range(len(pips)):
            for k in range(i + 1, len(pips)):
                if not (pips[i] != pips[k]).any():
                    S.die(f'{says}: two pip states are one picture: {pl[i]} / {pl[k]}')
        M['pip'] = {'size_px': round(size, 2), 'crop': pb, 'states': pl}
        # FLASHING: for the ring alone and the sparks alone, the light the part adds to the whole window (the sum of its pixels' light, in whole
        # white pixels), step by step: the most it GAINS in one step, moving and under Flashing off. A part born whole on step 0 is counted.
        flash = {}
        bare = {step: lum(frame(g, rows, step, 'moving', paint=False)) for step in range(0, MOMENTS[-1] + 1)}
        for name in ('ring', 'sparks'):
            flash[name] = {}
            for form in ('moving', 'steady'):
                prev, worst, top = 0.0, (0.0, None), 0.0
                for step in range(0, MOMENTS[-1] + 1):
                    glow = float((lum(frame(g, rows, step, form, only=name)) - bare[step]).sum()) / 255.0
                    if glow - prev > worst[0]:
                        worst = (glow - prev, step)
                    top, prev = max(top, glow), glow
                flash[name][form] = {'most_light_gained_in_one_step_white_px': round(worst[0], 1), 'on_step': worst[1], 'most_light_at_once_white_px': round(top, 1)}
            if not flash[name]['steady']['most_light_gained_in_one_step_white_px'] < flash[name]['moving']['most_light_gained_in_one_step_white_px']:
                S.die(f'{says}: under Flashing off the {name} gains as much light in one step as the moving form: {flash[name]}')
        M['flashing'] = flash
        measures['windows'][win] = M

        col_w = max(wb[2], kb[2])
        cols = [f'step {s}' for s in MOMENTS]

        def named(form, name):
            runs = []
            for f, n, a, b in equal:
                if f == form and n == name:
                    if runs and runs[-1][1] == a:
                        runs[-1][1] = b
                    else:
                        runs.append([a, b])
            return ''.join(f'; steps {a} to {b} are ONE PICTURE' for a, b in runs)

        grid = [(f'moving, at the words{named("moving", "words")}', grid_w['moving']), (f'moving, at the knight{named("moving", "knight")}', grid_k['moving']),
                (f'Reduce Motion, at the words{named("calm", "words")}', grid_w['calm']), (f'Reduce Motion, at the knight{named("calm", "knight")}', grid_k['calm']),
                ('the newest pip at 300 percent', pips)]
        mv = M['moments']
        ring_lines = '; '.join(f'step {s}: share {mv[str(s)]["moving"]["shares"]["ring"]:.3f}, radius {mv[str(s)]["moving"]["ring_read_back"]["radius_px"]} px of {mv[str(s)]["moving"]["ring_read_back"]["radius_wanted_px"]} wanted, '
                               f'its middle {mv[str(s)]["moving"]["ring_read_back"]["middle_from_the_knight_px"]} px from the knight as drawn (0 wanted), {mv[str(s)]["moving"]["ring_read_back"]["degrees_of_the_round_seen"]} degrees of the round on the glass'
                               for s in MOMENTS if mv[str(s)]['moving'].get('ring_read_back'))
        head = [S.LINE,
                f'THE LEVEL UP MOMENT, {says}, {g.floor} of Land 1 (a still of the dev page of src/world/effects, main {MAIN}, tick {g.tick}, the view at the data\'s field_zoom_start), dimmed by the schedule\'s own `field` share; every cell at 100 percent but the pips.',
                f'THE SHARES ARE THE SCHEDULE\'S: partsOf and stageOf of src/app/hand-moment at {PARTS} (the cards and chests builder\'s), run for each step; the four drawers take a share and the place, no time and no setting. '
                f'MINE: the ring, the rays, the sparks, the pip\'s halo. STAND-INS, not mine: the words, the dark plate, the pill, the cards, the pips, the tools. NOT ON THE PAGE: the top strip, the XP bar, the sweep of light.',
                f'The five moments are MY PICK of the entrance\'s steps ({", ".join(str(m) for m in MOMENTS)}; the last is the step the input opens, by the schedule). Under Reduce Motion the schedule gives no ring and no sparks (null), the rays stand still and come with the words\' light; the pip keeps its own state.']
        foot = [f'MEASURED ON THE STILLS, {says}. The moving form beside Reduce Motion differs in every cell: {least} px at the least. '
                + ('Neighbours that are one picture are named on their row. ' if equal else '')
                + f'THE RING read back from the drawn still: {ring_lines}.',
                'THE SPARKS alive: ' + ', '.join(f'step {s}: {mv[str(s)]["moving"].get("sparks_alive", 0)}' for s in MOMENTS) + f' (the schedule\'s most: {rows[(False, MOMENTS[1])]["parts"]["sparks"]["most"]}). '
                f'NOTHING BRIGHTER THAN THE WORDS: the brightest light my paint leaves is {max(mv[str(s)][f]["brightest_paint_light"] for s in MOMENTS for f in ("moving", "calm", "steady")):.1f} of 255; the stand-in words\' brightest is {words_top:.1f}. '
                f'The most of the window the paint covers on a moment: {100 * max(mv[str(s)][f]["paint_share_of_the_window"] for s in MOMENTS for f in ("moving", "calm", "steady")):.2f} percent.',
                f'FLASHING OFF (no share changes; the drawers\' steady forms: the ring\'s light comes up over two fifths of its run and stands at {LOOK2["ring_calm"]} of the moving form\'s, the sparks are struck over a fifth of their life '
                f'and not on one step, the pip stands steady). The light a part adds to the window, in whole white pixels, the most it GAINS in one step over every step of the entrance: '
                + '; '.join(f'the {n}: moving {flash[n]["moving"]["most_light_gained_in_one_step_white_px"]:.0f} (step {flash[n]["moving"]["on_step"]}), Flashing off {flash[n]["steady"]["most_light_gained_in_one_step_white_px"]:.0f} (step {flash[n]["steady"]["on_step"]})' for n in ('ring', 'sparks'))
                + '. Its stills are not on this page but the pip\'s.',
                'THE PIP ROW, left to right: ' + '; '.join(pl) + '. The breath is a share that goes round; the schedule gives none yet, the sheet makes it from the step.']
        im = RS.page(f'Dusk Knight: the Level Up moment\'s paint against the schedule\'s shares, {says}', head, cols, col_w, grid, foot, faults.get(win, ['(the faults are written after looking)']) + faults.get('pick', []))
        name, size_b = S.save(im, f'Dusk Knight - Level Up paint against the shares, five moments, moving and Reduce Motion, {says}, {g.floor} - main {MAIN}')
        M['file'], M['bytes'] = name, size_b
    S.OUT.mkdir(parents=True, exist_ok=True)
    (S.OUT / 'level-up-shares-measures.json').write_text(json.dumps(measures, indent=1))
    print('measures:', S.OUT / 'level-up-shares-measures.json')


if __name__ == '__main__':
    main()
