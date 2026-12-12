#!/usr/bin/env python3
"""THE CHEST'S NAME RIBBON, AS IT STANDS BESIDE THE SAME RIBBON MADE HIGHER, AT TEXT 100, 125 AND 150 (KIT 155; the
keeper's row O1921; the lead's order of Dec 6, 2026, 10:17 AM MT: "THE FACE GROWS, THE WORD DOES NOT SHRINK: a tall
kind of the chest ribbon whose flat face holds capitals + tail + 2 clear rows on both sides in the four windows at
Text 100 and 150"). A sheet of two states side by side.

The stills are the game's own, drawn by the stills tool from the source as tests/world/kit/ui_kit.lot_O1921.test.ts
draws them (`node tests/world/kit/stills.mjs --source [--text <size> --text-only] --windows ... --cells ...`, with
words and `--wordless`), once on the head that holds the ribbon as it stood (`today_<size>/`) and once on the head
that holds it made higher (`taller_<size>/`); beside each folder stands `<folder>.txt`, what the measure of row (w)
of tests/world/kit/lay_measure.mjs said of its cells (a line a cell). Nothing is drawn by this script but the
sheet: it cuts, lays side by side and letters.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_taller_ribbon.py sheet <folder> "<main, short sha>" "<the two heads, in words>"

The cuts are found by the script, none typed: the cards are the box in which the two stills differ, and the name is
the ink (the worded still against the wordless one) of the last card in that box. Every px of the large look is
drawn TIMES x TIMES, none smoothed.
IT PROVES BEFORE IT WRITES: the two stills of every size differ in the cut of the cards and in the cut of the name.
Reads no clock and no random number.
"""
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import proof_defeat_free as base    # noqa: E402

ROOT, PROOF = base.ROOT, base.PROOF
MOMENT, WINDOW, NAME = 'chest/chest_overflow', 'wide', 'Gilded Spurs name'
SIZES = ('100', '125', '150')
TIMES, ROOM, INK, GAP = 3, 24, 24, 3    # the large look's size; px of the still about a cut; levels by which a letter differs from the wordless still; rows a shade may stand off its letter


def still(folder, which, kind, size):
    path = folder / f'{which}_{size}' / kind / f'{MOMENT}_{WINDOW}{"" if size == "100" else "_t" + size}.png'
    if not path.exists(): raise SystemExit(f'the still {path} is not made')
    return Image.open(path).convert('RGB')


def said(folder, which, size):
    """What the measure said of the name on this still: whether it holds, the face's rows, the rows clear over the capital, and under the tail's room in words."""
    for line in (folder / f'{which}_{size}.txt').read_text().splitlines():
        if f'{MOMENT} "{NAME}" {WINDOW} ' not in line: continue
        got = re.search(r'the lit flat face y\d+\.\.\d+ \((\d+) rows\): (\d+) rows clear over the capital, (\d+) rows (clear under a tail\'s room|of a tail\'s room under the face\'s foot)', line)
        if got is None: raise SystemExit(f'{which}_{size}.txt: the line of {NAME} is not read')
        under = f'{got[3]} clear under the tail\'s room' if got[4].startswith('clear') else f'{got[3]} of the tail\'s room under the face\'s foot'
        return line.split(' ')[0] == 'holds', int(got[1]), int(got[2]), under
    raise SystemExit(f'{which}_{size}.txt holds no line of {NAME} on {WINDOW}')


def cuts(today, taller, worded, bare):
    """The cards (the box in which the two stills differ) and the name of the last card on the taller still."""
    n, box, _ = base.differ(today, taller)
    if not n: raise SystemExit('the two stills do not differ: no sheet')
    ink = np.abs(np.asarray(worded).astype(np.int16) - np.asarray(bare).astype(np.int16)).max(axis=2) > INK
    ink[:box[1]] = False; ink[box[3]:] = False; ink[:, :(box[0] + box[2]) // 2] = False; ink[:, box[2]:] = False
    ys, xs = np.nonzero(ink)
    if ys.size == 0: raise SystemExit('no ink of a name in the box in which the two stills differ: no sheet')
    # the name is the last run of inked rows in the box; a letter's shade may stand GAP rows off its letter
    rows = set(ys.tolist())
    start = last = max(rows)
    while any(start - g in rows for g in range(1, GAP + 1)): start = next(start - g for g in range(1, GAP + 1) if start - g in rows)
    xs = xs[ys >= start]
    name = (int(xs.min()) - ROOM, start - 2 * ROOM, int(xs.max()) + 1 + ROOM, last + 1 + 2 * ROOM)
    return (box[0] - ROOM, box[1] - ROOM, box[2] + ROOM, box[3] + ROOM), name


def sheet(folder, main, heads):
    folder = Path(folder)
    rows, counts = [], []
    for size in SIZES:
        today, taller = still(folder, 'today', 'words', size), still(folder, 'taller', 'words', size)
        cards, name = cuts(today, taller, taller, still(folder, 'taller', 'bare', size))
        for what, box in (('the cards', cards), ('the name', name)):
            n = base.differ(today.crop(box), taller.crop(box))[0]
            if not n: raise SystemExit(f'Text {size}, {what}: a cut in which the two stills do not differ: no sheet')
            counts.append(f'Text {size}, {what}: {n:,} px')
        big = lambda im: im.crop(name).resize(((name[2] - name[0]) * TIMES, (name[3] - name[1]) * TIMES), Image.NEAREST)
        rows.append((size, today.crop(cards), taller.crop(cards), big(today), big(taller), said(folder, 'today', size), said(folder, 'taller', size)))
    pad, gap, f_title, f_text, f_cap = 28, 16, base.font(32), base.font(19), base.font(20)
    cell = max(max(r[1].width, r[3].width) for r in rows)
    width = 2 * cell + gap + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines_of = lambda t, f: base.wrapped(probe, t, f, width - 2 * pad)
    title = 'Dusk Knight: the chest\'s name ribbon as it stands (left) beside the same ribbon made higher (right), on the computer at Text 100, 125 and 150. NOT APPROVED: a working picture.'
    foot = [
        f'The stills are painted by the game\'s own composer and painter from the source of {heads}; the moment {MOMENT}, the window of the computer. Each size: the cards at 100 percent, and under them the name "{NAME.removesuffix(" name")}" at {TIMES * 100} percent, every px drawn {TIMES} x {TIMES}, none smoothed.',
        'The ribbon is the kit\'s working picture section.strip.iron.tall, made higher by the kit\'s own maker (assets-src/ui-kit/tall/ribbon.py): every px is a px of the kept ribbon moved, nothing generated, painted, stretched or mirrored. It grows upward alone; the item\'s picture over it gives the rows.',
        'COUNTED by the measure of row (w) of tests/world/kit/lay_measure.mjs on these very stills, 2 rows asked of each: ' + '; '.join(f'Text {r[0]}: as it stands {r[5][2]} rows clear over the capital and {r[5][3]} ({"holds" if r[5][0] else "does not hold"}), made higher {r[6][2]} and {r[6][3]} ({"holds" if r[6][0] else "does not hold"})' for r in rows) + '.',
        f'MEASURED by this script before it wrote: the two stills differ in every cut ({"; ".join(counts)}).',
        base.STATUS]
    height = pad + len(lines_of(title, f_title)) * 42 + 10 + sum(30 + r[1].height + gap + r[3].height + gap for r in rows) + sum(len(lines_of(l, f_text)) * 26 + 6 for l in foot) + pad
    out = Image.new('RGB', (width, height), (20, 18, 22))
    d = ImageDraw.Draw(out)
    y = pad
    for line in lines_of(title, f_title):
        d.text((pad, y), line, font=f_title, fill=(244, 236, 220)); y += 42
    y += 10
    for size, a, b, big_a, big_b, _, _ in rows:
        d.text((pad, y), f'Text {size}: THE RIBBON AS IT STANDS', font=f_cap, fill=(226, 180, 90))
        d.text((pad + cell + gap, y), f'Text {size}: THE RIBBON MADE HIGHER', font=f_cap, fill=(226, 180, 90))
        out.paste(a, (pad, y + 30)); out.paste(b, (pad + cell + gap, y + 30))
        y += 30 + a.height + gap
        out.paste(big_a, (pad, y)); out.paste(big_b, (pad + cell + gap, y))
        y += big_a.height + gap
    for l in foot:
        for line in lines_of(l, f_text):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    name = f'Dusk Knight - the chest\'s name ribbon as it stands beside the same ribbon made higher, the computer at Text 100, 125 and 150, 100 and {TIMES * 100} percent, not approved, KIT 155, main {main} - {width}x{height}.webp'
    for q in (92, 88, 84, 80, 74):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    for c in counts: print(c)
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['sheet'] and len(argv) == 4: return sheet(argv[1], argv[2], argv[3])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
