#!/usr/bin/env python3
"""Proof material only. Makes, by code, from painted pictures already in the repo:
  art/field_<shape>.jpg      the painted fight field of UI19-1..4, scaled to the shape's exact pixels,
                             with the painted Pause box covered by a patch of field
  art/pyre_nova.png, art/greatsword.png, art/whetstone.png   the three painted picture tiles of UI21-3 m3
  parts/card_parchment.png   a nine-slice card cut from the Greatsword card of UI21-3 m3 (added to parts.json)
No picture generator is used. Sources are written out first with the repo's own tool, for example:
  python3 research/round6/tools/clean_copy.py UI19-3 <SRC>/UI19-3 --width 0
Usage: python3 proof/make_art.py <SRC>      (SRC holds UI19-1..4/m1.jpg and UI21-3/m3.jpg)"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'screen_compose_pilot', 'src')

def patch(im, dst, src_xy, feather=10):
    x0, y0, x1, y1 = dst; w, h = x1-x0, y1-y0
    p = im.crop((src_xy[0], src_xy[1], src_xy[0]+w, src_xy[1]+h))
    m = Image.new('L', (w, h), 0); m.paste(255, (feather, feather, w-feather, h-feather)); m = m.filter(ImageFilter.GaussianBlur(feather/2))
    im.paste(p, (x0, y0), m)

# shape: (source tile, exact px, painted Pause box to cover (px), where the patch of field is copied from (px))
FIELDS = {'computer': ('UI19-1', (1920, 1080), (1812, 40, 1920, 146), (1812, 190)),
          'ipad': ('UI19-2', (2048, 1536), (1916, 52, 2048, 176), (1916, 230)),
          'upright_phone': ('UI19-3', (1179, 2556), (1046, 56, 1179, 184), (880, 600)),
          'sideways_phone': ('UI19-4', (2556, 1179), (2296, 46, 2430, 168), (2296, 200))}
for shape, (tile, size, dst, src) in FIELDS.items():
    im = Image.open(f'{SRC}/{tile}/m1.jpg').convert('RGB').resize(size, Image.LANCZOS)
    patch(im, dst, src)
    im.save(f'{ROOT}/art/field_{shape}.jpg', quality=90); print('art/field_%s.jpg' % shape, im.size)

card = Image.open(f'{SRC}/UI21-3/m3.jpg').convert('RGB')          # 852 x 1846
def chamfer_mask(W, H, c, ss=4):
    m = Image.new('L', (W*ss, H*ss), 0); cs = c*ss
    ImageDraw.Draw(m).polygon([(cs, 0), (W*ss-cs, 0), (W*ss, cs), (W*ss, H*ss-cs), (W*ss-cs, H*ss), (cs, H*ss), (0, H*ss-cs), (0, cs)], fill=255)
    return m.resize((W, H), Image.LANCZOS)
for name, box in [('pyre_nova', (70, 676, 279, 909)), ('greatsword', (70, 996, 280, 1200)), ('whetstone', (71, 1275, 281, 1494))]:
    t = card.crop(box).convert('RGBA'); t.putalpha(chamfer_mask(t.width, t.height, 9))      # the tile's own cut corners
    t.save(f'{ROOT}/art/{name}.png'); print(f'art/{name}.png', t.size)

# nine-slice parchment card from the Greatsword card of UI21-3 m3. Corners and a 14 px band of each edge are the
# painted pixels, feathered into the middle. The middle is a mirrored tile of a blank spot of parchment (no letters)
# with its slow light-to-dark drift taken out, so it can repeat without bands.
def mh(im):
    o = Image.new('RGB', (im.width*2, im.height)); o.paste(im, (0, 0)); o.paste(im.transpose(Image.FLIP_LEFT_RIGHT), (im.width, 0)); return o
def mv(im):
    o = Image.new('RGB', (im.width, im.height*2)); o.paste(im, (0, 0)); o.paste(im.transpose(Image.FLIP_TOP_BOTTOM), (0, im.height)); return o
def tile(im, w, h):
    o = Image.new('RGB', (w, h))
    for y in range(0, h, im.height):
        for x in range(0, w, im.width): o.paste(im, (x, y))
    return o
def flatten(im, radius=12):
    a = np.asarray(im).astype(float); low = np.asarray(im.filter(ImageFilter.GaussianBlur(radius))).astype(float)
    return Image.fromarray(np.clip(a - low + a.reshape(-1, 3).mean(0), 0, 255).astype('uint8'))
def feathered(piece, sides, f=7):
    """alpha mask that fades the piece out over f px on the named inner sides"""
    w, h = piece.size; m = np.ones((h, w))
    ramp = lambda n: np.clip(np.arange(n)/f, 0, 1)
    if 'r' in sides: m *= ramp(w)[::-1][None, :]
    if 'l' in sides: m *= ramp(w)[None, :]
    if 'b' in sides: m *= ramp(h)[::-1][:, None]
    if 't' in sides: m *= ramp(h)[:, None]
    return Image.fromarray((m*255).astype('uint8'))
x0, y0, x1, y1 = 42, 965, 809, 1220; L, T, R, B = 30, 26, 30, 26; band = 14
hx = (520, 620); vy = (1060, 1150); cen = mv(mh(flatten(card.crop((520, 1108, 780, 1146)))))
cw, ch = 2*(hx[1]-hx[0]), 2*(vy[1]-vy[0]); W, H = L+cw+R, T+ch+B
o = tile(cen, W, H)
for piece, pos, sides in [(mh(card.crop((hx[0], y0, hx[1], y0+band))), (L, 0), 'b'), (mh(card.crop((hx[0], y1-band, hx[1], y1))), (L, H-band), 't'),
                          (mv(card.crop((x0, vy[0], x0+band, vy[1]))), (0, T), 'r'), (mv(card.crop((x1-band, vy[0], x1, vy[1]))), (W-band, T), 'l')]:
    o.paste(piece, pos, feathered(piece, sides))
for (sx, sy, dx, dy, sides) in [(x0, y0, 0, 0, 'rb'), (x1-R, y0, W-R, 0, 'lb'), (x0, y1-B, 0, H-B, 'rt'), (x1-R, y1-B, W-R, H-B, 'lt')]:
    piece = card.crop((sx, sy, sx+L, sy+T)); o.paste(piece, (dx, dy), feathered(piece, sides))
c = 15; o = o.convert('RGBA'); o.putalpha(chamfer_mask(W, H, c)); o.save(f'{ROOT}/parts/card_parchment.png')
pj = f'{ROOT}/parts/parts.json'; P = json.load(open(pj))
P['card_parchment'] = dict(file='card_parchment.png', size=[W, H], slice=dict(left=L, top=T, right=R, bottom=B), default_slice_pt=11, repeat='round',
                           source='Round 5 UI21-3 m3 (Greatsword card), box 42,965,809,1220 px', chamfer=c,
                           clean='proof cut: corners and a 14 px band of each edge painted and feathered; middle is a mirrored, flattened tile of the blank parchment at 520,1108,780,1146')
json.dump(P, open(pj, 'w'), indent=1); print('parts/card_parchment.png', (W, H))
