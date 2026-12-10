#!/usr/bin/env python3
"""KIT 54. E WITH THE MOUNT'S CHANGE SAID IN FULL, a sheet only, nothing cut (the lead's order of Dec 6, 2026, 2:11 AM MT:
"E WITH THE MOUNT'S CHANGE SAID IN FULL, both phones, same hand and worst hand, the game's own words, by the same rule
of fit ...: the gold band keeps "Your mount gains ...", the line of what it does stands right under it in the card's
plain letters. Say for each phone and hand the room it takes and what gives way ..., at Text 100 and 125").

A LOOK: no take, no src, no test moved. The faces are option E's of proof_levelup_options.py (KIT 52) with ONE line more:
the stage's own sentence (src/data/text.json, the stage's `.line`), in the card's plain letters right under the gold band.
THE RULE OF FIT is E's (the lead, 1:19 AM MT): the gold lines stand, and here the sentence stands with its band; the
card's plain lines are left off from the last, and the card's last line says how many more wait under a held finger.
On this sheet the rule works at Text 100 too (KIT 52 drew 100 as it came and measured 125 and 150).

THE TWO NUMBERS of the made-up field (164 and 96) are not drawn (the lead, 3:02 AM MT: they are pieces of the planning's
stand-in field at fixed places, not the game's): every element named "damage number ..." is taken out of the lay here.

TEXT 125: the stills tool draws a trial lay at Text 100. The third column is drawn from a lay whose CARD letters are the
game's at Text 125 (name, lines, tags: times 1.25); the HUD, the heading, the pill and the tools stand as at 100. It
shows the cards' fit at 125, not the whole window at 125.

  python3 assets-src/ui-kit/proof_levelup_mount_full.py make     -> out/work/levelup/mount_lay.json, mount_record.json
  nice node tests/world/kit/stills.mjs --source --trial out/work/levelup/trial.json --lay out/work/levelup/mount_lay.json \
     --windows phoneSideways,phoneUpright --out out/work/levelup/mount level_up/<the six moments the make names>
  python3 assets-src/ui-kit/proof_levelup_mount_full.py sheet <main short>   -> assets-src/ui-kit/proof/
"""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import proof_levelup_forms as F  # noqa: E402
import proof_levelup_options as O  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

WORK = F.WORK
SHAPES = ['phoneSideways', 'phoneUpright']
HIDDEN = 'damage number'
# The columns: (its name in the record, the mount's sentence drawn, the cards' letters as at this Text size)
COLUMNS = [('E', False, 1.0), ('full', True, 1.0), ('full 125', True, 1.25)]
COLUMN_SAYS = {
    'E': 'E AS IT STOOD (KIT 52): the gold band alone, Text 100',
    'full': 'E WITH THE MOUNT\'S CHANGE IN FULL, Text 100',
    'full 125': 'THE SAME, the cards\' letters as at Text 125',
}


class Full(O.Opt):
    full = True


def without(elements, start):
    """A lay without the elements whose name begins so, at any depth."""
    out = []
    for e in elements:
        if e.get('name', '').startswith(start):
            continue
        out.append(dict(e, children=without(e['children'], start)) if e.get('children') else e)
    return out


def count(elements, start):
    return sum((1 if e.get('name', '').startswith(start) else 0) + count(e.get('children', []), start) for e in elements)


def make():
    record = json.loads((WORK / 'record.json').read_text())
    lay, notes = {}, {}
    for shape in SHAPES:
        notes[shape] = {}
        slot = 0
        for which, rows in O.HANDS.items():
            hand = O.hand_of(rows)
            for name, full, z in COLUMNS:
                one = (Full if full else O.Opt)(shape, hand, z)
                elements = one.lay('E')
                hidden = count(elements, HIDDEN)
                elements = without(elements, HIDDEN)
                moment = O.MOMENTS[slot]
                slot += 1
                lay[f'{moment}_{one.family}'] = elements
                note = dict(one.note, moment=moment, W=one.W, H=round(one.H, 1), hidden=hidden, line=round(one.line, 2), name=round(one.name_size, 2),
                            plain=[len(c['desc']) + len(c['stats']) for c in hand], words=[c['word'] for c in hand])
                notes[shape][f'{name} {which}'] = note
            # what E alone does at 125, for the sentence's cost there (no still)
            alone = O.Opt(shape, hand, 1.25)
            alone.lay('E')
            notes[shape][f'E 125 {which}'] = dict(alone.note, moment=None)
    (WORK / 'mount_lay.json').write_text(json.dumps(lay) + '\n')
    (WORK / 'mount_record.json').write_text(json.dumps({'main': record['main'], 'shapes': notes}, indent=1) + '\n')
    for shape in SHAPES:
        for name, note in notes[shape].items():
            print(f"{shape} {name}: {note['moment']}; card {note['card']}; lines {note['lines']}; left out {note['left_out']}; sentence {note.get('sentence')}; "
                  f"gaps {note.get('gap_over')} / {note.get('gap_under')}; {'FITS' if not note['unfit'] else 'NOT FITTING: ' + '; '.join(note['unfit'])}")
    moments = sorted({n['moment'] for s in notes.values() for n in s.values() if n['moment']})
    print('the moments: ' + ' '.join(f'level_up/{m}' for m in moments))


def says(notes, name, which, shape):
    """The MEASURED lines under one still (the script's own figures of its lay: STATED where they are widths of words)."""
    n = notes[f'{name} {which}']
    upright = shape == 'phoneUpright'
    out = []
    if upright:
        out.append(f"Rows {n['card'][0]} pt wide, {n['card'][1]}, {n['card'][2]} and {n['card'][3]} pt tall; {n['gap_over']} pt clear over them, {n['gap_under']} under.")
    else:
        out.append(f"Cards {n['card'][0]} x {n['card'][1]} pt; {n['gap_over']} pt clear over them, {n['gap_under']} under.")
    for word, (lines, room, _) in (n.get('sentence') or {}).items():
        out.append(f"The sentence on {word}: {lines} line{'s' if lines != 1 else ''}, {room} pt of the card's height with its gap.")
    left = [(w, off, plain) for w, off, plain in zip(n['words'], n['left_out'], n['plain']) if off]
    if left:
        out.append('GIVES WAY: ' + '; '.join(f"{w}: the last {off} of its {plain} plain lines, and its last line says \"{O.MORE_WORDS.replace('{n}', str(off))}\"" for w, off, plain in left) + '.')
    else:
        out.append('NOTHING GIVES WAY: every line of every card stands.')
    out.append('FITS.' if not n['unfit'] else 'DOES NOT FIT: ' + '; '.join(n['unfit']) + '.')
    return out


def sheet(main_short):
    record = json.loads((WORK / 'mount_record.json').read_text())
    if not record['main'].startswith(main_short):
        raise SystemExit(f"the lays were made on main {record['main'][:8]}, not {main_short}")
    F.PROOF.mkdir(exist_ok=True)
    sizes = F.windows()
    got, proved = {}, []
    for shape in SHAPES:
        w, h = sizes[shape]
        for name, note in record['shapes'][shape].items():
            if note['moment'] is None:
                continue
            im = F.still('mount', note['moment'], shape)
            if im.size != (w, h):
                raise SystemExit(f'{shape} {name}: {im.size}, not the window {w}x{h}')
            got[(shape, name)] = im
        # THE PROOF: every two stills of a window differ (they stand side by side or one over the other)
        names = [k for k in got if k[0] == shape]
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                n = F.apart(got[a], got[b])
                if n == 0:
                    raise SystemExit(f'{shape}: {a[1]} and {b[1]} are EQUAL: no sheet')
                proved.append(f'{shape}: {a[1]} and {b[1]} differ in {n} px of {w * h}')
    Z = O.Z
    pad, gap, size = 40, 28, 19
    sw, sh = round(sizes['phoneSideways'][0] * Z), round(sizes['phoneSideways'][1] * Z)
    uw, uh = round(sizes['phoneUpright'][0] * Z), round(sizes['phoneUpright'][1] * Z)
    W = pad * 2 + max(3 * sw + 2 * gap, 6 * uw + 5 * gap)
    canvas = Image.new('RGB', (W, 9000), F.SHEET_GROUND)
    d = ImageDraw.Draw(canvas)
    F.words(d, (pad, pad), "Dusk Knight: Level Up, option E with the mount's change said in full, on the two phones", 44, F.SHEET_GOLD)
    any_note = record['shapes']['phoneSideways']['full mine']
    head = [
        (F.SHEET_INK, f"NOT APPROVED, NOTHING CUT: a look. No take, no file of the game and no test moved. Drawn by the game's own painter from trial layouts on main {record['main'][:8]}. The words are the game's own (src/ui/card-lines.ts, src/data/text.json)."),
        (F.SHEET_INK, 'THE ONE LINE MORE: under the gold band "Your mount gains ..." stands what the stage does, the stage\'s own sentence, in the card\'s plain letters. THE RULE OF FIT (E\'s, the lead, 1:19 AM): the gold band and its sentence stand; the card\'s plain lines are left off from the last; the card\'s last line then says how many more wait under a held finger.'),
        (F.SHEET_DIM, f"Columns: E as it stood; E in full at Text 100; E in full with the CARDS' letters as at Text 125 (name {record['shapes']['phoneSideways']['full 125 mine']['name']} pt, a line {record['shapes']['phoneSideways']['full 125 mine']['line']} pt; the HUD, the heading and the tools stand as at 100: the stills tool draws a trial lay at Text 100). Figures under a still are this script's of its own lay; widths of words are its measure with the game's face file (STATED, not the game's breaker)."),
        (F.SHEET_DIM, f"The two numbers of the made-up field (164 and 96) are NOT DRAWN: this script takes the {any_note['hidden']} pieces named \"damage number ...\" out of every lay (the lead, 3:02 AM: they are the planning's stand-in field, not the game's)."),
    ] + [(c, t) for c, t in NOTES]
    y = O.text_block(d, pad, pad + 70, W - 2 * pad, None, head, 22) + 14
    # -- the phone held sideways: a hand a row, three columns
    F.words(d, (pad, y), 'THE PHONE HELD SIDEWAYS (852 x 393 pt)', 32, F.SHEET_GOLD)
    y += 50
    for j, (name, _, _) in enumerate(COLUMNS):
        F.words(d, (pad + j * (sw + gap), y), COLUMN_SAYS[name], 24, F.SHEET_GOLD)
    y += 40
    for which in O.HANDS:
        F.words(d, (pad, y), O.HAND_SAYS[which], 20, F.SHEET_DIM)
        y += 32
        low = y
        for j, (name, _, _) in enumerate(COLUMNS):
            x = pad + j * (sw + gap)
            canvas.paste(got[('phoneSideways', f'{name} {which}')].resize((sw, sh), Image.LANCZOS), (x, y))
            low = max(low, O.text_block(d, x, y + sh + 10, sw, None, [(F.SHEET_INK, t) for t in says(record['shapes']['phoneSideways'], name, which, 'phoneSideways')], size))
        y = low + gap
    # -- the upright phone: the two hands side by side, three columns each
    F.words(d, (pad, y), 'THE UPRIGHT PHONE (393 x 852 pt)', 32, F.SHEET_GOLD)
    y += 50
    for i, which in enumerate(O.HANDS):
        for k, line in enumerate(F.wrap(O.HAND_SAYS[which], 20, 3 * uw + 2 * gap)):
            F.words(d, (pad + i * 3 * (uw + gap), y + k * 26), line, 20, F.SHEET_DIM)
    y += 62
    for i, which in enumerate(O.HANDS):
        for j, (name, _, _) in enumerate(COLUMNS):
            for k, line in enumerate(F.wrap(COLUMN_SAYS[name], 22, uw)):
                F.words(d, (pad + (3 * i + j) * (uw + gap), y + k * 28), line, 22, F.SHEET_GOLD)
    y += 96
    low = y
    for i, which in enumerate(O.HANDS):
        for j, (name, _, _) in enumerate(COLUMNS):
            x = pad + (3 * i + j) * (uw + gap)
            canvas.paste(got[('phoneUpright', f'{name} {which}')].resize((uw, uh), Image.LANCZOS), (x, y))
            low = max(low, O.text_block(d, x, y + uh + 10, uw, None, [(F.SHEET_INK, t) for t in says(record['shapes']['phoneUpright'], name, which, 'phoneUpright')], size))
    y = low + gap
    y = O.text_block(d, pad, y, W - 2 * pad, 'WHAT IT COSTS, AND MY PICK', [(c, t) for c, t in VERDICT], 22)
    y = O.text_block(d, pad, y + 10, W - 2 * pad, 'MY LIST OF FAULTS (seen by eye on these stills unless a figure stands)', [((240, 150, 120) if i == 0 else F.SHEET_INK, f'{i + 1}. {t}') for i, t in enumerate(FAULTS)], 22)
    canvas = canvas.crop((0, 0, W, y + pad))
    name = f"Dusk Knight - Level Up option E with the mount change said in full on the two phones, not approved, nothing cut, main {record['main'][:8]} - {canvas.size[0]}x{canvas.size[1]}.webp"
    for old in F.PROOF.glob("Dusk Knight - Level Up option E with the mount change said in full on the two phones, *"):
        old.unlink()
    how = F.save_webp(canvas, F.PROOF / name)
    (WORK / 'mount_proved.txt').write_text('\n'.join(proved) + '\n')
    least = min(proved, key=lambda line: int(line.split(' differ in ')[1].split(' px')[0]))
    print(f'level up, the mount in full: {len(proved)} pairs of stills proven different before the sheet was written, none is equal; the least: {least}')
    print(f'  {name}  {(F.PROOF / name).stat().st_size} B, {how}')


# Written after the stills were looked at (the sheet's words; a figure is the script's).
NOTES = []
VERDICT = [
    (F.SHEET_INK, 'THE UPRIGHT PHONE HOLDS IT at both sizes. Text 100: the sentence is 1 line, 16.4 pt of its row; nothing gives way; the clear room over and under the rows goes from 50.9 to 42.7 pt (the same hand) and from 49.9 to 41.7 (the worst). Text 125: the same hand 1 line, 20.0 pt, and the Greatsword gives its last 4 of 4 plain lines (E alone gave 3); the worst hand 2 lines, 38.0 pt, and the Lance gives 5 of 5 (E alone gave 3).'),
    (F.SHEET_INK, 'THE PHONE HELD SIDEWAYS HOLDS IT AT TEXT 100 ONLY. Text 100: the sentence is 2 lines, 33.2 pt, and ALL THREE cards grow by it (one height for the three): 199.2 to 232.4 pt (the same hand), 214.8 to 248.0 (the worst); nothing gives way; the clear room goes from 30.2 to 13.7 pt and from 22.5 to 5.9. Text 125, the same hand: 2 lines, 41.0 pt, the Greatsword gives its last 2 of 4 plain lines (E alone gave none), 4.8 pt clear. Text 125, THE WORST HAND DOES NOT HOLD: the sentence is 3 lines, 60.5 pt; with all 5 plain lines of the Lance off the cards still end 13.7 pt under the top of the tools\' badges (the last column of the second row shows it). E alone holds there: 3 of 5 off, 4.9 pt clear.'),
    (F.SHEET_GOLD, 'THE KIT BUILDER\'S PICK: E in full, by ONE rule on every window: the sentence stands under its band wherever the card holds it with plain lines giving way; where the card does not hold it even with every plain line off (the sideways phone, Text 125, the worst hand), the band stands alone as in E and the sentence waits under the held finger with the rest (the lead\'s fallback of 2:11 AM). So it is E\'s face on the upright phone always, and on the sideways phone at Text 100.'),
]
FAULTS = [
    'Text 125 on both phones: the sentence drives the weapon\'s own changes off its card. The Greatsword (upright) and the Lance (both) then show the mount\'s two lines and NOT ONE of their own changes (Damage, Attack speed): the player reads the mount and holds a finger for the weapon. E alone kept one or two.',
    'The sideways phone, Text 100: the three cards are one height, so the two cards without a mount grow 33.2 pt of empty parchment for the third card\'s sentence; and in the worst hand 5.9 pt are left between the cards and the tools\' badges, each side.',
    'The sideways phone, Text 125, the worst hand: does not fit (above); by my pick the sentence is then shown for some hands and not for others on the same window.',
    'The sentence breaks in the card\'s narrow column on the sideways phone: "Foes that touch your mount / take damage." and at 125 "Mane and tail / turn to lightning. / Arcs chain between foes.": three short lines.',
    'The third column is not the whole window at Text 125: its cards\' letters alone are larger (the tool draws a trial lay at Text 100). The fit at 125 is this script\'s measure: STATED until the game\'s own breaker lays it.',
    'As on KIT 52\'s sheets: the element word of today\'s card is not drawn in E; on the upright phone a row\'s height differs from its neighbours\' (each row is as tall as its lines).',
]


def main(argv):
    if len(argv) >= 2 and argv[1] == 'make':
        return make()
    if len(argv) >= 3 and argv[1] == 'sheet':
        return sheet(argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv)
