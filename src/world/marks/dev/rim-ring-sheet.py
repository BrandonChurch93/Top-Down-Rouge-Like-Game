#!/usr/bin/env python3
# THE FAR RIM OF A RING CUT BY A HOLE, BESIDE THE UNCUT RING'S (MARKS 98; the row of MARKS 96's list: "a still
# of a cut ring's far rim beside the uncut one's"). A sheet and a probe: its figures are STATED, the test that
# holds the fault is tests/world/marks/rim-fine.test.ts (its third clause).
#
#   python3 -B src/world/marks/dev/rim-ring-sheet.py --whole <png> --cut <png> --floor <png> --title <words>
#        [--note <words>]... --out <sheet.png>
#   python3 -B src/world/marks/dev/rim-ring-sheet.py --whole <png> --floor <png>
#        [--title <words> [--note <words>]... --out <sheet.png>]
#        the read alone of one whole round mark's outer line (a disk, a ring); with --out a sheet of its rim;
#        with --inner-px <px> a dark line inside the mark is read as well (a tell's front), that far from the middle
#
# `--whole`: the ring with no hole; `--cut`: the same ring at the same place with a strip cut out of it;
# `--floor`: the same page with no mark (dev/pack-still.mjs, the lays `bar` and `holed`, the stills with no
# body: a page that stands still, a state set by hand).
# Before anything is written the three stills are proved to differ, each from each (differ.py, refuse_equal).
# Everything else is read back from the DRAWN pictures and no number of the game is typed:
#   - the ring's middle and radius: a circle laid through the middle of the uncut ring's dark outer line;
#   - of each still the line's middle along rays from that middle, to a part of a px (the centre of its
#     darkness), and how far it swings about its own mean; the rays that meet the hole are left out, with a
#     margin either side;
#   - the wave that comes again every so many degrees (a polygon of chords of c degrees shows as one);
#   - ray by ray, how far inside the uncut ring's line the cut ring's lies.
# The sheet: the half of the ring away from the hole at the page's own size, uncut and cut; under them the
# piece of the rim where the two lie farthest apart, each px four across; under that the px of the upper
# pictures that differ, white on black (the hole lies in the other half). No letter and no number is drawn on a picture.
# It ends with a fault and writes nothing where two stills are one picture or the sheet is 3,000,000 B or more.
import argparse, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import load, refuse_equal  # noqa: E402

ap = argparse.ArgumentParser()
for name in ('whole', 'floor'):
    ap.add_argument('--' + name, required=True)
for name in ('cut', 'title', 'out'):
    ap.add_argument('--' + name)
ap.add_argument('--note', action='append', default=[])
# Read alone: a dark line inside the mark as well (a tell's front), about this many px from the mark's middle.
ap.add_argument('--inner-px', type=float)
a = ap.parse_args()
WHO = 'rim ring sheet'

# With no --cut the uncut mark alone is read (a whole round mark of any kind and its floor): no sheet.
ALONE = a.cut is None
if not ALONE and (a.title is None or a.out is None):
    raise SystemExit(f'{WHO}: a sheet needs --title and --out')
NAMES = ('whole', 'floor') if ALONE else ('whole', 'cut', 'floor')
rgb = {n: load(getattr(a, n)) for n in NAMES}
proof = refuse_equal([(n, rgb[n]) for n in NAMES], WHO)
for line in proof:
    print(line)
H, W = rgb['floor'].shape[:2]
lum = {n: np.asarray(Image.fromarray(rgb[n]).convert('L')).astype(float) for n in rgb}

# Tones and reaches of the PICTURE, none of the game.
DARK = 110       # darker than this is the dark outer line (the floor and the fill are paler)
REACH = (-9, 5)  # where the line is looked for about the patch's outer bound, in px
STEP = 0.25      # the rays' step along themselves, in px
RAYS = 3600      # rays in a whole turn
MARGIN = 4.0     # degrees left out either side of the rays the hole meets
ZOOM = 4
EDGE_PX = 3      # the bound's px this near the window's edge are no part of the circle
NEAR_PX = 6      # a px of the bound farther than this from the circle is left out of the next

def circle(xs, ys):
    """The circle laid through points by least squares (x^2 + y^2 = 2ax + 2by + c): its middle and radius."""
    A = np.stack([2 * xs, 2 * ys, np.ones(len(xs))], axis=1)
    (ca, cb, cc), *_ = np.linalg.lstsq(A, xs * xs + ys * ys, rcond=None)
    return float(ca), float(cb), float(math.sqrt(cc + ca * ca + cb * cb))


# The uncut mark's patch against the floor: a circle through its bound gives the first middle and radius.
# The bound's px at the window's edge are no part of the circle (a mark may reach past the window), and a px
# far from the first circle is left out of the second (the inner bound of a ring, a thing beside the mark).
patch = np.any(rgb['whole'] != rgb['floor'], axis=-1)
edge = patch & ~(np.roll(patch, 1, 0) & np.roll(patch, -1, 0) & np.roll(patch, 1, 1) & np.roll(patch, -1, 1))
edge[:EDGE_PX], edge[-EDGE_PX:], edge[:, :EDGE_PX], edge[:, -EDGE_PX:] = False, False, False, False
ys, xs = np.nonzero(edge)
if ALONE:
    xs, ys = xs.astype(float), ys.astype(float)
    # The outer bound alone: of the bound's px those farthest from the patch's own middle of weight.
    far = np.hypot(xs - xs.mean(), ys - ys.mean())
    cx, cy, r0 = circle(xs[far >= np.percentile(far, 50)], ys[far >= np.percentile(far, 50)])
    for _ in range(3):
        off = np.abs(np.hypot(xs - cx, ys - cy) - r0)
        cx, cy, r0 = circle(xs[off <= NEAR_PX], ys[off <= NEAR_PX])
else:
    # A ring set beside its cut self stands whole in the window: its patch's box gives the first middle.
    ys, xs = np.nonzero(patch)
    if xs.min() == 0 or ys.min() == 0 or xs.max() == W - 1 or ys.max() == H - 1:
        raise SystemExit(f'{WHO}: REFUSED: the uncut ring reaches the window\'s edge: the sheet wants it whole')
    cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
    r0 = ((xs.max() - xs.min() + 1) + (ys.max() - ys.min() + 1)) / 4


def at(im, x, y):
    x0, y0 = int(math.floor(x)), int(math.floor(y))
    fx, fy = x - x0, y - y0
    return (im[y0, x0] * (1 - fx) + im[y0, x0 + 1] * fx) * (1 - fy) + (im[y0 + 1, x0] * (1 - fx) + im[y0 + 1, x0 + 1] * fx) * fy


def line_of(im, mx, my, rad):
    """Of each ray the middle of the dark outer line, in px from (mx, my); nan where no line is met."""
    out = np.full(RAYS, np.nan)
    rs = np.arange(rad + REACH[0], rad + REACH[1], STEP)
    for i in range(RAYS):
        ang = 2 * math.pi * i / RAYS
        ends = [(mx + math.cos(ang) * r, my + math.sin(ang) * r) for r in (rs[0], rs[-1])]
        # A ray that leaves the window is not read.
        if any(not (1 <= x < W - 2 and 1 <= y < H - 2) for x, y in ends):
            continue
        d = np.clip(DARK - np.array([at(im, mx + math.cos(ang) * r, my + math.sin(ang) * r) for r in rs]), 0, None)
        if d.sum() > 0:
            out[i] = float((rs * d).sum() / d.sum())
    return out


# The middle, twice more, from the middle of the uncut mark's dark line: a circle through its points where
# the mark is read alone (it may reach past the window); the mean of its points where a whole ring is set
# beside its cut self (the rays being evenly spread all the way round).
ang = 2 * math.pi * np.arange(RAYS) / RAYS
for _ in range(2):
    R = line_of(lum['whole'], cx, cy, r0)
    ok = ~np.isnan(R)
    if ok.sum() < RAYS // 8:
        raise SystemExit(f'{WHO}: REFUSED: the dark line is met on {int(ok.sum())} of {RAYS} rays alone: no circle is laid through so few')
    if ALONE:
        cx, cy, r0 = circle(cx + np.cos(ang[ok]) * R[ok], cy + np.sin(ang[ok]) * R[ok])
    else:
        cx, cy = float((cx + np.cos(ang[ok]) * R[ok]).mean()), float((cy + np.sin(ang[ok]) * R[ok]).mean())
        r0 = float(R[ok].mean())
Rw = line_of(lum['whole'], cx, cy, r0)
deg = np.degrees(ang)


def wave(left, A):
    best = (0.0, 0.0)
    for per in np.arange(2.0, 12.01, 0.05):
        amp = 2 * math.hypot(float((left * np.cos(2 * np.pi * A / per)).mean()), float((left * np.sin(2 * np.pi * A / per)).mean()))
        best = max(best, (amp, float(per)))
    return best


def says(name, Rr, use):
    left = Rr[use] - Rr[use].mean()
    amp, per = wave(left, deg[use])
    return f'{WHO}: {name}: the line at {Rr[use].mean():.3f} px, swinging {left.min():+.2f} to {left.max():+.2f} px; the strongest wave every {per:.2f} degrees, {amp:.2f} px high (half its swing); chords of that many degrees sag {r0 * (1 - math.cos(math.radians(per) / 2)):.2f} px at this radius'


crop = lambda n, box: Image.fromarray(rgb[n][box[1]:box[3], box[0]:box[2]])


def write(rows, foot_tile, foot, slot=None):
    """The sheet: the title, the notes, rows of tiles each with its words under it, a last tile with its lines."""
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
    BG, INK, DIM = (22, 22, 28), (236, 236, 236), (190, 190, 190)
    GAP, LINE = 10, 20
    # `slot`: every tile's place is that wide; left out, a tile's place is as wide as the tile.
    room = lambda t: slot if slot is not None else t.size[0]
    SW = max(GAP + sum(room(t) + GAP for t in tiles) for tiles, _ in rows)
    head = 12 + LINE + 4 + LINE * len(a.note) + 8
    SH = head + sum(max(t.size[1] for t in tiles) + LINE + 12 for tiles, _ in rows) + (foot_tile.size[1] if foot_tile else 0) + LINE * len(foot) + 16
    sheet = Image.new('RGB', (SW, SH), BG)
    dr = ImageDraw.Draw(sheet)
    wide = [(a.title, bold)] + [(n, font) for n in a.note] + [(f, font) for f in foot]
    dr.text((GAP, 10), a.title, font=bold, fill=INK)
    y = 12 + LINE + 4
    for note in a.note:
        dr.text((GAP, y), note, font=font, fill=DIM)
        y += LINE
    y += 8
    for tiles, says in rows:
        x = GAP
        for tile, say in zip(tiles, says):
            sheet.paste(tile, (x, y))
            dr.text((x, y + tile.size[1] + 3), say, font=font, fill=INK)
            if dr.textlength(say, font=font) > room(tile):
                raise SystemExit(f'{WHO}: REFUSED: the words under a tile are wider than its place: "{say}"')
            x += room(tile) + GAP
        y += max(t.size[1] for t in tiles) + LINE + 12
    if foot_tile:
        sheet.paste(foot_tile, (GAP, y))
        y += foot_tile.size[1] + 3
    for k, line in enumerate(foot):
        dr.text((GAP, y + k * LINE), line, font=font, fill=INK)
    for words, f in wide:
        if dr.textlength(words, font=f) > SW - GAP * 2:
            raise SystemExit(f'{WHO}: REFUSED: a line of the sheet is {dr.textlength(words, font=f):.0f} px wide and the sheet {SW}: it would be cut')
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    sheet.save(a.out, optimize=True)
    size = os.path.getsize(a.out)
    if size >= 3_000_000:
        os.remove(a.out)
        raise SystemExit(f'{WHO}: REFUSED: the sheet is {size} B, 3,000,000 B or more')
    return f'{a.out}  {SW}x{SH}  {size} B'


if ALONE:
    met = ~np.isnan(Rw)
    print(f'{WHO}: the mark as drawn: middle ({cx:.2f}, {cy:.2f}) px, its dark outer line at r = {r0:.2f} px; {int(met.sum())} of {RAYS} rays read')
    print(says('alone', Rw, met))
    if a.inner_px is not None:
        Ri = line_of(lum['whole'], cx, cy, a.inner_px)
        got = ~np.isnan(Ri)
        if got.sum() < RAYS // 8:
            raise SystemExit(f'{WHO}: REFUSED: no dark line is met about {a.inner_px:g} px from the middle ({int(got.sum())} of {RAYS} rays)')
        r_outer, r0 = r0, float(Ri[got].mean())
        print(says(f'the dark line inside, {int(got.sum())} rays', Ri, got))
        r0 = r_outer
    if a.out is None:
        raise SystemExit(0)
    if a.title is None:
        raise SystemExit(f'{WHO}: a sheet needs --title')
    # The sheet of one mark: its rim at the page's own size about the middle of the longest run of rays read,
    # and pieces of it there and a twelfth of a turn to either side, each px ZOOM across.
    runs, start = [], None
    for i in range(RAYS * 2):
        if met[i % RAYS] and start is None:
            start = i
        if not met[i % RAYS] and start is not None:
            runs.append((i - start, start))
            start = None
    if start is not None:
        runs.append((RAYS * 2 - start, start))
    length, first = max(runs)
    length = min(length, RAYS)
    at_ray = lambda i: (cx + math.cos(ang[i % RAYS]) * r0, cy + math.sin(ang[i % RAYS]) * r0)
    mid = first + length // 2
    BW, BH, PW, PH = 620, 320, 100, 60
    box_at = lambda p, w, h: (min(max(int(round(p[0] - w / 2)), 0), W - w), min(max(int(round(p[1] - h / 2)), 0), H - h))
    bx, by = box_at(at_ray(mid), BW, BH)
    pieces = []
    for step in (-RAYS // 12, 0, RAYS // 12):
        i = mid + max(-length // 2 + 1, min(length // 2 - 1, step))
        zx, zy = box_at(at_ray(i), PW, PH)
        pieces.append(crop('whole', (zx, zy, zx + PW, zy + PH)).resize((PW * ZOOM, PH * ZOOM), Image.NEAREST))
    rows = [
        ([crop('whole', (bx, by, bx + BW, by + BH))], ['THE RIM at the page\'s own size (100%)']),
        (pieces, [f'a twelfth of a turn back; each px {ZOOM} across', 'the middle of the piece above', 'a twelfth of a turn on']),
    ]
    print(write(rows, None, []))
    raise SystemExit(0)
Rc = line_of(lum['cut'], cx, cy, r0)

# The rays the hole meets: where, in the middle of the band, the cut still is not the whole one's.
inner = patch[int(round(cy)), :]
# The band's middle radius along the row through the middle: between the patch's hole and its outer bound.
gap = [x for x in range(int(cx), int(cx + r0)) if not inner[x]]
mid = (r0 + (max(gap) + 1 - cx if gap else 0)) / 2
holed = np.zeros(RAYS, bool)
for i in range(RAYS):
    x, y = int(round(cx + math.cos(ang[i]) * mid)), int(round(cy + math.sin(ang[i]) * mid))
    holed[i] = bool(np.any(rgb['cut'][y, x] != rgb['whole'][y, x]))
if not holed.any():
    raise SystemExit(f'{WHO}: REFUSED: no ray meets a hole: the cut still holds no hole in the band')
keep = int(round(MARGIN * RAYS / 360))
wide = holed.copy()
for s in range(1, keep + 1):
    wide |= np.roll(holed, s) | np.roll(holed, -s)
use = ~wide & ~np.isnan(Rw) & ~np.isnan(Rc)
hole_at = math.degrees(math.atan2(np.sin(ang[holed]).mean(), np.cos(ang[holed]).mean())) % 360


print(f'{WHO}: the ring as drawn: middle ({cx:.2f}, {cy:.2f}) px, its dark outer line at r = {r0:.2f} px; the hole about {hole_at:.1f} degrees (0 = the page\'s right, 90 = down), {int(holed.sum()) * 360 / RAYS:.1f} degrees of rays, {MARGIN:g} more left out either side; {int(use.sum())} of {RAYS} rays read')
for name, Rr in (('uncut', Rw), ('cut', Rc)):
    print(says(name, Rr, use))
inside = Rw[use] - Rc[use]
worst = int(np.argmax(np.where(use, Rw - Rc, -np.inf)))
print(f'{WHO}: the cut ring\'s line lies inside the uncut one\'s by {inside.mean():+.3f} px on the mean, {inside.min():+.2f} to {inside.max():+.2f} px ray by ray; the most at {deg[worst]:.1f} degrees')

# THE SHEET.
away = math.radians(hole_at + 180)
# The half of the ring away from the hole: a box about the half disc on that side, a margin round it.
PAD = 22
pts = [(cx + math.cos(away + t) * (r0 + PAD), cy + math.sin(away + t) * (r0 + PAD)) for t in np.linspace(-math.pi / 2, math.pi / 2, 181)]
pts += [(cx + math.cos(away) * r0 * 0.3, cy + math.sin(away) * r0 * 0.3)]
bx0, by0 = max(int(min(p[0] for p in pts)), 0), max(int(min(p[1] for p in pts)), 0)
bx1, by1 = min(int(max(p[0] for p in pts)) + 1, W), min(int(max(p[1] for p in pts)) + 1, H)
# The piece where the two lines lie farthest apart, each px ZOOM across.
PW, PH = 150, 56
px, py = cx + math.cos(ang[worst]) * r0, cy + math.sin(ang[worst]) * r0
zx0, zy0 = int(round(px - PW / 2)), int(round(py - PH / 2))
zx0, zy0 = min(max(zx0, 0), W - PW), min(max(zy0, 0), H - PH)

big = (bx0, by0, bx1, by1)
small = (zx0, zy0, zx0 + PW, zy0 + PH)
tiles_a = [crop('whole', big), crop('cut', big)]
tiles_b = [crop(n, small).resize((PW * ZOOM, PH * ZOOM), Image.NEAREST) for n in ('whole', 'cut')]
differ = np.any(rgb['whole'][by0:by1, bx0:bx1] != rgb['cut'][by0:by1, bx0:bx1], axis=-1)
tile_c = Image.fromarray(np.where(differ[..., None], 255, 0).astype(np.uint8).repeat(3, axis=2))
n_differ = int(differ.sum())

rows = [
    (tiles_a, ['THE UNCUT RING: the half away from the hole, the page\'s own size (100%)', 'THE CUT RING: the same place of the same page (100%)']),
    (tiles_b, [f'the uncut ring\'s rim where the two lie farthest apart, each px {ZOOM} across', f'the cut ring\'s rim, the same {PW}x{PH} px, each px {ZOOM} across']),
]
foot = [f'WHERE THE TWO UPPER PICTURES DIFFER: {n_differ} px, white (100%). The hole lies in the other half:',
        'these are the mark\'s round lines (the outer rim, the inner rim, a tell\'s front), moved where no hole is near.']
done = write(rows, tile_c, foot, max(tiles_a[0].size[0], tiles_b[0].size[0]))
print(f'{WHO}: PROVED: the three stills differ, each from each; {n_differ} px of the far half differ between the uncut and the cut ring')
print(done)
