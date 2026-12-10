#!/usr/bin/env python3
"""THE PAINT OF THE LEVEL UP MOMENT, ON SHEETS (kit/addenda/037-level-up-is-a-moment.md, rules 11, 14, 17).

A SHEET SCRIPT, NOT THE GAME: nothing here is loaded by the game and nothing of the game is cut by it. It lays
my look of the six paints (the slow rays, the sparks, the ring from the knight, the sweep across the letters, the
newest pip's pulse, the XP bar's pulse) over stills of the BUILT page, with the heading, the plate, the pill,
the cards and the tools as plain stand-ins (theirs are the kit builder's and the apps builder's).

  python3 -u assets-src/fx-levelup/sheet.py           (env: DK_STILLS the folder of stills.mjs, DK_MAIN the main they
                                                        were made from, DK_OUT the folder of the sheets)

No number of the game is typed: the times and shares are read by name from the addendum's own lines, the layout
from the plan's lines it quotes, the HUD's boxes from src/ui/layouts/hud, the colours from src/data/settings.json,
the heading's words from src/data/text.json. What IS typed is the LOOK below, each a PICK of this sheet.
Nothing moves by a wall clock or a random of the machine: a state is a time, and the sparks are dealt by a counted
generator from seed 20261202.
"""
import io, json, math, os, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
STILLS = Path(os.environ.get('DK_STILLS', '/tmp/lvl/keep'))
OUT = Path(os.environ.get('DK_OUT', str(HERE / 'proof')))
MAIN = os.environ.get('DK_MAIN', '')
ADDENDUM = 'kit/addenda/037-level-up-is-a-moment.md'
ADDENDUM_REF = os.environ.get('DK_ADDENDUM_REF', 'origin/lead/addenda-037')
SEED = 20261202
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')

# ---- THE LOOK (every value a PICK of this sheet; none is a number of the game) ---------------------------------
LOOK = {
    'ring_reach': 0.30,        # the ring's last radius, as a share of the window's shorter side
    'ring_start': 0.04,        # its first radius, the same share (it starts at the horse's girth, not on the knight)
    'ring_light': 0.95,        # its strongest share of gold
    'ring_fade': 2.2,          # how late it fades (the share left is 1 - u^this)
    'ring_width_pt': (4.0, 1.6),  # the soft half width of its line at the start and at the end, in points
    'ring_wake': 0.22,         # the faint glow it leaves inside itself, as a share of the line's light
    'rays': 12,                # how many rays
    'ray_rx': 0.64,            # their reach to the sides, in widths of the heading's words
    'ray_ry': 1.25,            # their reach up and down, in sizes of the heading's letters
    'ray_turn_s': 48.0,        # one turn of the rays takes this long: slow
    'ray_light': 0.50,         # a ray's strongest share of gold
    'ray_glow': 0.22,          # the still glow under the rays, strongest share
    'spark_born': 60,          # sparks dealt over the entrance (never more alive than the setting allows)
    'spark_life_s': (0.24, 0.40),
    'spark_size_pt': (2.4, 5.0),
    'spark_speed_pt': (60.0, 230.0),  # points a second
    'spark_fall_pt': 260.0,    # points a second, each second
    'sweep_width': 0.30,       # the band's soft half width, in sizes of the letters
    'sweep_lean': 0.40,        # its lean (the tangent of its angle from upright)
    'sweep_light': 0.95,       # its strongest share of pale gold over the letters
    'steady_light': 0.40,      # the steady highlight on the letters' upper part where no sweep runs
    'pip_period_s': 1.2,       # one breath of the newest pip
    'pip_halo': (0.50, 0.78),  # the halo's soft radius at its low and its high, in sizes of the pip
    'pip_light': (0.18, 0.62), # the halo's share of gold at its low and its high
    'pip_steady': 0.5,         # where between low and high the steady highlight stands
    'xp_light': 0.80,          # the XP bar's pulse, strongest share of gold on the bar's rim
    'xp_fill': 0.18,           # how much of it lies on the bar's fill, as a share of the rim's
    'xp_glow_pt': 2.0,         # the soft edge of light outside the bar, in points
    'xp_steady': 0.55,         # the steady highlight of the bar where no pulse runs
    'peak_share': 0.6,         # STAND-IN (the apps builder's easing): the heading is at its largest at this share of its time
}
MOVED = 8  # a pixel counts as lit by the paint where a channel moved by more than this of 255


def die(msg):
    sys.exit(f'sheet.py: {msg}')


# ---- what is read by name --------------------------------------------------------------------------------------
def addendum_text():
    p = ROOT / ADDENDUM
    if p.exists():
        return p.read_text(), f'{ADDENDUM} of this tree'
    r = subprocess.run(['git', '-C', str(ROOT), 'show', f'{ADDENDUM_REF}:{ADDENDUM}'], capture_output=True, text=True)
    if r.returncode:
        die(f'no addendum 037 in the tree nor at {ADDENDUM_REF}')
    sha = subprocess.run(['git', '-C', str(ROOT), 'rev-parse', ADDENDUM_REF], capture_output=True, text=True).stdout.strip()
    return r.stdout, f'{ADDENDUM} at {ADDENDUM_REF} = {sha}'


ADD, ADD_FROM = addendum_text()
ADD_LINES = ADD.split('\n')


def line_of(pattern):
    for i, l in enumerate(ADD_LINES):
        if re.search(pattern, l):
            return i + 1, l
    die(f'the addendum has no line {pattern}')


def setting(name):
    n, l = line_of(rf'^- `{re.escape(name)}` = ')
    raw = l.split(' = ', 1)[1].strip()
    vals = [float(v.strip().removesuffix(' s')) for v in raw.split(',')]
    return vals[0] if len(vals) == 1 else vals


S = {n: setting(n) for n in (
    'level_up_field_light', 'level_up_dim_s', 'level_up_ring_s', 'level_up_xp_pulse_s', 'level_up_heading_from_s',
    'level_up_heading_s', 'level_up_heading_scales', 'level_up_sparks_from_s', 'level_up_sparks_s', 'level_up_sparks_most',
    'level_up_cards_from_s', 'level_up_card_rise_s', 'level_up_card_gap_s', 'level_up_tools_from_s', 'level_up_tools_fade_s',
    'level_up_input_opens_s', 'level_up_choice_pulse_s', 'level_up_choice_fall_s', 'level_up_choice_lift_from_s',
    'level_up_choice_lift_s', 'level_up_choice_s', 'level_up_reduce_motion_fade_s')}
NUM = r'([\d.]+)'
LAYOUT_RE = {
    'computer': (r'> - Computer, (\d+) x (\d+) px at ' + NUM + r' px per pt .*?: letters ' + NUM + ', top ' + NUM + r'\. Pill ' + NUM
                 + r'\. Cards ' + NUM + ' x ' + NUM + ', gap ' + NUM + ', top ' + NUM + r' \(row ' + NUM + r' wide\).*?Tools ' + NUM + ', top ' + NUM + ', gap ' + NUM),
    'upright_phone': (r'> - Upright phone, (\d+) x (\d+): .*?Letters ' + NUM + ', top ' + NUM + r'\. Pill ' + NUM
                      + r'\. Cards ' + NUM + ' x ' + NUM + ', gap ' + NUM + ', top ' + NUM + r' \(row ' + NUM + r' wide\).*?Tools ' + NUM + ', top ' + NUM + ', gap ' + NUM),
}


def layout(shape, width):
    n, l = line_of(LAYOUT_RE[shape])
    g = [float(v) for v in re.search(LAYOUT_RE[shape], l).groups()]
    if shape == 'computer':
        ppp, g = g[2], g[3:]
    else:
        ppp, g = width / g[0], g[2:]
    keys = ('letters', 'top', 'pill', 'card_w', 'card_h', 'card_gap', 'card_top', 'row', 'tool', 'tool_top', 'tool_gap')
    return {'line': n, 'ppp': ppp, **dict(zip(keys, g))}


SETTINGS = json.loads((ROOT / 'src/data/settings.json').read_text())
TEXT = json.loads((ROOT / 'src/data/text.json').read_text())['strings']
HEADING = TEXT['run.card.title']


def colour(name):
    raw = SETTINGS[name]['raw']
    return np.array([int(raw[i:i + 2], 16) for i in (1, 3, 5)], dtype=np.float32)


def mix(a, b, t):
    return a + (b - a) * t


GOLD = colour('elite_rim_gold_rgb')
LIGHT = colour('veteran_ring_light_rgb')
BONE = mix(LIGHT, GOLD, 1 / 3)            # the palest the paint goes (src/world/effects/banner.ts, BONE): never white
DARK = colour('elite_rim_dark_rgb')
_n, _l = line_of(r'stroke #[0-9A-Fa-f]{6}, fill #[0-9A-Fa-f]{6}')
DANGER = [np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) for h in re.findall(r'#([0-9A-Fa-f]{6})', _l)[:2]]
DANGER_LINE = _n
FONT_FILE = ROOT / 'public/assets/ui/fonts/Vollkorn-wght.ttf'
SHAPES = {'wide': 'computer', 'phoneUpright': 'upright_phone'}
SAYS = {'wide': 'computer', 'phoneUpright': 'upright phone'}


def heading_font(size):
    f = ImageFont.truetype(str(FONT_FILE), max(4, int(round(size))))
    f.set_variation_by_name('Bold')
    return f


def label_font(size=15, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def smooth(u):
    u = clamp(u)
    return u * u * (3 - 2 * u)


def rng(seed):
    a = seed & 0xFFFFFFFF

    def nxt():
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return nxt


# ---- a window's ground: the built page's still, its HUD read back from the drawn picture --------------------------
class Ground:
    def __init__(self, window, step):
        self.window, self.step = window, step
        self.meta = json.loads((STILLS / f'{window}-{step}.json').read_text())
        self.on = np.asarray(Image.open(STILLS / f'{window}-{step}.png').convert('RGB')).astype(np.float32)
        self.off = np.asarray(Image.open(STILLS / f'{window}-{step}.field.png').convert('RGB')).astype(np.float32)
        self.H, self.W = self.on.shape[:2]
        if (self.W, self.H) != (self.meta['width'], self.meta['height']):
            die('a still is not its window')
        self.shape = SHAPES[window]
        self.lay = layout(self.shape, self.W)
        self.p = self.lay['ppp']
        hud = json.loads((ROOT / f'src/ui/layouts/hud/hud_wave_{self.shape}.json').read_text())
        el = {e['name']: e for e in hud['elements'] if 'name' in e}
        field = next(e for e in hud['elements'] if e['name'].startswith('the field'))
        self.unit = self.W / field['box'][2]
        self.hud = np.any(self.on != self.off, axis=2)          # where the interface is drawn: read from the picture
        self.box = {n: [v * self.unit for v in e['box']] for n, e in el.items() if 'box' in e}
        v = self.meta['view']
        self.K = self.W / v['w']
        self.knight = (self.W / 2 + (self.meta['rider']['x'] - v['x']) * self.K, self.H / 2 + (self.meta['rider']['y'] - v['y']) * self.K)
        slot = next(e for e in hud['elements'] if e['name'] == 'weapon slot 1')
        self.pip = next(c for c in slot['children'] if c['name'].endswith('rank pip 1'))['box'][2] * self.unit
        self.xp_layout = self.box['experience bar']
        self.xp = self.drawn_box(self.xp_layout, 3)
        self.font = heading_font(self.lay['letters'] * self.p)
        self.text_w = self.font.getlength(HEADING)
        self.size = self.lay['letters'] * self.p
        self.cx = self.W / 2
        self.cy = self.lay['top'] * self.p + self.size / 2
        self.rx, self.ry = LOOK['ray_rx'] * self.text_w, LOOK['ray_ry'] * self.size
        self.R = LOOK['ring_reach'] * min(self.W, self.H)
        self.r0 = LOOK['ring_start'] * min(self.W, self.H)
        self.sparks = deal_sparks(self)
        self.rays = deal_rays()
        self.lit = np.zeros((self.H, self.W), bool)
        for n, b in self.box.items():
            if n == 'experience bar' or re.fullmatch(r'(weapon|relic) slot \d+( ready (frame|star))?', n):
                x0, y0, x1, y1 = self.px(b, 4)
                self.lit[y0:y1, x0:x1] = True
        self.lit &= self.hud
        self.clock = np.zeros((self.H, self.W), bool)
        for n in [n for n in self.box if n.startswith('clock')]:
            x0, y0, x1, y1 = self.px(self.box[n], 8)
            self.clock[y0:y1, x0:x1] = True
        yy, xx = np.mgrid[0:self.H, 0:self.W]
        self.yy, self.xx = yy.astype(np.float32), xx.astype(np.float32)

    def px(self, b, pad=0):
        return (max(0, int(math.floor(b[0] - pad))), max(0, int(math.floor(b[1] - pad))),
                min(self.W, int(math.ceil(b[0] + b[2] + pad))), min(self.H, int(math.ceil(b[1] + b[3] + pad))))

    def drawn_box(self, b, pad):
        x0, y0, x1, y1 = self.px(b, pad)
        m = self.hud[y0:y1, x0:x1]
        ys, xs = np.where(m.any(axis=1))[0], np.where(m.any(axis=0))[0]
        if not len(ys):
            die('the XP bar is not in the drawn picture')
        return [x0 + xs[0], y0 + ys[0], xs[-1] - xs[0] + 1, ys[-1] - ys[0] + 1]

    def red_cloth(self):
        """The knight as DRAWN: the middle of his red cloth near the place the state gives (interface off)."""
        kx, ky = self.knight
        r = int(0.9 * self.K)
        x0, y0 = int(kx) - r, int(ky) - r
        c = self.off[y0:y0 + 2 * r, x0:x0 + 2 * r]
        m = (c[..., 0] > 140) & (c[..., 1] < 70) & (c[..., 2] < 80)
        if m.sum() < 40:
            return None
        ys, xs = np.nonzero(m)
        return (x0 + xs.mean() - kx, y0 + ys.mean() - ky, int(m.sum()))


def deal_rays():
    r = rng(SEED + 1)
    n = LOOK['rays']
    return [((i + 0.5 * (r() - 0.5)) / n * 2 * math.pi, math.radians(4.0 + 6.0 * r()), 0.55 + 0.45 * r(), -1.0 if i % 3 == 2 else 1.0) for i in range(n)]


def deal_sparks(g):
    """Sparks dealt in the order of their births; one is born only while fewer than the setting's most are alive."""
    r = rng(SEED)
    t0, t1 = S['level_up_sparks_from_s'], S['level_up_sparks_from_s'] + S['level_up_sparks_s']
    peak = S['level_up_heading_from_s'] + S['level_up_heading_s'] * LOOK['peak_share']
    land = S['level_up_heading_from_s'] + S['level_up_heading_s']
    births = []
    n = LOOK['spark_born']
    for i in range(n):
        k = i / n
        if k < 0.25:
            tb = t0 + (peak - 0.03 - t0) * r()            # a few as the words drop
        elif k < 0.75:
            tb = peak - 0.03 + 0.07 * r()                 # the burst as the words are at their largest
        else:
            tb = peak + 0.04 + (land - peak) * r()        # the last as they settle
        life = LOOK['spark_life_s'][0] + (LOOK['spark_life_s'][1] - LOOK['spark_life_s'][0]) * r()
        turn = 2 * math.pi * r()                              # where on the words' rim it is struck
        ang = turn + (r() - 0.5) * 0.9                        # and it flies outward from there
        speed = LOOK['spark_speed_pt'][0] + (LOOK['spark_speed_pt'][1] - LOOK['spark_speed_pt'][0]) * r()
        births.append({'tb': tb, 'life': min(life, t1 - tb), 'ox': math.cos(turn) * 0.50 * g.text_w * (0.7 + 0.3 * r()), 'oy': math.sin(turn) * 0.42 * g.size,
                       'vx': math.cos(ang) * speed * g.p, 'vy': math.sin(ang) * speed * g.p,
                       'size': (LOOK['spark_size_pt'][0] + (LOOK['spark_size_pt'][1] - LOOK['spark_size_pt'][0]) * r()) * g.p, 'ph': r()})
    births.sort(key=lambda s: s['tb'])
    alive, kept = [], []
    for s in births:
        alive = [a for a in alive if a['tb'] + a['life'] > s['tb']]
        if len(alive) < int(S['level_up_sparks_most']) and s['life'] > 0.05:
            alive.append(s)
            kept.append(s)
    return kept


def sparks_alive(g, t):
    return [s for s in g.sparks if s['tb'] <= t < s['tb'] + s['life']]


# ---- the moment as times --------------------------------------------------------------------------------------
def heading_scale(hu):
    a, b, c = S['level_up_heading_scales']
    k = LOOK['peak_share']
    return a + (b - a) * smooth(hu / k) if hu < k else b + (c - b) * smooth((hu - k) / (1 - k))


def moment(phase, t, form):
    """What stands at time t of the entrance ('in') or of the choice ('out'); form: full, calm (Reduce Motion), steady (Flashing reduced or off)."""
    fl, dim = S['level_up_field_light'], S['level_up_dim_s']
    rm = S['level_up_reduce_motion_fade_s']
    hf, hs = S['level_up_heading_from_s'], S['level_up_heading_s']
    m = {'ring': None, 'xp': None, 'xp_steady': 0.0, 'sweep': None, 'steady': 0.0, 'sparks': None, 'chosen': None}
    if phase == 'in':
        m['light'] = 1 - (1 - fl) * clamp(t / dim)
        m['clock'] = clamp(t / dim)
        if form == 'calm':
            m['head'], m['scale'], m['drop'] = clamp(t / rm), S['level_up_heading_scales'][-1], 0.0
            m['rays'], m['ray_t'] = clamp(t / rm), 0.0
            m['cards'] = [(clamp(t / rm), 0.0)] * 3
            m['tools'] = clamp(t / rm)
            m['pip'] = None
            m['steady'] = m['head']
        else:
            hu = clamp((t - hf) / hs)
            m['head'] = clamp(hu / 0.3) if t > hf else 0.0
            m['scale'] = heading_scale(hu)
            m['drop'] = -(1 - smooth(hu / LOOK['peak_share'])) * 0.35
            m['rays'], m['ray_t'] = smooth((t - S['level_up_sparks_from_s']) / hs), t
            m['cards'] = []
            for i in range(3):
                cu = clamp((t - S['level_up_cards_from_s'] - i * S['level_up_card_gap_s']) / S['level_up_card_rise_s'])
                m['cards'].append((smooth(cu), (1 - cu) ** 3 * 0.22))
            m['tools'] = clamp((t - S['level_up_tools_from_s']) / S['level_up_tools_fade_s'])
            m['sparks'] = t
            if t < S['level_up_ring_s']:
                m['ring'] = t / S['level_up_ring_s']
            if form == 'full':
                su = (t - (hf + hs / 2)) / hs          # the sweep: from the middle of the heading's time, for as long as the heading takes
                if 0 < su < 1:
                    m['sweep'] = su
                m['pip'] = 0.5 - 0.5 * math.cos(2 * math.pi * t / LOOK['pip_period_s'])
            else:
                m['steady'] = m['head']
                m['pip'] = LOOK['pip_steady']
        if form == 'steady':
            m['xp_steady'] = 1.0
        elif t < S['level_up_xp_pulse_s']:
            m['xp'] = t / S['level_up_xp_pulse_s']
    else:
        rest = S['level_up_input_opens_s']
        lift = clamp((t - S['level_up_choice_lift_from_s']) / S['level_up_choice_lift_s'])
        fall = clamp(t / S['level_up_choice_fall_s'])
        m['light'] = fl + (1 - fl) * lift
        m['clock'] = 1 - lift
        m['head'], m['scale'], m['drop'] = 1 - lift, S['level_up_heading_scales'][-1], 0.0
        m['rays'], m['ray_t'] = 1 - lift, rest + t
        m['cards'] = [(1 - fall, fall * 0.3), (1 - lift, 0.0), (1 - fall, fall * 0.3)]
        m['tools'] = 1 - fall
        m['pip'] = 0.5 - 0.5 * math.cos(2 * math.pi * rest / LOOK['pip_period_s'])   # the pulse stops at the step of the choice
        m['chosen'] = math.sin(math.pi * clamp(t / S['level_up_choice_pulse_s']))
    return m


# ---- drawing --------------------------------------------------------------------------------------------------
def over(img, x0, y0, col, a):
    """Lay a colour over a box of the picture by its share a (an array); the result never passes the colour."""
    h, w = a.shape
    X0, Y0 = max(0, x0), max(0, y0)
    X1, Y1 = min(img.shape[1], x0 + w), min(img.shape[0], y0 + h)
    if X1 <= X0 or Y1 <= Y0:
        return
    a = a[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0, None]
    c = col if col.ndim == 1 else col[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]
    img[Y0:Y1, X0:X1] = img[Y0:Y1, X0:X1] * (1 - a) + c * a


def rounded(w, h, r):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = np.maximum(np.abs(xx + 0.5 - w / 2) - (w / 2 - r), 0)
    dy = np.maximum(np.abs(yy + 0.5 - h / 2) - (h / 2 - r), 0)
    sd = np.hypot(dx, dy) - r
    return np.clip(0.5 - sd, 0, 1), sd


def draw_ring(img, g, u):
    kx, ky = g.knight
    r = g.r0 + (g.R - g.r0) * (1 - (1 - u) ** 2)
    w = mix(LOOK['ring_width_pt'][0], LOOK['ring_width_pt'][1], u) * g.p
    A = LOOK['ring_light'] * (1 - u ** LOOK['ring_fade'])
    pad = int(r + 6 * w + 2)
    x0, y0 = int(kx) - pad, int(ky) - pad
    yy, xx = np.mgrid[y0:y0 + 2 * pad, x0:x0 + 2 * pad].astype(np.float32)
    d = np.hypot(xx + 0.5 - kx, yy + 0.5 - ky) - r
    line = np.exp(-(d / w) ** 2)
    core = np.exp(-(d / (0.45 * w)) ** 2)
    wake = np.where(d < 0, np.exp(d / (5 * w)), 0) * LOOK['ring_wake']
    a = A * np.maximum(line, wake)
    col = GOLD + (BONE - GOLD) * (core * 0.9)[..., None]
    over(img, x0, y0, col.astype(np.float32), a.astype(np.float32))


def draw_plate(img, g, share):
    """STAND-IN (the plate is the kit builder's): a soft dark ground of the rays' own reach, UNDER the rays, so that
    the gold reads the same on a pale floor and on a dark one."""
    if share <= 0:
        return
    x0, y0 = int(g.cx - g.rx), int(g.cy - g.ry)
    w, h = int(2 * g.rx), int(2 * g.ry)
    yy, xx = np.mgrid[y0:y0 + h, x0:x0 + w].astype(np.float32)
    rho = np.hypot((xx + 0.5 - g.cx) / g.rx, (yy + 0.5 - g.cy) / g.ry)
    a = np.clip((1 - rho) / 0.55, 0, 1)
    over(img, x0, y0, DARK, (a * a * (3 - 2 * a) * 0.72 * share).astype(np.float32))


def draw_rays(img, g, share, t):
    if share <= 0:
        return
    x0, y0 = int(g.cx - g.rx), int(g.cy - g.ry)
    w, h = int(2 * g.rx), int(2 * g.ry)
    yy, xx = np.mgrid[y0:y0 + h, x0:x0 + w].astype(np.float32)
    dx, dy = (xx + 0.5 - g.cx) / g.rx, (yy + 0.5 - g.cy) / g.ry
    rho = np.hypot(dx, dy)
    th = np.arctan2(dy, dx)
    turn = 2 * math.pi * t / LOOK['ray_turn_s']
    fan = np.zeros_like(rho)
    for phi, sig, wt, way in g.rays:
        d = np.angle(np.exp(1j * (th - phi - way * turn)))
        fan = np.maximum(fan, wt * np.exp(-(d / sig) ** 2))
    reach = np.clip(1 - rho, 0, 1)
    a = share * (LOOK['ray_light'] * fan * reach ** 1.3 + LOOK['ray_glow'] * reach ** 2)
    col = GOLD + (BONE - GOLD) * (np.clip(1 - rho * 2.2, 0, 1) * 0.6)[..., None]
    over(img, x0, y0, col.astype(np.float32), a.astype(np.float32))


def draw_sparks(img, g, t):
    for s in sparks_alive(g, t):
        tau = t - s['tb']
        age = tau / s['life']
        fall = LOOK['spark_fall_pt'] * g.p
        size = s['size'] * (1 - 0.5 * age)
        light = (1 - age) ** 0.9 * clamp(age / 0.08) * (0.8 + 0.2 * math.sin(2 * math.pi * (5 * age + s['ph'])))
        for k, back in enumerate((0.0, 0.012, 0.024)):          # the spark and two fainter of where it just was
            tt = max(0.0, tau - back)
            x = g.cx + s['ox'] + s['vx'] * tt
            y = g.cy + s['oy'] + s['vy'] * tt + 0.5 * fall * tt * tt
            pad = int(size * 4 + 3)
            x0, y0 = int(x) - pad, int(y) - pad
            yy, xx = np.mgrid[y0:y0 + 2 * pad, x0:x0 + 2 * pad].astype(np.float32)
            ddx, ddy = xx + 0.5 - x, yy + 0.5 - y
            core = np.exp(-(ddx ** 2 + ddy ** 2) / (0.55 * size) ** 2)
            arms = np.maximum(np.exp(-np.abs(ddx) / (1.3 * size)) * np.exp(-(ddy / (0.22 * size)) ** 2),
                              np.exp(-np.abs(ddy) / (1.3 * size)) * np.exp(-(ddx / (0.22 * size)) ** 2)) if k == 0 else 0
            a = light * np.clip(np.maximum(core, 0.8 * arms), 0, 1) * (1.0, 0.45, 0.2)[k]
            col = GOLD + (BONE - GOLD) * core[..., None]
            over(img, x0, y0, col.astype(np.float32), a.astype(np.float32))


def letters_mask(g, scale, drop):
    """STAND-IN letters (the heading is the kit builder's and the apps builder's): the game's own face, bold."""
    size = g.size * scale
    font = heading_font(size)
    stroke = max(1, int(round(0.022 * size)))
    w, h = int(g.text_w * scale + 8 * stroke + 8), int(size * 1.5)
    fill, edge = Image.new('L', (w, h), 0), Image.new('L', (w, h), 0)
    ImageDraw.Draw(fill).text((w / 2, h / 2), HEADING, font=font, fill=255, anchor='mm')
    ImageDraw.Draw(edge).text((w / 2, h / 2), HEADING, font=font, fill=255, anchor='mm', stroke_width=stroke)
    x0, y0 = int(round(g.cx - w / 2)), int(round(g.cy + drop * g.size - h / 2))
    return x0, y0, np.asarray(fill, np.float32) / 255, np.asarray(edge, np.float32) / 255


def draw_heading(img, g, m, paint, letters=True):
    if m['head'] <= 0:
        return
    if 'sparks' in paint and m['sparks'] is not None:
        draw_sparks(img, g, m['sparks'])
    x0, y0, fill, edge = letters_mask(g, m['scale'], m['drop'])
    h, w = fill.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    v = np.clip((yy - 0.27 * h) / (0.46 * h), 0, 1)                       # 0 at the letters' top, 1 at their foot
    col = mix(GOLD, BONE, 0.30)[None, None, :] * (1 - v[..., None]) + mix(GOLD, DARK, 0.22)[None, None, :] * v[..., None]
    if 'sweep' in paint and m['steady'] > 0:
        col = col + (BONE - col) * (np.clip(1 - v * 2.2, 0, 1) * LOOK['steady_light'])[..., None]
    if 'sweep' in paint and m['sweep'] is not None:
        bw = LOOK['sweep_width'] * g.size
        left, right = w / 2 - g.text_w * m['scale'] / 2 - 1.6 * bw, w / 2 + g.text_w * m['scale'] / 2 + 1.6 * bw
        xs = left + (right - left) * m['sweep']
        d = (xx + (yy - h / 2) * LOOK['sweep_lean']) - xs
        band = np.exp(-(d / bw) ** 2) * LOOK['sweep_light'] * math.sin(math.pi * clamp(m['sweep'] * 1.0)) ** 0.5
        col = col + (BONE - col) * band[..., None]
    if letters:
        over(img, x0, y0, DARK, (edge * m['head']).astype(np.float32))
        over(img, x0, y0, col.astype(np.float32), (fill * m['head']).astype(np.float32))
    # the pill: a plain stand-in, no word
    qw, qh = int(72 * g.p), int(15 * g.p)
    q, _ = rounded(qw, qh, qh / 2)
    over(img, int(g.cx - qw / 2), int(g.lay['pill'] * g.p - qh / 2), mix(DARK, GOLD, 0.16), (q * 0.9 * m['head']).astype(np.float32))


def pip_places(g, i):
    """STAND-IN pips on card i: five in a row at the HUD's own pip size; the newest is the 1st, the 3rd, the 5th."""
    size = g.pip
    step = size * 1.3
    L = g.lay
    x = (g.W / g.p - L['row']) / 2 + i * (L['card_w'] + L['card_gap']) + L['card_w'] / 2
    cx, cy = x * g.p, (L['card_top'] + 0.74 * L['card_h']) * g.p
    return size, [(cx + (k - 2) * step, cy) for k in range(5)], (0, 2, 4)[i]


def draw_cards(img, g, m, paint):
    L = g.lay
    for i, (a, dy) in enumerate(m['cards']):
        if a <= 0:
            continue
        w, h = int(L['card_w'] * g.p), int(L['card_h'] * g.p)
        x0 = int(((g.W / g.p - L['row']) / 2 + i * (L['card_w'] + L['card_gap'])) * g.p)
        off = dy * h
        y0 = int(L['card_top'] * g.p + off)
        body, sd = rounded(w, h, 7 * g.p)
        edge = np.clip(1 - np.abs(sd + 1.2 * g.p) / (1.2 * g.p), 0, 1)
        over(img, x0, y0, mix(DARK, LIGHT, 0.07), (body * 0.94 * a).astype(np.float32))
        lit = 0.45 + (0.4 * m['chosen'] if (m['chosen'] is not None and i == 1) else 0)
        over(img, x0, y0, mix(DARK, GOLD, lit), (edge * a).astype(np.float32))
        size, places, newest = pip_places(g, i)
        for k, (px, py) in enumerate(places):
            py += off
            pad = int(size * 2.4)
            bx, by = int(px) - pad, int(py) - pad
            yy, xx = np.mgrid[by:by + 2 * pad, bx:bx + 2 * pad].astype(np.float32)
            d = np.hypot(xx + 0.5 - px, yy + 0.5 - py)
            disc = np.clip(size * 0.36 - d + 0.5, 0, 1)
            rim = np.clip(1 - np.abs(d - size * 0.36) / (0.09 * size + 0.5), 0, 1)
            if k == newest:
                ph = m['pip']
                if 'pip' in paint and ph is not None:
                    sig = mix(LOOK['pip_halo'][0], LOOK['pip_halo'][1], ph) * size
                    halo = np.exp(-(d / sig) ** 2) * mix(LOOK['pip_light'][0], LOOK['pip_light'][1], ph)
                    over(img, bx, by, mix(GOLD, BONE, 0.35), (halo * a).astype(np.float32))
                # its own state (the kit builder's; a stand-in): a pale middle in a gold rim, read without motion
                over(img, bx, by, mix(GOLD, BONE, 0.75), (disc * a).astype(np.float32))
                over(img, bx, by, GOLD, (rim * a).astype(np.float32))
            elif k < newest:
                over(img, bx, by, mix(GOLD, DARK, 0.25), (disc * a).astype(np.float32))
            else:
                over(img, bx, by, mix(DARK, LIGHT, 0.2), (rim * 0.8 * a).astype(np.float32))
    if m['tools'] > 0:
        n, s, gap = 4, L['tool'] * g.p, L['tool_gap'] * g.p
        x = g.W / 2 - (n * s + (n - 1) * gap) / 2
        for k in range(n):
            c, sd = rounded(int(s), int(s), s / 2)
            edge = np.clip(1 - np.abs(sd + g.p) / g.p, 0, 1)
            over(img, int(x + k * (s + gap)), int(L['tool_top'] * g.p), mix(DARK, LIGHT, 0.07), (c * 0.94 * m['tools']).astype(np.float32))
            over(img, int(x + k * (s + gap)), int(L['tool_top'] * g.p), mix(DARK, GOLD, 0.4), (edge * m['tools']).astype(np.float32))


def draw_xp(img, g, m):
    """The bar's one gold pulse: light on the bar's RIM and just outside it; its fill keeps its own colour."""
    x, y, w, h = [int(v) for v in g.xp]
    s = math.sin(math.pi * m['xp']) if m['xp'] is not None else 0.0
    steady = m['xp_steady'] if m['xp'] is None else 0.0
    if s <= 0 and steady <= 0:
        return
    glow = LOOK['xp_glow_pt'] * g.p
    pad = int(2.2 * glow)
    yy, xx = np.mgrid[0:h + 2 * pad, 0:w + 2 * pad].astype(np.float32)
    ex, ey = np.abs(xx + 0.5 - (w / 2 + pad)) - w / 2, np.abs(yy + 0.5 - (h / 2 + pad)) - h / 2
    out = np.hypot(np.maximum(ex, 0), np.maximum(ey, 0))                 # how far outside the bar
    inn = -np.maximum(ex, ey)                                            # how far inside its rim
    rim = np.where(out > 0, np.exp(-(out / glow) ** 2), LOOK['xp_fill'] + (1 - LOOK['xp_fill']) * np.exp(-(inn / (0.6 * glow)) ** 2))
    a = rim * (LOOK['xp_light'] * s + LOOK['xp_steady'] * steady * (out <= 0))
    over(img, x - pad, y - pad, mix(GOLD, BONE, 0.5), a.astype(np.float32))


ALL = frozenset(('ring', 'rays', 'sparks', 'sweep', 'pip', 'xp'))


def compose(g, phase, t, form='full', paint=ALL, letters=True):
    m = moment(phase, t, form)
    base = g.on.copy()
    if m['clock'] > 0:
        base[g.clock] = g.on[g.clock] * (1 - m['clock']) + g.off[g.clock] * m['clock']   # the strip's centre fades out
    img = base * np.float32(m['light'])
    if m['ring'] is not None and 'ring' in paint:
        draw_ring(img, g, m['ring'])
    draw_plate(img, g, max(m['head'], m['rays']))
    if 'rays' in paint:
        draw_rays(img, g, m['rays'], m['ray_t'])
    if m['light'] < 1:
        img[g.lit] = g.on[g.lit]                                                         # the build rows and the XP bar stay lit
    if 'xp' in paint:
        draw_xp(img, g, m)
    draw_heading(img, g, m, paint, letters)
    draw_cards(img, g, m, paint)
    return np.clip(np.rint(img), 0, 255).astype(np.uint8), m


# ---- the sheets -------------------------------------------------------------------------------------------------
PICKS = json.loads(os.environ.get('DK_PICKS', '{"wide": {"pale": 360, "dark": 7732}, "phoneUpright": {"pale": 3674, "dark": 12380}}'))
ENTRANCE = (0.12, 0.30, 0.48, 0.64, 0.80)      # the lead's five moments (mail of Dec 5, 2026, 10:55 PM MT)
CHOICE = (0.15, 0.30, 0.40)                    # and his three
BG, INK, DIM_INK = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def luminance(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def heading_box(g):
    return (int(g.cx - g.rx - 8), max(0, int(g.cy - g.ry - 8)), int(g.cx + g.rx + 8), int(g.cy + g.ry + 8))


def ring_box(g, t):
    u = t / S['level_up_ring_s']
    r = g.r0 + (g.R - g.r0) * (1 - (1 - u) ** 2) + 22
    return (int(g.knight[0] - r), int(g.knight[1] - r), int(g.knight[0] + r), int(g.knight[1] + r))


def xp_box(g):
    x, y, w, h = [int(v) for v in g.xp]
    return (max(0, x - 14), max(0, y - 16), min(g.W, x + min(w, int(300 * g.p)) + 14), y + h + 16)


def pip_box(g):
    size, places, _ = pip_places(g, 1)
    cx, cy = places[2]
    return (int(cx - 2 * 1.3 * size - 2.2 * size), int(cy - 2.2 * size), int(cx + 2 * 1.3 * size + 2.2 * size), int(cy + 2.2 * size))


def crop(a, b):
    return a[b[1]:b[3], b[0]:b[2]]


def under(a):
    out = np.zeros((a.shape[0] * 3, a.shape[1] + 8, 3), np.uint8)
    out[:] = BG
    out[:a.shape[0], :a.shape[1]] = a
    return out


def times3(a, k=3):
    return np.repeat(np.repeat(a, k, axis=0), k, axis=1)


def wrap(draw, text, font, width):
    out = []
    for para in text.split('\n'):
        line = ''
        for word in para.split(' '):
            trial = (line + ' ' + word).strip()
            if draw.textlength(trial, font=font) <= width or not line:
                line = trial
            else:
                out.append(line)
                line = word
        out.append(line)
    return out


def build_sheet(name, head, rows, faults):
    """rows: [(row title, [(caption, picture array)])]; the pictures stand at 100 percent unless their caption says otherwise."""
    f, fb, ft = label_font(15), label_font(15, True), label_font(21, True)
    pad, gap = 22, 14
    width = max(max(sum(p.shape[1] for _, p in pics) + gap * (len(pics) - 1) for _, pics in rows), 1100) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    head_lines = [l for h in head for l in wrap(probe, h, f, width - 2 * pad)]
    fault_lines = [l for h in faults for l in wrap(probe, h, f, width - 2 * pad)]
    cap = {}
    height = pad + 30 + 20 * len(head_lines) + 10
    for title, pics in rows:
        height += 26
        tall = 0
        for c, p in pics:
            cap[id(p)] = wrap(probe, c, f, p.shape[1])
            tall = max(tall, p.shape[0] + 19 * len(cap[id(p)]) + 6)
        height += tall + gap
    height += 26 + 20 * len(fault_lines) + pad
    im = Image.new('RGB', (width, height), BG)
    d = ImageDraw.Draw(im)
    y = pad
    d.text((pad, y), name, font=ft, fill=INK)
    y += 30
    for l in head_lines:
        d.text((pad, y), l, font=f, fill=DIM_INK)
        y += 20
    y += 10
    for title, pics in rows:
        d.text((pad, y), title, font=fb, fill=INK)
        y += 26
        x, tall = pad, 0
        for c, p in pics:
            im.paste(Image.fromarray(p), (x, y))
            for k, l in enumerate(cap[id(p)]):
                d.text((x, y + p.shape[0] + 4 + 19 * k), l, font=f, fill=DIM_INK)
            tall = max(tall, p.shape[0] + 19 * len(cap[id(p)]) + 6)
            x += p.shape[1] + gap
        y += tall + gap
    d.text((pad, y), 'MY OWN LIST OF FAULTS (by the kinds of kit/FAULTS.md; no picture gets a number), and my pick', font=fb, fill=INK)
    y += 26
    for l in fault_lines:
        d.text((pad, y), l, font=f, fill=INK)
        y += 20
    return im


def save(im, stem):
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f'{stem} - {im.width}x{im.height}.png'
    b = io.BytesIO()
    im.save(b, 'PNG', optimize=True)
    if len(b.getvalue()) > CAP_B:
        die(f'{path.name} is {len(b.getvalue())} B, over the cap of {CAP_B} B')
    path.write_bytes(b.getvalue())
    print(f'{path.name}: {len(b.getvalue())} B')
    return path.name, len(b.getvalue())


def differ(pics, where):
    """PROVES the stills set side by side differ: every pair of one row, pixel for pixel."""
    least = None
    for i in range(len(pics)):
        for j in range(i + 1, len(pics)):
            a, b = pics[i][1], pics[j][1]
            if a.shape != b.shape:
                continue
            n = int(np.any(a != b, axis=2).sum())
            if n == 0:
                die(f'{where}: two stills set side by side are equal pixel for pixel ({pics[i][0][:30]} | {pics[j][0][:30]})')
            least = n if least is None else min(least, n)
    return least


def lit_share(g, a, b):
    """Of one still against the same with no paint: the share of the window the paint moved, and the pixels where it
    RAISED a channel past its own palest gold (0 wanted: never white)."""
    A, B = a.astype(np.int16), b.astype(np.int16)
    moved = np.any(np.abs(A - B) > MOVED, axis=2)
    past = int(np.any((A > B) & (A > np.ceil(BONE)[None, None, :] + 1), axis=2).sum())
    return float(moved.mean()), past


def read_ring(g, t):
    a, _ = compose(g, 'in', t)
    b, _ = compose(g, 'in', t, paint=ALL - {'ring'})
    d = np.abs(a.astype(np.float32) - b.astype(np.float32)).sum(axis=2)
    if d.sum() == 0:
        die('no ring in the still')
    dist = np.hypot(g.xx + 0.5 - g.knight[0], g.yy + 0.5 - g.knight[1])
    bins = np.bincount(dist.astype(np.int32).ravel(), weights=d.ravel())
    ring = np.bincount(dist.astype(np.int32).ravel())
    radius = int(np.argmax(bins / np.maximum(ring, 1)))
    u = t / S['level_up_ring_s']
    want = g.r0 + (g.R - g.r0) * (1 - (1 - u) ** 2)
    # the middle of the ring as drawn: the middle of the box that holds its strongest line
    strong = d > 0.5 * d.max()
    ys, xs = np.nonzero(strong)
    mid = ((xs.min() + xs.max() + 1) / 2 - g.knight[0], (ys.min() + ys.max() + 1) / 2 - g.knight[1])
    return {'t': t, 'radius_px': radius, 'wanted_px': round(want, 1), 'middle_off_px': [round(mid[0], 1), round(mid[1], 1)]}


def cap_t(t):
    return f'{t:.2f} s'


def main():
    if not MAIN:
        die('name the main the stills were made from: DK_MAIN')
    measures = {'main': MAIN, 'addendum': ADD_FROM, 'seed': SEED, 'look': LOOK, 'settings': S, 'windows': {}}
    made = []
    danger = min(float(np.linalg.norm(mix(GOLD, BONE, k / 100) - dc)) for k in range(101) for dc in DANGER)
    measures['paint_colours'] = {'gold': SETTINGS['elite_rim_gold_rgb']['raw'], 'palest': [round(float(v)) for v in BONE],
                                 'nearest_to_a_danger_colour_rgb_distance': round(danger, 1), 'danger_line_of_addendum': DANGER_LINE}
    overview = []
    for window, picks in PICKS.items():
        for floor, step in picks.items():
            g = Ground(window, step)
            key = f'{window}-{floor}'
            hb = heading_box(g)
            yy, xx = g.yy, g.xx
            disc = np.hypot(xx - g.knight[0], yy - g.knight[1]) < g.R
            lum = luminance(g.off)
            M = {'step': step, 'tick': g.meta['tick'], 'level': g.meta['xp']['level'], 'enemies': g.meta['enemies'],
                 'floor_under_ring': round(float(lum[disc].mean()), 1), 'floor_under_heading': round(float(crop(lum, hb).mean()), 1),
                 'knight_px': [round(g.knight[0], 1), round(g.knight[1], 1)], 'px_per_L': round(g.K, 2), 'layout_line_of_addendum': g.lay['line']}
            red = g.red_cloth()
            M['knight_red_cloth_from_ring_middle_px'] = None if red is None else [round(red[0], 1), round(red[1], 1), red[2]]
            M['xp_bar_drawn_minus_layout_px'] = [round(float(a - b), 1) for a, b in zip(g.xp, g.xp_layout)]
            M['sparks'] = {'dealt': LOOK['spark_born'], 'born': len(g.sparks), 'alive_at': {cap_t(t): len(sparks_alive(g, t)) for t in ENTRANCE},
                           'most_alive_by_60_a_second': max(len(sparks_alive(g, k / 60)) for k in range(0, 61)), 'allowed': int(S['level_up_sparks_most']),
                           'last_death_s': round(max(s['tb'] + s['life'] for s in g.sparks), 3)}
            if M['sparks']['most_alive_by_60_a_second'] > M['sparks']['allowed']:
                die('more sparks alive than the setting allows')
            # the heading's words as drawn, against the window's middle
            a, _ = compose(g, 'in', 5.0, 'calm')
            b, _ = compose(g, 'in', 5.0, 'calm', letters=False)
            xs = np.nonzero(np.any(a != b, axis=2).any(axis=0))[0]
            M['heading_middle_minus_window_middle_px'] = round((xs.min() + xs.max() + 1) / 2 - g.W / 2, 1)
            M['ring'] = [read_ring(g, t) for t in ENTRANCE[:2]]
            # the choice's end: nothing of the moment is left
            end, _ = compose(g, 'out', S['level_up_choice_s'])
            M['pixels_left_at_choice_end'] = int(np.any(end != np.rint(g.on).astype(np.uint8), axis=2).sum())
            # Reduce Motion: the rays stand still
            c1, _ = compose(g, 'in', 0.40, 'calm')
            c2, _ = compose(g, 'in', 0.80, 'calm')
            M['reduce_motion_heading_crop_pixels_differing_0.40_vs_0.80'] = int(np.any(crop(c1, hb) != crop(c2, hb), axis=2).sum())
            f1, _ = compose(g, 'in', 0.80)
            f2, _ = compose(g, 'in', 1.60)
            M['full_heading_crop_pixels_differing_0.80_vs_1.60'] = int(np.any(crop(f1, hb) != crop(f2, hb), axis=2).sum())

            shares = {}

            def state(phase, t, form='full'):
                a, m = compose(g, phase, t, form)
                b, _ = compose(g, phase, t, form, paint=frozenset())
                sh, past = lit_share(g, a, b)
                shares[f'{phase} {form} {cap_t(t)}'] = {'share_of_window_lit_percent': round(100 * sh, 2), 'pixels_raised_past_the_palest_gold': past}
                return a, m, sh

            says = {0.12: 'the ring half way out, the XP pulse just over, the words begin to drop', 0.30: 'the ring near its end, the words near their largest (the sweep has begun at the left edge and does not show yet)',
                    0.48: 'the words at rest, the sweep on the middle letters, the sparks at their most', 0.64: 'the sweep leaves, the last sparks, the first card has landed',
                    0.80: 'the gate opens: the rays turn slowly and nothing else moves but the pips'}
            ent = []
            frames = {}
            for t in ENTRANCE:
                a, m, sh = state('in', t)
                frames[t] = a
                ent.append((f'{cap_t(t)}: {says[t]}. Sparks alive {len(sparks_alive(g, t))}; lit by the paint {100 * sh:.2f} % of the window.', crop(a, hb)))
            rm15, _, sh1 = state('in', S['level_up_reduce_motion_fade_s'], 'calm')
            rm80, _, sh2 = state('in', 0.80, 'calm')
            fl48, _, sh3 = state('in', 0.48, 'steady')
            calm = [(f'REDUCE MOTION, {cap_t(S["level_up_reduce_motion_fade_s"])} (its fade is over): the rays stand still, no spark, no ring, no sweep; the words carry a steady highlight. Lit {100 * sh1:.2f} %.', crop(rm15, hb)),
                    (f'REDUCE MOTION, 0.80 s: the same rays (0.40 s against 0.80 s: {M["reduce_motion_heading_crop_pixels_differing_0.40_vs_0.80"]} pixels of this crop differ); the dim alone has gone on. Lit {100 * sh2:.2f} %.', crop(rm80, hb)),
                    (f'FLASHING REDUCED OR OFF, 0.48 s: no sweep, a steady highlight on the words in its place; rays, sparks and ring as in the full form. Lit {100 * sh3:.2f} %.', crop(fl48, hb))]
            head = [f'{SAYS[window]} {g.W}x{g.H} at 100 percent, crops; a still of the BUILT page of main {MAIN} (ride of la1-1, start zoom 0.75, step {step}, the step before level {g.meta["xp"]["level"] + 1}), '
                    f'the {floor} ground of the two picked: mean light of the drawn field {M["floor_under_heading"]} under the heading and {M["floor_under_ring"]} under the ring, of 255. Land 1 has ONE floor; the two differ little (see the report).',
                    'MINE (shown for the look): the rays, the sparks, the ring, the sweep, the pip\'s pulse, the XP bar\'s pulse. STAND-INS, not mine: the words, the plate, the pill, the cards, the pips, the tools, the dim, the strip\'s centre fading. '
                    f'Times and shares by name from addendum 037 ({ADD_FROM.split(" = ")[-1][:12]}); the layout from its line {g.lay["line"]}; seed {SEED}. Nothing is cut into the game.',
                    'THE LIGHT RULE, MEASURED on the stills of this window and ground (each against the same still with no paint): @LIGHT@',
                    LINE]

            def faults(part):
                p = HERE / 'faults' / f'{key}-{part}.txt'
                return p.read_text().strip().split('\n') if p.exists() else ['(A DRAFT: the faults are written after a look at this sheet. Not to be mailed.)']

            stem = f'Dusk Knight - LEVEL UP paint - {SAYS[window]} - {floor} ground - %s - main {MAIN}'
            rows = [('THE ENTRANCE: the rays, the sparks, the sweep (full form)', ent[0:2]), ('', ent[2:4]), ('', ent[4:5] + calm[0:1]), ('THE CALM FORMS (the first stands beside 0.80 s above)', calm[1:3])]
            M['side_by_side_least_pixels_differing'] = {'heading': min(differ(ent, key), differ(calm, key), differ([ent[4], calm[0]], key), differ([ent[2], calm[2]], key))}
            pending = [(rows, f'LEVEL UP, THE PAINT OF THE MOMENT: THE HEADING. {SAYS[window]}, {floor} ground.', 'heading', 'heading')]

            # the ring, the XP bar, the pips, the choice
            cloth = '' if red is None else f'; his red cloth, as drawn, stands {red[0]:+.0f}, {red[1]:+.0f} px from that point: the ring is centred on the ground under the horse'
            ring = [(f'{cap_t(t)}: radius read back from the still {r["radius_px"]} px (wanted {r["wanted_px"]}); its middle {r["middle_off_px"][0]:+.1f}, {r["middle_off_px"][1]:+.1f} px from the knight\'s ground point (0 wanted){cloth}.', crop(frames[t], ring_box(g, t)))
                    for t, r in zip(ENTRANCE[:2], M['ring'])]
            xb = xp_box(g)
            x0, _, _ = state('in', 0.0)
            x1, _, shx = state('in', S['level_up_xp_pulse_s'] / 2)
            x3, _, _ = state('in', S['level_up_xp_pulse_s'] / 2, 'steady')
            xp = [('0.00 s: the bar as built (its left part).', crop(x0, xb)), (f'{cap_t(S["level_up_xp_pulse_s"] / 2)}: the pulse at its height (a moment of mine between the lead\'s; at 0.12 s it is over). Lit {100 * shx:.2f} % of the window, with the ring.', crop(x1, xb)),
                  ('FLASHING REDUCED OR OFF: no pulse, a steady gold rim while the hand stands.', crop(x3, xb))]
            pb = pip_box(g)
            T = LOOK['pip_period_s']
            p_lo, _, _ = state('in', T)
            p_hi, _, _ = state('in', 1.5 * T)
            p_rm, _, _ = state('in', 1.5 * T, 'calm')
            p_fl, _, _ = state('in', 1.5 * T, 'steady')
            pips = [(c, np.concatenate([under(crop(a, pb)), times3(crop(a, pb))], axis=1)) for c, a in (
                (f'0.80 s (left at 100 percent, right 3 times, nearest)', frames[0.80]), (f'at rest, the low of the breath ({T:.1f} s a breath)', p_lo), ('at rest, the high of the breath', p_hi),
                ('REDUCE MOTION: its own state, no pulse', p_rm), ('FLASHING REDUCED OR OFF: a steady highlight', p_fl))]
            cho = []
            for t in CHOICE:
                a, m, sh = state('out', t)
                what = {0.15: 'the two others have fallen away; the rays turn on; the chosen card\'s pip stands lit, its pulse stopped', 0.30: 'the dim half lifted: the rays and the words half gone with it',
                        0.40: f'the ride goes on: {M["pixels_left_at_choice_end"]} pixels of the whole window differ from the still as built'}[t]
                cho.append((f'THE CHOICE, {cap_t(t)}: {what}. Lit {100 * sh:.2f} %.', crop(a, hb)))
            rows = [('THE RING from the knight, over the field, under the cards (full form; under Reduce Motion no ring runs)', ring), ('THE XP BAR\'S ONE GOLD PULSE', xp[0:2]), ('', xp[2:3]),
                    ('THE NEWEST PIP of the middle stand-in card (the third of five)', pips[0:2]), ('', pips[2:4]), ('', pips[4:5]), ('THE CHOICE (the middle card chosen): nothing new is lit', cho[0:2]), ('', cho[2:3])]
            M['side_by_side_least_pixels_differing']['ring_xp_pips_choice'] = min(differ(xp, key), differ(pips, key), differ(cho, key))
            M['lit'] = shares
            M['most_lit_percent'] = max(v['share_of_window_lit_percent'] for v in shares.values())
            M['pixels_raised_past_the_palest_gold'] = sum(v['pixels_raised_past_the_palest_gold'] for v in shares.values())
            if M['pixels_raised_past_the_palest_gold']:
                die('the paint raised a pixel past its palest gold')
            light = (f'the paint moves at most {M["most_lit_percent"]:.2f} % of the window in any state shown (a channel moved by more than {MOVED} of 255; the most is the steady rim of the XP bar or the bar\'s pulse with the ring); '
                     f'it raises {M["pixels_raised_past_the_palest_gold"]} pixels past its palest gold ({", ".join(str(round(float(v))) for v in BONE)}; 0 wanted: never white); its nearest colour stands {danger:.1f} of RGB distance from a danger colour (addendum line {DANGER_LINE}).')
            head = [h.replace('@LIGHT@', light) for h in head]
            for sheet_rows, title, part, name in pending:
                made.append(save(build_sheet(title, head, sheet_rows, faults(part)), stem % name))
            made.append(save(build_sheet(f'LEVEL UP, THE PAINT OF THE MOMENT: THE RING, THE XP BAR, THE PIPS, THE CHOICE. {SAYS[window]}, {floor} ground.', head, rows, faults('ring')), stem % 'ring, bar, pips, choice'))
            k = 0.375 if window == 'wide' else 0.25
            for t in (0.30, 0.80):
                small = Image.fromarray(frames[t]).resize((int(g.W * k), int(g.H * k)), Image.LANCZOS)
                overview.append((f'{SAYS[window]}, {floor} ground, {cap_t(t)}, SCALED to {k:g} of its size', np.asarray(small)))
            measures['windows'][key] = M
            print(key, json.dumps({k2: v for k2, v in M.items() if k2 not in ('lit',)}))
    p = HERE / 'faults' / 'overview.txt'
    faults = p.read_text().strip().split('\n') if p.exists() else ['(A DRAFT: the faults are written after a look at this sheet. Not to be mailed.)']
    head = [f'The whole window, SCALED (for the lay of the paint on the screen only; the look is judged on the 100 percent crops of the other sheets). Stills of the BUILT page of main {MAIN}; the words, the plate, the pill, the cards and the tools are plain STAND-INS.', LINE]
    rows = [('COMPUTER 1920x1080', overview[0:4]), ('UPRIGHT PHONE 1179x2556', overview[4:8])]
    made.append(save(build_sheet('LEVEL UP, THE PAINT OF THE MOMENT: WHERE IT LIES ON THE WINDOW.', head, rows, faults), f'Dusk Knight - LEVEL UP paint - the whole window scaled - main {MAIN}'))
    measures['sheets'] = [{'file': n, 'bytes': b} for n, b in made]
    (OUT / 'level-up-measures.json').write_text(json.dumps(measures, indent=1) + '\n')


if __name__ == '__main__':
    main()
