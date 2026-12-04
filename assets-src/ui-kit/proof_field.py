#!/usr/bin/env python3
"""The proof of the field's pictures: the digits and the health mark at the game's size, in the four windows.

    python3 assets-src/ui-kit/proof_field.py "<path of an approved HUD picture, for the ground>"

A row a window. The sizes are the data's: a number's em is the type table's size of the window's family times
the window's pixels a point (src/data/views.json, fieldNumberSizes; src/data/ui/rules.json, the reference
windows); the health mark is the scene's box of a body's radius (src/scenes/level/standin-style.ts, RATIO)
at the window's pixels a L (the pack's own sum, pipeline/art/pack.mjs `sharpest`, done here again from
config/showcase.json and src/data/settings.json). None is typed here.
Each picture is the part's own file reduced once, whole (Lanczos); the game's own reduction is the renderer's.
The numbers are tinted as the scene tints them: the plain in the face of the style `small`, a big hit in the
face of `number_gold` (src/data/ui/styles.json, treatments). The ground is a crop of an approved HUD picture,
there to read the marks against, at no scale of the game. The last row is the wide window's, four times.
Needs Pillow. Reads no clock and no random number.
"""
import json, math, os, re, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets-src/ui-kit')
load = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf8'))
kit, field, part = load('assets-src/ui-kit/kit.json'), load('assets-src/ui-kit/field.json'), load('assets-src/ui-kit/part.json')
settings, views, styles, show, rules = load('src/data/settings.json'), load('src/data/views.json'), load('src/data/ui/styles.json'), load('config/showcase.json'), load('src/data/ui/rules.json')
face = os.path.join(SRC, kit['fonts']['display']['file'])
font, small, title = (ImageFont.truetype(face, s) for s in (20, 16, 30))
PAPER, INK, FAINT = (24, 25, 28, 255), (236, 232, 220, 255), (160, 160, 150, 255)
style = open(os.path.join(ROOT, 'src/scenes/level/standin-style.ts'), encoding='utf8').read()
ratio = lambda n: float(re.search(r'^\s*' + n + r':\s*([0-9.]+),', style, re.M).group(1))
UNIT_PX = part['size']['px']
FAMILY = {'wide': 'computer', 'ipad': 'ipad', 'phoneUpright': 'upright_phone', 'phoneSideways': 'sideways_phone'}
BODIES = [('an elite', 'enemy_elite_body_radius_L', 0.62), ('a giant', 'enemy_giant_body_radius_L', 1.0), ('a giant', 'enemy_giant_body_radius_L', 0.35)]


def px_per_l(w):
    area, lo, hi = (settings[k]['value'] for k in ('view_area_L2', 'view_min_aspect', 'view_max_aspect'))
    ar = w['width'] / w['height']
    c = min(hi, max(lo, ar))
    wide_l = math.sqrt(area * c)
    if ar > hi: wide_l = math.sqrt(area / c) * ar
    return w['width'] / wide_l


def px_per_pt(name):
    """The window's pixels a point: the reference shape of its family (src/data/ui/rules.json, shapes)."""
    return rules['shapes'][FAMILY[name]]['px_per_pt']


def frame(name):
    return Image.open(os.path.join(SRC, 'field', name + '.png')).convert('RGBA')


def scaled(im, k):
    return im.convert('RGBa').resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS).convert('RGBA')


def number(value, em, colour):
    k = em / field['number']['em_px']
    step = field['number']['step_of_em'] * em
    cw, ch = field['number']['cell_px']
    digits = str(value)
    out = Image.new('RGBA', (math.ceil(step * (len(digits) - 1) + cw * k) + 2, math.ceil(ch * k) + 2), (0, 0, 0, 0))
    tint = tuple(int(colour[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    for i, d in enumerate(digits):
        g = scaled(frame(f'digit_{d}'), k)
        g = ImageChops.multiply(g, Image.new('RGBA', g.size, tint))
        out.alpha_composite(g, (round(i * step), 0))
    return out


def health(radius_px, share):
    k = radius_px / UNIT_PX
    tr, fi, ri = frame('health_track'), frame('health_fill'), frame('health_rim')
    bar = Image.new('RGBA', tr.size, (0, 0, 0, 0))
    bar.alpha_composite(tr)
    left = round(field['health']['groove_inset_of_track']['left'] * tr.width)
    top = round(field['health']['groove_inset_of_track']['top'] * tr.height)
    if share > 0: bar.alpha_composite(fi.resize((max(1, round(fi.width * share)), fi.height), Image.NEAREST), (left, top))
    bar.alpha_composite(ri)
    return scaled(bar, k)


def row(name, ground):
    w = show['windows'][name]
    fam = FAMILY[name]
    ppp, ppl = px_per_pt(name), px_per_l(w)
    sizes = {f: views['fieldNumberSizes']['faces'][f]['sizes'][fam] * ppp for f in ('plain', 'big')}
    light = styles['treatments'][styles['styles']['small']['treatment']]['color']
    gold = styles['treatments'][styles['styles']['number_gold']['treatment']]['color']
    pics = [number(128, sizes['plain'], light), number(7, sizes['plain'], light), number(2047, sizes['big'], gold), number(365, sizes['big'], gold)]
    for _, setting, share in BODIES: pics.append(health(settings[setting]['value'] * ppl, share))
    gap = 44
    wide = sum(p.width for p in pics) + gap * (len(pics) + 1)
    tall = max(p.height for p in pics) + 56
    strip = Image.new('RGBA', (wide, tall), PAPER)
    for x in range(0, wide, ground.width):
        for y in range(0, tall, ground.height): strip.paste(ground, (x, y))
    x = gap
    for p in pics:
        strip.alpha_composite(p, (x, (tall - p.height) // 2)); x += p.width + gap
    words = (f"{w['width']} x {w['height']} ({name}): the numbers' em {sizes['plain']:g} px plain, {sizes['big']:g} px for a big hit; 1 L is {ppl:.2f} px; "
             + ', '.join(f"{who} {round(share * 100)}% (groove {settings[s]['value'] * ppl * ratio('hpWide'):.0f} x {settings[s]['value'] * ppl * ratio('hpTall'):.1f} px)" for who, s, share in BODIES))
    return strip, words


def main():
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    approved = Image.open(sys.argv[1]).convert('RGBA')
    # A patch of the approved field, grass and paving with no body on it: the same share of the picture whatever its size.
    aw, ah = approved.size
    ground = approved.crop((round(aw * 0.6), round(ah * 0.42), round(aw * 0.7), round(ah * 0.55)))
    rows = [row(n, ground) for n in ('wide', 'ipad', 'phoneUpright', 'phoneSideways')]
    big = rows[0][0].resize((rows[0][0].width * 4, rows[0][0].height * 4), Image.NEAREST)
    pad = 32
    W = max([r[0].width for r in rows] + [big.width, 2200]) + 2 * pad
    H = pad + 50 + sum(r[0].height + 34 + 22 for r in rows) + big.height + 34 + 60 + pad
    sheet = Image.new('RGBA', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((pad, pad), "Dusk Knight: the field's numbers and an enemy's health mark, at the game's size in the four windows. Nothing here was generated.", font=title, fill=INK)
    y = pad + 50
    for strip, words in rows:
        d.text((pad, y), words, font=small, fill=FAINT); y += 26
        sheet.alpha_composite(strip, (pad, y)); y += strip.height + 30
    d.text((pad, y), 'The wide window\'s row, each pixel four times:', font=small, fill=FAINT); y += 26
    sheet.alpha_composite(big, (pad, y)); y += big.height + 14
    d.text((pad, y), 'No approved picture that I was given to compare shows a number over the field or an enemy\'s health mark (looked for on UI2-1): this sheet stands beside none.', font=font, fill=INK)
    name = f"Dusk Knight - kit field, the numbers and the enemy's health mark at the game's size in the four windows - {W}x{H}.png"
    for old in os.listdir(os.path.join(SRC, 'proof')):
        if old.startswith('Dusk Knight - kit field'): os.remove(os.path.join(SRC, 'proof', old))
    sheet.convert('RGB').save(os.path.join(SRC, 'proof', name), optimize=True)
    print(os.path.join(SRC, 'proof', name))


if __name__ == '__main__':
    main()
