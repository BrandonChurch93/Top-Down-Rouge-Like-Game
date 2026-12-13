#!/usr/bin/env python3
"""THE FROST'S THREE RANKS, SEEN IN THE GAME: the cut frames (frostcut.py) laid by the painter in the build's scene.

  npm run art -- --out out/work/rider/assets
  node src/world/rider/dev/proof.mjs --states 90 --after 100 --limit 8000              (frost off: out/work/rider/states/)
  node src/world/rider/dev/proof.mjs --states 90 --after 100 --limit 8000 --frost N    (N = 1, 2, 3: .../states-frostN/)
  python3 assets-src/mount-destrier/frost-ranks-proof.py

MY OWN RIDES (the replay's inputs on this tree's rules), the same in all four runs, so a still of one differs from
the same still of another by the frost alone. The rank is said by the proof page (src/world/rider/dev/level.ts,
`?frost=`): the scene tells the mount's mutation in no field of the rider's item yet, and the sheet says so.

The sheet sets states side by side (no frost, ranks 1, 2 and 3). The script stops with NOT PROVEN unless
  the four runs are the same ride (the page's own record of each still);
  each rank's still differs from the still without frost AND from the still of the rank under it;
  the pixels that differ from the still without frost grow in count with the rank, at the halt, in every window;
  no pixel differs further than `proofReachL` (frost-marks.json, `cut`) from his place on the ground.
It measures ON THE STILLS how many pixels differ and how large their box is.
Writes proof/frost-ranks-game.json and one sheet under proof/ (a JPEG of quality 92; lower only if over 3,000,000 B).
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
texts = json.load(open(os.path.join(HERE, 'frost-ranks-sheet.json')))
RANKS = sorted(int(r) for r in marks['cut']['ranks'])
DIRS = {0: os.path.join(ROOT, 'out/work/rider/states'), **{r: os.path.join(ROOT, f'out/work/rider/states-frost{r}') for r in RANKS}}
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
WINDOWS = ('wide', 'phoneUpright', 'ipad', 'phoneSideways')
STATES = ('halt', 'gallop', 'hit', 'down')
BOX_L = (-1.5, -1.7, 1.5, 0.55)       # the cut round him, in L from his place on the ground (a sheet's cut, no number of the game)
c = marks['cut']
GAP, INK, PAPER = 20, (16, 18, 14), (236, 232, 222)
ROOM = 6                              # px of the still kept round the pixels that differ, in the head's cut (a sheet's cut)


def crop(im, r, box_l=BOX_L):
    x, y, p = r['x'], r['y'], r['pxPerL']
    return im.crop((round(x + box_l[0] * p), round(y + box_l[1] * p), round(x + box_l[2] * p), round(y + box_l[3] * p)))


facts, cells = dict(ranks=RANKS, differBy=marks['differBy'], proofReachL=c['proofReachL'], windows={}), {}
for key in WINDOWS:
    rec = {r: json.load(open(os.path.join(DIRS[r], key + '.json'))) for r in DIRS}
    for r in RANKS:
        if rec[r]['treeData'] != rec[0]['treeData'] or any(rec[r]['shots'][s] != rec[0]['shots'][s] for s in rec[0]['shots']):
            sys.exit(f'NOT PROVEN: the rides of {key} are not the same ride (rank {r})')
    w = dict(name=rec[0]['window'], width=rec[0]['width'], height=rec[0]['height'], pxPerL=rec[0]['shots']['halt']['rider']['pxPerL'],
             replay=rec[0]['replay'], treeData=rec[0]['treeData'], states={})
    for state in STATES:
        rider = rec[0]['shots'][state]['rider']
        still = {r: Image.open(os.path.join(DIRS[r], f'{key}-{state}.png')).convert('RGB') for r in DIRS}
        arr = {r: np.asarray(still[r]).astype(int) for r in DIRS}
        got, union = {}, None
        for r in RANKS:
            d = np.abs(arr[r] - arr[0]).max(-1) > marks['differBy']
            if not d.any():
                sys.exit(f'NOT PROVEN: {key} {state}: the still of rank {r} is the still without frost')
            under = RANKS[RANKS.index(r) - 1] if RANKS.index(r) else None
            from_under = None
            if under is not None:
                from_under = int((np.abs(arr[r] - arr[under]).max(-1) > marks['differBy']).sum())
                if not from_under:
                    sys.exit(f'NOT PROVEN: {key} {state}: the still of rank {r} is the still of rank {under}')
            ys, xs = np.nonzero(d)
            far = float(np.hypot(xs - rider['x'], ys - rider['y']).max()) / rider['pxPerL']
            if far > c['proofReachL']:
                sys.exit(f'NOT PROVEN: {key} {state} rank {r}: a pixel differs {far:.2f} L from the rider, further than the head reaches')
            box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
            got[r] = dict(pixelsThatDiffer=int(d.sum()), pixelsThatDifferFromTheRankUnder=from_under, boxPx=[box[2] - box[0], box[3] - box[1]], box=box, furthestFromRiderL=round(far, 3))
            union = box if union is None else [min(union[0], box[0]), min(union[1], box[1]), max(union[2], box[2]), max(union[3], box[3])]
        if state == 'halt':
            counts = [got[r]['pixelsThatDiffer'] for r in RANKS]
            if any(b <= a for a, b in zip(counts, counts[1:])):
                sys.exit(f'NOT PROVEN: {key} halt: the frost does not grow with its rank on the still ({counts})')
        w['states'][state] = dict(step=rec[0]['shots'][state]['step'], ranks=got)
        head = (union[0] - ROOM, union[1] - ROOM, union[2] + ROOM, union[3] + ROOM)
        for r in DIRS:
            h = still[r].crop(head)
            cells[key, state, r] = dict(whole=crop(still[r], rider), head=h)
    facts['windows'][key] = w

# ---- the sheet: the wide window and the upright phone; each still at 100 percent and its head at TIMES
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
cols = [('halt', 0), ('halt', 1), ('halt', 2), ('halt', 3), ('gallop', 2), ('gallop', 3)]
if any(r not in DIRS for _, r in cols):
    sys.exit('the sheet shows ranks that are not cut')
cw = max(cells[k, s, r]['whole'].width for k in SHOWN for s, r in cols)
# the head as many times as a column holds, whole pixels, the same for every head of the sheet (a sheet's cut)
TIMES = cw // max(cells[k, s, r]['head'].width for k in SHOWN for s, r in cols)
for k in SHOWN:
    for s, r in cols:
        h = cells[k, s, r]['head']
        cells[k, s, r]['head'] = h.resize((h.width * TIMES, h.height * TIMES), Image.NEAREST)
W = GAP + len(cols) * (cw + GAP)
probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
lines_top = wrap(probe, texts['head'], f_head, W - 2 * GAP)
foot = []
for key in WINDOWS:
    w = facts['windows'][key]
    para = f"MEASURED on the stills, {w['name']} {w['width']}x{w['height']} ({w['pxPerL']:.2f} px a L), the pixels that differ from the still without frost: " + '; '.join(
        f"{s} (step {w['states'][s]['step']}) " + ', '.join(
            f"rank {r} {w['states'][s]['ranks'][r]['pixelsThatDiffer']} in a box {w['states'][s]['ranks'][r]['boxPx'][0]} by {w['states'][s]['ranks'][r]['boxPx'][1]} px" for r in RANKS)
        for s in ('halt', 'gallop')) + '.'
    foot += wrap(probe, para, f_txt, W - 2 * GAP) + ['']
measured = list(foot)
for para in texts['foot'] + [STATUS]:
    foot += wrap(probe, para, f_txt, W - 2 * GAP) + ['']
row_h = {k: max(cells[k, s, r]['whole'].height for s, r in cols) + GAP + max(cells[k, s, r]['head'].height for s, r in cols) for k in SHOWN}
H = GAP + len(lines_top) * 44 + GAP + 30 + sum(34 + row_h[k] + GAP for k in SHOWN) + len(foot) * 28 + GAP
sheet = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(sheet)
y = GAP
for line in lines_top:
    d.text((GAP, y), line, font=f_head, fill=INK); y += 44
y += GAP
for i, (state, r) in enumerate(cols):
    d.text((GAP + i * (cw + GAP), y), texts['cols'][f'{state}{r}'], font=f_small, fill=INK)
y += 30
for key in SHOWN:
    w = facts['windows'][key]
    d.text((GAP, y), f"{w['name']} {w['width']}x{w['height']}, 100 percent; under each, the head at {TIMES * 100} percent (each pixel {TIMES} times, no smoothing)", font=f_txt, fill=INK)
    y += 34
    top = max(cells[key, s, r]['whole'].height for s, r in cols)
    for i, (state, r) in enumerate(cols):
        cell = cells[key, state, r]
        x = GAP + i * (cw + GAP)
        sheet.paste(cell['whole'], (x, y))
        sheet.paste(cell['head'], (x, y + top + GAP))
    y += row_h[key] + GAP
for line in foot:
    d.text((GAP, y), line, font=f_txt, fill=INK); y += 28

os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
START = 'Dusk Knight - The Destrier, the three ranks of the frost in the game'
for old in os.listdir(os.path.join(HERE, 'proof')):
    if old.startswith(START):
        _removes_nothing(os.path.join(HERE, 'proof', old))
q = QUALITY
while True:
    buf = io.BytesIO()
    sheet.save(buf, 'JPEG', quality=q, subsampling=0)
    if buf.tell() <= MOST or q <= 60:
        break
    q -= 2
name = f'{START}, cut frames, the rank said by the proof page - {W}x{H}.jpg'
open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())
facts['sheet'] = dict(file=f'proof/{name}', bytes=buf.tell(), jpegQuality=q)
with open(os.path.join(HERE, 'proof', 'frost-ranks-game.json'), 'w') as f:
    json.dump(facts, f, indent=1)
    f.write('\n')
print(name, buf.tell(), 'B, quality', q)
for m in measured:
    if m:
        print(m)
