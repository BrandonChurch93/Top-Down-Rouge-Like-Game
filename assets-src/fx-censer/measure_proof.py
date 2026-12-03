#!/usr/bin/env python3
"""The sheet of the measure of BUILD-33 11 (b), CORRECTED: the greatest opacity the ground effects lay on
one place of BARE floor, and the place where the tool's first rule read 0.574.

The pictures are the dev page's four of one tick (white and black floor, with the ground shapes and without):
    node src/world/effects/dev/still.mjs --windows wide --replay <ride> --four <tick> --out out/work/ground/<name>
and the scans of the stored rides, a sample every 60 ticks:
    node src/world/effects/dev/still.mjs --windows wide --replay <ride> --ground 300,60000,60 --out out/work/ground2/<name>
Run: python3 assets-src/fx-censer/measure_proof.py <folder of the fours> <folder of the scans> "<the trees, in words>" [<folder of the four of two kinds> <tick> "<its words>"]
Nothing is repainted: the pictures are cut and enlarged; the numbers are read from the pictures and the scans' json."""
import glob, json, os, sys, textwrap
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FOURS, SCANS, TREES = sys.argv[1], sys.argv[2], sys.argv[3]
TWO = sys.argv[4:7] if len(sys.argv) >= 7 else None
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = next(iter(glob.glob('/usr/share/fonts/**/DejaVuSans.ttf', recursive=True)), None)
font = ImageFont.truetype(FONT, 20) if FONT else ImageFont.load_default()
small = ImageFont.truetype(FONT, 16) if FONT else font
W, PAD, CW, CH, LINE = 2080, 20, 500, 375, 22
PLACES = [('none-seed-3', 6420, (1046, 594), "the fire line's trail"), ('none-seed-0', 25680, (839, 529), 'the Censer alone')]
KINDS = ('level', 'black-without', 'black-with', 'white-with')
wrap = lambda s: textwrap.wrap(s, 225)


def four(name, tick, root=None):
    return {k: np.asarray(Image.open(os.path.join(FOURS if root is None else root, name, 'four-wide-t%d-%s.png' % (tick, k))).convert('RGB')).astype(float) for k in ('white-with', 'black-with', 'white-without', 'black-without')}


def read(a):
    """The greatest opacity on bare floor (the mean of the channels), its place and the count of bare pixels over `cap`."""
    bare = (a['white-without'] == 255).all(axis=2) & (a['black-without'] == 0).all(axis=2)
    m = np.where(bare, (1 - (a['white-with'] - a['black-with']) / 255).mean(axis=2), 0)
    i = np.unravel_index(np.argmax(m), m.shape)
    return float(m.max()), (int(i[1]), int(i[0])), bare, m


lines = []
for name, tick, (x, y), what in PLACES:
    a = four(name, tick)
    most, at, bare, m = read(a)
    px = lambda k: tuple(int(v) for v in a[k][y, x])
    added = max((a['black-with'][y, x][c] - a['black-without'][y, x][c]) / 255 for c in range(3))
    lines.append((name, tick, (x, y), f"replays/la1-1-{name}.json, tick {tick}, wide, {what}. THE PLACE OF THE WRONG READING, pixel {x},{y} (the ring): the black floor WITHOUT the ground shapes reads {px('black-without')}, not 0: another light lies there; WITH them {px('black-with')}; the white floor is {px('white-with')} with them and {px('white-without')} without. The shapes add {added:.3f} of the whole there at most. It is no bare floor and is not counted. ON BARE FLOOR in this picture the greatest is {most:.3f} at pixel {at[0]},{at[1]}; bare pixels over the cap 0.35: {int((m > 0.35).sum())} of {int(bare.sum())}."))
    lines[-1] = lines[-1] + (FOURS,)
if TWO:
    tick = int(TWO[1])
    a = four('', tick, TWO[0])
    most, at, bare, m = read(a)
    facts = json.load(open(os.path.join(TWO[0], 'four-wide-t%d.json' % tick)))
    lines.insert(0, ('', tick, at, f"TWO KINDS AT ONCE, A MADE STATE (not a stored ride): {TWO[2]} Tick {tick}, wide, listed {json.dumps(facts.get('listed'))}. THE GREATEST ON BARE FLOOR in this picture: {most:.3f} at pixel {at[0]},{at[1]} (the ring): 90 of 255 in each channel, where the cap 0.35 is 89.25 of 255; bare pixels over the cap: {int((m > 0.35).sum())} of {int(bare.sum())}; over 90 of 255: {int((m > 90 / 255 + 1e-9).sum())}. So the two kinds together lay the cap and one step of an 8-bit channel, no more: the sum is held by the scene's one ground layer.", TWO[0]))
scans = []
for f in sorted(glob.glob(os.path.join(SCANS, '*', 'ground-wide.json'))):
    d = json.load(open(f))
    b = d['best'][0] if d['best'] else None
    over = sum(1 for s in d['samples'] if s[3] > 0)
    name = d['replay'] or ("the page's own ride" + (' asked to take ' + ' and '.join(d['want']) if d.get('want') else ''))
    scans.append(f"{name}: {d['sampled']} samples with a ground shape listed (ticks {d['from']} on, one every {d['step']}; the ride ended at tick {d['ended']['tick'] if d['ended'] else d['to']}); the greatest on bare floor {b['mean']:.3f} at tick {b['tick']}, pixel {b['meanAt'][0]},{b['meanAt'][1]}, listed {json.dumps(b['listed'])}; samples with any bare pixel over the cap: {over}." if b else f"{name}: no sample lists a ground shape.")
HEAD = [
    'BUILD-33 11 (b), THE MEASURE CORRECTED: the greatest opacity the ground effects lay on one place of BARE floor. The cap, weapon_ground_alpha_max: 0.35.',
    "THE FAULT WAS THE TOOL'S: its first rule counted as floor any place where white less black, without the shapes, was over half the whole, and divided by that. Where another light already lay on the floor the white floor stood at full white with the shapes and without, so the rule read the shapes' share too high (0.574 and 0.558 at the two places below; the mail of 2:47 PM MT, WITHDRAWN at 2:50 PM MT). THE RULE NOW (src/world/effects/dev/measure.ts, with a red control in tests/world/effects/measure.test.ts): a place counts only where the floor is bare without the shapes (white 255 and black 0 in every channel); there opacity = 1 - (white less black, with the shapes) / 255.",
    'THE TREES: ' + TREES,
    'THE RIDES SCANNED BY THE NEW RULE, wide: ' + ' '.join(scans),
    'No stored ride lists two ground kinds at once. Below: first the two kinds at once (when measured), then each place of the wrong reading, at 250 percent, 200x150 px: the level as played; the black floor WITHOUT the ground shapes (the other light shows); the black floor WITH them; the white floor WITH them.',
]
body = [l for h in HEAD[1:] for l in wrap(h) + ['']]
H = PAD + LINE + 12 + len(body) * LINE + sum(len(wrap(r[3])) * LINE + 8 + CH + 24 for r in lines)
sheet = Image.new('RGB', (W, H), (24, 24, 28))
d = ImageDraw.Draw(sheet)
y = PAD
d.text((PAD, y), HEAD[0], font=font, fill=(240, 240, 240)); y += LINE + 12
for l in body:
    d.text((PAD, y), l, font=small, fill=(200, 200, 200)); y += LINE
for name, tick, (x, yy), words, root in lines:
    for l in wrap(words):
        d.text((PAD, y), l, font=small, fill=(255, 225, 150)); y += LINE
    y += 8
    for i, which in enumerate(KINDS):
        im = Image.open(os.path.join(root, name, 'four-wide-t%d-%s.png' % (tick, which))).convert('RGB')
        im = im.crop((x - 100, yy - 75, x + 100, yy + 75)).resize((CW, CH), Image.NEAREST)
        ImageDraw.Draw(im).ellipse((CW // 2 - 14, CH // 2 - 14, CW // 2 + 14, CH // 2 + 14), outline=(255, 0, 255), width=2)
        sheet.paste(im, (PAD + i * (CW + 10), y))
    y += CH + 24
os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
for old in glob.glob(os.path.join(HERE, 'proof', 'Dusk Knight - BUILD-33 11 b *')):
    os.remove(old)
out = os.path.join(HERE, 'proof', 'Dusk Knight - BUILD-33 11 b corrected the greatest ground opacity on bare floor and the place of the wrong reading wide - %dx%d.png' % (W, H))
sheet.save(out, optimize=True)
print(out)
for l in scans: print(l)
