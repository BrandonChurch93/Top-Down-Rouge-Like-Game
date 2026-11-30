#!/usr/bin/env python3
"""Cut stretchable kit parts (nine-slice) by code from the painted Pause pictures and the kit sheet.
Writes parts/<name>.png and parts/parts.json (slice margins in part px), and parts/_sheet.png (each part
stretched by code to a test size, to check seams)."""
import json
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
S = {'up': Image.open('src/UI26-3/m1.jpg').convert('RGB'),      # Round 5 UI26-3 m1, 852x1846
     'kit': Image.open('src/UI17-1_clean.png').convert('RGB'),  # Round 4 UI17-1 clean, 1671x941
     'hud': Image.open('src/UI64-1_m2.webp').convert('RGB')}    # Round 6 UI64-1 m2, 852x1846 (undimmed HUD)
META = {}

def mirror_h(im):  # seamless tile along x
    o = Image.new('RGB', (im.width*2, im.height)); o.paste(im, (0, 0)); o.paste(im.transpose(Image.FLIP_LEFT_RIGHT), (im.width, 0)); return o
def mirror_v(im):
    o = Image.new('RGB', (im.width, im.height*2)); o.paste(im, (0, 0)); o.paste(im.transpose(Image.FLIP_TOP_BOTTOM), (0, im.height)); return o
def tile_to(im, w, h):
    o = Image.new('RGB', (w, h))
    for y in range(0, h, im.height):
        for x in range(0, w, im.width): o.paste(im, (x, y))
    return o

def octagon(w, h, c, ss=4):
    m = Image.new('L', (w*ss, h*ss), 0); c *= ss; W, H = w*ss, h*ss
    ImageDraw.Draw(m).polygon([(c, 0), (W-c, 0), (W, c), (W, H-c), (W-c, H), (c, H), (0, H-c), (0, c)], fill=255)
    return m.resize((w, h), Image.LANCZOS)

def assemble(name, src, box, m, hx, vy=None, centre=None, band=None, chamfer=0, clean='', note='', fix=None):
    """box: outer box of the painted part. m=(l,t,r,b) slice margins. hx: clean x range used for the top and
    bottom edges; vy: clean y range for the left and right edges. centre: clean box for the middle (default
    hx by vy). band: if set, only this many px of each edge are kept from the paint and the rest of the edge
    is filled with the centre texture (used when lettering or rows sit inside the margin)."""
    im = S[src]; x0, y0, x1, y1 = box; l, t, r, b = m
    my = vy is not None            # plates keep their whole end cap (no mirror in y); frames mirror a clean run
    if vy is None: vy = (y0+t, y1-b)
    mv = mirror_v if my else (lambda q: q)
    cw, ch = 2*(hx[1]-hx[0]), (2 if my else 1)*(vy[1]-vy[0])
    cen = im.crop(centre) if centre else im.crop((hx[0], vy[0], hx[1], vy[1]))
    cen_t = tile_to(mirror_v(mirror_h(cen)) if (my or centre) else mirror_h(cen), cw + l + r, ch + t + b)
    W, H = l + cw + r, t + ch + b
    o = cen_t.copy() if band else Image.new('RGB', (W, H))
    o.paste(cen_t.crop((0, 0, cw, ch)), (l, t))
    bt = band or t; bb = band or b; bl = band or l; br = band or r
    o.paste(mirror_h(im.crop((hx[0], y0, hx[1], y0+bt))), (l, 0))
    o.paste(mirror_h(im.crop((hx[0], y1-bb, hx[1], y1))), (l, H-bb))
    o.paste(mv(im.crop((x0, vy[0], x0+bl, vy[1]))), (0, t))
    o.paste(mv(im.crop((x1-br, vy[0], x1, vy[1]))), (W-br, t))
    o.paste(im.crop((x0, y0, x0+l, y0+t)), (0, 0)); o.paste(im.crop((x1-r, y0, x1, y0+t)), (W-r, 0))
    o.paste(im.crop((x0, y1-b, x0+l, y1)), (0, H-b)); o.paste(im.crop((x1-r, y1-b, x1, y1)), (W-r, H-b))
    if fix: fix(o, cen_t, W, H)
    o = o.convert('RGBA')
    if chamfer: o.putalpha(octagon(W, H, chamfer))
    o.save(f'parts/{name}.png')
    META[name] = dict(file=f'{name}.png', size=[W, H], slice=dict(left=l, top=t, right=r, bottom=b), source=src,
                      source_box=list(box), painted_height_px=y1-y0, chamfer=chamfer, clean=clean, note=note)
    return o

def lum_alpha(name, src, box, lo=45, hi=105, note=''):
    a = np.asarray(S[src].crop(box)).astype(float); v = a.max(2)
    al = np.clip((v-lo)/(hi-lo), 0, 1)*255
    o = Image.fromarray(np.dstack([a, al]).astype('uint8'), 'RGBA'); o.save(f'parts/{name}.png')
    META[name] = dict(file=f'{name}.png', size=list(o.size), slice=None, source=src, source_box=list(box),
                      clean='cut-out by brightness (dark plate keyed out); edges rough', note=note)

def rect(name, src, box, note=''):
    o = S[src].crop(box); o.save(f'parts/{name}.png')
    META[name] = dict(file=f'{name}.png', size=list(o.size), slice=None, source=src, source_box=list(box),
                      clean='opaque crop with its dark backing', note=note)

# ---- stretchable parts
def frame_fix(o, cen, W, H):   # the bottom corners held the corners of RESTART and LEAVE: floor them over
    o.paste(cen.crop((0, 0, 40, 36)), (36, H-76)); o.paste(cen.crop((0, 0, 40, 36)), (W-76, H-76))
assemble('panel_frame', 'up', (48, 276, 803, 1796), (76, 76, 76, 76), hx=(126, 160), vy=(900, 1100),
         centre=(110, 375, 165, 460), band=30, fix=frame_fix,
         clean='mostly clean: corners and a 30 px band of each edge from letter-free spots; centre is a mirrored tile of a 55 x 85 px blank spot left of the title; PATCH: the inner part of the two bottom corners (button corners) floored over',
         note='top edge strip is only 34 px wide (the laurels cover the rest)')
assemble('btn_gold', 'kit', (157, 361, 650, 468), (40, 16, 40, 16), hx=(197, 262), chamfer=27,
         clean='clean: both end caps with rivets, centre from the 65 px strip between the left rivet and the B of Begin Run',
         note='from the kit sheet UI17-1 (Begin Run)')
assemble('btn_iron', 'up', (436, 1651, 776, 1757), (32, 16, 32, 16), hx=(543, 580), chamfer=23,
         clean='clean: end caps, centre from the 37 px strip between the door icon and the L of LEAVE',
         note='from the upright Pause LEAVE button; no rivets on this plate')
assemble('tab_selected', 'up', (106, 660, 426, 737), (30, 12, 36, 12), hx=(138, 188), chamfer=14,
         clean='clean: end caps with rivets, centre from the strip between the rivet and the B of BUILD; painted glow not kept')
assemble('tab_unselected', 'up', (440, 658, 756, 737), (20, 12, 20, 12), hx=(464, 524), chamfer=13,
         clean='clean: centre from the strip left of STATS')
assemble('stat_plate', 'up', (88, 513, 766, 628), (34, 14, 34, 14), hx=(126, 158), chamfer=26,
         clean='clean: end caps with rivets, centre from the strip left of Time')
assemble('row_plate', 'up', (90, 764, 733, 936), (14, 14, 14, 14), hx=(620, 700), vy=(800, 900), chamfer=7,
         clean='clean: centre from the blank right end of the Greatsword row')
assemble('slot', 'up', (115, 783, 259, 919), (14, 14, 14, 14), hx=(150, 225), vy=(815, 885), centre=(620, 800, 700, 900), band=9, chamfer=7,
         clean='patched: the sword sits inside the slot, so only a 9 px band of each edge is paint and the middle is the row texture')
assemble('pause_box', 'hud', (731, 50, 841, 156), (22, 22, 22, 22), hx=(756, 790), vy=(74, 100), centre=(752, 96, 762, 124), band=13, chamfer=18,
         clean='patched: glyph removed by taking the centre from a blank corner of the box; source is small (110 px) and soft',
         note='from Round 6 UI64-1 m2 HUD, undimmed')
# ---- fixed art pieces
lum_alpha('pause_glyph', 'hud', (762, 76, 816, 134), 60, 150)
lum_alpha('icon_gear', 'up', (470, 1545, 537, 1615))
lum_alpha('icon_restart', 'up', (125, 1673, 187, 1735))
lum_alpha('icon_door', 'up', (489, 1666, 540, 1740))
lum_alpha('icon_coin', 'up', (358, 563, 415, 612))
lum_alpha('icon_skull', 'up', (578, 563, 620, 612))
lum_alpha('pip', 'up', (304, 838, 333, 868))
lum_alpha('divider', 'up', (160, 462, 694, 502), 40, 110)
# play icon: circle mask
bx = (122, 1545, 193, 1616); o = S['up'].crop(bx).convert('RGBA'); w, h = o.size
m = Image.new('L', (w*4, h*4), 0); ImageDraw.Draw(m).ellipse((4, 4, w*4-5, h*4-5), fill=255); o.putalpha(m.resize((w, h), Image.LANCZOS)); o.save('parts/icon_play.png')
META['icon_play'] = dict(file='icon_play.png', size=[w, h], slice=None, source='up', source_box=list(bx), clean='cut-out with a circle mask; a little gold plate shows at the rim')
for i, (ya, yb) in enumerate([(791, 910), (976, 1094), (1160, 1271), (1337, 1451)]):
    rect(f'icon_weapon{i+1}', 'up', (123, ya, 251, yb), note='weapon picture with the slot floor behind it; the game has these as separate icons already')
# crest: seal and laurels with the frame band under them; alpha by colour above the frame, feather at sides and bottom
bx = (150, 226, 702, 372); a = np.asarray(S['up'].crop(bx)).astype(float); H, W = a.shape[:2]
r, g, b = a[..., 0], a[..., 1], a[..., 2]
al = np.ones((H, W)); top = 276 - bx[1]
red = ((r > 60) & (r > 1.7*g) & (r > 1.7*b)).astype(float)
red = np.asarray(Image.fromarray((red*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2)))/255
al[:top] = red[:top]
fe = 14; ramp = np.linspace(0, 1, fe)
al[:, :fe] *= ramp; al[:, -fe:] *= ramp[::-1]; al[-fe:, :] *= ramp[::-1][:, None]
o = Image.fromarray(np.dstack([a, al*255]).astype('uint8'), 'RGBA'); o.save('parts/crest.png')
META['crest'] = dict(file='crest.png', size=[W, H], slice=None, source='up', source_box=list(bx), frame_top_row=top,
                     clean='patched: above the frame the seal is keyed by its red; below it the frame band and panel floor stay under the laurels and fade out at the sides')
json.dump(META, open('parts/parts.json', 'w'), indent=1)

# ---- test sheet: stretch each nine-slice part by code
def nine(part, w, h, scale):
    im = Image.open(f'parts/{part}.png').convert('RGBA'); s = META[part]['slice']; l, t, r, b = s['left'], s['top'], s['right'], s['bottom']
    L, T, R, B = [round(v*scale) for v in (l, t, r, b)]; W, H = im.size
    o = Image.new('RGBA', (w, h))
    xs = [(0, l, 0, L), (l, W-r, L, w-R), (W-r, W, w-R, w)]; ys = [(0, t, 0, T), (t, H-b, T, h-B), (H-b, H, h-B, h)]
    for (sx0, sx1, dx0, dx1) in xs:
        for (sy0, sy1, dy0, dy1) in ys:
            if dx1 > dx0 and dy1 > dy0: o.paste(im.crop((sx0, sy0, sx1, sy1)).resize((dx1-dx0, dy1-dy0), Image.LANCZOS), (dx0, dy0))
    return o
sheet = Image.new('RGB', (2000, 1150), (20, 19, 18)); d = ImageDraw.Draw(sheet)
tests = [('panel_frame', 700, 500, 1.0), ('btn_gold', 600, 168, 168/107), ('btn_gold', 360, 156, 156/107), ('btn_iron', 600, 156, 156/106), ('btn_iron', 330, 156, 156/106),
         ('tab_selected', 420, 156, 156/77), ('tab_unselected', 420, 156, 156/79), ('stat_plate', 700, 150, 1.3), ('row_plate', 700, 170, 1.3), ('slot', 140, 140, 1.3), ('pause_box', 144, 144, 144/106)]
x, y, rowh = 20, 20, 0
for p, w, h, sc in tests:
    if x + w > 1980: x, y, rowh = 20, y + rowh + 40, 0
    sheet.paste(nine(p, w, h, sc), (x, y), nine(p, w, h, sc)); d.text((x, y + h + 4), f'{p} {w}x{h}px', fill=(230, 230, 230)); x += w + 30; rowh = max(rowh, h)
x, y = 20, y + rowh + 50
for p in ['crest', 'divider', 'icon_play', 'icon_gear', 'icon_restart', 'icon_door', 'icon_coin', 'icon_skull', 'pip', 'pause_glyph', 'icon_weapon1', 'icon_weapon2']:
    im = Image.open(f'parts/{p}.png').convert('RGBA'); sheet.paste((70, 40, 90), (x, y, x+im.width, y+im.height)); sheet.paste(im, (x, y), im); x += im.width + 20
sheet.save('parts/_sheet.png'); print('ok', len(META), 'parts')
