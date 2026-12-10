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


# ---------------------------------------------------------------------------------------------------------------
# KIT 61. THE HEADING GIVES WAY FIRST (the lead, Dec 6, 2026, 4:34 AM MT: "at Text 125 and 150, where the cards do
# not fit, the HEADING gives way first (its compact form, the one the sideways phone has) and the gap above the
# first card closes to the kit's least gap. Measure by the script how many of your point 3's cases that step closes
# alone ... and what is left for the fourth step. One sheet, the worst case of each window").
#
#   python3 assets-src/ui-kit/proof_levelup_order.py head-make
#   nice node tests/world/kit/stills.mjs --source --trial out/work/levelup/trial.json --lay out/work/levelup/head_lay.json \
#      --windows <one window> --out out/work/levelup/head level_up/<its two moments>     (once a window)
#   python3 assets-src/ui-kit/proof_levelup_order.py head-sheet <main short>
def side_plan():
    return json.loads((WORK / 'record.json').read_text())['plan']['phoneSideways']


class Compact(M.Full):
    """THE HEADING'S COMPACT FORM, as worded: the heading of the phone held sideways in the plan, read by name: its
    letters, and its pill as far under the letters' top as there. The heading's top stays where the window has it.
    The gap over the first card is the kit's least (F.STRIP_CLEAR) wherever the cards do not fit: Opt.place."""
    def __init__(self, shape, hand, z=1.0):
        super().__init__(shape, hand, z)
        (letters, top), (a, b) = side_plan()['letters'], side_plan()['pill']
        mine = self.p['letters'][1]
        self.was = self.p['pill'][1]
        self.p['letters'] = [min(letters, self.p['letters'][0]), mine]
        self.p['pill'] = [mine + a - top, mine + b - top]


class CompactFourth(Compact):
    fourth = True


class Gone(M.Full):
    """A MEASURE ALONE, not asked and not drawn: no heading and no pill (the level stands on the HUD's own plate):
    the cards rise to the kit's least gap under the HUD's build rows, or under its top strip where the rows fade."""
    def __init__(self, shape, hand, z=1.0):
        super().__init__(shape, hand, z)
        strip = max((e['box'][1] + e['box'][3]) / self.k for e in self.ground
                    if e['box'][1] / self.k < self.p['letters'][1] + self.p['letters'][0] and e['box'][3] / self.k < self.H / 4
                    and not e['name'].startswith(('weapon slot', 'relic slot', 'experience', 'clock')))
        low = strip if self.shape == 'phoneSideways' else max(strip, self.rows_bottom)
        self.p['pill'] = [low, low]

    def heading(self, queue):
        return []


class Faded(Compact):
    """A MEASURE ALONE, not asked and not drawn: the compact heading, and the HUD's build rows fade as they do on the
    phone held sideways (ruled for that window alone)."""
    fade_rows = True


# The worst case of each window that does not hold (the iPad holds every case): (window, hand, Text size)
WORST = [('phoneUpright', 'mine', 1.5), ('phoneSideways', 'mine', 1.5), ('wide', 'worst', 1.5)]
CASES = [('phoneUpright', 'mine', 1.25), ('phoneUpright', 'mine', 1.5), ('phoneUpright', 'worst', 1.5), ('phoneSideways', 'mine', 1.5),
         ('phoneSideways', 'worst', 1.5), ('wide', 'worst', 1.5)]
STEPS = [('rule', M.Full, 'BY THE RULE (KIT 60)'), ('compact', Compact, 'THE HEADING COMPACT, then the rule'), ('compact fourth', CompactFourth, 'THE HEADING COMPACT, the rule, then the fourth step'),
         ('gone', Gone, 'no heading at all, then the rule (a measure alone)'), ('faded', Faded, 'the heading compact and the build rows faded, then the rule (a measure alone)')]
HEAD_DRAWN = ['compact', 'compact fourth']


def short(note):
    """How far the cards end under the tools' badges: 0 where they fit."""
    return max(0.0, -note['gap_under'])


def head_make():
    record = json.loads((WORK / 'record.json').read_text())
    lay, notes = {}, []
    slots = {}
    for shape, which, z in CASES:
        hand = O.hand_of(O.HANDS[which])
        for step, kind, _ in STEPS:
            one = kind(shape, hand, z)
            elements = one.lay('E')
            moment = None
            if (shape, which, z) in WORST and step in HEAD_DRAWN:
                for start in HIDDEN:
                    elements = M.without(elements, start)
                moment = O.MOMENTS[slots.get(shape, 0)]
                slots[shape] = slots.get(shape, 0) + 1
                lay[f'{moment}_{one.family}'] = elements
            notes.append(dict(one.note, shape=shape, hand=which, z=z, step=step, moment=moment, W=one.W, H=round(one.H, 1),
                              letters=[round(v, 1) for v in one.p['letters']], pill=[round(v, 1) for v in one.p['pill']],
                              plain=[len(c['desc']) + len(c['stats']) for c in hand], words=[c['word'] for c in hand], mount=[c['mutation'] is not None for c in hand]))
    (WORK / 'head_lay.json').write_text(json.dumps(lay) + '\n')
    (WORK / 'head_record.json').write_text(json.dumps({'main': record['main'], 'notes': notes}, indent=1) + '\n')
    for n in notes:
        print(f"{n['shape']} {n['hand']} {at(n['z'])} {n['step']}: {n['moment']}; letters {n['letters']} pill {n['pill']}; card {n['card']}; gaps {n['gap_over']} / {n['gap_under']}; left out {n['left_out']}; sentence off {list(n.get('sentence_off', {}))}; short {short(n):.1f}")
    for shape in dict.fromkeys(s for s, _, _ in WORST):
        print(f"{shape}: " + ' '.join(f"level_up/{n['moment']}" for n in notes if n['shape'] == shape and n['moment']))


def head_says(n):
    """One note in words."""
    by = {n['shape']: 0}
    one = {'words': n['words'], 'left_out': n['left_out'], 'plain': n['plain'], 'mount': n['mount'], 'sentence_off': n.get('sentence_off', {}), 'sentence': n.get('sentence'),
           'card': n['card'], 'gap_over': n['gap_over'], 'gap_under': n['gap_under'], 'unfit': n['unfit']}
    return says({'x': one}, 'x', n['shape'])


def head_sheet(main_short):
    record = json.loads((WORK / 'head_record.json').read_text())
    if not record['main'].startswith(main_short):
        raise SystemExit(f"the lays were made on main {record['main'][:8]}, not {main_short}")
    notes = record['notes']
    F.PROOF.mkdir(exist_ok=True)
    sizes = F.windows()
    got, proved = {}, []
    for shape, which, z in WORST:
        w, h = sizes[shape]
        pair = [n for n in notes if (n['shape'], n['hand'], n['z']) == (shape, which, z) and n['moment']]
        for n in pair:
            im = F.still('head', n['moment'], shape)
            if im.size != (w, h):
                raise SystemExit(f"{shape} {n['step']}: {im.size}, not the window {w}x{h}")
            got[(shape, n['step'])] = im
        a, b = [got[(shape, step)] for step in HEAD_DRAWN]      # THE PROOF: the two stills of a window differ
        apart = F.apart(a, b)
        if apart == 0:
            raise SystemExit(f'{shape}: the two stills are EQUAL: no sheet')
        proved.append(f'{shape}: {HEAD_DRAWN[0]} and {HEAD_DRAWN[1]} differ in {apart} px of {w * h}')
    Z = O.Z
    pad, gap, size = 40, 28, 19
    dims = {shape: (round(sizes[shape][0] * Z), round(sizes[shape][1] * Z)) for shape, _, _ in WORST}
    uw, uh = dims['phoneUpright']
    sw = max(dims['phoneSideways'][0], dims['wide'][0])
    W = pad * 2 + 2 * uw + gap + 2 * gap + 2 * sw + gap
    canvas = Image.new('RGB', (W, 9000), F.SHEET_GROUND)
    d = ImageDraw.Draw(canvas)
    F.words(d, (pad, pad), 'Dusk Knight: Level Up at Text size 125 and 150, the heading gives way first: what it closes, what is left', 44, F.SHEET_GOLD)
    side = side_plan()
    head = [
        (F.SHEET_INK, f"NOT APPROVED, NOTHING CUT, nothing of it is built: a measure and a look. No take, no file of the game and no test moved. Drawn by the game's own painter from trial layouts on main {record['main'][:8]}; option E with the mount's change said in full; the cards' letters alone are at the Text size named (the HUD, the heading and the tools stand as at 100). Every figure is this script's measure of its own lay: STATED."),
        (F.SHEET_INK, f"THE STEP MEASURED (the lead, 4:34 AM MT): where the cards do not fit, the heading takes its compact form, the one the phone held sideways has in the plan (letters {side['letters'][0]:.0f} pt, the pill's foot {side['pill'][1] - side['letters'][1]:.1f} pt under the letters' top), its top where the window has it, and the gap over the first card closes to the kit's least gap ({F.STRIP_CLEAR} pt). Then the rule of 3:38 AM; then the fourth step (the first two plain lines)."),
        (F.SHEET_GOLD, WHAT),
        (F.SHEET_DIM, "Each window's worst case is drawn twice: with the compact heading and the rule alone (left), and with the fourth step after them (right). The stand-in field's two numbers and its mount health bar are not drawn."),
    ]
    y = O.text_block(d, pad, pad + 70, W - 2 * pad, None, head, 22) + 14
    top = y

    def cell(shape, which, z, x, y, width):
        low = y
        w, h = dims[shape]
        F.words(d, (x, y), f"{F.WINDOW_SAYS[shape].upper() if hasattr(F, 'WINDOW_SAYS') else shape}, {at(z)}, the {'same' if which == 'mine' else 'worst'} hand", 28, F.SHEET_GOLD)
        for j, step in enumerate(HEAD_DRAWN):
            n = next(n for n in notes if (n['shape'], n['hand'], n['z'], n['step']) == (shape, which, z, step))
            cx = x + j * (w + gap)
            for k, line in enumerate(F.wrap(dict((s, t) for s, _, t in STEPS)[step], 22, w)):
                F.words(d, (cx, y + 44 + k * 28), line, 22, (240, 150, 120) if n['unfit'] else F.SHEET_GOLD)
            canvas.paste(got[(shape, step)].resize((w, h), Image.LANCZOS), (cx, y + 108))
            low = max(low, O.text_block(d, cx, y + 108 + h + 10, w, None, [(F.SHEET_INK, t) for t in head_says(n)], size))
        return low + gap

    cell('phoneUpright', 'mine', 1.5, pad, top, uw)
    x1 = pad + 2 * uw + gap + 2 * gap
    y = cell('phoneSideways', 'mine', 1.5, x1, top, sw)
    y = cell('wide', 'worst', 1.5, x1, y, sw)
    table = []
    for shape, which, z in CASES:
        row = {n['step']: n for n in notes if (n['shape'], n['hand'], n['z']) == (shape, which, z)}
        fourth = row['compact fourth']
        gave = '; '.join(f"{w} {o} of {p}" for w, o, p in zip(fourth['words'], fourth['left_out'], fourth['plain']) if o)
        table.append((F.SHEET_INK, f"{shape}, {at(z)}, the {'same' if which == 'mine' else 'worst'} hand: by the rule short by {short(row['rule']):.1f} pt; with the compact heading short by {short(row['compact']):.1f} "
                                   f"(the heading's foot rises {row['rule']['pill'][1] - row['compact']['pill'][1]:.1f} pt); with the fourth step after it {'FITS' if not fourth['unfit'] else 'short by ' + format(short(fourth), '.1f')} (plain lines off: {gave}). "
                                   f"MEASURES ALONE: no heading at all, short by {short(row['gone']):.1f}; the compact heading with the build rows faded, short by {short(row['faded']):.1f}."))
    y = O.text_block(d, x1, y, 2 * sw + gap, 'THE TABLE: every case of KIT 60 that does not fit', table, 19)
    y = O.text_block(d, x1, y + 10, 2 * sw + gap, "THE KIT BUILDER'S FAULTS AND READING, worst first", [((240, 150, 120) if i == 0 else F.SHEET_INK, f'{i + 1}. {t}') for i, t in enumerate(HEAD_FAULTS)], 20)
    low = top + 108 + uh + 200
    canvas = canvas.crop((0, 0, W, max(y, low) + pad))
    stem = 'Dusk Knight - Level Up the heading gives way first at Text 125 and 150, the worst case of each window, not approved, nothing cut,'
    name = f"{stem} main {record['main'][:8]} - {canvas.size[0]}x{canvas.size[1]}.webp"
    for old in F.PROOF.glob(f'{stem} *'):
        old.unlink()
    how = F.save_webp(canvas, F.PROOF / name)
    least = min(proved, key=lambda line: int(line.split(' differ in ')[1].split(' px')[0]))
    print(f'level up, the heading first: {len(proved)} pairs of stills proven different before the sheet was written, none is equal; the least: {least}')
    print(f'  {name}  {(F.PROOF / name).stat().st_size} B, {how}')


# Written after the figures and the stills were looked at.
WHAT = ("WHAT THE STEP CLOSES ALONE: NONE of the six cases. It gains 1.3 pt on the upright phone (its heading, 47 pt letters, is all but the sideways phone's 44 already: the foot rises from 237.5 to 236.2), "
        "nothing on the phone held sideways (it has the compact form), nothing on the computer (its heading shrinks from 58 to 44 pt, but the cards there stand under the HUD's two build rows, not under the heading). "
        "The gap over the first card is at the kit's least already in every case of the phones. So the fourth step takes all that it took before: see the table.")
HEAD_FAULTS = [
    "THE HEADING'S FORM IS NOT WHAT COSTS THE ROOM; ITS ROW IS. On the upright phone the heading and its pill stand on a row of their own under the build rows, 69.5 pt from the rows' foot to the pill's foot. A MEASURE ALONE (not drawn, not asked; STATED): with no heading at all the upright phone's same hand at Text 125 fits with NOTHING giving way, its worst hand at 150 fits by the rule, and its same hand at 150 is short by 6.8 pt in the place of 76.3.",
    "On the computer the room is taken by the HUD's two build rows (the cards are wider than the room beside them). A MEASURE ALONE (STATED): with the rows faded as they are on the phone held sideways (ruled for that window alone) and the compact heading, its worst hand at 150 fits by the rule with 11.1 pt clear.",
    "On the phone held sideways no measure here closes Text 150: with no heading it is still short by 28.9 pt. There the fourth step, or a card that scrolls, is all that is left.",
    "MY PICK, for the lead's look (nothing built): at a Text size where the cards do not fit, on the upright phone the heading leaves its row (LEVEL UP is said by the open hand itself and the level stands on the HUD's plate), on the computer the build rows fade as on the sideways phone; then the rule; then the fourth step. It is against the ruling ONE PANEL, ONE MIDDLE only in that the title is not there at those sizes.",
    "With the fourth step a card can say nothing of what it does (the right-hand stills): Whetstone on the upright phone, the Lance on the computer.",
    "The stills' heading, HUD and tools do not grow with the Text size: the true room is smaller than drawn if any of them does.",
]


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
    if len(argv) >= 2 and argv[1] == 'head-make':
        return head_make()
    if len(argv) >= 3 and argv[1] == 'head-sheet':
        return head_sheet(argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv)
