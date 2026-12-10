"""The Bridge's rail (levels 5 and 8 of land 1): the rail's two runs and the river's tile, made by script from
ONE take of the rail (original/rail_run_t1.png: four level rows of one low stone rail, three plain, the lowest
with three posts) for the part of make.py (assets-src/walls-la1/part.json). make.py calls `build` and lays what
it returns into its own files, frames and facts; nothing here is run alone into the tree.

WHY (the lead's mail of Dec 4, 2026, 10:00 AM MT, on the look `original/bridge_look_t1.png`): "(a) YES AS A
WORKING LOOK: a low rail with one coping and short posts, no battlement and no walk, the gate between two
posts, a river in shade past it. ... ONE more take, for the rail's run ...; posts and gates by script; the
lower rail and the river's band by script." His orders, each kept below and read back into make.json:
  (1) "the river LOWER than the deck: a shaded drop under the rail's outer face" (DROP);
  (2) "the cutwaters low and dark: under the rail's coping in height on the screen, not as tall as roofs, not
      lit brighter than the rail" (CUT; `cutwater` in the facts);
  (3) "NO arch upright behind the gate: iron between two posts, and past it a landing or a stair down in
      shade, drawn flat" (BAY);
  (4) "the water quieter than the stone (its ripples softer than the stone's joints)" (RIVER; `soft`).
WORKING pictures, not approved: what Brandon has not seen is not approved.

ONE RUN IS ONE SPACING OF THE RULES' GATES (`bridge_escape_gate_spacing_L`, game-plan/BALANCE-feel.md l.307:
"side-wall gates every bridge_escape_gate_spacing_L = 24.0 L along both parapets, staggered 12.0 L between top
and bottom walls"), its gate (`escape_gate_width_L` wide between two posts) in its middle: the painter
(src/world/floors/walls.ts) lays the upper rail's runs from half a spacing before the start's x and the lower
rail's from the start's x, so every painted gate stands on a gate of the rules (src/sim/field/maps.ts,
bridgeGateX) and no gate is painted elsewhere.

No number of the game is typed here: the spacing, the gate's width and the picture's pixels a L are read by
name. What is typed are picks of the look (RAIL, DROP, CUT, BAY, LOW, RIVER), each said where it stands.
"""
import hashlib, math, os, sys

sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))

TAKE_RAIL = 'original/rail_run_t1.png'
LOOK = 'original/bridge_look_t1.png'
SPACING_SETTING = 'bridge_escape_gate_spacing_L'

# PICKS of the look (no line of the plan draws the Bridge's rail; the lead's "low rail", Dec 4, 10:00 AM MT).
# high_L: the rail on the screen from its foot line to its coping's far edge (the look: 0.86 L by one rule of
# colour; "a little lower than the wall", whose face stands 1.05 L). between: posts between a run's end and
# its gate. move_L: how far a post may step aside from the even place so that it cuts no ivy. upper, lower:
# which rows of the take lie left and right of the gate (what stands opposite on the two rails is never the
# same row). posts: which of the take's three posts stand along a run: the seam's, those left of the gate,
# the gate's two, those right of it.
RAIL = {'high_L': 0.8, 'between': 2, 'move_L': 0.7, 'end_px': 8, 'ivy_margin_px': 12,
        'upper': (0, 1), 'lower': (2, 1), 'posts_upper': (0, 1, 2, 0, 1, 2, 0), 'posts_lower': (1, 2, 0, 1, 2, 0, 1),
        'ivy': {'hue': (58.0, 150.0), 'sat_from': 0.5, 'share': 0.08, 'least_px': 5}, 'line_share': 2.0}
# (1) The drop: past the rail's outer edge the bridge's own shade falls on the water, deepest at the stone.
DROP = {'deep_L': 0.5, 'alpha': 0.74, 'power': 1.6, 'beyond_L': 0.62}
# (2) The cutwaters: a pier's point seen from above, a flat cap of the rail's own stone with its joints
# muted (`flat` of it is the stone blurred over `blur_px`), no ridge: low, broad and darker than the rail.
# (The first cut stood 0.46 L high and 1 L wide with a ridge and crisp joints, and read as a small tent.)
CUT = {'at': (0.25, 0.75), 'wide_L': 1.4, 'high_L': 0.34, 'bow': 1.0, 'left': 0.42, 'right': 0.3, 'tint': (0.92, 0.98, 1.06),
       'line_px': 2, 'ridge_px': 0, 'tuck_px': 3, 'flat': 0.75, 'blur_px': 4}
# (3) The gate's bay: a sill as deep as the rail, past it a flat landing in shade (the upper rail) or a stair
# down in shade (the lower rail); the iron is make.py's own (gate_bars), low between the posts.
BAY = {'sill': 0.9, 'jut_L': 0.3, 'landing': 0.5, 'tint': (0.9, 0.97, 1.06), 'line_px': 3, 'steps': 4, 'step_light': (0.6, 0.24),
       'iron_top_px': 28, 'iron_foot_px': 6}
# The lower rail: its outer face stands in its own shade; a kerb of flat stones between the bound's line and
# the coping, as deep as a post stands over the coping, so that nothing of the rail lies over the legal ground.
LOW = {'face': 0.72, 'tint': (0.94, 0.98, 1.04), 'kerb': 0.84}
# (4) The river: one tile that repeats both ways, its colour the look's own water (boxes on the look), a few
# flat tones, thin crests on the lines of a soft field of waves; nothing in it moves.
RIVER = {'boxes': [(120, 30, 380, 110), (760, 20, 1240, 90), (1330, 60, 1560, 130)], 'w_L': 4.0, 'h_L': 2.0,
         'waves': [(1, 2, 1.0), (2, 3, 0.8), (1, 5, 0.7), (3, 4, 0.5), (2, 7, 0.45), (5, 6, 0.3), (3, 9, 0.3)],
         'dark_under': -0.3, 'dark': 0.9, 'crest_at': (0.34, -0.05), 'crest_wide': 0.035, 'crest': 1.3, 'crest_alpha': 0.7,
         'salt': 'walls-la1 river'}


def _spans(mask):
    out, start = [], None
    for i, v in enumerate(mask):
        if v and start is None: start = i
        if not v and start is not None: out.append((start, i)); start = None
    if start is not None: out.append((start, len(mask)))
    return out


def _row_light(mk, strip):
    a = strip[..., 3] >= mk.SOLID
    return (strip[..., :3].mean(axis=2) * a).sum(axis=1) / np.maximum(1, a.sum(axis=1))


def cope_foot(mk, strip):
    """The row of the dark line under a rail's coping (the darkest row of its upper part)."""
    lum = _row_light(mk, strip)
    h = strip.shape[0]
    lo, hi = int(h * 0.15), int(h * 0.5)
    return lo + int(np.argmin(lum[lo:hi]))


def ivy_cols(mk, strip, row0):
    """The columns of a rail's row in which ivy hangs on the face (under the coping's line)."""
    face = strip[row0:]
    h, s, v = mk.hsv(face[..., :3].reshape(-1, 3))
    on = ((h >= RAIL['ivy']['hue'][0]) & (h < RAIL['ivy']['hue'][1]) & (s >= RAIL['ivy']['sat_from'])).reshape(face.shape[:2])
    on &= face[..., 3] >= mk.SOLID
    cols = on.mean(axis=0) >= RAIL['ivy']['share']
    out = np.zeros(len(cols), bool)
    for a, b in _spans(cols):
        if b - a >= RAIL['ivy']['least_px']: out[a:b] = True      # a speck of moss is no ivy
    return out


def _clear(ivy, a, b):
    m = RAIL['ivy_margin_px']
    return not ivy[max(0, a - m):max(0, b + m)].any()


def _phase(i):
    return int(hashlib.sha256(f"{RIVER['salt']} {i}".encode()).hexdigest()[:8], 16) / 0xffffffff * 2 * math.pi


def river(ppl):
    """The river's tile and what was read: the look's water colour, the tones, the tile's size."""
    look = np.asarray(Image.open(os.path.join(HERE, LOOK)).convert('RGB'))
    px = np.concatenate([look[y0:y1, x0:x1].reshape(-1, 3) for x0, y0, x1, y1 in RIVER['boxes']])
    base = np.median(px, axis=0).astype(np.float32)
    w, h = int(round(RIVER['w_L'] * ppl)), int(round(RIVER['h_L'] * ppl))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    f = np.zeros((h, w), np.float32)
    for i, (fx, fy, amp) in enumerate(RIVER['waves']):
        f += amp * np.sin(2 * math.pi * (fx * (xx + 0.5) / w + fy * (yy + 0.5) / h) + _phase(i))
    f /= sum(a for _, _, a in RIVER['waves'])
    f /= max(1e-6, float(np.abs(f).max()))
    rgb = np.broadcast_to(base, (h, w, 3)).copy()
    rgb[f < RIVER['dark_under']] = base * RIVER['dark']
    crest = np.zeros((h, w), bool)
    for level in RIVER['crest_at']:
        crest |= np.abs(f - level) < RIVER['crest_wide']
    # A crest is a line along x only: where the field's line runs steeply, the water stays plain.
    gy, gx = (np.roll(f, -1, 0) - np.roll(f, 1, 0)) / 2, (np.roll(f, -1, 1) - np.roll(f, 1, 1)) / 2      # round the tile's edges: it repeats
    crest &= np.abs(gy) > 1.5 * np.abs(gx)
    lit = np.clip(base * RIVER['crest'], 0, 255)
    rgb[crest] = rgb[crest] * (1 - RIVER['crest_alpha']) + lit * RIVER['crest_alpha']
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = np.clip(rgb + 0.5, 0, 255).astype(np.uint8)
    out[..., 3] = 255
    mean = out[..., :3].reshape(-1, 3).mean(axis=0)
    return out, {'from_look': LOOK, 'boxes': RIVER['boxes'], 'base_rgb': [int(round(float(c))) for c in base], 'mean_rgb': [round(float(c), 2) for c in mean],
                 'px': [w, h], 'L': [RIVER['w_L'], RIVER['h_L']], 'crest_share': round(float(crest.mean()), 4), 'dark_share': round(float((f < RIVER['dark_under']).mean()), 4)}


def roughness(rgb):
    """How hard a picture's lines are: the mean step of light (0 to 255) between two pixels side by side and one above the other."""
    lum = rgb[..., :3].astype(np.float32).mean(axis=2)
    return float((np.abs(np.diff(lum, axis=0)).mean() + np.abs(np.diff(lum, axis=1)).mean()) / 2)


def cutwater(tex, w, h, up, line_rgb):
    """A pier's point seen from above, of the rail's own face stones: its tip up (the upper rail) or down."""
    ty = np.arange(h) % tex.shape[0]
    tx = np.arange(w) % tex.shape[1]
    stone = tex[ty][:, tx, :3]
    soft = np.asarray(Image.fromarray(stone).filter(ImageFilter.GaussianBlur(CUT['blur_px']))).astype(np.float32)
    fill = stone.astype(np.float32) * (1 - CUT['flat']) + soft * CUT['flat']
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = (yy + 0.5) / h if up else 1 - (yy + 0.5) / h            # 0 at the tip, 1 at the base
    half = (w / 2.0) * d ** CUT['bow']
    off = xx + 0.5 - w / 2.0
    inside = np.abs(off) <= half
    light = np.where(off < 0, CUT['left'], CUT['right'])[..., None]
    rgb = fill * light * np.array(CUT['tint'], np.float32)
    edge = inside & (np.abs(off) > half - CUT['line_px'])
    ridge = inside & (np.abs(off) < CUT['ridge_px'] / 2.0)
    rgb[edge | ridge] = line_rgb
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = np.clip(rgb + 0.5, 0, 255).astype(np.uint8)
    out[..., 3] = np.where(inside, 255, 0)
    return out


def slab(tex, w, h, light, tint, shift=0):
    """Flat stones `w` by `h` from a strip of the coping, at `light` of its own."""
    src = np.roll(tex, shift, axis=1)
    tx = np.arange(w) % src.shape[1]
    wide = src[:, tx]
    img = Image.fromarray(wide[..., :3]).resize((w, max(1, h)), Image.LANCZOS)
    out = np.zeros((max(1, h), w, 4), np.uint8)
    out[..., :3] = np.clip(np.asarray(img).astype(np.float32) * light * np.array(tint, np.float32) + 0.5, 0, 255).astype(np.uint8)
    out[..., 3] = 255
    return out


def shade_piece(rows, w, a_from, a_to, power, shade_rgb):
    """`rows` of shade, its alpha from `a_from` at the first row to `a_to` at the last."""
    t = (np.arange(rows) + 0.5) / max(1, rows)
    al = a_from + (a_to - a_from) * (t ** power if a_to > a_from else 1 - (1 - t) ** power)
    out = np.zeros((rows, w, 4), np.uint8)
    out[..., :3] = shade_rgb
    out[..., 3] = np.clip(al * 255 + 0.5, 0, 255).astype(np.uint8)[:, None]
    return out


def build(mk, ppl, cast_both, la1, la1_spread, read_back, shade_rgb):
    """The rail's files (name -> RGBA), its frames for part.json and its facts for make.json."""
    files, facts = {}, {'from': TAKE_RAIL, 'sha256': mk.sha(os.path.join(HERE, TAKE_RAIL)), 'look': LOOK,
                        'picks': {'RAIL': RAIL, 'DROP': DROP, 'CUT': CUT, 'BAY': BAY, 'LOW': LOW, 'RIVER': {k: v for k, v in RIVER.items()}}}
    spacing = mk.setting(SPACING_SETTING)
    gate_l = mk.setting(mk.GATE_SETTING)
    t = mk.take(TAKE_RAIL)
    rows = mk.bands(t[..., 3] >= mk.SOLID, 0, 0.02)
    assert len(rows) == 4, rows

    def trimmed(a, b):
        s = t[a:b]
        xs = np.flatnonzero((s[..., 3] >= mk.SOLID).mean(axis=0) > 0.5)
        return s[:, xs[0]:xs[-1] + 1]

    plain = [trimmed(*rows[i]) for i in range(3)]
    height = plain[0].shape[0]
    c0 = cope_foot(mk, plain[0])
    strips = [plain[0]] + [mk.to_courses(s, [cope_foot(mk, s)], [c0], height)[0] for s in plain[1:]]
    # The row of the posts: its rail fitted to the plain rows' height, the posts standing over it.
    s4 = trimmed(*rows[3])
    a4 = s4[..., 3] >= mk.SOLID
    ct4 = int(np.argmax(a4.mean(axis=1) > 0.8))                 # the coping's far edge in the posts' row
    h4 = int(round(s4.shape[0] * height / (s4.shape[0] - ct4)))
    rise = h4 - height                                          # a post over the coping's far edge
    s4f = mk.to_courses(s4, [ct4 + cope_foot(mk, s4[ct4:])], [rise + c0], h4)[0]
    a4f = s4f[..., 3] >= mk.SOLID
    tops = np.where(a4f.any(axis=0), a4f.argmax(axis=0), h4)
    post_cols = [(a, b) for a, b in _spans(tops < rise - 3) if b - a > 12]
    assert len(post_cols) == 3, post_cols
    posts = [s4f[:, max(0, a - 1):b + 1] for a, b in post_cols]
    ppl_t = height / RAIL['high_L']
    k = ppl / ppl_t
    assert k <= 1.0, k
    run_px = int(round(spacing * ppl))
    wt = int(round(run_px / k))
    g0, g1 = int(round(wt / 2 - gate_l / 2 * ppl_t)), int(round(wt / 2 + gate_l / 2 * ppl_t))
    solid_px = t[t[..., 3] >= 250][:, :3].astype(np.float32)
    lum = solid_px.mean(axis=1)
    line_rgb = np.median(solid_px[lum <= np.percentile(lum, RAIL['line_share'])], axis=0).astype(np.uint8)
    facts['rows_px'] = [[int(a), int(b)] for a, b in rows]
    facts['row_px'] = {'high': int(height), 'coping_line': int(c0), 'post_rise': int(rise), 'posts_cols': [[int(a), int(b)] for a, b in post_cols]}
    facts['scale'] = round(k, 6)
    facts['setting'] = SPACING_SETTING
    facts['run_L'] = spacing
    facts['run_px'] = run_px
    facts['gate'] = {'setting': mk.GATE_SETTING, 'cols_px': [int(round(g0 * k)), int(round(g1 * k))], 'middle_L': round((g0 + g1) / 2 * k / ppl, 4), 'wide_L': round((g1 - g0) * k / ppl, 4)}
    facts['line_rgb'] = [int(c) for c in line_rgb]

    def stone_layer(pick, post_pick, top_rows, salt):
        """A run's rail and posts (no colour sent yet): `top_rows` clear rows over the posts' tops."""
        hh = top_rows + h4
        out = np.zeros((hh, wt, 4), np.uint8)
        said = {'rows': list(pick), 'posts': list(post_pick)}
        seam, gl, gr = posts[post_pick[0]], posts[post_pick[3]], posts[post_pick[4]]
        lefts = [posts[post_pick[1 + i]] for i in range(RAIL['between'])]
        rights = [posts[post_pick[5 + i]] for i in range(RAIL['between'])]
        placed = []                                             # (x, post)
        placed.append((-(seam.shape[1] // 2), seam)); placed.append((wt - seam.shape[1] // 2, seam))
        placed.append((g0 - gl.shape[1], gl)); placed.append((g1, gr))
        for side, (row, x_from, need, fixed, movers) in enumerate((
                (pick[0], 0, g0, [(0, seam.shape[1] - seam.shape[1] // 2), (g0 - gl.shape[1], g0)], lefts),
                (pick[1], g1, wt - g1, [(0, gr.shape[1]), (wt - g1 - seam.shape[1] // 2, wt - g1)], rights))):
            s = strips[row]
            ivy = ivy_cols(mk, s, c0)
            slack = s.shape[1] - need - RAIL['end_px']
            assert slack >= RAIL['end_px'], (slack, s.shape, need)
            # The lower rail reads its rows from their far end, so that a row both rails use is not cut the same.
            offs = range(RAIL['end_px'], slack + 1, 4) if salt == 'upper' else range(slack, RAIL['end_px'] - 1, -4)
            off = next((o for o in offs if all(_clear(ivy, o + a, o + b) for a, b in fixed)), None)
            assert off is not None, ('ivy under a fixed post', row)
            out[top_rows + rise:, x_from:x_from + need] = s[:, off:off + need]
            # The posts between: evenly, each stepped aside to the nearest place that cuts no ivy.
            first_c = 0.0 if side == 0 else (fixed[0][0] + fixed[0][1]) / 2.0          # the seam's post stands half in the next run
            last_c = (fixed[1][0] + fixed[1][1]) / 2.0 if side == 0 else float(need)
            moved = []
            for i, p in enumerate(movers):
                c = first_c + (last_c - first_c) * (i + 1) / (len(movers) + 1)
                best = None
                for step in range(0, int(RAIL['move_L'] * ppl_t) + 1, 4):
                    for d in ((0,) if step == 0 else (-step, step)):
                        a = int(round(c + d - p.shape[1] / 2.0))
                        if _clear(ivy, off + a, off + a + p.shape[1]): best = (a, d); break
                    if best: break
                assert best is not None, ('no place for a post', row, i)
                placed.append((x_from + best[0], p)); moved.append(int(best[1]))
            said[f'side_{side}'] = {'row': int(row), 'from_px': int(off), 'cols_px': int(need), 'ivy_cols_px': [[int(a), int(b)] for a, b in _spans(ivy)], 'posts_moved_px': moved}
        out[:, g0:g1] = 0
        for x, p in placed: mk.over(out, p, x, top_rows)
        said['posts_at_L'] = sorted(round((x + p.shape[1] / 2.0) / ppl_t, 3) for x, p in placed)
        return out, said

    def sent(layer):
        """The colour of the kept wall: the pillar's light and LA1's stone and moss, then the kept moss's green (make.py)."""
        cast, how = cast_both(layer)
        out, done = mk.settled(cast, la1, la1_spread)
        return out, {'toward_la1': how, 'settled': done}

    drop_t = int(round(DROP['deep_L'] * ppl_t))
    beyond_t = int(round(DROP['beyond_L'] * ppl_t))
    cw_w, cw_h = int(round(CUT['wide_L'] * ppl_t)), int(round(CUT['high_L'] * ppl_t))
    jut_t = int(round(BAY['jut_L'] * ppl_t))
    assert beyond_t >= rise + 4 and beyond_t >= drop_t and beyond_t >= cw_h + 2, (beyond_t, rise, drop_t, cw_h)

    def textures(layer, raw, top_rows):
        """A clean stretch of the sent rail (between the seam's post and the next): its coping and its face."""
        on = (layer[top_rows + rise + 4:top_rows + h4 - 2, :, 3] >= mk.SOLID).all(axis=0) & ~(layer[top_rows:top_rows + rise - 3, :, 3] >= mk.SOLID).any(axis=0)
        a, b = max(_spans(on[:g0]), key=lambda s: s[1] - s[0])
        a, b = a + 6, b - 6
        ivy = ivy_cols(mk, raw[top_rows + rise:top_rows + h4, a:b], c0)       # read before the colour is sent: the kept moss is green too
        ca, cb = max(_spans(~ivy), key=lambda s: s[1] - s[0])
        a, b = a + ca, a + cb
        assert b - a > 120, (a, b)
        return layer[top_rows + rise + 3:top_rows + rise + c0 - 1, a:b], layer[top_rows + rise + c0 + 2:top_rows + h4 - 2, a:b]

    # ---- The upper rail: the picture's foot line is the bound's line; the river past it lies above.
    top_rows = beyond_t - rise                                  # the coping's far edge at row beyond_t
    layer, said_u = stone_layer(RAIL['upper'], RAIL['posts_upper'], top_rows, 'upper')
    stone, sent_u = sent(layer)
    cope_tex, face_tex = textures(stone, layer, top_rows)
    y_c, foot = beyond_t, beyond_t + height
    up = np.zeros((foot, wt, 4), np.uint8)
    for share in CUT['at']:
        mk.over(up, cutwater(face_tex, cw_w, cw_h, True, line_rgb), int(round(share * wt - cw_w / 2.0)), y_c + CUT['tuck_px'] - cw_h)
    up[y_c + CUT['tuck_px']:] = 0
    mk.over(up, shade_piece(drop_t, wt, 0.0, DROP['alpha'], DROP['power'], shade_rgb), 0, y_c - drop_t)
    th = c0                                                     # the rail's own depth on the ground: its coping's
    land_top = foot - th - jut_t
    mk.over(up, shade_piece(land_top - y_c, g1 - g0, DROP['alpha'], DROP['alpha'], 1.0, shade_rgb), g0, y_c)
    landing = slab(cope_tex, g1 - g0, jut_t, BAY['landing'], BAY['tint'], cope_tex.shape[1] // 3)
    landing[:BAY['line_px']] = [*line_rgb, 255]; landing[:, :BAY['line_px']] = [*line_rgb, 255]; landing[:, -BAY['line_px']:] = [*line_rgb, 255]
    mk.over(up, landing, g0, land_top)
    sill = slab(cope_tex, g1 - g0, th, BAY['sill'], (1.0, 1.0, 1.0))
    sill[:2] = [*line_rgb, 255]
    mk.over(up, sill, g0, foot - th)
    mk.over(up, stone, 0, 0)
    g_u = {'x_l': g0, 'x_r': g1, 'sill_top': foot - BAY['iron_foot_px'], 'low_top': y_c - rise + BAY['iron_top_px']}
    up, bars_u = mk.gate_bars(up, g_u)
    hw = int(round(foot * k))
    top = mk.scaled(up, run_px, hw)
    assert stone.shape[0] == foot and land_top > y_c, (stone.shape, foot, land_top, y_c)
    only = mk.scaled(stone, run_px, hw)                         # the stone alone: what throws the shade at the foot
    solid_t = only[..., 3] >= mk.SOLID
    high = np.where(solid_t.any(axis=0), hw - solid_t.argmax(axis=0), 0)
    n_f = int(math.ceil(mk.SHADE['per_height'] * high.max())) + 2
    canvas = np.zeros((hw + n_f, run_px, 4), np.uint8)
    canvas[:hw] = top
    canvas[hw:, :, :3] = shade_rgb
    canvas[hw:, :, 3] = np.clip(mk.thrown_shade(high, n_f) * 255 + 0.5, 0, 255).astype(np.uint8)
    files['rail_top.png'] = canvas
    anchor_top = [0.0, float(hw)]
    rail_px = int(round(height * k))
    cut_px = int(round((cw_h - CUT['tuck_px']) * k))
    yc_px = int(round(y_c * k))
    # Read back on the made picture: the rail's stone and a cutwater's, each its mean light (the greatest channel).
    rail_box = canvas[yc_px:hw, int(g1 * k) + 80:int(g1 * k) + 380]
    cx = int(round(CUT['at'][0] * run_px))
    cut_box = canvas[yc_px - cut_px:yc_px, cx - int(cw_w * k / 2):cx + int(cw_w * k / 2)]
    lit = lambda box: round(float(box[box[..., 3] == 255][:, :3].max(axis=1).mean()), 2)
    facts['rail_top'] = {**said_u, **sent_u, 'is': read_back(only), 'gate_iron': {**{k_: int(v) for k_, v in g_u.items()}, **bars_u},
                         'wall_px': [run_px, hw], 'px': [run_px, int(canvas.shape[0])], 'foot_px': n_f, 'anchor_px': anchor_top,
                         'rail_high_L': round(rail_px / ppl, 4), 'post_high_L': round((height + rise) * k / ppl, 4), 'past_coping_L': round(yc_px / ppl, 4),
                         'drop_L': round(drop_t * k / ppl, 4), 'landing_L': round(jut_t * k / ppl, 4), 'sill_L': round(th * k / ppl, 4)}
    facts['cutwater'] = {'at_L': [round(s * spacing, 3) for s in CUT['at']], 'high_L': round(cut_px / ppl, 4), 'rail_high_L': round(rail_px / ppl, 4),
                         'light': lit(cut_box), 'rail_light': lit(rail_box), 'lower_than_coping': bool(cut_px < rail_px), 'darker_than_rail': bool(lit(cut_box) < lit(rail_box))}

    # ---- The lower rail: the picture's first row is the bound's line; nothing of it lies over the legal ground.
    layer_b, said_b = stone_layer(RAIL['lower'], RAIL['posts_lower'], 0, 'lower')
    stone_b, sent_b = sent(layer_b)
    cope_b, face_b = textures(stone_b, layer_b, 0)
    # The outer face in its own shade, under the coping's line.
    shaded = stone_b.astype(np.float32)
    shaded[rise + c0:, :, :3] *= LOW['face'] * np.array(LOW['tint'], np.float32)
    stone_b = np.clip(shaded + 0.5, 0, 255).astype(np.uint8)
    foot_b = h4
    low = np.zeros((foot_b + beyond_t, wt, 4), np.uint8)
    for share in CUT['at']:
        mk.over(low, cutwater(face_b, cw_w, cw_h, False, line_rgb), int(round(share * wt - cw_w / 2.0)), foot_b - CUT['tuck_px'])
    low[:foot_b - CUT['tuck_px']] = 0
    mk.over(low, shade_piece(drop_t, wt, DROP['alpha'], 0.0, DROP['power'], shade_rgb), 0, foot_b)
    kerb = slab(cope_b, wt, rise, LOW['kerb'], (1.0, 1.0, 1.0), cope_b.shape[1] // 2)
    mk.over(low, kerb, 0, 0)
    sill_b = slab(cope_b, g1 - g0, rise + c0, BAY['sill'], (1.0, 1.0, 1.0))
    mk.over(low, sill_b, g0, 0)
    n_s = BAY['steps']
    edges = [rise + c0 + int(round(i * (foot_b - rise - c0) / n_s)) for i in range(n_s + 1)]
    for i in range(n_s):
        light = BAY['step_light'][0] + (BAY['step_light'][1] - BAY['step_light'][0]) * i / max(1, n_s - 1)
        step = slab(cope_b, g1 - g0, edges[i + 1] - edges[i], light, BAY['tint'], (i * cope_b.shape[1]) // 3)
        step[:2] = [*line_rgb, 255]
        mk.over(low, step, g0, edges[i])
    mk.over(low, stone_b, 0, 0)
    g_b = {'x_l': g0, 'x_r': g1, 'sill_top': foot_b - BAY['iron_foot_px'], 'low_top': BAY['iron_top_px']}
    low, bars_b = mk.gate_bars(low, g_b)
    hl = int(round(low.shape[0] * k))
    lowpic = mk.scaled(low, run_px, hl)
    files['rail_low.png'] = lowpic
    anchor_low = [0.0, 0.0]
    stone_px = int(round(foot_b * k))
    facts['rail_low'] = {**said_b, **sent_b, 'is': read_back(mk.scaled(stone_b, run_px, stone_px)), 'gate_iron': {**{k_: int(v) for k_, v in g_b.items()}, **bars_b},
                         'wall_px': [run_px, stone_px], 'px': [run_px, hl], 'anchor_px': anchor_low, 'kerb_L': round(rise * k / ppl, 4),
                         'stone_L': round(stone_px / ppl, 4), 'drop_L': round(drop_t * k / ppl, 4), 'steps': n_s, 'over_the_bound_px': 0}

    # ---- The river's tile, and how soft it is beside the rail's stone.
    tile, facts['river'] = river(ppl)
    files['river.png'] = tile
    face_px = canvas[yc_px + int(round(c0 * k)) + 2:hw - 2, int(g1 * k) + 80:int(g1 * k) + 380]
    facts['soft'] = {'river': round(roughness(tile), 3), 'rail_face': round(roughness(face_px), 3), 'how': 'the mean step of light between two pixels side by side and one over the other, 0 to 255',
                     'river_softer': bool(roughness(tile) < roughness(face_px))}
    over_l = mk.setting(mk.OVERSCAN_SETTING)
    facts['band'] = {'setting': mk.OVERSCAN_SETTING, 'L': over_l,
                     'upper': {'rail_L': round(rail_px / ppl, 4), 'post_L': round((height + rise) * k / ppl, 4), 'past_the_coping_L': round(over_l - rail_px / ppl, 4)},
                     'lower': {'stone_L': round(stone_px / ppl, 4), 'past_the_stone_L': round(over_l - stone_px / ppl, 4)}}
    frames = [*mk.cut_run(files, facts, 'rail_top', 1, anchor_top, TAKE_RAIL),
              *mk.cut_run(files, facts, 'rail_low', 1, anchor_low, TAKE_RAIL),
              {'name': 'river', 'file': 'river.png', 'anchor': [0.0, 0.0], 'from': LOOK}]
    return files, frames, facts


def alone(out_dir):
    """The rail's pictures made into `out_dir` (a look at them; the tree's own are make.py's)."""
    import make as mk
    sys.path.insert(0, HERE)
    ppl_want = mk.sharpest()
    run_l = mk.setting(mk.RUN_SETTING)
    ppl = int(round(run_l * ppl_want)) / run_l
    curve = mk.pillar_curve()
    la1, _, la1_spread = mk.la1_middles()
    cast_both = lambda rgba, ref=None: mk.toward_la1(mk.toward_pillar(rgba, curve, ref), la1, None if ref is None else mk.toward_pillar(ref, curve), la1_spread)

    def read_back(rgba):
        m = mk.middles(rgba[rgba[..., 3] >= 250][:, :3])
        return {n: {k: round(v, 3) for k, v in m[n].items()} for n in ('stone', 'moss')}

    files, frames, facts = build(mk, ppl, cast_both, la1, la1_spread, read_back, np.array(mk.SHADE['rgb'], np.uint8))
    os.makedirs(out_dir, exist_ok=True)
    import json
    for name, img in files.items(): open(os.path.join(out_dir, name), 'wb').write(mk.png(mk.made_whole(img)))
    json.dump({'frames': frames, 'facts': facts}, open(os.path.join(out_dir, 'rail.json'), 'w'), indent=1)
    print(json.dumps({k: facts[k] for k in ('row_px', 'scale', 'run_px', 'gate', 'cutwater', 'soft', 'band')}, indent=1))


if __name__ == '__main__':
    alone(sys.argv[1])
