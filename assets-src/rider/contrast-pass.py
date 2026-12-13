#!/usr/bin/env python3
"""The pass number of the rider's edge (game-plan/BALANCE-feel.md, the bullet `Pass number` of the section
`Mounted rider edge and contact shadow`), measured on the rig as the game lays it and on the floor of LA1.1.

The procedure is the plan's own, research/round6/tools/mount_proof.py (read by `git show`, not checked out):
from each pixel of the original contour, the best actually rendered ink within the plan's reach, against the
nearest visible, unpainted floor after the shadow, as a ratio of linear sRGB luminance; the 10th percentile of
that over the contour is the patch's number. The `before` number is the same search on the art with no edge.

What is measured here and not there:
  the rig        the painted layers, laid by rigdraw.py as src/world/rider/index.ts lays them, with the edge the
                 build cuts (assets-src/*/edge/), at the full rig height the plan names and at each window's
                 pixels a L (proof/level.json);
  the ink        what the edge changes on the picture (the rig with its edge against the rig without);
  the floor      nine patches of the build's own LA1 floor (assets-src/floor-la1): three of the grass, three with
                 a patch of worn earth (`wear_*`), three with paving; and, beside them, the nine patches the plan's procedure
                 takes from its LA1 reference (git show, if the object is there).

No number of the game is typed: the edge's and the shadow's sizes come by name from
src/world/bodies/plan-lines.json; the pass number, its rig height, its percentile and its reach are read out of
the plan's own line, and the script stops if the line no longer says them.

Writes proof/contrast.json and proof/Dusk Knight - Rider edge contrast on nine floor patches of LA1 - <W>x<H>.png.
"""
import glob, io, json, math, os, re, subprocess, sys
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

PROOF = os.path.join(HERE, 'proof')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
value = lambda name: LINES[name]['value']
rgb = lambda name: np.array([int(value(name)[i:i + 2], 16) for i in (1, 3, 5)], float)

# ---- the plan's line, read
PLAN = 'game-plan/BALANCE-feel.md'
plan_lines = open(os.path.join(ROOT, PLAN), encoding='utf8').read().split('\n')
at = [i for i, l in enumerate(plan_lines) if l.startswith('- **Pass number:**')]
if len(at) != 1:
    sys.exit('the plan\'s pass number line is not found once')
line = plan_lines[at[0]]
def read(pattern, what):
    m = re.search(pattern, line)
    if not m:
        sys.exit(f'the plan\'s pass number line no longer names {what}')
    return m.group(1)
RIG_PX = float(read(r'at (\d+) px full rig height', 'the rig height'))
WORDS = {'nine': 9}
PATCHES = WORDS[read(r'on each of (\w+) representative floor patches', 'the count of patches')]
PCT = float(read(r'the (\d+)th-percentile contour contrast', 'the percentile'))
PASS = float(read(r'at least `([\d.]+):1`', 'the ratio'))
REACH = int(read(r'best actual rendered ink within (\d+) px', 'the reach'))
PLAN_AT = f'{PLAN} l.{at[0] + 1}'

yy, xx = np.mgrid[-REACH:REACH + 1, -REACH:REACH + 1]
WINDOW = (np.abs(yy) + np.abs(xx)) <= REACH                    # the procedure's window: a diamond of that reach


def luminance(a):
    u = a.astype(np.float64) / 255
    v = np.where(u <= .04045, u / 12.92, ((u + .055) / 1.055) ** 2.4)
    return .2126 * v[..., 0] + .7152 * v[..., 1] + .0722 * v[..., 2]


def ratio(a, b):
    return (np.maximum(a, b) + .05) / (np.minimum(a, b) + .05)


def grey(a):
    x = luminance(a)
    s = np.where(x <= .0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - .055)
    return np.repeat(np.uint8(np.round(s * 255))[..., None], 3, axis=2)


def near_floor(scene, visible):
    """Each pixel takes the luminance of the nearest visible floor pixel."""
    idx = ndimage.distance_transform_edt(~visible, return_distances=False, return_indices=True)
    return luminance(scene)[idx[0], idx[1]]


def over(floor, rgba):
    a = rgba[..., 3:4].astype(float) / 255
    return np.uint8(np.round(floor * (1 - a) + rgba[..., :3].astype(float) * a))


def shadow(floor, origin, px):
    h, w = floor.shape[:2]
    y, x = np.ogrid[:h, :w]
    rx, ry = value('contact_shadow_w_L') * px / 2, value('contact_shadow_h_L') * px / 2
    rr = np.sqrt(((x - origin[0]) / rx) ** 2 + ((y - origin[1]) / ry) ** 2)
    a = np.clip((1 - rr) * ry / (value('contact_shadow_feather_L') * px), 0, 1) * value('contact_shadow_alpha_pct') / 100
    return np.uint8(np.round(floor * (1 - a[..., None]) + rgb('contact_shadow_rgb') * a[..., None]))


def lay(size, origin, px, key, edge):
    """The rig as rigdraw lays it, and how much of each pixel is the edge's ink still seen (a later layer of
    paint takes away what it covers, a later edge adds)."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    halted = key in rigdraw.RIG['halt']
    ink = np.zeros((size[1], size[0]))
    plain = rigdraw.layer
    def watched(cv, org, p, name, at, rot=0.0):
        nonlocal ink
        alone = Image.new('RGBA', size, (0, 0, 0, 0))
        plain(alone, org, p, name, at, rot)
        a = np.array(alone)[..., 3].astype(float) / 255
        ink = ink + (1 - ink) * a if '/edge-' in name else ink * (1 - a)
        plain(cv, org, p, name, at, rot)
    rigdraw.layer = watched
    try:
        rigdraw.rig(canvas, origin, px, key, edge=edge, hang=halted, cape_edge=not BARE)
    finally:
        rigdraw.layer = plain
    return np.array(canvas), ink


def score(floor, art, inked, cover, origin, px):
    """The procedure's edge_score: (before, after, median after, the share of the contour at the pass, contour px)."""
    level = value('edge_contour_alpha_pct') / 100 * 255
    m = art[..., 3] >= level
    ink = cover >= 0.5                                         # where half or more of the pixel is the edge's ink
    before = over(floor, art)
    after = over(shadow(floor, origin, px), inked)
    d_in, d_out = ndimage.distance_transform_edt(m), ndimage.distance_transform_edt(~m)
    core = m & (d_in <= 1)
    base = ratio(luminance(before), near_floor(before, ~m & (d_out > 1)))
    base = ndimage.maximum_filter(base * m, footprint=WINDOW)
    bg = near_floor(after, ~(m | ink) & (d_out > 1.5))
    got = ndimage.maximum_filter(ratio(luminance(after), bg) * ink, footprint=WINDOW)
    c = got[core]
    return (float(np.percentile(base[core], PCT)), float(np.percentile(c, PCT)), float(np.median(c)),
            float(np.mean(c >= PASS)), int(core.sum()), before, after, float(np.mean(c == 0)))


def rig_height_l():
    probe = lay((900, 900), (450, 600), 300, rigdraw.RIG['gallop'][0], False)[0]
    ys = np.nonzero(probe[..., 3] >= value('edge_contour_alpha_pct') / 100 * 255)[0]
    return (ys.max() - ys.min() + 1) / 300


def build_floors(px):
    """Nine patches of the build's LA1 floor at `px` a L, each (name, picture, the rider's place on it)."""
    folder = os.path.join(ROOT, 'assets-src/floor-la1')
    man = json.load(open(os.path.join(folder, 'part.json')))
    own = man['size']['px'] / man['size']['L']
    k = px / own
    def scaled(name):
        im = Image.open(os.path.join(folder, f'{name}.png'))
        return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    base = scaled('base').convert('RGB')
    w, h = round(3.2 * px), round(2.4 * px)                    # the patch: room for the rig and its floor round it
    out = []
    for i, f in enumerate((0.25, 0.5, 0.75)):
        x, y = round(base.width * f - w / 2), round(base.height * f - h / 2)
        out.append((f'grass {i + 1}', np.array(base.crop((x, y, x + w, y + h))), (w / 2, h * 0.7)))
    # the floor's painter names its patches of bare earth `wear_*` since FLOOR 5 (they were `earth_*`)
    kinds = sorted(os.path.basename(p)[:-4] for p in glob.glob(os.path.join(folder, 'wear_*.png')))
    stones = sorted(os.path.basename(p)[:-4] for p in glob.glob(os.path.join(folder, 'paving_*.png')))
    pick = lambda row: [row[0], row[len(row) // 2], row[-1]]
    for name in pick(kinds) + pick(stones):
        decal = scaled(name).convert('RGBA')
        x, y = round(base.width * 0.5 - w / 2), round(base.height * 0.3 - h / 2)
        patch = base.crop((x, y, x + w, y + h)).convert('RGBA')
        # the decal under the rider: its middle under his place
        patch.alpha_composite(decal, (round(w / 2 - decal.width / 2), round(h * 0.7 - decal.height / 2))) if decal.width <= w and decal.height <= h else \
            patch.alpha_composite(decal.crop((max(0, decal.width // 2 - w // 2), max(0, decal.height // 2 - h // 2), min(decal.width, decal.width // 2 + w // 2), min(decal.height, decal.height // 2 + h // 2))),
                                  (max(0, round(w / 2 - decal.width / 2)), max(0, round(h * 0.7 - decal.height / 2))))
        out.append((name.replace('_', ' '), np.array(patch.convert('RGB')), (w / 2, h * 0.7)))
    if len(out) != PATCHES:
        sys.exit(f'{len(out)} patches made, the plan names {PATCHES}')
    return out


def plan_floors(px):
    """The nine patches the plan's procedure takes of its LA1 reference: 24 L across, at its nine places."""
    tree = subprocess.run(['git', '-C', ROOT, 'ls-tree', '-r', '--name-only', 'origin/main', 'references/drafts/round-3/clean'], capture_output=True, text=True).stdout.split('\n')
    path = [p for p in tree if ' LA1 - Clean - ' in p]
    if len(path) != 1:
        return None, []
    blob = subprocess.run(['git', '-C', ROOT, 'show', f'origin/main:{path[0]}'], capture_output=True)
    if blob.returncode != 0:
        return path[0], []
    im = Image.open(io.BytesIO(blob.stdout)).convert('RGB')
    k = 24 * px / im.width
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    w, h = round(3.2 * px), round(2.4 * px)
    out = []
    for fx in (.34, .50, .66):
        for fy in (.38, .52, .66):
            x, y = round(im.width * fx - w / 2), round(im.height * fy - h / 2)
            out.append((f'the plan\'s LA1 at {fx:.2f}, {fy:.2f}', np.array(im.crop((x, y, x + w, y + h))), (w / 2, h * 0.7)))
    return path[0], out


def measure(floors, px, keep=None):
    rows = []
    for name, floor, origin in floors:
        size = (floor.shape[1], floor.shape[0])
        per = {}
        for key in rigdraw.RIG['gallop'] + rigdraw.RIG['halt']:
            art, (inked, cover) = lay(size, origin, px, key, False)[0], lay(size, origin, px, key, True)
            b, a, med, share, n, before, after, bare = score(floor.astype(float), art, inked, cover, origin, px)
            per[key] = dict(before=round(b, 2), after=round(a, 2), median=round(med, 2), shareAtPass=round(share, 3), contourPx=n, shareWithNoInkInReach=round(bare, 3))
            if keep is not None and key == rigdraw.RIG['gallop'][0]:
                keep.append((name, before, after, per[key]))
        worst = min(per, key=lambda k: per[k]['after'])
        rows.append(dict(patch=name, worstKey=worst, after=per[worst]['after'], before=min(v['before'] for v in per.values()), passes=per[worst]['after'] >= PASS, keys=per))
    return rows


def rig_stamp():
    """One sha256 of the rig's files: what the measure was made on."""
    import hashlib
    paths = sorted(glob.glob(os.path.join(ROOT, 'assets-src', '*', 'keys', '*')) + glob.glob(os.path.join(ROOT, 'assets-src', '*', 'edge', '*')))
    paths = [p for p in paths if os.path.relpath(p, ROOT).split(os.sep)[1] in ('rider', 'mount-destrier')] + [os.path.join(ROOT, 'src/world/rider/rig.json')]
    lines = [f"{os.path.relpath(p, ROOT).replace(os.sep, '/')} {hashlib.sha256(open(p, 'rb').read()).hexdigest()}" for p in sorted(paths)]
    return hashlib.sha256('\n'.join(lines).encode()).hexdigest()


# ---- the marked floor of the windows (contrast-marks.json: the lead's working pick for land 1 alone, not the plan's)
FLOOR = json.load(open(os.path.join(HERE, 'contrast-marks.json')))['windowsFloor']


def under_the_floor(at_the_windows):
    """The patches whose band, at a window's own pixels, lies under the marked floor: `<window>, <patch>: <band>`."""
    return [f"{name}, {r['patch']}: the band {r['band']:.2f}, the figure inside the edge {r['bare']:.2f}"
            for name, w in at_the_windows.items() for r in w['patches'] if r['band'] < FLOOR['value']]


def stop_under_the_floor(at_the_windows, result=None):
    """THE BAKE STOPS HERE when a patch lies under the floor: no proof is written, so the rig baked before this run
    stands with no proof of its own (tests/world/rider/contrast.test.ts holds the proof to the rig), and the patches
    go to the lead. What was measured is kept for him under out/ (never committed): out/work/rider/contrast-stopped.json."""
    low = under_the_floor(at_the_windows)
    if low:
        if result is not None:
            os.makedirs(os.path.join(ROOT, 'out/work/rider'), exist_ok=True)
            json.dump(result, open(os.path.join(ROOT, 'out/work/rider/contrast-stopped.json'), 'w'), indent=1)
        sys.exit(f"THE BAKE STOPS: at the windows' own pixels on {FLOOR['land']} {len(low)} patch(es) lie under the marked floor of {FLOOR['value']} "
                 f"(assets-src/rider/contrast-marks.json). No proof is written. To the lead:\n  " + '\n  '.join(low))


# --check <a contrast.json>: the floor's check alone on a proof already written (nothing is measured or written)
if '--check' in sys.argv:
    stop_under_the_floor(json.load(open(sys.argv[sys.argv.index('--check') + 1]))['atTheWindows'])
    print(f"no patch under the marked floor of {FLOOR['value']}")
    sys.exit(0)

# --cape bare (with --quick only: nothing is written): the measure of the look `bare` of src/world/rider/index.ts
# (CapeLook), the cape without the rig's edge, on the rig that stands
BARE = '--cape' in sys.argv and sys.argv[sys.argv.index('--cape') + 1] == 'bare'


def main():
    if BARE and '--quick' not in sys.argv:
        sys.exit('--cape bare is measured with --quick only: proof/contrast.json is of the cape the game lays')
    height_l = rig_height_l()
    pass_px = RIG_PX / height_l
    level = json.load(open(os.path.join(PROOF, 'level.json')))
    windows = {w['name']: w['rider']['pxPerL'] for w in level['windows'].values()}
    tiles = []
    result = dict(
        note='MADE BY assets-src/rider/contrast-pass.py. The 10th-percentile contour contrast of the rider\'s edge, by the plan\'s procedure, on the rig as the game lays it.',
        plan=PLAN_AT, passAtLeast=PASS, percentile=PCT, reachPx=REACH, rigHeightPx=RIG_PX, rigHeightL=round(height_l, 4),
        atThePlansHeight=dict(pxPerL=round(pass_px, 2), floor='assets-src/floor-la1 (the build\'s own floor)', patches=measure(build_floors(pass_px), pass_px, tiles)))
    if '--quick' in sys.argv:                                  # a look while working: nothing is written
        for r in result['atThePlansHeight']['patches']:
            k = r['keys'][r['worstKey']]
            print(f"  {r['patch']:16s} worst {r['worstKey']:9s} before {r['before']:.2f} after {r['after']:.2f} median {k['median']:.2f} at the pass {k['shareAtPass']:.2f} no ink {k['shareWithNoInkInReach']:.2f} {'pass' if r['passes'] else 'FAIL'}")
        return
    ref, floors = plan_floors(pass_px)
    result['atThePlansHeightOnThePlansFloor'] = dict(pxPerL=round(pass_px, 2), floor=ref, patches=measure(floors, pass_px)) if floors else dict(floor=ref, patches=[], why='the picture is not in this clone\'s objects')
    # at the windows two numbers a patch (the lead's ruling of Dec 4, 2026, 3:56 PM MT, point 2): `band`, the edge as
    # the game lays it against the ground (`after`), and `bare`, the figure inside the edge against the same patch of
    # ground, with no edge and no contact shadow (`before`, as this script always measured it)
    result['atTheWindows'] = {name: dict(pxPerL=px, patches=[dict({k: r[k] for k in ('patch', 'worstKey', 'after', 'before', 'passes')}, band=r['after'], bare=r['before']) for r in measure(build_floors(px), px)]) for name, px in sorted(set(windows.items()))}
    result['windowsFloor'] = FLOOR
    stop_under_the_floor(result['atTheWindows'], result)
    def verdict(rows):
        return dict(patches=len(rows), passing=sum(r['passes'] for r in rows), least=min((r['after'] for r in rows), default=None))
    result['summary'] = dict(
        atThePlansHeight=verdict(result['atThePlansHeight']['patches']),
        atThePlansHeightOnThePlansFloor=verdict(result['atThePlansHeightOnThePlansFloor']['patches']),
        atTheWindows={n: verdict(w['patches']) for n, w in result['atTheWindows'].items()})
    result['madeFrom'] = dict(note='sha256 over the sorted lines `<path> <sha256>` of every file of keys/ and edge/ of both folders and of src/world/rider/rig.json: the rig this was measured on (tests/world/rider/contrast.test.ts holds that it is the rig that stands)', sha256=rig_stamp())
    json.dump(result, open(os.path.join(PROOF, 'contrast.json'), 'w'), indent=1)

    # ---- the picture: the nine patches of the build's floor at the plan's height, first gallop key
    tw, th = tiles[0][1].shape[1], tiles[0][1].shape[0]
    big = 3
    label = 34
    sheet = Image.new('RGB', (PATCHES * tw, 3 * th + label + big * th + label), (116, 124, 110))
    d = ImageDraw.Draw(sheet)
    font = ImageFont.truetype(FONT, 13)
    for i, (name, before, after, per) in enumerate(tiles):
        sheet.paste(Image.fromarray(before), (i * tw, 0))
        sheet.paste(Image.fromarray(after), (i * tw, th))
        sheet.paste(Image.fromarray(grey(after)), (i * tw, 2 * th))
        d.text((i * tw + 4, 3 * th + 2), f'{name}', font=font, fill=(255, 255, 255))
        d.text((i * tw + 4, 3 * th + 17), f'{per["before"]:.2f} to {per["after"]:.2f}', font=font, fill=(255, 255, 255))
    show = [0, PATCHES // 3, 2 * PATCHES // 3]
    for j, i in enumerate(show):
        im = Image.fromarray(tiles[i][2]).resize((tw * big, th * big), Image.NEAREST)
        sheet.paste(im, (j * tw * big, 3 * th + label))
    d.text((4, sheet.height - label + 4), f'Rows: no edge, no shadow; edge and shadow as built; the same in grey; below, three of them at {big}00 %. Rig {RIG_PX:.0f} px tall ({PLAN_AT}). Under each: the {PCT:.0f}th percentile before to after; the pass is {PASS}:1. First gallop key; contrast.json holds every key.', font=font, fill=(255, 255, 255))
    name = f'Dusk Knight - Rider edge contrast on nine floor patches of LA1 - {sheet.width}x{sheet.height}.png'
    for old in glob.glob(os.path.join(PROOF, 'Dusk Knight - Rider edge contrast*.png')):
        _removes_nothing(old)
    sheet.save(os.path.join(PROOF, name))
    print(name)
    print(json.dumps(result['summary']))
    print(f"at the windows' own pixels, band / the figure inside the edge (the pass {PASS}, the marked floor {FLOOR['value']} on {FLOOR['land']}):")
    for wname, w in result['atTheWindows'].items():
        print(f"  {wname} ({w['pxPerL']} px a L): " + '; '.join(f"{r['patch']} {r['band']:.2f} / {r['bare']:.2f}" for r in w['patches']))
    for r in result['atThePlansHeight']['patches']:
        k = r['keys'][r['worstKey']]
        print(f"  {r['patch']:16s} worst {r['worstKey']:9s} before {r['before']:.2f} after {r['after']:.2f} median {k['median']:.2f} at the pass {k['shareAtPass']:.2f} no ink {k['shareWithNoInkInReach']:.2f} {'pass' if r['passes'] else 'FAIL'}")


if __name__ == '__main__':
    main()
