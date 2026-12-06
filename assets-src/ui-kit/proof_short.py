#!/usr/bin/env python3
"""THE SHEET OF A PICTURE SHIPPED WITH A SHORT RUN: the short cut beside the whole in the four judged windows, and
the count of the px that differ (the lead's ruling of Dec 6, 2026, 5:18 AM MT: "one picture a commit, red first,
each after ONE sheet with the short cut beside the whole in the four windows and the script's count of pixels that
differ ... THE BOUND: a short cut rides only where the pixels that differ are 0, or I have looked and said yes").

    python3 assets-src/ui-kit/proof_short.py <part> <screen>/<moment> <main, short sha> <whole file>

READS two folders of stills of the game's own page, drawn by tests/world/kit/stills.mjs from the source with the
field's two numbers left out (every Level Up drawing is made without them: the lead, Dec 6, 2026, 3:02 AM MT):

    out/work/short/whole/   drawn with the pack as it stood BEFORE the picture was made short
    out/work/short/short/   drawn with the pack as it stands, the picture short

    node tests/world/kit/stills.mjs --source --without "damage number,mount health bar" --out out/work/short/<which> <screen>/<moment>

<whole file> is the picture as the kit shipped it whole (the file trim.json names as `of`); the short one is the
file under public/assets/ui the register names. Nothing is generated and nothing of the game is typed: the windows
are the stills' own sizes, the sizes of the two files are read from the files.

IT PROVES BEFORE IT WRITES: every px of each pair of stills is compared; the sheet prints, for each window, how many
px differ at all, how many by more than SMALL and more than LARGE levels of a channel, and the largest difference.
A pair that is equal is said so in its row (that is the good case here, not a fault). Each window's cut is the
place of that window where the most px differ by more than SMALL: the worst place, not a chosen one. Reads no
clock and no random number.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
STILLS = ROOT / 'out/work/short'
PROOF = HERE / 'proof'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
REGISTER = ROOT / 'public/assets/ui/kit/register.json'
WINDOWS = [('wide', 'the computer'), ('ipad', 'the iPad'), ('phoneUpright', 'the upright phone'), ('phoneSideways', 'the sideways phone')]
SMALL, LARGE = 8, 24        # levels of a channel (of 255): a difference under SMALL is under the grain of the parchment beside it
CUT = (600, 230)            # a window's cut on the sheet, px of the still, shown px for px
TIMES = 6                   # the third cut shows the difference this many times as strong
STEP = 10                   # the worst place is looked for at every STEP px
PAD, GAP = 28, 12
GROUND, INK, SOFT, RULE = (24, 22, 20), (236, 228, 210), (170, 162, 146), (70, 64, 56)
BYTES_A_PX = 4


def font(size):
    return ImageFont.truetype(str(FONT), size)


def worst(d):
    """The place of the still where the most px differ by more than SMALL (the first such, from the top left)."""
    over = (d > SMALL).astype(np.int64)
    s = np.zeros((over.shape[0] + 1, over.shape[1] + 1), dtype=np.int64)
    s[1:, 1:] = over.cumsum(0).cumsum(1)
    w, h = min(CUT[0], d.shape[1]), min(CUT[1], d.shape[0])
    best, at = -1, (0, 0)
    for y in range(0, d.shape[0] - h + 1, STEP):
        for x in range(0, d.shape[1] - w + 1, STEP):
            n = s[y + h, x + w] - s[y, x + w] - s[y + h, x] + s[y, x]
            if n > best:
                best, at = n, (x, y)
    return at[0], at[1], w, h


def main(argv):
    part, moment, main_sha, whole_file = argv
    row = json.loads(REGISTER.read_text())['parts'][part]
    short_file = ROOT / 'public/assets/ui' / row['file']
    whole, short = Image.open(ROOT / whole_file).convert('RGBA'), Image.open(short_file).convert('RGBA')
    back = (whole.width * whole.height - short.width * short.height) * BYTES_A_PX
    rows, says = [], []
    for name, called in WINDOWS:
        a = Image.open(STILLS / 'whole' / f'{moment}_{name}.png').convert('RGB')
        b = Image.open(STILLS / 'short' / f'{moment}_{name}.png').convert('RGB')
        if a.size != b.size:
            raise SystemExit(f'{name}: the two stills are not one size')
        d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(axis=2)
        n = int((d > 0).sum())
        x, y, w, h = worst(d)
        box = (x, y, x + w, y + h)
        diff = Image.fromarray(np.clip(d[y:y + h, x:x + w] * TIMES, 0, 255).astype(np.uint8)).convert('RGB')
        line = (f'{called}, {a.width} x {a.height}: {n:,} px of {d.size:,} differ ({100 * n / d.size:.2f} of a hundred); '
                f'{int((d > SMALL).sum()):,} by more than {SMALL} levels, {int((d > LARGE).sum()):,} by more than {LARGE}; the largest {int(d.max())} of 255'
                if n else f'{called}, {a.width} x {a.height}: NO px of {d.size:,} differs')
        rows.append((line + '.', f'The cut: {w} x {h} px of the still at ({x}, {y}), px for px: the place of this window where the most px differ by more than {SMALL} levels.', a.crop(box), b.crop(box), diff))
        says.append((called, n, d.size))
        print('MEASURED', line)

    f_title, f_text, f_small = font(34), font(22), font(19)
    width = PAD * 2 + CUT[0] * 3 + GAP * 2
    files_h = max(whole.height, short.height)
    head = [f'Dusk Knight: the card\'s frame {part} shipped with a short run. NOT APPROVED: a working picture; nothing rides before the lead\'s word.',
            f'The file whole: {whole.width} x {whole.height} px. Short: {short.width} x {short.height} px, its two ends px for px, the run between them {row["trimmed"]["short"]} px across and down.',
            f'The memory it gives back: {back:,} B (width times height times four). The painter stretches a frame\'s run along every box it lays, as it did before.']
    height = PAD + 50 + 30 * (len(head) - 1) + GAP + 28 + files_h + GAP * 2 + len(rows) * (28 + 28 + 26 + CUT[1] + GAP * 2) + 30 * 3 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    draw = ImageDraw.Draw(sheet)
    y = PAD
    draw.text((PAD, y), head[0], font=f_text, fill=INK)
    y += 38
    for line in head[1:]:
        draw.text((PAD, y), line, font=f_text, fill=SOFT)
        y += 30
    y += GAP
    draw.text((PAD, y), 'the file whole, px for px', font=f_small, fill=SOFT)
    draw.text((PAD + whole.width + GAP * 3, y), 'the file short, px for px', font=f_small, fill=SOFT)
    y += 28
    plate = Image.new('RGB', (width - PAD * 2, files_h), (58, 52, 46))
    plate.paste(whole, (0, 0), whole)
    plate.paste(short, (whole.width + GAP * 3, 0), short)
    sheet.paste(plate, (PAD, y))
    y += files_h + GAP * 2
    for line, where, a, b, diff in rows:
        draw.line((PAD, y - GAP // 2, width - PAD, y - GAP // 2), fill=RULE)
        draw.text((PAD, y), line, font=f_small, fill=INK)
        y += 28
        draw.text((PAD, y), where, font=f_small, fill=SOFT)
        y += 28
        for i, word in enumerate(('with the whole file', 'with the short file', f'what differs, {TIMES} times as strong (black: the same px)')):
            draw.text((PAD + i * (CUT[0] + GAP), y), word, font=f_small, fill=SOFT)
        y += 26
        for i, im in enumerate((a, b, diff)):
            sheet.paste(im, (PAD + i * (CUT[0] + GAP), y))
        y += CUT[1] + GAP * 2
    foot = [f'The moment: {moment}, the game\'s own page served from the source, main {main_sha}. The field\'s two numbers (damage number, mount health bar) are left out of both stills.',
            'MEASURED by this script before the sheet was written: ' + '; '.join(f'{c} {n:,} px' for c, n, _ in says) + f' differ. The least: {min(says, key=lambda s: s[1])[0]}.',
            'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.']
    for line in foot:
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += 30
    out = PROOF / f'Dusk Knight - the card frame {part} short beside whole, {moment.replace("/", " ")}, the four windows, not approved, main {main_sha} - {width}x{height}.png'
    sheet.save(out, optimize=True)
    print('WROTE', out.relative_to(ROOT), out.stat().st_size, 'B')


if __name__ == '__main__':
    main(sys.argv[1:])
