#!/usr/bin/env python3
"""THE ELITE'S EDGE MARKER AS A GOLD ARROW ALONE, A SHEET WITHOUT A TAKE (KIT 45, row O1629; the lead's ruling of
Dec 5, 2026, 2:51 PM MT: "FIRST A SHEET WITHOUT A TAKE, for T50: the kits own guide arrow (icon.guide_arrow) in the
rims gold with the dark line outside, NO box and no plate, turned to its border, at the chest markers height, on
the four borders and one corner, on the palest and the darkest floor of land 1, wide and upright phone at 100
percent, beside the chest marker and the bosss marker, so that the three read apart at a glance (chest: a plate
with a chest; elite: a gold arrow alone; boss: its own). If the kits arrow does not carry at that size, say so on
the sheet with what fails"). The plan: game-plan/LEAD-RULINGS.md l.96 (LR70: "The elite's edge arrow is the same
gold"), l.232 (LR175: "gold `#D9A441` ... with a 1 px dark `#1A1410` line outside it").

Three steps, from the repo's root (each <window>=<family> names a judged window of config/showcase.json and the
family of layouts the window rule gives it, said by the one who runs it and held by the second step against what
the page itself says):

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_elite_marker.py make wide=computer phoneUpright=upright_phone
  node tests/world/kit/stills.mjs --trial out/work/kit-elite/trial.json --lay out/work/kit-elite/lay.json --windows wide,phoneUpright hud/hud_chest_arrow hud/hud_wave
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_elite_marker.py sheet wide=computer phoneUpright=upright_phone

WHAT IS THE GAME'S AND WHAT IS THE SHEET'S. Every marker on the sheet is PAINTED BY THE GAME'S OWN COMPOSER AND
PAINTER (src/ui/compose.ts, src/ui/paint.ts), through the stills tool's trial (`--lay`: a moment drawn with the
elements a file gives; `--trial`: a part bound in no row of the game): the chest's marker and the boss's marker
are the composed ones (`chest edge marker` of hud/hud_chest_arrow, `boss edge marker` of
boss_warning/warning_giant), turned to their sides as the binder turns them (src/ui/edge-marker.ts `place`: its
sums are written again here, in `turned`). THE CHEST'S MARKER IS LAID AS THE APP BUILDER'S CHILD ba34075e LAYS IT
IN A RIDE (the lead's order of Dec 5, 2026, 3:10 PM MT: "show the chests marker as that child draws it ... so that
the elites arrow is judged beside the marker that will stand"): the kit's chest.front.closed in the place of a
picture the site does not hold, the plate in the styles' state `dimmed` (`chest_cured`: that sha's `guideMarkers`,
READ and written again here; this tree's binder lays the marker `off` with a stand-in square in it). The elite's
arrow is a picture made here (`gold_arrow`), laid in a square box as high as the chest's marker; on the left
border it stands a second time drawn `off`, as the binder lays an elite's marker today (`marker.off = true`). Each window is drawn twice, on a ground of black and on one
of white, and what was painted is LIFTED from the two (its colour and how much of the ground shows through it),
then laid on the floor. THE FLOOR IS THE SHEET'S: the pictures of land 1's floor as the land's pack holds them
(public/assets/la1, `floor-la1/...`), at the window's own px for a L (the plan's equal visible area, read by
name), NOT a level of the game: no body, no mark, no HUD, and nothing the level's painter may do to its floor.
A panel is a window cut short: its four sides stand for the window's four borders, and each marker stands with
its outer side on the HUD-safe rectangle's border (`edge_marker_inset_sides_bottom_L` from the window's side).

THE ARROW'S PICTURE (`gold_arrow`): the kit's kept take of the guide arrow (the row `icon.guide_arrow` is made
from it), nothing generated. Its face (the px lighter than its own dark edge, parted where its lights part best)
is painted in the rim's gold (`elite_rim_gold_rgb`) in the take's own light and shade; its own dark edge is
painted in the rim's dark (`elite_rim_dark_rgb`), as wide as the take draws it; turned a quarter so it points up,
as the row `icon.guide_arrow` does; reduced once to the largest box it is drawn in here.

IT PROVES ITS PAIRS APART before it writes: the two grounds' stills of a window differ; the arrow whole and the
arrow `off` differ; the two floors' panels differ. It also stops where nothing was painted in a marker's box or
where something was painted outside every box. An equal pair stops it with no sheet written.

Nothing of the game is typed: colours, the inset and the view's rule are read by name from src/data, the boxes
from the layouts, the floor's scale from the land's pack. The panel's size, the gaps and the labels are the
sheet's own. Not a test. Needs Pillow, numpy and scipy. Writes one WebP into assets-src/ui-kit/proof/, named with its size.
"""
import importlib.util
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/kit-elite'
STILLS = ROOT / 'out/work/stills/kit-lay/hud'
PACK = ROOT / 'public/assets/ui'
LAND = ROOT / 'public/assets/la1'
LAYOUTS = ROOT / 'src/ui/layouts'
DATA = ROOT / 'src/data'
TAKE = 'original/takes/icon_guide_arrow_t1.png'
# SINCE KIT 46 the kit holds the row `icon.guide_arrow.elite` (the lead's ruling of Dec 5, 2026, 4:08 PM MT, on
# this sheet; made by pieces/make.py `gilded`, which holds what `gold_arrow` below does). The stills tool's trial
# takes no part the register holds already, so the trial's part has a name of its own from then on; the sheet of
# KIT 45 under proof/ was made under the row's later name and stands as the record of the look.
PART = 'trial.guide_arrow.elite'
# The composed markers: the layout that holds each and the word its element's name starts with (src/ui/edge-marker.ts).
CHEST = ('hud', 'hud_chest_arrow', 'chest edge marker')
BOSS = ('boss_warning', 'warning_giant', 'boss edge marker')
# The chest's marker as the app builder's child lays it (that sha's src/ui/edge-marker.ts: CHEST_MARK, CHEST_PIECE,
# DIMMED_STATE), written again in `chest_cured`.
CURED_IN = 'ba34075ef3b300cb22b346191f12b416c31e4a54'
CHEST_MARK = 'chest mark'
CHEST_PIECE = 'chest.front.closed'
DIMMED = 'dimmed'
# The two moments the two grounds are drawn through (any two of one screen: the trial lays its own elements).
GROUNDS = (('hud_chest_arrow', 'rgb(0,0,0)'), ('hud_wave', 'rgb(255,255,255)'))
FLOOR = 'floor-la1/'
BASE = 'floor-la1/base'
# The sides, in the order of the quarter turns from the top (src/ui/edge-marker.ts `TURNS`).
SIDES = ('top', 'right', 'bottom', 'left')
QUARTER = 90
# The sheet's own look, in px of the sheet or in the layout's units where said: none is a number of the game.
SHEET = '#2b2f36'
LABEL = '#ffeb9c'
TAG = '#11141a'
ROOM = 24
TEXT = 22
SMALL = 17
GAP_UNITS = {'computer': 26, 'upright_phone': 12}
PANEL_UNITS = {'computer': (600, 420), 'upright_phone': (262, 236)}


def font(size):
    return ImageFont.truetype(str(PACK / 'fonts/Vollkorn-wght.ttf'), size)


def named(name):
    """A line of the plan by its name: a setting's value (src/data/settings.json) or a prose number (views.json)."""
    settings = json.loads((DATA / 'settings.json').read_text())
    if name in settings: return settings[name]['value']
    return json.loads((DATA / 'views.json').read_text())['prose'][name]['value']


def windows_asked(args):
    out = {}
    judged = json.loads((ROOT / 'config/showcase.json').read_text())['windows']
    for a in args:
        name, family = a.split('=')
        out[name] = {'family': family, 'width': judged[name]['width'], 'height': judged[name]['height'], 'said': judged[name]['name']}
    if not out: raise SystemExit('proof_elite_marker: say <window>=<family> for each window')
    return out


def layout(screen, moment, family):
    return json.loads((LAYOUTS / screen / f'{moment}_{family}.json').read_text())


def form_of(source, family):
    screen, moment, word = source
    found = [el for el in layout(screen, moment, family)['elements'] if el['name'].startswith(word)]
    if len(found) != 1: raise SystemExit(f'proof_elite_marker: {moment}_{family} holds {len(found)} elements named {word}')
    return found[0]


def design(family):
    """The design box of a family, in units: the box of the field that the HUD's moment lies over."""
    field = layout(CHEST[0], CHEST[1], family)['elements'][0]
    if not field['name'].startswith('the field') or field['box'][:2] != [0, 0]: raise SystemExit(f'proof_elite_marker: {family}: the first element is not the field')
    return field['box'][2], field['box'][3]


def px_per_l(width, height):
    """The window's px for a L of the ground: the plan's equal visible area (src/core/window.ts `visibleArea`)."""
    area, low, high = named('view_area_L2'), named('view_min_aspect'), named('view_max_aspect')
    ar = width / height
    clamped = min(high, max(low, ar))
    wide, tall = math.sqrt(area * clamped), math.sqrt(area / clamped)
    if ar > high: wide = tall * ar
    return width / wide


def turned(form, side, left, top, off):
    """The composed marker of the right side laid on another side, its box's corner at (left, top): the sums of
    src/ui/edge-marker.ts `place`, written again (the marker lies along the way it points; every part goes round
    the middle; the arrow, and a plate cut to point, alone are turned; a mark stays upright)."""
    turns = (SIDES.index(side) - SIDES.index('right')) % len(SIDES)
    _, _, w, h = form['box']
    lying = turns % 2 == 1
    mw, mh = (h, w) if lying else (w, h)
    marker = {k: v for k, v in form.items() if k not in ('children', 'pin', 'box', 'name')}
    marker.update(name=f'{form["name"].split(",")[0]}, {side}', pin='top_left', box=[left, top, mw, mh], children=[])
    if off: marker['off'] = True
    for child in form.get('children', []):
        child = dict(child)
        cx, cy, cw, ch = child['box']
        dx, dy = cx + cw / 2 - w / 2, cy + ch / 2 - h / 2
        for _ in range(turns): dx, dy = -dy, dx
        whole = cw == w and ch == h
        kw, kh = (ch, cw) if whole and lying else (cw, ch)
        child['box'] = [mw / 2 + dx - kw / 2, mh / 2 + dy - kh / 2, kw, kh]
        if 'icon' in child or (whole and 'part' in child): child['rotate'] = (child.get('rotate', 0) + turns * QUARTER) % (len(SIDES) * QUARTER)
        marker['children'].append(child)
    return marker, (mw, mh)


def elite_form(high):
    """The elite's marker as this sheet lays it: the arrow alone in a square box as high as the chest's marker,
    pointing right as the composed markers of the right side do."""
    return {'name': 'elite edge marker, right', 'box': [0, 0, high, high], 'role': 'read', 'children': [
        {'name': 'elite guide arrow', 'box': [0, 0, high, high], 'icon': PART, 'icon_h': high, 'rotate': SIDES.index('right') * QUARTER}]}


def chest_cured(form):
    """The chest's composed marker as the app builder's child ba34075e lays it in a ride (src/ui/edge-marker.ts
    `guideMarkers` of that sha, READ and written again here: this tree's binder does not hold it yet): the child
    `chest mark` is the kit's piece CHEST_PIECE in the place of a picture the site does not hold, in its own
    colours; every other child (the plate) stands in the styles' state DIMMED; the marker is not `off`."""
    if sum(1 for c in form['children'] if c['name'] == CHEST_MARK and 'picture' in c) != 1: raise SystemExit('proof_elite_marker: the chest\'s marker holds no one chest mark that names a picture')
    out = dict(form)
    out['children'] = [{k: v for k, v in c.items() if k not in ('picture', 'fit')} | {'part': CHEST_PIECE} if c['name'] == CHEST_MARK else c | {'state': DIMMED} for c in form['children']]
    return out


def plan(window):
    """Where each marker of a window's panel stands, in the layout's units: (key, form, side, left, top, off).
    The panel's four sides stand for the window's four borders; a marker's outer side lies on the HUD-safe
    rectangle's border."""
    family = window['family']
    units_w, units_h = design(family)
    unit = window['width'] / units_w
    if abs(window['height'] / units_h - unit) > 1e-6: raise SystemExit(f'proof_elite_marker: {family}: the design box is not the window\'s shape')
    inset = named('edge_marker_inset_sides_bottom_L') * px_per_l(window['width'], window['height']) / unit
    chest, boss = form_of(CHEST, family), form_of(BOSS, family)
    elite = elite_form(chest['box'][3])
    pw, ph = PANEL_UNITS[family]
    gap = GAP_UNITS[family]
    x0, y0 = (units_w - pw) / 2, (units_h - ph) / 2
    size = lambda form, side: turned(form, side, 0, 0, False)[1]
    chest = chest_cured(chest)
    out = []
    # The right border, from the corner down: the elite's arrow held at the corner, the chest's marker, the
    # elite's arrow, the boss's marker.
    y = y0 + inset
    for key, form, off in (('elite, corner', elite, False), ('chest', chest, False), ('elite', elite, False), ('boss', boss, False)):
        w, h = size(form, 'right')
        out.append((f'{key}, right', form, 'right', x0 + pw - inset - w, y, off))
        y += h + gap
    if y - gap > y0 + ph - inset: raise SystemExit(f'proof_elite_marker: {family}: the panel is too low for its right border')
    # The top border: the boss's marker, the elite's arrow, the chest's marker. The bottom: the chest's, the elite's.
    w, h = size(elite, 'top')
    x = x0 + pw / 2 - w / 2
    out.append(('elite, top', elite, 'top', x, y0 + inset, False))
    out.append(('boss, top', boss, 'top', x - gap - size(boss, 'top')[0], y0 + inset, False))
    out.append(('chest, top', chest, 'top', x + w + gap, y0 + inset, False))
    cw, ch = size(chest, 'bottom')
    out.append(('elite, bottom', elite, 'bottom', x, y0 + ph - inset - h, False))
    out.append(('chest, bottom', chest, 'bottom', x - gap - cw, y0 + ph - inset - ch, False))
    # The left border: the elite's arrow, and under it the same arrow `off`, as the binder lays an elite's marker today.
    w, h = size(elite, 'left')
    out.append(('elite, left', elite, 'left', x0 + inset, y0 + ph / 2 - h - gap / 2, False))
    out.append(('elite off, left', elite, 'left', x0 + inset, y0 + ph / 2 + gap / 2, True))
    return {'unit': unit, 'inset': inset, 'panel': (x0, y0, pw, ph), 'design': (units_w, units_h), 'markers': out, 'high': chest['box'][3], 'boss': boss['box'][3]}


def gold_arrow(side):
    """The kit's take of the guide arrow in the rim's gold on the rim's dark, pointing up, `side` px square."""
    from scipy import ndimage
    spec = importlib.util.spec_from_file_location('make', HERE / 'pieces/make.py')
    make = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(make)
    gold, dark = (tuple(int(named(n)[i:i + 2], 16) for i in (1, 3, 5)) for n in ('elite_rim_gold_rgb', 'elite_rim_dark_rgb'))
    # The take as the kit's row takes it: its inside set whole, cut to its drawn box (pieces/make.py).
    im = make.drawn(make.lifted(Image.open(HERE / TAKE)))
    a = np.asarray(im, dtype=np.float64)
    alpha = a[..., 3] / 255
    light = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    whole = a[..., 3] == 255
    cut = make.parted(np.round(light[whole]))
    edge = whole & (light < cut)
    lit = whole & ~edge
    low = float(np.median(light[edge]))
    # The face, soft at its rim as the take is: nothing at the dark px' middle light, whole at the cut.
    face = np.clip((light - low) / (cut - low), 0, 1) * (alpha > 0)
    # The face's light and shade: each px's light over the face's middle light; a px of the edge takes the nearest
    # face px's, so the edge does not darken the face's rim.
    near = ndimage.distance_transform_edt(~lit, return_distances=False, return_indices=True)
    shade = (light / float(np.median(light[lit])))[near[0], near[1]]
    out = np.zeros(a.shape, dtype=np.uint8)
    for c in range(3): out[..., c] = np.round(dark[c] + (np.clip(gold[c] * shade, 0, 255) - dark[c]) * face)
    out[..., 3] = a[..., 3]
    # The edge's width: twice the middle depth of its px under the shape's outline, as a share of the longer side.
    depth = ndimage.distance_transform_edt(alpha > 0.5)
    own = 2 * float(np.median(depth[edge])) / max(im.size)
    made = Image.fromarray(out, 'RGBA')
    # The take points right; a quarter turn against the clock points it up, as the row `icon.guide_arrow` stands.
    made = made.transpose(Image.ROTATE_90)
    k = side / max(made.size)
    made = made.convert('RGBa').resize((max(1, round(made.width * k)), max(1, round(made.height * k))), Image.LANCZOS).convert('RGBA')
    square = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    square.paste(made, ((side - made.width) // 2, (side - made.height) // 2))
    return square, gold, dark, own


def make(windows):
    WORK.mkdir(parents=True, exist_ok=True)
    plans = {name: plan(w) for name, w in windows.items()}
    side = max(math.ceil(p['high'] * p['unit']) for p in plans.values())
    arrow, gold, dark, own = gold_arrow(side)
    arrow.save(WORK / f'{PART}.png')
    hexed = lambda c: '#' + ''.join(f'{v:02x}' for v in c)
    print(f'proof_elite_marker: {PART}.png {side} x {side}: the take {TAKE} in the gold {hexed(gold)}, its own edge in the dark {hexed(dark)}, {own * side:.1f} px wide at this size')
    (WORK / 'arrow.json').write_text(json.dumps({'edge_share': own, 'gold': hexed(gold), 'dark': hexed(dark)}) + '\n')
    trial = {'parts': {PART: {'file': f'kit/{PART}.png', 'size': [side, side], 'frame': {'x': 0, 'y': 0, 'w': side, 'h': side}, 'kind': 'piece', 'status': 'not approved', 'from': str((WORK / f'{PART}.png').relative_to(ROOT))}}}
    (WORK / 'trial.json').write_text(json.dumps(trial, indent=1) + '\n')
    lay = {}
    for name, w in windows.items():
        p = plans[name]
        markers = [turned(form, side_, left, top, off)[0] for _, form, side_, left, top, off in p['markers']]
        for moment, colour in GROUNDS:
            lay[f'{moment}_{w["family"]}'] = [{'name': 'the ground of the trial', 'box': [0, 0, *p['design']], 'fill': colour}] + markers
        print(f'proof_elite_marker: {name} ({w["family"]}): {p["unit"]:g} px a unit; the inset {p["inset"] * p["unit"]:.1f} px; the chest\'s marker {p["high"] * p["unit"]:g} px high, the boss\'s {p["boss"] * p["unit"]:g} px; {len(markers)} markers laid')
    (WORK / 'lay.json').write_text(json.dumps(lay, indent=1) + '\n')
    print('proof_elite_marker: written', WORK.relative_to(ROOT))


def lifted(black, white):
    """What was painted, from the same picture on black and on white: how much of the ground shows through
    (white less black, a share of the whole) and the colour under that (the black still's, over what covers)."""
    b, w = (np.asarray(i.convert('RGB'), dtype=np.float64) for i in (black, white))
    through = np.clip((w - b).mean(axis=2) / 255, 0, 1)
    cover = 1 - through
    rgb = np.where(cover[..., None] > 0, b / np.maximum(cover[..., None], 1e-6), 0)
    out = np.dstack([np.clip(np.round(rgb), 0, 255), np.round(cover * 255)]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def floors(scale):
    """The land's floor pictures (no solid: a solid is a thing on the floor), each at the window's scale, with
    its middle light over its whole px: (name, picture, light), the base first."""
    pack = json.loads((LAND / 'pack.json').read_text())
    sheets = {}
    out = []
    for name, f in pack['frames'].items():
        if not name.startswith(FLOOR) or '/solid_' in name: continue
        if f['sheet'] not in sheets: sheets[f['sheet']] = Image.open(LAND / pack['sheets'][f['sheet']]['file']).convert('RGBA')
        im = sheets[f['sheet']].crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
        im = im.resize((max(1, round(im.width * scale / pack['pxPerL'])), max(1, round(im.height * scale / pack['pxPerL']))), Image.LANCZOS)
        a = np.asarray(im, dtype=np.float64)
        whole = a[..., 3] == 255
        light = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2])[whole]
        out.append((name, im, float(light.mean())))
    out.sort(key=lambda r: r[0] != BASE)
    return out


def grounds(size, scale):
    """The two grounds of a panel: the darkest and the palest floor of the land. The darkest: the crop of the
    base, of the panel's size, with the least mean light (looked for on a grid of the sheet's own). The palest:
    the same crop with the land's palest floor picture laid edge to edge over it."""
    rows = floors(scale)
    base = rows[0][1].convert('RGB')
    tiled = Image.new('RGB', (base.width * 2, base.height * 2))
    for x in (0, base.width):
        for y in (0, base.height): tiled.paste(base, (x, y))
    g = np.asarray(tiled.convert('L'), dtype=np.float64)
    sums = np.pad(g.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    best = None
    for y in range(0, base.height, ROOM):
        for x in range(0, base.width, ROOM):
            mean = (sums[y + size[1], x + size[0]] - sums[y, x + size[0]] - sums[y + size[1], x] + sums[y, x]) / (size[0] * size[1])
            if best is None or mean < best[0]: best = (mean, x, y)
    dark = tiled.crop((best[1], best[2], best[1] + size[0], best[2] + size[1])).convert('RGBA')
    name, decal, light = max(rows[1:], key=lambda r: r[2])
    pale = dark.copy()
    for y in range(-decal.height // 2, size[1], decal.height):
        for x in range(-decal.width // 2, size[0], decal.width): pale.alpha_composite(decal, (max(0, x), max(0, y)), (max(0, -x), max(0, -y)))
    mean = lambda im: float(np.asarray(im.convert('L'), dtype=np.float64).mean())
    return ((f'the darkest floor: {BASE}, its darkest {size[0]} x {size[1]} px (middle light {mean(dark):.0f} of 255)', dark),
            (f'the palest floor: {name} (its own middle light {light:.0f}) laid edge to edge over that base (the panel\'s {mean(pale):.0f})', pale))


def sheet(windows, folder):
    panels = []
    notes = []
    for name, w in windows.items():
        p = plan(w)
        unit = p['unit']
        stills = []
        for moment, _ in GROUNDS:
            still = STILLS / f'{moment}_{name}.png'
            said = json.loads((STILLS / f'{moment}_{name}.controls.json').read_text())['family']
            if said != w['family']: raise SystemExit(f'proof_elite_marker: {name}: the page says the family {said}, not {w["family"]}')
            stills.append(Image.open(still))
        if stills[0].size != (w['width'], w['height']): raise SystemExit(f'proof_elite_marker: {name}: the still is {stills[0].size}, not the window')
        if stills[0].convert('RGB').tobytes() == stills[1].convert('RGB').tobytes(): raise SystemExit(f'proof_elite_marker: {name}: the stills on the two grounds do not differ; no sheet written')
        x0, y0, pw, ph = (round(v * unit) for v in p['panel'])
        layer = lifted(*stills).crop((x0, y0, x0 + pw, y0 + ph))
        boxes = {}
        for key, form, side, left, top, off in p['markers']:
            mw, mh = turned(form, side, 0, 0, False)[1]
            boxes[key] = tuple(round(v * unit) for v in (left - p['panel'][0], top - p['panel'][1], left - p['panel'][0] + mw, top - p['panel'][1] + mh))
            if layer.crop(boxes[key]).getchannel('A').getextrema()[1] == 0: raise SystemExit(f'proof_elite_marker: {name}: nothing was painted where {key} is laid; no sheet written')
        # Nothing was painted outside the markers' boxes (a px of room for a soft rim).
        outside = np.asarray(layer.getchannel('A')).copy()
        for b in boxes.values(): outside[max(0, b[1] - 2):b[3] + 2, max(0, b[0] - 2):b[2] + 2] = 0
        if outside.max() > 8: raise SystemExit(f'proof_elite_marker: {name}: something was painted outside the markers\' boxes; no sheet written')
        # The arrow whole against the arrow `off`, turned alike: the two differ.
        pair = [np.asarray(layer.crop(boxes[k])) for k in ('elite, left', 'elite off, left')]
        count = int((pair[0] != pair[1]).any(axis=2).sum())
        if count == 0: raise SystemExit(f'proof_elite_marker: {name}: the arrow whole and the arrow off do not differ; no sheet written')
        differ = {'the arrow whole against the arrow off': f'{count} px of {pair[0].shape[0] * pair[0].shape[1]}'}
        made = []
        for label, ground in grounds((pw, ph), px_per_l(w['width'], w['height'])):
            panel = ground.copy()
            panel.alpha_composite(layer)
            made.append((label, panel.convert('RGB')))
        if made[0][1].tobytes() == made[1][1].tobytes(): raise SystemExit(f'proof_elite_marker: {name}: the two floors\' panels do not differ; no sheet written')
        both = sum(1 for a, b in zip(made[0][1].tobytes(), made[1][1].tobytes()) if a != b)
        notes.append(f'{w["said"]}: the two grounds\' stills differ; ' + '; '.join(f'{k}: {v} differ' for k, v in differ.items()) + f'; the two floors\' panels: {both} bytes of {pw * ph * 3} differ')
        print('proof_elite_marker:', notes[-1])
        panels.append((w, p, made, boxes))
    wide = max(sum(panel.width for _, panel in made) + ROOM for _, _, made, _ in panels) + ROOM
    arrow = json.loads((WORK / 'arrow.json').read_text())
    edges = [f'{arrow["edge_share"] * p["high"] * p["unit"]:.1f} px on the {w["said"]}' for w, p, _, _ in panels]
    lines = [
        'KIT 45, O1629: the elite\'s edge marker as a gold arrow alone, beside the chest\'s marker and the boss\'s. A WORKING LOOK, NOT APPROVED; no take.',
        'Every marker is painted by the game\'s own composer and painter (the stills tool\'s trial) and lifted from two stills, on black and on white. THE FLOOR IS THE SHEET\'S:',
        'land 1\'s floor pictures from the land\'s pack at the window\'s px for a L; NOT a level of the game. A panel is a window cut short: its sides stand for the window\'s borders.',
        'In each panel. RIGHT border, from the corner down: the elite\'s arrow held at the corner; the chest\'s marker; the elite\'s arrow; the boss\'s marker. TOP: the boss\'s, the elite\'s, the chest\'s.',
        'BOTTOM: the chest\'s, the elite\'s. LEFT: the elite\'s arrow, and under it THE SAME ARROW DRAWN `off`, as the binder lays an elite\'s marker today (the styles\' disabled look).',
        f'The chest\'s marker is laid as the app builder\'s child {CURED_IN[:8]} lays it in a ride (its plate `dimmed`, the kit\'s chest.front.closed in it), written again by the sheet: not this tree\'s binder.',
        f'The arrow: the kit\'s kept take of the guide arrow, its face in the rim\'s gold {arrow["gold"]}, its own edge in the rim\'s dark {arrow["dark"]} ({" and ".join(edges)} wide); made by this script, bound to nothing.',
    ]
    light_of = lambda c: sum(k * int(c[i:i + 2], 16) for k, i in ((0.2126, 1), (0.7152, 3), (0.0722, 5)))
    lights = [f'the gold {arrow["gold"]} by its colour {light_of(arrow["gold"]):.0f}', f'the dark {arrow["dark"]} {light_of(arrow["dark"]):.0f}', 'the floors\' as said under each pair']
    wide = max(wide, 2 * ROOM + max(math.ceil(font(TEXT).getlength(line)) for line in lines), 2 * ROOM + max(math.ceil(font(SMALL).getlength(note)) for note in notes + [f'RIGHT: {label}' for _, _, made, _ in panels for label, _ in made]))
    head = ROOM + len(lines) * (TEXT + 6) + ROOM // 2
    tall = SMALL + 6 + head + sum(max(panel.height for _, panel in made) + TEXT + ROOM // 2 + 4 + 2 * (SMALL + 6) + ROOM for _, _, made, _ in panels) + (len(notes) + 1) * (SMALL + 6) + ROOM
    out = Image.new('RGB', (wide, tall), SHEET)
    d = ImageDraw.Draw(out)
    for i, line in enumerate(lines): d.text((ROOM, ROOM + i * (TEXT + 6)), line, font=font(TEXT), fill=LABEL)
    y = head
    for w, p, made, boxes in panels:
        d.text((ROOM, y), f'{w["said"]}, {w["width"]} x {w["height"]}, at 100 percent: the chest\'s marker {p["high"] * p["unit"]:g} px high, the elite\'s arrow in a box of that height, the boss\'s marker {p["boss"] * p["unit"]:g} px; the inset from the window\'s side {p["inset"] * p["unit"]:.0f} px', font=font(TEXT), fill=LABEL)
        y += TEXT + ROOM // 2
        x = ROOM
        for label, panel in made:
            out.paste(panel, (x, y))
            x += panel.width + ROOM
        y += max(panel.height for _, panel in made) + 4
        for said, (label, _) in zip(('LEFT', 'RIGHT'), made):
            d.text((ROOM, y), f'{said}: {label}', font=font(SMALL), fill=LABEL)
            y += SMALL + 6
        y += ROOM
    notes.append('the lights, of 255: ' + '; '.join(lights))
    d.text((ROOM, y), 'MEASURED by the script before it wrote the sheet:', font=font(SMALL), fill=LABEL)
    for i, note in enumerate(notes): d.text((ROOM, y + (i + 1) * (SMALL + 6)), note, font=font(SMALL), fill=LABEL)
    name = f"Dusk Knight - KIT 45 the elite's edge marker as a gold arrow alone beside the chest's and the boss's, a look by script, not a still of the game - {out.width}x{out.height}.webp"
    folder.mkdir(parents=True, exist_ok=True)
    # (A WebP that loses nothing: the floor's grain makes a PNG of this sheet heavier than a proof may be.)
    out.save(folder / name, 'WEBP', lossless=True, quality=100, method=6)
    print('proof_elite_marker: written', folder / name, (folder / name).stat().st_size, 'B')


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('make', 'sheet'): raise SystemExit('proof_elite_marker: make|sheet <window>=<family> ...')
    asked = windows_asked([a for a in sys.argv[2:] if '=' in a])
    if sys.argv[1] == 'make': make(asked)
    else: sheet(asked, HERE / 'proof')
