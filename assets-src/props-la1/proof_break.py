#!/usr/bin/env python3
"""assets-src/props-la1/proof_break.py: the proof sheet of the break frames, JPEG of quality 92, into
assets-src/props-la1/proof/.

  python3 tests/world/floors/floor_pixels.py --out <renders>   the floor alone, drawn from the layouts
  python3 assets-src/props-la1/proof_break.py --renders <renders>

One sheet: the working reference of the props, the break sheet as the tool gave it (on grey), the approved
SC1 at 100% round its chest; then, on the painted floor at the pixels a L of each of the four windows, at
100%, the whole prop, its burst and its wreck, and the wreck as it fades, laid by the rule of
src/world/floors/things.ts (breakAt) from the made frames. The scene does not show a broken prop yet (R17 of
kit/REQUESTS.md): these rows are drawn here, not by the game.
"""
import glob, io, json, os, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
RENDERS = sys.argv[sys.argv.index('--renders') + 1]
QUALITY, MOST = 92, 3_000_000
REFERENCE = os.path.join(ROOT, 'references', 'working', 'Dusk Knight - Working - Props LA1 crate and food barrel - take 1 - 1672x941.png')
THINGS = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'things.json')))
PART = json.load(open(os.path.join(HERE, 'part.json')))
SETTINGS = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
# the part's pixels a L, as its part.json says it: `px` pixels stand for `times` of the named setting
PART_PX_PER_L = PART['size']['px'] / (PART['size']['times'] * SETTINGS[PART['size']['setting']]['value'])
LOOK = open(os.path.join(ROOT, 'src', 'world', 'floors', 'look.ts')).read()
WINDOWS = [('wide', 'wide'), ('ipad', 'iPad'), ('phoneUpright', 'upright phone'), ('phoneSideways', 'sideways phone')]
PALE = (219, 212, 206)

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
    f = next(x for x in PART['frames'] if x['name'] == frame.split('/')[1])
    return Image.open(os.path.join(HERE, f['file'])).convert('RGBA'), f['anchor']

def main():
    H1, PAD, LAB = 470, 8, 22
    f14 = font(15)
    layouts = json.load(open(os.path.join(ROOT, 'tests', 'world', 'floors', 'layouts.json')))['layouts']
    ref = on(REFERENCE, PALE, H1)
    take = on(os.path.join(HERE, 'original', 'prop_break_sheet_t1.png'), (128, 128, 128), H1)
    sc1 = approved('SC1').crop((360, 455, 360 + H1, 455 + H1))
    row1 = [('the props\' working reference (take 1), whole', ref), ('the break sheet, take 1, as the tool gave it, on grey, whole', take), ('approved SC1 round its chest: crop at 100%', sc1)]
    sh = THINGS['shadow']; rgb = tuple(int(sh['rgb'][i:i + 2], 16) for i in (1, 3, 5))
    steps = int(look('SHADOW_STEPS', None)); step_alpha = 1 - (1 - sh['alphaPct'] / 100) ** (1 / steps)
    fade = look('BREAK', 'fadeShare')
    props = [t for t in THINGS['things'] if t['kind'] == 'prop']
    # the whole prop; its burst; its wreck whole; the wreck with a quarter of the show left
    shows = [('frame', 1.0), (0, 1.0), (1, 1.0), (1, min(1.0, 0.25 / fade))]
    pw, ph = 190, 170
    rows = [row1]
    for pair in (WINDOWS[:2], WINDOWS[2:]):
        row = []
        for key, word in pair:
            ppl = layouts[f'{key}-far-high']['pxPerL']
            floor = Image.open(os.path.join(RENDERS, f'{key}-far-high.png')).convert('RGBA')
            x0, y0 = (floor.width - pw * len(shows)) // 2, (floor.height - ph * len(props)) // 2
            panel = floor.crop((x0, y0, x0 + pw * len(shows), y0 + ph * len(props)))
            for j, t in enumerate(props):
                for i, (which, alpha) in enumerate(shows):
                    name = t['frame'] if which == 'frame' else t['breaks'][which]
                    pic, (ax, ay) = made(name)
                    f = next(x for x in PART['frames'] if x['name'] == name.split('/')[1])
                    s = ppl / PART_PX_PER_L
                    w, h = max(1, round(pic.width * s)), max(1, round(pic.height * s))
                    pic = pic.resize((w, h), Image.LANCZOS)
                    if alpha < 1: pic.putalpha(pic.getchannel('A').point(lambda v: round(v * alpha)))
                    cx, cy = pw * (i + 0.5), ph * (j + 0.66)
                    rx = 0.5 * t['wL'] * look('SHADOW_WIDE', 'prop') * ppl; ry = rx * sh['hL'] / sh['wL']
                    feather = 2 * ry * sh['featherL'] / sh['hL']
                    for k in range(steps):
                        inn = feather * k / (steps - 1) if steps > 1 else 0
                        layer = Image.new('RGBA', panel.size, (0, 0, 0, 0))
                        ImageDraw.Draw(layer).ellipse((cx - rx + inn, cy - ry + inn, cx + rx - inn, cy + ry - inn), fill=rgb + (round(255 * step_alpha * alpha),))
                        panel.alpha_composite(layer)
                    panel.alpha_composite(pic, (round(cx - ax * s), round(cy - ay * s)))
            row.append((f'{word} window, {ppl:.1f} px a L, 100%: whole; the burst (the first {look("BREAK", "burstShare")} of the show); the wreck; the wreck with a quarter of the show left', panel.convert('RGB')))
        rows.append(row)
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
    for old in glob.glob(os.path.join(HERE, 'proof', 'Dusk Knight - Break frames LA1*')): os.remove(old)
    out = os.path.join(HERE, 'proof', f'Dusk Knight - Break frames LA1 of the crate and the food barrel beside their reference at game size - {W}x{H}.jpg')
    sheet.save(out, 'JPEG', quality=QUALITY)
    size = os.path.getsize(out)
    print('break proof:', os.path.relpath(out, ROOT), size, 'bytes', 'OVER 3 MB' if size > MOST else '')
    sys.exit(1 if size > MOST else 0)

if __name__ == '__main__':
    main()
