#!/usr/bin/env python3
"""The Brigand Quarrelmaster IN THE GAME WITH THE COMMITTED PACK: the stand-in and the painted body, side by side.

Run from the repository's root, after the stills of
  node src/world/bodies/big/dev/still.mjs --replay <a ride of LA1.4 under out/> --fight 0 --moment tell:M2:0.8 \
       --pack committed --out out/work/giants/qmc
  python3 assets-src/body-la1-brigand-quarrelmaster/in-game-sheet.py out/work/giants/qmc <the main's full sha>

It reads the tool's two stills of one tick (painter `off`: the scene's stand-in; painter `item`: the body's painter
with what the scene's item says, as the game itself draws him), PROVES THAT THEY DIFFER (it stops where no pixel
does) and that the still of the rules' words is the item's still byte for byte, cuts both to one box about the
body, enlarges them by whole pixels and writes the sheet and its record under proof/. Nothing is painted in.
"""
import hashlib, json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT, MAIN = sys.argv[1], sys.argv[2]
BOX_W, BOX_H = 560, 400      # the cut about the body, px of the window
ABOVE = 0.62                 # the share of the box above the body's feet
TIMES = 2                    # whole pixels
PAD, HEAD = 20, 64

facts = json.load(open(os.path.join(OUT, 'FACTS-fight0.json')))
by = {s['painter']: s for s in facts['stills'] if 'painter' in s}   # the strips of the body alone carry no painter
off, item, rules = by['off'], by['item'], by['rules']
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
a, b = Image.open(off['file']).convert('RGB'), Image.open(item['file']).convert('RGB')
differ = int((np.asarray(ImageChops.difference(a, b)).sum(axis=2) > 0).sum())
if differ == 0:
    raise SystemExit('the two stills do not differ: the painted body is not drawn')
if sha(item['file']) != sha(rules['file']):
    raise SystemExit("the still of the rules' words is not the item's still")
v, body = item['view'], item['body']
px = item['pxPerL']
fx = (body['x'] - (v['x'] - v['w'] / 2)) * px
fy = (body['y'] - (v['y'] - v['h'] / 2)) * px
left = int(round(min(max(fx - BOX_W / 2, 0), item['width'] - BOX_W)))
top = int(round(min(max(fy - BOX_H * ABOVE, 0), item['height'] - BOX_H)))
box = (left, top, left + BOX_W, top + BOX_H)
cuts = [im.crop(box).resize((BOX_W * TIMES, BOX_H * TIMES), Image.NEAREST) for im in (a, b)]
W, H = PAD * 3 + BOX_W * TIMES * 2, HEAD + BOX_H * TIMES + PAD
sheet = Image.new('RGB', (W, H), (24, 24, 28))
draw = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
except OSError:
    font = ImageFont.load_default()
words = ["THE STAND-IN (the body's painter taken off)", 'THE GAME: the painted body, from the committed pack']
for k, cut in enumerate(cuts):
    x = PAD + k * (BOX_W * TIMES + PAD)
    sheet.paste(cut, (x, HEAD))
    draw.text((x, 8), words[k], fill=(235, 235, 235), font=font)
draw.text((PAD, 34), f"LA1.4, wide window, tick {item['tick']}, {item['phase']} {item['attack']}; main {MAIN[:8]}; {TIMES}00 percent; working picture",
          fill=(190, 190, 190), font=font)
name = (f"Dusk Knight - Work In Progress - Brigand Quarrelmaster in the game with the committed pack of main {MAIN[:8]}, "
        f"the stand-in and the painted body, wide window, {TIMES}00 percent - {W}x{H}.jpg")
os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
path = os.path.join(HERE, 'proof', name)
sheet.save(path, quality=92)
record = {
    'sheet': name, 'bytes': os.path.getsize(path), 'main': MAIN, 'pack': facts['pack'], 'replay': item['replay'],
    'step': item['step'], 'tick': item['tick'], 'phase': item['phase'], 'attack': item['attack'], 'box': list(box), 'times': TIMES,
    'stills': {'off': off['sha256'], 'item': item['sha256'], 'rules': rules['sha256']},
    'pixelsThatDiffer': differ, 'ruleStillIsItemStill': True,
}
with open(os.path.join(HERE, 'proof', 'in-game-sheet.json'), 'w', encoding='utf8', newline='\n') as f:
    json.dump(record, f, indent=1)
    f.write('\n')
print(json.dumps(record))
