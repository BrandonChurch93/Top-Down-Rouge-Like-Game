#!/usr/bin/env python3
"""assets-src/floor-la1/proof_solids.py: the proof sheet of the three solid props, JPEG of quality 92, into
assets-src/floor-la1/proof/.

  python3 tests/world/floors/floor_pixels.py --out <renders>         the floor alone, drawn from the layouts
  node tests/world/floors/dev/floor-still.mjs --demo --windows wide  the scene's fixture through the seam
  python3 assets-src/floor-la1/proof_solids.py --renders <renders>

One sheet: the working reference the solids were painted to and the three kept sheets as the tool gave them
(on grey); the approved LA1 at 100% round its wall, its tower and its pillar; the scene's own fixture in the
wide window through the seam, the stand-ins and the painted solids, at 100% and at LA1's scale; every made
frame on the painted floor at the wide window's pixels a L; the wall laid for a spine at every 15 degrees
by the painter's own rule (the nearest painted way, turned by what is left); a solid leaving (addendum 009).
The last two rows are drawn here from the made frames by the rule of src/world/floors/solids.ts, not by the game.
"""
import glob, io, json, math, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
STILLS = os.path.join(ROOT, 'out', 'work', 'floors', 'stills')
RENDERS = sys.argv[sys.argv.index('--renders') + 1]
QUALITY, MOST = 92, 3_000_000
REFERENCE = os.path.join(ROOT, 'references', 'working', 'Dusk Knight - Working - Solids LA1 ruins and stumps - take 1 - 1536x1024.png')
SOLIDS = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'solids.json')))
PART = json.load(open(os.path.join(HERE, 'part.json')))
LOOK = open(os.path.join(ROOT, 'src', 'world', 'floors', 'look.ts')).read()
PALE = (219, 212, 206)
# LA1's own scale, by its knight's ruler (references/drafts/round-6/extra/ground/pair/NOTE.md, line 8: 150 px a L)
LA1_PX_PER_L = 150.0

def approved(code):
    found = glob.glob(os.path.join(ROOT, 'references', 'approved', f'Dusk Knight - Approved - {code} - *'))
    if found: return Image.open(found[0]).convert('RGB')
    names = subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'ls-tree', '-r', '--name-only', 'HEAD', '--', 'references/approved'], text=True).splitlines()
    path = next(n for n in names if f' - Approved - {code} - ' in n)
    return Image.open(io.BytesIO(subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'show', 'HEAD:' + path]))).convert('RGB')

def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def on(path, ground, high):
    im = Image.open(path).convert('RGBA')
    bg = Image.new('RGBA', im.size, ground + (255,)); bg.alpha_composite(im)
    return bg.convert('RGB').resize((round(im.width * high / im.height), high), Image.LANCZOS)

def look(name, key):
    block = re.search(r'export const ' + name + r'\b[^=]*=\s*(\{[^}]*\}|[\d.]+)', LOOK).group(1)
    return float(block) if key is None else float(re.search(r'\b' + key + r':\s*([\d.]+)', block).group(1))

def made(frame):
    name = frame.split('/')[1]
    f = next(x for x in PART['frames'] if x['name'] == name)
    return Image.open(os.path.join(HERE, f['file'])).convert('RGBA'), f['anchor']

def lay(panel, frame, cx, cy, scale, mirror=False, rot=0.0, left=1.0):
    """As the painter lays it: the frame's anchor on (cx, cy), mirrored, squashed to its foot by `left`, turned by `rot` (radians, clockwise on the screen), faded."""
    pic, (ax, ay) = made(frame)
    if mirror: pic = pic.transpose(Image.FLIP_LEFT_RIGHT); ax = pic.width - ax
    w, h = max(1, round(pic.width * scale)), max(1, round(pic.height * scale * left))
    ax, ay = ax * scale, ay * scale * left
    pic = pic.resize((w, h), Image.LANCZOS)
    if left < 1: pic.putalpha(pic.getchannel('A').point(lambda v: round(v * left)))
    side = 2 * math.ceil(math.hypot(w, h)) + 4
    big = Image.new('RGBA', (side, side), (0, 0, 0, 0)); big.alpha_composite(pic, (round(side / 2 - ax), round(side / 2 - ay)))
    if rot: big = big.rotate(-math.degrees(rot), resample=Image.BICUBIC, center=(side / 2, side / 2))
    panel.alpha_composite(big, (round(cx - side / 2), round(cy - side / 2)))

def way_for(walls, spine):
    half = math.pi
    def turn(a, b):
        d = math.fmod(b - a, half)
        return d - half if d > half / 2 else d + half if d < -half / 2 else d
    best = None
    for row in walls:
        a = math.radians(row['angleDeg'])
        for mirror, ang in ((False, a), (True, half - a)):
            t = turn(ang, spine)
            if best is None or abs(t) < abs(best[2]): best = (row, mirror, t)
    return best

def main():
    H1, PAD, LAB = 470, 8, 22
    f14 = font(15)
    wide = json.load(open(os.path.join(ROOT, 'tests', 'world', 'floors', 'layouts.json')))['layouts']['wide-far-high']['pxPerL']
    scale = wide / SOLIDS['pxPerL']
    floor = Image.open(os.path.join(RENDERS, 'wide-far-high.png')).convert('RGBA')
    ref = on(REFERENCE, PALE, H1)
    third = (H1 - 2 * LAB) // 3
    takes = Image.new('RGB', (round(2172 * third / 724), H1), (24, 24, 26)); dt = ImageDraw.Draw(takes)
    y = 0
    for i, n in enumerate(('small', 'medium', 'long')):
        pic = on(os.path.join(HERE, 'original', f'solid_{n}_sheet_t1.png'), (128, 128, 128), third)
        takes.paste(pic.crop((0, 0, min(pic.width, takes.width), third)), (0, y)); y += third
        if i < 2: dt.text((2, y + 3), f'the {("medium", "long")[i]} sheet, take 1, as the tool gave it, on grey, whole', fill=(235, 235, 230), font=f14); y += LAB
    la1 = approved('LA1')
    crops = [la1.crop((0, 0, 470, H1)), la1.crop((90, 941 - H1, 90 + 420, 941)), la1.crop((880, 941 - 190, 880 + 220, 941))]
    la = Image.new('RGB', (sum(c.width for c in crops) + 2 * PAD, H1), (24, 24, 26)); x = 0
    for c in crops: la.paste(c, (x, 0)); x += c.width + PAD
    row1 = [('the working reference (take 1), whole; its clear ground shown pale', ref), ('the small sheet, take 1, as the tool gave it, on grey, whole', takes),
            ('approved LA1 at 100% (150 px a L): its wall, its tower, its pillar', la)]
    # the fixture through the seam
    up = LA1_PX_PER_L / wide
    standin = Image.open(os.path.join(STILLS, 'floor-wide-demo-standin-ground.png')).convert('RGB')
    painted = Image.open(os.path.join(STILLS, 'floor-wide-demo-floor.png')).convert('RGB')
    left, right = (80, 300, 500, 720), (1650, 540, 1920, 760)
    def big(box):
        c = painted.crop(box); return c.resize((round(c.width * up), round(c.height * up)), Image.LANCZOS)
    row2 = [('the scene\'s fixture, wide window: the stand-ins, 100%', standin.crop(left)), ('stand-in, the medium, 100%', standin.crop(right)),
            ('the pack entered: painted, through the seam, 100%', painted.crop(left)), ('painted, the medium, 100%', painted.crop(right)),
            (f'painted, enlarged to LA1\'s scale ({up * 100:.0f}%)', big((110, 330, 370, 700))), (f'the medium at LA1\'s scale ({up * 100:.0f}%)', big((1680, 580, 1900, 740)))]
    rows_ = SOLIDS['solids']
    def field(per_line, lines, pw, ph, x0, y0):
        return floor.crop((x0, y0, x0 + pw * per_line, y0 + ph * lines))
    # every made frame on the floor at the wide window's size
    pw, ph = 300, 250
    panel = field(5, 2, pw, ph, 100, 60)
    for i, r in enumerate(rows_): lay(panel, r['frame'], pw * (i % 5 + 0.5), ph * (i // 5) + 165, scale)
    row3 = [(f'every made frame on the painted floor at the wide window\'s size ({wide:.0f} px a L), 100%: pillar, stone, stump, tower, rubble; below them the wall\'s five paintings', panel.convert('RGB'))]
    # the wall at every 15 degrees
    walls = [r for r in rows_ if r['class'] == 'long']
    n, per = 12, 6; ph = 300
    panel = field(per, 2, pw, ph, 60, 440); marks = Image.new('RGBA', panel.size, (0, 0, 0, 0)); dp = ImageDraw.Draw(marks)
    most = 0
    for i in range(n):
        spine = math.radians(i * 180 / n)
        row, mirror, t = way_for(walls, spine)
        cx, cy = pw * (i % per + 0.5), ph * (i // per) + 160
        lay(panel, row['frame'], cx, cy, scale, mirror, t)
        most = max(most, abs(math.degrees(t)))
        hl = (row['bodyL'] / 2) * wide
        dp.text((pw * (i % per) + 6, ph * (i // per) + ph - 22), f'spine {i * 180 // n}: {row["frame"].split("_")[-1]}{" mirrored" if mirror else ""}, turned {math.degrees(t):+.1f}', fill=(255, 255, 255, 255), font=font(13))
        dp.line((cx - math.cos(spine) * hl, cy - math.sin(spine) * hl, cx + math.cos(spine) * hl, cy + math.sin(spine) * hl), fill=(255, 255, 255, 150), width=1)
    panel.alpha_composite(marks)
    row4 = [(f'the wall for a spine at every 15 degrees (white line: the rules\' spine, {walls[0]["bodyL"]} L, through the wall\'s place), by the painter\'s rule; drawn here from the made frames, 100%', panel.convert('RGB'))]
    # a solid leaving
    shares = [0, 0.2, 0.4, 0.6, 0.8]
    pw, ph = 190, 220
    panel = field(len(shares) * 2, 1, pw, ph, 10, 840)
    for j, frame in enumerate(('floor-la1/solid_medium_tower', 'floor-la1/solid_small_pillar')):
        for i, sh in enumerate(shares): lay(panel, frame, pw * (j * len(shares) + i + 0.5), 150, scale, left=1 - sh)
    row5 = [('a solid that a lord\'s lock cleared (addendum 009): with ' + ', '.join(str(x) for x in shares) + ' of its leaving spent (the item\'s t) it sinks to its foot and fades; drawn here by the painter\'s rule, 100%', panel.convert('RGB'))]
    rows = (row1, row2, row3, row4, row5)
    W = max(sum(p.width for _, p in r) + PAD * (len(r) + 1) for r in rows)
    H = PAD + sum(LAB + max(p.height for _, p in r) + PAD for r in rows)
    sheet = Image.new('RGB', (W, H), (24, 24, 26)); d = ImageDraw.Draw(sheet)
    y = PAD
    for row in rows:
        x = PAD
        for label, pic in row:
            d.text((x + 2, y + 2), label, fill=(235, 235, 230), font=f14)
            sheet.paste(pic, (x, y + LAB)); x += pic.width + PAD
        y += LAB + max(p.height for _, p in row) + PAD
    for old in glob.glob(os.path.join(HERE, 'proof', 'Dusk Knight - Solids LA1 beside their reference*')): os.remove(old)
    out = os.path.join(HERE, 'proof', f'Dusk Knight - Solids LA1 beside their reference and LA1 at game size - {W}x{H}.jpg')
    sheet.save(out, 'JPEG', quality=QUALITY)
    size = os.path.getsize(out)
    print('solids proof:', os.path.relpath(out, ROOT), size, 'bytes', 'OVER 3 MB' if size > MOST else '', 'the most a wall is turned: %.1f deg' % most)
    sys.exit(1 if size > MOST else 0)

if __name__ == '__main__':
    main()
