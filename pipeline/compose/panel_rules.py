#!/usr/bin/env python3
"""panel_rules.py: the figures of the planning's own rules for the Level Panel's rows, as a table the game reads.

    python3 -B pipeline/compose/panel_rules.py            writes src/ui/binders/g2/level-panel.json
    python3 -B pipeline/compose/panel_rules.py --check    writes nothing; exit 1 if the file on hand differs

WHY (the lead's order of Dec 8, 2026, 10:03 AM MT, on game-plan/LEAD-RULINGS.md l.661, LR502 (4)): the planning's
module (research/round7/compose/screens/land_view.py, level_panel) lays the panel's rows for ONE sample level of
each moment: the give of the window's two edges, the give of the rule rows, the share of the spare height, the
panel of the upright phone as high as its rows and the rest of a list that scrolls. The game lays every level of
every land into those files, so the same rules run in its binder (src/ui/binders/land_view.ts) when the rows are
laid, on the figures the module itself counts with. NOTHING IS TYPED HERE BUT THE NAMES: every figure is read
from the planning's library and module as they stand (dk.shapes for each shape at each Text size, the module's
own EDGE, GAP_MOST, RULE_MOST and GAP_GIVE, its plan() and the library's panel()).

Two figures the module holds in a line of code and under no name; they are read here from that line and the
script stops where the line no longer says so (SHARE_AT, THIRD_AT).

THE LETTERS' INK (the lead's terms of Dec 8, 2026, 10:28 AM MT: every figure from the made table, and the port
held to the composed files): the module rests its window on no letter by the library's reading of each line's
ink (dk/widgets.py `_text_ink`: every sign's own height over and under the baseline at the weight drawn, the
layers a style draws under and over its letters, the device's pixel). The same reading runs in the game, so the
table carries what it counts with: `ink.signs` (every sign the plan's words and names hold, at each weight a
style names, by the library's own `_face_y`), `ink.layers` (by its `_layers`), the face's rise and fall, and
each shape's pixels to a unit (`px`). Three figures `_text_ink` holds in two lines of code under no name are
read from those lines (PARTS_AT, PIXEL_AT), and the script stops where a line no longer says so.

THE FOUND WEAPON ONCE REVEALED (the lead's order of Dec 8, 2026, 11:41 AM MT, on game-plan/LEAD-RULINGS.md
l.541, LR418): no carried file holds a revealed weapon (the planning's moment of it was never drawn), so the
game's binder lays the seal's badge and the named row as the module's own `badge()` and `_found()` lay them:
the kit's plate, the weapon's picture in its middle at a share of the plate, the badge directly before the
widest line of the words. The plate's name, the share, the fit and the room added to the widest line stand in
three lines of code under no name; they are read from those lines (PICTURE_AT, PLATE_AT, WIDEST_AT) into
`found`, and the script stops where a line no longer says so.

Needs what pipeline/compose/lay.py needs (the planning's composer checked out; no picture is cut: the cache
folder is only named). Nothing is written under research/.
"""
import importlib, inspect, json, os, re, sys, tempfile
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(REPO, 'src', 'ui', 'binders', 'g2', 'level-panel.json')
SAVE = 'A'                                     # the save of the moments carried (pipeline/compose/moments/land_view.py BASE)
# The two lines of level_panel() that hold a figure under no name.
SHARE_AT = re.compile(r"if S\.name in \(([^)]*)\) and spare > 0 and rules:")           # P2C-87 (c): the shapes whose spare height is shared
THIRD_AT = re.compile(r"y - a < \(b - a\) / (\d+) - ")                                  # P2C-147 (j): a thing shows a third or more, or nothing
# The two lines of dk/widgets.py _text_ink() that hold a figure under no name.
PARTS_AT = re.compile(r"lh = math\.floor\(size \* k\.get\('line_height', [\d.]+\) \* (\d+) \+ 1e-9\) / (\d+)")          # a line's height stands on this part of a unit
PIXEL_AT = re.compile(r"up = lambda v: \(math\.ceil\(v \* size \* S\.k - 1e-6\) \+ \((\d+) if v > ([\d.]+) else 0\)\) / S\.k")   # the device's pixels more a letter's ink may take, where it has any
# The lines of badge() and of _found() that hold a figure under no name (LR418: the weapon's own icon, the named row).
PICTURE_AT = re.compile(r"pic = picture\(box\.centre\(r05\(box\.w \* ([\d.]+)\), r05\(box\.h \* ([\d.]+)\)\), art\.path\(weapon\), fit='(\w+)'")   # the picture's share of its plate, and how it lies
PLATE_AT = re.compile(r"return part\(box, '([\w.]+)', name=name, children=\[pic\]\)")                                             # the plate of a weapon's own picture
WIDEST_AT = re.compile(r"aw = min\(tw, math\.ceil\(max\(x for _, x in _drawn\(S, words_, 'body', tw, 'bold'\)\)\) \+ (\d+)\)")       # the room added to the widest line drawn


def found(mod):
    """What badge() and _found() lay a revealed weapon with: the plate, the picture's share and fit, the room over the widest line."""
    picture = PICTURE_AT.search(inspect.getsource(mod.badge)); plate = PLATE_AT.search(inspect.getsource(mod.badge))
    widest = WIDEST_AT.search(inspect.getsource(mod._found))
    if not picture or picture.group(1) != picture.group(2) or not plate or not widest:
        raise SystemExit('panel_rules.py: badge() or _found() no longer holds the line of the picture, of its plate or of the widest line: read it again')
    return {'plate': plate.group(1), 'share': float(picture.group(1)), 'fit': picture.group(3), 'more': int(widest.group(1))}


def ink(w, strings):
    """What the library reads a line's ink with: every sign of the plan's words and names at each weight a style names."""
    import string
    from dk import measure
    src = inspect.getsource(w._text_ink)
    parts = PARTS_AT.search(src); pixel = PIXEL_AT.search(src)
    if not parts or parts.group(1) != parts.group(2) or not pixel: raise SystemExit('panel_rules.py: _text_ink() no longer holds the line of the line height\'s parts or of the pixel: read it again')
    styles = measure._styles()['styles']
    fonts = sorted({st['font'] for st in styles.values()})
    if len(fonts) != 1: raise SystemExit(f'panel_rules.py: the styles name {len(fonts)} faces; the table holds one: read it again')
    said = set(string.printable) - set(string.whitespace)
    for key in strings.keys():
        try: said |= set(strings.text(key))
        except Exception: pass
    for i in strings.names.ids(): said |= set(strings.names.name(i))
    for ph in strings.placeholders():
        try: said |= {ch for v in strings.values(ph) for ch in str(v)}
        except Exception: pass
    rise, fall, _, _ = w._face_y(fonts[0])
    signs = {}
    for weight in sorted({st['weight'] for st in styles.values()}):
        read = w._face_y(fonts[0], weight)[3]
        signs[str(weight)] = {ch: list(v) for ch in sorted(said) for v in [read(ch)] if v}
    return {'parts': int(parts.group(1)), 'pixel': int(pixel.group(1)), 'pixel_over': float(pixel.group(2)),
            'rise': rise, 'fall': fall, 'signs': signs, 'layers': {st: list(w._layers(st)) for st in sorted(styles)}}


def table(cache=os.path.join('/tmp', 'dk-compose-cache', 'real')):
    sys.path.insert(0, HERE)
    import lay
    lay._stage(os.path.join(REPO, lay.PLANNING), cache)
    from dk import shapes, strings
    from dk import widgets as w
    mod = importlib.import_module('screens.land_view')
    src = inspect.getsource(mod.level_panel)
    share = SHARE_AT.search(src); third = THIRD_AT.search(src)
    if not share or not third: raise SystemExit('panel_rules.py: level_panel() no longer holds the line of the shared spare or of the third: read it again')
    sv = mod.SAVES[SAVE]; K = mod.K; out = {}
    for sn in shapes.NAMES:
        out[sn] = {}
        for sc in lay.TAGS:
            S = shapes.get(sn, sc)
            most = mod.plan(S, mod.land_title(sv['land']), sv['wallet'])['panel']
            probe = w.panel(S, most, head=K('menu.land.level', level=sv['open']), small=True, among=(K('menu.land.level', level=len(mod.LANDS[sv['land']]['levels'])),))
            out[sn][f'{sc:g}'] = {
                'gap': S.gap,                              # the air of a rule row; the gap over the fixed foot
                'pip': S.pip,                              # a rule's diamond
                'pad': S.pad_s,                            # the floor of a rule row that gives (with the diamond and half its air)
                'tap': S.tap,                              # the least window
                'head': probe.inner.y - most.y,            # from the panel's top to its inside, under the head's rule
                'most': [most.y, most.h],                  # the most the panel may take: its top and its height
                'as_rows': bool(S.is_upright),             # the panel is as high as its rows (Part 2, `land_view 5`)
                'px': S.k,                                 # the device's pixels to a unit (a letter's ink stands on them)
            }
    return {
        '_note': 'Made by pipeline/compose/panel_rules.py from the planning\'s module research/round7/compose/screens/land_view.py (level_panel) and its library; never edited by hand. Lengths in the layout\'s unit.',
        'edge': mod.EDGE, 'gap_most': mod.GAP_MOST, 'rule_most': mod.RULE_MOST, 'shown_part': int(third.group(1)),
        'give': list(mod.GAP_GIVE), 'share': [s.strip().strip("'\"") for s in share.group(1).split(',') if s.strip()],
        'ink': ink(w, strings),
        'found': found(mod),
        'shapes': out,
    }


def main(argv=None):
    checking = '--check' in (argv or sys.argv[1:])
    if checking:
        with tempfile.TemporaryDirectory(prefix='dk-compose-', dir=os.environ.get('TMPDIR') or None) as cache:
            data = table(cache)
    else:
        data = table()
    text = json.dumps(data, indent=1, sort_keys=True, ensure_ascii=False) + '\n'
    if checking:
        same = False
        if os.path.exists(OUT):
            with open(OUT, encoding='utf-8') as f:
                same = f.read() == text
        print('panel_rules.py: the file on hand is what the planning\'s module gives' if same else 'panel_rules.py: src/ui/binders/g2/level-panel.json is not what the planning\'s module gives; run the script and commit the file')
        return 0 if same else 1
    with open(OUT, 'w', encoding='utf-8') as f: f.write(text)
    print(f'panel_rules.py: wrote {os.path.relpath(OUT, REPO)}')
    return 0


if __name__ == '__main__': sys.exit(main())
