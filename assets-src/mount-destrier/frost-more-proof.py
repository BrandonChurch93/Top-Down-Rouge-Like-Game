#!/usr/bin/env python3
"""THE FROST'S RANKS IN HIS OTHER STATES (the wide window): facing left, under the gold after a rise, through the fall.

  npm run art -- --out out/work/rider/assets
  for each rank R of 0 (no frost), 1, 2, 3, with F = `--frost R` (none for 0):
    node src/world/rider/dev/proof.mjs --strip 120 --ticks 10 --rise 122 --only F     (kept as out/work/rider/frost-more/R/strip/)
    node src/world/rider/dev/proof.mjs --death 300 --limit 8000 --ages 0,8,16,40 F    (kept as out/work/rider/frost-more/R/fall/)
  python3 assets-src/mount-destrier/frost-more-proof.py

MY OWN RIDES, the same for every rank, so a still differs from the same still of another rank by the frost alone.
The sheet sets the ranks side by side. The script stops with NOT PROVEN unless, on every still shown, each rank's
still differs from the still without frost and from the still of the rank under it, and unless all that differs
lies in the cut that is shown. It measures ON THE STILLS how many pixels differ and how large their box is.
What a row is (facing left, the gold on him, the tick of the fall) is said by the page's own call and seen by eye:
STATED, and the sheet says so. Writes proof/frost-more.json and one sheet under proof/ (JPEG, quality 92).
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
texts = json.load(open(os.path.join(HERE, 'frost-more-sheet.json')))
RANKS = [0] + sorted(int(r) for r in marks['cut']['ranks'])
BASE = os.path.join(ROOT, 'out/work/rider/frost-more')
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
CUT, TIMES = (150, 120), 3            # the cut round the head, px of the still, and how many times it is shown (a sheet's cut)
GAP, INK, PAPER = 20, (16, 18, 14), (236, 232, 222)

facts, rows = dict(ranks=RANKS, differBy=marks['differBy'], shots=[]), []
for shot in texts['shots']:
    still = {r: Image.open(os.path.join(BASE, str(r), shot['file'])).convert('RGB') for r in RANKS}
    arr = {r: np.asarray(still[r]).astype(int) for r in RANKS}
    got, union = {}, None
    for i, r in enumerate(RANKS[1:], 1):
        d = np.abs(arr[r] - arr[0]).max(-1) > marks['differBy']
        if not d.any():
            sys.exit(f"NOT PROVEN: {shot['file']}: the still of rank {r} is the still without frost")
        under = int((np.abs(arr[r] - arr[RANKS[i - 1]]).max(-1) > marks['differBy']).sum())
        if not under:
            sys.exit(f"NOT PROVEN: {shot['file']}: the still of rank {r} is the still of rank {RANKS[i - 1]}")
        ys, xs = np.nonzero(d)
        box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        got[r] = dict(pixelsThatDiffer=int(d.sum()), pixelsThatDifferFromTheRankUnder=under, boxPx=[box[2] - box[0], box[3] - box[1]], box=box)
        union = box if union is None else [min(union[0], box[0]), min(union[1], box[1]), max(union[2], box[2]), max(union[3], box[3])]
    cx, cy = (union[0] + union[2]) // 2, (union[1] + union[3]) // 2
    cut = (cx - CUT[0] // 2, cy - CUT[1] // 2, cx + CUT[0] // 2, cy + CUT[1] // 2)
    if union[0] < cut[0] or union[1] < cut[1] or union[2] > cut[2] or union[3] > cut[3]:
        sys.exit(f"NOT PROVEN: {shot['file']}: pixels differ outside the cut that is shown")
    facts['shots'].append(dict(file=shot['file'], what=shot['what'], cut=list(cut), ranks=got))
    rows.append([still[r].crop(cut).resize((CUT[0] * TIMES, CUT[1] * TIMES), Image.NEAREST) for r in RANKS])

f_head, f_txt, f_small = ImageFont.truetype(BOLD, 30), ImageFont.truetype(FONT, 20), ImageFont.truetype(FONT, 18)


def wrap(d, text, font, width):
    out, line = [], ''
    for word in text.split():
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=font) > width and line:
            out.append(line); line = word
        else:
            line = t
    return out + [line]


cw, ch = CUT[0] * TIMES, CUT[1] * TIMES
W = GAP + len(RANKS) * (cw + GAP)
probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
lines_top = wrap(probe, texts['head'], f_head, W - 2 * GAP)
labels = [wrap(probe, f"{s['what']} MEASURED, the pixels that differ from the still without frost: " + ', '.join(
    f"rank {r} {g['pixelsThatDiffer']} in a box {g['boxPx'][0]} by {g['boxPx'][1]} px" for r, g in f['ranks'].items()) + '.', f_small, W - 2 * GAP)
    for s, f in zip(texts['shots'], facts['shots'])]
foot = []
for para in texts['foot'] + [STATUS]:
    foot += wrap(probe, para, f_txt, W - 2 * GAP) + ['']
H = GAP + len(lines_top) * 40 + GAP + 28 + sum(len(l) * 24 + 6 + ch + GAP for l in labels) + len(foot) * 26 + GAP
sheet = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(sheet)
y = GAP
for line in lines_top:
    d.text((GAP, y), line, font=f_head, fill=INK); y += 40
y += GAP
for i, r in enumerate(RANKS):
    d.text((GAP + i * (cw + GAP), y), texts['cols'][str(r)], font=f_small, fill=INK)
y += 28
for label, row in zip(labels, rows):
    for line in label:
        d.text((GAP, y), line, font=f_small, fill=INK); y += 24
    y += 6
    for i, cell in enumerate(row):
        sheet.paste(cell, (GAP + i * (cw + GAP), y))
    y += ch + GAP
for line in foot:
    d.text((GAP, y), line, font=f_txt, fill=INK); y += 26

START = 'Dusk Knight - The Destrier, the ranks of the frost facing left, under the gold and through the fall'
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
name = f'{START}, wide window at {TIMES * 100} percent - {W}x{H}.jpg'
open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())
facts['sheet'] = dict(file=f'proof/{name}', bytes=buf.tell(), jpegQuality=q)
with open(os.path.join(HERE, 'proof', 'frost-more.json'), 'w') as f:
    json.dump(facts, f, indent=1)
    f.write('\n')
print(name, buf.tell(), 'B, quality', q)
