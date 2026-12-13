#!/usr/bin/env python3
"""A LOOK, nothing wired: the knight's own flash at a hit in the colour of addendum 047 beside the white it is
built in (the mapper's row O1889; the lead's order of Dec 6, 2026, 11:45 PM MT: "FIRST O1889, your sheet of the
knights own flash at a hit, which an open ruling of mine waits on"; the addendum's rule 4: "The knight is not ruled
here. His own flash at a hit stays as it is built until a sheet of his shows it in this colour").

  python3 assets-src/rider/flash-colour-look.py

No picture is made by a machine and none is painted: the script lays the rig as the painter lays it
(assets-src/rider/rigdraw.py) and over it what src/world/rider/index.ts lays at a hit, in that file's own order:
under his layers the hurt's outline at the tick of the hit (every layer's own shape twelve times round its
place, first in the dark line's colour, then in the pale line's; widths and colours by the plan's names out of
src/world/bodies/plan-lines.json), then his layers, then over all of them every layer's own shape in one colour at
one share: whole with Flashing on, at `look.flashCap` of src/world/rider/rig.json with Flashing reduced. The one
thing changed between the two columns of a pair is that colour: the code's own `WHITE` (read out of index.ts), or
the addendum's `HitFlash_rgb` (flash-colour-marks.json, typed from the addendum until the data holds it).
The floor, his contact shadow, the windows' px a L and the health mark are the wing look's
(assets-src/mount-destrier/wing-look.py's sources). NOT LAID: the throw of the hit (the pose is the key's own).

The sheet sets states side by side: the script stops with NOT PROVEN unless every pair of the five stills of a
row differs, unless the two colours differ on his shape and nowhere else, and unless the still before the hit
is the rig alone. Writes proof/flash-colour-look.json, four pages of stills and a page of words under proof/.
"""
import importlib.util, json, math, os, re, shutil, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import rigdraw  # noqa: E402
spec = importlib.util.spec_from_file_location('contrast_pass', os.path.join(HERE, 'contrast-pass.py'))
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
marks = json.load(open(os.path.join(HERE, 'flash-colour-marks.json')))
texts = json.load(open(os.path.join(HERE, 'flash-colour-sheet.json')))
closer = json.load(open(os.path.join(HERE, 'proof', 'closer-built.json')))
WINDOWS = [(closer['windows'][k]['name'], closer['windows'][k]['drawnPxPerL']) for k in marks['windows']]
KEYS, TIMES = [tuple(k) for k in marks['keys']], marks['times']
RIG = rigdraw.RIG
SOLID = 128


def hexrgb(text):
    return tuple(int(text[i:i + 2], 16) for i in (1, 3, 5))


# ---- the two colours: the code's own white, and the addendum's setting (out of the data once the data holds it)
code = open(os.path.join(ROOT, marks['builtWhite']['file']), encoding='utf8').read().split('\n')
at = [i for i, l in enumerate(code) if l.startswith(marks['builtWhite']['line'])]
if len(at) != 1:
    sys.exit('NOT PROVEN: the white of the rider\'s painter is not found once in ' + marks['builtWhite']['file'])
BUILT = '#' + re.search(r'0x([0-9a-fA-F]{6})', code[at[0]]).group(1).upper()
BUILT_AT = f"{marks['builtWhite']['file']} l.{at[0] + 1}"
NAME = marks['addendum']['setting']
if NAME in C.LINES:
    WARM, WARM_FROM = C.value(NAME).upper(), 'src/world/bodies/plan-lines.json'
    if WARM != marks['addendum']['value'].upper():
        sys.exit(f'NOT PROVEN: the data says {NAME} = {WARM}, the marks {marks["addendum"]["value"]}')
else:
    WARM, WARM_FROM = marks['addendum']['value'].upper(), 'flash-colour-marks.json, typed from the addendum (STATED): the data of this tree holds no such setting'
CAP = RIG['look']['flashCap']
# the hurt's outline at the tick of the hit (index.ts, riderPlan and hurtWidth): each by its name of the plan
DARK_L, INSIDE_L, IVORY_L = C.value('edge_dark_L'), C.value('edge_dark_inside_L'), C.value('edge_ivory_L')
FROM_L, PEAK_L = DARK_L - INSIDE_L, DARK_L + DARK_L + IVORY_L
lays = [l for l in code if l.startswith('const RING_LAYS = ')]
if len(lays) != 1:
    sys.exit('NOT PROVEN: the count of the outline\'s lays is not found once')
RING_LAYS = int(lays[0].split('=')[1].strip(' ;'))

STATES = [('before', None, 0), ('on built', BUILT, 1), ('on warm', WARM, 1), ('reduced built', BUILT, CAP), ('reduced warm', WARM, CAP)]
tmp = tempfile.mkdtemp(prefix='flash-colour-')


_alpha = {}


def paint_of(size, origin, px, name, at, rot):
    """Where one layer of his is paint, 0 to 1, laid by the rig's own painter (index.ts, `shape`: the key's own
    alpha, its own size and anchor). Kept, for the same shape is laid in more than one colour."""
    tag = (size, origin, px, name, tuple(round(v, 6) for v in at), rot)
    if tag not in _alpha:
        one = Image.new('RGBA', size, (0, 0, 0, 0))
        rigdraw.layer(one, origin, px, name, at, rot)
        _alpha[tag] = np.array(one)[..., 3].astype(np.float64) / 255
    return _alpha[tag]


def flat(acc, paint, colour, share):
    """One flat colour over what is laid, where `paint` says, at `share` (premultiplied, no rounding between lays)."""
    al = (paint * share)[..., None]
    rgb = np.array(hexrgb(colour), np.float64) / 255
    acc[..., :3] = rgb * al + acc[..., :3] * (1 - al)
    acc[..., 3:] = al + acc[..., 3:] * (1 - al)


def rig_on(canvas, origin, px, key):
    rigdraw.rig(canvas, origin, px, key, edge=True, hang=key in RIG['halt'], cape_edge=not C.BARE)


def layers_of(key):
    """The plain layers of the rig of a key as the painter lays them: (frame, at, turn), without their dark edges."""
    got, plain = [], rigdraw.layer
    rigdraw.layer = lambda cv, org, p, n, a, r=0.0: got.append((n, tuple(a), r))
    try:
        rig_on(None, (0, 0), 1, key)
    finally:
        rigdraw.layer = plain
    return [g for g in got if '/edge-' not in g[0]]


def lay(size, origin, px, key, colour, share):
    """His picture on a tick: `colour` None is the ride before the hit; else the outline of the hurt under his
    layers, his layers, and every layer's shape in `colour` at `share` over all of them."""
    plain_layers = layers_of(key)
    acc = np.zeros((size[1], size[0], 4), np.float64)
    if colour is not None:
        for line, far in ((C.value('edge_dark_rgb'), FROM_L + PEAK_L + IVORY_L), (C.value('edge_ivory_rgb'), FROM_L + PEAK_L)):
            for n, a, r in plain_layers:
                for i in range(RING_LAYS):
                    t = i / RING_LAYS * 2 * math.pi
                    flat(acc, paint_of(size, origin, px, n, (a[0] + math.cos(t) * far, a[1] + math.sin(t) * far), r), line.upper(), 1)
    alone = Image.new('RGBA', size, (0, 0, 0, 0))
    rig_on(alone, origin, px, key)
    him = np.array(alone).astype(np.float64) / 255
    acc[..., :3] = him[..., :3] * him[..., 3:] + acc[..., :3] * (1 - him[..., 3:])
    acc[..., 3:] = him[..., 3:] + acc[..., 3:] * (1 - him[..., 3:])
    if colour is not None:
        for n, a, r in plain_layers:
            flat(acc, paint_of(size, origin, px, n, a, r), colour, share)
    out = np.zeros_like(acc)
    seen = acc[..., 3] > 0
    out[..., :3][seen] = acc[..., :3][seen] / acc[..., 3:][seen]
    out[..., 3] = acc[..., 3]
    return np.uint8(np.clip(np.round(out * 255), 0, 255))


def lin(rgb):
    c = rgb.astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


# ---- the health mark, as src/scenes/level/mount-bar.ts lays it (the wing look's lay of it)
pack_dir = os.path.join(ROOT, 'public', 'assets', 'common')
pack = json.load(open(os.path.join(pack_dir, 'pack.json')))
sheet0 = Image.open(os.path.join(pack_dir, pack['sheets'][0]['file'])).convert('RGBA')
BAR = {n: pack['frames'][f'ui-kit/health_{n}'] for n in ('track', 'fill', 'rim')}
BAR_SCALE = C.value('contact_shadow_w_L') / BAR['track']['wL']
BAR_MID = C.value('contact_shadow_h_L') / 2 + BAR['track']['hL'] * BAR['track']['ay'] * BAR_SCALE


def bar(size, origin, px):
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    for n in ('track', 'fill', 'rim'):
        f = BAR[n]
        w, h = max(1, round(f['wL'] * BAR_SCALE * px)), max(1, round(f['hL'] * BAR_SCALE * px))
        im = sheet0.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).resize((w, h), Image.LANCZOS)
        left = origin[0] - (f['wL'] * BAR_SCALE * px / 2 if n == 'fill' else w * f['ax'])
        out.alpha_composite(im, (round(left), round(origin[1] + BAR_MID * px - h * f['ay'])))
    return np.array(out)


# ---- the stills
cut = marks['cutL']
res = {'note': 'MADE BY assets-src/rider/flash-colour-look.py. A LOOK: nothing of it is wired; the stills are laid by the script after the '
               'code\'s own order, not drawn by the game (STATED). What is counted on the stills is MEASURED by this script.',
       'status': STATUS, 'built': dict(colour=BUILT, at=BUILT_AT), 'warm': dict(setting=NAME, colour=WARM, **{'from': WARM_FROM}, addendum=marks['addendum']['file'], addendumAt=marks['addendum']['at']),
       'reducedShare': CAP, 'outline': dict(fromL=round(FROM_L, 4), widestL=round(PEAK_L, 4), darkRimL=IVORY_L, pale=C.value('edge_ivory_rgb'), dark=C.value('edge_dark_rgb'), lays=RING_LAYS),
       'windows': {n: round(p, 3) for n, p in WINDOWS}, 'floors': {}, 'stills': [], 'pairs': []}
CELLS = {}
for wname, px in WINDOWS:
    floors = C.build_floors(px)
    w, h = floors[0][1].shape[1], floors[0][1].shape[0]
    origin = floors[0][2]
    x0, x1 = int(round(origin[0] - cut['side'] * px)), int(round(origin[0] + cut['side'] * px))
    y0, y1 = int(round(origin[1] - cut['up'] * px)), int(round(origin[1] + cut['down'] * px))
    if x0 < 0 or y0 < 0 or x1 > w or y1 > h:
        sys.exit('NOT PROVEN: the cut leaves the patch')
    window = (slice(y0, y1), slice(x0, x1))
    light = sorted((float(lin(f[1][window]).mean()), f[0], f[1]) for f in floors)
    picked = (('the palest', light[-1]), ('the darkest', light[0]))
    res['floors'][wname] = {which: dict(patch=f[1], meanLight=round(f[0], 4)) for which, f in picked}
    mark = bar((w, h), origin, px)
    for key, _ in KEYS:
        laid = {name: lay((w, h), origin, px, key, colour, share) for name, colour, share in STATES}
        alone = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        rig_on(alone, origin, px, key)
        if not np.array_equal(np.array(alone), laid['before']):
            sys.exit(f'NOT PROVEN: {wname}, {key}: the still before the hit is not the rig alone')
        # his shape: where a plain layer of his is paint (the shape the flash is laid in)
        his = np.zeros((h, w), bool)
        soft = np.zeros((h, w), bool)                           # the keys' soft rims carry a share of the colour too
        for n, a, r in layers_of(key):
            paint = paint_of((w, h), origin, px, n, a, r)
            his |= paint > SOLID / 255
            soft |= paint > 0
        for which, (lum, fname, floor) in picked:
            ground = C.shadow(floor.astype(float), origin, px)
            stills = {name: C.over(C.over(ground.astype(float), laid[name]).astype(float), mark)[window] for name, _, _ in STATES}
            names = list(stills)
            for i, a in enumerate(names):
                for b in names[i + 1:]:
                    if np.array_equal(stills[a], stills[b]):
                        sys.exit(f'NOT PROVEN: {wname}, {fname}, {key}: the still {a} equals the still {b}')
            hw, sw_ = his[window], soft[window]
            about = ndimage.binary_dilation(hw, iterations=max(2, int(px * 0.3))) & ~ndimage.binary_dilation(hw, iterations=max(2, int(px * 0.1)))
            floor_light = float(np.median(lin(ground[window][about])))
            for name, colour, share in STATES:
                s = stills[name]
                res['stills'].append(dict(window=wname, floor=fname, which=which, key=key, state=name, colour=colour, share=share,
                                          shapePixels=int(hw.sum()), shapeMeanRgb=[round(float(v), 1) for v in s[hw].mean(0)],
                                          shapeMiddleRgb=[int(v) for v in np.median(s[hw], axis=0)],
                                          shapeOverFloorLight=round(float(np.median(lin(s[hw]))) / floor_light, 2)))
            for flashing in ('on', 'reduced'):
                a, b = stills[f'{flashing} built'], stills[f'{flashing} warm']
                d = (a != b).any(-1)
                far_off = d & ~sw_
                if not d.any() or far_off.any():
                    sys.exit(f'NOT PROVEN: {wname}, {fname}, {key}, {flashing}: the two colours differ on {int(d.sum())} pixels, {int(far_off.sum())} of them off his shape')
                res['pairs'].append(dict(window=wname, floor=fname, which=which, key=key, flashing=flashing, pixelsThatDiffer=int(d.sum()),
                                         offHisShape=int((d & ~sw_).sum()), shareOfHisShapePct=round(100 * float((d & hw).sum()) / float(hw.sum()), 1),
                                         mostChannelDifference=int(np.abs(a.astype(int) - b.astype(int)).max()),
                                         meanDifferenceRgb=[round(float(v), 1) for v in (a[hw].astype(float) - b[hw].astype(float)).mean(0)]))
            CELLS[(wname, which, key)] = stills

# ---- the pages
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD = 22


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FB, FT = font(17), font(18, True), font(27, True)
probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))


def wrap(text, f, width):
    out, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if probe.textlength(t, font=f) <= width:
            line = t
        else:
            out.append(line); line = word
    return out + [line]


def num(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


def fill(text, facts):
    for k, v in facts.items():
        text = text.replace('{' + k + '}', str(v))
    if '{' in text:
        sys.exit('NOT PROVEN: a word of the sheet is not filled: ' + text)
    return text


def span(rows, field):
    v = [r[field] for r in rows]
    return num(min(v)) if min(v) == max(v) else f'{num(min(v))} to {num(max(v))}'


def of(state, which):
    return [s for s in res['stills'] if s['state'] == state and s['which'] == which]


def rgb_of(state):
    rows = [s['shapeMeanRgb'] for s in res['stills'] if s['state'] == state]
    return ', '.join(str(int(round(sum(r[i] for r in rows) / len(rows)))) for i in range(3))


FACTS = dict(
    built=BUILT, builtAt=BUILT_AT, warm=WARM, setting=NAME, warmFrom=WARM_FROM, addendum=marks['addendum']['file'], addendumAt=marks['addendum']['at'],
    cap=num(100 * CAP), lays=RING_LAYS, pale=C.value('edge_ivory_rgb'), dark=C.value('edge_dark_rgb'),
    outlinePxWide=num((FROM_L + PEAK_L) * WINDOWS[0][1]), outlinePxPhone=num((FROM_L + PEAK_L) * WINDOWS[1][1]),
    onShare=span([p for p in res['pairs'] if p['flashing'] == 'on'], 'shareOfHisShapePct'),
    onMost=max(p['mostChannelDifference'] for p in res['pairs'] if p['flashing'] == 'on'),
    reducedMost=max(p['mostChannelDifference'] for p in res['pairs'] if p['flashing'] == 'reduced'),
    offShape=sum(p['offHisShape'] for p in res['pairs']),
    rgbOnBuilt=rgb_of('on built'), rgbOnWarm=rgb_of('on warm'), rgbReducedBuilt=rgb_of('reduced built'), rgbReducedWarm=rgb_of('reduced warm'),
    lightOnBuiltPalest=span(of('on built', 'the palest'), 'shapeOverFloorLight'), lightOnWarmPalest=span(of('on warm', 'the palest'), 'shapeOverFloorLight'),
    lightOnBuiltDarkest=span(of('on built', 'the darkest'), 'shapeOverFloorLight'), lightOnWarmDarkest=span(of('on warm', 'the darkest'), 'shapeOverFloorLight'),
    lightReducedBuiltPalest=span(of('reduced built', 'the palest'), 'shapeOverFloorLight'), lightReducedWarmPalest=span(of('reduced warm', 'the palest'), 'shapeOverFloorLight'),
    lightReducedBuiltDarkest=span(of('reduced built', 'the darkest'), 'shapeOverFloorLight'), lightReducedWarmDarkest=span(of('reduced warm', 'the darkest'), 'shapeOverFloorLight'),
    lightBefore=span([s for s in res['stills'] if s['state'] == 'before'], 'shapeOverFloorLight'),
)
res['facts'] = FACTS


def page(wname, px, which):
    fname = res['floors'][wname][which]['patch']
    sample = CELLS[(wname, which, KEYS[0][0])]['before']
    sh, sw = sample.shape[:2]
    cell_w = sw + 10 + sw * TIMES
    width = PAD * 2 + len(STATES) * cell_w + (len(STATES) - 1) * 26
    body = width - 2 * PAD
    title = fill(texts['title'], dict(window=wname, px=num(px), which=which, floor=fname))
    intro = [l for t in texts['pageIntro'] for l in wrap(fill(t, FACTS), F, body)]
    row_h = 26 + sh * TIMES + 14
    height = PAD + 40 + len(intro) * 23 + 14 + len(KEYS) * (34 + row_h) + 3 * 23 + PAD
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    y = PAD
    d.text((PAD, y), title, font=FT, fill=GOLD); y += 40
    for l in intro:
        d.text((PAD, y), l, font=F, fill=INK); y += 23
    y += 14
    for key, head in KEYS:
        d.text((PAD, y), f'{head} (the key {key})', font=FT, fill=GOLD); y += 34
        x = PAD
        for name, colour, share in STATES:
            s = CELLS[(wname, which, key)][name]
            d.text((x, y), fill(texts['states'][name], FACTS), font=FB, fill=INK)
            d.text((x, y + 26 + sh * TIMES - sh - 22), 'true size', font=F, fill=DIM)
            im.paste(Image.fromarray(s), (x, y + 26 + sh * TIMES - sh))
            im.paste(Image.fromarray(s).resize((sw * TIMES, sh * TIMES), Image.NEAREST), (x + sw + 10, y + 26))
            x += cell_w + 26
        y += row_h
    y += 6
    for l in wrap(STATUS, F, body):
        d.text((PAD, y), l, font=F, fill=DIM); y += 23
    im = im.crop((0, 0, width, min(height, y + PAD)))
    return im, f'Dusk Knight - The knight\'s flash at a hit, white as built beside the warm white of addendum 047, LOOK, {wname}, {which} floor of land 1 - {im.width}x{im.height}.jpg'


def words():
    width = 1900
    body = width - 2 * PAD
    lines = [(FT, GOLD, texts['wordsTitle'], 40)]
    for t in texts['intro']:
        for l in wrap(fill(t, FACTS), F, body):
            lines.append((F, INK, l, 23))
        lines.append((F, INK, '', 8))
    for head, rows in texts['foot']:
        lines.append((F, INK, '', 9))
        for l in wrap(head, FB, body):
            lines.append((FB, GOLD, l, 25))
        for t in rows:
            for i, l in enumerate(wrap(fill(t, FACTS), F, body - 24)):
                lines.append((F, INK, ('- ' if i == 0 else '  ') + l, 23))
    lines.append((F, INK, '', 12))
    for l in wrap(STATUS, F, body):
        lines.append((F, DIM, l, 23))
    height = 2 * PAD + sum(l[3] for l in lines)
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    y = PAD
    for f, colour, text, step in lines:
        d.text((PAD, y), text, font=f, fill=colour); y += step
    return im, f'Dusk Knight - The knight\'s flash at a hit in the warm white of addendum 047, LOOK, the words, what was measured and the faults - {im.width}x{im.height}.png'


PROOF = os.path.join(HERE, 'proof')
for old in os.listdir(PROOF):
    if old.startswith('Dusk Knight - The knight\'s flash at a hit') and 'addendum 047' in old:
        _removes_nothing(os.path.join(PROOF, old))
res['pages'] = []
made = [page(wname, px, which) for wname, px in WINDOWS for which in ('the palest', 'the darkest')] + [words()]
for im, name in made:
    path = os.path.join(tmp, 'page' + os.path.splitext(name)[1])
    im.save(path, quality=QUALITY) if name.endswith('.jpg') else im.save(path, optimize=True)
    size = os.path.getsize(path)
    if size >= MOST:
        sys.exit(f'NOT PROVEN: {name} is {size} bytes')
    shutil.move(path, os.path.join(PROOF, name))
    res['pages'].append(dict(file='proof/' + name, bytes=size))
    print(size, name)
json.dump(res, open(os.path.join(PROOF, 'flash-colour-look.json'), 'w'), indent=1)
shutil.rmtree(tmp)
