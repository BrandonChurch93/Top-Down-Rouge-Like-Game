# The sheet of the flash made from the key beside the packed flash (pipeline/art/flash-measure.mjs): one window's
# struck tick cut at 300 percent, the packed flash frame left, the flash the renderer made from the key in the
# middle (way 2: a word more in the engine's batch shader), and right the pixels of the two that differ, marked.
# Two rows: the tick as the ride has it, and with every painted body struck on that tick.
# A proof sheet: JPEG of quality 92.
#   python3 src/world/sheets/dev/flash.py <record.json> <window> <out dir> [differ]
# With `differ`: one row alone, the tick as the ride has it, cut where the packed and the made picture differ
# the most (an elite whose head travels: its rim's rings are laid from layers whose keys hold their outline).
# MEASURED by this script on the stills themselves before the sheet is written, and written on the sheet:
#   - the two rows are not one picture (the stills of the ride and of the whole pack struck differ), so a
#     flash IS drawn in what is compared;
#   - how many pixels of the window the packed still and each made still differ by, and by how much at most.
import json
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

record_path, window, out = sys.argv[1:4]
ONLY_DIFFER = len(sys.argv) > 4 and sys.argv[4] == 'differ'
record = json.load(open(record_path))
win = record['windows'][window]
W, H = win['width'], win['height']
TIMES, CUT_W, CUT_H = 3, 440, 250
GAP, PAD, LINE, HEAD = 10, 14, 26, 150
MARK = (255, 0, 255)


def font(size):
    for path in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            pass
    return ImageFont.load_default()


def still(key):
    im = np.array(Image.open(win['stills'][key]['file']).convert('RGB')).astype(np.int16)
    if im.shape[:2] != (H, W):
        sys.exit(f'flash: {key} is {im.shape[1]}x{im.shape[0]}, the window {W}x{H}')
    return im


def differ(a, b):
    d = np.abs(a - b).max(axis=2)
    return int((d > 0).sum()), int(d.max()), d > 0


S = {k: still(k) for k in win['stills']}
facts = {}
for row in ('ride', 'all'):
    for way in ('made', 'word'):
        n, most, _ = differ(S[f'{row}-packed'], S[f'{row}-{way}'])
        facts[f'{row}-{way}'] = (n, most)
n_rows, _, struck = differ(S['ride-packed'], S['all-packed'])
if n_rows == 0:
    sys.exit('flash: the still of the ride and the still of the whole pack struck are one picture, pixel for pixel: no flash was forced; no sheet is written')
# how much of the struck bodies' white is in the picture at all: the pixels the forced flash changed
print(f'flash: MEASURED {window} {W}x{H}, tick {win["tick"]}: the whole pack struck changes {n_rows} pixels of the window against the ride\'s own picture')
for k, (n, most) in facts.items():
    print(f'flash: MEASURED {k} against the packed flash: {n} pixels of {W * H} differ' + (f', the most by {most} of 255' if n else ''))

# the cut: where the forced flash changed the most pixels (a framing of this sheet, no number of the game)
if ONLY_DIFFER:
    struck = differ(S['ride-packed'], S['ride-word'])[2]
    if not struck.any():
        sys.exit('flash: the ride\'s two pictures are one, pixel for pixel: there is nothing to cut')
ii = np.pad(struck.astype(np.int64).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
best, at = -1, (0, 0)
for y in range(0, H - CUT_H + 1, 10):
    for x in range(0, W - CUT_W + 1, 10):
        v = ii[y + CUT_H, x + CUT_W] - ii[y, x + CUT_W] - ii[y + CUT_H, x] + ii[y, x]
        if v > best:
            best, at = v, (x, y)
x0, y0 = at
pw, ph = CUT_W * TIMES, CUT_H * TIMES
ROWS = ('ride',) if ONLY_DIFFER else ('ride', 'all')
sheet = Image.new('RGB', (PAD * 2 + pw * 3 + GAP * 2, HEAD + (ph + LINE * 2 + GAP) * len(ROWS) + PAD), (16, 16, 18))
d = ImageDraw.Draw(sheet)
f_big, f = font(24), font(18)
d.text((PAD, 12), f'Dusk Knight - the flash of a hit made from the key beside the packed flash frame - {window} {W}x{H}, the judged ride of seed 20261202, tick {win["tick"]}', font=f_big, fill=(240, 240, 240))
d.text((PAD, 48), f'A MEASURE on a scratch page (src/world/sheets/dev/flash.ts): no code of the game. Tree {record["tree"][:8]}; {record["drawing"]}. The cut is {CUT_W}x{CUT_H} pixels of the window at ({x0}, {y0}), shown at {TIMES * 100} percent.', font=f, fill=(200, 200, 200))
d.text((PAD, 74), f'MEASURED on the stills: the whole pack struck changes {n_rows} pixels of the window against the ride\'s own picture (the two rows are not one picture).', font=f, fill=(200, 200, 200))
d.text((PAD, 100), 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.', font=f, fill=(200, 200, 200))
for r, row in enumerate(ROWS):
    top = HEAD + r * (ph + LINE * 2 + GAP)
    c = win['states'][f'{row}-packed']
    said = f'as the ride has it: {c["flashed"]} bodies carry the flash' if row == 'ride' else f'every painted body struck on this tick: {c["flashed"]} bodies'
    n, most, mask = differ(S[f'{row}-packed'], S[f'{row}-word'])
    cuts = [S[f'{row}-packed'], S[f'{row}-word']]
    marked = (S[f'{row}-packed'] // 3).copy()
    marked[mask] = MARK
    cuts.append(marked)
    legends = [
        f'THE PACKED FLASH FRAME ({said}; {c["flashSprites"]} flash pictures, {c["calls"]} draw calls)',
        f'MADE FROM THE KEY by the renderer ({win["states"][f"{row}-word"]["swapped"]} pictures whitened, {win["states"][f"{row}-word"]["calls"]} draw calls)',
        f'WHERE THE TWO DIFFER, in magenta on the packed picture darkened: {n} pixels of the window' + (f', the most by {most} of 255' if n else ''),
    ]
    for i, (im, legend) in enumerate(zip(cuts, legends)):
        cut = Image.fromarray(im[y0:y0 + CUT_H, x0:x0 + CUT_W].astype(np.uint8), 'RGB').resize((pw, ph), Image.NEAREST)
        x = PAD + i * (pw + GAP)
        sheet.paste(cut, (x, top + LINE * 2))
        d.text((x, top + 4), legend, font=f, fill=(240, 240, 240))
        if i == 2:
            inside = int(mask[y0:y0 + CUT_H, x0:x0 + CUT_W].sum())
            d.text((x, top + LINE + 2), f'{inside} of them lie in this cut', font=f, fill=(200, 200, 200))
name = f'{out}/Dusk Knight - the flash made from the key beside the packed flash{", where the two differ" if ONLY_DIFFER else ""}, {window} tick {win["tick"]} - {sheet.width}x{sheet.height}.jpg'
sheet.save(name, 'JPEG', quality=92)
print(f'flash: {name}')
