#!/usr/bin/env python3
"""THE SOFT DARK PLATE OF THE HEADING OF LEVEL UP (KIT 194, the keeper's row O3522) AND THE SOFT DARK SHADE BEHIND ITS
HINT (KIT 196, the lead's pr279 (c) (2) of Dec 13, 2026, 3:39 AM MT: "YES: the shade behind the hint as a second cut of
the same maker"): TWO WORKING PICTURES, NOT APPROVED.

    python3 assets-src/ui-kit/head_soft/make.py              writes the two pictures and cut.json beside this file
    python3 assets-src/ui-kit/head_soft/make.py --out DIR    writes them into DIR instead (a look before the laying)
    python3 assets-src/ui-kit/head_soft/make.py --check      writes nothing; exit 1 where a file here is not what this
                                                             script makes today

WHAT IT IS. The plan's point 1 (kit/addenda/037-level-up-is-a-moment.md l.60): "LEVEL UP in gold, centred at the top,
over a soft dark plate, with slow rays and sparks behind it." The lead's sm108 of Dec 12, 2026, F4 (c): "THE PLATE:
inside the room, and where it falls to nothing at least 2 pt clear of the health bar and of the gold plate; centred on
the letters that is at most 276 wide (arithmetic on the boxes of the mapper, not measured by me). It is of the kit
builder. THE RAYS AND SPARKS are light and no plate". His sa145 (3): a piece of the kit is "drawn to the boxes the
layout names and swapped in by name, moving no box".

Made BY CODE ALONE, of no take: one flat ink whose strength is whole in the middle and falls to nothing on the
picture's four sides. Nothing of it lies outside its picture, so it says NO BLEED: the plate ends where the box the
layout names ends, and the room the layout keeps for that box (the 276 and the 2 pt of sm108, which the layout's own
inputs hold and this script does not type) is the room of what is drawn.

A PLATE OF THREE SLICES (src/ui/kit-register.ts l.21: "three slices: the picture's height fills the box's height, the
two caps keep their shape"): each end falls away inside its cap; between the caps every column is the same, so the
run is drawn as long as the box asks and nothing of the look moves.

HOW HIGH (no size is typed). The picture is as high as the letters of LEVEL UP are large, in px of the LARGEST window
the game is shown or recorded in: the letters' size in pt of each sketched window (kit/addenda/037-level-up-is-a-
moment.md, the plan's point 6: "LEVEL UP letters 44", "letters 58", "Letters 47"; and for the iPad point 4 of
kit/addenda/038-level-up-keeps-one-margin.md, which stands where the two differ: "letters 68"), times the px of each
window of assets-src/ui-kit/trim/asked.json (`windows`: the four judged, the stores' two more, the film's) over the
width of the sketch whose shape is nearest that window's (the sketches' sizes as 038's point 4 gives them).

PICK, where the plan is silent: THE PICTURE IS AS HIGH AS THE LETTERS ARE LARGE. No line of 037 or of 038 gives the
plate a height; the layout lays its box about the letters' ink with a pad of its own (the apps builder's script, which
is on no tree this script reads). READ Dec 13, 2026 on dac23683439792655fdcdffcd6e3089116d30374 (agent/screens-page-
join), the one head that lays it: in the 24 laid files of the hand on the phone held sideways the box is 37.9 pt high
under letters of 44 pt; the other windows are laid on no head yet, UNKNOWN. So a picture of the letters' size is
enlarged in no window WHILE the layout's box is no higher than the letters are large; where a layout lays it higher,
the kit's trim check says so once the row is bound.
TO UNDO: once a tree holds the layouts that name the row, the kit's own measure of its widest draw
(pipeline/art/ui_kit.trim.mjs --where) gives the height; `largest` below then reads that in the place of the letters.

PICK, where the plan is silent: THE SKETCH WHOSE SHAPE IS NEAREST, as assets-src/ui-kit/tool_round/make.py reads the
round tools (KIT 192): no line of 037 or of 038 says which sketch a window of another size is laid by. TO UNDO: in
`largest`, the sketch the game's own window rule names in the place of the nearest shape.

THE SHADE BEHIND THE HINT (KIT 196). The plan (kit/addenda/038-level-up-keeps-one-margin.md, its point 5): "The hint
sits above the cards on every touch window, with a soft dark shade behind it (about 65 percent black, feathered),
because a damage number in the dimmed field read as part of the line." The same make as the plate: one flat ink, whole
in the middle, falling to nothing on its four sides (by shares of its own, HINT_FALL_ACROSS and HINT_FALL_DOWN below), a
plate of three slices, no bleed. What is its own, each read and none typed:
  - ITS INK is the plan's word, black: the dark that lies under the hint's own letters already (the `shadow` of the
    treatment the hint's style names in src/data/ui/styles.json), held to the plan's word by this script;
  - ITS STRENGTH is the plan's own figure for it, the line the plate's strength is read off;
  - ITS HEIGHT (no size is typed): the hint's letters in pt of each sketched window (038's point 4: "hint 97.1 to
    108.1" is a line of letters 11 pt high; a sketch that says "no hint" shows none, and its windows ask nothing),
    times the px of each window of assets-src/ui-kit/trim/asked.json over the width of the sketch whose shape is
    nearest, times the largest text size the game offers (src/data/ui/rules.json `text_scales`: the hint grows with
    the text size), over the share of the height that does not fall.

PICK, where the plan is silent (038 gives the shade no height): THE HINT'S LETTERS STAND ON WHAT IS WHOLE. The shade
falls away over a share of its height from the top and from the foot (HINT_FALL_DOWN); the picture is as high as lets
the letters, at their largest, stand between the two falls. READ Dec 13, 2026 on
dac23683439792655fdcdffcd6e3089116d30374 (agent/screens-page-join), held by no test: in the 24 laid files of the hand
on the phone held sideways the shade's box is 17 pt high under letters of 11 pt, 21.3 under 13.8 and 25.5 under 16.5
(the three text sizes), 1.55 times the letters, where this picture is 1.5 times them. So at the largest text size in
the largest window the page would draw it 1.03 times its size, IF that window is laid by the same pads; the other
windows are laid on no head yet, UNKNOWN.
TO UNDO: as for the plate, the trim's own measure of the widest draw once the row is bound, read in `largest_hint`.

NOT COUNTED: the most a text may grow in pt (src/data/ui/rules.json `text_grow_max`), which can only make a hint
smaller than this script reckons: the cut is then larger than its widest draw, never smaller.
"""
import hashlib
import io
import json
import math
import os
import re
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE) if os.path.basename(HERE) == 'head_soft' and os.path.basename(os.path.dirname(HERE)) == 'ui-kit' else os.environ['UI_KIT_SRC']
ROOT = os.path.dirname(os.path.dirname(SRC))
MOMENT = os.path.join(ROOT, 'kit', 'addenda', '037-level-up-is-a-moment.md')
MARGIN = os.path.join(ROOT, 'kit', 'addenda', '038-level-up-keeps-one-margin.md')
WINDOWS = os.path.join(SRC, 'trim', 'asked.json')
STYLES = os.path.join(ROOT, 'src', 'data', 'ui', 'styles.json')
RULES = os.path.join(ROOT, 'src', 'data', 'ui', 'rules.json')
RECORD = 'cut.json'
# The row the picture is made for; it is a row of no table yet (the lead's kp120 (2): nothing is cut into a pack
# before his word).
NAME = 'plate.heading.soft'
FILE = NAME + '.png'
# The style the heading is set in (src/data/ui/styles.json `styles`): its lettering treatment's `base` is the dark
# that lies under these letters already.
STYLE = 'title'
# The shade behind the hint (KIT 196): its row, a row of no table yet, and the style the hint is set in (READ on
# dac23683439792655fdcdffcd6e3089116d30374, the laid files of the hand: the node `hint` is of the style `small_bold`;
# src/data/ui/screens_run.json holds no node of the hint on this tree, so the style's name is typed here and not read:
# TO UNDO, read it off the layout once a tree holds it).
HINT_NAME = 'plate.hint.soft'
HINT_FILE = HINT_NAME + '.png'
HINT_STYLE = 'small_bold'
# The plan's word for the shade's ink (038's point 5, the same line as its strength) and the colours that word means in
# a style sheet: the script holds the ink it reads to the word, and types no colour of its own.
PLAN_INK = 'black'
BLACK = ('#000', '#000000')
# PICK, where the plan is silent (037 l.60 says "a soft dark plate" and no colour): THE INK IS THE DARK UNDER THE
# HEADING'S OWN LETTERS, the `base` of the treatment its style names, read and not typed. A look, a working pick until
# the look sample of its round stands. TO UNDO: another key of src/data/ui/styles.json named in `ink_of` below and this
# script run anew; the size, the caps and every box stay.
INK_KEY = 'base'
# PICK, where the plan is silent on the plate (037 l.60 gives it no strength): AS STRONG IN ITS MIDDLE AS THE SHADE
# BEHIND THE HINT, the one soft dark shade the plan gives a strength for (038's point 5: "a soft dark shade behind it
# (about 65 percent black, feathered)"), read off that line and not typed. A look, a working pick. TO UNDO: another
# line read in `strength`, and this script run anew; the size, the caps and every box stay.
SHADE = re.compile(r'soft dark shade behind it \(about (\d+) percent (\w+), feathered\)')
# PICK, where the plan is silent (no line of 037 or of 038 gives a measure of "soft"): HOW FAR THE PLATE FALLS AWAY,
# as shares of the picture's height: across, inside each cap; down, from the top and from the foot. Longer across than
# down, so that the ends of the word stand on the fall and its capitals on what is nearly whole. A look, a working
# pick. TO UNDO: other shares here and this script run anew; the height stays, the caps and the width follow.
FALL_ACROSS = (3, 5)
FALL_DOWN = (1, 5)
# PICK, where the plan is silent (038's point 5 says "feathered" and gives no measure): HOW FAR THE SHADE BEHIND THE
# HINT FALLS AWAY, as shares of its height: across, half the height (the round end of the plain fill that stands in for
# it); down, a sixth. Shorter than the plate's, so that the fall lies in the room the layout keeps round the hint's
# letters and the letters stand on what is whole. READ, not held by a test (no tree this script reads holds it): on
# dac23683439792655fdcdffcd6e3089116d30374 the stand-in's box is the letters' and 10 pt beside and 3 pt above and under
# at letters of 11 (src/ui/lay-hand.inputs.json `shade_pad_pt`), a box 17 pt high: the cap is then 8.5 pt, the fall 8.3 pt
# across and 2.7 pt down. A look, a working pick. TO UNDO: other shares here and this script run anew; the height and the caps
# follow.
HINT_FALL_ACROSS = (1, 2)
HINT_FALL_DOWN = (1, 6)
# The run between the caps: columns that are all the same; the page draws them as long as the box asks.
RUN = 4


def sha(b):
    return hashlib.sha256(b).hexdigest()


def png(im):
    out = io.BytesIO()
    im.save(out, 'PNG', optimize=True)
    return out.getvalue()


def lines(path):
    return open(path, encoding='utf8').read().split('\n')


def sketches():
    """The sketched windows: [(name, across, down, the letters' size in pt, where that size is read, the hint's letters in pt or None where the sketch says it shows no hint)]."""
    letters = {}
    for n, line in enumerate(lines(MOMENT), 1):
        name = re.match(r'^> - ([^,:]+)[,:]', line)
        size = re.search(r'\b[Ll]etters (\d+(?:\.\d+)?), top\b', line)
        if name and size:
            letters[name.group(1)] = (float(size.group(1)), f'kit/addenda/037-level-up-is-a-moment.md l.{n}')
    out = []
    for n, line in enumerate(lines(MARGIN), 1):
        at = re.match(r'^> - ([^,:]+), (\d+) by (\d+):', line)
        if not at:
            continue
        size = re.search(r'\bletters (\d+(?:\.\d+)?), top\b', line)
        # 038 stands where the two differ (its l.5); where it gives the letters no size, 037's stands
        said = (float(size.group(1)), f'kit/addenda/038-level-up-keeps-one-margin.md l.{n}') if size else letters.get(at.group(1))
        if said is None:
            raise SystemExit(f'{MARGIN} l.{n}: the sketch "{at.group(1)}" gives the letters no size, and no line of {MOMENT} does')
        hint = re.search(r'; hint (\d+(?:\.\d+)?) to (\d+(?:\.\d+)?)[,;]', line)
        if not hint and '; no hint;' not in line:
            raise SystemExit(f'{MARGIN} l.{n}: the sketch "{at.group(1)}" says neither where its hint stands nor that it shows none')
        # a line of letters is as high as its letters are large (the hint's node: one line, its line height 1)
        out.append((at.group(1), int(at.group(2)), int(at.group(3)), said[0], said[1], round(float(hint.group(2)) - float(hint.group(1)), 3) if hint else None, f'kit/addenda/038-level-up-keeps-one-margin.md l.{n}'))
    if len(out) != 4:
        raise SystemExit(f'{MARGIN}: four sketched windows are looked for in its point 4, and {len(out)} stand')
    return out


def largest():
    """The letters' size in px of the largest window: (px, the window, the sketch, its letters in pt, where read)."""
    best = None
    for w in json.load(open(WINDOWS, encoding='utf8'))['windows']:
        across, down = (int(n) for n in w.split(' x '))
        name, sw, sh, pt, where = min(sketches(), key=lambda s: abs(math.log((across / down) / (s[1] / s[2]))))[:5]
        px = pt * across / sw
        if best is None or px > best[0]:
            best = (px, w, name, pt, where)
    return best


def largest_hint():
    """The hint's letters in px of the window that shows them largest, at the largest text size: (px, the window, the sketch, its letters in pt, where read, the text size, where read)."""
    scales = json.load(open(RULES, encoding='utf8'))['text_scales']
    grown = max(scales)
    best = None
    for w in json.load(open(WINDOWS, encoding='utf8'))['windows']:
        across, down = (int(n) for n in w.split(' x '))
        name, sw, sh, _, _, pt, where = min(sketches(), key=lambda s: abs(math.log((across / down) / (s[1] / s[2]))))
        if pt is None:
            continue  # the sketch nearest this window says it shows no hint
        px = pt * across / sw * grown
        if best is None or px > best[0]:
            best = (px, w, name, pt, where, grown, 'src/data/ui/rules.json text_scales, its largest')
    if best is None:
        raise SystemExit(f'{MARGIN}: no sketch nearest a window of {WINDOWS} shows a hint')
    return best


def ink():
    """The plate's one ink: (r, g, b), the words of where it is read."""
    styles = json.load(open(STYLES, encoding='utf8'))
    treatment = styles['styles'][STYLE]['treatment']
    said = styles['treatments'][treatment][INK_KEY]
    m = re.fullmatch(r'#([0-9a-fA-F]{6})', said)
    if not m:
        raise SystemExit(f'{STYLES}: treatments.{treatment}.{INK_KEY} is looked for as #rrggbb, and reads {said!r}')
    return tuple(int(m.group(1)[i:i + 2], 16) for i in (0, 2, 4)), f'src/data/ui/styles.json treatments.{treatment}.{INK_KEY} (the treatment of styles.{STYLE})'


def ink_hint():
    """The shade's one ink, the plan's word: (r, g, b), the words of where it is read."""
    styles = json.load(open(STYLES, encoding='utf8'))
    treatment = styles['styles'][HINT_STYLE]['treatment']
    said = styles['treatments'][treatment]['shadow'].split(' ')[-1]
    word = next((m.group(2) for m in (SHADE.search(line) for line in lines(MARGIN)) if m), None)
    if word != PLAN_INK or said not in BLACK:
        raise SystemExit(f'the shade behind the hint: the plan\'s word for its ink reads {word!r} ({MARGIN}) and the dark under the hint\'s letters {said!r} ({STYLES}: treatments.{treatment}.shadow): looked for {PLAN_INK!r} and one of {BLACK}')
    return (0, 0, 0), f'src/data/ui/styles.json treatments.{treatment}.shadow (the treatment of styles.{HINT_STYLE}), the plan\'s word "{PLAN_INK}"'


def strength():
    """The plate's strength in its middle, of 1: (share, where read)."""
    for n, line in enumerate(lines(MARGIN), 1):
        m = SHADE.search(line)
        if m:
            return int(m.group(1)) / 100, f'kit/addenda/038-level-up-keeps-one-margin.md l.{n}'
    raise SystemExit(f'{MARGIN}: the line of the soft dark shade behind the hint, with its percent, is looked for and does not stand')


def fall(at, over):
    """How whole the plate is `at` px in from an edge, where it is whole `over` px in: 0 on the edge, 1 from `over` on, no step between."""
    t = min(1.0, at / over)
    return t * t * (3 - 2 * t)


def plate(high, colour, most, share_across=FALL_ACROSS, share_down=FALL_DOWN):
    """A plate `high` px high: (the picture's bytes, its width, its cap, how far it falls down)."""
    cap = high * share_across[0] // share_across[1]
    down = high * share_down[0] // share_down[1]
    wide = 2 * cap + RUN
    # whole on the cap's last column and on the row `down` in: the run's columns are then the cap's last
    across = [fall(min(x, wide - 1 - x), cap - 1) for x in range(wide)]
    rows = [fall(min(y, high - 1 - y), down) for y in range(high)]
    im = Image.new('RGBA', (wide, high))
    im.putdata([(*colour, round(255 * most * a * r)) for r in rows for a in across])
    return png(im), wide, cap, down


def row(file, data, wide, high, cap, down, colour, ink_where, most, most_where, share_across=FALL_ACROSS, share_down=FALL_DOWN):
    """The record's row of a cut."""
    return {
        'file': file, 'size': [wide, high], 'bytes': len(data), 'sha256': sha(data), 'kind': 'plate', 'caps': [cap, cap], 'run': RUN,
        'ink': '#%02x%02x%02x' % colour, 'ink_of': ink_where,
        'strength': most, 'strength_of': most_where, 'alpha_most': round(255 * most),
        'fall': {'across': list(share_across), 'down': list(share_down), 'across_px': cap - 1, 'down_px': down},
        'bleed': None,
    }


def make():
    """{file: bytes}, the record."""
    most, most_where = strength()
    # the plate of the heading: as high as its letters are large
    px, window, sketch, pt, where = largest()
    high = math.ceil(px)
    colour, ink_where = ink()
    data, wide, cap, down = plate(high, colour, most)
    # the shade behind the hint: its letters, at their largest, stand between the two falls
    hint_px, hint_window, hint_sketch, hint_pt, hint_where, grown, grown_where = largest_hint()
    hint_high = math.ceil(hint_px * HINT_FALL_DOWN[1] / (HINT_FALL_DOWN[1] - 2 * HINT_FALL_DOWN[0]))
    hint_colour, hint_ink_where = ink_hint()
    hint_data, hint_wide, hint_cap, hint_down = plate(hint_high, hint_colour, most, HINT_FALL_ACROSS, HINT_FALL_DOWN)
    hint_row = row(HINT_FILE, hint_data, hint_wide, hint_high, hint_cap, hint_down, hint_colour, hint_ink_where, most, most_where, HINT_FALL_ACROSS, HINT_FALL_DOWN)
    hint_row['largest'] = {'px': round(hint_px, 3), 'window': hint_window, 'sketch': hint_sketch, 'letters_pt': hint_pt, 'letters_of': hint_where, 'text_size': grown, 'text_size_of': grown_where, 'whole_px': hint_high - 2 * hint_down}
    hint_row['what'] = 'A WORKING PICTURE, NOT APPROVED: the soft dark shade behind the hint of Level up (KIT 196; kit/addenda/038-level-up-keeps-one-margin.md, its point 5; the lead\'s pr279 (c) (2) of Dec 13, 2026). Made by code alone, of no take. Bound in no row and cut into no pack.'
    record = {
        'note': 'Written by `python3 assets-src/ui-kit/head_soft/make.py`; never by hand. A WORKING PICTURE, NOT APPROVED: the soft dark plate of the heading of Level up (KIT 194, the keeper\'s row O3522; kit/addenda/037-level-up-is-a-moment.md l.60; the lead\'s sm108 of Dec 12, 2026, F4 (c)). Made by code alone, of no take. Bound in no row and cut into no pack (the lead\'s kp120 (2)).',
        'status': 'not approved',
        'largest': {'px': round(px, 3), 'window': window, 'sketch': sketch, 'letters_pt': pt, 'letters_of': where},
        'cuts': {
            NAME: row(FILE, data, wide, high, cap, down, colour, ink_where, most, most_where),
            HINT_NAME: hint_row,
        },
    }
    return {FILE: data, HINT_FILE: hint_data}, record


def main():
    args = sys.argv[1:]
    files, record = make()
    text = (json.dumps(record, indent=2, ensure_ascii=False) + '\n').encode('utf8')
    files[RECORD] = text
    if '--check' in args:
        faults = []
        for name, data in files.items():
            path = os.path.join(HERE, name)
            if not os.path.exists(path):
                faults.append(f'{name} does not stand beside this script')
            elif open(path, 'rb').read() != data:
                faults.append(f'{name} is not what this script makes today')
        for name in sorted(os.listdir(HERE)):
            if name.endswith('.png') and name not in files:
                faults.append(f'{name} is a picture of this folder this script does not make')
        for f in faults:
            print('FAULT: ' + f)
        print(f'head_soft: {len(files) - 1} pictures, {"whole" if not faults else str(len(faults)) + " faults"}')
        sys.exit(1 if faults else 0)
    out = args[args.index('--out') + 1] if '--out' in args else HERE
    os.makedirs(out, exist_ok=True)
    for name, data in files.items():
        with open(os.path.join(out, name), 'wb') as f:
            f.write(data)
    for cut in record['cuts'].values():
        print(f'head_soft: {cut["file"]} {cut["size"][0]} x {cut["size"][1]}, {cut["bytes"]} bytes, caps {cut["caps"]}, written to {out}')


if __name__ == '__main__':
    main()
