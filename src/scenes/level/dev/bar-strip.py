# THE BAR OVER A BODY, STEP BY STEP, AT TRUE SIZE (the lead's order of Dec 6, 2026, 4:58 AM MT: "one strip of
# the Captain's bar step by step through one long pose and one short pose at true size"). The frames are
# bar-clip.mjs's own (--keep): each is ONE state of a real ride drawn twice, the game's way at the left and the
# bar held at its rest at the right. The strip lays the LEFT half of every frame of the act (a few before,
# a few after), cut to the body's own width about his middle, a step a cell, rows of --row cells; under each
# cell the band of the act as the clip draws it (grey none, yellow the tell, red the strike, blue the
# recovery), the tick, and the lift READ BACK FROM THE DRAWN PICTURE (the held half's bar top less the game's,
# in px; a dot where the bar was not read in both).
# PROVED before the strip is written, of what bar-clip.mjs read from the drawn pixels: the frames are one
# after another (a tick a frame); with --lifted the bar is lifted in some frame and its lift never moves by
# more than --most px from one step to the next (the ease); with --rests the bar is lifted in no frame while
# the body is drawn up into the bar's row in some frame (the held half's body pixels over the bar's top row).
#
#   python3 src/scenes/level/dev/bar-strip.py --name bar-clip-wide-<word>-main-<sha8> --lifted | --rests [--row 24] [--before 6] [--after 14]
import argparse
import hashlib
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..')
OUT = os.path.join(ROOT, 'out', 'work', 'scene', 'bar')
GAP = 8      # bar-clip.mjs: the gap between the halves, px
BAND = 10    # bar-clip.mjs: the band of the act, px
WIDE = 2.4   # the cell's half width in the body's radii

ap = argparse.ArgumentParser()
ap.add_argument('--name', required=True)
ap.add_argument('--lifted', action='store_true')
ap.add_argument('--rests', action='store_true')
ap.add_argument('--row', type=int, default=24)
ap.add_argument('--before', type=int, default=6)
ap.add_argument('--after', type=int, default=14)
ap.add_argument('--most', type=float, default=0)
a = ap.parse_args()


def stop(why):
    print('STOP: ' + why)
    sys.exit(1)


facts_path = os.path.join(OUT, a.name + '-STRIP-FACTS.json')
frames_dir = os.path.join(OUT, a.name + '-frames')
if not os.path.exists(facts_path) or not os.path.isdir(frames_dir):
    stop('no kept frames of ' + a.name + ' (bar-clip.mjs --keep)')
facts = json.load(open(facts_path))
frames = facts['frames']
acted = [f['n'] for f in frames if f['state'] != 'none']
if not acted:
    stop('no frame of an act')
first, last = max(0, acted[0] - a.before), min(len(frames) - 1, acted[-1] + a.after)
cells = frames[first:last + 1]
for p, q in zip(cells, cells[1:]):
    if q['tick'] != p['tick'] + 1:
        stop(f"the frames are not a tick apart at tick {p['tick']}")
lift = lambda f: (f['barTopHeld'] - f['barTopGame']) if f['barTopGame'] >= 0 and f['barTopHeld'] >= 0 else None
lifts = [lift(f) for f in cells]
read = [v for v in lifts if v is not None]
if not read:
    stop('the bar was read in no frame')
lifted = [f['tick'] for f, v in zip(cells, lifts) if v is not None and v > 0]
steps = [abs(q - p) for p, q in zip(lifts, lifts[1:]) if p is not None and q is not None]
if a.lifted:
    if not lifted:
        stop('--lifted: the bar is lifted in no frame')
    if a.most > 0 and max(steps) > a.most:
        stop(f"--lifted: the lift moves {max(steps)} px in one step, over {a.most}")
if a.rests and lifted:
    stop(f"--rests: the bar is lifted in {len(lifted)} frames (ticks {lifted[0]} to {lifted[-1]})")

r = facts['radiusL'] * facts['pxPerL']
half_w = (facts['frameW'] - GAP) // 2
cw = int(round(2 * WIDE * r))
x0 = half_w // 2 - cw // 2
ch = facts['frameH']
font = ImageFont.truetype(os.path.join(ROOT, 'public', 'assets', 'ui', 'fonts', 'Vollkorn-wght.ttf'), 13)
head = ImageFont.truetype(os.path.join(ROOT, 'public', 'assets', 'ui', 'fonts', 'Vollkorn-wght.ttf'), 18)
NOTE, PAD, HEAD = 34, 12, 58
rows_n = -(-len(cells) // a.row)
W = PAD * 2 + a.row * (cw + 2)
H = HEAD + rows_n * (ch + NOTE) + PAD
sheet = Image.new('RGB', (W, H), (24, 20, 16))
d = ImageDraw.Draw(sheet)
# In the held half: is the body drawn up into the bar's row? Read in --rests from the pictures themselves.
into = 0
for i, f in enumerate(cells):
    im = Image.open(os.path.join(frames_dir, 'f-%05d.png' % f['n'])).convert('RGB')
    cell = im.crop((x0, 0, x0 + cw, ch))
    if a.rests and f['barTopGame'] >= 0:
        # Pixels of the bar's own rows, beside the bar's fill, that are not the ground's of the frame before the act.
        base = Image.open(os.path.join(frames_dir, 'f-%05d.png' % cells[0]['n'])).convert('RGB').crop((x0, 0, x0 + cw, ch))
        top = f['barTopGame']
        diff = sum(1 for x in range(cw) for y in range(max(0, top - 2), min(ch - BAND, top + 6)) if max(abs(c1 - c2) for c1, c2 in zip(cell.getpixel((x, y)), base.getpixel((x, y)))) > 40)
        if diff > 0 and f['state'] != 'none':
            into += 1
    cx, cy = PAD + (i % a.row) * (cw + 2), HEAD + (i // a.row) * (ch + NOTE)
    sheet.paste(cell, (cx, cy))
    v = lifts[i]
    d.text((cx + 2, cy + ch + 1), str(f['tick']), font=font, fill=(200, 196, 180))
    d.text((cx + 2, cy + ch + 16), '.' if v is None else (f"+{v}" if v > 0 else '0'), font=font, fill=(240, 210, 140) if v else (150, 150, 150))
if a.rests and into == 0:
    stop('--rests: in no frame of the act does the picture in the bar\'s rows differ from the frame before the act: no pose is seen at the bar')
kind = 'LIFTED AND EASED' if a.lifted else 'AT ITS REST (a pose under the count)' if a.rests else ''
d.text((PAD, 8), f"{facts['body'].replace('enemy_', '')}, \"{facts['card']}\", {kind}: the game's way, a step a cell, true size ({facts['window']} {facts['width']}x{facts['height']}, {facts['pxPerL']:.2f} px a L), ticks {cells[0]['tick']} to {cells[-1]['tick']}; main {facts['main']}, seed {facts['seed']}.", font=head, fill=(235, 228, 210))
d.text((PAD, 32), f"Under each cell: the act's band (yellow tell, red strike, blue recovery), the tick, the lift in px read back from the drawn picture. Lifted in {len(lifted)} of {len(read)} frames read" + (f", the most {max(read)} px, the most change in one step {max(steps)} px." if lifted else '.'), font=font, fill=(200, 196, 180))
name = f"Dusk Knight - the bar step by step {facts['body'].replace('enemy_', '')} {facts['card']} {'lifted and eased' if a.lifted else 'at its rest' if a.rests else ''} {facts['window']} true size - main {facts['main']} - {W}x{H}.png".replace('  ', ' ')
path = os.path.join(OUT, name)
sheet.save(path)
out = {'strip': name, 'bytes': os.path.getsize(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'cells': len(cells), 'ticks': [cells[0]['tick'], cells[-1]['tick']], 'read': len(read), 'lifted': len(lifted), 'liftedTicks': [lifted[0], lifted[-1]] if lifted else None, 'mostLiftPx': max(read), 'mostStepPx': max(steps) if steps else 0, 'actFramesWithAPoseAtTheBar': into if a.rests else None, 'lifts': [[f['tick'], f['state'], v] for f, v in zip(cells, lifts)]}
json.dump(out, open(os.path.join(OUT, a.name + '-STRIP.json'), 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'lifts'}))
