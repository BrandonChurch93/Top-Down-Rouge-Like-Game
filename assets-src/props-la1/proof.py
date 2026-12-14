#!/usr/bin/env python3
"""assets-src/props-la1/proof.py: the props' proof sheet, JPEG of quality 92, into assets-src/props-la1/proof/.

  npm run art -- --out <pack>                                       the pack, as the game loads it
  python3 tests/world/floors/floor_pixels.py --out <renders>       the floor alone, drawn from the layouts
  node tests/world/floors/dev/floor-still.mjs --demo --windows wide  the scene's fixture through the seam
  python3 assets-src/props-la1/proof.py --pack <pack> --renders <renders>

One sheet: the working reference the props were painted to, the two kept takes as the tool gave them (on
grey), the approved SC1 at 100% round its chest; then the packed frames on the painted floor at the pixels a
L of each of the four windows, at 100% (one pixel of the game is one pixel of the sheet); then the scene's
own fixture in the wide window, the stand-in props and the painted ones, at 200%.
"""
import glob, io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
STILLS = os.path.join(ROOT, 'out', 'work', 'floors', 'stills')
PACK = sys.argv[sys.argv.index('--pack') + 1]
RENDERS = sys.argv[sys.argv.index('--renders') + 1]
QUALITY, MOST = 92, 3_000_000
REFERENCE = os.path.join(ROOT, 'references', 'working', 'Dusk Knight - Working - Props LA1 crate and food barrel - take 1 - 1672x941.png')
WINDOWS = [('wide', 'wide'), ('ipad', 'iPad'), ('phoneUpright', 'upright phone'), ('phoneSideways', 'sideways phone')]

def approved(code):
    """The approved picture of that code: from the working tree, or from Git where the clone is a sparse one."""
    found = glob.glob(os.path.join(ROOT, 'references', 'approved', f'Dusk Knight - Approved - {code} - *'))
    if found: return Image.open(found[0]).convert('RGB')
    names = subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'ls-tree', '-r', '--name-only', 'HEAD', '--', 'references/approved'], text=True).splitlines()
    path = next(n for n in names if f' - Approved - {code} - ' in n)
    return Image.open(io.BytesIO(subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'show', 'HEAD:' + path]))).convert('RGB')

def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def on_grey(path, side):
    im = Image.open(path).convert('RGBA')
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im)
    return bg.convert('RGB').resize((side, side), Image.LANCZOS)

def main():
    pack = json.load(open(os.path.join(PACK, 'la1', 'pack.json')))
    layouts = json.load(open(os.path.join(ROOT, 'tests', 'world', 'floors', 'layouts.json')))['layouts']
    sheets = {}
    def frame(name):
        f = pack['frames'][name]
        if f['sheet'] not in sheets: sheets[f['sheet']] = Image.open(os.path.join(PACK, 'la1', pack['sheets'][f['sheet']]['file'] if isinstance(pack['sheets'][f['sheet']], dict) else pack['sheets'][f['sheet']])).convert('RGBA')
        return f, sheets[f['sheet']].crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
    H1, PAD, LAB = 470, 8, 22
    f14 = font(15)
    ref = Image.open(REFERENCE).convert('RGB'); ref = ref.resize((round(ref.width * H1 / ref.height), H1), Image.LANCZOS)
    crate = on_grey(os.path.join(HERE, 'original', 'prop_crate_t1.png'), H1)
    barrel = on_grey(os.path.join(HERE, 'original', 'prop_food_barrel_t1.png'), H1)
    sc1 = approved('SC1').crop((360, 455, 360 + H1, 455 + H1))
    row1 = [('the working reference the props were painted to (take 1), whole', ref), ('crate, take 1, as the tool gave it, on grey, whole', crate),
            ('food barrel, take 1, as the tool gave it, on grey, whole', barrel), ('approved SC1 round its chest: crop at 100%', sc1)]
    W = sum(p.width for _, p in row1) + PAD * (len(row1) + 1)
    # the packed frames on the floor, at each window's pixels a L
    pw = (W - PAD * 5) // 4; ph = 300
    row2 = []
    for key, word in WINDOWS:
        lay = layouts[f'{key}-far-high']; ppl = lay['pxPerL']
        floor = Image.open(os.path.join(RENDERS, f'{key}-far-high.png')).convert('RGBA')
        x0, y0 = (floor.width - pw) // 2, (floor.height - ph) // 2
        panel = floor.crop((x0, y0, x0 + pw, y0 + ph))
        for i, name in enumerate(('props-la1/crate', 'props-la1/food_barrel')):
            f, pic = frame(name)
            w, h = round(f['wL'] * ppl), round(f['hL'] * ppl)
            pic = pic.resize((w, h), Image.LANCZOS)
            cx, cy = pw * (0.3 + 0.4 * i), ph * 0.62
            panel.alpha_composite(pic, (round(cx - f['ax'] * w), round(cy - f['ay'] * h)))
        row2.append((f'{word} window: the packed props on the floor at {ppl:.1f} px a L, 100%', panel.convert('RGB')))
    # the scene's fixture through the seam, wide window
    box = (1290, 70, 1855, 250)
    row3 = []
    for label, file in (('the scene\'s fixture, wide window: the stand-in props, 200%', 'floor-wide-demo-standin-ground.png'), ('the same with the pack entered: the painted props through the seam, 200%', 'floor-wide-demo-floor.png')):
        c = Image.open(os.path.join(STILLS, file)).convert('RGB').crop(box)
        row3.append((label, c.resize((c.width * 2, c.height * 2), Image.NEAREST)))
    h3 = row3[0][1].height
    H = PAD + LAB + H1 + PAD + LAB + ph + PAD + LAB + h3 + PAD
    sheet = Image.new('RGB', (W, H), (24, 24, 26)); d = ImageDraw.Draw(sheet)
    y = PAD
    for row in (row1, row2, row3):
        x = PAD
        for label, pic in row:
            d.text((x + 2, y + 2), label, fill=(235, 235, 230), font=f14)
            sheet.paste(pic, (x, y + LAB)); x += pic.width + PAD
        y += LAB + max(p.height for _, p in row) + PAD
    out = os.path.join(HERE, 'proof', f'Dusk Knight - Props LA1 crate and food barrel beside their reference and SC1 at game size - {W}x{H}.jpg')
    for old in glob.glob(os.path.join(HERE, 'proof', 'Dusk Knight - Props LA1 crate and food barrel beside their reference*')): os.remove(old)
    sheet.save(out, 'JPEG', quality=QUALITY)
    size = os.path.getsize(out)
    print('props proof:', os.path.relpath(out, ROOT), size, 'bytes', 'OVER 3 MB' if size > MOST else '')
    sys.exit(1 if size > MOST else 0)

if __name__ == '__main__':
    main()
