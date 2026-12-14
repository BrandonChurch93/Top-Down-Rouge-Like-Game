#!/usr/bin/env python3
"""assets-src/props-la1/proof_chest.py: the proof sheet of the chests and the pickups, JPEG of quality 92, into assets-src/props-la1/proof/.

  npm run art -- --out <pack>                                       the pack, as the game loads it
  python3 tests/world/floors/floor_pixels.py --out <renders>       the floor alone, drawn from the layouts
  node tests/world/floors/dev/floor-still.mjs --demo --windows wide  the scene's fixture through the seam
  python3 assets-src/props-la1/proof_chest.py --pack <pack> --renders <renders>

One sheet: the working reference the chests and the pickups were painted to, the kept sheets as the tool
gave them (on grey), the approved SC1 at 100% round its chest; then the packed frames on the painted floor at
the pixels a L of each of the four windows, at 100% (one pixel of the game is one pixel of the sheet), each
over the plan's contact shadow as src/world/floors/things.ts lays it, the gems at their lowest; then the
scene's own fixture in the wide window through the seam, the stand-ins and the painted things, at 200%.
"""
import glob, io, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
STILLS = os.path.join(ROOT, 'out', 'work', 'floors', 'stills')
PACK = sys.argv[sys.argv.index('--pack') + 1]
RENDERS = sys.argv[sys.argv.index('--renders') + 1]
QUALITY, MOST = 92, 3_000_000
REFERENCE = os.path.join(ROOT, 'references', 'working', 'Dusk Knight - Working - Chests and pickups LA1 - take 1 - 1536x1024.png')
THINGS = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'things.json')))
LOOK = open(os.path.join(ROOT, 'src', 'world', 'floors', 'look.ts')).read()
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

# The pale warm grey the references were asked on (the props' reference came on it: its corner pixel).
PALE = (219, 212, 206)

def on_grey(path, high):
    im = Image.open(path).convert('RGBA')
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im)
    return bg.convert('RGB').resize((round(im.width * high / im.height), high), Image.LANCZOS)

def look(name, key):
    """A pick of src/world/floors/look.ts, read from its text: no number of it is typed here."""
    import re
    block = re.search(r'export const ' + name + r'\b[^=]*=\s*(\{[^}]*\}|[\d.]+)', LOOK).group(1)
    return float(block) if key is None else float(re.search(r'\b' + key + r':\s*([\d.]+)', block).group(1))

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
    # the reference came with a clear ground (alpha): it is shown on the pale ground that was asked, never on black
    ref = Image.open(REFERENCE).convert('RGBA'); pale = Image.new('RGBA', ref.size, PALE + (255,)); pale.alpha_composite(ref); ref = pale.convert('RGB'); ref = ref.resize((round(ref.width * H1 / ref.height), H1), Image.LANCZOS)
    half = (H1 - LAB) // 2
    takes = Image.new('RGB', (round(2172 * half / 724), H1), (24, 24, 26))
    takes.paste(on_grey(os.path.join(HERE, 'original', 'chest_sheet_t1.png'), half), (0, 0))
    pick = on_grey(os.path.join(HERE, 'original', 'pickup_sheet_t1.png'), half)
    takes.paste(pick.crop((0, 0, min(pick.width, takes.width), half)), (0, half + LAB))
    ImageDraw.Draw(takes).text((2, half + 3), 'the pickups\' sheet, take 1, as the tool gave it, on grey, whole', fill=(235, 235, 230), font=f14)
    sc1 = approved('SC1').crop((360, 455, 360 + H1, 455 + H1))
    row1 = [('the working reference (take 1), whole; its clear ground shown pale', ref), ('the chests\' sheet, take 1, as the tool gave it, on grey, whole', takes),
            ('approved SC1 round its chest: crop at 100%', sc1)]
    H0 = 330
    row0 = [('the open chests\' sheet, take 1, as the tool gave it, on grey, whole', on_grey(os.path.join(HERE, 'original', 'chest_open_sheet_t1.png'), H0)),
            ('the keg, take 2, as the tool gave it, on grey, whole', on_grey(os.path.join(HERE, 'original', 'pickup_keg_t2.png'), H0))]
    W = max(sum(p.width for _, p in r) + PAD * (len(r) + 1) for r in (row0, row1))
    # the packed frames on the floor, at each window's pixels a L, over the plan's shadow as the painter lays it
    sh = THINGS['shadow']; rgb = tuple(int(sh['rgb'][i:i + 2], 16) for i in (1, 3, 5))
    steps = int(look('SHADOW_STEPS', None)); step_alpha = 1 - (1 - sh['alphaPct'] / 100) ** (1 / steps)
    pw = (W - PAD * 5) // 4; ph = 330
    row2 = []
    for key, word in WINDOWS:
        lay = layouts[f'{key}-far-high']; ppl = lay['pxPerL']
        floor = Image.open(os.path.join(RENDERS, f'{key}-far-high.png')).convert('RGBA')
        x0, y0 = (floor.width - pw) // 2, (floor.height - ph) // 2
        panel = floor.crop((x0, y0, x0 + pw, y0 + ph))
        chests = [t for t in THINGS['things'] if t['kind'] == 'chest']
        # line 1 the chests closed and a crate for the size, line 2 the same chests open, line 3 the pickups
        things = [(t, t['frame']) for t in chests] + [(t, t['frame']) for t in THINGS['things'] if t['frame'].endswith('/crate')]
        things += [(t, t['open']) for t in chests] + [(None, None)] + [(t, t['frame']) for t in THINGS['things'] if t['kind'] == 'pickup']
        for i, (t, name) in enumerate(things):
            if t is None: continue
            f, pic = frame(name)
            w, h = max(1, round(f['wL'] * ppl)), max(1, round(f['hL'] * ppl))
            pic = pic.resize((w, h), Image.LANCZOS)
            col, line = i % 4, i // 4
            cx, cy = pw * (0.12 + 0.25 * col), ph * (0.27 + 0.33 * line)
            rx = 0.5 * t['wL'] * look('SHADOW_WIDE', t['kind']) * ppl; ry = rx * sh['hL'] / sh['wL']
            feather = 2 * ry * sh['featherL'] / sh['hL']
            for k in range(steps):
                inn = feather * k / (steps - 1) if steps > 1 else 0
                layer = Image.new('RGBA', panel.size, (0, 0, 0, 0))
                ImageDraw.Draw(layer).ellipse((cx - rx + inn, cy - ry + inn, cx + rx - inn, cy + ry - inn), fill=rgb + (round(255 * step_alpha),))
                panel.alpha_composite(layer)
            up = look('HOVER', 'lowL') * ppl if t['hovers'] else 0
            panel.alpha_composite(pic, (round(cx - f['ax'] * w), round(cy - up - f['ay'] * h)))
        row2.append((f'{word}, {ppl:.1f} px a L: packed, on the floor, 100%', panel.convert('RGB')))
    # the scene's fixture through the seam, wide window
    row3 = []
    for label, file in (('the scene\'s fixture, wide window: the stand-in chests (elite, boss, elite touched), 200%', 'floor-wide-demo-standin-ground.png'),
                        ('the same with the pack entered: the painted chests through the seam, the touched one open, 200%', 'floor-wide-demo-floor.png')):
        c = Image.open(os.path.join(STILLS, file)).convert('RGB').crop((100, 120, 1040, 220))
        row3.append((label, c.resize((c.width * 2, c.height * 2), Image.NEAREST)))
    row4 = []
    for label, file in (('the fixture: the stand-in pickups (food, horn, keg, phial), 200%', 'floor-wide-demo-standin-ground.png'),
                        ('the same with the pack entered: the painted pickups through the seam, 200%', 'floor-wide-demo-floor.png')):
        c = Image.open(os.path.join(STILLS, file)).convert('RGB').crop((1160, 30, 1840, 130))
        row4.append((label, c.resize((c.width * 2, c.height * 2), Image.NEAREST)))
    W = max(W, max(sum(p.width for _, p in r) + PAD * (len(r) + 1) for r in (row3, row4)))
    rows = (row1, row0, row2, row3, row4)
    H = PAD + sum(LAB + max(p.height for _, p in r) + PAD for r in rows)
    sheet = Image.new('RGB', (W, H), (24, 24, 26)); d = ImageDraw.Draw(sheet)
    y = PAD
    for row in rows:
        x = PAD
        for label, pic in row:
            d.text((x + 2, y + 2), label, fill=(235, 235, 230), font=f14)
            sheet.paste(pic, (x, y + LAB)); x += pic.width + PAD
        y += LAB + max(p.height for _, p in row) + PAD
    for old in glob.glob(os.path.join(HERE, 'proof', 'Dusk Knight - Chests and pickups LA1 beside their reference*')): os.remove(old)
    out = os.path.join(HERE, 'proof', f'Dusk Knight - Chests and pickups LA1 beside their reference and SC1 at game size - {W}x{H}.jpg')
    sheet.save(out, 'JPEG', quality=QUALITY)
    size = os.path.getsize(out)
    print('chest proof:', os.path.relpath(out, ROOT), size, 'bytes', 'OVER 3 MB' if size > MOST else '')
    sys.exit(1 if size > MOST else 0)

if __name__ == '__main__':
    main()
