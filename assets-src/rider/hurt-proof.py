#!/usr/bin/env python3
"""The hurt's outline beside the flash as it was, for Brandon's eye (kit/addenda/012-sizes-and-lengths.md, rule 7).

Own ride of replays/la1-1-none-seed-0.json on this tree's rules (no committed replay is of this data set), the
wide window, the level's own pixels. For a hit at step <hit> (src/world/rider/dev/proof.mjs --scan names them):

  node src/world/rider/dev/proof.mjs --still <hit+36> --strip <hit-1> --ticks 33 --out out/work/rider/so
  python3 assets-src/rider/hurt-proof.py keep on <hit>
  node src/world/rider/dev/proof.mjs --still <hit+36> --strip <hit-1> --ticks 33 --hurt off --out out/work/rider/so
  python3 assets-src/rider/hurt-proof.py keep off <hit>
  python3 assets-src/rider/hurt-proof.py sheet <hit>

`keep` cuts the middle of each picture of out/work/rider/strip/ (the camera keeps him there) into
out/work/rider/hurt/h<hit>/<on|off>/ (never committed). `sheet` writes
proof/Dusk Knight - Hurt outline beside the flash as it was, own ride of la1-1-none-seed-0 hit at step <hit> - <W>x<H>.png:
above, at 100 percent, the ticks of the safety left to right, the upper row as it was (--hurt off: the flash
alone), the lower with the outline; below, at 400 percent, two of those ticks, as it was and with the outline.
The words on the sheet are laid by this script.
"""
import glob, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
KEEP_W, KEEP_H, UP = 640, 520, 10        # the cut kept of a picture; its middle lies UP px above the picture's
mode = sys.argv[1]
if mode == 'keep':
    which, hit = sys.argv[2], int(sys.argv[3])
    out = os.path.join(ROOT, f'out/work/rider/hurt/h{hit}/{which}')
    os.makedirs(out, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(ROOT, 'out/work/rider/strip', '*.png'))):
        im = Image.open(f).convert('RGB')
        w, h = im.size
        im.crop(((w - KEEP_W) // 2, (h - KEEP_H) // 2 - UP, (w + KEEP_W) // 2, (h + KEEP_H) // 2 - UP)).save(os.path.join(out, os.path.basename(f)))
        os.remove(f)
    sys.exit(0)

hit = int(sys.argv[2])
def cut(which, step, w, h, lift=0):
    im = Image.open(os.path.join(ROOT, f'out/work/rider/hurt/h{hit}/{which}/{step:05d}.png'))
    cx, cy = im.width // 2, im.height // 2 - lift
    return im.crop((cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2))

settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
hz = settings['sim_step_hz']['value']
safety = round(settings['safety_after_hit_s']['value'] * hz)      # the outline's length on a tree whose scene gives no end
ticks = [0, 2, 6] + [safety * k // 5 for k in (2, 3, 4)] + [safety - 1, safety]      # which ticks are shown
CW, CH, BAR, BIG, BW, BH, ACROSS = 240, 200, 30, 4, 240, 170, 2
W = CW * len(ticks)
H = BAR + CH + BAR + CH + BAR + BH * BIG * 2
sheet = Image.new('RGB', (W, H), (18, 20, 16))
d = ImageDraw.Draw(sheet)
font = ImageFont.truetype(FONT, 15)
def bar(y, words):
    d.text((8, y + BAR // 2), words, font=font, fill=(232, 230, 222), anchor='lm')
bar(0, f'AS IT WAS: the flash alone. Ticks after the hit: {", ".join(str(t) for t in ticks)} ({hz} ticks a second). 100 percent of the wide window. The painter\'s own ride of la1-1-none-seed-0 on this tree, no committed replay.')
bar(BAR + CH, f'WITH THE HURT\'S OUTLINE: widest on the tick of the hit, drawn in as the safety runs out, gone on tick {safety}, the safety\'s end. A FRESH EYE WOULD FAULT: while the flash stands, the pale line round the pale shape reads as a fatter flash, not as a line.')
for i, t in enumerate(ticks):
    sheet.paste(cut('off', hit + t, CW, CH), (i * CW, BAR))
    sheet.paste(cut('on', hit + t, CW, CH), (i * CW, BAR + CH + BAR))
late = safety - 1
big = [('off', 1), ('on', 1), ('off', late), ('on', late)]
bar(BAR + CH + BAR + CH, f'{BIG}00 percent. Left as it was, right with the outline. Upper pair: tick {big[0][1]}, in the flash. Lower pair: tick {big[2][1]}, the outline at its thinnest.')
for i, (which, t) in enumerate(big):
    im = cut(which, hit + t, BW, BH, 15).resize((BW * BIG, BH * BIG), Image.NEAREST)
    sheet.paste(im, ((i % ACROSS) * BW * BIG, BAR + CH + BAR + CH + BAR + (i // ACROSS) * BH * BIG))
name = f'Dusk Knight - Hurt outline beside the flash as it was, own ride of la1-1-none-seed-0 hit at step {hit} - {sheet.width}x{sheet.height}.png'
for old in glob.glob(os.path.join(HERE, 'proof', 'Dusk Knight - Hurt outline beside the flash as it was*.png')):
    os.remove(old)
sheet.save(os.path.join(HERE, 'proof', name))
print(name)
