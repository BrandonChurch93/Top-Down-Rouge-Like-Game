# THE BODIES OF A CLOSER CUT, TODAY BESIDE THE CLOSER CUT, ON ONE SHEET, in the judged windows at TRUE SIZE (the
# lead's order of Dec 7, 2026, 9:35 PM MT: "ONE sheet of the eight bodies today beside the closer cut in the four
# windows at true size").
#   python3 src/world/sheets/dev/closer-eight-sheet.py <before dir> <after dir> <out dir>
# The two folders are closer-eight-still.mjs's (`--side`), one of each tree: STILLS.json and its stills. A row a
# body, a pair of cells a window: on the left the body as the tree BEFORE packs it, on the right as the tree AFTER
# packs it, each still the game's own painter's at the pixels a L the rules' camera holds at a ride's first tick
# in that window. EVERY PIXEL OF A CELL IS A PIXEL OF THE WINDOW: nothing is scaled, nothing smoothed, the sheet
# is a PNG. Nothing of the game is typed here: the windows, the pixels a L, the cuts and the trees are read from
# the two records.
# REFUSED: a sheet of one tree (the same head and the same moved files), of stills of other sizes or moments, of
# a part whose cut did not move, and a pair of equal pixels.
import json
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

before_dir, after_dir, out = sys.argv[1:4]
GAP, PAD, LINE, NAME_W = 10, 14, 24, 300
INK, DIM, PAPER, RULE = (236, 232, 222), (170, 166, 156), (20, 20, 24), (70, 70, 78)


def fail(words):
    sys.stderr.write(f"closer eight sheet: {words}\n")
    sys.exit(1)


def font(size, bold=False):
    for path in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''),):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def read(folder):
    facts = json.load(open(os.path.join(folder, 'STILLS.json')))
    stills = {}
    for s in facts['stills']:
        stills[(s['window'], s['part'])] = (s, Image.open(os.path.join(folder, os.path.basename(s['file']))).convert('RGB'))
    return facts, stills


B, b = read(before_dir)
A, a = read(after_dir)
if B['head'] == A['head'] and B['dirty'] == A['dirty']:
    fail('both folders are of one tree')
if list(b.keys()) != list(a.keys()):
    fail('the two folders hold stills of other windows or parts')
windows = list(dict.fromkeys(w for w, _ in b))
parts = list(dict.fromkeys(p for _, p in b))
for part in parts:
    cb, ca = B['parts'][part], A['parts'][part]
    if not (ca['pxPerL'] > cb['pxPerL']):
        fail(f"{part}: the cut did not move ({cb['pxPerL']} px a L before, {ca['pxPerL']} after)")

rows = []
for key in b:
    sb, ib = b[key]
    sa, ia = a[key]
    if ib.size != ia.size:
        fail(f"{key}: the stills are {ib.size} and {ia.size}")
    if [sb['pxPerL'], sb['tick'], sb['moments'], sb['windowWidthPx'], sb['windowHeightPx']] != [sa['pxPerL'], sa['tick'], sa['moments'], sa['windowWidthPx'], sa['windowHeightPx']]:
        fail(f"{key}: the two stills are of other moments or sizes")
    diff = ImageChops.difference(ib, ia)
    r, g, bl = diff.split()
    moved = diff.size[0] * diff.size[1] - ImageChops.lighter(ImageChops.lighter(r, g), bl).histogram()[0]
    if moved == 0:
        fail(f"{key}: the two stills are of equal pixels")
    rows.append({'window': key[0], 'part': key[1], 'width': ib.size[0], 'height': ib.size[1], 'pxPerL': sb['pxPerL'], 'pixelsMoved': moved, 'mostMoved': max(max(band) for band in diff.getextrema()), 'before': sb['sha256'], 'after': sa['sha256']})

col_w = {w: max(b[(w, p)][1].size[0] for p in parts) for w in windows}
row_h = {p: max(b[(w, p)][1].size[1] for w in windows) for p in parts}
HEAD = PAD + 3 * LINE + 8
W = PAD + NAME_W + sum(2 * col_w[w] + GAP + 2 * GAP for w in windows) + PAD
H = HEAD + 2 * LINE + sum(row_h[p] + GAP for p in parts) + PAD
sheet = Image.new('RGB', (W, H), PAPER)
d = ImageDraw.Draw(sheet)
f_big, f, f_small = font(20, True), font(16), font(14)
first = b[(windows[0], parts[0])][0]
d.text((PAD, PAD), f"Dusk Knight: the {len(parts)} bodies of land 1 at the closer cut, TODAY beside THE CLOSER CUT, each window at true size (a pixel of the sheet is a pixel of the window; nothing scaled)", fill=INK, font=f_big)
d.text((PAD, PAD + LINE + 4), f"Today: {B['head'][:8]}, cut at {B['parts'][parts[0]]['pxPerL']:.2f} px a L (the pack's own). The closer cut: {A['head'][:8]}{f" with {len(A['dirty'])} files moved (pipeline/art/held.json and the pack made of it)" if A['dirty'] else ''}, cut at {A['parts'][parts[0]]['pxPerL']:.2f} px a L (\"{A['parts'][parts[0]]['closer']}\").", fill=DIM, font=f)
d.text((PAD, PAD + 2 * LINE + 4), f"Each body alone on the proof page's flat ground, by the game's own painter, at the pixels a L of the rules' camera at tick {first['tick']} of a ride (zoom {first['zoom']}), seed {B['seed']}: standing, then walking. {B['browser']}, {B['drawing']}.", fill=DIM, font=f)

x = PAD + NAME_W
tops = {}
for w in windows:
    s = b[(w, parts[0])][0]
    tops[w] = x
    d.text((x, HEAD), f"{w} {s['windowWidthPx']}x{s['windowHeightPx']}, drawn at {s['pxPerL']:.2f} px a L", fill=INK, font=f)
    d.text((x, HEAD + LINE), 'TODAY', fill=DIM, font=f_small)
    d.text((x + col_w[w] + GAP, HEAD + LINE), 'THE CLOSER CUT', fill=DIM, font=f_small)
    x += 2 * col_w[w] + GAP + 2 * GAP
y = HEAD + 2 * LINE
for p in parts:
    short = p.split('-', 2)[2] if p.count('-') >= 2 else p
    d.line([(PAD, y - GAP // 2), (W - PAD, y - GAP // 2)], fill=RULE)
    d.text((PAD, y + 4), short, fill=INK, font=f)
    d.text((PAD, y + 4 + LINE), f"picture memory {B['parts'][p]['memoryBytes']:,} B", fill=DIM, font=f_small)
    d.text((PAD, y + 4 + 2 * LINE - 4), f"closer {A['parts'][p]['memoryBytes']:,} B", fill=DIM, font=f_small)
    for w in windows:
        sheet.paste(b[(w, p)][1], (tops[w], y))
        sheet.paste(a[(w, p)][1], (tops[w] + col_w[w] + GAP, y))
    y += row_h[p] + GAP

os.makedirs(out, exist_ok=True)
name = f"Dusk Knight - the {len(parts)} bodies of land 1 today beside the closer cut, the four windows at true size - {W}x{H}.png"
sheet.save(os.path.join(out, name), optimize=True)
record = {'sheet': name, 'width': W, 'height': H, 'before': {'head': B['head'], 'dirty': B['dirty'], 'parts': B['parts']}, 'after': {'head': A['head'], 'dirty': A['dirty'], 'parts': A['parts']}, 'seed': B['seed'], 'browser': B['browser'], 'drawing': B['drawing'], 'pairs': rows}
json.dump(record, open(os.path.join(out, 'closer-eight-sheet.json'), 'w'), indent=2)
open(os.path.join(out, 'closer-eight-sheet.json'), 'a').write('\n')
print(f"closer eight sheet: {name}: {len(rows)} pairs, each of other pixels (the fewest moved {min(r['pixelsMoved'] for r in rows)}, the most {max(r['pixelsMoved'] for r in rows)})")
