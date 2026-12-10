#!/usr/bin/env python3
"""assets-src/props-la1/make.py: the things on the ground of land 1, made from the tool's own files in
original/: the breakable props (the crate, the food barrel), the three experience gems, the three kinds
of gold, the three chests and the four pickups, and the two frames each breakable is seen in as it breaks.

  python3 assets-src/props-la1/make.py            writes the frames, part.json and src/world/floors/things.json
  python3 assets-src/props-la1/make.py --check    writes nothing; exit 0 only when every file is as this
                                                  script makes it from original/, the data and the plan today

The tool's files in original/ are never written. What stands here is cut and scaled down; no alpha is cleaned
(the pack cleans the tool's alpha, PACK SHAPE of the sheets' builder). Three things are changed, each by a
line of the plan:
  - no thing carries a painted shadow: the plan's light is one for the whole field, and its shadow is the
    contact shadow under the ground pivot, laid by code (game-plan/BALANCE-feel.md l.216; kit/03-METHOD.md
    l.131, "a coded shadow"). The props' takes were painted with a shadow to the lower right: it is cut away.
  - every gem wears the plan's dark outer edge, `gem_edge_px` wide on the upright phone, `gem_edge_rgb`
    (src/data/settings.json by name; game-plan/BALANCE.md l.352).
  - a pixel of a loose thing inside the danger window is moved out of it, lightness kept
    (game-plan/GAME-PLAN-settings.md l.121 and l.123, point (b): "The remedy is by code").
No clock and no random number: the same originals give the same bytes. Python 3 with Pillow, numpy, scipy.
"""
import hashlib, io, json, math, os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'floor-la1'))
from stand import stands, STAND  # noqa: E402 (the top of what stands, by column: assets-src/floor-la1/stand.py)
SETTINGS = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
THINGS_JSON = os.path.join(ROOT, 'src', 'world', 'floors', 'things.json')

# The size, by name: a breakable prop of the rules is a round of prop_small_radius_L (src/sim/field/index.ts,
# place: `ctx.data.number('prop_small_radius_L')`). The body of a prop (its solid paint)
# is as wide as that round: BODY_PX pixels of a made file stand for two of that radius. No size is typed.
SETTING = 'prop_small_radius_L'
TIMES = 2
# A count of pixels of the made files, no number of the game: both bodies are scaled down to this width, well
# above what the sharpest window draws (pipeline/art/pack.mjs scales it down once more, to that window).
BODY_PX = 360
# THE WORD OF THE CLOSER CUT (the lead's ruling of Dec 6, 2026, 2:03 AM MT, as the sheets builder mailed it at
# 3:32 AM: land 1's props take the word; the floor and the walls do not): part.json's size names the start of the
# view, and the packer cuts the part at min(px / sizeL, the pack's px to one L * upTo / that setting's value). The
# made files hold BODY_PX for two radii, which is more than that asks: no picture is scaled up. The pack is the
# sheets builder's alone.
CLOSER = 'field_zoom_start'
PX_PER_L = BODY_PX / (TIMES * SETTINGS[SETTING]['value'])
# The body is the solid paint: alpha at or above this of 255. A painted shadow is see-through and lies under it.
SOLID = 250
# The body's own soft edge: pixels this near the solid paint are kept with their alpha, the rest (the painted
# shadow) is cut away. A count of pixels of the tool's file.
EDGE_KEPT_PX = 3
# PICK (mine, by ruler on the two kept takes): the middle of a prop's foot on the ground, the point the rules
# hold as its place, lies this share of the body's width above the body's lowest solid row. On the crate it
# is the middle between the foot's left and right corners; on the barrel the middle of its lowest hoop's
# round. No plan or kit line gives it (kit/03-METHOD.md l.31 and LR282 say only that code places the prop).
FOOT_UP = 0.15

PROPS = [
    # the frame, the tool's file, the look of the scene (src/scenes/level/kinds.ts, PROP_LOOKS)
    ('crate', 'prop_crate_t1.png', 'standard'),
    ('food_barrel', 'prop_food_barrel_t1.png', 'food'),
]

# The loose things: sheets of the tool, each cut by its alpha into its joined shapes.
# A joined shape of a sheet is paint above this alpha of 255, eight sides (as the pack cuts a sheet).
JOINED = 40
# PICK (mine; no plan or kit line gives a gem's or a coin's size: GAME-PLAN-systems.md l.122 says "size by
# tier", BALANCE.md l.351 the colours). By ruler on the approved SC1 (148 px a L by its knight): its blue
# gems stand 0.24 L tall, its coins lie 0.30 L wide; the scene's stand-ins are 0.36, 0.50 and 0.68 L across
# (src/scenes/level/standin-style.ts l.158). Between the two, so that a gem of the first tier is a little
# under a regular body (kit: a regular body is about 32 px across at the wide window) and is still found.
# The frame, its kind, look and form of the scene (kinds.ts: gemLook, COIN_LOOKS, PICKUP_LOOKS,
# CHEST_SOURCES), its longest side in L (a gem's with its dark edge), the share of its own height its ground pivot
# lies above its lowest paint, whether it hovers.
# LOOT's second pass (Dec 3, 2026): the longest side of a gem now counts its edge. Before, the edge came on
# top, and the first tier stood 0.39 L tall, over the stand-in and 1.6 times SC1's gem; now it stands 0.30 L
# with its edge, its paint 0.24 L, which is SC1's gem by ruler (the approved picture gives the size).
# The gems are PA3's (HIS RULING: the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, as the lead's mail of
# 3:45 AM MT gives it: small a slim cyan shard, middle a broad violet diamond, large three emerald peaks on
# one base, each in PA3's own shape; no red gem). They come from the gems' own sheet, take 2; the three gems
# of the loot sheet (take 1: a shard, a green cluster, a red diamond) are left where they are, unmade.
GEMS = [
    ('gem_tier0', 'gem', 'tier0', '*', 0.30, 0.0, True),
    ('gem_tier1', 'gem', 'tier1', '*', 0.38, 0.0, True),
    ('gem_tier2', 'gem', 'tier2', '*', 0.46, 0.0, True),
]
# None: a thing of the sheet that is not made (the loot sheet's three gems; the pickups' sheet's keg).
LOOT = [
    None, None, None,
    ('coin', 'coin', 'coin', '*', 0.30, 0.3, False),
    ('pouch', 'coin', 'pouch', '*', 0.42, 0.15, False),
    ('purse', 'coin', 'purse', '*', 0.55, 0.15, False),
]
# PICK (mine; no plan or kit line gives a chest's size). By ruler on the approved SC1 its chest is 77 px wide
# and 67 tall, 0.52 by 0.45 L; the scene's stand-in is 1.20 L across (standin-style.ts l.163: 1.5 of the
# collect radius, each way). The approved picture gives the look (kit/00-README.md l.46): the elite's
# chest is SC1's chest at SC1's size; the boss's is a little larger and the war chest the largest, so that
# the three are told apart by size and outline as well as by colour. The pivot: the middle of the chest's
# foot on the ground, by ruler on the take.
CHESTS = [
    ('chest_elite', 'chest', '', 'elite', 0.54, 0.2, False),
    ('chest_boss', 'chest', '', 'boss', 0.64, 0.2, False),
    ('chest_war', 'chest', '', 'war', 0.88, 0.22, False),
]
# PICK (mine; no plan or kit line gives a pickup's size; SC1 shows none). The stand-in is 0.64 L across
# (standin-style.ts l.162: 0.8 of the collect radius, each way); a regular body is about 0.40 L, SC1's chest
# 0.52 L. A pickup is as large as the elite's chest, well over a regular body, so that it is found in a
# crowd, and all four are of one size class (the longest side differs by the thing's shape).
PICKUPS = [
    ('pickup_food', 'pickup', 'food', '*', 0.54, 0.25, False),
    ('pickup_horn', 'pickup', 'horn', '*', 0.58, 0.2, False),
    None,
    ('pickup_phial', 'pickup', 'phial', '*', 0.50, 0.08, False),
]
# The keg, painted anew alone (take 2; the lead, Dec 3, 2026, 3:26 AM MT: "the keg (your own fault: it may be
# taken for a prop)"): a dark keg lying on its side with a long pale fuse, so that its outline is no upright
# barrel's. PICK: its longest side counts the fuse that stands off it; the keg itself is about 0.48 L long.
KEG = [
    ('pickup_keg', 'pickup', 'keg', '*', 0.74, 0.12, False),
]
# The sheets: the tool's file, how many rows of things it holds (read in reading order), its things.
SHEETS = [
    ('gem_sheet_t2.png', 1, GEMS),
    ('loot_sheet_t1.png', 2, LOOT),
    ('chest_sheet_t1.png', 1, CHESTS),
    ('pickup_sheet_t1.png', 1, PICKUPS),
    ('pickup_keg_t2.png', 1, KEG),
]

# The open chests (the scene's flag `set`: a chest the rider touched, src/contracts/world.ts): one sheet, the
# three chests of the chests' sheet with their lids thrown open, in the same order. Each is scaled so that
# its box is as wide as the closed chest's box, and stands on the closed chest's foot. The readings are of
# the two sheets' own pixels, by ruler on the kept takes (the box without the lid, and without the war
# chest's ring handles): the open box's left and right edge; the closed box's width.
OPEN_SHEET = 'chest_open_sheet_t1.png'
OPENS = [
    ('elite', 'chest_elite', 'chest_elite_open', (81, 478), 407),
    ('boss', 'chest_boss', 'chest_boss_open', (640, 1124), 516),
    ('war', 'chest_war', 'chest_war_open', (1292, 2095), 778),
]

# The break frames (kit/REQUESTS.md R17: a prop that broke stays in the scene's list a short time): one sheet,
# two rows, the crate above and the barrel below, each bursting where it stood and then as a low wreck. A
# splinter in the air belongs to the thing it is within GROW_PX of. The readings are of the sheet's own
# pixels, by ruler on the kept take, no sizes of the game: the left and right edge and the lowest row of the
# standing box (the crate's corner straps, the barrel's hoops), which is as wide as the whole prop was, so
# that a frame of the break is drawn at the size of the prop it replaces.
BREAK_SHEET = 'prop_break_sheet_t1.png'
GROW_PX = 30
BREAKS = [
    # the prop's look, its two frames, the standing box in the sheet: left, right, lowest row
    ('standard', ['crate_break_0', 'crate_break_1'], (215, 650, 447)),
    ('food', ['food_barrel_break_0', 'food_barrel_break_1'], (245, 620, 1000)),
]

def sha(b): return hashlib.sha256(b).hexdigest()

def png_bytes(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=False); return b.getvalue()

def box(mask):
    ys, xs = np.nonzero(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1

def plan_line(file, pattern):
    """A value the plan gives in a line of its text, by the line's own words; the line's number goes with it."""
    for n, line in enumerate(open(os.path.join(ROOT, 'game-plan', file), encoding='utf8'), 1):
        m = re.search(pattern, line)
        if m: return m, f'game-plan/{file} l.{n}'
    raise SystemExit(f'props make: game-plan/{file} no longer holds the line /{pattern}/')

def phone_px_per_L():
    """The pixels 1 L takes in the upright phone's window: the sum of src/core/window.ts (visibleArea), from
    config/showcase.json and src/data/settings.json by name (as pipeline/art/pack.mjs, sharpest)."""
    w = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']['phoneUpright']
    area, lo, hi = (SETTINGS[k]['value'] for k in ('view_area_L2', 'view_min_aspect', 'view_max_aspect'))
    ar = w['width'] / w['height']; c = min(hi, max(lo, ar))
    width_l = math.sqrt(area * c); height_l = math.sqrt(area / c)
    if ar > hi: width_l = height_l * ar
    return w['width'] / width_l

# --- the danger window: the measure and the remedy of research/round6/tools/danger_check.py (read by
# `git show`, its sums unchanged), with the plan's own numbers read from the plan's line.
_W = np.array([0.95047, 1.0, 1.08883])
_M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])

def to_lab(rgb):
    c = np.asarray(rgb, float) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ _M.T / _W
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def to_rgb(lab):
    fy = (lab[..., 0] + 16) / 116
    f = np.stack([fy + lab[..., 1] / 500, fy, fy - lab[..., 2] / 200], -1)
    xyz = np.where(f ** 3 > 0.008856, f ** 3, (f - 16 / 116) / 7.787) * _W
    c = np.clip(xyz @ np.linalg.inv(_M).T, 0, 1)
    c = np.where(c > 0.0031308, 1.055 * c ** (1 / 2.4) - 0.055, 12.92 * c)
    return np.clip(np.round(c * 255), 0, 255)

def danger():
    m, where = plan_line('GAME-PLAN-settings.md', r'dE76 is under (\d+) \(strictly less\) from the default core stroke `(#[0-9A-Fa-f]{6})` or fill `(#[0-9A-Fa-f]{6})`.*no more than ([\d.]+)% of its body pixels')
    t, _ = plan_line('GAME-PLAN-settings.md', r'pushed straight away from the nearer danger colour to dE76 (\d+)')
    lab = to_lab(np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in (m.group(2), m.group(3))], float))
    return {'window': float(m.group(1)), 'target': float(t.group(1)), 'most_pct': float(m.group(4)), 'lab': lab, 'line': where}

def danger_pct(a, d):
    body = a[..., 3] > 127
    dist = np.min([np.sqrt(((to_lab(a[..., :3]) - c) ** 2).sum(-1)) for c in d['lab']], 0)
    return 100.0 * (body & (dist < d['window'])).sum() / max(int(body.sum()), 1)

def out_of_danger(a, d):
    """danger_check.py, recolour: lightness kept, the colour pushed straight away from the nearer danger colour."""
    out = a.astype(float).copy()
    for _ in range(3):
        body = out[..., 3] > 127
        lab = to_lab(out[..., :3])
        dist = np.min([np.sqrt(((lab - c) ** 2).sum(-1)) for c in d['lab']], 0)
        sel = body & (dist < d['target'])
        if not sel.any(): break
        px = lab[sel]
        dd = np.stack([np.sqrt(((px - c) ** 2).sum(-1)) for c in d['lab']], 0)
        c = d['lab'][np.argmin(dd, 0)]
        r = np.sqrt(np.maximum(d['target'] ** 2 - (px[:, 0] - c[:, 0]) ** 2, 0)) + 0.5
        v = px[:, 1:] - c[:, 1:]
        norm = np.linalg.norm(v, axis=1, keepdims=True)
        grey = -c[:, 1:] / np.linalg.norm(c[:, 1:], axis=1, keepdims=True)
        u = np.where(norm > 1e-6, v / np.maximum(norm, 1e-6), grey)
        new = px.copy(); new[:, 1:] = c[:, 1:] + u * r[:, None]
        rgb = out[..., :3]; rgb[sel] = to_rgb(new); out[..., :3] = rgb
    return out.astype(np.uint8)

def scaled(im, factor):
    """Scaled down, colours weighted by their alpha, so no fringe of the clear pixels' colour comes in."""
    assert factor <= 1.0, 'a picture is never scaled up'
    w, h = round(im.width * factor), round(im.height * factor)
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')

# The kept sheet of the gems is painted with a dark outline of its own (read on `original/gem_sheet_t2.png`:
# its eleven outermost pixels read at most 24 of 255 from the plan's edge colour, a channel; the gem's own
# colours read 63 and more). Laid outside that outline, the plan's edge read 3.3 to 3.5 device px on the
# upright phone by the pixels, where the plan says 3 (the manager's BUILD-32, 2 (b): "The painted width is
# held against those numbers and not by the eye"). So a gem's own colour begins where a pixel is further
# than this from the edge's colour, and the edge is counted from there: the outline is a part of the edge.
# PICK (mine): twice the outline's largest reading, under the colours' least.
RIM_OFF = 48

def core_of(a, rgb):
    """Where the gem's own colour is: its solid paint that is not the dark of the edge, and what lies inside that."""
    off = np.abs(a[..., :3].astype(float) - np.asarray(rgb, dtype=float)).max(2)
    return ndimage.binary_fill_holes((a[..., 3] > 127) & (off > RIM_OFF))

def edged(im, px, rgb):
    """The gem's dark outer edge: `px` pixels of the colour `rgb` outside the gem's own colour (`core_of`), soft
    over its last pixel. The gem's painted outline is cut away: the whole edge is the plan's colour. The width
    is counted from the outer face of the colour's last pixel (half a pixel past its middle, where `far` is
    counted from) to where the edge is half gone."""
    pad = math.ceil(px) + 2
    wide = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0)); wide.alpha_composite(im, (pad, pad))
    a = np.asarray(wide).astype(float)
    far = ndimage.distance_transform_edt(~core_of(a, rgb))
    ring = np.clip(px + 1.0 - far, 0, 1)
    under = np.zeros_like(a); under[..., :3] = rgb; under[..., 3] = ring * 255
    a[far > 0] = 0
    edge = Image.fromarray(np.round(under).astype(np.uint8), 'RGBA'); edge.alpha_composite(Image.fromarray(np.round(a).astype(np.uint8), 'RGBA'))
    return edge

def build():
    files, frames, looks, facts, things = {}, [], [], {}, []
    for name, original, look in PROPS:
        path = os.path.join(HERE, 'original', original)
        im = Image.open(path).convert('RGBA')
        a = np.asarray(im).copy()
        solid = a[..., 3] >= SOLID
        # the painted shadow is cut away: only the solid paint and its own soft edge stay
        a[ndimage.distance_transform_edt(~solid) > EDGE_KEPT_PX] = 0
        bx0, by0, bx1, by1 = box(solid)
        px0, py0, px1, py1 = box(a[..., 3] > 0)
        factor = BODY_PX / (bx1 - bx0)
        out = scaled(Image.fromarray(a, 'RGBA').crop((px0, py0, px1, py1)), factor)
        # the foot's middle, in pixels of the made file from its top left
        ax = ((bx0 + bx1) / 2 - px0) * factor
        ay = (by1 - py0) * factor - FOOT_UP * BODY_PX
        files[name + '.png'] = png_bytes(out)
        # a whole prop stands in a body's way and a body can stand behind it: the top of what stands, by column
        # (the lead's ruling of Dec 4, 2026, 3:53 PM MT: "crate, barrel"); its break frames and the loose things say nothing
        frames.append({'name': name, 'file': name + '.png', 'anchor': [round(ax, 2), round(ay, 2)], 'from': 'original/' + original, **stands(np.asarray(out)[..., 3], clean=True)})
        looks.append({'kind': 'prop', 'look': look, 'form': '*', 'sets': {'still': [name]}})
        facts[name] = {'original': 'original/' + original, 'original_sha256': sha(open(path, 'rb').read()),
                       'body_px_in_the_original': bx1 - bx0, 'scaled_by': round(factor, 6), 'px': [out.width, out.height]}
        things.append({'kind': 'prop', 'look': look, 'form': '*', 'frame': 'props-la1/' + name, 'wL': round(out.width / PX_PER_L, 4), 'hovers': False})

    # the loose things of the sheets
    d = danger()
    edge_px = SETTINGS['gem_edge_px']['value'] / phone_px_per_L() * PX_PER_L
    edge_rgb = [int(SETTINGS['gem_edge_rgb']['value'][i:i + 2], 16) for i in (1, 3, 5)]
    for sheet_file, rows, named in SHEETS:
        path = os.path.join(HERE, 'original', sheet_file)
        sheet = Image.open(path).convert('RGBA')
        alpha = np.asarray(sheet)[..., 3]
        lab, n = ndimage.label(alpha > JOINED, structure=np.ones((3, 3)))
        shapes = [box(lab == i) for i in range(1, n + 1)]
        assert len(shapes) == len(named), f'{sheet_file} holds {len(shapes)} joined shapes, {len(named)} are named'
        # reading order: the upper row first, each row from the left
        shapes.sort(key=lambda b: (int((b[1] + b[3]) / 2 * rows / sheet.height), (b[0] + b[2]) / 2))
        for row, (x0, y0, x1, y1) in zip(named, shapes):
            if row is None: continue
            name, kind, look, form, longest_l, foot, hovers = row
            pad = 4
            c = sheet.crop((max(0, x0 - pad), max(0, y0 - pad), min(sheet.width, x1 + pad), min(sheet.height, y1 + pad)))
            # a gem's longest side counts its dark edge: the edge is laid after the scaling, so the paint is scaled to what is left
            # (FLOOR 8: the edge is counted from the gem's own colour, so the paint that is scaled is that colour's box)
            if kind == 'gem':
                gx0, gy0, gx1, gy1 = box(core_of(np.asarray(c), edge_rgb))
                factor = (longest_l * PX_PER_L - 2 * edge_px) / max(gx1 - gx0, gy1 - gy0)
            else: factor = longest_l * PX_PER_L / max(x1 - x0, y1 - y0)
            out = scaled(c, factor)
            before = danger_pct(np.asarray(out), d)
            out = Image.fromarray(out_of_danger(np.asarray(out), d), 'RGBA')
            after = danger_pct(np.asarray(out), d)
            assert after <= d['most_pct'], f'{name}: {after:.3f}% of its pixels are still in the danger window'
            if kind == 'gem': out = edged(out, edge_px, edge_rgb)
            bx0, by0, bx1, by1 = box(np.asarray(out)[..., 3] > 127)
            ax, ay = (bx0 + bx1) / 2, by1 - foot * (by1 - by0)
            files[name + '.png'] = png_bytes(out)
            frames.append({'name': name, 'file': name + '.png', 'anchor': [round(ax, 2), round(ay, 2)], 'from': 'original/' + sheet_file})
            looks.append({'kind': kind, 'look': look, 'form': form, 'sets': {'still': [name]}})
            facts[name] = {'original': 'original/' + sheet_file, 'original_sha256': sha(open(path, 'rb').read()),
                           'box_in_the_original': [x0, y0, x1, y1], 'scaled_by': round(factor, 6), 'px': [out.width, out.height],
                           'longest_side_L': longest_l, 'danger_window_pct_before': round(before, 3), 'danger_window_pct_after': round(after, 3)}
            facts[name]['low_px'] = int(by1)
            if kind == 'gem': facts[name]['edge_px_of_this_file'] = round(edge_px, 3)
            things.append({'kind': kind, 'look': look, 'form': form, 'frame': 'props-la1/' + name, 'wL': round((bx1 - bx0) / PX_PER_L, 4), 'hovers': hovers})

    # the open chests: the box as wide as the closed chest's, on the closed chest's foot
    path = os.path.join(HERE, 'original', OPEN_SHEET)
    sheet = Image.open(path).convert('RGBA')
    lab, n = ndimage.label(np.asarray(sheet)[..., 3] > JOINED, structure=np.ones((3, 3)))
    shapes = sorted((box(lab == i) for i in range(1, n + 1)), key=lambda b: (b[0] + b[2]) / 2)
    assert len(shapes) == len(OPENS), f'{OPEN_SHEET} holds {len(shapes)} joined shapes, {len(OPENS)} are named'
    for (form, closed, name, (left, right), closed_box), (x0, y0, x1, y1) in zip(OPENS, shapes):
        shut = facts[closed]
        factor = shut['scaled_by'] * closed_box / (right - left)
        pad = 4
        cx0, cy0 = max(0, x0 - pad), max(0, y0 - pad)
        out = scaled(sheet.crop((cx0, cy0, min(sheet.width, x1 + pad), min(sheet.height, y1 + pad))), factor)
        before = danger_pct(np.asarray(out), d)
        out = Image.fromarray(out_of_danger(np.asarray(out), d), 'RGBA')
        after = danger_pct(np.asarray(out), d)
        assert after <= d['most_pct'], f'{name}: {after:.3f}% of its pixels are still in the danger window'
        bx0, by0, bx1, by1 = box(np.asarray(out)[..., 3] > 127)
        was = next(f for f in frames if f['name'] == closed)
        # as far above its lowest paint as the closed chest's pivot is above the closed chest's lowest paint
        ax, ay = ((left + right) / 2 - cx0) * factor, by1 - (shut['low_px'] - was['anchor'][1])
        files[name + '.png'] = png_bytes(out)
        frames.append({'name': name, 'file': name + '.png', 'anchor': [round(ax, 2), round(ay, 2)], 'from': 'original/' + OPEN_SHEET})
        facts[name] = {'original': 'original/' + OPEN_SHEET, 'original_sha256': sha(open(path, 'rb').read()),
                       'box_in_the_original': [x0, y0, x1, y1], 'scaled_by': round(factor, 6), 'px': [out.width, out.height],
                       'danger_window_pct_before': round(before, 3), 'danger_window_pct_after': round(after, 3)}
        for l in looks:
            if l['kind'] == 'chest' and l['form'] == form: l['sets']['open'] = [name]
        for t in things:
            if t['kind'] == 'chest' and t['form'] == form: t['open'] = 'props-la1/' + name

    # the break frames of the two props
    path = os.path.join(HERE, 'original', BREAK_SHEET)
    sheet = Image.open(path).convert('RGBA')
    paint = np.asarray(sheet)[..., 3] > JOINED
    lab, n = ndimage.label(ndimage.binary_dilation(paint, iterations=GROW_PX), structure=np.ones((3, 3)))
    shapes = [box((lab == i) & paint) for i in range(1, n + 1)]
    assert len(shapes) == 2 * len(BREAKS), f'{BREAK_SHEET} holds {len(shapes)} joined things, {2 * len(BREAKS)} are named'
    shapes.sort(key=lambda b: (int((b[1] + b[3]) / 2 * len(BREAKS) / sheet.height), (b[0] + b[2]) / 2))
    for i, (look, names, (left, right, low)) in enumerate(BREAKS):
        factor = BODY_PX / (right - left)
        for j, name in enumerate(names):
            x0, y0, x1, y1 = shapes[2 * i + j]
            pad = 4
            cx0, cy0 = max(0, x0 - pad), max(0, y0 - pad)
            c = sheet.crop((cx0, cy0, min(sheet.width, x1 + pad), min(sheet.height, y1 + pad)))
            out = scaled(c, factor)
            before = danger_pct(np.asarray(out), d)
            out = Image.fromarray(out_of_danger(np.asarray(out), d), 'RGBA')
            after = danger_pct(np.asarray(out), d)
            assert after <= d['most_pct'], f'{name}: {after:.3f}% of its pixels are still in the danger window'
            if j == 0:
                # bursting where it stood: the standing box's foot, as the whole prop's (FOOT_UP)
                ax, ay = ((left + right) / 2 - cx0) * factor, (low - cy0) * factor - FOOT_UP * BODY_PX
            else:
                # the wreck lies flat: its own middle
                ax, ay = ((x0 + x1) / 2 - cx0) * factor, ((y0 + y1) / 2 - cy0) * factor
            files[name + '.png'] = png_bytes(out)
            frames.append({'name': name, 'file': name + '.png', 'anchor': [round(ax, 2), round(ay, 2)], 'from': 'original/' + BREAK_SHEET})
            facts[name] = {'original': 'original/' + BREAK_SHEET, 'original_sha256': sha(open(path, 'rb').read()),
                           'box_in_the_original': [x0, y0, x1, y1], 'scaled_by': round(factor, 6), 'px': [out.width, out.height],
                           'danger_window_pct_before': round(before, 3), 'danger_window_pct_after': round(after, 3)}
        for l in looks:
            if l['kind'] == 'prop' and l['look'] == look: l['sets']['break'] = list(names)
        for t in things:
            if t['kind'] == 'prop' and t['look'] == look: t['breaks'] = ['props-la1/' + n for n in names]

    part = {
        'part': 'props-la1',
        'pack': 'la1',
        'size': {'px': BODY_PX, 'setting': SETTING, 'times': TIMES, 'closer': CLOSER},
        'anchor': 'centre',
        'stand': STAND,
        'frames': frames,
        'looks': looks,
        'made_by': 'assets-src/props-la1/make.py',
        # the plan's line of the danger window the loose things are held to, and its most share of a body's pixels
        'danger_window': {'from': d['line'], 'most_pct': d['most_pct']},
        'facts': facts,
    }
    files['part.json'] = (json.dumps(part, indent=2) + '\n').encode()
    # the plan's contact shadow, by the plan's own line, for the painter of src/world/floors/things.ts
    m, where = plan_line('BALANCE-feel.md', r'\*\*Contact shadow:\*\* neutral sRGB `(#[0-9A-Fa-f]{6})`, ellipse `([\d.]+) L × ([\d.]+) L`.*opacity up to (\d+)%, feathering to zero over `([\d.]+) L` on the short axis')
    shadow = {'from': where, 'rgb': m.group(1), 'wL': float(m.group(2)), 'hL': float(m.group(3)), 'alphaPct': float(m.group(4)), 'featherL': float(m.group(5))}
    files[THINGS_JSON] = (json.dumps({'made_by': 'assets-src/props-la1/make.py', 'pack': 'la1', 'shadow': shadow, 'things': things}, indent=2) + '\n').encode()
    return files

def main():
    files = build()
    where = lambda n: n if os.path.isabs(n) else os.path.join(HERE, n)
    if '--check' in sys.argv:
        bad = [n for n, b in files.items() if not os.path.exists(where(n)) or open(where(n), 'rb').read() != b]
        for n in bad: print('props make: not as the script makes it today:', n)
        print('props make: check', 'FAILED' if bad else 'ok', '(%d files)' % len(files))
        sys.exit(1 if bad else 0)
    for n, b in files.items():
        open(where(n), 'wb').write(b)
        print('props make: %s  %d bytes  %s' % (os.path.relpath(where(n), ROOT), len(b), sha(b)[:12]))

if __name__ == '__main__':
    main()
