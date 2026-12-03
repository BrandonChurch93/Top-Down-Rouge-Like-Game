#!/usr/bin/env python3
"""assets-src/floor-la1/proof_pillar.py: the proof sheet of the courtyard's pillar, JPEG of quality 92, into
assets-src/floor-la1/proof/.

  python3 tests/world/floors/floor_pixels.py --out <renders>     the floor alone, drawn from the layouts
  python3 assets-src/floor-la1/proof_pillar.py --renders <renders>

One sheet: the working reference the pillar was painted to and the kept sheet as the tool gave it (on the
pale ground); the approved LA1 round its own pillars at the game's size and at 300%; the three made frames on
the painted floor at the wide window's pixels a L, beside the three small solids, at 100% and at 300%, with a
ring as wide as the round the rules stop a body at. The frames are laid here by script at their ground pivot,
with no shadow: not by the game's painter, since the scene's list of classes on main does not hold the
pillar yet.
"""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
RENDERS = sys.argv[sys.argv.index('--renders') + 1]
QUALITY, MOST = 92, 3_000_000
REFERENCE = os.path.join(ROOT, 'references', 'working', 'Dusk Knight - Working - Pillar LA1 courtyard pillar - take 1 - 1774x887.png')
SHEET = os.path.join(HERE, 'original', 'solid_pillar_sheet_t1.png')
SOLIDS = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'solids.json')))
PART = json.load(open(os.path.join(HERE, 'part.json')))
VIEWS = json.load(open(os.path.join(ROOT, 'tests', 'world', 'floors', 'layouts.json')))
PALE = (219, 212, 206)
# LA1's own scale, by its knight's ruler (references/drafts/round-6/extra/ground/pair/NOTE.md, line 8: 150 px a L)
LA1_PX_PER_L = 150.0

def approved(code):
    names = subprocess.check_output(['git', '-C', ROOT, 'ls-tree', '-r', '--name-only', 'HEAD', '--', 'references/approved'], text=True).splitlines()
    path = next(n for n in names if f' - Approved - {code} - ' in n)
    return Image.open(io.BytesIO(subprocess.check_output(['git', '-C', ROOT, 'show', 'HEAD:' + path]))).convert('RGB')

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
    rows = [r for r in SOLIDS['solids'] + SOLIDS.get('waiting', []) if r['class'] in ('pillar', 'small')]
    rows.sort(key=lambda r: (r['class'] != 'pillar', r['frame']))
    gap = round(2.1 * px_wide)
    w, h = gap * len(rows) + round(0.4 * px_wide), round(3.4 * px_wide)
    field = floor.crop((300, 300, 300 + w, 300 + h)).convert('RGBA')
    ring = Image.new('RGBA', field.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ring)
    for i, r in enumerate(rows):
        f = next(x for x in PART['frames'] if x['name'] == r['frame'].split('/')[1])
        pic = Image.open(os.path.join(HERE, f['file'])).convert('RGBA')
        small = pic.convert('RGBa').resize((round(pic.width * scale), round(pic.height * scale)), Image.LANCZOS).convert('RGBA')
        cx, cy = round((i + 0.5) * gap + 0.2 * px_wide), round(2.6 * px_wide)
        field.alpha_composite(small, (round(cx - f['anchor'][0] * scale), round(cy - f['anchor'][1] * scale)))
        rad = r['bodyL'] / 2 * px_wide
        d.ellipse((cx - rad, cy - rad / 2, cx + rad, cy + rad / 2), outline=(255, 255, 255, 150), width=1)
    ringed = field.copy(); ringed.alpha_composite(ring)
    field, ringed = field.convert('RGB'), ringed.convert('RGB')
    big = ringed.crop((0, round(0.4 * px_wide), 3 * gap + round(0.2 * px_wide), h)).resize(((3 * gap + round(0.2 * px_wide)) * 3, (h - round(0.4 * px_wide)) * 3), Image.LANCZOS)

    la1 = approved('LA1')
    k = px_wide / LA1_PX_PER_L
    la1_small = la1.resize((round(la1.width * k), round(la1.height * k)), Image.LANCZOS)
    # LA1's own standing pillars: at its left edge and at its bottom middle (boxes of the 1672 x 941 picture)
    boxes = [(0, 560, 300, 760), (860, 800, 1160, 941)]
    crops = [la1_small.crop(tuple(round(v * k) for v in b)) for b in boxes]
    crops3 = [c.resize((c.width * 3, c.height * 3), Image.LANCZOS) for c in crops]

    ref, sheet = on_pale(REFERENCE, 420), on_pale(SHEET, 420)
    pad, label = 12, 22
    f1, f2 = font(15), font(12)
    width = max(ref.width + sheet.width + pad, field.width + pad + sum(c.width + pad for c in crops) + sum(c.width + pad for c in crops3), big.width) + 2 * pad
    height = pad + label + 420 + pad + label + max(field.height, max(c.height for c in crops3)) + pad + label + big.height + pad
    out = Image.new('RGB', (width, height), PALE); d = ImageDraw.Draw(out)
    y = pad
    d.text((pad, y), 'the working reference (take 1) and the kept sheet (take 1), the tool\'s files as they came, on the pale ground; both generated, model gpt-image-2.6-flare', fill=(20, 20, 20), font=f2)
    y += label; out.paste(ref, (pad, y)); out.paste(sheet, (pad + ref.width + pad, y)); y += 420 + pad
    d.text((pad, y), f'the wide window\'s size ({px_wide:g} px a L): the three pillars and the three small solids on the painted floor, laid by script at their ground pivot, no shadow; then approved LA1\'s own pillars at the same size, and at 300%', fill=(20, 20, 20), font=f2)
    y += label; x = pad; out.paste(field, (x, y)); x += field.width + pad
    for c in crops: out.paste(c, (x, y)); x += c.width + pad
    for c in crops3: out.paste(c, (x, y)); x += c.width + pad
    y += max(field.height, max(c.height for c in crops3)) + pad
    d.text((pad, y), 'the three pillars at 300%; the ring is the round the rules stop a ground body at (prop_small_radius_L), seen as LA1 is seen', fill=(20, 20, 20), font=f2)
    y += label; out.paste(big, (pad, y))
    name = f'Dusk Knight - Courtyard pillar LA1 reference, sheet and frames at the wide window beside LA1 - {width}x{height}.jpg'
    path = os.path.join(HERE, 'proof', name)
    out.save(path, 'JPEG', quality=QUALITY)
    assert os.path.getsize(path) <= MOST, 'over 3 MB'
    print(name, os.path.getsize(path), 'bytes')

main()
