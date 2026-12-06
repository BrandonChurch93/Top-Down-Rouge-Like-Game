#!/usr/bin/env python3
"""KIT 60. THE ORDER OF GIVING WAY ON A LEVEL UP CARD, at Text size 125 and 150: a sheet only, nothing cut (the lead's
working rule of Dec 6, 2026, 3:38 AM MT: "(1) the weapon's plain lines from the last up to the third; (2) then the mount's
sentence (the gold band stays alone and the sentence is read in the card's pop-up); (3) the first two plain lines and the
band never.").

The order itself is in proof_levelup_options.py (KEPT_PLAIN, Opt.steps, Opt.gives); this script lays option E in full
(the mount's sentence under its gold band, proof_levelup_mount_full.py) by it, on the four windows at Text 100, 125 and
150, writes the table, and draws the two phones at 125 and 150.

A LOOK: no take, no src, no test moved. Every lay is made WITHOUT the stand-in field's two numbers and its mount health bar.

TEXT 125 AND 150: the stills tool draws a trial lay at Text 100. The stills are drawn from a lay whose CARD letters are
the game's at that Text size; the HUD, the heading, the pill and the tools stand as at 100. They show the cards' fit,
not the whole window. Every figure is this script's own measure of its lay: STATED until the game's breaker lays it.

  python3 assets-src/ui-kit/proof_levelup_order.py make     -> out/work/levelup/order_lay.json, order_record.json
  nice node tests/world/kit/stills.mjs --source --trial out/work/levelup/trial.json --lay out/work/levelup/order_lay.json \\
     --windows phoneSideways,phoneUpright --out out/work/levelup/order level_up/<the four moments the make names>
  python3 assets-src/ui-kit/proof_levelup_order.py sheet <main short>   -> assets-src/ui-kit/proof/
"""
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import proof_levelup_forms as F  # noqa: E402
import proof_levelup_options as O  # noqa: E402
import proof_levelup_mount_full as M  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

WORK = F.WORK
DRAWN = ['phoneSideways', 'phoneUpright']
SIZES = [1.0, 1.25, 1.5]
STILLS = [1.25, 1.5]
HIDDEN = ('damage number', 'mount health bar')


def at(z):
    return f'Text {round(z * 100)}'


class Pick(M.Full):
    """THE KIT BUILDER'S PICK, a fourth step, not ruled: where a hand does not fit with all the rule gives, the first
    two plain lines give way too (the second, then the first), after the mount's sentence; the gold band never."""
    fourth = True


def make():
    record = json.loads((WORK / 'record.json').read_text())
    lay, notes = {}, {}
    for shape in F.SHAPES:
        notes[shape] = {}
        slot = 0
        for which, rows in O.HANDS.items():
            hand = O.hand_of(rows)
            for z in SIZES:
                ruled = M.Full(shape, hand, z)
                made = [(f'{at(z)} {which}', ruled, ruled.lay('E'))]
                if ruled.note['unfit']:        # the pick is laid, and drawn, only where the rule does not fit
                    pick = Pick(shape, hand, z)
                    made.append((f'{at(z)} pick {which}', pick, pick.lay('E')))
                for name, one, elements in made:
                    moment = None
                    if shape in DRAWN and z in STILLS:
                        for start in HIDDEN:
                            elements = M.without(elements, start)
                        moment = O.MOMENTS[slot]
                        slot += 1
                        lay[f'{moment}_{one.family}'] = elements
                    notes[shape][name] = dict(
                        one.note, moment=moment, W=one.W, H=round(one.H, 1), line=round(one.line, 2), name=round(one.name_size, 2),
                        plain=[len(c['desc']) + len(c['stats']) for c in hand], words=[c['word'] for c in hand],
                        mount=[c['mutation'] is not None for c in hand], hand=which, z=z, pick=one is not ruled)
    (WORK / 'order_lay.json').write_text(json.dumps(lay) + '\n')
    (WORK / 'order_record.json').write_text(json.dumps({'main': record['main'], 'shapes': notes}, indent=1) + '\n')
    for shape in F.SHAPES:
        for name, note in notes[shape].items():
            print(f"{shape} {name}: {note['moment']}; " + ' '.join(says(notes[shape], name, shape)))
    print('the moments: ' + ' '.join(f'level_up/{m}' for m in sorted({n['moment'] for s in notes.values() for n in s.values() if n['moment']})))


def says(notes, name, shape):
    n = notes[name]
    out = []
    if shape == 'phoneUpright':
        out.append(f"Rows {n['card'][0]} pt wide, {n['card'][1]}, {n['card'][2]} and {n['card'][3]} pt tall; {n['gap_over']} pt clear over them, {n['gap_under']} under.")
    else:
        out.append(f"Cards {n['card'][0]} x {n['card'][1]} pt; {n['gap_over']} pt clear over them, {n['gap_under']} under.")
    gave = []
    for word, off, plain, mount in zip(n['words'], n['left_out'], n['plain'], n['mount']):
        steps = []
        if off:
            steps.append(f"the last {off} of its {plain} plain lines ({plain - off} stand)")
        if n.get('sentence_off', {}).get(word):
            steps.append("then the mount's sentence (the gold band stands alone)")
        elif mount:
            lines = (n.get('sentence') or {}).get(word)
            steps.append(f"the mount's sentence STANDS, {lines[0]} line{'s' if lines[0] != 1 else ''}" if lines else "the mount's sentence stands")
        if off or n.get('sentence_off', {}).get(word):
            gave.append(f"{word}: " + ', '.join(steps))
        elif mount:
            gave.append(f"{word}: nothing; " + steps[0])
    out.append(('GIVES WAY: ' if any(n['left_out']) or n.get('sentence_off') else 'NOTHING GIVES WAY. ') + '; '.join(gave) + ('.' if gave else ''))
    out.append('FITS.' if not n['unfit'] else 'DOES NOT FIT WITH ALL GIVEN: ' + '; '.join(n['unfit']) + '.')
    return out


def sheet(main_short):
    record = json.loads((WORK / 'order_record.json').read_text())
    if not record['main'].startswith(main_short):
        raise SystemExit(f"the lays were made on main {record['main'][:8]}, not {main_short}")
    F.PROOF.mkdir(exist_ok=True)
    sizes = F.windows()
    got, proved = {}, []
    for shape in DRAWN:
        w, h = sizes[shape]
        for name, note in record['shapes'][shape].items():
            if note['moment'] is None:
                continue
            im = F.still('order', note['moment'], shape)
            if im.size != (w, h):
                raise SystemExit(f'{shape} {name}: {im.size}, not the window {w}x{h}')
            got[(shape, name)] = im
        names = [k for k in got if k[0] == shape]      # THE PROOF: every two stills of a window differ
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
    cells = {shape: {which: [k[1] for k in got if k[0] == shape and record['shapes'][shape][k[1]]['hand'] == which] for which in O.HANDS} for shape in DRAWN}
    most_s = max(len(v) for v in cells['phoneSideways'].values())
    all_u = sum(len(v) for v in cells['phoneUpright'].values())
    W = pad * 2 + max(most_s * sw + (most_s - 1) * gap, all_u * uw + all_u * gap)
    canvas = Image.new('RGB', (W, 12000), F.SHEET_GROUND)
    d = ImageDraw.Draw(canvas)
    F.words(d, (pad, pad), 'Dusk Knight: Level Up, the order of giving way on a card at Text size 125 and 150 (the two phones)', 44, F.SHEET_GOLD)
    head = [
        (F.SHEET_INK, f"NOT APPROVED, NOTHING CUT, nothing of it is built: a look. No take, no file of the game and no test moved. Drawn by the game's own painter from trial layouts on main {record['main'][:8]}. The cards are option E with the mount's change said in full; the words are the game's own (src/ui/card-lines.ts, src/data/text.json)."),
        (F.SHEET_INK, 'THE WORKING RULE (the lead, 3:38 AM MT; Brandon picks the letter): a card that does not fit gives way in this order: (1) its plain lines from the last up to the third, and its last line says how many more; (2) then the mount\'s sentence (the gold band "Your mount gains ..." stays alone); (3) the first two plain lines and the gold band never.'),
        (F.SHEET_GOLD, "WHERE THE RULE DOES NOT FIT with all it gives, a second still stands beside it: THE KIT BUILDER'S PICK, NOT RULED: a fourth step: after (1) and (2) the first two plain lines give way too, the second, then the first; the gold band never. The card then holds its picture, name, rank, its partner's line, the gold band and the line that says how many more."),
        (F.SHEET_DIM, "The stills' CARD letters are the game's at that Text size; the HUD, the heading, the pill and the tools stand as at Text 100 (the tool draws a trial lay at 100). Every figure is this script's measure of its own lay: STATED. The stand-in field's two numbers and its mount health bar are not drawn."),
    ]
    y = O.text_block(d, pad, pad + 70, W - 2 * pad, None, head, 22) + 14

    def label(name):
        n = record['shapes'][DRAWN[0]].get(name) or record['shapes'][DRAWN[1]][name]
        return f"{at(n['z']).upper()}, {'MY PICK, a fourth step' if n['pick'] else 'BY THE RULE'}"

    # -- the phone held sideways: a hand a row
    F.words(d, (pad, y), 'THE PHONE HELD SIDEWAYS (852 x 393 pt)', 32, F.SHEET_GOLD)
    y += 50
    for which in O.HANDS:
        F.words(d, (pad, y), O.HAND_SAYS[which], 20, F.SHEET_DIM)
        y += 34
        low = y
        for j, name in enumerate(cells['phoneSideways'][which]):
            x = pad + j * (sw + gap)
            n = record['shapes']['phoneSideways'][name]
            F.words(d, (x, y), label(name), 24, (240, 150, 120) if n['unfit'] else F.SHEET_GOLD)
            canvas.paste(got[('phoneSideways', name)].resize((sw, sh), Image.LANCZOS), (x, y + 36))
            low = max(low, O.text_block(d, x, y + 36 + sh + 10, sw, None, [(F.SHEET_INK, t) for t in says(record['shapes']['phoneSideways'], name, 'phoneSideways')], size))
        y = low + gap
    # -- the upright phone: the two hands side by side
    F.words(d, (pad, y), 'THE UPRIGHT PHONE (393 x 852 pt)', 32, F.SHEET_GOLD)
    y += 50
    x = pad
    low = y
    for which in O.HANDS:
        span = len(cells['phoneUpright'][which]) * (uw + gap) - gap
        for k, line in enumerate(F.wrap(O.HAND_SAYS[which], 20, span)):
            F.words(d, (x, y + k * 26), line, 20, F.SHEET_DIM)
        for name in cells['phoneUpright'][which]:
            n = record['shapes']['phoneUpright'][name]
            for k, line in enumerate(F.wrap(label(name), 22, uw)):
                F.words(d, (x, y + 62 + k * 28), line, 22, (240, 150, 120) if n['unfit'] else F.SHEET_GOLD)
            canvas.paste(got[('phoneUpright', name)].resize((uw, uh), Image.LANCZOS), (x, y + 126))
            low = max(low, O.text_block(d, x, y + 126 + uh + 10, uw, None, [(F.SHEET_INK, t) for t in says(record['shapes']['phoneUpright'], name, 'phoneUpright')], size))
            x += uw + gap
        x += gap
    y = low + gap
    # -- the table of the four windows and the faults
    table = []
    for shape in F.SHAPES:
        for name, n in record['shapes'][shape].items():
            table.append(((240, 150, 120) if n['unfit'] else F.SHEET_GOLD if n['pick'] else F.SHEET_INK,
                          f"{shape}, the {'same' if n['hand'] == 'mine' else 'worst'} hand, {at(n['z'])}{', MY PICK' if n['pick'] else ''}: " + ' '.join(says(record['shapes'][shape], name, shape))))
    half = (W - 2 * pad - gap) // 2
    low = O.text_block(d, pad, y, half, 'THE TABLE: the four windows, the two hands, Text 100, 125 and 150 (red: does not fit; gold: my pick, laid only where the rule does not fit)', table, 18)
    y = O.text_block(d, pad + half + gap, y, half, "THE KIT BUILDER'S FAULTS, worst first", [((240, 150, 120) if i == 0 else F.SHEET_INK, f'{i + 1}. {t}') for i, t in enumerate(FAULTS)], 20)
    canvas = canvas.crop((0, 0, W, max(y, low) + pad))
    stem = 'Dusk Knight - Level Up order of giving way on a card at Text 125 and 150 on the two phones, not approved, nothing cut,'
    name = f"{stem} main {record['main'][:8]} - {canvas.size[0]}x{canvas.size[1]}.webp"
    for old in F.PROOF.glob(f'{stem} *'):
        old.unlink()
    how = F.save_webp(canvas, F.PROOF / name)
    (WORK / 'order_proved.txt').write_text('\n'.join(proved) + '\n')
    least = min(proved, key=lambda line: int(line.split(' differ in ')[1].split(' px')[0]))
    print(f'level up, the order of giving way: {len(proved)} pairs of stills proven different before the sheet was written, none is equal; the least: {least}')
    print(f'  {name}  {(F.PROOF / name).stat().st_size} B, {how}')


# Written after the stills were looked at (a figure is the script's: STATED).
FAULTS = [
    "THE RULE DOES NOT HOLD EVERY HAND: with the first two plain lines never giving way, the cards run under the tools at Text 150 on both phones (by 33.4 pt sideways, by 76.3 and 56.7 pt upright: the tools cover the cards' last lines) and on the computer's worst hand (28.6 pt), and at Text 125 on the upright phone's same hand (6.4 pt). Only the iPad holds every case.",
    "MY PICK, the fourth step, fits all of these (the least room left: 0.0 pt under the cards on the sideways phone at 150, the same hand), but a card can then say NOTHING of what it does: at Text 150 on the upright phone Whetstone holds its picture, name, rank, partners and \"2 more: keep a finger on the card\".",
    "The line \"N more\" counts the plain lines alone: a card whose mount sentence gave way does not say so (the Greatsword says \"2 more\" with three things off).",
    "The Greatsword's name at Text 150 on the sideways phone ends at the card's frame: no air to its right (seen; the script lays a name on one line where its own measure says it fits).",
    "On the sideways phone the three cards keep one height, so where one card cannot give more the other two stand with bare parchment (Whetstone at 150); on the upright phone each row is as tall as it holds, so the rows differ.",
    "These are the cards' letters alone at 125 and 150: the heading, the HUD and the tools would grow too and take more of the room. The true fit is the game's breaker's to say.",
]


def main(argv):
    if len(argv) >= 2 and argv[1] == 'make':
        return make()
    if len(argv) >= 3 and argv[1] == 'sheet':
        return sheet(argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv)
