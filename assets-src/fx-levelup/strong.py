"""THE STRONGER MOMENT (the lead's order of Dec 6, 2026, 12:51 AM MT), laid over sheet.py for the second pair of films and their sheets.
"inside the addendum (its sizes, times and its one soft gold pulse stand; never the whole screen, never white)":
 (1) the words fall from above the window and are STRUCK on their line at the step the sparks burst, by the plan's three sizes; the rays open
     from the strike; the one sweep of light runs across the letters after it;
 (2) the ring is born at the knight as a broad bright gold band and thins as it runs out (the ring itself, by its width over its life), and
     the field darkens slowly at first, so that the first steps tell the reward before the dark;
 (3) the sparks burst FROM the strike outward and fall, in front of the words, not a haze behind them.
apply(sh) changes the module `sheet` in this process alone and answers a handle: set its `.g` to the Ground before composing; `.undo()` puts
sheet.py back. sheet.py itself is not touched: the nine sheets of Dec 5 are made as they were.
Every value of STRONG is a PICK of this look; none is a number of the game."""
import math

STRONG = {
    'fade_share': 0.15,          # the words stand whole after this share of their time (they come from above the window, not out of the air)
    'squash': 0.07,              # on the strike they sink this share of their size under their line and come back
    'ring_width_pt': (14.0, 1.6),  # the soft half width of the ring's band at its birth and at its end, in points
    'ring_thin': 3.0,            # how early it thins (the share of the broad width left is (1 - u)^this)
    'ring_core': 0.6,            # the palest gold fills this share of the band's half width
    'ring_pale': 0.75,           # and is this share of the way from the gold to the bone colour at its palest (never white)
    'dim_ease': 2.0,             # the field's darkening follows (t / level_up_dim_s)^this: slow at first, done on the setting's own time
    'spark_born': 40,            # all struck within `spark_steps` steps of the strike (the setting's most alive)
    'spark_steps': 2,
    'spark_life_s': (0.26, 0.46),
    'spark_size_pt': (4.4, 8.8),
    'spark_tail_s': 0.07,        # a spark draws the way it came in this much time behind it: a streak, by which the eye reads where it flies
    'spark_speed_pt': (150.0, 430.0),
    'spark_up': (0.25, 1.15),    # how much of a spark's way is upward, least and most (the rest sideways, away from the words' middle)
    'spark_fall_pt': 620.0,      # points a second, each second
    'spark_foot': 0.30,          # they are struck on the letters' foot: this share of the letters' size under their middle
}


class Handle:
    def __init__(self, sh, kept):
        self.sh, self.kept, self.g = sh, kept, None

    def undo(self):
        for k, v in self.kept.items():
            if k == 'spark_fall_pt':
                self.sh.LOOK[k] = v
            else:
                setattr(self.sh, k, v)


def strike_s(sh):
    return sh.S['level_up_heading_from_s'] + sh.S['level_up_heading_s'] * sh.LOOK['peak_share']


def apply(sh, hz):
    kept = {'moment': sh.moment, 'draw_plate': sh.draw_plate, 'draw_ring': sh.draw_ring, 'deal_sparks': sh.deal_sparks, 'draw_heading': sh.draw_heading, 'spark_fall_pt': sh.LOOK['spark_fall_pt']}
    h = Handle(sh, kept)
    S, LOOK, np = sh.S, sh.LOOK, sh.np
    hf, hs, k = S['level_up_heading_from_s'], S['level_up_heading_s'], LOOK['peak_share']
    a, b, c = S['level_up_heading_scales']
    strike = strike_s(sh)
    whole = sh.moment

    plate = sh.draw_plate
    fallen = {'share': 1.0}

    def draw_plate(img, g, share):
        plate(img, g, share * fallen['share'])                       # the STAND-IN plate darkens as the words near it: never an empty plate

    def moment(phase, t, form):
        m = whole(phase, t, form)
        fallen['share'] = 1.0
        if phase != 'in' or form != 'full':
            return m
        m['light'] = 1 - (1 - S['level_up_field_light']) * sh.clamp(t / S['level_up_dim_s']) ** STRONG['dim_ease']
        su = (t - strike) / hs                                        # the one sweep: from the strike, as long as the heading's own time
        m['sweep'] = su if 0 < su < 1 else None
        if t <= hf:
            fallen['share'] = 0.0
            return m
        hu = sh.clamp((t - hf) / hs)
        if hu < 1:
            g = h.g
            fall = (g.cy + 0.5 * g.size * a) / g.size               # their foot at the window's top edge at their first size
            m['head'] = sh.clamp(hu / STRONG['fade_share'])
            if hu < k:
                f = (hu / k) ** 2                                     # faster and faster: no slowing before the line
                m['scale'], m['drop'], m['rays'] = a + (b - a) * f, -fall * (1 - f), 0.0
                fallen['share'] = f * f
            else:
                v = (hu - k) / (1 - k)
                m['scale'] = b + (c - b) * sh.smooth(v)
                m['drop'] = STRONG['squash'] * math.sin(math.pi * v) * (1 - v)
                m['rays'] = sh.smooth(v)                              # the rays open from the strike
        return m

    def draw_ring(img, g, u):
        kx, ky = g.knight
        r = g.r0 + (g.R - g.r0) * (1 - (1 - u) ** 2)
        w0, w1 = STRONG['ring_width_pt']
        w = (w1 + (w0 - w1) * (1 - u) ** STRONG['ring_thin']) * g.p
        A = LOOK['ring_light'] * (1 - u ** LOOK['ring_fade'])
        pad = int(r + 6 * w + 2)
        x0, y0 = int(kx) - pad, int(ky) - pad
        yy, xx = np.mgrid[y0:y0 + 2 * pad, x0:x0 + 2 * pad].astype(np.float32)
        d = np.hypot(xx + 0.5 - kx, yy + 0.5 - ky) - r
        line = np.exp(-(d / w) ** 4)                                  # a band with a flat top, not a line with a glow
        core = np.exp(-(d / (STRONG['ring_core'] * w)) ** 2)
        wake = np.where(d < 0, np.exp(d / (5 * w)), 0) * LOOK['ring_wake']
        col = sh.GOLD + (sh.BONE - sh.GOLD) * (core * STRONG['ring_pale'])[..., None]   # gold through and through: never white
        sh.over(img, x0, y0, col.astype(np.float32), (A * np.maximum(line, wake)).astype(np.float32))

    def deal_sparks(g):
        """All struck at the strike, on the letters' foot, each flying up and away from the words' middle, then falling."""
        r = sh.rng(sh.SEED)
        t1 = S['level_up_sparks_from_s'] + S['level_up_sparks_s']
        out = []
        n = min(STRONG['spark_born'], int(S['level_up_sparks_most']))
        for i in range(n):
            tb = strike + (i % STRONG['spark_steps']) / hz
            side = (i + 0.5) / n * 2 - 1                              # where along the words, -1 their left end, 1 their right
            side += (r() - 0.5) * (1.5 / n)
            up = STRONG['spark_up'][0] + (STRONG['spark_up'][1] - STRONG['spark_up'][0]) * r()
            vx, vy = side * (0.55 + 0.45 * r()), -up
            norm = math.hypot(vx, vy) or 1.0
            speed = (STRONG['spark_speed_pt'][0] + (STRONG['spark_speed_pt'][1] - STRONG['spark_speed_pt'][0]) * r()) * g.p
            life = STRONG['spark_life_s'][0] + (STRONG['spark_life_s'][1] - STRONG['spark_life_s'][0]) * r()
            out.append({'tb': tb, 'life': min(life, t1 - tb), 'ox': side * 0.52 * g.text_w * b, 'oy': STRONG['spark_foot'] * g.size * (0.6 + 0.4 * r()),
                        'vx': vx / norm * speed, 'vy': vy / norm * speed,
                        'size': (STRONG['spark_size_pt'][0] + (STRONG['spark_size_pt'][1] - STRONG['spark_size_pt'][0]) * r()) * g.p, 'ph': r()})
        return sorted(out, key=lambda s: s['tb'])

    def draw_sparks(img, g, t):
        """Each a bright head and the streak of the way it just came: outward from the strike, then down."""
        fall = LOOK['spark_fall_pt'] * g.p
        for s in sh.sparks_alive(g, t):
            age = (t - s['tb']) / s['life']
            tau = t - s['tb'] + 1 / hz                                # on its first step it has flown a step already: a streak, never a dot on a row
            size = s['size'] * (1 - 0.45 * age)
            light = (1 - age) ** 0.8
            x = g.cx + s['ox'] + s['vx'] * tau
            y = g.cy + s['oy'] + s['vy'] * tau + 0.5 * fall * tau * tau
            vx, vy = s['vx'], s['vy'] + fall * tau
            back = min(tau, STRONG['spark_tail_s'])
            lx, ly = vx * back, vy * back                           # from where it was to where it is
            ln = math.hypot(lx, ly)
            pad = int(ln + size * 3 + 3)
            x0, y0 = int(x) - pad, int(y) - pad
            yy, xx = np.mgrid[y0:y0 + 2 * pad, x0:x0 + 2 * pad].astype(np.float32)
            ddx, ddy = xx + 0.5 - x, yy + 0.5 - y
            core = np.exp(-(ddx ** 2 + ddy ** 2) / (0.6 * size) ** 2)
            if ln > 0.5:
                ux, uy = lx / ln, ly / ln
                along = -(ddx * ux + ddy * uy)                       # 0 at the head, ln at the tail's end
                across = ddx * uy - ddy * ux
                on = np.clip(along / ln, 0, 1)
                tail = np.where((along >= 0) & (along <= ln), (1 - on) * np.exp(-(across / (0.32 * size * (1 - 0.6 * on))) ** 2), 0)
            else:
                tail = 0
            a = light * np.clip(np.maximum(core, 0.75 * tail), 0, 1)
            col = sh.GOLD + (sh.BONE - sh.GOLD) * core[..., None]
            sh.over(img, x0, y0, col.astype(np.float32), a.astype(np.float32))

    heading = sh.draw_heading

    def draw_heading(img, g, m, paint, letters=True):
        heading(img, g, m, frozenset(paint) - {'sparks'}, letters)
        if 'sparks' in paint and m['sparks'] is not None:
            draw_sparks(img, g, m['sparks'])                          # in front of the words: struck from them, not behind them

    sh.moment, sh.draw_plate, sh.draw_ring, sh.deal_sparks, sh.draw_heading = moment, draw_plate, draw_ring, deal_sparks, draw_heading
    LOOK['spark_fall_pt'] = STRONG['spark_fall_pt']
    return h
