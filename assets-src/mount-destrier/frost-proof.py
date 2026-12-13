#!/usr/bin/env python3
"""THE FROST, RANK 1, SEEN IN THE GAME: the cut frames (frostcut.py) laid by the painter in the build's scene.

  npm run art -- --out out/work/rider/assets
  node src/world/rider/dev/proof.mjs --states 90 --after 100 --limit 8000              (frost off: out/work/rider/states/)
  node src/world/rider/dev/proof.mjs --states 90 --after 100 --limit 8000 --frost 1    (frost on by the page's hand: .../states-frost1/)
  python3 assets-src/mount-destrier/frost-proof.py

MY OWN RIDES (the replay's inputs on this tree's rules), the same in both runs, so a still of the one differs from
the still of the other by the frost alone. The scene tells the mount's mutation in no field of the rider's item
yet: the rank is said by the proof page (src/world/rider/dev/level.ts, `?frost=`), and the sheet says so.

The sheet sets two states side by side (frost off, frost on). The script stops with NOT PROVEN unless each pair of
stills differs, and it measures ON THE STILLS where the pixels that differ lie and how large their box is; it
stops too if any of them lies further than `proofReachL` (frost-marks.json, `cut`) from the place the rig gives
the muzzle's side of the horse, the rider's place being read from the page's own record of the still.
Writes proof/frost-game.json and one sheet under proof/ (a JPEG of quality 92; lower only if it were over 3,000,000 B).
"""
import io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
marks = json.load(open(os.path.join(HERE, 'frost-marks.json')))
texts = json.load(open(os.path.join(HERE, 'frost-game-sheet.json')))
RANK = int(sys.argv[1]) if len(sys.argv) > 1 else 1
OFF, ON = os.path.join(ROOT, 'out/work/rider/states'), os.path.join(ROOT, f'out/work/rider/states-frost{RANK}')
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
WINDOWS = ('wide', 'phoneUpright', 'ipad', 'phoneSideways')
PAIRS = ('halt', 'gallop')            # set side by side, off and on
ALONE = ('hit', 'down')               # with the frost alone
BOX_L = (-1.5, -1.7, 1.5, 0.55)       # the cut round him, in L from his place on the ground (a sheet's cut, no number of the game)
TIMES = marks['times']
c = marks['cut']
GAP, INK, PAPER = 20, (16, 18, 14), (236, 232, 222)


def crop(im, r, box_l=BOX_L):
    x, y, p = r['x'], r['y'], r['pxPerL']
    return im.crop((round(x + box_l[0] * p), round(y + box_l[1] * p), round(x + box_l[2] * p), round(y + box_l[3] * p)))


facts, cells = dict(rank=RANK, differBy=marks['differBy'], proofReachL=c['proofReachL'], windows={}), {}
for key in WINDOWS:
    off, on = json.load(open(os.path.join(OFF, key + '.json'))), json.load(open(os.path.join(ON, key + '.json')))
    if off['treeData'] != on['treeData'] or any(off['shots'][s] != on['shots'][s] for s in off['shots']):
        sys.exit(f'NOT PROVEN: the two rides of {key} are not the same ride')
    w = dict(name=on['window'], width=on['width'], height=on['height'], pxPerL=on['shots']['halt']['rider']['pxPerL'], replay=on['replay'], treeData=on['treeData'], states={})
    for state in PAIRS + ALONE:
        r = on['shots'][state]['rider']
        a = Image.open(os.path.join(OFF, f'{key}-{state}.png')).convert('RGB')
        b = Image.open(os.path.join(ON, f'{key}-{state}.png')).convert('RGB')
        d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(-1) > marks['differBy']
        if not d.any():
            sys.exit(f'NOT PROVEN: {key} {state}: the still with the frost is the still without')
        ys, xs = np.nonzero(d)
        far = float(np.hypot(xs - r['x'], ys - r['y']).max()) / r['pxPerL']
        # the frost is on the horse's head, and the head is within proofReachL of his place on the ground on every key
        if far > c['proofReachL']:
            sys.exit(f'NOT PROVEN: {key} {state}: a pixel differs {far:.2f} L from the rider, further than the head reaches')
        box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        cx, cy = float(xs.mean()), float(ys.mean())
        w['states'][state] = dict(step=on['shots'][state]['step'], pixelsThatDiffer=int(d.sum()), boxPx=[box[2] - box[0], box[3] - box[1]], box=box,
                                  middleFromRiderL=[round((cx - r['x']) / r['pxPerL'], 3), round((cy - r['y']) / r['pxPerL'], 3)], furthestFromRiderL=round(far, 3))
        head = (round(cx) - 30, round(cy) - 26, round(cx) + 30, round(cy) + 26)
        cells[key, state] = dict(off=crop(a, r), on=crop(b, r), offHead=a.crop(head).resize((60 * TIMES, 52 * TIMES), Image.NEAREST), onHead=b.crop(head).resize((60 * TIMES, 52 * TIMES), Image.NEAREST))
    facts['windows'][key] = w

# ---- the sheet: the wide window and the upright phone, each pair at 100 percent and the head at TIMES
f_head, f_txt, f_small = ImageFont.truetype(BOLD, 34), ImageFont.truetype(FONT, 22), ImageFont.truetype(FONT, 18)


def wrap(d, text, font, width):
    out, line = [], ''
    for word in text.split():
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=font) > width and line:
            out.append(line); line = word
        else:
            line = t
    return out + [line]


SHOWN = ('wide', 'phoneUpright')
cols = [('halt', 'off'), ('halt', 'on'), ('gallop', 'off'), ('gallop', 'on'), ('hit', 'on'), ('down', 'on')]
heads = {('halt', 'off'): texts['cols']['haltOff'], ('halt', 'on'): texts['cols']['haltOn'], ('gallop', 'off'): texts['cols']['gallopOff'], ('gallop', 'on'): texts['cols']['gallopOn'],
         ('hit', 'on'): texts['cols']['hit'], ('down', 'on'): texts['cols']['down']}
cw = max(cells[k, 'halt']['on'].width for k in SHOWN)
cw = max(cw, 60 * TIMES)
W = GAP + len(cols) * (cw + GAP)
probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
lines_top = wrap(probe, texts['head'], f_head, W - 2 * GAP)
foot = []
for para in texts['foot'] + [STATUS]:
    foot += wrap(probe, para, f_txt, W - 2 * GAP) + ['']
measured = []
for key in SHOWN:
    w = facts['windows'][key]
    measured.append(f"MEASURED on the stills, {w['name']} {w['width']}x{w['height']} ({w['pxPerL']:.2f} px a L): " + '; '.join(
        f"{s} (step {w['states'][s]['step']}): {w['states'][s]['pixelsThatDiffer']} pixels differ, in a box {w['states'][s]['boxPx'][0]} by {w['states'][s]['boxPx'][1]} px" for s in PAIRS + ALONE) + '.')
for para in measured:
    foot = wrap(probe, para, f_txt, W - 2 * GAP) + [''] + foot
row_h = {k: cells[k, 'halt']['on'].height + GAP + 52 * TIMES + 34 for k in SHOWN}
H = GAP + len(lines_top) * 44 + GAP + 30 + sum(row_h[k] + 34 + GAP for k in SHOWN) + len(foot) * 28 + GAP
sheet = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(sheet)
y = GAP
for line in lines_top:
    d.text((GAP, y), line, font=f_head, fill=INK); y += 44
y += GAP
for i, col in enumerate(cols):
    d.text((GAP + i * (cw + GAP), y), heads[col], font=f_small, fill=INK)
y += 30
for key in SHOWN:
    w = facts['windows'][key]
    d.text((GAP, y), f"{w['name']} {w['width']}x{w['height']}, 100 percent; under each, the head at {TIMES * 100} percent (each pixel {TIMES} times, no smoothing)", font=f_txt, fill=INK)
    y += 34
    for i, (state, which) in enumerate(cols):
        cell = cells[key, state]
        x = GAP + i * (cw + GAP)
        sheet.paste(cell[which], (x, y))
        sheet.paste(cell[which + 'Head'], (x, y + cell[which].height + GAP))
    y += row_h[key] + GAP
for line in foot:
    d.text((GAP, y), line, font=f_txt, fill=INK); y += 28

os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
for old in os.listdir(os.path.join(HERE, 'proof')):
    if old.startswith(f'Dusk Knight - The Destrier, frost rank {RANK} in the game'):
        _removes_nothing(os.path.join(HERE, 'proof', old))
q = QUALITY
while True:
    buf = io.BytesIO()
    sheet.save(buf, 'JPEG', quality=q, subsampling=0)
    if buf.tell() <= MOST or q <= 60:
        break
    q -= 2
name = f'Dusk Knight - The Destrier, frost rank {RANK} in the game, cut frames, the rank said by the proof page - {W}x{H}.jpg'
open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())
facts['sheet'] = dict(file=f'proof/{name}', bytes=buf.tell(), jpegQuality=q)
with open(os.path.join(HERE, 'proof', 'frost-game.json'), 'w') as f:
    json.dump(facts, f, indent=1)
    f.write('\n')
print(name, buf.tell(), 'B, quality', q)
for m in measured:
    print(m)
