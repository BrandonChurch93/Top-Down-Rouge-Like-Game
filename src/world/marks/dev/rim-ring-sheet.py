#!/usr/bin/env python3
# THE FAR RIM OF A RING CUT BY A HOLE, BESIDE THE UNCUT RING'S (MARKS 98; the row of MARKS 96's list: "a still
# of a cut ring's far rim beside the uncut one's"). A sheet and a probe: its figures are STATED, the test that
# holds the fault is tests/world/marks/rim-fine.test.ts (its third clause).
#
#   python3 -B src/world/marks/dev/rim-ring-sheet.py --whole <png> --cut <png> --floor <png> --title <words>
#        [--note <words>]... --out <sheet.png>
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
for name in ('whole', 'cut', 'floor', 'title', 'out'):
    ap.add_argument('--' + name, required=True)
ap.add_argument('--note', action='append', default=[])
a = ap.parse_args()
WHO = 'rim ring sheet'

rgb = {n: load(getattr(a, n)) for n in ('whole', 'cut', 'floor')}
proof = refuse_equal([(n, rgb[n]) for n in ('whole', 'cut', 'floor')], WHO)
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

# The uncut ring's patch against the floor: its box gives the first middle and radius.
patch = np.any(rgb['whole'] != rgb['floor'], axis=-1)
ys, xs = np.nonzero(patch)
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
        d = np.clip(DARK - np.array([at(im, mx + math.cos(ang) * r, my + math.sin(ang) * r) for r in rs]), 0, None)
        if d.sum() > 0:
            out[i] = float((rs * d).sum() / d.sum())
    return out


# The middle, twice: a circle through the uncut ring's line (the mean of the line's points is its middle,
# the rays being evenly spread).
for _ in range(2):
    R = line_of(lum['whole'], cx, cy, r0)
    ok = ~np.isnan(R)
    ang = 2 * math.pi * np.arange(RAYS) / RAYS
    cx, cy = float((cx + np.cos(ang[ok]) * R[ok]).mean()), float((cy + np.sin(ang[ok]) * R[ok]).mean())
    r0 = float(R[ok].mean())
Rw = line_of(lum['whole'], cx, cy, r0)
Rc = line_of(lum['cut'], cx, cy, r0)

# The rays the hole meets: where, in the middle of the band, the cut still is not the whole one's.
inner = patch[int(round(cy)), :]
band = np.nonzero(inner)[0]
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
deg = np.degrees(ang)
hole_at = math.degrees(math.atan2(np.sin(ang[holed]).mean(), np.cos(ang[holed]).mean())) % 360


def wave(left, A):
    best = (0.0, 0.0)
    for per in np.arange(2.0, 12.01, 0.05):
        amp = 2 * math.hypot(float((left * np.cos(2 * np.pi * A / per)).mean()), float((left * np.sin(2 * np.pi * A / per)).mean()))
        best = max(best, (amp, float(per)))
    return best


print(f'{WHO}: the ring as drawn: middle ({cx:.2f}, {cy:.2f}) px, its dark outer line at r = {r0:.2f} px; the hole about {hole_at:.1f} degrees (0 = the page\'s right, 90 = down), {int(holed.sum()) * 360 / RAYS:.1f} degrees of rays, {MARGIN:g} more left out either side; {int(use.sum())} of {RAYS} rays read')
for name, Rr in (('uncut', Rw), ('cut', Rc)):
    left = Rr[use] - Rr[use].mean()
    amp, per = wave(left, deg[use])
    print(f'{WHO}: {name}: the line at {Rr[use].mean():.3f} px, swinging {left.min():+.2f} to {left.max():+.2f} px; the strongest wave every {per:.2f} degrees, {amp:.2f} px high (half its swing); chords of that many degrees sag {r0 * (1 - math.cos(math.radians(per) / 2)):.2f} px at this radius')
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

crop = lambda n, box: Image.fromarray(rgb[n][box[1]:box[3], box[0]:box[2]])
big = (bx0, by0, bx1, by1)
small = (zx0, zy0, zx0 + PW, zy0 + PH)
tiles_a = [crop('whole', big), crop('cut', big)]
tiles_b = [crop(n, small).resize((PW * ZOOM, PH * ZOOM), Image.NEAREST) for n in ('whole', 'cut')]
differ = np.any(rgb['whole'][by0:by1, bx0:bx1] != rgb['cut'][by0:by1, bx0:bx1], axis=-1)
tile_c = Image.fromarray(np.where(differ[..., None], 255, 0).astype(np.uint8).repeat(3, axis=2))
n_differ = int(differ.sum())

font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
BG, INK, DIM = (22, 22, 28), (236, 236, 236), (190, 190, 190)
GAP, LINE = 10, 20
tw = max(tiles_a[0].size[0], tiles_b[0].size[0])
SW = GAP * 3 + tw * 2
head = 12 + LINE + 4 + LINE * len(a.note) + 8
rows = [
    (tiles_a, ['THE UNCUT RING: the half away from the hole, the page\'s own size (100%)', 'THE CUT RING: the same place of the same page (100%)']),
    (tiles_b, [f'the uncut ring\'s rim where the two lie farthest apart, each px {ZOOM} across', f'the cut ring\'s rim, the same {PW}x{PH} px, each px {ZOOM} across']),
]
SH = head + sum(t[0].size[1] + LINE + 12 for t, _ in rows) + tile_c.size[1] + LINE * 2 + 16
sheet = Image.new('RGB', (SW, SH), BG)
dr = ImageDraw.Draw(sheet)
dr.text((GAP, 10), a.title, font=bold, fill=INK)
y = 12 + LINE + 4
for note in a.note:
    dr.text((GAP, y), note, font=font, fill=DIM)
    y += LINE
y += 8
for tiles, says in rows:
    for k, (tile, say) in enumerate(zip(tiles, says)):
        x = GAP + k * (tw + GAP)
        sheet.paste(tile, (x, y))
        dr.text((x, y + tile.size[1] + 3), say, font=font, fill=INK)
    y += tiles[0].size[1] + LINE + 12
sheet.paste(tile_c, (GAP, y))
dr.text((GAP, y + tile_c.size[1] + 3), f'WHERE THE TWO UPPER PICTURES DIFFER: {n_differ} px, white (100%). The hole lies in the other half:', font=font, fill=INK)
dr.text((GAP, y + tile_c.size[1] + 3 + LINE), 'these are the mark\'s round lines (the outer rim, the inner rim, a tell\'s front), moved where no hole is near.', font=font, fill=INK)
for text_w in [dr.textlength(a.title, font=bold)] + [dr.textlength(n, font=font) for n in a.note]:
    if text_w > SW - GAP * 2:
        raise SystemExit(f'{WHO}: REFUSED: a line of the head is {text_w:.0f} px wide and the sheet {SW}: it would be cut')
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
sheet.save(a.out, optimize=True)
size = os.path.getsize(a.out)
if size >= 3_000_000:
    os.remove(a.out)
    raise SystemExit(f'{WHO}: REFUSED: the sheet is {size} B, 3,000,000 B or more')
print(f'{WHO}: PROVED: the three stills differ, each from each; {n_differ} px of the far half differ between the uncut and the cut ring')
print(f'{a.out}  {SW}x{SH}  {size} B')
