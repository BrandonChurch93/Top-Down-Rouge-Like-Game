"""dk.shapes: the four shapes, and every shared size as a named value.

    from dk import shapes
    S = shapes.get('upright_phone')            # or shapes.get('ipad', text_scale=1.25)
    S.box        the design box: no control, word or readout lies outside it (LR-K4)
    S.page       the box a menu screen lays its content in (the design box, less S.margin on the iPad and computer)
    S.screen     the whole picture in pt (art and the dim layer reach it)
    S.main_h     a named size (list below). Use the name, never the bare number.
    S.t.title    a type size in pt, already times the text scale (list below)

Sources. LR223 (3): main 56 (52 sideways) by 120, second 52, tab 52 by 88, tapped row 52, Pause 48, gap 8,
smallest text 11, button label 15. LR-K3 (LR240): toggle, slider, stepper, small button, icon box, chip, text box,
scroll bar. LR-K4 (LR241): the design boxes; the computer is the iPad's numbers times 1.40, rounded. Kit order
(kit/kit_parts.json drawn_pt): pill, badge, section strip, pip, key cap heights. Lines marked PROPOSAL are this
library's and are listed in dk/README.md.
"""
import json, os
from types import SimpleNamespace
from .box import Box, r05

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
NAMES = ('upright_phone', 'sideways_phone', 'ipad', 'computer')
TEXT_SCALES = (1.0, 1.25, 1.5)       # GAME-PLAN-settings.md line 40: Text size 100, 125, 150%

# ---- sizes of controls. The tool's rules.json is the one source for every size it tests (SCHEMA.md section 8);
#      _RULES says where each named value is read from. Sources of the numbers: LR223 (3), LR-K3, LR-K4.
_RULES = {
 'main_h': ('primary', 'h'), 'main_min_w': ('primary', 'min_w'),     # LR223 (3): 56 (52 sideways) by 120; computer 78 by 168
 'second_h': ('secondary', 'h'),                                     # LR223 (3): 52; computer 73
 'tab_h': ('tab', 'h'), 'tab_min_w': ('tab', 'min_w'),               # LR223 (3), LR-K7 (1): 52 by 88
 'row_h': ('row', 'h'),                                              # LR223 (3): a row that is tapped, at least 52
 'small_h': ('small', 'h'), 'small_min_w': ('small', 'min_w'),       # LR-K3 (4): drawn 40, at least 64 wide
 'iconbox': ('iconbox', 'w'),                                        # LR-K3 (5): Pause, gear, Back, 48 by 48
 'icon': ('icon', 'w'),                                              # LR-K3 (5): Close and info on a panel, drawn 40
 'chip_h': ('chip', 'h'), 'chip_min_w': ('chip', 'min_w'),           # LR-K3 (6): 32 (iPad 36) by 56
 'toggle_w': ('toggle', 'w'), 'toggle_h': ('toggle', 'h'),           # LR-K3 (1): 60 by 32 (iPad 64 by 34)
 'knob': ('toggle', 'knob'),                                         # LR-K3 (1), (2): 28
 'groove_h': ('slider', 'groove'), 'slider_touch_h': ('slider', 'touch_h'),   # LR-K3 (2): 8; touch 48 high
 'stepper_h': ('stepper', 'h'), 'stepper_min_w': ('stepper', 'min_w'), 'stepper_max_w': ('stepper', 'std_max_w'),  # LR-K3 (3)
 'field_h': ('field', 'h'),                                          # LR-K3 (7): 52
 'seal': ('seal', 'w'),                                              # screens rows: a tapped round control, 52 across
}
_RULES_TOP = {'scroll_w': 'scrollbar_w', 'gap': 'gap_min', 'text_min': 'text_min', 'label_min': 'label_min',
              'display_face_min': 'display_face_min'}               # LR-K3 (8); LR223 (3); LR125; LR-K4 (5)

# ---- sizes the tool does not test, pt (computer: px). One row per name: upright, sideways, iPad, computer.
_SIZES = {
 'touch':         (48,  48,  48,  0),        # LR223 (1); the computer has no touch rectangle (LR-K4 (1))
 'pill_h':        (28,  28,  32,  40),       # kit order, pill.dark
 'badge_h':       (20,  20,  24,  28),       # kit order, badge
 'strip_h':       (32,  28,  36,  40),       # kit order, section.strip
 'pip':           (8,   8,   10,  12),       # kit order, pips (6 to 10; 8 to 12; 10 to 16)
 'cap_h':         (24,  24,  28,  34),       # kit order, key and controller caps (20 to 28; 24 to 32; 24 to 40)
 'divider_h':     (18,  18,  20,  24),       # kit order, divider
 'node_max':      (56,  56,  64,  90),       # RULINGS-3 F12: a level node is drawn S.seal (52) to 56 pt on the phones; iPad, computer: kit list
 'node_badge':    (20,  20,  24,  28),       # kit list, node.badge (18 to 22; 22 to 26; 24 to 30), MEASURED by eye there
 'ribbon_h':      (36,  36,  36,  50),       # RULINGS-3 F12, LR-U18: ribbon.caption, at least; it grows with its words
 'ribbon_pad':    (8,   8,   8,   11),       # RULINGS-3 F12: kept free above and below the ribbon's words
 'tab_pad':       (16,  16,  16,  23),       # RULINGS-5 L15 (1): from a tab's left and right edges to its label, at least
 'pad_min':       (8,   8,   8,   11),       # RULINGS-3 T1 (3): padding is given up down to this
 'art_min':       (48,  48,  48,  67),       # RULINGS-3 T1 (3): then a card's picture down to this
 'stat_h':        (56,  48,  60,  84),       # plate.stat. Upright and iPad MEASURED by the pilot; sideways kit order; computer iPad times 1.40
 'header_h':      (48,  48,  48,  67),       # PROPOSAL: the header row is as high as its Back box
 'pad':           (12,  10,  14,  20),       # PROPOSAL: room inside a panel, card or plate
 'pad_s':         (8,   8,   8,   11),       # PROPOSAL: the small room (inside a row plate, between a label and its value)
 'margin':        (0,   0,   14,  48),       # PROPOSAL: S.page is the design box less this (iPad 24 pt from the edge)
 'dock_pad':      (16,  0,   0,   0),        # under the dock. SCREENS-menus line 541 (Buy ends at y 802 of 818), line 542 (at y 369); others PROPOSAL
 'panel_in':      (18,  16,  20,  28),       # from a panel's edge to its content. Upright MEASURED by the pilot (clear of the band); others PROPOSAL
 'card_in':       (8,   8,   10,  14),       # PROPOSAL: from a card's or a plate's edge to its content
 'tip_max_w':     (329, 329, 360, 420),      # kit order, tooltip
 'tip_min_h':     (44,  44,  44,  48),       # kit order, tooltip
 'stick_s':       (116, 116, 116, 0),        # LR-K8 (1), BALANCE-feel section 5
 'stick_m':       (145, 145, 145, 0),
 'stick_l':       (174, 174, 174, 0),
}

# ---- the one type scale, pt at Text size 100% (computer: px). Faces: LR232.
#      Where the plan gives two sizes for one kind of text the larger is taken; dk/README.md has the table of sources.
_TYPE = {
 #             upright sideways iPad computer
 'display':   (48, 32, 40, 56),   # big gold word (PAUSED, LEVEL UP, VICTORY). LR232: 48 to 49 pt; pilot MEASURED 31, 40, 56
 'title':     (28, 28, 28, 39),   # a screen's title in its header. SCREENS-menus line 515; text file rooms 300/28/1
 'head':      (22, 22, 22, 31),   # panel heading, section head, prompt title. SCREENS-menus line 515 (312 px at 22)
 'name':      (18, 18, 18, 25),   # the name of a thing. Plan 16 (menu.store.item_name); pilot's Pause rows 18: larger taken
 'label':     (16, 16, 16, 22),   # a setting's label, a row's label, a value in words. SCREENS-menus line 515 (16)
 'body':      (16, 16, 16, 22),   # prompts, notes, help sentences (Noto Sans). SCREENS-menus line 515 (312 px at 16)
 'small':     (14, 14, 14, 20),   # card lines, task lines, effect lines (Noto Sans). Plan 13 and 14: larger taken
 'fine':      (12, 12, 12, 18),   # captions, badges, legends (Noto Sans). Plan 11 and 12: larger taken; computer floor 18
 'count':     (16, 16, 16, 22),   # a number in a pill, a badge or at a row's end (Vollkorn). Plan 16 (menu.store.price 90/16/1)
 'number':    (18, 18, 18, 25),   # a number that is read as a value (stat, price). Pilot 19 and 17; plan 16: set with name
 'button':    (19, 19, 19, 27),   # label of a main button. Pilot MEASURED 19 against the painted Pause; plan 13 and 16
 'button2':   (17, 17, 17, 24),   # label of a second button and of a danger button. Pilot 17
 'button_s':  (15, 15, 15, 21),   # label of a small button. LR-K3 (4): at least 15
 'tab':       (15, 15, 15, 21),   # label of a tab, one or two lines. LR-K7 (2): at least 15; plan's 12 is retired.
                                 # 15 keeps a word clear of the plate's rivets on the narrowest tab (115 pt, the Store)
 'chip':      (15, 15, 15, 21),   # label of a chip. SCHEMA section 3: a label is 15 or more
 'value':     (15, 15, 15, 21),   # the value shown in a stepper (LR-K3 (3)); set with the small button's label
 'heading':   (22, 22, 22, 31),   # a heading in mixed case inside a view (Found weapons). Text file rooms 312/22/1
 'badge':     (12, 12, 12, 18),   # the word on a badge. Set with `fine`
 'mark':      (16, 16, 16, 22),   # a number that is part of a drawn thing (a level node's number). Set with `count`
 'hud':       (16, 16, 16, 22),   # PROPOSAL, a stand-in until dk/hud.py sets the HUD's own sizes: numerals, name plate
}

# RULINGS-3 T1 (1): reading text grows with the Text size setting; these roles do not. Named by T1: buttons, tabs,
# header titles, the title lettering, the HUD. A badge grows, and its plate with it (RULINGS-5 L2). `mark`: SCHEMA.md section 2.2 (words that are part of a picture).
# Ruled as proposed (RULINGS-5 L2): `head` is fixed (panel and prompt titles are set in capitals, as header titles);
# `chip`, `value`, `heading`, `count`, `number` and a section strip's `label` grow (mixed case, or a value).
FIXED = ('display', 'title', 'head', 'button', 'button2', 'button_s', 'tab', 'mark', 'hud')       # ruled: RULINGS-5 L2 (a badge grows)

_R = json.load(open(os.path.join(ROOT, 'rules.json')))     # design boxes (LR-K4 (2), (3)), px per pt, Pause boxes


class Shape:
    """One shape at one text scale. Attributes are the named sizes; S.t.<role> are the type sizes."""
    def __init__(self, name, text_scale=1.0):
        if name not in NAMES: raise ValueError(f'shape must be one of {NAMES}, not {name!r}')
        if text_scale not in TEXT_SCALES: raise ValueError(f'text scale must be one of {TEXT_SCALES}, not {text_scale!r}')
        i = NAMES.index(name); d = _R['shapes'][name]
        self.name = name; self.text_scale = text_scale; self.k = d['px_per_pt']
        self.W, self.H = d['pt']; self.screen = Box(0, 0, self.W, self.H)
        self.box = Box.ltrb(*d['design_box']); self.pause_box = Box(*d['pause_box'])
        self.is_touch = name != 'computer'; self.is_phone = name in ('upright_phone', 'sideways_phone')
        self.is_upright = name == 'upright_phone'; self.is_wide = name != 'upright_phone'
        self.u = d.get('scale', 1.0)        # 1.40 on the computer (LR-K4 (1)); see S.pt()
        for key, (a, b) in _RULES.items(): setattr(self, key, d['sizes'][a][b])
        for key, rk in _RULES_TOP.items(): setattr(self, key, d[rk])
        for key, row in _SIZES.items(): setattr(self, key, row[i])
        self.page = self.box.inset(self.margin)
        self.tap = max(self.touch, 0)             # the touch space a small control must be given (0 on the computer)
        self.t = SimpleNamespace(**{role: row[i] for role, row in _TYPE.items()})     # sizes at Text size 100%

    def pt(self, v):
        """A size the plan gives in pt for touch shapes, as this shape draws it (times 1.40 on the computer)."""
        return r05(v * self.u)

    def size(self, name):
        if name not in size_names(): raise KeyError(f'no named size {name!r}; the names are {size_names()}')
        return getattr(self, name)

    def type_size(self, role):
        if role not in _TYPE: raise KeyError(f'no type role {role!r}; the roles are {list(_TYPE)}')
        return getattr(self.t, role)

    def scales(self, role):
        """True when the role is reading text, which grows with the Text size setting (RULINGS-3 T1 (1))."""
        self.type_size(role)
        return role not in FIXED

    def drawn(self, role):
        """The size a type role is drawn at: its size times the text scale for reading text, its size for a fixed
        role (T1). The layout file carries the size at 100% (the tool multiplies); boxes are laid for the drawn size."""
        return self.type_size(role) * (self.text_scale if role not in FIXED else 1.0)

    def type(self, role):
        """What an element carries for its words: el(box, name, **S.type('tab'), ...). The size at 100%, and
        `scales`: whether the tool draws it larger at Text size 125% and 150% (the role decides: T1 (1))."""
        return {'size': self.type_size(role), 'scales': role not in FIXED}

    def line_h(self, role, lines=1, line_height=1.2):
        """The height that many lines of a type role need at this text scale, in pt (rounded up to half a pt)."""
        return r05(self.drawn(role) * line_height * lines + 0.249)

    def grown(self, h, role, lines=1, room=4):
        """A plate's height that holds its words at this text scale: the named height, or more when the text is larger."""
        return max(h, r05(self.line_h(role, lines) + room + 0.249))

    def __repr__(self): return f'<Shape {self.name} {self.W}x{self.H} text x{self.text_scale}>'


_cache = {}
def get(name, text_scale=1.0):
    key = (name, text_scale)
    if key not in _cache: _cache[key] = Shape(name, text_scale)
    return _cache[key]


def all_shapes(text_scale=1.0): return [get(n, text_scale) for n in NAMES]


def size_names(): return sorted(list(_RULES) + list(_RULES_TOP) + list(_SIZES))


def table():
    """The sizes and the type scale as Markdown (dk/README.md carries a copy)."""
    ss = all_shapes()
    o = ['| name | upright phone | sideways phone | iPad | computer (px) |', '|---|---|---|---|---|']
    o += [f'| `{k}` | ' + ' | '.join(f'{getattr(s, k):g}' for s in ss) + ' |' for k in list(_RULES) + list(_RULES_TOP) + list(_SIZES)]
    o += ['', '| type role | upright phone | sideways phone | iPad | computer (px) |', '|---|---|---|---|---|']
    o[-2] = o[-2] + ' grows with Text size |'; o[-1] += '---|'
    o += [f'| `{k}` | ' + ' | '.join(str(v) for v in row) + f' | {"no" if k in FIXED else "yes"} |' for k, row in _TYPE.items()]
    return '\n'.join(o)


if __name__ == '__main__':
    print(table())
