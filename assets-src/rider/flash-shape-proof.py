#!/usr/bin/env python3
"""THE WHITE SHAPE MADE AT THE DRAW BESIDE THE STORED FRAME, on the built page (the lead's order of Dec 4, 2026,
6:56 PM MT: `lay sink.shapeOf where the sink has it and your stored flash frame where it has not ... Both ways
stand this round; no frame leaves a pack before I rule on the measure of the built page`).

  npm run art -- --out out/work/rider/assets
  a copy of it, out/work/rider/assets-noflash, with the frames that proof/flash-shape.json calls exact taken out of
    common/pack.json's `frames` (the register; the picture file untouched): this script's `--copy` does it
  for F of nothing and `--frost 3`:
    node src/world/rider/dev/proof.mjs --states 90 --after 100 --limit 8000 F                                   (A)
    node src/world/rider/dev/proof.mjs --states 90 --after 100 --limit 8000 F --flash stored                    (B)
    node src/world/rider/dev/proof.mjs --states 90 --after 100 --limit 8000 F --base /out/work/rider/assets-noflash/ --tag noflash                 (C)
    node src/world/rider/dev/proof.mjs --states 90 --after 100 --limit 8000 F --base /out/work/rider/assets-noflash/ --tag noflash --flash stored  (D)
  python3 assets-src/rider/flash-shape-proof.py

MY OWN RIDES, the same in the four ways, so a still differs from the same still of another way by the way alone.
The script stops with NOT PROVEN unless, on every still shown: C differs from D; A is C pixel for pixel; A differs
from B by no more than the sheet's `closeBy` of 255 on any channel; and all that differs lies in the cut shown.
It measures ON THE STILLS how many pixels differ, by how much at the most, and their box. It also reads every
other still of the runs (halt, turn, gallop, down in the four windows) and writes the same numbers for them.
Writes proof/flash-shape-game.json and one sheet under proof/ (JPEG, quality 92).

SINCE RIDER 26 (Dec 5, 2026) the 25 frames are out of the pack and the painter has no stored way (`--flash stored`
is gone): ways B and D can no longer be made. This script and its sheet stand as the record of FLASH 1's tree;
the proof of the frames' leaving is flash-out-proof.py.
"""
import io, json, os, shutil, sys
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
OUT = os.path.join(ROOT, 'out/work/rider')
texts = json.load(open(os.path.join(HERE, 'flash-shape-sheet.json')))
WAYS = list(texts['ways'])
CLOSE = texts['closeBy']

if '--copy' in sys.argv:
    src, dst = os.path.join(OUT, 'assets'), os.path.join(OUT, 'assets-noflash')
    _removes_nothing(dst, ignore_errors=True)
    shutil.copytree(src, dst)
    pack = json.load(open(os.path.join(dst, 'common/pack.json')))
    exact = [f"{r['part']}/{r['name']}" for r in json.load(open(os.path.join(HERE, 'proof/flash-shape.json')))['frames']
             if r['sameSize'] and r['sameAnchor'] and r['alphaMostApart'] == 0]
    for name in exact:
        del pack['frames'][name]
    json.dump(pack, open(os.path.join(dst, 'common/pack.json'), 'w'))
    print(f'{len(exact)} frames taken out of the register of the copy {os.path.relpath(dst, ROOT)}')
    sys.exit(0)

MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
CUT, TIMES = (230, 180), 2            # the cut round him, px of the still, and how many times it is shown (a sheet's cut)
GAP, INK, PAPER = 20, (16, 18, 14), (236, 232, 222)


def still(base, way, file):
    return Image.open(os.path.join(OUT, base + texts['ways'][way]['dir'], file)).convert('RGB')


def apart(a, b):
    d = np.abs(a - b).max(-1)
    if not d.any():
        return dict(pixelsThatDiffer=0, mostApart=0, box=None)
    ys, xs = np.nonzero(d)
    return dict(pixelsThatDiffer=int((d > 0).sum()), mostApart=int(d.max()), box=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1])


def measure(base, file):
    got = {w: still(base, w, file) for w in WAYS}
    arr = {w: np.asarray(got[w]).astype(int) for w in WAYS}
    return got, dict(AB=apart(arr['A'], arr['B']), AC=apart(arr['A'], arr['C']), CD=apart(arr['C'], arr['D']))


facts, rows = dict(closeBy=CLOSE, ways={w: texts['ways'][w]['col'] for w in WAYS}, shots=[], everyOtherStill=[]), []
for shot in texts['shots']:
    got, m = measure(shot['base'], shot['file'])
    name = f"{shot['base']}/{shot['file']}"
    if m['CD']['pixelsThatDiffer'] == 0:
        sys.exit(f'NOT PROVEN: {name}: C is D: with the frames out of the register the made way draws no more than the stored way')
    if m['AC']['pixelsThatDiffer'] != 0:
        sys.exit(f'NOT PROVEN: {name}: A is not C: the made way reads a stored frame of a whole key')
    if m['AB']['mostApart'] > CLOSE:
        sys.exit(f"NOT PROVEN: {name}: A is {m['AB']['mostApart']} of 255 from B, more than {CLOSE}")
    box = m['CD']['box']
    if m['AB']['box']:
        b = m['AB']['box']
        box = [min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3])]
    cx, cy = (box[0] + box[2]) // 2, (box[1] + box[3]) // 2
    cut = (cx - CUT[0] // 2, cy - CUT[1] // 2, cx + CUT[0] // 2, cy + CUT[1] // 2)
    if box[0] < cut[0] or box[1] < cut[1] or box[2] > cut[2] or box[3] > cut[3]:
        sys.exit(f'NOT PROVEN: {name}: pixels differ outside the cut that is shown')
    facts['shots'].append(dict(still=name, what=shot['what'], cut=list(cut), **m))
    rows.append([got[w].crop(cut).resize((CUT[0] * TIMES, CUT[1] * TIMES), Image.NEAREST) for w in WAYS])

# every other still of the runs: the same numbers, a line a still (none is shown)
shown = {(s['base'], s['file']) for s in texts['shots']}
for base in sorted({s['base'] for s in texts['shots']}):
    for file in sorted(f for f in os.listdir(os.path.join(OUT, base)) if f.endswith('.png')):
        if (base, file) in shown:
            continue
        _, m = measure(base, file)
        if m['AC']['pixelsThatDiffer'] != 0 or m['AB']['mostApart'] > CLOSE:
            sys.exit(f'NOT PROVEN: {base}/{file}: A against C {m["AC"]}, A against B {m["AB"]}')
        facts['everyOtherStill'].append(dict(still=f'{base}/{file}', **m))

f_head, f_txt, f_small = ImageFont.truetype(BOLD, 30), ImageFont.truetype(FONT, 20), ImageFont.truetype(FONT, 17)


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
W = GAP + len(WAYS) * (cw + GAP)
probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
lines_top = wrap(probe, texts['head'], f_head, W - 2 * GAP)
cols = [wrap(probe, texts['ways'][w]['col'], f_small, cw) for w in WAYS]
col_h = max(len(c) for c in cols) * 22
labels = [wrap(probe, f"{s['what']} MEASURED on the stills: A against B {f['AB']['pixelsThatDiffer']} px differ, by {f['AB']['mostApart']} of 255 at the most; "
               f"A against C {f['AC']['pixelsThatDiffer']} px; C against D {f['CD']['pixelsThatDiffer']} px, by {f['CD']['mostApart']} of 255 at the most, in a box "
               f"{f['CD']['box'][2] - f['CD']['box'][0]} by {f['CD']['box'][3] - f['CD']['box'][1]} px.", f_small, W - 2 * GAP)
          for s, f in zip(texts['shots'], facts['shots'])]
others = facts['everyOtherStill']
foot = []
more = (f"Every other still of the same runs ({len(others)}: halt, turn, gallop and down in the four windows, with and without the frost), MEASURED: A is C pixel for pixel "
        f"on all of them; A against B at the most {max(o['AB']['pixelsThatDiffer'] for o in others)} px differ on one still, by {max(o['AB']['mostApart'] for o in others)} of 255 at the most; "
        f"{sum(1 for o in others if o['AB']['pixelsThatDiffer'] == 0)} of them are equal pixel for pixel (no white shape is laid on them).")
for para in texts['foot'][:2] + [more] + texts['foot'][2:] + [STATUS]:
    foot += wrap(probe, para, f_txt, W - 2 * GAP) + ['']
H = GAP + len(lines_top) * 40 + GAP + col_h + 8 + sum(len(l) * 22 + 6 + ch + GAP for l in labels) + len(foot) * 26 + GAP
sheet = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(sheet)
y = GAP
for line in lines_top:
    d.text((GAP, y), line, font=f_head, fill=INK); y += 40
y += GAP
for i, c in enumerate(cols):
    for j, line in enumerate(c):
        d.text((GAP + i * (cw + GAP), y + j * 22), line, font=f_small, fill=INK)
y += col_h + 8
for label, row in zip(labels, rows):
    for line in label:
        d.text((GAP, y), line, font=f_small, fill=INK); y += 22
    y += 6
    for i, cell in enumerate(row):
        sheet.paste(cell, (GAP + i * (cw + GAP), y))
    y += ch + GAP
for line in foot:
    d.text((GAP, y), line, font=f_txt, fill=INK); y += 26

START = 'Dusk Knight - The knight and the Destrier, the white shape of a hit made at the draw beside the stored frame'
os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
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
name = f'{START}, four windows at {TIMES * 100} percent - {W}x{H}.jpg'
open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())
facts['sheet'] = dict(file=f'proof/{name}', bytes=buf.tell(), jpegQuality=q)
with open(os.path.join(HERE, 'proof', 'flash-shape-game.json'), 'w') as f:
    json.dump(facts, f, indent=1)
    f.write('\n')
print(name, buf.tell(), 'B, quality', q)
for s in facts['shots']:
    print(' ', s['still'], 'AB', s['AB']['pixelsThatDiffer'], s['AB']['mostApart'], 'AC', s['AC']['pixelsThatDiffer'], 'CD', s['CD']['pixelsThatDiffer'], s['CD']['mostApart'])
