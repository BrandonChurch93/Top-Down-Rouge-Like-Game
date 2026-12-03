#!/usr/bin/env python3
"""The hurt's outline beside the flash as it was, for Brandon's eye (kit/addenda/012-sizes-and-lengths.md, rule 7).

A ride of replays/la1-1-none-seed-0.json on a tree's rules, the wide window, the level's own pixels. For a hit
at step <hit> (src/world/rider/dev/proof.mjs --scan names them):

  node src/world/rider/dev/proof.mjs --still <hit+36> --strip <hit-1> --ticks 33 --out out/work/rider/so
  python3 assets-src/rider/hurt-proof.py keep on <hit>
  node src/world/rider/dev/proof.mjs --still <hit+36> --strip <hit-1> --ticks 33 --hurt off --out out/work/rider/so
  python3 assets-src/rider/hurt-proof.py keep off <hit>
  python3 assets-src/rider/hurt-proof.py sheet <hit>

A fourth word, <label>, after <hit> keeps a second set apart (out/work/rider/hurt/h<hit>-<label>/): the pictures
of another tree, a scratch never pushed, whose strips were moved into out/work/rider/strip/ of this one. The
sheet of a label is told what the tree and the ride are by TREES below, and its name carries them.

The label `reduce` is the sheet of the two forms of the outline, on a scratch whose scene says Reduce Motion to the
painter (R63) and whose sheets name the bit: `on` holds the strip of `proof.mjs --reduce on` (Reduce Motion as the
app sets it: the steady form), `off` the strip of `proof.mjs --reduce rules` (the same ride, the scene not told: the
form of full motion). Its name is `Dusk Knight - Hurt outline in Reduce Motion beside full motion, ...`.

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
    label = '-' + sys.argv[4] if len(sys.argv) > 4 else ''
    out = os.path.join(ROOT, f'out/work/rider/hurt/h{hit}{label}/{which}')
    os.makedirs(out, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(ROOT, 'out/work/rider/strip', '*.png'))):
        im = Image.open(f).convert('RGB')
        w, h = im.size
        im.crop(((w - KEEP_W) // 2, (h - KEEP_H) // 2 - UP, (w + KEEP_W) // 2, (h + KEEP_H) // 2 - UP)).save(os.path.join(out, os.path.basename(f)))
        os.remove(f)
    sys.exit(0)

if mode == 'lines':
    # The line in the flash three ways (RIDER 11, the fault `a fatter flash inside the flash`): the strips of
    # `proof.mjs --line pale|turned|edge` of a tree that still holds the trial's switch (b56c8a11), each kept by
    # `keep <pale|turned|edge> <hit> lines`. `lines <hit> <words of the tree>` writes the sheet.
    hit, tree_words = int(sys.argv[2]), sys.argv[3]
    hz = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
    flash = round(json.load(open(os.path.join(ROOT, 'src/data/views.json')))['prose']['flash_hit_pulse_s']['value'] * hz)
    shown = list(range(flash * 2))                       # the ticks of the flash and as many after it
    CW, CH, BAR, BIG, BW, BH = 320, 200, 30, 4, 160, 150
    rows = [('pale', f'AS IT WAS: the pale line next to the white shape. Ticks after the hit: {shown[0]} to {shown[-1]}; the flash stands on the first {flash}. 100 percent of the wide window.'),
            ('turned', 'THE PAIR TURNED while the flash stands: the dark line next to the white shape, the pale one outside. A FRESH EYE WOULD FAULT: heavier than anything else on him; the pair jumps back at the flash\'s end (flicker or pop).'),
            ('edge', 'THE RIG\'S OWN DARK EDGE KEPT OVER THE FLASH (the painter\'s pick): the white shape keeps his contour, and the pair lies as on every other tick. A FRESH EYE WOULD FAULT: the white shape is no longer one flat white.')]
    W = CW * len(shown)
    assert W == BW * BIG * len(rows)
    H = (BAR + CH) * len(rows) + BAR + BH * BIG + BAR
    sheet = Image.new('RGB', (W, H), (18, 20, 16))
    d = ImageDraw.Draw(sheet)
    font = ImageFont.truetype(FONT, 15)
    def bar(y, words):
        if d.textlength(words, font=font) > W - 16: sys.exit(f'these words are wider than the sheet: {words}')
        d.text((8, y + BAR // 2), words, font=font, fill=(232, 230, 222), anchor='lm')
    def cut(which, step, w, h, lift=0):
        im = Image.open(os.path.join(ROOT, f'out/work/rider/hurt/h{hit}-lines/{which}/{step:05d}.png'))
        cx, cy = im.width // 2, im.height // 2 - lift
        return im.crop((cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2))
    for r, (which, words) in enumerate(rows):
        bar(r * (BAR + CH), words)
        for i, t in enumerate(shown):
            sheet.paste(cut(which, hit + t, CW, CH), (i * CW, r * (BAR + CH) + BAR))
    y = (BAR + CH) * len(rows)
    bar(y, f'{BIG}00 percent, tick 1 after the hit. Left as it was, middle the pair turned, right the rig\'s own edge kept.')
    for i, (which, _) in enumerate(rows):
        sheet.paste(cut(which, hit + 1, BW, BH, 15).resize((BW * BIG, BH * BIG), Image.NEAREST), (i * BW * BIG, y + BAR))
    bar(H - BAR, tree_words)
    name = f'Dusk Knight - Hurt outline in the flash three ways, replay la1-1-none-seed-0 hit at step {hit} - {W}x{H}.png'
    sheet.save(os.path.join(HERE, 'proof', name))
    print(name)
    sys.exit(0)

# What a sheet says of its tree and its ride: the words of its name after `as it was`, the words of its first bar,
# the fault a fresh eye would name. A label's words of its tree stand on a bar of their own, the last.
TREES = {
    '': ('own ride of la1-1-none-seed-0', 'The painter\'s own ride of la1-1-none-seed-0 on this tree, no committed replay.',
         'while the flash stands, the pale line round the pale shape reads as a fatter flash, not as a line.'),
    'scene29r4': ('on SCENE 29 rev 4 with the flash of the plan, replay la1-1-none-seed-0',
                  'Scratch, never pushed: RIDER 10 e45d47be with SCENE 29 rev 4 bd06a9a4. The committed replay la1-1-none-seed-0, same data set.',
                  'while the flash stands (now the plan\'s length) the pale line still reads as a fatter flash.'),
}
TREES['reduce'] = ('own ride of la1-1-none-seed-0 with Reduce Motion on',
                   'Scratch, never pushed: RIDER 11 b56c8a11 with SCENE 29 rev 4b f484d3a5 and WORLD 8 bc9c8a4d. My own ride: the inputs of replay la1-1-none-seed-0 with the option Reduce Motion before them, same data set.',
                   'the cut from wide to thin is a small step (flicker or pop). The white flash is this tree\'s scene.')
hit = int(sys.argv[2])
label = sys.argv[3] if len(sys.argv) > 3 else ''
tree_name, tree_words, fault = TREES[label]
two_forms = label == 'reduce'
HEAD = 'Hurt outline in Reduce Motion beside full motion' if two_forms else 'Hurt outline beside the flash as it was'
folder = f'h{hit}-{label}' if label else f'h{hit}'
def cut(which, step, w, h, lift=0):
    im = Image.open(os.path.join(ROOT, f'out/work/rider/hurt/{folder}/{which}/{step:05d}.png'))
    cx, cy = im.width // 2, im.height // 2 - lift
    return im.crop((cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2))

settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
hz = settings['sim_step_hz']['value']
safety = round(settings['safety_after_hit_s']['value'] * hz)      # the outline's length on a tree whose scene gives no end
ticks = [0, 2, 6] + [safety * k // 5 for k in (2, 3, 4)] + [safety - 1, safety]      # which ticks are shown
CW, CH, BAR, BIG, BW, BH, ACROSS = 240, 200, 30, 4, 240, 170, 2
W = CW * len(ticks)
H = BAR + CH + BAR + CH + BAR + BH * BIG * 2 + (BAR if label else 0)
sheet = Image.new('RGB', (W, H), (18, 20, 16))
d = ImageDraw.Draw(sheet)
font = ImageFont.truetype(FONT, 15)
def bar(y, words):
    if d.textlength(words, font=font) > W - 16: sys.exit(f'these words are wider than the sheet: {words}')
    d.text((8, y + BAR // 2), words, font=font, fill=(232, 230, 222), anchor='lm')
recoil = round(settings['rider_hit_recoil_s']['value'] * hz)      # how long full motion throws him
early = round(recoil / 2) if two_forms else 1                      # the upper pair of the large pictures
if two_forms:
    bar(0, f'FULL MOTION (the same ride, the scene not told of the option: this sheet\'s device). The outline widest on the hit and drawn in; he is thrown for {recoil} ticks. Ticks after the hit: {", ".join(str(t) for t in ticks)} ({hz} a second).')
    tint = round(json.load(open(os.path.join(ROOT, 'src/data/views.json')))['prose']['reduce_motion_rider_hit_tint_s']['value'] * hz)
    bar(BAR + CH, f'REDUCE MOTION, as the app sets it: wide and steady for {tint} ticks, then thin and steady; not thrown; gone on tick {safety}. A FRESH EYE WOULD FAULT: {fault}')
else:
  bar(0, f'AS IT WAS: the flash alone. Ticks after the hit: {", ".join(str(t) for t in ticks)} ({hz} ticks a second). 100 percent of the wide window.' + (f' {tree_words}' if not label else ''))
  bar(BAR + CH, f'WITH THE HURT\'S OUTLINE: widest on the tick of the hit, drawn in as the safety runs out, gone on tick {safety}, the safety\'s end.' + (f' A FRESH EYE WOULD FAULT: {fault}' if fault else ''))
for i, t in enumerate(ticks):
    sheet.paste(cut('off', hit + t, CW, CH), (i * CW, BAR))
    sheet.paste(cut('on', hit + t, CW, CH), (i * CW, BAR + CH + BAR))
late = safety - 1
big = [('off', early), ('on', early), ('off', late), ('on', late)]
if two_forms:
    bar(BAR + CH + BAR + CH, f'{BIG}00 percent of the wide window. Left full motion, right Reduce Motion. Upper pair: tick {early}, he is thrown on the left and stands in his place on the right. Lower pair: tick {late}, full motion\'s line at its thinnest.')
else:
    bar(BAR + CH + BAR + CH, f'{BIG}00 percent. Left as it was, right with the outline. Upper pair: tick {big[0][1]}, in the flash. Lower pair: tick {big[2][1]}, the outline at its thinnest.')
if label: bar(H - BAR, tree_words)
for i, (which, t) in enumerate(big):
    im = cut(which, hit + t, BW, BH, 15).resize((BW * BIG, BH * BIG), Image.NEAREST)
    sheet.paste(im, ((i % ACROSS) * BW * BIG, BAR + CH + BAR + CH + BAR + (i // ACROSS) * BH * BIG))
name = f'Dusk Knight - {HEAD}, {tree_name} hit at step {hit} - {sheet.width}x{sheet.height}.png'
for old in glob.glob(os.path.join(HERE, 'proof', f'Dusk Knight - {HEAD}, {tree_name} hit at step {hit} - *.png')):
    os.remove(old)
sheet.save(os.path.join(HERE, 'proof', name))
print(name)
