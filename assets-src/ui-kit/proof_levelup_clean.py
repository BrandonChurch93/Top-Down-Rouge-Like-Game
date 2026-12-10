#!/usr/bin/env python3
"""KIT 56. ONE CLEAN SHEET FOR BRANDON (the lead's order of Dec 6, 2026, 3:38 AM MT): "ONE sheet for Brandon, CLEAN (no
builders' words, no rev names, no file names; plain captions a player would understand): the upright phone and the
phone held sideways, Text 100, the same hand: left the open card with the gold band alone, right the open card with
the mount's change said in full; and under them the pop-up of Reroll and of Banish on the upright phone by the
rulings above."

A LOOK, NOTHING CUT: no take, no src, no test moved. The cards are option E's (proof_levelup_options.py) with and
without the mount's sentence (proof_levelup_mount_full.py); the pop-up is proof_levelup_toolpop.py's by the lead's
rulings of 3:38 AM (no pointer; the kit's dim layer; the cost line in the kit's soft ink; button words 14 pt; no
focus on a window of a finger). The two numbers of the made-up field are taken out of every lay.

  python3 assets-src/ui-kit/proof_levelup_clean.py make     -> out/work/levelup/clean_lay.json, clean_record.json
  nice node tests/world/kit/stills.mjs --trial out/work/levelup/trial.json --lay out/work/levelup/clean_lay.json \
     --windows <phoneUpright | phoneSideways> --out out/work/levelup/clean level_up/<the moments the make names>
  python3 assets-src/ui-kit/proof_levelup_clean.py sheet <main short>   -> assets-src/ui-kit/proof/
"""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import proof_levelup_forms as F  # noqa: E402
import proof_levelup_options as O  # noqa: E402
import proof_levelup_mount_full as M  # noqa: E402
import proof_levelup_toolpop as T  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

WORK = F.WORK
CARDS = [('band', O.Opt), ('full', M.Full)]              # the gold band alone; the mount's change said in full
POPS = ['reroll', 'banish']
PHONES = ['phoneUpright', 'phoneSideways']


class Ruled(T.Pop):
    ruled = True


BAR = 'mount health bar'      # the stand-in field's small red bar under the rider: it lies in the gap between two cards and reads as a part of a card (the lead, 4:14 AM MT)


def bare(elements):
    """A lay without the stand-in field's loose pieces: the two damage numbers and the mount's health bar."""
    return M.without(M.without(elements, M.HIDDEN), BAR)


def make():
    record = json.loads((WORK / 'record.json').read_text())
    hand = O.hand_of(O.MINE)
    lay, notes = {}, {p: {} for p in PHONES}
    for shape in PHONES:
        for i, (name, kind) in enumerate(CARDS):
            one = kind(shape, hand, 1.0)
            lay[f'{O.MOMENTS[i]}_{one.family}'] = bare(one.lay('E'))
            notes[shape][name] = dict(one.note, moment=O.MOMENTS[i])
    for j, tool in enumerate(POPS):
        one = Ruled('phoneUpright', hand)
        moment = O.MOMENTS[len(CARDS) + j]
        lay[f'{moment}_{one.family}'] = bare(one.pop(tool, False))
        notes['phoneUpright'][tool] = dict(one.pop_note, moment=moment)
    # ONE CELL BESIDE THE SHEET, for the lead's look (3:59 AM MT): the hand with the longest of the 30 descriptions
    # on the card, the upright phone, Text 100. The longest by this script's measure of its width at the card's line size.
    data = json.loads((WORK / 'cards.json').read_text())
    one = M.Full('phoneUpright', hand, 1.0)
    told = []
    for card in data['cards']:
        if card['rank'] == 1:
            desc = ' '.join(ln['said'] for ln in card['lines'] if ln['key'].endswith('.desc'))
            key = next(ln['key'] for ln in card['lines'] if ln['key'].endswith('.desc'))
            told.append((F.text_w(desc, one.line), card['id'], key, desc))
    told.sort(reverse=True)
    width, longest, key, desc = told[0]
    long_hand = O.hand_of([(longest, 1, ['run.card.badge_new'], 'AEEEE', None)] + list(O.MINE[:2]))
    one = M.Full('phoneUpright', long_hand, 1.0)
    moment = O.MOMENTS[len(CARDS) + len(POPS)]
    lay[f'{moment}_{one.family}'] = bare(one.lay('E'))
    notes['phoneUpright']['longest'] = dict(one.note, moment=moment, row=key, said=desc, letters=len(desc), width=round(width, 1), line=round(one.line, 2),
                                            room=round(one.note['card'][0] - 2 * one.padx, 1), of=len(told), next=[[t[1], round(t[0], 1)] for t in told[1:4]])
    (WORK / 'clean_lay.json').write_text(json.dumps(lay) + '\n')
    (WORK / 'clean_record.json').write_text(json.dumps({'main': record['main'], 'shapes': notes}, indent=1) + '\n')
    for shape in PHONES:
        print(shape, ' '.join(f"level_up/{n['moment']}" for n in notes[shape].values()))
        for name, n in notes[shape].items():
            print('  ', name, {k: v for k, v in n.items() if k in ('card', 'lines', 'left_out', 'unfit', 'sentence', 'gap_over', 'gap_under', 'sheet', 'help_lines', 'button', 'word', 'go_w', 'over_badges')})


INK, DIM, GOLD = F.SHEET_INK, F.SHEET_DIM, F.SHEET_GOLD
TITLE = 'Level Up on the phone: a card that changes your mount, and the pop-up for the four round buttons'
UNDER = 'Drawings for your choice. Nothing on this page is built into the game yet.'
HEAD_1 = '1. A card that changes your mount'
SAYS = {
    'band': 'THE GOLD LINE ALONE. It names what your mount gains.',
    'full': 'WITH ONE LINE MORE. Under the gold line, the card says what the new part does.',
}
HEAD_2 = '2. The pop-up when you tap a round button'
POP_SAYS = {
    'reroll': 'TAP REROLL and this opens. It says what the button does and what it costs. Nothing is spent until you tap REROLL. CANCEL, or a tap outside, closes it.',
    'banish': 'TAP BANISH, then CHOOSE A CARD, then the card to remove: three taps. The pop-up is the only question; no second one follows.',
}
TRUE_SAYS = 'The pop-up at the size it has on the phone'
FOOT = ('The same three cards in every drawing: Greatsword, Knight\'s Lance, Whetstone. Text size 100. '
        'The field behind the cards is a stand-in; two loose numbers and a small red bar of it are left out.')


def caption(d, x, y, width, text, size, fill):
    for line in F.wrap(text, size, width):
        F.words(d, (x, y), line, size, fill)
        y += int(size * 1.3)
    return y


def sheet(main_short):
    record = json.loads((WORK / 'clean_record.json').read_text())
    if not record['main'].startswith(main_short):
        raise SystemExit(f"the lays were made on main {record['main'][:8]}, not {main_short}")
    sizes = F.windows()
    got, proved = {}, []
    for shape in PHONES:
        w, h = sizes[shape]
        for name, note in record['shapes'][shape].items():
            im = F.still('clean', note['moment'], shape)
            if im.size != (w, h):
                raise SystemExit(f'{shape} {name}: {im.size}, not the window {w}x{h}')
            got[(shape, name)] = im
        names = [k for k in got if k[0] == shape]
        for i, a in enumerate(names):          # THE PROOF: every two stills of a window differ
            for b in names[i + 1:]:
                n = F.apart(got[a], got[b])
                if n == 0:
                    raise SystemExit(f'{shape}: {a[1]} and {b[1]} are EQUAL: no sheet')
                proved.append(f'{shape}: {a[1]} and {b[1]} differ in {n} px of {w * h}')
    Z = O.Z
    pad, gap, cap = 48, 36, 26
    uw, uh = round(sizes['phoneUpright'][0] * Z), round(sizes['phoneUpright'][1] * Z)
    sw, sh = round(sizes['phoneSideways'][0] * Z), round(sizes['phoneSideways'][1] * Z)
    W = pad * 2 + 2 * uw + 2 * gap + sw
    canvas = Image.new('RGB', (W, 9000), F.SHEET_GROUND)
    d = ImageDraw.Draw(canvas)
    y = caption(d, pad, pad, W - 2 * pad, TITLE, 46, GOLD)
    y = caption(d, pad, y + 6, W - 2 * pad, UNDER, 28, INK) + 26
    F.words(d, (pad, y), HEAD_1, 36, GOLD)
    y += 62
    small = lambda key, size: got[key].resize(size, Image.LANCZOS)  # noqa: E731
    F.words(d, (pad, y), 'The phone held upright', 24, DIM)
    F.words(d, (pad + 2 * (uw + gap), y), 'The phone held sideways', 24, DIM)
    y += 40
    top = y
    low = top
    for i, (name, _) in enumerate(CARDS):      # the upright phone: two side by side
        x = pad + i * (uw + gap)
        yy = caption(d, x, top, uw, SAYS[name], cap, INK)
        low = max(low, yy)
    for i, (name, _) in enumerate(CARDS):
        canvas.paste(small(('phoneUpright', name), (uw, uh)), (pad + i * (uw + gap), low + 12))
    # the phone held sideways: the two one over the other, beside the upright pair
    x = pad + 2 * (uw + gap)
    yy = top
    for name, _ in CARDS:
        yy = caption(d, x, yy, sw, SAYS[name], cap, INK) + 12
        canvas.paste(small(('phoneSideways', name), (sw, sh)), (x, yy))
        yy += sh + 30
    y = max(low + 12 + uh, yy) + gap + 10
    F.words(d, (pad, y), HEAD_2, 36, GOLD)
    y += 62
    top = y
    low = top
    for i, tool in enumerate(POPS):
        low = max(low, caption(d, pad + i * (uw + gap), top, uw, POP_SAYS[tool], cap, INK))
    for i, tool in enumerate(POPS):
        canvas.paste(small(('phoneUpright', tool), (uw, uh)), (pad + i * (uw + gap), low + 12))
    # the pop-up at its true size (the still's own px: 3 px a pt), Reroll's over Banish's
    note = record['shapes']['phoneUpright']['reroll']
    k = sizes['phoneUpright'][0] / note['W']
    sx, sy, s_w, s_h = note['sheet']
    box = (0, round((sy - T.MEDALLION / 2 - 10) * k), sizes['phoneUpright'][0], round((sy + s_h + 12) * k))
    x = pad + 2 * (uw + gap)
    yy = caption(d, x, top, sw, TRUE_SAYS, cap, INK) + 12
    yy = max(yy, low + 12)
    for tool in POPS:
        cut = got[('phoneUpright', tool)].crop(box)
        canvas.paste(cut, (x + (sw - cut.size[0]) // 2, yy))
        yy += cut.size[1] + 24
    y = max(low + 12 + uh, yy) + gap
    y = caption(d, pad, y, W - 2 * pad, FOOT, 24, DIM)
    canvas = canvas.crop((0, 0, W, y + pad))
    F.PROOF.mkdir(exist_ok=True)
    stem = 'Dusk Knight - Level Up on the phone, the mount line two ways and the round buttons pop-up, for Brandon, not approved, nothing cut, main '
    for old in F.PROOF.glob(stem + '*'):
        old.unlink()
    name = f"{stem}{record['main'][:8]} - {canvas.size[0]}x{canvas.size[1]}.webp"
    how = F.save_webp(canvas, F.PROOF / name)
    # the one cell beside the sheet, for the lead: the still at its own px, its row in small print under it
    n = record['shapes']['phoneUpright']['longest']
    im = got[('phoneUpright', 'longest')]
    small_print = [
        f"NOT APPROVED, NOTHING CUT, nothing of it is built. The upright phone, Text 100, E's card with the mount's change in full, drawn on main {record['main'][:8]} without the field's two numbers.",
        f"THE ROW: {n['row']} (src/data/text.json), \"{n['said']}\", {n['letters']} letters: the widest of the {n['of']} descriptions by this script's measure, {n['width']} pt at the card's {n['line']} pt in a room of {n['room']} pt: it stands on ONE line (STATED: the script's measure with the game's face file; the game's own breaker laid the still). The next three: " + ', '.join(f'{a} {b} pt' for a, b in n['next']) + '.',
        f"The rows: {n['card'][0]} pt wide, {n['card'][1]}, {n['card'][2]} and {n['card'][3]} pt tall; lines left out {n['left_out']}; {'FITS' if not n['unfit'] else 'DOES NOT FIT: ' + '; '.join(n['unfit'])}. No ellipsis anywhere: a line that does not fit is left off whole and counted on the card's last line.",
    ]
    cell = Image.new('RGB', (im.size[0] + 2 * pad, im.size[1] + 2000), F.SHEET_GROUND)
    cd = ImageDraw.Draw(cell)
    cell.paste(im, (pad, pad))
    cy = pad + im.size[1] + 20
    for line in small_print:
        cy = caption(cd, pad, cy, im.size[0], line, 22, DIM) + 8
    cell = cell.crop((0, 0, cell.size[0], cy + pad))
    cstem = 'Dusk Knight - Level Up upright phone, the hand with the longest description, for the lead, not approved, nothing cut, main '
    for old in F.PROOF.glob(cstem + '*'):
        old.unlink()
    cname = f"{cstem}{record['main'][:8]} - {cell.size[0]}x{cell.size[1]}.webp"
    chow = F.save_webp(cell, F.PROOF / cname)
    (WORK / 'clean_proved.txt').write_text('\n'.join(proved) + '\n')
    least = min(proved, key=lambda line: int(line.split(' differ in ')[1].split(' px')[0]))
    print(f'level up, the clean sheet: {len(proved)} pairs of stills proven different before the sheet was written, none is equal; the least: {least}')
    print(f'  {name}  {(F.PROOF / name).stat().st_size} B, {how}')
    print(f'  {cname}  {(F.PROOF / cname).stat().st_size} B, {chow}')


def main(argv):
    if len(argv) >= 2 and argv[1] == 'make':
        return make()
    if len(argv) >= 3 and argv[1] == 'sheet':
        return sheet(argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv)
