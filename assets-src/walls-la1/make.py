#!/usr/bin/env python3
"""assets-src/walls-la1/make.py: the map wall's WORKING pictures, made from the tool's own files in original/.

  python3 assets-src/walls-la1/make.py            writes run_top.png, run_left.png, corner_ul.png,
                                                  part.json and make.json
  python3 assets-src/walls-la1/make.py --check    writes nothing; exit 0 only when all of them are as this
                                                  script makes them from original/ today

WORKING pictures made by script, not approved. Until the manager's BUILD-47 (Dec 4, 2026, 6:05 AM MT) nothing
here was in the game (the manifest was part.dev.json, which the packer does not take). Since the switch (the
lead's order of 6:15 AM MT) the manifest is part.json, of the land's own pack (the pack of
assets-src/floor-la1/part.json, read and not typed), so the packer takes the folder and the game draws it.

The tool's files in original/ are never written. What is done to them, all by this script:
  - run_top: the take's three rows are cut by their alpha, each brought to the first row's courses (a
    stretch between its own course lines, a few pixels), joined A|B|C|A along a line of least difference in
    the stretch where two rows show the same merlon, so that the whole run repeats by itself;
  - run_left: the same from the take's three columns;
  - corner_ul: the take's right tower, cut at a course line of its face (so that its top stands in the clear
    band over the face, kit/addenda/016-the-hold-under-the-strip.md rule 1) and scaled;
  - the three of them cast toward the kept pillar's colours (assets-src/floor-la1/solid_pillar_a.png, read by
    this script, the method of assets-src/floor-la1/ground.py `cast`), a PICK, and scaled DOWN only;
  - under the upper run and beside the left run, on the floor's side of the face line: the shade the wall
    casts at its foot, written by this script into the same picture (no take); the manifest's anchor of a
    run lies on the face line.
The ground beyond a wall is no picture of this folder: the floor that lies there, under the painter's box of
dusk (src/world/floors/look.ts, WALL_LOOK.beyond).
No clock and no random number: the same originals give the same bytes.
Needs Python 3 with Pillow and numpy.
"""
import hashlib, io, json, math, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FLOOR = os.path.join(ROOT, 'assets-src', 'floor-la1')
sys.path.insert(0, FLOOR)
from ground import _path, cast, FEATHER_PX  # noqa: E402 (the least-cost line and the colour curve of the kept floor)
from stand import stands, FLAT, STAND  # noqa: E402 (the top of what stands, by column: assets-src/floor-la1/stand.py)

TAKE_TOP = 'original/wall_run_top_t1.png'
TAKE_LEFT = 'original/wall_run_left_t1.png'
TAKE_CORNER = 'original/wall_corner_t1.png'
# The name of the setting the run's length is read by (a Walled Courtyard's side, src/data/settings.json).
RUN_SETTING = 'courtyard_size_L'
SOLID = 128            # an alpha at and over which a pixel of a take is the wall
# PICK (by eye on the dev page's stills beside the kept pillar): how far the takes' colours go to the kept
# pillar's own, 0 not at all, 1 wholly. A fresh eye faults the takes' stone as pinker and darker than LA1's
# and the kept pillar's (the pillar's middle colour 150,122,73; the take's 127,97,69, read by this script).
CAST_SHARE = 0.7
CAST_SHARES = [1, 5, 10, 25, 50, 75, 90, 95, 99]
# PICK: which of the take's merlons begin and end a period (counted from 0 along the take): the top take's
# rows show eleven, the first to the last are ten whole steps; the left take's columns show fourteen, the
# second to the thirteenth are eleven whole steps (its first step is shorter than the others, its last merlon
# is cut by the picture's edge).
PERIOD_TOP = (0, 10)
PERIOD_LEFT = (1, 12)
# PICK: the corner tower is 1.25 L wide, a little wider than the side wall is thick (1.07 L as made here),
# and keeps its ledge and three courses of its face (the take painted five: with five its top would stand
# 0.5 L under the strip; rule 1 of kit/addenda/016 shows 1.5 L over the face). A look value of a WORKING
# picture, not a size of the rules.
TOWER_L = 1.25
TOWER_COURSES = 3
TOWER_PIECE = 1        # 0: the take's left tower, 1: its right one (its ivy ends above the cut)
# THE MENDS BY SCRIPT of the lead's ruling of Dec 4, 2026, 2:31 AM MT, point 1 (no new take):
# (a) the cast toward LA1's stone and moss. The approved land painting, read by this script (never written):
# the middle hue and the middle saturation of its ruins' stone and of their moss, in the boxes below (PICK:
# three boxes of its ruins, x0, y0, x1, y1 in its own pixels), and each made piece's own stone and moss sent
# LA1_SHARE of the way there. The classes are picked by colour (PICK): stone is a warm hue of low
# saturation, moss a yellow-green hue of high saturation. The light is left as the pillar's cast made it.
LA1 = 'references/approved/Dusk Knight - Approved - LA1 - Land 1 Borderland Keep - 1672x941.png'
LA1_BOXES = [(0, 0, 330, 100), (0, 100, 130, 200), (560, 0, 700, 60)]
LA1_SHARE = 1.0
STONE = {'hue': (10.0, 50.0), 'sat_under': 0.55, 'light_over': 0.30}
MOSS = {'hue': (38.0, 80.0), 'sat_from': 0.60, 'light_over': 0.25}
# (b) the merlons' even step: of the upper run's merlons, DROP_SHARE are taken away by a hash of their
# number (never two neighbours), and the low course that runs between the merlons is laid in their place
# from the gap beside them (the take's own pixels). PICK: the share and the salt. The left run keeps all
# of its merlons: each casts a painted shadow on the walk that would stay behind it.
DROP_SHARE = 0.24
DROP_SALT = 'walls-la1 run_top'
DROP_MARGIN = 3        # pixels of a merlon's outline taken with it, each side

# THE MENDS BY SCRIPT of the manager's word on the map wall (work/manager/BUILD-43.md, 7, points 3 and 5; the
# lead's mail of Dec 4, 2026, 3:36 AM MT: "GO ON BY SCRIPT, toward LA1: the stone's colour and its moss; a top
# broken in uneven steps; fallen blocks and weeds at the foot; a shade at the foot; the tower higher than the
# runs; the left and right walls told as walls by their broken top, their inner edge and their shade", and
# "the upper wall's barred gate"). No take: every pixel is the takes' own, cut, laid again and recoloured, or
# drawn by this script. All of them PICKS of a WORKING picture, by eye on the dev page's stills beside LA1.
# (d) the colours toward LA1 by their whole spread: each class's saturation and light are sent along LA1's own
# curve (the same shares of the class's pixels), LIGHT_SHARE and SAT_SHARE of the way; the moss's hue too.
# LA1's stone has deep shaded sides and grey places the takes' even faces do not have.
LIGHT_SHARE = 0.85
SAT_SHARE = 1.0
# (e) the stains and the moss: the stone's light falls by up to STAIN['depth'] in soft patches STAIN['patch_px']
# wide (the take's pixels); moss grows over the stone near the foot and on every top the script broke.
STAIN = {'depth': 0.2, 'patch_px': 150, 'salt': 'walls-la1 stain'}
GROWTH = {'foot_px': 76, 'top_px': 26, 'share': 0.9, 'patch_px': 70, 'salt': 'walls-la1 moss'}
# (e2) the colours settled on the made piece, read back after all of the above: the stone's middle saturation
# set to LA1's (the stains and the pillar's light move it), and the moss's middle hue set to LA1's moss at
# MOSS_GREEN['hue_at'] percent of its pixels, its middle saturation to LA1's. LA1's boxes hold yellow flowers
# that the colour class takes as moss and that pull its middle toward yellow; the manager faulted the second
# sheet's moss as yellow (work/manager/BUILD-43.md, 7).
# `stone_sat`, `sat`, `light`: by eye beside LA1, the stone's saturation a little under LA1's middle (the boxes
# hold earth among the stone), the moss a little duller and darker than the class reads (it holds LA1's flowers).
MOSS_GREEN = {'hue_at': 90, 'stone_sat': 0.84, 'sat': 0.86, 'light': 0.86}
# (f) the upper wall's face stands higher: two of its own courses are laid again under its foot, each moved
# along the ring by a share of its length (the ring repeats, so no course is cut): rows by the take's course
# lines (the numbers of `course_lines_px`), and the share.
FACE_MORE = [((2, 3), 0.37), ((4, 6), 0.61)]
# (g) the top broken in uneven steps: the ring is cut into BREACH['cells'] stretches; `share` of them hold a
# breach, its middle moved by up to `wander_l` from the stretch's middle. A breach takes the merlons and the
# low course between them over `low_l` (L, from, to); `deep_share` of the breaches go one course deeper, down
# to the ledge, over `deep_l` inside it. Every end is moved to a joint of the course it cuts; a merlon is
# taken whole or left whole. No breach goes under the ledge: a wall open to the ground would read as a way
# out, and the Courtyard has none (game-plan/BALANCE-feel.md l.305). `end_l`, `gate_l`: how far a breach
# keeps from the corners and from the gate's middle.
BREACH = {'cells': 7, 'share': 0.86, 'wander_l': 1.1, 'low_l': (1.3, 3.4), 'deep_share': 0.72, 'deep_l': (0.7, 1.9), 'end_l': 1.7, 'gate_l': 2.3, 'snap_px': 60, 'salt': 'walls-la1 breach'}
# (h) THE BARRED GATE (game-plan/BALANCE-feel.md l.307: "permanent NPC-only barred perimeter gates
# (escape_gate_width_L = 2.0 L ...)", the Courtyard's "centred on its four walls"): in the upper run's middle
# the wall is taken away over the gate's width (read by name) down to its lowest course, which stays as the
# sill; a pier stands at each side (a merlon's own columns of the ring, the whole height); between them an
# iron gate of two leaves, drawn by this script: bars, three rails, spear points. The ground past the wall
# shows between the bars.
GATE_SETTING = 'escape_gate_width_L'
# The name of the setting that says how far past a wall's inner face the camera shows (BALANCE-feel.md l.175, l.460).
OVERSCAN_SETTING = 'camera_wall_overscan_L'
GATE = {'pier_margin_px': 9, 'bar_step_px': 30, 'bar_px': 8, 'rail_px': 10, 'spear_px': 18, 'rise_px': 34, 'top_under_px': 26, 'jamb_px': 2,
        'iron': {'line': [9, 10, 13], 'dark': [33, 36, 43], 'mid': [62, 67, 76], 'light': [112, 119, 128]}}
# (i) THE FOOT: the shade is the wall's own outline thrown down and to the right (the light of LA1 comes from
# the upper left): as deep as `per_height` of the wall's height above the place, moved right by `lean` of the
# depth, so a merlon, a breach and the gate each show in it; strongest (`alpha`) at the foot, `far` of it at
# its edge. Fallen blocks: the merlons' own halves, turned and laid at the foot, most under the breaches.
# Weeds: tufts of blades drawn by this script in the kept floor's own greens (assets-src/floor-la1/base.png).
SHADE = {'per_height': 0.5, 'lean': 0.45, 'alpha': 0.56, 'far': 0.55, 'soft_px': 5, 'rgb': [10, 16, 22]}
NICK = {'low': 0.16, 'deep': 0.34}
HALF_SHARE = 0.22
# THE MEND OF BUILD-47 (Dec 4, 2026, 6:05 AM MT): "The fallen blocks: one block turned, evenly spaced, each read
# as a solid on ridden ground; they go, or they become small flat litter as land 1's own." THEY GO ('laid':
# False): the small flat litter at the foot is land 1's own already, laid by the painter from the floor's
# part (src/world/floors/look.ts, WALL_LOOK.tuft: its stones and flowers). The weeds stay.
BLOCKS = {'laid': False, 'a_breach': 2, 'cell_l': 3.2, 'share': 0.28, 'out_l': (0.04, 0.4), 'turn_deg': 38, 'size': (0.55, 1.0), 'light': (0.7, 0.92), 'shade': 0.5, 'salt': 'walls-la1 block'}
WEEDS = {'cell_l': 0.42, 'share': 0.6, 'breach_share': 0.95, 'blades': (4, 9), 'tall_px': (7, 19), 'salt': 'walls-la1 weed'}
# (j) THE TOWER stands higher than the runs: all five courses of its face as the take painted them (the
# three of TOWER_COURSES were the second sheet's), and wider. Its foot stands on the upper wall's face line
# and the left wall's top ends under it: kit/addenda/016, rule 1 asks the clear band for the parapet, and a
# tower may stand over it.
TOWER3 = {'wide_l': 1.8, 'courses': 5, 'shade_fall': 0.8}
# (k) THE SIDE WALLS told as walls. The left run: bites out of its outer side (a stub, the paving its painted
# shadow lies on, down to the paving's own joints), its inner edge a dark line and a lit lip, its shade the
# stubs' own outline thrown onto the field. The right run is made of the left take's own bands laid in
# another order (the inner course, the paving, the stubs at the outer side): not turned and not mirrored;
# its shade falls outward.
# Both runs carry a second parapet (the stubs' course of the take, moved along by `in_move` of a step and laid
# over the side that had none): a paved band between two rows of stubs reads as a wall's top, one row of stubs
# beside two rows of paving read as a path (the manager's word). Of the second parapet's stubs `in_drop` are
# gone (their upper half taken, never two neighbours). The right run is the left's ring moved along by
# `right_move` of its length with its own stubs gone: its side of the take's painted stub shadows faces the field.
# (l) THE SIDE WALLS' GATES (game-plan/BALANCE-feel.md l.307: the Walled Courtyard's gates stand "centred on its
# four walls"; the lead's word of Dec 4, 2026, 7:36 AM MT: "the side walls' gates by script from the upper gate,
# one take only if a side-on gate cannot be made of it"). BY SCRIPT, NO TAKE. A side wall is seen from above,
# so its gate is seen from above too, by side_gate_bay() and side_gate_iron():
#  - the bay in the run's middle, as wide along the run as the upper gate's (GATE_SETTING): the wall's top taken
#    away and a sill laid through the wall's depth: the take's own course of flags at its own size, laid as
#    often as the depth takes, each moved along the run ('sill_move' of the bay), a little paler than the walk ('sill_light':
#    a threshold in the light, and the ground the gate's shade is read on);
#  - a pier at each end: the take's own stub with the stones beside it ('pier_margin_px' of GATE), laid across
#    the wall's whole depth as often as it takes, each over the one before;
#  - the iron, the upper gate's own (GATE's tones, its bars' count and step): the leaves' top rail seen from
#    above, a line along the sill's middle from pier to pier, a point where each bar's spear stands
#    ('point_px'), a stile at each pier and two in the middle. Seen from above a gate that stands is its own
#    edge and no more; what tells the line as BARS STANDING is the shade they throw:
#  - the gate's shade, thrown as this wall's own shade on the field is (SHADE: across the wall by 'per_height'
#    of what stands, down the run by 'lean' of that), by side_gate_shade() on the scaled run ('high': the leaves'
#    height as a share of a stub's); it lies on the lit sill and, on the left wall, runs on into the field where
#    the bay lets the light through the wall's shade. ONE SOFT SHADE since the lead's ruling of Dec 5, 2026,
#    1:06 AM MT on the twenty-fifth sheet: "THE LESSER OFFER IS CUT (one soft shade in the ladder's place,
#    nothing else); the far end's side is NOT cut". Before it: a line for each bar and stile and a line for each
#    rail, a ladder on the grass (the picks 'rails' and 'shade_px' went with it). Its depth, reach and soft edge
#    are WAY's, the picks of the upper and the lower gate's one soft shade.
SIDE_GATE = {'sill_light': 1.1, 'sill_move': 0.5, 'point_px': 7, 'high': 1.0}
SIDE = {'bite_share': 0.3, 'salt': 'walls-la1 side', 'lip_px': 3, 'edge_alpha': 0.75, 'edge_l': 0.07, 'in_move': 0.5, 'in_drop': 0.36, 'right_move': 0.43}


def sharpest():
    """The most pixels 1 L takes in any of the four windows (assets-src/floor-la1/make.py, sharpest)."""
    windows = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
    s = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    area, lo, hi = s['view_area_L2']['value'], s['view_min_aspect']['value'], s['view_max_aspect']['value']
    best = 0.0
    for w in windows.values():
        if not isinstance(w, dict) or not w.get('width', 0) > 0: continue
        ar = w['width'] / w['height']; c = min(hi, max(lo, ar))
        width_l = math.sqrt(area * c); height_l = math.sqrt(area / c)
        if ar > hi: width_l = height_l * ar
        best = max(best, w['width'] / width_l)
    return best


def setting(name):
    row = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))[name]
    assert row['kind'] == 'number' and row['unit'] == 'L', name
    return row['value']


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def take(rel):
    return np.asarray(Image.open(os.path.join(HERE, rel)).convert('RGBA'))


def bands(solid, axis, share=0.0):
    """The stretches along `axis` in which the take holds a piece: [(from, to)]. `share`: the part of a row
    (or a column) that must be solid for it to count (a stray pixel under a wall's foot is no row of it)."""
    on = solid.mean(axis=1 - axis) > share
    out, start = [], None
    for i, v in enumerate(on):
        if v and start is None: start = i
        if not v and start is not None: out.append((start, i)); start = None
    if start is not None: out.append((start, len(on)))
    return [b for b in out if b[1] - b[0] > 8]


def merlons(strip):
    """Where each merlon of a strip (the wall along x, its merlons at its top) begins, in pixels."""
    a = strip[..., 3] >= SOLID
    full = int(np.argmax(a.mean(axis=1) > 0.98))          # the first row the wall fills: the parapet's top
    top = a[max(2, full // 4):max(3, full // 2)].mean(axis=0) > 0.5
    return [x for x in range(1, len(top)) if top[x] and not top[x - 1]], full


def lines(strip, level):
    """The rows of a strip's dark course lines (its mean light under `level`, a low point), and its height."""
    a = strip[..., 3] >= SOLID
    lum = (strip[..., :3].mean(axis=2) * a).sum(axis=1) / np.maximum(1, a.sum(axis=1))
    return [k for k in range(1, len(lum) - 1) if lum[k] < level and lum[k] <= lum[k - 1] and lum[k] < lum[k + 1]]


def to_courses(strip, mine, theirs, height):
    """`strip` stretched between its own course lines `mine` so that they lie on `theirs` (each of `mine` goes
    to the nearest of `theirs` within 8 pixels; the others stay between), to `height` rows."""
    pairs = [(0.0, 0.0)]
    for m in mine:
        near = min(theirs, key=lambda t: abs(t - m))
        if abs(near - m) <= 8 and near > pairs[-1][1] and m > pairs[-1][0]: pairs.append((float(m), float(near)))
    pairs.append((float(strip.shape[0]), float(height)))
    ys = np.interp(np.arange(height) + 0.5, [p[1] for p in pairs], [p[0] for p in pairs]) - 0.5
    y0 = np.clip(np.floor(ys).astype(int), 0, strip.shape[0] - 1); y1 = np.clip(y0 + 1, 0, strip.shape[0] - 1)
    f = np.clip(ys - y0, 0, 1)[:, None, None]
    pre = premul(strip)
    return unpremul(pre[y0] * (1 - f) + pre[y1] * f), pairs


def premul(rgba):
    a = rgba.astype(np.float32)
    a[..., :3] *= a[..., 3:4] / 255.0
    return a


def unpremul(pre):
    out = pre.copy()
    al = np.maximum(out[..., 3:4], 1e-3)
    out[..., :3] = np.where(out[..., 3:4] > 0.5, out[..., :3] * 255.0 / al, 0)
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)


def ring(strips, start, period):
    """The strips (each the wall along x, the same height) joined one after the other into one that repeats
    along x: strip i lies from i * period, and where two lie over each other (`over` pixels: the same
    merlon of both) they meet on a line of least difference. Returns the ring and, for every join, the mean
    difference along its line (the sum of the squares of the four channels' differences, premultiplied)."""
    n = len(strips)
    h = strips[0].shape[0]
    over = min(s.shape[1] for s in strips) - start - period
    assert over > 16, over
    out = np.zeros((h, n * period, 4), np.float32)
    joins = []
    for i in range(n):
        a = premul(strips[i][:, start:start + period + over])
        b = premul(strips[(i + 1) % n][:, start:start + over])
        out[:, i * period + over:(i + 1) * period] = a[:, over:period]
        tail = a[:, period:period + over]
        d = ((tail - b) ** 2).sum(axis=2)
        cost = d + np.roll(d, 1, 1); cost[:, :4] = np.inf; cost[:, -4:] = np.inf
        s, mean = _path(cost, False)
        xs = np.arange(over)[None, :]
        w = np.clip((xs - s[:, None]) / FEATHER_PX + 0.5, 0, 1)[..., None]   # 0: the strip that ends, 1: the one that begins
        at = ((i + 1) % n) * period
        out[:, at:at + over] = tail * (1 - w) + b * w
        joins.append({'after': i, 'over_px': int(over), 'mean_cost': round(float(mean), 2), 'line_from_px': int(s.min()), 'line_to_px': int(s.max()), 'line_px': [int(v) for v in s]})
    return unpremul(out), joins


def scaled(rgba, w, h):
    """Down only, on premultiplied colour."""
    assert w <= rgba.shape[1] and h <= rgba.shape[0], (w, h, rgba.shape)
    pre = premul(rgba)
    chans = [np.asarray(Image.fromarray(pre[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)]
    return unpremul(np.clip(np.stack(chans, axis=2), 0, 255))


def pillar_curve():
    """The kept pillar's colours at CAST_SHARES, a channel (its solid pixels)."""
    p = np.asarray(Image.open(os.path.join(FLOOR, 'solid_pillar_a.png')).convert('RGBA'))
    px = p[p[..., 3] >= 200][:, :3].astype(np.float64)
    return [[float(np.percentile(px[:, c], q)) for q in CAST_SHARES] for c in range(3)]


def toward_pillar(rgba, curve, ref=None):
    """The take's solid pixels sent CAST_SHARE of the way to the kept pillar's colours at the same shares
    (`ref`: the piece whose pixels the shares are read on, where it is not the piece itself)."""
    ref = rgba if ref is None else ref
    px = ref[ref[..., 3] >= SOLID][:, :3]
    full = cast(px[None, :, :], CAST_SHARES, curve)[0].astype(np.float32)
    # The curve is read on the solid pixels and laid on every pixel (the soft edge too).
    out = rgba.copy()
    lut = []
    for c in range(3):
        order = np.argsort(px[:, c], kind='stable')
        v = px[order, c].astype(np.float64); o = full[order, c].astype(np.float64)
        table = np.interp(np.arange(256), v, o)
        lut.append(table)
        out[..., c] = np.clip(rgba[..., c] * (1 - CAST_SHARE) + table[rgba[..., c]] * CAST_SHARE + 0.5, 0, 255).astype(np.uint8)
    return out


def hsv(px):
    """Hue in degrees, saturation and light (the greatest channel) of N x 3 colours."""
    c = px.astype(np.float64) / 255.0
    mx = c.max(axis=1); mn = c.min(axis=1); d = mx - mn
    on = d > 1e-9; dd = np.where(on, d, 1.0)
    r, g, b = c[:, 0], c[:, 1], c[:, 2]
    h = np.where(mx == r, ((g - b) / dd) % 6.0, np.where(mx == g, (b - r) / dd + 2.0, (r - g) / dd + 4.0)) * 60.0
    return np.where(on, h, 0.0), np.where(mx > 0, d / np.where(mx > 0, mx, 1.0), 0.0), mx


def rgb_of(h, s, v):
    """The colours of hue (degrees), saturation and light."""
    k = lambda n: (n + h / 60.0) % 6.0
    f = lambda n: v - v * s * np.clip(np.minimum(k(n), 4.0 - k(n)), 0.0, 1.0)
    return np.stack([f(5.0), f(3.0), f(1.0)], axis=1) * 255.0


def classes(h, s, v):
    """Which colours are stone and which are moss (the picks STONE and MOSS)."""
    stone = (h >= STONE['hue'][0]) & (h < STONE['hue'][1]) & (s < STONE['sat_under']) & (v > STONE['light_over'])
    moss = (h >= MOSS['hue'][0]) & (h < MOSS['hue'][1]) & (s >= MOSS['sat_from']) & (v > MOSS['light_over'])
    return stone, moss


def middles(px):
    h, s, v = hsv(px)
    stone, moss = classes(h, s, v)
    return {'stone': {'hue': float(np.median(h[stone])), 'sat': float(np.median(s[stone])), 'share': float(stone.mean())},
            'moss': {'hue': float(np.median(h[moss])), 'sat': float(np.median(s[moss])), 'share': float(moss.mean())}}


def la1_middles():
    """The middle hue and saturation of LA1's ruins' stone and moss. The file is read from the tree, or, in a
    clone that does not hold the references' pictures, from the commit that stands (never written)."""
    path = os.path.join(ROOT, LA1)
    data = open(path, 'rb').read() if os.path.exists(path) else subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'show', 'HEAD:' + LA1], check=True, stdout=subprocess.PIPE).stdout
    la = np.asarray(Image.open(io.BytesIO(data)).convert('RGB'))
    px = np.concatenate([la[y0:y1, x0:x1].reshape(-1, 3) for x0, y0, x1, y1 in LA1_BOXES])
    return middles(px), hashlib.sha256(data).hexdigest(), spread(px)


def toward_la1(rgba, want, ref=None, curves=None):
    """The piece's stone and moss sent toward LA1's. With no `curves` (the second sheet's way): LA1_SHARE of
    the way to LA1's middle hue and saturation, a turn of the hue and a scale of the saturation, each class its
    own, soft between the two; the light is not changed. With `curves` (LA1's spread, the pick (d)): the
    stone's hue turned as before, the moss's hue, and each class's saturation and light, sent along LA1's own
    curve. `ref`: the piece the piece's own middles and spread are read on, where it is not the piece itself.
    Returns the piece and what was read and done."""
    shape = rgba.shape
    flat = rgba.reshape(-1, 4)
    h, s, v = hsv(flat[:, :3])
    r = (rgba if ref is None else ref).reshape(-1, 4)
    rpx = r[r[:, 3] >= 250][:, :3]
    have = middles(rpx)
    ramp = lambda x, a, b: np.clip((x - a) / (b - a), 0.0, 1.0)
    warm = ramp(h, STONE['hue'][0] - 6.0, STONE['hue'][0]) * (1.0 - ramp(h, MOSS['hue'][1], MOSS['hue'][1] + 6.0))
    w_moss = warm * ramp(s, STONE['sat_under'], MOSS['sat_from'] + 0.05) * ramp(h, MOSS['hue'][0] - 6.0, MOSS['hue'][0])
    w_stone = warm * (1.0 - ramp(s, STONE['sat_under'], MOSS['sat_from'] + 0.05)) * (1.0 - ramp(h, STONE['hue'][1], STONE['hue'][1] + 6.0))
    done = {}
    turn = np.zeros(len(h)); scale = np.ones(len(h))
    for name, w in (('stone', w_stone), ('moss', w_moss)):
        dh = (want[name]['hue'] - have[name]['hue']) * LA1_SHARE
        ks = 1.0 + (want[name]['sat'] / have[name]['sat'] - 1.0) * LA1_SHARE
        if curves is None or name == 'stone': turn += w * dh
        scale *= 1.0 + w * (ks - 1.0)
        done[name] = {'hue_was': round(have[name]['hue'], 2), 'sat_was': round(have[name]['sat'], 3), 'hue_turned': round(dh, 2), 'sat_scaled': round(ks, 3)}
    out = flat.copy()
    if curves is None:
        out[:, :3] = np.clip(rgb_of((h + turn) % 360.0, np.clip(s * scale, 0.0, 1.0), v) + 0.5, 0, 255).astype(np.uint8)
    else:
        mine = spread(rpx)
        ds = np.zeros(len(h)); dv = np.zeros(len(h))
        for name, w in (('stone', w_stone), ('moss', w_moss)):
            ds += w * (_curve(s, mine[name]['sat'], curves[name]['sat']) - s) * SAT_SHARE
            dv += w * (_curve(v, mine[name]['light'], curves[name]['light']) - v) * LIGHT_SHARE
        turn += w_moss * (_curve(h, mine['moss']['hue'], curves['moss']['hue'], 0.0, 360.0) - h) * LA1_SHARE
        out[:, :3] = np.clip(rgb_of((h + turn) % 360.0, np.clip(s + ds, 0.0, 1.0), np.clip(v + dv, 0.0, 1.0)) + 0.5, 0, 255).astype(np.uint8)
        done['by'] = 'curves'
    out = out.reshape(shape)
    if ref is None:
        after = middles(out.reshape(-1, 4)[flat[:, 3] >= 250][:, :3])
        for name in ('stone', 'moss'):
            done[name].update({'hue_is': round(after[name]['hue'], 2), 'sat_is': round(after[name]['sat'], 3)})
    return out, done


def spans(strip):
    """Each merlon of a strip (the wall along x, its merlons at its top): (from, to) in pixels, and the first row
    the wall fills (the top of the low course between the merlons)."""
    a = strip[..., 3] >= SOLID
    full = int(np.argmax(a.mean(axis=1) > 0.98))
    top = a[max(2, full // 4):max(3, full // 2)].mean(axis=0) > 0.5
    out, start = [], None
    for x in range(len(top)):
        if top[x] and start is None: start = x
        if not top[x] and start is not None: out.append((start, x)); start = None
    return [m for m in out if m[1] - m[0] > 8], full


def dropped(strip, salt, lines_px, force=(), line_rgb=None):
    """Some of a joined run's merlons taken away (the pick DROP_SHARE, by a hash of the merlon's number, never
    two neighbours, the first and the last of the ring never both): from the merlon's top down to the course
    line under the low course between the merlons, its columns are laid anew from the gap on its left (the
    low course as the take painted it), feathered a few pixels at each side. Returns the run and the numbers
    of the merlons taken."""
    ms, full = spans(strip)
    foot = min(l for l in lines_px if l > full + 8)        # the first course line under the low course's top
    out = premul(strip)
    src = out.copy()
    took, last = [], -2
    for i, (a, b) in enumerate(ms):
        share = hashlib.sha256(f'{salt}:{i}'.encode()).digest()[0] / 256.0
        if i not in force and (share >= DROP_SHARE or i == last + 1 or (i == len(ms) - 1 and 0 in took) or i == 0): continue
        a0, b0 = a - DROP_MARGIN, b + DROP_MARGIN
        g0 = ms[i - 1][1] + DROP_MARGIN                    # the gap on its left begins after that merlon's outline
        need, have = b0 - a0, a0 - g0
        if have < 8: continue
        cols = g0 + (np.arange(need) % have)
        patch = src[:foot + 1, cols]
        w = np.clip(np.minimum(np.arange(need) + 0.5, need - np.arange(need) - 0.5) / FEATHER_PX, 0, 1)[None, :, None]
        out[:foot + 1, a0:b0] = out[:foot + 1, a0:b0] * (1 - w) + patch * w
        # Over the gap's own top the merlon is gone whole, not half: no feather of its alpha there.
        out[:full, a0:b0] = patch[:full]
        took.append(i); last = i
    # The half merlons (the pick HALF_SHARE): of the merlons that stay, some keep one of their two stones.
    halves = []
    if line_rgb is not None:
        for i, (a, b) in enumerate(ms):
            if i in took or i == 0 or share_of(salt, 'half', i) >= HALF_SHARE: continue
            c = (a + b) // 2
            jm = c - 12 + int(np.argmin(strip[6:foot - 10, c - 12:c + 12, :3].astype(np.float32).mean(axis=(0, 2))))
            right = share_of(salt, 'half side', i) < 0.5
            a0, b0 = (jm + 2, b + DROP_MARGIN) if right else (a - DROP_MARGIN, jm - 1)
            g0 = ms[i - 1][1] + DROP_MARGIN
            need, have = b0 - a0, a - DROP_MARGIN - g0
            if have < 8: continue
            patch = src[:foot + 1, g0 + (np.arange(need) % have)]
            out[:foot + 1, a0:b0] = patch
            solid = src[:foot - 3, jm, 3] >= SOLID
            for cx in ((jm, jm + 1) if right else (jm - 1, jm)):
                out[:foot - 3, cx][solid] = [float(line_rgb[0]), float(line_rgb[1]), float(line_rgb[2]), 255.0]
            halves.append([i, 'right' if right else 'left'])
    return unpremul(out), {'merlons': len(ms), 'taken': took, 'halved': halves, 'low_course_rows': [int(full), int(foot)]}


def share_of(*key):
    """A share in [0, 1) from a hash of the key: no random number."""
    return int.from_bytes(hashlib.sha256(':'.join(str(k) for k in key).encode()).digest()[:4], 'big') / 2.0 ** 32


def noise(w, h, patch, salt):
    """A soft field in [0, 1], w by h, its patches about `patch` pixels wide, from hashes of a grid's knots."""
    gw, gh = max(2, int(round(w / patch)) + 1), max(2, int(round(h / patch)) + 1)
    grid = np.array([[share_of(salt, x, y) for x in range(gw)] for y in range(gh)], np.float32)
    return np.clip(np.asarray(Image.fromarray(grid).resize((w, h), Image.BICUBIC)), 0, 1)


def spread(px):
    """Each class's hue, saturation and light at CAST_SHARES of its pixels."""
    h, s, v = hsv(px)
    stone, moss = classes(h, s, v)
    return {n: {k: [float(np.percentile(a[m], q)) for q in CAST_SHARES] for k, a in (('hue', h), ('sat', s), ('light', v))} for n, m in (('stone', stone), ('moss', moss))}


def _curve(x, mine, theirs, lo=0.0, hi=1.0):
    """x sent along the curve that takes `mine` to `theirs` (both rising), the ends of the scale kept."""
    xs = np.maximum.accumulate(np.array([lo] + list(mine) + [hi])) + np.arange(len(mine) + 2) * 1e-9
    return np.interp(x, xs, np.array([lo] + list(theirs) + [hi]))


def joints(strip, r0, r1, level=66):
    """The columns in which the course between the rows r0 and r1 has a joint (a dark line down the course)."""
    a = strip[r0 + 5:r1 - 4, :, :3].astype(np.float32).mean(axis=2).mean(axis=0)
    return [x for x in range(1, len(a) - 1) if a[x] < level and a[x] <= a[x - 1] and a[x] < a[x + 1]]


def _snap(x, js, reach):
    near = min(js, key=lambda j: abs(j - x)) if js else None
    return int(near) if near is not None and abs(near - x) <= reach else int(round(x))


def face_more(strip, lines_px):
    """The upper run's face made higher: FACE_MORE's courses laid again under its foot, moved along the ring."""
    marks = list(lines_px) + [strip.shape[0] - 1]
    add = [np.roll(strip[marks[a] + 1:marks[b] + 1], int(round(share * strip.shape[1])), axis=1) for (a, b), share in FACE_MORE]
    return np.concatenate([strip[:lines_px[-1] + 1]] + add, axis=0), [int(a.shape[0]) for a in add]


def lit_top(out, row, cols, hi):
    """A lit top painted on the stones under `row` over the columns `cols`: the take's own top light, falling off."""
    for k, wgt in enumerate((0.66, 0.6, 0.5, 0.38, 0.26, 0.15, 0.07)):
        px = out[row + 1 + k, cols, :3].astype(np.float32)
        bright = px.mean(axis=1) > 62
        px[bright] += (hi - px[bright]) * wgt
        out[row + 1 + k, cols, :3] = np.clip(px + 0.5, 0, 255).astype(np.uint8)


def breach(strip, lines_px, ppl_t, run_l, line_rgb, hi, keep):
    """The top broken in uneven steps (the pick BREACH). Returns the run, each column's new top row (-1 where
    the script took nothing) and what was done."""
    w = strip.shape[1]
    ms, l0 = spans(strip)
    l1 = min(l for l in lines_px if l > l0 + 8)
    a_ = strip[..., 3] >= SOLID
    lum = (strip[..., :3].mean(axis=2) * a_).sum(axis=1) / np.maximum(1, a_.sum(axis=1))
    l2 = l1 + 12 + int(np.argmin(lum[l1 + 12:(l1 + lines_px[2]) // 2 + 5]))        # the ledge's top line
    j_low, j_deep = joints(strip, l0, l1), joints(strip, l1, l2)
    top_of = np.full(w, -1, int)
    made = []
    cell = run_l / BREACH['cells']
    gate = run_l / 2
    for i in range(BREACH['cells']):
        u = lambda k: share_of(BREACH['salt'], i, k)
        if u('is') >= BREACH['share']: continue
        c = (i + 0.5) * cell + (u('at') - 0.5) * 2 * BREACH['wander_l']
        wl = BREACH['low_l'][0] + u('wide') * (BREACH['low_l'][1] - BREACH['low_l'][0])
        a, b = max(c - wl / 2, BREACH['end_l']), min(c + wl / 2, run_l - BREACH['end_l'])
        if a < gate + BREACH['gate_l'] and b > gate - BREACH['gate_l']:
            if c < gate: b = gate - BREACH['gate_l']
            else: a = gate + BREACH['gate_l']
        if b - a < 0.8: continue
        a_px, b_px = _snap(a * ppl_t, j_low, BREACH['snap_px']), _snap(b * ppl_t, j_low, BREACH['snap_px'])
        for m0, m1 in ms:                                  # a merlon is taken whole or left whole
            mid = (m0 + m1) / 2
            if m0 - 5 < a_px < m1 + 5: a_px = m0 - DROP_MARGIN if mid >= a_px else m1 + DROP_MARGIN
            if m0 - 5 < b_px < m1 + 5: b_px = m1 + DROP_MARGIN if mid < b_px else m0 - DROP_MARGIN
        if b_px - a_px < 0.6 * ppl_t: continue
        top_of[a_px:b_px] = l1
        row = {'cell': i, 'low_px': [int(a_px), int(b_px)], 'low_L': [round(a_px / ppl_t, 3), round(b_px / ppl_t, 3)]}
        if u('deep') < BREACH['deep_share']:
            wd = min(BREACH['deep_l'][0] + u('deep wide') * (BREACH['deep_l'][1] - BREACH['deep_l'][0]), (b_px - a_px) / ppl_t - 0.7)
            if wd >= 0.5:
                free = (b_px - a_px) - wd * ppl_t
                a2 = _snap(a_px + free * (0.25 + 0.5 * u('in')), j_deep, 2 * BREACH['snap_px'])
                b2 = _snap(a2 + wd * ppl_t, j_deep, 2 * BREACH['snap_px'])
                a2, b2 = max(a2, a_px + 40), min(b2, b_px - 40)
                if b2 - a2 > 60:
                    top_of[a2:b2] = l2
                    row['deep_px'] = [int(a2), int(b2)]; row['deep_L'] = [round(a2 / ppl_t, 3), round(b2 / ppl_t, 3)]
        made.append(row)
    # The single stones (the pick NICK): of the low course's own stones that stand free of a merlon, a breach,
    # the gate's bay (`keep`) and the corners, some are gone; of the stones a breach laid bare, some more.
    nicks = {'low': 0, 'deep': 0}
    end = BREACH['end_l'] * ppl_t * 0.7
    j_fine = joints(strip, l0, l1, 88)
    for a, b in zip(j_fine, j_fine[1:]):
        if not 24 <= b - a <= 170 or a < end or b > w - end or (b > keep[0] and a < keep[1]): continue
        if (top_of[max(0, a - 12):b + 13] >= 0).any() or any(m0 - 6 < b and m1 + 6 > a for m0, m1 in ms): continue   # beside no breach: a sliver would stand between
        if share_of(BREACH['salt'], 'nick', a) < NICK['low']: top_of[a:b] = l1; nicks['low'] += 1
    for a, b in zip(j_deep, j_deep[1:]):
        if not 40 <= b - a <= 260 or not (top_of[a - 3:b + 4] == l1).all(): continue
        if share_of(BREACH['salt'], 'nick deep', a) < NICK['deep']: top_of[a:b] = l2; nicks['deep'] += 1
    out = strip.copy()
    first = np.where(a_.any(axis=0), a_.argmax(axis=0), strip.shape[0])
    cut = top_of >= 0
    rows = np.arange(strip.shape[0])[:, None]
    out[cut[None, :] & (rows < top_of[None, :])] = 0
    for lvl in (l1, l2):
        cols = np.where(top_of == lvl)[0]
        if not len(cols): continue
        out[lvl - 1:lvl + 1, cols, :3] = line_rgb; out[lvl - 1:lvl + 1, cols, 3] = 255
    lit_top(out, l1, np.where(top_of == l1)[0], hi)
    level = np.where(cut, top_of, first)
    for x in range(1, w):
        if level[x] == level[x - 1] or (cut[x] == cut[x - 1] and top_of[x] == top_of[x - 1]): continue
        high = x - 1 if level[x - 1] < level[x] else x
        cols = [high, high - 1] if high == x - 1 else [high, high + 1]
        r0, r1 = int(level[high]), int(max(level[x - 1], level[x])) + 1
        stands = out[r0:r1, high, 3] >= SOLID              # the edge is drawn where the higher stone stands, no higher
        for cx in cols:
            if 0 <= cx < w: out[r0:r1, cx, :3][stands] = line_rgb; out[r0:r1, cx, 3][stands] = 255
    return out, top_of, {'rows_px': {'low_course_top': int(l0), 'low_course_foot': int(l1), 'ledge_top': int(l2)}, 'breaches': made, 'single_stones': nicks}


def gate_bay(strip, whole, ppl_t, line_rgb, hi, sill_rows):
    """The gate's bay in the run's middle: the wall taken away over the gate's width down to its lowest course
    (the sill), and a pier at each side (a merlon's own columns of `whole`, the ring with every merlon)."""
    w, hgt = strip.shape[1], strip.shape[0]
    half = setting(GATE_SETTING) / 2 * ppl_t
    x_l, x_r = int(round(w / 2 - half)), int(round(w / 2 + half))
    ms, l0 = spans(whole)
    out = strip.copy()
    sill = hgt - sill_rows - 1
    out[:sill - 1, x_l:x_r] = 0
    out[sill - 1:sill + 1, x_l:x_r, :3] = line_rgb; out[sill - 1:sill + 1, x_l:x_r, 3] = 255
    lit_top(out, sill, np.arange(x_l, x_r), hi)
    piers = []
    for side, at in (('left', x_l), ('right', x_r)):
        i = 1 + int(share_of('walls-la1 gate', side) * (len(ms) - 2))
        while abs((ms[i][0] + ms[i][1]) / 2 - w / 2) < 4 * half or (piers and piers[0]['merlon'] == i): i = (i + 1) % len(ms)
        m0, m1 = ms[i][0] - GATE['pier_margin_px'], ms[i][1] + GATE['pier_margin_px']
        pw = m1 - m0
        to = at - pw if side == 'left' else at
        out[:, to:to + pw] = whole[:, m0:m1]
        for cx in (to, to + 1, to + pw - 2, to + pw - 1):
            col = out[:, cx, 3] >= SOLID
            top = int(np.argmax(col)) if col.any() else hgt
            out[top:, cx, :3] = line_rgb; out[top:, cx, 3] = 255
        piers.append({'side': side, 'merlon': int(i), 'from_px': [int(m0), int(m1)], 'at_px': [int(to), int(to + pw)]})
    return out, {'x_l': x_l, 'x_r': x_r, 'sill_top': int(sill), 'low_top': int(l0), 'piers': piers, 'wide_L': round((x_r - x_l) / ppl_t, 4)}


def gate_bars(strip, g):
    """The iron gate between the piers, drawn by this script (the pick GATE): two leaves of bars with spear
    points, a top rail that rises to the middle, a middle and a lower rail, a stile at each pier and two in
    the middle. Opaque iron; between the bars the picture stays clear."""
    out = strip.copy()
    iron = {k: np.array(v, np.uint8) for k, v in GATE['iron'].items()}
    x_l, x_r, sill = g['x_l'], g['x_r'], g['sill_top']
    mid, half = (x_l + x_r) / 2.0, (x_r - x_l) / 2.0
    top_at = lambda x: int(round(g['low_top'] + GATE['top_under_px'] - GATE['rise_px'] * (1 - ((x - mid) / half) ** 2)))

    def put(y, x, c):
        if 0 <= y < out.shape[0] and x_l <= x < x_r: out[y, x, :3] = iron[c]; out[y, x, 3] = 255

    def tone(i, n):
        return 'line' if i in (0, n - 1) else 'light' if i <= max(1, n // 4) else 'dark' if i >= n - 1 - max(1, n // 4) else 'mid'

    def bar(xc, wide, spear=True):
        x0 = int(round(xc - wide / 2.0))
        y0 = top_at(xc)
        for i in range(wide):
            for y in range(y0, sill - 1): put(y, x0 + i, tone(i, wide))
        if spear:
            n = GATE['spear_px']
            for r in range(n):                       # from the point down to the rail
                hw = 1 + int((wide / 2.0 + 2) * min(1.0, r / (n * 0.55))) if r < n * 0.55 else max(wide // 2, int((wide / 2.0 + 2) * (1 - (r - n * 0.55) / (n * 0.45) * 0.5)))
                for dx in range(-hw, hw + 1):
                    put(y0 - n + r, int(round(xc)) + dx, 'line' if abs(dx) == hw or r == 0 else 'light' if dx < 0 else 'mid')

    n = 2 * max(2, int(round((x_r - x_l) / (2.0 * GATE['bar_step_px']))))
    for k in range(1, n):
        if k != n // 2: bar(x_l + k * (x_r - x_l) / n, GATE['bar_px'])
    rail = GATE['rail_px']

    def rail_at(row_of):
        for x in range(x_l, x_r):
            for i in range(rail): put(row_of(x) + i, x, tone(i, rail))
    rail_at(top_at)
    rail_at(lambda x: int(round(sill - 0.46 * (sill - g['low_top']))))
    rail_at(lambda x: sill - rail - 7)
    for xc in (x_l + rail / 2.0, x_r - rail / 2.0, mid - GATE['bar_px'] / 2.0 - 0.5, mid + GATE['bar_px'] / 2.0 + 0.5):
        bar(xc, rail if xc < x_l + rail or xc > x_r - rail else GATE['bar_px'] + 1, spear=False)
    return out, {'bars': n - 1, 'top_rows_px': [top_at(mid), top_at(x_l)], 'iron_first_row_px': int(top_at(mid) - GATE['spear_px'])}


def weathered(rgba, top_of, salt):
    """The pick STAIN and the pick GROWTH on a made, cast piece (the wall along x, its foot at the last row):
    soft darker patches on the stone, and moss over the stone near the foot and under every top the script
    broke (`top_of`: each column's broken top row, or -1; None: no broken top). `moss`: LA1's middle moss."""
    h_, w_ = rgba.shape[:2]
    flat = rgba.reshape(-1, 4)
    h, s, v = hsv(flat[:, :3])
    stone, _ = classes(h, s, v)
    n = noise(w_, h_, STAIN['patch_px'], salt + STAIN['salt']).reshape(-1)
    v2 = np.where(stone, v * (1 - STAIN['depth'] * np.clip(n * 1.5 - 0.25, 0, 1)), v)
    rows = np.arange(h_)[:, None].astype(np.float32)
    near = np.clip(1 - (h_ - 1 - rows) / GROWTH['foot_px'], 0, 1) ** 1.3 * np.ones((1, w_), np.float32)
    if top_of is not None:
        t = np.where(top_of >= 0, top_of, -10 ** 6)[None, :].astype(np.float32)
        near = np.maximum(near, np.clip(1 - (rows - t) / GROWTH['top_px'], 0, 1) * (rows >= t))
    g = noise(w_, h_, GROWTH['patch_px'], salt + GROWTH['salt'])
    fine = noise(w_, h_, 9, salt + GROWTH['salt'] + ' fine')
    wgt = (np.clip((g * 0.65 + fine * 0.35) * 2.1 - 0.55, 0, 1) * near * GROWTH['share']).reshape(-1) * stone
    return flat, h, s, v2, wgt, (h_, w_)


def grown(flat, h, s, v, wgt, shape, moss):
    """The moss laid by `weathered`'s weights: the hue and the saturation toward LA1's middle moss, a little darker."""
    out = flat.copy()
    hh = h + (moss['hue'] + 6.0 - h) * wgt
    ss = s + (moss['sat'] - s) * wgt
    vv = v * (1 - 0.22 * wgt)
    out[:, :3] = np.clip(rgb_of(hh % 360.0, np.clip(ss, 0, 1), np.clip(vv, 0, 1)) + 0.5, 0, 255).astype(np.uint8)
    return out.reshape(shape[0], shape[1], 4)


def settled(rgba, la1, la1_spread):
    """The pick MOSS_GREEN on a made piece: read back, then the stone's saturation and the moss's hue and saturation set."""
    shape = rgba.shape
    flat = rgba.reshape(-1, 4)
    h, s, v = hsv(flat[:, :3])
    on = flat[:, 3] >= 250
    stone, moss = classes(h, s, v)
    ramp = lambda x, a, b: np.clip((x - a) / (b - a), 0.0, 1.0)
    warm = ramp(h, STONE['hue'][0] - 6.0, STONE['hue'][0]) * (1.0 - ramp(h, MOSS['hue'][1], MOSS['hue'][1] + 6.0))
    w_moss = warm * ramp(s, STONE['sat_under'], MOSS['sat_from'] + 0.05) * ramp(h, MOSS['hue'][0] - 6.0, MOSS['hue'][0])
    w_stone = warm * (1.0 - ramp(s, STONE['sat_under'], MOSS['sat_from'] + 0.05)) * (1.0 - ramp(h, STONE['hue'][1], STONE['hue'][1] + 6.0))
    mid = lambda a, m, d: float(np.median(a[m & on])) if (m & on).sum() > 50 else d
    k_stone = MOSS_GREEN['stone_sat'] * la1['stone']['sat'] / mid(s, stone, la1['stone']['sat'])
    want_hue = float(np.interp(MOSS_GREEN['hue_at'], CAST_SHARES, la1_spread['moss']['hue']))
    dh = want_hue - mid(h, moss, want_hue)
    k_moss = MOSS_GREEN['sat'] * la1['moss']['sat'] / mid(s, moss, la1['moss']['sat'])
    out = flat.copy()
    out[:, :3] = np.clip(rgb_of((h + w_moss * dh) % 360.0, np.clip(s * (1 + w_stone * (k_stone - 1)) * (1 + w_moss * (k_moss - 1)), 0, 1), v * (1 + w_moss * (MOSS_GREEN['light'] - 1))) + 0.5, 0, 255).astype(np.uint8)
    return out.reshape(shape), {'stone_sat_scaled': round(k_stone, 3), 'moss_hue_turned': round(dh, 2), 'moss_hue_to': round(want_hue, 2), 'moss_sat_scaled': round(k_moss, 3)}


def thrown_shade(height_px, n_rows):
    """The alpha (0 to 1, n_rows by the run's length) of the shade a wall throws at its foot: the wall's own
    outline (`height_px`, each column's height) thrown down by SHADE['per_height'] of the height and along by
    SHADE['lean'] of the depth."""
    w = len(height_px)
    k = SHADE['soft_px']
    hs = np.convolve(np.pad(height_px.astype(np.float32), k, mode='edge'), np.ones(k) / k, mode='same')[k:-k]
    out = np.zeros((n_rows, w), np.float32)
    xs = np.arange(w)
    for d in range(n_rows):
        depth = SHADE['per_height'] * hs[np.clip(xs - int(round(SHADE['lean'] * d)), 0, w - 1)]
        edge = np.clip((depth - d) / k, 0, 1)
        out[d] = SHADE['alpha'] * edge * np.clip(1 - (1 - SHADE['far']) * d / np.maximum(depth, 1), 0, 1)
    return out


def turned(rgba, deg, k):
    """A small piece turned by `deg` and scaled by `k` (down), on premultiplied colour."""
    pre = premul(rgba)
    chans = [Image.fromarray(pre[..., c]).rotate(deg, resample=Image.BICUBIC, expand=True) for c in range(4)]
    w, h = max(2, int(round(chans[0].size[0] * k))), max(2, int(round(chans[0].size[1] * k)))
    return unpremul(np.clip(np.stack([np.asarray(c.resize((w, h), Image.LANCZOS)) for c in chans], axis=2), 0, 255))


def over(canvas, piece, x, y):
    """`piece` laid over `canvas` (both RGBA, straight alpha) with its upper left at x, y; what falls outside is dropped."""
    h, w = piece.shape[:2]
    x0, y0, x1, y1 = max(0, x), max(0, y), min(canvas.shape[1], x + w), min(canvas.shape[0], y + h)
    if x1 <= x0 or y1 <= y0: return
    p = premul(piece[y0 - y:y1 - y, x0 - x:x1 - x])
    c = premul(canvas[y0:y1, x0:x1])
    canvas[y0:y1, x0:x1] = unpremul(p + c * (1 - p[..., 3:4] / 255.0))


def greens():
    """Four greens of the kept floor's own grass, dark to light (assets-src/floor-la1/base.png, read, never written)."""
    px = np.asarray(Image.open(os.path.join(FLOOR, 'base.png')).convert('RGB')).reshape(-1, 3).astype(np.float32)
    h, s, v = hsv(px)
    g = px[(h > 60) & (h < 140) & (s > 0.3)]
    lum = g.mean(axis=1); order = np.argsort(lum)
    return [g[order[int(len(order) * q) - 500:int(len(order) * q) + 500]].mean(axis=0).astype(np.uint8) for q in (0.12, 0.4, 0.7, 0.93)]


def tuft(canvas, x, y, key, green):
    """A tuft of weeds drawn with its foot at x, y: a few blades, each one or two pixels wide, leaning."""
    lo, hi = WEEDS['blades']
    n = lo + int(share_of(key, 'n') * (hi - lo + 1))
    for j in range(n):
        tall = WEEDS['tall_px'][0] + int(share_of(key, j, 'tall') * (WEEDS['tall_px'][1] - WEEDS['tall_px'][0] + 1))
        lean = (share_of(key, j, 'lean') - 0.5) * 1.3 * tall
        bx = x + (j - (n - 1) / 2.0) * 1.7
        for t in range(tall):
            f = t / float(tall)
            px, py = int(round(bx + lean * f * f)), y - t
            if not (0 <= py < canvas.shape[0] and 1 <= px < canvas.shape[1] - 1): continue
            canvas[py, px, :3] = green[1] if f < 0.3 else green[2] if f < 0.75 else green[3]; canvas[py, px, 3] = 255
            if f < 0.55: canvas[py, px + 1, :3] = green[0] if f < 0.3 else green[1]; canvas[py, px + 1, 3] = 255


# THE WALL IS STONE, WHOLE (the lead's word of Dec 4, 2026, 11:07 AM MT, 3: "THE WALL'S PICTURES AT ALPHA 255:
# YES"; the fault the eleventh sheet's count found: the takes' own alpha stands at 251 to 253 of 255 over a
# wall's body, so the ground under the wall showed through it by about 1 part in 85). PICK: a pixel whose
# alpha is `from` or more is whole; the soft edges and the shade a wall throws (114 and less) are as they were.
WHOLE = {'from': 236}


def made_whole(rgba):
    out = rgba.copy()
    out[..., 3][out[..., 3] >= WHOLE['from']] = 255
    return out


def png(rgba):
    buf = io.BytesIO()
    Image.fromarray(rgba, 'RGBA').save(buf, 'PNG', optimize=False, compress_level=9)
    return buf.getvalue()


def tones(strip):
    """A take's own outline colour and its own top light (the middle of its darkest and the upper part of its lightest solid pixels)."""
    px = strip[strip[..., 3] >= 250][:, :3].astype(np.float32)
    lum = px.mean(axis=1)
    return np.median(px[lum < 35], axis=0).astype(np.uint8), np.percentile(px[lum > 150], 80, axis=0).astype(np.float32)


def side_rows(strip):
    """The left take's bands across the wall (the wall along x, its outer side at row 0): the row of the line
    under the stubs' course, of the joint between the paving's two rows, and of the line over the inner course."""
    a = strip[..., 3] >= SOLID
    lum = (strip[..., :3].mean(axis=2) * a).sum(axis=1) / np.maximum(1, a.sum(axis=1))
    full = int(np.argmax(a.mean(axis=1) > 0.98))
    r_stub = full + 20 + int(np.argmin(lum[full + 20:full + 42]))
    r_inner = [k for k in lines(strip, 75) if r_stub + 40 < k < strip.shape[0] - 10][-1]
    return r_stub, r_stub + 25 + int(np.argmin(lum[r_stub + 25:r_inner - 25])), r_inner


def bitten(strip, line_rgb):
    """The pick SIDE on the left run: bites out of its outer side. A bite takes a stub, the stones beside it
    and the paving its painted shadow lies on, between two of the paving's own joints and down to the row of
    the joint between the paving's two rows. Where a slab runs over that row the script cuts it and draws the
    cut as a line of the take's own outline colour (the joint runs under few stubs whole). Never two neighbours."""
    ms, full = spans(strip)
    r_stub, r_mid, r_inner = side_rows(strip)
    jp = joints(strip, r_stub, r_mid, level=80)
    solid = strip[..., 3] >= SOLID
    out = strip.copy()
    took, last = [], -2
    for i, (a, b) in enumerate(ms):
        if i < 2 or i >= len(ms) - 1 or i == last + 1 or share_of(SIDE['salt'], i) >= SIDE['bite_share']: continue
        left, right = [j for j in jp if j <= a + 6], [j for j in jp if j >= b - 6]
        if not left or not right: continue
        c0, c1 = left[-1], max(right[0], b + DROP_MARGIN)
        if c1 - c0 > 2.2 * (b - a) + 60: continue
        out[:r_mid - 1, c0 + 1:c1] = 0
        out[r_mid - 1:r_mid + 1, c0:c1 + 1, :3] = line_rgb; out[r_mid - 1:r_mid + 1, c0:c1 + 1, 3] = 255
        for cx in (c0 - 1, c0, c1, c1 + 1):
            rows = solid[:r_mid, cx]
            out[:r_mid, cx][rows] = [int(line_rgb[0]), int(line_rgb[1]), int(line_rgb[2]), 255]
        took.append({'stub': i, 'cols_px': [int(c0), int(c1)], 'to_row_px': int(r_mid)}); last = i
    return out, {'stubs': len(ms), 'rows_px': {'stubs_foot': int(r_stub), 'paving_joint': int(r_mid), 'inner_course_top': int(r_inner)}, 'bites': took}


def second_parapet(strip, src, line_rgb, salt):
    """The pick SIDE's second parapet: the stubs' course of `src` (the take's ring, the wall along x), moved along
    and laid over `strip`'s last rows, its foot line on the wall's outline; some of its stubs' upper halves gone."""
    r_stub, _, _ = side_rows(src)
    ms, full = spans(src)
    step = ms[1][0] - ms[0][0]
    move = int(round(SIDE['in_move'] * step))
    band = np.roll(src[:r_stub + 2], move, axis=1).copy()
    gone, last = [], -2
    for i, (a, b) in enumerate(ms):
        if i == last + 1 or share_of(salt, 'in', i) >= SIDE['in_drop']: continue
        a2, b2 = (a + move) % src.shape[1], (b + move) % src.shape[1]
        if b2 < a2: continue
        on = band[:full, a2 - DROP_MARGIN:b2 + DROP_MARGIN, 3] >= SOLID
        band[:full, a2 - DROP_MARGIN:b2 + DROP_MARGIN] = 0
        cols = np.where(on.any(axis=0))[0] + a2 - DROP_MARGIN
        band[full - 1:full + 1, cols, :3] = line_rgb; band[full - 1:full + 1, cols, 3] = 255
        gone.append(i); last = i
    out = strip.copy()
    over(out, band, 0, out.shape[0] - band.shape[0])
    return out, {'moved_px': move, 'stubs_gone': gone, 'rows_px': [int(out.shape[0] - band.shape[0]), int(out.shape[0])]}


# THE LOWER WALL (the lead's mail of Dec 4, 2026, 6:12 AM MT, point 3, the manager's BUILD-47): BY SCRIPT, NO TAKE,
# from the pieces in hand: "drawn as this genre draws a near wall: its top along the lower bound, covering no
# ground a body stands on, the merlons on its outer edge; under the top the face the eye sees from this side,
# laid from the upper run's stones in another order; then the ground past it."
#  - 'order': the upper take's three rows joined in another order than the upper run's (0, 1, 2).
#  - The top (the walk) is the upper run's own course of flags (the rows between the parapet's low course and
#    the ledge), laid 'walk_bands' times one under the other from the bound's line outward, each moved along
#    the ring by its share of 'walk_moves'; a dark line and a lit lip at the bound's line ('lip_px').
#  - The parapet stands on the walk's outer edge: the merlons (some taken away by 'drop_salt') and the low
#    course between them; a merlon's upper part lies over the walk's last rows.
#  - Under it the face: the upper run's ledge and the courses under it, then the weeds and the thrown shade.
#  - The gate's bay in the middle: see 'gate' below (until WALLS 5 it was the upper run's bay as it is: piers
#    and bars over the wall's whole depth, no walk).
#  - 'face_more' False: the face is the take's own (the upper run's is made higher); with two bands of walk
#    the whole wall and 'ground_least_L' of the ground past it lie inside what the camera shows past a wall
#    (OVERSCAN_SETTING; asserted in build()).
#  - The two lower corners: the corner take's two towers, each from its roof's far edge at the bound's line
#    outward (it covers no ground of the field), with other wear than the upper two.
#  - 'top' (the lead's answer to the fifth sheet, Dec 4, 2026, 7:36 AM MT: "the walk reads as two more courses of
#    the face ... the walk told as a top by light and by surface"): the walk's flags are made a top by as_top():
#    'paler' and 'sat' (a step paler and greyer than the face), 'dark_kept' and 'light_kept' (the share of each
#    flag's dark, its joints, and of its light, its lit edge, that is kept about the walk's middle light: the
#    joints quieter than the courses', no block's lit top and dark face), 'moss_kept' (the share of the take's
#    own moss left on it: none hangs down a top), 'shade_px' and 'shade_depth' (a thin shade on the walk
#    along the parapet that rises from it, in the take's px).
#  - 'gate' (the manager's BUILD-53 by the lead's mail of Dec 4, 2026, 8:47 AM MT: "the gate's bars rise over the
#    walk, so the lower gate reads as the upper gate's picture laid on"): the lower wall is seen from above and
#    from its back, so its gate stands in its OUTER face, past the walk: in the bay the walk's place is a sill
#    through the wall's depth ('sill_as_walk': the walk's own flags as the walk wears them, by as_top, so the
#    sill is no mossier than the walk beside it, and no dark line upright across the walk at the bay's ends;
#    False: the take's own flags, not made a top, with that line, as GATES 1 had it; 'sill_light' of their
#    light, and 'step_px' of shade of depth 'step_depth' where the walk's left cut end stands over it: none
#    now, the sill being the walk itself, since a shade that begins at once reads as that line again); a pier is a merlon of the parapet with
#    the walk before it, as every merlon of this run is; the iron is the upper gate's own by gate_bars(), its
#    top rail as far under the lower parapet's low course as the upper gate's is under the upper's, so no iron
#    rises over the parapet's tops and none over the walk but where a merlon does. 'face_as_run' (the lead's
#    mail of Dec 4, 2026, 10:30 AM MT, (b): "the joint under the piers by script in the same hand-in, if no new
#    piece is made"): under a pier's merlon, from the parapet's low course down to the foot, the wall is the
#    run's own stones as they pass, not the pier's own columns with the bay's dark line down their outer side
#    (a thin dark upright joint on the face under each pier's outer side); the bay's jamb line at the iron stays.
#  - 'in_part': False until the sheet is answered: the pictures are made and kept in the folder, and no
#    manifest names them (`--lower` on the command line names them in part.json, for the sheet's stills alone).
LOWER = {'in_part': True, 'order': (1, 2, 0), 'walk_bands': 2, 'walk_moves': (0.43, 0.17), 'face_more': False, 'ground_least_L': 0.25, 'lip_px': 3,
         'top': {'paler': 1.14, 'sat': 0.82, 'dark_kept': 0.4, 'light_kept': 0.6, 'moss_kept': 0.0, 'shade_px': 9, 'shade_depth': 0.5}, 'drop_salt': 'walls-la1 run_low', 'wear_salt': 'low',
         'gate': {'sill_as_walk': True, 'sill_light': 1.0, 'step_px': 9, 'step_depth': 0.0, 'face_as_run': True, 'jamb_px': 2}}
# An offer shown on a sheet before the lead's word (offer_gate.py sets it and writes under out/ alone): a function
# that makes the upper gate another way. None: the kept pieces, as `--check` proves.
OFFER = None

# THE GATE IS A WAY THROUGH THE WALL (the lead's mail of Dec 4, 2026, 9:45 PM MT, on the nineteenth sheet: "OFFER 2
# ALONE is cut, for the upper and the lower wall's gate in one hand-in", after one pass: "(a) the threshold reads as
# a top that is walked on, with no courses showing through it; lay it as the lower wall's walk is laid since the
# sixth sheet's mend; (b) the bars' shades become one soft shade falling from the iron toward the viewer, not
# stripes; (c) its two ends are the piers' sides, not straight uprights"). PICK, none a number of the game:
#  - 'moves': how far along the ring each band of the upper threshold's flags is moved (as LOWER['walk_moves'] moves
#    the walk's; the upper run has its own, so that no broken stretch of the run comes under the gate);
#  - 'low_move': the lower threshold is the walk's own flags, moved this share of the ring from the sill over it;
#  - 'jamb_px': how wide each pier's side that faces the way is drawn; 'jamb_from_px': how many of the pier's own
#    nearest columns it is made from (turned about, so the courses turn the corner); 'jamb_left_shade',
#    'jamb_right_shade': how far each side is toned under the pier's face (the light of LA1 from the upper left);
#    'jamb_top_px': how far the side's top falls toward the far end;
#  - 'edge_px', 'edge_dark': the threshold's near edge, the step down to the ground;
#  - 'shade', 'shade_reach', 'shade_soft_px': the one soft shade on the threshold, deepest at its far edge, gone at
#    'shade_reach' of its depth, leaning as the walls' shades do (SHADE['lean']); 'pier_shade': the left pier's.
WAY = {'moves': (0.43, 0.63), 'low_move': 0.31, 'jamb_px': 24, 'jamb_from_px': 48, 'jamb_left_shade': 0.42, 'jamb_right_shade': 0.2, 'jamb_top_px': 6,
       'edge_px': 3, 'edge_dark': 0.45, 'shade': 0.62, 'shade_reach': 1.0, 'shade_soft_px': 5, 'pier_shade': 0.45}

WAY_READ = {'stripe': 0.06}     # how a stripe of shade is read back (way_through)

# THE THRESHOLD WORN (row O1362 of work/OWED.md, the lead's mail of Dec 5, 2026, 12:15 AM MT: "the walls threshold
# of the gates cut: toned toward the walls own stone and its near edge broken"). CUT IN by the lead's ruling of
# Dec 6, 2026, 11:13 PM MT on the forty-eighth sheet: "the offer is cut in: the upper gate as on the page (the tone
# and the bitten near edge); at the lower gate hue and saturation alone, its light as it is." None would make the
# pieces as they were before it. PICK, none a number of the game, each value here and nowhere else (the upper
# gate's are the forty-eighth sheet's, offer_threshold.py's PICK; 'iron_near' is the ruling's):
#  - 'hue', 'sat', 'light': the share of the way from the threshold's own middle hue, saturation and light to
#    those of the wall's stone beside the way (the two piers' faces), on every px of the threshold; each its own,
#    and 'sat' past 1, for the shade that lies on the threshold greys and darkens it again on the way to the screen;
#  - 'grain': what a px darker than the threshold's middle light keeps of that, times this (the walk's top keeps
#    LOWER['top']['dark_kept'] of the face's; over 1 gives the flags their stains back);
#  - 'iron_near': what the gate whose iron stands on its near edge (the lower gate, whose threshold lies behind the
#    iron and under its shade) takes in place of the values above: 'light' 0 and 'grain' 1, so that no px of its
#    threshold changes its light (the V of hsv below) and its hue and saturation alone move;
#  - 'bite_px', 'bite_wide_px', 'wide_part', 'bite_share', 'inset_px', 'salt': the near edge broken, where it is
#    seen (the upper gate; the lower gate's iron stands on it): two hashed waves along the edge, their knots
#    'bite_wide_px' apart (the narrow one, the wide one), the wide one 'wide_part' of their sum; the share
#    'bite_share' of the edge is bitten, at most 'bite_px' deep, none within 'inset_px' of a pier; in a bite lies
#    the ground in the wall's own shade.
WORN = {'hue': 1.0, 'sat': 1.6, 'light': 0.45, 'grain': 2.0, 'iron_near': {'light': 0.0, 'grain': 1.0},
        'bite_px': 16, 'bite_wide_px': (9, 46), 'wide_part': 0.65, 'bite_share': 0.55, 'inset_px': 5, 'salt': 'walls-la1 threshold worn'}


def toned_to(flags, wall, pick):
    """The threshold's flags moved toward the wall's own stone (WORN): `wall` the piers' faces beside the way."""
    f = flags.reshape(-1, 4)
    h, s_, v = hsv(f[:, :3])
    w = wall.reshape(-1, 4)
    wh, ws_, wv = hsv(w[w[:, 3] >= SOLID][:, :3])
    mine, theirs = classes(h, s_, v)[0], classes(wh, ws_, wv)[0]
    assert mine.sum() > 100 and theirs.sum() > 100, (int(mine.sum()), int(theirs.sum()))
    fm = [float(np.median(a[mine])) for a in (h, s_, v)]
    wm = [float(np.median(a[theirs])) for a in (wh, ws_, wv)]
    th, ts, tv = pick['hue'], pick['sat'], pick['light']     # how far toward the wall's stone, each of 0 (as it is) to 1 (the wall's middle); past 1 is past it
    d = v - fm[2]
    vv = (fm[2] + d * np.where(d < 0, pick['grain'], 1.0)) * (wm[2] / fm[2]) ** tv
    out = f.copy()
    out[:, :3] = np.clip(rgb_of((h + (wm[0] - fm[0]) * th) % 360.0, np.clip(s_ * (wm[1] / max(fm[1], 1e-3)) ** ts, 0, 1), np.clip(vv, 0, 1)) + 0.5, 0, 255).astype(np.uint8)
    am = [float(np.median(a[mine])) for a in hsv(out[:, :3])]      # read back from the made px, the same stones
    return out.reshape(flags.shape), {'the_thresholds_middle_hue_sat_light': [round(x, 3) for x in fm], 'the_walls_stone_beside_the_way': [round(x, 3) for x in wm],
                                      'the_thresholds_middle_after': [round(x, 3) for x in am], 'stone_px': [int(mine.sum()), int(theirs.sum())]}


def bites_of(wide, pick):
    """How deep the near edge is bitten at each column of the way (WORN): px of the take, 0 where it is whole.
    Two hashed waves along the edge, straight from knot to knot (a chip's sides are straight, not round), the wide
    one the stretches, the narrow one their teeth; the columns where their sum stands highest are bitten, the
    share pick['bite_share'] of the edge, the highest the deepest."""
    inset, (w0, w1), most = pick['inset_px'], pick['bite_wide_px'], pick['bite_px']
    xs = np.arange(wide, dtype=np.float32)

    def wave(period, key):
        knots = np.asarray([share_of(pick['salt'], key, i) for i in range(int(wide / period) + 3)], np.float32)
        at = xs / period + share_of(pick['salt'], key, 'at')
        i = at.astype(int)
        return knots[i] + (knots[i + 1] - knots[i]) * (at - i)

    n = pick['wide_part'] * wave(w1, 'wide') + (1.0 - pick['wide_part']) * wave(w0, 'narrow')
    q = float(np.quantile(n[inset:wide - inset], 1.0 - pick['bite_share']))
    e = np.round(most * np.clip((n - q) / max(float(n[inset:wide - inset].max()) - q, 1e-6), 0.0, 1.0)).astype(int)
    e[:inset] = 0; e[wide - inset:] = 0
    on = e > 0
    starts = np.nonzero(on & ~np.r_[False, on[:-1]])[0]
    ends = np.nonzero(on & ~np.r_[on[1:], False])[0]
    return e, [{'columns_px': [int(a), int(b) + 1], 'deep_px': int(e[a:b + 1].max())} for a, b in zip(starts, ends)]


def flags_of(run, rows, moves, deep, pick):
    """The flags of a top from the run's flags course (`rows`: its first row and the row after its last), laid as
    the lower wall's walk is: a band for each of `moves`, each moved along the ring, one under another, brought to
    `deep` rows in the take's own px, then made the flags of a top (as_top, the pick `pick`)."""
    cap = run[rows[0]:rows[1]]
    laid = np.concatenate([np.roll(cap, int(round(m * cap.shape[1])), axis=1) for m in moves], axis=0)
    if laid.shape[0] != deep:
        pre = premul(laid)
        laid = unpremul(np.clip(np.stack([np.asarray(Image.fromarray(pre[..., c]).resize((laid.shape[1], deep), Image.LANCZOS)) for c in range(4)], axis=2), 0, 255))
    return as_top(laid, pick)


def way_through(base, flags, g, line_rgb, open_from, iron_far):
    """The gate as a way through the wall, on `base` (the cast run with its bay and piers, before the iron; its
    last row the wall's foot). `flags`: the threshold's flags over the gate's columns, as deep as the wall. The
    threshold lies on the ground from the wall's far side to its foot; each pier shows the side that faces the way,
    its foot running back from the pier's near corner to the far side; one soft shade lies on the threshold, deepest
    at its far edge. The bay is clear from row `open_from` down to the threshold. `iron_far`: the iron hangs at the
    far side between the piers' sides (the upper wall, seen from within); else in the near face over the gate's
    whole width, the way seen through it (the lower wall, seen from without). Returns the run with its iron."""
    p = WAY
    out = base.copy()
    hgt, deep = out.shape[0], flags.shape[0]
    far = hgt - deep
    x_l, x_r, j = g['x_l'], g['x_r'], p['jamb_px']
    assert flags.shape[1] == x_r - x_l and (flags[..., 3] >= SOLID).all(), flags.shape
    out[open_from:far, x_l:x_r] = 0
    out[far:hgt, x_l:x_r] = flags
    worn_is = None
    if WORN is not None:
        n_w, top_w = p['jamb_from_px'], max(g['low_top'], open_from)
        here = WORN if iron_far else {**WORN, **WORN.get('iron_near', {})}
        out[far:hgt, x_l:x_r], worn_is = toned_to(flags, np.concatenate([base[top_w:hgt, x_l - n_w:x_l], base[top_w:hgt, x_r:x_r + n_w]], axis=1), here)
    out[far:hgt, x_l:x_r, 3] = 255
    # THE ONE SOFT SHADE: from the far edge toward the viewer, leaning as the walls' shades do; the left pier's
    # beside it; the near edge is the step down to the ground.
    lean = SHADE['lean'] * deep
    most = max(p['shade'], p['pier_shade'])
    fall = np.clip(1.0 - (np.arange(hgt) - far) / (p['shade_reach'] * deep), 0.0, 1.0)
    band = Image.new('L', (out.shape[1], hgt), 0)
    ImageDraw.Draw(band).polygon([(x_l + j, far - 1), (x_r - j, far - 1), (x_r - j + lean, hgt), (x_l + j + lean, hgt)], fill=255)
    band = np.asarray(band.filter(ImageFilter.GaussianBlur(p['shade_soft_px'])), np.float32) / 255.0 * fall[:, None] * p['shade']
    wedge = Image.new('L', (out.shape[1], hgt), 0)
    ImageDraw.Draw(wedge).polygon([(x_l, hgt), (x_l + j, far - 1), (x_l + j + lean, hgt)], fill=255)
    wedge = np.asarray(wedge.filter(ImageFilter.GaussianBlur(p['shade_soft_px'])), np.float32) / 255.0 * p['pier_shade']
    shade = np.maximum(band, wedge)
    bites = None
    if WORN is not None and iron_far:
        # THE NEAR EDGE BROKEN: the step's dark follows the bites; what lies in a bite is laid after the shade.
        bites, bitten = bites_of(x_r - x_l, WORN)
        cols = np.arange(x_l, x_r)
        for k in range(p['edge_px']): shade[hgt - 1 - bites - k, cols] = np.maximum(shade[hgt - 1 - bites - k, cols], p['edge_dark'] * (1.0 - k / p['edge_px']))
        worn_is = {**worn_is, 'bites': bitten, 'columns_bitten_px': int((bites > 0).sum()), 'of_px': int(x_r - x_l), 'deepest_px': int(bites.max())}
    else:
        for k in range(p['edge_px']): shade[hgt - 1 - k] = np.maximum(shade[hgt - 1 - k], p['edge_dark'] * (1.0 - k / p['edge_px']))
    shade[:far] = 0; shade[:, :x_l] = 0; shade[:, x_r:] = 0
    rgb = np.asarray(SHADE['rgb'], np.float32)
    bare = out[far:hgt, x_l:x_r, :3].astype(np.float32).sum(axis=2)
    out[..., :3] = np.clip(out[..., :3] * (1.0 - shade[..., None]) + rgb * shade[..., None] + 0.5, 0, 255).astype(np.uint8)
    if bites is not None:
        # In a bite lies the ground in the wall's own shade (SHADE; under SOLID, so that no bitten px is the wall).
        gone = (np.arange(hgt)[:, None] > hgt - 1 - bites[None, :])
        part = out[:, x_l:x_r]
        part[gone, :3] = SHADE['rgb']
        part[gone, 3] = min(int(SHADE['alpha'] * 255 + 0.5), SOLID - 1)
    # Read back from the made threshold (before the sides and the iron lie on it): how much of its light each px lost;
    # the row that lost most and the row that lost least (the near edge's step left out); and, along the row at half
    # its depth between the sides, how many stretches lost WAY_READ['stripe'] more than that row's middle (stripes).
    lost = 1.0 - out[far:hgt, x_l:x_r, :3].astype(np.float32).sum(axis=2) / np.maximum(bare, 1.0)
    by_row = lost[:deep - p['edge_px'], j:-j].mean(axis=1)
    half = lost[deep // 2, j + int(lean) + 2 * p['shade_soft_px']:-j]          # past the left pier's own shade
    over = half > np.median(half) + WAY_READ['stripe']
    shade_is = {'deepest_row_src_px': int(far + by_row.argmax()), 'least_row_src_px': int(far + by_row.argmin()), 'lost_most': round(float(by_row.max()), 3), 'lost_least': round(float(by_row.min()), 3),
                'stripes': int((over[1:] & ~over[:-1]).sum() + int(over[0]))}
    # THE PIERS' SIDES that face the way: the pier's own nearest columns turned about (its courses turn the corner),
    # drawn narrow, each column from the side's top to its foot; the foot runs back from the near corner to the far side.
    top, n = max(g['low_top'], open_from), p['jamb_from_px']
    sides = []
    for side, a0, at in (('left', x_l - n, x_l), ('right', x_r, x_r - j)):
        face = scaled(np.ascontiguousarray(base[top:hgt, a0:a0 + n][:, ::-1]), j, hgt - top)
        tone = 1.0 - (p['jamb_left_shade'] if side == 'left' else p['jamb_right_shade'])
        for i in range(j):
            inward = i if side == 'left' else j - 1 - i               # 0 at the pier's near corner, j - 1 at the far side
            foot = int(round(hgt - deep * (inward + 1) / float(j)))
            head = top + int(round(p['jamb_top_px'] * (inward + 1) / float(j)))
            at_rows = np.clip(((np.arange(head, foot) - head) * (hgt - top) / float(foot - head)).astype(int), 0, hgt - top - 1)
            out[head:foot, at + i, :3] = np.clip(face[at_rows, i, :3] * tone + 0.5, 0, 255).astype(np.uint8)
            out[head:foot, at + i, 3] = 255
            out[foot - 2:foot, at + i, :3] = line_rgb
            out[head:head + 2, at + i, :3] = line_rgb
        sides.append({'side': side, 'columns_src_px': [int(at), int(at + j)], 'from_columns_src_px': [int(a0), int(a0 + n)]})
    gi = {**g, 'x_l': x_l + j, 'x_r': x_r - j, 'sill_top': far + 1} if iron_far else {**g, 'sill_top': hgt - 1}
    out, bars = gate_bars(out, gi)
    return out, bars, {'threshold_rows_src_px': [int(far), int(hgt)], 'deep_src_px': int(deep), 'iron_columns_src_px': [int(gi['x_l']), int(gi['x_r'])], 'iron_foot_row_src_px': int(gi['sill_top']),
                       'iron_at': 'the far side' if iron_far else 'the near face', 'open_rows_src_px': [int(open_from), int(far)], 'sides': sides, 'shade': shade_is,
                       **({} if worn_is is None else {'worn': worn_is})}


def upper_way(base, passes, g, row0, ledge_top, line_rgb):
    """The upper gate as a way through (way_through): its threshold the passing wall's own flags course (the rows
    from under the parapet's low course to the ledge's top line), laid and made a top as the lower wall's walk is
    (LOWER['top']), as deep as that walk is; the iron at the wall's far side."""
    cap_h = ledge_top - row0
    deep = max(len(WAY['moves']) * cap_h, g['low_top'] + cap_h)                # as the lower wall's walk is deep
    rows, topped = flags_of(passes, (row0 + 1, ledge_top + 1), WAY['moves'], deep, LOWER['top'])
    out, bars, facts = way_through(base, rows[:, g['x_l']:g['x_r']], g, line_rgb, 0, True)
    return out, {**bars, 'way': {**facts, 'pick': {k: (list(v) if isinstance(v, tuple) else v) for k, v in WAY.items()}, 'flags_rows_src_px': [int(row0 + 1), int(ledge_top + 1)], 'top': topped}}


def face_as_run(made, passes, gate, row0, jamb_px):
    """The face under the upper gate's piers is the run's own. `made`: the run with its bay and piers, cast and worn;
    `passes`: the same run with no bay, cast by the same shares and worn by the same salt (the wall as it passes).
    Under each pier, from `row0` (the course line under the merlon's block: the block stays whole) down to the foot,
    a px takes the passing wall's colour wherever both stand there (both solid), up to `jamb_px` of the pier's own
    columns at the iron. No alpha moves, so no outline and no top moves; nothing else of `made` changes: the cast
    and the wear were read before this."""
    out = made.copy()
    for pier in gate['piers']:
        to, end = pier['at_px']
        c0, c1 = (to, end - jamb_px) if pier['side'] == 'left' else (to + jamb_px, end)
        both = (passes[row0:, c0:c1, 3] >= SOLID) & (made[row0:, c0:c1, 3] >= SOLID)
        out[row0:, c0:c1, :3] = np.where(both[..., None], passes[row0:, c0:c1, :3], made[row0:, c0:c1, :3])
        pier['face_as_run'] = {'rows_src_px': [int(row0), int(made.shape[0])], 'columns_src_px': [int(c0), int(c1)],
                               'px': int(both.sum()), 'px_kept_the_piers_own': int((made[row0:, c0:c1, 3] >= SOLID).sum() - both.sum())}
    return out


JOINT = {'beside_px': 40, 'near_px': 3, 'share': 0.75}   # how a dark upright joint is read back (joint_facts)

def joint_facts(low, g0, g1, row0):
    """Read back from the made lower run (the take's px): on the rows from `row0` (the parapet's low course) to the
    foot, the mean light (the greatest channel) of each column within JOINT['near_px'] of each pier's outer side,
    as a share of the middle light of the columns beside it (JOINT['beside_px'] to each side, the near ones left
    out); a column under JOINT['share'] is a dark upright joint."""
    light = low[row0:, :, :3].max(axis=2).mean(axis=0)
    n, b = JOINT['near_px'], JOINT['beside_px']
    out = {}
    for name, c in (('left', g0), ('right', g1 - 1)):
        beside = np.r_[light[c - b:c - n - 1], light[c + n + 2:c + b + 1]]
        part = light[c - n:c + n + 1] / float(np.median(beside))
        out[name] = {'least_share_of_the_light_beside': round(float(part.min()), 3), 'columns_px': int((part < JOINT['share']).sum())}
    return {'rows_src_px': [int(row0), int(low.shape[0])], 'columns_px': out['left']['columns_px'] + out['right']['columns_px'], **out}


def sill_facts(low, x_l, x_r, g0, g1, rows, line_rgb):
    """Read back from the made lower run (the take's px, before the iron): over the walk's clear rows `rows` (under
    the bound's line and its lip, over the parapet), the share of mossy px (the pick MOSS) in the gate's sill and in
    the walk beside it, as many columns to the left of the left pier and to the right of the right one; and how
    many columns at the bay's two ends are the wall's dark line over all of those rows."""
    r0, r1 = rows
    wide = x_r - x_l

    def moss_share(c0, c1):
        px = low[r0:r1, c0:c1, :3].reshape(-1, 3)
        return round(float(classes(*hsv(px))[1].mean()), 4)

    line = np.asarray(line_rgb).reshape(1, 1, 3)
    ends = np.concatenate([np.arange(x_l - 2, x_l + 4), np.arange(x_r - 4, x_r + 2)])
    dark = int((low[r0:r1][:, ends, :3] == line).all(axis=2).all(axis=0).sum())
    return {'rows_src_px': [int(r0), int(r1)], 'moss_px_share': moss_share(x_l + 2, x_r - 2), 'walk_beside_moss_px_share': [moss_share(g0 - wide, g0), moss_share(g1, g1 + wide)], 'line_columns_px': dark}


def as_top(rows, pick):
    """The pick LOWER['top'] on the walk's rows (the take's px): the flags of a face made the flags of a top."""
    shape = rows.shape
    flat = rows.reshape(-1, 4)
    h, s, v = hsv(flat[:, :3])
    stone, _ = classes(h, s, v)
    ramp = lambda x, a, b: np.clip((x - a) / (b - a), 0.0, 1.0)
    mossy = ramp(h, MOSS['hue'][0] - 6.0, MOSS['hue'][0]) * ramp(s, STONE['sat_under'], MOSS['sat_from'] + 0.05) * (1.0 - pick['moss_kept'])
    mh, ms, mv = float(np.median(h[stone])), float(np.median(s[stone])), float(np.median(v[stone]))
    hh = h + (mh - h) * mossy
    ss = (s + (ms - s) * mossy) * pick['sat']
    d = v - mv
    vv = (mv + d * np.where(d < 0, pick['dark_kept'], pick['light_kept'])) * pick['paler']
    out = flat.copy()
    out[:, :3] = np.clip(rgb_of(hh % 360.0, np.clip(ss, 0, 1), np.clip(vv, 0, 1)) + 0.5, 0, 255).astype(np.uint8)
    return out.reshape(shape), {'moss_px_share': round(float((mossy > 0.5).mean()), 4), 'middle_light': [round(mv, 3), round(mv * pick['paler'], 3)]}


def shade_by(canvas, piece, y, pick):
    """A thin shade on `canvas` (the walk) along the outline of `piece` laid at row `y` (the parapet that rises from it)."""
    on = np.zeros(canvas.shape[:2], np.uint8)
    on[y:y + piece.shape[0]] = (piece[..., 3] >= SOLID) * 255
    soft = np.asarray(Image.fromarray(on).filter(ImageFilter.GaussianBlur(pick['shade_px'] / 2.0)), np.float32) / 255.0
    canvas[..., :3] = np.clip(canvas[..., :3] * (1.0 - pick['shade_depth'] * np.clip(soft * 2.0, 0.0, 1.0))[..., None] + 0.5, 0, 255).astype(np.uint8)


def side_gate_bay(strip, src, ppl_t, line_rgb):
    """The pick SIDE_GATE's bay on a side run (the wall along x, its outer side at row 0; `src`: the take's ring,
    whose paving and stubs are laid): the sill through the wall's depth and a pier at each end."""
    hgt, w = strip.shape[:2]
    half = setting(GATE_SETTING) / 2 * ppl_t
    x_l, x_r = int(round(w / 2 - half)), int(round(w / 2 + half))
    r_stub, _, r_inner = side_rows(src)
    ms, full = spans(src)
    out = strip.copy()
    # The sill: the take's own course of flags at its own size, laid across the wall's depth as often as it
    # takes, each course moved along the run by the pick's share of the bay so that no joint runs through.
    rows = hgt - full
    band = r_inner - (r_stub + 2)
    sill = np.concatenate([np.roll(src, -int(round(j * SIDE_GATE['sill_move'] * (x_r - x_l))), axis=1)[r_stub + 2:r_inner, x_l:x_r] for j in range(int(math.ceil(rows / band)))], axis=0)[:rows].copy()
    sill[..., :3] = np.clip(sill[..., :3].astype(np.float32) * SIDE_GATE['sill_light'] + 0.5, 0, 255).astype(np.uint8)
    sill[..., 3] = 255
    out[:, x_l:x_r] = 0
    out[full:, x_l:x_r] = sill
    for r in (full, full + 1, hgt - 2, hgt - 1):
        out[r, x_l:x_r, :3] = line_rgb
    sh = r_stub + 2
    n = max(2, int(math.ceil(hgt / sh)))
    piers = []
    for side, at in (('first', x_l), ('last', x_r)):
        i = 1 + int(share_of('walls-la1 side gate', side) * (len(ms) - 2))
        while piers and piers[0]['stub'] == i: i = (i + 1) % len(ms)
        m0, m1 = ms[i][0] - GATE['pier_margin_px'], ms[i][1] + GATE['pier_margin_px']
        pw = m1 - m0
        to = at - pw if side == 'first' else at
        out[:, to:to + pw] = 0
        for j in range(n):
            over(out, src[:sh, m0:m1], to, int(round(j * (hgt - sh) / (n - 1))))
        for cx in (to, to + 1, to + pw - 2, to + pw - 1):
            col = out[:, cx, 3] >= SOLID
            out[col, cx, :3] = line_rgb
        piers.append({'side': side, 'stub': int(i), 'from_px': [int(m0), int(m1)], 'at_px': [int(to), int(to + pw)], 'laid': n})
    return out, {'x_l': x_l, 'x_r': x_r, 'rows_px': [int(full), int(hgt)], 'piers': piers, 'wide_L': round((x_r - x_l) / ppl_t, 4)}


def side_gate_iron(strip, g):
    """The pick SIDE_GATE's iron on a made, cast side run: the leaves' top rail seen from above with a point
    for each bar's spear. Opaque iron; the sill stays the take's paving. Its shade: side_gate_shade()."""
    out = strip.copy()
    iron = {k: np.array(v, np.uint8) for k, v in GATE['iron'].items()}
    x_l, x_r = g['x_l'], g['x_r']
    r0, r1 = g['rows_px']
    rc = (r0 + r1) // 2
    n = 2 * max(2, int(round((x_r - x_l) / (2.0 * GATE['bar_step_px']))))
    bars = [x_l + k * (x_r - x_l) / n for k in range(1, n) if k != n // 2]
    def tone(i, m):
        return 'line' if i in (0, m - 1) else 'light' if i <= max(1, m // 4) else 'dark' if i >= m - 1 - max(1, m // 4) else 'mid'

    def block(xc, along, across):
        """A piece of iron seen from above, `along` px along the run and `across` px across it, about xc on the rail."""
        x0, y0 = int(round(xc - along / 2.0)), int(round(rc - across / 2.0))
        for i in range(across):
            for j in range(along):
                x = x0 + j
                if x_l <= x < x_r: out[y0 + i, x] = [*iron['line' if j in (0, along - 1) else tone(i, across)], 255]

    rail = GATE['rail_px']
    block((x_l + x_r) / 2.0, x_r - x_l, rail)
    for xc in bars: block(xc, SIDE_GATE['point_px'], rail + 4)
    for xc in (x_l + rail / 2.0, x_r - rail / 2.0, (x_l + x_r) / 2.0 - rail / 2.0 - 1, (x_l + x_r) / 2.0 + rail / 2.0 + 1):
        block(xc, rail, rail + 8)
    return out, {'bars': len(bars), 'rail_row_px': int(rc), 'bars_px': [round(float(b), 1) for b in bars], 'rail_px': int(rail)}


def side_gate_shade(wall, g, k, stub_high, field_px, shade_rgb):
    """The shade of a side wall's gate on the scaled run `wall` (the run along y, x across the wall, the take's
    px times `k`): ONE SOFT SHADE (the lead's ruling of Dec 5, 2026, 1:06 AM MT), the leaves' own, thrown toward
    +x by SHADE['per_height'] of the leaves' height (SIDE_GATE['high'] of `stub_high`, a stub's height in the
    run's px) and down the run by SHADE['lean'] of that; deepest at the iron (WAY['shade']) and gone at its reach
    (WAY['shade_reach'] of its depth), its edge soft by WAY['shade_soft_px']: the upper and the lower gate's own
    picks. Returns the wall with the shade on its sill, the shade's alpha on the `field_px` columns past the
    wall's last column, and what is read back from the made shade: `shade_stripes`, the runs ALONG THE RUN, on
    the sill's column halfway from the iron to the sill's edge, that stand WAY_READ['stripe'] over that column's
    median (a rung of the ladder was such a run; way_through reads the two other gates' shade so)."""
    hgt, wide = wall.shape[:2]
    kx = wide / g['rows_px'][1]
    y0, y1 = int(round(g['x_l'] * k)), int(round(g['x_r'] * k))
    xc = g['rail_row_px'] * kx + g['rail_px'] * kx / 2.0
    deep = SHADE['per_height'] * SIDE_GATE['high'] * stub_high
    lean = SHADE['lean'] * deep
    mask = Image.new('L', (wide + field_px, hgt), 0)
    ImageDraw.Draw(mask).polygon([(xc, y0), (xc + deep, y0 + lean), (xc + deep, y1 + lean), (xc, y1)], fill=255)
    fall = np.clip(1.0 - (np.arange(wide + field_px) - xc) / (WAY['shade_reach'] * deep), 0.0, 1.0)
    a = np.asarray(mask.filter(ImageFilter.GaussianBlur(WAY['shade_soft_px'])), np.float32) / 255.0 * fall[None, :] * WAY['shade']
    first = int(math.ceil(xc))
    a[:, :first] = 0
    a[:y0 + 2, :wide] = 0                                                # on the wall it lies on the sill alone: a pier stands higher
    a[y1 - 2:, :wide] = 0
    out = wall.copy()
    on = (out[..., 3] >= SOLID)[..., None]
    aw = a[:, :wide, None]
    out[..., :3] = np.where(on, np.clip(out[..., :3] * (1.0 - aw) + np.array(shade_rgb, np.float32) * aw + 0.5, 0, 255), out[..., :3]).astype(np.uint8)
    half = a[y0 + 2:y1 - 2, (first + 1 + wide) // 2]                     # along the run, halfway from the iron to the sill's edge
    over = half > np.median(half) + WAY_READ['stripe']
    return out, a[:, wide:], {'shade_deep_px': round(deep, 1), 'shade_lean_px': round(lean, 1), 'shade_from_px': round(xc, 1), 'shade_lines': 0,
                              'shade_stripes': int((over[1:] & ~over[:-1]).sum() + int(over[0]))}


# The longest a piece of a run may be along the run, in px: the sheets' builder's word of Dec 4, 2026, 6:18 AM MT
# ("Cut each run along its length into pieces of AT MOST 1024 px"): a run in one frame put a sheet of
# 4096x3552 nearly empty into the land's pack (128.8 MB of picture memory against 71.2 MB, MEASURED).
PIECE_MOST_PX = 1024


def cut_run(files, facts, name, axis, anchor, take):
    """The run `name` cut along its length (axis 1: along x; axis 0: along y) into the fewest equal pieces of
    PIECE_MOST_PX or under, each a file <name>_<k>.png and a frame of the same name with the run's own anchor
    across the run and 0 along it; the painter lays them end to end (src/world/floors/walls.ts). The whole
    run stays a file of the folder for the proofs; no manifest names it. No pixel is changed by the cut."""
    whole = files[name + '.png']
    length = whole.shape[axis]
    n = math.ceil(length / PIECE_MOST_PX)
    cuts = [round(k * length / n) for k in range(n + 1)]
    frames = []
    for k in range(n):
        piece = whole[:, cuts[k]:cuts[k + 1]] if axis == 1 else whole[cuts[k]:cuts[k + 1], :]
        files[f'{name}_{k}.png'] = piece
        frames.append({'name': f'{name}_{k}', 'file': f'{name}_{k}.png', 'anchor': list(anchor), 'from': take})
    facts[name]['pieces'] = {'most_px': PIECE_MOST_PX, 'count': n, 'cuts_px': cuts}
    return frames


# THE WALL AND ITS FOOT (the lead's ruling of Dec 4, 2026, 1:25 PM MT, on the floors' measure of 1:09 PM: "make.py
# cuts each piece at its face line into WALL and FOOT ... the wall's painter then lays 0 px inside the ground's
# bounds, opaque or shaded"). The scene lists a map's walls after the marks (kit/REQUESTS.md R99), so what a
# wall's picture holds on the ground's side of its face line (its thrown shade, the spots of its lowest stones)
# covered a mark there. Where the ground lies from a piece's anchor, by the piece's name; a piece not named here
# has all of its picture past the face line (the lower wall's, the lower rail's, the lower towers', the river).
FOOT = {'foot': '_foot', 'side': '_side'}
# The river's tile under a Bridge's rail (rail.py, build): ground, neither flat on a wall's foot nor standing.
RIVER_FRAME = 'river'
GROUND_LIES = (('run_top_', 'below'), ('rail_top_', 'below'), ('run_left_', 'right'), ('run_right_', 'left'), ('corner_ul', 'below right'), ('corner_ur', 'below left'))


def cut_at_face(files, frames, facts):
    """Each piece named in GROUND_LIES cut on its face line (the anchor's row or column) into the WALL, which keeps
    the piece's name, file and anchor, and its FOOT, a file and a frame <name>_foot from the same take whose
    anchor lies on the same point. A corner's ground is a quarter: what of it lies under the face line beside
    the ground (the side wall's own top) is a second piece of the wall, <name>_side. A corner's anchor may lie
    mid px across: the wall's side piece ends on the whole px before it, the foot begins there. No px is
    changed, none is dropped: the parts laid on one anchor are the piece as it was (`joined_equal`, read back
    here). A part with no px of any alpha is not written. The frames are returned with each foot after its wall."""
    out, feet = [], {}
    for f in frames:
        where = next((w for pre, w in GROUND_LIES if f['name'].startswith(pre)), None)
        if where is None:
            assert f['anchor'][1] == 0.0, f       # all of it past the face: a lower piece, or the river
            out.append(f); continue
        img = files[f['file']]
        ax, ay = f['anchor']
        assert ay == int(ay), f
        ay = int(ay)
        parts = []                                # (suffix, the part, where its upper left px lay in the piece)
        if where == 'below':
            wall, parts = img[:ay], [(FOOT['foot'], img[ay:], (0, ay))]
        elif where == 'right':
            assert ax == int(ax), f
            wall, parts = img[:, :int(ax)], [(FOOT['foot'], img[:, int(ax):], (int(ax), 0))]
        elif where == 'left':
            assert ax == int(ax), f
            # The wall's part begins at the anchor's column: its own anchor moves to its first column.
            wall, parts = img[:, int(ax):], [(FOOT['foot'], img[:, :int(ax)], (0, 0))]
        else:
            c = math.floor(ax) if where == 'below right' else math.ceil(ax)
            wall = img[:ay]
            under = img[ay:]
            parts = [(FOOT['side'], under[:, :c], (0, ay)), (FOOT['foot'], under[:, c:], (c, ay))] if where == 'below right' else [(FOOT['side'], under[:, c:], (c, ay)), (FOOT['foot'], under[:, :c], (0, ay))]
        at = (int(ax), 0) if where == 'left' else (0, 0)
        files[f['file']] = wall
        out.append({**f, 'anchor': [float(ax - at[0]), float(f['anchor'][1] - at[1])]})
        back = np.zeros_like(img)
        back[at[1]:at[1] + wall.shape[0], at[0]:at[0] + wall.shape[1]] = wall
        said = {'ground_lies': where, 'wall_px': [int(wall.shape[1]), int(wall.shape[0])]}
        for suffix, part, (x, y) in parts:
            back[y:y + part.shape[0], x:x + part.shape[1]] = part
            key = suffix[1:] + '_px'
            if not part[..., 3].any():
                said[key] = [0, 0]; continue
            files[f['name'] + suffix + '.png'] = part
            out.append({'name': f['name'] + suffix, 'file': f['name'] + suffix + '.png', 'anchor': [float(ax - x), float(f['anchor'][1] - y)], 'from': f['from']})
            said[key] = [int(part.shape[1]), int(part.shape[0])]
        said['joined_equal'] = bool(np.array_equal(back, img))
        assert said['joined_equal'], f
        # What of the WALL's part now lies on the ground's side of the face: nothing, by the cut.
        feet[f['name']] = said
    facts['feet'] = feet
    return out


def build():
    facts = {'originals': {t: sha(os.path.join(HERE, t)) for t in (TAKE_TOP, TAKE_LEFT, TAKE_CORNER)}}
    run_l = setting(RUN_SETTING)
    ppl_want = sharpest()
    run_px = int(round(run_l * ppl_want))
    ppl = run_px / run_l
    curve = pillar_curve()
    la1, la1_sha, la1_spread = la1_middles()
    facts['la1'] = {'file': LA1, 'sha256': la1_sha, 'boxes': LA1_BOXES, 'share': LA1_SHARE, 'light_share': LIGHT_SHARE, 'sat_share': SAT_SHARE, 'at_shares': CAST_SHARES,
                    'stone': {k: round(v, 3) for k, v in la1['stone'].items()}, 'moss': {k: round(v, 3) for k, v in la1['moss'].items()},
                    'spread': {n: {k: [round(x, 3) for x in v] for k, v in c.items()} for n, c in la1_spread.items()}}
    files = {}
    grass = greens()
    facts['weeds'] = {'greens_of': 'assets-src/floor-la1/base.png', 'greens': [[int(c) for c in g] for g in grass], **WEEDS}
    shade_rgb = np.array(SHADE['rgb'], np.uint8)

    def cast_both(rgba, ref=None):
        """The pillar's light, then LA1's stone and moss by their spread (`ref`: the piece the shares are read on)."""
        return toward_la1(toward_pillar(rgba, curve, ref), la1, None if ref is None else toward_pillar(ref, curve), la1_spread)

    settles = {}

    def worn(rgba, top_of, salt):
        out, settles[salt] = settled(grown(*weathered(rgba, top_of, salt), la1['moss']), la1, la1_spread)
        return out

    def read_back(rgba):
        m = middles(rgba[rgba[..., 3] >= 250][:, :3])
        h, s, v = hsv(rgba[rgba[..., 3] >= 250][:, :3])
        stone, _ = classes(h, s, v)
        return {'stone': {'hue': round(m['stone']['hue'], 2), 'sat': round(m['stone']['sat'], 3), 'light': round(float(np.median(v[stone])), 3)}, 'moss': {'hue': round(m['moss']['hue'], 2), 'sat': round(m['moss']['sat'], 3), 'share': round(m['moss']['share'], 3)}}

    # ------------------------------------------------------------------------------------------------
    # The upper wall's run.
    t = take(TAKE_TOP)
    rows = bands(t[..., 3] >= SOLID, 0, 0.02)
    assert len(rows) == 3, rows
    strips = [t[a:b] for a, b in rows]
    starts, _ = merlons(strips[0])
    period = starts[PERIOD_TOP[1]] - starts[PERIOD_TOP[0]]
    steps = PERIOD_TOP[1] - PERIOD_TOP[0]
    first = lines(strips[0], 60)
    height = strips[0].shape[0]
    fitted, how = [strips[0]], []
    for s in strips[1:]:
        f, pairs = to_courses(s, lines(s, 60), first, height)
        fitted.append(f); how.append(pairs)
    joined, joins = ring(fitted, 0, period)
    whole, added = face_more(joined, first)               # every merlon stands, the face higher
    ppl_t = whole.shape[1] / run_l
    line_rgb, hi = tones(whole)
    ms_all, _ = spans(whole)
    half_gate = setting(GATE_SETTING) / 2 * ppl_t
    pier = ms_all[1][1] - ms_all[1][0] + 2 * GATE['pier_margin_px']
    bay = (whole.shape[1] / 2 - half_gate - pier - 8, whole.shape[1] / 2 + half_gate + pier + 8)
    tall, gone = dropped(whole, DROP_SALT, first, [i for i, (a, b) in enumerate(ms_all) if b > bay[0] and a < bay[1]], line_rgb)
    broken, top_of, breaches = breach(tall, first, ppl_t, run_l, line_rgb, hi, bay)
    bayed, gate = gate_bay(broken, whole, ppl_t, line_rgb, hi, added[-1])
    top_of[gate['x_l']:gate['x_r']] = gate['sill_top']
    cast_top, la1_top = cast_both(bayed)
    cast_top = worn(cast_top, top_of, 'top')
    # The face under the piers is the run's own (GATE['jamb_px']; the lead's mail of Dec 4, 2026, 4:38 PM MT, on the
    # still of gate G1 north in the game: the bay's dark line down each pier's outer side read as a seam of the wall).
    # Laid after the cast and the wear are read, so no px of the run moves but under the two piers.
    passes = settled(grown(*weathered(cast_both(broken, bayed)[0], top_of, 'top'), la1['moss']), la1, la1_spread)[0]
    if OFFER is None:
        cast_top = face_as_run(cast_top, passes, gate, breaches['rows_px']['low_course_foot'], GATE['jamb_px'])
        cast_top, bars = upper_way(cast_top, passes, gate, breaches['rows_px']['low_course_foot'], breaches['rows_px']['ledge_top'], line_rgb)
    else:
        # An offer for a sheet (offer_gate.py): the same run with another gate, written to a folder under out/ alone.
        cast_top, bars = OFFER({'made': cast_top, 'passes': passes, 'gate': gate, 'whole': whole, 'broken': broken, 'bayed': bayed, 'row0': breaches['rows_px']['low_course_foot'],
                                'line_rgb': line_rgb, 'hi': hi, 'sill_rows': added[-1], 'ledge_top': breaches['rows_px']['ledge_top'], 'lines': [*first, *np.cumsum([first[-1], *added]).tolist()[1:]], 'ppl_t': ppl_t, 'top_of': top_of, 'cast': lambda rgba: cast_both(rgba, bayed)[0],
                                'wear': lambda rgba, tops: settled(grown(*weathered(rgba, tops, 'top'), la1['moss']), la1, la1_spread)[0]})
    # Read back from the made upper run, as the lower run's is (joint_facts), on the rows under the merlons' blocks:
    # no dark upright joint under a pier's outer side.
    gate['joint'] = joint_facts(cast_top, gate['piers'][0]['at_px'][0], gate['piers'][1]['at_px'][1], breaches['rows_px']['low_course_foot'])
    k = run_px / cast_top.shape[1]
    top = scaled(cast_top, run_px, int(round(cast_top.shape[0] * k)))
    hw = top.shape[0]
    solid_t = top[..., 3] >= SOLID
    high = np.where(solid_t.any(axis=0), hw - solid_t.argmax(axis=0), 0)
    n_f = int(math.ceil(SHADE['per_height'] * high.max())) + 2
    canvas = np.zeros((hw + n_f, run_px, 4), np.uint8)
    canvas[:hw] = top
    canvas[hw:, :, :3] = shade_rgb
    canvas[hw:, :, 3] = np.clip(thrown_shade(high, n_f) * 255 + 0.5, 0, 255).astype(np.uint8)
    # The fallen blocks: the merlons' own halves, most under the breaches.
    l1 = breaches['rows_px']['low_course_foot']

    def block(i, half):
        m0, m1 = ms_all[i]
        c = (m0 + m1) // 2
        jm = c - 12 + int(np.argmin(whole[6:l1 - 10, c - 12:c + 12, :3].astype(np.float32).mean(axis=(0, 2))))
        piece = whole[:l1 - 3, m0:jm + 2] if half == 0 else whole[:l1 - 3, jm - 1:m1]
        return cast_both(piece.copy(), bayed)[0]

    def dimmed(piece, key):
        lo, hi_ = BLOCKS['light']
        out = piece.copy()
        out[..., :3] = np.clip(out[..., :3].astype(np.float32) * (lo + share_of(bs, key, 'light') * (hi_ - lo)) + 0.5, 0, 255).astype(np.uint8)
        return settled(grown(*weathered(out, None, bs + key), la1['moss']), la1, la1_spread)[0] if out.shape[0] > 12 else out

    bs = BLOCKS['salt']
    spots = [((br['low_px'][0] + (br['low_px'][1] - br['low_px'][0]) * share_of(bs, 'b', br['cell'], j)) / ppl_t, f"b{br['cell']}.{j}") for br in breaches['breaches'] for j in range(BLOCKS['a_breach'])]
    spots += [((c + share_of(bs, 'c', c, 'at')) * BLOCKS['cell_l'], f'c{c}') for c in range(int(run_l / BLOCKS['cell_l'])) if share_of(bs, 'c', c) < BLOCKS['share']]
    laid = []
    for x_l, key in (spots if BLOCKS['laid'] else []):
        if abs(x_l - run_l / 2) < setting(GATE_SETTING) / 2 + 0.6 or x_l < 1.0 or x_l > run_l - 1.0: continue
        u = lambda w: share_of(bs, key, w)
        i, half = int(u('m') * len(ms_all)), int(u('h') * 2)
        deg = (u('t') - 0.5) * 2 * BLOCKS['turn_deg']
        size = BLOCKS['size'][0] + u('s') * (BLOCKS['size'][1] - BLOCKS['size'][0])
        piece = turned(dimmed(block(i, half), key), deg, k * size)
        out_px = int(round((BLOCKS['out_l'][0] + u('o') * (BLOCKS['out_l'][1] - BLOCKS['out_l'][0])) * ppl))
        ph, pw = piece.shape[:2]
        x, y = int(round(x_l * ppl - pw / 2)), hw + out_px - ph
        sw, sh_ = int(pw * 1.15), max(5, int(ph * 0.42))
        yy, xx = np.mgrid[0:sh_, 0:sw].astype(np.float32)
        r2 = ((xx - sw / 2) / (sw / 2)) ** 2 + ((yy - sh_ / 2) / (sh_ / 2)) ** 2
        sp = np.zeros((sh_, sw, 4), np.uint8); sp[..., :3] = shade_rgb
        sp[..., 3] = np.clip(np.clip(1 - r2, 0, 1) ** 0.7 * BLOCKS['shade'] * 255 + 0.5, 0, 255).astype(np.uint8)
        over(canvas, sp, x + int(pw * 0.12), y + ph - int(sh_ * 0.62))
        over(canvas, piece, x, y)
        for j in range(2):
            tuft(canvas, x + int(u(f'w{j}') * pw), min(canvas.shape[0] - 1, hw + out_px + int(u(f'wy{j}') * 5) - 1), f'{bs} {key} {j}', grass)
        laid.append({'at_L': round(x_l, 3), 'merlon': i, 'half': half, 'turn_deg': round(deg, 1), 'size': round(size, 3), 'out_px': out_px, 'px': [pw, ph]})
    # The weeds along the foot: most under the breaches.
    ws = WEEDS['salt']
    weeds = 0
    for c in range(int(run_l / WEEDS['cell_l'])):
        x_l = (c + share_of(ws, c, 'at')) * WEEDS['cell_l']
        if share_of(ws, c) >= (WEEDS['breach_share'] if top_of[min(len(top_of) - 1, int(x_l * ppl_t))] >= 0 else WEEDS['share']): continue
        tuft(canvas, int(x_l * ppl), hw - 3 + int(share_of(ws, c, 'y') * 13), f'{ws} {c}', grass)
        weeds += 1
    files['run_top.png'] = canvas
    anchor_top = [0.0, float(hw)]
    facts['run_top'] = {'rows': rows, 'merlons_px': starts, 'period_px': int(period), 'steps_a_period': steps, 'course_lines_px': first, 'stretched': how,
                        'joins': joins, 'face_more_rows_px': added, 'dropped': gone, 'broken': breaches, 'gate': {**gate, **bars, 'setting': GATE_SETTING}, 'toward_la1': la1_top, 'is': read_back(top),
                        'fallen_blocks': laid, 'weeds': weeds, 'scale': round(k, 6), 'wall_px': [int(top.shape[1]), int(hw)], 'px': [int(canvas.shape[1]), int(canvas.shape[0])],
                        'step_L': round(run_l / (3 * steps), 4), 'depth_L': round(hw / ppl, 4), 'foot_px': int(n_f), 'foot_L': round(n_f / ppl, 4)}

    # ------------------------------------------------------------------------------------------------
    # The left wall's run: the take's columns, turned so that the wall runs along x for the join, and back.
    t = take(TAKE_LEFT)
    cols = bands(t[..., 3] >= SOLID, 1, 0.02)
    assert len(cols) == 3, cols
    width = min(b - a for a, b in cols)
    strips = [np.ascontiguousarray(np.transpose(t[:, a:a + width], (1, 0, 2))) for a, b in cols]
    starts, _ = merlons(strips[0])
    period_l = starts[PERIOD_LEFT[1]] - starts[PERIOD_LEFT[0]]
    steps_l = PERIOD_LEFT[1] - PERIOD_LEFT[0]
    lowest = max(int(np.argmax(s[..., 3].max(axis=0) >= SOLID)) for s in strips)   # a column's first painted pixel along the wall
    joined_l, joins = ring(strips, starts[PERIOD_LEFT[0]], period_l)
    line_l, _ = tones(joined_l)
    bit, bites = bitten(joined_l, line_l)
    bit, bites['second_parapet'] = second_parapet(bit, joined_l, line_l, SIDE['salt'] + ' left')
    k_l = run_px / joined_l.shape[1]
    # The gate's bay goes through the same making on its own and is laid into the run from pier to pier: the
    # shares the making reads are the whole wall's, so no stone outside the bay is changed by the gate.
    bay, gate_l = side_gate_bay(bit, joined_l, joined_l.shape[1] / run_l, line_l)
    bay = worn(cast_both(bay, bit)[0], None, 'left')
    cast_left, la1_left = cast_both(bit)
    cast_left = worn(cast_left, None, 'left')
    cast_left[:, gate_l['piers'][0]['at_px'][0]:gate_l['piers'][1]['at_px'][1]] = bay[:, gate_l['piers'][0]['at_px'][0]:gate_l['piers'][1]['at_px'][1]]
    cast_left, iron_l = side_gate_iron(cast_left, gate_l)
    left = scaled(np.ascontiguousarray(np.transpose(cast_left, (1, 0, 2))), int(round(cast_left.shape[0] * k_l)), run_px)
    # Its inner edge: a lit lip inside its own outline.
    lip = left[:, -2 - SIDE['lip_px']:-2, :3].astype(np.float32)
    left[:, -2 - SIDE['lip_px']:-2, :3] = np.clip(lip * 1.22 + 6, 0, 255).astype(np.uint8)
    # Its shade on the field: the wall as high as the upper wall's low course, a stub as high as a merlon, thrown.
    ms_l, _ = spans(joined_l)
    wall_high = hw - int(round(breaches['rows_px']['low_course_top'] * k))
    high_l = np.full(run_px, wall_high, np.float32)
    for a, b in ms_l: high_l[int(a * k_l):int(b * k_l)] = hw
    high_l[int(gate_l['x_l'] * k_l):int(gate_l['x_r'] * k_l)] = 0                       # the gate's bay throws none; its piers a stub's
    for pier in gate_l['piers']: high_l[int(pier['at_px'][0] * k_l):int(pier['at_px'][1] * k_l)] = hw
    n_l = int(math.ceil(SHADE['per_height'] * hw)) + 2
    sh_l = thrown_shade(high_l, n_l).T                                   # along y, thrown along x
    left, gate_field, shade_gl = side_gate_shade(left, {**gate_l, **iron_l}, k_l, hw, n_l, shade_rgb)
    sh_l = np.maximum(sh_l, gate_field)
    edge_px = max(2, int(round(SIDE['edge_l'] * ppl)))
    sh_l[:, :edge_px] = np.maximum(sh_l[:, :edge_px], SIDE['edge_alpha'])
    fl = np.zeros((run_px, n_l, 4), np.uint8); fl[..., :3] = shade_rgb; fl[..., 3] = np.clip(sh_l * 255 + 0.5, 0, 255).astype(np.uint8)
    files['run_left.png'] = np.concatenate([left, fl], axis=1)
    anchor_left = [float(left.shape[1]), 0.0]
    facts['run_left'] = {'cols': cols, 'merlons_px': starts, 'period_px': int(period_l), 'steps_a_period': steps_l, 'first_painted_px': lowest, 'joins': joins, 'bitten': bites, 'gate': {**gate_l, **iron_l, **shade_gl, 'setting': GATE_SETTING, 'pick': {k_: (list(v) if isinstance(v, tuple) else v) for k_, v in SIDE_GATE.items()}}, 'toward_la1': la1_left, 'is': read_back(left),
                         'scale': round(k_l, 6), 'wall_px': [int(left.shape[1]), int(left.shape[0])], 'px': [int(left.shape[1] + n_l), int(left.shape[0])], 'step_L': round(run_l / (3 * steps_l), 4), 'depth_L': round(left.shape[1] / ppl, 4),
                         'foot_px': int(n_l), 'foot_L': round(n_l / ppl, 4), 'edge_px': edge_px}

    # The right wall's run: the left take's own bands in another order (the pick SIDE), no take of its own.
    moved_r = int(round(SIDE['right_move'] * joined_l.shape[1]))
    right_t, bands_r = second_parapet(np.roll(joined_l, moved_r, axis=1), joined_l, line_l, SIDE['salt'] + ' right')
    bands_r['ring_moved_px'] = moved_r
    bay, gate_r = side_gate_bay(right_t, joined_l, joined_l.shape[1] / run_l, line_l)
    bay = worn(cast_both(bay, joined_l)[0], None, 'right')
    cast_right, la1_right = cast_both(right_t, joined_l)
    cast_right = worn(cast_right, None, 'right')
    cast_right[:, gate_r['piers'][0]['at_px'][0]:gate_r['piers'][1]['at_px'][1]] = bay[:, gate_r['piers'][0]['at_px'][0]:gate_r['piers'][1]['at_px'][1]]
    cast_right, iron_r = side_gate_iron(cast_right, gate_r)
    right = scaled(np.ascontiguousarray(np.transpose(cast_right, (1, 0, 2))), int(round(cast_right.shape[0] * k_l)), run_px)
    right, _, shade_gr = side_gate_shade(right, {**gate_r, **iron_r}, k_l, hw, 0, shade_rgb)
    lip = right[:, 2:2 + SIDE['lip_px'], :3].astype(np.float32)
    right[:, 2:2 + SIDE['lip_px'], :3] = np.clip(lip * 1.22 + 6, 0, 255).astype(np.uint8)
    fr_ = np.zeros((run_px, edge_px, 4), np.uint8); fr_[..., :3] = shade_rgb; fr_[..., 3] = int(SIDE['edge_alpha'] * 0.6 * 255)
    files['run_right.png'] = np.concatenate([fr_, right], axis=1)
    anchor_right = [float(edge_px), 0.0]
    facts['run_right'] = {'from': TAKE_LEFT, 'made': bands_r, 'gate': {**gate_r, **iron_r, **shade_gr, 'setting': GATE_SETTING}, 'toward_la1': la1_right, 'is': read_back(right), 'scale': round(k_l, 6), 'wall_px': [int(right.shape[1]), int(right.shape[0])],
                          'px': [int(right.shape[1] + edge_px), int(right.shape[0])], 'depth_L': round(right.shape[1] / ppl, 4), 'edge_px': edge_px}

    # ------------------------------------------------------------------------------------------------
    # The corners' towers: the take holds two, both seen from the front as a tower at either upper corner is.
    # TOWER_PIECE stands at the upper left; the other one at the upper right (its own picture, not mirrored).
    t = take(TAKE_CORNER)
    solid = t[..., 3] >= SOLID
    pieces = bands(solid, 1)
    assert len(pieces) == 2, pieces

    def tower_of(piece, salt, side_px, field):
        """`side_px`: the side wall's thickness in px; `field`: +1, the field lies to the right of the side
        wall's face line (the left tower), -1 to the left (the right tower)."""
        x0, x1 = pieces[piece]
        (y0, y1), = bands(solid[:, x0:x1], 0)
        tower = t[y0:y1, x0:x1]
        # The face's course lines: the dark rows of the tower's lower part that run its whole width.
        a = tower[..., 3] >= SOLID
        lum = (tower[..., :3].mean(axis=2) * a).sum(axis=1) / np.maximum(1, a.sum(axis=1))
        wide = a.mean(axis=1) > 0.9
        dark = [y for y in range(1, len(lum) - 1) if wide[y] and lum[y] < 55 and lum[y] <= lum[y - 1] and lum[y] < lum[y + 1]]
        courses = [dark[0]]
        for y in dark[1:]:
            if y - courses[-1] > 12: courses.append(y)
        # From the foot upward: the last line is the foot's own outline; five courses stand over it.
        foot = courses[-1]
        per = (foot - courses[-6]) / 5.0
        cut = min(courses, key=lambda y: abs(y - (foot - (5 - TOWER3['courses']) * per)))
        tower = tower[:cut + 3].copy()            # the course line itself and its two rows of outline stay as the foot
        k_c = TOWER3['wide_l'] * ppl / tower.shape[1]
        tw, th = int(round(tower.shape[1] * k_c)), int(round(tower.shape[0] * k_c))
        cast_c, la1_c = cast_both(tower)
        cast_c = worn(cast_c, None, salt)
        made = scaled(cast_c, tw, th)
        # Its shade under its foot, thrown as the walls' is (a little shorter: the tower's roof lies back from its face).
        n = int(SHADE['per_height'] * th * 0.6)
        lean = int(SHADE['lean'] * n) + 1
        out = np.zeros((th + n, tw + lean, 4), np.uint8)
        out[:th, :tw] = made
        out[th:, :, :3] = shade_rgb
        sh = thrown_shade(np.concatenate([np.full(tw, th * 0.6), np.zeros(lean)]) / 1.0, n)
        # THE MEND OF BUILD-47 ("the square shade at the right tower's foot"): a shade lies on the ground, and
        # past the side wall's face line there is no ground under the tower but the side wall's own top. The
        # shade is kept on the field's side of that line alone, let go over SHADE['soft_px'], and it thins
        # toward its far end as the runs' does, so that no straight dark edge stands at a tower's foot.
        face_x = tw / 2 + field * side_px / 2
        xs = np.arange(tw + lean, dtype=np.float32)
        keep = np.clip((xs - face_x) * field / SHADE['soft_px'], 0, 1) if field else np.ones_like(xs)   # field 0: a lower tower, its foot on the ground past the wall
        fade = np.clip(1 - np.arange(n, dtype=np.float32) / max(1, n), 0, 1)[:, None] ** TOWER3['shade_fall']
        out[th:, :, 3] = np.clip(sh * keep[None, :] * fade * 255 + 0.5, 0, 255).astype(np.uint8)
        return out, {'piece_box': [int(x0), int(y0), int(x1), int(y1)], 'course_lines_px': courses, 'cut_at_px': int(cut), 'courses': TOWER3['courses'], 'scale': round(k_c, 6),
                     'tower_px': [tw, th], 'px': [int(out.shape[1]), int(out.shape[0])], 'toward_la1': la1_c, 'is': read_back(made), 'wide_L': round(tw / ppl, 4), 'tall_L': round(th / ppl, 4), 'foot_px': n}

    # A tower's place: its middle on the middle of the side wall's thickness, its foot on the upper wall's face line.
    corner, fc = tower_of(TOWER_PIECE, 'tower ul', left.shape[1], 1)
    anchor = [round(fc['tower_px'][0] / 2 + left.shape[1] / 2, 2), float(fc['tower_px'][1])]
    files['corner_ul.png'] = corner
    fc['anchor_px'] = anchor
    facts['corner_ul'] = fc
    corner_r, fr = tower_of(1 - TOWER_PIECE, 'tower ur', right.shape[1], -1)
    files['corner_ur.png'] = corner_r
    anchor_r = [round(fr['tower_px'][0] / 2 - right.shape[1] / 2, 2), float(fr['tower_px'][1])]
    fr['anchor_px'] = anchor_r
    facts['corner_ur'] = fr
    # ------------------------------------------------------------------------------------------------
    # The lower wall's run and its two corners (the pick LOWER).
    joined_b, joins_b = ring([fitted[i] for i in LOWER['order']], 0, period)
    if LOWER['face_more']: whole_b, added_b = face_more(joined_b, first)
    else: whole_b, added_b = joined_b[:first[-1] + 1], [int(first[-1] - first[-2])]      # the take's own face; its lowest course is the gate's sill
    line_b, hi_b = tones(whole_b)
    ms_b, l0 = spans(whole_b)                              # the first row the wall fills: the top of the low course between the merlons
    l1 = min(l for l in first if l > l0 + 8)               # the line under that low course: the parapet ends on it
    a_b = whole_b[..., 3] >= SOLID
    lum_b = (whole_b[..., :3].mean(axis=2) * a_b).sum(axis=1) / np.maximum(1, a_b.sum(axis=1))
    l2 = l1 + 12 + int(np.argmin(lum_b[l1 + 12:(l1 + first[2]) // 2 + 5]))        # the ledge's top line (as breach reads it): the walk's flags end on it
    pier_b = ms_b[1][1] - ms_b[1][0] + 2 * GATE['pier_margin_px']
    bay_b = (whole_b.shape[1] / 2 - half_gate - pier_b - 8, whole_b.shape[1] / 2 + half_gate + pier_b + 8)
    tall_b, gone_b = dropped(whole_b, LOWER['drop_salt'], first, [i for i, (a, b) in enumerate(ms_b) if b > bay_b[0] and a < bay_b[1]], line_b)
    # Outside the gate's bay: the walk (the flags), the parapet on its outer edge (the merlons and the low
    # course between them), the face (the ledge and the courses under it).
    cast_w, la1_low = cast_both(tall_b)
    cast_w = worn(cast_w, None, LOWER['wear_salt'])
    parapet, cap, face = cast_w[:l1 + 1], cast_w[l1 + 1:l2 + 1], cast_w[l2 + 1:]
    cap_h = cap.shape[0]
    # The walk is no shallower than the gate's piers need (they stand over the wall's whole depth, from the
    # bound's line): where the bands fall short of that, they are stretched to it.
    deep = max(LOWER['walk_bands'] * cap_h, l0 + cap_h)
    assert deep >= l0, (deep, l0)
    walk_rows = np.concatenate([np.roll(cap, int(round(LOWER['walk_moves'][i] * cap.shape[1])), axis=1) for i in range(LOWER['walk_bands'])], axis=0)
    if walk_rows.shape[0] != deep:                     # in the take's own px, before the run is brought down to the game's
        pre_w = premul(walk_rows)
        walk_rows = unpremul(np.clip(np.stack([np.asarray(Image.fromarray(pre_w[..., c]).resize((walk_rows.shape[1], deep), Image.LANCZOS)) for c in range(4)], axis=2), 0, 255))
    flags_rows = walk_rows.copy()                      # the flags as the take has them: the gate's sill
    walk_rows, topped = as_top(walk_rows, LOWER['top'])

    def as_lower(cast):
        """A made, cast piece of the upper run's layout laid as the lower wall is seen: the walk, the parapet over
        the walk's last rows, the face under it."""
        par, fac = cast[:l1 + 1], cast[l2 + 1:]
        out = np.zeros((deep + (par.shape[0] - l0) + fac.shape[0], cast.shape[1], 4), np.uint8)
        out[:deep] = walk_rows
        shade_by(out, par, deep - l0, LOWER['top'])
        out[:2, :, :3] = line_b; out[:2, :, 3] = 255
        lip = out[2:2 + LOWER['lip_px'], :, :3].astype(np.float32)
        out[2:2 + LOWER['lip_px'], :, :3] = np.clip(lip * 1.22 + 6, 0, 255).astype(np.uint8)
        over(out, par, 0, deep - l0)
        out[deep - l0 + par.shape[0]:] = fac
        return out

    low = as_lower(cast_w)
    # The gate's bay (the pick LOWER['gate']): the piers and the sill course are the upper run's own way
    # (gate_bay), laid as the lower wall is seen; between the piers the sill through the walk's depth, then
    # the iron in the outer face, its foot on the face's foot.
    bayed_b, gate_b = gate_bay(tall_b, whole_b, ppl_t, line_b, hi_b, added_b[-1])
    top_of_b = np.full(whole_b.shape[1], -1, int)
    top_of_b[gate_b['x_l']:gate_b['x_r']] = gate_b['sill_top']
    cast_g, _ = cast_both(bayed_b)
    cast_g = worn(cast_g, top_of_b, LOWER['wear_salt'])
    g0, g1 = gate_b['piers'][0]['at_px'][0], gate_b['piers'][1]['at_px'][1]
    x_lb, x_rb = gate_b['x_l'], gate_b['x_r']
    low_run = low.copy()
    low[:, g0:g1] = as_lower(cast_g)[:, g0:g1]
    pg = LOWER['gate']
    # The face under the piers ('face_as_run'): the run's own stones from the parapet's low course down, where
    # the run stands there as the bay's piece does (the same px solid), up to the bay's jamb line at the iron.
    as_run = 0
    if pg['face_as_run']:
        for c0, c1 in ((g0, x_lb - pg['jamb_px']), (x_rb + pg['jamb_px'], g1)):
            for cx in range(c0, c1):
                if ((low_run[deep:, cx, 3] >= SOLID) == (low[deep:, cx, 3] >= SOLID)).all():
                    low[deep:, cx] = low_run[deep:, cx]; as_run += 1
    # The sill is the walk's own flags as the walk wears them (as_top: no mossier than the walk beside it), not the
    # take's mossy ones (the lead's mail of Dec 4, 2026, 9:13 AM MT).
    sill_b = (walk_rows if pg['sill_as_walk'] else flags_rows)[:, x_lb:x_rb].copy()
    sill_b[..., :3] = np.clip(sill_b[..., :3].astype(np.float32) * pg['sill_light'] + 0.5, 0, 255).astype(np.uint8)
    step = np.clip(1.0 - np.arange(x_rb - x_lb) / float(pg['step_px']), 0.0, 1.0)      # the left cut end's shade: the light comes from the upper left
    sill_b[..., :3] = np.clip(sill_b[..., :3] * (1.0 - pg['step_depth'] * step)[None, :, None] + 0.5, 0, 255).astype(np.uint8)
    low[:, x_lb:x_rb] = 0
    low[:deep, x_lb:x_rb] = sill_b
    low[gate_b['sill_top'] - 1:, x_lb:x_rb] = cast_g[gate_b['sill_top'] - 1:, x_lb:x_rb]
    # The wall's dark line under the bound and over the iron's head; none upright across the walk at the bay's
    # ends (the same mail): the left end keeps the step's shade alone, and the bound's lit lip runs through.
    for rows_, cols_ in ((slice(0, 2), slice(x_lb, x_rb)), (slice(deep - 2, deep), slice(x_lb, x_rb))) + (() if pg['sill_as_walk'] else ((slice(0, deep), slice(x_lb, x_lb + 2)), (slice(0, deep), slice(x_rb - 2, x_rb)))):
        low[rows_, cols_, :3] = line_b; low[rows_, cols_, 3] = 255
    if pg['sill_as_walk']:
        lip = low[2:2 + LOWER['lip_px'], x_lb:x_rb, :3].astype(np.float32)
        low[2:2 + LOWER['lip_px'], x_lb:x_rb, :3] = np.clip(lip * 1.22 + 6, 0, 255).astype(np.uint8)
    assert low.shape[0] == cast_g.shape[0], (low.shape, cast_g.shape)       # the sill course's rows are the same rows in both layouts
    sill_is = sill_facts(low, x_lb, x_rb, g0, g1, (2 + LOWER['lip_px'], deep - l0), line_b)
    joint_is = joint_facts(low, g0, g1, deep)
    # The way through (WAY): the sill course goes; in its place the threshold on the ground, the walk's own flags, seen
    # through the iron under the walk that passes over the gate; a side of each pier; the iron in the near face.
    low, bars_b, way_b = way_through(low, np.roll(walk_rows, int(round(WAY['low_move'] * walk_rows.shape[1])), axis=1)[:, x_lb:x_rb], {**gate_b, 'low_top': deep}, line_b, deep, False)
    bars_b['way'] = way_b
    bars_b['sill_rows_px'] = [0, int(deep)]
    bars_b['sill'] = sill_is
    bars_b['joint'] = {**joint_is, 'columns_as_the_run_px': as_run, 'of_px': int((x_lb - g0) + (g1 - x_rb) - 2 * pg['jamb_px'])}
    lw = scaled(low, run_px, int(round(low.shape[0] * k)))
    hl = lw.shape[0]
    solid_b = lw[..., 3] >= SOLID
    # Its shade falls outward, on the ground past it: thrown from the face's own height (the walk lies behind the face's top).
    face_px = int(round(face.shape[0] * k))
    high_b = np.where(solid_b.any(axis=0), np.minimum(hl - solid_b.argmax(axis=0), face_px + int(round(parapet.shape[0] * k))), 0)
    n_b = int(math.ceil(SHADE['per_height'] * high_b.max())) + 2
    canvas_b = np.zeros((hl + n_b, run_px, 4), np.uint8)
    canvas_b[:hl] = lw
    canvas_b[hl:, :, :3] = shade_rgb
    canvas_b[hl:, :, 3] = np.clip(thrown_shade(high_b, n_b) * 255 + 0.5, 0, 255).astype(np.uint8)
    weeds_b = 0
    for c in range(int(run_l / WEEDS['cell_l'])):
        x_l = (c + share_of(ws + ' low', c, 'at')) * WEEDS['cell_l']
        if share_of(ws + ' low', c) >= WEEDS['share']: continue
        tuft(canvas_b, int(x_l * ppl), hl - 3 + int(share_of(ws + ' low', c, 'y') * 13), f'{ws} low {c}', grass)
        weeds_b += 1
    # The camera shows no more than OVERSCAN_SETTING past a wall's inner face (game-plan/BALANCE-feel.md l.175):
    # the whole wall and 'ground_least_L' of the ground past it lie inside that.
    assert hl / ppl + LOWER['ground_least_L'] <= setting(OVERSCAN_SETTING), (hl / ppl, setting(OVERSCAN_SETTING))
    files['run_low.png'] = canvas_b
    anchor_low = [0.0, 0.0]
    facts['run_low'] = {'from': TAKE_TOP, 'pick': {k_: (list(v) if isinstance(v, tuple) else v) for k_, v in LOWER.items()}, 'joins': joins_b, 'dropped': gone_b,
                        'rows_src_px': {'low_course_top': int(l0), 'parapet_foot': int(l1), 'ledge_top': int(l2), 'flags': int(cap_h), 'walk': int(deep), 'face': int(face.shape[0])},
                        'gate': {**gate_b, **bars_b, 'setting': GATE_SETTING, 'cols_px': [int(g0), int(g1)]}, 'toward_la1': la1_low, 'top': topped, 'is': read_back(lw), 'weeds': weeds_b,
                        'scale': round(k, 6), 'wall_px': [int(lw.shape[1]), int(hl)], 'px': [int(canvas_b.shape[1]), int(canvas_b.shape[0])],
                        'walk_L': round(deep * k / ppl, 4), 'depth_L': round(hl / ppl, 4), 'shown_past_bound_L': setting(OVERSCAN_SETTING), 'ground_shown_L': round(setting(OVERSCAN_SETTING) - hl / ppl, 4), 'foot_px': n_b, 'anchor_px': anchor_low}
    # The lower corners: each tower from its roof's far edge at the bound's line outward.
    corner_ll, fll = tower_of(TOWER_PIECE, 'tower ll', left.shape[1], 0)
    files['corner_ll.png'] = corner_ll
    fll['anchor_px'] = [anchor[0], 0.0]
    facts['corner_ll'] = fll
    corner_lr, flr = tower_of(1 - TOWER_PIECE, 'tower lr', right.shape[1], 0)
    files['corner_lr.png'] = corner_lr
    flr['anchor_px'] = [anchor_r[0], 0.0]
    facts['corner_lr'] = flr
    lower_frames = [*cut_run(files, facts, 'run_low', 1, anchor_low, TAKE_TOP),
                    {'name': 'corner_ll', 'file': 'corner_ll.png', 'anchor': fll['anchor_px'], 'from': TAKE_CORNER},
                    {'name': 'corner_lr', 'file': 'corner_lr.png', 'anchor': flr['anchor_px'], 'from': TAKE_CORNER}]
    if not (LOWER['in_part'] or '--lower' in sys.argv):
        for f in lower_frames:
            if f['name'].startswith('run_low_'): del files[f['file']]      # no manifest names them: the pieces are not kept
        lower_frames = []
    facts['shade'] = dict(SHADE)
    facts['settled'] = settles
    # The Bridge's rail and the river's tile (rail.py: one take of the rail, the rest by script).
    import rail
    rail_files, rail_frames, facts['rail'] = rail.build(sys.modules[__name__], ppl, cast_both, la1, la1_spread, read_back, shade_rgb)
    assert not set(rail_files) & set(files), sorted(set(rail_files) & set(files))
    files.update(rail_files)
    facts['originals'][rail.TAKE_RAIL] = facts['rail']['sha256']
    # The wall of a boss's ring (ring.py: three takes, each piece cut by script; the lead's word of Dec 5, 2026,
    # 4:59 AM MT). The pieces of a ring say neither flat nor stands: no solid of the scene wears them.
    import ring as ring_wall
    ring_files, ring_frames, facts['ring'] = ring_wall.build(sys.modules[__name__], ppl)
    assert not set(ring_files) & set(files), sorted(set(ring_files) & set(files))
    files.update(ring_files)
    facts['originals'].update(facts['ring']['sha256'])
    # The Battlement Gargoyle's fallen block (block.py: two takes, the chunk whole and cracked and its three heaps;
    # the lead's ruling of Dec 5, 2026, 9:02 AM MT: "the five pictures in land 1's pack").
    import block as fallen
    block_files, block_frames, facts['block'] = fallen.build(sys.modules[__name__], ppl)
    assert not set(block_files) & set(files), sorted(set(block_files) & set(files))
    files.update(block_files)
    facts['originals'].update(facts['block']['sha256'])

    part = {
        'part': 'walls-la1',
        'pack': json.load(open(os.path.join(HERE, '..', 'floor-la1', 'part.json')))['pack'],
        'working': 'WORKING pictures made by script, not approved: the third sheet\'s look, confirmed by the manager as a working look (BUILD-47, Dec 4, 2026, 6:05 AM MT) and in the game since the switch (the lead\'s order of 6:15 AM MT). Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
        'size': {'px': run_px, 'setting': RUN_SETTING},
        'alpha': 'asis',
        'anchor': 'centre',
        'frames': [
            *cut_run(files, facts, 'run_top', 1, anchor_top, TAKE_TOP),
            *cut_run(files, facts, 'run_left', 0, anchor_left, TAKE_LEFT),
            *cut_run(files, facts, 'run_right', 0, anchor_right, TAKE_LEFT),
            {'name': 'corner_ul', 'file': 'corner_ul.png', 'anchor': anchor, 'from': TAKE_CORNER},
            {'name': 'corner_ur', 'file': 'corner_ur.png', 'anchor': anchor_r, 'from': TAKE_CORNER},
            *lower_frames,
            *rail_frames,
        ],
    }
    part['frames'] = cut_at_face(files, part['frames'], facts) + ring_frames + block_frames     # a ring's piece and a block's have no face line: they are cut nowhere
    # THE TOP OF WHAT STANDS, BY COLUMN, and the word flat or stands (the lead's ruling of Dec 4, 2026, 3:53 PM MT;
    # the scene's question of 3:55 PM, "the map's edge walls of R116 (the wall over its foot): the same list on
    # the wall's frames", FLOORS' pick yes): a wall's and a rail's piece STANDS, with its list read on the piece
    # as it is written (made_whole; this part's alpha goes into the pack as it is); the part of a piece cut off
    # on the ground's side of its face line (cut_at_face) LIES FLAT; the river's tile is ground and says nothing.
    part['stand'] = STAND
    # A fallen block STANDS (its tops for the mark under it; the scene thins it over no body: its ruling of Dec 5,
    # 2026, 9:14 AM MT by its own stamp, a raised solid with no spine); a heap of it LIES FLAT.
    for f in part['frames']:
        if any(f['name'].endswith(suffix) for suffix in FOOT.values()) or f['name'].startswith(fallen.GAME + 'heap'): f.update(FLAT)
        elif f['name'] != RIVER_FRAME and not f['name'].startswith(ring_wall.GAME): f.update(stands(made_whole(files[f['file']])[..., 3], clean=False))
    facts['px_per_L'] = round(ppl, 6)
    facts['sharpest_px_per_L'] = round(ppl_want, 6)
    facts['run_L'] = run_l
    facts['whole'] = {'from': WHOLE['from'], 'how': 'px of a piece with an alpha of `from` to 254 before, and after', 'px': {name: [int(((img[..., 3] >= WHOLE['from']) & (img[..., 3] < 255)).sum()), int(((made_whole(img)[..., 3] >= WHOLE['from']) & (made_whole(img)[..., 3] < 255)).sum())] for name, img in sorted(files.items())}}
    out = {name: png(made_whole(img)) for name, img in files.items()}
    out['part.json'] = (json.dumps(part, indent=2) + '\n').encode()
    facts['made'] = {name: hashlib.sha256(b).hexdigest() for name, b in sorted(out.items())}
    out['make.json'] = (json.dumps(facts, indent=2) + '\n').encode()
    return out


def main():
    out = build()
    check = '--check' in sys.argv
    bad = 0
    for name, data in out.items():
        path = os.path.join(HERE, name)
        if check:
            if not os.path.exists(path) or open(path, 'rb').read() != data:
                print(f'walls-la1: {name} is not as make.py makes it'); bad += 1
        else:
            open(path, 'wb').write(data)
            print(f'walls-la1: {name} {len(data)} B')
    if check: print('walls-la1: all as made' if not bad else f'walls-la1: {bad} differ')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
