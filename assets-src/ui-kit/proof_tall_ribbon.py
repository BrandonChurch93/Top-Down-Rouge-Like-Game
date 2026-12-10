#!/usr/bin/env python3
"""THE CHEST RIBBON, AS IT STANDS AND AS THE TALL RIBBON THE PACK SHIPS: ONE SHEET FOR THE LEAD'S LOOK (KIT 71; the
lead's row of Dec 6, 2026, 10:17 AM MT: "a tall kind of the chest ribbon whose flat face holds capitals + tail + 2
clear rows on both sides in the four windows at Text 100 and 150, made the way KIT 69 made the tall name plate (cost
in megabytes first; one sheet as it stands beside the tall one, the same script)"; his word of 10:42 AM MT: "the
one sheet shows the band at 300 percent in the computer's and the upright phone's window; if a mirror line can be
found by the eye there, lay the rows un-mirrored from another stretch of the same ribbon ... no wiring before I
have looked").

Steps, from the repo's root (S = node tests/world/kit/stills.mjs --source --text 150, M = chest/<each moment below>;
each drawing twice, with its words and with --wordless into the folder of the same name with _bare):

  $S --out out/work/tallr/now $M
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_tall_ribbon.py lay
  $S --lay out/work/tallr/lay_tall.json --out out/work/tallr/tall $M
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_tall_ribbon.py sheet "<the main the stills hold, for the file's name>" "<the head they were made on, in words, for the foot>"

WHAT IS THE GAME'S AND WHAT IS THE SHEET'S. Both states are PAINTED BY THE GAME'S OWN COMPOSER AND PAINTER from the
source. `now` is the moment as the carried layouts hold it. `tall` is the same moment through the stills tool's
trial (`--lay`): every ribbon of a card (an element of the part section.strip in its state iron) drawn as the part
section.strip.iron.tall and made as much higher as the tall picture is higher than the kept one (its box's height
times the two pictures' heights, raised to the layout's next half unit), so rim and studs are drawn alike; IT
GROWS ABOUT ITS OWN MIDDLE (the upper half of what it grows cut down to a half unit) and NOTHING ELSE IS MOVED: not
the name, not the card, not the picture over the ribbon nor the lines under it. The tool's trial, NOT a moment of
the game. No layout is written and nothing of src/ is touched. THE NAME'S LINE IS THE COMPOSER'S OWN: its table of
plates' faces (src/ui/part-edges.json) has no row of the tall ribbon, so the name stands where the composer sets a
word on a plate it does not know.

WHAT IS MEASURED before the sheet is written, a ribbon of a moment, a window and a Text size a row (a ribbon on a
turned card is not read by rows and is said): the ribbon's height, the face (the rows under the letters' own
columns whose light is within FACE of the light at the letters' middle row, as tests/world/kit/lay_measure.mjs
reads it), the capital's rows, the tail, the clear rows over the capital and under the tail's room (a name with no
tail is given the room of the greatest tail measured here, as a share of its capital), and that the two cuts
differ (a sheet of two states is not written when they do not). It is also measured that outside the cards the two
stills are the same px for px. Reads no clock and no random number. Needs Pillow and numpy.
"""
import copy
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE / 'tall'))

WORK = ROOT / 'out/work/tallr'
PROOF = HERE / 'proof'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
SCREEN = 'chest'
LAYOUTS = ROOT / 'src/ui/layouts' / SCREEN
MOMENTS = ['chest_summary_no_redraw', 'chest_overflow', 'chest_peak_one', 'chest_peak_three']
SHOWN = MOMENTS[0]          # the cuts on the sheet: the three names of the Treasure summary; the other moments are measured and said
PART, STATE, TALL_PART = 'section.strip', 'iron', 'section.strip.iron.tall'
KEPT_ROW = 'section.strip.iron'
WINDOWS = [('wide', 'computer', 'the computer'), ('ipad', 'ipad', 'the iPad'), ('phoneUpright', 'upright_phone', 'the upright phone'), ('phoneSideways', 'sideways_phone', 'the sideways phone')]
ZOOMED = ['wide', 'phoneUpright']   # the lead's word: the band at 300 percent in the computer's and the upright phone's window
ZOOM = 3
TEXTS = [('', 'Text 100'), ('_t150', 'Text 150')]
SHOWN_TEXT = '_t150'
REGISTER = json.loads((ROOT / 'public/assets/ui/kit/register.json').read_text())['parts']
CLEAR = 2                   # the lead's, Dec 6, 2026, 6:41 AM MT: "2 clear rows of the face under it"; 7:21 AM: over the capital as well
FACE = 4                    # the lead's, the same mail: "within 4 of the face's own"
INK = 24                    # tests/world/kit/lay_measure.mjs, INK: where a letter stands
ROOM = 28                   # px of the still shown about a ribbon on the sheet
HALF = 2                    # the layouts lay a box on half units
PAD, GAP = 28, 10
WIDE = 2400                 # px of the sheet's rows of cuts
INKC, SOFT, BACK = (236, 226, 204), (176, 168, 150), (22, 21, 20)
MOVES = [(90, 90, 90), (200, 90, 90), (90, 190, 90), (90, 120, 220), (210, 200, 90), (200, 90, 200), (90, 200, 200), (240, 160, 60), (160, 90, 240)]


def font(size):
    return ImageFont.truetype(str(FONT), size)


def elements(moment, family, text):
    return json.loads((LAYOUTS / f'{moment}_{family}{text}.json').read_text())['elements']


def is_ribbon(e):
    return e.get('part') == PART and e.get('state') == STATE or e.get('part') == TALL_PART


def ribbons(els, x=0.0, y=0.0, turned=False, seen=None):
    """Every ribbon of the layout with its name: (the card's name, the ribbon's box and the name's, in units of the
    layout from the window's corner, whether a holder of it is turned, the name's element, (the card's box, its
    turn, whether the ribbon and as much again over and under it lie inside the holder that scrolls it, if one does))."""
    for e in els:
        kids = e.get('children')
        if not kids or 'box' not in e: continue
        ox, oy, turn = x + e['box'][0], y + e['box'][1], turned or bool(e.get('rotate'))
        inside_of = (oy, oy + e['box'][3]) if e.get('clip') else seen
        for k in kids:
            if is_ribbon(k):
                rb = k['box']
                inside = [n for n in kids if 'style' in n and 'box' in n and rb[1] <= n['box'][1] + n['box'][3] / 2 <= rb[1] + rb[3]]
                if len(inside) != 1: raise SystemExit(f'{e.get("name")}: its ribbon holds {len(inside)} words, not one')
                nb = inside[0]['box']
                yield e['name'], [ox + rb[0], oy + rb[1], rb[2], rb[3]], [ox + nb[0], oy + nb[1], nb[2], nb[3]], turn, inside[0], ([ox, oy, e['box'][2], e['box'][3]], e.get('rotate', 0), seen is None or seen[0] <= oy + rb[1] - rb[3] and oy + rb[1] + rb[3] * 2 <= seen[1])
        yield from ribbons(kids, ox, oy, turn, inside_of)


def grown(high):
    """A ribbon's height as the tall part, and how far its top goes up: the two pictures' heights, on half units."""
    tall = math.ceil(high * REGISTER[TALL_PART]['size'][1] / REGISTER[KEPT_ROW]['size'][1] * HALF) / HALF
    return tall, math.floor((tall - high) / 2 * HALF) / HALF


def taller(els):
    """The layout's elements with every card's ribbon the tall part, grown about its middle; nothing else changed."""
    out = copy.deepcopy(els)
    def walk(nodes):
        for e in nodes:
            if is_ribbon(e):
                high, up = grown(e['box'][3])
                e['part'], e['box'] = TALL_PART, [e['box'][0], e['box'][1] - up, e['box'][2], high]
                e.pop('state', None)
            walk(e.get('children', []))
    walk(out)
    return out


def newly_under(els):
    """What of a card the grown ribbon lies on that the kept one does not: (the card's name, the thing's name less
    the card's item, units of the layout it lies on it), read from the boxes of the ribbon's neighbours in its card."""
    for e in els:
        kids = e.get('children', [])
        for k in kids:
            if not is_ribbon(k): continue
            high, up = grown(k['box'][3])
            top, foot = k['box'][1] - up, k['box'][1] - up + high
            item = e['name'].replace(' card', '')
            for n in kids:
                if n is k or 'box' not in n or 'style' in n: continue
                n_top, n_foot = n['box'][1], n['box'][1] + n['box'][3]
                was = min(n_foot, k['box'][1] + k['box'][3]) - max(n_top, k['box'][1])
                now = min(n_foot, foot) - max(n_top, top)
                if now > max(was, 0): yield e['name'], n['name'].replace(item, '').strip(), now - max(was, 0)
        yield from newly_under(kids)


def still(which, moment, window, text):
    return np.asarray(Image.open(WORK / which / SCREEN / f'{moment}_{window}{text}.png').convert('RGB')).astype(int)


def px_box(box, unit):
    return int(round(box[0] * unit)), int(round(box[1] * unit)), int(round((box[0] + box[2]) * unit)), int(round((box[1] + box[3]) * unit))


def read(a, b, unit, ribbon, word):
    """A ribbon's rows in one pair of stills (with its words `a`, bare `b`): the face, the capital, the line the
    letters stand on, the tail. Rows are px of the still."""
    x0, y0, x1, y1 = px_box([min(ribbon[0], word[0]), min(ribbon[1], word[1]), max(ribbon[0] + ribbon[2], word[0] + word[2]) - min(ribbon[0], word[0]), max(ribbon[1] + ribbon[3], word[1] + word[3]) - min(ribbon[1], word[1])], unit)
    over = a[y0:y1, x0:x1] - b[y0:y1, x0:x1]
    ink = (np.abs(over).max(axis=2) > INK) & (over.sum(axis=2) > 0)      # the letters' own px: lighter than the ribbon (their shadow is not a letter)
    rows = np.where(ink.any(axis=1))[0]
    if rows.size == 0: raise SystemExit('a ribbon shows no letter')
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
        while last < len(cols) and cols[last]: last += 1
        own = np.where(ink[top:end + 1, first:last].any(axis=1))[0]
        caps.append((top + int(own.min()), top + int(own.max())))
    inked = np.where(ink.any(axis=0))[0]
    light = b[y0:y1, x0 + int(inked.min()):x0 + int(inked.max()) + 1].mean(axis=(1, 2))
    mid = int(round((int(rows.min()) + int(rows.max())) / 2))
    lo = hi = mid
    while lo > 0 and abs(light[lo - 1] - light[mid]) <= FACE: lo -= 1
    while hi < len(light) - 1 and abs(light[hi + 1] - light[mid]) <= FACE: hi += 1
    # the lead's bound of 8:08 AM MT, as plateHolds of tests/world/kit/lay_measure.mjs reads it: "the last row whose
    # light is within 4 levels of the face's light beside the word's foot"; the capital's first row alike
    cap, base = caps[0][0], caps[-1][1]
    if base > hi:
        y = hi
        while y < base and abs(light[y + 1] - light[hi]) <= FACE: y += 1
        if y == base: hi = y
    if base <= hi:
        hi = base
        while hi < len(light) - 1 and abs(light[hi + 1] - light[base]) <= FACE: hi += 1
    if cap >= lo:
        lo = cap
        while lo > 0 and abs(light[lo - 1] - light[cap]) <= FACE: lo -= 1
    top_ribbon = int(round(ribbon[1] * unit)) - y0
    return {'top': top_ribbon, 'high': int(round((ribbon[1] + ribbon[3]) * unit)) - int(round(ribbon[1] * unit)), 'face': (lo, hi), 'cap': caps[0], 'base': caps[-1][1],
            'tail': int(rows.max()) - caps[-1][1], 'lines': len(lines), 'capital': caps[0][1] - caps[0][0] + 1}


def clear(r, share):
    room = max(r['tail'], int(round(share * r['capital'])))
    return r['cap'][0] - r['face'][0], r['face'][1] - (r['base'] + room), room


def cells():
    for moment in MOMENTS:
        for window, family, called in WINDOWS:
            for text, text_called in TEXTS:
                yield moment, window, family, called, text, text_called, elements(moment, family, text)


def cut(img, box, room=ROOM):
    x0, y0, x1, y1 = box
    return Image.fromarray(img[max(0, y0 - room):y1 + room, max(0, x0 - room):x1 + room].astype('uint8'))


def main(argv):
    if argv[0] == 'lay':
        lay = {}
        for moment, window, family, called, text, text_called, els in cells():
            lay[f'{moment}_{family}{text}'] = taller(els)
            for card, rb, nb, turn, name, _ in ribbons(els):
                high, up = grown(rb[3])
                print(f'{moment}_{family}{text}', card, 'the ribbon', rb[3], 'to', high, f'({up} up, {high - rb[3] - up} down)', 'turned' if turn else '')
        (WORK / 'lay_tall.json').write_text(json.dumps(lay))
        return
    main_sha, head_said = argv[1], argv[2] if len(argv) > 2 else argv[1]
    measured, shown, zoomed, said, low, off_line, turned_said, hidden, under = {}, {}, {}, [], [], [], [], [], {}
    differ_all = cells_all = 0
    # the room of a tail: the greatest share a tail takes of its capital among the names as they stand
    reads = {}
    for moment, window, family, called, text, text_called, els in cells():
        a, b = still('now', moment, window, text), still('now_bare', moment, window, text)
        ta, tb = still('tall', moment, window, text), still('tall_bare', moment, window, text)
        unit = a.shape[1] / next(e for e in els if e.get('bleed'))['box'][2]
        laid = taller(els)
        for _, thing, by in newly_under(els):
            under[thing] = (min(under.get(thing, (by, by))[0], by), max(under.get(thing, (by, by))[1], by))
        # outside the cards the two stills are the same px for px
        cards = np.zeros(a.shape[:2], bool)
        for _, _, _, _, _, (card_box, turn_by, _) in ribbons(els):
            x0, y0, x1, y1 = px_box(card_box, unit)
            spread = int(math.ceil(max(card_box[2], card_box[3]) * unit * abs(math.sin(math.radians(turn_by))))) + ROOM
            cards[max(0, y0 - spread):y1 + spread, max(0, x0 - spread):x1 + spread] = True
        if ((np.abs(a - ta).max(axis=2) > 0) & ~cards).any(): raise SystemExit(f'{moment}, {called}, {text_called}: the two stills differ outside the cards; no sheet is written')
        for (card, rb, nb, turn, name, (_, _, in_sight)), (_, trb, tnb, _, _, _) in zip(ribbons(els), ribbons(laid)):
            key = (moment, window, text, card)
            if not in_sight:               # a card under the fold of the holder that scrolls the cards: its ribbon is not in the still
                hidden.append(f'{moment}, {called}, {text_called}, {card}')
                continue
            box = px_box(trb, unit)
            ca, cb = cut(a, box), cut(ta, box)
            differ = int((np.abs(np.asarray(ca).astype(int) - np.asarray(cb).astype(int)).max(axis=2) > 0).sum())
            if differ == 0: raise SystemExit(f'{moment}, {called}, {text_called}, {card}: the two cuts are the same px for px; no sheet is written')
            differ_all += differ
            cells_all += 1
            if moment == SHOWN:
                shown.setdefault((window, text), []).append((card, ca, cb))
                if window in ZOOMED and text == SHOWN_TEXT and card == next(iter(ribbons(els)))[0]:
                    zoomed[window] = (card, cut(tb, box, 0), cut(ta, box, 0))
            if turn:
                turned_said.append(f'{moment}, {called}, {text_called}, {card}')
                continue
            reads[key] = (read(a, b, unit, rb, nb), read(ta, tb, unit, trb, tnb), called, text_called, name['size'])
    share = max(r[0]['tail'] / r[0]['capital'] for r in reads.values())
    for (moment, window, text, card), (now, tall, called, text_called, size) in reads.items():
        n_over, n_under, n_room = clear(now, share)
        t_over, t_under, t_room = clear(tall, share)
        where = f'{moment}, {called}, {text_called}, {card.replace(" card", "")}'
        rows_of = lambda r: f'{r["high"]} px high, the face rows {r["face"][0] - r["top"]} to {r["face"][1] - r["top"]} ({r["face"][1] - r["face"][0] + 1}), the capital from row {r["cap"][0] - r["top"]}, the letters stand on row {r["base"] - r["top"]}, the tail {r["tail"]} rows'
        line = f'{where} (the name at {size}, {now["lines"]} line{"" if now["lines"] == 1 else "s"}): AS IT STANDS {rows_of(now)}; clear over {n_over}, under a tail\'s room of {n_room} rows {n_under}. THE TALL RIBBON {rows_of(tall)}; clear over {t_over}, under a tail\'s room of {t_room} rows {t_under}.'
        print('MEASURED', line)
        measured[(moment, window, text, card)] = (n_over, n_under, t_over, t_under, now, tall)
        if t_over + t_under < CLEAR + CLEAR: low.append(f'{where} ({now["lines"]} line{"" if now["lines"] == 1 else "s"}): {t_over} over, {t_under} under')
        elif min(t_over, t_under) < CLEAR: off_line.append(f'{where}: {t_over} over, {t_under} under')
        if min(n_over, n_under) < CLEAR: said.append(where)
    print(f'the room of a tail: {share:.4f} of its capital; {cells_all} ribbons in the stills ({len(hidden)} more under the fold), {len(reads)} read by rows, {len(turned_said)} on turned cards; as they stand {len(said)} leave fewer than {CLEAR} clear rows on a side; the tall ribbon: {len(low)} too low, {len(off_line)} with the rows there and the line off')
    for line in low: print('TOO LOW', line)
    for line in off_line: print('THE LINE', line)

    # ---- the sheet
    f_head, f_small = font(34), font(22)
    lines_high = 30
    rows = []                              # (words, [pictures in a row])
    for window, family, called in WINDOWS:
        text = SHOWN_TEXT if (window, SHOWN_TEXT) in shown else ''     # a window whose summary holds no ribbon at the greater Text size is shown at Text 100, and said
        text_called = dict(TEXTS)[text]
        cuts = shown[(window, text)]
        while sum(c[1].width for c in cuts) + GAP * (len(cuts) - 1) > WIDE: cuts = cuts[:-1]      # as many of the window's names as the sheet's width holds
        label = lambda card: ' / '.join(f'{c.replace(" card", "")}: ' + (f'over {measured[(SHOWN, window, text, c)][i]}, under {measured[(SHOWN, window, text, c)][i + 1]}' if (SHOWN, window, text, c) in measured else 'turned, not read') for c, _, _ in cuts for i in [card])
        rows.append(([f'{called[0].upper() + called[1:]}, the Treasure summary, {text_called}{'' if text == SHOWN_TEXT else ' (at Text 150 this window lays the rewards as lines with no ribbon)'}, px for px. AS IT STANDS (section.strip, iron); clear rows of the face over the capital and under a tail\'s room: {label(0)}'], [c[1] for c in cuts]))
        rows.append(([f'THE TALL RIBBON (section.strip.iron.tall), grown about its middle, nothing else moved; clear rows: {label(2)}'], [c[2] for c in cuts]))
    for window in ZOOMED:
        called = next(c for w, _, c in WINDOWS if w == window)
        card, bare, worded = zoomed[window]
        for what, pic in (('with no word drawn', bare), ('with its name', worded)):
            big = pic.resize((pic.width * ZOOM, pic.height * ZOOM), Image.NEAREST)
            rows.append(([f'THE TALL RIBBON AT {ZOOM * 100} PERCENT in the window of {called}, {what} ({card.replace(" card", "")}, the Treasure summary, Text 150; every px of the still {ZOOM} x {ZOOM}, none smoothed):'], [big]))
    # the picture itself and where its pieces lie
    import ribbon as maker
    down, along = maker.pieces_of(TALL_PART)
    moves = sorted(set(zip(down.ravel().tolist(), along.ravel().tolist())))
    part = REGISTER[TALL_PART]
    pic = Image.open(ROOT / 'public/assets/ui' / part['file']).convert('RGB')
    key = Image.new('RGB', pic.size)
    kp = np.zeros((pic.height, pic.width, 3), np.uint8)
    for i, m in enumerate(moves): kp[(down == m[0]) & (along == m[1])] = MOVES[i % len(MOVES)]
    key = Image.fromarray(kp)
    end = part['caps'][0] * 4
    rows.append(([f'THE PICTURE ITSELF ({part["file"]}, {pic.width} x {pic.height}), its two ends, {end} px each, px for px; under them WHERE ITS PIECES LIE, a colour a move (rows lower, columns from): ' + ', '.join(f'{m[0]} {m[1]:+d}' for m in moves) + '. Every px is a px of the kept ribbon; none is mirrored, painted or blended.'],
                 [pic.crop((0, 0, end, pic.height)), pic.crop((pic.width - end, 0, pic.width, pic.height))]))
    rows.append(([], [key.crop((0, 0, end, pic.height)), key.crop((pic.width - end, 0, pic.width, pic.height))]))
    width = PAD * 2 + max(sum(p.width for p in pics) + GAP * (len(pics) - 1) for _, pics in rows)

    def wrapped(lines):
        out = []
        for line in lines:
            now = ''
            for word in line.split(' '):
                if now and f_small.getlength(now + ' ' + word) > width - PAD * 2:
                    out.append(now)
                    now = '    ' + word
                else: now = word if not now else now + ' ' + word
            out.append(now)
        return out
    face = REGISTER[TALL_PART]['face_inset']
    kept = REGISTER[KEPT_ROW]
    head = [f'RULED 10:17 AM: the face grows, the word does not shrink. The tall ribbon is the kept one ({kept["size"][0]} x {kept["size"][1]}, flat face {kept["size"][1] - sum(kept["face_inset"])} rows) made {part["size"][1] - kept["size"][1]} rows higher of its own px ({part["size"][0]} x {part["size"][1]}, flat face {part["size"][1] - sum(face)} rows by the kit\'s table): pieces of the kept ribbon moved whole rows and columns and joined along the cut on which they differ least; the rows laid in are the field of another stretch of the same ribbon. NO ROW IS MIRRORED (the 10:42 AM word on the first trial).',
            f'Clear rows are counted on the stills: the face is the rows under the letters\' own columns whose light is within {FACE} of the light at the letters\' middle row; the letters are where the worded still is lighter than the wordless one; a name with no tail is given the room of the greatest tail here ({share:.3f} of its capital).',
            'THE NAME\'S LINE IS THE COMPOSER\'S OWN: its table of faces has no row of the tall ribbon, so a name stands where the composer sets a word on a plate it does not know. Where the tall face has the rows and the line leaves fewer than 2 on a side, that is the line\'s (the third helper\'s wiring), and is said below.']
    foot = [f'The moments: chest/{", ".join(MOMENTS)}, the game\'s own page served from the source, {head_said}. "As it stands" is the carried layout; the other is the stills tool\'s trial (--lay), NOT a moment of the game. Nothing is wired: no layout and nothing of src/ names the tall ribbon.',
            f'MEASURED by this script before the sheet was written: the two cuts differ at every one of the {cells_all} ribbons in the stills of the {len(MOMENTS) * len(WINDOWS) * len(TEXTS)} cells (four moments, four windows, Text 100 and 150), {differ_all:,} px together; outside the cards the two stills of every cell are the same px for px.',
            f'AS THEY STAND: {len(said)} of the {len(reads)} ribbons read by rows leave fewer than {CLEAR} clear rows of the face over the capital or under a tail\'s room. THE TALL RIBBON: ' + (f'in every one of the {len(reads)} the face has the rows ({CLEAR} over and {CLEAR} under beside the name and a tail\'s room)' if not low else f'TOO LOW STILL IN {len(low)}: ' + '; '.join(low)) + f'; in {len(reads) - len(off_line) - len(low)} the composer\'s line leaves {CLEAR} or more on both sides, in {len(off_line)} it does not' + (': ' + '; '.join(off_line) if off_line else '') + '.',
            (f'NOT READ BY ROWS, a turned card ({len(turned_said)}): ' + '; '.join(turned_said) + '.' if turned_said else 'No ribbon stands on a turned card.')
            + (f' NOT IN THE STILL, a card under the fold of the holder that scrolls the cards ({len(hidden)}): ' + '; '.join(hidden) + '.' if hidden else ''),
            'WHAT THE GROWN RIBBON LIES ON that the kept one does not (the boxes of its neighbours in the card, units of the layout, the least and the most over the cells): ' + ('; '.join(f'{thing} {lo} to {hi}' for thing, (lo, hi) in sorted(under.items())) if under else 'nothing') + '. It is drawn where the layout draws the kept ribbon among its neighbours; the cuts above show it.',
            'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.']
    height = (PAD * 2 + 52 + lines_high * (len(wrapped(head)) + len(wrapped(foot)) + 2) + sum(lines_high * len(wrapped(w)) + max(p.height for p in pics) + GAP * 2 for w, pics in rows))
    sheet = Image.new('RGB', (width, height), BACK)
    draw = ImageDraw.Draw(sheet)
    y = PAD
    draw.text((PAD, y), 'Dusk Knight: the chest ribbon as it stands and as the tall ribbon the pack ships. NOT APPROVED: a working picture, not wired.', font=f_head, fill=INKC)
    y += 52
    for line in wrapped(head):
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += lines_high
    y += GAP
    for words, pics in rows:
        for line in wrapped(words):
            draw.text((PAD, y), line, font=f_small, fill=INKC)
            y += lines_high
        x = PAD
        for p in pics:
            sheet.paste(p, (x, y))
            x += p.width + GAP
        y += max(p.height for p in pics) + GAP * 2
    for line in wrapped(foot):
        draw.text((PAD, y), line, font=f_small, fill=SOFT)
        y += lines_high
    height = y + PAD
    sheet = sheet.crop((0, 0, width, height))
    out = PROOF / f'Dusk Knight - the chest ribbon as it stands and as the tall ribbon, the four windows and the band at 300 percent, not approved, {main_sha} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)      # the cuts are px for px; the file is not lossless
    print('WROTE', out.relative_to(ROOT), out.stat().st_size, 'B')


if __name__ == '__main__':
    main(sys.argv[1:])
