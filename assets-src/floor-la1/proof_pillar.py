#!/usr/bin/env python3
"""assets-src/floor-la1/proof_pillar.py: the proof sheet of the courtyard's pillar, JPEG of quality 92, into
assets-src/floor-la1/proof/.

  python3 tests/world/floors/floor_pixels.py --out <renders>     the floor alone, drawn from the layouts
  python3 assets-src/floor-la1/proof_pillar.py --renders <renders>

One sheet: the two takes of the pillar's sheet as the tool gave them (on the pale ground); the frames in use
(take 2) on the painted floor at the wide window's pixels a L, beside take 1's (cut here by the same cut,
solids.py round_things, and in no pack) and beside the three small solids; the approved LA1 round its own
pillars at the game's size and at 300%; the six pillars at 300% with a ring as wide as the round the rules
stop a body at. The frames are laid here by script at their ground pivot, with no shadow: not by the game's
painter, since the scene's list of classes on main does not hold the pillar yet.
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
RENDERS = sys.argv[sys.argv.index('--renders') + 1]
QUALITY, MOST = 92, 3_000_000
sys.path.insert(0, HERE)
import solids as cut
IN_USE = os.path.join(HERE, 'original', 'solid_pillar_sheet_t2.png')
BEFORE = os.path.join(HERE, 'original', 'solid_pillar_sheet_t1.png')
SOLIDS = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'solids.json')))
PART = json.load(open(os.path.join(HERE, 'part.json')))
VIEWS = json.load(open(os.path.join(ROOT, 'tests', 'world', 'floors', 'layouts.json')))
PALE = (219, 212, 206)
# LA1's own scale, by its knight's ruler (references/drafts/round-6/extra/ground/pair/NOTE.md, line 8: 150 px a L)
LA1_PX_PER_L = 150.0

def approved(code):
    names = subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'ls-tree', '-r', '--name-only', 'HEAD', '--', 'references/approved'], text=True).splitlines()
    path = next(n for n in names if f' - Approved - {code} - ' in n)
    return Image.open(io.BytesIO(subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'show', 'HEAD:' + path]))).convert('RGB')

def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def on_pale(path, high):
    im = Image.open(path).convert('RGBA')
    bg = Image.new('RGBA', im.size, PALE + (255,)); bg.alpha_composite(im)
    return bg.convert('RGB').resize((round(im.width * high / im.height), high), Image.LANCZOS)

def wide_px_per_l():
    def find(o):
        if isinstance(o, dict):
            if o.get('window') == 'wide' and 'pxPerL' in o: return o['pxPerL']
            for v in o.values():
                r = find(v)
                if r: return r
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r: return r
        return None
    got = find(VIEWS)
    assert got, 'layouts.json names no pixels a L for the wide window'
    return float(got)

def main():
    px_wide = wide_px_per_l()
    part_px = SOLIDS['pxPerL']
    scale = px_wide / part_px
    floor = Image.open(os.path.join(RENDERS, 'wide-far-high.png')).convert('RGB')
    made = SOLIDS['solids'] + SOLIDS.get('waiting', [])
    things = []   # (picture at the part's pixels a L, ground pivot x, y, the body's width in L)
    def of_part(r):
        f = next(x for x in PART['frames'] if x['name'] == r['frame'].split('/')[1])
        return (Image.open(os.path.join(HERE, f['file'])).convert('RGBA'), f['anchor'][0], f['anchor'][1], r['bodyL'])
    pillars = sorted((r for r in made if r['class'] == 'pillar'), key=lambda r: r['frame'])
    assert pillars and all(r['original'].endswith(os.path.basename(IN_USE)) for r in pillars), 'the pillars in use are not of the sheet named here'
    things += [of_part(r) for r in pillars]
    sheet = Image.open(BEFORE).convert('RGBA')
    radius = cut.SETTINGS[pillars[0]['setting']]['value']
    things += [(pic, ax, ay, 2 * radius) for pic, ax, ay, _ in cut.round_things(sheet, np.asarray(sheet), radius, part_px)]
    things += [of_part(r) for r in sorted((r for r in made if r['class'] == 'small'), key=lambda r: r['frame'])]
    gap = round(2.1 * px_wide)
    w, h = gap * len(things) + round(0.4 * px_wide), round(3.4 * px_wide)
    field = floor.crop((300, 300, 300 + w, 300 + h)).convert('RGBA')
    ring = Image.new('RGBA', field.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ring)
    for i, (pic, ax, ay, body) in enumerate(things):
        small = pic.convert('RGBa').resize((round(pic.width * scale), round(pic.height * scale)), Image.LANCZOS).convert('RGBA')
        cx, cy = round((i + 0.5) * gap + 0.2 * px_wide), round(2.6 * px_wide)
        field.alpha_composite(small, (round(cx - ax * scale), round(cy - ay * scale)))
        rad = body / 2 * px_wide
        d.ellipse((cx - rad, cy - rad / 2, cx + rad, cy + rad / 2), outline=(255, 255, 255, 150), width=1)
    ringed = field.copy(); ringed.alpha_composite(ring)
    field, ringed = field.convert('RGB'), ringed.convert('RGB')
    six = 6 * gap + round(0.2 * px_wide)
    big = ringed.crop((0, round(0.4 * px_wide), six, h)).resize((six * 3, (h - round(0.4 * px_wide)) * 3), Image.LANCZOS)

    la1 = approved('LA1')
    k = px_wide / LA1_PX_PER_L
    la1_small = la1.resize((round(la1.width * k), round(la1.height * k)), Image.LANCZOS)
    # LA1's own standing pillars: at its left edge and at its bottom middle (boxes of the 1672 x 941 picture)
    boxes = [(0, 560, 300, 760), (860, 800, 1160, 941)]
    crops = [la1_small.crop(tuple(round(v * k) for v in b)) for b in boxes]
    crops3 = [c.resize((c.width * 3, c.height * 3), Image.LANCZOS) for c in crops]

    high = 380
    use, before = on_pale(IN_USE, high), on_pale(BEFORE, high)
    pad, label = 12, 22
    f2 = font(13)
    row1 = use.width + pad + before.width + sum(c.width + pad for c in crops3)
    row2 = field.width + sum(c.width + pad for c in crops)
    width = max(row1, row2, big.width) + 2 * pad
    height = pad + label + max(high, max(c.height for c in crops3)) + pad + label + field.height + pad + label + big.height + pad
    out = Image.new('RGB', (width, height), PALE); d = ImageDraw.Draw(out)
    y = pad
    d.text((pad, y), 'take 2 (in use) and take 1 (kept by name, in no pack), the tool\'s files as they came, on the pale ground; both generated, model gpt-image-2.6-flare. Then approved LA1\'s own pillars at 300% of the wide window\'s size', fill=(20, 20, 20), font=f2)
    y += label; x = pad; out.paste(use, (x, y)); x += use.width + pad; out.paste(before, (x, y)); x += before.width + pad
    for c in crops3: out.paste(c, (x, y)); x += c.width + pad
    y += max(high, max(c.height for c in crops3)) + pad
    d.text((pad, y), f'the wide window\'s size ({px_wide:g} px a L) on the painted floor, laid by script at their ground pivot, no shadow: take 2\'s three, take 1\'s three, the three small solids; then approved LA1 round its own pillars at the same size', fill=(20, 20, 20), font=f2)
    y += label; x = pad; out.paste(field, (x, y)); x += field.width + pad
    for c in crops: out.paste(c, (x, y)); x += c.width + pad
    y += field.height + pad
    d.text((pad, y), 'at 300%: take 2\'s three, then take 1\'s three; the ring is the round the rules stop a ground body at (prop_small_radius_L), seen as LA1 is seen', fill=(20, 20, 20), font=f2)
    y += label; out.paste(big, (pad, y))
    name = f'Dusk Knight - Courtyard pillar LA1 take 2 beside take 1 at the wide window beside LA1 - {width}x{height}.jpg'
    path = os.path.join(HERE, 'proof', name)
    out.save(path, 'JPEG', quality=QUALITY)
    assert os.path.getsize(path) <= MOST, 'over 3 MB'
    print(name, os.path.getsize(path), 'bytes')

main()
