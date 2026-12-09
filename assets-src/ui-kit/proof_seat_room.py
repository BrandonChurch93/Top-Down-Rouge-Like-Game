#!/usr/bin/env python3
"""LEVEL SELECT ON ITS SEATED PLATE, THE SIDEWAYS PHONE: BEFORE BESIDE AFTER AT TRUE SIZE, FOR THE LEAD'S LOOK (the sheet (5)).

The lead's order of Dec 8, 2026, 12:12 AM MT: "one sheet, before beside after at true size: the two cases and the
three others that move most"; 12:16 AM: "the three others that move most taken from his measure: yes"; 1:54 AM:
"THE SHEET YOU HAND IN IS DRAWN FROM THE THIRD HELPERS NEXT SHA".

THE TWO CASES: main_menu/early_locked (the word on button.gold) and main_menu/second_tab (the greyed plate), the
phone held sideways, Text 100. THE THREE OTHERS: this script READS every carried file of the Main Menu for the
sideways phone that is no trial (`not_approved`) and bears the word (the element whose `text_key` is KEY), at every
Text size it is carried at, MEASURES on the stills how far the word's ink moves, and takes the three that move most,
one of a kind (a plate at a Text size) and none of a kind of the two cases. The whole list is written on the sheet.

TWO STATES of each, the carried moment drawn by the game's own composer and painter, with its words and with none:
  (1) BEFORE: the source of the after's head with src/ui/seat.ts and src/ui/paint.ts as main holds them.
  (2) AFTER: the source of the third screens helper's head as it stands.

  git checkout --detach <the helper's sha>
  node tests/world/kit/stills.mjs --source --windows phoneSideways --text 125,150 --out out/work/seat5/after/words <screen>/<moment> ...
  node tests/world/kit/stills.mjs --source --wordless --windows phoneSideways --text 125,150 --out out/work/seat5/after/bare <screen>/<moment> ...
  git checkout <main> -- src/ui/seat.ts src/ui/paint.ts            (the same two commands with before/ for after/)
  git checkout <the helper's sha> -- src/ui/seat.ts src/ui/paint.ts ; git checkout <the kit's branch>
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_seat_room.py "<before, in words>" "<after, in words>" "<both, short, for the file's name>"

NO SIZE OF THE GAME IS TYPED: a plate's box is the carried file's, the px a unit the rules' (src/data/ui/rules.json).
The ink of a word, its shade with it, is what differs between the still with its words and the same still with none. IT PROVES BEFORE IT
WRITES, for every row shown: the two stills differ, they differ on the plate that is shown, and the word's ink has
moved; it says by how many px. Nothing is drawn over a still. Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/seat5'
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
SCREEN = 'main_menu'
FAMILY, WINDOW = 'sideways_phone', 'phoneSideways'      # the carried files' word for the window, and config/showcase.json's
KEY = 'menu.main.level_select'                          # the word's key in the carried files (src/data/strings)
CASES = [('early_locked', 100), ('second_tab', 100)]    # the lead's order of 12:12 AM: the gold plate and the greyed one
OTHERS = 3                                              # "the three others that move most"
LAYOUTS = ROOT / 'src/ui/layouts' / SCREEN
SEEN = 40          # levels of 255 over which a px is counted as plainly other (MINE, the sheet's alone: the sheets' before it)
WORD_SEEN = 8      # levels of 255 over which a px is counted as a word's ink, its shade with it (MINE, the sheet's alone: at SEEN the pale word of button.second2 loses a px or three of an end on one ground and not on another)
MARGIN = 24        # px of the still shown about the plate at true size (MINE, the sheet's alone)
LARGE = 5          # times a px is drawn in the large cut (MINE, the sheet's alone)
END = 110          # px of the plate's right end shown in the large cut (MINE, the sheet's alone)
END_OUT = 6        # px of the still past the plate's end in the large cut (MINE, the sheet's alone)
ROWS_OUT = 10      # px over and under the word's ink in the large cut (MINE, the sheet's alone)


def plate_of(elements):
    """The element that holds the word: (its part, its box from the page's corner in the layout's units)."""
    found = []

    def walk(el, ox, oy, holder):
        b = el.get('box', [0, 0, 0, 0])
        x, y = ox + b[0], oy + b[1]
        if el.get('text_key') == KEY and holder: found.append(holder)
        here = (el['part'], x, y, b[2], b[3]) if 'part' in el else holder
        for child in el.get('children', []): walk(child, x, y, here)
    for el in elements: walk(el, 0, 0, None)
    return found


def looks():
    """Every carried file of the screen for the window that is no trial and bears the word: (moment, Text size, file)."""
    out = []
    for f in sorted(LAYOUTS.glob(f'*_{FAMILY}*.json')):
        if 'not_approved' in f.name: continue
        stem, _, tail = f.stem.partition(f'_{FAMILY}')
        if tail not in ('', '_t125', '_t150'): continue
        if plate_of(json.loads(f.read_text()).get('elements', [])): out.append((stem, int(tail[2:]) if tail else 100, f))
    return out


def still(state, kind, moment, text):
    return Image.open(WORK / state / kind / SCREEN / f'{moment}_{WINDOW}{"" if text == 100 else f"_t{text}"}.png').convert('RGB')


def runs(mask):
    """The ink of a plate as its lines, the top one first: for each, (first row, last row, first column, last column)."""
    rows = np.flatnonzero(mask.any(axis=1))
    out, start = [], None
    for i, r in enumerate(rows):
        if start is None: start = r
        if i + 1 == len(rows) or rows[i + 1] != r + 1:
            cols = np.flatnonzero(mask[start:r + 1].any(axis=0))
            out.append((int(start), int(r), int(cols[0]), int(cols[-1])))
            start = None
    return out


def differ(a, b):
    return np.abs(np.asarray(a).astype(np.int16) - np.asarray(b).astype(np.int16)).max(axis=2)


def measured(moment, text, file):
    scale = RULES['shapes'][FAMILY]['px_per_pt']
    plates = plate_of(json.loads(file.read_text())['elements'])
    if len(plates) != 1: raise SystemExit(f'{moment}, Text {text}: {len(plates)} plates bear the word: no sheet')
    part, x, y, w, h = plates[0]
    box = [round(v * scale) for v in (x, y, x + w, y + h)]
    words = {s: still(s, 'words', moment, text) for s in ('before', 'after')}
    bare = {s: still(s, 'bare', moment, text) for s in ('before', 'after')}
    if len({im.size for im in list(words.values()) + list(bare.values())}) != 1: raise SystemExit(f'{moment}, Text {text}: the stills are of more than one size: no sheet')
    ink = {}
    for s in words:
        lines = runs(differ(words[s], bare[s])[box[1]:box[3], box[0]:box[2]] > WORD_SEEN)
        if not lines: raise SystemExit(f'{moment}, Text {text}, {s}: no ink is found on the plate: no sheet')
        word = lines[0]
        under = lines[1:] and (lines[1][0], lines[-1][1], min(l[2] for l in lines[1:]), max(l[3] for l in lines[1:]))
        ink[s] = {'word': (box[0] + word[2], box[0] + word[3], box[1] + word[0], box[1] + word[1]), 'under': under and (box[0] + under[2], box[0] + under[3], box[1] + under[0], box[1] + under[1])}
    d = differ(words['before'], words['after'])
    on_plate = d[box[1]:box[3], box[0]:box[2]]
    mid = lambda s, line: (ink[s][line][0] + ink[s][line][1]) / 2
    return {'moment': moment, 'text': text, 'part': part, 'box': box, 'words': words, 'ink': ink,
            'move': mid('after', 'word') - mid('before', 'word'),
            'move_under': (mid('after', 'under') - mid('before', 'under')) if ink['before']['under'] and ink['after']['under'] else None,
            'differ': int((d > 0).sum()), 'differ_plate': int((on_plate > 0).sum()), 'plain_plate': int((on_plate > SEEN).sum()), 'most': int(d.max())}


def told(m):
    b, a = m['ink']['before'], m['ink']['after']
    side = lambda v: 'does not move' if v == 0 else f'{abs(v):g} px {"left" if v < 0 else "right"}'
    line = f'{SCREEN}/{m["moment"]}, Text {m["text"]}, {m["part"]}: the word\'s ink x{b["word"][0]}..{b["word"][1]} before, x{a["word"][0]}..{a["word"][1]} after: {side(m["move"])}'
    if m['move_under'] is not None: line += f'; the line under it x{b["under"][0]}..{b["under"][1]} before, x{a["under"][0]}..{a["under"][1]} after: {side(m["move_under"])}'
    return line + f'; the plate ends at x{m["box"][2]}'


def main(before, after, short):
    all_looks = [measured(*look) for look in looks()]
    by = {(m['moment'], m['text']): m for m in all_looks}
    cases = []
    for c in CASES:
        if c not in by: raise SystemExit(f'{c}: no carried file bears the word: no sheet')
        cases.append(by[c])
    kinds = {(m['part'], m['text']) for m in cases}
    others = []
    for m in sorted(all_looks, key=lambda m: (-abs(m['move']), m['text'], m['moment'])):
        kind = (m['part'], m['text'])
        if kind in kinds or len(others) == OTHERS: continue
        kinds.add(kind); others.append(m)
    shown = cases + others
    for m in shown:
        name = f'{m["moment"]}, Text {m["text"]}'
        if not m['differ']: raise SystemExit(f'{name}: the two stills are EQUAL: no sheet')
        if not m['plain_plate']: raise SystemExit(f'{name}: the two stills do not differ by more than {SEEN} levels on the plate shown: no sheet')
        if m['move'] == 0: raise SystemExit(f'{name}: the word\'s ink has not moved: no sheet')
    for m in all_looks: print(('SHOWN  ' if m in shown else '       ') + told(m) + f'; the stills differ in {m["differ"]:,} px, {m["differ"] - m["differ_plate"]:,} outside the plate\'s box')

    f_title, f_text, f_small = font(34), font(22), font(20)
    gap = 24
    true_w = max(m['box'][2] - m['box'][0] for m in shown) + 2 * MARGIN
    large_w = (END + END_OUT) * LARGE
    width = 2 * true_w + 2 * large_w + 3 * gap + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            t = (line + ' ' + w).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = w
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped('LEVEL SELECT ON ITS SEATED PLATE, THE PHONE HELD SIDEWAYS: BEFORE BESIDE AFTER AT TRUE SIZE, AND THE WORD\'S END BESIDE THE RIVET ENLARGED. NOT APPROVED: working pictures, the lead\'s look owed.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Each row a carried moment of the Main Menu, drawn by the game\'s own composer and painter in the window 2556 x 1179. (1) BEFORE: {before}. (2) AFTER: {after}. The first two rows are the two cases of the order; the other {len(others)} are those of the {len(all_looks)} carried looks whose word moves most, one of a kind (a plate at a Text size), none of a kind of the two cases. Nothing is drawn over a still.', f_text)]
    lines += [(l, f_text, INK) for l in wrapped(f'MEASURED by the script before it wrote: in every row the two stills differ, they differ by more than {SEEN} levels of 255 on the plate that is shown, and the word\'s ink has moved. The ink of a word, its shade with it, is what differs by more than {WORD_SEEN} levels between the still with its words and the same still with none; its ends are told to a whole px, so a move to half a px.', f_text)]
    lines += [(l, f_text, INK) for l in wrapped(f'EVERY LOOK MEASURED, the {len(shown)} shown marked:', f_text)]
    for m in all_looks: lines += [(l, f_small, INK if m in shown else SOFT) for l in wrapped(('SHOWN: ' if m in shown else '') + told(m) + '.', f_small)]
    foot = wrapped(STATUS, f_small)
    step = lambda f: 48 if f is f_title else 30 if f is f_text else 27
    height = PAD + sum(step(f) for _, f, _ in lines) + 16
    cuts = []
    for m in shown:
        b = m['box']
        rows = [m['ink'][s]['word'] for s in ('before', 'after')]
        top, foot_row = min(r[2] for r in rows) - ROWS_OUT, max(r[3] for r in rows) + ROWS_OUT + 1
        true = (b[0] - MARGIN, b[1] - MARGIN, b[2] + MARGIN, b[3] + MARGIN)
        large = (b[2] - END, top, b[2] + END_OUT, foot_row)
        cuts.append((true, large))
        height += 30 + max(true[3] - true[1], (large[3] - large[1]) * LARGE) + 26
    height += len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += step(f)
    y += 16
    for m, (true, large) in zip(shown, cuts):
        which = 'A CASE OF THE ORDER' if m in cases else 'OF THOSE THAT MOVE MOST'
        dr.text((PAD, y), f'{which}: {SCREEN}/{m["moment"]}, Text {m["text"]}, {m["part"]}. (1) before, (2) after, at true size; the plate\'s right end, (1), (2), at {LARGE * 100} percent.', font=f_small, fill=INK)
        y += 30
        x = PAD
        for s in ('before', 'after'):
            pic = m['words'][s].crop(true)
            sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
            x += true_w + gap
        for s in ('before', 'after'):
            pic = m['words'][s].crop(large)
            pic = pic.resize((pic.width * LARGE, pic.height * LARGE), Image.NEAREST)
            sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
            x += large_w + gap
        y += max(true[3] - true[1], (large[3] - large[1]) * LARGE) + 26
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - LEVEL SELECT on its seated plate on the sideways phone, before beside after at true size and the word\'s end at {LARGE * 100} percent, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) == 4: main(sys.argv[1], sys.argv[2], sys.argv[3])
    else: raise SystemExit(__doc__)
