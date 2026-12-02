#!/usr/bin/env python3
"""Placeholder kit parts, until the painted parts land. Writes parts/<id>.webp and parts/parts.json.

  python3 parts/make_placeholders.py [--pilot DIR]

Every part and state of the kit order (kit/kit_parts.json) gets an entry under the kit's own id, with
"placeholder": true. Two sources:
  pilot   the pilot's proof cuts (DIR, default ../dk_decisions/round7/compose_tool/parts): the painted caps and
          corners are kept; the plain run between them is rebuilt long, from the cut's own colour profile plus
          grain, so the tool never has to stretch or tile it.
  code    a plain plate drawn here in the part's colours.
When the painted parts land: python3 load_kit.py <the kit's folder> takes them in with their status (KP42).
This script writes every picture and parts.json again: pieces taken in by load_kit.py are lost. Do not run it after a load,
and not while layout writers are drawing (the pictures are written in place).
Kinds: plate (caps keep their shape, the middle is cropped from the run), frame (corners keep their shape, edges
are cropped from the runs, the centre is hollow; a floor is cropped in behind it), piece (scaled whole), floor."""
import json, os, sys, argparse, zlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ap = argparse.ArgumentParser(); ap.add_argument('--pilot', default=os.path.join(ROOT, '..', 'dk_decisions', 'round7', 'compose_tool', 'parts'))
A = ap.parse_args(); PILOT = os.path.abspath(A.pilot)
PP = json.load(open(os.path.join(PILOT, 'parts.json')))
OUT = {}


def rng(name): return np.random.default_rng(zlib.crc32(name.encode()))


def grain(name, w, h, amp=5.0):
    """Soft grain in several sizes: an array h x w, mean 0, about +-amp."""
    r = rng(name); acc = np.zeros((h, w), float)
    for cell, wt in ((3, .45), (11, .3), (37, .25)):
        small = r.normal(0, 1, (max(2, h // cell + 2), max(2, w // cell + 2)))
        im = Image.fromarray(((small * 40) + 128).clip(0, 255).astype('uint8')).resize((w, h), Image.BICUBIC)
        acc += (np.asarray(im).astype(float) - 128) / 40 * wt
    return acc * amp


def save(pid, im, **entry):
    f = pid + '.webp'; im.save(os.path.join(HERE, f), 'WEBP', quality=90, method=4, exact=True)
    e = dict(file=f, size=list(im.size), placeholder=True); e.update(entry); OUT[pid] = e
    return e


def pilot(name): return Image.open(os.path.join(PILOT, PP[name]['file'])).convert('RGBA')


def tint(im, rgb, sat=1.0):
    """Recolour a cut: keep its light and shade, take the hue of rgb."""
    a = np.asarray(im).astype(float); lum = (a[..., :3] @ [0.299, 0.587, 0.114]) / 255
    c = np.array(rgb, float); out = a.copy()
    out[..., :3] = np.clip(lum[..., None] ** 0.85 * c * 1.9 * sat, 0, 255)
    return Image.fromarray(out.astype('uint8'), 'RGBA')


def long_plate(pid, src, capl, capr, run_len, src_name=None, **entry):
    """left cap | long run | right cap. The run is the cut's own column profile, repeated, plus grain."""
    a = np.asarray(src).astype(float); h, w = a.shape[:2]
    mid = a[:, capl:w - capr]; prof = np.median(mid, axis=1)                    # h x 4
    run = np.repeat(prof[:, None, :], run_len, axis=1)
    resid = float(np.std(mid[..., :3] - prof[:, None, :3])); g = grain(pid, run_len, h, min(7.0, max(2.0, resid * .7)))
    solid = run[..., 3] > 200; run[..., :3] = np.clip(run[..., :3] + g[..., None] * solid[..., None], 0, 255)
    out = np.concatenate([a[:, :capl], run, a[:, w - capr:]], axis=1)
    # blend 6 px at each join so no seam shows
    for x0, side in ((capl, 1), (capl + run_len, -1)):
        for i in range(6):
            t = (i + 1) / 7; xa = x0 + (i if side == 1 else -i - 1); xb = (capl - 1) if side == 1 else (capl + run_len)
            out[:, xa] = out[:, xa] * t + out[:, xb] * (1 - t)
    im = Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA')
    return save(pid, im, kind='plate', caps=[capl, capr], run=run_len, made='pilot cut ' + (src_name or '') + ': painted caps, run rebuilt from its colour profile', **entry)


def long_frame(pid, src, sl, run_w, run_h, src_name=None, **entry):
    """corners from the cut; the four edges rebuilt long; the centre left clear (hollow)."""
    a = np.asarray(src).astype(float); h, w = a.shape[:2]; l, t, r, b = sl['left'], sl['top'], sl['right'], sl['bottom']
    W, H = l + run_w + r, t + run_h + b; out = np.zeros((H, W, 4), float)
    out[:t, :l] = a[:t, :l]; out[:t, W - r:] = a[:t, w - r:]; out[H - b:, :l] = a[h - b:, :l]; out[H - b:, W - r:] = a[h - b:, w - r:]
    def edge(strip, n, axis, nm):      # strip: the cut's edge; returns it n long
        prof = np.median(strip, axis=axis)
        if axis == 1: e = np.repeat(prof[:, None, :], n, axis=1); g = grain(pid + nm, n, strip.shape[0], 4.0)
        else: e = np.repeat(prof[None, :, :], n, axis=0); g = grain(pid + nm, strip.shape[1], n, 4.0)
        solid = e[..., 3] > 200; e[..., :3] = np.clip(e[..., :3] + g[..., None] * solid[..., None], 0, 255); return e
    out[:t, l:W - r] = edge(a[:t, l:w - r], run_w, 1, 't'); out[H - b:, l:W - r] = edge(a[h - b:, l:w - r], run_w, 1, 'b')
    out[t:H - b, :l] = edge(a[t:h - b, :l], run_h, 0, 'l'); out[t:H - b, W - r:] = edge(a[t:h - b, w - r:], run_h, 0, 'r')
    # the band is the outer part of each edge; clear what belongs to the centre (alpha by the cut's own band width)
    band = entry.pop('band', None)
    if band:
        out[band:H - band, band:W - band, 3] = 0
    dark = entry.pop('clear_dark', None)   # (from px, luminance): the cut's dark inside of the gold line belongs to the floor, not the band
    if dark:
        from scipy import ndimage
        d0, lum = dark; L = out[..., :3] @ np.array([.299, .587, .114]); deep = np.zeros((H, W), bool); deep[d0:H - d0, d0:W - d0] = True
        m = ((L < lum) & deep) | (out[..., 3] == 0) & deep; lab, _ = ndimage.label(m); keep = lab == lab[H // 2, W // 2]
        keep = ndimage.binary_opening(keep, iterations=1) | (out[..., 3] == 0)
        soft = ndimage.gaussian_filter(keep.astype(float), 0.8); out[..., 3] = out[..., 3] * (1 - np.clip(soft * 1.6 - .3, 0, 1))
        lab, _ = ndimage.label(out[..., 3] > 30); big = np.bincount(lab.ravel())[1:].argmax() + 1; out[..., 3] *= (lab == big)   # loose specks go too
    im = Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA')
    return save(pid, im, kind='frame', slice=dict(left=l, top=t, right=r, bottom=b), run=[run_w, run_h],
                made='pilot cut ' + (src_name or '') + ': painted corners, edges rebuilt from their colour profile, centre cleared', **entry)


# ---------- plates drawn by code
MAT = {   # top, bottom, dark edge, light line
 'gold':      ((246, 200, 96), (176, 112, 26), (70, 40, 6), (255, 236, 170)),
 'iron':      ((66, 61, 55), (33, 30, 27), (10, 8, 6), (150, 126, 80)),
 'dark':      ((30, 25, 20), (14, 11, 8), (5, 4, 3), (128, 100, 52)),
 'groove':    ((8, 6, 5), (24, 20, 16), (3, 2, 2), (96, 80, 52)),
 'danger':    ((150, 42, 34), (84, 20, 17), (30, 6, 5), (226, 168, 98)),
 'red':       ((226, 78, 62), (140, 28, 26), (60, 8, 8), (255, 170, 150)),
 'cyan':      ((120, 232, 244), (28, 140, 168), (6, 52, 66), (214, 250, 255)),
 'goldfill':  ((255, 222, 120), (214, 140, 30), (96, 56, 8), (255, 244, 200)),
 'parchment': ((238, 220, 172), (208, 182, 124), (96, 66, 26), (250, 240, 208)),
 'green':     ((122, 190, 96), (52, 112, 46), (16, 44, 14), (200, 240, 170)),
 'steel':     ((176, 180, 186), (92, 96, 104), (26, 28, 32), (232, 236, 240)),
 'violet':    ((150, 110, 200), (74, 46, 120), (26, 12, 50), (214, 190, 250)),
 'ember':     ((240, 140, 60), (150, 60, 16), (56, 18, 4), (255, 214, 150)),
}
SS = 2


def outline(w, h, shape, c):
    """polygon points of a plate w x h; c is the corner cut."""
    if shape == 'point': return [(0, h / 2), (c, 0), (w - c, 0), (w, h / 2), (w - c, h), (c, h)]
    if shape == 'notch': return [(0, 0), (w, 0), (w - c, h / 2), (w, h), (0, h), (c, h / 2)]
    return [(c, 0), (w - c, 0), (w, c), (w, h - c), (w - c, h), (c, h), (0, h - c), (0, c)]


def mask_shape(w, h, shape, c, inset=0):
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m); i = inset
    if w - 2 * i < 2 or h - 2 * i < 2: return m
    if shape in ('round', 'pill'):
        r = (h - 2 * i) / 2 if shape == 'pill' else max(0, c - i)
        d.rounded_rectangle([i, i, w - 1 - i, h - 1 - i], radius=min(r, (h - 2 * i) / 2, (w - 2 * i) / 2), fill=255)
    elif shape == 'ellipse': d.ellipse([i, i, w - 1 - i, h - 1 - i], fill=255)
    else:
        pts = outline(w - 2 * i, h - 2 * i, shape, max(0, c - i * 0.4)); d.polygon([(x + i, y + i) for x, y in pts], fill=255)
    return m


def code_plate(name, w, h, mat, shape='chamfer', c=None, border=None, line=True, hollow=0, grain_amp=3.0, rivets=False, alpha=255):
    """A plain plate in the material's colours, w x h px. hollow > 0: only a band that wide is kept."""
    top, bot, edge, lite = MAT[mat]; W, H = w * SS, h * SS
    c = (h * 0.22 if c is None else c) * SS; border = max(2, round(h * 0.07)) if border is None else border; bd = border * SS
    ys = np.linspace(0, 1, H)[:, None, None]; body = np.array(top, float) * (1 - ys) + np.array(bot, float) * ys
    body = np.repeat(body, W, axis=1) + grain(name, W, H, grain_amp * 1.2)[..., None]
    # a light top edge and a darker foot inside the plate
    body[: max(1, H // 9)] *= 1.10; body[-max(1, H // 8):] *= 0.86
    im = Image.fromarray(body.clip(0, 255).astype('uint8'), 'RGB').convert('RGBA')
    m_out = mask_shape(W, H, shape, c); m_in = mask_shape(W, H, shape, c, bd)
    edge_im = Image.new('RGBA', (W, H), edge + (255,))
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.paste(edge_im, (0, 0), m_out); out.paste(im, (0, 0), m_in)
    if line:
        lw = max(SS, round(bd * 0.45)); m1 = mask_shape(W, H, shape, c, bd + SS); m2 = mask_shape(W, H, shape, c, bd + SS + lw)
        ring = ImageChops.subtract(m1, m2); out.paste(Image.new('RGBA', (W, H), lite + (255,)), (0, 0), ring)
    if rivets:
        d = ImageDraw.Draw(out); r = H * 0.07
        for cx in (H * 0.34, W - H * 0.34):
            d.ellipse([cx - r, H / 2 - r, cx + r, H / 2 + r], fill=lite + (255,), outline=edge + (255,), width=SS)
    if hollow:
        hole = mask_shape(W, H, shape, c, hollow * SS); a = np.asarray(out).copy(); a[..., 3] = np.minimum(a[..., 3], 255 - np.asarray(hole))
        # an inner dark line at the band's inside
        out = Image.fromarray(a, 'RGBA')
    out = out.resize((w, h), Image.LANCZOS)
    if alpha < 255:
        a = np.asarray(out).copy(); a[..., 3] = (a[..., 3].astype(float) * alpha / 255).astype('uint8'); out = Image.fromarray(a, 'RGBA')
    return out


def ramp(pid, top, bottom, gloss, read):
    """RULINGS-3 G22 way 5: a bar fill is not a picture. compose.py draws it: a ramp from top to bottom and a gloss line in the top third."""
    OUT[pid] = dict(kind='ramp', top=top, bottom=bottom, gloss=gloss, by_code=True, made='by code (G22 way 5). Colours: ' + read)
    f = os.path.join(HERE, pid + '.webp')
    if os.path.exists(f): os.remove(f)


def cplate(pid, h, mat, shape='chamfer', ratio=8, cap=None, **kw):
    """a code plate saved as kind plate: caps of `cap` px at each end, the rest is the run."""
    entry = {k: kw.pop(k) for k in list(kw) if k in ('effect', 'effect_shadow', 'std_h', 'label', 'way', 'grain_from')}
    cap = round(h * 0.6) if cap is None else cap; w = round(h * ratio) + 2 * cap
    im = code_plate(pid, w, h, mat, shape, **kw)
    return save(pid, im, kind='plate', caps=[cap, cap], run=w - 2 * cap, made=f'drawn by code: {mat} plate', **entry)


def cframe(pid, corner, band, mat, run=(900, 700), shape='chamfer', floor=None, floor_fill=None, slice_pt=None, **kw):
    entry = {k: kw.pop(k) for k in list(kw) if k in ('effect', 'effect_shadow', 'fixed')}
    w, h = run[0] + 2 * corner, run[1] + 2 * corner
    im = code_plate(pid, w, h, mat, shape, c=kw.pop('c', corner * 0.45), border=max(2, band // 4), hollow=band, **kw)
    e = save(pid, im, kind='frame', slice=dict(left=corner, top=corner, right=corner, bottom=corner), run=list(run), band=band,
             made=f'drawn by code: {mat} frame', **entry)
    if floor: e['floor'] = floor
    if floor_fill: e['floor_fill'] = floor_fill
    if slice_pt: e['slice_pt'] = slice_pt
    return e


def cpiece(pid, im, **entry): return save(pid, im, kind='piece', made=entry.pop('made', 'drawn by code'), **entry)


def disc(name, d, mat, rim=None, hollow=0, glyph=None):
    im = code_plate(name, d, d, mat, 'ellipse', border=rim or max(2, d // 12), hollow=hollow)
    return im


def floor(pid, mean, amp, size=(1536, 1024)):
    w, h = size; g = grain(pid, w, h, amp); big = grain(pid + 'b', w // 8, h // 8, amp * 1.4)
    big = np.asarray(Image.fromarray((big + 128).clip(0, 255).astype('uint8')).resize((w, h), Image.BICUBIC)).astype(float) - 128
    a = np.array(mean, float)[None, None, :] + (g + big)[..., None] * np.array([1.0, 0.95, 0.85])
    im = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGB')
    f = pid + '.webp'; im.save(os.path.join(HERE, f), 'WEBP', quality=84, method=4)
    OUT[pid] = dict(file=f, size=[w, h], kind='floor', px_per_pt=2, placeholder=True, made='drawn by code: plain field with grain')


def states(pid, mapping, default):
    OUT[pid] = dict(states=mapping, default_state=default, placeholder=True)


# =====================================================================================================================
# panels, floors
long_frame('panel.frame', pilot('panel_frame'), PP['panel_frame']['slice'], 1000, 2100, 'panel_frame', band=42, clear_dark=(22, 46), slice_pt=35,
           floor='floor.iron', floor_inset=0.3, effect='panel_shadow')
floor('floor.iron', (27, 24, 21), 3.2)
floor('floor.parchment', (232, 205, 150), 4.5)
floor('fill.goldleaf', (236, 178, 62), 7.0)
pf = long_frame('panel.parchment.frame', pilot('card_parchment'), PP['card_parchment']['slice'], 1100, 900, 'card_parchment', band=20, slice_pt=11,
                floor='floor.parchment', floor_inset=0.3, effect='plate_shadow')
cpiece('panel.crest', pilot('crest'), made='pilot cut crest')
cr = pilot('crest'); s = cr.crop((205, 0, 347, 142)); m = Image.new('L', s.size, 0); ImageDraw.Draw(m).ellipse([2, 2, 139, 139], fill=255)
s.putalpha(ImageChops.multiply(s.getchannel('A'), m.filter(ImageFilter.GaussianBlur(1)))); cpiece('seal', s, made='pilot cut: the seal of the crest')
cpiece('divider', pilot('divider'), made='pilot cut divider (scaled whole; the painted one is a three-slice)')
long_plate('header.plate', pilot('stat_plate'), 34, 34, 900, 'stat_plate', effect_shadow=True)
cplate('header.bar', 224, 'iron', 'round', ratio=9, cap=40, c=0, border=6, grain_amp=4.0)
cplate('section.strip.iron', 128, 'iron', 'chamfer', ratio=7.86, way=1)
cplate('section.strip.gold', 128, 'gold', 'chamfer', ratio=7.86, way=1)
states('section.strip', {'iron': 'section.strip.iron', 'gold': 'section.strip.gold'}, 'iron')
cframe('tooltip', 40, 16, 'dark', run=(900, 300), shape='round', c=28, floor_fill='#16120d', slice_pt=8, effect='plate_shadow')
tp = Image.new('RGBA', (96, 48), (0, 0, 0, 0)); d = ImageDraw.Draw(tp); d.polygon([(0, 0), (96, 0), (48, 48)], fill=(22, 18, 13, 255))
d.line([(0, 0), (48, 48), (96, 0)], fill=MAT['dark'][3] + (255,), width=5); cpiece('tooltip.pointer', tp, made='drawn by code: the pointer, tip down; rotate it to face the thing')

# buttons, tabs, chips
long_plate('button.gold', pilot('btn_gold'), 40, 40, 900, 'btn_gold', effect='glow_gold', effect_shadow=True)
long_plate('button.iron', pilot('btn_iron'), 32, 32, 900, 'btn_iron', effect_shadow=True)
def face_to(im, hexc, capl, capr):
    """kit order section 1b: the iron piece with its face recoloured inside its mask, light and shade kept, the face's mean at hexc"""
    a = np.asarray(im).astype(float); h, w = a.shape[:2]; c = np.array([int(hexc[i:i + 2], 16) for i in (1, 3, 5)], float)
    lum = a[..., :3] @ [0.299, 0.587, 0.114]; m = np.zeros((h, w)); y0, y1, x0, x1 = round(h * .17), round(h * .83), round(capl * .75), w - round(capr * .75); m[y0:y1, x0:x1] = 1
    from scipy import ndimage
    m = ndimage.gaussian_filter(m, 2.0) * (a[..., 3] > 200); mean = (lum * m).sum() / max(1, m.sum())
    rec = np.clip(c[None, None, :] + (lum[..., None] - mean) * 1.0, 0, 255); out = a.copy(); out[..., :3] = a[..., :3] * (1 - m[..., None]) + rec * m[..., None]
    return Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA')
OUT['button.danger'] = dict(copy_of='button.iron', tint='#CC2C16', by_code=True, made='button.iron with its face recoloured inside its mask by compose.py (RULINGS-3 I3)')
OUT['button.warn'] = dict(copy_of='button.iron', tint='#5D2B28', by_code=True, made='button.iron with its face tinted inside its mask by compose.py (kit list, G7)')
OUT['button.danger.wrong'] = dict(copy_of='button.iron', tint='#CD2449', checked_as='button.danger', by_code=True, made='for the wrong-on-purpose proof only: tinted to another red and held to the rule of button.danger')
for _f in ('button.danger.webp', 'button.warn.webp'):
    if os.path.exists(os.path.join(HERE, _f)): os.remove(os.path.join(HERE, _f))
long_plate('button.small.iron', pilot('btn_iron'), 32, 32, 500, 'btn_iron', effect_shadow=True)
long_plate('button.small.gold', pilot('btn_gold'), 40, 40, 500, 'btn_gold', effect='glow_gold_soft', effect_shadow=True)
states('button.small', {'iron': 'button.small.iron', 'gold': 'button.small.gold'}, 'iron')
long_frame('button.iconbox', pilot('pause_box'), PP['pause_box']['slice'], 300, 300, 'pause_box', slice_pt=10, floor_fill='#17130f', floor_inset=0.5, effect='plate_shadow', fixed=True)
long_plate('tab.selected', pilot('tab_selected'), 30, 36, 500, 'tab_selected', effect='glow_gold_soft', effect_shadow=True)
long_plate('tab.unselected', pilot('tab_unselected'), 20, 20, 500, 'tab_unselected', effect_shadow=True)
states('tab', {'selected': 'tab.selected', 'unselected': 'tab.unselected'}, 'unselected')
cplate('chip.unselected', 144, 'iron', 'pill', ratio=5, cap=72)
cplate('chip.selected', 144, 'gold', 'pill', ratio=5, cap=72, effect='glow_gold_soft')
states('chip', {'selected': 'chip.selected', 'unselected': 'chip.unselected'}, 'unselected')

# bars
cplate('bar.health.track', 104, 'groove', 'round', ratio=4.86, cap=24, c=14, border=8, way=1)
ramp('bar.fill.red', '#C11A17', '#870F0E', '#D11F1B', 'MEASURED by the compose tool builder on UI17-1_clean.png, health bar, x 785 to 1625: median of rows 66 to 78, of rows 84 to 98, and the lightest row (80)')
cplate('bar.xp.track', 64, 'groove', 'round', ratio=2, cap=16, c=6, border=5, way=3, grain_from='floor.iron')
ramp('bar.fill.cyan', '#0B91D4', '#0B7AB5', '#8AE0FE', 'MEASURED by the compose tool builder on UI17-1_clean.png, experience bar, x 785 to 1420: rows 160, 165 and 154')
cplate('bar.boss.track', 104, 'groove', 'chamfer', ratio=2, cap=30, border=8, way=3, grain_from='floor.iron')
cpiece('bar.boss.notch', code_plate('bar.boss.notch', 24, 136, 'gold', 'chamfer', c=4, border=3, line=False))
cframe('bar.boss.dread', 40, 14, 'violet', run=(1700, 100), slice_pt=6)
cpiece('bar.boss.twin', code_plate('bar.boss.twin', 72, 124, 'gold', 'point', c=30, border=5))
cplate('bar.escape.track', 48, 'groove', 'round', ratio=2, cap=10, c=5, border=4, way=3, grain_from='floor.iron')
ramp('bar.fill.gold', '#F6AD35', '#D18019', '#FFDE78', 'PROPOSAL: UI17-1 shows no gold fill. Top and bottom are the gold button face of that sheet (rows 377 and 449, MEASURED by the compose tool builder); the gloss is a guess')
cplate('bar.groove.track', 48, 'groove', 'pill', ratio=2, cap=24, border=4, way=3, grain_from='floor.iron')
tf = Image.new('RGBA', (176, 104), (0, 0, 0, 0)); d = ImageDraw.Draw(tf); d.polygon([(0, 52), (60, 20), (88, 0), (116, 20), (176, 52), (116, 84), (88, 104), (60, 84)], fill=MAT['gold'][1] + (255,), outline=MAT['gold'][3] + (255,))
cpiece('timer.flourish', tf)

# pips
def pip(kind, filled):
    n = 64; im = Image.new('RGBA', (n * 2, n * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im); N = n * 2
    col = MAT['goldfill'][0] + (255,) if filled else (28, 23, 18, 255); ol = MAT['gold'][2] + (255,) if filled else MAT['iron'][3] + (255,)
    if kind == 'diamond': pts = [(N / 2, 4), (N - 4, N / 2), (N / 2, N - 4), (4, N / 2)]; d.polygon(pts, fill=col, outline=ol, width=8)
    elif kind == 'dot': d.ellipse([8, 8, N - 8, N - 8], fill=col, outline=ol, width=8)
    elif kind == 'square': d.rounded_rectangle([10, 10, N - 10, N - 10], radius=10, fill=col, outline=ol, width=8)
    else:
        import math
        pts = []
        for i in range(10):
            r = (N / 2 - 4) if i % 2 == 0 else (N / 2 - 4) * 0.45; a = -math.pi / 2 + i * math.pi / 5; pts.append((N / 2 + r * math.cos(a), N / 2 + r * math.sin(a)))
        d.polygon(pts, fill=col, outline=ol, width=6)
    return im.resize((n, n), Image.LANCZOS)
pm = {}
for kind in ('diamond', 'star', 'dot', 'square'):
    for st in ('filled', 'empty'):
        pid = f'pips.{kind}.{st}'
        if kind == 'diamond' and st == 'filled': cpiece(pid, pilot('pip'), made='pilot cut pip')
        else: cpiece(pid, pip(kind, st == 'filled'))
        pm[f'{kind} {st}'] = pid
states('pips', pm, 'diamond filled')

# settings controls
cpiece('knob.round', disc('knob.round', 168, 'iron', rim=14), effect='plate_shadow')
cplate('toggle.track.off', 192, 'groove', 'pill', ratio=0.875, cap=96, border=10)
cplate('toggle.track.on', 192, 'goldfill', 'pill', ratio=0.875, cap=96, border=10)
states('toggle.track', {'off': 'toggle.track.off', 'on': 'toggle.track.on'}, 'off')
cplate('stepper.plate', 160, 'dark', 'chamfer', ratio=7, border=8)
cplate('scroll.track', 48, 'groove', 'pill', ratio=2, cap=24, border=3, line=False, way=3, grain_from='floor.iron')
cplate('scroll.thumb', 48, 'goldfill', 'pill', ratio=2, cap=24, border=3, line=False, way=3, grain_from='fill.goldleaf')
states('scroll', {'track': 'scroll.track', 'thumb': 'scroll.thumb'}, 'track')
cframe('field.text', 36, 12, 'iron', run=(1700, 600), shape='round', c=20, floor_fill='#0d0b09', slice_pt=7)

# pills, badges, plates, ribbons
cplate('pill.dark', 128, 'dark', 'pill', ratio=6, cap=64, border=6)
cplate('badge.iron', 96, 'iron', 'chamfer', ratio=7)
cplate('badge.gold', 96, 'gold', 'chamfer', ratio=7)
states('badge', {'iron': 'badge.iron', 'gold': 'badge.gold'}, 'iron')
cplate('ribbon.red', 192, 'danger', 'notch', ratio=6.44, cap=60, c=40, way=1)
cplate('plate.pointed', 128, 'iron', 'point', ratio=24, cap=64, c=44)
cframe('ribbon.caption', 40, 10, 'dark', run=(2200, 240), shape='round', c=20, floor_fill='rgba(12,10,8,.82)', slice_pt=6)
cplate('banner.danger', 256, 'danger', 'chamfer', ratio=5.1, rivets=True, effect='plate_shadow', way=1)
long_plate('plaque.land', pilot('stat_plate'), 34, 34, 700, 'stat_plate', effect_shadow=True)
cframe('frame.ready', 40, 14, 'goldfill', run=(300, 300), slice_pt=4, effect='glow_gold', fixed=True)
cpiece('bubble.count', disc('bubble.count', 96, 'red', rim=8))

# cards, slots, rows
OUT['card.frame.default'] = dict(OUT['panel.parchment.frame'], made='the same picture as panel.parchment.frame (pilot cut card_parchment)')
long_frame('card.frame.dark', pilot('row_plate'), PP['row_plate']['slice'], 1500, 1100, 'row_plate', slice_pt=5.04, floor='floor.iron', floor_inset=0.5)
cframe('card.frame.gold', 48, 18, 'gold', run=(1900, 700), floor='floor.iron', slice_pt=9, effect='glow_gold_soft')
cframe('card.frame.evolved', 56, 22, 'ember', run=(1200, 1500), floor='floor.iron', slice_pt=11, effect='glow_gold')
cm = {}
for i, mat in enumerate(('steel', 'ember', 'cyan', 'violet', 'green', 'red'), 1):
    cframe(f'card.frame.cosmetic.{i}', 48, 18, mat, run=(1100, 1500), floor='floor.parchment', slice_pt=9); cm[f'frame {i}'] = f'card.frame.cosmetic.{i}'
states('card.frame.cosmetic', cm, 'frame 1')
long_frame('slot', pilot('slot'), PP['slot']['slice'], 300, 300, 'slot', band=11, slice_pt=4.48, floor_fill='#15110d', floor_inset=0.5, fixed=True)
cframe('well.art', 36, 12, 'iron', run=(600, 600), floor_fill='#0f0c0a', slice_pt=6, fixed=True)
long_frame('plate.row', pilot('row_plate'), PP['row_plate']['slice'], 2400, 400, 'row_plate', slice_pt=5.04, floor='floor.iron', floor_inset=0.5)
long_plate('plate.stat', pilot('stat_plate'), 34, 34, 900, 'stat_plate', effect_shadow=True)
cpiece('ring.medallion', disc('ring.medallion', 520, 'gold', rim=10, hollow=34))

# map
nm = {}
for st, mat in (('cleared', 'gold'), ('current', 'goldfill'), ('open', 'iron'), ('locked', 'dark')):
    cpiece(f'node.{st}', disc(f'node.{st}', 224, mat, rim=16), **({'effect': 'glow_gold'} if st == 'current' else {'effect': 'plate_shadow'})); nm[st] = f'node.{st}'
states('node', nm, 'open')
cpiece('node.badge', disc('node.badge', 96, 'gold', rim=8))
for st, col in (('travelled', MAT['goldfill'][0]), ('ahead', (120, 108, 88))):
    im = Image.new('RGBA', (80, 32), (0, 0, 0, 0)); ImageDraw.Draw(im).rounded_rectangle([0, 0, 79, 31], radius=14, fill=col + (255,), outline=(20, 14, 6, 255), width=4)
    cpiece(f'path.dash.{st}', im)
states('path.dash', {'travelled': 'path.dash.travelled', 'ahead': 'path.dash.ahead'}, 'ahead')

# touch stick (LR-K8: drawn by shapes in the layout; these two are here only so the kit's ids exist)
def ringpic(dm, lw, col, a, fill=None):
    im = Image.new('RGBA', (dm * 2, dm * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([2, 2, dm * 2 - 3, dm * 2 - 3], fill=fill, outline=(20, 16, 12, int(255 * .35)), width=4)
    d.ellipse([6, 6, dm * 2 - 7, dm * 2 - 7], outline=col + (int(255 * a),), width=lw * 2)
    return im.resize((dm, dm), Image.LANCZOS)
cpiece('stick.ring', ringpic(580, 10, (244, 236, 216), .65, (0, 0, 0, 26)), made='drawn by code as LR-K8 (1) says')
cpiece('stick.knob', ringpic(232, 7, (244, 236, 216), .9, (34, 30, 27, 191)), made='drawn by code as LR-K8 (2) says')

# controller and key caps
def cap(pid, w, h, shape, mat='iron'): cpiece(pid, code_plate(pid, w, h, mat, shape, c=h * 0.22, border=max(3, h // 14)))
cap('cap.round', 128, 128, 'ellipse'); cap('cap.bumper', 200, 112, 'pill'); cap('cap.trigger', 150, 128, 'chamfer'); cap('cap.small', 144, 96, 'pill')
cap('cap.stick', 128, 128, 'ellipse', 'dark'); cap('cap.dpad', 128, 128, 'round'); cap('key.square', 128, 128, 'round')
cplate('key.wide', 128, 'iron', 'round', ratio=4, cap=40, c=28)

# the pilot's painted icon cuts, kept as placeholders of the kit's icons
for src, pid in (('icon_gear', 'icon.gear'), ('icon_restart', 'icon.restart'), ('icon_door', 'icon.quit'), ('icon_coin', 'icon.coin'), ('icon_skull', 'icon.boss_skull'),
                 ('icon_play', 'icon.resume'), ('pause_glyph', 'icon.pause')):
    cpiece(pid, pilot(src), made='pilot cut ' + src)

# default floors and effects by id
OUT['button.gold']['label'] = 'dark'; OUT['button.small.gold']['label'] = 'dark'; OUT['tab.selected']['label'] = 'dark'; OUT['chip.selected']['label'] = 'dark'
OUT['button.iron.way2'] = dict(copy_of='button.iron', face_from='floor.iron', made='RULINGS-3 G22 way 2, for the proof: the same piece with its face cropped from floor.iron')
# KIT-RULINGS-2 KG6: how far a frame's floor lies in from its outside, and how wide its inner shadow is, are the frame's own numbers in pt
# ("floor_inset_pt", "inner_shadow_pt"). They are written down here and are NOT worked out from the slice: a slice fitted again does not
# move them. panel.frame is 10.5 and 31.5 by the ruling. Every other pair is the number the tool's rule before Nov 30, 2026 gave (a share of
# the band for the inset, 0.9 of the band for the shadow; MEASURED by the compose tool builder on 317 frames of 61 layouts, 12:28 PM MT),
# so that no picture changed that day. The slot's band is 4.48 pt and was rounded to whole pixels, so its numbers differ by shape (PROPOSAL:
# keep them so until Brandon or the lead gives one number). A new frame needs its pair here; the "floor_inset" share is no longer read.
KG6 = {
    'bar.boss.dread': (2.4, 5.4),
    'button.iconbox': (5.0, 9.0),
    'card.frame.cosmetic.1': (3.6, 8.1),
    'card.frame.cosmetic.2': (3.6, 8.1),
    'card.frame.cosmetic.3': (3.6, 8.1),
    'card.frame.cosmetic.4': (3.6, 8.1),
    'card.frame.cosmetic.5': (3.6, 8.1),
    'card.frame.cosmetic.6': (3.6, 8.1),
    'card.frame.dark': (2.5, 4.5),
    'card.frame.default': (3.3, 9.9),
    'card.frame.evolved': (4.4, 9.9),
    'card.frame.gold': (3.6, 8.1),
    'field.text': (2.8, 6.3),
    'frame.ready': (1.6, 3.6),
    'panel.frame': (10.5, 31.5),
    'panel.parchment.frame': (3.3, 9.9),
    'plate.row': (2.5, 4.5),
    'ribbon.caption': (2.4, 5.4),
    'tooltip': (3.2, 7.2),
    'well.art': (2.4, 5.4),
    'slot': ({'upright_phone': 2.166667, 'sideways_phone': 2.166667, 'ipad': 2.25, 'computer': 2.0}, {'upright_phone': 3.9, 'sideways_phone': 3.9, 'ipad': 4.05, 'computer': 3.6}),
}
for pid, e in OUT.items():
    e.pop('floor_inset', None)
    if e.get('kind') == 'frame': e['floor_inset_pt'], e['inner_shadow_pt'] = KG6[pid]
    # KIT-RULINGS-2 KP42: where the part stands. Nothing made here is a painted kit part; a fill made by code (G22 way 5) has not been judged.
    if 'file' in e: e['status'] = 'placeholder'
    elif e.get('kind') == 'ramp': e['status'] = 'not judged'
json.dump(dict(sorted(OUT.items())), open(os.path.join(HERE, 'parts.json.new'), 'w'), indent=1); os.replace(os.path.join(HERE, 'parts.json.new'), os.path.join(HERE, 'parts.json'))
kit = json.load(open(os.path.join(ROOT, 'kit', 'kit_parts.json')))
missing = [p['id'] for p in kit['parts'] if p['id'] not in OUT]
tot = sum(os.path.getsize(os.path.join(HERE, e['file'])) for e in OUT.values() if 'file' in e)
print(f'{len(OUT)} entries, {len([1 for e in OUT.values() if "file" in e])} pictures, {tot/1e6:.1f} MB; kit ids missing: {missing}')
