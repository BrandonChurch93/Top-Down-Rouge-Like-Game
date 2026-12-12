#!/usr/bin/env python3
"""THE SHEET OF A PICTURE SHIPPED WITH A SHORT RUN: the short cut beside the whole in the four judged windows, and
the count of the px that differ (the lead's ruling of Dec 6, 2026, 5:18 AM MT: "one picture a commit, red first,
each after ONE sheet with the short cut beside the whole in the four windows and the script's count of pixels that
differ ... THE BOUND: a short cut rides only where the pixels that differ are 0, or I have looked and said yes").
His rule of 5:47 AM MT for the three other card frames: "each of the three other card frames short with its own
sheet of the four windows and the same count, and it rides if no px differs by more than 64 levels and none lies on
a word, a picture or a pip".

    python3 assets-src/ui-kit/proof_short.py <part> <screen>/<moment> <main, short sha> <whole file>

READS two folders of stills of the game's own page, drawn by tests/world/kit/stills.mjs from the source with the
field's two numbers left out (every Level Up drawing is made without them: the lead, Dec 6, 2026, 3:02 AM MT):

    out/work/short/whole/   drawn with the pack as it stood BEFORE the picture was made short
    out/work/short/short/   drawn with the pack as it stands, the picture short
    out/work/short/bare/    as whole/, with no word on it (--wordless): where a word stands is where the two differ
    out/work/short/nopic/   (may be left out) as short/, without the pictures and the pips, their names added to
                            --without: where a picture or a pip stands is where the two differ at all

    python3 assets-src/ui-kit/proof_short.py --count <part> <screen>/<moment> <main, short sha> <whole file>
prints the counts of one more moment and writes no sheet.

    python3 assets-src/ui-kit/proof_short.py --band <part> <screen>/<moment> <main, short sha> <window> <x> <y> <w> <h>
writes a second, small sheet: one cut of one window's two stills (x, y, w, h in px of the still, chosen by hand
on a long run of the band and said on the sheet), each px shown as BAND_TIMES by BAND_TIMES px with no smoothing,
the whole file's over the short file's, and the count of the px of the cut that differ. For a look at the grain.

    ... --say "<words>"
adds the words to the sheet's name after the part's, so that a second cut of one picture keeps a sheet of its own.

    ... --stills <folder>
reads the stills from that folder under the tree's root instead of out/work/short (KIT 167: a picture's stills keep
a folder of their own). The sheet's foot then names it.

    ... --cut <w> <h>
sets how many px of a still a window's cut shows (CUT; KIT 167: a long plate is wider than a card's band, and its
cut should show it whole where the window's width lets it).

    ... --middle
lays a window's cut about the middle of the box of the px that differ at all (the picture's own place on the still)
instead of at the worst place: a plate is then seen whole, end to end, where the cut is as wide as it. The row says
which of the two its cut is. Where no px of a window differs the cut is the worst place's, the still's first.

    ... --most
lays a window's cut at the place where the most px differ AT ALL (not by more than SMALL): for a picture drawn in
several places of one window whose px differ by a few levels only, so that the cut holds the largest of them.

    python3 assets-src/ui-kit/proof_short.py --names <screen>/<moment>
prints those names for --without (every element of the four carried layouts with a `picture`, the field's tiles
left out, or whose part is a pip).

    node tests/world/kit/stills.mjs --source --without "damage number,mount health bar" --out out/work/short/<which> <screen>/<moment>

<whole file> is the picture as the kit shipped it whole (the file trim.json names as `of`); the short one is the
file under public/assets/ui the register names. Nothing is generated and nothing of the game is typed: the windows
are the stills' own sizes, the sizes of the two files are read from the files.

IT PROVES BEFORE IT WRITES: every px of each pair of stills is compared; the sheet prints, for each window, how many
px differ at all, how many by more than SMALL and more than LARGE levels of a channel, and the largest difference.
A pair that is equal is said so in its row (that is the good case here, not a fault). BY THE RULE OF 5:47 AM it
counts too: the px that differ by more than BOUND levels; the px that differ and lie ON A WORD (where the still
with its words and the one without differ by more than WORD levels: the letters' own px); and the px that differ
and lie ON A PICTURE OR A PIP: inside the box the carried layout gives an element with a `picture`, or one whose
part is a pip, `pips` (a box is wider than what is painted in it: a picture laid `contain` leaves its box's sides
bare, and a frame's band may pass under them); and, where the stills of nopic/ stand, on the picture's or the
pip's OWN px, which is the rule's reading: where the still with them differs at all from the one without. Each
count at all, and by more than SMALL levels. Each window's cut is the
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
BOUND = 64                  # the lead's, Dec 6, 2026, 5:47 AM MT: "no px differs by more than 64 levels"
WORD = 24                   # levels by which the still with its words differs from the wordless one where a letter stands (tests/world/kit/lay_measure.mjs, INK)
LAYOUTS = ROOT / 'src/ui/layouts'
FAMILY = {'wide': 'computer', 'ipad': 'ipad', 'phoneUpright': 'upright_phone', 'phoneSideways': 'sideways_phone'}
PIPS = ('pips',)            # the parts of the carried layouts that are a pip
CUT = (600, 230)            # a window's cut on the sheet, px of the still, shown px for px
BAND_TIMES = 2              # --band shows each px of its cut as this many px across and down
TIMES = 6                   # the third cut shows the difference this many times as strong
STEP = 10                   # the worst place is looked for at every STEP px
PAD, GAP = 28, 12
GROUND, INK, SOFT, RULE = (24, 22, 20), (236, 228, 210), (170, 162, 146), (70, 64, 56)
BYTES_A_PX = 4
OVER = 2_000_000            # B: a sheet over this is written as a lossless WebP (KIT 167)
SAY = ''


def font(size):
    return ImageFont.truetype(str(FONT), size)


def worst(d, level=SMALL):
    """The place of the still where the most px differ by more than `level` (the first such, from the top left)."""
    over = (d > level).astype(np.int64)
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


def pictures(moment, name, shape, names=None):
    """Where a picture or a pip stands on a still of `shape` (rows, columns): the boxes of the carried layout's
    elements that hold a `picture` or whose part is a pip, a child's box in its parent's, at the still's scale.
    Their names are added to `names` where it is given."""
    lay = json.loads((LAYOUTS / f'{moment}_{FAMILY[name]}.json').read_text())
    k = shape[1] / lay['elements'][0]['box'][2]
    mask = np.zeros(shape, dtype=bool)

    def walk(items, ox, oy):
        for e in items:
            b = e.get('box', [0, 0, 0, 0])
            x, y = ox + b[0], oy + b[1]
            if 'picture' in e and not e['name'].startswith('field tile') or e.get('part') in PIPS:
                mask[max(0, int(y * k)):max(0, int(np.ceil((y + b[3]) * k))), max(0, int(x * k)):max(0, int(np.ceil((x + b[2]) * k)))] = True
                if names is not None and e['name'] not in names:
                    names.append(e['name'])
            walk(e.get('children', []), x, y)

    walk([e for e in lay['elements'] if not e['name'].startswith('the field')], 0, 0)
    return mask


def band(part, moment, main_sha, window, x, y, w, h):
    x, y, w, h = int(x), int(y), int(w), int(h)
    called = dict(WINDOWS)[window]
    a = Image.open(STILLS / 'whole' / f'{moment}_{window}.png').convert('RGB')
    b = Image.open(STILLS / 'short' / f'{moment}_{window}.png').convert('RGB')
    box = (x, y, x + w, y + h)
    ca, cb = a.crop(box), b.crop(box)
    d = np.abs(np.asarray(ca).astype(int) - np.asarray(cb).astype(int)).max(axis=2)
    differ = int((d > 0).sum())
    if differ == 0:
        raise SystemExit(f'{called}: the two cuts are the same px for px; no sheet is written')
    PAD, GAP, INK, SOFT = 20, 10, (236, 230, 216), (168, 160, 144)
    f_head, f_small = font(22), font(17)
    big = (w * BAND_TIMES, h * BAND_TIMES)
    lines = [(f'Dusk Knight: the band of {part}{SAY}, whole over short, each px {BAND_TIMES} by {BAND_TIMES}. NOT APPROVED: a working picture.', f_head, INK),
             (f'{called}, {a.width} x {a.height}: the cut {w} x {h} px of the still at ({x}, {y}), chosen by hand on a long run of the band.', f_small, SOFT),
             (f'MEASURED by this script before the sheet was written: {differ:,} of its {w * h:,} px differ; {int((d > SMALL).sum()):,} by more than {SMALL} levels, {int((d > BOUND).sum()):,} by more than {BOUND}; the largest {int(d.max())} of 255.', f_small, INK)]
    foot = [f'The moment: {moment}, the game\'s own page served from the source, main {main_sha}. The field\'s two numbers (damage number, mount health bar) are left out of both stills.',
            'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.']
    width = max(big[0] + PAD * 2, 1500)
    height = PAD + 34 + 26 * 2 + (26 + big[1] + GAP) * 2 + 28 * len(foot) + PAD
    sheet = Image.new('RGB', (width, height), (22, 21, 20))
    draw = ImageDraw.Draw(sheet)
    yy = PAD
    for words, f, ink in lines:
        draw.text((PAD, yy), words, font=f, fill=ink)
        yy += 34 if f is f_head else 26
    for words, im in (('with the whole file', ca), ('with the short file', cb)):
        draw.text((PAD, yy), words, font=f_small, fill=SOFT)
        yy += 26
        sheet.paste(im.resize(big, Image.NEAREST), (PAD, yy))
        yy += big[1] + GAP
    for line in foot:
        draw.text((PAD, yy), line, font=f_small, fill=SOFT)
        yy += 28
    out = PROOF / f'Dusk Knight - the band of {part}{SAY} whole over short, {moment.replace("/", " ")}, {called}, not approved, main {main_sha} - {width}x{height}.png'
    sheet.save(out, optimize=True)
    print(f'MEASURED {called}: {differ:,} of the cut\'s {w * h:,} px differ; the largest {int(d.max())} of 255')
    print('WROTE', out.relative_to(ROOT), out.stat().st_size, 'B')


def main(argv):
    global SAY, STILLS, CUT
    middle = '--middle' in argv        # a window's cut about the middle of what differs (KIT 167)
    most = '--most' in argv            # a window's cut where the most px differ at all (KIT 167)
    argv = [a for a in argv if a not in ('--middle', '--most')]
    if '--stills' in argv:             # the stills' folder, under the tree's root (KIT 167)
        i = argv.index('--stills')
        STILLS = ROOT / argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    if '--cut' in argv:                # the px of a still a window's cut shows (KIT 167)
        i = argv.index('--cut')
        CUT = (int(argv[i + 1]), int(argv[i + 2]))
        argv = argv[:i] + argv[i + 3:]
    if '--say' in argv:                # words added to the sheet's name after the part's (`--say "at 512"`): a second cut of one picture keeps a name of its own
        i = argv.index('--say')
        SAY = ' ' + argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    if argv[0] == '--names':
        names = []
        for name in FAMILY:
            lay = json.loads((LAYOUTS / f'{argv[1]}_{FAMILY[name]}.json').read_text())
            pictures(argv[1], name, (1, int(lay['elements'][0]['box'][2])), names)
        print(','.join(names))
        return
    if argv[0] == '--band':
        band(*argv[1:])
        return
    count_only = argv[0] == '--count'      # the counts of one more moment, printed; no sheet is written
    part, moment, main_sha, whole_file = argv[1:] if count_only else argv
    KIND = 'card frame' if part.startswith('card.frame') else 'frame' if json.loads(REGISTER.read_text())['parts'][part]['kind'] == 'frame' else 'plate'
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
        bare = Image.open(STILLS / 'bare' / f'{moment}_{name}.png').convert('RGB')
        word = np.abs(np.asarray(a).astype(int) - np.asarray(bare).astype(int)).max(axis=2) > WORD
        pic = pictures(moment, name, d.shape)
        over = int((d > BOUND).sum())
        on = {'a word': (int(((d > 0) & word).sum()), int(((d > SMALL) & word).sum())), 'the box of a picture or a pip': (int(((d > 0) & pic).sum()), int(((d > SMALL) & pic).sum()))}
        nopic = STILLS / 'nopic' / f'{moment}_{name}.png'
        if nopic.exists():
            own = np.abs(np.asarray(b).astype(int) - np.asarray(Image.open(nopic).convert('RGB')).astype(int)).max(axis=2) > 0
            on['a picture\'s or a pip\'s own px'] = (int(((d > 0) & own).sum()), int(((d > SMALL) & own).sum()))
            print('MEASURED', f'{called}: {int(own.sum()):,} px are a picture\'s or a pip\'s own (the still with them differs there from the one without)')
        said = [f'on {what} {at_all:,} px differ ({small:,} by more than {SMALL} levels)' for what, (at_all, small) in on.items()]
        rule = f'By the rule of 5:47 AM: {over:,} px differ by more than {BOUND} levels; {said[0]}.'
        rule2 = 'O' + '; '.join(said[1:])[1:] + '.'
        print('MEASURED', f'{called}: {int(word.sum()):,} px of letters and {int(pic.sum()):,} px of boxes of pictures and pips were looked at')
        x, y, w, h = worst(d)
        place = f'the place of this window where the most px differ by more than {SMALL} levels'
        if most and n:
            x, y, w, h = worst(d, 0)
            # ... and laid about the middle of what differs inside it: a plate's two ends are the very px they were, so
            # the first place that holds its run may cut an end off (KIT 167, the small gold button).
            ys, xs = np.nonzero(d[y:y + h, x:x + w])
            x = int(min(max(0, x + (int(xs.min()) + int(xs.max()) + 1 - w) // 2), d.shape[1] - w))
            y = int(min(max(0, y + (int(ys.min()) + int(ys.max()) + 1 - h) // 2), d.shape[0] - h))
            place = 'the place of this window where the most px differ at all, laid about their middle'
        if middle and n:
            ys, xs = np.nonzero(d)
            x = int(min(max(0, (int(xs.min()) + int(xs.max()) + 1 - w) // 2), d.shape[1] - w))
            y = int(min(max(0, (int(ys.min()) + int(ys.max()) + 1 - h) // 2), d.shape[0] - h))
            place = f'laid about the middle of the box of the px that differ at all, ({int(xs.min())}, {int(ys.min())}) to ({int(xs.max())}, {int(ys.max())})'
        box = (x, y, x + w, y + h)
        diff = Image.fromarray(np.clip(d[y:y + h, x:x + w] * TIMES, 0, 255).astype(np.uint8)).convert('RGB')
        line = (f'{called}, {a.width} x {a.height}: {n:,} px of {d.size:,} differ ({100 * n / d.size:.2f} of a hundred); '
                f'{int((d > SMALL).sum()):,} by more than {SMALL} levels, {int((d > LARGE).sum()):,} by more than {LARGE}; the largest {int(d.max())} of 255'
                if n else f'{called}, {a.width} x {a.height}: NO px of {d.size:,} differs')
        rows.append((line + '.', rule, rule2, f'The cut: {w} x {h} px of the still at ({x}, {y}), px for px: {place}.', a.crop(box), b.crop(box), diff))
        says.append((called, n, d.size, over, on['a word'], on['the box of a picture or a pip'], on.get('a picture\'s or a pip\'s own px')))
        print('MEASURED', line)
        print('MEASURED', called + ':', rule, rule2)

    if count_only:
        print('MEASURED', moment + ', the four windows together:', f'{sum(s[1] for s in says):,} px differ; {sum(s[3] for s in says):,} by more than {BOUND} levels; on a word {sum(s[4][0] for s in says):,}; in the box of a picture or a pip {sum(s[5][0] for s in says):,}'
              + (f'; on a picture\'s or a pip\'s own px {sum(s[6][0] for s in says):,}' if all(s[6] for s in says) else ''))
        return
    f_title, f_text, f_small = font(34), font(22), font(19)
    width = PAD * 2 + CUT[0] * 3 + GAP * 2
    files_h = max(whole.height, short.height)
    head = [f'Dusk Knight: the {KIND} {part} shipped with a short run. NOT APPROVED: a working picture; nothing rides before the lead\'s word.',
            f'The file whole: {whole.width} x {whole.height} px. Short: {short.width} x {short.height} px, its ends as the trim lays them, the run between them at most {row["trimmed"]["short"]} px across{" and down" if row["kind"] == "frame" else ""}.',
            f'The memory it gives back: {back:,} B (width times height times four). The painter stretches a run along every box it lays, as it did before.']
    height = PAD + 50 + 30 * (len(head) - 1) + GAP + 28 + files_h + GAP * 2 + len(rows) * (28 + 28 + 28 + 28 + 26 + CUT[1] + GAP * 2) + 30 * 4 + PAD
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
    for line, rule, rule2, where, a, b, diff in rows:
        draw.line((PAD, y - GAP // 2, width - PAD, y - GAP // 2), fill=RULE)
        draw.text((PAD, y), line, font=f_small, fill=INK)
        y += 28
        draw.text((PAD, y), rule, font=f_small, fill=INK)
        y += 28
        draw.text((PAD, y), rule2, font=f_small, fill=INK)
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
            'MEASURED by this script before the sheet was written: ' + '; '.join(f'{s[0]} {s[1]:,} px' for s in says) + f' differ. The least: {min(says, key=lambda s: s[1])[0]}.',
            f'BY THE RULE OF 5:47 AM, the four windows together: {sum(s[3] for s in says):,} px differ by more than {BOUND} levels; on a word {sum(s[4][0] for s in says):,} px differ ({sum(s[4][1] for s in says):,} by more than {SMALL} levels); in the box of a picture or a pip {sum(s[5][0] for s in says):,} ({sum(s[5][1] for s in says):,})'
            + (f'; on a picture\'s or a pip\'s own px {sum(s[6][0] for s in says):,} ({sum(s[6][1] for s in says):,}).' if all(s[6] for s in says) else '.'),
            'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.']
    for line in foot:
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += 30
    out = PROOF / f'Dusk Knight - the {KIND} {part}{SAY} short beside whole, {moment.replace("/", " ")}, the four windows, not approved, main {main_sha} - {width}x{height}.png'
    sheet.save(out, optimize=True)
    if out.stat().st_size > OVER:      # the lead's rule: "JPEG or WebP for any proof over 2 MB"; lossless, so that the cuts stay px for px
        out.unlink()
        out = out.with_suffix('.webp')
        sheet.save(out, lossless=True, method=6)
    print('WROTE', out.relative_to(ROOT), out.stat().st_size, 'B')


if __name__ == '__main__':
    main(sys.argv[1:])
