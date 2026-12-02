"""Land-rule lessons, lands 2 to 8 (Screen 19 of SCREENS-run.md): the first time the player meets a land's rule, its
mark is on the ground and one passing notice says what to do. It stays 4.5 s and never takes focus (rule PN).
Rulings: RULINGS-6 Part 2, rule PN, R10 (Borderland Keep sample's values, the LR102 label), R1 to R15.
Run:  python3 make.py land_rules --text-scale all

Not painted yet (orders to the painters; see ORDERS): the floor of lands 2 to 8 and the seven ground marks. The land
painting stands in for the floor and the marks are drawn flat by code, at the sizes of ENEMIES-behaviours.md.
"""
import math, random
from dk import art, chrome, hud
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, picture, rect, ellipse, line
from screens.found_banner import notice, rooms, place, break_notes, STAND_INS, L_PT, pin, OVER_FIELD_NOTE

ID = 'land_rules'
TITLE = 'Land-rule lessons'
SHEETS = ['UI86', 'UI54']          # Round 6 UI86-1 to -4, moments 1 to 7; Round 5 UI54

STAYS_S = 4.5                      # SCREENS-run.md, Screen 19: land_rule_caption_s
FADE_S = 0.4                       # P2C-143 (l), item 49: 4.5 s in all, fading over its last 0.4 s
NOT_MODELLED = 'Layout fixture: values not modelled'      # LR102, RULINGS-6 R10: the label stands on the tile

# ---- sizes of the marks, in knight lengths (L). STATED game-plan/ENEMIES-behaviours.md, the land-rule cards, and
# SCREENS-run.md Screen 19.
SNAG_D = 0.90                      # LA2 Briar Snags: broken amber root circle, diameter
POOL_D = 1.00                      # LA3 Lingering Bile: pool, diameter
RIDGE = (1.50, 0.45)               # LA4 Sand Ridges: bracket across the bearing, thick along it
RIDGE_AHEAD = 0.24 + 0.05          # LA4: its near face, one source body radius plus 0.05 L ahead of the stopped feet
SHARD_LEN, SHARD_DEG = 2.30, 35    # LA5 Shatter Shards: three bolt lines, the centre and 35 degrees either side
SHARD_W = 0.18                     # LA5: the ice disk
CINDER_R = 0.70                    # LA6 Cinder Fall: landing ring, radius
LANE = (1.50, 0.52)                # LA7 Fae Glamour: the carrier's Cut-in lane, long by wide
FILE_GAP, FILE_N = 0.80, 3         # LA8 Geometric Formation: bodies in a file, apart along the bearing
BOLT_LEN, BOLT_W = 5.00, 0.22 * 2  # LA8: the Cantor's bolt ray and its hit disk (radius 0.22 L)
BORDER_L, BORDER_MIN = 0.06, 2.0   # BALANCE-feel.md: a danger mark's dark outer border, 0.06 L and 2.0 pt or more
ENEMY_H = 0.70                     # BALANCE-feel.md: light regular drawn height. Stand-in for every carrier here
HEAVY_H = 1.00                     # the land's heavy regular, drawn height (stand-in)
BODY_R = 0.24                      # BALANCE-feel.md: enemy_light_body_radius_L

# ---- the crowd round the lesson (stand-in places: nothing is modelled, LR102). Screen 19 asks a minute-matched
# wave crowd; the sample's minute is 07:42, about 105 enemies on the screen (STATED SCREENS-run.md line 24).
CROWD_N = 105
FACES_LEFT = ('sand_skitterer', 'frost_draugr', 'ash_thrall', 'marble_praetor')    # painted facing left; the rest face right
CROWD_APART = 0.62                 # L between two bodies' feet, at least. PROPOSAL (bodies are about 0.5 L across)
CROWD_SHARE = (0.50, 0.22, 0.10, 0.18)     # of the land's four regulars: fodder, runner, heavy, shooter. PROPOSAL
KNIGHT_CLEAR = 1.40                # L round the knight kept free of the crowd, so the lesson's mark is read. PROPOSAL
ROSTER = {2: ('briar_thrall', 'dire_wolf', 'barkskin_treant', 'thorn_archer'),
          3: ('bog_drowned', 'marsh_leech', 'mire_troll', 'venom_toad'),
          4: ('sand_skitterer', 'jackal_raider', 'sandstone_golem', 'sun_cult_archer'),
          5: ('frost_draugr', 'snow_stalker', 'icebound_huskarl', 'rime_javelineer'),
          6: ('ash_thrall', 'hellhound', 'obsidian_knight', 'cinder_acolyte'),
          7: ('redcap_cutthroat', 'gloam_hound', 'blackthorn_knight', 'will_o_wisp'),
          8: ('marble_acolyte', 'brazen_eye_wheel', 'marble_praetor', 'choir_cantor')}      # catalogue ids, less enemy_la<n>_

# ---- colours. Danger: GAME-PLAN-settings.md line 142, the default set. Neutral marks have no colour value in the
# plan (it names them amber, olive, tan, teal, ivory): PROPOSAL, stand-ins until the marks are painted.
DANGER = {'rim': '#240812', 'core': '#CD2449', 'fill': 'rgba(230,57,98,.30)', 'motion': '#FF9EB5'}
INK = {'amber': '#E0A23A', 'amber_fill': 'rgba(224,162,58,.20)', 'root': '#8A5A1C',
       'olive': 'rgba(122,138,46,.78)', 'olive_lit': 'rgba(176,190,84,.9)',
       'tan': '#D8BC86', 'tan_fill': 'rgba(216,188,134,.16)',
       'frost': '#E6F6FF', 'ember': '#FFB04A',
       'ivory': '#E7E6E1',             # BALANCE-feel.md line 199: the neutral ivory
       'dark': 'rgba(20,14,8,.70)', 'shadow': 'rgba(0,0,0,.38)',
       'bar_track': 'rgba(12,9,6,.85)', 'bar_fill': '#c8262a'}      # the mount health bar, as dk/hud.py draws it

LANDS = {  # land: (rule's name, land painting, carriers drawn)
    2: ('Briar Snags', 'LA2'), 3: ('Lingering Bile', 'LA3'), 4: ('Sand Ridges', 'LA4'), 5: ('Shatter Shards', 'LA5'),
    6: ('Cinder Fall', 'LA6'), 7: ('Fae Glamour', 'LA7'), 8: ('Geometric Formation', 'LA8')}
REFS = {2: '6_UI86-3_m1_take_2_-_852x1846.webp', 3: '6_UI86-3_m2_take_2_-_852x1846.webp',
        4: '6_UI86-3_m3_c_take_2_-_852x1846.webp', 5: '6_UI86-3_m4_c_take_2_-_852x1846.webp',
        6: '6_UI86-3_m5_c_take_2_-_852x1846.webp', 7: '6_UI86-3_m6_take_2_-_852x1846.webp',
        8: '6_UI86-3_m7_take_2_-_852x1846.webp'}      # Round 6 UI86-3 (upright phone), read from git into out/land_rules/ref
ORDERS = ['the floor of lands 2 to 8 as a run sees it (seven floors; the land paintings are tilted views, LR230)',
          'the seven land-rule ground marks (drawn flat by code here)',
          'a fallen pose for the Cinder Fall carrier (the standing Hellhound is drawn faint)']


def moments():
    out = []
    for n, (rule, _) in LANDS.items():
        out.append({'id': f'land_rule_la{n}', 'entry': f'First meeting with {rule} ({N(f"LA{n}").text})',
                    'state': {'land': n, 'hud': {'fixture': 'A', 'field': 'none'}},
                    'note': f'{rule}: its ground mark beside the carrier and the caption in the Found banner\'s place; '
                            f'it stays {STAYS_S:g} s in all and fades over its last {FADE_S:g} s. HUD values are the Borderland Keep sample\'s (R10). {NOT_MODELLED}. '
                            'Floor and mark are stand-ins',
                    'ref': 'out/land_rules/ref/' + REFS[n]})
    return out


# ------------------------------------------------------------------ the ground, drawn flat by code (stand-ins)
class Ground:
    """Places things on the field in knight lengths from the rider's ground point (x right, y down)."""
    def __init__(self, S, ra):
        self.S, self.l = S, L_PT[S.name]
        self.o = (ra.cx, ra.y + ra.h * 0.86)                 # stand-in: the ground point under the mount
        self.els = []; self.keep = [(0, 0, KNIGHT_CLEAR)]    # keep: (x, y, radius) in L the crowd stays out of
        self._px = {}
        self.border = max(BORDER_MIN * S.u, BORDER_L * self.l)

    def at(self, x, y): return self.o[0] + x * self.l, self.o[1] + y * self.l
    def clear(self, x, y, r): self.keep.append((x, y, r))

    def clear_lane(self, x, y, deg, length, r):
        a = math.radians(deg); n = max(2, math.ceil(length / r))
        for i in range(n + 1): self.clear(x + math.cos(a) * length * i / n, y + math.sin(a) * length * i / n, r)
    def add(self, *e): self.els += [x for x in e if x is not None]

    def disk(self, x, y, r, fill=None, stroke=None, sw=None, name=None):
        cx, cy = self.at(x, y); r *= self.l
        return ellipse(Box(cx - r, cy - r, 2 * r, 2 * r), fill, stroke=stroke, stroke_w=sw, name=name, bleed=True)

    def seg(self, x0, y0, x1, y1, stroke, sw, name=None, dash=None, cap='round'):
        a, b = self.at(x0, y0), self.at(x1, y1)
        return line(a[0], a[1], b[0], b[1], stroke, sw, name=name, bleed=True, cap=cap,
                    dash=[d * self.l for d in dash] if dash else None)

    def broken_circle(self, x, y, r, stroke, sw, n=9, share=0.62, turn=0.0, name='broken circle'):
        """n dashes round a circle: each an arc of two chords."""
        out = []
        for i in range(n):
            a0 = turn + 2 * math.pi * i / n; a1 = a0 + 2 * math.pi / n * share; am = (a0 + a1) / 2
            p = [(x + r * math.cos(a), y + r * math.sin(a)) for a in (a0, am, a1)]
            out += [self.seg(*p[0], *p[1], stroke, sw, name=f'{name} {i + 1}'), self.seg(*p[1], *p[2], stroke, sw, name=f'{name} {i + 1}')]
        return out

    def lane(self, x, y, deg, length, width, fill, name):
        """A filled lane from (x, y) along the bearing deg (0 = right, clockwise on the screen)."""
        a = math.radians(deg); mx, my = self.at(x + math.cos(a) * length / 2, y + math.sin(a) * length / 2)
        lw, ww = length * self.l, width * self.l
        return rect(Box(mx - lw / 2, my - ww / 2, lw, ww), fill, name=name, rotate=deg, bleed=True)

    def frame(self, x, y, deg, length, width, stroke, sw, name, dash=None):
        """The outline of a lane from (x, y) along deg: four lines, broken where dash is given (in L)."""
        a = math.radians(deg); ux, uy = math.cos(a), math.sin(a); vx, vy = -uy, ux; h = width / 2
        c = [(x + vx * h, y + vy * h), (x + ux * length + vx * h, y + uy * length + vy * h),
             (x + ux * length - vx * h, y + uy * length - vy * h), (x - vx * h, y - vy * h)]
        return [self.seg(*c[i], *c[(i + 1) % 4], stroke, sw, name=f'{name} side {i + 1}', dash=dash, cap='butt') for i in range(4)]

    def danger_lane(self, x, y, deg, length, width, name):
        return [self.lane(x, y, deg, length, width, DANGER['fill'], f'{name} fill'),
                *self.frame(x, y, deg, length, width, DANGER['rim'], self.border + 2 * self.S.u, f'{name} dark border'),
                *self.frame(x, y, deg, length, width, DANGER['core'], self.border, f'{name} core')]

    def body(self, pid, x, y, h=ENEMY_H, flip=None, opacity=None, shadow=True, name=None):
        """A painted body with its feet at (x, y), h knight lengths high."""
        info = art.info(pid); path = art.path(pid); W0, H0 = info['size']
        cb = info.get('content_box') or [0, 0, W0, H0]
        if path not in self._px:
            from PIL import Image
            with Image.open(path) as im: self._px[path] = im.width
        k = self._px[path] / W0
        hh = h * self.l; ww = hh * cb[2] / cb[3]; fx, fy = self.at(x, y)
        out = []
        if shadow:
            out.append(ellipse(Box(fx - ww * 0.36, fy - hh * 0.09, ww * 0.72, hh * 0.18), INK['shadow'], name=f'{name or pid} ground shadow', bleed=True))
        out.append(picture(Box(fx - ww / 2, fy - hh, ww, hh), path, name=name or N(pid).text, fit='contain',
                           crop=[round(v * k, 2) for v in cb], flip=flip, opacity=opacity, bleed=True))
        self.clear(x, y - h * 0.3, max(0.75, h))             # a staged body: the crowd stands back from it
        return out

    def crowd(self, land, field):
        """The wave round the lesson: CROWD_N bodies of the land's four regulars, each facing the knight, none on
        the knight, the lesson's mark or its carrier. Places are a fixed stand-in pattern (one seed a land), the same
        on every text size. Bodies that stand higher on the screen are laid first."""
        rnd = random.Random(8600 + land); S = self.S; spots = []
        x0, x1 = (0 - self.o[0]) / self.l, (S.screen.w - self.o[0]) / self.l
        y0, y1 = (field.y - self.o[1]) / self.l + HEAVY_H, (S.screen.h - self.o[1]) / self.l
        def free(x, y, i):
            mid = y - (HEAVY_H if i == 2 else ENEMY_H) / 2                 # neither its feet nor its body in a kept place
            if not (x0 < x < x1 and y0 < y < y1): return False
            if any(min(math.hypot(x - kx, y - ky), math.hypot(x - kx, mid - ky)) < kr for kx, ky, kr in self.keep): return False
            return not any(math.hypot(x - sx, y - sy) < CROWD_APART for sx, sy, _ in spots)
        for _ in range(60 * CROWD_N):
            if len(spots) >= CROWD_N: break
            x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
            r = rnd.random(); i = 0 if r < CROWD_SHARE[0] else 1 if r < sum(CROWD_SHARE[:2]) else 2 if r < sum(CROWD_SHARE[:3]) else 3
            if land == 8:                                   # Geometric Formation: the wave marches in files on the grid
                dx, dy = rnd.choice(((0, FILE_GAP), (FILE_GAP, 0)))
                for k in range(rnd.randint(3, 5)):
                    if len(spots) < CROWD_N and free(x + k * dx, y + k * dy, i): spots.append((x + k * dx, y + k * dy, i))
            elif free(x, y, i): spots.append((x, y, i))
        keep = list(self.keep); out = []
        for x, y, i in sorted(spots, key=lambda t: t[1]):
            out += self.body(f'enemy_la{land}_{ROSTER[land][i]}', x, y, h=HEAVY_H if i == 2 else ENEMY_H,
                             flip='h' if (x > 0) != (ROSTER[land][i] in FACES_LEFT) else None, name=f'crowd: {N(f"enemy_la{land}_{ROSTER[land][i]}").text}')
        self.keep = keep
        return out


def la2(g):
    """Briar Snags: a Briar Thrall's Hook left a 0.90 L broken amber root circle at the fan's tip. No damage."""
    x, y, r = -1.45, 0.55, SNAG_D / 2
    g.clear(x, y, r + 0.45)
    g.add(g.disk(x, y, r, INK['amber_fill'], name='root patch (stand-in)'))
    for deg in (20, 140, 260):                               # three root keys: thin tips at the centre, reaching out
        a = math.radians(deg)
        g.add(g.seg(x, y, x + r * 0.92 * math.cos(a), y + r * 0.92 * math.sin(a), INK['root'], 2 * g.S.u, name='root strand'))
    g.add(g.broken_circle(x, y, r, INK['dark'], g.border + 2 * g.S.u, name='root circle dark edge'),
          g.broken_circle(x, y, r, INK['amber'], g.border, name='broken amber root circle'))
    g.add(g.body('enemy_la2_briar_thrall', x - r - BODY_R - 0.25, y + 0.15),
          g.body('enemy_la2_thorn_archer', 2.6, -1.5, flip='h'))


def la3(g):
    """Lingering Bile at level 4: two pools apart, each olive with a solid crimson rim, an open route between."""
    for (x, y), pid, dx in (((-1.75, 0.75), 'enemy_la3_marsh_leech', -1.0), ((1.85, -1.05), 'enemy_la3_venom_toad', 1.05)):
        g.clear(x, y, POOL_D / 2 + 0.45)
        g.add(g.disk(x, y, POOL_D / 2 + (g.border + g.S.u) / g.l / 2, None, DANGER['rim'], g.border + 2 * g.S.u, name='pool dark border'),
              g.disk(x, y, POOL_D / 2, INK['olive'], DANGER['core'], g.border, name='olive pool, crimson rim (stand-in)'),
              g.disk(x - 0.14, y - 0.10, 0.09, INK['olive_lit'], name='pool bubble'),
              g.disk(x + 0.17, y + 0.12, 0.06, INK['olive_lit'], name='pool bubble'))
        g.add(g.body(pid, x + dx, y + 0.2, flip='h' if dx > 0 else None))


def la4(g):
    """Sand Ridges: after a Jackal Raider's Cut-in, a broken tan bracket 1.50 by 0.45 L across its bearing, clear of
    its body, with a full way round either tip."""
    fx, fy, deg = -2.45, 0.85, -22                           # the Raider's stopped feet and its bearing
    a = math.radians(deg); nx, ny = fx + RIDGE_AHEAD * math.cos(a), fy + RIDGE_AHEAD * math.sin(a)
    g.clear(nx + RIDGE[1] / 2 * math.cos(a), ny + RIDGE[1] / 2 * math.sin(a), RIDGE[0] / 2 + 0.45)
    g.add(g.lane(nx, ny, deg, RIDGE[1], RIDGE[0], INK['tan_fill'], 'ridge footprint (stand-in)'),
          g.frame(nx, ny, deg, RIDGE[1], RIDGE[0], INK['dark'], g.border + 2 * g.S.u, 'ridge bracket dark edge', dash=(0.16, 0.10)),
          g.frame(nx, ny, deg, RIDGE[1], RIDGE[0], INK['tan'], g.border, 'broken tan bracket', dash=(0.16, 0.10)))
    g.add(g.body('enemy_la4_jackal_raider', fx, fy), g.body('enemy_la4_sun_cult_archer', 2.7, -1.4, flip='h'))


def la5(g):
    """Shatter Shards: at a Snow Stalker's Cut-in stop, three narrow bolt lines, the centre and 35 degrees either side,
    up to 2.30 L. The rider leaves on a slant between them."""
    fx, fy, deg = -2.75, 1.45, -12
    for i, d in enumerate((deg - SHARD_DEG, deg, deg + SHARD_DEG)):
        g.clear_lane(fx, fy, d, SHARD_LEN, 0.45)
        g.add(g.danger_lane(fx, fy, d, SHARD_LEN, SHARD_W, f'shard line {i + 1}'))
        a = math.radians(d)
        g.add(g.disk(fx + math.cos(a) * SHARD_LEN * 0.62, fy + math.sin(a) * SHARD_LEN * 0.62, SHARD_W * 0.42, INK['frost'], name='bright tip'))
    g.add(g.body('enemy_la5_snow_stalker', fx - 0.1, fy + 0.1), g.body('enemy_la5_rime_javelineer', 2.8, -1.2, flip='h'))


def la6(g):
    """Cinder Fall: the landing ring, 0.70 L in radius, on the fallen body, with sparse ember points."""
    x, y = -1.7, 0.8
    g.clear(x, y, CINDER_R + 0.45)
    g.add(g.disk(x, y, CINDER_R + (g.border + g.S.u) / g.l / 2, None, DANGER['rim'], g.border + 2 * g.S.u, name='landing ring dark border'),
          g.disk(x, y, CINDER_R, DANGER['fill'], DANGER['core'], g.border, name='landing ring (FX6-7 stand-in)'))
    g.add(g.body('enemy_la6_hellhound', x, y + 0.22, opacity=0.45, shadow=False, name='fallen Hellhound (standing art, faint)'))
    for ex, ey in ((-0.34, -0.28), (0.3, -0.36), (0.42, 0.2), (-0.12, 0.42), (-0.46, 0.14), (0.08, -0.08)):
        g.add(g.disk(x + ex, y + ey, 0.035, INK['ember'], name='ember point'))
    g.add(g.body('enemy_la6_obsidian_knight', 2.7, -1.3, h=1.0, flip='h'))


def la7(g):
    """Fae Glamour, the marked beat (LR314): the copy is gone; the carrier stands at its new feet with its shadow, and
    its Cut-in lane, 1.50 by 0.52 L, begins there."""
    fx, fy, deg = -2.6, 1.0, -14
    g.clear_lane(fx, fy, deg, LANE[0] + BODY_R, LANE[1] / 2 + 0.4)
    g.add(g.danger_lane(fx + BODY_R * math.cos(math.radians(deg)), fy + BODY_R * math.sin(math.radians(deg)), deg, LANE[0], LANE[1], 'Cut-in lane'))
    g.add(g.body('enemy_la7_gloam_hound', fx, fy + 0.05), g.body('enemy_la7_will_o_wisp', 2.7, -1.4, flip='h'))


def la8(g):
    """Geometric Formation: three Marble Acolytes in one file inside a broken ivory bracket; a Choir Cantor's bolt
    line runs along the grid past the rider."""
    x, y0 = -2.7, -1.25; length = FILE_GAP * (FILE_N - 1) + 4 * BODY_R
    g.add(g.frame(x, y0 - 2 * BODY_R, 90, length, 4 * BODY_R, INK['dark'], g.border + 2 * g.S.u, 'file bracket dark edge', dash=(0.2, 0.12)),
          g.frame(x, y0 - 2 * BODY_R, 90, length, 4 * BODY_R, INK['ivory'], g.border, 'broken ivory file bracket', dash=(0.2, 0.12)))
    for i in range(FILE_N): g.add(g.body('enemy_la8_marble_acolyte', x, y0 + i * FILE_GAP + 0.12))
    cx, cy = 3.1, 1.15                                       # the ray passes under the knight with a body's room between
    g.clear_lane(cx, cy + ENEMY_H / 2, 180, BOLT_LEN + BODY_R, BOLT_W / 2 + ENEMY_H / 2 + 0.1)
    g.clear_lane(x, y0 - 2 * BODY_R, 90, length, 2 * BODY_R + 0.4)
    g.add(g.danger_lane(cx - BODY_R, cy, 180, BOLT_LEN, BOLT_W, 'Cantor bolt line'))
    g.add(g.body('enemy_la8_choir_cantor', cx, cy + 0.1, h=0.9, flip='h'))


SCENES = {2: la2, 3: la3, 4: la4, 5: la5, 6: la6, 7: la7, 8: la8}


def build(S, m):
    st = m['state']; n = st['land']; rule, painting = LANDS[n]
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    R = rooms(S, st['hud'])

    # The floor: not painted. The land painting stands in, so the notice is judged on the land's own colours.
    scr.add(picture(S.screen, art.path(painting, S=S, box=S.screen), bleed=True,
                    name=f'floor of Land {n} (stand-in: the land painting {painting}; no floor is painted, LR230)'))
    geo = hud.geo(S); ra = geo.rider_art                     # the knight stands where the HUD's own field puts it
    g = Ground(S, ra)
    SCENES[n](g)
    scr.add(g.crowd(n, R['field']))                          # under the marks: a mark is never hidden by a body
    scr.add(g.els)
    hs = hud.state(st['hud'], S); mb = geo.mount_bar; share = hs['hp'] / hs['max_hp']
    scr.add(ellipse(Box(ra.x + ra.w * 0.12, ra.y1 - ra.w * 0.14, ra.w * 0.76, ra.w * 0.24), INK['shadow'], name='rider shadow', bleed=True),
            picture(ra, art.path('mount_destrier', S=S, box=ra), name='the knight on the Destrier', fit='contain', bleed=True),
            rect(mb, INK['bar_track'], name='mount health bar track', radius=1, bleed=True),
            rect(Box(mb.x + 1, mb.y + 1, r05((mb.w - 2) * share), mb.h - 2), INK['bar_fill'], name='mount health bar fill', bleed=True))
    scr.add(chrome.hud(S, st['hud']))

    # The notice: the same plate and place as the Found banner (block `found_banner teach 4`); as wide as its lines
    # ask at the left of its room (P2C-79 (a), (b)); its lines follow its words (P2-5: up to two), broken at the
    # sentence end by the tool's key (P2-57, P2C-79 (d)), centred in the plate (P2C-79 (e)).
    nt = notice(S, place(S, R), K(f'run.hud.land_rule_la{n}'), give=S.gap / 2, hug='left', name=f'land rule notice, land {n}', pin=pin(S))
    scr.add(nt.els)
    break_notes(scr, nt.plan, f'the rule of Land {n}')
    if nt.plan.n > 2:
        scr.propose(f'At this Text size the rule takes {nt.plan.n} lines (P2-5 says up to two). Why: the words at this '
                    'size do not stand on two lines of the plate at the room\'s full width; the type is not made smaller.')
    if nt.gave:
        scr.propose(f'At this Text size the plate takes {nt.gave:g} pt of the gap above the knight ({S.gap:g} pt at 100%). '
                    'Why: its lines stand in no less; the type is not made smaller.')
    if S.text_scale > 1:
        scr.propose('At a larger Text size the plate grows as wide as its words grew, up to its room, before it takes '
                    'a line more. Why: the lines then break where they do at 100%.')
    for x in STAND_INS: scr.propose(x)
    scr.propose('STAND-IN that names no kit part (none exists; art owed, P2C-143 (c), item 52: the art list): the '
                'floor is the land painting (LR230: no floor is painted) and the seven ground marks are drawn by '
                'code; they wait on the painters (the orders in the notes). The crowd is a fixture (LR102).')
    scr.propose('The neutral marks (amber, olive, tan, ivory) use stand-in colours chosen here; danger marks use the '
                'default set of GAME-PLAN-settings.md. Why: the plan names the colours of the neutral marks in words only.')
    scr.propose('The field holds a stand-in crowd of 105 of the land\'s own regulars (the count SCREENS-run.md gives '
                'for a run at this time), set by a fixed seed, and one staged example of the land\'s rule beside the '
                'knight. Why: a caption is judged true only over a field as busy as the game\'s; the places are not '
                'modelled.')
    lay = scr.layout()
    lay['over_field'] = True
    lay['notes'] = [NOT_MODELLED + ' (LR102, R10): HUD values are the Borderland Keep sample\'s at 07:42.',
                    OVER_FIELD_NOTE + ' The floor, the crowd, the marks, the knight and the mount bar are the '
                    'field\'s: ground, marked `bleed` (P2C-161 (b) and (f), P2C-170 (b) (2)); they take the ground\'s '
                    'transform and carry no pin.',
                    f'The notice stays {STAYS_S:g} s in all, once, fades over its last {FADE_S:g} s (P2C-143 (l); '
                    'land_rule_caption_s), and is replaced at once by a boss warning (rule PN).',
                    'Orders to the painters: ' + '; '.join(ORDERS) + '.']
    return lay
