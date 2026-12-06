#!/usr/bin/env python3
"""THE BOSS'S NAME PLATE, AS IT STANDS AND AS THE TALL PLATE THE PACK SHIPS: A SHEET FOR THE LEAD'S WORD (KIT 69;
the lead's rows of Dec 6, 2026, 8:38 AM MT: "the five boss name plates ... too short for their words ... the plates
too low get a taller face; the word's size does not shrink ... with the name plate's bar and the bar under it moved
as one piece so nothing else of the top of a ride shifts", and of 8:45 AM MT: "plate.boss_name.tall (lit face 112
rows of 195, no take) is the first thing to try for the five name plates: show it on a sheet in the four windows
over a boss's bar before it is wired, with what it does to the bar under it").

Steps, from the repo's root (S = node tests/world/kit/stills.mjs --source --text 150, M = the five moments below;
each drawing twice, with its words and with --wordless into the folder of the same name with _bare):

  $S --out out/work/tallp/now $M
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_tall.py lay
  $S --lay out/work/tallp/lay_tall.json --out out/work/tallp/tall $M
  (in a THROWAWAY second tree of the same commit, never committed: `python3 tests/ui/fit/part-edges.py`, which
   gives the composer's table src/ui/part-edges.json the tall plate's row from the pack's picture; that row's
   `flat` set to the face this script reads, said by `lay`; the plate's name added to src/ui/tail-plates.json)
  $S --lay out/work/tallp/lay_tall.json --out out/work/tallp/table $M      (in that tree; the stills copied here)
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_tall.py sheet "<the head the stills were made on, in words>"

THE NAME'S LINE ON THE SHEET IS THE COMPOSER'S OWN. On T52's joined head the composer sets a one-line word that
stands alone in the middle of a plate by its capitals and lifts it for a tail by the plate's face rows in its
table (src/ui/strip-words.ts, capsOnPlates and faceRows); the tall plate is no row of that table, so in this tree
no lift comes (`tall`: MEASURED, the tail's room stands 1 or 2 rows past the face in every one-line cell). The
sheet therefore shows the stills of the throwaway tree, where the table has the row: what the composer of T52
does with the tall plate the day its table knows it. `line`, `line2` and `mend` are this script's earlier trials
of a line laid by the trial file itself (the name's box moved by half and quarter units); the sheet does not use
them, and they stay as the record of why: a word off its plate's middle loses the composer's mark and is laid by
its line's box, some px off, and on the upright phone no box on a quarter unit reaches the rule's line.

WHAT IS THE GAME'S AND WHAT IS THE SHEET'S. Both are PAINTED BY THE GAME'S OWN COMPOSER AND PAINTER from the
source. `now` is the moment as the carried layouts hold it. `tall` and `line` are the same moment through the
stills tool's trial (`--lay`): the element `boss name plate` drawn as the part plate.boss_name.tall and made as
high as its name asks (below), ITS TOP EDGE KEPT; every element that stands under the plate inside the boss bar's
columns (the boss's bar, and where the moment has them the gate's tile, its strip and the strip's word) moved
down by what the plate grew, as one piece; nothing else moved. The tool's trial, NOT a moment of the game. No
layout is written and nothing of src/ is touched.

HOW HIGH. No height is typed. On the stills as they stand the script reads the name's own letters: the rows from
the top of the first line's capital to the foot of the last line's capital (the line the letters stand on) and
the tail under it. A name with no tail is given the room of a tail (the lead's 6:41 AM (iii): "a word with no tail
stands on the same line as a word with one"): the greatest share a tail takes of its capital among the names
measured here. The face must hold those rows and CLEAR rows over and under (6:41 AM under the tail, 7:21 AM over
the capital). The plate's height is then those rows times the picture's height over its own lit flat face, the
face read off the picture as assets-src/ui-kit/faces/inset.py reads the table's rows (the same two functions),
raised to the next half unit of the layout, and never lower than the plate stands today. One thing more is in the
rows asked: the painter lays a word on whole units of the layout (MEASURED, KIT 64), so the face is asked a unit's
px less one more than the letters and their clear rows, and then a whole-unit line with CLEAR rows on both sides
is there whatever the plate's middle is (0 rows more on the computer, 1 on the iPad, 2 on the phones); and SPARE
row more, since the face read on a still comes a row short of the picture's share in places.

`line` measures the trial's stills and lays the name on the whole unit of the layout nearest the line of the 6:41
AM rule ((i) the capitals on the middle of the face where a tail there leaves CLEAR rows under it, (ii) else the
highest line that does) that leaves CLEAR rows over the capital and under the tail's room.

WHAT IS MEASURED before the sheet is written, a moment, a window and a Text size a row: the plate's height, the
face (the rows under the letters' own columns whose light is within FACE of the light at the letters' middle row,
as tests/world/kit/lay_measure.mjs reads it), the capital's rows, the tail, the clear rows over and under, how far
the bar under the plate moved, and that the two cuts differ (a sheet of two states is not written when they do
not). A cell where the tall plate's face has fewer than twice CLEAR rows beside the name and a tail's room stops
the script: that is the plate's. A cell where the rows are there and the composer's line leaves fewer than CLEAR
on a side is SAID on the sheet's foot: that is the line's.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE / 'faces'))
from inset import flat_face, rows_light  # noqa: E402  (the table's own reader of a picture's face)

WORK = ROOT / 'out/work/tallp'
PROOF = HERE / 'proof'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
LAYOUTS = ROOT / 'src/ui/layouts/boss_bar'
MOMENTS = ['bar_giant', 'bar_runner_escaping', 'bar_twin', 'bar_dread', 'bar_level_clear']     # the five names
SHOWN = MOMENTS[:2]         # the cuts on the sheet: a name on two lines, and the bar with the gate's strip under it; the other three are measured and said
PLATE, TALL_PLATE = 'plate.boss_name', 'plate.boss_name.tall'
PLATE_NAME, WORD, BAR = 'boss name plate', 'boss name', 'boss health bar'
WINDOWS = [('wide', 'computer', 'the computer'), ('ipad', 'ipad', 'the iPad'), ('phoneUpright', 'upright_phone', 'the upright phone'), ('phoneSideways', 'sideways_phone', 'the sideways phone')]
TEXTS = [('', 'Text 100'), ('_t150', 'Text 150')]
REGISTER = json.loads((ROOT / 'public/assets/ui/kit/register.json').read_text())['parts']
CLEAR = 2                   # the lead's, Dec 6, 2026, 6:41 AM MT: "2 clear rows of the face under it"; 7:21 AM: over the capital as well
FACE = 4                    # the lead's, the same mail: "within 4 of the face's own"
INK = 24                    # tests/world/kit/lay_measure.mjs, INK: where a letter stands
ROOM = 28                   # px of the still shown about the piece on the sheet
HALF = 2                    # the layouts lay a box on half units
SPARE = 1                   # a row of the face for the still's own rounding: the face read on a still is a row less than the picture's share of the plate's px in places (MEASURED in this trial: the upright phone, the name on two lines)
QUARTER = 4                 # a box's top and height on half units set its middle on quarter units
REACH = 8                   # units of the layout a line is looked for about the plate's middle


def font(size):
    return ImageFont.truetype(str(FONT), size)


def elements(moment, family, text):
    return json.loads((LAYOUTS / f'{moment}_{family}{text}.json').read_text())['elements']


def named(els, name):
    return next(e for e in els if e.get('name') == name)


def face_share():
    """The tall picture's lit flat face as a share of its height, read off the picture itself."""
    part = REGISTER[TALL_PLATE]
    light = rows_light(str(ROOT / 'public/assets/ui' / part['file']), part['caps'])
    first, last, _ = flat_face(light)
    return (last - first + 1) / len(light), int(first), int(last), len(light)


def under_plate(els):
    """The elements that hang under the plate: inside the boss bar's columns, their top at the plate's foot or lower."""
    plate, bar = named(els, PLATE_NAME)['box'], named(els, BAR)['box']
    foot = plate[1] + plate[3]
    return [e['name'] for e in els if e.get('box') and e['name'] not in (PLATE_NAME, WORD) and e['box'][1] >= foot - 0.01
            and e['box'][0] >= bar[0] - 0.01 and e['box'][0] + e['box'][2] <= bar[0] + bar[2] + 0.01]


def taller(els, high, lower=0, shorter=0):
    """The layout's elements with the plate the tall part and `high` units high, its top kept; the name's box the
    plate's rows set `lower` units down and made `shorter` units less high (its middle then stands lower by
    `lower` less half of `shorter`); what hangs under the plate moved down by what it grew."""
    plate = named(els, PLATE_NAME)['box']
    grew, hang = high - plate[3], set(under_plate(els))
    out = []
    for e in els:
        e = dict(e)
        if e.get('name') == PLATE_NAME:
            e['part'], e['box'] = TALL_PLATE, [plate[0], plate[1], plate[2], high]
        elif e.get('name') == WORD:
            e['box'] = [e['box'][0], plate[1] + lower, e['box'][2], high - shorter]
        elif e.get('name') in hang:
            e['box'] = [e['box'][0], e['box'][1] + grew, e['box'][2], e['box'][3]]
        out.append(e)
    return out


def read(which, moment, window, text, els):
    """The plate's rows in one pair of stills: the face, the first capital, the line the letters stand on, the tail."""
    a = np.asarray(Image.open(WORK / which / 'boss_bar' / f'{moment}_{window}{text}.png').convert('RGB')).astype(int)
    b = np.asarray(Image.open(WORK / f'{which}_bare' / 'boss_bar' / f'{moment}_{window}{text}.png').convert('RGB')).astype(int)
    unit = a.shape[1] / next(e for e in els if e.get('bleed'))['box'][2]
    plate, word = named(els, PLATE_NAME)['box'], named(els, WORD)['box']
    x0, x1 = (int(round(v * unit)) for v in (min(plate[0], word[0]), max(plate[0] + plate[2], word[0] + word[2])))
    y0, y1 = (int(round(v * unit)) for v in (min(plate[1], word[1]), max(plate[1] + plate[3], word[1] + word[3])))
    over = a[y0:y1, x0:x1] - b[y0:y1, x0:x1]
    ink = (np.abs(over).max(axis=2) > INK) & (over.sum(axis=2) > 0)      # the letters' own px: lighter than the plate (their shadow is not a letter)
    rows = np.where(ink.any(axis=1))[0]
    lines, start = [], int(rows[0])
    for r, nxt in zip(rows, list(rows[1:]) + [None]):
        if nxt is None or nxt != r + 1:
            lines.append((start, int(r)))
            start = None if nxt is None else int(nxt)
    caps = []
    for top, end in lines:                 # a line's capital: its first letter, the first run of inked columns
        cols = ink[top:end + 1].any(axis=0)
        first = int(np.argmax(cols))
        last = first
        while last < len(cols) and cols[last]:
            last += 1
        own = np.where(ink[top:end + 1, first:last].any(axis=1))[0]
        caps.append((top + int(own.min()), top + int(own.max())))
    inked = np.where(ink.any(axis=0))[0]
    light = b[y0:y1, x0 + int(inked.min()):x0 + int(inked.max()) + 1].mean(axis=(1, 2))
    mid = int(round((int(rows.min()) + int(rows.max())) / 2))
    lo = hi = mid
    while lo > 0 and abs(light[lo - 1] - light[mid]) <= FACE:
        lo -= 1
    while hi < len(light) - 1 and abs(light[hi + 1] - light[mid]) <= FACE:
        hi += 1
    top_plate = int(round(plate[1] * unit)) - y0
    return {'y0': y0, 'plate_top': top_plate, 'high': int(round((plate[1] + plate[3]) * unit)) - int(round(plate[1] * unit)),
            'face': (lo, hi), 'cap': caps[0], 'base': caps[-1][1], 'tail': int(rows.max()) - caps[-1][1], 'lines': len(lines),
            'capital': caps[0][1] - caps[0][0] + 1, 'still': a, 'unit': unit}


def clear(r, share):
    """(the rows clear over the first capital, under the tail's room, the room) by the face of the still `r`."""
    room = max(r['tail'], int(round(share * r['capital'])))
    return r['cap'][0] - r['face'][0], r['face'][1] - (r['base'] + room), room


def cells():
    for moment in MOMENTS:
        for window, family, called in WINDOWS:
            for text, text_called in TEXTS:
                yield moment, window, family, called, text, text_called, elements(moment, family, text)


def tail_share():
    """The greatest share a tail takes of its capital among the names as they stand."""
    return max(r['tail'] / r['capital'] for r in (read('now', m, w, t, els) for m, w, _, _, t, _, els in cells()))


def heights(share):
    """A cell's plate, in units of its layout: high enough for its name by the tall picture's own face."""
    of_face = face_share()[0]
    out = {}
    for moment, window, family, called, text, text_called, els in cells():
        r = read('now', moment, window, text, els)
        # The painter lays a word on whole units of the layout (MEASURED, KIT 64): a face with one row fewer than a
        # unit's px to spare holds a whole-unit line that leaves CLEAR rows on both sides, whatever the middle is.
        need = r['base'] - r['cap'][0] + 1 + max(r['tail'], int(round(share * r['capital']))) + CLEAR * 2 + max(0, int(round(r['unit'])) - 1) + SPARE
        high = math.ceil(need / of_face / r['unit'] * HALF) / HALF
        out[f'{moment}_{family}{text}'] = max(high, named(els, PLATE_NAME)['box'][3])
    return out


def rule_line(r, share):
    """(the px the 6:41 AM rule sets the name lower than the still `r` has it, the whole units of the layout that
    come nearest to it and leave CLEAR rows over the capital and under the tail's room; the higher of two as near)."""
    over, under, _ = clear(r, share)
    middle = r['face'][0] + (r['face'][1] - r['face'][0] + 1 - (r['base'] - r['cap'][0] + 1)) // 2 - r['cap'][0]
    down = middle if under - middle >= CLEAR else under - CLEAR
    unit = int(round(r['unit']))
    fit = [k for k in range(-REACH, REACH + 1) if over + k * unit >= CLEAR and under - k * unit >= CLEAR]
    return down, (min(fit, key=lambda k: (abs(k * unit - down), k)) if fit else int(down / unit))


def cut(still, box):
    x0, y0, x1, y1 = box
    return Image.fromarray(still[max(0, y0 - ROOM):y1 + ROOM, max(0, x0 - ROOM):x1 + ROOM].astype('uint8'))


def main(argv):
    share = tail_share()
    high = heights(share)
    if argv[0] == 'lay':
        of_face, first, last, rows = face_share()
        print(f'the tall picture\'s face: rows {first} to {last} of {rows} ({of_face:.4f} of its height); the greatest tail is {share:.4f} of its capital')
        lay = {}
        for moment, window, family, called, text, text_called, els in cells():
            key = f'{moment}_{family}{text}'
            lay[key] = taller(els, high[key])
            word = named(els, WORD)
            print(key, 'the plate', named(els, PLATE_NAME)['box'][3], 'to', high[key], f'({high[key] / word["size"]:.3f} times its name at {word["size"]})', 'moved with it:', under_plate(els))
        (WORK / 'lay_tall.json').write_text(json.dumps(lay))
        return
    if argv[0] == 'line':
        lay = {}
        for moment, window, family, called, text, text_called, els in cells():
            key = f'{moment}_{family}{text}'
            r = read('tall', moment, window, text, taller(els, high[key]))
            over, under, room = clear(r, share)
            down, units = rule_line(r, share)
            lay[key] = taller(els, high[key], units)
            print(f'{moment}, {called}, {text_called}: on the plate\'s middle {over} clear rows over the capital and {under} under the tail\'s room ({room}); the rule\'s line is {down} px lower, laid {units} units lower ({units * r["unit"]:g} px)')
        (WORK / 'lay_line.json').write_text(json.dumps(lay))
        return
    if argv[0] == 'line2':
        # THE SECOND TRIAL OF THE LINE. On T52's joined head the composer sets a one-line word that stands alone in
        # the middle of a plate by its capitals (src/ui/strip-words.ts, capsOnPlates), and lifts it for a tail by
        # the plate's face as src/ui/part-edges.json tells it; the tall plate is no row of that table, so no lift
        # comes, and a word whose box is NOT on the plate's middle loses the mark and is laid by its line's box,
        # some px off. That offset is read here off the first trial (how far the name moved against how far its
        # box was moved), and the box is set so that the name lands on the rule's line; the sheet measures the
        # stills that come of it and is not written where a cell has fewer than CLEAR rows.
        first = json.loads((WORK / 'lay_line.json').read_text())
        lay, lowered = {}, {}
        for moment, window, family, called, text, text_called, els in cells():
            key = f'{moment}_{family}{text}'
            plate = named(els, PLATE_NAME)['box']
            was = named(first[key], WORD)['box'][1] - plate[1]                  # units the first trial set the box lower
            r0 = read('tall', moment, window, text, taller(els, high[key]))
            r1 = read('line', moment, window, text, taller(els, high[key], was))
            unit = r0['unit']
            off = (r1['y0'] + r1['cap'][0]) - (r0['y0'] + r0['cap'][0]) - was * unit if was else 0.0   # px the name stands off its box's move when it is not on the middle
            over, under, room = clear(r0, share)
            down, _ = rule_line(r0, share)
            best = None
            for quarter in range(-REACH * QUARTER, REACH * QUARTER + 1):
                k = quarter / QUARTER                                           # units the middle of the name's box stands lower
                on_middle = r0['lines'] == 1 and abs(k * unit) <= unit / HALF   # the composer's own test of a word in the middle of its plate
                moved = k * unit + (0 if on_middle or r0['lines'] != 1 else off)
                sure = over + math.floor(moved) >= CLEAR and under - math.ceil(moved) >= CLEAR       # whichever way a part of a px is rounded
                near = over + round(moved) >= CLEAR and under - round(moved) >= CLEAR
                if (sure or near) and (best is None or (not sure, abs(moved - down), abs(k)) < best[0]):
                    best = ((not sure, abs(moved - down), abs(k)), k, moved)
            if best is None:
                raise SystemExit(f'{moment}, {called}, {text_called}: no box on a quarter unit lays the name with {CLEAR} clear rows over and under (over {over}, under {under}, off {off:g})')
            k = best[1]
            lower = math.ceil(k * HALF) / HALF                                  # a box's top on a half unit; a quarter is made by its height
            lay[key] = taller(els, high[key], lower, (lower - k) * HALF)
            lowered[key] = k
            print(f'{moment}, {called}, {text_called}: on the plate\'s middle {over} over and {under} under; the rule\'s line {down} px lower; off the box\'s move by {off:g} px when not on the middle; the box\'s middle laid {k:g} units lower, the name looked for {best[2]:g} px lower{"" if not best[0][0] else " (by the rounding of a part of a px)"}')
        (WORK / 'lay_line2.json').write_text(json.dumps(lay))
        (WORK / 'lay_line2_lowered.json').write_text(json.dumps(lowered))
        return
    if argv[0] == 'mend':
        # THE SECOND TRIAL, MENDED ON ITS OWN STILLS. Where a still of the second trial has fewer than CLEAR rows on
        # a side (the page rounds a part of a px its own way), the box's middle is moved by the quarter units that
        # the still itself asks, the stills are drawn again, and this is run again until it says nothing is moved.
        lay = json.loads((WORK / 'lay_line2.json').read_text())
        lowered = json.loads((WORK / 'lay_line2_lowered.json').read_text())
        moved = 0
        for moment, window, family, called, text, text_called, els in cells():
            key = f'{moment}_{family}{text}'
            r = read('line2', moment, window, text, lay[key])
            over, under, room = clear(r, share)
            if min(over, under) >= CLEAR:
                continue
            if over + under < CLEAR + CLEAR:
                raise SystemExit(f'{moment}, {called}, {text_called}: the face has {over + under} rows beside the name and its tail\'s room, fewer than {CLEAR + CLEAR}: no line holds')
            px = CLEAR - over if over < CLEAR else -(CLEAR - under)             # px lower (or, less than nothing, higher) the still asks
            k = lowered[key] + math.copysign(math.ceil(abs(px) / r['unit'] * QUARTER) / QUARTER, px)
            lower = math.ceil(k * HALF) / HALF
            lay[key], lowered[key], moved = taller(els, high[key], lower, (lower - k) * HALF), k, moved + 1
            print(f'{moment}, {called}, {text_called}: {over} over and {under} under on the still; the box\'s middle now {k:g} units lower')
        (WORK / 'lay_line2.json').write_text(json.dumps(lay))
        (WORK / 'lay_line2_lowered.json').write_text(json.dumps(lowered))
        print(f'{moved} cells moved')
        return
    main_sha = argv[1]
    PAD, GAP, INKC, SOFT = 20, 10, (236, 230, 216), (168, 160, 144)
    f_head, f_small = font(22), font(17)
    rows, differ_all, tallest, said_only, off_line, cells_all = [], 0, 0, [], [], 0
    for moment, window, family, called, text, text_called, els in cells():
        key = f'{moment}_{family}{text}'
        laid = taller(els, high[key])
        now, tall = read('now', moment, window, text, els), read('table', moment, window, text, laid)
        n_over, n_under, n_room = clear(now, share)
        t_over, t_under, t_room = clear(tall, share)
        if t_over + t_under < CLEAR + CLEAR:
            raise SystemExit(f'{moment}, {called}, {text_called}: the tall plate\'s face has {t_over + t_under} rows beside the name and a tail\'s room, fewer than {CLEAR + CLEAR}: too low; no sheet is written')
        cells_all += 1
        if min(t_over, t_under) < CLEAR:
            off_line.append(f'{moment}, {called}, {text_called} ({now["lines"]} line{"" if now["lines"] == 1 else "s"}): {t_over} over, {t_under} under')
        word, plate, bar = named(els, WORD), named(els, PLATE_NAME)['box'], named(els, BAR)['box']
        tallest = max(tallest, high[key] / word['size'] / now['lines'])
        hang = [named(laid, n)['box'] for n in under_plate(els)] + [named(laid, PLATE_NAME)['box']]
        unit = now['unit']
        box = (int(round(bar[0] * unit)), int(round(plate[1] * unit)), int(round((bar[0] + bar[2]) * unit)), int(round(max(b[1] + b[3] for b in hang) * unit)))
        a, b = cut(now['still'], box), cut(tall['still'], box)
        differ = int((np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(axis=2) > 0).sum())
        if differ == 0:
            raise SystemExit(f'{moment}, {called}, {text_called}: the two cuts are the same px for px; no sheet is written')
        differ_all += differ
        moved = int(round((high[key] - plate[3]) * unit))

        def rows_of(r):
            return f'the face rows {r["face"][0] - r["plate_top"]} to {r["face"][1] - r["plate_top"]} ({r["face"][1] - r["face"][0] + 1}); the capital from row {r["cap"][0] - r["plate_top"]}, the letters stand on row {r["base"] - r["plate_top"]}, the tail {r["tail"]} rows'

        says = [f'{moment}, {called}, {text_called}: the name at {word["size"]} on {now["lines"]} line{"" if now["lines"] == 1 else "s"}; {differ:,} px of the cut differ.',
                f'AS IT STANDS ({PLATE}), {now["high"]} px high: {rows_of(now)}; clear over the capital {n_over}, under a tail\'s room of {n_room} rows {n_under}.',
                f'THE TALL PLATE ({TALL_PLATE}), {tall["high"]} px high ({high[key] / word["size"]:.2f} times the name\'s size): {rows_of(tall)}; clear over {t_over}, under a tail\'s room of {t_room} rows {t_under}. The bar under it stands {moved} px lower.']
        for line in says:
            print('MEASURED', line)
        if moment not in SHOWN:
            said_only.append(f'{moment}, {called}, {text_called}: as it stands {now["high"]} px high, clear over the capital {n_over}, under a tail\'s room {n_under}; the tall plate {tall["high"]} px ({high[key] / word["size"]:.2f} times the name), clear over {t_over}, under {t_under}; the bar {moved} px lower; {differ:,} px differ.')
        elif text == '':
            rows.append((says, a, b))
        else:
            rows[-1][0].extend(says[:1] + [s.split(': ', 1)[0].split(',')[0] + ': ' + s.split(': ', 1)[1] for s in says[1:]])
    width = PAD * 3 + max(max(r[1].width, r[2].width) for r in rows) * 2

    def wrapped(lines):
        """The lines, each broken at a word where it would pass the sheet's width."""
        out = []
        for line in lines:
            now = ''
            for word in line.split(' '):
                if now and f_small.getlength(now + ' ' + word) > width - PAD * 2:
                    out.append(now)
                    now = '    ' + word
                else:
                    now = word if not now else now + ' ' + word
            out.append(now)
        return out
    lines_high = 24
    height = PAD + 34 + lines_high * 6 + sum(lines_high * len(r[0]) + 24 + max(r[1].height, r[2].height) + GAP * 2 for r in rows) + lines_high * (len(said_only) + 2) + 26 * (6 + (len(off_line) + 2) // 3) + PAD
    height *= 2                                                                 # room for the lines that are broken; cut to what is drawn at the end
    sheet = Image.new('RGB', (width, height), (22, 21, 20))
    draw = ImageDraw.Draw(sheet)
    y = PAD
    draw.text((PAD, y), 'Dusk Knight: the boss\'s name plate as it stands and as the tall plate the pack ships, over the boss\'s bar. NOT APPROVED: a working picture.', font=f_head, fill=INKC)
    y += 34
    of_face, first, last, pic = face_share()
    for line in wrapped((f'RULED 8:38 and 8:45 AM: the face grows, the word does not shrink; the tall plate first. Its picture\'s lit flat face is rows {first} to {last} of {pic}. The plate\'s top edge is kept; the boss\'s bar and what hangs on it move down as one piece.',
                 f'The height is read, not typed: the name\'s own rows, the room of a tail (the greatest here: {share:.3f} of its capital, given to a name with none), and {CLEAR} clear rows over and under (and a unit\'s px less one: the painter lays a word on whole units), over the picture\'s share of face; raised to a half unit.',
                 f'Rows are counted from the plate\'s top edge, px of the still. The face: under the letters\' own columns, the rows whose light is within {FACE} of the light at the letters\' middle row. The letters: where the worded still is lighter than the wordless by more than {INK}.',
                 'THE NAME\'S LINE IS THE COMPOSER\'S OWN, not this script\'s: T52\'s head lifts a one-line word for a tail by the face rows of its table src/ui/part-edges.json, which has no row of the tall plate. For these stills a throwaway tree was given that row',
                 f'(tests/ui/fit/part-edges.py run on the pack, the tall plate\'s `flat` set to the face read here, [{first}, {pic - 1 - last}]) and the plate\'s name in src/ui/tail-plates.json; nothing of that tree is committed. A name on two lines is laid by its box, with no lift.',
                 'Each pair is cut px for px from the stills at Text 100: the boss bar\'s columns, from the plate\'s top to the foot of what hangs under it on the right-hand cut. The Text 150 rows are measured on their own stills and not shown.')):
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += lines_high
    col = (width - PAD * 3) // 2
    for says, a, b in rows:
        for i, line in enumerate(wrapped(says)):
            draw.text((PAD, y), line, font=f_small, fill=INKC if line.startswith('bar_') else SOFT)
            y += lines_high
        for i, word in enumerate(('as it stands', 'the tall plate, the name on the line the composer gives it, the bar moved with it')):
            draw.text((PAD + i * (col + PAD), y), word, font=f_small, fill=SOFT)
        y += 24
        sheet.paste(a, (PAD, y))
        sheet.paste(b, (PAD * 2 + col, y))
        y += max(a.height, b.height) + GAP * 2
    draw.text((PAD, y), 'MEASURED on their own stills and not shown (the same script, the same rule):', font=f_small, fill=INKC)
    y += lines_high
    for line in wrapped(said_only):
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += lines_high
    y += lines_high
    foot = [f'The moments: boss_bar/{", ".join(MOMENTS)}, the game\'s own page served from the source, {main_sha}. "As it stands" is the carried layout; the other is the stills tool\'s trial (--lay), NOT a moment of the game.',
            f'MEASURED by this script before the sheet was written: the two cuts differ in every one of the {len(rows) * len(TEXTS) + len(said_only)} cells, {differ_all:,} px together; in every cell the tall plate\'s face has the rows: {CLEAR + CLEAR} or more beside the name and a tail\'s room.',
            f'THE LINE: in {cells_all - len(off_line)} of the {cells_all} cells the composer\'s line leaves {CLEAR} clear rows or more on both sides, as a reader counts them on the still; in {len(off_line)} it does not, the rows being there:'] + ['    ' + '; '.join(off_line[i:i + 3]) for i in range(0, len(off_line), 3)] + [
            f'The greatest height among the cells is {tallest:.2f} times the name\'s size a line: the figure a named height of the kit would hold. Nothing is wired: no row of the register, no layout, nothing of src/.',
            'The gate strip under the runner\'s bar is drawn as the carried layout holds it (its own taller strip, KIT 64 and 65, is not in this trial).',
            'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.']
    for line in wrapped(foot):
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += 26
    height = y + PAD
    sheet = sheet.crop((0, 0, width, height))
    out = PROOF / f'Dusk Knight - the boss name plate as it stands and as the tall plate over the boss bar, the four windows, not approved, {main_sha} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)      # over 2 MB as a PNG: the cuts are px for px, the file is not lossless
    print('WROTE', out.relative_to(ROOT), out.stat().st_size, 'B')


if __name__ == '__main__':
    main(sys.argv[1:])
