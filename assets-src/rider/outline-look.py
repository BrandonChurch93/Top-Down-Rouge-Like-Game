#!/usr/bin/env python3
"""A LOOK for Brandon's eye, nothing built: the knight's outline three ways (the lead's mail of Dec 4, 2026,
2:25 PM MT, on Brandon's words of 2:20 PM MT: `I wonder if the characters would look better with a black outline
instead of a white one?`).

  python3 assets-src/rider/outline-look.py measure     the plan's measure in each column -> proof/outline-measure.json
  python3 assets-src/rider/outline-look.py             the sheet -> proof/Dusk Knight - The outline ... .jpg, proof/outline-look.json

A DEV LEVER ALONE: the rig's layers are laid as the painter lays them (rigdraw.py, the order and joins of
src/world/rider/index.ts); only the edge frames are taken apart in a thrown-away folder into their dark ink and
their pale ink (assets-src/rider/build-rig.py, `edge_of`, lays the two in one frame) and put together again with
the pale ink whole (column 1: the frame as it stands, untouched), not at all (column 2) or at a third (column 3).
No key, no edge frame, no part.json, no rig and nothing of the game is changed.

The hit's row is drawn by this script after the code's own lines (the ring of each layer's `flash-` frame, the
widths of `hurtWidth`, the white shape while `flash_hit_pulse_s` runs): it is no still of the running game.

No number of the game is typed: the edge's and the shadow's sizes and colours come by name from
src/world/bodies/plan-lines.json, the times from src/data, the ring's count of lays is read out of index.ts.

The sheet sets three states side by side: the script stops with NOT PROVEN unless the three stills of every cell
differ pixel for pixel from each other, and it reads the third of column 3 back from the drawn stills.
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

PROOF = os.path.join(HERE, 'proof')
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
THIRD = 1 / 3                                   # the lead's order, column 3: `THE PALE LINE AT A THIRD of its strength`
MODES = [('pair', 1.0), ('dark', 0.0), ('third', THIRD)]
HEADS = {'pair': '1. AS BUILT: the dark edge and the pale line',
         'dark': '2. THE DARK EDGE ALONE: no pale line, the painting shows up to the dark edge',
         'third': '3. THE DARK EDGE WITH THE PALE LINE AT A THIRD of its strength'}
RIG = rigdraw.RIG
MOUNT, KNIGHT = 'mount-destrier', 'rider'
DARK, PALE = C.rgb('edge_dark_rgb'), C.rgb('edge_ivory_rgb')
level = json.load(open(os.path.join(PROOF, 'level.json')))
WINDOWS = [(level['windows'][k]['name'], level['windows'][k]['rider']['pxPerL']) for k in ('wide', 'phoneUpright')]

# ---- the lever: each edge frame with its pale ink whole, gone or at a third; each flash frame in the hurt's two colours
tmp = tempfile.mkdtemp(prefix='outline-look-')
for name in sorted(rigdraw._frames):
    path, anchor, own = rigdraw._frames[name]
    part, key = name.split('/')
    if key.startswith('edge-'):
        a = np.array(Image.open(path).convert('RGBA')).astype(float)
        al = a[..., 3] / 255
        t = np.clip(((a[..., :3] - DARK) / (PALE - DARK)).mean(-1), 0, 1)      # the share of the pixel's ink that is pale
        for mode, s in MODES[1:]:
            kd, kp = al * (1 - t), al * t * s
            tot = kd + kp
            out = np.zeros(a.shape, np.uint8)
            out[..., :3] = np.round((DARK * kd[..., None] + PALE * kp[..., None]) / np.maximum(tot, 1e-9)[..., None])
            out[..., 3] = np.round(tot * 255)
            out[out[..., 3] == 0] = 0
            p = os.path.join(tmp, f'{part}-{key}-{mode}.png')
            Image.fromarray(out, 'RGBA').save(p)
            rigdraw._frames[f'{name}@{mode}'] = (p, anchor, own)
    if key.startswith('flash-'):
        a = np.array(Image.open(path).convert('RGBA'))
        for tint, colour in (('dark', DARK), ('pale', PALE)):
            out = a.copy()
            out[..., :3] = np.where(a[..., 3:4] > 0, np.uint8(colour), 0)
            p = os.path.join(tmp, f'{part}-{key}-{tint}.png')
            Image.fromarray(out, 'RGBA').save(p)
            rigdraw._frames[f'{name}@{tint}'] = (p, anchor, own)

PLAIN = rigdraw.layer


def use(mode):
    def swap(cv, org, p, name, at, rot=0.0):
        PLAIN(cv, org, p, name + ('@' + mode if '/edge-' in name and mode != 'pair' else ''), at, rot)
    rigdraw.layer = swap


# ---- the hit, by the code's own lines
SRC = open(os.path.join(ROOT, 'src/world/rider/index.ts'), encoding='utf8').read()
m_ = re.search(r'const RING_LAYS = (\d+);', SRC)
if not m_ or "ring(h.fromL + pose.hurt + h.rimL, h.dark, 1);\n      ring(h.fromL + pose.hurt, h.pale, 1);" not in SRC \
        or 'return h.leastL + (h.peakL - h.leastL) * left * left;' not in SRC \
        or "peakL: lineNumber('edge_dark_L') + lineNumber('edge_dark_L') + lineNumber('edge_ivory_L')," not in SRC:
    sys.exit('NOT PROVEN: the hurt outline of src/world/rider/index.ts no longer reads as this script draws it')
RING_LAYS = int(m_.group(1))
v = C.value
HURT = dict(fromL=v('edge_dark_L') - v('edge_dark_inside_L'), leastL=v('edge_dark_L'), peakL=v('edge_dark_L') * 2 + v('edge_ivory_L'), rimL=v('edge_ivory_L'))
HZ = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
SAFETY = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['safety_after_hit_s']['value'] * HZ
FLASH = round(json.load(open(os.path.join(ROOT, 'src/data/views.json')))['prose']['flash_hit_pulse_s']['value'] * HZ)


def hurt_width(tick):
    left = (SAFETY - tick) / SAFETY
    return HURT['leastL'] + (HURT['peakL'] - HURT['leastL']) * left * left


def draw(size, origin, px, key, mode, tick=None):
    """The rig as rigdraw.rig lays it, the edge by the lever; with `tick` (ticks since a hit) the hurt's outline
    under it and, while the pulse runs, the white shape over it, as src/world/rider/index.ts lays them."""
    use(mode)
    try:
        canvas = Image.new('RGBA', size, (0, 0, 0, 0))
        st = RIG['states'][key]
        halted = key in RIG['halt']
        seat = (st['seat'][0], st['seat'][1] - st['rise'])
        c, s = math.cos(st['lean']), math.sin(st['lean'])
        cx, cy = RIG['collar']
        collar = (seat[0] + cx * c - cy * s, seat[1] + cx * s + cy * c)
        layers = [(MOUNT, RIG['tail'][0], st['dock'], 0.0, True), (MOUNT, f'horse-{key}', (0, 0), 0.0, True),
                  (MOUNT, RIG['mane'][0], st['poll'], st['maneRot'], True),
                  (KNIGHT, RIG['capeHang' if halted else 'cape'][0], collar, 0.0, not C.BARE), (KNIGHT, 'knight', seat, st['lean'], True)]
        if tick is not None:
            w = hurt_width(tick)
            for tint, far in (('dark', HURT['fromL'] + w + HURT['rimL']), ('pale', HURT['fromL'] + w)):
                for part, k, at, rot, _ in layers:
                    for i in range(RING_LAYS):
                        a = i / RING_LAYS * 2 * math.pi
                        PLAIN(canvas, origin, px, f'{part}/flash-{k}@{tint}', (at[0] + math.cos(a) * far, at[1] + math.sin(a) * far), rot)
        for part, k, at, rot, edged in layers:
            rigdraw.layer(canvas, origin, px, f'{part}/{k}', at, rot)
            if edged:
                rigdraw.layer(canvas, origin, px, f'{part}/edge-{k}', at, rot)
        if tick is not None and tick < FLASH:
            for part, k, at, rot, _ in layers:
                PLAIN(canvas, origin, px, f'{part}/flash-{k}', at, rot)
        return np.array(canvas)
    finally:
        rigdraw.layer = PLAIN


def lin(rgb):
    return C.luminance(rgb)


def two_floors(px):
    """The palest and the darkest of the nine patches of the build's LA1 floor, by the floor about the rig."""
    floors = C.build_floors(px)
    def about(f):
        name, floor, origin = f
        art = draw((floor.shape[1], floor.shape[0]), origin, px, RIG['gallop'][0], 'pair')
        near = ndimage.binary_dilation(art[..., 3] > 0, iterations=max(2, int(px * 0.3)))
        return float(lin(floor)[near].mean())
    ranked = sorted(floors, key=about)
    return ('the palest', ranked[-1]), ('the darkest', ranked[0])


def named(px, names):
    """The patches of those names at `px` a L: the two floors are picked once, at the wide window's size."""
    by = {f[0]: f for f in C.build_floors(px)}
    return tuple((which, by[n]) for which, n in zip(('the palest', 'the darkest'), names))


PICKED = [f[0] for _, f in two_floors(WINDOWS[0][1])]


# ================= the plan's measure in each column
MEASURE = os.path.join(PROOF, 'outline-measure.json')
if len(sys.argv) > 1 and sys.argv[1] == 'measure':
    height_l = C.rig_height_l()
    px = C.RIG_PX / height_l
    floors = C.build_floors(px)
    (_, pale_f), (_, dark_f) = named(px, PICKED)
    keys = RIG['gallop'] + RIG['halt']
    out = dict(note='MADE BY assets-src/rider/outline-look.py measure. The plan\'s measure of the rider\'s edge (the procedure of contrast-pass.py, unchanged) with the edge by the lever of the outline look. Reported, no gate; nothing of it is built.',
               plan=C.PLAN_AT, passAtLeast=C.PASS, percentile=C.PCT, reachPx=C.REACH, rigHeightPx=C.RIG_PX, pxPerL=round(px, 2),
               palest=pale_f[0], darkest=dark_f[0], madeFrom=C.rig_stamp(), columns={})
    for mode, _s in MODES:
        use(mode)
        rows, loose = {}, {}
        for name, floor, origin in floors:
            size = (floor.shape[1], floor.shape[0])
            per, per2 = {}, {}
            for key in keys:
                art = C.lay(size, origin, px, key, False)[0]
                inked, cover = C.lay(size, origin, px, key, True)
                per[key] = round(C.score(floor.astype(float), art, inked, cover, origin, px)[1], 2)
                if mode == 'third':
                    # beside the procedure: the faint pale line let count as ink (the procedure counts a pixel as
                    # ink where half or more of it is the edge's; a line at a third is under that everywhere)
                    per2[key] = round(C.score(floor.astype(float), art, inked, np.where(cover >= THIRD * 0.75, 1.0, 0.0), origin, px)[1], 2)
            worst = min(per, key=per.get)
            rows[name] = dict(worstKey=worst, tenth=per[worst], passes=per[worst] >= C.PASS)
            if per2:
                w2 = min(per2, key=per2.get)
                loose[name] = dict(worstKey=w2, tenth=per2[w2], passes=per2[w2] >= C.PASS)
            print(mode, name, rows[name], loose.get(name, ''), flush=True)
        col = dict(patches=rows, passing=sum(r['passes'] for r in rows.values()), of=len(rows), least=min(r['tenth'] for r in rows.values()))
        if loose:
            col['ifTheFaintLineCountsAsInk'] = dict(patches=loose, passing=sum(r['passes'] for r in loose.values()), of=len(loose), least=min(r['tenth'] for r in loose.values()))
        out['columns'][mode] = col
    rigdraw.layer = PLAIN
    json.dump(out, open(MEASURE, 'w'), indent=1)
    open(MEASURE, 'a').write('\n')
    shutil.rmtree(tmp)
    sys.exit(0)

# ================= the stills
res = dict(note='MADE BY assets-src/rider/outline-look.py. A LOOK: a dev lever alone; nothing of it is built, the game is as in column 1.',
           third=round(THIRD, 4), ringLays=RING_LAYS, flashTicks=FLASH, safetyTicks=SAFETY, cells=[], covered={})


def cell(wname, px, which, floor_t, key, tick=None, cut_l=None):
    fname, floor, origin = floor_t
    size = (floor.shape[1], floor.shape[0])
    ground = C.shadow(floor.astype(float), origin, px)
    stills, arts = {}, {}
    for mode, _s in MODES:
        arts[mode] = draw(size, origin, px, key, mode, tick)
        stills[mode] = C.over(ground.astype(float), arts[mode])
    a = arts['pair']
    border = np.concatenate([a[0, :, 3], a[-1, :, 3], a[:, 0, 3], a[:, -1, 3]])
    if border.max() != 0:
        sys.exit(f'NOT PROVEN: {wname}, {fname}, {key}: the rig does not lie whole on the patch')
    row = dict(window=wname, pxPerL=round(px, 2), floor=fname, which=which, key=key, tick=tick)
    if tick is None or tick >= FLASH:
        for x, y in (('pair', 'dark'), ('pair', 'third'), ('dark', 'third')):
            if np.array_equal(stills[x], stills[y]):
                sys.exit(f'NOT PROVEN: {wname}, {fname}, {key}, tick {tick}: the still of {x} equals the still of {y}')
        d12 = stills['pair'].astype(float) - stills['dark'].astype(float)
        d32 = stills['third'].astype(float) - stills['dark'].astype(float)
        moved = np.abs(d12).max(-1) > 0
        row['pixelsThatDifferBy32OrMore'] = int((np.abs(d12).max(-1) >= 32).sum())
        back = float(np.abs(d32).sum() / np.abs(d12).sum())
        if not THIRD * 0.85 <= back <= THIRD * 1.15:
            sys.exit(f'NOT PROVEN: {wname}, {fname}, {key}: the pale line of column 3 reads back as {back:.3f} of column 1\'s, not a third')
        row.update(pixelsThatDifferPairAndDark=int(moved.sum()), pixelsThatDifferPairAndThird=int((stills['pair'] != stills['third']).any(-1).sum()),
                   pixelsThatDifferDarkAndThird=int((stills['dark'] != stills['third']).any(-1).sum()), paleLineOfThirdOverPaleLineOfPair=round(back, 3))
    else:
        gap = np.abs(stills['pair'].astype(int) - stills['dark'].astype(int)).max(-1)
        row.update(pixelsThatDifferPairAndDark=int((gap > 0).sum()), pixelsThatDifferBy32OrMore=int((gap >= 32).sum()), pixelsOfTheStill=int(gap.size))
    res['cells'].append(row)
    if cut_l:
        x0, x1 = int(round(origin[0] - cut_l[0] * px)), int(round(origin[0] + cut_l[1] * px))
        stills = {k: s[:, x0:x1] for k, s in stills.items()}
    return row, stills


def covered(px, key, floor_t):
    """How much of the painting each column's standing edge covers at `px` a L: the painting is the rig inside the
    plan's contour; the ink still seen is counted as contrast-pass.py counts it."""
    fname, floor, origin = floor_t
    size = (floor.shape[1], floor.shape[0])
    art = C.lay(size, origin, px, key, False)[0]
    inside = art[..., 3] >= C.value('edge_contour_alpha_pct') / 100 * 255
    cov = {}
    for mode, _s in MODES:
        use(mode)
        cov[mode] = C.lay(size, origin, px, key, True)[1]
    rigdraw.layer = PLAIN
    dark_in = float(cov['dark'][inside].sum())
    pale_in = float(np.clip(cov['pair'] - cov['dark'], 0, 1)[inside].sum())
    n = int(inside.sum())
    return dict(paintingPx=n, darkEdgePx=round(dark_in, 1), paleLinePx=round(pale_in, 1),
                pair=dict(px=round(dark_in + pale_in, 1), pct=round((dark_in + pale_in) / n * 100, 1)),
                dark=dict(px=round(dark_in, 1), pct=round(dark_in / n * 100, 1)),
                third=dict(px=round(dark_in + pale_in * THIRD, 1), pct=round((dark_in + pale_in * THIRD) / n * 100, 1),
                           note='the pale line lies on the same pixels as in column 1, each at a third'))


GALLOP, HALT = RIG['gallop'][0], RIG['halt'][0]
spots = {wname: named(px, PICKED) for wname, px in WINDOWS}
(wide_name, wide_px), (phone_name, phone_px) = WINDOWS
rows = []
for i, which in enumerate(('the palest', 'the darkest')):
    for key, word in ((GALLOP, 'in the gallop'), (HALT, 'at the halt')):
        fw, fp = spots[wide_name][i][1], spots[phone_name][i][1]
        if fw[0] != fp[0]:
            sys.exit('NOT PROVEN: the two windows do not pick the same patch')
        rows.append((which, word, fw[0], cell(wide_name, wide_px, which, fw, key), cell(phone_name, phone_px, which, fp, key)))
CUT = (1.3, 1.3)
hits = [cell(wide_name, wide_px, which, spots[wide_name][i][1], GALLOP, FLASH, CUT) for i, which in enumerate(('the palest', 'the darkest'))]
flash = cell(wide_name, wide_px, 'the darkest', spots[wide_name][1][1], GALLOP, 0)
for key in (GALLOP, HALT):
    res['covered'][key] = covered(wide_px, key, spots[wide_name][0][1])

if not os.path.exists(MEASURE):
    sys.exit('NOT PROVEN: run `outline-look.py measure` first')
meas = json.load(open(MEASURE))
if meas['madeFrom'] != C.rig_stamp():
    sys.exit('NOT PROVEN: proof/outline-measure.json was measured on another rig')
if [meas['palest'], meas['darkest']] != PICKED:
    sys.exit('NOT PROVEN: proof/outline-measure.json names other floors than the sheet shows')

# ================= the sheet
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD, GAP, TIMES = 22, 10, 3


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FB, FT, FH, FF = font(17), font(21, True), font(32, True), font(24, True), font(21)
LINE = 28
probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))


def wrap(text, f, width):
    out, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if probe.textlength(t, font=f) <= width:
            line = t
        else:
            out.append(line); line = word
    return out + [line]


def big(arr):
    return Image.fromarray(arr).resize((arr.shape[1] * TIMES, arr.shape[0] * TIMES), Image.NEAREST)


def strip(parts, labels):
    w = sum(p.width for p in parts) + GAP * (len(parts) - 1)
    im = Image.new('RGB', (w, max(p.height for p in parts) + 26), PAPER)
    d = ImageDraw.Draw(im)
    x = 0
    for p, label in zip(parts, labels):
        while d.textlength(label, font=F) > p.width and ',' in label:
            label = label.rsplit(',', 1)[0]
        d.text((x, 0), label, font=F, fill=DIM)
        im.paste(p, (x, 26))
        x += p.width + GAP
    return im


num = lambda px: ('%.2f' % px).rstrip('0').rstrip('.')
bands = []          # (title, [strip of column 1, 2, 3])
for which, word, fname, (rw, sw), (rp, sp) in rows:
    title = f'ON {which.upper()} PLACE of land 1\'s painted floor ({fname}): the knight {word}'
    bands.append((title, [strip([Image.fromarray(sw[m]), big(sw[m]), Image.fromarray(sp[m])],
                                [f'{wide_name}, 100 %', f'the same picture at {TIMES}00 percent', f'{phone_name}, 100 %, {num(phone_px)} px a L']) for m, _ in MODES]))
title = (f'THE TICK OF A HIT, the gallop, {wide_name}, at {TIMES}00 percent: the first tick after the white shape of the hit ends (tick {FLASH} after the hit), '
         'the hurt outline near its widest. The hurt outline itself is the same in every column.')
bands.append((title, [strip([big(hits[0][1][m]), big(hits[1][1][m])], ['on the palest place', 'on the darkest place']) for m, _ in MODES]))
col_w = max(s.width for _, ss in bands for s in ss)
W = PAD + 3 * col_w + 2 * PAD * 2 + PAD

cg, ch = res['covered'][GALLOP], res['covered'][HALT]
mc = meas['columns']
def two(mode, extra=None):
    c = mc[mode] if extra is None else mc[mode][extra]
    return '%.2f to 1 on the palest floor (%s), %.2f to 1 on the darkest (%s); %d of %d floors at the line, the least %.2f to 1' % (
        c['patches'][meas['palest']]['tenth'], meas['palest'], c['patches'][meas['darkest']]['tenth'], meas['darkest'], c['passing'], c['of'], c['least'])
diff = [r for r in res['cells'] if r['tick'] is None]
lines = [
    'WHAT THIS IS. Brandon asked on Dec 4, 2026 whether the characters would look better with a black outline instead of a white one. The knight wears two lines today: a dark edge '
    'on the outside and, just inside it, a pale line that lies on the first pixels of the painting itself. Column 1 is the game as it is. Column 2 leaves the pale line out, so the painting '
    'runs up to the dark edge. Column 3 keeps the pale line but faint, at a third. NOTHING OF COLUMNS 2 AND 3 IS BUILT: they are made by the sheet\'s own script from the game\'s own layers, '
    'laid in the game\'s order on the build\'s land 1 floor with the knight\'s ground shadow; they are not stills of the running game. No new painting, no new take.',
    f'MEASURED, the plan\'s own measure of the rider\'s edge ({meas["plan"]}: the 10th percentile of the contour\'s contrast on the worst pose, the line {meas["passAtLeast"]} to 1, the rig {meas["rigHeightPx"]:.0f} px tall; '
    'reported, no gate). ' + f'Column 1: {two("pair")}. Column 2: {two("dark")}. Column 3 by the procedure as it stands: {two("third")} (the procedure counts a pixel as ink only where half or more of it is the edge\'s, '
    f'so a line at a third is not counted); column 3 if the faint line is let count as ink: {two("third", "ifTheFaintLineCountsAsInk")}.',
    f'MEASURED, how much of the painting the standing outline covers at the {wide_name}\'s size ({num(wide_px)} px a L). The gallop: the painting is {cg["paintingPx"]} px; column 1 covers {cg["pair"]["px"]:.0f} px of it ({cg["pair"]["pct"]} percent: '
    f'{cg["darkEdgePx"]:.0f} by the dark edge\'s inner half, {cg["paleLinePx"]:.0f} by the pale line); column 2 covers {cg["dark"]["px"]:.0f} px ({cg["dark"]["pct"]} percent); column 3 the same pixels as column 1, the pale ones at a third '
    f'(as much as {cg["third"]["px"]:.0f} px, {cg["third"]["pct"]} percent). The halt: {ch["paintingPx"]} px; {ch["pair"]["px"]:.0f} px ({ch["pair"]["pct"]} percent); {ch["dark"]["px"]:.0f} px ({ch["dark"]["pct"]} percent); as much as {ch["third"]["px"]:.0f} px ({ch["third"]["pct"]} percent).',
    f'MEASURED on the stills themselves: in each of the {len(diff) + len(hits)} cells the three columns\' stills are not equal pixel for pixel, any two of them '
    f'(column 1 against column 2: {min(r["pixelsThatDifferPairAndDark"] for r in diff)} to {max(r["pixelsThatDifferPairAndDark"] for r in diff)} pixels differ); the pale line of column 3 reads back from the drawn stills as '
    f'{min(r["paleLineOfThirdOverPaleLineOfPair"] for r in res["cells"] if "paleLineOfThirdOverPaleLineOfPair" in r):.2f} to {max(r["paleLineOfThirdOverPaleLineOfPair"] for r in res["cells"] if "paleLineOfThirdOverPaleLineOfPair" in r):.2f} of column 1\'s. '
    f'On the {FLASH} ticks of the white shape itself (not shown) the white shape lies over the pale line and the columns come close: on the darkest place {flash[0]["pixelsThatDifferBy32OrMore"]} pixels differ '
    f'between columns 1 and 2 by 32 of 255 or more, against {[r for r in res["cells"] if r["tick"] == FLASH and r["which"] == "the darkest"][0]["pixelsThatDifferBy32OrMore"]} on the tick shown.',
]
texts = json.load(open(os.path.join(HERE, 'outline-sheet.json')))
lines += texts['faults'] + [STATUS]
foot = []
for t in lines:
    foot += wrap(t, FF, W - 2 * PAD) + ['']
head_h = 2 * 30 + 8
H = PAD + 50 + head_h + sum(sum(32 for _ in wrap(t_, FB, W - 2 * PAD)) + max(s.height for s in ss) + 16 for t_, ss in bands) + 10 + LINE * len(foot) + PAD
sheet = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(sheet)
d.text((PAD, PAD), 'The outline: three ways to look at it. Nothing of this is built; the game is as in column 1.', font=FT, fill=INK)
y = PAD + 50
xs = [PAD + i * (col_w + 2 * PAD) for i in range(3)]
for x, (mode, _s) in zip(xs, MODES):
    for j, l in enumerate(wrap(HEADS[mode], FH, col_w)):
        d.text((x, y + j * 30), l, font=FH, fill=GOLD)
y += head_h
for title, ss in bands:
    for l in wrap(title, FB, W - 2 * PAD):
        d.text((PAD, y), l, font=FB, fill=INK); y += 32
    for x, s in zip(xs, ss):
        sheet.paste(s, (x, y))
    y += max(s.height for s in ss) + 16
y += 10
for l in foot:
    d.text((PAD, y), l, font=FF, fill=GOLD if l == STATUS else INK)
    y += LINE

what = 'The outline three ways, the knight on the palest and the darkest floor of land 1, a LOOK, nothing built'
for old in os.listdir(PROOF):
    if old.startswith('Dusk Knight - ' + what):
        _removes_nothing(os.path.join(PROOF, old))
name = 'Dusk Knight - %s - %dx%d.jpg' % (what, sheet.width, sheet.height)
path = os.path.join(PROOF, name)
q = QUALITY
while True:
    sheet.save(path, quality=q)
    if os.path.getsize(path) <= MOST or q <= 60:
        break
    q -= 4
shutil.rmtree(tmp)
res['measure'] = 'proof/outline-measure.json'
res['sheet'] = {'file': name, 'bytes': os.path.getsize(path), 'quality': q}
res['proved'] = 'in every cell the three stills differ pixel for pixel, any two of them; the third of column 3 is read back from the drawn stills'
json.dump(res, open(os.path.join(PROOF, 'outline-look.json'), 'w'), indent=1)
open(os.path.join(PROOF, 'outline-look.json'), 'a').write('\n')
for l in lines[1:4]:
    print(l)
print(name, os.path.getsize(path), 'B, quality', q)
