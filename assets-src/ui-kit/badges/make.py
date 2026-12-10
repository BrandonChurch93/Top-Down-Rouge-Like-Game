#!/usr/bin/env python3
"""THE SIX LAND BADGES OF THE FOUND WEAPONS (KIT 118): `badges/snare.png`, `mire.png`, `hatchet.png`, `glaive.png`,
`ray.png`, `falcon.png`, and `badges/index.json`.

    python3 assets-src/ui-kit/badges/make.py            writes the six pieces and the index
    python3 assets-src/ui-kit/badges/make.py --check    writes nothing; exit 1 when a piece is not what this script makes

NOTHING IS GENERATED OR PAINTED HERE: WORKING PICTURES, NOT APPROVED. The lead's order of Dec 8, 2026, 4:39 AM MT:
"SIX LAND BADGES for the Land views lane. The kit holds two (icon.land_badge.flame at level 5 of Land 1 for Pyre Nova,
icon.land_badge.tower at level 8 for Rune Stones). The plan (game-plan/GAME-PLAN-exact-rules.md l.67, read by me): a
found weapon stands at the third level of LA2 through LA7, in this order: Iron Snares, Plague Mire, Cinder Hatchets,
Rime Glaive, Saints Ray, Storm Falcons; the map marks the appropriate dark silhouette with a find hint. ... YOURS: the
six pictures in the hand, size and weight of the two that stand (the dark shape of the weapon, read at the seals size
in the four windows), working pictures, not approved".

HOW EACH IS MADE, all of it from two pictures of this tree and no other:
(1) THE COIN is the kit's own badge of the flame (`original/redraw/icon.land_badge.flame.png`, the record's, which
    stays as it came): its gold rim, its dark ring and its yellow field px for px. The flame's dark glyph is found on
    the field (a px of the field darker than the field's own fitted colour by `DARKER`) and painted over with the
    field's fitted colour (a least-squares surface of the second order through the field's bright px, a channel at a
    time), so the coin stands bare. No px of the flame's file farther from the coin's centre than `FIELD` is touched.
(2) THE DARK SHAPE is the weapon's OWN ICON as the game ships it (`public/assets/items/<weapon>.webp`, the items'
    painter's file, READ and never written): the px of it that are at least half drawn (`HALF`), as one flat shape,
    nothing redrawn, thickened or thinned. The plan's E1: "once the weapon of a level is revealed, the dark shape on
    that level's seal becomes the weapon's own icon" (LR418), so the dark shape is that icon's shape and no other.
(3) THE HAND, SIZE AND WEIGHT: the shape is brought down (Lanczos) so that its farthest px from the middle of its box
    stands as far from the coin's centre as the flame's own glyph reaches, the middle of its box on the coin's centre,
    and is laid in the flame's own dark (the median colour of the flame's glyph where it is darkest, `DARKEST`).
    Each piece is the flame's size px for px (the tower's is one px narrower: the record's cut).
(4) ONE IS LAID MIRRORED (KIT 139, Dec 10, 2026; the keeper's row O2050, the lead's line of Dec 8, 2026, 6:27 AM MT:
    "the hatchet and the glaive badges alike at a glance on the phones"). The two icons are painted in one pose, a
    shaft from the lower left to a head at the upper right, so their dark shapes were the most alike of the fifteen
    pairs by far (tests/world/kit/ui_kit.land_badges.test.ts: 8.97 % against 20.43 % for the next pair). The glaive's
    shape is laid left for right (`MIRRORED`): the same px, none redrawn, thickened, thinned or turned, its head now at
    the upper left. A PICK of the kit's builder; what it costs is said in the index: on the coin the glaive leans the
    other way than its icon does in the hand.

--check holds: the flame's file and the six icons by sha256 (so a badge never stands on an old icon: when the items'
painter moves an icon, this turns red and the badge is made anew and said); each piece px for px what this script
makes now; the index as written; and that every px of a piece farther than `FIELD` from the centre is the flame's.
Reads no clock and no random number.
"""
import hashlib
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
KIT = HERE.parent
ROOT = KIT.parent.parent
COIN = 'original/redraw/icon.land_badge.flame.png'
COIN_SHA = 'cb07f444df7d128b2900138d05d700d8317350265b5b6f966d41a7f7b0722bc8'
ICONS = 'public/assets/items'
# A badge's name (icon.land_badge.<name>), the land it stands in, the weapon found there (the lead's order of
# Dec 8, 2026, 4:39 AM MT, in the order of game-plan/GAME-PLAN-exact-rules.md l.67) and its icon's sha256 as shipped.
OF = {
    'snare': ('LA2', 'iron_snares', '4e3dced930fbe8ebcf4cca450c8c1474781df2c5ba6481bd1df991418aaf99d7'),
    'mire': ('LA3', 'plague_mire', '3d204c60a7b268057f0338a71222bec1de0b8469eac98fdc516d4ec14a62bbea'),
    'hatchet': ('LA4', 'cinder_hatchets', '755f3b6c3e712002ad9d03d24ddcd183e591bdcc11ed35082d3099d7964a1205'),
    'glaive': ('LA5', 'rime_glaive', 'c48dc91bebc5eddb268251733d46fb731ce3fb573a39292452f49a3516d0fa45'),
    'ray': ('LA6', 'saints_ray', '4e60402ff08a415623e68b77153ef1ecdbe13911cb98c562513606e6c0a0aa6f'),
    'falcon': ('LA7', 'storm_falcons', '8d3f03b27e188df26ece6e9ca44714379fe585ca88363be434e5c9e923b81a34'),
}
# The badges whose dark shape is laid left for right (KIT 139, O2050; (4) above).
MIRRORED = ('glaive',)
# OF THE FLAME'S PICTURE, not of the game. The yellow field ends short of this many px from the coin's centre: the
# median brightness by distance is 182 to 192 from 22 to 29 px and falls to 130 at 30 and 30 at 31, the dark ring
# (measured on the file, Dec 8, 2026). Nothing farther than this is touched.
FIELD = 29.0
# A px of the field is the glyph's where its brightness lies this far under the field's fitted brightness (0..255).
DARKER = 18.0
# The first fit is through the plainly bright px of the field: brightness over this (0..255).
BRIGHT = 150.0
# The glyph is painted over a little past its edge, so no dark fringe stays: a square of this many px (odd).
PAST = 5
# The field's surface is fitted three times, each time without the glyph found by the fit before.
TIMES = 3
# The flame's glyph where it is darkest: brightness under this (0..255); the ink is the median colour of those px.
DARKEST = 40.0
# A px of an icon is of its shape where its alpha is at least this (0..255), and a px of a piece is inked where the
# shape covers at least half of it.
HALF = 128


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def coin():
    """The bare coin (float RGBA), the ink, the centre (x, y of px centres) and the reach of the flame's glyph."""
    img = Image.open(KIT / COIN).convert('RGBA')
    a = np.asarray(img).astype(np.float64)
    h, w = a.shape[:2]
    lum = a[..., :3].mean(axis=2)
    yy, xx = np.mgrid[0:h, 0:w]
    cy, cx = np.argwhere(a[..., 3] > HALF).mean(0)
    field = np.hypot(yy - cy, xx - cx) < FIELD

    def fit(mask):
        terms = lambda x, y: np.stack([np.ones(x.shape), x, y, x * x, y * y, x * y], 1).astype(np.float64)
        on = terms(xx[mask], yy[mask])
        everywhere = terms(xx.ravel(), yy.ravel())
        out = []
        for c in range(3):
            co, *_ = np.linalg.lstsq(on, a[..., c][mask], rcond=None)
            out.append((everywhere @ co).reshape(h, w))
        return np.stack(out, 2)

    bright = field & (lum > BRIGHT)
    surface = fit(bright)
    glyph = past = None
    for _ in range(TIMES):
        glyph = field & (lum < surface.mean(axis=2) - DARKER)
        past = np.asarray(Image.fromarray((glyph * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(PAST))) > 0
        surface = fit(field & ~past)
    bare = a.copy()
    over = past & field
    bare[..., :3][over] = np.round(surface[over], 3)
    ys, xs = np.argwhere(glyph).T
    reach = float(np.hypot(ys - cy, xs - cx).max())
    ink = np.median(a[..., :3][glyph & (lum < DARKEST)], axis=0)
    return a, bare, field, ink, (float(cx), float(cy)), reach, int(glyph.sum())


def badge(weapon, bare, field, ink, centre, reach, mirrored=False):
    """A piece (uint8 RGBA) and what was measured of it."""
    icon = Image.open(ROOT / ICONS / f'{weapon}.webp').convert('RGBA')
    if mirrored:
        icon = icon.transpose(Image.FLIP_LEFT_RIGHT)
    shape = icon.getchannel('A').point(lambda v: 255 if v >= HALF else 0)
    pts = np.argwhere(np.asarray(shape) > 0)
    (y0, x0), (y1, x1) = pts.min(0), pts.max(0)
    my, mx = (y0 + y1 + 1) / 2, (x0 + x1 + 1) / 2
    far = float(np.hypot(pts[:, 0] + 0.5 - my, pts[:, 1] + 0.5 - mx).max())
    scale = reach / far
    size = (max(1, round(icon.size[0] * scale)), max(1, round(icon.size[1] * scale)))
    small = shape.resize(size, Image.LANCZOS)
    h, w = bare.shape[:2]
    at = (round(centre[0] + 0.5 - mx * scale), round(centre[1] + 0.5 - my * scale))
    layer = Image.new('L', (w, h), 0)
    layer.paste(small, at)
    cover = np.asarray(layer).astype(np.float64) / 255
    out = bare.copy()
    for c in range(3):
        out[..., c] = out[..., c] * (1 - cover) + ink[c] * cover
    px = np.clip(np.round(out), 0, 255).astype(np.uint8)
    inked = cover >= HALF / 255
    said = {
        'icon_px': list(icon.size),
        'shape_px': [int(x1 - x0 + 1), int(y1 - y0 + 1)],
        'scale': round(scale, 6),
        'drawn_px': [int(np.argwhere(inked)[:, 1].max() - np.argwhere(inked)[:, 1].min() + 1), int(np.argwhere(inked)[:, 0].max() - np.argwhere(inked)[:, 0].min() + 1)],
        'ink_px': int(inked.sum()),
        'ink_share_of_field': round(float(inked.sum()) / float(field.sum()), 4),
        'ink_past_field_px': int((inked & ~field).sum()),
        'mirrored': bool(mirrored),
    }
    return px, said


def png(px):
    out = io.BytesIO()
    Image.fromarray(px, 'RGBA').save(out, 'PNG', optimize=True)
    return out.getvalue()


def main(argv):
    check = '--check' in argv
    faults = []
    coin_bytes = (KIT / COIN).read_bytes()
    if sha256(coin_bytes) != COIN_SHA:
        print(f'badges: FAULT: {COIN} is not the file this script was written on (sha256): nothing made')
        return 1
    flame, bare, field, ink, centre, reach, glyph_px = coin()
    h, w = flame.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    outside = np.hypot(yy - centre[1], xx - centre[0]) >= FIELD
    index = {
        'note': 'Written by `python3 assets-src/ui-kit/badges/make.py`; never by hand. The six land badges of the found weapons (KIT 118), WORKING PICTURES, NOT APPROVED: each the kit\'s own coin of the flame badge with the dark shape of the weapon\'s own shipped icon on it, nothing generated or painted. `coin` is the picture the coin is from, `centre` the coin\'s centre in px (x, y of px centres), `field` the distance in px from it short of which the yellow field lies and past which no px of the coin is touched, `reach` how far the flame\'s own glyph reaches from the centre (every shape reaches as far), `ink` the flame\'s own dark. Of each piece: `land` and `weapon` (the lead\'s order of Dec 8, 2026, 4:39 AM MT), `icon` the weapon\'s icon as shipped and its sha256, the piece\'s sha256, bytes and size, the `scale` the icon is brought down by, the px inked and their share of the field (the flame\'s own glyph: `coin_glyph_share_of_field`).',
        'coin': f'assets-src/ui-kit/{COIN}',
        'coin_sha256': COIN_SHA,
        'size': [w, h],
        'centre': [round(centre[0], 4), round(centre[1], 4)],
        'field': FIELD,
        'reach': round(reach, 4),
        'ink': [int(round(v)) for v in ink],
        'coin_glyph_px': glyph_px,
        'coin_glyph_share_of_field': round(glyph_px / float(field.sum()), 4),
        'pieces': {},
    }
    made = {}
    for name, (land, weapon, sha) in OF.items():
        icon = ROOT / ICONS / f'{weapon}.webp'
        if not icon.exists():
            faults.append(f'{ICONS}/{weapon}.webp is not in this tree')
            continue
        if sha256(icon.read_bytes()) != sha:
            faults.append(f'{ICONS}/{weapon}.webp is not the icon the badge {name} was made of (sha256): the items\' painter moved it; make the badge anew (run this script, hold the new sha256 here) and say so')
            continue
        px, said = badge(weapon, bare, field, ink, centre, reach, name in MIRRORED)
        if not np.array_equal(px[outside], np.clip(np.round(flame), 0, 255).astype(np.uint8)[outside]):
            faults.append(f'{name}: a px farther than {FIELD} px from the coin\'s centre is not the flame badge\'s')
        if said['ink_past_field_px']:
            faults.append(f'{name}: {said["ink_past_field_px"]} inked px lie past the field')
        made[name] = px
        piece = HERE / f'{name}.png'
        if not check:
            piece.write_bytes(png(px))
        if not piece.exists():
            faults.append(f'{piece.name} is not there (run assets-src/ui-kit/badges/make.py)')
            continue
        data = piece.read_bytes()
        if not np.array_equal(np.asarray(Image.open(io.BytesIO(data)).convert('RGBA')), px):
            faults.append(f'{piece.name} is not px for px what this script makes (run assets-src/ui-kit/badges/make.py)')
        index['pieces'][name] = {'land': land, 'weapon': weapon, 'icon': f'{ICONS}/{weapon}.webp', 'icon_sha256': sha, 'piece': f'badges/{piece.name}', 'sha256': sha256(data), 'bytes': len(data), 'size': [w, h], **said}
    text = json.dumps(index, indent=2) + '\n'
    at = HERE / 'index.json'
    if not check and not faults:
        at.write_text(text)
    if not faults and (not at.exists() or at.read_text() != text):
        faults.append('index.json is not what this script writes (run assets-src/ui-kit/badges/make.py)')
    for f in faults:
        print(f'badges: FAULT: {f}')
    if faults:
        return 1
    shares = ', '.join(f'{n} {p["ink_share_of_field"]}' for n, p in index['pieces'].items())
    print(f'badges: whole: {len(made)} pieces of {w} x {h} on the coin of {COIN}; each icon held by sha256; no px past {FIELD} px from the centre touched; the inked share of the field: {shares} (the flame\'s own glyph {index["coin_glyph_share_of_field"]})')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
