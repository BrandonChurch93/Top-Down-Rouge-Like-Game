#!/usr/bin/env python3
"""THE GATE CLOCK'S STRIP WITH ITS WORD "Escaping": THE PLATE TALLER, A SHEET FOR THE LEAD'S WORD (KIT 64; the
lead's row of Dec 6, 2026, 6:41 AM MT: "no line of words cures it, the plate is too low for its words. Yours: a
plate one step taller or the words one step smaller, your pick, with a sheet in the four windows at Text 100 and
150"). His rule for every plate, the same mail: "(i) the capitals' box stands in the middle of the lit flat face
where a tail on that line would leave 2 clear rows of the face under it; (ii) where it would not, the line is the
highest that leaves a tail exactly 2 clear rows ... THE FACE: a row counts as the lit flat face when its light is
within 4 of the face's own".

Five steps, from the repo's root (S = node tests/world/kit/stills.mjs --source --text 150, M = boss_bar/bar_runner_escaping;
each drawing twice, with its words and with --wordless into the folder of the same name with _bare):

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_escape.py lay
  $S --out out/work/esc/now $M;  $S --lay out/work/esc/lay_tall.json --out out/work/esc/tall $M
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_escape.py line
  $S --lay out/work/esc/lay_line.json --out out/work/esc/line $M
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_escape.py sheet <main, short sha>

`lay` writes the trial of the strip at the register's `words_tall` times its word, the word on the strip's middle
(`tall`); `line` measures those stills and writes the trial with the word on the line of the lead's rule of 6:41 AM
(`line`: (i) the capital's box on the middle of the lit flat face where a tail there leaves 2 clear rows under it,
(ii) else the highest line that leaves the tail 2 clear rows), on whole units of the layout as the painter lays a
word. The sheet sets the moment as it stands beside `line`.

WHAT IS THE GAME'S AND WHAT IS THE SHEET'S. Both strips are PAINTED BY THE GAME'S OWN COMPOSER AND PAINTER from
the source: `now` is the moment boss_bar/bar_runner_escaping as the carried layouts hold it; `tall` is the same
moment through the stills tool's trial (`--lay`: the layout's own elements with the strip's box made taller, its
top edge kept, and the word's box and the two chevrons moved to the strip's new middle): the tool's trial, NOT a
moment of the game. No layout is written and nothing of src/ is touched.

THE ONE FIGURE OF THIS SHEET IS THE KIT'S NAMED ONE, RULED Dec 6, 2026, 7:21 AM MT: TALL, the strip's height as a
multiple of its word's size (the layout's `size` of the element `Escaping`), read from the register's row. The carried layouts lay it at 1.47, 1.54, 1.5 and 1.375 times
(47 of 32, 40 of 26, 24 of 16, 22 of 16). Everything else is read: the boxes from the layouts, the px a unit from
the stills' own widths, the face and the letters from the stills.

WHAT IS MEASURED, a window and a Text size a row, before the sheet is written: THE FACE, the rows of the strip
without its word whose light, in the columns between the first chevron and the word, is within FACE levels of the
light at the strip's middle (the lead's reading); THE LETTERS, the px where the still with the word differs from
the one without by more than INK levels and is the lighter (tests/world/kit/lay_measure.mjs, INK and `inkOf`:
the letters' own px, not their shadow): the capital's rows are those of the first letter, the tail's end is the
lowest row of the letters; and the clear rows of the face over the
capital and under the tail (a figure under 0 is a letter standing past the face). IT PROVES that the two strips
differ: the px of the two cuts that differ are counted (the taller cut against the same rows of the still as it
stands), and an equal pair writes no sheet. Reads no clock and no random number.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/esc'
PROOF = HERE / 'proof'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
LAYOUTS = ROOT / 'src/ui/layouts/boss_bar'
MOMENT = 'bar_runner_escaping'
PLATE = 'bar.escape.track'
WORD = 'Escaping'
WINDOWS = [('wide', 'computer', 'the computer'), ('ipad', 'ipad', 'the iPad'), ('phoneUpright', 'upright_phone', 'the upright phone'), ('phoneSideways', 'sideways_phone', 'the sideways phone')]
TEXTS = [('', 'Text 100'), ('_t150', 'Text 150')]
REGISTER = ROOT / 'public/assets/ui/kit/register.json'
# The strip's height, times the size of its word: the kit's named figure (pipeline/art/ui_kit.mjs, WORDS_TALL; the
# lead's YES of Dec 6, 2026, 7:21 AM MT), read from the register's row and typed nowhere here.
TALL = json.loads(REGISTER.read_text())['parts'][PLATE]['words_tall']
CLEAR = 2                   # the lead's, Dec 6, 2026, 6:41 AM MT: "2 clear rows of the face under it"; 7:21 AM: over the capital as well
FACE = 4                    # the lead's, the same mail: "within 4 of the face's own"
INK = 24                    # tests/world/kit/lay_measure.mjs, INK: where a letter stands
ROOM = 12                   # px of the still shown about the strip on the sheet
WIDE = 900                  # px across of a cut on the sheet; a strip narrower is shown larger by whole times


def font(size):
    return ImageFont.truetype(str(FONT), size)


def elements(family, text):
    return json.loads((LAYOUTS / f'{MOMENT}_{family}{text}.json').read_text())['elements']


def taller(els, lower=0):
    """The layout's elements with the strip TALL times its word's size high, its top kept; the chevrons on its
    middle; the word's box the strip's own, set `lower` units of the layout down (0: on the strip's middle)."""
    plate = next(e for e in els if e.get('part') == PLATE)
    word = next(e for e in els if e.get('name') == WORD)
    top, high = plate['box'][1], TALL * word['size']
    out = []
    for e in els:
        e = dict(e)
        if e.get("part") == PLATE:
            e['box'] = [e['box'][0], top, e['box'][2], high]
        elif e.get('name') == WORD:
            e['box'] = [e['box'][0], top + lower, e['box'][2], high]
        elif 'chevrons' in e.get('name', '') and WORD in e.get('name', ''):
            e['box'] = [e['box'][0], top + (high - e['box'][3]) / 2, e['box'][2], e['box'][3]]
        out.append(e)
    return out


def read(which, window, family, text, els):
    """The strip's rows in one pair of stills: the face, the capital, the tail's end, the clear rows."""
    a = np.asarray(Image.open(WORK / which / 'boss_bar' / f'{MOMENT}_{window}{text}.png').convert('RGB')).astype(int)
    b = np.asarray(Image.open(WORK / f'{which}_bare' / 'boss_bar' / f'{MOMENT}_{window}{text}.png').convert('RGB')).astype(int)
    unit = a.shape[1] / next(e for e in els if e.get('bleed'))['box'][2]
    plate = next(e for e in els if e.get('part') == PLATE)['box']
    word = next(e for e in els if e.get('name') == WORD)['box']
    chev = next(e for e in els if 'chevrons before' in e.get('name', ''))['box']
    x0, y0, x1, y1 = (int(round(v * unit)) for v in (plate[0], plate[1], plate[0] + plate[2], plate[1] + plate[3]))
    over = a[y0:y1, x0:x1] - b[y0:y1, x0:x1]
    ink = (np.abs(over).max(axis=2) > INK) & (over.sum(axis=2) > 0)      # the letters' own px: lighter than the strip (their shadow is not a letter)
    cols = ink.any(axis=0)
    inked, lettered = np.where(cols)[0], np.where(ink.any(axis=1))[0]
    # The face as the test reads it (tests/world/kit/lay_measure.mjs, tailRoom): under the letters' own columns, the
    # rows about the letters' middle row whose light is within FACE of that row's.
    light = b[y0:y1, x0 + int(inked.min()):x0 + int(inked.max()) + 1].mean(axis=(1, 2))
    mid = int(round((int(lettered.min()) + int(lettered.max())) / 2))
    lo = hi = mid
    while lo > 0 and abs(light[lo - 1] - light[mid]) <= FACE:
        lo -= 1
    while hi < len(light) - 1 and abs(light[hi + 1] - light[mid]) <= FACE:
        hi += 1
    first = int(np.argmax(cols))
    end = first
    while cols[end]:
        end += 1
    cap = np.where(ink[:, first:end].any(axis=1))[0]
    rows = np.where(ink.any(axis=1))[0]
    return {'box': (x0, y0, x1, y1), 'high': y1 - y0, 'face': (lo, hi), 'cap': (int(cap.min()), int(cap.max())), 'tail': int(rows.max()),
            'over': int(cap.min()) - lo, 'under': hi - int(rows.max()), 'still': a, 'unit': unit}


def rule_line(r):
    """THE LEAD'S RULE OF 6:41 AM, the px the word goes down from where a measured still `r` has it: (i) the
    capital's box on the middle of the lit flat face where a tail on that line leaves CLEAR rows of the face under
    it; (ii) where it would not, the highest line that leaves the tail exactly CLEAR rows."""
    face, cap = r['face'][1] - r['face'][0] + 1, r['cap'][1] - r['cap'][0] + 1
    middle = r['face'][0] + (face - cap) // 2 - r['cap'][0]
    return middle if r['under'] - middle >= CLEAR else r['under'] - CLEAR


def cut(r, box):
    x0, y0, x1, y1 = box
    im = Image.fromarray(r['still'][y0 - ROOM:y1 + ROOM, x0 - ROOM:x1 + ROOM].astype('uint8'))
    times = max(1, WIDE // im.width)
    return im.resize((im.width * times, im.height * times), Image.NEAREST), times


def main(argv):
    if argv[0] == 'lay':
        WORK.mkdir(parents=True, exist_ok=True)
        lay = {f'{MOMENT}_{family}{text}': taller(elements(family, text)) for _, family, _ in WINDOWS for text, _ in TEXTS}
        (WORK / 'lay_tall.json').write_text(json.dumps(lay))
        for key, els in lay.items():
            print(key, next(e for e in els if e.get('part') == PLATE)['box'])
        return
    if argv[0] == 'line':
        # The second pass: the word set on the rule's line, by what the stills of the first pass (`tall`) measure.
        lay = {}
        for window, family, called in WINDOWS:
            for text, text_called in TEXTS:
                els = elements(family, text)
                r = read('tall', window, family, text, taller(els))
                down = rule_line(r)
                # MEASURED on the first try of this pass (Dec 6, 2026, 7:28 AM MT): the painter lays a word on whole
                # units of the layout (3.5 units asked on the iPad moved the letters 8 px, 2.667 on the phones 9 px),
                # so the line is the lowest whole unit that is not under the rule's.
                units = int(down // r['unit'])
                lay[f'{MOMENT}_{family}{text}'] = taller(els, units)
                print(f'{called}, {text_called}: on the strip\'s middle the capital has {r["over"]} clear rows over it and the tail {r["under"]} under it; the rule\'s line is {down} px lower, laid {units} of the layout\'s unit lower ({units * r["unit"]:g} px)')
        (WORK / 'lay_line.json').write_text(json.dumps(lay))
        return
    main_sha = argv[1]
    PAD, GAP, INKC, SOFT = 20, 10, (236, 230, 216), (168, 160, 144)
    f_head, f_small = font(22), font(17)
    rows, differ_all = [], 0
    for window, family, called in WINDOWS:
        for text, text_called in TEXTS:
            els = elements(family, text)
            middle = read('tall', window, family, text, taller(els))
            now, tall = read('now', window, family, text, els), read('line', window, family, text, taller(els))
            down = tall['cap'][0] - middle['cap'][0]      # measured: the rows the letters stand under the strip's middle
            if min(tall['over'], tall['under']) < CLEAR:
                raise SystemExit(f'{called}, {text_called}: on the rule\'s line the capital has {tall["over"]} clear rows over it and the tail {tall["under"]} under it, fewer than {CLEAR}; no sheet is written')
            a, times = cut(now, tall['box'])       # the still as it stands, over the rows the taller strip takes
            b, _ = cut(tall, tall['box'])
            d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(axis=2)
            differ = int((d > 0).sum()) // (times * times)
            if differ == 0:
                raise SystemExit(f'{called}, {text_called}: the two strips are the same px for px; no sheet is written')
            differ_all += differ
            word = next(e for e in els if e.get('name') == WORD)
            says = [f'{called}, {text_called} (the word at {word["size"]}, one size at every Text size): {differ:,} px of the cut differ.',
                    f'AS IT STANDS, {now["high"]} px high: the face rows {now["face"][0]} to {now["face"][1]} ({now["face"][1] - now["face"][0] + 1}); the capital rows {now["cap"][0]} to {now["cap"][1]}, the tail to row {now["tail"]}; clear over the capital {now["over"]}, under the tail {now["under"]}.',
                    f'AT {TALL} TIMES ITS WORD, {tall["high"]} px high, the word {down} px under the strip\'s middle: the face rows {tall["face"][0]} to {tall["face"][1]} ({tall["face"][1] - tall["face"][0] + 1}); the capital rows {tall["cap"][0]} to {tall["cap"][1]}, the tail to row {tall["tail"]}; clear over the capital {tall["over"]}, under the tail {tall["under"]}.']
            for line in says:
                print('MEASURED', line)
            rows.append((says, a, b, times, now, tall))
    width = PAD * 3 + max(max(r[1].width, r[2].width) for r in rows) * 2
    height = PAD + 34 + 26 * 3 + sum(26 * 3 + 24 + max(r[1].height, r[2].height) + GAP * 2 for r in rows) + 28 * 4 + PAD
    sheet = Image.new('RGB', (width, height), (22, 21, 20))
    draw = ImageDraw.Draw(sheet)
    y = PAD
    draw.text((PAD, y), f'Dusk Knight: the gate clock\'s strip with its word "{WORD}", as it stands and at {TALL} times its word. NOT APPROVED: a working picture.', font=f_head, fill=INKC)
    y += 34
    for line in (f'RULED 7:21 AM: the strip {TALL} times its word\'s size high (the register\'s `words_tall` on the row {PLATE}), its top edge kept; the word on the line of the 6:41 rule. Rows are counted from the strip\'s top edge, px of the still.',
                 f'The face, as the test reads it: under the letters\' own columns, the rows whose light is within {FACE} of the light at the letters\' middle row. The letters: where the worded still is lighter than the wordless by more than {INK} levels.',
                 f'The lead\'s rule: {CLEAR} clear rows of the face under a tail (6:41 AM) and over the capital (7:21 AM). A figure under 0 is a letter standing past the face. Cuts are shown px for px, or larger by whole times where said.'):
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += 26
    for says, a, b, times, now, tall in rows:
        for i, line in enumerate(says):
            draw.text((PAD, y), line, font=f_small, fill=INKC if i == 0 else SOFT)
            y += 26
        col = (width - PAD * 3) // 2
        for i, word in enumerate((f'as it stands{"" if times == 1 else f", each px {times} by {times}"}', f'the strip at {TALL} times its word, the word on the rule\'s line{"" if times == 1 else f", each px {times} by {times}"}')):
            draw.text((PAD + i * (col + PAD), y), word, font=f_small, fill=SOFT)
        y += 24
        sheet.paste(a, (PAD, y))
        sheet.paste(b, (PAD * 2 + col, y))
        y += max(a.height, b.height) + GAP * 2
    foot = [f'The moment: boss_bar/{MOMENT}, the game\'s own page served from the source, main {main_sha}. "As it stands" is the carried layout; the other is the stills tool\'s trial (--lay), NOT a moment of the game.',
            f'MEASURED by this script before the sheet was written: the two strips differ in every one of the {len(rows)} rows, {differ_all:,} px of the cuts together.',
            'No layout is written and nothing of src/ is touched: the composer\'s rule that lays it is the third screens helper\'s.',
            'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.']
    for line in foot:
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += 28
    out = PROOF / f'Dusk Knight - the gate clock strip Escaping as it stands and at twice its word on the rule line, the four windows at Text 100 and 150, not approved, main {main_sha} - {width}x{height}.png'
    sheet.save(out, optimize=True)
    print('WROTE', out.relative_to(ROOT), out.stat().st_size, 'B')


if __name__ == '__main__':
    main(sys.argv[1:])
