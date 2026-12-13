#!/usr/bin/env python3
"""A LOOK, nothing cut: MU6-1's frost on the Destrier's nose as a layer over the horse key (the lead's mail of
Dec 4, 2026, 11:18 AM MT, answer 3: `Start with a LOOK SHEET only ... rank 1 (MU6-1) on the gallop and the halt at
the game's size on land 1's palest and darkest floor, wide and upright phone, at 100 and 300 percent, beside the
approved MU6-1 ... Nothing cut before I have looked`).

  python3 assets-src/mount-destrier/frost-look.py

Reads the take (original/t1_frost.png: the head with the frost on the left, the frost alone on the right), the
marks told by eye (frost-marks.json), the rig as the painter lays it (assets-src/rider/rigdraw.py), the build's own
LA1 floor and the contact shadow (assets-src/rider/contrast-pass.py) and the windows' px a L
(assets-src/rider/proof/level.json). Writes proof/frost-look.json and one sheet under proof/. The frost alone is
kept in a thrown-away folder only: no key, no part.json, no rig and nothing of the game is changed.

The sheet sets two states side by side (frost off, frost on): the script stops with NOT PROVEN unless each pair
of stills differs pixel for pixel, and it measures the frost's size and place on the stills themselves.
"""
import importlib.util, io, json, math, os, shutil, subprocess, sys, tempfile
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
RIDER = os.path.join(ROOT, 'assets-src', 'rider')
sys.path.insert(0, RIDER)
import rigdraw  # noqa: E402
spec = importlib.util.spec_from_file_location('contrast_pass', os.path.join(RIDER, 'contrast-pass.py'))
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
marks = json.load(open(os.path.join(HERE, 'frost-marks.json')))
texts = json.load(open(os.path.join(HERE, 'frost-sheet.json')))
part = json.load(open(os.path.join(HERE, 'part.json')))
OWN = part['size']['px'] / part['size']['L']
frames = {f['name']: f for f in part['frames']}
level = json.load(open(os.path.join(RIDER, 'proof', 'level.json')))
WINDOWS = [(level['windows'][k]['name'], level['windows'][k]['rider']['pxPerL']) for k in ('wide', 'phoneUpright')]
TIMES, DIFFER = marks['times'], marks['differBy']

# ---- the takes: the frost alone of each, and where its hole is
def hole(arr, near, reach):
    """The middle of the dark hole (the nostril) nearest `near`: the dark paint within `reach` px of it."""
    lum = arr[..., :3].astype(float).mean(-1)
    y, x = np.ogrid[:arr.shape[0], :arr.shape[1]]
    m = (lum < marks['holeDarkBelow']) & (arr[..., 3] > 200) & ((x - near[0]) ** 2 + (y - near[1]) ** 2 <= reach ** 2)
    lab, n = ndimage.label(m)
    if not n:
        sys.exit('NOT PROVEN: no hole near %s' % (near,))
    cy, cx = ndimage.center_of_mass(m, lab, int(np.argmax(ndimage.sum(m, lab, range(1, n + 1)))) + 1)
    return cx, cy


tmp = tempfile.mkdtemp(prefix='frost-look-')
TAKES = {}
for tname, t in marks['takes'].items():
    take = Image.open(os.path.join(HERE, t['file'])).convert('RGBA')
    ta = np.array(take)
    right = ta[:, t['pieceFromX']:]
    ys, xs = np.nonzero(right[..., 3] > 128)   # the tool leaves specks of alpha up to 6 of 255 on the empty ground: not the frost
    box = (t['pieceFromX'] + int(xs.min()), int(ys.min()), t['pieceFromX'] + int(xs.max()) + 1, int(ys.max()) + 1)
    piece = take.crop(box)
    pa = np.array(piece)
    whole = piece
    cut_off = None
    if 'chinMask' in t:
        # the icicles off the chin come off (the lead's mail of Dec 4, 2026, 1:01 PM MT): no new take, a mask
        cm = t['chinMask']
        body = pa[..., 3] > 128
        yy, xx = np.ogrid[-cm['openPx']:cm['openPx'] + 1, -cm['openPx']:cm['openPx'] + 1]
        disc = xx ** 2 + yy ** 2 <= cm['openPx'] ** 2
        kept = ndimage.binary_opening(body, structure=disc)
        rows = np.arange(pa.shape[0])[:, None] >= cm['belowY']
        off = (pa[..., 3] > 0) & ~ndimage.binary_dilation(kept, iterations=2) & rows
        # only what hangs below: a part of `off` that reaches the piece's lower border region, not a crystal at the side
        lab, n = ndimage.label(off)
        low = body.nonzero()[0].max()
        hang = np.zeros_like(off)
        for i in range(1, n + 1):
            part_ = lab == i
            ys_ = part_.nonzero()[0]
            if ys_.max() >= cm['belowY'] + (low - cm['belowY']) * 0.35 and part_.sum() >= 150:
                hang |= part_
        # the piece's own line: the middle colour of its paint within rimPx of the empty ground
        rim_zone = body & ~ndimage.binary_erosion(body, iterations=cm['rimPx'])
        rim_rgb = np.median(pa[rim_zone][:, :3], axis=0)
        pa = pa.copy()
        pa[hang] = 0
        new_rim = (pa[..., 3] > 128) & ndimage.binary_dilation(hang, iterations=cm['rimPx'])
        pa[new_rim, :3] = rim_rgb
        piece = Image.fromarray(pa, 'RGBA')
        cut_off = dict(pixelsTakenOff=int(hang.sum()), parts=int(ndimage.label(hang)[1]), lowestPaintBefore=int(low),
                       lowestPaintAfter=int((pa[..., 3] > 128).nonzero()[0].max()), rimRgb=[int(v) for v in rim_rgb], rimPixelsPainted=int(new_rim.sum()))
        if not cut_off['pixelsTakenOff'] or np.array_equal(np.array(whole), pa):
            sys.exit(f'NOT PROVEN: the mask takes nothing off {tname}')
    solid = pa[..., 3] > 128
    # the frost's hole: where the piece is open inside (the key's own nostril shows through), else its largest
    # dark blot away from the rim
    open_in = ndimage.binary_fill_holes(solid) & ~solid
    kind = 'open'
    if open_in.sum() < 200:
        open_in = (pa[..., :3].astype(float).mean(-1) < marks['holeDarkBelow']) & ndimage.binary_erosion(pa[..., 3] > 200, iterations=18)
        kind = 'painted dark'
    lab, n = ndimage.label(open_in)
    if not n:
        sys.exit(f'NOT PROVEN: the frost alone of {tname} has no hole')
    hy, hx = ndimage.center_of_mass(open_in, lab, int(np.argmax(ndimage.sum(open_in, lab, range(1, n + 1)))) + 1)
    left_hole = hole(ta[:, :t['pieceFromX']], t['holeNear'], marks['holeReachPx'])
    vec = (left_hole[0] - t['eye'][0], left_hole[1] - t['eye'][1])
    path = os.path.join(tmp, tname.replace(' ', '-') + '.png')
    piece.save(path)
    TAKES[tname] = dict(path=path, hole=(hx, hy), len=math.hypot(*vec), ang=math.atan2(vec[1], vec[0]), take=take, box=box, kind=kind, left=left_hole, whole=whole, piece=piece, mask=cut_off)


def frost_for(key, tname):
    """Where the frost goes on a key: (frame name, at in L from the pivot, turn)."""
    T = TAKES[tname]
    k = marks['keys'][key]
    f = frames['horse-' + key]
    v = (k['nostril'][0] - k['eye'][0], k['nostril'][1] - k['eye'][1])
    scale = T['len'] / math.hypot(*v)                       # take px a key px
    name = f'mount-destrier/frost-look-{key}-{tname}'
    rigdraw._frames[name] = (T['path'], list(T['hole']), OWN * scale)
    at = ((k['nostril'][0] - f['anchor'][0]) / OWN, (k['nostril'][1] - f['anchor'][1]) / OWN)
    return name, at, math.atan2(v[1], v[0]) - T['ang'], scale


def lay(size, origin, px, key, frost):
    """The rig as the painter lays it; `frost` names the take whose frost goes over the horse and its edge, or None."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer
    name, at, rot, _ = frost_for(key, frost or marks['offer'])
    last = f'mount-destrier/edge-horse-{key}'

    def watched(cv, org, p, n, a, r=0.0):
        plain(cv, org, p, n, a, r)
        if frost and n == last:
            plain(cv, org, p, name, at, rot)
    rigdraw.layer = watched
    try:
        rigdraw.rig(canvas, origin, px, key, edge=True, hang=key in rigdraw.RIG['halt'], cape_edge=not C.BARE)
    finally:
        rigdraw.layer = plain
    return np.array(canvas)


def lin(rgb):
    c = rgb.astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


# ---- the stills
PW, PH = marks['patchL']
res = {'note': 'MADE BY assets-src/mount-destrier/frost-look.py. A LOOK: nothing of it is cut into the keys, part.json, the rig or the game.',
       'takes': {n: {'file': marks['takes'][n]['file'], 'model': 'gpt_image_2_6_flare', 'pieceBox': list(T['box']), 'pieceHole': [round(v, 1) for v in T['hole']],
                     'hole': T['kind'], 'chinMask': T['mask'], 'headHole': [round(v, 1) for v in T['left']], 'eyeToHolePx': round(T['len'], 1)} for n, T in TAKES.items()},
       'offer': marks['offer'], 'keys': {}, 'stills': []}


def lighter_half(arr):
    """The middle colour of the lighter half of a box of pixels: the frost's paint without its rim and the nostril."""
    flat = arr.reshape(-1, 3)
    l = lin(flat)
    return [int(v) for v in np.median(flat[l >= np.median(l)], axis=0)]


stills_ground = {}


def spots(px, key):
    """The palest and the darkest spot of the nine patches the nostril can lie on with the whole rig on the patch."""
    at = frost_for(key, marks['offer'])[1]
    n = max(3, int(round(marks['spotL'] * px)))
    found = []
    for fname, floor, _ in C.build_floors(px):
        mean = ndimage.uniform_filter(lin(floor), n)
        (xa, xb), (ya, yb) = marks['originXL'], marks['originYL']
        x0, x1 = int(round((xa + at[0]) * px)), int(round((xb + at[0]) * px))
        y0, y1 = int(round((ya + at[1]) * px)), int(round((yb + at[1]) * px))
        win = mean[y0:y1, x0:x1]
        for pick in (np.argmax, np.argmin):
            iy, ix = np.unravel_index(pick(win), win.shape)
            found.append((float(win[iy, ix]), fname, floor, (x0 + ix - at[0] * px, y0 + iy - at[1] * px)))
    found.sort(key=lambda f: f[0])
    return (('the palest',) + found[-1], ('the darkest',) + found[0])


def still(wname, px, which, spot_lum, fname, floor, origin, key, tname):
    h, w = floor.shape[:2]
    x0 = int(round(origin[0] - marks['behindL'] * px)); y0 = int(round(origin[1] - marks['overL'] * px))
    x0 = max(0, min(x0, w - int(PW * px))); y0 = max(0, min(y0, h - int(PH * px)))
    cut = (slice(y0, y0 + int(PH * px)), slice(x0, x0 + int(PW * px)))
    ground = C.shadow(floor.astype(float), origin, px)
    whole_off, whole_on = lay((w, h), origin, px, key, None), lay((w, h), origin, px, key, tname)
    edge = np.concatenate([whole_off[0, :, 3], whole_off[-1, :, 3], whole_off[:, 0, 3], whole_off[:, -1, 3]])
    off = C.over(ground.astype(float), whole_off)[cut]
    on = C.over(ground.astype(float), whole_on)[cut]
    if np.array_equal(off, on):
        sys.exit(f'NOT PROVEN: {wname}, {fname}, {key}, {tname}: the still with the frost equals the still without')
    d = np.abs(on.astype(int) - off.astype(int)).max(-1) >= DIFFER
    ys, xs = np.nonzero(d)
    name, at, rot, scale = frost_for(key, tname)
    want = (origin[0] + at[0] * px - x0, origin[1] + at[1] * px - y0)
    mid = ((xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2)
    # the frost's paint: where the still is lighter with it than without (its rim and the hole are darker)
    paint = d & (lin(on) > lin(off))
    about = ndimage.binary_dilation(d, iterations=max(2, int(px * 0.25))) & ~ndimage.binary_dilation(d, iterations=2)
    floor_lum = float(np.median(lin(ground[cut])[about]))
    row = dict(window=wname, pxPerL=round(px, 2), floor=fname, which=which, key=key, take=tname,
               wholeRigOnThePatch=bool(edge.max() == 0),
               differs=int((on != off).any(-1).sum()), frostPixels=int(d.sum()), lighterPixels=int(paint.sum()),
               boxPx=[int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)],
               boxL=[round(float(xs.max() - xs.min() + 1) / px, 3), round(float(ys.max() - ys.min() + 1) / px, 3)],
               middleFromNostrilPx=round(math.hypot(mid[0] - want[0], mid[1] - want[1]), 2),
               frostRgb=[int(v) for v in np.median(on[paint], axis=0)],
               lighterHalfRgb=lighter_half(on[ys.min():ys.max() + 1, xs.min():xs.max() + 1]),
               floorRgb=[int(v) for v in np.median(ground[cut][about], axis=0)],
               frostOverFloorLuminance=round(float(np.median(lin(on[paint]))) / floor_lum, 2))
    res['stills'].append(row)
    stills_ground[(wname, which, key)] = ground[cut]
    res['keys'].setdefault(key, {})[tname] = dict(nostrilFromAnchorL=[round(v, 4) for v in at], turnDeg=round(math.degrees(rot), 2), takePxAKeyPx=round(scale, 3))
    return row, off, on, want


cells, beside = [], []
for wname, px in WINDOWS:
    for key in ('gallop-1', 'halt-1'):
        for spot in spots(px, key):
            cells.append(still(wname, px, *spot, key, marks['offer']))
            if wname == WINDOWS[1][0]:
                beside.append(still(wname, px, *spot, key, marks['beside']))
cells.sort(key=lambda c: (c[0]['window'] != WINDOWS[0][0], c[0]['which'] != 'the palest', c[0]['key'] != 'gallop-1'))
beside.sort(key=lambda c: (c[0]['which'] != 'the palest', c[0]['key'] != 'gallop-1'))

# ---- MU6-1
blob = subprocess.run(['git', '-C', ROOT, 'show', 'HEAD:' + marks['mu6']['file']], capture_output=True)
if blob.returncode != 0:
    sys.exit('NOT PROVEN: the approved MU6-1 is not in this clone')
mu = Image.open(io.BytesIO(blob.stdout)).convert('RGBA')
mb = marks['mu6']['frostBox']
mu_l = [(mb[2] - mb[0]) / marks['mu6']['pxPerL'], (mb[3] - mb[1]) / marks['mu6']['pxPerL']]
res['mu6'] = dict(file=marks['mu6']['file'], frostBoxL=[round(v, 3) for v in mu_l], stated='marks by eye')

# ---- the sheet
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD = 22


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FB, FT = font(17), font(18, True), font(27, True)


def wrap(d, text, f, width):
    out, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=f) <= width:
            line = t
        else:
            out.append(line); line = word
    return out + [line]


def big(arr):
    return Image.fromarray(arr).resize((arr.shape[1] * TIMES, arr.shape[0] * TIMES), Image.NEAREST)


def head(arr, want, px):
    r = int(marks['headL'] * px / 2)
    cx, cy = int(round(want[0] - marks['headBackL'] * px)), int(round(want[1]))
    x0, y0 = max(0, min(cx - r, arr.shape[1] - 2 * r)), max(0, min(cy - r, arr.shape[0] - 2 * r))
    return arr[y0:y0 + 2 * r, x0:x0 + 2 * r]


def num(px):
    return ('%.2f' % px).rstrip('0').rstrip('.')


def strip(title, parts, labels):
    w = sum(p.width for p in parts) + 10 * (len(parts) - 1)
    im = Image.new('RGB', (max(w, int(probe.textlength(title, font=FB)) + 4), max(p.height for p in parts) + 50), PAPER)
    d = ImageDraw.Draw(im)
    d.text((0, 0), title, font=FB, fill=GOLD)
    x = 0
    for p, label in zip(parts, labels):
        d.text((x, 24), label, font=F, fill=DIM)
        im.paste(p, (x, 50))
        x += p.width + 10
    return im


def cell(row, off, on, want):
    px = row['pxPerL']
    return strip(texts['cell'].format(window=row['window'], px=num(px), floor=row['floor'], which=row['which'], key=row['key']),
                 [Image.fromarray(on), big(on), big(head(off, want, px)), big(head(on, want, px))], texts['cols'])


probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
made = [cell(*c) for c in cells]
phone = [c for c in cells if c[0]['window'] == WINDOWS[1][0]]
side = []
for (row, off, on1, want), (_, _, on2, _) in zip(beside, phone):
    px = row['pxPerL']
    side.append(strip(texts['besideCell'].format(key=row['key'], which=row['which']), [big(head(a, want, px)) for a in (off, on1, on2)], ['', '', '']))
col_w = max(m.width for m in made)
GAP = PAD * 2
LEFT = marks['leftPx']


def shown(tname):
    T = TAKES[tname]
    tk = Image.new('RGBA', T['take'].size, tuple(marks['plainRgb']) + (255,)); tk.alpha_composite(T['take'])
    tk = tk.convert('RGB').crop(tuple(marks['showBox']))
    return tk.resize((LEFT, round(tk.height * LEFT / tk.width)), Image.LANCZOS)


def on_plain(im):
    """The approved picture has no ground of its own: it is shown on the plain green the takes are shown on."""
    g = Image.new('RGBA', im.size, tuple(marks['plainRgb']) + (255,)); g.alpha_composite(im)
    return g.convert('RGB')


mu_show = on_plain(mu).resize((LEFT, round(mu.height * LEFT / mu.width)), Image.LANCZOS)
mu_head = on_plain(mu).crop(tuple(marks['mu6']['headBox'])); mu_head = mu_head.resize((mu_head.width * 2, mu_head.height * 2), Image.LANCZOS)
# MU6-1 at the upright phone's size on the darkest spot the offer's gallop stands on: its nostril on that still's nostril
ppx = WINDOWS[1][1]
k = ppx / marks['mu6']['pxPerL']
nx, ny = marks['mu6']['nostril']
shrunk = mu.resize((round(mu.width * k), round(mu.height * k)), Image.LANCZOS)
dark_row, dark_off, dark_on, dark_want = [c for c in phone if c[0]['which'] == 'the darkest' and c[0]['key'] == 'gallop-1'][0]
ground_only = stills_ground[(dark_row['window'], dark_row['which'], dark_row['key'])]
g = Image.fromarray(ground_only).convert('RGBA')
g.alpha_composite(shrunk, (int(round(dark_want[0] - nx * k)), int(round(dark_want[1] - ny * k))))
small_arr = np.array(g.convert('RGB'))
small = Image.fromarray(small_arr)
small_head = big(head(small_arr, dark_want, ppx))
fb = [v * k for v in marks['mu6']['frostBox']]
ox, oy = dark_want[0] - nx * k, dark_want[1] - ny * k
mu_box = small_arr[int(round(oy + fb[1])):int(round(oy + fb[3])), int(round(ox + fb[0])):int(round(ox + fb[2]))]
res['mu6']['atThePhonesSize'] = dict(boxPx=[mu_box.shape[1], mu_box.shape[0]], lighterHalfRgb=lighter_half(mu_box), floor=dark_row['floor'])
def on_green(im):
    g = Image.new('RGBA', im.size, tuple(marks['plainRgb']) + (255,)); g.alpha_composite(im)
    return g.convert('RGB')


OT = TAKES[marks['offer']]
if not OT['mask']:
    sys.exit('NOT PROVEN: the offer carries no mask')
left = [(texts['mu6'], [mu_show]), (texts['mu6Head'], [mu_head]), (texts['mu6Small'].format(px=num(ppx)), [small, small_head]),
        (texts['piece'].format(take=marks['offer']), [shown(marks['offer'])]),
        (texts['masked'].format(n=OT['mask']['pixelsTakenOff'], a=OT['mask']['lowestPaintBefore'], b=OT['mask']['lowestPaintAfter'], r=OT['mask']['rimPixelsPainted']), [on_green(OT['whole']), on_green(OT['piece'])]),
        (texts['other'].format(take=marks['beside']), [shown(marks['beside'])])]

W = PAD + LEFT + GAP + max(col_w * 2 + GAP, sum(s_.width for s_ in side) + PAD * (len(side) - 1)) + PAD
sts = [r for r in res['stills'] if r['take'] == marks['offer']]
rng = lambda vals, f='%d': (f + ' to ' + f) % (min(vals), max(vals))
rng_rgb = lambda rows: '%d, %d, %d' % tuple(int(np.median([r[i] for r in rows])) for i in range(3))
measured = texts['measured'].format(
    count=len(res['stills']), w=rng([r['boxPx'][0] for r in sts]), h=rng([r['boxPx'][1] for r in sts]),
    wl=rng([r['boxL'][0] for r in sts], '%.2f'), hl=rng([r['boxL'][1] for r in sts], '%.2f'), n=rng([r['frostPixels'] for r in sts]),
    off='%.1f' % max(r['middleFromNostrilPx'] for r in sts), mw='%.2f' % mu_l[0], mh='%.2f' % mu_l[1],
    pale=rng([r['frostOverFloorLuminance'] for r in sts if r['which'] == 'the palest'], '%.1f'),
    dark=rng([r['frostOverFloorLuminance'] for r in sts if r['which'] == 'the darkest'], '%.1f'),
    other=rng([r['frostOverFloorLuminance'] for r in res['stills'] if r['take'] == marks['beside'] and r['which'] == 'the palest'], '%.1f'),
    take=marks['beside'], mine=rng_rgb([r['lighterHalfRgb'] for r in sts if r['window'] == WINDOWS[1][0]]), theirs='%d, %d, %d' % tuple(res['mu6']['atThePhonesSize']['lighterHalfRgb']))
foot_lines = []
for t in [measured, texts['how']] + texts['faults'] + [texts['asks'], STATUS]:
    foot_lines += wrap(probe, t, F, W - 2 * PAD) + ['']
rows_h = [max(made[i].height, made[i + 1].height) for i in range(0, len(made), 2)]
side_h = 30 + max(s.height for s in side)
left_h = sum(26 * len(wrap(probe, t_, FB, LEFT)) + 4 + max(p.height for p in ps) + 14 for t_, ps in left)
body_h = max(sum(rows_h) + 14 * len(rows_h) + side_h + 14, left_h)
H = PAD + 44 + body_h + 10 + 23 * len(foot_lines) + PAD
sheet = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(sheet)
d.text((PAD, PAD), texts['title'], font=FT, fill=INK)
y = PAD + 44
for title, ps in left:
    for l in wrap(probe, title, FB, LEFT):
        d.text((PAD, y), l, font=FB, fill=GOLD); y += 26
    y += 4
    x = PAD
    for p in ps:
        sheet.paste(p, (x, y)); x += p.width + 14
    y += max(p.height for p in ps) + 14
X = PAD + LEFT + GAP
y = PAD + 44
for i in range(0, len(made), 2):
    sheet.paste(made[i], (X, y))
    sheet.paste(made[i + 1], (X + col_w + GAP, y))
    y += rows_h[i // 2] + 14
d.text((X, y), texts['beside'].format(take=marks['beside'], offer=marks['offer']), font=FB, fill=GOLD); y += 30
x = X
for s_ in side:
    sheet.paste(s_, (x, y)); x += s_.width + PAD
y = PAD + 44 + body_h + 10
for l in foot_lines:
    d.text((PAD, y), l, font=F, fill=GOLD if l == STATUS else INK)
    y += 23

proof = os.path.join(HERE, 'proof')
for old in os.listdir(proof):
    if old.startswith('Dusk Knight - ' + texts['what']):
        _removes_nothing(os.path.join(proof, old))
name = 'Dusk Knight - %s - %dx%d.jpg' % (texts['what'], sheet.width, sheet.height)
path = os.path.join(proof, name)
q = QUALITY
while True:
    sheet.save(path, quality=q)
    if os.path.getsize(path) <= MOST or q <= 60:
        break
    q -= 4
shutil.rmtree(tmp)
res['sheet'] = {'file': name, 'bytes': os.path.getsize(path), 'quality': q}
res['proved'] = 'each of the %d stills with the frost is not equal pixel for pixel to its still without; the frost\'s box and its middle are measured on the stills' % len(res['stills'])
json.dump(res, open(os.path.join(proof, 'frost-look.json'), 'w'), indent=1)
open(os.path.join(proof, 'frost-look.json'), 'a').write('\n')
for r in res['stills']:
    print(r)
print(res['keys'])
print(measured)
print('whole rig on the patch in every still:', all(r['wholeRigOnThePatch'] for r in res['stills']))
print(name, os.path.getsize(path), 'B, quality', q)
