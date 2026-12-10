#!/usr/bin/env python3
"""SIGNS A (the cards' builder): THE MOUNT BAND OF A CARD WHOSE PICK BRINGS A STAGE, a working sheet (the lead's order of
Dec 6, 2026, 12:19 PM MT: "a sheet first and nothing built before my word: the mount band of a card whose pick would
bring a stage, with the name alone as today beside the name and the one line of the stage, in ways E and F, computer
and upright phone at true size, with the longest of the 18 lines"; his ruling of 12:49 PM MT: the bound of the foot,
and "the sheet with its recipe beside it in references/working/ ...; the script beside your tests in your own folder;
no file of the kit folder moves").

HAND-SET, A LOOK, NOTHING BUILT: no line of src/, no layout and no test is moved by it. No ride and no replay stands
behind it: the hand is set below. It stands on the kit builder's scripts, RUN AS THEY STAND and not edited
(assets-src/ui-kit/proof_levelup_forms.py, proof_levelup_cards.mjs, proof_levelup_options.py: ways E and F), and the
stills are drawn by the game's own painter through the kit's trial of it (tests/world/kit/stills.mjs --trial --lay:
the tool's trial, NOT a moment of the game). It reads no clock and no random number.

The steps, from the tree's root, one at a time, nothing beside them (the working files go to out/work/levelup, the
build's scratch; the sheet alone goes to references/working/):
  python3 assets-src/ui-kit/proof_levelup_forms.py make HEAD HEAD HEAD          -> out/work/levelup/trial.json, record.json
  node assets-src/ui-kit/proof_levelup_cards.mjs                                -> out/work/levelup/cards.json
  python3 tests/app/hand-moment/sheets/mount_band_sheet.py make                 -> out/work/levelup/signs_mount_lay.json, signs_mount_record.json
  nice node tests/world/kit/stills.mjs --source --trial out/work/levelup/trial.json --lay out/work/levelup/signs_mount_lay.json \
      --windows wide,phoneUpright --out out/work/levelup/signs_mount \
      level_up/hand_fallback_only level_up/hand_held_card level_up/hand_pick_banish level_up/hand_pick_hold
  nice node tests/world/kit/stills.mjs --source --lay out/work/levelup/lay_none.json --windows wide,phoneUpright \
      --out out/work/levelup/signs_today level_up/hand_standard                 (today's hand, for the room its last row keeps)
  python3 tests/app/hand-moment/sheets/mount_band_sheet.py sheet <the tree's sha> <main's sha>   -> references/working/

What is typed here and is not the game's: the hand, the margins of a cut, the shares of the small windows, and the
brightnesses by which a still's px is read as ink, gold or the frame's dark line (places on a picture, not numbers of
the game). Way F on the computer is MINE (the planner gives the open card figures for the two phones alone): his row of
the phone held sideways, centred. Every width of words is the kit script's measure with the game's face file: STATED,
not the game's breaker. The rooms in px are MEASURED on the stills.
"""
import json
import sys
from pathlib import Path

import numpy as np

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / 'assets-src/ui-kit'))
import proof_levelup_forms as F  # noqa: E402
import proof_levelup_options as O  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

WORK = F.WORK
OUT = ROOT / 'references/working'
SHAPES = ['wide', 'phoneUpright']
HIDDEN = 'damage number'
LINES = sorted(((F.text_w(v, O.F_STAT), len(v), k) for k, v in F.TEXT.items() if k.startswith('card.mutation.') and k.endswith('.line')), reverse=True)
LONGEST = LINES[0][2]
STAGE = F.TEXT[LONGEST.replace('.line', '.name')]
HAND = [('relic_gamblers_bones', 1, ['run.card.badge_new'], 'AEEEE', None),
        ('rime_glaive', 3, ['run.card.badge_mutation'], 'FFAEE', STAGE),
        ('knight_lance', 5, ['run.card.badge_evolve_ready'], 'FFFFA', None)]
MOUNT = 1          # the card of the stage: the middle one
LANCE = "Knight's Lance"
ROW = O.F_OPEN + 2 * O.F_SLIM + 2 * O.F_GAP        # the planner's row of the phone held sideways


def is_line(item):
    return item['key'].startswith('card.mutation.') and item['key'].endswith('.line')


class WithLine(O.Opt):
    full = True


class Alone(O.Opt):
    def column(self, name, items, *a, **k):
        return super().column(name, [i for i in items if not is_line(i)], *a, **k)


COLUMNS = [('E alone', O.Opt, 'E'), ('E line', WithLine, 'E'), ('F alone', Alone, 'F'), ('F line', O.Opt, 'F')]


def box_of(elements, name, k):
    for e in elements:
        if e.get('name') == name:
            return e['box']
        got = box_of(e.get('children', []), name, k)
        if got:
            return got
    return None


def make():
    lay, notes = {}, {}
    hand = O.hand_of(HAND)
    word = hand[MOUNT]['word']
    for shape in SHAPES:
        notes[shape] = {}
        for slot, (name, cls, option) in enumerate(COLUMNS):
            one = cls(shape, hand)
            if option == 'F' and not one.touch:        # the computer: the planner gives F no figure there. MINE: his row of the phone held sideways, centred, on the computer's own card top
                O.F_ROW[shape] = ((one.W - ROW) / 2, (one.W + ROW) / 2)
                one.p['hint'] = [one.p['cards'][3], one.p['cards'][3]]      # no hint on a window of keys: the gap over is read from the cards' top
                keys = one.tools_top
                one.tools_top = lambda caps, keys=keys: keys('keys' if caps is None else caps)
            elements = one.opt_F(MOUNT) if option == 'F' else one.lay('E')
            elements = O.without(elements, HIDDEN)
            moment = O.MOMENTS[slot]
            lay[f'{moment}_{one.family}'] = elements
            notes[shape][name] = dict(one.note, moment=moment, k=one.k, W=one.W, H=round(one.H, 1), card_box=box_of(elements, f'card {word}', one.k), word=word)
            n = notes[shape][name]
            print(shape, name, moment, 'card', n['card'], 'lines', n['lines'], 'left out', n['left_out'], 'sentence', n.get('sentence'), 'gaps', n.get('gap_over'), n.get('gap_under'), 'fits', n.get('fits'), 'UNFIT' if n['unfit'] else 'FITS', n['unfit'], 'box', n['card_box'])
    (WORK / 'signs_mount_lay.json').write_text(json.dumps(lay) + '\n')
    (WORK / 'signs_mount_record.json').write_text(json.dumps({'longest': LONGEST, 'stage': STAGE, 'lines': LINES, 'shapes': notes}, indent=1) + '\n')
    print('longest', LONGEST, STAGE, LINES[0][:2], 'next', LINES[1])
    print('moments: ' + ' '.join(f'level_up/{m}' for m in O.MOMENTS[:len(COLUMNS)]))


def count(elements, start):
    return sum((1 if e.get('name', '').startswith(start) else 0) + count(e.get('children', []), start) for e in elements)


def at_125():
    """The script's measure with the cards' letters as at Text 125 (not drawn): what gives way, what does not fit."""
    out = {}
    hand = O.hand_of(HAND)
    for shape in SHAPES:
        for name, cls, option in COLUMNS:
            one = cls(shape, hand, 1.25)
            if option == 'F' and not one.touch:
                O.F_ROW[shape] = ((one.W - ROW) / 2, (one.W + ROW) / 2)
                one.p['hint'] = [one.p['cards'][3], one.p['cards'][3]]
                keys = one.tools_top
                one.tools_top = lambda caps, keys=keys: keys('keys' if caps is None else caps)
            one.opt_F(MOUNT) if option == 'F' else one.lay('E')
            out[(shape, name)] = (one.note['left_out'][MOUNT], [u for u in one.note['unfit'] if hand[MOUNT]['word'] in u], bool(one.note.get('sentence_off', {}).get(hand[MOUNT]['word'])))
    return out


# How a still's px is read (places on a picture, not numbers of the game): a px darker than DARK is ink or the frame's
# dark line; a row is clear when under CLEAR of it is dark; the frame's gold and its dark line fill a row (FULL) and
# end where they fill under HALF of it; the middle strip of a card (LEFT to RIGHT of its width) is read, clear of the corners.
DARK, CLEAR, FULL, HALF, LEFT, RIGHT = 70, 0.004, 0.9, 0.5, 0.08, 0.92


def room(im, box):
    """A card on a still (its box in px): how many px its lowest ink, and the foot of its last row's letters (a letter
    that hangs is under the foot: the lowest row holding at least HALF of the row's densest ink), stand over the
    frame's inner dark line. Read up from the box's lower edge: the gold, the dark line inside it, the clear rows."""
    x, y, w, h = [round(v) for v in box]
    c = np.asarray(im.convert('RGB')).astype(int)[y:y + h, x + int(w * LEFT):x + int(w * RIGHT)]
    dark = ((c.sum(axis=2) / 3) < DARK).mean(axis=1)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    gold = ((r > 220) & (g > 180) & (b < 120)).mean(axis=1)
    i = h - 1
    while i > 0 and gold[i] < FULL:
        i -= 1
    while i > 0 and gold[i] >= HALF:
        i -= 1
    while i > 0 and dark[i] <= FULL:
        i -= 1
    while i > 0 and dark[i] > HALF:
        i -= 1
    inner = i
    low = inner
    while low > 0 and dark[low] < CLEAR:
        low -= 1
    top = low
    while top > 0 and dark[top] >= CLEAR:
        top -= 1
    foot = low
    while foot > top and dark[foot] < HALF * dark[top:low + 1].max():
        foot -= 1
    return int(inner - low), int(inner - foot)


def cards_of(elements):
    out = []
    for e in elements:
        if e.get('name', '').startswith('card '):
            out.append((e['name'][5:], e['box']))
        out += cards_of(e.get('children', []))
    return out


SAYS = {'E alone': 'WAY E, THE NAME ALONE (as today)', 'E line': 'WAY E, THE NAME AND THE ONE LINE OF THE STAGE',
        'F alone': 'WAY F, the card open, THE NAME ALONE', 'F line': 'WAY F, the card open, THE NAME AND THE ONE LINE'}
WINDOW = {'wide': 'THE COMPUTER (1920 x 1080 px, 873 x 491 pt)', 'phoneUpright': 'THE UPRIGHT PHONE (1179 x 2556 px, 393 x 852 pt)'}
SHORT = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
FAMILY = {'wide': 'computer', 'phoneUpright': 'upright_phone'}
SMALL = {'wide': 0.29, 'phoneUpright': 0.2}
MARGIN = (20, 44, 20, 20)       # round a card's cut: left, over (the ribbon stands over the card), right, under
TODAY = 'hand_standard'         # today's hand, main's own layout, drawn with no lay


def sheet(sha, main):
    record = json.loads((WORK / 'signs_mount_record.json').read_text())
    lay = json.loads((WORK / 'signs_mount_lay.json').read_text())
    big = at_125()
    sizes = F.windows()
    got, proved = {}, []
    for shape in SHAPES:
        for name, n in record['shapes'][shape].items():
            im = F.still('signs_mount', n['moment'], shape)
            if im.size != sizes[shape]:
                raise SystemExit(f'{shape} {name}: {im.size}')
            got[(shape, name)] = im
        names = [k for k in got if k[0] == shape]
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                d = F.apart(got[a], got[b])
                if d == 0:
                    raise SystemExit(f'{shape}: {a[1]} and {b[1]} are EQUAL: no sheet')
                proved.append((d, f'{shape}: {a[1]} and {b[1]} differ in {d} px'))
    N = record['shapes']
    word = N['wide']['E alone']['word']

    # THE ROOMS, MEASURED on the stills. rooms[(shape, name)][card] = (lowest ink, the letters' foot) in px over the frame's inner line
    rooms, px = {}, {}
    for shape in SHAPES:
        for name, n in N[shape].items():
            sc = sizes[shape][0] / (n['W'] * n['k'])
            px[shape] = sizes[shape][0] / n['W']
            rooms[(shape, name)] = {card: room(got[(shape, name)], [v * sc for v in box]) for card, box in cards_of(lay[f"{n['moment']}_{FAMILY[shape]}"])}
    today = {}
    for shape in SHAPES:
        im = F.still('signs_today', TODAY, shape)
        own = json.loads((ROOT / f'src/ui/layouts/level_up/{TODAY}_{FAMILY[shape]}.json').read_text())
        sc = sizes[shape][0] / max(e['box'][2] for e in own['elements'])        # a layout's widest piece spans its window
        today[shape] = {card: room(im, [v * sc for v in box]) for card, box in cards_of(own['elements'])}
    # PICK (the lead, Dec 6, 12:49 PM MT: "the line stands only where its last row keeps at least the clear room the
    # plain rows of that card keep to the inner frame today; you measure that room, name it once by the card and not by
    # a typed number"). THE CARD'S FOOT: on the still of way E with the name alone, same window, the least room the
    # foot of a last plain row's letters keeps over the frame's inner line, over the cards that bring no stage. The
    # easiest reading to undo: one name, one line here. Not today's hand (main's layout), whose last rows stand nearer.
    # RULED YES by the lead, Dec 6, 1:00 PM MT: "the room a plain last row keeps to the inner frame on a card of the same
    # way and window. No wider foot is named." And: way F on the computer (my stand-in) "is not judged".
    foot = {shape: min(v[1] for card, v in rooms[(shape, 'E alone')].items() if card != word) for shape in SHAPES}
    line = {(shape, way): rooms[(shape, f'{way} line')][word] for shape in SHAPES for way in 'EF'}
    stands = {k: v[1] >= foot[k[0]] for k, v in line.items()}
    judged = {k: not (k[1] == 'F' and not O.Opt(k[0], O.hand_of(HAND)).touch) for k in line}        # way F where the planner gives it no figure is the stand-in: not judged
    NOT = 'NOT JUDGED (the lead, 1:00 PM: the stand-in, not a window the planner offers way F for)'

    def pt(n, shape):
        return f'{n} px ({n / px[shape]:.1f} pt)'

    def outcome(shape, way):
        ink, let = line[(shape, way)]
        return f"{SHORT[shape]}, way {way}: the line's last row keeps {pt(let, shape)} against a foot of {pt(foot[shape], shape)}: " + (NOT if not judged[(shape, way)] else 'THE LINE STANDS' if stands[(shape, way)] else f'THE LINE GIVES WAY, by {foot[shape] - let} px')

    pad, gap, size = 40, 28, 20
    probe = O.Opt('wide', O.hand_of(HAND))
    hidden = count(probe.lay('E'), HIDDEN)
    we, wl, pe, pl = N['wide']['E alone'], N['wide']['E line'], N['phoneUpright']['E alone'], N['phoneUpright']['E line']
    spare = {(sh, nm): next(f for f in N[sh][nm]['fits'] if f.startswith(word)).split(': ', 1)[1] for sh in SHAPES for nm in ('F alone', 'F line')}
    past = {sh: big[(sh, 'F line')][1] for sh in SHAPES}
    slim = [u for u in N['wide']['F line']['unfit']]
    others = {shape: ', '.join(f'{card} {v[1]}' for card, v in rooms[(shape, 'E alone')].items() if card != word) for shape in SHAPES}
    same = sorted({rooms[('phoneUpright', nm)][c][1] for nm in ('E alone', 'E line') for c in rooms[('phoneUpright', 'E alone')] if c != word})
    VERDICT[:] = [
        (F.SHEET_GOLD, "RULED BY THE LEAD, Dec 6, 12:49 PM MT, as the working order until Brandon picks a letter: the band keeps run.card.mutation_line; the one line of the stage stands under it in the card's plain letters wherever the card holds it by the one order of giving way; in way F the line is the first thing of the right column to give way; where it gives way the band stands alone and the stage card is read whole on the detail on demand. The box of way F is the planner's and does not grow for the line; in way E the three cards keep one height. NOTHING OF THE FACE IS BUILT before Brandon's letter: what is built is the fact (cardTold(state, card).mount: the element and the stage) and the detail on demand."),
        (F.SHEET_GOLD, "THE BOUND OF THE FOOT (the lead, 12:49 PM): the line stands only where its last row keeps at least the clear room the plain rows of the card keep to the inner frame. THE CARD'S FOOT, my pick of its measure, RULED YES by the lead at 1:00 PM (\"No wider foot is named\"): on the still of way E with the name alone, the same window, the least room the foot of a last plain row's letters keeps over the frame's inner dark line, on the cards that bring no stage. A letter that hangs (g, y) is under the foot and is not counted."),
        (F.SHEET_INK, f"MEASURED ON THESE STILLS, px read by brightness: the foot is {pt(foot['wide'], 'wide')} on the computer ({others['wide']}) and {pt(foot['phoneUpright'], 'phoneUpright')} on the upright phone ({others['phoneUpright']}). BY THE BOUND, AT TEXT 100: " + '; '.join(outcome(sh, w) for sh in SHAPES for w in 'EF') + '.'),
        (F.SHEET_INK, f"HOW FAR THAT IS TO BE TRUSTED: 1 px is what the rounding of a row to a px moves. The same plain last rows read {' and '.join(str(s) for s in same)} px on the two stills of way E on the upright phone. In the lay both ways give the line's last row the same foot as a plain row (the kit script's \"0.0 pt above its lower edge\" counts that foot in). So the line's last row is NOT on the frame in way F: it stands as far off as a plain row, to a px. Way F on the computer is my stand-in, not the planner's, and is not judged."),
        (F.SHEET_INK, f"AT TEXT 100 BOTH WAYS HOLD THE LONGEST LINE IN THEIR BOX. WAY E: the line is {wl['sentence'][word][0]} lines under the band on the computer ({wl['sentence'][word][1]} pt with its gap: the three cards go from {we['card'][1]} to {wl['card'][1]} pt, the clear room over and under them from {we['gap_over']} to {wl['gap_over']} pt) and {pl['sentence'][word][0]} lines on the upright phone ({pl['sentence'][word][1]} pt: the row goes from {pe['card'][1 + MOUNT]} to {pl['card'][1 + MOUNT]} pt, the clear room from {pe['gap_over']} to {pl['gap_over']} pt). WAY F: the open card holds the band (2 lines: the right column is narrower than the band's words) and the line in the planner's box with nothing to spare under the foot (the name alone: {spare[('wide', 'F alone')]})."),
        (F.SHEET_INK, f"AT TEXT 125 (the script's measure, not drawn: STATED) NEITHER KEEPS IT. WAY E by the working order of giving way (the lead, 3:38 AM: plain lines from the last up to the third, then the line of the stage; the band and the first two plain lines never): the line gives way on both windows and the band stays alone. WAY F: with every plain line it may leave off, the open card with the line still runs past its box ({'; '.join(past['wide'])} on the computer; {'; '.join(past['phoneUpright'])} on the upright phone), so by the ruling the line gives way there first."),
    ]
    t = today
    band = {shape: rooms[(shape, 'E alone')][word][0] for shape in SHAPES}
    hang = rooms[('phoneUpright', 'E alone')][LANCE]
    FAULTS[:] = [
        f"WAY F, the line under the band: nothing to spare. Its last row stands {line[('wide', 'F')][1]} px over the frame's inner line on the computer and {line[('phoneUpright', 'F')][1]} px on the upright phone, a plain row's foot and no more; one letter size more, or a stage name that breaks the band differently, and it is past the box. (My first words of this fault, \"0.0 pt above its lower edge\", read as if it stood ON the frame: it does not.)",
        "WAY F: the band is 2 lines (\"Your mount gains / Frost Breath.\") and its horseshoe stands at the middle of the two; the name of the stage is alone on the second line. A longer name is not drawn here.",
        f"WAY E on the computer: the three cards are one height, so the two cards without a stage grow {wl['card'][1] - we['card'][1]:.1f} pt of bare parchment for the third card's line (seen in the small whole window). TAKEN by the lead, 12:49 PM.",
        "WAY E: the line is on the face at Text 100 and gone at Text 125 (the script's measure): the same card says more or less of the mount by the Text size alone. TAKEN: the band and the detail always say it.",
        "WAY E on the upright phone: the line breaks \"... a short cold cone / that Chills.\": two words alone on its last line. TAKEN.",
        "WAY F ON THE COMPUTER is my stand-in, not the planner's: " + ('; '.join(slim) if slim else 'no fault of its own measured') + '.',
        "WAY F with the stage's card NOT open is not drawn: a slim card keeps one line, the band (the kit builder's slim_line), and has no room for the line of the stage.",
        "NOT DRAWN: Text 125 and 150; the iPad and the phone held sideways; a stage of a longer name; any motion. The hand is set by hand, not dealt by a ride.",
        f"NEW, FOUND BY THE MEASURE, way E with the name alone: the band, as the last row of its card, stands {band['phoneUpright']} px over the frame's inner line on the upright phone and {band['wide']} px on the computer, nearer than a plain row. ITS CURE, nothing built: the card's foot under the band grows (or the band lifts) by {pt(foot['phoneUpright'] - band['phoneUpright'], 'phoneUpright')} on the upright phone and by {pt(foot['wide'] - band['wide'], 'wide')} on the computer, and the band keeps the card's foot.",
        f"NEW, FOUND BY THE MEASURE, way E on the upright phone: a last row with a letter that hangs (Knight's Lance, \"damage\") brings its ink to {hang[0]} px of the frame's inner line; the foot of its letters stands at {hang[1]} px, so the hang is {hang[1] - hang[0]} px deep. ITS CURE, nothing built: the last row lifts (or the card's foot grows) by the depth of the hang, {pt(hang[1] - hang[0], 'phoneUpright')}, and the hanging ink keeps the card's foot; a lift of {max(v[0] for v in t['phoneUpright'].values()) - hang[0]} px gives it the {max(v[0] for v in t['phoneUpright'].values())} px today's hand keeps.",
        "TODAY'S HAND (main's own layout, level_up/hand_standard, drawn with no lay; not on this sheet) keeps less: the lowest ink of its last rows stands " + ', '.join(f"{v[0]}" for v in t['wide'].values()) + " px over the inner line on the computer and " + ', '.join(f"{v[0]}" for v in t['phoneUpright'].values()) + " px on the upright phone (" + ', '.join(t['wide']) + "; a card shorter than its box keeps more). That is why the foot is not measured on it.",
    ]

    def cut(shape, name):
        n = record['shapes'][shape][name]
        sc = sizes[shape][0] / (n['W'] * n['k'])
        x, y, w, h = [v * sc for v in n['card_box']]
        return got[(shape, name)].crop((round(x) - MARGIN[0], round(y) - MARGIN[1], round(x + w) + MARGIN[2], round(y + h) + MARGIN[3]))

    def under(shape, name):
        n = record['shapes'][shape][name]
        c = n['card']
        way = name[0]
        out = []
        if way == 'E':
            if shape == 'wide':
                out.append(f"Each of the three cards {c[0]} x {c[1]} pt (one height for the three); {n['gap_over']} pt clear over them, {n['gap_under']} under.")
            else:
                out.append(f"This row {c[0]} x {c[1 + MOUNT]} pt (each row as tall as its lines); {n['gap_over']} pt clear over the rows, {n['gap_under']} under.")
            sent = (n.get('sentence') or {}).get(n['word'])
            if sent:
                out.append(f"The line of the stage: {sent[0]} lines in the card's whole width, {sent[1]} pt of its height with its gap. The band: 1 line.")
            else:
                out.append('The band: 1 line. What the stage does is not said on the face.')
        else:
            fit = next(f for f in n['fits'] if f.startswith(n['word']))
            out.append(f"The open card {c[0]} x {O.F_CARD_H} pt, the planner's box; {fit.split(': ', 1)[1]} (the script counts the foot in).")
            out.append('The band: 2 lines in the right column' + (', and the line of the stage 3 lines under it.' if name.endswith('line') else '. What the stage does is not said on the face.'))
        ink, let = rooms[(shape, name)][n['word']]
        if name.endswith('line'):
            out.append(f"MEASURED on this still: the foot of the line's last row stands {pt(let, shape)} over the frame's inner line; the card's foot is {pt(foot[shape], shape)}. BY THE BOUND " + (NOT + '.' if not judged[(shape, way)] else 'THE LINE STANDS.' if stands[(shape, way)] else f'THE LINE GIVES WAY, by {foot[shape] - let} px.'))
        else:
            out.append(f"MEASURED on this still: the lowest ink of this card stands {pt(ink, shape)} over the frame's inner line" + ('; it is the band.' if way == 'E' else '.'))
        left, unfit, held = big[(shape, name)]
        out.append(f"Text 125 (the script's measure, not drawn): {'the last ' + str(left) + ' of its 3 plain lines give way' if left else 'nothing gives way'}" + ('; THE LINE OF THE STAGE ITSELF GIVES WAY (the working order of 3:38 AM: the band stays alone)' if held else '') + ('; fits.' if not unfit else '; DOES NOT FIT: ' + '; '.join(unfit) + '.'))
        return out

    W = pad * 2 + 2 * max(cut('phoneUpright', n).size[0] for n in SAYS) + gap
    canvas = Image.new('RGB', (W, 14000), F.SHEET_GROUND)
    d = ImageDraw.Draw(canvas)
    F.words(d, (pad, pad), "Dusk Knight: Level Up, the mount band of a card whose pick brings a stage", 44, F.SHEET_GOLD)
    longest = F.TEXT[record['longest']]
    second = record['lines'][1]
    head = [
        (F.SHEET_INK, f"HAND-SET, NOT APPROVED, NOTHING BUILT: a working sheet by SIGNS A (the cards' builder) on the lead's word of Dec 6, 12:19 PM MT, beside Brandon's wish of Dec 6, 12:18 AM. No line of the game and no test moved. No ride and no replay stands behind it: the hand is set by this script (Gambler's Bones new, Rime Glaive rank 2 to 3 with the stage {record['stage']}, Knight's Lance rank 4 to 5), and whether that pick brings that stage in a ride is NOT checked."),
        (F.SHEET_INK, f"DRAWN by the game's own painter through the kit's trial of it (tests/world/kit/stills.mjs --source --trial --lay: the tool's trial, not a moment of the game), on the tree of {sha[:8]} (it holds main {main[:8]}), from the kit builder's ways E and F (assets-src/ui-kit/proof_levelup_options.py, run as it stands; its gaps and pads are his). Text size 100."),
        (F.SHEET_INK, f"THE LINE: the longest of the 18 lines of the mount's stages (src/data/text.json, card.mutation.<stage>.line): \"{longest}\" ({record['lines'][0][1]} letters; {record['lines'][0][0]:.1f} pt wide at 13 pt by this script's measure with the game's face file: STATED, not the game's breaker). The next: {second[1]} letters, {second[0]:.1f} pt ({F.TEXT[second[2].replace('.line', '.name')]}). The band's words are run.card.mutation_line."),
        (F.SHEET_INK, "TRUE SIZE: each card below is cut out of its still at 1 px of the window to 1 px of this sheet. The whole windows under them are small (their share is said) and show where the card stands."),
        (F.SHEET_DIM, f"WAY F ON THE COMPUTER IS MINE: the planner gives the open card figures for the two phones alone. Here his row of the phone held sideways (open {O.F_OPEN:.0f}, slim {O.F_SLIM:.0f}, between {O.F_GAP:.0f} pt, {O.F_CARD_H:.0f} tall) stands centred on the computer's own card top. A fault of a slim card there is this stand-in's, not the band's."),
        (F.SHEET_DIM, f"THE TWO NUMBERS of the made-up field are NOT DRAWN: every piece named \"damage number ...\" is taken out of each lay (the lead, 3:02 AM). ({hidden} pieces in a lay of the computer). The pt under a card are this script's measure of its own lay: STATED. The px are MEASURED on the still."),
    ]
    y = O.text_block(d, pad, pad + 70, W - 2 * pad, None, head, 22) + 14
    for shape in SHAPES:
        F.words(d, (pad, y), WINDOW[shape], 32, F.SHEET_GOLD)
        y += 52
        for way in ('E', 'F'):
            low = y
            x = pad
            for name in (f'{way} alone', f'{way} line'):
                im = cut(shape, name)
                F.words(d, (x, y), SAYS[name], 24, F.SHEET_GOLD)
                canvas.paste(im, (x, y + 38))
                low = max(low, O.text_block(d, x, y + 38 + im.size[1] + 8, max(im.size[0], 560), None, [(F.SHEET_INK, t) for t in under(shape, name)], size))
                x += max(im.size[0], 560) + gap
            y = low + gap
        z = SMALL[shape]
        w, h = round(sizes[shape][0] * z), round(sizes[shape][1] * z)
        F.words(d, (pad, y), f'The four whole windows, at {z:.2f} of their px (not true size): E alone, E with the line, F alone, F with the line', 20, F.SHEET_DIM)
        y += 32
        for j, name in enumerate(SAYS):
            canvas.paste(got[(shape, name)].resize((w, h), Image.LANCZOS), (pad + j * (w + gap), y))
        y += h + gap + 10
    y = O.text_block(d, pad, y, W - 2 * pad, 'THE RULING, THE BOUND AND WHAT THE STILLS GIVE', [(c, t) for c, t in VERDICT], 22)
    y = O.text_block(d, pad, y + 10, W - 2 * pad, 'FAULTS (seen by eye on these stills unless a figure stands)', [(F.SHEET_INK, f'{i + 1}. {t}') for i, t in enumerate(FAULTS)], 22)
    canvas = canvas.crop((0, 0, W, y + pad))
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob(NAME.format('*')):
        old.unlink()
    out = OUT / NAME.format(f'{canvas.size[0]}x{canvas.size[1]}')
    how = F.save_webp(canvas, out)
    least = min(proved)
    print(f'{len(proved)} pairs of stills proven different, the least: {least[1]}')
    print(out.name, out.stat().st_size, 'B', how)
    for shape in SHAPES:
        print(shape, 'the foot', foot[shape], 'px;', '; '.join(f"{name}: " + ', '.join(f'{card} {v[0]}/{v[1]}' for card, v in rooms[(shape, name)].items()) for name in SAYS))
        print(shape, 'today:', ', '.join(f'{card} {v[0]}/{v[1]}' for card, v in today[shape].items()))
        for way in 'EF':
            print(' ', outcome(shape, way))
    for k, v in big.items():
        print('Text 125', k, v)


NAME = 'Dusk Knight - Working - Level Up mount band with the line of the stage, ways E and F, hand-set, nothing built - {}.webp'
VERDICT = []
FAULTS = []


if __name__ == '__main__':
    if sys.argv[1] == 'make':
        make()
    else:
        sheet(sys.argv[2], sys.argv[3])
