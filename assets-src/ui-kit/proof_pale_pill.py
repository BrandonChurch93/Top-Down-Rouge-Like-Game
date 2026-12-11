#!/usr/bin/env python3
"""THE PALE PILL OF A LEVEL UP CARD, AS IT STANDS BESIDE THE SAME PILL WITH A HIGHER FACE IN THE SAME BOX (KIT 156;
what is left of the keeper's row O1794, the readers' C24 and C21; row (v) of tests/world/kit/lay_measure.mjs).
A PROPOSAL AND NOTHING ELSE: the lead's order of Dec 6, 2026, 12:03 PM MT stands ("the pill's box by your rule, as
his (x); no new picture"), so this script changes no picture of the kit, no row and nothing in the pack. It makes a
TRIAL picture where it is told to (outside the tree) and a sheet of two states side by side.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_pale_pill.py pill <rows> <out.png>
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_pale_pill.py sheet <folder> <rows> "<main, short sha>" "<the two states, in words>"

`pill` writes the kept pill (assets-src/ui-kit/original/redraw/pill.pale.pill.png) with <rows> rows of its own
straight body standing twice: rows 0..c, then rows c-<rows>+1.. to the foot, cut after the row c at which the row
and the row <rows> above it differ least. Every px is a px of the kept pill moved; nothing is generated, painted,
stretched or mirrored.

`sheet` reads <folder>/today/ and <folder>/higher/: the game's own stills of row (v), drawn by the stills tool from
the source as the lay test draws them (`node tests/world/kit/stills.mjs --source [--wordless] --windows ... --cells
... [--text <size> --text-only]`: `words/` and `bare/` at Text 100, `words.text/` and `bare.text/` at the largest
Text size), once on the tree as it stands and once with the trial picture laid in the working tree (the picture,
its two rows of the register, the helper's row of src/ui/part-edges.json) and taken out again; beside each folder
stands `<folder>.txt`, what the measure of row (v) said of its cells (a line a cell).
The cuts are found by the script, none typed: a pill is a patch in which the two stills differ. Every px of the
large look is drawn TIMES x TIMES, none smoothed.
IT PROVES BEFORE IT WRITES: the two stills of every window and size differ in the cut of the cards and in the cut
of every pill shown, and the pills shown are those that hold a face the measure named. Reads no clock and no random number.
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
KEPT = HERE / 'original' / 'redraw' / 'pill.pale.pill.png'
PART, LAYOUTS = 'pill.pale', ROOT / 'src' / 'ui' / 'layouts'
MOMENT, WINDOWS = 'level_up/hand_standard', (('wide', 'the computer'), ('ipad', 'the iPad'))
TIMES, ROOM, OVER, UNDER, APART, SOLID = 3, 16, 96, 56, 12, 200    # the large look's size; px about a pill's cut; rows of the card shown over and under the pills; clean px that part two patches; the alpha from which a px counts as the body's


def trial(rows):
    """The kept pill with `rows` rows of its straight body standing twice, and where it was cut."""
    a = np.asarray(Image.open(KEPT).convert('RGBA'))
    straight = [y for y in range(a.shape[0]) if a[y, :, 3].min() >= SOLID]
    if rows < 1 or straight[0] + rows > straight[-1]: raise SystemExit(f'the pill\'s straight body is rows {straight[0]}..{straight[-1]}: {rows} of them cannot stand twice')
    cut = min(range(straight[0] + rows, straight[-1] + 1), key=lambda c: (int(np.abs(a[c].astype(int) - a[c - rows].astype(int)).sum()), c))
    new = np.concatenate([a[:cut + 1], a[cut - rows + 1:]], axis=0)
    assert new.shape[0] == a.shape[0] + rows and new.shape[1] == a.shape[1]
    return a, new, cut


def pill(rows, out):
    a, new, cut = trial(int(rows))
    Image.fromarray(new).save(out)
    print(f'WROTE {out}: {new.shape[1]}x{new.shape[0]} (the kept pill is {a.shape[1]}x{a.shape[0]}), cut after row {cut}')


def stills(folder, which, kind):
    """The stills of one state: {(window, size): picture}; the size is read off the still's name."""
    got = {}
    for sub in (kind, kind + '.text'):
        for path in sorted((folder / which / sub).glob(f'{MOMENT}_*.png')):
            name = re.fullmatch(r'([A-Za-z]+?)(?:_t(\d+))?', path.stem[len(MOMENT.split('/')[1]) + 1:])
            if name is None: raise SystemExit(f'{path}: a name that is not read')
            got[(name[1], name[2] or '100')] = Image.open(path).convert('RGB')
    return got


def said(folder, which):
    """What the measure said: {(window, size): [(name, holds, top, foot, over, under in words, verdict)]}; the largest size's lines carry `.text`."""
    lines = {}
    for line in (folder / f'{which}.txt').read_text().splitlines():
        got = re.match(r'(holds|FAULT) ' + re.escape(MOMENT) + r'(\.text)? "([^"]+)" (\w+): .*the lit flat face y(\d+)\.\.(\d+) \(\d+ rows\): (-?\d+) rows clear over the capital, (\d+) rows (clear under a tail\'s room|of a tail\'s room under the face\'s foot); .*: ([^:]+)$', line)
        if got is None: raise SystemExit(f'{which}.txt: a line that is not read: {line[:90]}')
        under = f'{got[8]} clear under the tail\'s room' if got[9].startswith('clear') else f'{got[8]} of the tail\'s room under the face\'s foot'
        lines.setdefault((got[4], bool(got[2])), []).append((got[3], got[1] == 'holds', int(got[5]), int(got[6]), int(got[7]), under, got[10].strip()))
    return lines


def patches(a, b):
    """The patches in which two stills differ, from the top and the left: a run of columns, and in it a run of rows, parted by APART clean px."""
    d = np.abs(np.asarray(a).astype(np.int16) - np.asarray(b).astype(np.int16)).max(axis=2) > 0

    def runs(flags):
        at = np.nonzero(flags)[0]
        if at.size == 0: return []
        out, start, last = [], int(at[0]), int(at[0])
        for i in at[1:].tolist():
            if i - last > APART: out.append((start, last + 1)); start = i
            last = i
        return out + [(start, last + 1)]

    found = [(x0, y0, x1, y1) for x0, x1 in runs(d.any(axis=0)) for y0, y1 in runs(d[:, x0:x1].any(axis=1))]
    return sorted(found, key=lambda r: (r[1], r[0]))


def uses():
    """How often the layouts lay the part, a folder of src/ui/layouts a screen: counted, not typed."""
    by = {}
    for path in sorted(LAYOUTS.rglob('*.json')):
        n = len(re.findall(r'"part":\s*"' + re.escape(PART) + '"', path.read_text()))
        if n: by.setdefault(path.relative_to(LAYOUTS).parts[0], []).append(n)
    return by


def sheet(folder, rows, main, states):
    folder, rows = Path(folder), int(rows)
    kept, new, _ = trial(rows)
    words = {w: stills(folder, w, 'words') for w in ('today', 'higher')}
    told = {w: said(folder, w) for w in ('today', 'higher')}
    sizes = sorted({size for _, size in words['today']}, key=int)
    cells, counts = [], []
    for size in sizes:
        for window, called in WINDOWS:
            a, b = words['today'][(window, size)], words['higher'][(window, size)]
            found = patches(a, b)
            if not found: raise SystemExit(f'{called}, Text {size}: the two stills do not differ: no sheet')
            where = f'{called}, Text {size}'
            lines = {w: told[w][(window, size != sizes[0])] for w in ('today', 'higher')}
            shown = [r for r in found if any(r[1] <= top and foot <= r[3] for _, _, top, foot, *_ in lines['higher'])]
            for name, _, top, foot, *_ in lines['higher']:
                if not any(r[1] <= top and foot <= r[3] for r in shown): raise SystemExit(f'{where}: no pill shown holds the face y{top}..{foot} the measure named for "{name}": no sheet')
            cards = (min(r[0] for r in found) - ROOM, min(r[1] for r in found) - OVER, max(r[2] for r in found) + ROOM, max(r[3] for r in found) + UNDER)
            n = base.differ(a.crop(cards), b.crop(cards))[0]
            if not n: raise SystemExit(f'{where}, the cards: a cut in which the two stills do not differ: no sheet')
            counts.append(f'{where}, the cards: {n:,} px')
            large = {'today': [], 'higher': []}
            for i, r in enumerate(shown):
                box = (r[0] - ROOM, r[1] - ROOM, r[2] + ROOM, r[3] + ROOM)
                n = base.differ(a.crop(box), b.crop(box))[0]
                if not n: raise SystemExit(f'{where}, pill {i + 1}: a cut in which the two stills do not differ: no sheet')
                counts.append(f'pill {i + 1}: {n:,} px')
                for which, im in (('today', a), ('higher', b)):
                    large[which].append(im.crop(box).resize(((box[2] - box[0]) * TIMES, (box[3] - box[1]) * TIMES), Image.NEAREST))
            cells.append((where, a.crop(cards), b.crop(cards), large, lines))
    pad, gap, f_title, f_text, f_cap = 28, 16, base.font(32), base.font(19), base.font(20)
    wide_of = lambda ims: sum(im.width for im in ims) + gap * (len(ims) - 1)
    cell = max(max(c[1].width, wide_of(c[3]['today'])) for c in cells)
    width = 2 * cell + gap + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines_of = lambda t, f: base.wrapped(probe, t, f, width - 2 * pad)

    def spoken(lines):
        each = [f'{over} rows clear over the capital and {under} ({"holds" if holds else "does not hold"}: {verdict})' for _, holds, _, _, over, under, verdict in lines]
        return each[0] if len(set(each)) == 1 else '; '.join(f'"{l[0]}" {e}' for l, e in zip(lines, each))

    all_of = lambda w: [l for ls in told[w].values() for l in ls]
    low = lambda w: sum('too low' in l[6] for l in all_of(w))
    held = lambda w: sum(l[1] for l in all_of(w))
    by = uses()
    title = f'Dusk Knight: the pale pill of a Level Up card as it stands (left) beside the same pill with a higher face in the same box (right), on the computer and the iPad at Text {" and ".join(sizes)}. A PROPOSAL, NOT APPROVED: nothing of the kit is changed.'
    foot = [
        f'The stills are painted by the game\'s own composer and painter from the source of {states}; the moment {MOMENT}. Each window and size: the cards at 100 percent, and under them the pills the measure reads at {TIMES * 100} percent, every px drawn {TIMES} x {TIMES}, none smoothed.',
        f'A PROPOSAL AND NOTHING ELSE: no picture of the kit, no row and nothing in the pack is changed (the lead\'s order of Dec 6, 2026, 12:03 PM MT: "no new picture"). The trial picture is {PART} with {rows} rows of its own straight body standing twice ({kept.shape[1]}x{kept.shape[0]} made {new.shape[1]}x{new.shape[0]}), made by this script from the kept picture: every px is a px of the kept pill moved, nothing generated, painted, stretched or mirrored. The composer draws it in the SAME box, so every rim and both round ends are drawn at {kept.shape[0]}/{new.shape[0]} of their size today.',
        'COUNTED by the measure of row (v) of tests/world/kit/lay_measure.mjs on these very stills, 2 rows asked of each. ' + ' '.join(f'{c[0][0].upper()}{c[0][1:]}: as it stands {spoken(c[4]["today"])}; with the higher face {spoken(c[4]["higher"])}.' for c in cells),
        f'Of the row\'s {len(all_of("today"))} cells (the four windows, two cards, Text {" and ".join(sizes)}) {held("today")} hold as it stands and {held("higher")} with the higher face; the face is too low for its word in {low("today")} as it stands and in {low("higher")} with the higher face. Where the face is high enough and the cell still does not hold, the word stands off its line: that is the composer\'s to set, not the picture\'s, and the picture alone does not make the row hold.',
        f'THE COST, counted by this script in src/ui/layouts: {PART} is laid {sum(sum(v) for v in by.values()):,} times in {sum(len(v) for v in by.values()):,} carried layouts of {len(by)} screens (' + ', '.join(f'{k} {len(v)} files' for k, v in sorted(by.items())) + '); every one of them would be drawn with the thinner rims.',
        f'MEASURED by this script before it wrote: the two stills differ in every cut ({"; ".join(counts)}).',
        base.STATUS]
    height = pad + len(lines_of(title, f_title)) * 42 + 10 + sum(30 + c[1].height + gap + max(im.height for im in c[3]['today']) + gap for c in cells) + sum(len(lines_of(l, f_text)) * 26 + 6 for l in foot) + pad
    out = Image.new('RGB', (width, height), (20, 18, 22))
    d = ImageDraw.Draw(out)
    y = pad
    for line in lines_of(title, f_title):
        d.text((pad, y), line, font=f_title, fill=(244, 236, 220)); y += 42
    y += 10
    for where, a, b, large, _ in cells:
        d.text((pad, y), f'{where}: THE PILL AS IT STANDS', font=f_cap, fill=(226, 180, 90))
        d.text((pad + cell + gap, y), f'{where}: THE SAME PILL WITH A HIGHER FACE', font=f_cap, fill=(226, 180, 90))
        out.paste(a, (pad, y + 30)); out.paste(b, (pad + cell + gap, y + 30))
        y += 30 + a.height + gap
        for x0, ims in ((pad, large['today']), (pad + cell + gap, large['higher'])):
            for im in ims:
                out.paste(im, (x0, y)); x0 += im.width + gap
        y += max(im.height for im in large['today']) + gap
    for l in foot:
        for line in lines_of(l, f_text):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    name = f'Dusk Knight - the pale pill of a Level Up card as it stands beside the same pill with a higher face, the computer and the iPad at Text {" and ".join(sizes)}, 100 and {TIMES * 100} percent, a proposal, not approved, KIT 156, main {main} - {width}x{height}.webp'
    for q in (92, 88, 84, 80, 74):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    for c in counts: print(c)
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['pill'] and len(argv) == 3: return pill(argv[1], argv[2])
    if argv[:1] == ['sheet'] and len(argv) == 5: return sheet(argv[1], argv[2], argv[3], argv[4])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
